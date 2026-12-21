window.pixelBatch("2031-mono",[
function(){
const walkietalkie_mono = (() => {
  // トランシーバー　12fps・54コマ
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
  function sdRBox(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r;
    const qy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  const base = new Uint8Array(size * size);
  for (let y = 14; y < 146; y++) {
    for (let x = 36; x < 126; x++) {
      const idx = y * size + x;
      // Tall flexible rubber antenna on upper-left
      const ant = sdRBox(x, y, 63, 38, 6.2, 22, 4.0);
      const antBase = sdRBox(x, y, 63, 54, 9.0, 6.0, 2.5);
      // Knurled rotary volume knob on upper-right
      const knob = sdRBox(x, y, 99, 50, 9.2, 8.5, 3.0);
      // Rugged handheld radio body
      const body = sdRBox(x, y, 81, 98, 33, 44, 9.5);

      if (ant <= 0 || antBase <= 0) {
        const d = Math.min(ant, antBase);
        base[idx] = d > -2.5 ? 2 : tone(x, y, x < 62 ? 5.2 : 12.2);
        continue;
      }
      if (knob <= 0) {
        if (knob > -2.5) { base[idx] = 2; continue; }
        const knurl = ((x - 90) % 4 < 1.3);
        base[idx] = knurl ? 2 : tone(x, y, x < 98 ? 4.8 : 10.6);
        continue;
      }
      if (body > 0) continue;
      if (body > -2.9) { base[idx] = 2; continue; }

      // Black rugged side grip bumper rails
      if (x < 57 || x > 105) {
        const grip = (y > 68 && y < 128 && ((y - 68) % 9 < 2.2));
        if (grip) { base[idx] = 2; continue; }
        base[idx] = tone(x, y, x < 57 ? 8.2 : 12.6);
        continue;
      }

      // Recessed LCD display bezel frame & inner pane
      const bezel = sdRBox(x, y, 81, 82, 21, 12.5, 3.2);
      const win = sdRBox(x, y, 81, 82, 18, 9.5, 2.0);
      if (win <= 0) {
        base[idx] = tone(x, y, y < 78 ? 8.8 : 11.4);
        continue;
      }
      if (bezel <= 0) { base[idx] = 2; continue; }

      // Recessed speaker horizontal grille louver slats lower face!
      if (x >= 60 && x <= 102 && y >= 100 && y <= 130) {
        const slot = (y - 101) % 6;
        if (slot < 2.8) { base[idx] = 2; continue; }
        if (slot === 3) { base[idx] = 1; continue; }
        base[idx] = tone(x, y, 3.2);
        continue;
      }

      // Transmit LED housing dot centered at top bezel lip
      const led = Math.hypot(x - 81, y - 63);
      if (led < 4.5) {
        base[idx] = led > 2.6 ? 2 : tone(x, y, 7.2);
        continue;
      }

      // Bright sunlit yellow-white main casing face
      let dens = 0.8 + (y > 128 ? (y - 128) * 0.45 : 0) + (x > 96 ? 1.8 : 0);
      if (x < 64) dens = 0.0;
      base[idx] = tone(x, y, clamp(dens, 0.0, 9.0));
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  return function(frame = 0) {
    const t = frame % 54;
    const send = pulse(t, 7, 11, 35, 40);
    const press = Math.round(send * 4.5);

    data.fill(0);
    // Side push-to-talk (PTT) button on left edge slides inward when pressed
    const bx = 42 + press;
    for (let y = 78; y <= 108; y++) {
      for (let x = bx; x <= 51; x++) {
        const edge = x <= bx + 1 || y <= 80 || y >= 106;
        const rib = (y - 82) % 6 < 2;
        if (edge) plot(x, y, BLACK);
        else plot(x, y, rib ? WHITE : (bayer[y & 3][x & 3] < 8 ? BLACK : WHITE));
      }
    }

    // Main radio body
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      if (v) data[i] = v === 2 ? BLACK : WHITE;
    }

    // Active transmit LED & live equalizer signal bars inside LCD display!
    if (send > 0.65) {
      // Glowing bright transmit LED dot with dark halo
      for (let j = -4; j <= 4; j++) {
        for (let i = -4; i <= 4; i++) {
          const d2 = i * i + j * j;
          if (d2 <= 16) plot(81 + i, 63 + j, d2 <= 6 ? WHITE : BLACK);
        }
      }
      // Signal wave ping arcs rising gently beside antenna tip
      const ring = Math.floor(t / 3) % 3;
      for (let k = 0; k <= ring; k++) {
        const r = 10 + k * 6;
        for (let dy = -r; dy <= r; dy++) {
          const dx = Math.round(Math.sqrt(Math.max(0, r * r - dy * dy)));
          if (Math.abs(dy) < r * 0.72) {
            plot(63 - dx, 28 + dy, BLACK);
            plot(63 - dx - 1, 28 + dy, BLACK);
          }
        }
      }
      // Animated stepped signal meter bars inside LCD screen
      const levels = [2, 4, 5, 3, 2, 4];
      const nBars = levels[Math.floor(t / 2) % 6];
      for (let i = 0; i < nBars; i++) {
        const h = (i + 1) * 2.5;
        for (let j = 0; j < h; j++) {
          for (let w = 0; w < 4; w++) plot(66 + i * 5 + w, 89 - j, WHITE);
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return walkietalkie_mono;
},
function(){
const flipphone_mono = (() => {
  // 折りたたみ携帯電話　12fps・72コマ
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
  function sdRBox(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r;
    const qy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  // Upper clamshell lid (foreshortens cleanly toward barrel hinge at y=74!)
  const topW = 72, topH = 62, topOX = 44, topOY = 14;
  const topBuf = new Uint8Array(topW * topH);
  for (let j = 0; j < topH; j++) {
    for (let i = 0; i < topW; i++) {
      const x = topOX + i, y = topOY + j;
      const d = sdRBox(x, y, 80, 45, 31, 29, 9.0);
      if (d > 0) continue;
      const idx = j * topW + i;
      if (d > -2.8) { topBuf[idx] = 2; continue; }
      // Tiny earpiece speaker slot
      if (x >= 71 && x <= 89 && y >= 24 && y <= 27) { topBuf[idx] = 2; continue; }
      // Recessed rectangular LCD screen bezel
      const bez = sdRBox(x, y, 80, 48, 22, 16, 3.0);
      const scr = sdRBox(x, y, 80, 48, 19, 13, 1.5);
      if (scr <= 0) {
        // Dark powered-off screen with subtle diagonal glass reflection
        const diag = Math.abs((x - 74) + (y - 44) * 0.9) < 3.5;
        topBuf[idx] = diag ? tone(x, y, 6.2) : tone(x, y, 12.2);
        continue;
      }
      if (bez <= 0) { topBuf[idx] = 2; continue; }
      // Bright glossy left highlight bevel on red clamshell lid
      topBuf[idx] = tone(x, y, x < 58 ? 2.4 : (y < 23 ? 1.8 : 6.2 + (x > 96 ? 3.2 : 0)));
    }
  }

  // Lower keypad half (static)
  const baseBuf = new Uint8Array(size * size);
  for (let y = 74; y < 146; y++) {
    for (let x = 42; x < 118; x++) {
      const d = sdRBox(x, y, 80, 110, 33, 33, 9.5);
      if (d > 0) continue;
      const idx = y * size + x;
      if (d > -2.8) { baseBuf[idx] = 2; continue; }
      // Circular D-pad navigation ring + flanking soft keys
      const dd = Math.hypot(x - 80, y - 92);
      if (dd < 10.5) {
        if (dd > 8.2 || (dd < 4.4 && dd > 2.8)) { baseBuf[idx] = 2; continue; }
        baseBuf[idx] = tone(x, y, dd < 2.8 ? 8.5 : (x < 80 && y < 92 ? 0.4 : 3.2));
        continue;
      }
      // Left/right call & menu soft keys
      const kL = sdRBox(x, y, 61, 92, 6.0, 4.0, 1.5);
      const kR = sdRBox(x, y, 99, 92, 6.0, 4.0, 1.5);
      if (kL <= 0 || kR <= 0) {
        const dk = Math.min(kL, kR);
        baseBuf[idx] = dk > -1.4 ? 2 : 1;
        continue;
      }
      // 3x4 grid of 12 blank keypad buttons!
      let hitKey = false;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 3; c++) {
          const kx = 64 + c * 16, ky = 109 + r * 8.5;
          const dk = sdRBox(x, y, kx, ky, 6.0, 2.8, 1.2);
          if (dk <= 0) {
            baseBuf[idx] = dk > -1.3 ? 2 : tone(x, y, y > ky + 0.5 ? 2.6 : 0.0);
            hitKey = true; break;
          }
        }
        if (hitKey) break;
      }
      if (hitKey) continue;
      baseBuf[idx] = tone(x, y, x < 56 ? 2.6 : (y > 134 ? 9.8 : 6.4));
    }
  }

  // Central cylindrical barrel hinge joining both halves
  const hgBuf = new Uint8Array(size * size);
  for (let y = 69; y <= 81; y++) {
    for (let x = 50; x <= 110; x++) {
      const edge = y <= 71 || y >= 79 || x <= 52 || x >= 108;
      const band = Math.abs(x - 63) < 2 || Math.abs(x - 97) < 2;
      if (edge) hgBuf[y * size + x] = 2;
      else if (band) hgBuf[y * size + x] = tone(x, y, y < 74 ? 0.5 : 8.5);
      else hgBuf[y * size + x] = tone(x, y, y < 74 ? 2.2 : 9.8);
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  return function(frame = 0) {
    const t = frame % 72;
    const fold = pulse(t, 6, 24, 29, 45);
    const sy = 1 - 0.65 * fold;

    data.fill(0);
    for (let i = 0; i < baseBuf.length; i++) {
      const v = baseBuf[i];
      if (v) data[i] = v === 2 ? BLACK : WHITE;
    }
    // Upper lid foreshortens around hinge y=74
    for (let j = 0; j < topH; j++) {
      const y = topOY + j;
      const ty = Math.round(74 + (y - 74) * sy);
      for (let i = 0; i < topW; i++) {
        const v = topBuf[j * topW + i];
        if (v) plot(topOX + i, ty, v === 2 ? BLACK : WHITE);
      }
    }
    for (let i = 0; i < hgBuf.length; i++) {
      const v = hgBuf[i];
      if (v) data[i] = v === 2 ? BLACK : WHITE;
    }

    // After reopening, screen lights up brightly & keypad rows twinkle sequentially!
    if (t >= 45 && t < 69) {
      for (let y = 36; y <= 60; y++) {
        for (let x = 62; x <= 98; x++) {
          const diag = ((x - 62) + (y - 36)) > 12 && ((x - 62) + (y - 36)) < 26;
          if (y === 36 || y === 60 || x === 62 || x === 98) plot(x, y, BLACK);
          else plot(x, y, diag ? WHITE : (bayer[y & 3][x & 3] < 2.2 ? BLACK : WHITE));
        }
      }
      // Signal bars inside lit screen
      for (let b = 0; b < 4; b++) {
        for (let h = 0; h < (b + 1) * 2; h++) plot(66 + b * 3, 44 - h, BLACK);
      }
      // Tiny keypad wave highlight
      for (let r = 0; r < 4; r++) {
        if (t > 47 + r && t < 63 + r) {
          for (let c = 0; c < 3; c++) {
            const kx = 64 + c * 16, ky = Math.round(109 + r * 8.5);
            for (let i = -3; i <= 3; i++) plot(kx + i, ky, WHITE);
          }
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return flipphone_mono;
},
function(){
const simcard_mono = (() => {
  // SIMカード　12fps・66コマ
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
  function sdRBox(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r;
    const qy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  // White SIM card with diagonal chamfered upper-right corner!
  const cardPts = [[34, 18], [94, 18], [126, 50], [126, 138], [122, 142], [38, 142], [34, 138]];
  const base = new Uint8Array(size * size);
  const chipMask = new Uint8Array(size * size);

  for (let y = 14; y < 146; y++) {
    for (let x = 28; x < 132; x++) {
      const d = polyDist(x, y, cardPts);
      if (d < 0) continue;
      const idx = y * size + x;
      if (d < 2.8) { base[idx] = 2; continue; }

      // Large centered gold contact chip pad with classic rounded groove dividers!
      const dc = sdRBox(x, y, 80, 88, 34, 38, 8.0);
      if (dc <= 0) {
        if (dc > -2.6) { base[idx] = 2; continue; }
        // Grooves splitting chip into 6 classic contact pads + central octagonal hub
        const gH1 = Math.abs(y - 72) < 1.5;
        const gH2 = Math.abs(y - 104) < 1.5;
        const gV1 = Math.abs(x - 67) < 1.5 && (y < 72 || y > 104 || Math.abs(y - 88) > 10);
        const gV2 = Math.abs(x - 93) < 1.5 && (y < 72 || y > 104 || Math.abs(y - 88) > 10);
        const hub = Math.abs(sdRBox(x, y, 80, 88, 13, 16, 4.5)) < 1.6;
        if (gH1 || gH2 || gV1 || gV2 || hub) {
          base[idx] = 2;
          continue;
        }
        chipMask[idx] = 1;
        // Metallic gold pad engraved gradient (bright upper-left -> rich shaded lower-right)
        const u = (x - 46) / 68, v = (y - 50) / 76;
        let dens = 2.0 + u * 4.2 + v * 3.8;
        // Crisp horizontal metallic brush texture lines
        if (y % 4 === 0 && dens > 2.5) dens += 1.6;
        base[idx] = tone(x, y, clamp(dens, 0.2, 11.8));
        continue;
      }

      // Crisp clean white plastic card body with faint lower/right bevel shade
      let dens = 0.0;
      if (x > 118 || y > 134) dens = 3.2;
      else if (x > 108 && y < 44) dens = 1.6;
      base[idx] = tone(x, y, dens);
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE); }
  }

  return function(frame = 0) {
    const t = frame % 66;
    const sweepX = t * 2.5 - 10;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      if (!v) { data[i] = 0; continue; }
      if (chipMask[i]) {
        const x = i % size, y = (i / size) | 0;
        const d = x + y * 0.5 - sweepX;
        if (d >= 0 && d <= 10) {
          data[i] = d > 7 ? (bayer[y & 3][x & 3] < 6 ? BLACK : WHITE) : WHITE;
          continue;
        }
      }
      data[i] = v === 2 ? BLACK : WHITE;
    }
    if (t >= 26 && t <= 36) {
      const r = Math.round(6 * pulse(t, 25, 30, 32, 37));
      if (r >= 2) sparkle(62, 66, r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return simcard_mono;
},
function(){
const rammodule_mono = (() => {
  // メモリーモジュール　12fps・60コマ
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
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  const base = new Uint8Array(size * size);
  const x0 = 16, x1 = 144, y0 = 49, y1 = 111;

  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      // Side semicircular clip notches + bottom key notch!
      const nL = Math.hypot(x - x0, y - 74) < 5.2;
      const nR = Math.hypot(x - x1, y - 74) < 5.2;
      const nKey = x >= 68 && x <= 73 && y >= 100;
      if (nL || nR || nKey) continue;

      const idx = y * size + x;
      const edge = x <= x0 + 2 || x >= x1 - 2 || y <= y0 + 2 || y >= y1 - 2 ||
                   (Math.hypot(x - x0, y - 74) < 7.4) || (Math.hypot(x - x1, y - 74) < 7.4) ||
                   (x >= 66 && x <= 75 && y >= 98 && (x <= 68 || x >= 73 || y <= 100));
      if (edge) { base[idx] = 2; continue; }

      // Bottom edge connector gold contact fingers!
      if (y >= 98) {
        const finger = (x - 20) % 4;
        if (finger < 1.2) base[idx] = 2;
        else base[idx] = tone(x, y, y > 106 ? 6.5 : 2.2);
        continue;
      }

      // Row of 6 dark rectangular DRAM memory chips with top white specular bevels & silver pins!
      let hitChip = false;
      for (let c = 0; c < 6; c++) {
        const cx0 = 24 + c * 19, cx1 = cx0 + 15;
        if (x >= cx0 && x <= cx1 && y >= 62 && y <= 88) {
          hitChip = true;
          if (y <= 64 || y >= 86) {
            // Tiny rows of silver IC solder pins along top & bottom edges of chip!
            base[idx] = ((x - cx0) % 3 === 0) ? 1 : 2;
          } else if (x === cx0 || x === cx1 || y === 65 || y === 85) {
            base[idx] = 2;
          } else if (y === 67 && x > cx0 + 1 && x < cx1 - 2) {
            base[idx] = 1; // crisp white chip top highlight
          } else if (y === 74 && x > cx0 + 3 && x < cx1 - 3) {
            base[idx] = 1; // engraved blank chip band line
          } else {
            base[idx] = tone(x, y, x < cx0 + 5 ? 9.8 : 13.6);
          }
          break;
        }
      }
      if (hitChip) continue;

      // Upper & lower PCB green fiberglass background + crisp engraved circuit traces!
      const traceH = (y === 56 || y === 93) && x > 22 && x < 138;
      const traceV = (y > 88 && y < 98) && (((x - 22) % 6) === 0);
      if (traceH || traceV) { base[idx] = 1; continue; }
      base[idx] = tone(x, y, y > 90 ? 8.6 : 6.4);
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  return function(frame = 0) {
    const t = frame % 60;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Traveling light sweep crossing gold connector fingers left-to-right!
    const sx = 12 + Math.round(t * 2.4);
    for (let x = 20; x < 140; x++) {
      if (x >= 66 && x <= 75) continue;
      if (Math.abs(x - sx) > 7 || (x - 20) % 4 === 0) continue;
      for (let y = 99; y <= 108; y++) plot(x, y, WHITE);
    }
    // Tiny white signal blips climbing PCB traces up toward DRAM chips!
    for (let j = 0; j < 6; j++) {
      const k = t - 8 - j * 6;
      if (k < 0 || k > 9) continue;
      const px = 31 + j * 19;
      const py = 97 - k;
      for (let i = -1; i <= 2; i++) { plot(px + i, py, WHITE); plot(px + i, py - 1, WHITE); }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return rammodule_mono;
},
function(){
const motherboard_mono = (() => {
  // マザーボード　12fps・54コマ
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
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  const base = new Uint8Array(size * size);
  function drawRect(x0, y0, x1, y1, fn, bw = 2) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const e = x < x0 + bw || x > x1 - bw || y < y0 + bw || y > y1 - bw;
        base[y * size + x] = e ? 2 : fn(x, y);
      }
    }
  }

  // Main PCB square dark teal circuit board
  drawRect(24, 20, 138, 138, (x, y) => {
    // Crisp engraved geometric PCB bus traces!
    const hLine = (y === 44 || y === 84 || y === 120) && x > 32 && x < 130;
    const vLine = (x === 58 || x === 104 || x === 126) && y > 28 && y < 130;
    if (hLine || vLine) return 1;
    // Mounting screw holes in 4 corners
    for (const [hx, hy] of [[31, 27], [131, 27], [31, 131], [131, 131]]) {
      const dh = Math.hypot(x - hx, y - hy);
      if (dh < 4.5) return dh < 2.2 ? 0 : 1;
    }
    return tone(x, y, (x > 96 || y > 96) ? 10.6 : 8.2);
  }, 3);

  // Stacked metallic silver rear I/O shield blocks protruding left edge!
  for (const [iy0, iy1] of [[32, 50], [56, 76], [82, 100], [106, 124]]) {
    drawRect(18, iy0, 38, iy1, (x, y) => {
      if (y === iy0 + 3) return 1;
      if (x > 26 && x < 34 && y > iy0 + 5 && y < iy1 - 5) return 2;
      return tone(x, y, x < 24 ? 1.6 : 6.2);
    }, 2);
  }

  // Prominent silver square CPU socket upper-center!
  drawRect(50, 36, 98, 84, (x, y) => {
    // Inner dark recessed contact grid cavity
    if (x >= 57 && x <= 91 && y >= 43 && y <= 77) {
      if (x === 57 || x === 91 || y === 43 || y === 77) return 2;
      return tone(x, y, ((x + y) % 4 === 0) ? 11.2 : 3.4);
    }
    // Diagonal corner marker triangle bottom-right
    if (x > 84 && y > 70 && (x - 84 + y - 70) > 10) return 2;
    return tone(x, y, (x < 64 || y < 44) ? 0.6 : 4.2);
  }, 2);

  // 4 Vertical RAM DIMM slots on right side
  for (let i = 0; i < 4; i++) {
    const sx = 104 + i * 7;
    drawRect(sx, 34, sx + 5, 86, (x, y) => {
      if (y < 40 || y > 80) return 1; // white locking clips!
      return (x === sx + 2) ? 2 : tone(x, y, 5.2);
    }, 1);
  }

  // 3 Horizontal PCIe expansion slots lower-center
  for (let i = 0; i < 3; i++) {
    const sy = 96 + i * 11;
    drawRect(44, sy, 102, sy + 7, (x, y) => {
      if (y === sy + 3 && x > 47 && x < 99 && x !== 62) return 2;
      return tone(x, y, y < sy + 3 ? 1.0 : 5.8);
    }, 1);
  }

  // Round shiny CR2032 coin-cell battery bottom-right!
  for (let y = 102; y <= 130; y++) {
    for (let x = 108; x <= 134; x++) {
      const d = Math.hypot(x - 121, y - 116);
      if (d > 12.2) continue;
      base[y * size + x] = d > 9.8 ? 2 : tone(x, y, (x < 118 && y < 114) ? 0.0 : 3.2 + (x - 114) * 0.35);
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  return function(frame = 0) {
    const t = frame % 54;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Power indicator LED blinking crisp bright dot
    if (t > 3 && t < 47) {
      for (let j = -3; j <= 3; j++) {
        for (let i = -3; i <= 3; i++) {
          if (i * i + j * j <= 9) plot(45 + i, 87 + j, i * i + j * j <= 4 ? WHITE : BLACK);
        }
      }
    }

    // Live data pulses racing along circuit buses around CPU socket!
    for (let i = 0; i < 4; i++) {
      const k = t - 6 - i * 5;
      if (k < 0 || k >= 24) continue;
      const px = Math.round(58 + k * 2.2);
      const py = 84;
      if (px < 126) {
        for (let w = 0; w < 5; w++) { plot(px + w, py - 1, WHITE); plot(px + w, py, WHITE); plot(px + w, py + 1, WHITE); }
      }
    }
    if (t > 24 && t < 40) {
      for (let j = -2; j <= 2; j++) {
        for (let i = -2; i <= 2; i++) plot(107 + i, 120 + j, WHITE);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return motherboard_mono;
},
function(){
const networkswitch_mono = (() => {
  // スイッチングハブ　12fps・48コマ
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

  // 3/4 oblique metal network switch box: light top, dark blue front faceplate w/ 5 RJ45 ports, vented right side
  const topPts = [[18, 70], [44, 48], [142, 48], [118, 70]];
  const frontPts = [[18, 70], [118, 70], [118, 114], [18, 114]];
  const sidePts = [[118, 70], [142, 48], [142, 92], [118, 114]];
  const base = new Uint8Array(size * size);

  for (let y = 44; y < 120; y++) {
    for (let x = 14; x < 146; x++) {
      const dT = polyDist(x, y, topPts);
      const dF = polyDist(x, y, frontPts);
      const dS = polyDist(x, y, sidePts);
      const idx = y * size + x;

      if (dT >= 0) {
        if (dT < 2.6) { base[idx] = 2; continue; }
        // Clean brushed pale metal top panel
        const brush = ((x + y) % 9 === 0) ? 1.0 : 0.0;
        base[idx] = tone(x, y, (dT < 5.5 && y < 56) ? 0.0 : 0.8 + brush);
      } else if (dF >= 0) {
        if (dF < 2.6) { base[idx] = 2; continue; }
        // Row of 5 square RJ45 LAN ports across front face!
        let hitPort = false;
        for (let p = 0; p < 5; p++) {
          const px0 = 25 + p * 18, px1 = px0 + 13;
          const py0 = 84, py1 = 104;
          if (x >= px0 && x <= px1 && y >= py0 && y <= py1) {
            hitPort = true;
            if (x === px0 || x === px1 || y === py0 || y === py1) base[idx] = 1; // crisp bezel highlight
            else if (y < py0 + 4) {
              // Tiny row of golden metal contact pins at top inside socket!
              base[idx] = ((x - px0) % 2 === 0) ? 1 : 2;
            } else if (y > py1 - 4 && (x < px0 + 4 || x > px1 - 4)) {
              base[idx] = tone(x, y, 10.5);
            } else {
              base[idx] = 2; // dark hollow RJ45 jack cavity
            }
            break;
          }
          // Twin recessed LED sockets above each port
          if (y >= 75 && y <= 80 && ((x >= px0 + 1 && x <= px0 + 5) || (x >= px0 + 8 && x <= px0 + 12))) {
            hitPort = true;
            base[idx] = 2;
            break;
          }
        }
        if (hitPort) continue;
        // Front blue faceplate rich mid-tone engraved finish
        base[idx] = tone(x, y, y > 106 ? 10.5 : (y < 74 ? 4.2 : 7.6));
      } else if (dS >= 0) {
        if (dS < 2.6) { base[idx] = 2; continue; }
        // Shaded right panel with diagonal ventilation louver slots!
        const u = (x - 118) / 24;
        const sy = y + u * 22;
        const vent = x > 123 && x < 137 && sy > 78 && sy < 104 && ((x - 123) % 4 < 2);
        base[idx] = vent ? 2 : tone(x, y, 10.6 + u * 1.4);
      }
    }
  }
  // Tiny rubber feet nubs beneath front corners
  for (const fx of [26, 108]) {
    for (let y = 114; y <= 118; y++) {
      for (let x = fx; x <= fx + 10; x++) base[y * size + x] = 2;
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  return function(frame = 0) {
    const t = frame % 48;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    // Independent blinking LEDs (white bright glow) above each of the 5 LAN ports!
    for (let p = 0; p < 5; p++) {
      const px0 = 25 + p * 18;
      const k = (t * (p + 1) + p * 9) % 48;
      if (k < 30) {
        for (let y = 76; y <= 79; y++) for (let x = px0 + 2; x <= px0 + 4; x++) plot(x, y, WHITE);
      }
      if (k >= 16 && k < 40) {
        for (let y = 76; y <= 79; y++) for (let x = px0 + 9; x <= px0 + 11; x++) plot(x, y, WHITE);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return networkswitch_mono;
},
function(){
const poweradapter_mono = (() => {
  // ACアダプター　12fps・60コマ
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
  function sdRBox(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r;
    const qy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  const base = new Uint8Array(size * size);
  // Twin gleaming silver power plug prongs protruding cleanly upward
  for (const px of [44, 72]) {
    for (let y = 18; y <= 50; y++) {
      for (let x = px - 6; x <= px + 6; x++) {
        const tip = y < 22 && Math.abs(x - px) > 3 + (y - 18);
        if (tip) continue;
        const edge = x <= px - 4 || x >= px + 4 || y <= 20;
        const hole = Math.hypot(x - px, y - 28) < 2.2;
        if (edge || hole) base[y * size + x] = 2;
        else base[y * size + x] = tone(x, y, x < px ? 0.6 : 4.5);
      }
    }
  }
  // Rounded compact black AC power brick housing + strain relief collar bottom
  for (let y = 44; y < 126; y++) {
    for (let x = 22; x < 98; x++) {
      const box = sdRBox(x, y, 58, 82, 34, 34, 11.5);
      const collar = sdRBox(x, y, 58, 118, 9.0, 6.5, 2.5);
      const d = Math.min(box, collar);
      if (d > 0) continue;
      const idx = y * size + x;
      if (d > -2.8) { base[idx] = 2; continue; }
      if (collar <= 0 && box > -1.0) {
        base[idx] = ((y - 114) % 4 < 2) ? 2 : tone(x, y, x < 58 ? 4.2 : 10.5);
        continue;
      }
      // Subtle molded center bevel seam + dark indicator recess
      const led = sdRBox(x, y, 48, 66, 6.2, 3.0, 1.2);
      if (led <= 0) { base[idx] = 2; continue; }
      const bevel = Math.abs(x - 58) < 1.2 && y > 54 && y < 108;
      if (bevel) { base[idx] = tone(x, y, 13.8); continue; }
      // Rich matte black brick with crisp sunlit left specular rim!
      let dens = x < 34 ? 4.8 : (x < 46 ? 8.2 : 11.8);
      if (y < 54 && x < 72) dens = Math.min(dens, 3.8);
      if (y > 106) dens = 13.6;
      base[idx] = tone(x, y, dens);
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function disk(cx, cy, r, c) {
    for (let j = -r; j <= r; j++) {
      for (let i = -r; i <= r; i++) {
        if (i * i + j * j <= r * r + 0.4) plot(cx + i, cy + j, c);
      }
    }
  }
  function drawTip(tx, ty) {
    // DC barrel plug metal pin pointing up
    for (let y = ty - 26; y <= ty - 11; y++) {
      for (let x = tx - 4; x <= tx + 4; x++) {
        const edge = x <= tx - 3 || x >= tx + 3 || y <= ty - 25;
        plot(x, y, edge ? BLACK : (x < tx ? WHITE : (bayer[y & 3][x & 3] < 5 ? BLACK : WHITE)));
      }
    }
    // Ribbed black molded barrel grip
    for (let y = ty - 11; y <= ty + 16; y++) {
      for (let x = tx - 8; x <= tx + 8; x++) {
        const edge = x <= tx - 6 || x >= tx + 6 || y <= ty - 9 || y >= ty + 14;
        const rib = y > ty - 4 && y < ty + 8 && ((y - ty) % 5 === 0);
        if (edge || rib) plot(x, y, BLACK);
        else plot(x, y, bayer[y & 3][x & 3] < (x < tx - 1 ? 5.2 : 11.4) ? BLACK : WHITE);
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 60;
    const a = t * Math.PI / 30;
    const dx = Math.round(5.0 * Math.sin(a));
    const dy = Math.round(3.0 * Math.cos(a));

    data.fill(0);
    // Curved flexible power cord arching bottom-left -> right -> up to barrel tip
    const ex = 126 + dx, ey = 74 + dy;
    const steps = 64;
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const px = Math.round(58 + (ex - 58) * (1 - Math.cos(u * Math.PI)) * 0.5);
        const py = Math.round(122 + 22 * Math.sin(u * Math.PI) + (ey - 122) * u + Math.sin(a) * Math.sin(Math.PI * 2 * u) * 2.5);
        if (pass === 0) disk(px, py, 4, BLACK);
        else disk(px, py - 1, 1, WHITE); // crisp shiny highlight ribbon running along cord!
      }
    }

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      if (v) data[i] = v === 2 ? BLACK : WHITE;
    }
    drawTip(ex, ey);
    // Glowing power indicator LED dot on charger face
    if (t > 8 && t < 49) {
      for (let y = 64; y <= 68; y++) for (let x = 44; x <= 52; x++) plot(x, y, WHITE);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return poweradapter_mono;
},
function(){
const wirelesscharger_mono = (() => {
  // ワイヤレス充電器　12fps・48コマ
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

  // Bold centered charging lightning bolt polygon
  const boltPts = [[86, 48], [62, 74], [79, 74], [73, 98], [98, 69], [81, 69]];
  const cx = 80, topCY = 74, sideCY = 92;
  const base = new Uint8Array(size * size);
  const boltMask = new Uint8Array(size * size);

  for (let y = 32; y < 138; y++) {
    for (let x = 14; x < 146; x++) {
      const rTop = Math.hypot((x - cx) / 62, (y - topCY) / 36);
      const rBot = Math.hypot((x - cx) / 62, (y - sideCY) / 36);
      const idx = y * size + x;
      if (rTop <= 1.0) {
        if (rTop > 0.945) { base[idx] = 2; continue; }
        // Concentric fine alignment ring near rim
        if (Math.abs(rTop - 0.86) < 0.022) { base[idx] = tone(x, y, 4.2); continue; }
        const db = polyDist(x, y, boltPts);
        if (db >= 0) {
          boltMask[idx] = 1;
          base[idx] = db < 2.2 ? 2 : tone(x, y, 3.2);
          continue;
        }
        base[idx] = tone(x, y, y > 96 ? 1.8 : 0.0);
      } else if (rBot <= 1.0 && y > topCY - 1) {
        if (rBot > 0.945 || Math.abs(rTop - 1.0) < 0.04) { base[idx] = 2; continue; }
        // Dark navy cylindrical base edge ring
        const nx = (x - cx) / 62;
        base[idx] = tone(x, y, 10.6 + nx * 2.4 + (y > 118 ? 2.0 : 0));
      }
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  return function(frame = 0) {
    const t = frame % 48;
    const active = t >= 18 && t < 40;
    const run = t * Math.PI / 24;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      if (!v) { data[i] = 0; continue; }
      if (active && boltMask[i]) {
        const x = i % size, y = (i / size) | 0;
        const db = polyDist(x, y, boltPts);
        // Active illuminated glowing bolt: bold thick black frame + gleaming white core!
        data[i] = db < 3.0 ? BLACK : WHITE;
        continue;
      }
      data[i] = v === 2 ? BLACK : WHITE;
    }

    // Traveling glowing light ring sweeping around bezel circumference!
    for (let i = 0; i < 36; i++) {
      const ang = run - i * 0.055;
      const rear = Math.sin(ang) < 0;
      const x = Math.round(cx + 59 * Math.cos(ang));
      const y = Math.round((rear ? 73 : 81) + (rear ? 34 : 36.5) * Math.sin(ang));
      const w = i < 12 ? 3 : i < 26 ? 2 : 1;
      for (let j = -1; j <= 1; j++) {
        for (let k = -w; k <= w; k++) plot(x + k, y + j, WHITE);
      }
    }
    // Status LED pulse along front center edge when active!
    if (t >= 19 && t < 43) {
      for (let y = 114; y <= 118; y++) for (let x = 72; x <= 88; x++) plot(x, y, WHITE);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return wirelesscharger_mono;
},
function(){
const flatbedscanner_mono = (() => {
  // スキャナー　12fps・72コマ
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

  // Raised open scanner lid + white oblique scanner body + glass scan bed
  const lidPts = [[44, 24], [134, 24], [132, 74], [42, 74]];
  const foamPts = [[52, 32], [124, 32], [123, 66], [51, 66]];
  const topPts = [[18, 108], [42, 74], [132, 74], [116, 108]];
  const glassPts = [[30, 103], [49, 80], [120, 80], [107, 103]];
  const frontPts = [[18, 108], [116, 108], [116, 128], [18, 128]];
  const sidePts = [[116, 108], [132, 74], [132, 94], [116, 128]];
  const base = new Uint8Array(size * size);

  for (let y = 20; y < 134; y++) {
    for (let x = 14; x < 138; x++) {
      const dLid = polyDist(x, y, lidPts);
      const dTop = polyDist(x, y, topPts);
      const dF = polyDist(x, y, frontPts);
      const dS = polyDist(x, y, sidePts);
      const idx = y * size + x;

      if (dLid >= 0) {
        if (dLid < 2.6) { base[idx] = 2; continue; }
        const df = polyDist(x, y, foamPts);
        if (df >= 0) {
          if (df < 1.8) { base[idx] = tone(x, y, 5.8); continue; }
          // Clean foam pad inside open lid with subtle diagonal light sheen
          const diag = (x - 52) + (y - 32) < 42;
          base[idx] = tone(x, y, diag ? 0.0 : 1.8);
          continue;
        }
        // Two hinge blocks at bottom edge of lid
        if (y > 68 && ((x > 52 && x < 70) || (x > 104 && x < 122))) {
          base[idx] = tone(x, y, 10.6);
          continue;
        }
        base[idx] = tone(x, y, 2.8);
      } else if (dTop >= 0) {
        if (dTop < 2.6) { base[idx] = 2; continue; }
        const dg = polyDist(x, y, glassPts);
        if (dg >= 0) {
          if (dg < 2.2) { base[idx] = 2; continue; }
          // Dark tinted glass platen surface with diagonal specular reflections
          const ref = Math.abs((x - 72) + (y - 90) * 1.4) < 8 || Math.abs((x - 95) + (y - 90) * 1.4) < 4;
          base[idx] = tone(x, y, ref ? 3.0 : 8.6);
          continue;
        }
        base[idx] = tone(x, y, 0.8);
      } else if (dF >= 0) {
        if (dF < 2.6) { base[idx] = 2; continue; }
        // Small button bar & LED slot on front bezel left
        if (x >= 28 && x <= 56 && y >= 115 && y <= 122) {
          const bEdge = x === 28 || x === 56 || y === 115 || y === 122;
          base[idx] = bEdge ? 2 : tone(x, y, x < 46 ? 6.2 : 11.2);
          continue;
        }
        base[idx] = tone(x, y, y > 122 ? 5.2 : 1.4);
      } else if (dS >= 0) {
        base[idx] = dS < 2.6 ? 2 : tone(x, y, 8.8);
      }
    }
  }
  // Tiny front feet
  for (const fx of [24, 102]) {
    for (let y = 128; y <= 132; y++) for (let x = fx; x <= fx + 10; x++) base[y * size + x] = 2;
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  return function(frame = 0) {
    const t = frame % 72;
    const run = pulse(t, 6, 39, 43, 63);
    const barY = Math.round(82 + run * 19);

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Sweeping bright horizontal scan lamp bar gliding forward under glass platen!
    if (t >= 5 && t < 65) {
      const u = (barY - 80) / 23;
      const lx0 = Math.round(49 - u * 18) + 2;
      const lx1 = Math.round(120 - u * 13) - 2;
      for (let x = lx0; x <= lx1; x++) {
        plot(x, barY - 2, BLACK);
        plot(x, barY - 1, WHITE);
        plot(x, barY, WHITE);
        plot(x, barY + 1, WHITE);
        plot(x, barY + 2, BLACK);
      }
      if (t % 10 < 6) {
        for (let y = 117; y <= 120; y++) for (let x = 48; x <= 54; x++) plot(x, y, WHITE);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return flatbedscanner_mono;
},
function(){
const filamentprinter_mono = (() => {
  // 3Dプリンター　12fps・64コマ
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
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  const base = new Uint8Array(size * size);
  function drawRect(x0, y0, x1, y1, fn, bw = 2) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const e = x < x0 + bw || x > x1 - bw || y < y0 + bw || y > y1 - bw;
        base[y * size + x] = e ? 2 : fn(x, y);
      }
    }
  }

  // Left & right vertical aluminum portal gantry pillars
  drawRect(24, 44, 38, 128, (x, y) => tone(x, y, x < 30 ? 4.2 : 10.6));
  drawRect(122, 44, 136, 128, (x, y) => tone(x, y, x < 128 ? 5.2 : 11.4));
  // Top gantry crossbar with orange corner brackets
  drawRect(22, 36, 138, 50, (x, y) => {
    const corner = x < 42 || x > 118;
    return tone(x, y, corner ? (y < 43 ? 2.2 : 5.8) : 10.8);
  });
  // Mid-height twin steel X-axis rail rods guiding print head carriage!
  drawRect(36, 62, 124, 72, (x, y) => tone(x, y, y < 66 ? 0.6 : 9.2));
  // Lower heavy base electronics box + tiny LCD display & rotary dial!
  drawRect(22, 118, 138, 140, (x, y) => {
    if (x >= 34 && x <= 68 && y >= 123 && y <= 135) {
      if (x === 34 || x === 68 || y === 123 || y === 135) return 2;
      return tone(x, y, (y === 127 && x > 38 && x < 62) ? 1.5 : 10.2);
    }
    const dial = Math.hypot(x - 84, y - 129);
    if (dial < 5.5) return dial > 3.6 ? 2 : tone(x, y, x < 84 ? 1.2 : 7.5);
    return tone(x, y, y < 123 ? 3.2 : 9.8);
  });
  // Two stubby corner feet
  drawRect(26, 140, 42, 144, () => 2, 1);
  drawRect(118, 140, 134, 144, () => 2, 1);

  // Filament spool sprite (rotates top-left!)
  const spS = 38;
  const spBuf = new Uint8Array(spS * spS);
  const sc = spS / 2;
  for (let j = 0; j < spS; j++) {
    for (let i = 0; i < spS; i++) {
      const dx = i - sc, dy = j - sc;
      const d = Math.hypot(dx, dy);
      if (d > 17.5 || d < 4.5) continue;
      if (d > 15.2 || d < 6.8) { spBuf[j * spS + i] = 2; continue; }
      const ang = Math.atan2(dy, dx);
      // Radial spool flange cutouts so rotation is super clear!
      const hole = d > 8.5 && d < 13.5 && Math.abs(Math.sin(ang * 2)) < 0.35;
      if (hole) continue;
      spBuf[j * spS + i] = tone(i, j, d > 11.5 ? 5.2 : 1.8);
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
        for (let k = -r; k <= r; k++) if (k * k + j * j <= r * r + 0.4) plot(px + k, py + j, c);
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 64;
    const a = t * Math.PI / 32;
    const headX = Math.round(80 - 26 * Math.cos(2 * a));
    const bedY = Math.round(100 + 10 * pulse(t, 5, 39, 44, 61));

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Build plate bed & twin vertical support rods descending smoothly
    for (const rx of [54, 106]) {
      for (let y = bedY + 8; y < 118; y++) {
        plot(rx - 2, y, BLACK); plot(rx - 1, y, WHITE); plot(rx, y, WHITE); plot(rx + 1, y, BLACK);
      }
    }
    for (let y = bedY; y <= bedY + 8; y++) {
      for (let x = 44; x <= 116; x++) {
        const edge = y <= bedY + 1 || y >= bedY + 7 || x <= 46 || x >= 114;
        plot(x, y, edge ? BLACK : (y < bedY + 4 ? WHITE : (bayer[y & 3][x & 3] < 6.5 ? BLACK : WHITE)));
      }
    }

    // Curved filament strand running from spool down to print head!
    thickLine(50, 22, headX, 58, 2, BLACK);
    thickLine(50, 22, headX, 58, 0, WHITE);

    // Rotating filament spool top-left
    const c = Math.cos(a * 0.5), s = Math.sin(a * 0.5);
    for (let j = -19; j <= 19; j++) {
      for (let i = -19; i <= 19; i++) {
        const si = Math.round(c * i + s * j + sc);
        const sj = Math.round(-s * i + c * j + sc);
        if (si < 0 || si >= spS || sj < 0 || sj >= spS) continue;
        const v = spBuf[sj * spS + si];
        if (v) plot(48 + i, 33 + j, v === 2 ? BLACK : WHITE);
      }
    }

    // Sliding extruder print head carriage + pointed nozzle tip!
    for (let y = 55; y <= 82; y++) {
      for (let x = headX - 13; x <= headX + 13; x++) {
        const edge = x <= headX - 11 || x >= headX + 11 || y <= 57 || y >= 80;
        const fan = Math.hypot(x - headX, y - 69);
        if (edge) plot(x, y, BLACK);
        else if (fan < 7.5) {
          plot(x, y, (fan > 5.8 || fan < 2.2) ? BLACK : (bayer[y & 3][x & 3] < 8 ? BLACK : WHITE));
        } else {
          plot(x, y, bayer[y & 3][x & 3] < (x < headX ? 2.4 : 6.2) ? BLACK : WHITE);
        }
      }
    }
    // Conical hot-end nozzle pointing down toward build plate
    for (let h = 0; h < 10; h++) {
      const hw = Math.max(1, 6 - Math.floor(h * 0.6));
      for (let i = -hw; i <= hw; i++) {
        plot(headX + i, 82 + h, (Math.abs(i) === hw || h > 7) ? BLACK : (i < 0 ? WHITE : (bayer[h & 3][(headX + i) & 3] < 6 ? BLACK : WHITE)));
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return filamentprinter_mono;
}
]);
