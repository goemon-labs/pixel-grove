window.pixelBatch("2021-mono",[
function(){
const workbench_mono = (() => {
  // 作業台　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sdSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function polyDist(px, py, pts) {
    let d = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = sdSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  const base = new Uint8Array(size * size);
  function drawPoly(pts, fn) {
    let x0 = 160, y0 = 160, x1 = 0, y1 = 0;
    for (const [px, py] of pts) {
      if (px < x0) x0 = px; if (px > x1) x1 = px;
      if (py < y0) y0 = py; if (py > y1) y1 = py;
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const d = polyDist(x, y, pts);
        if (d < 0) continue;
        base[y * size + x] = d < 2.5 ? 2 : fn(x, y, d);
      }
    }
  }
  function drawRect(x0, y0, x1, y1, fn) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const edge = x <= x0 + 2 || x >= x1 - 2 || y <= y0 + 2 || y >= y1 - 2;
        base[y * size + x] = edge ? 2 : fn(x, y);
      }
    }
  }

  // Far back legs (darker recessed)
  drawRect(44, 82, 56, 126, (x, y) => tone(x, y, 8.8 + (y < 92 ? 3.5 : 0)));
  drawRect(114, 72, 126, 118, (x, y) => tone(x, y, 10.6 + (y < 82 ? 3.2 : 0)));
  // Lower shelf plank deck
  drawPoly([[32, 116], [116, 100], [134, 107], [50, 124]], (x, y) => {
    const grain = ((y + Math.round(x * 0.16)) % 5 === 0) ? 2.8 : 0;
    return tone(x, y, 3.2 + grain);
  });
  drawPoly([[32, 116], [50, 124], [50, 132], [32, 123]], (x, y) => tone(x, y, 7.6));
  drawPoly([[50, 124], [134, 107], [134, 115], [50, 132]], (x, y) => tone(x, y, 10.2));

  // Front square timber legs
  drawRect(26, 78, 42, 138, (x, y) => {
    const grain = (x % 5 === 0) ? 2.4 : 0;
    return tone(x, y, (x < 35 ? 2.6 : 8.2) + (y < 88 ? 3.8 : 0) + grain);
  });
  drawRect(102, 74, 118, 134, (x, y) => {
    const grain = (x % 5 === 0) ? 2.4 : 0;
    return tone(x, y, (x < 110 ? 3.2 : 9.4) + (y < 84 ? 3.6 : 0) + grain);
  });
  // Apron shadow rail beneath bench top
  drawPoly([[26, 76], [116, 76], [136, 62], [136, 76], [116, 88], [26, 88]], (x, y) => tone(x, y, x > 116 ? 11.4 : 7.8));

  // Thick solid wood tabletop (top face + front edge + right bevel)
  drawPoly([[20, 62], [58, 36], [140, 36], [116, 62]], (x, y) => {
    // Bench dog holes row along tabletop!
    for (let h = 0; h < 5; h++) {
      const hx = 46 + h * 17, hy = 52 - h * 0.4;
      const d = Math.hypot((x - hx) / 4.2, (y - hy) / 2.2);
      if (d < 1.0) return d < 0.72 ? 2 : 1;
    }
    const plank = Math.abs((y - 44) % 9);
    if (plank < 1.0) return 2;
    const grain = Math.sin(x * 0.14 + y * 0.6) > 0.7 ? 2.0 : 0;
    return tone(x, y, 1.0 + grain + (x > 114 ? 1.8 : 0));
  });
  // Front thick slab apron
  drawRect(20, 62, 116, 77, (x, y) => {
    const grain = (y === 68 || y === 72) ? 3.2 : 0;
    return tone(x, y, 3.8 + grain + (y > 73 ? 2.8 : 0));
  });
  // Right shaded thickness slab
  drawPoly([[116, 62], [140, 36], [140, 50], [116, 77]], (x, y) => tone(x, y, 9.6 + ((y - x * 0.5) % 6 === 0 ? 2.2 : 0)));

  // Vise jaw sprite (shifts outward diagonally when unscrewed)
  const jawW = 34, jawH = 28;
  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function thickLine(ax, ay, bx, by, r, c) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= steps; i++) {
      const px = Math.round(ax + (bx - ax) * i / steps);
      const py = Math.round(ay + (by - ay) * i / steps);
      for (let j = -r; j <= r; j++) {
        for (let k = -r; k <= r; k++) {
          if (k * k + j * j <= r * r + 0.4) plot(px + k, py + j, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 60;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    const loose = pulse(t, 4, 25, 34, 54);
    const sx = Math.round(-loose * 6);
    const sy = Math.round(loose * 4);

    // Twin steel screw guide rods connecting vise to workbench apron
    thickLine(48, 74, 48 + sx, 74 + sy, 3, BLACK);
    thickLine(48, 74, 48 + sx, 74 + sy, 1, WHITE);
    thickLine(64, 74, 64 + sx, 74 + sy, 3, BLACK);
    thickLine(64, 74, 64 + sx, 74 + sy, 1, WHITE);

    // Built-in wooden vise jaw block front-left
    const jx0 = 38 + sx, jy0 = 66 + sy;
    for (let j = 0; j < 20; j++) {
      for (let i = 0; i < 34; i++) {
        const px = jx0 + i, py = jy0 + j;
        const edge = i < 2 || i > 31 || j < 2 || j > 17;
        if (edge) plot(px, py, BLACK);
        else {
          const grain = (j % 5 === 0) ? 2.5 : 0;
          plot(px, py, bayer[py & 3][px & 3] < (j < 5 ? 1.0 : 4.2 + grain) ? BLACK : WHITE);
        }
      }
    }
    // Central round iron screw hub + rotating wooden crossbar handle
    const cx = jx0 + 17, cy = jy0 + 10;
    for (let j = -5; j <= 5; j++) {
      for (let i = -5; i <= 5; i++) {
        const d = i * i + j * j;
        if (d <= 25) plot(cx + i, cy + j, d > 13 ? BLACK : WHITE);
      }
    }
    const ang = loose * 2.8;
    const dx = Math.cos(ang) * 18, dy = Math.sin(ang) * 18;
    thickLine(cx - dx, cy - dy, cx + dx, cy + dy, 3, BLACK);
    thickLine(cx - dx, cy - dy, cx + dx, cy + dy, 1, WHITE);
    // Turned wooden end knobs
    for (const s of [-1, 1]) {
      const kx = Math.round(cx + s * dx), ky = Math.round(cy + s * dy);
      for (let j = -4; j <= 4; j++) {
        for (let i = -4; i <= 4; i++) {
          const d = i * i + j * j;
          if (d <= 16) plot(kx + i, ky + j, d > 6 ? BLACK : WHITE);
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return workbench_mono;
},
function(){
const smelter_mono = (() => {
  // 溶鉱炉　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  // Tapered round brick smelter body + narrow flue chimney + riveted iron bands
  const base = new Uint8Array(size * size);
  const cx = 74;

  for (let y = 16; y < 142; y++) {
    for (let x = 22; x < 142; x++) {
      const idx = y * size + x;
      // Top narrow exhaust stack (y=18..42)
      if (y < 42) {
        const hw = y < 27 ? 20 : 14;
        const dx = Math.abs(x - cx);
        if (dx > hw) continue;
        if (dx > hw - 2.6 || y < 20.6) { base[idx] = 2; continue; }
        if (y < 25) {
          // Rim lip of flue
          base[idx] = tone(x, y, y < 22 ? 12.5 : (x < cx - 2 ? 2.5 : 8.5));
        } else {
          const nx = (x - cx) / 14;
          base[idx] = tone(x, y, 4.0 + nx * 6.5);
        }
        continue;
      }

      // Main tapered refractory brick furnace dome (y=42..126)
      const u = clamp((y - 42) / 84, 0, 1);
      const hw = 24 + u * 27;
      const dx = x - cx;
      const adx = Math.abs(dx);
      if (adx > hw || y > 130) continue;
      if (adx > hw - 2.8 || y > 127.4) { base[idx] = 2; continue; }

      // Three horizontal riveted iron reinforcing bands
      const band = (y >= 57 && y <= 65) || (y >= 81 && y <= 89) || (y >= 111 && y <= 119);
      if (band) {
        const bTop = y === 57 || y === 81 || y === 111;
        const bBot = y === 65 || y === 89 || y === 119;
        if (bTop || bBot) { base[idx] = 2; continue; }
        const nx = dx / hw;
        // Shiny left iron specular streak + rivets!
        let dens = 7.4 + nx * 4.8;
        if (nx > -0.62 && nx < -0.35) dens = 1.6;
        const midY = y === 61 || y === 85 || y === 115;
        if (midY && Math.abs((x - cx) % 14) < 2) { base[idx] = 2; continue; }
        if ((y === 60 || y === 84 || y === 114) && Math.abs((x - cx) % 14) < 1) { base[idx] = 1; continue; }
        base[idx] = tone(x, y, clamp(dens, 0.8, 13.8));
        continue;
      }

      // Arched furnace hearth mouth opening (dark rim surrounding glowing liquid metal inside)
      const archX = x - cx, archY = y - 103;
      const inMouth = (y <= 103 && Math.hypot(archX / 17, archY / 18) < 1) || (y > 103 && Math.abs(archX) < 17 && y < 120);
      const mouthFrame = (y <= 103 && Math.hypot(archX / 22, archY / 23) < 1) || (y > 103 && Math.abs(archX) < 22 && y < 122);
      if (inMouth) {
        base[idx] = 2; // dynamic fire drawn inside mouth per frame!
        continue;
      }
      if (mouthFrame) {
        const edge = Math.hypot(archX / 22, archY / 23) > 0.9;
        base[idx] = edge ? 2 : tone(x, y, archX < 0 ? 3.5 : 8.5);
        continue;
      }

      // Curved staggered refractory masonry brick courses
      const row = Math.floor((y - 42) / 9);
      const ry = (y - 42) % 9;
      const stag = (row & 1) * 9;
      const mort = ry < 1.3 || ((Math.round((dx / Math.max(10, hw)) * 36) + stag) % 18 === 0);
      if (mort) { base[idx] = 2; continue; }
      const nx = dx / hw;
      const bVar = (hash2(Math.floor((dx + 60) / 14), row) - 0.5) * 2.2;
      base[idx] = tone(x, y, clamp(4.8 + nx * 5.2 + bVar + (y > 119 ? 2.5 : 0), 1.4, 13.8));
    }
  }

  // Short pouring trough chute running diagonally right from hearth base
  for (let y = 114; y < 142; y++) {
    for (let x = 66; x < 138; x++) {
      const cyT = 117 + (x - 66) * 0.28;
      const dy = y - cyT;
      if (Math.abs(dy) > 9.5) continue;
      if (x > 134 && dy > 2) continue;
      const idx = y * size + x;
      if (dy > 6.5 || (dy < -6.2) || x >= 134) base[idx] = 2;
      else if (dy > 2.2) base[idx] = tone(x, y, 10.8); // outer trough wall shadow
      else base[idx] = 1; // glowing molten metal channel!
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  return function(frame = 0) {
    const t = frame % 48;
    const a = t * Math.PI / 24;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Animated roaring bright flames inside arched hearth mouth!
    const flicker = 0.85 + 0.16 * Math.sin(5 * a) + 0.11 * Math.cos(7 * a);
    for (let y = 87; y < 120; y++) {
      for (let x = cx - 16; x <= cx + 16; x++) {
        const ax = x - cx, ay = y - 103;
        const inM = (y <= 103 && Math.hypot(ax / 16, ay / 17) < 1) || (y > 103 && Math.abs(ax) < 16);
        if (!inM) continue;
        const hNorm = (119 - y) / 30;
        const wave = Math.sin(ax * 0.28 + t * 0.45) * 0.14 + Math.cos(ax * 0.55 - t * 0.35) * 0.08;
        const flame = (1 - Math.abs(ax) / 17) * flicker + wave;
        if (hNorm < flame * 0.58) plot(x, y, WHITE);
        else if (hNorm < flame * 0.88) plot(x, y, bayer[y & 3][x & 3] < 7 ? BLACK : WHITE);
        else plot(x, y, BLACK);
      }
    }

    // Bright molten pulses sliding down diagonal pouring trough!
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 16) % 48) / 48;
      const px = Math.round(74 + p * 56);
      const py = Math.round(117 + (px - 66) * 0.28 - 1);
      for (let i = -3; i <= 3; i++) {
        plot(px + i, py - 2, BLACK);
        plot(px + i, py - 1, WHITE);
        plot(px + i, py, WHITE);
      }
    }
    // Floating bright ember rising inside hearth
    const em = t % 12;
    if (em < 10) {
      const ex = cx + Math.round(6 * Math.cos(3 * a));
      const ey = 109 - em * 2;
      plot(ex, ey, WHITE); plot(ex + 1, ey, WHITE); plot(ex, ey - 1, BLACK);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return smelter_mono;
},
function(){
const cauldron_mono = (() => {
  // 大釜　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }
  function sdEll(px, py, cx, cy, rx, ry) {
    const u = (px - cx) / rx, v = (py - cy) / ry;
    return (Math.hypot(u, v) - 1) * Math.min(rx, ry);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  const base = new Uint8Array(size * size);
  const cx = 80;
  for (let y = 30; y < 144; y++) {
    for (let x = 14; x < 146; x++) {
      // Side round cast-iron ear handles
      const hlOut = Math.hypot(x - 27, y - 78) - 12.0;
      const hlIn = Math.hypot(x - 27, y - 78) - 6.0;
      const hrOut = Math.hypot(x - 133, y - 78) - 12.0;
      const hrIn = Math.hypot(x - 133, y - 78) - 6.0;
      const dHandleL = (hlOut <= 0 && hlIn >= 0) ? Math.max(hlOut, -hlIn) : 999;
      const dHandleR = (hrOut <= 0 && hrIn >= 0) ? Math.max(hrOut, -hrIn) : 999;

      // Three short stout cast-iron feet
      const f1 = sdEll(x, y, 48, 128, 8.5, 11.5);
      const f2 = sdEll(x, y, 80, 132, 8.5, 9.0);
      const f3 = sdEll(x, y, 112, 128, 8.5, 11.5);
      // Bulbous cast-iron belly + flared neck rim
      const belly = sdEll(x, y, cx, 92, 52, 39);
      const neck = sdEll(x, y, cx, 55, 44, 15);
      const pot = smin(belly, neck, 6);
      const dAll = Math.min(pot, Math.min(f1, f2, f3));
      const idx = y * size + x;

      if (dAll <= 0) {
        if (dAll > -2.8) { base[idx] = 2; continue; }
        // Flared rolled cast-iron lip rim
        const rimOut = sdEll(x, y, cx, 53, 46, 15);
        const rimIn = sdEll(x, y, cx, 53, 37, 10.5);
        if (y < 68 && rimOut <= 0 && rimIn > 0) {
          if (rimIn < 2.2) { base[idx] = 2; continue; }
          base[idx] = tone(x, y, y < 52 ? 4.2 : (x < 68 ? 3.5 : 10.6));
          continue;
        }
        // Bright open mouth potion cavity (dynamic liquid ripples drawn on top!)
        if (rimIn <= 0) {
          base[idx] = 1;
          continue;
        }
        // Feet shading
        if (y > 125 && pot > 0) {
          base[idx] = tone(x, y, x < 80 ? 9.5 : 13.5);
          continue;
        }
        // Dramatic cast-iron spherical sheen (rich dark metal + crescent specular glint!)
        const nx = (x - cx) / 52, ny = (y - 90) / 40;
        let dens = 8.4 + nx * 3.8 + ny * 3.6;
        // Bold curved woodcut specular glint on left shoulder
        const sheen = Math.hypot((x - 51) / 10, (y - 84) / 17);
        if (sheen < 1.0 && x < 62) dens = sheen < 0.62 ? 0.4 : 4.2;
        else if (Math.hypot((x - 46) / 4.5, (y - 78) / 6.5) < 1.0) dens = 0.0;
        // Rim under-lip cast shadow
        if (y > 65 && y < 74) dens += 4.2;
        // Faint bright bounce rim along bottom-left curve
        if (pot > -7.5 && nx < 0.0 && ny > 0.2 && ny < 0.75) dens -= 3.8;
        base[idx] = tone(x, y, clamp(dens, 0.2, 14.5));
      } else if (dHandleL < 900 || dHandleR < 900) {
        const dh = Math.min(dHandleL, dHandleR);
        base[idx] = (dh > -1.8 || hlIn < 1.5 || hrIn < 1.5) ? 2 : tone(x, y, x < 34 ? 4.2 : 10.5);
      }
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function drawBubble(bcx, bcy, r) {
    if (r < 2) return;
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const d = Math.hypot(i, j);
        if (d > r) continue;
        if (d > r - 1.6) plot(bcx + i, bcy + j, BLACK);
        else if (d < r * 0.45 && i < 0 && j < 0) plot(bcx + i, bcy + j, WHITE);
        else plot(bcx + i, bcy + j, (j > r * 0.35 && bayer[(bcy + j) & 3][(bcx + i) & 3] < 7) ? BLACK : WHITE);
      }
    }
  }

  const bubbles = [[60, 52, 0, 10], [98, 50, 14, 8], [78, 53, 29, 11]];
  return function(frame = 0) {
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Rippling bright magical brew liquid inside open rim ellipse
    for (let y = 43; y <= 63; y++) {
      for (let x = 44; x <= 116; x++) {
        const r = Math.hypot((x - cx) / 36, (y - 53) / 9.8);
        if (r > 1.0) continue;
        const rip = Math.sin(r * 10 - phase * 3 + Math.sin(x * 0.25));
        if (r > 0.85) plot(x, y, bayer[y & 3][x & 3] < 9 ? BLACK : WHITE);
        else if (rip > 0.72) plot(x, y, BLACK);
        else plot(x, y, bayer[y & 3][x & 3] < 1.2 ? BLACK : WHITE);
      }
    }

    // Three plump potion bubbles inflating and popping into twin droplets!
    for (const [bx, by, start, maxR] of bubbles) {
      const k = (t + 48 - start) % 48;
      if (k < 14) {
        const s = pulse(k, -1, 10, 12, 14);
        drawBubble(bx, by - Math.round(9 * s), Math.round(maxR * s));
      } else if (k < 23) {
        const u = k - 14;
        const h = by - Math.round(10 + 5 * Math.sin(u * 0.52));
        for (const [dx, dy] of [[-4 - u, 0], [3 + u, -3]]) {
          const px = bx + Math.round(dx * 0.7), py = h + dy;
          plot(px, py, WHITE); plot(px + 1, py, BLACK); plot(px - 1, py, BLACK); plot(px, py - 1, BLACK); plot(px, py + 1, BLACK);
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cauldron_mono;
},
function(){
const crystalball_mono = (() => {
  // 水晶玉　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sdEll(px, py, cx, cy, rx, ry) {
    const u = (px - cx) / rx, v = (py - cy) / ry;
    return (Math.hypot(u, v) - 1) * Math.min(rx, ry);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  const cx = 80, orbCY = 66, orbR = 46;
  const base = new Uint8Array(size * size);

  // Ornate stepped gold pedestal base
  for (let y = 94; y < 144; y++) {
    for (let x = 28; x < 132; x++) {
      const idx = y * size + x;
      const dCup = sdEll(x, y, cx, 106, 36, 12);
      const dCol = Math.abs(x - cx) < 26 + (y - 106) * 0.42 && y >= 106 && y <= 126 ? Math.abs(x - cx) - (26 + (y - 106) * 0.42) : 999;
      const dFoot = sdEll(x, y, cx, 127, 45, 13);
      const d = Math.min(dCup, dCol, dFoot);
      if (d > 0) continue;
      if (d > -2.6) { base[idx] = 2; continue; }
      const nx = (x - cx) / 42;
      // Fluted ornamental ridges along pedestal neck
      const flute = (y > 110 && y < 126 && Math.sin(nx * 14) > 0.55) ? 3.8 : 0;
      let dens = 4.6 + nx * 4.5 + flute + (y > 129 ? 2.5 : 0);
      if (y > 120 && y < 125 && nx < 0.25) dens = 1.2; // shiny brass molding ring
      if (nx > -0.6 && nx < -0.25 && y > 102) dens = Math.min(dens, 1.4);
      base[idx] = tone(x, y, clamp(dens, 0.4, 13.8));
    }
  }

  // Smooth crystal glass orb (bright airy center glow + classic engraved dark rim refraction!)
  const orbBuf = new Uint8Array(size * size);
  for (let y = 16; y < 118; y++) {
    for (let x = 30; x < 130; x++) {
      const dx = x - cx, dy = y - orbCY;
      const r = Math.hypot(dx, dy);
      if (r > orbR) continue;
      const idx = y * size + x;
      if (r > orbR - 2.9) { orbBuf[idx] = 2; continue; }
      const rn = r / orbR;
      const nx = dx / orbR, ny = dy / orbR;
      // Glass refraction rim gradient: crisp translucent center fading into engraved blue-violet edges
      let dens = Math.pow(rn, 2.2) * 10.6 + (ny > 0.25 ? ny * 2.4 : 0) + (nx > 0.2 ? nx * 1.8 : 0);
      // Iconic curved top-left highlight reflection!
      const ang = Math.atan2(dy, dx);
      if (rn > 0.63 && rn < 0.85 && ang > -2.75 && ang < -1.75) dens = 0.0;
      // Secondary bright specular dot
      if (Math.hypot(x - 62, y - 47) < 5.5) dens = 0.0;
      // Crisp subtle curved crescent bounce light lower-right
      if (rn > 0.72 && rn < 0.84 && ang > 0.35 && ang < 1.15) dens = 1.2;
      orbBuf[idx] = tone(x, y, clamp(dens, 0.0, 13.2));
    }
  }

  // Front pedestal cradle rim hugging bottom curve of crystal ball
  const rimBuf = new Uint8Array(size * size);
  for (let y = 98; y < 120; y++) {
    for (let x = 40; x < 120; x++) {
      const dx = x - cx, dy = y - 101;
      const rim = Math.hypot(dx / 38, dy / 11.5);
      const inner = Math.hypot(dx / 33, (dy + 3.5) / 10);
      if (rim <= 1.0 && inner > 0.9 && y >= 99) {
        const idx = y * size + x;
        if (rim > 0.91 || inner < 0.98) rimBuf[idx] = 2;
        else {
          const scallop = Math.abs(Math.sin((dx / 36) * 12)) < 0.14;
          rimBuf[idx] = scallop ? 2 : tone(x, y, dx < -6 ? 1.2 : 6.2 + (y - 102) * 0.45);
        }
      }
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function sparkle(sx, sy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(sx + i, sy - 1, BLACK); plot(sx + i, sy + 1, BLACK);
      plot(sx - 1, sy + i, BLACK); plot(sx + 1, sy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) { plot(sx + i, sy, WHITE); plot(sx, sy + i, WHITE); }
  }

  const twinkles = [[59, 44, 19], [86, 62, 34], [103, 45, 53], [55, 76, 62]];
  return function(frame = 0) {
    const t = frame % 72;
    const a = t * Math.PI / 36;
    for (let i = 0; i < base.length; i++) {
      const v = orbBuf[i] || base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Two delicate swirling opaque 2-color mist ribbons orbiting smoothly inside sphere!
    for (let m = 0; m < 2; m++) {
      const p = a + m * Math.PI;
      const mcx = cx + Math.cos(p) * 8;
      const mcy = orbCY + Math.sin(p) * 12;
      const ang = 0.35 * Math.sin(p) - 0.3;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let y = 30; y < 104; y++) {
        for (let x = 38; x < 122; x++) {
          if (Math.hypot(x - cx, y - orbCY) > orbR - 5) continue;
          const dx = x - mcx, dy = y - mcy;
          const u = ca * dx + sa * dy;
          const v = -sa * dx + ca * dy;
          const wave = Math.sin(u * 0.14 + p) * 5;
          const dist = Math.abs(v - wave) / 8.0 + Math.abs(u) / 30.0;
          if (dist < 1.0 && bayer[y & 3][x & 3] < (1.0 - dist) * 9.5) {
            plot(x, y, dist < 0.48 ? WHITE : BLACK);
          }
        }
      }
    }

    // Crisp twinkling stars gleaming on glass surface
    for (const [sx, sy, tm] of twinkles) {
      const r = Math.round(6 * pulse(t, tm - 7, tm, tm + 1, tm + 8));
      if (r >= 2) sparkle(sx, sy, r);
    }

    // Foreground brass cradle rim hugging base of orb
    for (let i = 0; i < rimBuf.length; i++) {
      const v = rimBuf[i];
      if (v) data[i] = v === 2 ? BLACK : WHITE;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return crystalball_mono;
},
function(){
const cranehook_mono = (() => {
  // 吊りフック　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sdCap(px, py, ax, ay, bx, by, r1, r2) {
    const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay;
    const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay), 0, 1);
    return Math.hypot(pax - bax * h, pay - bay * h) - (r1 + (r2 - r1) * h);
  }
  function sdEll(px, py, cx, cy, rx, ry) {
    const u = (px - cx) / rx, v = (py - cy) / ry;
    return (Math.hypot(u, v) - 1) * Math.min(rx, ry);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  // Heavy pulley sheave block with bold diagonal hazard stripes & steel bearing hub
  const bkW = 84, bkH = 72, bkOX = 38, bkOY = 14;
  const bkBuf = new Uint8Array(bkW * bkH);
  for (let j = 0; j < bkH; j++) {
    for (let i = 0; i < bkW; i++) {
      const x = bkOX + i, y = bkOY + j;
      // Top twin cable suspension cables/lugs
      const cL = Math.abs(x - 56) < 4.5 && y >= 18 && y <= 36;
      const cR = Math.abs(x - 104) < 4.5 && y >= 18 && y <= 36;
      if (cL || cR) {
        const edge = Math.abs(Math.abs(x - (cL ? 56 : 104))) > 2.2 || y <= 20;
        bkBuf[j * bkW + i] = edge ? 2 : tone(x, y, (y % 5 < 2) ? 6.5 : 1.5);
        continue;
      }
      // Chamfered main block frame
      const inBox = x >= 44 && x <= 116 && y >= 31 && y <= 78 && (Math.abs(x - 80) + Math.abs(y - 54.5) * 0.65 < 56);
      if (!inBox) continue;
      const edge = x <= 47 || x >= 113 || y <= 34 || y >= 75 || (Math.abs(x - 80) + Math.abs(y - 54.5) * 0.65 > 53);
      if (edge) { bkBuf[j * bkW + i] = 2; continue; }

      // Central circular steel hub pin + recessed ring
      const dh = Math.hypot(x - 80, y - 55);
      if (dh < 15.5) {
        if (dh > 13.0 || (dh < 7.8 && dh > 5.8)) { bkBuf[j * bkW + i] = 2; continue; }
        if (dh < 5.8) bkBuf[j * bkW + i] = tone(x, y, (x - 80) * 0.9 + (y - 55) * 0.9 + 4.5);
        else bkBuf[j * bkW + i] = tone(x, y, (y < 52 && x < 80) ? 1.4 : 7.8);
        continue;
      }

      // Bold black-and-white diagonal hazard stripes across pulley block!
      const stripe = ((x + y) % 18 + 18) % 18 < 9;
      if (stripe) {
        // Dark hazard stripe with crisp rim highlight on top bar
        bkBuf[j * bkW + i] = (y < 38 && ((x + y) & 1) === 0) ? 1 : 2;
      } else {
        bkBuf[j * bkW + i] = tone(x, y, y > 69 ? 4.8 : (y < 38 ? 0.0 : 1.2));
      }
    }
  }

  // Large curved silver steel J-hook below block (pivots at 80, 74)
  const hkW = 76, hkH = 74, hkOX = 42, hkOY = 72;
  const hkBuf = new Uint8Array(hkW * hkH);
  for (let j = 0; j < hkH; j++) {
    for (let i = 0; i < hkW; i++) {
      const x = hkOX + i, y = hkOY + j;
      const stem = sdCap(x, y, 80, 74, 80, 92, 8.2, 7.6);
      // Bold curving hook arc centered at (80, 113) radius 20.5 -> sweep open right mouth
      const dx = x - 80, dy = y - 113;
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx); // 0 right, PI/2 down, PI left, -PI/2 up
      const onArc = Math.abs(r - 19.5) - (7.6 - (ang < -0.5 ? 2.5 : 0));
      const inSweep = !(ang > -1.05 && ang < -0.18); // open hook mouth on upper-right!
      const tip = sdCap(x, y, 99, 109, 102, 102, 5.2, 3.0);
      const d = Math.min(stem, inSweep ? onArc : 999, tip);
      if (d > 0) continue;
      const idx = j * hkW + i;
      if (d > -2.6) { hkBuf[idx] = 2; continue; }
      // Metallic silver highlight spine vs dark inner curved throat shadow
      let dens = 4.2 + (r < 19.5 ? 5.6 : -2.6) + (y > 125 ? 2.8 : 0);
      if (Math.abs(r - 22.8) < 2.2 && ang > 0.2 && ang < 2.8) dens = 0.0;
      if (stem < 0 && x < 79) dens = 1.2;
      hkBuf[idx] = tone(x, y, clamp(dens, 0.0, 13.8));
    }
  }

  // Hinged spring safety latch gate across upper-right mouth (pivots at 85, 92)
  const gtW = 28, gtH = 24, gtOX = 82, gtOY = 88;
  const gtBuf = new Uint8Array(gtW * gtH);
  for (let j = 0; j < gtH; j++) {
    for (let i = 0; i < gtW; i++) {
      const x = gtOX + i, y = gtOY + j;
      const d = sdCap(x, y, 86, 92, 101, 105, 3.2, 2.8);
      if (d > 0) continue;
      gtBuf[j * gtW + i] = d > -1.6 ? 2 : tone(x, y, ((x + y) % 5 < 2) ? 1.5 : 8.8);
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function blitRot(buf, w, h, ox, oy, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const rx = Math.ceil(Math.hypot(w, h) * 0.72);
    const px = Math.round(cx + dx), py = Math.round(cy + dy);
    for (let y = -rx; y <= rx; y++) {
      for (let x = -rx; x <= rx; x++) {
        const si = Math.round(c * x + s * y + cx - ox);
        const sj = Math.round(-s * x + c * y + cy - oy);
        if (si < 0 || si >= w || sj < 0 || sj >= h) continue;
        const v = buf[sj * w + si];
        if (v) plot(px + x, py + y, v === 2 ? BLACK : WHITE);
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 60;
    const sway = 0.14 * Math.sin(t * Math.PI / 30);
    const open = pulse(t, 6, 17, 24, 36);
    data.fill(0);
    blitRot(hkBuf, hkW, hkH, hkOX, hkOY, 80, 74, sway);
    // Latch swings inward from hook stem pivot rotating with hook sway
    const gx = Math.round(80 + Math.cos(sway) * 6 - Math.sin(sway) * 18);
    const gy = Math.round(74 + Math.sin(sway) * 6 + Math.cos(sway) * 18);
    blitRot(gtBuf, gtW, gtH, gtOX, gtOY, 86, 92, sway + open * 0.72, gx - 86, gy - 92);
    blitRot(bkBuf, bkW, bkH, bkOX, bkOY, 80, 22, sway * 0.24);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cranehook_mono;
},
function(){
const winch_mono = (() => {
  // ウインチ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sdSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function polyDist(px, py, pts) {
    let d = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = sdSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }
  function sdEll(px, py, cx, cy, rx, ry) {
    const u = (px - cx) / rx, v = (py - cy) / ry;
    return (Math.hypot(u, v) - 1) * Math.min(rx, ry);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  const base = new Uint8Array(size * size);
  // Solid red steel base mounting plate
  for (let y = 98; y <= 118; y++) {
    for (let x = 22; x <= 122; x++) {
      const edge = x <= 24 || x >= 120 || y <= 100 || y >= 116;
      if (edge) { base[y * size + x] = 2; continue; }
      const dens = y < 105 ? 3.2 : (y > 112 ? 11.4 : 7.2);
      // Mounting bolt holes
      if (Math.hypot(x - 32, y - 108) < 2.8 || Math.hypot(x - 112, y - 108) < 2.8) { base[y * size + x] = 2; continue; }
      base[y * size + x] = tone(x, y, dens);
    }
  }
  // Left & right thick drum flange plates
  for (let y = 30; y <= 102; y++) {
    for (let x = 24; x <= 116; x++) {
      const dL = sdEll(x, y, 42, 66, 13.5, 32);
      const dR = sdEll(x, y, 98, 66, 13.5, 32);
      if (dL <= 0) {
        base[y * size + x] = dL > -2.6 ? 2 : tone(x, y, (x < 39 ? 3.8 : 9.4) + (y > 80 ? 2.5 : 0));
      } else if (dR <= 0 && x >= 94) {
        base[y * size + x] = dR > -2.6 ? 2 : tone(x, y, (x < 98 ? 4.2 : 10.6) + (y > 80 ? 2.5 : 0));
      }
    }
  }
  // Tightly wound steel wire rope spool barrel between flanges
  for (let y = 41; y <= 91; y++) {
    for (let x = 44; x <= 96; x++) {
      const edge = y <= 43 || y >= 89;
      if (edge) { base[y * size + x] = 2; continue; }
      const ny = (y - 66) / 25;
      const coil = Math.abs(((x - 44) % 6) - 2.5);
      let dens = 4.2 + ny * 5.8 + (ny < -0.2 ? -1.8 : 0);
      if (coil > 1.8) dens = 13.8; // dark crease between wire wraps!
      else if (ny > -0.55 && ny < -0.18) dens = 0.2; // metallic cylindrical highlight across coils
      base[y * size + x] = tone(x, y, clamp(dens, 0.0, 14.5));
    }
  }
  // Right-side red upright steel gear guard housing
  const guardPts = [[92, 50], [116, 46], [122, 66], [122, 108], [94, 108], [94, 68]];
  for (let y = 44; y <= 110; y++) {
    for (let x = 90; x <= 125; x++) {
      const d = polyDist(x, y, guardPts);
      if (d < 0) continue;
      if (d < 2.6) { base[y * size + x] = 2; continue; }
      base[y * size + x] = tone(x, y, (x < 103 ? 4.6 : 9.8) + (y > 88 ? 2.5 : 0));
    }
  }
  // Central shaft hub on right housing
  for (let y = 56; y <= 76; y++) {
    for (let x = 100; x <= 120; x++) {
      const d = Math.hypot(x - 110, y - 66);
      if (d > 9.5) continue;
      base[y * size + x] = (d > 7.2 || d < 3.0) ? 2 : tone(x, y, x < 109 && y < 65 ? 1.5 : 8.2);
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function thickLine(ax, ay, bx, by, r, c) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= steps; i++) {
      const px = Math.round(ax + (bx - ax) * i / steps);
      const py = Math.round(ay + (by - ay) * i / steps);
      for (let j = -r; j <= r; j++) {
        for (let k = -r; k <= r; k++) {
          if (k * k + j * j <= r * r + 0.4) plot(px + k, py + j, c);
        }
      }
    }
  }
  function drawEyelet(ex, ey) {
    for (let j = -10; j <= 10; j++) {
      for (let i = -9; i <= 9; i++) {
        const d = Math.hypot(i / 8.5, j / 9.5);
        if (d > 1.0) continue;
        if (d < 0.45 && j > -2) continue; // open hollow eyelet ring!
        if (d > 0.78 || (d < 0.62 && j > -2)) plot(ex + i, ey + j, BLACK);
        else plot(ex + i, ey + j, i < 0 ? WHITE : (bayer[(ey + j) & 3][(ex + i) & 3] < 7 ? BLACK : WHITE));
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 48;
    const wind = pulse(t, 2, 19, 25, 44);
    const angle = Math.PI * 2 * wind;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Traveling metallic shine ripple across coiled spool as crank turns
    for (let x = 47; x <= 93; x += 6) {
      const sy = 56 + Math.round(5 * Math.sin(angle - x * 0.22));
      for (let i = 0; i < 3; i++) { plot(x + i, sy, WHITE); plot(x + i, sy + 1, WHITE); }
    }

    // Vertical braided wire rope hanging forward from drum spool + shackle eyelet
    const ropeEnd = Math.round(131 - wind * 32);
    for (let y = 78; y <= ropeEnd; y++) {
      plot(59, y, BLACK); plot(60, y, BLACK);
      plot(61, y, (y % 4 < 2) ? WHITE : BLACK);
      plot(62, y, WHITE);
      plot(63, y, BLACK); plot(64, y, BLACK);
    }
    drawEyelet(62, ropeEnd + 7);

    // Rotating hand crank arm + cylindrical handle grip on right
    const hx = 110, hy = 66;
    const gx = Math.round(hx + Math.cos(angle) * 26);
    const gy = Math.round(hy + Math.sin(angle) * 26);
    thickLine(hx, hy, gx, gy, 4, BLACK);
    thickLine(hx, hy, gx, gy, 2, WHITE);
    // Axle cap
    for (let j = -4; j <= 4; j++) {
      for (let i = -4; i <= 4; i++) {
        if (i * i + j * j <= 16) plot(hx + i, hy + j, i * i + j * j > 7 ? BLACK : WHITE);
      }
    }
    // Round dark grip knob protruding at end of crank arm
    for (let j = -7; j <= 7; j++) {
      for (let i = -7; i <= 7; i++) {
        const d2 = i * i + j * j;
        if (d2 > 49) continue;
        if (d2 > 28) plot(gx + i, gy + j, BLACK);
        else plot(gx + i, gy + j, (i + j < -1) ? WHITE : (bayer[(gy + j) & 3][(gx + i) & 3] < 9 ? BLACK : WHITE));
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return winch_mono;
},
function(){
const shippingcontainer_mono = (() => {
  // 貨物コンテナ　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sdSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function polyDist(px, py, pts) {
    let d = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = sdSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  // Horizontal isometric shipping container: bright roof, corrugated side wall, double end doors right!
  const roofPts = [[16, 56], [56, 36], [144, 58], [102, 82]];
  const sidePts = [[16, 56], [102, 82], [102, 130], [16, 102]];
  const endPts = [[102, 82], [144, 58], [144, 106], [102, 130]];
  const base = new Uint8Array(size * size);

  for (let y = 32; y < 136; y++) {
    for (let x = 12; x < 148; x++) {
      const dR = polyDist(x, y, roofPts);
      const dS = polyDist(x, y, sidePts);
      const dE = polyDist(x, y, endPts);
      const idx = y * size + x;

      if (dR >= 0) {
        if (dR < 2.6) { base[idx] = 2; continue; }
        // Corrugated diagonal roof ribs
        const rib = ((x * 0.9 - y * 0.35) % 9 + 9) % 9;
        let dens = rib < 2.2 ? 4.8 : (rib < 4.5 ? 0.4 : 2.2);
        base[idx] = tone(x, y, dens);
      } else if (dS >= 0) {
        if (dS < 2.6) { base[idx] = 2; continue; }
        // Vertical corrugated wall ribs inside thick steel frame rails
        const u = (x - 16) / 86;
        const topEdge = 56 + u * 26;
        const botEdge = 102 + u * 28;
        const inFrame = x < 24 || x > 94 || y < topEdge + 6 || y > botEdge - 6;
        if (inFrame) {
          // Corner steel castings (light top, dark bottom)
          const isCorner = (x < 26 || x > 92) && (y < topEdge + 9 || y > botEdge - 9);
          if (isCorner) {
            base[idx] = tone(x, y, y < 80 ? 2.5 : 8.5);
          } else {
            base[idx] = tone(x, y, y > 100 ? 6.5 : 3.2);
          }
          continue;
        }
        const rib = (x - 24) % 8;
        if (rib < 1.2) base[idx] = 2;
        else if (rib < 3.4) base[idx] = tone(x, y, 2.0);
        else if (rib < 5.6) base[idx] = tone(x, y, 6.2);
        else base[idx] = tone(x, y, 10.6);
      } else if (dE >= 0) {
        if (dE < 2.6) { base[idx] = 2; continue; }
        // End door frame + dark interior opening on left door bay (left half opens dynamically!)
        const u = (x - 102) / 42;
        const topY = 82 - u * 24;
        const botY = 130 - u * 24;
        const frame = u < 0.09 || u > 0.91 || y < topY + 5 || y > botY - 5;
        if (frame) {
          base[idx] = tone(x, y, 8.8);
          continue;
        }
        if (u < 0.5) {
          // Dark cavernous container interior behind hinged door!
          base[idx] = 2;
          continue;
        }
        // Closed right steel door panel with vertical locking rod & hinges
        const bar = Math.abs(u - 0.68) < 0.045;
        if (bar) {
          base[idx] = tone(x, y, u < 0.68 ? 1.0 : 5.5);
        } else if (Math.abs(u - 0.5) < 0.03) {
          base[idx] = 2;
        } else {
          base[idx] = tone(x, y, (y < topY + 12 || y > botY - 12) ? 10.8 : 7.8);
        }
      }
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  return function(frame = 0) {
    const t = frame % 72;
    const release = pulse(t, 4, 14, 54, 65);
    const open = pulse(t, 15, 34, 38, 54);
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Left end door swings slightly outward around hinge (x=105)
    const doorW = Math.max(4, Math.round(18 * (1 - open * 0.72)));
    for (let i = 0; i <= doorW; i++) {
      const x = 105 + i;
      const u = i / 42;
      const tilt = open * i * 0.45;
      const yTop = Math.round(86 - u * 24 + tilt);
      const yBot = Math.round(125 - u * 24 + tilt);
      for (let y = yTop; y <= yBot; y++) {
        const edge = i === 0 || i === doorW || y === yTop || y === yBot;
        if (edge) plot(x, y, BLACK);
        else {
          const isBar = Math.abs(i - Math.round(doorW * 0.6)) <= 1;
          if (isBar) plot(x, y, i < doorW * 0.6 ? WHITE : BLACK);
          else plot(x, y, bayer[y & 3][x & 3] < (open > 0.2 ? 5.2 : 8.2) ? BLACK : WHITE);
        }
      }
    }

    // Horizontal silver latch lever pivots upward when releasing door lock
    const lx = 105 + Math.round(doorW * 0.6);
    const ly = 106;
    const la = -1.25 * release;
    for (let s = 0; s <= 11; s++) {
      const px = Math.round(lx + Math.cos(la) * s);
      const py = Math.round(ly + Math.sin(la) * s);
      plot(px, py - 1, BLACK); plot(px, py, WHITE); plot(px, py + 1, BLACK);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return shippingcontainer_mono;
},
function(){
const handcart_mono = (() => {
  // 荷車　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sdSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function polyDist(px, py, pts) {
    let d = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = sdSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  // Deep plank wooden cart bed + long pulling shafts extending right
  const boxIn = [[20, 56], [42, 34], [98, 34], [84, 56]];
  const boxSide = [[20, 56], [84, 56], [84, 96], [20, 96]];
  const boxEnd = [[84, 56], [98, 34], [98, 76], [84, 96]];
  const shaftFar = [[96, 70], [142, 62], [143, 68], [97, 77]];
  const shaftNear = [[82, 86], [140, 82], [141, 89], [82, 94]];

  const bW = 132, bH = 82, bOX = 14, bOY = 28;
  const bBuf = new Uint8Array(bW * bH);
  for (let j = 0; j < bH; j++) {
    for (let i = 0; i < bW; i++) {
      const x = bOX + i, y = bOY + j;
      const dI = polyDist(x, y, boxIn);
      const dS = polyDist(x, y, boxSide);
      const dE = polyDist(x, y, boxEnd);
      const dSF = polyDist(x, y, shaftFar);
      const dSN = polyDist(x, y, shaftNear);
      const idx = j * bW + i;

      if (dSN >= 0) {
        bBuf[idx] = dSN < 2.2 ? 2 : tone(x, y, y < 86 ? 1.5 : 5.8);
      } else if (dSF >= 0) {
        bBuf[idx] = dSF < 2.2 ? 2 : tone(x, y, 7.2);
      } else if (dI >= 0) {
        if (dI < 2.6) { bBuf[idx] = 2; continue; }
        // Dark hollow recessed cart interior
        const p = Math.abs((y - 38) % 6) < 1;
        bBuf[idx] = p ? 2 : tone(x, y, 9.6 + (y - 34) * 0.14);
      } else if (dS >= 0) {
        if (dS < 2.6) { bBuf[idx] = 2; continue; }
        // Vertical iron/wood bracing straps
        const brace = (x >= 32 && x <= 37) || (x >= 68 && x <= 73);
        if (brace) {
          bBuf[idx] = (x === 32 || x === 37 || x === 68 || x === 73) ? 2 : tone(x, y, 9.2);
          continue;
        }
        // Horizontal wooden planks
        const row = (y - 56) % 10;
        if (row < 1.3) { bBuf[idx] = 2; continue; }
        bBuf[idx] = tone(x, y, 2.6 + (row > 7.5 ? 2.4 : 0) + (y > 84 ? 2.5 : 0));
      } else if (dE >= 0) {
        if (dE < 2.6) { bBuf[idx] = 2; continue; }
        bBuf[idx] = tone(x, y, 9.8);
      }
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function drawWheel(cx, cy, rOut, ang, dark) {
    // Rotating spokes behind/inside rim
    for (let k = 0; k < 8; k++) {
      const a = ang + k * (Math.PI / 4);
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let d = 5; d < rOut - 4; d++) {
        const px = Math.round(cx + ca * d), py = Math.round(cy + sa * d);
        for (let w = -2; w <= 2; w++) {
          const sx = px + Math.round(-sa * w), sy = py + Math.round(ca * w);
          plot(sx, sy, Math.abs(w) === 2 ? BLACK : (dark ? (bayer[sy & 3][sx & 3] < 9 ? BLACK : WHITE) : (w < 0 ? WHITE : (bayer[sy & 3][sx & 3] < 6 ? BLACK : WHITE))));
        }
      }
    }
    // Outer iron tire + wooden felloe rim ring
    for (let y = Math.floor(cy - rOut - 1); y <= Math.ceil(cy + rOut + 1); y++) {
      for (let x = Math.floor(cx - rOut - 1); x <= Math.ceil(cx + rOut + 1); x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > rOut || d < rOut - 7.5) continue;
        if (d > rOut - 2.3 || d < rOut - 5.6) plot(x, y, BLACK);
        else {
          const light = (x - cx + y - cy) < 0;
          plot(x, y, dark ? (bayer[y & 3][x & 3] < 10 ? BLACK : WHITE) : (light ? WHITE : (bayer[y & 3][x & 3] < 6.5 ? BLACK : WHITE)));
        }
      }
    }
    // Central iron axle hub
    for (let j = -7; j <= 7; j++) {
      for (let i = -7; i <= 7; i++) {
        const d = Math.hypot(i, j);
        if (d > 7.2) continue;
        plot(cx + i, cy + j, (d > 4.8 || d < 2.2) ? BLACK : (i + j < 0 ? WHITE : (bayer[(cy + j) & 3][(cx + i) & 3] < 8 ? BLACK : WHITE)));
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const pitch = 0.055 * Math.sin(a * 2);
    const c = Math.cos(pitch), s = Math.sin(pitch);

    data.fill(0);
    // Far spoked wheel recessed behind bed
    drawWheel(78, 92, 24, a, true);

    // Cart bed & twin shafts pitching gently
    const px = 54, py = 92;
    for (let y = 20; y < 118; y++) {
      for (let x = 12; x < 148; x++) {
        const dx = x - px, dy = y - py;
        const si = Math.round(c * dx + s * dy + px - bOX);
        const sj = Math.round(-s * dx + c * dy + py - bOY);
        if (si < 0 || si >= bW || sj < 0 || sj >= bH) continue;
        const v = bBuf[sj * bW + si];
        if (v) plot(x, y, v === 2 ? BLACK : WHITE);
      }
    }

    // Large crisp foreground spoked wheel
    drawWheel(54, 102, 29, a, false);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return handcart_mono;
},
function(){
const golfcart_mono = (() => {
  // ゴルフカート　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sdSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function polyDist(px, py, pts) {
    let d = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = sdSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  // Pre-bake chassis body (pillars, seat, steering column, sleek cowling, bumpers)
  const carBuf = new Uint8Array(size * size);
  const bodyPts = [
    [22, 102], [22, 82], [60, 82], [64, 96], [96, 96],
    [104, 78], [134, 86], [138, 108], [22, 108]
  ];
  for (let y = 36; y < 120; y++) {
    for (let x = 18; x < 144; x++) {
      const idx = y * size + x;
      // Slender front & rear canopy roof support struts
      const rearPost = sdSeg(x, y, 36, 42, 36, 84) - 2.6;
      const frontPost = sdSeg(x, y, 108, 42, 104, 82) - 2.4;
      // Windshield bright glass gleam line along front strut
      const steerCol = sdSeg(x, y, 92, 95, 84, 74) - 2.2;
      const steerWheel = sdSeg(x, y, 78, 76, 90, 71) - 2.6;
      // Open side bench seat + backrest
      const seatBack = (x >= 42 && x <= 53 && y >= 68 && y <= 88);
      const seatBase = (x >= 42 && x <= 74 && y >= 82 && y <= 96);
      const dBody = polyDist(x, y, bodyPts);

      if (dBody >= 0) {
        if (dBody < 2.7) { carBuf[idx] = 2; continue; }
        // Dark bumper / chassis skirt strip
        if (y > 100) { carBuf[idx] = tone(x, y, 11.4); continue; }
        // Headlight lens on front nose right
        if (x > 128 && y > 86 && y < 95) { carBuf[idx] = (y === 90 || x === 132) ? 1 : tone(x, y, 3.0); continue; }
        // Tail light on rear edge left
        if (x < 29 && y > 83 && y < 92) { carBuf[idx] = tone(x, y, 11.5); continue; }
        // Two-tone green lower trim + bright white upper body band!
        const greenBand = y > 92 || x < 44;
        if (Math.abs(y - 92) < 1.2) { carBuf[idx] = 2; continue; }
        carBuf[idx] = tone(x, y, greenBand ? 5.8 + (y - 92) * 0.25 : 0.6);
      } else if (seatBack || seatBase) {
        const edge = seatBack ? (x <= 44 || x >= 51 || y <= 70) : (y <= 84 || x >= 72);
        carBuf[idx] = edge ? 2 : tone(x, y, x < 47 || y < 86 ? 4.2 : 10.6);
      } else if (steerWheel <= 0 || steerCol <= 0) {
        carBuf[idx] = 2;
      } else if (rearPost <= 0 || frontPost <= 0) {
        const dp = Math.min(rearPost, frontPost);
        carBuf[idx] = dp > -1.3 ? 2 : 1;
      }
    }
  }

  // Flat white canopy roof (lags slightly behind chassis bounce!)
  const roofBuf = new Uint8Array(size * size);
  for (let y = 30; y < 50; y++) {
    for (let x = 22; x < 122; x++) {
      const rx = (x - 72) / 48, ry = (y - 39) / 7.5;
      const d = Math.hypot(rx * rx, ry * ry);
      if (x < 26 || x > 118 || y < 32 || y > 45) continue;
      const corner = (x < 30 || x > 114) && (y < 35 || y > 42);
      if (corner) continue;
      const edge = x <= 28 || x >= 116 || y <= 34 || y >= 43;
      roofBuf[y * size + x] = edge ? 2 : tone(x, y, y > 40 ? 6.5 : 0.4);
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function drawWheel(cx, cy, ang) {
    const r = 17.5;
    for (let j = -19; j <= 19; j++) {
      for (let i = -19; i <= 19; i++) {
        const d = Math.hypot(i, j);
        if (d > r) continue;
        if (d > 10.5) {
          // Thick black rubber tire with subtle top white highlight arc
          const hi = i < -2 && j < -3 && d > 12.5 && d < 14.5;
          plot(cx + i, cy + j, hi ? WHITE : BLACK);
        } else if (d > 8.5) {
          plot(cx + i, cy + j, WHITE);
        } else {
          // Spinning rim cross spokes!
          const a = Math.atan2(j, i) - ang;
          const spoke = Math.abs(Math.sin(a * 2)) < 0.35 || d < 3.2;
          plot(cx + i, cy + j, spoke ? WHITE : BLACK);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const dy = Math.round(2.0 * Math.sin(a * 2));
    const rdy = Math.round(3.0 * Math.sin(a * 2 - 0.52));

    data.fill(0);
    for (let y = 36; y < 120; y++) {
      const ty = y + dy;
      for (let x = 18; x < 144; x++) {
        const v = carBuf[y * size + x];
        if (v) plot(x, ty, v === 2 ? BLACK : WHITE);
      }
    }
    for (let y = 30; y < 50; y++) {
      const ty = y + rdy;
      for (let x = 22; x < 122; x++) {
        const v = roofBuf[y * size + x];
        if (v) plot(x, ty, v === 2 ? BLACK : WHITE);
      }
    }
    // Two bold thick spinning golf cart wheels
    drawWheel(46, 111, a * 2);
    drawWheel(116, 111, a * 2);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return golfcart_mono;
},
function(){
const spaceshuttle_mono = (() => {
  // スペースシャトル　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sdSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function polyDist(px, py, pts) {
    let d = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = sdSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  // Build horizontal canonical orbiter sprite first, then rotate ~ -28deg toward upper-right!
  const orbS = 140;
  const orbBuf = new Uint8Array(orbS * orbS);
  const cx = 74, cy = 74;
  // Local coordinates (nose right at +52, tail left at -44)
  const tailFinPts = [[34, 68], [18, 42], [29, 42], [58, 66]];
  const farWingPts = [[44, 70], [82, 54], [90, 56], [72, 70]];
  const nearWingPts = [[32, 78], [76, 80], [92, 92], [56, 108], [32, 106]];
  const bodyPts = [[30, 66], [96, 66], [116, 72], [122, 77], [114, 83], [92, 86], [30, 86]];
  const nozzles = [[26, 71], [24, 77], [27, 83]];

  for (let y = 34; y < 114; y++) {
    for (let x = 14; x < 130; x++) {
      const idx = y * orbS + x;
      const dN = polyDist(x, y, nearWingPts);
      const dB = polyDist(x, y, bodyPts);
      const dT = polyDist(x, y, tailFinPts);
      const dF = polyDist(x, y, farWingPts);

      // Rear nozzle bells
      let hitNoz = false;
      for (const [nx, ny] of nozzles) {
        if (x >= nx - 5 && x <= nx + 6 && Math.abs(y - ny) < 3.8) {
          orbBuf[idx] = (x === nx - 5 || Math.abs(y - ny) > 2.4) ? 2 : tone(x, y, y < ny ? 4.5 : 11.2);
          hitNoz = true; break;
        }
      }
      if (hitNoz) continue;

      if (dN >= 0) {
        if (dN < 2.6) { orbBuf[idx] = 2; continue; }
        // Dark thermal tile leading edge along slanted right edge of wing
        const lead = sdSeg(x, y, 76, 80, 92, 92);
        const lead2 = sdSeg(x, y, 92, 92, 56, 108);
        if (Math.min(lead, lead2) < 5.5) orbBuf[idx] = tone(x, y, 12.6);
        else {
          // Subtle tile seam lines across white wing surface
          const seam = (x % 11 === 0) || (y % 9 === 0 && x > 42);
          orbBuf[idx] = seam ? tone(x, y, 5.5) : tone(x, y, y > 96 ? 3.5 : 0.8);
        }
      } else if (dB >= 0) {
        if (dB < 2.6) { orbBuf[idx] = 2; continue; }
        // Pitch-black rounded nose cone
        if (x > 109) {
          orbBuf[idx] = (y < 75 && x < 115) ? tone(x, y, 9.0) : 2;
          continue;
        }
        // Cockpit wraparound dark windshield windows
        if (x > 96 && x < 107 && y > 69 && y < 76) {
          orbBuf[idx] = (x === 101) ? 1 : 2;
          continue;
        }
        // Crisp cargo bay hinge seam & black thermal belly stripe
        if (y > 80) { orbBuf[idx] = tone(x, y, 12.8); continue; }
        if (Math.abs(y - 72) < 0.9 && x > 42 && x < 92) { orbBuf[idx] = 2; continue; }
        orbBuf[idx] = tone(x, y, y < 72 ? 0.2 : 2.2);
      } else if (dT >= 0) {
        if (dT < 2.6) { orbBuf[idx] = 2; continue; }
        const rudder = sdSeg(x, y, 27, 42, 42, 66);
        if (rudder < 1.2) orbBuf[idx] = 2;
        else orbBuf[idx] = tone(x, y, x < 30 ? 4.8 : 1.0);
      } else if (dF >= 0) {
        orbBuf[idx] = dF < 2.4 ? 2 : tone(x, y, 6.2);
      }
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  return function(frame = 0) {
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const ang = -0.52 - 0.075 * Math.sin(a); // pointed upper-right!
    const bobY = Math.round(3.5 * Math.cos(a));
    const push = 1.0 + 0.22 * Math.sin(a * 6);
    const c = Math.cos(ang), s = Math.sin(ang);

    data.fill(0);
    // Pulsing crisp 1-bit exhaust jet flame shooting lower-left behind orbiter nozzles
    const fx0 = cx - 49, fy0 = cy + 3;
    const len = 26 * push;
    for (let u = 0; u <= len; u++) {
      const wMax = (1 - u / len) * 10.5 * (0.9 + 0.14 * Math.sin(u * 0.8 + t * 1.4));
      for (let v = -Math.ceil(wMax); v <= Math.ceil(wMax); v++) {
        const lx = fx0 - u, ly = fy0 + v;
        const dx = lx - cx, dy = ly - cy;
        const tx = Math.round(92 + c * dx - s * dy);
        const ty = Math.round(74 + bobY + s * dx + c * dy);
        const norm = Math.abs(v) / Math.max(1, wMax);
        if (norm > 0.78) plot(tx, ty, BLACK);
        else if (norm > 0.45 && u > 10) plot(tx, ty, bayer[ty & 3][tx & 3] < 6 ? BLACK : WHITE);
        else plot(tx, ty, WHITE);
      }
    }

    // Rotate and blit high-res orbiter hull
    for (let y = 10; y < 150; y++) {
      const dy = y - (74 + bobY);
      for (let x = 10; x < 150; x++) {
        const dx = x - 92;
        const si = Math.round(c * dx + s * dy + cx);
        const sj = Math.round(-s * dx + c * dy + cy);
        if (si < 0 || si >= orbS || sj < 0 || sj >= orbS) continue;
        const v = orbBuf[sj * orbS + si];
        if (v) plot(x, y, v === 2 ? BLACK : WHITE);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return spaceshuttle_mono;
}
]);
