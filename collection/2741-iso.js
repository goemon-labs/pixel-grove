window.pixelBatch("2741-iso",[
function(){
const sports_drink_bottle_iso = (() => {
  // スポーツドリンク　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#182234", // 1 outline
    "#4486ba", // 2 bottle deep blue shade
    "#76b8e2", // 3 bottle sky mid
    "#b0def6", // 4 bottle light
    "#f0faff", // 5 bottle bright highlight
    "#3492d6", // 6 liquid deep cyan-blue
    "#62c0f2", // 7 liquid bright sky
    "#aae4ff", // 8 liquid top meniscus glow
    "#8898b6", // 9 cap deep blue-gray shadow
    "#bac6de", // 10 cap cool shade
    "#e2eaf6", // 11 cap mid
    "#fffefc"  // 12 cap bright white
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);

  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) ink[yi * size + xi] = c;
  }

  function bottleR(y) {
    if (y < 16) return 4.6;
    if (y < 23) return 11.4;
    if (y < 31) {
      const t = (y - 23) / 8;
      return 11.4 + Math.sin(t * Math.PI * 0.5) * 6.8;
    }
    if (y < 47) {
      const t = (y - 31) / 16;
      return 18.2 - Math.sin(t * Math.PI) * 3.1;
    }
    const t = Math.max(0, Math.min(1, (y - 47) / 19));
    return 18.2 + Math.sin(t * Math.PI * 0.7) * 0.9;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    ink.fill(0);
    data.fill(0);

    const cx = 41, aspect = 0.42, botY = 65;
    const liqY = 38, tilt = Math.sin(p) * 2.1;

    // 1. Translucent light-blue contoured bottle body & swaying drink
    for (let y = 21; y <= botY + 9; y++) {
      const r = bottleR(y);
      for (let x = Math.round(cx - r); x <= Math.round(cx + r); x++) {
        const u = (x - cx) / r;
        const bArc = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect);
        if (y > bArc) continue;
        if (y > bArc - 3.4 && y >= 55) {
          dot(y > bArc - 1.5 ? 2 : (u < -0.2 ? 5 : 3), x, y);
          continue;
        }
        const inGrip = (y >= 34 && y <= 45);
        const ridge = inGrip && (Math.round(y - Math.sqrt(Math.max(0, 1 - u * u)) * 2.5) % 4 === 0);
        if (Math.abs(u) > (r - 2.0) / r) { dot(u < 0 ? 4 : 2, x, y); continue; }
        const ly = liqY + u * tilt;
        if (y < ly) {
          let c = u < -0.35 ? 5 : (u > 0.45 ? 2 : 4);
          if (ridge) c = u < 0 ? 5 : 2;
          dot(c, x, y);
          continue;
        }
        let c = 7;
        if (u > 0.48 || y > bArc - 6.0) c = 6;
        else if (u < -0.35) c = 8;
        if (y < ly + 2.4) c = 8;
        if (ridge) c = u > 0.3 ? 6 : 8;
        dot(c, x, y);
      }
    }
    // 2. White ribbed screw cap collar (quarter-view oval!)
    const capR = 12.6, capRy = 4.8;
    for (let y = 16; y <= 24; y++) {
      for (let x = Math.round(cx - capR); x <= Math.round(cx + capR); x++) {
        const u = (x - cx) / capR;
        const bArc = 20.5 + Math.sqrt(Math.max(0, 1 - u * u)) * capRy * 0.85;
        if (y > bArc) continue;
        const rib = (Math.floor(x) % 2 === 0);
        let c = rib ? 11 : 10;
        if (y > bArc - 1.2 || u > 0.42) c = 9;
        else if (u < -0.35) c = rib ? 12 : 11;
        dot(c, x, y);
      }
    }
    for (let y = Math.floor(16 - capRy); y <= Math.ceil(16 + capRy); y++) {
      for (let x = Math.round(cx - capR); x <= Math.round(cx + capR); x++) {
        const u = (x - cx) / capR, v = (y - 16) / capRy;
        const rr = u * u + v * v;
        if (rr <= 1.0) dot(rr > 0.78 ? 9 : (u < 0.2 ? 12 : 10), x, y);
      }
    }
    // 3. White pop-up sports drinking nozzle tip
    for (let y = 9; y <= 16; y++) {
      const hw = y < 11 ? 3.8 : (y < 14 ? 4.2 : 5.2);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const bArc = 14.5 + Math.sqrt(Math.max(0, 1 - u * u)) * 1.8;
        if (y > bArc) continue;
        let c = 11;
        if (u > 0.38) c = 9;
        else if (u > 0.05) c = 10;
        else if (u < -0.25) c = 12;
        if (y <= 10) c = 12;
        dot(c, x, y);
      }
    }
    // 4. Vertical glass highlight & sliding outer water droplet
    for (let y = 26; y <= 63; y++) {
      const r = bottleR(y), lx = Math.round(cx - r * 0.68);
      dot(5, lx, y);
      if (y % 5 !== 0 && y < 56) dot(4, lx + 1, y);
    }
    const dp = ((t + 14) % N) / N;
    const dy = 28 + dp * 33;
    const dx = cx + bottleR(dy) * 0.56;
    dot(5, dx, dy - 1);
    dot(4, dx - 1, dy); dot(5, dx, dy); dot(2, dx + 1, dy);
    dot(2, dx, dy + 1);
    if (dp > 0.1) dot(4, dx, dy - 3);

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sports_drink_bottle_iso;
},
function(){
const protein_shaker_iso = (() => {
  // プロテインシェイカー　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#181620", // 1 outline
    "#6c7a92", // 2 plastic deep shadow
    "#9eaec6", // 3 plastic cool mid
    "#cedaec", // 4 plastic frosted light
    "#f8fcff", // 5 plastic bright highlight
    "#22222c", // 6 lid dark
    "#424454", // 7 lid mid
    "#6e7286", // 8 lid highlight sheen
    "#4c2c1c", // 9 shake deep shadow
    "#74462c", // 10 shake rich brown mid
    "#a46c46", // 11 shake light
    "#d6ae8a", // 12 shake frothy foam bubbles
    "#8894a8", // 13 wire shade
    "#e8f0fc"  // 14 wire glint
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);

  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) ink[yi * size + xi] = c;
  }

  function cupR(y) {
    const v = Math.max(0, Math.min(1, (y - 24) / (66 - 24)));
    return 18.6 - v * 4.4;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    ink.fill(0);
    data.fill(0);

    const cx = 41, botY = 65, aspect = 0.43;
    const liqBase = 36 + Math.sin(p * 2) * 1.6;

    // 1. Tapered frosted shaker cup with brown chocolate protein shake
    for (let y = 23; y <= botY + 8; y++) {
      const r = cupR(y);
      for (let x = Math.round(cx - r); x <= Math.round(cx + r); x++) {
        const u = (x - cx) / r;
        const bArc = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect);
        if (y > bArc) continue;
        if (y > bArc - 3.2 && y >= 55) {
          dot(y > bArc - 1.4 ? 2 : (u < -0.25 ? 5 : 3), x, y);
          continue;
        }
        if (Math.abs(u) > (r - 2.0) / r) { dot(u < 0 ? 4 : 2, x, y); continue; }
        const wave = Math.sin(u * 4.2 + p) * 1.4;
        const ly = liqBase + wave;
        if (y < ly) { dot(u < -0.35 ? 5 : (u > 0.45 ? 2 : 4), x, y); continue; }
        let c = 10;
        if (u > 0.45 || y > bArc - 6.0) c = 9;
        else if (u < -0.30) c = 11;
        if (y < ly + 3.2) c = ((x + (t >> 2)) % 3 === 0) ? 12 : 11;
        dot(c, x, y);
      }
    }
    // 2. Round silver wire blender ball churning inside shake
    const bx = cx + 2 + Math.sin(p) * 1.9;
    const by = 52 + Math.cos(p * 2) * 2.5;
    const br = 6.6;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (Math.abs(d - br) < 0.85 || (d < br && (Math.abs(dy) < 0.7 || Math.abs(dx - dy * 0.6) < 0.65 || Math.abs(dx + dy * 0.6) < 0.65))) {
          dot(dx < 1 && dy < 1 ? 14 : 13, bx + dx, by + dy);
        }
      }
    }
    // 3. Measurement tick marks on right side (NO text!)
    for (let k = 0; k < 5; k++) {
      const ty = 32 + k * 7;
      const r = cupR(ty);
      const len = k % 2 === 0 ? 6 : 3.5;
      for (let dx = 0; dx < len; dx++) dot(2, Math.round(cx + r * 0.76) - dx, ty);
    }
    // 4. Chunky black screw lid (quarter-view oval!)
    const lidR = 19.6, lidRy = 7.4;
    for (let y = 17; y <= 27; y++) {
      for (let x = Math.round(cx - lidR); x <= Math.round(cx + lidR); x++) {
        const u = (x - cx) / lidR;
        const bArc = 20.8 + Math.sqrt(Math.max(0, 1 - u * u)) * lidRy * 0.85;
        if (y > bArc) continue;
        const grip = y > 18 && y < 25 && (Math.floor(x) % 3 === 0);
        let c = grip ? 6 : 7;
        if (y > bArc - 1.4 || u > 0.45) c = 6;
        else if (u < -0.35) c = grip ? 7 : 8;
        dot(c, x, y);
      }
    }
    for (let y = Math.floor(17.5 - lidRy); y <= Math.ceil(17.5 + lidRy); y++) {
      for (let x = Math.round(cx - lidR); x <= Math.round(cx + lidR); x++) {
        const u = (x - cx) / lidR, v = (y - 17.5) / lidRy;
        const rr = u * u + v * v;
        if (rr <= 1.0) dot(rr > 0.80 ? 6 : (u < 0.2 ? 8 : 7), x, y);
      }
    }
    // Flip-top drinking spout cap & carry loop handle
    for (let y = 11; y <= 17; y++) {
      for (let x = cx - 10; x <= cx - 1; x++) dot(y === 11 || x < cx - 6 ? 8 : (x > cx - 3 ? 6 : 7), x, y);
    }
    for (let y = 11; y <= 17; y++) { dot(7, cx + 6, y); dot(6, cx + 13, y); }
    for (let x = cx + 6; x <= cx + 13; x++) { dot(8, x, 10); dot(7, x, 11); }
    // 5. Crisp vertical specular highlight
    for (let y = 30; y <= 63; y++) {
      const r = cupR(y), lx = Math.round(cx - r * 0.68);
      dot(5, lx, y);
      if (y % 5 !== 0 && y < 56) dot(4, lx + 1, y);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return protein_shaker_iso;
},
function(){
const tomato_soup_cup_iso = (() => {
  // トマトスープカップ　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#221822", // 1 outline
    "#7684a0", // 2 cup deep blue-gray shadow
    "#a6b2ce", // 3 cup cool shade
    "#d2daec", // 4 cup mid
    "#f0f4fa", // 5 cup light
    "#fffef8", // 6 cup bright highlight
    "#881612", // 7 soup deep shadow
    "#c2261c", // 8 soup vibrant red
    "#ea442c", // 9 soup bright warm red
    "#fc805e", // 10 soup glossy highlight
    "#f4e0d2", // 11 cream soft warm edge
    "#fffdf6", // 12 cream bright swirl
    "#5e6c8a", // 13 steam slate border
    "#dce6f6", // 14 steam mid
    "#fdfeff"  // 15 steam core
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const grid = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);
  const steam = new Uint8Array(size * size);

  function dot(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  function drawCup(cx, rimY) {
    const rx = 24.0, ry = 11.4, botY = 63, footR = 13.0, footRy = footR * 0.44;
    // Right ear handle
    const hx = cx + 22.8, hy = rimY + 13.5;
    for (let dy = -9; dy <= 10; dy++) {
      for (let dx = -3; dx <= 12; dx++) {
        const dO = (dx / 9.2) ** 2 + ((dy - dx * 0.14) / 9.0) ** 2;
        const dI = ((dx - 0.5) / 4.4) ** 2 + ((dy - dx * 0.14) / 4.8) ** 2;
        if (dO <= 1.0 && dI >= 1.0 && dx > -2.5) {
          let c = 4;
          if (dy < -4.0) c = 6;
          else if (dy < -1.2) c = 5;
          else if (dy > 4.0 || dx > 6.2) c = 2;
          else if (dI < 1.35) c = 3;
          dot(grid, hx + dx, hy + dy, c);
        }
      }
    }
    // Foot ring
    for (let y = botY - 2; y <= botY + 6; y++) {
      const hw = footR - Math.max(0, y - botY) * 0.3;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const bArc = botY + 1.5 + Math.sqrt(Math.max(0, 1 - u * u)) * footRy;
        if (y > bArc) continue;
        dot(grid, x, y, y > bArc - 1.4 ? 2 : (u < -0.2 ? 4 : 3));
      }
    }
    // Wide white ceramic soup bowl
    for (let y = rimY; y <= botY; y++) {
      const v = (y - rimY) / (botY - rimY);
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.0)));
      const hw = footR + (rx - footR) * curve;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const bArc = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (footRy * 0.9 + 2.0 * (1 - v));
        if (y > bArc) continue;
        let c = 5;
        if (u < -0.55) c = 6;
        else if (u < 0.08) c = 5;
        else if (u < 0.52) c = 4;
        else c = 3;
        if (u > 0.74 || y > bArc - 2.6) c = 2;
        if (u > -0.68 && u < -0.44 && v > 0.25 && v < 0.70) c = 6;
        dot(grid, x, y, c);
      }
    }
    // Rim ellipse
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 0.5); x <= Math.round(cx + rx + 0.5); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.74) {
          let c = 6;
          if (ny > 0.35 && nx > 0.3) c = 4;
          else if (nx > 0.58) c = 4;
          else if (d > 0.92 && ny > 0.15) c = 3;
          dot(grid, x, y, c);
        } else if (d < 0.74 && d >= 0.64) {
          dot(grid, x, y, ny < 0 ? 3 : 4);
        }
      }
    }
  }

  function drawSoup(cx, rimY, t) {
    const p = (t / N) * Math.PI * 2;
    const rx = 20.6, ry = 9.4;
    const wobble = Math.sin(p) * 0.42;
    for (let y = Math.round(rimY - ry); y <= Math.round(rimY + ry); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);
        let c = 9;
        if (r > 0.86 || ny < -0.6) c = 7;
        else if (r > 0.70 && ny < -0.1) c = 8;
        else if (nx < -0.25 && ny > -0.1 && ny < 0.52) c = 10;
        const ang = Math.atan2(ny, nx) - wobble;
        const sp = Math.sin(r * 13.0 - ang);
        if (r > 0.08 && r < 0.72 && sp > 0.64 - (1 - r) * 0.16) c = sp > 0.80 ? 12 : 11;
        else if (r <= 0.11) c = 12;
        dot(grid, x, y, c);
      }
    }
  }

  function drawSteam(cx, rimY, t) {
    steam.fill(0);
    const prog = t / N;
    for (let i = 0; i < 18; i++) {
      const s = i / 17;
      const py = rimY - 8 - s * 21;
      if (py < 4) continue;
      const px = cx - 2 + Math.sin(s * 5.0 - prog * Math.PI * 2) * 3.0;
      dot(steam, px, py, s < 0.6 ? 15 : 14);
      if (s > 0.12 && s < 0.8) dot(steam, px + 1, py, 14);
    }
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (steam[i]) out[i] = steam[i];
        else if (!out[i] && (steam[i - 1] || steam[i + 1] || steam[i - size] || steam[i + size])) out[i] = 13;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    data.fill(0);
    drawCup(36, 36);
    drawSoup(36, 36, t);
    out.set(grid);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - size] || grid[i + size])) out[i] = 1;
      }
    }
    drawSteam(36, 36, t);
    for (let i = 0; i < size * size; i++) if (out[i]) data[i] = pal32[out[i]];
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tomato_soup_cup_iso;
},
function(){
const pumpkin_soup_cup_iso = (() => {
  // かぼちゃスープ　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#281814", // 1 outline
    "#7a5438", // 2 cup deep brown shadow
    "#a47652", // 3 cup warm shade
    "#cc9e76", // 4 cup light-brown mid
    "#e8c298", // 5 cup light
    "#f8e0be", // 6 cup glazed highlight
    "#ba6212", // 7 soup deep orange shadow
    "#e2881a", // 8 soup rich pumpkin mid
    "#f8b22e", // 9 soup bright golden-orange
    "#ffdc6c", // 10 soup thick glossy sheen
    "#246024", // 11 parsley dark green
    "#52a238", // 12 parsley bright leaf
    "#5e6c8a", // 13 steam slate border
    "#dce6f6", // 14 steam mid
    "#fdfeff"  // 15 steam core
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const grid = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);
  const steam = new Uint8Array(size * size);

  function dot(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  function drawCup(cx, rimY) {
    const rx = 25.5, ry = 11.8, botY = 63, footR = 14.2, footRy = footR * 0.44;
    for (let y = botY - 2; y <= botY + 6; y++) {
      const hw = footR - Math.max(0, y - botY) * 0.3;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const bArc = botY + 1.5 + Math.sqrt(Math.max(0, 1 - u * u)) * footRy;
        if (y > bArc) continue;
        dot(grid, x, y, y > bArc - 1.4 ? 2 : (u < -0.2 ? 4 : 3));
      }
    }
    for (let y = rimY; y <= botY; y++) {
      const v = (y - rimY) / (botY - rimY);
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.0)));
      const hw = footR + (rx - footR) * curve;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const bArc = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (footRy * 0.9 + 2.0 * (1 - v));
        if (y > bArc) continue;
        let c = 4;
        if (u < -0.55) c = 5;
        else if (u < 0.12) c = 4;
        else if (u < 0.55) c = 3;
        else c = 2;
        if (y > bArc - 2.6) c = 2;
        if (u > -0.68 && u < -0.44 && v > 0.25 && v < 0.70) c = 6;
        if (v > 0.20 && v < 0.28 && u > -0.85 && u < 0.85 && y > rimY + Math.sqrt(Math.max(0, 1 - u * u)) * ry + 1.2) c = u < 0 ? 5 : 3;
        dot(grid, x, y, c);
      }
    }
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 0.5); x <= Math.round(cx + rx + 0.5); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.74) {
          let c = 6;
          if (ny > 0.35 && nx > 0.3) c = 3;
          else if (nx > 0.58) c = 3;
          else if (d > 0.92 && ny > 0.15) c = 2;
          dot(grid, x, y, c);
        } else if (d < 0.74 && d >= 0.64) {
          dot(grid, x, y, ny < 0 ? 2 : 3);
        }
      }
    }
  }

  function drawSoup(cx, rimY, t) {
    const p = (t / N) * Math.PI * 2;
    const rx = 21.8, ry = 9.8;
    const waveR = (t / N) * 0.88;
    for (let y = Math.round(rimY - ry); y <= Math.round(rimY + ry); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);
        let c = 9;
        if (r > 0.86 || ny < -0.6) c = 7;
        else if (r > 0.70 && ny < -0.1) c = 8;
        else if (nx < -0.22 && ny > -0.1 && ny < 0.55) c = 10;
        if (Math.abs(r - waveR * 0.78) < 0.08 && r < 0.70) c = 10;
        dot(grid, x, y, c);
      }
    }
    const flakes = [[-7, -2], [3.5, -1], [-1, 3.5], [8, 2.5], [-10, 1.5], [1, -3.5], [5.5, 0]];
    for (let i = 0; i < flakes.length; i++) {
      const [fx, fy] = flakes[i];
      const ox = Math.sin(p + i * 1.1) * 0.7;
      const oy = Math.cos(p + i * 0.9) * 0.4;
      dot(grid, cx + fx + ox, rimY + fy + oy, 11);
      dot(grid, cx + fx + ox + 1, rimY + fy + oy, 12);
    }
  }

  function drawSteam(cx, rimY, t) {
    steam.fill(0);
    for (let k = 0; k < 2; k++) {
      const phase = (t / N + k * 0.5) % 1;
      const bx = cx + (k === 0 ? -7.5 : 6.5);
      for (let i = 0; i < 16; i++) {
        const s = i / 15;
        const py = rimY - 8 - s * 20;
        if (py < 4) continue;
        const px = bx + Math.sin(s * 4.5 - phase * Math.PI * 2 + k) * 2.6;
        dot(steam, px, py, s < 0.6 ? 15 : 14);
        if (s > 0.12 && s < 0.8) dot(steam, px + 1, py, 14);
      }
    }
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (steam[i]) out[i] = steam[i];
        else if (!out[i] && (steam[i - 1] || steam[i + 1] || steam[i - size] || steam[i + size])) out[i] = 13;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    data.fill(0);
    drawCup(40, 36);
    drawSoup(40, 36, t);
    out.set(grid);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - size] || grid[i + size])) out[i] = 1;
      }
    }
    drawSteam(40, 36, t);
    for (let i = 0; i < size * size; i++) if (out[i]) data[i] = pal32[out[i]];
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pumpkin_soup_cup_iso;
},
function(){
const ginger_ale_glass_iso = (() => {
  // ジンジャーエール　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#201816", // 1 outline
    "#6280a0", // 2 glass deep shade
    "#9ab8d6", // 3 glass mid
    "#d2e8f8", // 4 glass rim light
    "#fdfeff", // 5 glass bright highlight
    "#a46c16", // 6 amber deep shadow
    "#d49828", // 7 amber warm mid
    "#f4c64a", // 8 glowing pale amber
    "#ffec94", // 9 fizzy golden highlight
    "#a4cee4", // 10 ice shadow
    "#d8f0fa", // 11 ice mid
    "#fafeff", // 12 ice glint
    "#28762a", // 13 lime rind dark
    "#5ebc3c", // 14 lime bright rind
    "#b4ea72"  // 15 lime juicy pulp
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);

  function dot(c, x, y, z = 0) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function oval(c, cx, cy, rx, ry, z) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) dot(c, x, y, z);
    }
  }

  const cx = 41, topY = 17, botY = 66, aspect = 0.43;
  function rAt(y) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return 18.2 - v * 3.8;
  }

  function drawIce(ix, iy, sz, rot, z) {
    const cr = Math.cos(rot), sr = Math.sin(rot);
    for (let v = -sz; v <= sz; v += 0.5) {
      for (let u = -sz; u <= sz; u += 0.5) {
        if (Math.abs(u) > sz - 0.9 && Math.abs(v) > sz - 0.9) continue;
        const x = ix + u * cr - v * sr;
        const y = iy + (u * sr + v * cr) * 0.68;
        let c = 11;
        if (Math.abs(u) > sz - 0.85 || Math.abs(v) > sz - 0.85) c = 1;
        else if (u > sz - 1.6 || v > sz - 1.6) c = 10;
        else if (u + v < -sz * 0.3) c = 12;
        dot(c, x, y, z);
      }
    }
  }

  function drawLimeSlice(lx, ly, ang, z) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const rx = dx * c + dy * s, ry = -dx * s + dy * c;
        if (ry > 1.3) continue;
        const d = Math.hypot(rx, ry);
        if (d > 7.6) continue;
        let col = 15;
        if (d > 6.8) col = 1;
        else if (d > 5.4) col = ry < -1.5 ? 14 : 13;
        else if (d > 4.6) col = 12;
        dot(col, lx + dx, ly + dy, z);
      }
    }
  }

  const bubbles = [
    [-7, 0, 1], [3, 4, 2], [-2, 9, 1], [6, 14, 2], [-5, 19, 1], [1, 24, 2],
    [8, 29, 1], [-8, 34, 2], [4, 39, 1], [-1, 43, 1], [-4, 17, 1], [5, 27, 1]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    ink.fill(0);
    zbuf.fill(-999);
    data.fill(0);

    const surfY = 25, topRx = rAt(topY), botRx = rAt(botY);

    for (let y = botY + 3; y >= botY - 2; y--) {
      const r = botRx + (y > botY ? 0.3 : 0);
      oval(y >= botY + 2 ? 2 : (y >= botY ? 3 : 4), cx, y, r, r * aspect, 1);
    }
    for (let y = topY; y <= surfY + 2; y++) oval(y < topY + 3 ? 5 : 4, cx, y, rAt(y), rAt(y) * aspect, 1);

    for (let y = surfY - 2; y <= botY + 1; y++) {
      const r = rAt(y), rLiq = r - 1.8;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect) - 1.4;
        if (y < surfY - 0.5 || y > botCurve + 1.4) continue;
        if (Math.abs(u) > rLiq / r) dot(u < -0.85 ? 5 : (u > 0.85 ? 2 : 4), x, y, 3);
        else if (y > botCurve - 1.1) dot(y > botCurve ? 2 : 3, x, y, 3);
        else {
          let c = 7;
          if (u > 0.48 || y > botCurve - 4.2) c = 6;
          else if (u < -0.32) c = 8;
          if (u > -0.60 && u < -0.22 && y > surfY + 7 && y < botCurve - 8) c = 9;
          dot(c, x, y, 3);
        }
      }
    }
    // Top amber meniscus
    const srx = rAt(surfY) - 1.8, sry = srx * aspect;
    for (let y = Math.floor(surfY - sry); y <= Math.ceil(surfY + sry); y++) {
      for (let x = Math.ceil(cx - srx); x <= Math.floor(cx + srx); x++) {
        const u = (x - cx) / srx, v = (y - surfY) / sry;
        const rr = u * u + v * v;
        if (rr <= 1.0) dot(rr > 0.72 ? 9 : 8, x, y, 4.2);
      }
    }
    // Thin green lime slice + 2 bobbing ice cubes
    drawLimeSlice(cx + 5.6, surfY + 1.0 + Math.cos(p) * 1.2, -0.45 + Math.sin(p) * 0.08, 4.9);
    drawIce(cx - 5.2, surfY + 0.5 + Math.sin(p) * 1.4, 4.9, 0.25 + Math.sin(p) * 0.08, 5.1);
    drawIce(cx + 0.8, 44.0 + Math.cos(p + 1.0) * 1.2, 4.7, -0.22 + Math.cos(p) * 0.08, 4.0);
    // Energetic rushing white carbonation bubbles
    for (let k = 0; k < bubbles.length; k++) {
      const [bx0, off, sp] = bubbles[k];
      const u = ((t * sp + off) % N) / N;
      const by = (botY - 3) - u * (botY - 3 - surfY);
      const bx = cx + bx0 + Math.sin(u * Math.PI * 4 + off) * 1.1;
      dot(5, bx, by, 5.4);
      if (off % 3 === 0) dot(9, bx + 1, by, 5.3);
    }
    for (let x = Math.ceil(cx - botRx); x <= Math.floor(cx + botRx); x++) {
      const u = (x - cx) / botRx;
      if (Math.abs(u) > 0.98) continue;
      const arcY = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (botRx * aspect) + 0.8;
      dot(u < 0.1 ? 4 : 3, x, Math.round(arcY), 6.0);
      dot(u < -0.05 ? 5 : 2, x, Math.round(arcY + 1), 6.0);
    }
    const rimRx = topRx + 1.0, rimRy = rimRx * aspect;
    for (let a = 0; a <= Math.PI * 2; a += 0.025) {
      const x = cx + Math.cos(a) * rimRx;
      const y = topY + Math.sin(a) * rimRy;
      const front = Math.sin(a) >= 0;
      dot(front ? 4 : 3, x, y - 1, 7.0);
      dot(front ? (Math.cos(a) < 0.25 ? 5 : 4) : 4, x, y, 7.0);
      dot(front ? 2 : 3, x, y + 1, 7.0);
    }
    for (let y = 30; y <= 63; y++) {
      const r = rAt(y), lx = Math.round(cx - r * 0.65);
      if (y < 56) { dot(5, lx, y, 6.6); dot(4, lx + 1, y, 6.6); }
      else dot(4, lx, y, 6.6);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ginger_ale_glass_iso;
},
function(){
const strawberry_parfait_iso = (() => {
  // いちごパフェ　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#28121c", // 1 outline
    "#66809e", // 2 glass deep shade
    "#9ebad6", // 3 glass mid
    "#d4e8f8", // 4 glass rim light
    "#fdfeff", // 5 glass bright highlight
    "#92162a", // 6 strawberry deep red shadow
    "#da2a3e", // 7 vivid strawberry red
    "#f46c86", // 8 rosy pink layer
    "#fca8bc", // 9 light strawberry cream
    "#a8b2ca", // 10 whip blue-gray shadow
    "#d4daea", // 11 whip shade
    "#f4f2ee", // 12 whip light
    "#fffef8", // 13 whip glossy highlight
    "#fcda7a", // 14 strawberry seed dot
    "#ffc6cc", // 15 strawberry glossy sheen
    "#24682a", // 16 mint / hull dark green
    "#52ae44", // 17 mint / hull bright green
    "#96dc72"  // 18 mint leaf glint
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);

  function dot(c, x, y, z = 0) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function oval(c, cx, cy, rx, ry, z) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) dot(c, x, y, z);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const sway = Math.sin(p) * 1.15;
    ink.fill(0);
    zbuf.fill(-999);
    data.fill(0);

    const cx = 41, topY = 35, bowlBot = 61, topR = 20.0, aspect = 0.44;

    // 1. Quarter-view flared glass pedestal foot & stem
    for (let y = 73; y >= 67; y--) {
      const f = (73 - y) / 6;
      const r = 16.5 - f * 4.5;
      oval(y >= 72 ? 2 : (y >= 70 ? 3 : 4), cx, y - 4.0, r, r * aspect, 1);
    }
    for (let y = bowlBot - 1; y <= 65; y++) {
      for (let x = cx - 4; x <= cx + 4; x++) {
        const u = (x - cx) / 4;
        dot(u < -0.2 ? 5 : (u > 0.35 ? 2 : 3), x, y, 2);
      }
    }
    // 2. Layered fluted parfait glass filled with strawberry & cream layers
    for (let y = topY; y <= bowlBot; y++) {
      const v = (y - topY) / (bowlBot - topY);
      const hw = topR * (1 - v * 0.56) + Math.sin(v * Math.PI) * 2.4;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const bArc = bowlBot + Math.sqrt(Math.max(0, 1 - u * u)) * (hw * aspect * 0.6);
        if (y > bArc) continue;
        if (Math.abs(u) > 0.88) { dot(u < 0 ? 4 : 2, x, y, 3); continue; }
        if (y > bArc - 3.0) { dot(y > bArc - 1.3 ? 2 : (u < -0.2 ? 5 : 3), x, y, 3); continue; }
        const wave = Math.sin(u * 4.5) * 1.2 + Math.sqrt(Math.max(0, 1 - u * u)) * 2.2;
        const yy = y - wave;
        let c = 7;
        if (yy > 53) c = u > 0.38 ? 6 : 7;
        else if (yy > 46) c = u > 0.42 ? 10 : (u < -0.2 ? 13 : 12);
        else if (yy > 39) c = u > 0.40 ? 7 : (u < -0.2 ? 9 : 8);
        else c = u > 0.42 ? 6 : 7;
        if (u > -0.70 && u < -0.52) c = 5;
        dot(c, x, y, 3);
      }
    }
    // 3. Tall swirled pure-white whipped cream crown rising above glass rim
    const tiers = [
      [34.5, 18.2, 6.8], [29.0, 14.0, 5.8], [24.2, 9.8, 5.0]
    ];
    for (const [ty, rx, ry] of tiers) {
      for (let y = Math.round(ty - ry); y <= Math.round(ty + ry); y++) {
        for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
          const nx = (x - cx) / rx, ny = (y - ty) / ry;
          if (nx * nx + ny * ny > 1.0) continue;
          let c = 12;
          if (ny > 0.44 || nx > 0.54) c = 10;
          else if (nx > 0.16 || ny > 0.2) c = 11;
          else if (nx < -0.25 && ny < 0.05) c = 13;
          dot(c, x, y, 4.6 + (35 - ty) * 0.02);
        }
      }
    }
    // Gliding sheen across whipped cream
    const gx = cx - 7 + Math.round(Math.sin(p) * 8.0);
    const gx2 = cx + 6 - Math.round(Math.sin(p) * 6.5);
    dot(13, gx, 29, 5.0); dot(13, gx + 1, 29, 5.0); dot(13, gx, 30, 5.0);
    dot(13, gx2, 34, 5.0); dot(13, gx2 + 1, 34, 5.0);
    // 4. Fresh green mint leaf beside top strawberry swaying slightly
    const mx = cx + 9.5 + sway * 0.7, my = 20.5;
    for (let dy = -6; dy <= 5; dy++) {
      for (let dx = -3; dx <= 6; dx++) {
        const rx = dx * 0.78 + dy * 0.62, ry = -dx * 0.62 + dy * 0.78;
        if (Math.abs(ry) > 6.0 || Math.abs(rx) > 3.5 * Math.cos((ry / 6.4) * 1.3)) continue;
        dot(rx < 0 ? 18 : (rx > 1.2 ? 16 : 17), mx + dx, my + dy, 5.5);
      }
    }
    // 5. Whole glossy bright-red strawberry crowned on top gently swaying
    const sx = cx - 0.5 + sway * 1.1, sy = 17.5;
    for (let dy = -7; dy <= 7; dy++) {
      const v = (dy + 7) / 14;
      const hw = Math.sin(Math.pow(v, 0.78) * Math.PI) * 8.4;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u = hw > 0 ? dx / hw : 0;
        let c = 7;
        if (u > 0.46 || dy > 3.8) c = 6;
        else if (u < -0.25 && dy < 1) c = 15;
        if (((dx * 7 + dy * 13 + 30) % 17) === 0 && dy > -4 && Math.abs(u) < 0.75) c = 14;
        dot(c, sx + dx, sy + dy, 5.9);
      }
    }
    for (let dx = -5; dx <= 5; dx++) {
      const hy = sy - 7.0 + (Math.abs(dx) % 3 === 0 ? 1 : 0);
      dot(dx < 1 ? 17 : 16, sx + dx, hy, 6.2);
      if (Math.abs(dx) < 3) dot(18, sx + dx, hy - 1, 6.2);
    }
    // 6. Front rim lip
    const rimRy = topR * aspect;
    for (let a = 0; a <= Math.PI; a += 0.025) {
      const x = cx + Math.cos(a) * (topR + 0.6);
      const y = topY + Math.sin(a) * (rimRy * 0.45);
      dot(Math.cos(a) < 0.25 ? 5 : 4, x, y, 6.4);
      dot(2, x, y + 1, 6.4);
    }
    if ((t % 12) < 6) { dot(5, cx + 10, 14, 6.8); dot(5, cx + 10, 13, 6.8); }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return strawberry_parfait_iso;
},
function(){
const chocolate_parfait_iso = (() => {
  // チョコパフェ　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#201214", // 1 outline
    "#66809e", // 2 glass deep shade
    "#9ebad6", // 3 glass mid
    "#d4e8f8", // 4 glass rim light
    "#fdfeff", // 5 glass bright highlight
    "#2e1610", // 6 choco deep shadow
    "#522a1a", // 7 choco rich brown
    "#7e462a", // 8 choco glossy mid
    "#c28660", // 9 choco sheen sparkle
    "#a8b2ca", // 10 whip blue-gray shadow
    "#d4daea", // 11 whip shade
    "#f4f2ee", // 12 whip light
    "#fffef8", // 13 whip bright highlight
    "#c29a3e", // 14 banana edge shadow
    "#f4da76", // 15 banana creamy yellow
    "#fff6bc"  // 16 banana highlight
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);

  function dot(c, x, y, z = 0) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function oval(c, cx, cy, rx, ry, z) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) dot(c, x, y, z);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenPos = t / N;
    ink.fill(0);
    zbuf.fill(-999);
    data.fill(0);

    const cx = 41, topY = 34, bowlBot = 61, topR = 19.6, aspect = 0.44;

    // 1. Stemmed glass pedestal foot
    for (let y = 73; y >= 67; y--) {
      const f = (73 - y) / 6;
      const r = 16.5 - f * 4.5;
      oval(y >= 72 ? 2 : (y >= 70 ? 3 : 4), cx, y - 4.0, r, r * aspect, 1);
    }
    for (let y = bowlBot - 1; y <= 65; y++) {
      for (let x = cx - 4; x <= cx + 4; x++) {
        const u = (x - cx) / 4;
        dot(u < -0.2 ? 5 : (u > 0.35 ? 2 : 3), x, y, 2);
      }
    }
    // 2. Tall clear parfait glass filled with chocolate & cream layers
    for (let y = topY; y <= bowlBot; y++) {
      const v = (y - topY) / (bowlBot - topY);
      const hw = topR * (1 - v * 0.54) + Math.sin(v * Math.PI) * 2.0;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const bArc = bowlBot + Math.sqrt(Math.max(0, 1 - u * u)) * (hw * aspect * 0.6);
        if (y > bArc) continue;
        if (Math.abs(u) > 0.88) { dot(u < 0 ? 4 : 2, x, y, 3); continue; }
        if (y > bArc - 3.0) { dot(y > bArc - 1.3 ? 2 : (u < -0.2 ? 5 : 3), x, y, 3); continue; }
        const wave = Math.sin(u * 4.5) * 1.1 + Math.sqrt(Math.max(0, 1 - u * u)) * 2.2;
        const yy = y - wave;
        let c = 6;
        if (yy > 53) c = u < -0.2 ? 7 : 6;
        else if (yy > 46) c = u > 0.42 ? 10 : (u < -0.2 ? 13 : 12);
        else if (yy > 39) c = u > 0.40 ? 6 : (u < -0.2 ? 8 : 7);
        else c = u > 0.42 ? 10 : (u < -0.2 ? 13 : 12);
        if (u > -0.70 && u < -0.52) c = 5;
        dot(c, x, y, 3);
      }
    }
    // 3. Diagonal chunky molded chocolate bar tucked behind cream
    for (let dy = -10; dy <= 8; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const rx = dx * 0.90 + dy * 0.42, ry = -dx * 0.42 + dy * 0.90;
        if (Math.abs(rx) > 6.2 || Math.abs(ry) > 8.2) continue;
        let c = 7;
        if (Math.abs(rx) < 0.85 || Math.abs(ry) < 0.85) c = 6;
        else if (rx < -1.0 && ry < -1.0) c = 8;
        else if (rx > 2.8 || ry > 4.2) c = 6;
        dot(c, cx + 9 + dx, 19 + dy, 4.0);
      }
    }
    // 4. Two golden banana rounds tucked left
    const bananas = [[cx - 11.2, 26.2], [cx - 7.4, 20.4]];
    for (const [bx, by] of bananas) {
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 4.8) continue;
          let c = 15;
          if (d > 3.5) c = dx > 0 || dy > 0 ? 14 : 15;
          else if (dx < -1 && dy < -1) c = 16;
          if (Math.abs(dx) < 0.65 && Math.abs(dy) < 0.65) c = 14;
          dot(c, bx + dx, by + dy, 4.4);
        }
      }
    }
    // 5. Swirled whipped cream mound + glossy flowing chocolate drizzle
    const tiers = [
      [33.5, 17.8, 6.5], [28.0, 13.6, 5.5], [23.0, 9.2, 4.8]
    ];
    for (const [ty, rx, ry] of tiers) {
      for (let y = Math.round(ty - ry); y <= Math.round(ty + ry); y++) {
        for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
          const nx = (x - cx) / rx, ny = (y - ty) / ry;
          if (nx * nx + ny * ny > 1.0) continue;
          let c = 12;
          if (ny > 0.44 || nx > 0.54) c = 10;
          else if (nx > 0.16 || ny > 0.2) c = 11;
          else if (nx < -0.25 && ny < 0.05) c = 13;
          dot(c, x, y, 4.8 + (34 - ty) * 0.02);
        }
      }
    }
    for (let x = cx - 10; x <= cx + 9; x++) {
      const drip = 25 + Math.abs(Math.sin((x - cx) * 0.45)) * 8.5;
      for (let y = 20; y <= drip; y++) {
        if (Math.abs(x - cx) > 6.5 && y < 26) continue;
        const hitSheen = Math.abs((y - 20) / 15 - sheenPos) < 0.16;
        dot(hitSheen ? 9 : (x > cx + 2 ? 6 : 7), x, y, 5.5);
      }
    }
    if ((t % 24) < 12) {
      const sx = cx + 10, sy = 11;
      dot(5, sx, sy, 6.8);
      if ((t % 12) < 6) {
        dot(9, sx - 1, sy, 6.8); dot(9, sx + 1, sy, 6.8);
        dot(9, sx, sy - 1, 6.8); dot(9, sx, sy + 1, 6.8);
      }
    }
    // 6. Front rim lip
    const rimRy = topR * aspect;
    for (let a = 0; a <= Math.PI; a += 0.025) {
      const x = cx + Math.cos(a) * (topR + 0.6);
      const y = topY + Math.sin(a) * (rimRy * 0.45);
      dot(Math.cos(a) < 0.25 ? 5 : 4, x, y, 6.4);
      dot(2, x, y + 1, 6.4);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return chocolate_parfait_iso;
},
function(){
const basque_cheesecake_iso = (() => {
  // バスクチーズケーキ　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#22100e", // 1 outline
    "#34160e", // 2 deeply charred dark center
    "#582a14", // 3 rich dark caramel crust
    "#8a481c", // 4 toasted golden-brown crust edge
    "#c07830", // 5 warm amber crust highlight
    "#bc8e48", // 6 inner cut edge shade
    "#e0ba6c", // 7 shaded cut face mid
    "#f4d892", // 8 sunlit cut face mid
    "#fff0ba", // 9 luscious soft oozy center highlight
    "#6a3618", // 10 rind deep shadow
    "#985626", // 11 rind warm toasted mid
    "#fffae2"  // 12 creamy glossy sheen glint
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);

  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) ink[yi * size + xi] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const dip = (0.5 - 0.5 * Math.cos(p)) * 2.4;
    const sheenU = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(p));
    ink.fill(0);
    data.fill(0);

    // 2:1 isometric triangular wedge slice showing charred top & luscious creamy cross-section!
    const p0x = 10, p0y = 40;
    const p1x = 49, p1y = 14;
    const p2x = 69, p2y = 37;
    const height = 27;

    // 1. Cut flat front face showing soft melted creamy yellow center
    for (let s = 0; s <= 130; s++) {
      const u = s / 130;
      const x = p0x + (p2x - p0x) * u;
      const sag = Math.sin(u * Math.PI) * dip;
      const yTop = p0y + (p2y - p0y) * u + sag;
      const yBot = p0y + height + (p2y - p0y) * u - Math.sin(u * Math.PI) * 1.4;
      for (let y = Math.round(yTop); y <= Math.round(yBot); y++) {
        const v = (y - yTop) / Math.max(1, yBot - yTop);
        let c = 8;
        if (v < 0.13) c = u < 0.5 ? 4 : 3;
        else if (v > 0.88) c = 6;
        else if (u > 0.90) c = 10;
        else if (u > 0.82) c = 11;
        else if (v > 0.24 && v < 0.78 && u > 0.16 && u < 0.74) {
          c = (v > 0.34 && v < 0.66 && u > 0.28 && u < 0.66) ? 9 : 8;
        }
        if (Math.abs(u - sheenU) < 0.08 && v > 0.32 && v < 0.68 && u < 0.78) c = 12;
        if (u < 0.06 && v > 0.14 && v < 0.86) c = 7;
        dot(c, x, y);
      }
    }
    // 2. Curved deeply browned rustic outer right side wall
    for (let s = 0; s <= 60; s++) {
      const u = s / 60;
      const x = p2x + Math.sin(u * Math.PI) * 2.1 - u * 1.4;
      const yTop = p2y + u * 2.0;
      const yBot = p2y + height - 1.5;
      for (let y = Math.round(yTop); y <= Math.round(yBot); y++) {
        dot(Math.sin(y * 0.6) > 0.2 ? 11 : 10, x, y);
      }
    }
    // 3. Deeply caramelized dark espresso-brown baked top crust
    for (let tX = 0; tX <= 130; tX++) {
      const u = tX / 130;
      const backX = p0x + (p1x - p0x) * u;
      const backY = p0y + (p1y - p0y) * u;
      const frontX = p0x + (p2x - p0x) * u;
      const frontY = p0y + (p2y - p0y) * u;
      const steps = Math.max(1, Math.ceil(Math.hypot(frontX - backX, frontY - backY) * 1.6));
      for (let j = 0; j <= steps; j++) {
        const w = j / steps;
        const bulge = u > 0.70 ? Math.sin(w * Math.PI) * ((u - 0.70) / 0.30) * 4.5 : 0;
        const px = backX + (frontX - backX) * w + bulge;
        const sag = Math.sin(u * Math.PI) * Math.sin(w * Math.PI) * dip;
        const py = backY + (frontY - backY) * w + sag;
        const rCenter = Math.hypot((u - 0.62) * 1.25, (w - 0.48) * 1.35);
        const crinkle = Math.sin(px * 0.48 + py * 0.36) * 0.14;
        let c = 3;
        if (u > 0.90 || w < 0.08 || w > 0.92) c = (w < 0.25 && u < 0.85) ? 5 : 4;
        else if (rCenter + crinkle < 0.34) c = 2;
        else if (rCenter + crinkle < 0.54) c = 3;
        else c = 4;
        if (Math.abs(u - sheenU) < 0.11 && w > 0.25 && w < 0.70 && c <= 3) c = 4;
        if (Math.abs(u - sheenU) < 0.04 && w > 0.35 && w < 0.58 && u > 0.35) c = 5;
        dot(c, px, py);
      }
    }
    // 4. Crisp separation edge + corner crust crumbs
    for (let s = 0; s <= 130; s++) {
      const u = s / 130;
      const x = p0x + (p2x - p0x) * u;
      const yTop = p0y + (p2y - p0y) * u + Math.sin(u * Math.PI) * dip;
      dot(u < 0.45 ? 4 : 3, x, yTop + 1);
      dot(u < 0.35 ? 5 : 4, x, yTop + 2);
    }
    dot(5, p1x + 1, p1y + 1);
    dot(5, p1x + 4, p1y + 4);
    dot(4, p1x + 6, p1y + 7);

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return basque_cheesecake_iso;
},
function(){
const souffle_pancake_iso = (() => {
  // スフレパンケーキ　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#2c1610", // 1 outline
    "#c2984c", // 2 sponge deep shadow
    "#e2be6c", // 3 sponge shade
    "#f8de92", // 4 sponge fluffy mid
    "#fff0ba", // 5 sponge bright highlight
    "#7a4016", // 6 toasted edge dark brown
    "#a86222", // 7 toasted golden brown mid
    "#d48e38", // 8 toasted bright golden
    "#d8cea6", // 9 butter shadow
    "#f6eec6", // 10 butter creamy mid
    "#fffdea", // 11 butter bright highlight
    "#74300c", // 12 syrup deep shadow
    "#ac5212", // 13 syrup rich amber
    "#e08622", // 14 syrup bright golden
    "#ffde78"  // 15 syrup glossy glint
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);

  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) ink[yi * size + xi] = c;
  }

  function drawPancake(cx, topY, rx, ry, thickness, squashW) {
    const erx = rx + squashW;
    for (let y = Math.round(topY); y <= Math.round(topY + thickness + ry); y++) {
      for (let x = Math.round(cx - erx - 1); x <= Math.round(cx + erx + 1); x++) {
        const u = (x - cx) / erx;
        if (Math.abs(u) > 1.0) continue;
        const arcTop = topY + ry * Math.sqrt(Math.max(0, 1 - u * u));
        const arcBot = topY + thickness + ry * Math.sqrt(Math.max(0, 1 - u * u));
        if (y < arcTop - 0.5 || y > arcBot) continue;
        const relV = (y - arcTop) / Math.max(1, thickness);
        let c = 4;
        if (u > 0.52 || relV > 0.85) c = 2;
        else if (u > 0.14 || relV > 0.65) c = 3;
        else if (u < -0.32 && relV < 0.62) c = 5;
        if (relV < 0.12) c = u > 0.3 ? 6 : 7;
        else if (relV > 0.88) c = 6;
        if (((x * 11 + y * 19) % 37) === 0 && relV > 0.22 && relV < 0.78 && c >= 3) c = Math.max(2, c - 1);
        dot(c, x, y);
      }
    }
    for (let y = Math.round(topY - ry - 1); y <= Math.round(topY + ry + 1); y++) {
      for (let x = Math.round(cx - erx); x <= Math.round(cx + erx); x++) {
        const nx = (x - cx) / (erx * 0.94), ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let c = 7;
        if (d > 0.84) c = 6;
        else if (nx < -0.15 && ny < 0.25) c = 8;
        else if (nx > 0.42 || ny > 0.42) c = 6;
        dot(c, x, y);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const bounce = Math.sin(p * 2);
    const dy1 = bounce * 1.6, dy2 = bounce * 0.7;
    const sq1 = -bounce * 1.2, sq2 = -bounce * 0.6;
    ink.fill(0);
    data.fill(0);

    const cx = 40;
    // 1. Two tall fluffy Japanese souffle pancakes in higher quarter-view
    drawPancake(cx, 43 + dy2, 27.0, 10.6, 17, sq2);
    drawPancake(cx, 24 + dy1, 25.5, 10.0, 18, sq1);

    // 2. Rich glossy amber maple syrup pooling & dripping down sides
    const sTopY = 24 + dy1;
    for (let y = Math.round(sTopY - 5); y <= Math.round(sTopY + 7); y++) {
      for (let x = cx - 18; x <= cx + 17; x++) {
        const nx = (x - cx) / 16.5, ny = (y - sTopY) / 6.0;
        if (nx * nx + ny * ny > 1.0) continue;
        let c = 13;
        if (nx > 0.4 || ny > 0.4) c = 12;
        else if (nx < -0.15 && ny < 0.15) c = 14;
        if (nx > -0.55 && nx < -0.25 && ny > -0.35 && ny < 0.0) c = 15;
        dot(c, x, y);
      }
    }
    const drips = [[-12, 20], [-3, 31], [6.5, 24], [14, 15]];
    for (const [dx, len] of drips) {
      const startY = sTopY + 4;
      for (let i = 0; i <= len; i++) {
        const py = startY + i;
        const px = cx + dx + Math.sin(i * 0.25) * 0.6;
        const w = i > len - 4 ? 2.2 : 1.5;
        for (let wx = -Math.ceil(w); wx <= Math.ceil(w); wx++) {
          if (Math.abs(wx) > w) continue;
          let c = wx > 0 ? 12 : (wx < 0 ? 14 : 13);
          if (i > len - 3 && wx < 0) c = 15;
          dot(c, px + wx, py);
        }
      }
    }
    // 3. Neat tilted isometric square pat of pale-white melting butter
    const bx = cx - 1, by = 19.5 + dy1;
    for (let dy = -7; dy <= 6; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const u = dx + dy * 0.2;
        const top = (dy < -1 && Math.abs(u) + Math.abs(dy + 3.5) * 2.0 < 9.5);
        const frontL = (dy >= -1 && dy <= 4.0 && dx >= -8 && dx <= 0);
        const frontR = (dy >= -1 && dy <= 4.0 && dx > 0 && dx <= 8);
        if (top) dot(u < -1 ? 11 : 10, bx + dx, by + dy);
        else if (frontL) dot(10, bx + dx, by + dy);
        else if (frontR) dot(9, bx + dx, by + dy);
      }
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return souffle_pancake_iso;
},
function(){
const fruit_sandwich_iso = (() => {
  // フルーツサンド　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#28181c", // 1 outline
    "#b0a694", // 2 bread shadow edge
    "#dad0ba", // 3 bread soft warm shade
    "#f4ecd6", // 4 bread fluffy mid
    "#fffae8", // 5 bread light highlight
    "#a4b2ca", // 6 cream cool blue-gray shadow
    "#d2daea", // 7 cream soft shade
    "#f4f4f6", // 8 cream mid
    "#fffefc", // 9 cream pure bright white
    "#921626", // 10 strawberry deep shadow
    "#dc2638", // 11 strawberry vivid red
    "#fcacb2", // 12 strawberry pale juicy inner flesh
    "#2a7222", // 13 kiwi dark edge
    "#62b634", // 14 kiwi bright emerald flesh
    "#e0f4b6", // 15 kiwi pale core
    "#201e22", // 16 kiwi tiny black seeds
    "#c2540e", // 17 mikan deep shadow
    "#f48e18", // 18 mikan bright vivid orange
    "#ffd466"  // 19 mikan juicy segment glint
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);

  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) ink[yi * size + xi] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const bounce = Math.sin(p * 2) * 1.1;
    const gleam = 0.5 + 0.5 * Math.sin(p);
    ink.fill(0);
    data.fill(0);

    // 2:1 isometric triangular Japanese fruit sando
    const cx = 34, topY = 23 + bounce * 0.4, botY = 63, maxHW = 24.5;
    const depthX = 12, depthY = -8;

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
        dot(c, x, y);
      }
    }
    // Side bread-to-cream connecting bridge on right slope
    for (let s = 0; s <= 120; s++) {
      const u = s / 120;
      const x1 = cx + maxHW * u, y1 = topY + (botY - topY) * u;
      for (let d = 0; d <= 12; d++) {
        const w = d / 12;
        dot(w < 0.25 ? 5 : (w < 0.72 ? 8 : 6), x1 + depthX * w, y1 + depthY * w);
      }
    }
    // 2. Generous thick white whipped cream cross-section filling
    for (let y = Math.round(topY + 1); y <= botY; y++) {
      const v = (y - (topY + 1)) / (botY - (topY + 1));
      const hw = (maxHW - 0.5) * v + Math.sin(v * Math.PI) * 1.2;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = hw > 0 ? (x - cx) / hw : 0;
        let c = 9;
        if (v > 0.88 || u > 0.72) c = 6;
        else if (u > 0.36 || v > 0.72) c = 7;
        else if (u < -0.58) c = 8;
        dot(c, x, y);
      }
    }
    // 3. Plump halved bright-red strawberry cross-section
    const sx = cx, sy = 39 + bounce * 0.3;
    for (let dy = -7; dy <= 8; dy++) {
      const v = (dy + 7) / 15;
      const hw = Math.sin(Math.pow(1 - v, 0.72) * Math.PI * 0.82) * 8.6;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u = hw > 0 ? dx / hw : 0;
        if (dy < -5 && Math.abs(dx) < 1.4) continue;
        let c = 11;
        if (u > 0.62 || dy > 5.4) c = 10;
        const coreDist = Math.hypot(dx / 3.4, (dy + 0.5) / 4.6);
        if (coreDist < 0.72) c = 12;
        else if (gleam > 0.58 && dx <= -2 && dy <= -1 && dy >= -5) c = 12;
        dot(c, sx + dx, sy + dy);
      }
    }
    // 4. Vivid emerald green kiwi cross-section (lower-left)
    const kx = cx - 10.5, ky = 53.5 + bounce * 0.2;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 6.8) continue;
        let c = 14;
        if (d > 5.5) c = dx > 1 || dy > 1 ? 13 : 14;
        else if (d < 2.2) c = 15;
        else if (d > 2.6 && d < 3.8 && ((Math.atan2(dy, dx) * 4.2 + 10) % 1) < 0.36) c = 16;
        if (gleam > 0.55 && dx <= -2 && dy <= -2 && d < 4.8) c = 15;
        dot(c, kx + dx, ky + dy);
      }
    }
    // 5. Juicy bright orange mikan wedge (lower-right)
    const ox = cx + 10.5, oy = 54 + bounce * 0.2;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = (dx / 6.8) ** 2 + (dy / 6.0) ** 2;
        if (d > 1.0) continue;
        let c = 18;
        if (d > 0.72) c = dx > 1 || dy > 1 ? 17 : 18;
        else if (Math.abs(dx) < 0.75 || Math.abs(dy) < 0.65) c = 19;
        else if (gleam > 0.5 && dx < 0 && dy < 0) c = 19;
        dot(c, ox + dx, oy + dy);
      }
    }
    // 6. Clean front soft white shokupan bread edges
    for (let s = 0; s <= 110; s++) {
      const u = s / 110;
      const lx = cx - maxHW * u, ly = topY + (botY - topY) * u;
      for (let d = 0; d <= 3; d++) dot(d === 0 ? 5 : 4, lx - d * 0.9, ly - d * 0.25);
    }
    for (let x = Math.round(cx - maxHW - 2); x <= Math.round(cx + maxHW + 1); x++) {
      dot(5, x, botY); dot(x < cx ? 4 : 3, x, botY + 1); dot(2, x, botY + 2);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return fruit_sandwich_iso;
}
]);
