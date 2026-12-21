window.pixelBatch("2641-mono",[
function(){
const spaceport_base_mono = (() => {
  // 宇宙基地　12fps・48コマ
  const size = 156;
  const canvas = document.createElement("canvas");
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
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  const base = new Uint8Array(size * size);

  for (let y = 14; y <= 140; y++) {
    for (let x = 10; x <= 146; x++) {
      const idx = y * size + x;
      let val = 0;

      // Launch gantry lattice tower right (x 98..126, y 28..128)
      if (x >= 98 && x <= 126 && y >= 28 && y <= 128) {
        const edge = x <= 100 || x >= 124 || y <= 30;
        const floor = ((y - 28) % 14 < 2.2);
        const cross = Math.abs(((x - 98) - ((y - 28) % 14) * 2.0)) < 1.5 ||
                      Math.abs(((126 - x) - ((y - 28) % 14) * 2.0)) < 1.5;
        if (edge || floor || cross) val = 2;
        else val = 0;
      }
      // Top spire lightning mast
      if (Math.abs(x - 112) <= 1.2 && y >= 16 && y <= 30) val = 2;
      // Side gantry access arm
      if (x >= 80 && x <= 100 && ((y >= 46 && y <= 50) || (y >= 74 && y <= 78))) val = 2;

      // Hexagonal white geodesic dome base left (cx=56, cy=118)
      const dx = x - 56, dy = y - 118;
      const dr = Math.hypot(dx / 38, dy / 40);
      if (y <= 122 && dr <= 1.0) {
        if (dr > 0.92 || y > 119) val = 2;
        else {
          // Crisp geodesic hexagonal/triangular panel ribs
          const ribH = Math.abs(Math.sin((y - 78) * 0.22)) < 0.08;
          const ribV = Math.abs(Math.sin((dx / (14 + (y - 78) * 0.45)) * Math.PI)) < 0.1;
          val = (ribH || ribV) ? 2 : tone(x, y, clamp(1.0 + (dx > 10 ? 3.8 : 0) + (y > 106 ? 2.2 : 0), 0.2, 8.8));
        }
      }
      // Airlock bay door on dome front
      if (x >= 46 && x <= 66 && y >= 102 && y <= 122) {
        if (x < 48 || x > 64 || y < 104) val = 2;
        else val = (Math.abs(x - 56) < 1) ? 2 : tone(x, y, 8.4);
      }

      // Parabolic radar support mast left (x 34..38, y 70..92)
      if (x >= 34 && x <= 38 && y >= 70 && y <= 92) val = 2;

      // Heavy wide launch platform base plinth (y 119..134)
      if (x >= 14 && x <= 142 && y >= 121 && y <= 134) {
        if (x < 16 || x > 140 || y < 123 || y > 131) val = 2;
        else val = ((x - 14) % 18 === 0) ? 2 : tone(x, y, y > 126 ? 6.8 : 2.2);
      }

      base[idx] = val;
    }
  }

  const baseU32 = new Uint32Array(size * size);
  for (let i = 0; i < base.length; i++) {
    const v = base[i];
    baseU32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
  }

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 6 && xi < size - 6 && yi >= 6 && yi < size - 6) data[yi * size + xi] = c;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    data.set(baseU32);

    // Slowly panning parabolic radar dish on left tower mast
    const pan = Math.sin(phase) * 0.45;
    const cx = 36, cy = 66;
    const ca = Math.cos(pan), sa = Math.sin(pan);
    for (let y = cy - 15; y <= cy + 15; y++) {
      for (let x = cx - 15; x <= cx + 15; x++) {
        const dx = x - cx, dy = y - cy;
        const lx = ca * dx + sa * dy;
        const ly = -sa * dx + ca * dy;
        const bowl = Math.hypot(lx / 11, (ly + 2) / 5.5);
        if (ly >= -6 && ly <= 4 && bowl <= 1.0 && (ly >= -2 || bowl >= 0.45)) {
          data[y * size + x] = (bowl > 0.82 || ly > 2.2) ? BLACK : WHITE;
        }
        // Antenna needle
        if (distSeg(lx, ly, 0, -2, 0, -11) < 1.2) data[y * size + x] = BLACK;
      }
    }

    // Alternating red/blue beacon lights blinking atop gantry tower
    const blinkA = (t % 24) < 12;
    for (let oy = -2; oy <= 2; oy++) {
      for (let ox = -2; ox <= 2; ox++) {
        if (Math.hypot(ox, oy) <= 2.3) {
          plot(112 + ox, 16 + oy, Math.hypot(ox, oy) > 1.3 ? BLACK : (blinkA ? WHITE : BLACK));
          plot(100 + ox, 31 + oy, Math.hypot(ox, oy) > 1.3 ? BLACK : (!blinkA ? WHITE : BLACK));
          plot(124 + ox, 31 + oy, Math.hypot(ox, oy) > 1.3 ? BLACK : (!blinkA ? WHITE : BLACK));
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return spaceport_base_mono;
},
function(){
const cyber_skyscraper_mono = (() => {
  // サイバー高層ビル　12fps・48コマ
  const size = 164;
  const canvas = document.createElement("canvas");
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

  // 0 empty, 1 white, 2 black, 3 dark glass facade with neon streaks
  const base = new Uint8Array(size * size);
  const cx = 82;

  for (let y = 11; y <= 152; y++) {
    for (let x = 32; x <= 132; x++) {
      const idx = y * size + x;
      let val = 0;

      // Dual rooftop communication spires
      if ((Math.abs(x - 82) <= 1.5 && y >= 12 && y <= 38) ||
          (Math.abs(x - 70) <= 1.2 && y >= 22 && y <= 38)) {
        val = 2;
      }

      // Upper stepped penthouse tier (x 60..104, y 34..54)
      if (x >= 60 && x <= 104 && y >= 34 && y <= 54) {
        val = (x < 63 || x > 101 || y < 37) ? 2 : 3;
      }

      // Mid tower shaft (x 48..116, y 52..92)
      if (x >= 48 && x <= 116 && y >= 52 && y <= 92) {
        val = (x < 51 || x > 113 || y < 55) ? 2 : 3;
      }

      // Wide lower tower body (x 38..126, y 90..146)
      if (x >= 38 && x <= 126 && y >= 90 && y <= 146) {
        val = (x < 41 || x > 123 || y < 93 || y > 143) ? 2 : 3;
      }

      // Lower glowing cyber lobby entrance
      if (x >= 66 && x <= 98 && y >= 124 && y <= 143) {
        if (x < 68 || x > 96 || y < 126) val = 2;
        else val = tone(x, y, y % 4 === 0 ? 10 : 1.5);
      }

      base[idx] = val;
    }
  }

  const baseU32 = new Uint32Array(size * size);
  for (let i = 0; i < base.length; i++) {
    const v = base[i];
    baseU32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const bandY = 148 - (t / 48) * 124;
    data.set(baseU32);

    // Dark skyscraper curtain wall with crisp vertical neon ribbons flowing UPWARD
    for (let y = 37; y <= 142; y++) {
      const rowOff = y * size;
      for (let x = 41; x <= 123; x++) {
        if (base[rowOff + x] !== 3) continue;
        // Crisp glowing vertical cyber strips on building flanks
        const onStripL = (x >= 44 && x <= 46) || (x >= 53 && x <= 55 && y < 92) || (x >= 65 && x <= 67 && y < 54);
        const onStripR = (x >= 118 && x <= 120) || (x >= 109 && x <= 111 && y < 92) || (x >= 97 && x <= 99 && y < 54);
        const isFlow = Math.abs(((y - bandY + 180) % 42) - 10) < 4.5;
        const isHoriz = ((y - 38) % 18 === 0) && isFlow;
        const winRow = ((y - 40) % 6 < 3) && ((x - 42) % 8 < 5);

        if (onStripL || onStripR) {
          data[rowOff + x] = isFlow ? WHITE : (bayer[y & 3][x & 3] < 6.5 ? BLACK : WHITE);
        } else if (isHoriz) {
          data[rowOff + x] = WHITE;
        } else if (winRow) {
          const lit = ((x * 7 + y * 13) % 11 === 0) || (Math.abs(y - bandY) < 6);
          data[rowOff + x] = lit ? WHITE : (bayer[y & 3][x & 3] < 12.2 ? BLACK : WHITE);
        } else {
          data[rowOff + x] = bayer[y & 3][x & 3] < 13.8 ? BLACK : WHITE;
        }
      }
    }

    // Blinking rooftop red aviation beacon
    const blink = (t % 16) < 8;
    for (let oy = -2; oy <= 2; oy++) {
      for (let ox = -2; ox <= 2; ox++) {
        if (Math.hypot(ox, oy) <= 2.4) {
          data[(12 + oy) * size + (82 + ox)] = (Math.hypot(ox, oy) > 1.3) ? BLACK : (blink ? WHITE : BLACK);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cyber_skyscraper_mono;
},
function(){
const orbital_elevator_base_mono = (() => {
  // 軌道エレベーター基地　12fps・48コマ
  const size = 164;
  const canvas = document.createElement("canvas");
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
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  // 0 empty, 1 white, 2 black, 3 energy ring collar at base
  const base = new Uint8Array(size * size);
  const cx = 82;

  for (let y = 10; y <= 152; y++) {
    for (let x = 14; x <= 150; x++) {
      const idx = y * size + x;
      let val = 0;

      // Gleaming slender vertical tether pillar reaching high upward (y 11..126)
      if (y >= 11 && y <= 126 && Math.abs(x - cx) <= 8.5) {
        if (Math.abs(x - cx) > 6.5 || y === 11) val = 2;
        else {
          const seam = (y - 11) % 12 === 0;
          val = seam ? 2 : tone(x, y, x > cx + 2 ? 6.8 : (x < cx - 2 ? 0.6 : 2.2));
        }
      }

      // Flanking diagonal stabilizer buttresses bracing tower onto pedestal
      if (distSeg(x, y, 82, 78, 38, 128) < 5.5 || distSeg(x, y, 82, 78, 126, 128) < 5.5) {
        const d1 = Math.min(distSeg(x, y, 82, 78, 38, 128), distSeg(x, y, 82, 78, 126, 128));
        val = d1 > 3.6 ? 2 : tone(x, y, x > cx ? 7.2 : 2.4);
      }

      // Beveled hexagonal steel pedestal base (y 118..148)
      if (y >= 118 && y <= 148) {
        const u = (y - 118) / 30;
        const hw = u < 0.45 ? 36 + u * 62 : 64 - (u - 0.45) * 40;
        if (Math.abs(x - cx) <= hw) {
          if (Math.abs(x - cx) > hw - 2.6 || y < 120 || y > 145) val = 2;
          else if (y >= 129 && y <= 136) {
            val = 3; // glowing pulsing base cyan energy ring band
          } else {
            const facet = Math.abs(x - cx) % 18 < 1.2;
            val = facet ? 2 : tone(x, y, x > cx + 16 ? 7.8 : (y > 136 ? 6.4 : 2.0));
          }
        }
      }

      base[idx] = val;
    }
  }

  const baseU32 = new Uint32Array(size * size);
  for (let i = 0; i < base.length; i++) {
    const v = base[i];
    baseU32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    data.set(baseU32);

    // Pulsing luminous energy ring wrapping base collar
    const glow = 0.55 + 0.45 * Math.sin(phase * 2);
    for (let y = 129; y <= 136; y++) {
      const rowOff = y * size;
      for (let x = 22; x <= 142; x++) {
        if (base[rowOff + x] !== 3) continue;
        const edge = y === 129 || y === 136;
        if (edge) data[rowOff + x] = BLACK;
        else data[rowOff + x] = bayer[y & 3][x & 3] < (1 - glow) * 6.5 ? BLACK : WHITE;
      }
    }

    // Gleaming elevator capsule pod gliding smoothly up & down the tether spire
    const podY = Math.round(66 + Math.sin(phase) * 42);
    for (let y = podY - 9; y <= podY + 9; y++) {
      for (let x = cx - 12; x <= cx + 12; x++) {
        const edge = Math.abs(x - cx) >= 10 || Math.abs(y - podY) >= 7.5;
        if (Math.hypot((x - cx) / 12, (y - podY) / 9) <= 1.0) {
          if (edge || Math.hypot((x - cx) / 12, (y - podY) / 9) > 0.82) data[y * size + x] = BLACK;
          else data[y * size + x] = (Math.abs(y - podY) <= 2) ? WHITE : (bayer[y & 3][x & 3] < 3.6 ? BLACK : WHITE);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return orbital_elevator_base_mono;
},
function(){
const fusion_reactor_mono = (() => {
  // 核融合炉施設　12fps・48コマ
  const size = 156;
  const canvas = document.createElement("canvas");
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
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  // 0 empty, 1 white, 2 black, 3 central plasma containment core cavity
  const base = new Uint8Array(size * size);
  const cx = 78, cy = 78;

  for (let y = 14; y <= 142; y++) {
    for (let x = 14; x <= 142; x++) {
      const idx = y * size + x;
      let val = 0;

      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx / 56, dy / 52);

      // Donut-shaped armored white tokamak containment torus
      if (r <= 1.0) {
        if (r < 0.44) {
          val = 3; // dark central plasma cavity
        } else if (r > 0.945 || r < 0.49) {
          val = 2;
        } else {
          // Segmented radial cooling plates & bolted ribs
          const ang = Math.atan2(dy, dx);
          const seam = Math.abs(Math.sin(ang * 6)) < 0.08;
          const ring = Math.abs(r - 0.72) < 0.024;
          if (seam || ring) {
            val = 2;
          } else {
            const shade = 1.2 + (dx / 56) * 4.2 + (dy / 52) * 2.8 + (r > 0.85 ? 2.0 : 0);
            val = tone(x, y, clamp(shade, 0.2, 12.2));
          }
        }
      }

      // Heavy bottom support cradle pedestal
      if (y >= 116 && y <= 136 && Math.abs(dx) <= 44) {
        if (y > 133 || Math.abs(dx) > 41 || (y < 119 && Math.abs(dx) > 32)) val = 2;
        else val = (Math.abs(dx) % 16 === 0) ? 2 : tone(x, y, dx > 12 ? 7.6 : 2.6);
      }

      base[idx] = val;
    }
  }

  const baseU32 = new Uint32Array(size * size);
  for (let i = 0; i < base.length; i++) {
    const v = base[i];
    baseU32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    data.set(baseU32);

    // Pulsing expanding/contracting luminous plasma sphere in center void
    const pulse = 0.5 + 0.5 * Math.sin(phase * 2);
    const coreR = 9.0 + pulse * 8.5;
    for (let y = 52; y <= 104; y++) {
      const rowOff = y * size;
      for (let x = 52; x <= 104; x++) {
        if (base[rowOff + x] !== 3) continue;
        const d = Math.hypot(x - cx, y - cy);
        if (d <= coreR * 0.55) {
          data[rowOff + x] = WHITE;
        } else if (d <= coreR) {
          const dens = ((d - coreR * 0.55) / (coreR * 0.45)) * 10.5;
          data[rowOff + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
        } else {
          data[rowOff + x] = bayer[y & 3][x & 3] < 14.5 ? BLACK : WHITE;
        }
      }
    }

    // Sequential blinking cooling indicator lamps spaced around outer torus ring
    const act = Math.floor((t / 48) * 12);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const lx = Math.round(cx + Math.cos(a) * 40);
      const ly = Math.round(cy + Math.sin(a) * 37);
      const lit = (i === act || i === (act + 6) % 12);
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          if (Math.hypot(ox, oy) <= 2.2) {
            data[(ly + oy) * size + (lx + ox)] = Math.hypot(ox, oy) > 1.2 ? BLACK : (lit ? WHITE : BLACK);
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return fusion_reactor_mono;
},
function(){
const bio_dome_mono = (() => {
  // バイオドーム　12fps・48コマ
  const size = 156;
  const canvas = document.createElement("canvas");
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
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  // 0 empty, 1 white, 2 black, 3 glass geodesic dome interior
  const base = new Uint8Array(size * size);
  const cx = 78, cy = 112;

  for (let y = 38; y <= 134; y++) {
    for (let x = 10; x <= 146; x++) {
      const idx = y * size + x;
      let val = 0;

      // White concrete polygonal dome base pedestal (y 108..126)
      if (x >= 16 && x <= 140 && y >= 108 && y <= 126) {
        if (x < 19 || x > 137 || y < 110 || y > 123) val = 2;
        else val = tone(x, y, y > 118 ? 6.2 : 1.4);
        // Central airlock entrance portal
        if (x >= 68 && x <= 88 && y >= 112 && y <= 125) {
          val = (x < 70 || x > 86 || y < 114) ? 2 : tone(x, y, 8.8);
        }
      }

      // Hemisphere glass bio-dome (cx=78, cy=110, rx=58, ry=64)
      const dx = x - cx, dy = y - 110;
      const dr = Math.hypot(dx / 58, dy / 64);
      if (y <= 110 && dr <= 1.0) {
        if (dr > 0.945) val = 2;
        else val = 3;
      }

      base[idx] = val;
    }
  }

  const baseU32 = new Uint32Array(size * size);
  for (let i = 0; i < base.length; i++) {
    const v = base[i];
    baseU32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    data.set(baseU32);

    const shinePos = -24 + (t / 48) * 165;
    const mistY = 104 - (t / 48) * 44;

    for (let y = 46; y <= 109; y++) {
      const rowOff = y * size;
      for (let x = 20; x <= 136; x++) {
        if (base[rowOff + x] !== 3) continue;
        const dx = x - cx, dy = y - 110;

        // Geodesic steel hexagonal/triangular frame mullions
        const lat = Math.abs(Math.sin((dy / 16) * Math.PI)) < 0.085;
        const lon = Math.abs(Math.sin((dx / (14 + (y - 46) * 0.45)) * Math.PI)) < 0.09;
        if (lat || lon) {
          data[rowOff + x] = BLACK;
          continue;
        }

        // Sliding curved glass specular glint
        const diag = (x - 20) + (y - 46) * 0.9;
        if (Math.abs(diag - shinePos) < 8.0) {
          data[rowOff + x] = WHITE;
          continue;
        }

        // Lush forest canopy silhouettes inside dome
        const inCrown = Math.hypot((x - 58) / 18, (y - 88) / 16) < 1.0 ||
                        Math.hypot((x - 98) / 16, (y - 90) / 14) < 1.0 ||
                        Math.hypot((x - 78) / 14, (y - 78) / 14) < 1.0;
        const inTrunk = (Math.abs(x - 58) < 2.2 && y > 95) || (Math.abs(x - 98) < 2.0 && y > 96) || (Math.abs(x - 78) < 2.2 && y > 88);

        // Rising fine mist puff inside bio-dome
        const inMist = Math.hypot((x - (78 + Math.sin(phase) * 14)) / 15, (y - mistY) / 7) < 1.0;
        if (inMist) {
          data[rowOff + x] = bayer[y & 3][x & 3] < 1.4 ? BLACK : WHITE;
        } else if (inTrunk) {
          data[rowOff + x] = BLACK;
        } else if (inCrown) {
          const leaf = hash2(Math.floor(x / 3), Math.floor(y / 3));
          data[rowOff + x] = bayer[y & 3][x & 3] < (8.8 + leaf * 4.5) ? BLACK : WHITE;
        } else {
          data[rowOff + x] = bayer[y & 3][x & 3] < 1.8 ? BLACK : WHITE;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bio_dome_mono;
},
function(){
const desert_oasis_house_mono = (() => {
  // 日干しれんがの家　12fps・48コマ
  const size = 156;
  const canvas = document.createElement("canvas");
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
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  // 0 empty, 1 white, 2 black, 3 upper arched curtain pane
  const base = new Uint8Array(size * size);

  for (let y = 24; y <= 134; y++) {
    for (let x = 14; x <= 144; x++) {
      const idx = y * size + x;
      let val = 0;

      // Exterior stepped adobe staircase ascending right side (x 102..136, y 64..128)
      if (x >= 102 && x <= 136 && y >= 64 && y <= 128) {
        const stepIdx = Math.floor((y - 64) / 10);
        const stepEndX = 108 + stepIdx * 5;
        if (x <= stepEndX) {
          const ry = (y - 64) % 10;
          if (x > stepEndX - 2 || ry < 2 || y > 125) val = 2;
          else val = tone(x, y, ry < 5 ? 1.8 : 6.4);
        }
      }

      // Square sun-baked adobe mudbrick house body (x 22..106, y 52..128)
      if (x >= 22 && x <= 106 && y >= 52 && y <= 128) {
        if (x < 25 || x > 103 || y < 55 || y > 125) val = 2;
        else {
          const plaster = hash2(Math.floor(x / 6), Math.floor(y / 6));
          val = tone(x, y, clamp(1.8 + (x > 88 ? 2.6 : 0) + (plaster - 0.5) * 2.0, 0.2, 7.6));
          // Projecting wooden roof beam ends (vigas) along upper parapet
          if (y >= 59 && y <= 63 && ((x - 28) % 14 < 5)) val = 2;
        }
      }

      // Rooftop awning support poles (left x=30, right x=96, y 32..53)
      if (y >= 32 && y <= 53 && (Math.abs(x - 30) <= 1.5 || Math.abs(x - 96) <= 1.5)) val = 2;

      // Small arched lower doorway center-left (x 50..70, y 92..125)
      const dx = x - 60, dy = y - 102;
      if ((y <= 102 && Math.hypot(dx, dy) <= 10) || (y > 102 && y <= 125 && Math.abs(dx) <= 10)) {
        if ((y <= 102 && Math.hypot(dx, dy) > 8.0) || Math.abs(dx) > 8.0) val = 2;
        else val = tone(x, y, 12.2);
      }

      // Twin arched upper panes with blue swaying curtains
      for (const wx of [40, 82]) {
        const wdx = x - wx, wdy = y - 78;
        if ((y <= 78 && Math.hypot(wdx, wdy) <= 7.5) || (y > 78 && y <= 89 && Math.abs(wdx) <= 7.5)) {
          if ((y <= 78 && Math.hypot(wdx, wdy) > 5.8) || Math.abs(wdx) > 5.8 || y > 87.5) val = 2;
          else val = 3;
        }
      }

      base[idx] = val;
    }
  }

  const baseU32 = new Uint32Array(size * size);
  for (let i = 0; i < base.length; i++) {
    const v = base[i];
    baseU32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    data.set(baseU32);

    // Gently billowing rooftop red cloth sunshade canopy
    for (let x = 28; x <= 98; x++) {
      const u = (x - 28) / 70;
      const sag = Math.sin(u * Math.PI) * 5.0 + Math.sin(phase * 2 + u * 4) * 1.6;
      const yt = Math.round(31 + sag);
      for (let y = yt; y <= yt + 6; y++) {
        if (y === yt || y === yt + 6 || x === 28 || x === 98) data[y * size + x] = BLACK;
        else data[y * size + x] = bayer[y & 3][x & 3] < 8.8 ? BLACK : WHITE;
      }
    }

    // Swaying blue cloth curtains fluttering in the arched panes
    const flutter = Math.sin(phase * 2) * 2.2;
    for (const wx of [40, 82]) {
      for (let y = 73; y <= 87; y++) {
        const rowOff = y * size;
        const u = (y - 73) / 14;
        const cEdge = wx - 2 + Math.round(flutter * u);
        for (let x = wx - 5; x <= wx + 5; x++) {
          if (base[rowOff + x] !== 3) continue;
          if (x <= cEdge) data[rowOff + x] = bayer[y & 3][x & 3] < 8.6 ? BLACK : WHITE;
          else data[rowOff + x] = bayer[y & 3][x & 3] < 13.8 ? BLACK : WHITE;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return desert_oasis_house_mono;
},
function(){
const nomad_yurt_mono = (() => {
  // 遊牧民のゲル　12fps・48コマ
  const size = 156;
  const canvas = document.createElement("canvas");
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
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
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
  function polyDist(px, py, pts) {
    let d = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }

  const base = new Uint8Array(size * size);
  const cx = 78;
  const roofPoly = [[60, 46], [96, 46], [136, 80], [20, 80]];

  for (let y = 38; y <= 134; y++) {
    for (let x = 14; x <= 142; x++) {
      const idx = y * size + x;
      let val = 0;

      // Cylindrical white felt-covered yurt wall (x 22..134, y 78..126)
      if (x >= 22 && x <= 134 && y >= 78 && y <= 126) {
        if (x < 25 || x > 131 || y > 123) val = 2;
        else if (y >= 88 && y <= 98) {
          // Crisp geometric diamond/zigzag red decorative band
          const zz = Math.abs(((x - 22) % 12) - 6) < 2.2 && Math.abs(y - 93) <= 3.5;
          val = (y === 88 || y === 98) ? 2 : (zz ? 1 : tone(x, y, 10.6));
        } else {
          // Luminous white felt shading curving softly toward edges
          const nx = (x - cx) / 56;
          val = tone(x, y, clamp(0.6 + Math.pow(Math.max(0, nx), 2) * 5.2 + (y < 83 ? 3.2 : 0), 0.2, 8.8));
        }
      }

      // Central wooden arched yurt entrance door (x 64..92, y 92..124)
      if (x >= 64 && x <= 92 && y >= 92 && y <= 124) {
        if (x < 67 || x > 89 || y < 95 || Math.abs(x - cx) < 1) val = 2;
        else val = tone(x, y, 9.8);
      }

      // Conical radial felt roof with wooden ribs converging to central toono skylight
      const dR = polyDist(x, y, roofPoly);
      if (dR >= 0) {
        if (dR < 2.8 || y > 77) val = 2;
        else {
          const seam = Math.abs(((x - cx) / (10 + (y - 46) * 0.5)) * 2.5 - Math.round(((x - cx) / (10 + (y - 46) * 0.5)) * 2.5)) < 0.08;
          val = seam ? tone(x, y, 7.6) : tone(x, y, clamp(0.8 + (x > cx + 10 ? 3.2 : 0), 0.2, 6.2));
        }
      }

      // Round central wooden skylight crown (toono, y 42..50)
      if (Math.hypot((x - cx) / 18, (y - 46) / 5.5) <= 1.0) {
        val = Math.hypot((x - cx) / 18, (y - 46) / 5.5) > 0.78 ? 2 : tone(x, y, 10.6);
      }

      // Low ground curve bottom rim
      if (y >= 122 && y <= 130 && Math.abs(x - cx) <= 58) {
        val = (y > 127 || Math.abs(x - cx) > 56) ? 2 : tone(x, y, 5.2);
      }

      base[idx] = val;
    }
  }

  const baseU32 = new Uint32Array(size * size);
  for (let i = 0; i < base.length; i++) {
    const v = base[i];
    baseU32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    data.set(baseU32);

    // Slender curling white hearth smoke ribbon rising from skylight crown
    for (let y = 14; y <= 44; y++) {
      const h = (44 - y) / 30;
      const sx = cx + Math.sin(phase * 2 + h * 5.0) * (2.5 + h * 5.5);
      const r = 2.6 + h * 2.4;
      for (let x = Math.floor(sx - r - 1); x <= Math.ceil(sx + r + 1); x++) {
        const d = Math.abs(x - sx);
        if (d <= r + 0.8) data[y * size + x] = d > r - 0.6 ? BLACK : WHITE;
      }
    }

    // Swaying decorative red hanging cords flanking doorway top
    for (const dx of [-17, 17]) {
      const sway = Math.sin(phase * 2 + (dx > 0 ? 0.5 : 0)) * 2.6;
      for (let y = 89; y <= 108; y++) {
        const u = (y - 89) / 19;
        const x = Math.round(cx + dx + sway * u * u);
        data[y * size + x] = BLACK;
        data[y * size + x + 1] = WHITE;
        data[y * size + x + 2] = BLACK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return nomad_yurt_mono;
},
function(){
const stilt_house_mono = (() => {
  // 高床式住居　12fps・48コマ
  const size = 156;
  const canvas = document.createElement("canvas");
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
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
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
  function polyDist(px, py, pts) {
    let d = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }

  // 0 empty, 1 white, 2 black, 3 shimmering oval pool water
  const base = new Uint8Array(size * size);
  const cx = 78;
  const roofPoly = [[cx, 18], [134, 62], [22, 62]];

  for (let y = 14; y <= 142; y++) {
    for (let x = 12; x <= 144; x++) {
      const idx = y * size + x;
      let val = 0;

      // Narrow oval water basin around timber stilt feet
      const dW = Math.hypot((x - cx) / 58, (y - 126) / 14);
      if (dW <= 1.0) val = dW > 0.94 ? 2 : 3;

      // 4 sturdy timber pilings + angled diagonal braces
      for (const px of [38, 60, 96, 118]) {
        if (Math.abs(x - px) <= 3.6 && y >= 92 && y <= 127) {
          val = Math.abs(x - px) > 2.2 ? 2 : tone(x, y, x > px ? 9.8 : 4.2);
        }
      }
      if (distSeg(x, y, 38, 102, 60, 120) < 2.0 || distSeg(x, y, 118, 102, 96, 120) < 2.0) val = 2;

      // Short wooden ladder descending from veranda center (x 70..86, y 92..126)
      if ((Math.abs(x - 71) <= 1.5 || Math.abs(x - 85) <= 1.5) && y >= 92 && y <= 126) val = 2;
      if (x >= 70 && x <= 86 && y >= 95 && y <= 122 && ((y - 95) % 6 < 2)) val = 2;

      // Elevated wooden plank cabin & balcony deck (x 28..128, y 58..95)
      if (x >= 28 && x <= 128 && y >= 87 && y <= 95) {
        val = (x < 30 || x > 126 || y < 89 || y > 93) ? 2 : tone(x, y, 5.2);
      }
      if (x >= 38 && x <= 118 && y >= 58 && y <= 88) {
        if (x < 41 || x > 115) val = 2;
        else if (y < 64) val = tone(x, y, 12.8);
        else val = ((x - 38) % 8 === 0) ? 2 : tone(x, y, x > 98 ? 7.4 : 3.2);
      }
      // Dark doorway opening
      if (x >= 68 && x <= 88 && y >= 66 && y <= 88) {
        val = (x < 70 || x > 86 || y < 68) ? 2 : tone(x, y, 12.6);
      }

      // Thick layered straw thatch roof with engraved vertical stalk ribs
      const dR = polyDist(x, y, roofPoly);
      if (dR >= 0) {
        if (dR < 2.8 || y > 59) val = 2;
        else {
          const row = Math.floor((y - 18) / 10);
          const ry = (y - 18) % 10;
          const stalk = ((x + row * 3) % 4 === 0);
          val = (ry > 8.2) ? 2 : tone(x, y, clamp((stalk ? 8.8 : 2.8) + (x > 90 ? 3.0 : 0), 0.5, 13.8));
        }
      }

      base[idx] = val;
    }
  }

  const baseU32 = new Uint32Array(size * size);
  for (let i = 0; i < base.length; i++) {
    const v = base[i];
    baseU32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    data.set(baseU32);

    // Gentle expanding ripples around timber pilings in pool
    const rp = t / 48;
    for (let y = 112; y <= 140; y++) {
      const rowOff = y * size;
      for (let x = 20; x <= 136; x++) {
        if (base[rowOff + x] !== 3) continue;
        let isW = false;
        for (const px of [38, 60, 96, 118]) {
          const d = Math.hypot((x - px) / 1.7, (y - 127) / 0.55);
          if (Math.abs(d - (3 + rp * 9)) < 0.85 || Math.abs(d - (3 + ((rp + 0.5) % 1) * 9)) < 0.85) isW = true;
        }
        data[rowOff + x] = isW ? WHITE : (bayer[y & 3][x & 3] < (y > 127 ? 7.6 : 5.2) ? BLACK : WHITE);
      }
    }

    // Small draped hanging cloth banner beneath front eave fluttering softly
    for (let y = 62; y <= 78; y++) {
      const u = (y - 62) / 16;
      const sway = Math.round(Math.sin(phase * 2 + u * 2.5) * 3.0 * u);
      for (let x = 50 + sway; x <= 60 + sway; x++) {
        const edge = x === 50 + sway || x === 60 + sway || y === 62 || y === 78;
        data[y * size + x] = edge ? BLACK : (bayer[y & 3][x & 3] < 8.4 ? BLACK : WHITE);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return stilt_house_mono;
},
function(){
const alpine_chalet_mono = (() => {
  // アルプスの山小屋　12fps・48コマ
  const size = 156;
  const canvas = document.createElement("canvas");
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
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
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
  function polyDist(px, py, pts) {
    let d = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }

  // 0 empty, 1 white, 2 black, 3 glowing warm chalet lattice panes
  const base = new Uint8Array(size * size);
  const cx = 78;
  const roofPoly = [[cx, 26], [142, 74], [136, 82], [78, 38], [20, 82], [14, 74]];
  const gableFace = [[26, 76], [cx, 36], [130, 76], [130, 134], [26, 134]];

  for (let y = 18; y <= 140; y++) {
    for (let x = 12; x <= 144; x++) {
      const idx = y * size + x;
      let val = 0;

      // Stone chimney rising left behind gable (x 34..50, y 28..74)
      if (x >= 34 && x <= 50 && y >= 32 && y <= 74) {
        if (x < 36 || x > 48) val = 2;
        else {
          const ry = (y - 32) % 7;
          val = ry === 0 ? 2 : tone(x, y, x > 43 ? 8.2 : 2.8);
        }
      }
      if (x >= 31 && x <= 53 && y >= 27 && y <= 34) {
        val = (x < 33 || x > 51 || y < 29 || y > 32) ? 2 : tone(x, y, 1.5);
      }

      // Main chalet facade (stone ground wall + upper timber logs)
      const dGF = polyDist(x, y, gableFace);
      if (dGF >= 0) {
        if (dGF < 2.8 || y > 131) val = 2;
        else if (y >= 106) {
          // Ground stone-masonry foundation wall
          const row = Math.floor((y - 106) / 8);
          const ry = (y - 106) % 8;
          const rx = (x + (row & 1) * 9) % 18;
          const bn = hash2(Math.floor(x / 18), row * 11);
          val = (ry === 0 || rx === 0) ? 2 : tone(x, y, clamp(3.6 + (x > 96 ? 2.6 : 0) + (bn - 0.5) * 2.5, 0.5, 13.5));
        } else {
          // Dark horizontal log-cabin timber wall
          const log = (y - 40) % 7 === 0;
          val = log ? 2 : tone(x, y, x > 98 ? 8.6 : 4.8);
        }
      }

      // Arched plank door centered on lower stone story
      if (x >= 68 && x <= 88 && y >= 112 && y <= 132) {
        if (x < 70 || x > 86 || y < 114) val = 2;
        else val = (Math.abs(x - cx) % 4 < 1) ? 2 : tone(x, y, 9.6);
      }

      // Glowing alpine lattice panes flanking door & on balcony
      for (const [wx0, wx1, wy0, wy1] of [[38, 56, 112, 126], [100, 118, 112, 126], [52, 68, 68, 84], [88, 104, 68, 84]]) {
        if (x >= wx0 && x <= wx1 && y >= wy0 && y <= wy1) {
          const mx = (wx0 + wx1) / 2, my = (wy0 + wy1) / 2;
          if (x < wx0 + 2 || x > wx1 - 2 || y < wy0 + 2 || y > wy1 - 2 || Math.abs(x - mx) < 1.1 || Math.abs(y - my) < 1.1) val = 2;
          else val = 3;
        }
      }

      // Carved wooden balcony railing & blooming flower boxes (x 24..132, y 84..99)
      if (x >= 24 && x <= 132 && y >= 84 && y <= 98) {
        if (y >= 92) {
          val = (x < 26 || x > 130 || y === 92 || y === 98) ? 2 : tone(x, y, 7.6);
        } else {
          const bal = (x - 24) % 7 < 2;
          if (y === 84 || bal) val = 2;
        }
      }
      // Crisp little blooming flower boxes along balcony
      for (const bx of [44, 78, 112]) {
        if (x >= bx - 10 && x <= bx + 10 && y >= 81 && y <= 88) {
          if (y >= 84) val = (x === bx - 10 || x === bx + 10 || y === 88) ? 2 : tone(x, y, 9.2);
          else {
            const fl = Math.hypot((x - (bx - 5)), y - 82) <= 2.6 ||
                       Math.hypot((x - bx), y - 81) <= 2.8 ||
                       Math.hypot((x - (bx + 5)), y - 82) <= 2.6;
            if (fl) val = 1;
          }
        }
      }

      // Steep wide overhanging dark-timber shingle roof
      const dR = polyDist(x, y, roofPoly);
      if (dR >= 0) {
        if (dR < 2.8) val = 2;
        else {
          const row = Math.floor((y - 26) / 6);
          const ry = (y - 26) % 6;
          val = ry < 1.1 ? 2 : tone(x, y, x > cx ? 8.8 : 3.6);
        }
      }

      base[idx] = val;
    }
  }

  const baseU32 = new Uint32Array(size * size);
  for (let i = 0; i < base.length; i++) {
    const v = base[i];
    baseU32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    data.set(baseU32);

    // Warmly glowing flickering chalet lattice panes
    const glow = 0.56 + 0.44 * Math.sin(phase * 2);
    for (let y = 70; y <= 124; y++) {
      const rowOff = y * size;
      for (let x = 40; x <= 116; x++) {
        if (base[rowOff + x] !== 3) continue;
        data[rowOff + x] = bayer[y & 3][x & 3] < (1 - glow) * 4.2 ? BLACK : WHITE;
      }
    }

    // Soft puffy white smoke rising from left stone chimney (y >= 6)
    for (let k = 0; k < 3; k++) {
      const u = ((t / 48) + k / 3) % 1;
      const sx = 42 + Math.sin(u * Math.PI * 2 + k) * 3 - u * 4;
      const sy = 25 - u * 14;
      const r = 3.8 + u * 3.2;
      if (sy - r >= 5) {
        const x0 = Math.floor(sx - r - 1), x1 = Math.ceil(sx + r + 1);
        const y0 = Math.floor(sy - r - 1), y1 = Math.ceil(sy + r + 1);
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const d = Math.hypot(x - sx, y - sy);
            if (d <= r) data[y * size + x] = d > r - 1.3 ? BLACK : (bayer[y & 3][x & 3] < 1.2 ? BLACK : WHITE);
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return alpine_chalet_mono;
},
function(){
const lighthouse_outpost_mono = (() => {
  // 浮遊灯台基地　12fps・48コマ
  const size = 164;
  const canvas = document.createElement("canvas");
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
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  const cx = 82;

  // Bake lighthouse sprite into offscreen buffer (y 18..136) so we can smoothly hover bob it!
  const buf = new Uint8Array(size * size);
  for (let y = 18; y <= 136; y++) {
    for (let x = 28; x <= 136; x++) {
      const idx = y * size + x;
      let val = 0;

      // Craggy floating inverted rock cone island underside (y 96..134)
      if (y >= 96 && y <= 134) {
        const u = (y - 96) / 38;
        const hw = (1 - u) * 34 + Math.sin(y * 0.45) * 3.0;
        if (Math.abs(x - cx) <= hw) {
          if (Math.abs(x - cx) > hw - 2.6 || y < 98 || y > 132) val = 2;
          else {
            const facet = Math.sin(x * 0.25 + y * 0.14);
            val = tone(x, y, clamp(6.6 + (x > cx ? 3.8 : 0) + facet * 2.2, 1.0, 14.2));
          }
        }
      }

      // Gleaming horizontal metal anti-gravity halo ring encircling rock island (cy=102)
      const rRing = Math.hypot((x - cx) / 50, (y - 102) / 10.5);
      if (y >= 94 && rRing <= 1.0 && rRing >= 0.72) {
        if (rRing > 0.94 || rRing < 0.77) val = 2;
        else val = tone(x, y, (y < 101 && x < cx + 10) ? 1.2 : 6.2);
      }

      // Tapered black-and-white striped lighthouse tower (y 44..98)
      if (y >= 44 && y <= 98) {
        const u = (y - 44) / 54;
        const hw = 12 + u * 8;
        if (Math.abs(x - cx) <= hw) {
          if (Math.abs(x - cx) > hw - 2.4) val = 2;
          else {
            const stripe = Math.floor((y - 44) / 13.5) & 1;
            const dens = stripe ? (x > cx + 4 ? 13.6 : 10.6) : (x > cx + 6 ? 4.2 : 0.4);
            val = tone(x, y, dens);
          }
        }
      }

      // Upper gallery deck & iron railing (y 40..47)
      if (x >= 63 && x <= 101 && y >= 40 && y <= 47) {
        if (x < 65 || x > 99 || y < 42 || y > 45) val = 2;
        else val = tone(x, y, 4.2);
      }

      // Glass lantern cupola room (y 28..42, x 72..92)
      if (x >= 72 && x <= 92 && y >= 28 && y <= 42) {
        if (x < 74 || x > 90) val = 2;
        else val = 1;
      }

      // Conical dark red lighthouse dome roof cap (y 20..30)
      if (y >= 20 && y <= 30) {
        const u = (y - 20) / 10;
        const hw = u * 13;
        if (Math.abs(x - cx) <= hw) {
          val = (Math.abs(x - cx) > hw - 2.2 || y > 28) ? 2 : tone(x, y, x > cx ? 10.5 : 6.2);
        }
      }

      buf[idx] = val;
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    data.fill(0);

    const bob = Math.round(Math.sin(phase) * 5.0);

    // Sweeping luminous lighthouse searchlight beam fanning left & right across top!
    const sweep = Math.sin(phase) * 0.85;
    const beamY = 34 + bob;
    for (let dir of [-1, 1]) {
      const len = 58 * (dir > 0 ? Math.max(0.25, 0.7 + sweep * 0.5) : Math.max(0.25, 0.7 - sweep * 0.5));
      for (let d = 10; d <= len; d++) {
        const bx = cx + dir * d;
        const spread = 2.0 + d * 0.16;
        for (let y = Math.floor(beamY - spread); y <= Math.ceil(beamY + spread); y++) {
          const xi = Math.round(bx);
          if (xi < 6 || xi >= size - 6 || y < 6 || y >= size - 6) continue;
          const dist = Math.abs(y - beamY) / spread;
          if (dist > 0.85) data[y * size + xi] = BLACK;
          else {
            const dens = (d / len) * 6.0 + dist * 2.5;
            data[y * size + xi] = bayer[y & 3][xi & 3] < dens ? BLACK : WHITE;
          }
        }
      }
    }

    // Blit bobbing floating lighthouse base sprite
    for (let y = 18; y <= 136; y++) {
      const ty = y + bob;
      if (ty < 4 || ty >= size - 4) continue;
      const sOff = y * size;
      const dOff = ty * size;
      for (let x = 28; x <= 136; x++) {
        const v = buf[sOff + x];
        if (v) data[dOff + x] = v === 2 ? BLACK : WHITE;
      }
    }

    // Pulsing cyan anti-gravity thruster glow cone beneath floating island tip
    const pulse = 0.5 + 0.5 * Math.sin(phase * 2);
    const thrTop = 134 + bob;
    const thrLen = Math.round(10 + pulse * 6);
    for (let dy = 0; dy <= thrLen; dy++) {
      const y = thrTop + dy;
      if (y >= size - 4) break;
      const w = (1 - dy / (thrLen + 1)) * 10;
      for (let x = Math.floor(cx - w - 1); x <= Math.ceil(cx + w + 1); x++) {
        const dx = Math.abs(x - cx);
        if (dx <= w + 1.0) {
          data[y * size + x] = dx > w - 0.5 ? BLACK : WHITE;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return lighthouse_outpost_mono;
}
]);
