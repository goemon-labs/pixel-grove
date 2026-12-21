window.pixelBatch("2581-mono",[
function(){
const worldtreeleaf_mono = (() => {
  // 世界樹の葉　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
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

  // 0 empty, 1 white, 2 black, 3 vein pixel (for pulsing white light traveling base->tip)
  const base = new Uint8Array(size * size);
  const cosR = Math.cos(0.76), sinR = Math.sin(0.76);

  for (let y = 10; y < 146; y++) {
    for (let x = 10; x < 146; x++) {
      // Transform into local leaf coordinates: u along stem->tip, v across width
      const dx = x - 78, dy = y - 78;
      const u = dx * cosR - dy * sinR;
      const v = dx * sinR + dy * cosR;

      // Short tapered stem at base with closed outline tip cap
      if (u >= -72 && u < -46 && Math.abs(v) <= 5.2) {
        const edge = 3.0 - Math.abs(v);
        if (edge >= -2.2) {
          const idx = y * size + x;
          base[idx] = (Math.abs(v) > 2.5 || u < -69.5) ? 2 : (v > 0.8 ? (bayer[y & 3][x & 3] < 8 ? 2 : 1) : 1);
          continue;
        }
      }

      const un = (u + 52) / 124; // 0 base -> 1 tip
      if (un < 0 || un > 1) continue;
      // Lush broad world-tree leaf silhouette tapering to graceful tip
      const halfW = Math.sin(Math.pow(un, 0.78) * Math.PI) * 46 * (1 - Math.max(0, un - 0.65) * 0.55);
      const edge = halfW - Math.abs(v);
      if (edge < 0) continue;

      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (edge < 3.0) { base[idx] = 2; continue; }

      // Golden central midrib & symmetrical curved branching lateral veins!
      const isMidrib = Math.abs(v) < 2.6 && un > 0.02 && un < 0.94;
      let isLatVein = false;
      const av = Math.abs(v);
      for (let k = 0; k < 4; k++) {
        const bu = 0.16 + k * 0.18;
        const veinU = bu + Math.pow(av / 53, 1.15) * 0.28;
        if (Math.abs(un - veinU) < 0.017 && av < halfW - 6) { isLatVein = true; break; }
      }
      if (isMidrib || isLatVein) {
        base[idx] = 3;
        continue;
      }
      // Subtle dark outline halo just beneath golden veins so they pop vividly!
      const nearMid = Math.abs(v) < 4.1 && un > 0.02 && un < 0.94;
      let nearLat = false;
      for (let k = 0; k < 4; k++) {
        const bu = 0.16 + k * 0.18;
        const veinU = bu + Math.pow(av / 53, 1.15) * 0.28;
        if (Math.abs(un - veinU) < 0.028 && av < halfW - 6) { nearLat = true; break; }
      }
      if (nearMid || nearLat) {
        if (v > 0 || un > 0.65) { base[idx] = 2; continue; }
      }

      // Lush engraved emerald leaf blades (bright upper-left half, richer shaded lower-right half)
      let dens = (v < 0 ? 1.8 : 5.4) + (un * 2.2) + (Math.abs(v) / Math.max(1, halfW)) * 1.8;
      if (v < -6 && un < 0.65) dens -= 1.2;
      if (v > 8 && un > 0.5 && (((x + y) & 3) === 0)) dens += 1.6;
      base[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }
  function sparkle(cx0, cy0, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx0 + i, cy0, BLACK); plot(cx0, cy0 + i, BLACK);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(cx0 + i, cy0 + j, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx0 + i, cy0, WHITE); plot(cx0, cy0 + i, WHITE);
    }
    plot(cx0, cy0, WHITE);
  }
  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const ang = Math.sin(t * Math.PI / 24) * 0.055;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const wavePos = -72 + ((t * 3.8) % 162);

    data.fill(0);
    for (let py = 12; py < 144; py++) {
      const ry = py - 118;
      const rowOff = py * size;
      for (let px = 12; px < 144; px++) {
        const rx = px - 36;
        const sx = Math.round(rx * cos + ry * sin + 36);
        const sy = Math.round(-rx * sin + ry * cos + 118);
        if (sx >= 0 && sx < size && sy >= 0 && sy < size) {
          const v = base[sy * size + sx];
          if (!v) continue;
          if (v === 3) {
            const d = Math.abs((sx - sy) - wavePos);
            data[rowOff + px] = d < 16 ? WHITE : (bayer[py & 3][px & 3] < 3 ? BLACK : WHITE);
          } else {
            data[rowOff + px] = v === 2 ? BLACK : WHITE;
          }
        }
      }
    }

    if (t >= 26 && t < 38) {
      const r = Math.round(6.5 * pulse(t, 26, 31, 32, 38));
      if (r >= 2) sparkle(115, 42, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return worldtreeleaf_mono;
},
function(){
const moonstone_mono = (() => {
  // 月長石　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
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

  // 0 empty, 1 white, 2 black, 3 cabochon face (smooth adularescence moonlight band!)
  const base = new Uint8Array(size * size);
  const cx = 78, cy = 78;

  for (let y = 14; y < 142; y++) {
    for (let x = 28; x < 128; x++) {
      const nx = (x - cx) / 46;
      const ny = (y - cy) / 60;
      const e = Math.hypot(nx, ny);
      if (e > 1.0) continue;

      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (e > 0.946) { base[idx] = 2; continue; }

      // High-key milky cabochon shading with gentle cool lower-right crescent
      let dens = 0.6 + Math.max(0, nx * 0.6 + ny * 0.5 + 0.15) * 4.8;
      if (nx < 0.05 && ny < 0.05) dens = 0.0;
      if (e > 0.72 && (nx > 0.25 || ny > 0.35)) dens += 2.6;
      // Clean bounce rim glow inside dark shadow edge
      if (e > 0.85 && e < 0.92 && ny > 0.4 && nx > 0.0) dens = 1.6;
      base[idx] = b < clamp(dens, 0, 13) ? 4 : 3;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }
  function sparkle(cx0, cy0, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx0 + i, cy0, BLACK); plot(cx0, cy0 + i, BLACK);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(cx0 + i, cy0 + j, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx0 + i, cy0, WHITE); plot(cx0, cy0 + i, WHITE);
    }
    plot(cx0, cy0, WHITE);
  }
  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const bx = 78 + Math.sin(t * Math.PI / 24) * 20;

    for (let y = 0; y < size; y++) {
      const rowOff = y * size;
      const distY = Math.abs(y - cy) / 56;
      for (let x = 0; x < size; x++) {
        const v = base[rowOff + x];
        if (!v) { data[rowOff + x] = 0; continue; }
        if (v === 3 || v === 4) {
          // Ethereal drifting moonlight band framed subtly by engraved halo
          const d = Math.abs((x - bx) + (y - cy) * 0.25) / (1.0 - distY * 0.35 + 0.12);
          if (d < 5.5) data[rowOff + x] = WHITE;
          else if (d < 8.5) data[rowOff + x] = bayer[y & 3][x & 3] < 4 ? BLACK : WHITE;
          else if (d < 13.0) data[rowOff + x] = bayer[y & 3][x & 3] < 8 ? BLACK : (v === 4 ? BLACK : WHITE);
          else data[rowOff + x] = v === 4 ? BLACK : WHITE;
        } else {
          data[rowOff + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    // Crisp glossy upper-left specular oval spot
    for (let j = -7; j <= 7; j++) {
      for (let i = -5; i <= 5; i++) {
        if ((i * i) / 22 + (j * j) / 48 <= 1.0) plot(58 + i, 52 + j, WHITE);
      }
    }

    if (t >= 10 && t < 24) {
      const r = Math.round(6.5 * pulse(t, 10, 16, 17, 24));
      if (r >= 2) sparkle(60, 48, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return moonstone_mono;
},
function(){
const sunstone_mono = (() => {
  // 太陽石　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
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

  const base = new Uint8Array(size * size);
  const cx = 78, cy = 78;

  for (let y = 16; y < 140; y++) {
    for (let x = 16; x < 140; x++) {
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r > 58.5) continue;
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (r > 55.6) { base[idx] = 2; continue; }

      // Smooth warm radial solar stone shading (bright glowing center -> deep amber outer rim)
      const rn = r / 55.6;
      const lx = dx / 55.6, ly = dy / 55.6;
      let dens = 1.4 + rn * rn * 6.8 + lx * 2.6 + ly * 3.0;
      // Curved glossy upper-left specular arc reflection
      const dSpec = Math.hypot((dx + 22) / 14, (dy + 24) / 7);
      if (dSpec < 1.0 && (dx + dy) < -36) dens = 0.0;
      if (dens > 9.4 && (((x + y) & 3) === 0)) dens += 1.6;
      base[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }
  function sparkle(cx0, cy0, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx0 + i, cy0, BLACK); plot(cx0, cy0 + i, BLACK);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(cx0 + i, cy0 + j, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx0 + i, cy0, WHITE); plot(cx0, cy0 + i, WHITE);
    }
    plot(cx0, cy0, WHITE);
  }

  const flecks = [
    [56, 65], [70, 48], [94, 58], [104, 82],
    [86, 102], [58, 98], [44, 84], [98, 96]
  ];

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const glow = 0.5 + 0.5 * Math.sin(t * Math.PI / 24);
    const coreR = 11 + glow * 10;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Warmly pulsing radiant solar core inside the sphere
    for (let j = -22; j <= 22; j++) {
      for (let i = -22; i <= 22; i++) {
        const d = Math.hypot(i, j);
        if (d > coreR) continue;
        const px = cx + i, py = cy + j;
        if (d < coreR * 0.45) plot(px, py, WHITE);
        else if (d < coreR * 0.8) plot(px, py, bayer[py & 3][px & 3] < 3 ? BLACK : WHITE);
        else plot(px, py, bayer[py & 3][px & 3] < 6 ? BLACK : WHITE);
      }
    }

    // Sequential sparkling golden motes drifting within the sunstone
    for (let i = 0; i < flecks.length; i++) {
      const [fx, fy] = flecks[i];
      const k = (t + i * 6) % 48;
      if (k < 10) {
        sparkle(fx, fy, (k >= 3 && k <= 6) ? 4 : 2);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sunstone_mono;
},
function(){
const circuitcell_mono = (() => {
  // 量子チップ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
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
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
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
  function polySDF(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }

  // Flat-top horizontal hexagonal quantum circuit substrate
  const hexPts = [[44, 29], [112, 29], [140, 78], [112, 127], [44, 127], [16, 78]];
  const traceSegs = [
    // Left/Right horizontal main buses
    [54, 78, 28, 78], [102, 78, 128, 78],
    // Diagonal upper-left/right traces
    [66, 56, 54, 41], [90, 56, 102, 41],
    [74, 56, 74, 41], [82, 56, 82, 41],
    // Diagonal lower-left/right traces
    [66, 100, 54, 115], [90, 100, 102, 115],
    [74, 100, 74, 115], [82, 100, 82, 115]
  ];
  const pads = [
    [28, 78], [128, 78],
    [54, 41], [102, 41], [54, 115], [102, 115]
  ];

  // 0 empty, 1 white, 2 black, 3 gold trace pixel (for outward travelling signal pulse!)
  const base = new Uint8Array(size * size);

  for (let y = 24; y < 134; y++) {
    for (let x = 12; x < 144; x++) {
      const d = polySDF(x, y, hexPts);
      if (d < 0) continue;
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (d < 3.0) { base[idx] = 2; continue; }

      // Crisp metallic outer bevel frame around dark navy silicon board
      if (d < 6.8) {
        base[idx] = (y < 78 && x < 92) ? 1 : (b < 7.5 ? 2 : 1);
        continue;
      }

      // Square silver/white housing frame around central quantum core
      const ax = Math.abs(x - 78), ay = Math.abs(y - 78);
      if (ax <= 24 && ay <= 20) {
        if (ax > 21 || ay > 17) { base[idx] = 2; continue; }
        if (ax > 15 || ay > 11) {
          // Polished metallic bezel socket
          let dens = (x < 78 || y < 78) ? 1.2 : 6.2;
          base[idx] = b < dens ? 2 : 1;
          continue;
        }
        base[idx] = 1; // overwritten dynamically by pulsing core
        continue;
      }

      // Gold circuit traces & pads
      let onTrace = false;
      for (let i = 0; i < traceSegs.length; i++) {
        const s = traceSegs[i];
        if (distSeg(x, y, s[0], s[1], s[2], s[3]) < 2.2) { onTrace = true; break; }
      }
      for (let i = 0; i < pads.length; i++) {
        if (Math.hypot(x - pads[i][0], y - pads[i][1]) < 6.2) {
          if (Math.hypot(x - pads[i][0], y - pads[i][1]) < 2.6) { base[idx] = 2; onTrace = false; break; }
          onTrace = true;
        }
      }
      if (onTrace) { base[idx] = 3; continue; }

      // Dark navy engraved PCB substrate background
      let dens = 8.8 + ((x - 78) / 62) * 2.2 + ((y - 78) / 49) * 2.6;
      if (dens > 10.2 && (((x + y) & 3) === 0)) dens += 1.6;
      base[idx] = b < clamp(dens, 6, 14.5) ? 2 : 1;
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const pulseR = (t * 2.6) % 58;
    const glow = 0.5 + 0.5 * Math.sin(t * Math.PI / 12);

    data.fill(0);
    for (let y = 24; y < 134; y++) {
      const rowOff = y * size;
      for (let x = 12; x < 144; x++) {
        const v = base[rowOff + x];
        if (!v) continue;
        if (v === 3) {
          const dist = Math.hypot(x - 78, (y - 78) * 1.18);
          const pd = Math.abs(dist - pulseR);
          if (pd < 5.5) data[rowOff + x] = WHITE;
          else if (pd < 8.5) data[rowOff + x] = bayer[y & 3][x & 3] < 4 ? BLACK : WHITE;
          else data[rowOff + x] = bayer[y & 3][x & 3] < 6 ? BLACK : WHITE;
        } else {
          data[rowOff + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    // Pulsing glowing square quantum core at board center
    const coreHW = glow > 0.55 ? 10 : 7;
    const coreHH = glow > 0.55 ? 7 : 5;
    for (let j = -11; j <= 11; j++) {
      const py = 78 + j;
      for (let i = -15; i <= 15; i++) {
        const px = 78 + i;
        if (Math.abs(i) <= coreHW && Math.abs(j) <= coreHH) {
          data[py * size + px] = WHITE;
        } else {
          data[py * size + px] = bayer[py & 3][px & 3] < 7.5 ? BLACK : WHITE;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return circuitcell_mono;
},
function(){
const titaniumalloy_mono = (() => {
  // チタン合金板　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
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
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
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
  function polySDF(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }

  // Angled thick chamfered titanium armor plate with precision honeycomb cells!
  const outer = [[40, 26], [122, 34], [134, 62], [116, 126], [34, 122], [22, 92]];
  const holes = [[52, 46], [110, 52], [44, 102], [102, 108]];
  const base = new Uint8Array(size * size);

  function hexGridDist(x, y, s) {
    // Distance to nearest hexagon border on flat-top honeycomb lattice
    const sx = s * 1.5, sy = s * 1.732;
    const c1x = ((x % sx) + sx) % sx - sx * 0.5;
    const c1y = ((y % sy) + sy) % sy - sy * 0.5;
    const c2x = (((x + sx * 0.5) % sx) + sx) % sx - sx * 0.5;
    const c2y = (((y + sy * 0.5) % sy) + sy) % sy - sy * 0.5;
    const d1 = Math.max(Math.abs(c1x) * 0.866 + Math.abs(c1y) * 0.5, Math.abs(c1y));
    const d2 = Math.max(Math.abs(c2x) * 0.866 + Math.abs(c2y) * 0.5, Math.abs(c2y));
    return Math.min(d1, d2);
  }

  for (let y = 20; y < 136; y++) {
    for (let x = 16; x < 140; x++) {
      const d = polySDF(x, y, outer);
      if (d < 0) continue;
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (d < 3.0) { base[idx] = 2; continue; }

      // Thick dark bottom-right chamfer thickness bevel
      if (y > 112 || x > 120) {
        if (d < 8.5) { base[idx] = b < 10.5 ? 2 : 1; continue; }
      }

      // Corner mounting bolt holes
      let inHole = false;
      for (let i = 0; i < holes.length; i++) {
        const hd = Math.hypot(x - holes[i][0], y - holes[i][1]);
        if (hd < 6.4) {
          base[idx] = hd > 4.2 ? 1 : (hd > 2.8 ? 2 : (b < 13 ? 2 : 1));
          inHole = true;
          break;
        }
      }
      if (inHole) continue;

      // Precision recessed hexagonal honeycomb armor pattern
      const hd = hexGridDist(x - 10, y - 6, 13.5);
      if (hd > 8.6) { base[idx] = 2; continue; }
      let dens = 2.0 + ((x - 24) / 108) * 3.8 + ((y - 26) / 100) * 3.4;
      if (hd < 3.2 && x < 78 && y < 78) dens = 0.0;
      else if (hd > 6.8 && hd <= 8.6) dens = 0.6; // bright raised hex bevel rim
      base[idx] = b < clamp(dens, 0, 14) ? 4 : 3;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }
  function sparkle(cx0, cy0, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx0 + i, cy0, BLACK); plot(cx0, cy0 + i, BLACK);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(cx0 + i, cy0 + j, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx0 + i, cy0, WHITE); plot(cx0, cy0 + i, WHITE);
    }
    plot(cx0, cy0, WHITE);
  }
  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const ang = Math.sin(t * Math.PI / 24) * 0.065;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const sheenOn = Math.abs(ang) < 0.035;
    const sheenPos = 66 + ((t * 4.4) % 162);

    data.fill(0);
    for (let py = 12; py < 144; py++) {
      const ry = py - 78;
      const rowOff = py * size;
      for (let px = 12; px < 144; px++) {
        const rx = px - 78;
        const sx = Math.round(rx * cos + ry * sin + 78);
        const sy = Math.round(-rx * sin + ry * cos + 78);
        if (sx >= 0 && sx < size && sy >= 0 && sy < size) {
          const v = base[sy * size + sx];
          if (!v) continue;
          if (v === 3 || v === 4) {
            if (sheenOn) {
              const d = Math.abs((px + py * 0.72) - sheenPos);
              if (d < 5.5) {
                data[rowOff + px] = (d < 3.4 || bayer[py & 3][px & 3] < 4) ? WHITE : BLACK;
                continue;
              }
            }
            data[rowOff + px] = v === 4 ? BLACK : WHITE;
          } else {
            data[rowOff + px] = v === 2 ? BLACK : WHITE;
          }
        }
      }
    }

    if (t >= 18 && t < 30) {
      const r = Math.round(6.5 * pulse(t, 18, 23, 24, 30));
      if (r >= 2) sparkle(50, 31, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return titaniumalloy_mono;
},
function(){
const rubyring_mono = (() => {
  // ルビーの指輪　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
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

  const base = new Uint8Array(size * size);
  const cx = 78;

  // Gold circular band (center y=92, hollow oval opening!)
  for (let y = 50; y < 138; y++) {
    for (let x = 28; x < 128; x++) {
      const dx = x - cx, dy = y - 92;
      const eOut = Math.hypot(dx / 42, dy / 40);
      const eIn = Math.hypot(dx / 27, (dy + 2) / 26);
      if (eOut > 1.0 || eIn < 1.0) continue;
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (eOut > 0.925 || eIn < 1.11) { base[idx] = 2; continue; }

      // Gleaming cylindrical gold hoop shading
      let dens = 2.6 + (dx / 42) * 3.8 + (dy / 40) * 3.4;
      if (dx < -10 && dy < 10) dens = 0.0;
      if (Math.abs(eOut - 0.80) < 0.04 && dy > 16) dens = 1.2; // lower specular gold rim
      if (dx > 16 && dy > 12) dens += 2.0;
      base[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
    }
  }

  // Ornate prong bezel + square cushion-cut ruby gem perched at top (x=58..98, y=22..60)
  for (let y = 20; y < 66; y++) {
    for (let x = 54; x < 102; x++) {
      const dx = Math.abs(x - cx), dy = Math.abs(y - 40);
      const dBox = Math.max(dx - 18, dy - 16);
      const dCh = (dx + dy - 28) * 0.7071;
      const dGem = Math.max(dBox, dCh);

      // Raised gold seat cuff under stone
      if (y >= 54 && y <= 63 && dx <= 22) {
        const idx = y * size + x;
        base[idx] = (y < 56 || y > 61 || dx > 19) ? 2 : (bayer[y & 3][x & 3] < (x > 80 ? 6 : 1) ? 2 : 1);
        continue;
      }
      if (dGem > 1.5) continue;
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (dGem > -1.4) { base[idx] = 2; continue; }

      // 4 bright little gold corner prongs gripping the ruby!
      if (dx > 11 && dy > 9) {
        base[idx] = (dx > 16 || dy > 14) ? 2 : 1;
        continue;
      }
      // Step-cut vivid ruby face with crisp table & white specular droplet
      if (dx < 9 && dy < 8) {
        if (Math.hypot((x - 73), (y - 35)) < 4.5) base[idx] = 1;
        else base[idx] = b < (x > 79 ? 8.5 : 5.5) ? 2 : 1;
      } else {
        let dens = 8.4 + ((x - 78) / 18) * 3.2 + ((y - 40) / 16) * 3.0;
        if (x < 74 && y < 38) dens = 1.6;
        base[idx] = b < clamp(dens, 1, 14.5) ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }
  function sparkle(cx0, cy0, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx0 + i, cy0, BLACK); plot(cx0, cy0 + i, BLACK);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(cx0 + i, cy0 + j, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx0 + i, cy0, WHITE); plot(cx0, cy0 + i, WHITE);
    }
    plot(cx0, cy0, WHITE);
  }
  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const ang = -0.14 + Math.sin(t * Math.PI / 24) * 0.08;
    const cos = Math.cos(ang), sin = Math.sin(ang);

    data.fill(0);
    for (let py = 12; py < 144; py++) {
      const ry = py - 84;
      const rowOff = py * size;
      for (let px = 12; px < 144; px++) {
        const rx = px - 78;
        const sx = Math.round(rx * cos + ry * sin + 78);
        const sy = Math.round(-rx * sin + ry * cos + 84);
        if (sx >= 0 && sx < size && sy >= 0 && sy < size) {
          const v = base[sy * size + sx];
          if (v) data[rowOff + px] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    if (t >= 6 && t < 20) {
      const r = Math.round(7.5 * pulse(t, 6, 11, 13, 20));
      if (r >= 2) sparkle(66, 36, r);
    }
    if (t >= 26 && t < 38) {
      const r = Math.round(5.5 * pulse(t, 26, 31, 32, 38));
      if (r >= 2) sparkle(50, 116, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return rubyring_mono;
},
function(){
const sapphirering_mono = (() => {
  // サファイアの指輪　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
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

  const base = new Uint8Array(size * size);
  const cx = 78;

  // Slender polished silver ring band
  for (let y = 52; y < 138; y++) {
    for (let x = 28; x < 128; x++) {
      const dx = x - cx, dy = y - 94;
      const eOut = Math.hypot(dx / 42, dy / 39);
      const eIn = Math.hypot(dx / 30, (dy + 1) / 28);
      if (eOut > 1.0 || eIn < 1.0) continue;
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (eOut > 0.93 || eIn < 1.09) { base[idx] = 2; continue; }

      let dens = 1.6 + (dx / 42) * 3.4 + (dy / 39) * 2.6;
      if (dx < -4 && dy < 8) dens = 0.0;
      if (dx > 16 && dy > 10) dens += 2.2;
      base[idx] = b < clamp(dens, 0, 13) ? 2 : 1;
    }
  }

  // Two small sparkling white accent stones flanking the central sapphire
  function drawSideStone(sx0, sy0, r) {
    for (let y = sy0 - r - 2; y <= sy0 + r + 2; y++) {
      for (let x = sx0 - r - 2; x <= sx0 + r + 2; x++) {
        const d = Math.hypot(x - sx0, y - sy0);
        if (d > r + 1.8) continue;
        const idx = y * size + x;
        base[idx] = d > r - 0.8 ? 2 : (x < sx0 + 2 && y < sy0 + 2 ? 1 : (bayer[y & 3][x & 3] < 4 ? 2 : 1));
      }
    }
  }
  drawSideStone(49, 54, 8);
  drawSideStone(107, 54, 8);

  // Central deep oval sapphire gem in silver bezel
  for (let y = 20; y < 66; y++) {
    for (let x = 56; x < 100; x++) {
      const nx = (x - cx) / 18, ny = (y - 42) / 20;
      const e = Math.hypot(nx, ny);
      if (e > 1.0) continue;
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (e > 0.86) { base[idx] = 2; continue; }
      if (e < 0.52) {
        base[idx] = (nx < 0.1 && ny < 0.1) ? 1 : (b < 3.5 + (nx + ny) * 3 ? 2 : 1);
      } else {
        let dens = 7.4 + nx * 3.6 + ny * 3.2;
        if (nx < -0.2 && ny < -0.2) dens = 1.6;
        base[idx] = b < clamp(dens, 1, 14.5) ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }
  function sparkle(cx0, cy0, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx0 + i, cy0, BLACK); plot(cx0, cy0 + i, BLACK);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(cx0 + i, cy0 + j, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx0 + i, cy0, WHITE); plot(cx0, cy0 + i, WHITE);
    }
    plot(cx0, cy0, WHITE);
  }
  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const ang = 0.12 + Math.sin(t * Math.PI / 24) * 0.085;
    const cos = Math.cos(ang), sin = Math.sin(ang);

    data.fill(0);
    for (let py = 12; py < 144; py++) {
      const ry = py - 84;
      const rowOff = py * size;
      for (let px = 12; px < 144; px++) {
        const rx = px - 78;
        const sx = Math.round(rx * cos + ry * sin + 78);
        const sy = Math.round(-rx * sin + ry * cos + 84);
        if (sx >= 0 && sx < size && sy >= 0 && sy < size) {
          const v = base[sy * size + sx];
          if (v) data[rowOff + px] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    if (t >= 10 && t < 24) {
      const r = Math.round(7.5 * pulse(t, 10, 16, 17, 24));
      if (r >= 2) sparkle(86, 28, r);
    }
    if (t >= 28 && t < 38) sparkle(48, 56, 4);
    if (t >= 34 && t < 44) sparkle(108, 60, 4);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sapphirering_mono;
},
function(){
const emeraldring_mono = (() => {
  // エメラルドの指輪　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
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

  // 0 empty, 1 white, 2 black, 3/4 emerald face for sweeping sheen
  const base = new Uint8Array(size * size);
  const cx = 78;

  // Thick carved arabesque gold hoop
  for (let y = 50; y < 138; y++) {
    for (let x = 26; x < 130; x++) {
      const dx = x - cx, dy = y - 92;
      const eOut = Math.hypot(dx / 44, dy / 40);
      const eIn = Math.hypot(dx / 27, (dy + 2) / 25);
      if (eOut > 1.0 || eIn < 1.0) continue;
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (eOut > 0.925 || eIn < 1.11) { base[idx] = 2; continue; }

      // Delicate arabesque scroll engraving along gold band shoulders
      const ang = Math.atan2(dy, dx);
      const scroll = Math.sin(ang * 14) * Math.cos((eOut - 0.72) * 26);
      let dens = 2.8 + (dx / 44) * 3.8 + (dy / 40) * 3.2;
      if (Math.abs(scroll) > 0.62 && eOut > 0.68 && eOut < 0.88) dens += 5.5;
      if (dx < -12 && dy < 8 && scroll <= 0.62) dens = 0.0;
      base[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
    }
  }

  // Horizontal rectangular chamfered emerald-cut gemstone set at top
  for (let y = 20; y < 60; y++) {
    for (let x = 50; x < 106; x++) {
      const dx = Math.abs(x - cx), dy = Math.abs(y - 39);
      const dBox = Math.max(dx - 24, dy - 16);
      const dCh = (dx + dy - 33) * 0.7071;
      const d = Math.max(dBox, dCh);
      if (d > 1.8) continue;
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (d > -1.4) { base[idx] = 2; continue; }

      const dIn = Math.max(Math.max(dx - 15, dy - 9), (dx + dy - 20) * 0.7071);
      if (Math.abs(dIn) < 1.3) { base[idx] = 2; continue; }
      if (dIn < 0) {
        let dens = (x < 78 && y < 39) ? 0.8 : 4.2;
        if (x > 80 && y > 39) dens = 6.5;
        base[idx] = b < dens ? 4 : 3;
      } else {
        let dens = 2.4;
        if (x < 74 && y < 38) dens = 0.0;
        else if (x > 86 && y > 38) dens = 10.2;
        else if (y > 46) dens = 8.4;
        else if (x > 92) dens = 7.4;
        base[idx] = b < clamp(dens, 0, 14) ? 4 : 3;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }
  function sparkle(cx0, cy0, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx0 + i, cy0, BLACK); plot(cx0, cy0 + i, BLACK);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(cx0 + i, cy0 + j, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx0 + i, cy0, WHITE); plot(cx0, cy0 + i, WHITE);
    }
    plot(cx0, cy0, WHITE);
  }
  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const ang = -0.10 + Math.sin(t * Math.PI / 24) * 0.08;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const sheenOn = Math.abs(ang + 0.10) < 0.045;
    const pos = 74 + ((t * 3.2) % 108);

    data.fill(0);
    for (let py = 12; py < 144; py++) {
      const ry = py - 84;
      const rowOff = py * size;
      for (let px = 12; px < 144; px++) {
        const rx = px - 78;
        const sx = Math.round(rx * cos + ry * sin + 78);
        const sy = Math.round(-rx * sin + ry * cos + 84);
        if (sx >= 0 && sx < size && sy >= 0 && sy < size) {
          const v = base[sy * size + sx];
          if (!v) continue;
          if (v === 3 || v === 4) {
            if (sheenOn && Math.abs((px + py * 0.72) - pos) < 4.5) data[rowOff + px] = WHITE;
            else data[rowOff + px] = v === 4 ? BLACK : WHITE;
          } else {
            data[rowOff + px] = v === 2 ? BLACK : WHITE;
          }
        }
      }
    }

    if (t >= 20 && t < 32) {
      const r = Math.round(6 * pulse(t, 20, 25, 26, 32));
      if (r >= 2) sparkle(78, 122, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return emeraldring_mono;
},
function(){
const guardamulet_mono = (() => {
  // 守護のアミュレット　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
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
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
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
  function polySDF(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }

  // Static slender silver V-chain layer
  const chainBuf = new Uint8Array(size * size);
  for (let y = 14; y < 68; y++) {
    for (let x = 40; x < 116; x++) {
      const dl = distSeg(x, y, 47, 18, 78, 60);
      const dr = distSeg(x, y, 109, 18, 78, 60);
      const d = Math.min(dl, dr);
      if (d > 4.2) continue;
      // Linked chain bead rhythm
      const link = Math.sin(y * 0.85) > -0.2;
      const idx = y * size + x;
      if (d > 2.2) chainBuf[idx] = 2;
      else chainBuf[idx] = link ? 1 : 2;
    }
  }

  // Winged silver shield medallion buffer (pivots around bail ring at 78, 60)
  const medBuf = new Uint8Array(size * size);
  const shieldOuter = [[54, 68], [78, 64], [102, 68], [100, 102], [78, 136], [56, 102]];
  const shieldInner = [[60, 74], [78, 71], [96, 74], [94, 100], [78, 126], [62, 100]];
  const lWing = [[56, 72], [20, 62], [28, 76], [34, 88], [46, 98], [58, 96]];
  const rWing = [[100, 72], [136, 62], [128, 76], [122, 88], [110, 98], [98, 96]];

  for (let y = 52; y < 140; y++) {
    for (let x = 16; x < 140; x++) {
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];

      // Small bail ring attaching shield to chain
      const dBail = Math.hypot(x - 78, y - 61);
      if (dBail <= 7.5 && y <= 68) {
        if (dBail > 4.6) medBuf[idx] = 2;
        else if (dBail > 2.2) medBuf[idx] = 1;
        continue;
      }

      // Carved feathered silver guardian wings
      const dLW = polySDF(x, y, lWing);
      const dRW = polySDF(x, y, rWing);
      if (dLW > 0 || dRW > 0) {
        const isL = dLW > 0;
        const dW = isL ? dLW : dRW;
        if (dW < 2.6) { medBuf[idx] = 2; continue; }
        const fLine = Math.abs(Math.sin((y - 64) * 0.44)) < 0.16;
        if (fLine) { medBuf[idx] = 2; continue; }
        let dens = (isL ? 1.2 : 3.2) + ((y - 62) / 36) * 3.8;
        if (isL && y < 74) dens = 0.0;
        medBuf[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
        continue;
      }

      // Shield body
      const dSh = polySDF(x, y, shieldOuter);
      if (dSh > 0) {
        if (dSh < 2.8) { medBuf[idx] = 2; continue; }
        const dIn = polySDF(x, y, shieldInner);
        if (dIn < 0) {
          // Polished beveled silver shield frame
          let dens = 1.6 + ((x - 54) / 48) * 3.8;
          if (x < 72 && y < 86) dens = 0.0;
          medBuf[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
        } else {
          if (dIn < 1.8) { medBuf[idx] = 2; continue; }
          // Recessed dark steel crest bed framing glowing oval blue gem
          const dGem = Math.hypot((x - 78) / 11, (y - 96) / 15);
          if (dGem <= 1.0) {
            if (dGem > 0.80) { medBuf[idx] = 2; continue; }
            let dens = 5.4 + ((x - 78) / 11) * 3.6 + ((y - 96) / 15) * 3.6;
            if (x < 77 && y < 94) dens = 0.0;
            medBuf[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
          } else {
            let dens = 8.4 + ((x - 54) / 48) * 2.8;
            if (Math.abs(x - 78) < 1.2) dens = 13.0;
            medBuf[idx] = b < clamp(dens, 5, 14.5) ? 2 : 1;
          }
        }
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }
  function sparkle(cx0, cy0, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx0 + i, cy0, BLACK); plot(cx0, cy0 + i, BLACK);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(cx0 + i, cy0 + j, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx0 + i, cy0, WHITE); plot(cx0, cy0 + i, WHITE);
    }
    plot(cx0, cy0, WHITE);
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const ang = Math.sin(t * Math.PI / 24) * 0.085;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const glow = 0.5 + 0.5 * Math.sin(t * Math.PI / 12);

    data.fill(0);
    for (let i = 0; i < chainBuf.length; i++) {
      const cv = chainBuf[i];
      if (cv) data[i] = cv === 2 ? BLACK : WHITE;
    }

    for (let py = 50; py < 144; py++) {
      const ry = py - 60;
      const rowOff = py * size;
      for (let px = 12; px < 144; px++) {
        const rx = px - 78;
        const sx = Math.round(rx * cos + ry * sin + 78);
        const sy = Math.round(-rx * sin + ry * cos + 60);
        if (sx >= 0 && sx < size && sy >= 0 && sy < size) {
          const v = medBuf[sy * size + sx];
          if (v) data[rowOff + px] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    // Pulsing central blue gem glow
    const gx = 78 - Math.sin(ang) * 36;
    const gy = 60 + Math.cos(ang) * 36;
    if (glow > 0.45) {
      const gr = 3 + glow * 4.5;
      for (let j = -8; j <= 8; j++) {
        for (let i = -6; i <= 6; i++) {
          if (Math.hypot(i / gr, j / (gr * 1.2)) <= 1.0) plot(gx + i, gy + j, WHITE);
        }
      }
    }
    if (glow > 0.85) sparkle(gx, gy, 7);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return guardamulet_mono;
},
function(){
const magicpendant_mono = (() => {
  // 魔法のペンダント　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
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
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  // Slender gold V-chain anchored at top corners
  const chainBuf = new Uint8Array(size * size);
  for (let y = 14; y < 66; y++) {
    for (let x = 42; x < 114; x++) {
      const d = Math.min(distSeg(x, y, 49, 18, 78, 60), distSeg(x, y, 107, 18, 78, 60));
      if (d > 4.0) continue;
      const link = Math.sin(y * 0.9) > -0.25;
      chainBuf[y * size + x] = (d > 2.1 || !link) ? 2 : 1;
    }
  }

  // Swinging teardrop amethyst pendant with gold star bail & gold bezel cup
  const pendBuf = new Uint8Array(size * size);
  for (let y = 50; y < 140; y++) {
    for (let x = 40; x < 116; x++) {
      const dx = x - 78;
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];

      // Small decorative star-shaped gold clasp bail (around y=64)
      const sd = Math.hypot(dx, y - 64);
      const sa = Math.atan2(y - 64, dx);
      const starR = 9.0 + Math.cos(sa * 4) * 3.8;
      if (sd <= starR && y < 74) {
        pendBuf[idx] = sd > starR - 2.3 ? 2 : (b < (dx > 0 ? 5.2 : 1.0) ? 2 : 1);
        continue;
      }

      // Teardrop purple amethyst body (y 66..134)
      const yn = (y - 66) / 68;
      if (yn < 0 || yn > 1) continue;
      const halfW = Math.sin(Math.pow(yn, 0.78) * Math.PI) * 30;
      const edge = halfW - Math.abs(dx);
      if (edge < 0) continue;
      if (edge < 2.8) { pendBuf[idx] = 2; continue; }

      // Sculpted gold filigree bezel rim wrapping bottom & sides slightly
      if (yn > 0.76 || (edge < 6.5 && yn > 0.45)) {
        if (Math.abs(edge - 6.5) < 1.3 || Math.abs(yn - 0.76) < 0.025) { pendBuf[idx] = 2; continue; }
        let gd = 2.0 + (dx / Math.max(1, halfW)) * 4.5 + (yn > 0.85 ? 2.5 : 0);
        if (dx < -4) gd = 0.0;
        pendBuf[idx] = b < clamp(gd, 0, 14) ? 2 : 1;
        continue;
      }

      // Translucent multi-faceted violet teardrop crystal
      const un = dx / Math.max(1, halfW);
      let dens = 4.2 + un * 4.8 + yn * 2.4;
      if (un < -0.22 && yn < 0.65) dens = 0.6;
      if (Math.hypot((dx + 9) / 7, (y - 98) / 11) < 1.0) dens = 0.0; // stark glossy white gem curve
      // Inner subtle vertical facet line
      if (Math.abs(un - 0.15) < 0.04) dens += 3.0;
      if (dens > 9.0 && (((x + y) & 3) === 0)) dens += 1.6;
      pendBuf[idx] = b < clamp(dens, 0, 14.5) ? 2 : 1;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }
  function sparkle(cx0, cy0, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx0 + i, cy0, BLACK); plot(cx0, cy0 + i, BLACK);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(cx0 + i, cy0 + j, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx0 + i, cy0, WHITE); plot(cx0, cy0 + i, WHITE);
    }
    plot(cx0, cy0, WHITE);
  }
  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const ang = Math.sin(t * Math.PI / 24) * 0.10;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const glow = 0.5 + 0.5 * Math.sin(t * Math.PI / 16);

    data.fill(0);
    for (let i = 0; i < chainBuf.length; i++) {
      const cv = chainBuf[i];
      if (cv) data[i] = cv === 2 ? BLACK : WHITE;
    }

    for (let py = 48; py < 144; py++) {
      const ry = py - 60;
      const rowOff = py * size;
      for (let px = 28; px < 128; px++) {
        const rx = px - 78;
        const sx = Math.round(rx * cos + ry * sin + 78);
        const sy = Math.round(-rx * sin + ry * cos + 60);
        if (sx >= 0 && sx < size && sy >= 0 && sy < size) {
          const v = pendBuf[sy * size + sx];
          if (v) data[rowOff + px] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    const gx = 78 - Math.sin(ang) * 40;
    const gy = 60 + Math.cos(ang) * 40;
    if (glow > 0.52) {
      for (let j = -7; j <= 7; j++) {
        for (let i = -5; i <= 5; i++) {
          if (Math.hypot(i / 5.5, j / 7.0) <= 1.0) plot(gx + i, gy + j, WHITE);
        }
      }
    }
    if (t >= 8 && t < 20) {
      const r = Math.round(6 * pulse(t, 8, 13, 14, 20));
      if (r >= 2) sparkle(78, 64, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return magicpendant_mono;
}
]);
