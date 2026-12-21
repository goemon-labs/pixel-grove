window.pixelBatch("2711-16bit",[
function(){
const kyusu_green_tea_16bit = (() => {
  // 急須の緑茶　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [34, 18, 18],      // 1: dark chromatic outline
    // Red-clay Tokoname shudei kyusu teapot
    [92, 34, 24],      // 2: clay deep shadow
    [136, 54, 34],     // 3: clay shade
    [178, 78, 48],     // 4: clay warm vermilion-brown
    [214, 110, 72],    // 5: clay light
    [244, 158, 116],   // 6: clay satin highlight
    // Clear green tea droplet
    [68, 134, 48],     // 7: tea deep green
    [134, 198, 76],    // 8: tea bright green
    [214, 244, 168],   // 9: tea glint highlight
    // Steam from lid hole
    [94, 108, 138],    // 10: steam slate border
    [220, 230, 246],   // 11: steam mid
    [253, 254, 255]    // 12: steam core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const steam = new Uint8Array(S * S);

  function setPx(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    buf[yi * S + xi] = c;
  }

  function drawKyusu(cx, cy, t) {
    const p = (t / N) * Math.PI * 2;

    // 1. Short angled pouring spout on the left
    for (let s = 0; s <= 12; s++) {
      const u = s / 12;
      const sx = cx - 12 - u * 11;
      const sy = cy + 4 - u * 11;
      const thick = 4.2 - u * 1.7;
      for (let d = -Math.ceil(thick); d <= Math.ceil(thick); d++) {
        let c = 4;
        if (d < -thick * 0.4) c = 5;
        else if (d > thick * 0.4) c = 2;
        else if (d > 0) c = 3;
        setPx(grid, sx + d * 0.5, sy + d * 0.85, c);
      }
      if (s === 12) {
        setPx(grid, sx - 1, sy, 2);
        setPx(grid, sx - 1, sy + 1, 2);
      }
    }

    // 2. Classic yokode straight hollow clay side handle extending right
    for (let s = 0; s <= 13; s++) {
      const u = s / 13;
      const hx = cx + 14 + u * 14;
      const hy = cy - 1 - u * 4.2;
      const r = 3.0 + u * 0.7;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        let c = 4;
        if (dy < -1.4) c = 6;
        else if (dy < 0.2) c = 5;
        else if (dy > 1.7) c = 2;
        else c = 3;
        setPx(grid, hx, hy + dy, c);
      }
    }
    // Rounded end cap of yokode handle
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -1; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 9) setPx(grid, cx + 29 + dx, cy - 5 + dy, dx > 0 ? 2 : 3);
      }
    }

    // 3. Round bulbous shudei teapot belly
    const rx = 18.2;
    const ry = 14.8;
    for (let y = Math.round(cy - ry); y <= Math.round(cy + ry); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const flatten = ny > 0.7 ? 1.0 - (ny - 0.7) * 0.8 : 1.0;
        const d = nx * nx + ny * ny;
        if (d > flatten) continue;
        if (ny > 0.90) continue;
        let c = 4;
        if (ny > 0.56 || nx > 0.58) c = 2;
        else if (nx > 0.22 || ny > 0.30) c = 3;
        else if (nx < -0.30 && ny < 0.15) c = 5;
        if (nx > -0.62 && nx < -0.30 && ny > -0.45 && ny < 0.15) c = 6;
        // Subtle traditional carved rim band
        if (Math.abs(ny + 0.50) < 0.08) c = nx < 0.2 ? 3 : 2;
        // Subtle clay speckle
        if (((x * 17 + y * 31) % 53) === 0 && c === 4) c = 3;
        setPx(grid, x, y, c);
      }
    }

    // 4. Flat seated bottom foot ring
    for (let x = cx - 11; x <= cx + 11; x++) {
      setPx(grid, x, cy + 15, 2);
      setPx(grid, x, cy + 14, Math.abs(x - cx) < 6 ? 3 : 2);
    }

    // 5. Recessed domed lid with tiny steam hole
    const lidY = cy - 11.5;
    for (let y = Math.round(lidY - 6); y <= Math.round(lidY + 5); y++) {
      for (let x = cx - 13; x <= cx + 13; x++) {
        const nx = (x - cx) / 12.2;
        const ny = (y - lidY) / 5.4;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let c = 4;
        if (ny < -0.25 && nx < 0.15) c = 5;
        else if (nx > 0.45 || ny > 0.45) c = 2;
        else if (ny > 0.15) c = 3;
        if (d > 0.85 && ny > 0.2) c = 2;
        setPx(grid, x, y, c);
      }
    }
    // Lid center rim ring + plump button knob
    const ky = lidY - 6.0;
    for (let y = ky - 3; y <= ky + 3; y++) {
      for (let x = cx - 4; x <= cx + 4; x++) {
        const d = ((x - cx) / 3.8) ** 2 + ((y - ky) / 2.8) ** 2;
        if (d <= 1.0) {
          let c = d < 0.45 && x <= cx && y < ky ? 6 : (x > cx + 1 || y > ky + 1 ? 2 : (x < cx ? 5 : 4));
          setPx(grid, x, y, c);
        }
      }
    }
    // Tiny steam air-hole on right side of lid
    setPx(grid, cx + 6, lidY - 2, 1);
    setPx(grid, cx + 7, lidY - 2, 1);

    // 6. Glistening green tea drop hanging & swelling from spout tip
    const dropScale = 0.5 + 0.5 * Math.sin(p);
    const dx = cx - 25;
    const dy = cy - 5 + dropScale * 1.6;
    setPx(grid, dx, dy - 1, 7);
    setPx(grid, dx - 1, dy, 8);
    setPx(grid, dx, dy, 9);
    setPx(grid, dx + 1, dy, 7);
    if (dropScale > 0.35) {
      setPx(grid, dx - 1, dy + 1, 8);
      setPx(grid, dx, dy + 1, 8);
      setPx(grid, dx + 1, dy + 1, 7);
      setPx(grid, dx, dy + 2, 7);
    }
  }

  function drawSteam(cx, cy, t) {
    steam.fill(0);
    // Cute puffy steam rising sequentially from lid air hole
    for (let k = 0; k < 2; k++) {
      const prog = ((t / N) + k * 0.5) % 1;
      const py = (cy - 16) - prog * 18;
      if (py < 4) continue;
      const px = cx + 7 + Math.sin(prog * Math.PI * 2 + k) * 2.2;
      const r = prog < 0.3 ? 1.3 : (prog < 0.72 ? 2.1 : 1.5);
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.2) {
            setPx(steam, px + dx, py + dy, dx <= 0 && dy <= 0 ? 12 : 11);
          }
        }
      }
    }
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (steam[i] !== 0) out[i] = steam[i];
        else if (out[i] === 0 && (steam[i - 1] || steam[i + 1] || steam[i - S] || steam[i + S])) out[i] = 10;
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
    drawKyusu(33, 44, t);
    applyOutline();
    drawSteam(33, 44, t);
    flush();
    return canvas;
  };
})();
return kyusu_green_tea_16bit;
},
function(){
const roasted_hojicha_16bit = (() => {
  // ほうじ茶　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [28, 20, 20],      // 1: dark chromatic outline
    // Dark earthy stoneware yunomi
    [54, 42, 36],      // 2: stoneware deep shadow
    [82, 64, 54],      // 3: stoneware dark mid
    [116, 92, 74],     // 4: stoneware mid warm clay
    [148, 120, 96],    // 5: stoneware light rim / glaze
    [186, 158, 130],   // 6: ceramic satin highlight
    // Clear amber-brown roasted hojicha tea
    [98, 46, 18],      // 7: hojicha deep edge
    [154, 78, 26],     // 8: hojicha amber mid
    [206, 124, 44],    // 9: hojicha glowing amber
    [244, 188, 96],    // 10: light ring glint
    // Steam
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

  function drawYunomi(cx, rimY) {
    const rx = 18.2;
    const ry = 7.6;
    const botY = 61;

    // Stoneware foot ring
    for (let y = botY - 4; y <= botY; y++) {
      const hw = 12.2 - (y - (botY - 4)) * 0.3;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        setPx(grid, x, y, y === botY ? 2 : (u < -0.25 ? 4 : 3));
      }
    }

    // Tapered rustic dark earthy yunomi body
    for (let y = rimY; y <= botY - 3; y++) {
      const v = (y - rimY) / (botY - 3 - rimY);
      const hw = rx - v * 3.0 + Math.sin(v * Math.PI) * 1.4;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        let c = 4;
        if (u < -0.52) c = 5;
        else if (u < 0.14) c = 4;
        else if (u < 0.56) c = 3;
        else c = 2;
        // Organic horizontal brushed glaze accent band
        if (v > 0.34 && v < 0.44) c = u < 0 ? 5 : 3;
        if (v > 0.85) c = 2;
        // Fine mineral clay speckles
        if (((x * 19 + y * 23) % 37) === 0 && u > -0.7 && u < 0.7) c = 5;
        if (((x * 11 + y * 31) % 43) === 0 && u > -0.7 && u < 0.7) c = 2;
        // Subtle left highlight
        if (u > -0.66 && u < -0.48 && v > 0.15 && v < 0.72) c = 6;
        setPx(grid, x, y, c);
      }
    }

    // Thick earthy ceramic rim ellipse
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

  function drawTea(cx, rimY, t) {
    const p = (t / N) * Math.PI * 2;
    const rx = 14.8;
    const ry = 6.0;
    const ringR = 0.24 + 0.28 * (0.5 + 0.5 * Math.sin(p));
    for (let y = Math.round(rimY - ry); y <= Math.round(rimY + ry); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - rimY) / ry;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);
        let c = 8;
        if (r > 0.85 || ny < -0.58) c = 7;
        else if (nx < -0.2 && ny < 0.3) c = 9;
        // Softly oscillating glowing amber light ring
        if (Math.abs(r - ringR) < 0.08 && r < 0.72) c = 10;
        if (nx > -0.52 && nx < -0.22 && ny > 0.05 && ny < 0.3) c = 10;
        setPx(grid, x, y, c);
      }
    }
  }

  function drawSteam(cx, rimY, t) {
    steam.fill(0);
    for (let k = 0; k < 2; k++) {
      const phase = (t / N + k * 0.45) % 1;
      const bx = cx + (k === 0 ? -6.5 : 5.5);
      for (let i = 0; i < 16; i++) {
        const s = i / 15;
        const py = rimY - 5 - s * 20;
        if (py < 4) continue;
        const px = bx + Math.sin(s * 4.6 - phase * Math.PI * 2 + k * 1.6) * 2.3;
        setPx(steam, px, py, s < 0.65 ? 13 : 12);
        if (s > 0.14 && s < 0.75) setPx(steam, px + 1, py, 12);
      }
    }
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (steam[i] !== 0) out[i] = steam[i];
        else if (out[i] === 0 && (steam[i - 1] || steam[i + 1] || steam[i - S] || steam[i + S])) out[i] = 11;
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
    drawTea(34, 30, t);
    applyOutline();
    drawSteam(34, 30, t);
    flush();
    return canvas;
  };
})();
return roasted_hojicha_16bit;
},
function(){
const barley_tea_16bit = (() => {
  // 麦茶　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [32, 24, 32],      // 1: dark chromatic outline
    // Clear glass tones
    [98, 128, 160],    // 2: glass deep shade
    [154, 184, 214],   // 3: glass mid
    [208, 230, 246],   // 4: glass light
    [253, 254, 255],   // 5: glass bright highlight
    // Clear cool amber-brown barley tea (mugicha)
    [92, 46, 18],      // 6: mugicha deep shadow
    [142, 78, 30],     // 7: mugicha rich brown-amber
    [190, 118, 48],    // 8: mugicha glowing amber
    [230, 174, 96],    // 9: mugicha sunlit highlight
    // Ice cubes
    [156, 198, 224],   // 10: ice shadow
    [208, 236, 250],   // 11: ice mid
    [250, 254, 255]    // 12: ice glint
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
    return 18.4 + Math.sin(v * Math.PI) * 3.2 - v * 2.8;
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
    const cx = 36;
    const topY = 14;
    const botY = 63;
    const liqY = 23;
    const ry = 6.8;

    const hwTop = halfW(topY, topY, botY);
    for (let y = Math.round(topY - ry); y <= Math.round(topY + 1); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny <= 0.1) setPx(x, y, d > 0.78 ? 4 : 3);
      }
    }

    for (let y = topY; y <= botY; y++) {
      const hw = halfW(y, topY, botY);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 1.5 + 3.4 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (y > botArc - 4.4) {
          setPx(x, y, y > botArc - 2.0 ? 2 : (u < -0.25 ? 5 : 3));
          continue;
        }
        if (Math.abs(u) > 0.88) {
          setPx(x, y, u < 0 ? 4 : 2);
          continue;
        }
        if (y < liqY) {
          setPx(x, y, u < -0.3 ? 4 : 3);
          continue;
        }
        // Clear luminous summer barley tea
        let col = 7;
        if (u > 0.45 || y > botArc - 8.5) col = 6;
        else if (u < -0.38) col = 8;
        if (u > -0.62 && u < -0.28 && y > liqY + 8 && y < botArc - 13) col = 9;
        setPx(x, y, col);
      }
    }

    // Two tilting clear ice cubes
    const tilt1 = 0.24 + Math.sin(p) * 0.12;
    const tilt2 = -0.26 + Math.cos(p) * 0.12;
    drawIce(cx - 6.0, 26 + Math.sin(p) * 1.4, 9, tilt1);
    drawIce(cx + 6.0, 28 + Math.cos(p) * 1.5, 9, tilt2);

    // Liquid top ellipse
    const hwL = halfW(liqY, topY, botY) - 1.8;
    for (let y = Math.round(liqY - 5.2); y <= Math.round(liqY + 5.2); y++) {
      for (let x = Math.round(cx - hwL); x <= Math.round(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const ny = (y - liqY) / 5.0;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d > 0.72) setPx(x, y, ny < 0 ? 6 : 9);
      }
    }

    // Front rim lip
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

    // Crisp left vertical specular highlight
    for (let y = topY + 6; y <= botY - 8; y++) {
      const hw = halfW(y, topY, botY);
      const lx = Math.round(cx - hw * 0.68);
      setPx(lx, y, 5);
      if (y % 6 !== 0 && y < botY - 15) setPx(lx + 1, y, 4);
    }

    // One sliding transparent water droplet running down the side
    const dp = ((t + 12) % N) / N;
    if (dp < 0.88) {
      const dy = 24 + (dp / 0.88) * 34;
      const dhw = halfW(dy, topY, botY);
      const dx = cx + dhw * 0.56;
      setPx(dx, dy - 1, 5);
      setPx(dx - 1, dy, 4);
      setPx(dx, dy, 5);
      setPx(dx + 1, dy, 2);
      setPx(dx, dy + 1, 4);
      setPx(dx, dy + 2, 2);
      if (dp > 0.08) setPx(dx, dy - 3, 4);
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
return barley_tea_16bit;
},
function(){
const matcha_bowl_16bit = (() => {
  // 立てた抹茶　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [22, 18, 26],      // 1: dark chromatic outline
    // Rustic hand-shaped black Raku chawan tea bowl (rich warm-charcoal tones!)
    [40, 34, 42],      // 2: raku deep charcoal
    [66, 58, 68],      // 3: raku dark matte mid
    [98, 88, 98],      // 4: raku matte plum-slate
    [132, 122, 134],   // 5: raku subtle satin sheen
    [172, 162, 174],   // 6: ceramic edge highlight
    // Vibrant whisked jade matcha & creamy microfoam
    [34, 88, 38],      // 7: matcha deep pool shadow
    [58, 132, 52],     // 8: matcha vivid rich green
    [96, 174, 72],     // 9: matcha bright frothy foam
    [150, 212, 112],   // 10: matcha creamy microfoam crest
    [206, 238, 168],   // 11: finest sunlit foam bubble highlight
    // Delicate steam
    [94, 108, 138],    // 12: steam slate border
    [220, 230, 246],   // 13: steam mid
    [253, 254, 255]    // 14: steam core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const steam = new Uint8Array(S * S);

  function setPx(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    buf[yi * S + xi] = c;
  }

  function drawChawan(cx, rimY) {
    const rx = 25.4;
    const ry = 10.6;
    const botY = 61;

    // Low broad unglazed stoneware foot ring
    for (let y = botY - 3; y <= botY; y++) {
      const hw = 13.8 - (y - (botY - 3)) * 0.4;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        setPx(grid, x, y, y === botY ? 2 : (u < -0.2 ? 4 : 3));
      }
    }

    // Chunky organic hand-built black Raku bowl body
    for (let y = rimY - 1; y <= botY - 2; y++) {
      const v = Math.max(0, (y - rimY) / (botY - 2 - rimY));
      // Slight rustic hand-shaped contour asymmetry
      const wobble = Math.sin(v * 6.5) * 0.7;
      const curve = Math.pow(Math.max(0, 1 - Math.pow(v, 2.5)), 0.42);
      const hw = 14.0 + (rx - 14.0) * curve + wobble;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        let c = 3;
        if (u < -0.52) c = 4;
        else if (u < 0.14) c = 3;
        else c = 2;
        if (v > 0.85) c = 2;
        // Subtle matte clay texture facets
        if (Math.sin(x * 0.6 + y * 0.4) > 0.72 && u < 0.3 && c === 3) c = 4;
        if (((x * 13 + y * 19) % 31) === 0 && u > -0.7 && u < 0.6) c = 2;
        // Soft curved kiln-glaze highlight on left
        if (u > -0.68 && u < -0.42 && v > 0.22 && v < 0.68) c = u < -0.52 ? 5 : 4;
        if (u > -0.62 && u < -0.50 && v > 0.28 && v < 0.48) c = 6;
        setPx(grid, x, y, c);
      }
    }

    // Thick hand-undulating rim lip
    for (let y = Math.round(rimY - ry - 2); y <= Math.round(rimY + ry + 2); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        const rimWave = Math.sin(nx * 5.2) * 0.08;
        const ny = (y - rimY) / ry - rimWave;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.74) {
          let c = 5;
          if (ny > 0.32 && nx > 0.28) c = 3;
          else if (nx > 0.55) c = 3;
          else if (ny < -0.4 && nx < 0.1) c = 6;
          else if (d > 0.90 && ny > 0.15) c = 2;
          setPx(grid, x, y, c);
        } else if (d < 0.74 && d >= 0.64) {
          setPx(grid, x, y, ny < 0 ? 2 : 3);
        }
      }
    }
  }

  function drawMatchaFoam(cx, rimY, t) {
    const p = (t / N) * Math.PI * 2;
    const rx = 21.0;
    const ry = 8.4;
    const puff = 0.5 + 0.5 * Math.sin(p);

    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - rimY) / ry;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);
        // Fine creamy whisked foam mound gently breathing in center
        let c = 9;
        if (r > 0.88) c = 7;
        else if (r > 0.74) c = 8;
        else if (r < 0.44 + puff * 0.10 && nx < 0.22 && ny < 0.28) c = 10;
        else if (nx > 0.42 || ny > 0.48) c = 8;
        // Creamy microfoam bubble speckles
        const sp = (x * 17 + y * 29) % 19;
        if (r < 0.76 && sp === 0) c = 11;
        else if (r < 0.76 && sp === 5) c = 8;
        if (r < 0.28 && Math.abs(nx + 0.1) < 0.2 && Math.abs(ny + 0.08) < 0.22 && puff > 0.35) c = 11;
        setPx(grid, x, y - (r < 0.42 ? Math.round(puff * 1.1) : 0), c);
      }
    }
  }

  function drawSteam(cx, rimY, t) {
    steam.fill(0);
    // Faint delicate white steam rising slowly
    const prog = t / N;
    for (let i = 0; i < 14; i++) {
      const s = i / 13;
      const py = rimY - 9 - s * 18;
      if (py < 4) continue;
      const px = cx - 4 + Math.sin(s * 4.5 - prog * Math.PI * 2) * 3.0;
      if (s > 0.75 && i % 2 === 1) continue;
      setPx(steam, px, py, s < 0.55 ? 14 : 13);
      if (s > 0.15 && s < 0.6) setPx(steam, px + 1, py, 13);
    }
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (steam[i] !== 0) out[i] = steam[i];
        else if (out[i] === 0 && (steam[i - 1] || steam[i + 1] || steam[i - S] || steam[i + S])) out[i] = 12;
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
    drawChawan(35, 34);
    drawMatchaFoam(35, 34, t);
    applyOutline();
    drawSteam(35, 34, t);
    flush();
    return canvas;
  };
})();
return matcha_bowl_16bit;
},
function(){
const herbal_tea_cup_16bit = (() => {
  // ハーブティー　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 20, 30],      // 1: dark chromatic outline
    // Clear delicate glass teacup
    [104, 130, 160],   // 2: glass deep shade
    [160, 188, 216],   // 3: glass mid
    [214, 232, 248],   // 4: glass light
    [253, 254, 255],   // 5: glass highlight
    // Vivid ruby-red herbal tea
    [118, 16, 36],     // 6: deep ruby shadow
    [176, 26, 52],     // 7: vibrant ruby mid
    [224, 54, 78],     // 8: glowing translucent red
    [250, 118, 134],   // 9: warm rosy surface sheen
    // Floating red hibiscus flower petals
    [146, 18, 44],     // 10: petal dark edge
    [214, 38, 66],     // 11: petal mid
    [252, 136, 152],   // 12: petal bright edge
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

  function drawCup(cx, rimY, t) {
    const p = (t / N) * Math.PI * 2;
    const rx = 21.8;
    const ry = 9.4;
    const botY = 60;

    // Graceful curved clear glass handle on right
    const hx = cx + 21.0;
    const hy = rimY + 12.0;
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -3; dx <= 11; dx++) {
        const dOuter = (dx / 8.8) ** 2 + (dy / 8.2) ** 2;
        const dInner = ((dx - 0.3) / 4.8) ** 2 + (dy / 4.6) ** 2;
        if (dOuter <= 1.0 && dInner >= 1.0 && dx > -2.5) {
          let c = 4;
          if (dy < -4.2) c = 5;
          else if (dy > 4.2 || dx > 6.5) c = 2;
          else if (dInner < 1.32) c = 3;
          setPx(grid, hx + dx, hy + dy, c);
        }
      }
    }

    // Short clear glass foot ring
    for (let y = botY - 3; y <= botY; y++) {
      const hw = 10.6 - (y - (botY - 3)) * 0.4;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        setPx(grid, x, y, y === botY ? 2 : (u < -0.2 ? 5 : 3));
      }
    }

    // Clear glass teacup bowl filled with glowing ruby herbal tea
    for (let y = rimY; y <= botY - 2; y++) {
      const v = (y - rimY) / (botY - 2 - rimY);
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.0)));
      const hw = 10.6 + (rx - 10.6) * curve;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 0.89) {
          setPx(grid, x, y, u < 0 ? 4 : 2);
          continue;
        }
        if (y > botY - 5.2) {
          setPx(grid, x, y, y > botY - 3.2 ? 2 : (u < -0.2 ? 5 : 3));
          continue;
        }
        let col = 7;
        if (u > 0.48 || v > 0.78) col = 6;
        else if (u < -0.35 && v < 0.65) col = 8;
        if (u > -0.62 && u < -0.30 && v > 0.25 && v < 0.62) col = 9;
        setPx(grid, x, y, col);
      }
    }

    // Liquid surface ellipse
    const lrx = 18.8;
    const lry = 7.6;
    for (let y = Math.round(rimY - lry); y <= Math.round(rimY + lry); y++) {
      for (let x = Math.round(cx - lrx); x <= Math.round(cx + lrx); x++) {
        const nx = (x - cx) / lrx;
        const ny = (y - rimY) / lry;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        let col = 8;
        if (r2 > 0.78 || ny < -0.6) col = 6;
        else if (nx > 0.3) col = 7;
        else if (nx < -0.2 && ny > -0.2 && ny < 0.35) col = 9;
        setPx(grid, x, y, col);
      }
    }

    // Floating red flower petals slowly orbiting the ruby surface
    const petals = [
      { rad: 0.42, a0: 0.4 },
      { rad: 0.56, a0: 2.3 },
      { rad: 0.34, a0: 4.1 }
    ];
    for (const pt of petals) {
      const ang = pt.a0 + p * 0.5;
      const px = cx + Math.cos(ang) * lrx * pt.rad;
      const py = rimY + Math.sin(ang) * lry * pt.rad;
      setPx(grid, px - 2, py, 10);
      setPx(grid, px - 1, py - 1, 12);
      setPx(grid, px, py - 1, 12);
      setPx(grid, px - 1, py, 11);
      setPx(grid, px, py, 11);
      setPx(grid, px + 1, py, 10);
      setPx(grid, px + 2, py + 1, 10);
      setPx(grid, px, py + 1, 10);
    }

    // Crisp clear glass rim lip
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 0.5); x <= Math.round(cx + rx + 0.5); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.78) {
          setPx(grid, x, y, nx < 0.25 ? 5 : (nx < 0.65 ? 4 : 3));
        }
      }
    }

    // Curved specular glass streak on bowl
    for (let y = rimY + 7; y <= botY - 8; y++) {
      const v = (y - rimY) / (botY - 2 - rimY);
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.0)));
      const hw = 10.6 + (rx - 10.6) * curve;
      const lx = Math.round(cx - hw * 0.68);
      setPx(grid, lx, y, 5);
      if (y % 4 !== 0 && y < botY - 14) setPx(grid, lx + 1, y, 4);
    }
  }

  function drawSteam(cx, rimY, t) {
    steam.fill(0);
    const prog = t / N;
    for (let i = 0; i < 16; i++) {
      const s = i / 15;
      const py = rimY - 7 - s * 18;
      if (py < 4) continue;
      const px = cx - 2 + Math.sin(s * 5.2 - prog * Math.PI * 2) * 3.0;
      setPx(steam, px, py, s < 0.6 ? 15 : 14);
      if (s > 0.12 && s < 0.78) setPx(steam, px + 1, py, 14);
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
    drawCup(31, 33, t);
    applyOutline();
    drawSteam(31, 33, t);
    flush();
    return canvas;
  };
})();
return herbal_tea_cup_16bit;
},
function(){
const oolong_tea_glass_16bit = (() => {
  // 烏龍茶　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [32, 18, 22],      // 1: dark chromatic outline
    // Clear glass tones
    [98, 126, 158],    // 2: glass deep shade
    [156, 184, 214],   // 3: glass mid
    [210, 230, 246],   // 4: glass light
    [253, 254, 255],   // 5: glass highlight
    // Deep reddish-brown oolong tea
    [68, 22, 14],      // 6: oolong deep shadow
    [116, 38, 20],     // 7: oolong rich red-brown
    [168, 68, 28],     // 8: oolong bright copper-amber
    [224, 130, 56],    // 9: amber edge reflection
    // Translucent ice cubes
    [154, 186, 208],   // 10: ice cool shadow
    [206, 232, 246],   // 11: ice mid
    [248, 253, 255],   // 12: ice glint
    [192, 118, 66]     // 13: submerged amber-tinted ice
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
    return 14.8 - v * 2.2;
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
        else if (rx < -hs + 1.8 || ry < -hs + 1.8) col = submerged ? 9 : 12;
        if (Math.abs(rx) > hs - 0.85 || Math.abs(ry) > hs - 0.85) col = 1;
        setPx(cx + dx, cy + dy, col);
      }
    }
  }

  function render(t) {
    const p = (t / N) * Math.PI * 2;
    const cx = 37;
    const topY = 9;
    const botY = 66;
    const liqY = 17;
    const ry = 4.6;

    const hwTop = halfW(topY, topY, botY);
    for (let y = Math.round(topY - ry); y <= Math.round(topY + 1); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny <= 0.1) setPx(x, y, d > 0.78 ? 4 : 3);
      }
    }

    for (let y = topY; y <= botY; y++) {
      const hw = halfW(y, topY, botY);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 1.5 + 2.4 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (y > botArc - 4.4) {
          setPx(x, y, y > botArc - 2.0 ? 2 : (u < -0.2 ? 5 : 3));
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
        // Rich reddish-brown oolong tea with glowing amber edges
        let col = 7;
        if (u > 0.45 || y > botArc - 8) col = 6;
        else if (u < -0.35) col = 8;
        if (u > -0.68 && u < -0.40 && y > liqY + 10 && y < botArc - 13) col = 9;
        // Shifting amber reflection glint along right rim
        const glintY = 30 + Math.sin(p) * 10;
        if (u > 0.65 && Math.abs(y - glintY) < 4) col = 9;
        setPx(x, y, col);
      }
    }

    // Three ice cubes gently bobbing and tapping softly
    drawIce(cx - 4.5, 23 + Math.sin(p) * 1.4, 8, 0.25 + Math.sin(p) * 0.08, false);
    drawIce(cx + 4.2, 26 + Math.cos(p) * 1.2, 8, -0.28 + Math.cos(p) * 0.08, false);
    drawIce(cx - 0.5, 39 + Math.sin(p + 1.8) * 1.3, 8, 0.14 - Math.sin(p) * 0.06, true);

    // Liquid surface ellipse with shifting amber rim shimmer
    const hwL = halfW(liqY, topY, botY) - 1.8;
    for (let y = Math.round(liqY - 3.6); y <= Math.round(liqY + 3.6); y++) {
      for (let x = Math.round(cx - hwL); x <= Math.round(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const ny = (y - liqY) / 3.4;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d > 0.70) {
          const amber = Math.abs(nx - Math.sin(p) * 0.5) < 0.35 && ny > 0;
          setPx(x, y, amber ? 9 : 6);
        }
      }
    }

    // Front rim lip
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

    // Crisp left vertical specular highlight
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
return oolong_tea_glass_16bit;
},
function(){
const plain_melon_soda_16bit = (() => {
  // メロンソーダ　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [18, 34, 28],      // 1: dark chromatic outline
    // Clear glass tones
    [98, 128, 158],    // 2: glass deep shade
    [156, 186, 214],   // 3: glass mid
    [210, 232, 246],   // 4: glass light
    [253, 254, 255],   // 5: glass highlight
    // Vivid emerald-green melon soda
    [14, 118, 66],     // 6: soda deep shadow
    [26, 174, 96],     // 7: soda vibrant emerald
    [66, 224, 134],    // 8: soda glowing mint-emerald
    [164, 250, 194],   // 9: soda sunlit rim glow
    // Ice cubes
    [156, 214, 208],   // 10: ice cool shadow
    [214, 244, 240],   // 11: ice mid
    [250, 255, 252]    // 12: ice glint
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
    return 15.2 - v * 2.4;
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
    const cx = 36;
    const topY = 9;
    const botY = 64;
    const liqY = 17;
    const ry = 4.6;

    const hwTop = halfW(topY, topY, botY);
    for (let y = Math.round(topY - ry); y <= Math.round(topY + 1); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny <= 0.1) setPx(x, y, d > 0.78 ? 4 : 3);
      }
    }

    for (let y = topY; y <= botY; y++) {
      const hw = halfW(y, topY, botY);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 1.5 + 2.4 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (y > botArc - 4.4) {
          setPx(x, y, y > botArc - 2.0 ? 2 : (u < -0.2 ? 5 : 3));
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
        // Sparkling emerald green soda
        let col = 7;
        if (u > 0.48 || y > botArc - 7.5) col = 6;
        else if (u < -0.32) col = 8;
        if (u > -0.60 && u < -0.20 && y > liqY + 10 && y < botArc - 14) col = 9;
        setPx(x, y, col);
      }
    }

    // Two crisp bobbing ice cubes
    drawIce(cx - 4.4, 24 + Math.sin(p) * 1.2, 8, 0.22 + Math.sin(p) * 0.08);
    drawIce(cx + 4.4, 30 + Math.cos(p) * 1.3, 8, -0.24 + Math.cos(p) * 0.08);

    // Liquid top ellipse with fizzy bright meniscus
    const hwL = halfW(liqY, topY, botY) - 1.8;
    for (let y = Math.round(liqY - 3.6); y <= Math.round(liqY + 3.6); y++) {
      for (let x = Math.round(cx - hwL); x <= Math.round(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const ny = (y - liqY) / 3.4;
        const d = nx * nx + ny * ny;
        if (d <= 1.0) setPx(x, y, d > 0.72 ? 9 : 8);
      }
    }

    // Continuous rising stream of crisp white carbonation bubbles
    const bubbles = [
      { bx: -7, off: 0, sp: 1 }, { bx: 3, off: 6, sp: 1 }, { bx: -2, off: 12, sp: 2 },
      { bx: 6, off: 18, sp: 1 }, { bx: -5, off: 24, sp: 2 }, { bx: 1, off: 30, sp: 1 },
      { bx: 8, off: 36, sp: 1 }, { bx: -8, off: 41, sp: 1 }, { bx: 4, off: 9, sp: 2 },
      { bx: -1, off: 21, sp: 1 }, { bx: 5, off: 29, sp: 2 }, { bx: -4, off: 38, sp: 1 }
    ];
    for (const b of bubbles) {
      const u = ((t * b.sp + b.off) % N) / N;
      const by = (botY - 8) - u * (botY - 8 - liqY);
      const bx = cx + b.bx + Math.sin(u * Math.PI * 4 + b.off) * 1.1;
      if (u < 0.92) {
        setPx(bx, by, 5);
        if (b.off % 3 === 0) setPx(bx + 1, by, 9);
      } else {
        // Tiny surface pop!
        setPx(bx - 1, liqY - 1, 5);
        setPx(bx + 1, liqY - 1, 5);
        setPx(bx, liqY - 2, 9);
      }
    }

    // Front glass rim lip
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

    // Vertical glass highlight streak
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
return plain_melon_soda_16bit;
},
function(){
const blue_cream_soda_16bit = (() => {
  // ブルークリームソーダ　12fps・48コマ
  const S = 76;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [22, 26, 42],      // 1: dark chromatic outline
    // Clear footed soda glass
    [98, 126, 160],    // 2: glass deep shade
    [154, 184, 214],   // 3: glass mid
    [210, 232, 248],   // 4: glass light
    [253, 254, 255],   // 5: glass bright highlight
    // Clear sky-blue soda
    [20, 114, 186],    // 6: soda deep blue
    [48, 166, 234],    // 7: soda vivid sky-blue
    [114, 212, 252],   // 8: soda glowing aqua
    [194, 242, 255],   // 9: soda bright highlight
    // Round white vanilla ice cream scoop
    [182, 164, 138],   // 10: vanilla shadow groove
    [222, 206, 180],   // 11: vanilla shade
    [246, 236, 214],   // 12: vanilla mid
    [255, 253, 244],   // 13: vanilla bright highlight
    // Bright red maraschino cherry + stem
    [146, 20, 34],     // 14: cherry dark
    [224, 38, 56],     // 15: cherry bright red
    [255, 168, 178],   // 16: cherry glossy glint
    [66, 128, 48]      // 17: cherry stem green
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function halfW(y) {
    if (y <= 54) {
      const v = (y - 28) / 26;
      return 16.4 - v * 2.4 + Math.sin(v * Math.PI) * 1.4;
    }
    return 14.0;
  }

  function render(t) {
    const p = (t / N) * Math.PI * 2;
    const cx = 38;
    const topY = 29;
    const bowlBot = 57;
    const bob = Math.sin(p) * 1.25;

    // 1. Short stemmed pedestal glass foot
    for (let y = bowlBot; y <= 63; y++) {
      const hw = 4.6;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        setPx(x, y, u < -0.2 ? 5 : (u > 0.35 ? 2 : 3));
      }
    }
    for (let y = 63; y <= 67; y++) {
      const v = (y - 63) / 4;
      const hw = 6.5 + v * 9.0;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        setPx(x, y, y === 67 ? 2 : (u < -0.2 ? 5 : (u > 0.45 ? 2 : 4)));
      }
    }

    // 2. Flared clear glass bowl filled with sky-blue soda
    for (let y = topY; y <= bowlBot; y++) {
      const v = (y - topY) / (bowlBot - topY);
      const curve = Math.pow(Math.max(0, 1 - Math.pow(v, 3.0)), 0.36);
      const hw = 16.4 * (0.48 + 0.52 * curve);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 0.87) {
          setPx(x, y, u < 0 ? 4 : 2);
          continue;
        }
        if (y > bowlBot - 3.6) {
          setPx(x, y, y > bowlBot - 1.6 ? 2 : (u < -0.2 ? 5 : 3));
          continue;
        }
        let col = 7;
        if (u > 0.48 || y > bowlBot - 7) col = 6;
        else if (u < -0.35) col = 8;
        if (u > -0.60 && u < -0.24 && y > topY + 6 && y < bowlBot - 10) col = 9;
        setPx(x, y, col);
      }
    }

    // 3. Rising fizzy soda bubbles
    const bubbles = [
      { bx: -7, off: 0 }, { bx: 3, off: 9 }, { bx: -2, off: 17 },
      { bx: 6, off: 25 }, { bx: -5, off: 33 }, { bx: 1, off: 41 },
      { bx: 8, off: 13 }, { bx: -8, off: 28 }
    ];
    for (const b of bubbles) {
      const u = ((t + b.off) % N) / N;
      const by = (bowlBot - 6) - u * (bowlBot - 6 - topY);
      const bx = cx + b.bx + Math.sin(u * Math.PI * 3 + b.off) * 1.0;
      setPx(bx, by, 5);
      if (b.off % 2 === 0) setPx(bx + 1, by, 9);
    }

    // 4. Crisp front glass rim
    const hwTop = 16.4;
    for (let y = topY - 4; y <= topY + 5; y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const ny = (y - topY) / 4.2;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.78 && ny > -0.1) {
          setPx(x, y, nx < 0.2 ? 5 : 4);
        }
      }
    }

    // 5. Plump round vanilla ice cream scoop gently bobbing on top
    const sy = 23.0 + bob;
    const srx = 12.2;
    const sry = 11.2;
    for (let y = Math.round(sy - sry); y <= Math.round(sy + sry); y++) {
      for (let x = Math.round(cx - srx); x <= Math.round(cx + srx); x++) {
        const nx = (x - cx) / srx;
        const ny = (y - sy) / sry;
        const skirt = ny > 0.3 ? Math.sin(nx * 10.0) * 0.08 : 0;
        const d = nx * nx + ny * ny;
        if (d > 1.0 + skirt) continue;
        let c = 12;
        if (ny > 0.48 || nx > 0.52) c = 10;
        else if (nx > 0.18 || ny > 0.2) c = 11;
        else if (nx < -0.22 && ny < 0.05) c = 13;
        if (nx > -0.58 && nx < -0.20 && ny > -0.72 && ny < -0.3) c = 13;
        setPx(x, y, c);
      }
    }

    // 6. Bright red cherry & curved stem perched on top of scoop
    const chx = cx + 4.5;
    const chy = sy - 11.2;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = dx * dx + dy * dy;
        if (d > 17) continue;
        let c = 15;
        if (dx > 1.6 || dy > 1.8) c = 14;
        if (dx <= -1 && dy <= -1) c = 16;
        setPx(chx + dx, chy + dy, c);
      }
    }
    // Delicate curving cherry stem
    for (let s = 0; s <= 7; s++) {
      const sx = chx + s * 0.65 + (s > 3 ? 0.5 : 0);
      const sy2 = chy - 4 - Math.sin(s * 0.35) * 4.2 - s * 0.1;
      setPx(sx, sy2, 17);
    }

    // 7. Crisp glass vertical highlight
    for (let y = topY + 5; y <= bowlBot - 8; y++) {
      const v = (y - topY) / (bowlBot - topY);
      const curve = Math.pow(Math.max(0, 1 - Math.pow(v, 3.0)), 0.36);
      const hw = 16.4 * (0.48 + 0.52 * curve);
      setPx(Math.round(cx - hw * 0.68), y, 5);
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
return blue_cream_soda_16bit;
},
function(){
const berry_smoothie_16bit = (() => {
  // ベリースムージー　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [34, 16, 30],      // 1: dark chromatic outline
    // Clear cup tones
    [102, 128, 158],   // 2: glass deep shade
    [158, 186, 214],   // 3: glass mid
    [212, 232, 246],   // 4: glass rim light
    [253, 254, 255],   // 5: glass bright highlight
    // Rich dark red-purple berry smoothie
    [82, 20, 56],      // 6: berry deep shadow
    [134, 34, 82],     // 7: berry rich magenta-purple
    [184, 58, 114],    // 8: berry bright mid
    [224, 108, 158],   // 9: berry creamy swirl light
    [248, 178, 206],   // 10: thick glossy smoothie sheen
    // Plump blueberries
    [32, 34, 72],      // 11: blueberry shadow
    [54, 62, 124],     // 12: blueberry mid
    [104, 122, 192],   // 13: blueberry highlight
    // Thick white straw (with blue-gray shade so it pops)
    [164, 176, 202],   // 14: straw shadow
    [222, 228, 242],   // 15: straw mid
    [255, 254, 250]    // 16: straw bright highlight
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
    return 18.6 - v * 4.2 + Math.sin(v * Math.PI) * 1.4;
  }

  function drawBlueberry(bx, by) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = dx * dx + dy * dy;
        if (d > 16) continue;
        let c = 12;
        if (d > 11 && (dx > 0 || dy > 0)) c = 1;
        else if (dx > 1.2 || dy > 1.2) c = 11;
        else if (dx <= -1 && dy <= -1) c = 13;
        setPx(bx + dx, by + dy, c);
      }
    }
    // Tiny dark berry crown dimple
    setPx(bx + 1, by - 2, 1);
  }

  function render(t) {
    const p = (t / N) * Math.PI * 2;
    const cx = 37;
    const topY = 23;
    const botY = 66;
    const ry = 6.2;

    // 1. Thick white angled straw emerging from top right
    for (let y = 7; y <= topY + 2; y++) {
      const sx = cx + 10 - (y - 7) * 0.25;
      for (let w = -2; w <= 2; w++) {
        let c = w < 0 ? 16 : (w === 0 ? 15 : 14);
        if (y === 7 && Math.abs(w) <= 1) c = 14;
        setPx(sx + w, y, c);
      }
    }

    // 2. Back glass rim
    const hwTop = halfW(topY, topY, botY);
    for (let y = Math.round(topY - ry); y <= Math.round(topY + 1); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny <= 0.1) setPx(x, y, d > 0.78 ? 4 : 3);
      }
    }

    // 3. Clear cup filled richly with opaque berry smoothie
    for (let y = topY; y <= botY; y++) {
      const hw = halfW(y, topY, botY);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 1.5 + 2.8 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (y > botArc - 4.0) {
          setPx(x, y, y > botArc - 1.8 ? 2 : (u < -0.25 ? 5 : 3));
          continue;
        }
        if (Math.abs(u) > 0.87) {
          setPx(x, y, u < 0 ? 4 : 2);
          continue;
        }
        // Thick velvety red-purple smoothie with subtle berry cream swirls
        const swirl = Math.sin(y * 0.35 + u * 2.5);
        let col = 7;
        if (u > 0.45 || y > botArc - 8) col = 6;
        else if (u < -0.35) col = 8;
        if (swirl > 0.55 && u < 0.25) col = u < -0.2 ? 9 : 8;
        // Tiny dark berry seeds
        if (((x * 17 + y * 29) % 47) === 0 && u > -0.7 && u < 0.7) col = 6;
        setPx(x, y, col);
      }
    }

    // 4. Creamy mounded smoothie top surface with moving glossy sheen
    const sheenX = -0.25 + Math.sin(p) * 0.30;
    const srx = hwTop - 2.0;
    const sry = 5.4;
    for (let y = Math.round(topY - sry); y <= Math.round(topY + sry); y++) {
      for (let x = Math.round(cx - srx); x <= Math.round(cx + srx); x++) {
        const nx = (x - cx) / srx;
        const ny = (y - (topY + 1)) / sry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let col = 8;
        if (d > 0.80) col = 6;
        else if (ny > 0.35 || nx > 0.42) col = 7;
        else if (nx < -0.15) col = 9;
        const gd = ((nx - sheenX) / 0.28) ** 2 + ((ny + 0.08) / 0.28) ** 2;
        if (gd < 1.0 && d < 0.78) col = gd < 0.38 ? 10 : 9;
        setPx(x, y, col);
      }
    }

    // 5. Two plump blueberries gently wobbling on top
    const b1 = Math.sin(p) * 0.9;
    const b2 = Math.cos(p + 0.6) * 0.9;
    drawBlueberry(cx - 5.2, topY - 2.2 + b1);
    drawBlueberry(cx + 1.5, topY - 1.2 + b2);

    // 6. Redraw lower tip of white straw crisp into smoothie surface
    for (let y = 7; y <= topY + 2; y++) {
      const sx = cx + 10 - (y - 7) * 0.25;
      for (let w = -2; w <= 2; w++) {
        let c = w < 0 ? 16 : (w === 0 ? 15 : 14);
        if (y === 7 && Math.abs(w) <= 1) c = 14;
        setPx(sx + w, y, c);
      }
    }

    // 7. Front glass rim highlight
    for (let y = Math.round(topY - ry); y <= Math.round(topY + ry + 1); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.78 && ny > 0.05) {
          setPx(x, y, nx < 0.25 ? 5 : 4);
        }
      }
    }

    // 8. Crisp vertical glass reflection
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
return berry_smoothie_16bit;
},
function(){
const green_smoothie_16bit = (() => {
  // グリーンスムージー　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [22, 34, 24],      // 1: dark chromatic outline
    // Clear mason glass jar
    [102, 130, 160],   // 2: glass deep shade
    [160, 188, 216],   // 3: glass mid
    [214, 232, 248],   // 4: glass light
    [253, 254, 255],   // 5: glass highlight
    // Bright fresh meadow-green veggie smoothie
    [54, 114, 34],     // 6: smoothie deep green shadow
    [94, 166, 52],     // 7: smoothie rich mid
    [142, 208, 76],    // 8: smoothie bright leaf green
    [198, 238, 132],   // 9: smoothie creamy highlight
    // Half-moon kiwi slice
    [106, 70, 38],     // 10: kiwi fuzzy brown peel
    [122, 188, 56],    // 11: kiwi bright green flesh
    [232, 244, 198],   // 12: kiwi pale center core
    [34, 34, 34],      // 13: kiwi tiny black seeds
    // Bamboo-tan straw
    [164, 122, 72],    // 14: straw shade
    [224, 186, 122]    // 15: straw highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function jarHalfW(y) {
    if (y < 23) return 14.5;
    if (y < 30) {
      const t = (y - 23) / 7;
      return 14.5 + Math.sin(t * Math.PI * 0.5) * 4.0;
    }
    if (y <= 63) return 18.5;
    return Math.max(0, 18.5 - (y - 63) * 1.8);
  }

  function drawKiwiSlice(kx, ky) {
    // Crisp half-moon kiwi perched on the left glass jar rim
    const r = 10.5;
    for (let dy = -11; dy <= 5; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        // Rotate slightly tilted on rim
        const rx = dx * 0.90 + dy * 0.43;
        const ry = -dx * 0.43 + dy * 0.90;
        if (ry > 1.5) continue;
        const d = Math.hypot(rx, ry);
        if (d > r) continue;
        let c = 11;
        if (d > r - 1.6) c = 10;
        else if (d < 3.4) c = 12;
        else if (d < 5.6 && d > 4.2 && ((Math.atan2(ry, rx) * 4.5 + 10) % 1) < 0.35) c = 13;
        else if (d > r - 3.0) c = 8;
        setPx(kx + dx, ky + dy, c);
      }
    }
  }

  function render(t) {
    const p = (t / N) * Math.PI * 2;
    const cx = 37;
    const topY = 18;
    const botY = 66;
    const liqY = 26;

    // 1. Straw leaning out top right
    for (let y = 7; y <= liqY + 2; y++) {
      const sx = cx + 8.5 - (y - 7) * 0.24;
      setPx(sx - 1, y, 15);
      setPx(sx, y, 15);
      setPx(sx + 1, y, 14);
    }

    // 2. Clear glass mason jar with fresh green smoothie
    for (let y = topY; y <= botY; y++) {
      const hw = jarHalfW(y);
      if (hw < 1) continue;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 1.5 + 2.5 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (y > botArc - 4.0) {
          setPx(x, y, y > botArc - 1.8 ? 2 : (u < -0.25 ? 5 : 3));
          continue;
        }
        if (Math.abs(u) > 0.88) {
          setPx(x, y, u < 0 ? 4 : 2);
          continue;
        }
        const wave = Math.sin(u * 4.2 + p) * 1.1;
        if (y < liqY + wave) {
          let c = u < -0.35 ? 5 : (u > 0.55 ? 2 : 3);
          // Threaded glass jar neck rings
          if (y === 20 || y === 23) c = u < 0.2 ? 5 : 2;
          setPx(x, y, c);
          continue;
        }
        let col = 7;
        if (u > 0.48 || y > botArc - 8) col = 6;
        else if (u < -0.32) col = 8;
        if (y < liqY + wave + 3.0) col = u < 0.35 ? 9 : 8;
        // Tiny dark herb/veggie specks inside
        if (((x * 13 + y * 23) % 41) === 0 && u > -0.7 && u < 0.7) col = 6;
        setPx(x, y, col);
      }
    }

    // 3. Screw-thread rim collar lip bands
    for (const ty of [18, 21, 24]) {
      for (let x = Math.round(cx - 15.2); x <= Math.round(cx + 15.2); x++) {
        const u = (x - cx) / 15.2;
        setPx(x, ty, u < 0.2 ? 5 : 4);
        if (ty !== 24) setPx(x, ty + 1, 2);
      }
    }

    // 4. Kiwi half-moon perched cleanly on left rim
    drawKiwiSlice(cx - 14.5, 19.5);

    // 5. Redraw straw cleanly over top rim
    for (let y = 7; y <= 24; y++) {
      const sx = cx + 8.5 - (y - 7) * 0.24;
      setPx(sx - 1, y, 15);
      setPx(sx, y, 15);
      setPx(sx + 1, y, 14);
    }

    // 6. Sliding white light gleam sweeping down jar glass face
    const sweepY = 30 + (0.5 + 0.5 * Math.sin(p)) * 22;
    for (let y = 30; y <= 60; y++) {
      const lx = Math.round(cx - 12);
      const bright = Math.abs(y - sweepY) < 7;
      setPx(lx, y, bright ? 5 : 4);
      if (bright) setPx(lx + 1, y, 5);
    }
    for (let x = cx - 9; x <= cx - 3; x++) setPx(x, 62, 5);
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
return green_smoothie_16bit;
}
]);
