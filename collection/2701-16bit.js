window.pixelBatch("2701-16bit",[
function(){
const espresso_shot_16bit = (() => {
  // エスプレッソ　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [34, 24, 34],      // 1: dark chromatic outline
    // Thick white porcelain demitasse cup
    [118, 132, 160],   // 2: porcelain deep blue-gray shadow
    [164, 178, 206],   // 3: porcelain cool shade
    [206, 216, 236],   // 4: porcelain mid
    [236, 241, 248],   // 5: porcelain light
    [255, 253, 246],   // 6: porcelain bright highlight
    // Espresso & velvety golden crema
    [48, 22, 14],      // 7: dark espresso edge
    [88, 44, 20],      // 8: rich dark crema swirl
    [138, 76, 30],     // 9: roasted chestnut crema
    [186, 118, 48],    // 10: golden crema mid
    [224, 162, 82],    // 11: bright golden crema
    [250, 212, 140],   // 12: crema glossy sheen
    // Airy readable steam
    [94, 110, 142],    // 13: steam slate border
    [214, 226, 244],   // 14: steam cool mid
    [252, 253, 255]    // 15: steam bright core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const steam = new Uint8Array(S * S);

  function setPx(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    buf[yi * S + xi] = c;
  }

  function drawHandle(cx, rimY) {
    const hx = cx + 17.5;
    const hy = rimY + 13.5;
    for (let dy = -9; dy <= 10; dy++) {
      for (let dx = -4; dx <= 12; dx++) {
        const px = hx + dx;
        const py = hy + dy;
        const rx = 8.8;
        const ry = 8.8;
        const dOuter = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        const ix = (dx - 0.5) / 4.2;
        const iy = dy / 4.8;
        const dInner = ix * ix + iy * iy;
        if (dOuter <= 1.0 && dInner >= 1.0 && dx > -3.5) {
          let c = 4;
          if (dy < -4.2) c = 6;
          else if (dy < -1.5) c = 5;
          else if (dy > 3.5 || dx > 6.5) c = 2;
          else if (dInner < 1.38) c = 3;
          setPx(grid, px, py, c);
        }
      }
    }
  }

  function drawCup(cx, rimY) {
    const rx = 18.8;
    const ry = 7.8;
    const botY = 60;

    drawHandle(cx, rimY);

    // Stout porcelain foot ring
    for (let y = botY - 4; y <= botY; y++) {
      const v = (y - (botY - 4)) / 4;
      const hw = 10.6 - v * 0.9;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        let c = u < -0.25 ? 4 : (u > 0.4 ? 2 : 3);
        if (y === botY) c = 2;
        setPx(grid, x, y, c);
      }
    }

    // Thick-walled rounded demitasse belly
    for (let y = rimY; y <= botY - 3; y++) {
      const v = (y - rimY) / (botY - 3 - rimY);
      const curve = Math.pow(Math.max(0, 1 - Math.pow(v, 2.3)), 0.48);
      const hw = 10.6 + (rx - 10.6) * curve;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        let c = 5;
        if (u < -0.58) c = 6;
        else if (u < 0.08) c = 5;
        else if (u < 0.50) c = 4;
        else c = 3;
        if (u > 0.74 || v > 0.87) c = 2;
        if (u > -0.66 && u < -0.36 && v > 0.16 && v < 0.72) c = 6;
        if (u > 0.62 && u < 0.72 && v > 0.25 && v < 0.62) c = 4;
        // Subtle porcelain rim shadow underneath lip
        if (v > 0.12 && v < 0.18 && u > -0.82 && u < 0.82) c = u < -0.2 ? 4 : 3;
        setPx(grid, x, y, c);
      }
    }

    // Thick outer porcelain rim ellipse
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 0.5); x <= Math.round(cx + rx + 0.5); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.70) {
          let c = 6;
          if (ny > 0.35 && nx > 0.25) c = 4;
          else if (d > 0.90 && ny > 0.2) c = 3;
          else if (nx > 0.55) c = 4;
          setPx(grid, x, y, c);
        } else if (d < 0.70 && d >= 0.54) {
          setPx(grid, x, y, ny < 0 ? 3 : 4);
        }
      }
    }
  }

  function drawEspresso(cx, rimY, t) {
    const p = (t / N) * Math.PI * 2;
    const rx = 14.8;
    const ry = 5.9;
    const glintX = -0.30 + Math.sin(p) * 0.22;
    const glintY = 0.08 + Math.cos(p * 2) * 0.12;

    for (let y = Math.round(rimY - ry); y <= Math.round(rimY + ry); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - rimY) / ry;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);
        // Dark espresso edge + golden tiger-striped crema
        const swirl = Math.sin(r * 11.0 + Math.atan2(ny, nx) * 2.0 + Math.sin(p) * 0.6);
        let c = 10;
        if (r > 0.87) c = 7;
        else if (r > 0.72) c = swirl > 0.3 ? 9 : 8;
        else if (swirl > 0.45) c = 11;
        else if (swirl < -0.58) c = 8;
        else if (nx > 0.25 && ny < -0.1) c = 9;
        // Glossy surface reflection moving gently
        const gx = (nx - glintX) / 0.30;
        const gy = (ny - glintY) / 0.26;
        if (gx * gx + gy * gy < 1.0 && r < 0.78) {
          c = gx * gx + gy * gy < 0.38 ? 12 : 11;
        }
        // Dark meniscus crescent along far wall
        if (ny < -0.64 && r > 0.62) c = 7;
        setPx(grid, x, y, c);
      }
    }
  }

  function drawSteam(cx, rimY, t) {
    steam.fill(0);
    // One graceful curling ribbon rising from the cup
    const prog = (t / N);
    for (let i = 0; i < 18; i++) {
      const s = i / 17;
      const py = rimY - 4 - s * 22;
      const wave = Math.sin(s * Math.PI * 2.4 - prog * Math.PI * 2) * (3.2 + s * 2.0);
      const px = cx - 1 + wave;
      const thick = s < 0.15 || s > 0.86 ? 0.9 : 1.55;
      const r = Math.ceil(thick);
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= thick * thick + 0.1) {
            setPx(steam, px + dx, py + dy, dx < 0 && dy < 0 ? 15 : 14);
          }
        }
      }
    }
    // Delicate curling secondary puff
    const puffPhase = ((t + 20) % N) / N;
    const puffY = rimY - 8 - puffPhase * 15;
    const puffX = cx + 7 + Math.sin(puffPhase * Math.PI * 2) * 2.2;
    if (puffPhase > 0.1 && puffPhase < 0.85) {
      setPx(steam, puffX, puffY, 15);
      setPx(steam, puffX + 1, puffY, 14);
      setPx(steam, puffX, puffY - 1, 15);
      setPx(steam, puffX, puffY + 1, 14);
    }
    // Apply readable slate border around steam onto out
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (steam[i] !== 0) {
          out[i] = steam[i];
        } else if (out[i] === 0) {
          if (steam[i - 1] !== 0 || steam[i + 1] !== 0 || steam[i - S] !== 0 || steam[i + S] !== 0) {
            out[i] = 13;
          }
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
    drawCup(31, 31);
    drawEspresso(31, 31, t);
    applyOutline();
    drawSteam(31, 31, t);
    flush();
    return canvas;
  };
})();
return espresso_shot_16bit;
},
function(){
const latte_art_cup_16bit = (() => {
  // ラテアート　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [30, 34, 34],      // 1: dark chromatic outline
    // Wide-mouth pale sage-green ceramic cup
    [82, 114, 102],    // 2: sage deep shadow
    [122, 158, 142],   // 3: sage shade
    [164, 198, 180],   // 4: sage mid
    [200, 226, 210],   // 5: sage light
    [232, 246, 236],   // 6: ceramic rim highlight
    // Warm soft caramel-brown cafe latte (rich contrast for white leaf!)
    [104, 62, 34],     // 7: latte deep edge
    [142, 92, 54],     // 8: latte warm mid
    [172, 118, 72],    // 9: latte light
    // White milky leaf latte art foam
    [224, 216, 200],   // 10: foam warm shade
    [244, 239, 226],   // 11: foam mid
    [255, 253, 246],   // 12: foam bright white
    // Airy steam
    [94, 110, 138],    // 13: steam slate border
    [216, 228, 244],   // 14: steam cool mid
    [252, 254, 255]    // 15: steam core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const steam = new Uint8Array(S * S);

  function setPx(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    buf[yi * S + xi] = c;
  }

  function drawCup(cx, rimY) {
    const rx = 22.8;
    const ry = 10.6;
    const botY = 61;

    // Cozy rounded ceramic ear handle on right
    const hx = cx + 21.0;
    const hy = rimY + 12.0;
    for (let dy = -8; dy <= 9; dy++) {
      for (let dx = -3; dx <= 11; dx++) {
        const dOuter = (dx / 8.2) ** 2 + (dy / 8.0) ** 2;
        const dInner = ((dx - 0.3) / 3.8) ** 2 + (dy / 4.2) ** 2;
        if (dOuter <= 1.0 && dInner >= 1.0 && dx > -2.5) {
          let c = 4;
          if (dy < -3.5) c = 6;
          else if (dy < -1.0) c = 5;
          else if (dy > 3.5 || dx > 5.8) c = 2;
          else if (dInner < 1.35) c = 3;
          setPx(grid, hx + dx, hy + dy, c);
        }
      }
    }

    // Low foot ring
    for (let y = botY - 3; y <= botY; y++) {
      const hw = 11.2 - (y - (botY - 3)) * 0.4;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        setPx(grid, x, y, y === botY ? 2 : (u < -0.2 ? 4 : 3));
      }
    }

    // Wide rounded bowl body
    for (let y = rimY; y <= botY - 2; y++) {
      const v = (y - rimY) / (botY - 2 - rimY);
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.0)));
      const hw = 11.2 + (rx - 11.2) * curve;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        let c = 4;
        if (u < -0.55) c = 5;
        else if (u < 0.08) c = 4;
        else if (u < 0.52) c = 3;
        else c = 2;
        if (v > 0.84) c = 2;
        if (u > -0.68 && u < -0.44 && v > 0.22 && v < 0.68) c = 6;
        if (Math.abs(v - 0.55) < 0.06 && u > -0.82 && u < 0.78) c = Math.min(5, c + 0);
        setPx(grid, x, y, c);
      }
    }

    // Ceramic rim ellipse
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 0.5); x <= Math.round(cx + rx + 0.5); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.76) {
          let c = 6;
          if (ny > 0.35 && nx > 0.3) c = 4;
          else if (nx > 0.58) c = 4;
          else if (d > 0.92 && ny > 0.15) c = 3;
          setPx(grid, x, y, c);
        } else if (d < 0.76 && d >= 0.66) {
          setPx(grid, x, y, ny < 0 ? 3 : 4);
        }
      }
    }
  }

  function drawLatte(cx, rimY, t) {
    const p = (t / N) * Math.PI * 2;
    const rx = 19.3;
    const ry = 8.4;

    // Base soft caramel latte surface
    for (let y = Math.round(rimY - ry); y <= Math.round(rimY + ry); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - rimY) / ry;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);
        const ripple = Math.sin(r * 10 - p) * 0.04;
        let c = 8;
        if (r > 0.87) c = 7;
        else if (r + ripple < 0.66 && nx < 0.2) c = 9;
        if (ny < -0.7 && r > 0.65) c = 7;
        setPx(grid, x, y, c);
      }
    }

    // White rosetta leaf latte art gently undulating
    const sway = Math.sin(p) * 0.05;
    for (let y = Math.round(rimY - ry + 1); y <= Math.round(rimY + ry - 1); y++) {
      for (let x = Math.round(cx - rx + 2); x <= Math.round(cx + rx - 2); x++) {
        const u = (x - cx) / rx;
        const v = (y - rimY) / ry;
        const r2 = u * u + v * v;
        if (r2 > 0.78) continue;
        // Tilt leaf slightly along diagonal-vertical for natural charm
        const uu = u - sway * (0.5 - v);
        // Central stem
        const isStem = Math.abs(uu) < 0.055 && v > -0.58 && v < 0.62;
        // Symmetrical leaf petals fanning out from center stem
        let leaf = false;
        const pairs = [
          { vy: 0.36, w: 0.30, h: 0.14 },
          { vy: 0.12, w: 0.44, h: 0.16 },
          { vy: -0.14, w: 0.40, h: 0.16 },
          { vy: -0.38, w: 0.26, h: 0.14 }
        ];
        for (const lf of pairs) {
          const dy = (v - lf.vy) + Math.abs(uu) * 0.28;
          const dxL = (uu + lf.w * 0.56) / (lf.w * 0.52);
          const dxR = (uu - lf.w * 0.56) / (lf.w * 0.52);
          const dl = dxL * dxL + (dy / lf.h) ** 2;
          const dr = dxR * dxR + (dy / lf.h) ** 2;
          if (dl < 0.92 || dr < 0.92) { leaf = true; break; }
        }
        // Small heart bud at top of stem
        const hx = uu / 0.17;
        const hy = (v + 0.56) / 0.15;
        const isTip = (hx * hx + hy * hy < 0.9);
        if (isStem || leaf || isTip) {
          let c = 12;
          if (v > 0.32 || Math.abs(uu) > 0.36) c = 11;
          if (Math.abs(uu) < 0.025 && !isTip) c = 10;
          setPx(grid, x, y, c);
        }
      }
    }
  }

  function drawSteam(cx, rimY, t) {
    steam.fill(0);
    for (let k = 0; k < 2; k++) {
      const shift = (t / N + k * 0.5) % 1;
      const py0 = rimY - 7 - shift * 20;
      const px0 = cx + (k === 0 ? -7 : 6);
      for (let i = 0; i < 12; i++) {
        const s = i / 11;
        const py = py0 - s * 10;
        if (py < 4) continue;
        const px = px0 + Math.sin(s * 3.8 + shift * Math.PI * 2 + k * 2) * 3.0;
        const thick = (s < 0.18 || s > 0.82) ? 0.85 : 1.35;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx * dx + dy * dy <= thick * thick + 0.15) {
              setPx(steam, px + dx, py + dy, dx < 0 && dy <= 0 ? 15 : 14);
            }
          }
        }
      }
    }
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (steam[i] !== 0) {
          out[i] = steam[i];
        } else if (out[i] === 0) {
          if (steam[i - 1] !== 0 || steam[i + 1] !== 0 || steam[i - S] !== 0 || steam[i + S] !== 0) {
            out[i] = 13;
          }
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
    drawCup(31, 33);
    drawLatte(31, 33, t);
    applyOutline();
    drawSteam(31, 33, t);
    flush();
    return canvas;
  };
})();
return latte_art_cup_16bit;
},
function(){
const matcha_latte_16bit = (() => {
  // 抹茶ラテ　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [28, 34, 38],      // 1: dark chromatic outline
    // Clear glass tones (opaque)
    [98, 126, 158],    // 2: glass deep shade
    [152, 182, 212],   // 3: glass mid blue-gray
    [206, 228, 246],   // 4: glass rim light
    [252, 254, 255],   // 5: glass bright specular
    // Creamy white milk lower layer
    [186, 198, 218],   // 6: milk shadow
    [220, 228, 240],   // 7: milk cool mid
    [244, 246, 248],   // 8: milk light
    [255, 254, 248],   // 9: milk bright
    // Blend marble layer
    [118, 168, 110],   // 10: marble soft green
    [164, 204, 150],   // 11: marble pale matcha-milk
    // Vibrant rich matcha green upper layer
    [34, 86, 40],      // 12: matcha deep shadow
    [54, 124, 52],     // 13: matcha rich mid
    [88, 162, 68],     // 14: matcha bright vibrant
    [136, 204, 96],    // 15: matcha sunlit top highlight
    // Floating clear ice cubes
    [142, 192, 222],   // 16: ice shadow
    [200, 232, 248],   // 17: ice mid
    [246, 253, 255]    // 18: ice glint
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
    // Softly rounded plump glass tumbler
    const belly = Math.sin(v * Math.PI) * 3.8;
    return 19.6 + belly - v * 3.2;
  }

  function drawIceCube(cx, cy, size, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const hs = size / 2;
    for (let dy = -size; dy <= size; dy++) {
      for (let dx = -size; dx <= size; dx++) {
        const rx = dx * c + dy * s;
        const ry = -dx * s + dy * c;
        if (Math.abs(rx) > hs || Math.abs(ry) > hs) continue;
        // Crisp rounded ice cube bevel
        if (Math.abs(rx) > hs - 1.1 && Math.abs(ry) > hs - 1.1) continue;
        let col = 17;
        if (rx > hs - 1.6 || ry > hs - 1.6) col = 16;
        else if (rx < -hs + 1.8 || ry < -hs + 1.8) col = 18;
        else if (ry > 0.6) col = 16;
        if (Math.abs(rx) > hs - 0.8 || Math.abs(ry) > hs - 0.8) col = 1;
        setPx(cx + dx, cy + dy, col);
      }
    }
  }

  function render(t) {
    const p = (t / N) * Math.PI * 2;
    const cx = 35;
    const topY = 14;
    const botY = 62;
    const liqTop = 21;
    const ry = 7.4;

    // 1. Back rim glass wall
    const hwTop = halfW(topY, topY, botY);
    for (let y = Math.round(topY - ry); y <= Math.round(topY + ry); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny <= 0.15) {
          setPx(x, y, d > 0.78 ? 4 : 3);
        }
      }
    }

    // 2. Glass tumbler body + two-layer milk & matcha
    for (let y = topY; y <= botY; y++) {
      const hw = halfW(y, topY, botY);
      const v = (y - topY) / (botY - topY);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 2.0 + 4.0 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;

        let col = 4;
        // Thick glass base
        if (y > botArc - 4.2) {
          col = y > botArc - 2.2 ? 2 : (u < -0.25 ? 5 : 3);
          setPx(x, y, col);
          continue;
        }
        // Glass side wall rim
        if (Math.abs(u) > 0.89) {
          col = u < 0 ? 4 : 2;
          setPx(x, y, col);
          continue;
        }

        // Upper clear glass space above liquid
        const wave = Math.sin(u * 3.8 + p) * 0.9;
        if (y < liqTop + wave * 0.4) {
          col = u < -0.4 ? 4 : (u > 0.55 ? 2 : 3);
          setPx(x, y, col);
          continue;
        }

        // Two-layer boundary with gentle animated swirl
        const splitY = 40.5 + Math.sin(u * 3.6 + p) * 2.3 + Math.cos(u * 6.2 - p) * 1.1;
        if (y > splitY + 2.8) {
          // Pure white creamy milk layer
          col = u < -0.45 ? 9 : (u < 0.25 ? 8 : (u < 0.65 ? 7 : 6));
          if (y > botArc - 6.0) col = Math.max(6, col - 1);
        } else if (y > splitY - 2.6) {
          // Soft marbled boundary blending matcha into milk
          const mix = (y - (splitY - 2.6)) / 5.4;
          const bayer = ((x & 1) ^ (y & 1)) * 0.22;
          if (mix + bayer > 0.72) col = 11;
          else if (mix + bayer > 0.42) col = 10;
          else col = u < -0.2 ? 14 : 13;
        } else {
          // Vivid deep matcha green top layer
          col = u < -0.45 ? 14 : (u < 0.25 ? 13 : 12);
          if (u > -0.1 && u < 0.35 && y < splitY - 6) col = 13;
          if (y < liqTop + 4) col = u < -0.15 ? 15 : 14;
        }
        setPx(x, y, col);
      }
    }

    // 3. Elliptical top surface of vibrant matcha
    const hwL = halfW(liqTop, topY, botY) - 2.0;
    for (let y = Math.round(liqTop - 6.2); y <= Math.round(liqTop + 6.2); y++) {
      for (let x = Math.round(cx - hwL); x <= Math.round(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const ny = (y - liqTop) / 6.0;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let col = 14;
        if (d > 0.82) col = 12;
        else if (nx < -0.15 && ny < 0.25) col = 15;
        else if (nx > 0.35) col = 13;
        setPx(x, y, col);
      }
    }

    // 4. Two bobbing ice cubes nestled in the top matcha layer
    const bob1 = Math.sin(p) * 1.4;
    const bob2 = Math.cos(p + 0.8) * 1.5;
    drawIceCube(cx - 6.5, liqTop - 0.5 + bob1, 9, 0.24 + Math.sin(p) * 0.08);
    drawIceCube(cx + 6.5, liqTop + 1.0 + bob2, 9, -0.22 + Math.cos(p) * 0.08);

    // 5. Crisp front glass rim lip
    for (let y = Math.round(topY - ry); y <= Math.round(topY + ry + 1); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.78 && (ny >= -0.05 || d >= 0.90)) {
          setPx(x, y, nx < 0.2 ? 5 : (nx < 0.6 ? 4 : 3));
        }
      }
    }

    // 6. Crisp glossy vertical glass specular reflection
    for (let y = topY + 7; y <= botY - 9; y++) {
      const hw = halfW(y, topY, botY);
      const lx = Math.round(cx - hw * 0.70);
      setPx(lx, y, 5);
      if (y % 7 !== 0 && y < botY - 18) setPx(lx + 1, y, 4);
      const rx = Math.round(cx + hw * 0.74);
      if (y > topY + 11 && y < botY - 14 && y % 2 === 0) setPx(rx, y, 4);
    }
    // Small base reflection bar
    for (let x = cx - 9; x <= cx - 2; x++) setPx(x, botY - 3, 5);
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
return matcha_latte_16bit;
},
function(){
const iced_coffee_16bit = (() => {
  // アイスコーヒー　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [28, 22, 32],      // 1: dark chromatic outline
    // Clear glass tones
    [98, 128, 162],    // 2: glass deep shade
    [154, 184, 214],   // 3: glass mid
    [206, 230, 246],   // 4: glass rim light
    [252, 254, 255],   // 5: glass bright highlight
    // Rich dark iced coffee
    [36, 18, 12],      // 6: deep espresso shadow
    [66, 32, 18],      // 7: dark roast mid
    [104, 54, 26],     // 8: rich amber coffee
    [146, 82, 36],     // 9: sunlit amber glint
    // Ice cubes (coffee-tinted clear)
    [140, 174, 200],   // 10: ice cool shadow
    [194, 224, 242],   // 11: ice mid
    [244, 252, 255],   // 12: ice glint
    [164, 118, 76],    // 13: ice submerged warm face
    // Thin black straw
    [40, 38, 48],      // 14: straw dark
    [82, 82, 102],     // 15: straw sheen
    [60, 42, 34]       // 16: straw submerged tint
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
    return 15.8 - v * 2.6;
  }

  function drawIce(cx, cy, size, ang, submerged) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const hs = size / 2;
    for (let dy = -size; dy <= size; dy++) {
      for (let dx = -size; dx <= size; dx++) {
        const rx = dx * c + dy * s;
        const ry = -dx * s + dy * c;
        if (Math.abs(rx) > hs || Math.abs(ry) > hs) continue;
        if (Math.abs(rx) > hs - 1.0 && Math.abs(ry) > hs - 1.0) continue;
        let col = submerged ? 13 : 11;
        if (rx > hs - 1.5 || ry > hs - 1.5) col = submerged ? 8 : 10;
        else if (rx < -hs + 1.8 || ry < -hs + 1.8) col = submerged ? 11 : 12;
        if (Math.abs(rx) > hs - 0.85 || Math.abs(ry) > hs - 0.85) col = 1;
        setPx(cx + dx, cy + dy, col);
      }
    }
  }

  function render(t) {
    const p = (t / N) * Math.PI * 2;
    const cx = 36;
    const topY = 18;
    const botY = 67;
    const liqY = 23;
    const ry = 5.4;

    // 1. Straw behind front glass lip (upper exposed segment)
    for (let y = 7; y <= liqY + 2; y++) {
      const sx = cx + 8.5 - (y - 7) * 0.24;
      setPx(sx - 1.5, y, 14);
      setPx(sx - 0.5, y, 15);
      setPx(sx + 0.5, y, 14);
      if (y === 7) {
        setPx(sx - 1, y - 1, 14);
        setPx(sx, y - 1, 14);
      }
    }

    // 2. Back rim
    const hwTop = halfW(topY, topY, botY);
    for (let y = Math.round(topY - ry); y <= Math.round(topY + 1); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny <= 0.1) setPx(x, y, d > 0.78 ? 4 : 3);
      }
    }

    // 3. Tall clear glass body with deep iced coffee
    for (let y = topY; y <= botY; y++) {
      const hw = halfW(y, topY, botY);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 1.5 + 2.5 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (y > botArc - 4.4) {
          setPx(x, y, y > botArc - 2.0 ? 2 : (u < -0.2 ? 5 : 3));
          continue;
        }
        if (Math.abs(u) > 0.87) {
          setPx(x, y, u < 0 ? 4 : 2);
          continue;
        }
        if (y < liqY) {
          setPx(x, y, u < -0.3 ? 4 : 3);
          continue;
        }
        // Rich dark iced coffee gradient with amber left-edge glow
        let col = 7;
        if (u > 0.45 || y > botArc - 7.5) col = 6;
        else if (u < -0.45 && y < botArc - 10) col = 8;
        if (u < -0.58 && y > liqY + 8 && y < botArc - 13) col = 9;
        setPx(x, y, col);
      }
    }

    // 4. Submerged straw portion
    for (let y = liqY + 1; y <= botY - 9; y++) {
      const sx = cx + 8.5 - (y - 7) * 0.24;
      setPx(sx - 1, y, 16);
      setPx(sx, y, 7);
      setPx(sx + 1, y, 6);
    }

    // 5. Three ice cubes gently bobbing and shifting
    const b1 = Math.sin(p) * 1.2;
    const b2 = Math.cos(p + 1.0) * 1.3;
    const b3 = Math.sin(p * 1.0 + 2.2) * 1.0;
    drawIce(cx - 5.2, 30 + b1, 8, 0.25 + Math.sin(p) * 0.08, false);
    drawIce(cx + 3.2, 26 + b2, 8, -0.30 + Math.cos(p) * 0.08, false);
    drawIce(cx - 1.0, 41 + b3, 8, 0.14 - Math.sin(p) * 0.06, true);

    // 6. Coffee liquid top ellipse
    const hwL = halfW(liqY, topY, botY) - 1.8;
    for (let y = Math.round(liqY - 4.0); y <= Math.round(liqY + 4.0); y++) {
      for (let x = Math.round(cx - hwL); x <= Math.round(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const ny = (y - liqY) / 3.8;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d > 0.72) setPx(x, y, ny < 0 ? 6 : 9);
      }
    }

    // 7. Re-draw upper straw crisp on top of front liquid edge
    for (let y = 7; y <= liqY + 1; y++) {
      const sx = cx + 8.5 - (y - 7) * 0.24;
      setPx(sx - 1.5, y, 14);
      setPx(sx - 0.5, y, 15);
      setPx(sx + 0.5, y, 14);
    }

    // 8. Front rim lip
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

    // 9. Vertical glass specular highlight & sliding water droplet
    for (let y = topY + 6; y <= botY - 8; y++) {
      const hw = halfW(y, topY, botY);
      const lx = Math.round(cx - hw * 0.68);
      setPx(lx, y, 5);
      if (y % 5 !== 0 && y < botY - 14) setPx(lx + 1, y, 4);
    }
    // Single crisp droplet sliding smoothly down outer right-front glass
    const dp = ((t + 16) % N) / N;
    const dy = 26 + dp * 33;
    const dhw = halfW(dy, topY, botY);
    const dx = cx + dhw * 0.52;
    setPx(dx, dy - 1, 5);
    setPx(dx - 1, dy, 4);
    setPx(dx, dy, 5);
    setPx(dx + 1, dy, 2);
    setPx(dx, dy + 1, 4);
    setPx(dx, dy + 2, 2);
    // Tiny moisture trail above drop
    if (dp > 0.08) setPx(dx, dy - 3, 4);
    if (dp > 0.16) setPx(dx, dy - 6, 3);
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
return iced_coffee_16bit;
},
function(){
const cold_brew_bottle_16bit = (() => {
  // コールドブリュー　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [28, 22, 32],      // 1: dark chromatic outline
    // Clear glass bottle
    [104, 132, 164],   // 2: glass deep shade
    [162, 190, 218],   // 3: glass mid
    [214, 234, 248],   // 4: glass light
    [253, 254, 255],   // 5: glass bright highlight
    // Black cap / stopper
    [36, 36, 46],      // 6: cap deep dark
    [68, 70, 86],      // 7: cap mid
    [110, 114, 134],   // 8: cap sheen
    // Amber-to-dark coffee gradient
    [42, 18, 12],      // 9: coffee bottom dark
    [76, 34, 16],      // 10: coffee rich brown
    [126, 62, 24],     // 11: coffee deep amber
    [182, 102, 38],    // 12: coffee bright amber
    [224, 148, 66]     // 13: coffee translucent sunlit rim
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function bottleHalfW(y) {
    if (y < 14) return 6.2;
    if (y < 23) return 5.8 + (y - 14) * 0.14;
    if (y < 36) {
      const t = (y - 23) / 13;
      const ease = 1 - Math.pow(1 - t, 2.2);
      return 7.1 + ease * 11.4;
    }
    if (y <= 61) {
      const t = (y - 36) / 25;
      return 18.5 + Math.sin(t * Math.PI) * 1.4 - t * 0.8;
    }
    return Math.max(0, 17.7 - (y - 61) * 2.2);
  }

  function render(t) {
    const p = (t / N) * Math.PI * 2;
    const cx = 36;
    const liqBase = 31;

    // 1. Bottle glass body & amber-to-espresso coffee inside
    for (let y = 14; y <= 65; y++) {
      const hw = bottleHalfW(y);
      if (hw < 1) continue;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = 63.0 + 3.2 * Math.sqrt(Math.max(0, 1 - u * u * 0.92));
        if (y > botArc) continue;

        // Thick glass base
        if (y > botArc - 4.0) {
          setPx(x, y, y > botArc - 1.8 ? 2 : (u < -0.2 ? 5 : 3));
          continue;
        }
        // Glass side wall rim
        if (Math.abs(u) > 0.87) {
          setPx(x, y, u < 0 ? 4 : 2);
          continue;
        }
        // Upper neck clear glass
        const wave = Math.sin(u * 4.2 + p) * 1.1;
        if (y < liqBase + wave) {
          let c = u < -0.45 ? 5 : (u < 0.25 ? 4 : 3);
          if (y < 23 && Math.abs(u) > 0.65) c = 2;
          setPx(x, y, c);
          continue;
        }
        // Coffee liquid transitioning from luminous amber top to deep dark espresso bottom
        const depth = Math.max(0, Math.min(1, (y - (liqBase + wave)) / (botArc - 4.0 - liqBase)));
        let c = 9;
        if (depth < 0.14) c = u < 0.25 ? 13 : 12;
        else if (depth < 0.34) c = u < -0.25 ? 12 : (u < 0.45 ? 11 : 10);
        else if (depth < 0.60) c = u < -0.35 ? 11 : 10;
        else if (depth < 0.82) c = u < -0.45 ? 10 : 9;
        else c = 9;
        // Surface bright rim highlight
        if (y < liqBase + wave + 1.8) c = u < 0.35 ? 13 : 12;
        setPx(x, y, c);
      }
    }

    // 2. Crisp rolled glass neck lip under black cap
    for (let y = 14; y <= 17; y++) {
      const hw = 7.4;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        setPx(x, y, y === 17 ? 2 : (u < -0.15 ? 5 : (u < 0.5 ? 4 : 3)));
      }
    }

    // 3. Sleek black stopper/cap with crisp highlight
    for (let y = 7; y <= 14; y++) {
      const hw = y === 7 ? 5.6 : 6.8;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        let c = 6;
        if (y === 7) c = u < 0 ? 8 : 7;
        else if (u > -0.68 && u < -0.22) c = 8;
        else if (u < 0.15) c = 7;
        setPx(x, y, c);
      }
    }

    // 4. Moving smooth specular highlight gliding across the curved glass shoulder
    const sweep = Math.sin(p) * 0.12;
    for (let y = 24; y <= 57; y++) {
      const hw = bottleHalfW(y);
      const lx = Math.round(cx - hw * (0.64 + sweep * (y < 42 ? 1.2 : 0.4)));
      setPx(lx, y, 5);
      if (y > 27 && y < 44) setPx(lx + 1, y, y % 2 === 0 ? 5 : 4);
      if (y > 30 && y < 53) {
        const rx = Math.round(cx + hw * 0.72);
        if (y % 2 === 0) setPx(rx, y, 4);
      }
    }
    // Bright curved shoulder glare spot drifting gently
    const sx0 = cx - 9 + Math.round(Math.sin(p) * 2);
    const sy0 = 31;
    setPx(sx0, sy0, 5); setPx(sx0 + 1, sy0, 5); setPx(sx0 + 2, sy0, 5);
    setPx(sx0 - 1, sy0 + 1, 5); setPx(sx0, sy0 + 1, 5);
    setPx(sx0 - 1, sy0 + 2, 4);
    // Warm amber glint on bottom-left edge
    for (let x = cx - 11; x <= cx - 4; x++) setPx(x, 60, 5);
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
return cold_brew_bottle_16bit;
},
function(){
const cafe_mocha_16bit = (() => {
  // カフェモカ　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [34, 22, 28],      // 1: dark chromatic outline
    // Clear heat-resistant glass
    [102, 128, 158],   // 2: glass deep shade
    [158, 186, 214],   // 3: glass mid
    [212, 232, 246],   // 4: glass rim light
    [253, 254, 255],   // 5: glass bright highlight
    // Rich chocolate & warm milk layers
    [54, 26, 18],      // 6: deep chocolate shadow
    [92, 46, 26],      // 7: dark chocolate
    [136, 78, 44],     // 8: espresso-milk swirl
    [188, 148, 110],   // 9: warm milk-mocha mid
    [232, 212, 184],   // 10: light milk layer
    // Fluffy white whipped cream & cocoa powder
    [170, 180, 202],   // 11: whip blue-gray shadow
    [214, 220, 234],   // 12: whip soft shade
    [244, 242, 238],   // 13: whip light
    [255, 254, 248],   // 14: whip glossy highlight
    [118, 66, 38],     // 15: cocoa powder dusting
    // Steam
    [94, 110, 140],    // 16: steam slate border
    [220, 230, 246],   // 17: steam mid
    [253, 254, 255]    // 18: steam core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const steam = new Uint8Array(S * S);

  function setPx(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    buf[yi * S + xi] = c;
  }

  function halfW(y, topY, botY) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return 18.0 - v * 3.0;
  }

  function render(t) {
    const p = (t / N) * Math.PI * 2;
    const cx = 33;
    const topY = 30;
    const botY = 66;
    const ry = 5.4;

    // 1. Delicate clear glass handle on right
    const hx = cx + 17.5;
    const hy = 46;
    for (let dy = -9; dy <= 10; dy++) {
      for (let dx = -3; dx <= 11; dx++) {
        const dOuter = (dx / 8.5) ** 2 + (dy / 9.2) ** 2;
        const dInner = ((dx - 0.5) / 4.2) ** 2 + (dy / 5.2) ** 2;
        if (dOuter <= 1.0 && dInner >= 1.0 && dx > -2.5) {
          let c = 4;
          if (dy < -4) c = 5;
          else if (dy > 4 || dx > 6.2) c = 2;
          else if (dInner < 1.35) c = 3;
          setPx(grid, hx + dx, hy + dy, c);
        }
      }
    }

    // 2. Heat-resistant glass mug with dark chocolate & creamy milk layers
    for (let y = topY; y <= botY; y++) {
      const hw = halfW(y, topY, botY);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 1.5 + 2.8 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (y > botArc - 4.0) {
          setPx(grid, x, y, y > botArc - 1.8 ? 2 : (u < -0.25 ? 5 : 3));
          continue;
        }
        if (Math.abs(u) > 0.87) {
          setPx(grid, x, y, u < 0 ? 4 : 2);
          continue;
        }
        // Layers: deep rich chocolate bottom, warm mocha middle, milky band near top
        const wave = Math.sin(u * 4.5) * 1.4;
        const yy = y + wave;
        let col = 6;
        if (yy > 53) col = u < -0.45 ? 7 : 6;
        else if (yy > 44) col = u < -0.35 ? 8 : 7;
        else if (yy > 37) col = u < -0.25 ? 10 : 9;
        else col = u < -0.25 ? 9 : 8;
        setPx(grid, x, y, col);
      }
    }

    // 3. Front glass rim lip
    const hwTop = halfW(topY, topY, botY);
    for (let y = Math.round(topY - ry); y <= Math.round(topY + ry + 1); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.74 && (ny >= -0.05 || d >= 0.88)) {
          setPx(grid, x, y, nx < 0.25 ? 5 : 4);
        }
      }
    }

    // 4. Plump smooth swirled white whipped cream mound rising above the rim
    const tiers = [
      { y: 29.5, rx: 16.2, ry: 5.4 },
      { y: 25.0, rx: 13.0, ry: 4.8 },
      { y: 21.0, rx: 9.4, ry: 4.4 },
      { y: 17.5, rx: 5.6, ry: 3.4 }
    ];
    for (const tr of tiers) {
      for (let y = Math.round(tr.y - tr.ry); y <= Math.round(tr.y + tr.ry); y++) {
        for (let x = Math.round(cx - tr.rx); x <= Math.round(cx + tr.rx); x++) {
          const nx = (x - cx) / tr.rx;
          const ny = (y - tr.y) / tr.ry;
          const d = nx * nx + ny * ny;
          if (d > 1.0) continue;
          const ruffle = Math.sin(nx * 9.0 + ny * 3.0);
          let col = 13;
          if (ny > 0.42 || nx > 0.55) col = 11;
          else if (nx > 0.18 || ny > 0.18) col = 12;
          else if (nx < -0.25 && ny < 0.05) col = 14;
          if (ruffle < -0.68 && d > 0.35) col = 11;
          setPx(grid, x, y, col);
        }
      }
    }
    // Cute tilted tip swirl peak
    setPx(grid, cx + 1, 13, 14); setPx(grid, cx + 2, 13, 13);
    setPx(grid, cx, 14, 14); setPx(grid, cx + 1, 14, 13); setPx(grid, cx + 2, 14, 12);

    // Moving glossy sheen spot across whipped cream peak
    const gx = cx - 2 + Math.round(Math.sin(p) * 3.5);
    const gy = 20 + Math.round(Math.cos(p * 2) * 1.0);
    setPx(grid, gx, gy, 14); setPx(grid, gx + 1, gy, 14); setPx(grid, gx, gy + 1, 14);

    // Cocoa powder dusting specks on cream
    const specks = [
      [-6, 26], [-2, 23], [3, 25], [7, 27], [-9, 28],
      [-3, 19], [2, 20], [5, 22], [-5, 21], [0, 27], [1, 16], [-1, 24]
    ];
    for (const [dx, py] of specks) setPx(grid, cx + dx, py, 15);

    // 5. Crisp vertical glass highlight
    for (let y = topY + 6; y <= botY - 8; y++) {
      const hw = halfW(y, topY, botY);
      const lx = Math.round(cx - hw * 0.68);
      setPx(grid, lx, y, 5);
      if (y % 4 !== 0 && y < botY - 14) setPx(grid, lx + 1, y, 4);
    }
  }

  function drawSteam(cx, t) {
    steam.fill(0);
    // Thin steam curling up from glass rim beside cream
    const prog = t / N;
    for (let i = 0; i < 16; i++) {
      const s = i / 15;
      const py = 25 - s * 17;
      const px = cx - 15 + Math.sin(s * 5.2 - prog * Math.PI * 2) * 2.2;
      if (py < 4) continue;
      setPx(steam, px, py, s < 0.6 ? 18 : 17);
      if (s > 0.12 && s < 0.85) setPx(steam, px + 1, py, 17);
    }
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (steam[i] !== 0) {
          out[i] = steam[i];
        } else if (out[i] === 0) {
          if (steam[i - 1] !== 0 || steam[i + 1] !== 0 || steam[i - S] !== 0 || steam[i + S] !== 0) {
            out[i] = 16;
          }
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
    drawSteam(33, t);
    flush();
    return canvas;
  };
})();
return cafe_mocha_16bit;
},
function(){
const iced_chai_latte_16bit = (() => {
  // アイスチャイ　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [34, 24, 28],      // 1: dark chromatic outline
    // Clear glass tumbler
    [104, 130, 160],   // 2: glass deep shade
    [160, 186, 214],   // 3: glass mid
    [214, 232, 246],   // 4: glass rim light
    [253, 254, 255],   // 5: glass bright highlight
    // Warm cinnamon-spiced milk tea
    [142, 92, 54],     // 6: chai shadow
    [186, 132, 82],    // 7: chai mid
    [218, 168, 114],   // 8: chai warm light
    [244, 212, 166],   // 9: chai frothy bright top
    // Ice cubes
    [156, 192, 216],   // 10: ice shadow
    [208, 232, 246],   // 11: ice mid
    [250, 253, 255],   // 12: ice glint
    // Rolled cinnamon stick
    [94, 42, 22],      // 13: bark dark inner curl
    [138, 66, 32],     // 14: cinnamon mid
    [184, 102, 54],    // 15: cinnamon highlight
    [102, 52, 28]      // 16: fine spice speck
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
    return 18.0 - v * 2.8;
  }

  function drawIce(cx, cy, size, ang, submerged) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const hs = size / 2;
    for (let dy = -size; dy <= size; dy++) {
      for (let dx = -size; dx <= size; dx++) {
        const rx = dx * c + dy * s;
        const ry = -dx * s + dy * c;
        if (Math.abs(rx) > hs || Math.abs(ry) > hs) continue;
        if (Math.abs(rx) > hs - 1.0 && Math.abs(ry) > hs - 1.0) continue;
        let col = submerged ? 8 : 11;
        if (rx > hs - 1.5 || ry > hs - 1.5) col = submerged ? 7 : 10;
        else if (rx < -hs + 1.8 || ry < -hs + 1.8) col = submerged ? 9 : 12;
        if (Math.abs(rx) > hs - 0.85 || Math.abs(ry) > hs - 0.85) col = 1;
        setPx(cx + dx, cy + dy, col);
      }
    }
  }

  function drawCinnamon(t) {
    const p = (t / N) * Math.PI * 2;
    const tilt = Math.sin(p) * 0.03;
    // Angled rolled cinnamon stick sticking cleanly out of glass top-right
    for (let s = 0; s <= 32; s++) {
      const px = 49 - s * (0.38 + tilt);
      const py = 9 + s * 0.86;
      const inDrink = py > 26;
      for (let w = -2; w <= 2; w++) {
        let c = w === -2 ? 15 : (w < 1 ? 14 : 13);
        if (inDrink) c = w < 0 ? 14 : 13;
        if (s === 0) c = w === 0 ? 13 : 15;
        setPx(px + w, py + (w === 0 ? -0.3 : 0), c);
      }
      // Subtle bark ridge lines
      if (s % 4 === 1 && !inDrink) setPx(px - 1, py, 13);
    }
    // Spiral end cross-section at top tip
    setPx(48, 8, 15); setPx(49, 8, 13); setPx(50, 8, 15);
    setPx(47, 9, 14); setPx(49, 9, 13); setPx(51, 9, 14);
  }

  function render(t) {
    const p = (t / N) * Math.PI * 2;
    const cx = 34;
    const topY = 20;
    const botY = 64;
    const liqY = 26;
    const ry = 6.2;

    // 1. Back rim wall
    const hwTop = halfW(topY, topY, botY);
    for (let y = Math.round(topY - ry); y <= Math.round(topY + 1); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny <= 0.1) setPx(x, y, d > 0.78 ? 4 : 3);
      }
    }

    // 2. Cinnamon stick behind front lip
    drawCinnamon(t);

    // 3. Glass tumbler & warm spiced chai body
    for (let y = topY; y <= botY; y++) {
      const hw = halfW(y, topY, botY);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 1.5 + 3.0 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (y > botArc - 4.0) {
          setPx(x, y, y > botArc - 1.8 ? 2 : (u < -0.2 ? 5 : 3));
          continue;
        }
        if (Math.abs(u) > 0.87) {
          setPx(x, y, u < 0 ? 4 : 2);
          continue;
        }
        if (y < liqY) {
          setPx(x, y, u < -0.3 ? 4 : 3);
          continue;
        }
        // Rich creamy cinnamon chai gradient
        let col = 7;
        if (u > 0.45 || y > botArc - 8) col = 6;
        else if (u < -0.40) col = 8;
        if (y < liqY + 5 && u < 0.25) col = 9;
        // Subtle spice cloud swirl inside glass
        if (Math.sin(y * 0.45 + u * 3.0) > 0.75 && u < 0.2 && y > 35 && y < 56) col = 6;
        setPx(x, y, col);
      }
    }

    // 4. Bobbing ice cubes
    const b1 = Math.sin(p) * 1.5;
    const b2 = Math.cos(p + 0.9) * 1.3;
    drawIce(cx - 5.5, 30 + b1, 8, 0.2 + Math.sin(p) * 0.08, false);
    drawIce(cx + 3.0, 39 + b2, 8, -0.26 + Math.cos(p) * 0.07, true);

    // 5. Chai liquid surface ellipse & floating fine spice specks
    const hwL = halfW(liqY, topY, botY) - 1.8;
    for (let y = Math.round(liqY - 4.8); y <= Math.round(liqY + 4.8); y++) {
      for (let x = Math.round(cx - hwL); x <= Math.round(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const ny = (y - liqY) / 4.6;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let col = 8;
        if (d > 0.80) col = 6;
        else if (nx < -0.15) col = 9;
        setPx(x, y, col);
      }
    }
    const specks = [
      [-8, -1], [-3, 2], [2, -2], [5, 1], [-6, 2], [0, 0], [8, -1], [-1, -3], [4, 2]
    ];
    for (let i = 0; i < specks.length; i++) {
      const [sx, sy] = specks[i];
      const dx = Math.sin(p + i * 1.1) * 0.9;
      const dy = Math.cos(p + i * 0.8) * 0.4;
      setPx(cx + sx + dx, liqY + sy + dy, 16);
    }

    // 6. Redraw exposed upper cinnamon stick cleanly above liquid
    for (let s = 0; s <= 19; s++) {
      const px = 49 - s * (0.38 + Math.sin(p) * 0.03);
      const py = 9 + s * 0.86;
      for (let w = -2; w <= 2; w++) {
        let c = w === -2 ? 15 : (w < 1 ? 14 : 13);
        if (s === 0) c = w === 0 ? 13 : 15;
        setPx(px + w, py, c);
      }
      if (s % 4 === 1) setPx(px - 1, py, 13);
    }

    // 7. Front rim lip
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

    // 8. Crisp vertical glass specular highlight
    for (let y = topY + 6; y <= botY - 8; y++) {
      const hw = halfW(y, topY, botY);
      const lx = Math.round(cx - hw * 0.68);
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
return iced_chai_latte_16bit;
},
function(){
const hot_cocoa_mug_16bit = (() => {
  // ホットココア　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [34, 18, 22],      // 1: dark chromatic outline
    // Reddish-brown cozy round mug
    [92, 34, 30],      // 2: mug deep shadow
    [136, 56, 44],     // 3: mug shade
    [178, 82, 60],     // 4: mug warm red-brown mid
    [214, 118, 88],    // 5: mug light
    [244, 172, 138],   // 6: mug glazed highlight
    // Rich dark cocoa
    [48, 24, 16],      // 7: cocoa deep shadow
    [82, 42, 26],      // 8: cocoa rich mid
    [122, 68, 40],     // 9: cocoa warm sheen
    [164, 102, 64],    // 10: cocoa bright ripple highlight
    // Steam wisps
    [94, 108, 138],    // 11: steam slate border
    [220, 230, 246],   // 12: steam mid
    [253, 254, 255]    // 13: steam core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const steam = new Uint8Array(S * S);

  function setPx(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    buf[yi * S + xi] = c;
  }

  function drawMug(cx, rimY) {
    const rx = 20.5;
    const ry = 8.4;
    const botY = 62;

    // Chunky cozy mug handle on right
    const hx = cx + 19.8;
    const hy = rimY + 15.0;
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -3; dx <= 11; dx++) {
        const dOuter = (dx / 9.2) ** 2 + (dy / 10.2) ** 2;
        const dInner = ((dx - 0.5) / 4.4) ** 2 + (dy / 5.4) ** 2;
        if (dOuter <= 1.0 && dInner >= 1.0 && dx > -2.5) {
          let c = 4;
          if (dy < -5) c = 6;
          else if (dy < -1.8) c = 5;
          else if (dy > 4.5 || dx > 6.5) c = 2;
          else if (dInner < 1.38) c = 3;
          setPx(grid, hx + dx, hy + dy, c);
        }
      }
    }

    // Round cozy mug belly
    for (let y = rimY; y <= botY; y++) {
      const v = (y - rimY) / (botY - rimY);
      const belly = Math.sin(Math.pow(v, 0.85) * Math.PI) * 2.2;
      const taper = Math.pow(Math.max(0, 1 - Math.pow(v, 3.0)), 0.35);
      const hw = (rx + belly) * (0.72 + 0.28 * taper);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 1.8 + 3.0 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        let c = 4;
        if (u < -0.52) c = 5;
        else if (u < 0.12) c = 4;
        else if (u < 0.55) c = 3;
        else c = 2;
        if (y > botArc - 2.6) c = 2;
        // Glossy vertical glazed highlight streak
        if (u > -0.68 && u < -0.44 && v > 0.18 && v < 0.72) c = 6;
        // Subtle cream-clay rim band
        if (v > 0.12 && v < 0.18 && u > -0.82 && u < 0.82) c = u < 0 ? 5 : 3;
        setPx(grid, x, y, c);
      }
    }

    // Thick cozy glazed rim ellipse
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 0.5); x <= Math.round(cx + rx + 0.5); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.74) {
          let c = 6;
          if (ny > 0.35 && nx > 0.3) c = 3;
          else if (nx > 0.55) c = 3;
          else if (d > 0.90 && ny > 0.15) c = 2;
          setPx(grid, x, y, c);
        } else if (d < 0.74 && d >= 0.62) {
          setPx(grid, x, y, ny < 0 ? 2 : 4);
        }
      }
    }
  }

  function drawCocoa(cx, rimY, t) {
    const p = (t / N) * Math.PI * 2;
    const rx = 17.0;
    const ry = 6.6;
    const waveR = (t / N) * 0.9;
    for (let y = Math.round(rimY - ry); y <= Math.round(rimY + ry); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - rimY) / ry;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);
        let c = 8;
        if (r > 0.85 || ny < -0.58) c = 7;
        else if (nx < -0.18 && ny < 0.32) c = 9;
        // Expanding gentle concentric sheen ripple in center
        if (Math.abs(r - (waveR * 0.82)) < 0.085 && r < 0.74) c = 10;
        if (Math.abs(r - ((waveR + 0.5) % 1) * 0.82) < 0.065 && r < 0.64) c = 9;
        // Cozy front sheen dot
        if (nx > -0.55 && nx < -0.25 && ny > 0.08 && ny < 0.38) c = 10;
        setPx(grid, x, y, c);
      }
    }
  }

  function drawSteam(cx, rimY, t) {
    steam.fill(0);
    // Two gentle sweet rising ribbons
    for (let k = 0; k < 2; k++) {
      const phase = (t / N + k * 0.5) % 1;
      const base = rimY - 5 - k * 2;
      const bx = cx + (k === 0 ? -7.5 : 7.0);
      for (let i = 0; i < 16; i++) {
        const s = i / 15;
        const py = base - s * 20;
        if (py < 4) continue;
        const px = bx + Math.sin(s * 4.5 - phase * Math.PI * 2 + k) * 2.6;
        const thick = (s < 0.14 || s > 0.86) ? 0.85 : 1.35;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx * dx + dy * dy <= thick * thick + 0.1) {
              setPx(steam, px + dx, py + dy, dx < 0 && dy <= 0 ? 13 : 12);
            }
          }
        }
      }
    }
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (steam[i] !== 0) {
          out[i] = steam[i];
        } else if (out[i] === 0) {
          if (steam[i - 1] !== 0 || steam[i + 1] !== 0 || steam[i - S] !== 0 || steam[i + S] !== 0) {
            out[i] = 11;
          }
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
    drawMug(31, 31);
    drawCocoa(31, 31, t);
    applyOutline();
    drawSteam(31, 31, t);
    flush();
    return canvas;
  };
})();
return hot_cocoa_mug_16bit;
},
function(){
const marshmallow_cocoa_16bit = (() => {
  // マシュマロココア　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [38, 26, 26],      // 1: dark chromatic outline
    // Warm cream ceramic mug (cool shadow so it pops cleanly on light slate)
    [138, 128, 118],   // 2: cream deep shade
    [184, 172, 152],   // 3: cream shade
    [220, 206, 180],   // 4: cream mid
    [244, 232, 206],   // 5: cream light
    [255, 250, 234],   // 6: cream highlight
    // Rich dark cocoa
    [48, 24, 16],      // 7: cocoa deep shadow
    [84, 44, 26],      // 8: cocoa mid
    [126, 72, 42],     // 9: cocoa light
    // Pure white marshmallows
    [164, 178, 202],   // 10: marshmallow shadow
    [224, 230, 242],   // 11: marshmallow shade
    [255, 254, 250],   // 12: marshmallow pure white
    // Steam
    [94, 108, 138],    // 13: steam slate border
    [220, 230, 246],   // 14: steam mid
    [253, 254, 255]    // 15: steam core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const steam = new Uint8Array(S * S);

  function setPx(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    buf[yi * S + xi] = c;
  }

  function drawMarshmallow(mx, my) {
    // Plump cylindrical pillow marshmallow outlined in dark chromatic ink
    const hw = 4.6;
    const hh = 3.2;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const rx = dx / hw;
        const ry = dy / hh;
        const d = rx * rx + ry * ry;
        if (d > 1.32) continue;
        if (d > 0.88) {
          setPx(grid, mx + dx, my + dy, 1);
          continue;
        }
        let c = 12;
        if (dy > 1.0) c = 10;
        else if (dx > 2.2 || dy > 0.2) c = 11;
        setPx(grid, mx + dx, my + dy, c);
      }
    }
    // Slight cylindrical top crease separating flat top from side
    setPx(grid, mx - 2, my, 11);
    setPx(grid, mx - 1, my + 0.5, 11);
    setPx(grid, mx + 1, my + 0.5, 11);
  }

  function drawMug(cx, rimY) {
    const rx = 21.0;
    const ry = 8.8;
    const botY = 63;

    // Cozy handle on right
    const hx = cx + 20.5;
    const hy = rimY + 14.5;
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -3; dx <= 11; dx++) {
        const dOuter = (dx / 9.0) ** 2 + (dy / 10.0) ** 2;
        const dInner = ((dx - 0.5) / 4.4) ** 2 + (dy / 5.4) ** 2;
        if (dOuter <= 1.0 && dInner >= 1.0 && dx > -2.5) {
          let c = 4;
          if (dy < -5) c = 6;
          else if (dy < -1.8) c = 5;
          else if (dy > 4.5 || dx > 6.5) c = 2;
          else if (dInner < 1.38) c = 3;
          setPx(grid, hx + dx, hy + dy, c);
        }
      }
    }

    // Rounded cream mug belly
    for (let y = rimY; y <= botY; y++) {
      const v = (y - rimY) / (botY - rimY);
      const belly = Math.sin(Math.pow(v, 0.85) * Math.PI) * 1.6;
      const taper = Math.pow(Math.max(0, 1 - Math.pow(v, 3.0)), 0.35);
      const hw = (rx + belly) * (0.74 + 0.26 * taper);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 1.8 + 3.0 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        let c = 4;
        if (u < -0.52) c = 5;
        else if (u < 0.14) c = 4;
        else if (u < 0.56) c = 3;
        else c = 2;
        if (y > botArc - 2.6) c = 2;
        if (u > -0.68 && u < -0.44 && v > 0.18 && v < 0.72) c = 6;
        // Cute subtle warm tan band near bottom
        if (v > 0.70 && v < 0.80 && u > -0.92 && u < 0.92) c = u < 0 ? 3 : 2;
        setPx(grid, x, y, c);
      }
    }

    // Rim ellipse
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 0.5); x <= Math.round(cx + rx + 0.5); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.74) {
          let c = 6;
          if (ny > 0.35 && nx > 0.3) c = 3;
          else if (nx > 0.55) c = 3;
          else if (d > 0.90 && ny > 0.15) c = 2;
          setPx(grid, x, y, c);
        } else if (d < 0.74 && d >= 0.62) {
          setPx(grid, x, y, ny < 0 ? 2 : 4);
        }
      }
    }
  }

  function drawCocoaAndMallows(cx, rimY, t) {
    const p = (t / N) * Math.PI * 2;
    const rx = 17.5;
    const ry = 6.8;

    for (let y = Math.round(rimY - ry); y <= Math.round(rimY + ry); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - rimY) / ry;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        let c = 8;
        if (r2 > 0.72 || ny < -0.58) c = 7;
        else if (nx < -0.15) c = 9;
        setPx(grid, x, y, c);
      }
    }

    // Three plump white marshmallows bobbing sequentially in cocoa
    const m1 = Math.sin(p) * 1.4;
    const m2 = Math.sin(p + 2.1) * 1.4;
    const m3 = Math.sin(p + 4.2) * 1.4;
    drawMarshmallow(cx - 7.0, rimY - 2.2 + m1);
    drawMarshmallow(cx + 6.5, rimY - 1.5 + m2);
    drawMarshmallow(cx + 0.0, rimY + 1.8 + m3);
  }

  function drawSteam(cx, rimY, t) {
    steam.fill(0);
    const prog = t / N;
    for (let i = 0; i < 16; i++) {
      const s = i / 15;
      const py = rimY - 8 - s * 18;
      if (py < 4) continue;
      const px = cx - 2 + Math.sin(s * 5.0 - prog * Math.PI * 2) * 2.4;
      setPx(steam, px, py, s < 0.65 ? 15 : 14);
      if (s > 0.1 && s < 0.85) setPx(steam, px + 1, py, 14);
    }
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (steam[i] !== 0) out[i] = steam[i];
        else if (out[i] === 0 && (steam[i - 1] || steam[i + 1] || steam[i - S] || steam[i + S])) out[i] = 13;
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
    drawMug(31, 32);
    drawCocoaAndMallows(31, 32, t);
    applyOutline();
    drawSteam(31, 32, t);
    flush();
    return canvas;
  };
})();
return marshmallow_cocoa_16bit;
},
function(){
const genmaicha_cup_16bit = (() => {
  // 玄米茶　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [36, 26, 24],      // 1: dark chromatic outline
    // Rustic light-brown pottery yunomi
    [110, 78, 56],     // 2: clay deep shade / foot ring
    [152, 114, 82],    // 3: pottery shadow
    [192, 152, 114],   // 4: pottery warm mid
    [220, 184, 146],   // 5: pottery light
    [242, 214, 178],   // 6: pottery glazed rim highlight
    // Clear yellow-green genmaicha tea
    [118, 122, 40],    // 7: tea deep edge
    [164, 166, 54],    // 8: tea warm yellow-green
    [206, 206, 86],    // 9: tea sunlit bright
    [234, 232, 136],   // 10: tea glossy glint
    // Toasted roasted genmai rice grains & popped white
    [130, 72, 28],     // 11: roasted brown grain
    [186, 118, 48],    // 12: toasted amber grain
    [252, 242, 212],   // 13: puffed popped grain
    // Steam
    [94, 108, 138],    // 14: steam slate border
    [220, 230, 246],   // 15: steam mid
    [253, 254, 255]    // 16: steam core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const steam = new Uint8Array(S * S);

  function setPx(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    buf[yi * S + xi] = c;
  }

  function drawYunomi(cx, rimY) {
    const rx = 18.8;
    const ry = 7.8;
    const botY = 61;

    // Un-glazed stoneware foot ring (koudai)
    for (let y = botY - 4; y <= botY; y++) {
      const hw = 12.6 - (y - (botY - 4)) * 0.35;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        setPx(grid, x, y, y === botY ? 2 : (u < -0.25 ? 3 : 2));
      }
    }

    // Handleless rustic ribbed pottery body
    for (let y = rimY; y <= botY - 3; y++) {
      const v = (y - rimY) / (botY - 3 - rimY);
      const rib = Math.sin(v * Math.PI * 10.0) * 0.55;
      const hw = 18.8 - v * 3.8 + rib * 0.6;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        let c = 4;
        if (u < -0.52) c = 5;
        else if (u < 0.12) c = 4;
        else if (u < 0.55) c = 3;
        else c = 2;
        if (rib > 0.35 && u < 0.45) c = Math.min(6, c + 1);
        else if (rib < -0.35) c = Math.max(2, c - 1);
        if (v > 0.86) c = 2;
        // Organic clay speckles
        if (((x * 13 + y * 29) % 41) === 0 && u > -0.7 && u < 0.7) c = 2;
        // Subtle glossy ceramic glaze streak on left
        if (u > -0.66 && u < -0.48 && v > 0.18 && v < 0.65) c = 6;
        setPx(grid, x, y, c);
      }
    }

    // Thick hand-thrown ceramic rim ellipse
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 0.5); x <= Math.round(cx + rx + 0.5); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.72) {
          let c = 6;
          if (ny > 0.35 && nx > 0.3) c = 3;
          else if (nx > 0.55) c = 3;
          else if (d > 0.90 && ny > 0.15) c = 2;
          setPx(grid, x, y, c);
        } else if (d < 0.72 && d >= 0.60) {
          setPx(grid, x, y, ny < 0 ? 2 : 3);
        }
      }
    }
  }

  function drawTeaAndRice(cx, rimY, t) {
    const p = (t / N) * Math.PI * 2;
    const rx = 15.2;
    const ry = 6.2;

    for (let y = Math.round(rimY - ry); y <= Math.round(rimY + ry); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - rimY) / ry;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        let c = 8;
        if (r2 > 0.74 || ny < -0.55) c = 7;
        else if (nx < -0.2 && ny < 0.28) c = 9;
        if (nx > -0.55 && nx < -0.22 && ny > 0.0 && ny < 0.3) c = 10;
        setPx(grid, x, y, c);
      }
    }

    // Floating roasted brown rice grains & popped white rice slowly orbiting
    const grains = [
      { rad: 0.48, a0: 0.2, pop: false },
      { rad: 0.35, a0: 1.5, pop: true },
      { rad: 0.58, a0: 2.7, pop: false },
      { rad: 0.44, a0: 3.9, pop: false },
      { rad: 0.28, a0: 4.8, pop: true },
      { rad: 0.62, a0: 5.5, pop: false }
    ];
    for (const g of grains) {
      const ang = g.a0 + p * 0.45;
      const gx = Math.round(cx + Math.cos(ang) * rx * g.rad);
      const gy = Math.round(rimY + Math.sin(ang) * ry * g.rad);
      if (g.pop) {
        setPx(grid, gx, gy, 13);
        setPx(grid, gx + 1, gy, 13);
        setPx(grid, gx, gy - 1, 13);
        setPx(grid, gx + 1, gy + 1, 12);
      } else {
        setPx(grid, gx - 1, gy, 11);
        setPx(grid, gx, gy, 12);
        setPx(grid, gx + 1, gy, 11);
      }
    }
  }

  function drawSteam(cx, rimY, t) {
    steam.fill(0);
    const prog = t / N;
    for (let i = 0; i < 16; i++) {
      const s = i / 15;
      const py = rimY - 5 - s * 20;
      if (py < 4) continue;
      const px = cx - 1 + Math.sin(s * 5.2 - prog * Math.PI * 2) * 2.8;
      // Gently tapers and fades away near top
      const keep = s < 0.78 || (i % 2 === 0);
      if (!keep) continue;
      setPx(steam, px, py, s < 0.55 ? 16 : 15);
      if (s > 0.1 && s < 0.68) setPx(steam, px + 1, py, 15);
    }
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (steam[i] !== 0) out[i] = steam[i];
        else if (out[i] === 0 && (steam[i - 1] || steam[i + 1] || steam[i - S] || steam[i + S])) out[i] = 14;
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
    drawYunomi(34, 30);
    drawTeaAndRice(34, 30, t);
    applyOutline();
    drawSteam(34, 30, t);
    flush();
    return canvas;
  };
})();
return genmaicha_cup_16bit;
}
]);
