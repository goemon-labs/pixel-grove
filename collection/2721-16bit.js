window.pixelBatch("2721-16bit",[
function(){
const apple_juice_16bit = (() => {
  // りんごジュース　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [34, 24, 22],      // 1: dark chromatic outline
    // Clear glass tones
    [98, 128, 160],    // 2: glass deep shade
    [156, 186, 214],   // 3: glass mid
    [210, 232, 246],   // 4: glass light
    [253, 254, 255],   // 5: glass bright highlight
    // Clear golden apple juice
    [172, 108, 18],    // 6: juice deep amber shadow
    [218, 154, 34],    // 7: juice warm golden mid
    [246, 198, 66],    // 8: juice luminous gold
    [255, 238, 148],   // 9: bright surface light ring
    // Ice cubes
    [164, 206, 226],   // 10: ice cool shadow
    [214, 238, 250],   // 11: ice mid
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
    return 20.0 - v * 2.4;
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
    const cx = 34;
    const topY = 19;
    const botY = 59;
    const liqY = 27;
    const ry = 7.4;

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
        const botArc = botY - 1.5 + 3.0 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (y > botArc - 4.4) {
          setPx(x, y, y > botArc - 2.0 ? 2 : (u < -0.2 ? 5 : 3));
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
        let col = 7;
        if (u > 0.48 || y > botArc - 7.5) col = 6;
        else if (u < -0.32) col = 8;
        if (u > -0.60 && u < -0.24 && y > liqY + 8 && y < botArc - 11) col = 9;
        setPx(x, y, col);
      }
    }

    // Two bobbing clear ice cubes
    drawIce(cx - 6.0, 29 + Math.sin(p) * 1.4, 9, 0.22 + Math.sin(p) * 0.08);
    drawIce(cx + 6.5, 31 + Math.cos(p) * 1.3, 9, -0.26 + Math.cos(p) * 0.08);

    // Liquid top ellipse with softly shimmering golden light ring
    const hwL = halfW(liqY, topY, botY) - 1.8;
    const ringR = 0.28 + 0.30 * (0.5 + 0.5 * Math.sin(p));
    for (let y = Math.round(liqY - 5.8); y <= Math.round(liqY + 5.8); y++) {
      for (let x = Math.round(cx - hwL); x <= Math.round(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const ny = (y - liqY) / 5.4;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const r = Math.sqrt(d);
        if (r > 0.78) setPx(x, y, ny < 0 ? 6 : 9);
        else if (Math.abs(r - ringR) < 0.09) setPx(x, y, 9);
        else if (d < 0.65 && nx < 0.1) setPx(x, y, 8);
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
      if (y % 5 !== 0 && y < botY - 12) setPx(lx + 1, y, 4);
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
return apple_juice_16bit;
},
function(){
const grape_juice_16bit = (() => {
  // ぶどうジュース　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [28, 16, 36],      // 1: dark chromatic outline
    // Clear rounded glass
    [100, 126, 158],   // 2: glass deep shade
    [156, 184, 214],   // 3: glass mid
    [210, 232, 246],   // 4: glass light
    [253, 254, 255],   // 5: glass bright highlight
    // Rich deep purple grape juice
    [54, 18, 76],      // 6: grape deep shadow
    [94, 34, 126],     // 7: grape rich royal purple
    [142, 60, 178],    // 8: grape vibrant mid
    [194, 114, 224],   // 9: grape luminous sheen
    [238, 198, 250]    // 10: sparkling purple-white glint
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
    return 18.6 + Math.sin(v * Math.PI) * 5.2 - v * 2.4;
  }

  function render(t) {
    const p = (t / N) * Math.PI * 2;
    const cx = 35;
    const topY = 14;
    const botY = 62;
    const liqBase = 21;
    const ry = 6.8;
    const tilt = Math.sin(p) * 2.4;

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
        const botArc = botY - 1.5 + 3.6 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (y > botArc - 4.2) {
          setPx(x, y, y > botArc - 1.8 ? 2 : (u < -0.25 ? 5 : 3));
          continue;
        }
        if (Math.abs(u) > 0.89) {
          setPx(x, y, u < 0 ? 4 : 2);
          continue;
        }
        const ly = liqBase + u * tilt;
        if (y < ly) {
          setPx(x, y, u < -0.3 ? 4 : 3);
          continue;
        }
        let col = 7;
        if (u > 0.48 || y > botArc - 9) col = 6;
        else if (u < -0.32) col = 8;
        if (u > -0.62 && u < -0.30 && y > ly + 9 && y < botArc - 14) col = 9;
        setPx(x, y, col);
      }
    }

    // Tilting glossy grape juice surface ellipse
    const hwL = halfW(liqBase, topY, botY) - 2.0;
    const gleamPos = Math.sin(p) * 0.65;
    for (let y = Math.round(liqBase - 7.0); y <= Math.round(liqBase + 7.0); y++) {
      for (let x = Math.round(cx - hwL); x <= Math.round(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const cyOff = nx * tilt;
        const ny = (y - (liqBase + cyOff)) / 5.4;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let col = 8;
        if (d > 0.82) col = ny < 0 ? 6 : 9;
        else if (nx > 0.35) col = 7;
        else if (nx < -0.2 && ny > -0.2 && ny < 0.35) col = 9;
        // Sparkling purple-white sheen traveling around rim edge
        if (d > 0.72 && Math.abs(nx - gleamPos) < 0.25 && ny > 0.15) col = 10;
        setPx(x, y, col);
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

    // Curved specular glass streak
    for (let y = topY + 6; y <= botY - 8; y++) {
      const hw = halfW(y, topY, botY);
      const lx = Math.round(cx - hw * 0.70);
      setPx(lx, y, 5);
      if (y % 6 !== 0 && y < botY - 16) setPx(lx + 1, y, 4);
    }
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
return grape_juice_16bit;
},
function(){
const tomato_juice_16bit = (() => {
  // トマトジュース　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [36, 18, 22],      // 1: dark chromatic outline
    // Clear straight cylindrical glass
    [100, 128, 160],   // 2: glass deep shade
    [156, 184, 214],   // 3: glass mid
    [212, 232, 246],   // 4: glass rim light
    [253, 254, 255],   // 5: glass bright highlight
    // Thick vivid red tomato juice
    [138, 22, 18],     // 6: tomato deep shadow
    [194, 38, 28],     // 7: tomato vivid red mid
    [232, 64, 42],     // 8: tomato bright red
    [252, 124, 92],    // 9: tomato glossy sheen
    // Fresh bright-green celery stalk & leaf
    [36, 98, 34],      // 10: celery dark shade
    [68, 152, 48],     // 11: celery mid green
    [128, 206, 82],    // 12: celery bright highlight
    [176, 234, 122]    // 13: celery crisp edge
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawCelery(cx, topY, t) {
    const p = (t / N) * Math.PI * 2;
    const sway = Math.sin(p) * 1.4;
    // Crisp ribbed stalk rising from right rim
    for (let s = 0; s <= 18; s++) {
      const u = s / 18;
      const sx = cx + 6 + u * 6.5 + u * sway * 0.5;
      const sy = topY + 2 - u * 15;
      setPx(sx - 1.5, sy, 12);
      setPx(sx - 0.5, sy, 11);
      setPx(sx + 0.5, sy, 10);
      setPx(sx + 1.5, sy, 11);
    }
    // Cute leafy green fan clusters at celery tip
    const tipX = cx + 12.5 + sway * 0.8;
    const tipY = topY - 12;
    const leaves = [
      { ox: -3, oy: -2, rx: 3.4, ry: 2.8 },
      { ox: 1, oy: -4, rx: 3.2, ry: 3.2 },
      { ox: 4, oy: 0, rx: 3.4, ry: 2.6 },
      { ox: -1, oy: 1, rx: 2.8, ry: 2.2 }
    ];
    for (const lf of leaves) {
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = (dx / lf.rx) ** 2 + (dy / lf.ry) ** 2;
          if (d > 1.0) continue;
          let c = 11;
          if (dx < -0.8 && dy < 0.2) c = 13;
          else if (dx < 0.5 && dy < 0.8) c = 12;
          else if (dx > 1.2 || dy > 1.2) c = 10;
          setPx(tipX + lf.ox + dx, tipY + lf.oy + dy, c);
        }
      }
    }
  }

  function render(t) {
    const p = (t / N) * Math.PI * 2;
    const cx = 34;
    const hw = 15.2;
    const topY = 21;
    const botY = 65;
    const liqY = 27;
    const ry = 4.8;

    // 1. Back rim
    for (let y = Math.round(topY - ry); y <= Math.round(topY + 1); y++) {
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const nx = (x - cx) / hw;
        const ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny <= 0.1) setPx(x, y, d > 0.78 ? 4 : 3);
      }
    }

    // 2. Celery leaf garnish behind front lip
    drawCelery(cx, liqY, t);

    // 3. Straight cylindrical clear glass with thick red tomato juice
    for (let y = topY; y <= botY; y++) {
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 1.5 + 2.4 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (y > botArc - 4.2) {
          setPx(x, y, y > botArc - 1.8 ? 2 : (u < -0.25 ? 5 : 3));
          continue;
        }
        if (Math.abs(u) > 0.87) {
          setPx(x, y, u < 0 ? 4 : 2);
          continue;
        }
        const wave = Math.sin(u * 4.0 + p) * 0.8;
        if (y < liqY + wave) {
          setPx(x, y, u < -0.3 ? 4 : 3);
          continue;
        }
        // Rich opaque tomato juice with pulp texture
        let col = 7;
        if (u > 0.45 || y > botArc - 8) col = 6;
        else if (u < -0.35) col = 8;
        if (((x * 13 + y * 17) % 37) === 0 && u > -0.7 && u < 0.7) col = 6;
        if (((x * 7 + y * 29) % 43) === 0 && u < 0.3) col = 8;
        setPx(x, y, col);
      }
    }

    // 4. Thick rippling tomato surface ellipse
    const lrx = hw - 1.8;
    for (let y = Math.round(liqY - 4.2); y <= Math.round(liqY + 4.2); y++) {
      for (let x = Math.round(cx - lrx); x <= Math.round(cx + lrx); x++) {
        const nx = (x - cx) / lrx;
        const ny = (y - liqY) / 3.8;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const rip = Math.sin(Math.sqrt(d) * 9 - p);
        let col = 8;
        if (d > 0.78) col = 6;
        else if (nx > 0.35) col = 7;
        else if (rip > 0.65 && d < 0.68) col = 9;
        setPx(x, y, col);
      }
    }

    // 5. Redraw stalk front segment sitting at rim edge
    for (let s = 2; s <= 18; s++) {
      const u = s / 18;
      const sx = cx + 6 + u * 6.5 + u * Math.sin(p) * 0.7;
      const sy = liqY + 2 - u * 15;
      if (sy < liqY - 1) {
        setPx(sx - 1.5, sy, 12);
        setPx(sx - 0.5, sy, 11);
        setPx(sx + 0.5, sy, 10);
      }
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

    // 7. Crisp vertical specular reflection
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
return tomato_juice_16bit;
},
function(){
const milk_bottle_16bit = (() => {
  // ガラス瓶の牛乳　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [32, 26, 38],      // 1: dark chromatic outline
    // Nostalgic clear thick glass bottle
    [98, 128, 162],    // 2: glass deep blue-gray shade
    [156, 186, 218],   // 3: glass cool mid
    [212, 232, 248],   // 4: glass rim light
    [253, 254, 255],   // 5: glass bright specular
    // Pure white creamy milk (cool shadows pop sharply on light bg)
    [176, 188, 210],   // 6: milk shadow
    [218, 226, 240],   // 7: milk soft cool mid
    [244, 246, 248],   // 8: milk light
    [255, 254, 248],   // 9: milk bright white
    // Classic bright red crimped paper cap
    [144, 24, 34],     // 10: red cap deep shadow
    [206, 40, 50],     // 11: red cap vivid mid
    [244, 88, 92],     // 12: red cap highlight
    [255, 164, 164]    // 13: paper cap rim sheen
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function bottleHalfW(y) {
    if (y < 14) return 10.6;
    if (y < 18) return 9.6;
    if (y < 36) {
      const t = (y - 18) / 18;
      return 9.6 + Math.pow(t, 1.35) * 6.8;
    }
    if (y <= 61) {
      const t = (y - 36) / 25;
      return 16.4 + Math.sin(t * Math.PI) * 1.1;
    }
    return Math.max(0, 16.4 - (y - 61) * 2.5);
  }

  function render(t) {
    const p = (t / N) * Math.PI * 2;
    const cx = 36;
    const liqY = 23 + Math.sin(p) * 1.4;

    // 1. Glass bottle body & creamy white milk inside
    for (let y = 13; y <= 65; y++) {
      const hw = bottleHalfW(y);
      if (hw < 1) continue;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = 63.0 + 2.8 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        // Thick glass base
        if (y > botArc - 4.0) {
          setPx(x, y, y > botArc - 1.8 ? 2 : (u < -0.25 ? 5 : 3));
          continue;
        }
        // Glass side wall rim
        if (Math.abs(u) > 0.86) {
          setPx(x, y, u < 0 ? 4 : 2);
          continue;
        }
        const wave = Math.sin(u * 3.8 + p) * 0.7;
        if (y < liqY + wave) {
          setPx(x, y, u < -0.35 ? 5 : (u > 0.45 ? 2 : 3));
          continue;
        }
        // Pure white milk with cool blue-gray depth
        let c = 8;
        if (u > 0.56 || y > botArc - 6.0) c = 6;
        else if (u > 0.22) c = 7;
        else if (u < -0.32) c = 9;
        if (y < liqY + wave + 2.2) c = u < 0.25 ? 9 : 7;
        setPx(x, y, c);
      }
    }

    // 2. Classic thick rolled glass bottle collar
    for (let y = 12; y <= 16; y++) {
      const hw = 10.8;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        setPx(x, y, y === 16 ? 2 : (u < -0.15 ? 5 : (u < 0.5 ? 4 : 3)));
      }
    }

    // 3. Nostalgic red crimped paper cap perched neatly on top
    for (let y = 7; y <= 12; y++) {
      const hw = y === 7 ? 9.8 : (y === 8 ? 11.2 : 11.5);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        // Subtle vertical crimped skirt ridges along cap side
        const crimp = (Math.floor(x) % 2 === 0);
        let c = 11;
        if (y === 7) c = u < 0.2 ? 13 : 12;
        else if (y === 8) c = u < -0.2 ? 12 : (u > 0.5 ? 10 : 11);
        else {
          if (u > 0.45) c = 10;
          else if (u < -0.35) c = crimp ? 12 : 11;
          else c = crimp ? 11 : 10;
        }
        setPx(x, y, c);
      }
    }

    // 4. Smoothly gliding bright vertical glass reflection across shoulder
    const sweep = Math.sin(p) * 0.14;
    for (let y = 20; y <= 58; y++) {
      const hw = bottleHalfW(y);
      const lx = Math.round(cx - hw * (0.62 + sweep));
      setPx(lx, y, 5);
      if (y > 24 && y < 48) setPx(lx + 1, y, y % 2 === 0 ? 5 : 4);
      if (y > 28 && y < 54 && y % 2 === 0) setPx(Math.round(cx + hw * 0.72), y, 4);
    }
    // Crisp specular glare rectangle on bottom-left curve
    for (let x = cx - 10; x <= cx - 3; x++) setPx(x, 60, 5);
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
return milk_bottle_16bit;
},
function(){
const strawberry_milk_16bit = (() => {
  // いちごミルク　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [42, 20, 30],      // 1: dark chromatic outline
    // Clear rounded glass
    [102, 128, 158],   // 2: glass deep shade
    [158, 186, 214],   // 3: glass mid
    [212, 232, 248],   // 4: glass light
    [253, 254, 255],   // 5: glass highlight
    // Pastel pink strawberry milk
    [216, 134, 154],   // 6: pink milk shadow
    [240, 174, 190],   // 7: pink milk mid
    [252, 208, 218],   // 8: pink milk light
    [255, 236, 240],   // 9: pink surface highlight
    // Rich red strawberry pulp bits at bottom
    [152, 24, 44],     // 10: pulp dark red
    [214, 46, 68],     // 11: pulp vivid red
    [246, 102, 118],   // 12: pulp bright speck
    // Red-and-white striped straw
    [206, 42, 56],     // 13: straw red stripe
    [255, 252, 248],   // 14: straw white stripe
    [194, 202, 220]    // 15: straw white shadow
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
    return 18.2 + Math.sin(v * Math.PI) * 4.4 - v * 2.2;
  }

  function render(t) {
    const p = (t / N) * Math.PI * 2;
    const cx = 34;
    const topY = 21;
    const botY = 63;
    const liqY = 28;
    const ry = 6.2;

    // 1. Red & white diagonally striped straw leaning right
    for (let y = 7; y <= liqY + 2; y++) {
      const sx = cx + 11.5 - (y - 7) * 0.30;
      for (let w = -2; w <= 2; w++) {
        const stripe = ((Math.floor(y + w * 0.8)) % 6) < 3;
        let c = stripe ? 13 : (w === 2 ? 15 : 14);
        if (y === 7 && Math.abs(w) <= 1) c = 10;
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

    // 3. Rounded glass filled with pastel strawberry milk
    for (let y = topY; y <= botY; y++) {
      const hw = halfW(y, topY, botY);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 1.5 + 3.4 * Math.sqrt(Math.max(0, 1 - u * u));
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
          setPx(x, y, u < -0.3 ? 4 : 3);
          continue;
        }
        // Soft pastel pink milk shading
        let col = 7;
        if (u > 0.48 || y > botArc - 7.5) col = 6;
        else if (u < -0.32) col = 8;
        // Rich strawberry jam/sauce pooling near bottom
        const sauceTop = 50.5 + Math.sin(u * 5.0 + p * 0.5) * 2.0;
        if (y > sauceTop) {
          col = u > 0.45 ? 10 : (u < -0.25 ? 12 : 11);
        }
        setPx(x, y, col);
      }
    }

    // 4. Gently swaying red strawberry pulp bits near bottom
    const bits = [
      [-9, 49], [-4, 52], [1, 48], [6, 51], [10, 49], [-6, 55], [3, 54], [-1, 56], [8, 55]
    ];
    for (let i = 0; i < bits.length; i++) {
      const [bx, by] = bits[i];
      const dx = Math.sin(p + i * 1.1) * 1.0;
      const dy = Math.cos(p + i * 0.9) * 0.7;
      setPx(cx + bx + dx, by + dy, 10);
      setPx(cx + bx + dx + 1, by + dy, 11);
      setPx(cx + bx + dx, by + dy - 1, 12);
    }

    // 5. Softly undulating pink milk top surface ellipse
    const hwL = halfW(liqY, topY, botY) - 2.0;
    for (let y = Math.round(liqY - 5.2); y <= Math.round(liqY + 5.2); y++) {
      for (let x = Math.round(cx - hwL); x <= Math.round(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const ny = (y - (liqY + Math.sin(nx * 4.0 + p) * 0.7)) / 4.8;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let col = 8;
        if (d > 0.80) col = 6;
        else if (nx < -0.15) col = 9;
        setPx(x, y, col);
      }
    }

    // 6. Redraw lower straw segment cleanly entering liquid
    for (let y = 7; y <= liqY + 1; y++) {
      const sx = cx + 11.5 - (y - 7) * 0.30;
      for (let w = -2; w <= 2; w++) {
        const stripe = ((Math.floor(y + w * 0.8)) % 6) < 3;
        let c = stripe ? 13 : (w === 2 ? 15 : 14);
        if (y === 7 && Math.abs(w) <= 1) c = 10;
        setPx(sx + w, y, c);
      }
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

    // 8. Curved specular highlight
    for (let y = topY + 6; y <= botY - 8; y++) {
      const hw = halfW(y, topY, botY);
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
return strawberry_milk_16bit;
},
function(){
const banana_milk_16bit = (() => {
  // バナナミルク　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 32, 26],      // 1: dark chromatic outline
    // Clear slightly wide glass
    [102, 128, 158],   // 2: glass deep shade
    [158, 186, 214],   // 3: glass mid
    [212, 232, 246],   // 4: glass rim light
    [253, 254, 255],   // 5: glass bright highlight
    // Creamy pale-yellow banana milk
    [194, 164, 78],    // 6: banana shadow
    [226, 200, 108],   // 7: banana warm mid
    [246, 226, 146],   // 8: banana creamy light
    [255, 246, 198],   // 9: frothy top microfoam
    [255, 254, 240]    // 10: bright foam bubble glint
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
    return 20.6 - v * 2.8 + Math.sin(v * Math.PI) * 1.4;
  }

  function render(t) {
    const p = (t / N) * Math.PI * 2;
    const cx = 35;
    const topY = 16;
    const botY = 62;
    const liqY = 23;
    const ry = 7.2;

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
        const botArc = botY - 1.5 + 3.2 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (y > botArc - 4.0) {
          setPx(x, y, y > botArc - 1.8 ? 2 : (u < -0.25 ? 5 : 3));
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
        // Thick creamy pale-yellow banana milk
        let col = 7;
        if (u > 0.50 || y > botArc - 7.5) col = 6;
        else if (u < -0.32) col = 8;
        // Creamy frothy layer collar along meniscus
        if (y < liqY + 4.5) col = u > 0.45 ? 8 : 9;
        // Tiny subtle vanilla/banana specks
        if (((x * 19 + y * 23) % 59) === 0 && y > liqY + 5 && u > -0.7 && u < 0.7) col = 6;
        setPx(x, y, col);
      }
    }

    // Frothy top surface with gently swaying microfoam bubbles
    const hwL = halfW(liqY, topY, botY) - 2.0;
    for (let y = Math.round(liqY - 5.8); y <= Math.round(liqY + 5.8); y++) {
      for (let x = Math.round(cx - hwL); x <= Math.round(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const ny = (y - liqY) / 5.4;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let col = 9;
        if (d > 0.82) col = 7;
        else if (nx > 0.35 && ny > 0.1) col = 8;
        else if (nx < -0.15) col = 10;
        setPx(x, y, col);
      }
    }
    const bubbles = [
      [-9, -1, 2], [-4, 2, 1.5], [1, -2, 2], [6, 1, 2], [11, -1, 1.4],
      [-7, 2, 1.2], [3, 2, 1.4], [-1, 0, 1.8], [8, 2, 1.2], [-11, 1, 1.2]
    ];
    for (let i = 0; i < bubbles.length; i++) {
      const [bx, by, br] = bubbles[i];
      const ox = Math.sin(p + i * 0.9) * 1.1;
      const oy = Math.cos(p + i * 1.1) * 0.6;
      const ri = Math.ceil(br);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const dd = dx * dx + dy * dy;
          if (dd <= br * br) setPx(cx + bx + ox + dx, liqY + by + oy + dy, dy > 0 || dx > 0 ? 7 : 10);
        }
      }
    }

    // Front glass rim lip (cool crisp rim separating glass from foam!)
    for (let y = Math.round(topY - ry); y <= Math.round(topY + ry + 1); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.72 && (ny >= -0.05 || d >= 0.88)) {
          setPx(x, y, nx < 0.15 ? 5 : (nx > 0.55 ? 3 : 4));
        }
      }
    }

    // Gliding white glass reflection on left side
    const sweepY = 26 + (0.5 + 0.5 * Math.sin(p)) * 22;
    for (let y = topY + 6; y <= botY - 8; y++) {
      const hw = halfW(y, topY, botY);
      const lx = Math.round(cx - hw * 0.68);
      const bright = Math.abs(y - sweepY) < 7;
      setPx(lx, y, bright ? 5 : 4);
      if (bright) setPx(lx + 1, y, 5);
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
return banana_milk_16bit;
},
function(){
const drinkable_yogurt_16bit = (() => {
  // 飲むヨーグルト　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [28, 34, 52],      // 1: dark chromatic outline
    // Small white curved plastic bottle (cool shadow pops on light slate)
    [138, 152, 180],   // 2: bottle deep blue-gray shadow
    [186, 198, 222],   // 3: bottle shade
    [226, 232, 244],   // 4: bottle mid
    [252, 253, 255],   // 5: bottle bright highlight
    // Sky-blue decorative band (no text!)
    [44, 126, 192],    // 6: blue band shadow
    [76, 168, 228],    // 7: blue band vivid sky mid
    [138, 212, 250],   // 8: blue band light
    [214, 244, 255],   // 9: band glossy sheen
    // Thick creamy white yogurt peeking inside open spout
    [194, 198, 212],   // 10: yogurt rim shade
    [244, 242, 236],   // 11: yogurt creamy mid
    [255, 254, 248]    // 12: yogurt bright peak
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function bottleHalfW(y) {
    if (y < 14) return 10.2;
    if (y < 23) {
      const t = (y - 14) / 9;
      return 10.2 + Math.sin(t * Math.PI * 0.5) * 6.8;
    }
    if (y < 36) {
      const t = (y - 23) / 13;
      return 17.0 - Math.sin(t * Math.PI) * 2.2;
    }
    if (y <= 59) {
      const t = (y - 36) / 23;
      return 17.0 + Math.sin(t * Math.PI) * 1.4;
    }
    return Math.max(0, 17.0 - (y - 59) * 2.8);
  }

  function render(t) {
    const p = (t / N) * Math.PI * 2;
    const cx = 35;

    // 1. Small contoured white bottle with sky-blue horizontal band
    for (let y = 13; y <= 63; y++) {
      const hw = bottleHalfW(y);
      if (hw < 1) continue;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = 60.5 + 2.8 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        // Sky-blue band across middle waist & bottom accent stripe
        const inMainBand = (y >= 34 && y <= 49);
        const inThinStripe = (y >= 52 && y <= 53);
        let c = 4;
        if (inMainBand || inThinStripe) {
          c = 7;
          if (u > 0.45) c = 6;
          else if (u < -0.35) c = 8;
          if (u > -0.68 && u < -0.44 && inMainBand) c = 9;
          // Crisp wavy light-blue cream motif inside band (no text!)
          const waveY = 42 + Math.sin(u * 4.2) * 2.2;
          if (inMainBand && Math.abs(y - waveY) < 1.3 && Math.abs(u) < 0.78) c = 9;
        } else {
          if (u > 0.56 || y > botArc - 2.6) c = 2;
          else if (u > 0.18) c = 3;
          else if (u < -0.36) c = 5;
          if (u > -0.68 && u < -0.46 && y > 18 && y < 58) c = 5;
        }
        setPx(x, y, c);
      }
    }

    // 2. Rolled open drinking lip at top
    for (let y = 10; y <= 15; y++) {
      const hw = 10.6;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        setPx(x, y, y === 15 ? 2 : (u < -0.2 ? 5 : (u > 0.5 ? 2 : 4)));
      }
    }
    // Crisp open bottle mouth revealing thick creamy white yogurt inside
    for (let y = 7; y <= 12; y++) {
      for (let x = cx - 9; x <= cx + 9; x++) {
        const nx = (x - cx) / 8.8;
        const ny = (y - 9.5) / 2.8;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        if (d > 0.72) setPx(x, y, 2);
        else setPx(x, y, d < 0.32 && nx < 0.1 ? 12 : (ny > 0.25 ? 10 : 11));
      }
    }

    // 3. Clean outlined thick yogurt bead swelling over front lip and retracting
    const swell = 0.5 - 0.5 * Math.cos(p);
    const len = 2.0 + swell * 8.0;
    const dx = cx - 2.0;
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const py = 12 + u * len;
      const r = u > 0.60 ? 2.4 * Math.sin(((1 - u) / 0.40) * Math.PI * 0.5 + 0.35) : 1.5;
      const ri = Math.ceil(r);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dxx = -ri; dxx <= ri; dxx++) {
          if (Math.hypot(dxx, dy) <= r + 0.2) {
            let c = 11;
            if (dxx >= ri - 0.3 || dy > 0.8) c = 9;
            else if (dxx < 0 && u > 0.50) c = 12;
            setPx(dx + dxx, py + dy, c);
          }
        }
      }
      setPx(dx + ri + 0.8, py, 2);
    }
    setPx(dx - 2, 12 + len * 0.7, 9);
    setPx(dx + 0.6, 12 + len + 1.5, 2);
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
return drinkable_yogurt_16bit;
},
function(){
const craft_beer_glass_16bit = (() => {
  // クラフトビール　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [34, 20, 18],      // 1: dark chromatic outline
    // Clear glass tones
    [102, 128, 158],   // 2: glass deep shade
    [158, 186, 214],   // 3: glass mid
    [212, 232, 246],   // 4: glass rim light
    [253, 254, 255],   // 5: glass bright highlight
    // Rich deep amber craft beer
    [122, 48, 12],     // 6: beer deep amber shadow
    [176, 82, 18],     // 7: beer rich amber mid
    [224, 128, 30],    // 8: beer glowing honey-amber
    [252, 188, 66],    // 9: beer bright sunlit edge
    // Fluffy white beer foam head
    [186, 178, 166],   // 10: foam deep cool-warm shadow
    [224, 218, 206],   // 11: foam shade
    [246, 242, 232],   // 12: foam light
    [255, 253, 246]    // 13: foam bright crest
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function tulipHalfW(y) {
    if (y < 23) return 15.2;
    if (y < 36) {
      // Gently flared waist narrowing then bulging into rounded bowl
      const t = (y - 23) / 13;
      return 15.2 - Math.sin(t * Math.PI * 0.65) * 1.4 + t * 2.4;
    }
    if (y < 55) {
      const t = (y - 36) / 19;
      return 16.2 + Math.sin(t * Math.PI * 0.65) * 2.4 - Math.pow(t, 2.2) * 8.2;
    }
    if (y < 61) return 6.2;
    return 6.2 + (y - 61) * 1.75;
  }

  function render(t) {
    const p = (t / N) * Math.PI * 2;
    const cx = 37;
    const rimY = 23;
    const foamBot = 29;
    const bowlBot = 56;
    const bounce = Math.sin(p * 2) * 1.0;

    // 1. Short flared glass foot & stem
    for (let y = bowlBot; y <= 66; y++) {
      const hw = tulipHalfW(y);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        setPx(x, y, y === 66 ? 2 : (u < -0.2 ? 5 : (u > 0.4 ? 2 : 4)));
      }
    }

    // 2. Waisted tulip bowl filled with rich amber craft beer
    for (let y = rimY; y <= bowlBot; y++) {
      const hw = tulipHalfW(y);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 0.88) {
          setPx(x, y, u < 0 ? 4 : 2);
          continue;
        }
        if (y > bowlBot - 3.0) {
          setPx(x, y, y > bowlBot - 1.2 ? 2 : (u < -0.2 ? 5 : 3));
          continue;
        }
        const wave = Math.sin(u * 4.5 + p) * 0.8;
        if (y < foamBot + wave) {
          let c = 12;
          if (u > 0.45 || y > foamBot - 1.5) c = 10;
          else if (u > 0.12) c = 11;
          else if (u < -0.28) c = 13;
          setPx(x, y, c);
          continue;
        }
        let col = 7;
        if (u > 0.48 || y > bowlBot - 6.5) col = 6;
        else if (u < -0.32) col = 8;
        if (u > -0.62 && u < -0.28 && y > foamBot + 4 && y < bowlBot - 9) col = 9;
        setPx(x, y, col);
      }
    }

    // 3. Continuous tiny white carbonation bubbles rising upward
    const bubbles = [
      { bx: -6, off: 0 }, { bx: 2, off: 8 }, { bx: -1, off: 16 },
      { bx: 5, off: 24 }, { bx: -4, off: 32 }, { bx: 3, off: 40 },
      { bx: -8, off: 11 }, { bx: 7, off: 28 }, { bx: 0, off: 5 }
    ];
    for (const b of bubbles) {
      const u = ((t + b.off) % N) / N;
      const by = (bowlBot - 5) - u * (bowlBot - 5 - foamBot);
      const bx = cx + b.bx + Math.sin(u * Math.PI * 3 + b.off) * 0.8;
      setPx(bx, by, 5);
    }

    // 4. Tall plump creamy white foam crown billowing above the tulip rim
    const puffs = [
      { dx: -9, dy: -2, rx: 6.5, ry: 5.5 },
      { dx: 8, dy: -1, rx: 6.5, ry: 5.2 },
      { dx: -3, dy: -7, rx: 7.5, ry: 6.8 },
      { dx: 4, dy: -6, rx: 6.8, ry: 6.0 },
      { dx: 0, dy: -10, rx: 5.2, ry: 4.5 },
      { dx: 0, dy: 0, rx: 14.2, ry: 4.8 }
    ];
    for (const pf of puffs) {
      const px = cx + pf.dx;
      const py = rimY + pf.dy + bounce * (pf.dy < -4 ? 1.0 : 0.3);
      for (let y = Math.round(py - pf.ry); y <= Math.round(py + pf.ry); y++) {
        for (let x = Math.round(px - pf.rx); x <= Math.round(px + pf.rx); x++) {
          const nx = (x - px) / pf.rx;
          const ny = (y - py) / pf.ry;
          const d = nx * nx + ny * ny;
          if (d > 1.0) continue;
          let c = 12;
          if (ny > 0.45 || nx > 0.52) c = 10;
          else if (nx > 0.16 || ny > 0.2) c = 11;
          else if (nx < -0.22 && ny < 0.05) c = 13;
          setPx(x, y, c);
        }
      }
    }
    // Delicate foam texture bubbles
    setPx(cx - 5, rimY - 3, 13);
    setPx(cx + 3, rimY - 4, 11);
    setPx(cx - 1, rimY - 8, 13);
    setPx(cx + 7, rimY + 1, 10);

    // 5. Crisp curved specular glass highlight on bowl
    for (let y = foamBot + 2; y <= bowlBot - 5; y++) {
      const hw = tulipHalfW(y);
      const lx = Math.round(cx - hw * 0.68);
      setPx(lx, y, 5);
      if (y % 4 !== 0 && y < bowlBot - 10) setPx(lx + 1, y, 4);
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
return craft_beer_glass_16bit;
},
function(){
const dark_stout_beer_16bit = (() => {
  // 黒ビール　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [22, 16, 22],      // 1: dark chromatic outline
    // Clear sturdy pint glass
    [102, 128, 158],   // 2: glass deep shade
    [158, 186, 214],   // 3: glass mid
    [212, 232, 246],   // 4: glass rim light
    [253, 254, 255],   // 5: glass bright highlight
    // Jet-black / deep espresso stout beer
    [22, 14, 16],      // 6: stout jet black
    [38, 22, 20],      // 7: stout deep espresso
    [62, 34, 24],      // 8: stout warm ruby-brown edge glow
    // Thick creamy light-tan foam head
    [152, 120, 92],    // 9: foam deep tan shadow
    [194, 162, 126],   // 10: foam warm tan shade
    [226, 200, 164],   // 11: foam creamy mid
    [248, 232, 202]    // 12: foam bright top highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function pintHalfW(y, topY, botY) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    // Sturdy classic imperial pint slight upper bulge
    const bulge = v < 0.35 ? Math.sin((v / 0.35) * Math.PI * 0.5) * 1.6 : 1.6 * (1 - (v - 0.35) / 0.65);
    return 18.0 - v * 4.4 + bulge;
  }

  function render(t) {
    const p = (t / N) * Math.PI * 2;
    const cx = 37;
    const topY = 12;
    const botY = 66;
    const ry = 5.6;
    const foamSplit = 28.0 + (0.5 - 0.5 * Math.cos(p)) * 2.2;

    // 1. Sturdy pint glass body
    for (let y = topY; y <= botY; y++) {
      const hw = pintHalfW(y, topY, botY);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 1.5 + 2.6 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (y > botArc - 4.0) {
          setPx(x, y, y > botArc - 1.8 ? 2 : (u < -0.25 ? 5 : 3));
          continue;
        }
        if (Math.abs(u) > 0.88) {
          setPx(x, y, u < 0 ? 4 : 2);
          continue;
        }
        const wave = Math.sin(u * 4.5 + p * 0.5) * 0.8;
        const bSplit = foamSplit + wave;
        if (y < bSplit) {
          // Creamy tan thick stout foam head
          let col = 11;
          if (u > 0.45) col = 9;
          else if (u > 0.14) col = 10;
          else if (u < -0.35) col = 12;
          if (y > bSplit - 2.2) {
            // Cascading soft marbled creamy edge
            const bayer = ((x & 1) ^ (y & 1));
            col = bayer ? 9 : 10;
          }
          setPx(x, y, col);
        } else {
          // Jet-black stout with subtle dark espresso warmth on left edge
          let col = 6;
          if (y < bSplit + 2.5 && ((x + y + (t >> 2)) % 3 === 0)) col = 9;
          else if (u < -0.45 && y < botArc - 9) col = 8;
          else if (u < -0.10) col = 7;
          setPx(x, y, col);
        }
      }
    }

    // 2. Smooth creamy tan foam crown ellipse
    const hwTop = pintHalfW(topY, topY, botY);
    for (let y = Math.round(topY - ry); y <= Math.round(topY + ry); y++) {
      for (let x = Math.round(cx - hwTop + 1); x <= Math.round(cx + hwTop - 1); x++) {
        const nx = (x - cx) / (hwTop - 1.2);
        const ny = (y - topY) / (ry - 0.5);
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let col = 11;
        if (d > 0.80) col = ny < 0 ? 10 : 12;
        else if (nx > 0.35) col = 10;
        else if (nx < -0.18 && ny < 0.25) col = 12;
        setPx(x, y, col);
      }
    }

    // 3. Crisp glass lip highlight
    for (let y = Math.round(topY - ry); y <= Math.round(topY + ry + 1); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.78 && (ny >= -0.05 || d >= 0.90)) {
          setPx(x, y, nx < 0.25 ? 5 : 4);
        }
      }
    }

    // 4. Crisp sweeping vertical white highlight running down the dark side
    const glintY = 30 + ((t / N) * 26);
    for (let y = topY + 6; y <= botY - 8; y++) {
      const hw = pintHalfW(y, topY, botY);
      const lx = Math.round(cx - hw * 0.66);
      const isHot = Math.abs(y - glintY) < 7;
      setPx(lx, y, isHot ? 5 : 4);
      if (isHot) setPx(lx + 1, y, 5);
    }
    for (let x = cx - 9; x <= cx - 3; x++) setPx(x, botY - 3, 5);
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
return dark_stout_beer_16bit;
},
function(){
const white_wine_glass_16bit = (() => {
  // 白ワイン　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [32, 32, 42],      // 1: dark chromatic outline
    // Clear slender stemmed wine glass
    [104, 130, 162],   // 2: glass deep shade
    [160, 188, 218],   // 3: glass mid
    [214, 232, 248],   // 4: glass rim light
    [253, 254, 255],   // 5: glass bright highlight
    // Luminous pale golden-yellow white wine
    [176, 152, 54],    // 6: wine deep gold shadow
    [218, 198, 86],    // 7: wine warm gold mid
    [244, 232, 134],   // 8: wine pale bright gold
    [255, 250, 204]    // 9: wine sparkling sheen
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function bowlHalfW(y) {
    if (y < 9 || y > 43) return 0;
    const v = (y - 9) / 34;
    if (v < 0.45) {
      return 12.6 + Math.sin((v / 0.45) * Math.PI * 0.5) * 4.2;
    }
    const u = (v - 0.45) / 0.55;
    return 16.8 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
  }

  function render(t) {
    const p = (t / N) * Math.PI * 2;
    const cx = 37;
    const topY = 9;
    const bowlBot = 43;
    const liqBase = 26;
    const tilt = Math.sin(p) * 2.8;
    const ry = 4.2;

    // 1. Tall slender stem & broad circular flat foot
    for (let y = bowlBot - 1; y <= 63; y++) {
      setPx(cx - 1.5, y, 5);
      setPx(cx - 0.5, y, 4);
      setPx(cx + 0.5, y, 3);
      setPx(cx + 1.5, y, 2);
    }
    for (let y = 62; y <= 67; y++) {
      const v = (y - 62) / 5;
      const hw = 4.0 + Math.pow(v, 0.72) * 12.0;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        setPx(x, y, y === 67 ? 2 : (u < -0.2 ? 5 : (u > 0.45 ? 2 : 4)));
      }
    }

    // 2. Back rim of wine glass
    const hwTop = bowlHalfW(topY);
    for (let y = Math.round(topY - ry); y <= Math.round(topY + 1); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny <= 0.1) setPx(x, y, d > 0.78 ? 4 : 3);
      }
    }

    // 3. Graceful wine bowl & tilting pale golden white wine
    for (let y = topY; y <= bowlBot; y++) {
      const hw = bowlHalfW(y);
      if (hw < 1.5) continue;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 0.87) {
          setPx(x, y, u < 0 ? 4 : 2);
          continue;
        }
        const ly = liqBase + u * tilt;
        if (y < ly) {
          setPx(x, y, u < -0.4 ? 4 : (u > 0.55 ? 2 : 3));
          continue;
        }
        let col = 7;
        if (u > 0.48 || y > bowlBot - 4.5) col = 6;
        else if (u < -0.32) col = 8;
        if (u > -0.62 && u < -0.28 && y > ly + 3 && y < bowlBot - 6) col = 9;
        setPx(x, y, col);
      }
    }

    // 4. Gently swirling liquid surface ellipse
    const hwL = bowlHalfW(liqBase) - 2.0;
    for (let y = Math.round(liqBase - 6.0); y <= Math.round(liqBase + 6.0); y++) {
      for (let x = Math.round(cx - hwL); x <= Math.round(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const ny = (y - (liqBase + nx * tilt)) / 3.8;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let col = 8;
        if (d > 0.78) col = ny < 0 ? 6 : 9;
        else if (nx < -0.15) col = 9;
        setPx(x, y, col);
      }
    }

    // 5. Crisp glass rim lip with traveling sparkling glint
    const glintX = Math.sin(p) * 0.78;
    for (let y = Math.round(topY - ry); y <= Math.round(topY + ry + 1); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.74 && (ny >= -0.05 || d >= 0.88)) {
          setPx(x, y, Math.abs(nx - glintX) < 0.22 ? 5 : (nx < 0.25 ? 4 : 3));
        }
      }
    }

    // 6. Curved vertical specular glass streak
    for (let y = topY + 6; y <= bowlBot - 5; y++) {
      const hw = bowlHalfW(y);
      if (hw < 4) continue;
      const lx = Math.round(cx - hw * 0.68);
      setPx(lx, y, 5);
      if (y % 4 !== 0 && y < bowlBot - 10) setPx(lx + 1, y, 4);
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
return white_wine_glass_16bit;
}
]);
