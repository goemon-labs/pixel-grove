window.pixelBatch("2041-mono",[
function(){
const shredder_mono = (() => {
  // シュレッダー　12fps・72コマ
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
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  const base = new Uint8Array(size * size);
  for (let y = 48; y < 146; y++) {
    for (let x = 28; x < 132; x++) {
      const top = sdRBox(x, y, 80, 62, 47, 14, 7.5);
      const bin = sdRBox(x, y, 80, 106, 43, 36, 5.5);
      const d = Math.min(top, bin);
      if (d > 0) continue;
      const idx = y * size + x;
      if (d > -2.8) { base[idx] = 2; continue; }

      if (y < 76) {
        // Silver-rimmed rounded top feed head housing
        if (x >= 44 && x <= 116 && y >= 55 && y <= 63) {
          // Dark narrow paper feed slot opening!
          base[idx] = 2;
          continue;
        }
        // Status LED housing on upper-right bezel
        if (x >= 106 && x <= 116 && y >= 67 && y <= 72) {
          base[idx] = 2;
          continue;
        }
        if (y > 72) { base[idx] = 2; continue; }
        base[idx] = tone(x, y, y < 56 ? 0.6 : (y < 68 ? 2.8 : 5.4));
      } else {
        // Lower dark navy shredder waste bin with recessed vertical viewing pane!
        const win = sdRBox(x, y, 80, 106, 17, 23, 3.5);
        if (win <= 0) {
          if (win > -2.4) { base[idx] = 2; continue; }
          // Dark tinted acrylic viewing pane with diagonal gleam reflection
          const ref = Math.abs((x - 74) + (y - 102) * 0.7) < 5;
          base[idx] = tone(x, y, ref ? 7.8 : 11.4);
          continue;
        }
        // Shaded vertical cabinet contour (light left corner highlight -> dark right)
        let dens = x < 46 ? 4.8 : (x > 110 ? 12.6 : 9.4);
        if (y < 82) dens += 2.6;
        if (y > 134) dens += 1.8;
        base[idx] = tone(x, y, dens);
      }
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  return function(frame = 0) {
    const t = frame % 72;
    const cut = pulse(t, 4, 40, 48, 49);
    const drop = Math.round(46 * cut);

    data.fill(0);
    // Render base machine first
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      if (v) data[i] = v === 2 ? BLACK : WHITE;
    }

    // Blank white sheet feeding downward into the dark feed slot!
    if (t < 41 || t >= 50) {
      const yBot = t < 41 ? (60 + drop > 60 ? 60 : 58) : 58;
      const yTop = t < 41 ? (16 + drop) : Math.max(16, Math.round(62 - (t - 50) * 2.1));
      if (yTop < 58) {
        for (let y = Math.max(16, yTop); y <= 59; y++) {
          for (let x = 50; x <= 110; x++) {
            const edge = x <= 52 || x >= 108 || y <= Math.max(16, yTop) + 2;
            if (edge) plot(x, y, BLACK);
            else {
              // Subtle faint paper shade band (blank sheet, no text!)
              const crease = Math.abs((x - 78) + (y - 38) * 0.5) < 5;
              plot(x, y, crease ? (bayer[y & 3][x & 3] < 2.2 ? BLACK : WHITE) : WHITE);
            }
          }
        }
      }
    }
    // Redraw crisp front silver lip over bottom edge of paper entering slot!
    for (let y = 60; y <= 65; y++) {
      for (let x = 44; x <= 116; x++) {
        plot(x, y, y <= 62 ? BLACK : WHITE);
      }
    }
    // Glowing indicator LED while shredding
    if (t >= 5 && t < 48) {
      for (let y = 68; y <= 71; y++) for (let x = 107; x <= 115; x++) plot(x, y, WHITE);
    }
    // Narrow shredded paper strips drifting downward inside transparent inspection pane!
    if (t > 10 && t < 57) {
      for (let i = 0; i < 6; i++) {
        const n = (t - 11 + 3 * i) % 34;
        const sx = 66 + i * 5 + Math.round(Math.sin(n * 0.4 + i) * 1.5);
        const sy = 86 + n;
        for (let j = 0; j < 11; j++) {
          const py = sy - j;
          if (py >= 86 && py <= 125) {
            plot(sx, py, WHITE);
            plot(sx + 1, py, WHITE);
            plot(sx + 2, py, i % 2 ? WHITE : BLACK);
          }
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return shredder_mono;
},
function(){
const cashregister_mono = (() => {
  // レジスター　12fps・60コマ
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
  function drawRect(x0, y0, x1, y1, fn, bw = 2) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const e = x < x0 + bw || x > x1 - bw || y < y0 + bw || y > y1 - bw;
        base[y * size + x] = e ? 2 : fn(x, y);
      }
    }
  }

  // Blank paper receipt tape peeking from left printer slot
  drawRect(24, 42, 62, 74, (x, y) => tone(x, y, x > 56 ? 3.2 : 0.0), 2);
  // Display pole neck
  drawRect(88, 52, 102, 74, (x, y) => tone(x, y, x < 94 ? 3.5 : 10.5), 2);
  // Raised black-framed green display screen monitor!
  drawRect(68, 22, 126, 54, (x, y) => {
    if (x >= 74 && x <= 120 && y >= 28 && y <= 48) {
      if (x === 74 || x === 120 || y === 28 || y === 48) return 2;
      return tone(x, y, y < 35 ? 10.6 : 12.8);
    }
    return tone(x, y, y < 27 ? 2.2 : 9.8);
  }, 3);

  // Slanted white main register chassis body holding grid of tactile keys!
  const deckPts = [[22, 68], [134, 68], [140, 100], [16, 100]];
  for (let y = 66; y <= 102; y++) {
    for (let x = 14; x <= 142; x++) {
      const d = polyDist(x, y, deckPts);
      if (d < 0) continue;
      if (d < 2.6) { base[y * size + x] = 2; continue; }
      // 3x6 grid of distinct tactile keys (rightmost bold open/enter keys shaded darker!)
      let hitK = false;
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 6; c++) {
          const kx0 = 28 + c * 17, kx1 = kx0 + 13;
          const ky0 = 73 + r * 8, ky1 = ky0 + 6;
          if (x >= kx0 && x <= kx1 && y >= ky0 && y <= ky1) {
            hitK = true;
            if (x === kx0 || x === kx1 || y === ky0 || y === ky1) base[y * size + x] = 2;
            else {
              const isAction = c >= 4;
              base[y * size + x] = tone(x, y, isAction ? (y < ky0 + 3 ? 4.2 : 9.6) : (y < ky0 + 3 ? 0.0 : 3.6));
            }
            break;
          }
        }
        if (hitK) break;
      }
      if (hitK) continue;
      base[y * size + x] = tone(x, y, 1.4);
    }
  }
  // Lower white base plinth framing sliding cash drawer
  drawRect(18, 99, 138, 122, (x, y) => tone(x, y, y > 116 ? 7.8 : 2.2), 3);

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  return function(frame = 0) {
    const t = frame % 60;
    const press = pulse(t, 4, 7, 10, 13);
    const slide = pulse(t, 11, 25, 39, 52);

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Pressed rightmost top key flashes down briefly!
    if (press > 0.5) {
      for (let y = 89; y <= 95; y++) for (let x = 113; x <= 126; x++) plot(x, y, BLACK);
      for (let y = 91; y <= 94; y++) for (let x = 115; x <= 124; x++) plot(x, y, WHITE);
    }
    // Illuminated readout band inside top green monitor display!
    if (t > 8 && t < 50) {
      for (let y = 34; y <= 42; y++) {
        for (let x = 80; x <= 114; x++) {
          plot(x, y, WHITE);
        }
      }
    }

    // Sliding compartmentalized cash drawer projecting forward below chassis!
    const out = Math.round(slide * 21);
    const dy0 = 104, dy1 = 118 + out;
    // Recessed open compartment tray revealed as drawer slides outward
    if (out > 2) {
      for (let y = 103; y < 103 + out; y++) {
        for (let x = 26; x <= 130; x++) {
          const wall = x <= 28 || x >= 128 || y <= 104 || ((x - 28) % 25 < 3);
          plot(x, y, wall ? (bayer[y & 3][x & 3] < 4 ? BLACK : WHITE) : BLACK);
        }
      }
    }
    // Crisp front face of cash drawer with recessed pull handle lip!
    for (let y = 104 + out; y <= 122 + out; y++) {
      for (let x = 20; x <= 136; x++) {
        const edge = x <= 22 || x >= 134 || y <= 106 + out || y >= 120 + out;
        const handle = x >= 62 && x <= 94 && y >= 110 + out && y <= 116 + out;
        if (edge) plot(x, y, BLACK);
        else if (handle) {
          plot(x, y, y <= 112 + out ? BLACK : (bayer[y & 3][x & 3] < 5 ? BLACK : WHITE));
        } else {
          plot(x, y, bayer[y & 3][x & 3] < (y > 116 + out ? 6.8 : 2.2) ? BLACK : WHITE);
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cashregister_mono;
},
function(){
const tripod_mono = (() => {
  // 三脚　12fps・72コマ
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
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  const base = new Uint8Array(size * size);
  // Pre-bake 3 sleek telescopic tripod legs with locking collars & central yoke
  function paintLeg(ax, ay, bx, by, r1, r2, darkBias) {
    const minX = Math.floor(Math.min(ax, bx) - 12), maxX = Math.ceil(Math.max(ax, bx) + 12);
    const minY = Math.floor(Math.min(ay, by) - 10), maxY = Math.ceil(Math.max(ay, by) + 12);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const d = sdCap(x, y, ax, ay, bx, by, r1, r2);
        if (d > 0) continue;
        const idx = y * size + x;
        if (d > -2.3) { base[idx] = 2; continue; }
        const u = clamp((y - ay) / Math.max(1, by - ay), 0, 1);
        const lock = (u > 0.30 && u < 0.38) || (u > 0.62 && u < 0.70) || u > 0.90;
        if (lock) {
          base[idx] = tone(x, y, u > 0.9 ? 13.0 : 10.6 + (x > (ax + (bx - ax) * u) ? 2.5 : -2.0));
        } else {
          // Metallic silver sheen highlight on left edge of telescopic tube!
          const mx = ax + (bx - ax) * u;
          base[idx] = tone(x, y, (x < mx ? 1.0 : 6.2) + darkBias);
        }
      }
    }
  }
  // Far back center leg (slightly darker & shorter for depth!)
  paintLeg(72, 66, 72, 128, 5.2, 4.2, 4.2);
  // Near left & right splayed silver legs
  paintLeg(64, 64, 30, 138, 6.2, 4.6, 0.0);
  paintLeg(80, 64, 114, 138, 6.2, 4.6, 1.2);

  // Heavy dark collar yoke uniting all 3 legs
  for (let y = 55; y <= 76; y++) {
    for (let x = 52; x <= 92; x++) {
      const edge = x <= 54 || x >= 90 || y <= 57 || y >= 74;
      if (edge) base[y * size + x] = 2;
      else base[y * size + x] = tone(x, y, (y > 60 && y < 65 && x < 72) ? 1.4 : (x < 68 ? 5.2 : 10.6));
    }
  }

  // Pan/tilt head + long diagonal control handle sprite (pivots at 72, 48)
  const hdW = 76, hdH = 52, hdOX = 54, hdOY = 20;
  const hdBuf = new Uint8Array(hdW * hdH);
  for (let j = 0; j < hdH; j++) {
    for (let i = 0; i < hdW; i++) {
      const x = hdOX + i, y = hdOY + j;
      // Camera quick-release mounting plate top
      const plate = x >= 58 && x <= 86 && y >= 24 && y <= 33;
      // Sculpted gimbal neck block
      const block = x >= 61 && x <= 83 && y >= 32 && y <= 50;
      // Long angled black pan-handle grip extending right-down!
      const handle = sdCap(x, y, 80, 44, 124, 64, 3.6, 4.8);
      if (plate) {
        const edge = x <= 60 || x >= 84 || y <= 26 || y >= 31;
        hdBuf[j * hdW + i] = edge ? 2 : tone(x, y, y < 29 ? 0.8 : 7.5);
      } else if (block) {
        const edge = x <= 63 || x >= 81 || y >= 48;
        hdBuf[j * hdW + i] = edge ? 2 : tone(x, y, x < 70 ? 2.6 : 9.8);
      } else if (handle <= 0) {
        const isGrip = x > 102;
        hdBuf[j * hdW + i] = handle > -1.8 ? 2 : tone(x, y, isGrip ? (y > 54 ? 12.6 : 6.2) : 2.8);
      }
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  return function(frame = 0) {
    const t = frame % 72;
    const up = pulse(t, 7, 25, 46, 60);
    const dy = -Math.round(up * 15);
    const tiltAng = -0.27 * pulse(t, 18, 33, 42, 55);

    data.fill(0);
    // Extendable central telescopic steel column!
    for (let y = 46 + dy; y < 58; y++) {
      for (let x = 67; x <= 77; x++) {
        const edge = x <= 68 || x >= 76;
        plot(x, y, edge ? BLACK : (x < 71 ? WHITE : (bayer[y & 3][x & 3] < 6.5 ? BLACK : WHITE)));
      }
    }

    // Main tripod yoke & legs
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      if (v) data[i] = v === 2 ? BLACK : WHITE;
    }

    // Pan/tilt head rotating smoothly atop rising column!
    const c = Math.cos(tiltAng), s = Math.sin(tiltAng);
    const cx = 72, cy = 44;
    for (let y = 6; y < 86; y++) {
      for (let x = 44; x < 142; x++) {
        const dx = x - cx, dy2 = y - (cy + dy);
        const si = Math.round(c * dx + s * dy2 + cx - hdOX);
        const sj = Math.round(-s * dx + c * dy2 + cy - hdOY);
        if (si < 0 || si >= hdW || sj < 0 || sj >= hdH) continue;
        const v = hdBuf[sj * hdW + si];
        if (v) plot(x, y, v === 2 ? BLACK : WHITE);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tripod_mono;
},
function(){
const cameralens_mono = (() => {
  // カメラレンズ　12fps・60コマ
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
  function sdEll(px, py, cx, cy, rx, ry) {
    const u = (px - cx) / rx, v = (py - cy) / ry;
    return (Math.hypot(u, v) - 1) * Math.min(rx, ry);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  // Black DSLR barrel angled right-front: rear silver mount left, ribbed grip ring, red accent stripe!
  const barrelBuf = new Uint8Array(size * size);
  for (let y = 30; y < 130; y++) {
    for (let x = 16; x < 108; x++) {
      const mount = sdEll(x, y, 36, 80, 16, 35);
      const body = (x >= 36 && x <= 96 && y >= 39 && y <= 121) ? Math.max(y - 121, 39 - y) : 999;
      if (mount > 0 && body > 0) continue;
      const idx = y * size + x;
      const isEdge = (body <= 0 && (y <= 41.5 || y >= 118.5)) || (mount <= 0 && mount > -2.6 && x < 36);
      if (isEdge) { barrelBuf[idx] = 2; continue; }

      const ny = (y - 80) / 41;
      // Bright metallic rear camera bayonet mount flange!
      if (x < 40) {
        barrelBuf[idx] = tone(x, y, ny < -0.2 ? 1.2 : 6.2 + ny * 3.5);
        continue;
      }
      // Fine knurled rubber focus/zoom grip ring grooves
      if (x >= 46 && x <= 74) {
        const rib = Math.sin(y * 1.15) > 0.25;
        if (x === 46 || x === 74) { barrelBuf[idx] = 2; continue; }
        barrelBuf[idx] = rib ? 2 : tone(x, y, ny < -0.3 ? 1.8 : 9.2);
        continue;
      }
      // Signature thin red accent ring band (rendered crisp white/hatched against dark barrel!)
      if (x >= 80 && x <= 86) {
        if (x === 80 || x === 86) { barrelBuf[idx] = 2; continue; }
        barrelBuf[idx] = tone(x, y, ny < -0.15 ? 1.2 : (ny > 0.4 ? 9.5 : 5.2));
        continue;
      }
      // Matte black aluminum lens barrel with specular highlight band upper-third
      let dens = 8.4 + Math.abs(ny) * 4.2 + (ny > 0.2 ? 2.4 : 0);
      if (ny > -0.62 && ny < -0.38) dens = 1.6;
      barrelBuf[idx] = tone(x, y, dens);
    }
  }

  // Front circular glass element barrel (extends outward right when zooming!)
  const frontW = 76, frontH = 98, fOX = 66, fOY = 31;
  const fBuf = new Uint8Array(frontW * frontH);
  const fCX = 104, fCY = 80;
  for (let j = 0; j < frontH; j++) {
    for (let i = 0; i < frontW; i++) {
      const x = fOX + i, y = fOY + j;
      const dOut = sdEll(x, y, fCX, fCY, 32, 43);
      if (dOut > 0) continue;
      const idx = j * frontW + i;
      if (dOut > -2.8) { fBuf[idx] = 2; continue; }
      const dGlass = sdEll(x, y, fCX + 2, fCY, 22, 31);
      if (dGlass > 0) {
        // Stepped inner lens filter ring bezel
        if (Math.abs(dGlass - 4) < 1.2) { fBuf[idx] = 2; continue; }
        fBuf[idx] = tone(x, y, (y < 66 && x < 104) ? 2.6 : 10.6);
        continue;
      }
      if (dGlass > -2.2) { fBuf[idx] = 2; continue; }
      // Deep coated optical front glass with crisp multi-coating reflection glint!
      const rn = Math.hypot((x - (fCX + 2)) / 22, (y - fCY) / 31);
      let dens = 9.4 + rn * 3.8;
      // Crisp bright crescent specular reflection upper-left!
      if (Math.hypot((x - 95) / 6.5, (y - 62) / 9.5) < 1.0) dens = 0.0;
      else if (Math.hypot((x - 114) / 4.5, (y - 96) / 6.0) < 1.0) dens = 1.6;
      fBuf[idx] = tone(x, y, dens);
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  return function(frame = 0) {
    const t = frame % 60;
    const zoom = pulse(t, 6, 23, 36, 53);
    const iris = pulse(t, 15, 25, 30, 42);
    const dx = Math.round(zoom * 11);

    data.fill(0);
    for (let i = 0; i < barrelBuf.length; i++) {
      const v = barrelBuf[i];
      if (v) data[i] = v === 2 ? BLACK : WHITE;
    }
    // Zooming front barrel section extending rightward
    for (let j = 0; j < frontH; j++) {
      for (let i = 0; i < frontW; i++) {
        const v = fBuf[j * frontW + i];
        if (v) plot(fOX + i + dx, fOY + j, v === 2 ? BLACK : WHITE);
      }
    }

    // Contracting optical aperture iris blades inside front glass element!
    const icx = fCX + 2 + dx, icy = fCY;
    const openR = 16 * (1 - iris * 0.62);
    for (let j = -19; j <= 19; j++) {
      for (let i = -14; i <= 14; i++) {
        const dGlass = Math.hypot(i / 14, j / 19);
        if (dGlass > 1.0) continue;
        // Hexagonal iris aperture opening
        const ang = Math.atan2(j / 1.32, i);
        const bladeR = openR / Math.cos(((ang + Math.PI) % (Math.PI / 3)) - Math.PI / 6);
        const r = Math.hypot(i, j / 1.32);
        if (r < bladeR * 0.72) plot(icx + i, icy + j, BLACK);
        else if (r < bladeR * 0.72 + 1.5) plot(icx + i, icy + j, WHITE);
      }
    }
    // Overlay razor-sharp white lens glass highlight reflection so optics gleam!
    for (let j = -6; j <= 6; j++) {
      for (let i = -4; i <= 4; i++) {
        if (i * i / 14 + j * j / 28 < 1.0) plot(icx - 9 + i, icy - 15 + j, WHITE);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cameralens_mono;
},
function(){
const pentablet_mono = (() => {
  // ペンタブレット　12fps・60コマ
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
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  const base = new Uint8Array(size * size);
  const keyBoxes = [
    [32, 44, 10, 5.5], [32, 59, 10, 5.5],
    [32, 101, 10, 5.5], [32, 116, 10, 5.5]
  ];

  for (let y = 28; y < 134; y++) {
    for (let x = 14; x < 146; x++) {
      const d = sdRBox(x, y, 80, 80, 62, 48, 9.0);
      if (d > 0) continue;
      const idx = y * size + x;
      if (d > -2.8) { base[idx] = 2; continue; }

      // Bottom edge status LED housing slot
      if (x >= 72 && x <= 94 && y >= 117 && y <= 122) {
        base[idx] = 2;
        continue;
      }

      // Active matte grey rectangular drawing area with crisp L-shaped corner markers!
      const area = sdRBox(x, y, 91, 80, 44, 34, 2.5);
      if (area <= 0) {
        if (area > -2.4) { base[idx] = 2; continue; }
        // 4 tiny white L-shaped corner registration marks inside drawing mat!
        const lTL = (x >= 53 && x <= 63 && y >= 51 && y <= 53) || (x >= 53 && x <= 55 && y >= 51 && y <= 61);
        const lTR = (x >= 119 && x <= 129 && y >= 51 && y <= 53) || (x >= 127 && x <= 129 && y >= 51 && y <= 61);
        const lBL = (x >= 53 && x <= 63 && y >= 107 && y <= 109) || (x >= 53 && x <= 55 && y >= 99 && y <= 109);
        const lBR = (x >= 119 && x <= 129 && y >= 107 && y <= 109) || (x >= 127 && x <= 129 && y >= 99 && y <= 109);
        if (lTL || lTR || lBL || lBR) { base[idx] = 1; continue; }
        // Smooth calm matte drawing pad surface with delicate diagonal sheen
        const sheen = Math.abs((x - 84) + (y - 78) * 0.9) < 18;
        base[idx] = tone(x, y, sheen ? 4.2 : 6.4);
        continue;
      }

      // Left control dial wheel ring
      const wheel = Math.hypot(x - 32, y - 80);
      if (wheel < 13.5) {
        if (wheel > 11.2 || (wheel < 6.4 && wheel > 4.2)) { base[idx] = 2; continue; }
        base[idx] = tone(x, y, wheel < 4.2 ? 12.2 : (x < 32 && y < 80 ? 2.4 : 8.2));
        continue;
      }

      // 4 express keys stacked above and below the dial wheel
      let hitK = false;
      for (const [kx, ky, hw, hh] of keyBoxes) {
        const dk = sdRBox(x, y, kx, ky, hw, hh, 2.2);
        if (dk <= 0) {
          base[idx] = dk > -1.8 ? 2 : tone(x, y, y < ky ? 4.8 : 9.8);
          hitK = true; break;
        }
      }
      if (hitK) continue;

      // Dark navy beveled tablet housing frame
      let dens = y < 40 ? 6.8 : (y > 120 ? 12.8 : 10.6);
      base[idx] = tone(x, y, dens);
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

    // Rotating position pip around scroll wheel ring!
    const dial = pulse(t, 3, 26, 39, 56) * 4.2 - 1.8;
    const dx = Math.round(32 + Math.sin(dial) * 8.5);
    const dy = Math.round(80 - Math.cos(dial) * 8.5);
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (i * i + j * j <= 4) plot(dx + i, dy + j, WHITE);
      }
    }

    // Sequential express key illumination + bottom power indicator LED bar!
    if (t > 10 && t < 51) {
      const idx = Math.floor((t - 11) / 10) % 4;
      const [kx, ky, hw, hh] = keyBoxes[idx];
      for (let y = Math.round(ky - hh + 2); y <= Math.round(ky + hh - 2); y++) {
        for (let x = Math.round(kx - hw + 2); x <= Math.round(kx + hw - 2); x++) {
          plot(x, y, WHITE);
        }
      }
      for (let y = 118; y <= 121; y++) for (let x = 74; x <= 92; x++) plot(x, y, WHITE);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pentablet_mono;
},
function(){
const robotvacuum_mono = (() => {
  // ロボット掃除機　12fps・48コマ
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

  // Low circular white robot vacuum body with black rubber bumper band (centered around 78, 82)
  const vW = 122, vH = 98, vOX = 17, vOY = 36;
  const vBuf = new Uint8Array(vW * vH);
  for (let j = 0; j < vH; j++) {
    for (let i = 0; i < vW; i++) {
      const x = vOX + i, y = vOY + j;
      const rTop = Math.hypot((x - 78) / 56, (y - 76) / 36);
      const rBot = Math.hypot((x - 78) / 56, (y - 92) / 36);
      const idx = j * vW + i;
      if (rTop <= 1.0) {
        if (rTop > 0.945) { vBuf[idx] = 2; continue; }
        // Concentric top lid panel seam & bumper seam arc on front-right
        if (Math.abs(rTop - 0.84) < 0.025 && x > 62) { vBuf[idx] = 2; continue; }
        if (Math.abs(rTop - 0.82) < 0.015 && x < 72 && y < 78) { vBuf[idx] = tone(x, y, 3.8); continue; }
        // Bright porcelain white top shell with subtle rear shade
        const dens = (x > 106 || y > 98) ? 2.4 : (y < 60 ? 0.0 : 0.6);
        vBuf[idx] = tone(x, y, dens);
      } else if (rBot <= 1.0 && y > 75) {
        if (rBot > 0.945 || Math.abs(rTop - 1.0) < 0.04) { vBuf[idx] = 2; continue; }
        // Front sensor lens strip recess right side
        if (x > 96 && x < 118 && y > 96 && y < 106) { vBuf[idx] = 2; continue; }
        // Matte black rubber bumper skirt with top specular glint!
        const hi = y > 96 && y < 102 && x < 88;
        vBuf[idx] = tone(x, y, hi ? 4.8 : (x > 94 ? 13.6 : 10.6));
      }
    }
  }

  // Raised circular LiDAR sensor turret cap
  const tW = 54, tH = 44, tOX = 51, tOY = 46;
  const tBuf = new Uint8Array(tW * tH);
  for (let j = 0; j < tH; j++) {
    for (let i = 0; i < tW; i++) {
      const x = tOX + i, y = tOY + j;
      const rTop = Math.hypot((x - 78) / 22, (y - 63) / 14);
      const rBot = Math.hypot((x - 78) / 22, (y - 72) / 14);
      const idx = j * tW + i;
      if (rTop <= 1.0) {
        if (rTop > 0.9) { tBuf[idx] = 2; continue; }
        tBuf[idx] = tone(x, y, rTop < 0.35 ? 1.8 : 0.0);
      } else if (rBot <= 1.0 && y > 62) {
        if (rBot > 0.9 || Math.abs(rTop - 1.0) < 0.08) { tBuf[idx] = 2; continue; }
        // Dark LiDAR optic slot around turret side
        tBuf[idx] = (y > 70 && y < 77) ? 2 : tone(x, y, x < 74 ? 3.2 : 9.8);
      }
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
      for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) if (k * k + j * j <= r * r + 0.4) plot(px + k, py + j, c);
    }
  }

  return function(frame = 0) {
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const go = Math.round(5.0 * Math.sin(a));
    const turn = Math.round(2.5 * Math.sin(a + 0.46));

    data.fill(0);
    // Spinning 3-arm side sweeper brush extending under right-front edge!
    const bcx = 112 + go, bcy = 110 + turn;
    for (let k = 0; k < 3; k++) {
      const ang = a * 2 + k * (Math.PI * 2 / 3);
      const bx = bcx + Math.cos(ang) * 24;
      const by = bcy + Math.sin(ang) * 14;
      thickLine(bcx, bcy, bx, by, 3, BLACK);
      thickLine(bcx, bcy, bx, by, 1, WHITE);
    }
    for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) if (i * i + j * j <= 25) plot(bcx + i, bcy + j, BLACK);

    // Main circular vacuum body
    for (let j = 0; j < vH; j++) {
      for (let i = 0; i < vW; i++) {
        const v = vBuf[j * vW + i];
        if (v) plot(vOX + i + go, vOY + j, v === 2 ? BLACK : WHITE);
      }
    }
    // Raised LiDAR turret dome shifting subtly for depth
    for (let j = 0; j < tH; j++) {
      for (let i = 0; i < tW; i++) {
        const v = tBuf[j * tW + i];
        if (v) plot(tOX + i + go - Math.round(turn * 0.5), tOY + j, v === 2 ? BLACK : WHITE);
      }
    }
    // Blinking status LED bar on front top bezel!
    if (t % 12 < 8) {
      for (let y = 78; y <= 82; y++) for (let x = 96 + go; x <= 108 + go; x++) plot(x, y, BLACK);
      for (let y = 79; y <= 81; y++) for (let x = 98 + go; x <= 106 + go; x++) plot(x, y, WHITE);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return robotvacuum_mono;
},
function(){
const airpurifier_mono = (() => {
  // 空気清浄機　12fps・84コマ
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
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  const base = new Uint8Array(size * size);
  for (let y = 18; y < 144; y++) {
    for (let x = 34; x < 126; x++) {
      const d = sdRBox(x, y, 80, 80, 42, 60, 10.5);
      if (d > 0) continue;
      const idx = y * size + x;
      if (d > -2.8) { base[idx] = 2; continue; }

      // Dark bottom plinth shadow base
      if (y > 130) { base[idx] = tone(x, y, 10.8); continue; }
      // Slender shaded right side depth plane
      if (x > 111) { base[idx] = tone(x, y, 4.8 + (x - 111) * 0.45); continue; }

      // Upper recessed black exhaust vent opening (covered by hinged white flap!)
      const vent = sdRBox(x, y, 75, 34, 30, 9.5, 3.0);
      if (vent <= 0) {
        base[idx] = tone(x, y, y < 29 ? 13.8 : 11.2);
        continue;
      }

      // Centered air quality status lamp display panel
      const disp = sdRBox(x, y, 75, 62, 16, 6.5, 3.0);
      if (disp <= 0) {
        base[idx] = disp > -1.8 ? 2 : 2;
        continue;
      }

      // Lower front fine dot-matrix air intake perforation grille!
      if (x >= 49 && x <= 101 && y >= 78 && y <= 122) {
        if (x === 49 || x === 101 || y === 78 || y === 122) {
          base[idx] = tone(x, y, 6.2);
          continue;
        }
        const gx = (x - 51) % 6;
        const gy = (y - 80) % 6;
        if (gx < 2.6 && gy < 2.6) { base[idx] = 2; continue; }
        base[idx] = tone(x, y, 0.4);
        continue;
      }

      // Clean white matte tower body with subtle lower curve shade
      base[idx] = tone(x, y, y > 124 ? 3.2 : (x < 48 ? 0.0 : 0.6));
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  return function(frame = 0) {
    const t = frame % 84;
    const run = pulse(t, 7, 21, 61, 75);
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Hinged white louver flap tilting open to expose dark exhaust cavity!
    const flapH = Math.max(4, Math.round(17 * (1 - 0.64 * run)));
    const fy0 = Math.round(25 - 2 * run);
    for (let y = fy0; y <= fy0 + flapH; y++) {
      for (let x = 46; x <= 104; x++) {
        const edge = y <= fy0 + 1 || y >= fy0 + flapH - 1 || x <= 47 || x >= 103;
        plot(x, y, edge ? BLACK : (y < fy0 + flapH * 0.6 ? WHITE : (bayer[y & 3][x & 3] < 4.5 ? BLACK : WHITE)));
      }
    }

    // Air quality status indicator bar transitioning cleanly (amber stippled -> solid bright green/white!)
    if (run > 0.55) {
      const fill = Math.min(26, Math.max(2, Math.floor((t - 18) * 0.9)));
      for (let y = 59; y <= 65; y++) {
        for (let x = 62; x <= 88; x++) {
          if (x < 62 + fill) plot(x, y, WHITE);
          else plot(x, y, bayer[y & 3][x & 3] < 10 ? BLACK : WHITE);
        }
      }
    } else {
      // Idle amber stippled lamp dot
      for (let y = 60; y <= 64; y++) {
        for (let x = 62; x <= 88; x++) {
          plot(x, y, bayer[y & 3][x & 3] < 7 ? WHITE : BLACK);
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return airpurifier_mono;
},
function(){
const pressurecooker_mono = (() => {
  // 圧力鍋　12fps・48コマ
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
  function sdEll(px, py, cx, cy, rx, ry) {
    const u = (px - cx) / rx, v = (py - cy) / ry;
    return (Math.hypot(u, v) - 1) * Math.min(rx, ry);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  const base = new Uint8Array(size * size);
  const cx = 68;

  for (let y = 42; y < 142; y++) {
    for (let x = 14; x < 146; x++) {
      const idx = y * size + x;
      // Long black locking lid handle extending right!
      const mainHandle = sdRBox(x, y, 120, 74, 24, 6.2, 4.0);
      const lowerHandle = sdRBox(x, y, 117, 87, 19, 5.2, 3.5);
      // Short helper ear handle on left edge
      const ear = sdRBox(x, y, 25, 86, 10, 6.0, 3.5);
      // Thick cylindrical stainless steel pot body + domed sealed lid
      const body = sdRBox(x, y, cx, 108, 42, 26, 9.5);
      const rim = sdRBox(x, y, cx, 80, 44, 7.5, 4.0);
      const dome = sdEll(x, y, cx, 78, 40, 22);
      const redLock = Math.hypot(x - 108, y - 66) < 6.0;

      if (body <= 0) {
        if (body > -2.8) { base[idx] = 2; continue; }
        // Gleaming vertical brushed stainless steel cylinder reflections!
        const nx = (x - cx) / 42;
        let dens = 4.2 + nx * 4.4 + (y > 124 ? 2.6 : 0);
        // Dramatic sharp vertical mirror-chrome specular bands!
        if (nx > -0.68 && nx < -0.42) dens = 0.0;
        else if (nx > -0.22 && nx < -0.05) dens = 7.4;
        else if (nx > 0.22 && nx < 0.36) dens = 0.6;
        if (y < 91) dens += 4.2; // cast shadow right under sealed lid rim
        base[idx] = tone(x, y, clamp(dens, 0.0, 14.0));
      } else if (rim <= 0) {
        if (rim > -2.6) { base[idx] = 2; continue; }
        base[idx] = tone(x, y, y < 78 ? 2.4 : 11.4);
      } else if (dome <= 0 && y <= 78) {
        if (dome > -2.6) { base[idx] = 2; continue; }
        const nx = (x - cx) / 40, ny = (y - 78) / 22;
        let dens = 3.2 + nx * 4.6 + (ny + 1) * 1.4;
        if (nx > -0.58 && nx < -0.18 && ny < -0.25) dens = 0.0;
        base[idx] = tone(x, y, clamp(dens, 0.0, 13.5));
      } else if (redLock && x > 98) {
        base[idx] = Math.hypot(x - 108, y - 66) > 3.8 ? 2 : tone(x, y, y < 65 ? 2.5 : 8.5);
      } else if (mainHandle <= 0 || lowerHandle <= 0) {
        const d = Math.min(mainHandle, lowerHandle);
        base[idx] = d > -2.2 ? 2 : tone(x, y, y < 74 ? 5.2 : 12.2);
      } else if (ear <= 0) {
        base[idx] = ear > -2.2 ? 2 : tone(x, y, y < 84 ? 4.8 : 11.6);
      }
    }
  }

  // Jiggler weight valve sprite sitting atop lid center (pivots at 68, 57)
  const vW = 24, vH = 24, vOX = 56, vOY = 36;
  const vBuf = new Uint8Array(vW * vH);
  for (let j = 0; j < vH; j++) {
    for (let i = 0; i < vW; i++) {
      const x = vOX + i, y = vOY + j;
      const cap = sdRBox(x, y, 68, 46, 9.5, 6.2, 3.0);
      const stem = sdRBox(x, y, 68, 54, 4.5, 4.5, 1.5);
      const d = Math.min(cap, stem);
      if (d > 0) continue;
      vBuf[j * vW + i] = d > -2.2 ? 2 : tone(x, y, x < 67 ? 1.2 : 9.4);
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  // Strictly opaque 2-color woodcut steam puff dissolving cleanly via Bayer cutout (NO alpha!)
  function drawSteam(sx, sy, r, fade) {
    const puffs = [[0, 0, r], [-r * 0.55, r * 0.15, r * 0.65], [r * 0.5, -r * 0.1, r * 0.6]];
    for (let y = Math.max(12, Math.floor(sy - r * 1.3)); y <= Math.min(54, Math.ceil(sy + r * 1.2)); y++) {
      for (let x = Math.max(12, Math.floor(sx - r * 1.3)); x <= Math.min(148, Math.ceil(sx + r * 1.3)); x++) {
        let minD = 999;
        for (const [ox, oy, rr] of puffs) {
          const d = Math.hypot(x - (sx + ox), y - (sy + oy)) - rr;
          if (d < minD) minD = d;
        }
        if (minD > 0) continue;
        if (fade > 0.05 && bayer[y & 3][x & 3] < fade * 15.5) continue;
        if (minD > -1.8) plot(x, y, BLACK);
        else plot(x, y, (y > sy + r * 0.25 && bayer[y & 3][x & 3] < 5) ? BLACK : WHITE);
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 48;
    const p = pulse(t, 5, 13, 29, 40);
    const vAng = Math.sin(t * Math.PI / 3) * p * 0.25;
    const vdy = -Math.round(p * 3.5);

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Rocking metal weight valve on lid
    const c = Math.cos(vAng), s = Math.sin(vAng);
    for (let y = 28; y < 64; y++) {
      for (let x = 48; x < 88; x++) {
        const dx = x - 68, dy = y - (56 + vdy);
        const si = Math.round(c * dx + s * dy + 68 - vOX);
        const sj = Math.round(-s * dx + c * dy + 56 - vOY);
        if (si < 0 || si >= vW || sj < 0 || sj >= vH) continue;
        const v = vBuf[sj * vW + si];
        if (v) plot(x, y, v === 2 ? BLACK : WHITE);
      }
    }

    // Crisp opaque 2-color bursts of steam hissing upward!
    for (const start of [8, 17, 25]) {
      const k = t - start;
      const sc = pulse(k, -1, 6, 8, 15);
      if (sc > 0.15) {
        const sx = 64 - Math.round(k * 1.4);
        const sy = 40 - Math.round(k * 1.45);
        const fade = k > 8 ? (k - 8) / 7 : 0;
        drawSteam(sx, sy, 3.5 + 8.5 * sc, fade);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pressurecooker_mono;
},
function(){
const ceilingfan_mono = (() => {
  // シーリングファン　12fps・72コマ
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
  function sdEll(px, py, cx, cy, rx, ry) {
    const u = (px - cx) / rx, v = (py - cy) / ry;
    return (Math.hypot(u, v) - 1) * Math.min(rx, ry);
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  const cx = 80, hubCY = 88;
  // Ceiling canopy bell cap + slender brass downrod
  const stemBuf = new Uint8Array(size * size);
  for (let y = 30; y <= 92; y++) {
    for (let x = 52; x <= 108; x++) {
      const cap = sdEll(x, y, cx, 42, 22, 9.5);
      const rod = Math.abs(x - cx) < 4.8 && y >= 46 && y <= 76 ? Math.abs(x - cx) - 4.8 : 999;
      const bell = sdEll(x, y, cx, 78, 20, 11.5);
      const d = Math.min(cap, rod, bell);
      if (d > 0) continue;
      const idx = y * size + x;
      if (d > -2.5) { stemBuf[idx] = 2; continue; }
      const nx = (x - cx) / 18;
      stemBuf[idx] = tone(x, y, nx > -0.55 && nx < -0.15 ? 0.6 : 4.2 + nx * 4.5);
    }
  }

  // Brass motor drum hub seen from oblique low angle
  const hubBuf = new Uint8Array(size * size);
  for (let y = 72; y <= 112; y++) {
    for (let x = 54; x <= 106; x++) {
      const d = sdEll(x, y, cx, hubCY, 23, 15.5);
      if (d > 0) continue;
      const idx = y * size + x;
      if (d > -2.7) { hubBuf[idx] = 2; continue; }
      const nx = (x - cx) / 23, ny = (y - hubCY) / 15.5;
      // Stepped brass molding ring groove around drum
      if (Math.abs(ny - 0.1) < 0.12) { hubBuf[idx] = 2; continue; }
      let dens = 4.6 + nx * 4.8 + (ny > 0.2 ? 3.0 : 0);
      if (nx > -0.6 && nx < -0.22 && ny < 0.1) dens = 0.0;
      if (Math.hypot((x - cx) / 6, (y - (hubCY + 10)) / 3.5) < 1.0) dens = 1.2;
      hubBuf[idx] = tone(x, y, dens);
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  return function(frame = 0) {
    const t = frame % 72;
    const a = t * Math.PI / 36 + 0.52 - 0.32 * Math.sin(t * Math.PI / 36);

    for (let i = 0; i < stemBuf.length; i++) {
      const v = stemBuf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // 4 Wooden fan blades rotating horizontally in foreshortened oblique under-view!
    // Sort by depth (sin(ang)) so rear blades draw behind front blades cleanly
    const order = [0, 1, 2, 3].map(k => ({ k, ang: a + k * Math.PI / 2 }))
      .sort((p, q) => Math.sin(p.ang) - Math.sin(q.ang));

    for (const { ang } of order) {
      const c = Math.cos(ang), s = Math.sin(ang);
      for (let y = hubCY - 38; y <= hubCY + 38; y++) {
        const dy = y - hubCY;
        for (let x = 14; x < 146; x++) {
          const dx = x - cx;
          const u = c * dx + s * dy * 2.05;
          const v = -s * dx + c * dy * 2.05;
          // Graceful tapered wooden paddle blade shape extending from hub r=16 to tip r=64!
          if (u < 14 || u > 64) continue;
          const hw = u < 20 ? 5.5 : 8.5 + (u - 20) * 0.14;
          const roundedTip = Math.hypot(Math.max(0, u - 54) / 10, v / hw);
          if (Math.abs(v) > hw || roundedTip > 1.0) continue;

          const edge = Math.abs(v) > hw - 2.3 || roundedTip > 0.78 || u < 16;
          if (edge) {
            plot(x, y, BLACK);
            plot(x, y + 1, BLACK);
          } else {
            // Engraved wood grain planks & brass mounting bracket at base!
            if (u < 24) {
              plot(x, y, bayer[y & 3][x & 3] < (v < 0 ? 1.5 : 7.8) ? BLACK : WHITE);
            } else {
              const grain = Math.abs(Math.sin(v * 0.55)) < 0.18;
              const shade = Math.sin(ang) < 0 ? 7.2 : (v < 0 ? 2.6 : 5.4);
              plot(x, y, bayer[y & 3][x & 3] < (grain ? shade + 3.2 : shade) ? BLACK : WHITE);
            }
          }
        }
      }
    }

    // Motor housing drum layered cleanly in center front
    for (let i = 0; i < hubBuf.length; i++) {
      const v = hubBuf[i];
      if (v) data[i] = v === 2 ? BLACK : WHITE;
    }
    // Gliding metallic specular highlight sweeping across brass hub!
    const sx = cx + Math.round(9 * Math.sin(a));
    for (let j = -2; j <= 1; j++) {
      for (let i = -3; i <= 3; i++) plot(sx + i, hubCY - 5 + j, WHITE);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ceilingfan_mono;
},
function(){
const hairclipper_mono = (() => {
  // バリカン　12fps・36コマ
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

  // Upright canonical hair clipper rendered smoothly via inverse rotation (zero jaggies & bolder presence!)
  const cx = 70, cy = 76;
  const ang = 0.66;
  const ca = Math.cos(ang), sa = Math.sin(ang);

  const base = new Uint8Array(size * size);
  for (let y = 10; y < size - 10; y++) {
    for (let x = 10; x < size - 10; x++) {
      const dx = x - 80, dy = y - 82;
      const lx = ca * dx + sa * dy + cx;
      const ly = -sa * dx + ca * dy + cy;
      const idx = y * size + x;

      // Wide silver steel comb guide base + bold clean comb teeth at top
      if (ly >= 22 && ly < 42 && Math.abs(lx - cx) <= 31) {
        if (ly < 32) {
          const toothMod = ((lx - 39) % 6 + 6) % 6;
          if (toothMod > 3.6) continue;
          base[idx] = (toothMod < 0.9 || toothMod > 2.8 || ly < 23.4) ? 2 : 1;
        } else {
          const edge = Math.abs(lx - cx) > 28.2 || ly > 39.4;
          base[idx] = edge ? 2 : tone(x, y, lx < cx ? 1.2 : 6.2);
        }
        continue;
      }

      // Contoured ergonomic body shell (wider shoulder tapering smoothly into palm grip)
      if (ly < 38 || ly > 136) continue;
      const u = clamp((ly - 38) / 98, 0, 1);
      const hw = 25.5 - Math.sin(u * Math.PI * 0.92) * 3.8 - u * 4.5;
      const d = Math.abs(lx - cx) - hw;
      if (d > 0) continue;
      if (d > -2.8 || ly > 133.2) { base[idx] = 2; continue; }

      // Matte black rubber side grip bolsters
      if (Math.abs(lx - cx) > hw - 8.2) {
        const gripLine = ly > 60 && ly < 122 && (((ly - 60) % 8) < 1.6);
        base[idx] = gripLine ? 2 : tone(x, y, lx < cx ? 8.2 : 12.6);
        continue;
      }
      // Recessed sliding thumb power switch track slot
      if (sdRBox(lx, ly, cx, 82, 6.2, 15.5, 3.2) <= 0) {
        base[idx] = 2;
        continue;
      }
      // Glossy blue-white central faceplate housing with crisp left specular highlight stripe
      const nx = (lx - cx) / Math.max(8, hw - 8.2);
      let dens = 4.6 + nx * 4.2 + u * 1.4;
      if (nx > -0.68 && nx < -0.26) dens = 0.0;
      base[idx] = tone(x, y, clamp(dens, 0.0, 12.5));
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  return function(frame = 0) {
    const t = frame % 36;
    const active = pulse(t, 3, 8, 24, 29);
    const vib = active > 0.7 ? (t % 2 === 0 ? 2.2 : -2.2) : 0;
    const swShift = active * 8.5;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Reciprocating crisp upper steel cutter blade oscillating laterally!
    for (let y = 12; y < 86; y++) {
      for (let x = 62; x < 148; x++) {
        const dx = x - 80, dy = y - 82;
        const lx = ca * dx + sa * dy + cx - vib;
        const ly = -sa * dx + ca * dy + cy;
        if (ly < 15 || ly > 26 || Math.abs(lx - cx) > 27) continue;
        if (ly < 21.5) {
          const toothMod = ((lx - 43) % 5 + 5) % 5;
          if (toothMod > 2.9) continue;
          plot(x, y, (toothMod < 0.8 || ly < 16.5) ? BLACK : WHITE);
        } else {
          plot(x, y, (Math.abs(lx - cx) > 24.5 || ly > 24.2) ? BLACK : WHITE);
        }
      }
    }

    // Crisp thumb power switch sliding smoothly upward inside recessed track!
    const syC = 86 - swShift;
    for (let y = 40; y < 120; y++) {
      for (let x = 40; x < 116; x++) {
        const dx = x - 80, dy = y - 82;
        const lx = ca * dx + sa * dy + cx;
        const ly = -sa * dx + ca * dy + cy;
        const d = sdRBox(lx, ly, cx, syC, 6.8, 7.2, 2.2);
        if (d > 0) continue;
        const ridge = Math.abs(ly - syC) < 1.2 || Math.abs(Math.abs(ly - syC) - 3.6) < 0.8;
        plot(x, y, (d > -1.9 || ridge) ? BLACK : WHITE);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hairclipper_mono;
}
]);
