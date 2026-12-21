window.pixelBatch("2741-16bit",[
function(){
const sports_drink_bottle_16bit = (() => {
  // スポーツドリンク　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [24, 34, 52],      // 1: dark chromatic outline
    // Translucent light-blue plastic squeeze bottle
    [68, 134, 186],    // 2: bottle deep blue shade
    [118, 184, 226],   // 3: bottle sky mid
    [176, 222, 246],   // 4: bottle light
    [240, 250, 255],   // 5: bottle bright highlight
    // Pale cool-blue sports drink inside
    [52, 146, 214],    // 6: liquid deep cyan-blue
    [98, 192, 242],    // 7: liquid bright sky
    [170, 228, 255],   // 8: liquid top meniscus glow
    // Crisp white sports pop-up cap & nozzle
    [136, 152, 182],   // 9: cap deep blue-gray shadow
    [186, 198, 222],   // 10: cap cool shade
    [226, 234, 246],   // 11: cap mid
    [255, 254, 252]    // 12: cap bright white
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function bottleHalfW(y) {
    if (y < 14) return 4.2;
    if (y < 20) return 10.6;
    if (y < 27) {
      const t = (y - 20) / 7;
      return 10.6 + Math.sin(t * Math.PI * 0.5) * 5.6;
    }
    if (y < 43) {
      // Ergonomic grip waist indentation!
      const t = (y - 27) / 16;
      return 16.2 - Math.sin(t * Math.PI) * 2.8;
    }
    if (y <= 63) {
      const t = (y - 43) / 20;
      return 16.2 + Math.sin(t * Math.PI * 0.7) * 0.8;
    }
    return Math.max(0, 16.2 - (y - 63) * 2.4);
  }

  function render(t) {
    const p = (t / N) * Math.PI * 2;
    const cx = 37;
    const liqBase = 34;
    const tilt = Math.sin(p) * 2.0;

    // 1. White pop-up sports drinking nozzle tip
    for (let y = 8; y <= 14; y++) {
      const hw = y === 8 ? 3.2 : (y < 12 ? 3.6 : 4.6);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        let c = 11;
        if (u > 0.38) c = 9;
        else if (u > 0.05) c = 10;
        else if (u < -0.25) c = 12;
        if (y === 8) c = 12;
        setPx(x, y, c);
      }
    }

    // 2. Translucent contoured bottle body & swaying pale-blue sports drink
    for (let y = 19; y <= 66; y++) {
      const hw = bottleHalfW(y);
      if (hw < 1) continue;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = 64.5 + 2.5 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        // Molded bottom rim
        if (y > botArc - 3.6) {
          setPx(x, y, y > botArc - 1.6 ? 2 : (u < -0.2 ? 5 : 3));
          continue;
        }
        // Subtle grip ridges on ergonomic waist
        const inGrip = (y >= 31 && y <= 41);
        const ridge = inGrip && (y % 4 === 0);
        if (Math.abs(u) > 0.87) {
          setPx(x, y, u < 0 ? 4 : 2);
          continue;
        }
        const ly = liqBase + u * tilt;
        if (y < ly) {
          let c = u < -0.35 ? 5 : (u > 0.45 ? 2 : 4);
          if (ridge) c = u < 0 ? 5 : 2;
          setPx(x, y, c);
          continue;
        }
        let c = 7;
        if (u > 0.48 || y > botArc - 7.5) c = 6;
        else if (u < -0.35) c = 8;
        if (y < ly + 2.2) c = 8;
        if (ridge) c = u > 0.3 ? 6 : 8;
        setPx(x, y, c);
      }
    }

    // 3. White screw cap collar
    for (let y = 13; y <= 20; y++) {
      const hw = y === 13 ? 9.4 : 11.2;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const rib = (Math.floor(x) % 2 === 0);
        let c = 11;
        if (y === 13) c = u < 0.2 ? 12 : 10;
        else if (y === 20) c = 9;
        else if (u > 0.42) c = 9;
        else if (u < -0.35) c = rib ? 12 : 11;
        else c = rib ? 11 : 10;
        setPx(x, y, c);
      }
    }

    // 4. Crisp vertical specular reflection streak
    for (let y = 23; y <= 60; y++) {
      const hw = bottleHalfW(y);
      const lx = Math.round(cx - hw * 0.68);
      setPx(lx, y, 5);
      if (y % 5 !== 0 && y < 54) setPx(lx + 1, y, 4);
    }

    // 5. Gleaming sliding water droplet on outer bottle side
    const dp = ((t + 14) % N) / N;
    const dy = 26 + dp * 32;
    const dhw = bottleHalfW(dy);
    const dx = cx + dhw * 0.56;
    setPx(dx, dy - 1, 5);
    setPx(dx - 1, dy, 4);
    setPx(dx, dy, 5);
    setPx(dx + 1, dy, 2);
    setPx(dx, dy + 1, 2);
    if (dp > 0.1) setPx(dx, dy - 3, 4);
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
return sports_drink_bottle_16bit;
},
function(){
const protein_shaker_16bit = (() => {
  // プロテインシェイカー　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [24, 22, 32],      // 1: dark chromatic outline
    // Translucent slightly frosted shaker bottle
    [108, 122, 146],   // 2: plastic deep shadow
    [158, 174, 198],   // 3: plastic cool mid
    [206, 218, 236],   // 4: plastic frosted light
    [248, 252, 255],   // 5: plastic bright highlight
    // Black screw lid & flip spout cap
    [34, 34, 44],      // 6: lid dark
    [66, 68, 84],      // 7: lid mid
    [110, 114, 134],   // 8: lid highlight sheen
    // Rich brown chocolate protein shake
    [76, 44, 28],      // 9: shake deep shadow
    [116, 70, 44],     // 10: shake rich brown mid
    [164, 108, 70],    // 11: shake light
    [214, 174, 138],   // 12: shake frothy foam bubbles
    // Silver wire blender ball inside
    [136, 148, 168],   // 13: wire shade
    [232, 240, 252]    // 14: wire glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function cupHalfW(y) {
    const v = Math.max(0, Math.min(1, (y - 21) / (65 - 21)));
    return 16.5 - v * 3.8;
  }

  function render(t) {
    const p = (t / N) * Math.PI * 2;
    const cx = 37;
    const topY = 21;
    const botY = 65;
    const liqBase = 33 + Math.sin(p * 2) * 1.6;

    // 1. Tapered frosted translucent shaker cup with brown protein shake
    for (let y = topY; y <= botY; y++) {
      const hw = cupHalfW(y);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 1.5 + 2.4 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (y > botArc - 3.6) {
          setPx(x, y, y > botArc - 1.6 ? 2 : (u < -0.25 ? 5 : 3));
          continue;
        }
        if (Math.abs(u) > 0.87) {
          setPx(x, y, u < 0 ? 4 : 2);
          continue;
        }
        const wave = Math.sin(u * 4.2 + p) * 1.4;
        const ly = liqBase + wave;
        if (y < ly) {
          setPx(x, y, u < -0.35 ? 5 : (u > 0.45 ? 2 : 4));
          continue;
        }
        let col = 10;
        if (u > 0.45 || y > botArc - 7.5) col = 9;
        else if (u < -0.30) col = 11;
        // Creamy frothy foam top edge
        if (y < ly + 3.2) {
          col = ((x + (t >> 2)) % 3 === 0) ? 12 : 11;
        }
        setPx(x, y, col);
      }
    }

    // 2. Round silver wire blender ball visible churning gently inside shake!
    const bx = cx + 2 + Math.sin(p) * 1.8;
    const by = 49 + Math.cos(p * 2) * 2.4;
    const br = 6.2;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (Math.abs(d - br) < 0.85 || (d < br && (Math.abs(dy) < 0.7 || Math.abs(dx - dy * 0.6) < 0.65 || Math.abs(dx + dy * 0.6) < 0.65))) {
          setPx(bx + dx, by + dy, dx < 1 && dy < 1 ? 14 : 13);
        }
      }
    }

    // 3. Horizontal measurement tick lines on right side of bottle (NO text/numbers!)
    for (let k = 0; k < 5; k++) {
      const ty = 29 + k * 7;
      const hw = cupHalfW(ty);
      const len = k % 2 === 0 ? 5.5 : 3.2;
      for (let dx = 0; dx < len; dx++) {
        setPx(Math.round(cx + hw * 0.76) - dx, ty, 2);
      }
    }

    // 4. Chunky black screw lid + raised flip-top drinking spout
    for (let y = 13; y <= 21; y++) {
      const hw = y < 15 ? 16.0 : 17.8;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const grip = y > 15 && y < 20 && (Math.floor(x) % 3 === 0);
        let c = 7;
        if (y === 13) c = u < 0.2 ? 8 : 7;
        else if (y === 21 || u > 0.45) c = 6;
        else if (u < -0.35) c = grip ? 7 : 8;
        else c = grip ? 6 : 7;
        setPx(x, y, c);
      }
    }
    // Raised hinged flip spout cap on left-center of lid + carry loop on right
    for (let y = 8; y <= 13; y++) {
      for (let x = cx - 9; x <= cx - 1; x++) {
        setPx(x, y, y === 8 || x < cx - 5 ? 8 : (x > cx - 3 ? 6 : 7));
      }
    }
    // Cute thick carry loop handle on lid right
    for (let y = 9; y <= 14; y++) {
      setPx(cx + 6, y, 7);
      setPx(cx + 12, y, 6);
    }
    for (let x = cx + 6; x <= cx + 12; x++) {
      setPx(x, 8, 8);
      setPx(x, 9, 7);
    }

    // 5. Crisp vertical specular highlight
    for (let y = 25; y <= 60; y++) {
      const hw = cupHalfW(y);
      const lx = Math.round(cx - hw * 0.68);
      setPx(lx, y, 5);
      if (y % 5 !== 0 && y < 55) setPx(lx + 1, y, 4);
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
return protein_shaker_16bit;
},
function(){
const tomato_soup_cup_16bit = (() => {
  // トマトスープカップ　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [34, 24, 34],      // 1: dark chromatic outline
    // White ceramic soup cup with right ear handle
    [118, 132, 160],   // 2: cup deep blue-gray shadow
    [166, 178, 206],   // 3: cup cool shade
    [210, 218, 236],   // 4: cup mid
    [240, 244, 250],   // 5: cup light
    [255, 254, 248],   // 6: cup bright highlight
    // Rich vivid red tomato soup
    [136, 22, 18],     // 7: soup deep shadow
    [194, 38, 28],     // 8: soup vibrant red
    [234, 68, 44],     // 9: soup bright warm red
    [252, 128, 94],    // 10: soup glossy highlight
    // White cream spiral swirl
    [244, 224, 210],   // 11: cream soft warm edge
    [255, 253, 246],   // 12: cream bright swirl
    // Steam wisps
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

  function drawCup(cx, rimY) {
    const rx = 21.8;
    const ry = 9.8;
    const botY = 60;

    // Single rounded ceramic handle on RIGHT side
    const hx = cx + 21.2;
    const hy = rimY + 12.0;
    for (let dy = -9; dy <= 10; dy++) {
      for (let dx = -3; dx <= 11; dx++) {
        const dOuter = (dx / 8.8) ** 2 + (dy / 8.6) ** 2;
        const dInner = ((dx - 0.5) / 4.2) ** 2 + (dy / 4.6) ** 2;
        if (dOuter <= 1.0 && dInner >= 1.0 && dx > -2.5) {
          let c = 4;
          if (dy < -4) c = 6;
          else if (dy < -1.2) c = 5;
          else if (dy > 4 || dx > 6.0) c = 2;
          else if (dInner < 1.35) c = 3;
          setPx(grid, hx + dx, hy + dy, c);
        }
      }
    }

    // Low foot ring
    for (let y = botY - 3; y <= botY; y++) {
      const hw = 11.6 - (y - (botY - 3)) * 0.4;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        setPx(grid, x, y, y === botY ? 2 : (u < -0.2 ? 4 : 3));
      }
    }

    // Wide cozy rounded white soup cup bowl
    for (let y = rimY; y <= botY - 2; y++) {
      const v = (y - rimY) / (botY - 2 - rimY);
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.0)));
      const hw = 11.6 + (rx - 11.6) * curve;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        let c = 5;
        if (u < -0.55) c = 6;
        else if (u < 0.08) c = 5;
        else if (u < 0.52) c = 4;
        else c = 3;
        if (u > 0.74 || v > 0.85) c = 2;
        if (u > -0.68 && u < -0.44 && v > 0.22 && v < 0.68) c = 6;
        setPx(grid, x, y, c);
      }
    }

    // Rim ellipse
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

  function drawSoup(cx, rimY, t) {
    const p = (t / N) * Math.PI * 2;
    const rx = 18.6;
    const ry = 7.8;
    const wobble = Math.sin(p) * 0.35;

    for (let y = Math.round(rimY - ry); y <= Math.round(rimY + ry); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - rimY) / ry;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);
        let c = 9;
        if (r > 0.86 || ny < -0.6) c = 7;
        else if (r > 0.70 && ny < -0.1) c = 8;
        else if (nx < -0.25 && ny > -0.1 && ny < 0.52) c = 10;

        // Neat creamy white spiral swirl warping softly
        const ang = Math.atan2(ny, nx) - wobble;
        const sp = Math.sin(r * 13.0 - ang);
        if (r > 0.08 && r < 0.72 && sp > 0.64 - (1 - r) * 0.16) {
          c = sp > 0.80 ? 12 : 11;
        } else if (r <= 0.11) {
          c = 12;
        }
        setPx(grid, x, y, c);
      }
    }
  }

  function drawSteam(cx, rimY, t) {
    steam.fill(0);
    const prog = t / N;
    for (let i = 0; i < 16; i++) {
      const s = i / 15;
      const py = rimY - 7 - s * 19;
      if (py < 4) continue;
      const px = cx - 2 + Math.sin(s * 5.0 - prog * Math.PI * 2) * 2.8;
      setPx(steam, px, py, s < 0.6 ? 15 : 14);
      if (s > 0.12 && s < 0.8) setPx(steam, px + 1, py, 14);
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
    drawCup(31, 33);
    drawSoup(31, 33, t);
    applyOutline();
    drawSteam(31, 33, t);
    flush();
    return canvas;
  };
})();
return tomato_soup_cup_16bit;
},
function(){
const pumpkin_soup_cup_16bit = (() => {
  // かぼちゃスープ　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 24, 20],      // 1: dark chromatic outline
    // Cozy light-brown ceramic soup cup
    [122, 84, 56],     // 2: cup deep brown shadow
    [164, 118, 82],    // 3: cup warm shade
    [204, 158, 118],   // 4: cup light-brown mid
    [232, 194, 152],   // 5: cup light
    [248, 224, 190],   // 6: cup glazed highlight
    // Thick velvety yellow-orange pumpkin soup
    [186, 98, 18],     // 7: soup deep orange shadow
    [226, 136, 26],    // 8: soup rich pumpkin mid
    [248, 178, 46],    // 9: soup bright golden-orange
    [255, 220, 108],   // 10: soup thick glossy sheen
    // Scattered green parsley flakes
    [36, 96, 36],      // 11: parsley dark green
    [82, 162, 56],     // 12: parsley bright leaf
    // Steam wisps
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

  function drawCup(cx, rimY) {
    const rx = 23.0;
    const ry = 10.2;
    const botY = 60;

    // Foot ring
    for (let y = botY - 3; y <= botY; y++) {
      const hw = 12.6 - (y - (botY - 3)) * 0.4;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        setPx(grid, x, y, y === botY ? 2 : (u < -0.2 ? 4 : 3));
      }
    }

    // Rounded cozy light-brown earthenware soup bowl
    for (let y = rimY; y <= botY - 2; y++) {
      const v = (y - rimY) / (botY - 2 - rimY);
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.0)));
      const hw = 12.6 + (rx - 12.6) * curve;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        let c = 4;
        if (u < -0.55) c = 5;
        else if (u < 0.12) c = 4;
        else if (u < 0.55) c = 3;
        else c = 2;
        if (v > 0.85) c = 2;
        if (u > -0.68 && u < -0.44 && v > 0.22 && v < 0.68) c = 6;
        // Subtle earthy glazed band
        if (v > 0.16 && v < 0.24 && u > -0.85 && u < 0.85) c = u < 0 ? 5 : 3;
        setPx(grid, x, y, c);
      }
    }

    // Rim ellipse
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 0.5); x <= Math.round(cx + rx + 0.5); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.76) {
          let c = 6;
          if (ny > 0.35 && nx > 0.3) c = 3;
          else if (nx > 0.58) c = 3;
          else if (d > 0.92 && ny > 0.15) c = 2;
          setPx(grid, x, y, c);
        } else if (d < 0.76 && d >= 0.66) {
          setPx(grid, x, y, ny < 0 ? 2 : 3);
        }
      }
    }
  }

  function drawSoup(cx, rimY, t) {
    const p = (t / N) * Math.PI * 2;
    const rx = 19.6;
    const ry = 8.2;
    const waveR = (t / N) * 0.88;

    for (let y = Math.round(rimY - ry); y <= Math.round(rimY + ry); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - rimY) / ry;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);
        let c = 9;
        if (r > 0.86 || ny < -0.6) c = 7;
        else if (r > 0.70 && ny < -0.1) c = 8;
        else if (nx < -0.22 && ny > -0.1 && ny < 0.55) c = 10;
        // Soft creamy thick ripple ring gently expanding
        if (Math.abs(r - waveR * 0.78) < 0.08 && r < 0.70) c = 10;
        setPx(grid, x, y, c);
      }
    }

    // Scattered fresh green parsley flakes floating slightly
    const flakes = [
      [-6, -2], [3, -1], [-1, 3], [7, 2], [-9, 1], [1, -3], [5, 0]
    ];
    for (let i = 0; i < flakes.length; i++) {
      const [fx, fy] = flakes[i];
      const ox = Math.sin(p + i * 1.1) * 0.7;
      const oy = Math.cos(p + i * 0.9) * 0.4;
      setPx(grid, cx + fx + ox, rimY + fy + oy, 11);
      setPx(grid, cx + fx + ox + 1, rimY + fy + oy, 12);
    }
  }

  function drawSteam(cx, rimY, t) {
    steam.fill(0);
    for (let k = 0; k < 2; k++) {
      const phase = (t / N + k * 0.5) % 1;
      const bx = cx + (k === 0 ? -7 : 6);
      for (let i = 0; i < 15; i++) {
        const s = i / 14;
        const py = rimY - 7 - s * 18;
        if (py < 4) continue;
        const px = bx + Math.sin(s * 4.5 - phase * Math.PI * 2 + k) * 2.5;
        setPx(steam, px, py, s < 0.6 ? 15 : 14);
        if (s > 0.12 && s < 0.8) setPx(steam, px + 1, py, 14);
      }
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
    drawCup(35, 33);
    drawSoup(35, 33, t);
    applyOutline();
    drawSteam(35, 33, t);
    flush();
    return canvas;
  };
})();
return pumpkin_soup_cup_16bit;
},
function(){
const ginger_ale_glass_16bit = (() => {
  // ジンジャーエール　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [32, 24, 22],      // 1: dark chromatic outline
    // Slender clear glass
    [98, 128, 160],    // 2: glass deep shade
    [154, 184, 214],   // 3: glass mid
    [210, 232, 248],   // 4: glass rim light
    [253, 254, 255],   // 5: glass bright highlight
    // Sparkling pale amber ginger ale
    [164, 108, 22],    // 6: amber deep shadow
    [212, 152, 40],    // 7: amber warm mid
    [244, 198, 74],    // 8: glowing pale amber
    [255, 236, 148],   // 9: fizzy golden highlight
    // Clear ice cubes
    [164, 206, 228],   // 10: ice cool shadow
    [216, 240, 250],   // 11: ice mid
    [250, 254, 255],   // 12: ice glint
    // Thin green lime slice
    [40, 118, 42],     // 13: lime rind dark
    [94, 188, 60],     // 14: lime bright rind
    [180, 234, 114]    // 15: lime juicy pulp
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
    return 15.0 - v * 2.2;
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

  function drawLimeSlice(lx, ly, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const rx = dx * c + dy * s;
        const ry = -dx * s + dy * c;
        if (ry > 1.2) continue;
        const d = Math.hypot(rx, ry);
        if (d > 6.8) continue;
        let col = 15;
        if (d > 5.4) col = ry < -1.5 ? 14 : 13;
        else if (d > 4.6) col = 12;
        setPx(lx + dx, ly + dy, col);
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
        if (nx * nx + ny * ny <= 1.0 && ny <= 0.1) setPx(x, y, 3);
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
        let col = 7;
        if (u > 0.48 || y > botArc - 7.5) col = 6;
        else if (u < -0.32) col = 8;
        if (u > -0.60 && u < -0.22 && y > liqY + 10 && y < botArc - 14) col = 9;
        setPx(x, y, col);
      }
    }

    // Two bobbing ice cubes + thin lime slice resting inside
    drawLimeSlice(cx + 4.5, 25 + Math.cos(p) * 1.2, -0.45 + Math.sin(p) * 0.08);
    drawIce(cx - 4.4, 23 + Math.sin(p) * 1.4, 8, 0.25 + Math.sin(p) * 0.08);
    drawIce(cx + 0.5, 36 + Math.cos(p + 1.0) * 1.2, 8, -0.22 + Math.cos(p) * 0.08);

    // Liquid top ellipse
    const hwL = halfW(liqY, topY, botY) - 1.8;
    for (let y = Math.round(liqY - 3.6); y <= Math.round(liqY + 3.6); y++) {
      for (let x = Math.round(cx - hwL); x <= Math.round(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const ny = (y - liqY) / 3.4;
        const d = nx * nx + ny * ny;
        if (d <= 1.0) setPx(x, y, d > 0.72 ? 9 : 8);
      }
    }

    // Lively energetic fine white carbonation bubbles rushing upward
    const bubbles = [
      { bx: -7, off: 0, sp: 1 }, { bx: 3, off: 4, sp: 2 }, { bx: -2, off: 9, sp: 1 },
      { bx: 6, off: 14, sp: 2 }, { bx: -5, off: 19, sp: 1 }, { bx: 1, off: 24, sp: 2 },
      { bx: 8, off: 29, sp: 1 }, { bx: -8, off: 34, sp: 2 }, { bx: 4, off: 39, sp: 1 },
      { bx: -1, off: 43, sp: 1 }, { bx: -4, off: 17, sp: 1 }, { bx: 5, off: 27, sp: 1 }
    ];
    for (const b of bubbles) {
      const u = ((t * b.sp + b.off) % N) / N;
      const by = (botY - 8) - u * (botY - 8 - liqY);
      const bx = cx + b.bx + Math.sin(u * Math.PI * 4 + b.off) * 1.0;
      setPx(bx, by, 5);
      if (b.off % 3 === 0) setPx(bx + 1, by, 9);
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

    // Vertical glass highlight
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
return ginger_ale_glass_16bit;
},
function(){
const strawberry_parfait_16bit = (() => {
  // いちごパフェ　12fps・48コマ
  const S = 76;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 18, 28],      // 1: dark chromatic outline
    // Clear footed parfait glass
    [102, 128, 158],   // 2: glass deep shade
    [158, 186, 214],   // 3: glass mid
    [212, 232, 248],   // 4: glass rim light
    [253, 254, 255],   // 5: glass bright highlight
    // Strawberry sauce & rosy pink cream layers
    [146, 22, 42],     // 6: strawberry deep red shadow
    [218, 42, 62],     // 7: vivid strawberry red
    [244, 108, 134],   // 8: rosy pink layer
    [252, 168, 188],   // 9: light strawberry cream
    // Fluffy white whipped cream
    [168, 178, 202],   // 10: whip blue-gray shadow
    [212, 218, 234],   // 11: whip shade
    [244, 242, 238],   // 12: whip light
    [255, 254, 248],   // 13: whip glossy highlight
    // Fresh strawberry seeds & glossy glint + green hull/mint
    [252, 218, 122],   // 14: strawberry seed dot
    [255, 198, 204],   // 15: strawberry glossy sheen
    [36, 104, 42],     // 16: mint / hull dark green
    [82, 174, 68],     // 17: mint / hull bright green
    [150, 220, 114]    // 18: mint leaf glint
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
    const cx = 38;
    const topY = 30;
    const bowlBot = 58;
    const sway = Math.sin(p) * 1.1;

    // 1. Short glass stem & flared pedestal base
    for (let y = bowlBot; y <= 63; y++) {
      const hw = 4.6;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        setPx(x, y, u < -0.2 ? 5 : (u > 0.35 ? 2 : 3));
      }
    }
    for (let y = 63; y <= 67; y++) {
      const v = (y - 63) / 4;
      const hw = 6.0 + v * 9.5;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        setPx(x, y, y === 67 ? 2 : (u < -0.2 ? 5 : (u > 0.45 ? 2 : 4)));
      }
    }

    // 2. Layered tall fluted parfait glass
    for (let y = topY; y <= bowlBot; y++) {
      const v = (y - topY) / (bowlBot - topY);
      const hw = 18.2 * (1 - v * 0.56) + Math.sin(v * Math.PI) * 2.2;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 0.88) {
          setPx(x, y, u < 0 ? 4 : 2);
          continue;
        }
        if (y > bowlBot - 3.2) {
          setPx(x, y, y > bowlBot - 1.4 ? 2 : (u < -0.2 ? 5 : 3));
          continue;
        }
        const wave = Math.sin(u * 4.5) * 1.2;
        const yy = y + wave;
        let col = 7;
        if (yy > 50) col = u > 0.38 ? 6 : 7;        // bottom rich red sauce
        else if (yy > 43) col = u > 0.42 ? 10 : (u < -0.2 ? 13 : 12); // cream layer
        else if (yy > 36) col = u > 0.40 ? 7 : (u < -0.2 ? 9 : 8);    // rosy strawberry layer
        else col = u > 0.42 ? 6 : 7;                // sliced red strawberries
        // Subtle vertical glass flute glint
        if (u > -0.70 && u < -0.52) col = 5;
        setPx(x, y, col);
      }
    }

    // 3. Tall swirled pure-white whipped cream crown rising above glass rim
    const tiers = [
      { y: 29.5, rx: 16.5, ry: 5.5 },
      { y: 24.5, rx: 12.8, ry: 5.0 },
      { y: 20.5, rx: 8.8, ry: 4.5 }
    ];
    for (const tr of tiers) {
      for (let y = Math.round(tr.y - tr.ry); y <= Math.round(tr.y + tr.ry); y++) {
        for (let x = Math.round(cx - tr.rx); x <= Math.round(cx + tr.rx); x++) {
          const nx = (x - cx) / tr.rx;
          const ny = (y - tr.y) / tr.ry;
          const d = nx * nx + ny * ny;
          if (d > 1.0) continue;
          let col = 12;
          if (ny > 0.44 || nx > 0.54) col = 10;
          else if (nx > 0.16 || ny > 0.2) col = 11;
          else if (nx < -0.25 && ny < 0.05) col = 13;
          setPx(x, y, col);
        }
      }
    }
    // Moving glossy sheen gliding gently across cream
    const gx = cx - 7 + Math.round(Math.sin(p) * 7.5);
    const gx2 = cx + 6 - Math.round(Math.sin(p) * 6.0);
    setPx(gx, 25, 13); setPx(gx + 1, 25, 13); setPx(gx, 26, 13);
    setPx(gx2, 30, 13); setPx(gx2 + 1, 30, 13);
    const spY = 34 + Math.round((t / N) * 18);
    setPx(cx - 11, spY, 5);
    setPx(cx - 10, spY, 5);
    if ((t % 12) < 6) { setPx(cx + 9, 12, 5); setPx(cx + 9, 11, 5); }

    // 4. Fresh green mint leaf beside top strawberry swaying slightly
    const mx = cx + 8.5 + sway * 0.7;
    const my = 18.0;
    for (let dy = -6; dy <= 5; dy++) {
      for (let dx = -3; dx <= 6; dx++) {
        const rx = dx * 0.78 + dy * 0.62;
        const ry = -dx * 0.62 + dy * 0.78;
        if (Math.abs(ry) > 5.5 || Math.abs(rx) > 3.2 * Math.cos((ry / 6.0) * 1.3)) continue;
        setPx(mx + dx, my + dy, rx < 0 ? 18 : (rx > 1.2 ? 16 : 17));
      }
    }

    // 5. Whole glossy bright-red strawberry crowned on top gently swaying!
    const sx = cx - 0.5 + sway * 1.1;
    const sy = 15.0;
    for (let dy = -7; dy <= 6; dy++) {
      const v = (dy + 7) / 13;
      const hw = Math.sin(Math.pow(v, 0.78) * Math.PI) * 7.8;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u = hw > 0 ? dx / hw : 0;
        let col = 7;
        if (u > 0.46 || dy > 3.5) col = 6;
        else if (u < -0.25 && dy < 1) col = 15;
        if (((dx * 7 + dy * 13 + 30) % 17) === 0 && dy > -4 && Math.abs(u) < 0.75) col = 14;
        setPx(sx + dx, sy + dy, col);
      }
    }
    // Strawberry green leafy hull crown
    for (let dx = -5; dx <= 5; dx++) {
      const hy = sy - 6.5 + (Math.abs(dx) % 3 === 0 ? 1 : 0);
      setPx(sx + dx, hy, dx < 1 ? 17 : 16);
      if (Math.abs(dx) < 3) setPx(sx + dx, hy - 1, 18);
    }

    // 6. Front rim lip
    for (let y = topY - 1; y <= topY + 3; y++) {
      for (let x = Math.round(cx - 18.2); x <= Math.round(cx + 18.2); x++) {
        const nx = (x - cx) / 18.2;
        if (y === topY + 1 + Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 1.4)) {
          setPx(x, y, nx < 0.2 ? 5 : 4);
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
return strawberry_parfait_16bit;
},
function(){
const chocolate_parfait_16bit = (() => {
  // チョコパフェ　12fps・48コマ
  const S = 76;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [32, 18, 20],      // 1: dark chromatic outline
    // Tall clear parfait glass
    [102, 128, 158],   // 2: glass deep shade
    [158, 186, 214],   // 3: glass mid
    [212, 232, 248],   // 4: glass rim light
    [253, 254, 255],   // 5: glass bright highlight
    // Rich dark chocolate sauce & bar
    [46, 22, 16],      // 6: choco deep shadow
    [82, 42, 26],      // 7: choco rich brown
    [126, 70, 42],     // 8: choco glossy mid
    [194, 134, 96],    // 9: choco sheen sparkle
    // Fluffy white whipped cream
    [168, 178, 202],   // 10: whip blue-gray shadow
    [212, 218, 234],   // 11: whip shade
    [244, 242, 238],   // 12: whip light
    [255, 254, 248],   // 13: whip bright highlight
    // Golden banana slices
    [194, 154, 62],    // 14: banana edge shadow
    [244, 218, 118],   // 15: banana creamy yellow
    [255, 246, 188]    // 16: banana highlight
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
    const cx = 38;
    const topY = 29;
    const bowlBot = 58;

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
      const hw = 6.0 + v * 9.5;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        setPx(x, y, y === 67 ? 2 : (u < -0.2 ? 5 : (u > 0.45 ? 2 : 4)));
      }
    }

    // 2. Layered tall clear parfait glass
    for (let y = topY; y <= bowlBot; y++) {
      const v = (y - topY) / (bowlBot - topY);
      const hw = 17.6 * (1 - v * 0.54) + Math.sin(v * Math.PI) * 1.8;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 0.88) {
          setPx(x, y, u < 0 ? 4 : 2);
          continue;
        }
        if (y > bowlBot - 3.2) {
          setPx(x, y, y > bowlBot - 1.4 ? 2 : (u < -0.2 ? 5 : 3));
          continue;
        }
        const wave = Math.sin(u * 4.5) * 1.1;
        const yy = y + wave;
        let col = 6;
        if (yy > 49) col = u < -0.2 ? 7 : 6;                 // dark bottom choco sauce
        else if (yy > 42) col = u > 0.42 ? 10 : (u < -0.2 ? 13 : 12); // cream
        else if (yy > 35) col = u > 0.40 ? 6 : (u < -0.2 ? 8 : 7);    // choco mousse
        else col = u > 0.42 ? 10 : (u < -0.2 ? 13 : 12);     // cream band
        if (u > -0.70 && u < -0.52) col = 5;
        setPx(x, y, col);
      }
    }

    // 3. Diagonal chunky chocolate bar piece tucked behind top cream
    for (let dy = -9; dy <= 7; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const rx = dx * 0.90 + dy * 0.42;
        const ry = -dx * 0.42 + dy * 0.90;
        if (Math.abs(rx) > 5.5 || Math.abs(ry) > 7.5) continue;
        let col = 7;
        // Molded chocolate bar square bevel
        if (Math.abs(rx) < 0.8 || Math.abs(ry) < 0.8) col = 6;
        else if (rx < -1.0 && ry < -1.0) col = 8;
        else if (rx > 2.5 || ry > 4.0) col = 6;
        setPx(cx + 8 + dx, 17 + dy, col);
      }
    }

    // 4. Two golden banana rounds tucked into left side of whipped cream
    const bananas = [{ x: cx - 10.0, y: 23.2 }, { x: cx - 6.8, y: 17.8 }];
    for (const b of bananas) {
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 4.4) continue;
          let col = 15;
          if (d > 3.2) col = dx > 0 || dy > 0 ? 14 : 15;
          else if (dx < -1 && dy < -1) col = 16;
          if (Math.abs(dx) < 0.6 && Math.abs(dy) < 0.6) col = 14;
          setPx(b.x + dx, b.y + dy, col);
        }
      }
    }

    // 5. Swirled white whipped cream mound + glossy flowing chocolate drizzle!
    const tiers = [
      { y: 29.0, rx: 16.0, ry: 5.2 },
      { y: 24.0, rx: 12.2, ry: 4.8 },
      { y: 19.5, rx: 8.2, ry: 4.2 }
    ];
    for (const tr of tiers) {
      for (let y = Math.round(tr.y - tr.ry); y <= Math.round(tr.y + tr.ry); y++) {
        for (let x = Math.round(cx - tr.rx); x <= Math.round(cx + tr.rx); x++) {
          const nx = (x - cx) / tr.rx;
          const ny = (y - tr.y) / tr.ry;
          const d = nx * nx + ny * ny;
          if (d > 1.0) continue;
          let col = 12;
          if (ny > 0.44 || nx > 0.54) col = 10;
          else if (nx > 0.16 || ny > 0.2) col = 11;
          else if (nx < -0.25 && ny < 0.05) col = 13;
          setPx(x, y, col);
        }
      }
    }
    // Glossy chocolate sauce drizzled smoothly down whipped cream front
    const sheenPos = (t / N);
    for (let x = cx - 9; x <= cx + 8; x++) {
      const drip = 21 + Math.abs(Math.sin((x - cx) * 0.45)) * 7.5;
      for (let y = 17; y <= drip; y++) {
        if (Math.abs(x - cx) > 6 && y < 22) continue;
        const hitSheen = Math.abs((y - 17) / 14 - sheenPos) < 0.16;
        setPx(x, y, hitSheen ? 9 : (x > cx + 2 ? 6 : 7));
      }
    }

    // Sparkle star glinting on chocolate bar corner
    if ((t % 24) < 12) {
      const sx = cx + 8, sy = 10;
      setPx(sx, sy, 5);
      if ((t % 12) < 6) {
        setPx(sx - 1, sy, 9); setPx(sx + 1, sy, 9);
        setPx(sx, sy - 1, 9); setPx(sx, sy + 1, 9);
      }
    }

    // 6. Front rim lip
    for (let y = topY - 1; y <= topY + 3; y++) {
      for (let x = Math.round(cx - 17.6); x <= Math.round(cx + 17.6); x++) {
        const nx = (x - cx) / 17.6;
        if (y === topY + 1 + Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 1.4)) {
          setPx(x, y, nx < 0.2 ? 5 : 4);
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
return chocolate_parfait_16bit;
},
function(){
const basque_cheesecake_16bit = (() => {
  // バスクチーズケーキ　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [34, 16, 14],      // 1: dark chromatic outline
    // Deeply caramelized dark espresso-brown baked top crust
    [52, 22, 14],      // 2: deeply charred dark center
    [88, 42, 20],      // 3: rich dark caramel crust
    [138, 72, 28],     // 4: toasted golden-brown crust edge
    [192, 120, 48],    // 5: warm amber crust highlight
    // Soft creamy pale-yellow melted cheesecake interior
    [188, 142, 72],    // 6: inner cut edge shade
    [224, 186, 108],   // 7: right shaded cut face mid
    [244, 216, 146],   // 8: left sunlit cut face mid
    [255, 240, 186],   // 9: luscious soft oozy center highlight
    // Deep baked outer curved back rind wall
    [106, 54, 24],     // 10: rind deep shadow
    [152, 86, 38],     // 11: rind warm toasted mid
    [255, 250, 226]    // 12: creamy glossy sheen glint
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
    const dip = (0.5 - 0.5 * Math.cos(p)) * 2.1;
    const sheenU = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(p));

    // Classic 3/4 wedge slice of Basque cheesecake (~80% occupancy!)
    // Narrow front point at left (7, 41), tall wide curved back wall on right (51..61)
    // Top triangle vertices:
    //   P0 (tip left-front) = (7, 36)
    //   P1 (back-left top)  = (45, 13)
    //   P2 (back-right top) = (59, 34)
    // Actually even more appetizing & iconic: front corner pointing forward-left, broad curved outer rim on right!
    const p0x = 7,  p0y = 35;  // pointed wedge tip (left-front)
    const p1x = 44, p1y = 13;  // back-upper corner
    const p2x = 61, p2y = 32;  // right outer curved rim corner
    const height = 24;

    // 1. Cut flat front face facing viewer (from p0 to p2) — shows soft oozy creamy yellow interior!
    for (let s = 0; s <= 120; s++) {
      const u = s / 120;
      const x = p0x + (p2x - p0x) * u;
      const sag = Math.sin(u * Math.PI) * dip;
      const yTop = p0y + (p2y - p0y) * u + sag;
      const yBot = p0y + height + (p2y - p0y) * u - Math.sin(u * Math.PI) * 1.2;
      for (let y = Math.round(yTop); y <= Math.round(yBot); y++) {
        const v = (y - yTop) / Math.max(1, yBot - yTop);
        let c = 8;
        if (v < 0.13) c = u < 0.5 ? 4 : 3;              // caramelized top crust lip
        else if (v > 0.88) c = 6;                        // baked bottom rim
        else if (u > 0.90) c = 10;                       // toasted outer right rind wall
        else if (u > 0.82) c = 11;
        else if (v > 0.24 && v < 0.78 && u > 0.16 && u < 0.74) {
          // Soft luscious melted Basque center!
          c = (v > 0.34 && v < 0.66 && u > 0.28 && u < 0.66) ? 9 : 8;
        }
        // Subtle glossy sheen drifting across creamy interior
        if (Math.abs(u - sheenU) < 0.08 && v > 0.32 && v < 0.68 && u < 0.78) c = 12;
        if (u < 0.06 && v > 0.14 && v < 0.86) c = 7;
        setPx(x, y, c);
      }
    }

    // 2. Curved deeply browned rustic outer right side wall visible slightly on far right edge
    for (let s = 0; s <= 50; s++) {
      const u = s / 50;
      const x = p2x + Math.sin(u * Math.PI) * 1.8 - u * 1.2;
      const yTop = p2y + u * 2.0;
      const yBot = p2y + height - 1.5;
      for (let y = Math.round(yTop); y <= Math.round(yBot); y++) {
        setPx(x, y, Math.sin(y * 0.6) > 0.2 ? 11 : 10);
      }
    }

    // 3. Deeply caramelized dark espresso-brown baked top crust (curved outer right arc!)
    // Use scanline interpolation between left-back edge (p0->p1) and front edge (p0->p2)
    // Plus outward bulge along outer rim (p1->p2) for real circular cake wedge feel!
    for (let tX = 0; tX <= 120; tX++) {
      const u = tX / 120;
      // Back-top edge point (p0 -> p1)
      const backX = p0x + (p1x - p0x) * u;
      const backY = p0y + (p1y - p0y) * u;
      // Front-top edge point (p0 -> p2)
      const frontX = p0x + (p2x - p0x) * u;
      const frontY = p0y + (p2y - p0y) * u;

      const steps = Math.max(1, Math.ceil(Math.hypot(frontX - backX, frontY - backY) * 1.5));
      for (let j = 0; j <= steps; j++) {
        const w = j / steps;
        const bulge = u > 0.72 ? Math.sin(w * Math.PI) * ((u - 0.72) / 0.28) * 3.8 : 0;
        const px = backX + (frontX - backX) * w + bulge;
        const sag = Math.sin(u * Math.PI) * Math.sin(w * Math.PI) * dip;
        const py = backY + (frontY - backY) * w + sag;

        // Authentic Basque caramelized charring: pale golden edge -> dark burnt center!
        const rCenter = Math.hypot((u - 0.62) * 1.25, (w - 0.48) * 1.35);
        const crinkle = Math.sin(px * 0.48 + py * 0.36) * 0.14;
        let c = 3;
        if (u > 0.90 || w < 0.08 || w > 0.92) c = (w < 0.25 && u < 0.85) ? 5 : 4;
        else if (rCenter + crinkle < 0.34) c = 2;
        else if (rCenter + crinkle < 0.54) c = 3;
        else c = 4;
        // Subtle toasted glossy sheen drifting across burnt crust
        if (Math.abs(u - sheenU) < 0.11 && w > 0.25 && w < 0.70 && c <= 3) c = 4;
        if (Math.abs(u - sheenU) < 0.04 && w > 0.35 && w < 0.58 && u > 0.35) c = 5;
        setPx(px, py, c);
      }
    }

    // 4. Crisp 1px dark crust separation edge between dark top and pale cut front face
    for (let s = 0; s <= 120; s++) {
      const u = s / 120;
      const x = p0x + (p2x - p0x) * u;
      const sag = Math.sin(u * Math.PI) * dip;
      const yTop = p0y + (p2y - p0y) * u + sag;
      setPx(x, yTop + 1, u < 0.45 ? 4 : 3);
      setPx(x, yTop + 2, u < 0.35 ? 5 : 4);
    }

    // 5. Little crisp corner crumbs along top charred crust rim
    setPx(p1x + 1, p1y + 1, 5);
    setPx(p1x + 3, p1y + 3, 5);
    setPx(p1x + 5, p1y + 6, 4);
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
return basque_cheesecake_16bit;
},
function(){
const souffle_pancake_16bit = (() => {
  // スフレパンケーキ　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [44, 22, 16],      // 1: dark chromatic outline
    // Fluffy tall pale-yellow Japanese souffle pancake sides
    [194, 152, 76],    // 2: sponge deep shadow
    [226, 190, 108],   // 3: sponge shade
    [248, 222, 146],   // 4: sponge fluffy mid
    [255, 240, 186],   // 5: sponge bright highlight
    // Warm golden-brown toasted pancake tops
    [122, 64, 22],     // 6: toasted edge dark brown
    [168, 98, 34],     // 7: toasted golden brown mid
    [212, 142, 56],    // 8: toasted bright golden
    // Square pat of pale-white melting butter
    [216, 206, 166],   // 9: butter shadow
    [246, 238, 198],   // 10: butter creamy mid
    [255, 253, 234],   // 11: butter bright highlight
    // Glossy rich amber maple syrup drizzling down
    [116, 48, 12],     // 12: syrup deep shadow
    [172, 82, 18],     // 13: syrup rich amber
    [224, 134, 34],    // 14: syrup bright golden
    [255, 222, 120]    // 15: syrup glossy glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawPancakeLayer(cx, topY, rx, ry, thickness, squashW) {
    const erx = rx + squashW;
    // Fluffy tall cylindrical sides
    for (let y = Math.round(topY); y <= Math.round(topY + thickness + ry); y++) {
      for (let x = Math.round(cx - erx - 1); x <= Math.round(cx + erx + 1); x++) {
        const u = (x - cx) / erx;
        if (Math.abs(u) > 1.0) continue;
        const arcTop = topY + ry * Math.sqrt(Math.max(0, 1 - u * u));
        const arcBot = topY + thickness + ry * Math.sqrt(Math.max(0, 1 - u * u));
        if (y < arcTop - 0.5 || y > arcBot) continue;
        // Soft pillowy puffiness curving outward slightly in middle
        const relV = (y - arcTop) / Math.max(1, thickness);
        let c = 4;
        if (u > 0.52 || relV > 0.85) c = 2;
        else if (u > 0.14 || relV > 0.65) c = 3;
        else if (u < -0.32 && relV < 0.62) c = 5;
        // Soft golden toasted rim collar right at top and bottom seam
        if (relV < 0.12) c = u > 0.3 ? 6 : 7;
        else if (relV > 0.88) c = 6;
        // Tiny airy souffle sponge pore dots
        if (((x * 11 + y * 19) % 37) === 0 && relV > 0.22 && relV < 0.78 && c >= 3) c = Math.max(2, c - 1);
        setPx(x, y, c);
      }
    }

    // Softly browned flat golden top ellipse
    for (let y = Math.round(topY - ry - 1); y <= Math.round(topY + ry + 1); y++) {
      for (let x = Math.round(cx - erx); x <= Math.round(cx + erx); x++) {
        const nx = (x - cx) / (erx * 0.94);
        const ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let c = 7;
        if (d > 0.84) c = 6;
        else if (nx < -0.15 && ny < 0.25) c = 8;
        else if (nx > 0.42 || ny > 0.42) c = 6;
        setPx(x, y, c);
      }
    }
  }

  function render(t) {
    const p = (t / N) * Math.PI * 2;
    // Playful bouncy jiggle ("purupuru") with squash-and-stretch elasticity
    const bounce = Math.sin(p * 2);
    const dy1 = bounce * 1.4;          // upper pancake bounces slightly more!
    const dy2 = bounce * 0.6;
    const sq1 = -bounce * 1.0;
    const sq2 = -bounce * 0.5;
    const cx = 36;

    // 1. Lower fluffy souffle pancake
    drawPancakeLayer(cx, 40 + dy2, 25.0, 8.2, 16, sq2);

    // 2. Upper fluffy souffle pancake stacked generously on top
    drawPancakeLayer(cx, 21 + dy1, 23.6, 7.8, 17, sq1);

    // 3. Rich glossy amber maple syrup pooling on top & dripping playfully down front sides!
    const syrupTopY = 21 + dy1;
    for (let y = Math.round(syrupTopY - 4); y <= Math.round(syrupTopY + 6); y++) {
      for (let x = cx - 16; x <= cx + 15; x++) {
        const nx = (x - cx) / 15.0;
        const ny = (y - syrupTopY) / 4.8;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let c = 13;
        if (nx > 0.4 || ny > 0.4) c = 12;
        else if (nx < -0.15 && ny < 0.15) c = 14;
        if (nx > -0.55 && nx < -0.25 && ny > -0.35 && ny < 0.0) c = 15;
        setPx(x, y, c);
      }
    }
    // Glossy maple drips running down over both pancake tiers
    const drips = [
      { dx: -11, len: 18 },
      { dx: -3, len: 29 },
      { dx: 6, len: 22 },
      { dx: 13, len: 14 }
    ];
    for (const dr of drips) {
      const startY = syrupTopY + 3;
      for (let i = 0; i <= dr.len; i++) {
        const py = startY + i;
        const px = cx + dr.dx + Math.sin(i * 0.25) * 0.6;
        const w = i > dr.len - 4 ? 2.1 : 1.4;
        for (let wx = -Math.ceil(w); wx <= Math.ceil(w); wx++) {
          if (Math.abs(wx) > w) continue;
          let c = wx > 0 ? 12 : (wx < 0 ? 14 : 13);
          if (i > dr.len - 3 && wx < 0) c = 15;
          setPx(px + wx, py, c);
        }
      }
    }

    // 4. Neat tilted square pat of pale-white melting butter resting on top
    const bx = cx - 1;
    const by = 17.0 + dy1;
    for (let dy = -6; dy <= 5; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const u = dx + dy * 0.2;
        const v = dy;
        // Isometric butter cube face
        const top = (v < -1 && Math.abs(u) + Math.abs(v + 3.2) * 2.1 < 8.5);
        const frontL = (v >= -1 && v <= 3.5 && dx >= -7 && dx <= 0);
        const frontR = (v >= -1 && v <= 3.5 && dx > 0 && dx <= 7);
        if (top) setPx(bx + dx, by + dy, u < -1 ? 11 : 10);
        else if (frontL) setPx(bx + dx, by + dy, 10);
        else if (frontR) setPx(bx + dx, by + dy, 9);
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
return souffle_pancake_16bit;
},
function(){
const fruit_sandwich_16bit = (() => {
  // フルーツサンド　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 24, 28],      // 1: dark chromatic outline
    // Soft crustless white shokupan bread
    [176, 166, 148],   // 2: bread shadow edge
    [218, 208, 186],   // 3: bread soft warm shade
    [244, 236, 214],   // 4: bread fluffy mid
    [255, 250, 232],   // 5: bread light highlight
    // Pure thick white whipped cream filling (cool blue-gray shade pops cleanly!)
    [164, 178, 202],   // 6: cream cool blue-gray shadow
    [210, 218, 234],   // 7: cream soft shade
    [244, 244, 246],   // 8: cream mid
    [255, 254, 252],   // 9: cream pure bright white
    // Vivid half strawberry (top-center)
    [146, 22, 38],     // 10: strawberry deep shadow
    [220, 38, 56],     // 11: strawberry vivid red
    [252, 172, 178],   // 12: strawberry pale juicy inner flesh / glint
    // Vivid emerald green kiwi slice (lower-left)
    [42, 114, 34],     // 13: kiwi dark edge
    [98, 182, 52],     // 14: kiwi bright emerald flesh
    [224, 244, 182],   // 15: kiwi pale core
    [32, 30, 34],      // 16: kiwi tiny black seeds
    // Juicy bright orange mikan wedge (lower-right)
    [194, 84, 14],     // 17: mikan deep shadow
    [244, 142, 24],    // 18: mikan bright vivid orange
    [255, 212, 102]    // 19: mikan juicy segment glint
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
    const bounce = Math.sin(p * 2) * 1.0;
    const gleam = 0.5 + 0.5 * Math.sin(p);

    // Compact chunky triangular Japanese fruit sando (~82% occupancy!)
    const cx = 33;
    const topY = 18 + bounce * 0.4;
    const botY = 55;
    const maxHW = 22.0;
    const depthX = 7;
    const depthY = -5;

    // 1. Back white shokupan bread triangle peeking cleanly up-right
    for (let y = Math.round(topY + depthY); y <= Math.round(botY + depthY); y++) {
      const v = (y - (topY + depthY)) / (botY - topY);
      if (v < 0 || v > 1.0) continue;
      const hw = maxHW * v;
      for (let x = Math.round(cx + depthX - hw); x <= Math.round(cx + depthX + hw); x++) {
        const u = hw > 0 ? (x - (cx + depthX)) / hw : 0;
        let c = 4;
        if (u > 0.65 || v > 0.90) c = 2;
        else if (u > 0.25) c = 3;
        if (((x * 13 + y * 17) % 41) === 0 && c >= 3) c--;
        setPx(x, y, c);
      }
    }

    // 2. Generous thick white whipped cream cross-section filling
    for (let y = Math.round(topY + 1); y <= botY; y++) {
      const v = (y - (topY + 1)) / (botY - (topY + 1));
      const hw = (maxHW - 0.5) * v + Math.sin(v * Math.PI) * 1.1;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = hw > 0 ? (x - cx) / hw : 0;
        let c = 9;
        if (v > 0.88 || u > 0.72) c = 6;
        else if (u > 0.36 || v > 0.72) c = 7;
        else if (u < -0.58) c = 8;
        setPx(x, y, c);
      }
    }

    // 3. Plump halved bright-red strawberry cross-section (heart/teardrop shoulder top, soft tip bottom!)
    const sx = cx, sy = 33 + bounce * 0.3;
    for (let dy = -6; dy <= 7; dy++) {
      // Wide rounded shoulders at top (dy=-5..-1), tapering gently to rounded tip at bottom (dy=+7)
      const v = (dy + 6) / 13;
      const profile = Math.sin(Math.pow(1 - v, 0.72) * Math.PI * 0.82);
      const hw = profile * 7.8;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u = hw > 0 ? dx / hw : 0;
        // Soft cleft dip at very top center
        if (dy < -4 && Math.abs(dx) < 1.2) continue;
        let c = 11;
        if (u > 0.62 || dy > 4.8) c = 10;
        // Crisp pale pink-white heart-shaped inner core of halved strawberry
        const coreDist = Math.hypot(dx / 3.0, (dy + 0.5) / 4.2);
        if (coreDist < 0.72) c = 12;
        else if (gleam > 0.58 && dx <= -2 && dy <= -1 && dy >= -4) c = 12;
        setPx(sx + dx, sy + dy, c);
      }
    }

    // 4. Vivid emerald green kiwi cross-section (lower-left)
    const kx = cx - 9.5, ky = 46.5 + bounce * 0.2;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 6.2) continue;
        let c = 14;
        if (d > 5.0) c = dx > 1 || dy > 1 ? 13 : 14;
        else if (d < 2.0) c = 15;
        else if (d > 2.4 && d < 3.5 && ((Math.atan2(dy, dx) * 4.2 + 10) % 1) < 0.36) c = 16;
        if (gleam > 0.55 && dx <= -2 && dy <= -2 && d < 4.5) c = 15;
        setPx(kx + dx, ky + dy, c);
      }
    }

    // 5. Juicy bright orange mikan wedge (lower-right)
    const ox = cx + 9.5, oy = 47 + bounce * 0.2;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = (dx / 6.2) ** 2 + (dy / 5.4) ** 2;
        if (d > 1.0) continue;
        let c = 18;
        if (d > 0.72) c = dx > 1 || dy > 1 ? 17 : 18;
        else if (Math.abs(dx) < 0.7 || Math.abs(dy) < 0.6) c = 19;
        else if (gleam > 0.5 && dx < 0 && dy < 0) c = 19;
        setPx(ox + dx, oy + dy, c);
      }
    }

    // 6. Clean front soft white crustless shokupan bread edges (left diagonal + bottom)
    for (let s = 0; s <= 100; s++) {
      const u = s / 100;
      const lx = cx - maxHW * u;
      const ly = topY + (botY - topY) * u;
      for (let d = 0; d <= 3; d++) {
        setPx(lx - d * 0.9, ly - d * 0.25, d === 0 ? 5 : 4);
      }
    }
    for (let x = Math.round(cx - maxHW - 2); x <= Math.round(cx + maxHW + 1); x++) {
      setPx(x, 55, 5);
      setPx(x, 56, x < cx ? 4 : 3);
      setPx(x, 57, 2);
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
return fruit_sandwich_16bit;
}
]);
