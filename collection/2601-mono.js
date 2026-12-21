window.pixelBatch("2601-mono",[
function(){
const fortress_citadel_mono = (() => {
  // 石造りの城塞　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3 dynamic portcullis archway
  const base = new Uint8Array(size * size);

  function stoneWall(x, y, x0, y0, x1, y1, shadeBase, ch) {
    const edge = x < x0 + 2 || x > x1 - 2 || y < y0 + 2 || y > y1 - 2;
    if (edge) return 2;
    const row = Math.floor((y - y0) / ch);
    const ry = (y - y0) % ch;
    const shift = (row & 1) * 10 + Math.floor(hash2(row, 19) * 4);
    const bw = 20;
    const col = Math.floor((x - x0 + shift) / bw);
    const rx = (x - x0 + shift) % bw;
    if (ry === 0 || rx === 0) return 2;
    const bn = hash2(col + row * 31, row * 17 + 5);
    let d = shadeBase + (bn - 0.5) * 3.2;
    // Bevel light top-left, shadow bottom-right inside each block
    if (ry === 1) d -= 2.2;
    else if (ry === ch - 1) d += 2.6;
    if (rx === 1) d -= 1.8;
    else if (rx === bw - 1) d += 2.0;
    // Crisp woodcut corner moss/crack flecks
    if (bn > 0.86 && ry > 2 && rx > 3 && rx < bw - 3) d += 2.8;
    return tone(x, y, clamp(d, 0.2, 14.5));
  }

  function inMerlons(x, y, x0, x1, yTop, yBot, merW, gapW) {
    if (x < x0 || x > x1 || y < yTop || y > yBot) return false;
    const step = merW + gapW;
    const pos = (x - x0) % step;
    return pos < merW || (x >= x1 - merW + 1);
  }

  // Fill static fortress masonry
  for (let y = 16; y <= 140; y++) {
    for (let x = 14; x <= 142; x++) {
      const idx = y * size + x;
      let val = 0;

      // Center curtain wall (x 40..116, y 60..136)
      if (x >= 40 && x <= 116 && y >= 60 && y <= 136) {
        const shade = 2.8 + (x - 40) / 76 * 4.4 + (y > 120 ? 1.8 : 0);
        val = stoneWall(x, y, 40, 60, 116, 136, shade, 9);
        // Battlement parapet overhang band
        if (y >= 60 && y <= 67) {
          val = (y < 62 || y > 65 || x < 42 || x > 114) ? 2 : tone(x, y, (x > 84 ? 6.2 : 2.2));
        }
        // Subtle recessed wall corbels beneath parapet
        if (y >= 68 && y <= 73) {
          const cx = (x - 40) % 10;
          if (cx < 5) val = (cx === 0 || cx === 4 || y === 73) ? 2 : tone(x, y, 5.5);
          else val = tone(x, y, 10.5);
        }
        // Small narrow embrasure slits flanking gatehouse
        if (y >= 82 && y <= 96 && (Math.abs(x - 51) <= 2 || Math.abs(x - 105) <= 2)) {
          val = 2;
        }
      }

      // Curtain wall merlons (y 51..60)
      if (inMerlons(x, y, 41, 115, 51, 61, 10, 8)) {
        const mEdge = y < 53 || x <= 42 || x >= 114;
        const pos = (x - 41) % 18;
        if (mEdge || pos === 0 || pos === 9) val = 2;
        else val = tone(x, y, y < 55 ? 1.0 : (x > 82 ? 5.8 : 2.8));
      }

      // Left flanking tower (x 18..46, y 38..136)
      const inLT = x >= 18 && x <= 46 && y >= 43 && y <= 136;
      const inLTP = x >= 15 && x <= 49 && y >= 37 && y <= 46;
      const inLTM = inMerlons(x, y, 15, 49, 28, 38, 7, 5);
      if (inLT) {
        const u = (x - 18) / 28;
        const shade = u < 0.55 ? 1.6 + u * 2.4 : 6.0 + (u - 0.55) * 8.0;
        val = stoneWall(x, y, 18, 43, 46, 136, shade, 9);
        // Dark shadow band under parapet
        if (y >= 46 && y <= 50) val = tone(x, y, 12.2);
        // Arrow slits
        if ((y >= 59 && y <= 75 && Math.abs(x - 32) <= 2) ||
            (y >= 92 && y <= 108 && Math.abs(x - 32) <= 2)) {
          val = 2;
        }
        if ((y === 65 && Math.abs(x - 32) <= 4) || (y === 98 && Math.abs(x - 32) <= 4)) val = 2;
      }
      if (inLTP) {
        if (x < 17 || x > 47 || y < 39 || y > 44) val = 2;
        else val = tone(x, y, x > 36 ? 7.0 : 1.5);
      }
      if (inLTM) {
        const pos = (x - 15) % 12;
        if (y < 30 || pos === 0 || pos === 6 || x === 15 || x === 49) val = 2;
        else val = tone(x, y, x > 36 ? 6.2 : 1.4);
      }

      // Right flanking tower (x 110..138, y 38..136)
      const inRT = x >= 110 && x <= 138 && y >= 43 && y <= 136;
      const inRTP = x >= 107 && x <= 141 && y >= 37 && y <= 46;
      const inRTM = inMerlons(x, y, 107, 141, 28, 38, 7, 5);
      if (inRT) {
        const u = (x - 110) / 28;
        const shade = u < 0.45 ? 3.2 + u * 4.0 : 7.8 + (u - 0.45) * 6.5;
        val = stoneWall(x, y, 110, 43, 138, 136, shade, 9);
        if (y >= 46 && y <= 50) val = tone(x, y, 12.8);
        if ((y >= 59 && y <= 75 && Math.abs(x - 124) <= 2) ||
            (y >= 92 && y <= 108 && Math.abs(x - 124) <= 2)) {
          val = 2;
        }
        if ((y === 65 && Math.abs(x - 124) <= 4) || (y === 98 && Math.abs(x - 124) <= 4)) val = 2;
      }
      if (inRTP) {
        if (x < 109 || x > 139 || y < 39 || y > 44) val = 2;
        else val = tone(x, y, x > 125 ? 9.5 : 3.2);
      }
      if (inRTM) {
        const pos = (x - 107) % 12;
        if (y < 30 || pos === 0 || pos === 6 || x === 107 || x === 141) val = 2;
        else val = tone(x, y, x > 125 ? 8.8 : 2.8);
      }

      // Central gatehouse surround & pointed/round stone arch
      const gx = x - 78, gy = y - 103;
      const inArchFrame = (y <= 103 && Math.hypot(gx, gy) <= 23.5) ||
                          (y > 103 && y <= 135 && Math.abs(gx) <= 23.5);
      const inArchOpen = (y <= 103 && Math.hypot(gx, gy) <= 17.0) ||
                         (y > 103 && y <= 133 && Math.abs(gx) <= 17.0);
      if (inArchFrame) {
        if (inArchOpen) {
          val = 3;
        } else {
          // Carved voussoir arch stones radiating from center
          const r = Math.hypot(gx, gy);
          if (r > 21.5 || r < 18.8 || Math.abs(gx) > 21.5 || Math.abs(gx) < 18.5) {
            val = 2;
          } else {
            const ang = Math.atan2(gy, gx);
            const spoke = y <= 103 ? Math.abs(((ang + Math.PI) * 11 / Math.PI) % 1 - 0.5) < 0.09
                                   : ((y - 103) % 8 === 0);
            if (spoke) val = 2;
            else val = tone(x, y, (gx > 2 ? 7.8 : 2.2) + (r < 20 ? 1.5 : 0));
          }
        }
      }

      // Heavy foundation plinth across bottom (y 131..139)
      if (x >= 16 && x <= 140 && y >= 131 && y <= 139) {
        if (y < 133 || y > 136 || x < 18 || x > 138) val = 2;
        else {
          const joint = (x - 16) % 16 === 0;
          val = joint ? 2 : tone(x, y, y > 134 ? 9.5 : 4.2);
        }
      }

      // Flag masts left & right (x 32, x 124, y 16..28)
      if (y >= 16 && y <= 29 && (Math.abs(x - 32) <= 1 || Math.abs(x - 124) <= 1)) {
        val = 2;
      }
      if (Math.hypot(x - 32, y - 16) < 2.2 || Math.hypot(x - 124, y - 16) < 2.2) val = 2;

      base[idx] = val;
    }
  }

  // Pre-bake base into Uint32Array for super-fast frame copy
  const baseU32 = new Uint32Array(size * size);
  for (let i = 0; i < base.length; i++) {
    const v = base[i];
    baseU32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
  }

  function drawFlag(mx, my, phase) {
    const len = 18;
    for (let dx = 1; dx <= len; dx++) {
      const wave = Math.sin(phase - dx * 0.42) * (0.4 + dx * 0.12);
      const halfH = Math.max(0.8, 5.2 * (1 - dx / (len + 3)));
      const cy = my + 5 + wave;
      const y0 = Math.floor(cy - halfH) - 1;
      const y1 = Math.ceil(cy + halfH) + 1;
      const xi = mx + dx;
      for (let yi = y0; yi <= y1; yi++) {
        if (xi < 0 || xi >= size || yi < 0 || yi >= size) continue;
        const dist = Math.abs(yi - cy);
        const onOutline = dist > halfH - 0.9 || dx === 1 || dx === len;
        if (dist > halfH + 0.6) continue;
        if (onOutline) {
          data[yi * size + xi] = BLACK;
        } else {
          // Dark engraved red pennant with crisp white wind-ripple stripe
          const fold = Math.sin(phase * 1.0 - dx * 0.52);
          const dens = fold > 0.35 ? 3.5 : 11.2;
          data[yi * size + xi] = bayer[yi & 3][xi & 3] < dens ? BLACK : WHITE;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    data.set(baseU32);

    // Subtle portcullis gate lift & drop inside central archway
    const lift = Math.round(5.5 + 4.5 * Math.sin(phase));
    const gateBot = 132 - lift;
    for (let y = 86; y <= 133; y++) {
      const rowOff = y * size;
      for (let x = 61; x <= 95; x++) {
        if (base[rowOff + x] !== 3) continue;
        if (y <= gateBot) {
          const barX = ((x - 61) % 6);
          const barY = ((y - gateBot + 120) % 9);
          const isIron = barX < 2 || barY < 2;
          if (isIron) {
            // Iron grid bars with crisp white top-left metallic glint
            const glint = (barX === 0 && (y % 4 !== 0)) || (barY === 0 && barX > 0 && x % 3 === 0);
            data[rowOff + x] = glint ? WHITE : BLACK;
          } else {
            // Deep shadowy gate tunnel behind bars
            const depth = 13.8 - (y - 86) * 0.04;
            data[rowOff + x] = bayer[y & 3][x & 3] < depth ? BLACK : WHITE;
          }
        } else {
          // Cavernous open gap underneath raised portcullis spikes
          const spike = ((x - 61) % 6) === 0 || ((x - 61) % 6) === 1;
          if (spike && y <= gateBot + 3 && y - gateBot <= (barSpike(x))) {
            data[rowOff + x] = BLACK;
          } else {
            const glow = y > 128 ? 9.5 : 14.8;
            data[rowOff + x] = bayer[y & 3][x & 3] < glow ? BLACK : WHITE;
          }
        }
      }
    }

    // Two small red pennants fluttering to the right
    drawFlag(33, 17, phase * 2);
    drawFlag(125, 17, phase * 2 + 0.8);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
  function barSpike(x) {
    return ((x - 61) % 6) === 0 ? 3 : 2;
  }
})();
return fortress_citadel_mono;
},
function(){
const wizard_tower_mono = (() => {
  // 魔導師の尖塔　12fps・48コマ
  const size = 160;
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

  // 0 empty, 1 white, 2 black, 3 dynamic star pane glass
  const base = new Uint8Array(size * size);
  const cx = 80;
  const roofPoly = [
    [cx, 25], [116, 68], [112, 72], [48, 72], [44, 68]
  ];

  for (let y = 20; y <= 146; y++) {
    for (let x = 36; x <= 124; x++) {
      const idx = y * size + x;
      let val = 0;

      // Cylindrical dark stone tower shaft (x 56..104, y 70..136)
      const halfW = y > 118 ? 24 + (y - 118) * 0.45 : 22 + (y - 70) * 0.04;
      const dx = x - cx;
      if (y >= 70 && y <= 141 && Math.abs(dx) <= halfW) {
        if (Math.abs(dx) > halfW - 2.4 || y > 138) {
          val = 2;
        } else {
          // Cylindrical shading: lit left-center, rich woodcut dark shade on right
          const nx = dx / halfW;
          const row = Math.floor((y - 70) / 8);
          const ry = (y - 70) % 8;
          const shift = (row & 1) * 8;
          const rx = ((Math.round(x - cx + 40 + shift)) % 16);
          if (ry === 0 || rx === 0) val = 2;
          else {
            const bn = hash2(Math.floor((x + shift) / 16), row * 13);
            let dens = 4.6 + nx * 6.2 + (nx < -0.3 ? -1.4 : 0) + (bn - 0.5) * 2.2;
            if (y < 76) dens += 5.5; // deep cast eave shadow
            if (y > 132) dens += 2.2;
            val = tone(x, y, clamp(dens, 0.5, 14.5));
          }
        }
      }

      // Base arched wooden door on lower-left (matching 16bit)
      const doorX = x - 67, doorY = y - 122;
      const inDoor = (y <= 122 && Math.hypot(doorX, doorY) <= 8.5) ||
                     (y > 122 && y <= 138 && Math.abs(doorX) <= 8.5);
      if (inDoor) {
        if ((y <= 122 && Math.hypot(doorX, doorY) > 6.5) ||
            (y > 122 && Math.abs(doorX) > 6.5) || y > 137) val = 2;
        else {
          const plank = Math.abs(doorX) % 4 < 1.0;
          val = plank ? 2 : tone(x, y, doorX > 1 ? 10.5 : 7.5);
        }
      }

      // Corbel gallery ring under conical roof (y 69..76)
      if (y >= 69 && y <= 76 && Math.abs(dx) <= 27) {
        if (Math.abs(dx) > 24.5 || y < 71 || y > 74) val = 2;
        else {
          const notch = ((x - 53) % 7) < 2;
          val = notch ? 2 : tone(x, y, dx > 6 ? 9.5 : 3.2);
        }
      }

      // Tall conical shingled roof with curved eaves
      const dRoof = polyDist(x, y, roofPoly);
      if (dRoof >= 0) {
        if (dRoof < 2.6 || y > 69) val = 2;
        else {
          const v = (y - 25) / 45;
          const row = Math.floor((y - 25) / 7);
          const ry = (y - 25) % 7;
          const rxShift = (row & 1) * 5;
          const segW = 7 + v * 5;
          const localX = (dx + 60 + rxShift) % segW;
          const nx = dx / (Math.max(4, v * 36));
          if (ry < 1.2 || localX < 1.1) val = 2;
          else {
            // Crisp dark-blue slate roof with luminous white highlight band on left
            let dens = 6.2 + nx * 6.0 + (ry > 4.8 ? 2.2 : 0);
            if (nx < -0.25 && nx > -0.68 && ry < 4.5) dens = 1.6;
            if (nx > 0.55) dens = 12.2;
            val = tone(x, y, clamp(dens, 0.4, 14.8));
          }
        }
      }

      // Golden finial collar at roof apex (y 22..29)
      if (Math.hypot(x - cx, y - 27) <= 4.8) {
        val = Math.hypot(x - cx, y - 27) > 2.8 ? 2 : 1;
      }

      // Wrapping external spiral stone staircase descending right-to-front-left
      const stairSteps = 8;
      for (let s = 0; s < stairSteps; s++) {
        const sy = 80 + s * 6;
        // sweeps around right flank x=104..112 down toward front x=62..96
        const t = s / (stairSteps - 1);
        const sx = cx + Math.cos(-0.2 + t * 1.95) * (25 - t * 2);
        const sw = 10;
        const sh = 6;
        if (x >= sx - sw / 2 && x <= sx + sw / 2 && y >= sy && y <= sy + sh) {
          const edge = x <= sx - sw / 2 + 1.4 || x >= sx + sw / 2 - 1.4 || y <= sy + 1.2 || y >= sy + sh - 1.2;
          if (edge) val = 2;
          else val = tone(x, y, y < sy + 3 ? 1.2 : 9.8);
        }
      }

      // Star-shaped round pane centered at (80, 96)
      const wx = x - cx, wy = y - 96;
      const wr = Math.hypot(wx, wy);
      if (wr <= 13.8) {
        if (wr > 11.2) val = 2;
        else if (wr > 9.4) val = tone(x, y, 2.2); // thin light stone ring
        else val = 3; // dynamic star pane
      }

      // Decorative narrow lower stone base ledge
      if (y >= 137 && y <= 143 && Math.abs(dx) <= 32) {
        if (y < 139 || y > 141 || Math.abs(dx) > 30) val = 2;
        else val = tone(x, y, dx > 8 ? 8.5 : 3.2);
      }

      base[idx] = val;
    }
  }

  const baseU32 = new Uint32Array(size * size);
  for (let i = 0; i < base.length; i++) {
    const v = base[i];
    baseU32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function drawStar(px, py, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(px + i, py, BLACK);
      plot(px, py + i, BLACK);
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(px + i, py, WHITE);
      plot(px, py + i, WHITE);
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    data.set(baseU32);

    // Animated pulsing star pane
    const glow = 0.55 + 0.45 * Math.sin(phase * 2);
    for (let y = 85; y <= 107; y++) {
      const rowOff = y * size;
      for (let x = 69; x <= 91; x++) {
        if (base[rowOff + x] !== 3) continue;
        const wx = x - cx, wy = y - 96;
        const r = Math.hypot(wx, wy);
        // 5-pointed star cutout inside dark frame
        const ang = Math.atan2(wy, wx) + Math.PI / 2;
        const starR = 4.6 + 3.8 * Math.cos(ang * 5);
        if (r < starR) {
          const dens = Math.max(0, (r / 8.5) * 4.5 - glow * 3.8);
          data[rowOff + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
        } else {
          data[rowOff + x] = bayer[y & 3][x & 3] < 13.5 ? BLACK : WHITE;
        }
      }
    }

    // Floating pulsing crystal atop conical roof
    const cy = Math.round(17 + Math.sin(phase) * 1.4);
    const pulse = 0.5 + 0.5 * Math.sin(phase * 2);
    const cH = 9, cW = 5.5 + pulse * 0.8;
    for (let y = cy - cH - 1; y <= cy + cH + 1; y++) {
      for (let x = cx - 8; x <= cx + 8; x++) {
        const dx = Math.abs(x - cx), dy = Math.abs(y - cy);
        const norm = dx / cW + dy / cH;
        if (norm > 1.25) continue;
        if (norm > 0.86) data[y * size + x] = BLACK;
        else {
          const facet = (x < cx && y < cy) ? 0.2 : (x > cx ? 7.0 - pulse * 5.0 : 2.5 - pulse * 2.0);
          data[y * size + x] = bayer[y & 3][x & 3] < facet ? BLACK : WHITE;
        }
      }
    }

    // Twinkling aura rays around crystal
    const rayR = Math.round(4 + 4 * pulse);
    if (pulse > 0.35) {
      drawStar(cx - 11, cy - 3, Math.max(2, rayR - 2));
      drawStar(cx + 12, cy + 1, Math.max(2, rayR - 3));
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return wizard_tower_mono;
},
function(){
const guild_hall_mono = (() => {
  // 冒険者ギルド会館　12fps・48コマ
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
  const roofPoly = [
    [68, 28], [122, 66], [122, 73], [14, 73], [14, 66]
  ];

  for (let y = 26; y <= 140; y++) {
    for (let x = 12; x <= 144; x++) {
      const idx = y * size + x;
      let val = 0;

      // Stone chimney rising on right behind roof (x 102..120, y 32..70)
      if (x >= 102 && x <= 120 && y >= 34 && y <= 70) {
        if (x < 104 || x > 118 || y < 36) val = 2;
        else {
          const row = Math.floor((y - 34) / 7);
          const ry = (y - 34) % 7;
          const rx = (x + (row & 1) * 5) % 10;
          val = (ry === 0 || rx === 0) ? 2 : tone(x, y, x > 112 ? 7.8 : 2.6);
        }
      }
      if (x >= 99 && x <= 123 && y >= 30 && y <= 37) {
        val = (x < 101 || x > 121 || y < 32 || y > 35) ? 2 : tone(x, y, 1.5);
      }

      // Main 2-story white plaster facade (x 24..116, y 70..131)
      if (x >= 24 && x <= 116 && y >= 70 && y <= 131) {
        if (x < 27 || x > 113) val = 2;
        else if (y < 75) val = tone(x, y, 12.2); // eave cast shadow
        else {
          // Crisp white plaster base with light woodcut shading on right edge
          let dens = x > 98 ? 4.2 : 0.6;
          // Heavy dark half-timber framing posts, horizontal girts & diagonal braces
          const inPost = Math.abs(x - 28) < 2.2 || Math.abs(x - 52) < 2.1 ||
                         Math.abs(x - 88) < 2.1 || Math.abs(x - 112) < 2.2;
          const inBeam = (y >= 98 && y <= 102) || (y >= 73 && y <= 77) || (y >= 127 && y <= 130);
          const diagL = distSeg(x, y, 28, 100, 52, 76) < 2.0 || distSeg(x, y, 28, 128, 52, 101) < 2.0;
          const diagR = distSeg(x, y, 112, 100, 88, 76) < 2.0 || distSeg(x, y, 112, 128, 88, 101) < 2.0;
          if (inPost || inBeam || diagL || diagR) {
            val = (x % 3 === 0 && y % 3 === 0) ? tone(x, y, 9.0) : 2;
          } else {
            val = tone(x, y, dens);
          }
        }
      }

      // Upper 3 bright leaded casement panes (y 80..95)
      const panes2 = [[33, 47], [60, 80], [93, 107]];
      for (const [px0, px1] of panes2) {
        if (x >= px0 && x <= px1 && y >= 81 && y <= 94) {
          const mid = (px0 + px1) / 2;
          if (x < px0 + 2 || x > px1 - 2 || y < 83 || y > 92 || Math.abs(x - mid) < 1.1 || Math.abs(y - 87.5) < 1.1) {
            val = 2;
          } else {
            val = tone(x, y, (x + y) % 9 < 3 ? 0.4 : 3.2);
          }
        }
      }

      // Lower flanking leaded panes
      const panes1 = [[33, 47], [93, 107]];
      for (const [px0, px1] of panes1) {
        if (x >= px0 && x <= px1 && y >= 106 && y <= 122) {
          const mid = (px0 + px1) / 2;
          if (x < px0 + 2 || x > px1 - 2 || y < 108 || y > 120 || Math.abs(x - mid) < 1.1 || Math.abs(y - 114) < 1.1) {
            val = 2;
          } else {
            val = tone(x, y, (x + y) % 9 < 3 ? 0.4 : 3.0);
          }
        }
      }

      // Arched heavy timber entrance door (center x 59..81, y 105..131)
      const dx = x - 70, dy = y - 113;
      const inDoor = (y <= 113 && Math.hypot(dx, dy) <= 10.5) || (y > 113 && y <= 131 && Math.abs(dx) <= 10.5);
      if (inDoor) {
        if ((y <= 113 && Math.hypot(dx, dy) > 8.4) || (y > 113 && Math.abs(dx) > 8.4)) val = 2;
        else {
          const plank = Math.abs(dx) % 4 < 1;
          val = plank ? 2 : tone(x, y, dx > 2 ? 10.2 : 7.5);
          if (Math.hypot(x - 75, y - 121) < 1.6) val = 1; // brass knob
        }
      }

      // Steep pitched shingle roof
      const dRoof = polyDist(x, y, roofPoly);
      if (dRoof >= 0) {
        if (dRoof < 2.8 || y > 70) val = 2;
        else {
          const row = Math.floor((y - 28) / 8);
          const ry = (y - 28) % 8;
          const off = (row & 1) * 6;
          const rx = (x + off) % 12;
          if (ry < 1.2 || rx < 1.1) val = 2;
          else {
            const nx = (x - 68) / 54;
            let dens = 4.6 + nx * 4.2 + (ry > 5.5 ? 2.2 : 0);
            if (nx < -0.1 && ry < 3.5) dens = 1.4;
            val = tone(x, y, clamp(dens, 0.3, 13.8));
          }
        }
      }

      // Stone foundation plinth (y 130..138)
      if (x >= 20 && x <= 120 && y >= 130 && y <= 138) {
        if (x < 22 || x > 118 || y < 132 || y > 135) val = 2;
        else val = ((x - 20) % 12 === 0) ? 2 : tone(x, y, y > 133 ? 6.8 : 2.6);
      }

      base[idx] = val;
    }
  }

  const baseU32 = new Uint32Array(size * size);
  for (let i = 0; i < base.length; i++) {
    const v = base[i];
    baseU32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
  }

  // Pre-bake hanging blank shield plaque sprite (pivot at 70, 96)
  const sw = 24, sh = 24, sox = 58, soy = 94;
  const sBuf = new Uint8Array(sw * sh);
  for (let j = 0; j < sh; j++) {
    for (let i = 0; i < sw; i++) {
      const px = sox + i - 70;
      const py = soy + j - 96;
      // Chain link
      if (py >= 0 && py <= 4 && Math.abs(px) < 1.1) { sBuf[j * sw + i] = 2; continue; }
      // Shield silhouette (blank emblem, no text!)
      if (py >= 4 && py <= 19) {
        const t = (py - 4) / 15;
        const hw = t < 0.45 ? 7.2 : 7.2 * (1 - (t - 0.45) / 0.55);
        if (Math.abs(px) <= hw) {
          if (Math.abs(px) > hw - 1.6 || py <= 5 || py >= 18) sBuf[j * sw + i] = 2;
          else if (Math.abs(px) < 1.0 || Math.abs(py - 11) < 1.0) sBuf[j * sw + i] = 2; // cross emblem
          else sBuf[j * sw + i] = ((px < 0 && py < 11) || (px > 0 && py > 11)) ? 1 : tone(i, j, 5.5);
        }
      }
    }
  }

  function drawSmokeRing(cx, cy, rOuter, rInner) {
    const x0 = Math.floor(cx - rOuter - 2), x1 = Math.ceil(cx + rOuter + 2);
    const y0 = Math.floor(cy - rOuter - 2), y1 = Math.ceil(cy + rOuter + 2);
    for (let y = y0; y <= y1; y++) {
      if (y < 4 || y >= size - 4) continue;
      for (let x = x0; x <= x1; x++) {
        if (x < 4 || x >= size - 4) continue;
        const r = Math.hypot((x - cx) * 0.85, y - cy);
        if (r <= rOuter && r >= rInner) {
          if (r > rOuter - 1.5 || r < rInner + 1.2) data[y * size + x] = BLACK;
          else data[y * size + x] = bayer[y & 3][x & 3] < 1.5 ? BLACK : WHITE;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    data.set(baseU32);

    // Rising puffy smoke rings from right chimney (stay well inside y >= 10)
    for (let k = 0; k < 3; k++) {
      const u = ((t / 48) + k / 3) % 1;
      const sx = 113 + Math.sin(u * Math.PI * 2) * 3 + u * 8;
      const sy = 27 - u * 15;
      const ro = 4.2 + u * 4.5;
      const ri = Math.max(0, ro - 3.6);
      if (sy - ro >= 5) drawSmokeRing(sx, sy, ro, ri);
    }

    // Gently swinging shield sign above doorway
    const ang = Math.sin(phase) * 0.18;
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let y = 92; y <= 119; y++) {
      for (let x = 55; x <= 85; x++) {
        const dx = x - 70, dy = y - 96;
        const si = Math.round(c * dx + s * dy + 70 - sox);
        const sj = Math.round(-s * dx + c * dy + 96 - soy);
        if (si < 0 || si >= sw || sj < 0 || sj >= sh) continue;
        const v = sBuf[sj * sw + si];
        if (v) data[y * size + x] = v === 2 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return guild_hall_mono;
},
function(){
const blacksmith_shop_mono = (() => {
  // 鍛冶屋の工房　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3 dynamic glowing furnace cavity
  const base = new Uint8Array(size * size);
  const shedRoof = [
    [94, 56], [96, 78], [16, 86], [14, 78]
  ];

  for (let y = 30; y <= 140; y++) {
    for (let x = 12; x <= 144; x++) {
      const idx = y * size + x;
      let val = 0;

      // Low stone forge building wall (x 20..96, y 78..134)
      if (x >= 20 && x <= 96 && y >= 78 && y <= 134) {
        if (x < 23 || x > 93 || y > 131) val = 2;
        else if (y < 84) val = tone(x, y, 12.8); // deep cast shadow under lean-to roof
        else {
          const row = Math.floor((y - 78) / 8);
          const ry = (y - 78) % 8;
          const off = (row & 1) * 9;
          const rx = (x + off) % 18;
          const bn = hash2(Math.floor((x + off) / 18), row * 7);
          val = (ry === 0 || rx === 0) ? 2 : tone(x, y, clamp(3.6 + (bn - 0.5) * 3.0 + (x > 74 ? 2.5 : 0), 0.5, 13.5));
        }
      }

      // Recessed dark arched doorway / left tool bay
      if (x >= 28 && x <= 52 && y >= 94 && y <= 131) {
        if (x < 30 || x > 50 || y < 96) val = 2;
        else val = tone(x, y, (x % 5 === 0) ? 14 : 9.8);
      }

      // Small iron anvil silhouette center-left (x 58..78, y 117..131)
      if (y >= 117 && y <= 131) {
        const topHorn = y >= 117 && y <= 122 && x >= 56 && x <= 79 && (x >= 60 || y >= 119);
        const waist = y >= 122 && y <= 126 && x >= 63 && x <= 74;
        const foot = y >= 126 && y <= 131 && x >= 60 && x <= 77;
        if (topHorn || waist || foot) {
          val = (y === 118 && x >= 62 && x <= 76) ? 1 : 2;
        }
      }

      // Heavy protruding brick/stone forge chimney tower right (x 90..136, y 38..134)
      if (x >= 90 && x <= 136 && y >= 68 && y <= 134) {
        if (x < 93 || x > 133 || y < 70 || y > 131) val = 2;
        else {
          const row = Math.floor((y - 68) / 8);
          const ry = (y - 68) % 8;
          const off = (row & 1) * 9;
          const rx = (x + off) % 18;
          const bn = hash2(Math.floor((x + off) / 18), row * 13 + 3);
          val = (ry === 0 || rx === 0) ? 2 : tone(x, y, clamp(4.8 + (x > 118 ? 3.8 : 0) + (bn - 0.5) * 2.5, 0.8, 14.0));
        }
      }
      // Narrower upper chimney flue stack (x 98..126, y 36..70)
      if (x >= 98 && x <= 126 && y >= 36 && y <= 70) {
        if (x < 101 || x > 123) val = 2;
        else {
          const row = Math.floor((y - 36) / 7);
          const ry = (y - 36) % 7;
          const rx = (x + (row & 1) * 7) % 14;
          val = (ry === 0 || rx === 0) ? 2 : tone(x, y, x > 115 ? 8.2 : 3.2);
        }
      }
      // Chimney stone crown cap
      if (x >= 94 && x <= 130 && y >= 31 && y <= 38) {
        val = (x < 96 || x > 128 || y < 33 || y > 36) ? 2 : tone(x, y, 1.5);
      }

      // Open arched furnace mouth facing front (cx 113, y 98..127)
      const fx = x - 113, fy = y - 108;
      const inHearth = (y <= 108 && Math.hypot(fx, fy) <= 13.5) ||
                       (y > 108 && y <= 126 && Math.abs(fx) <= 13.5);
      const inHearthRim = (y <= 108 && Math.hypot(fx, fy) <= 17.5) ||
                          (y > 108 && y <= 128 && Math.abs(fx) <= 17.5);
      if (inHearthRim) {
        if (inHearth) val = 3;
        else {
          const r = Math.hypot(fx, fy);
          const joint = y <= 108 ? Math.abs((Math.atan2(fy, fx) * 6 / Math.PI) % 1) < 0.14 : (y % 7 === 0);
          val = (r > 16.0 || r < 14.2 || Math.abs(fx) > 16.0 || Math.abs(fx) < 14.2 || joint) ? 2 : tone(x, y, 2.2);
        }
      }
      // Stone hearth lip shelf
      if (x >= 94 && x <= 132 && y >= 126 && y <= 131) {
        val = (x < 96 || x > 130 || y < 127 || y > 130) ? 2 : tone(x, y, 1.8);
      }

      // Sloped lean-to dark slate roof spanning left workshop
      const dRoof = polyDist(x, y, shedRoof);
      if (dRoof >= 0) {
        if (dRoof < 2.6) val = 2;
        else {
          const t = (x - 14) / 82;
          const ry = (y - (78 - t * 22)) % 8;
          const rx = (x + Math.floor(y / 8) * 6) % 14;
          if (ry < 1.2 || rx < 1.2) val = 2;
          else val = tone(x, y, clamp(3.8 + (y - 56) * 0.1 + (ry > 5 ? 2.5 : 0), 0.5, 13.5));
        }
      }

      // Base foundation plinth
      if (x >= 18 && x <= 138 && y >= 131 && y <= 138) {
        if (x < 20 || x > 136 || y < 133 || y > 135) val = 2;
        else val = ((x - 18) % 14 === 0) ? 2 : tone(x, y, y > 133 ? 8.2 : 3.2);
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

    // Dynamic roaring forge coals & flickering white flame tongues inside hearth
    const f1 = Math.sin(phase * 3);
    const f2 = Math.cos(phase * 5);
    for (let y = 94; y <= 126; y++) {
      const rowOff = y * size;
      for (let x = 99; x <= 127; x++) {
        if (base[rowOff + x] !== 3) continue;
        const dx = (x - 113) / 13;
        const h = (126 - y) / 30;
        const tongue = 0.52 + 0.16 * Math.sin(dx * 5 + phase * 3) + 0.1 * f2;
        const heat = 1.0 - (Math.abs(dx) * 1.1 + h * 1.25 - tongue * 0.45);
        if (y > 120) {
          // Glowing coal bed
          const coal = Math.sin(x * 0.9 + f1) > -0.2 ? 1.0 : 9.0;
          data[rowOff + x] = bayer[y & 3][x & 3] < coal ? BLACK : WHITE;
        } else if (heat > 0.36) {
          data[rowOff + x] = bayer[y & 3][x & 3] < (heat > 0.62 ? 0.5 : 5.5) ? BLACK : WHITE;
        } else {
          data[rowOff + x] = bayer[y & 3][x & 3] < 14.2 ? BLACK : WHITE;
        }
      }
    }

    // Chimney smoke puffs + floating glowing ember sparks (keep inside y >= 8)
    for (let k = 0; k < 3; k++) {
      const u = ((t / 48) + k / 3) % 1;
      const sx = 112 + Math.sin(u * Math.PI * 2 + 1) * 4 + u * 6;
      const sy = 27 - u * 15;
      const r = 4.2 + u * 3.8;
      if (sy - r >= 6) {
        const x0 = Math.floor(sx - r - 1), x1 = Math.ceil(sx + r + 1);
        const y0 = Math.floor(sy - r - 1), y1 = Math.ceil(sy + r + 1);
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const d = Math.hypot(x - sx, y - sy);
            if (d <= r) {
              data[y * size + x] = d > r - 1.4 ? BLACK : (bayer[y & 3][x & 3] < 4.5 + u * 3.0 ? BLACK : WHITE);
            }
          }
        }
      }
    }

    // Crisp ember sparks rising from chimney
    for (let k = 0; k < 4; k++) {
      const u = ((t / 48) * 2 + k * 0.27) % 1;
      const ex = Math.round(112 + Math.sin(u * 9 + k * 2) * 8);
      const ey = Math.round(28 - u * 18);
      if (ey >= 8 && ey < 32) {
        for (let oy = -1; oy <= 1; oy++) {
          for (let ox = -1; ox <= 1; ox++) {
            data[(ey + oy) * size + (ex + ox)] = (ox === 0 && oy === 0) ? WHITE : BLACK;
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return blacksmith_shop_mono;
},
function(){
const tavern_inn_mono = (() => {
  // 酒場兼宿屋　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3 dynamic lit tavern pane
  const base = new Uint8Array(size * size);
  const mainRoof = [
    [22, 34], [116, 34], [130, 68], [10, 68]
  ];
  const gableRoof = [
    [70, 22], [96, 60], [92, 65], [70, 32], [48, 65], [44, 60]
  ];
  const gableFace = [
    [48, 63], [70, 32], [92, 63], [92, 72], [48, 72]
  ];

  for (let y = 16; y <= 140; y++) {
    for (let x = 8; x <= 148; x++) {
      const idx = y * size + x;
      let val = 0;

      // Upper-left stone chimney (x 28..42, y 18..42)
      if (x >= 28 && x <= 42 && y >= 21 && y <= 44) {
        if (x < 30 || x > 40) val = 2;
        else val = ((y - 21) % 6 === 0) ? 2 : tone(x, y, x > 36 ? 7.5 : 2.5);
      }
      if (x >= 25 && x <= 45 && y >= 17 && y <= 23) {
        val = (x < 27 || x > 43 || y < 19 || y > 21) ? 2 : tone(x, y, 1.5);
      }

      // First floor stone base & timber inn wall (x 24..116, y 97..135)
      if (x >= 24 && x <= 116 && y >= 97 && y <= 135) {
        if (x < 27 || x > 113 || y > 132) val = 2;
        else if (y < 102) val = tone(x, y, 12.5); // jetted 2nd-floor shadow
        else if (y > 122) {
          // Ground stone plinth course
          const rx = (x + (y > 127 ? 7 : 0)) % 14;
          val = (y === 123 || y === 128 || rx === 0) ? 2 : tone(x, y, y > 128 ? 6.5 : 3.2);
        } else {
          // Vertical timber planks & corner posts
          const plank = (x - 24) % 8 === 0;
          const post = Math.abs(x - 27) < 2 || Math.abs(x - 113) < 2 || Math.abs(x - 53) < 1.6 || Math.abs(x - 87) < 1.6;
          val = (plank || post) ? 2 : tone(x, y, x > 92 ? 7.2 : 3.8);
        }
      }

      // Jetted second story overhanging slightly (x 19..121, y 66..100)
      if (x >= 19 && x <= 121 && y >= 66 && y <= 100) {
        if (x < 22 || x > 118 || y > 97) val = 2;
        else if (y < 71) val = tone(x, y, 12.5); // roof eave shadow
        else {
          const post = Math.abs(x - 23) < 2.2 || Math.abs(x - 48) < 2.1 ||
                       Math.abs(x - 92) < 2.1 || Math.abs(x - 117) < 2.2 ||
                       Math.abs(x - 70) < 1.8;
          const beam = y <= 70 || y >= 95 || (y >= 82 && y <= 84 && x >= 48 && x <= 92);
          const diagL = distSeg(x, y, 23, 96, 48, 70) < 1.8 || distSeg(x, y, 48, 96, 70, 83) < 1.6;
          const diagR = distSeg(x, y, 117, 96, 92, 70) < 1.8 || distSeg(x, y, 92, 96, 70, 83) < 1.6;
          val = (post || beam || diagL || diagR) ? 2 : tone(x, y, x > 95 ? 4.2 : 0.8);
        }
      }

      // 1st-floor lattice casement panes + central arched plank tavern door
      const win1 = [[33, 47], [93, 107]];
      for (const [x0, x1] of win1) {
        if (x >= x0 && x <= x1 && y >= 106 && y <= 121) {
          const mx = (x0 + x1) / 2;
          if (x < x0 + 2 || x > x1 - 2 || y < 108 || y > 119 || Math.abs(x - mx) < 1.1 || Math.abs(y - 113.5) < 1.1) val = 2;
          else val = 3;
        }
      }
      // 2nd-floor panes flanking center
      const win2 = [[29, 43], [97, 111]];
      for (const [x0, x1] of win2) {
        if (x >= x0 && x <= x1 && y >= 76 && y <= 90) {
          const mx = (x0 + x1) / 2;
          if (x < x0 + 2 || x > x1 - 2 || y < 78 || y > 88 || Math.abs(x - mx) < 1.1 || Math.abs(y - 83) < 1.1) val = 2;
          else val = 3;
        }
      }
      // Center plank door
      const dx = x - 70, dy = y - 111;
      const inDoor = (y <= 111 && Math.hypot(dx, dy) <= 10.5) || (y > 111 && y <= 132 && Math.abs(dx) <= 10.5);
      if (inDoor) {
        if ((y <= 111 && Math.hypot(dx, dy) > 8.4) || (y > 111 && Math.abs(dx) > 8.4)) val = 2;
        else val = (Math.abs(dx) % 4 < 1) ? 2 : tone(x, y, 8.8);
        if (Math.hypot(x - 75, y - 120) < 1.6) val = 1;
      }

      // Main roof with engraved horizontal shingle courses
      const dMR = polyDist(x, y, mainRoof);
      if (dMR >= 0) {
        if (dMR < 2.6 || y > 65) val = 2;
        else {
          const row = Math.floor((y - 34) / 7);
          const ry = (y - 34) % 7;
          const rx = (x + (row & 1) * 6) % 12;
          if (ry < 1.2 || rx < 1.1) val = 2;
          else val = tone(x, y, clamp(5.0 + (x > 90 ? 3.0 : 0) + (ry > 4.5 ? 2.2 : 0), 0.5, 13.8));
        }
      }

      // Front gable triangle & steep dormer roof
      const dGF = polyDist(x, y, gableFace);
      if (dGF >= 0) {
        if (dGF < 2.4) val = 2;
        else val = tone(x, y, 1.0);
        // Gable glowing arched pane
        if (x >= 60 && x <= 80 && y >= 47 && y <= 63) {
          if (x < 62 || x > 78 || y < 49 || y > 61 || Math.abs(x - 70) < 1.1 || Math.abs(y - 55) < 1.1) val = 2;
          else val = 3;
        }
      }
      const dGR = polyDist(x, y, gableRoof);
      if (dGR >= 0) {
        if (dGR < 2.5) val = 2;
        else val = tone(x, y, x > 70 ? 9.5 : 3.0);
      }

      // Iron hanging arm extending right from 2nd-floor eave (x 118..141, y 84..87)
      if (x >= 118 && x <= 141 && y >= 83 && y <= 87) val = 2;
      if (distSeg(x, y, 120, 96, 132, 85) < 1.6) val = 2;

      base[idx] = val;
    }
  }

  const baseU32 = new Uint32Array(size * size);
  for (let i = 0; i < base.length; i++) {
    const v = base[i];
    baseU32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
  }

  // Round hanging tavern sign sprite (blank mug silhouette, pivot at 134, 86)
  const sw = 26, sh = 28, sox = 121, soy = 84;
  const sBuf = new Uint8Array(sw * sh);
  for (let j = 0; j < sh; j++) {
    for (let i = 0; i < sw; i++) {
      const px = sox + i - 134;
      const py = soy + j - 86;
      if (py >= 0 && py <= 5 && Math.abs(px) < 1.1) { sBuf[j * sw + i] = 2; continue; }
      const r = Math.hypot(px, py - 14);
      if (r <= 10.0) {
        if (r > 8.1) sBuf[j * sw + i] = 2;
        else {
          // Simple blank goblet/mug icon inside sign
          const mug = px >= -4 && px <= 2 && py >= 10 && py <= 19;
          const handle = Math.hypot(px - 3.5, py - 14.5) <= 2.6 && Math.hypot(px - 3.5, py - 14.5) >= 1.2;
          sBuf[j * sw + i] = (mug || handle) ? 2 : 1;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    data.set(baseU32);

    // Warm flickering interior glow in all 5 tavern panes
    const glow = 0.55 + 0.45 * Math.sin(phase * 2) * 0.6 + 0.2 * Math.cos(phase * 3);
    for (let y = 48; y <= 122; y++) {
      const rowOff = y * size;
      for (let x = 29; x <= 112; x++) {
        if (base[rowOff + x] !== 3) continue;
        const dens = (1 - glow) * 4.5 + (((x + y) & 3) === 0 ? 0.5 : 0);
        data[rowOff + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      }
    }

    // Swinging round sign on iron bracket
    const ang = Math.sin(phase) * 0.2;
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let y = 83; y <= 115; y++) {
      for (let x = 119; x <= 149; x++) {
        const dx = x - 134, dy = y - 86;
        const si = Math.round(c * dx + s * dy + 134 - sox);
        const sj = Math.round(-s * dx + c * dy + 86 - soy);
        if (si < 0 || si >= sw || sj < 0 || sj >= sh) continue;
        const v = sBuf[sj * sw + si];
        if (v) data[y * size + x] = v === 2 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tavern_inn_mono;
},
function(){
const alchemy_shop_mono = (() => {
  // 魔法薬屋　12fps・48コマ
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
  const roofPoly = [
    [68, 28], [132, 74], [128, 82], [12, 82], [8, 74]
  ];

  // Curved crooked stone chimney on right
  function inChimney(x, y) {
    if (y < 32 || y > 78) return false;
    const cx = 112 + Math.sin((y - 32) * 0.08) * 5;
    return Math.abs(x - cx) <= 8.5;
  }

  for (let y = 26; y <= 140; y++) {
    for (let x = 8; x <= 148; x++) {
      const idx = y * size + x;
      let val = 0;

      // Crooked chimney stone stack behind roof
      if (inChimney(x, y)) {
        const cx = 112 + Math.sin((y - 32) * 0.08) * 5;
        if (Math.abs(x - cx) > 6.5) val = 2;
        else {
          const ry = (y - 32) % 7;
          val = ry === 0 ? 2 : tone(x, y, x > cx + 1 ? 8.2 : 2.8);
        }
      }
      if (y >= 29 && y <= 36 && Math.abs(x - 112) <= 11.5) {
        val = (Math.abs(x - 112) > 9.5 || y < 31 || y > 34) ? 2 : tone(x, y, 1.5);
      }

      // Main bright cream plaster cottage wall (x 24..118, y 78..131)
      if (x >= 24 && x <= 118 && y >= 78 && y <= 131) {
        if (x < 27 || x > 115) val = 2;
        else if (y < 84) val = tone(x, y, 12.2);
        else val = tone(x, y, x > 100 ? 4.8 : 0.7);
      }

      // Arched plank wooden door left (x 35..57, y 95..131)
      const dx = x - 46, dy = y - 106;
      const inDoor = (y <= 106 && Math.hypot(dx, dy) <= 11) || (y > 106 && y <= 131 && Math.abs(dx) <= 11);
      if (inDoor) {
        if ((y <= 106 && Math.hypot(dx, dy) > 8.6) || (y > 106 && Math.abs(dx) > 8.6)) val = 2;
        else if (Math.hypot(x - 46, y - 105) < 3.4) {
          val = Math.hypot(x - 46, y - 105) > 2.2 ? 2 : 1; // small peep glass
        } else {
          val = (Math.abs(dx) % 4 < 1) ? 2 : tone(x, y, 8.8);
          if (Math.hypot(x - 51, y - 118) < 1.5) val = 1;
        }
      }

      // Rounded protruding bay display pane on right (x 66..114, y 89..118)
      const inBay = x >= 66 && x <= 114 && y >= 89 && y <= 118;
      if (inBay) {
        const edge = x < 69 || x > 111 || y < 92 || y > 115;
        if (edge) val = 2;
        else {
          // Dark shaded shop shelf background so bright potion bottles pop!
          if (y >= 109) val = (y === 110) ? 1 : tone(x, y, 8.0); // wooden shelf
          else {
            val = tone(x, y, 12.0);
            // Four crisp little potion flask silhouettes lined up on shelf
            const bottles = [
              [75, 104, 4.0, 2.2],
              [86, 103, 4.4, 2.5],
              [96, 105, 3.8, 2.0],
              [105, 103, 4.3, 2.4]
            ];
            for (const [bx, by, br, nw] of bottles) {
              const bulb = Math.hypot(x - bx, y - by);
              const neck = Math.abs(x - bx) <= nw && y >= by - br - 5 && y <= by - br + 1;
              if (bulb <= br || neck) {
                const outline = (bulb > br - 1.1 && !neck) || (neck && Math.abs(x - bx) > nw - 0.9);
                val = outline ? 2 : 1;
              }
            }
          }
        }
      }

      // Steep sweeping purple scalloped tile roof
      const dRoof = polyDist(x, y, roofPoly);
      if (dRoof >= 0) {
        if (dRoof < 2.8 || y > 78) val = 2;
        else {
          const v = (y - 28) / 50;
          const row = Math.floor((y - 28) / 7);
          const ry = (y - 28) % 7;
          const seg = 11;
          const rx = (x + (row & 1) * 5.5) % seg;
          const scallop = Math.sqrt(Math.max(0, 1 - Math.pow(rx / (seg / 2) - 1, 2))) * 2.2;
          if (ry > 5.2 + scallop * 0.4 || rx < 1.1) val = 2;
          else {
            const nx = (x - 68) / (10 + v * 52);
            let dens = 5.4 + nx * 4.8 + (ry > 4 ? 2.0 : 0);
            if (nx < -0.25 && ry < 3.6) dens = 1.4;
            val = tone(x, y, clamp(dens, 0.4, 14.0));
          }
        }
      }

      // Cobble stone base plinth
      if (x >= 20 && x <= 122 && y >= 130 && y <= 138) {
        if (x < 22 || x > 120 || y < 132 || y > 135) val = 2;
        else val = ((x - 20) % 12 === 0) ? 2 : tone(x, y, y > 133 ? 7.2 : 2.8);
      }

      base[idx] = val;
    }
  }

  const baseU32 = new Uint32Array(size * size);
  for (let i = 0; i < base.length; i++) {
    const v = base[i];
    baseU32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, BLACK);
      plot(cx, cy + i, BLACK);
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(cx + i, cy, WHITE);
      plot(cx, cy + i, WHITE);
    }
  }

  function smokeRing(cx, cy, ro, ri) {
    const x0 = Math.floor(cx - ro - 1), x1 = Math.ceil(cx + ro + 1);
    const y0 = Math.floor(cy - ro - 1), y1 = Math.ceil(cy + ro + 1);
    for (let y = y0; y <= y1; y++) {
      if (y < 5 || y >= size - 5) continue;
      for (let x = x0; x <= x1; x++) {
        if (x < 5 || x >= size - 5) continue;
        const r = Math.hypot((x - cx) * 0.9, y - cy);
        if (r <= ro && r >= ri) {
          data[y * size + x] = (r > ro - 1.4 || r < ri + 1.1) ? BLACK : (bayer[y & 3][x & 3] < 2.2 ? BLACK : WHITE);
        }
      }
    }
  }

  const bxPos = [[75, 101], [86, 100], [96, 102], [105, 100]];

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    data.set(baseU32);

    // Rising pale-green smoke rings from crooked chimney (y >= 8)
    for (let k = 0; k < 3; k++) {
      const u = ((t / 48) + k / 3) % 1;
      const sx = 112 + Math.sin(u * Math.PI * 2) * 4 + u * 6;
      const sy = 27 - u * 15;
      const ro = 3.8 + u * 3.8;
      if (sy - ro >= 5) smokeRing(sx, sy, ro, Math.max(0, ro - 3.0));
    }

    // Sequential bottle sparkles across the bay pane
    for (let i = 0; i < 4; i++) {
      const dt = (t - i * 12 + 48) % 48;
      if (dt < 12) {
        const p = dt < 6 ? dt / 6 : (12 - dt) / 6;
        const r = Math.round(p * 4.8);
        if (r >= 2) sparkle(bxPos[i][0], bxPos[i][1], r);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return alchemy_shop_mono;
},
function(){
const weapon_shop_mono = (() => {
  // 武器屋　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3 dynamic ajar doorway glow
  const base = new Uint8Array(size * size);
  const roofPoly = [
    [34, 24], [126, 24], [140, 74], [20, 74]
  ];

  for (let y = 20; y <= 140; y++) {
    for (let x = 10; x <= 146; x++) {
      const idx = y * size + x;
      let val = 0;

      // Gray stone ashlar facade (x 32..128, y 72..133)
      if (x >= 32 && x <= 128 && y >= 72 && y <= 133) {
        if (x < 35 || x > 125 || y > 130) val = 2;
        else if (y < 78) val = tone(x, y, 12.6);
        else {
          const row = Math.floor((y - 72) / 9);
          const ry = (y - 72) % 9;
          const off = (row & 1) * 10;
          const rx = (x + off) % 20;
          const bn = hash2(Math.floor((x + off) / 20), row * 11);
          val = (ry === 0 || rx === 0) ? 2 : tone(x, y, clamp(3.4 + (x > 96 ? 3.2 : 0) + (bn - 0.5) * 2.8, 0.4, 13.5));
        }
      }

      // Iron bracket protruding left under eave (x 15..34, y 78..83)
      if (x >= 16 && x <= 34 && y >= 78 && y <= 82) val = 2;
      if (distSeg(x, y, 32, 92, 22, 80) < 1.5) val = 2;

      // Recessed half-open wooden doorway left-center (x 46..74, y 84..130)
      if (x >= 46 && x <= 74 && y >= 84 && y <= 130) {
        if (x < 49 || x > 71 || y < 87) val = 2;
        else val = 3; // half-open door + flickering warm spill
      }

      // Display weapon pane right (x 84..118, y 86..113)
      if (x >= 84 && x <= 118 && y >= 86 && y <= 113) {
        if (x < 87 || x > 115 || y < 89 || y > 110) val = 2;
        else {
          val = tone(x, y, 12.2);
          // Crossed upright sword & spear silhouettes inside shop pane
          const s1 = distSeg(x, y, 95, 108, 95, 92) < 1.4;
          const g1 = Math.abs(x - 95) <= 3.5 && Math.abs(y - 103) < 1.1;
          const s2 = distSeg(x, y, 106, 108, 106, 91) < 1.3;
          const g2 = Math.abs(x - 106) <= 3.5 && Math.abs(y - 103) < 1.1;
          if (s1 || g1 || s2 || g2) val = 1;
        }
      }

      // Steep navy-blue shingled roof with crisp light highlights so it never turns solid black
      const dRoof = polyDist(x, y, roofPoly);
      if (dRoof >= 0) {
        if (dRoof < 2.8 || y > 70) val = 2;
        else {
          const row = Math.floor((y - 24) / 8);
          const ry = (y - 24) % 8;
          const off = (row & 1) * 6;
          const rx = (x + off) % 12;
          if (ry < 1.2 || rx < 1.1) val = 2;
          else {
            const nx = (x - 80) / 56;
            let dens = 7.4 + nx * 3.8 + (ry > 5.2 ? 2.6 : 0);
            if (ry < 2.8 && nx < 0.25) dens = 1.6; // bright slate tile edge
            if (x > 106 && y < 38) dens = 11.5;
            val = tone(x, y, clamp(dens, 0.5, 14.5));
          }
        }
      }

      // Stone plinth base (y 129..136)
      if (x >= 28 && x <= 132 && y >= 129 && y <= 136) {
        if (x < 30 || x > 130 || y < 131 || y > 134) val = 2;
        else val = ((x - 28) % 14 === 0) ? 2 : tone(x, y, y > 132 ? 7.8 : 2.8);
      }

      base[idx] = val;
    }
  }

  const baseU32 = new Uint32Array(size * size);
  for (let i = 0; i < base.length; i++) {
    const v = base[i];
    baseU32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
  }

  // Hanging iron sword sign sprite (pivot at 21, 82)
  const sw = 18, sh = 36, sox = 12, soy = 80;
  const sBuf = new Uint8Array(sw * sh);
  for (let j = 0; j < sh; j++) {
    for (let i = 0; i < sw; i++) {
      const px = sox + i - 21;
      const py = soy + j - 82;
      if (py >= 0 && py <= 4 && Math.abs(px) < 1.1) sBuf[j * sw + i] = 2;
      else if (Math.hypot(px, py - 6) < 2.4) sBuf[j * sw + i] = Math.hypot(px, py - 6) < 1.0 ? 1 : 2;
      else if (py >= 7 && py <= 12 && Math.abs(px) <= 1.6) sBuf[j * sw + i] = 2;
      else if (py >= 11 && py <= 14 && Math.abs(px) <= 6.2) sBuf[j * sw + i] = (py === 12 && Math.abs(px) < 4) ? 1 : 2;
      else if (py >= 14 && py <= 31) {
        const hw = py < 26 ? 2.6 : 2.6 * (1 - (py - 26) / 6);
        if (Math.abs(px) <= hw) sBuf[j * sw + i] = (Math.abs(px) > hw - 1.2) ? 2 : (px < 0 ? 1 : tone(i, j, 5.5));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    data.set(baseU32);

    // Warm flickering glow spilling from half-open doorway + wooden door leaf on left
    const flicker = 0.5 + 0.5 * Math.sin(phase * 2);
    for (let y = 87; y <= 130; y++) {
      const rowOff = y * size;
      for (let x = 49; x <= 71; x++) {
        if (base[rowOff + x] !== 3) continue;
        if (x <= 59) {
          // Ajar dark wooden door leaf swung inward slightly
          const plank = (x - 49) % 4 === 0;
          data[rowOff + x] = plank ? BLACK : (bayer[y & 3][x & 3] < 10.5 ? BLACK : WHITE);
        } else {
          const dist = (x - 60) / 11;
          const dens = (1 - flicker) * 3.8 + Math.abs(dist - 0.55) * 4.2 + (y > 122 ? 2.2 : 0);
          data[rowOff + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
        }
      }
    }

    // Swinging iron sword sign hanging on left bracket
    const ang = Math.sin(phase) * 0.16;
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let y = 80; y <= 122; y++) {
      for (let x = 8; x <= 34; x++) {
        const dx = x - 21, dy = y - 82;
        const si = Math.round(c * dx + s * dy + 21 - sox);
        const sj = Math.round(-s * dx + c * dy + 82 - soy);
        if (si < 0 || si >= sw || sj < 0 || sj >= sh) continue;
        const v = sBuf[sj * sw + si];
        if (v) data[y * size + x] = v === 2 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return weapon_shop_mono;
},
function(){
const armor_shop_mono = (() => {
  // 防具屋　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3 armor stand metallic zone
  const base = new Uint8Array(size * size);
  const roofPoly = [
    [34, 24], [126, 24], [139, 73], [21, 73]
  ];

  for (let y = 20; y <= 140; y++) {
    for (let x = 10; x <= 146; x++) {
      const idx = y * size + x;
      let val = 0;

      // Red brick wall (running bond masonry with darker Bayer bricks)
      if (x >= 32 && x <= 128 && y >= 71 && y <= 133) {
        if (x < 35 || x > 125 || y > 130) val = 2;
        else if (y < 77) val = tone(x, y, 13.0);
        else {
          const row = Math.floor((y - 71) / 6);
          const ry = (y - 71) % 6;
          const off = (row & 1) * 7;
          const rx = (x + off) % 14;
          const bn = hash2(Math.floor((x + off) / 14), row * 17 + 9);
          val = (ry === 0 || rx === 0) ? 1 : tone(x, y, clamp(6.6 + (bn - 0.5) * 4.0 + (x > 98 ? 2.5 : 0), 3.0, 14.2));
        }

        // Riveted iron reinforcing bands across brick facade
        const inBand = (x >= 32 && x <= 39) || (x >= 121 && x <= 128) || (y >= 88 && y <= 92) || (y >= 117 && y <= 121);
        if (inBand) {
          const isEdge = x === 39 || x === 121 || y === 88 || y === 92 || y === 117 || y === 121;
          const rivet = ((y === 90 || y === 119) && (x % 12 === 4)) || ((x === 35 || x === 124) && (y % 12 === 4));
          val = rivet ? 1 : (isEdge ? 2 : tone(x, y, 11.2));
        }
      }

      // Iron bracket protruding left for shield sign
      if (x >= 16 && x <= 34 && y >= 78 && y <= 82) val = 2;
      if (distSeg(x, y, 32, 92, 22, 80) < 1.5) val = 2;

      // Arched heavy studded door center-left (x 52..78, y 88..131)
      const dx = x - 65, dy = y - 102;
      const inDoor = (y <= 102 && Math.hypot(dx, dy) <= 12.5) || (y > 102 && y <= 131 && Math.abs(dx) <= 12.5);
      if (inDoor) {
        if ((y <= 102 && Math.hypot(dx, dy) > 10.2) || (y > 102 && Math.abs(dx) > 10.2)) val = 2;
        else {
          const strap = y === 106 || y === 121;
          const stud = (y === 106 || y === 121) && (Math.abs(dx) % 5 === 1);
          val = stud ? 1 : (strap || Math.abs(dx) % 5 === 0) ? 2 : tone(x, y, 9.0);
        }
      }

      // Polished armor stand displayed right of door (helmet + pauldrons + cuirass)
      const ax = x - 101;
      // Subtle recessed dark niche directly behind armor so polished silhouette pops
      if (Math.abs(ax) <= 13 && y >= 84 && y <= 130) {
        val = tone(x, y, 12.6);
      }
      const inStandPole = Math.abs(ax) <= 2 && y >= 115 && y <= 131;
      const inHelm = Math.hypot(ax, y - 92) <= 7.8;
      const inTorso = y >= 99 && y <= 119 && Math.abs(ax) <= (y < 107 ? 11.4 : 8.6);
      const inBase = y >= 127 && y <= 131 && Math.abs(ax) <= 9;
      if (inStandPole || inBase) val = 2;
      if (inHelm || inTorso) {
        const edge = (inHelm && !inTorso && Math.hypot(ax, y - 92) > 6.1) ||
                     (inTorso && (Math.abs(ax) > (y < 107 ? 9.6 : 6.9) || y >= 117.2));
        val = edge ? 2 : 3;
      }

      // Dark slate pitched roof with crisp ridges
      const dRoof = polyDist(x, y, roofPoly);
      if (dRoof >= 0) {
        if (dRoof < 2.8 || y > 69) val = 2;
        else {
          const row = Math.floor((y - 24) / 8);
          const ry = (y - 24) % 8;
          const rx = (x + (row & 1) * 7) % 14;
          if (ry < 1.2 || rx < 1.1) val = 2;
          else {
            let dens = 5.6 + (x - 80) / 56 * 4.2 + (ry > 5 ? 2.4 : 0);
            if (ry < 2.5 && x < 98) dens = 1.6;
            val = tone(x, y, clamp(dens, 0.5, 14.2));
          }
        }
      }

      // Stone plinth base
      if (x >= 28 && x <= 132 && y >= 130 && y <= 137) {
        if (x < 30 || x > 130 || y < 132 || y > 135) val = 2;
        else val = ((x - 28) % 14 === 0) ? 2 : tone(x, y, y > 133 ? 8.2 : 3.2);
      }

      base[idx] = val;
    }
  }

  const baseU32 = new Uint32Array(size * size);
  for (let i = 0; i < base.length; i++) {
    const v = base[i];
    baseU32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
  }

  // Hanging shield sign sprite (pivot at 22, 82)
  const sw = 22, sh = 24, sox = 11, soy = 80;
  const sBuf = new Uint8Array(sw * sh);
  for (let j = 0; j < sh; j++) {
    for (let i = 0; i < sw; i++) {
      const px = sox + i - 22;
      const py = soy + j - 82;
      if (py >= 0 && py <= 4 && Math.abs(px) < 1.1) sBuf[j * sw + i] = 2;
      else if (py >= 4 && py <= 20) {
        const t = (py - 4) / 16;
        const hw = t < 0.45 ? 7.2 : 7.2 * (1 - (t - 0.45) / 0.55);
        if (Math.abs(px) <= hw) {
          if (Math.abs(px) > hw - 1.5 || py <= 5 || py >= 19) sBuf[j * sw + i] = 2;
          else if (Math.abs(px) < 1.1) sBuf[j * sw + i] = 2;
          else sBuf[j * sw + i] = px < 0 ? 1 : tone(i, j, 7.2);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    data.set(baseU32);

    // Sweeping diagonal metallic sheen across armor stand
    const shinePos = -14 + (t / 48) * 56;
    for (let y = 84; y <= 118; y++) {
      const rowOff = y * size;
      for (let x = 90; x <= 112; x++) {
        if (base[rowOff + x] !== 3) continue;
        const diag = (x - 90) + (y - 84);
        const onShine = Math.abs(diag - shinePos) < 4.2;
        if (onShine) {
          data[rowOff + x] = WHITE;
        } else {
          // Helmet visor slit & chest center ridge
          const visor = y >= 92 && y <= 94 && Math.abs(x - 101) <= 4;
          const ridge = Math.abs(x - 101) < 1 && y >= 100 && y <= 116;
          if (visor || ridge) data[rowOff + x] = BLACK;
          else data[rowOff + x] = bayer[y & 3][x & 3] < (x > 102 ? 8.5 : 3.2) ? BLACK : WHITE;
        }
      }
    }

    // Swinging shield sign
    const ang = Math.sin(phase) * 0.17;
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let y = 80; y <= 112; y++) {
      for (let x = 9; x <= 36; x++) {
        const dx = x - 22, dy = y - 82;
        const si = Math.round(c * dx + s * dy + 22 - sox);
        const sj = Math.round(-s * dx + c * dy + 82 - soy);
        if (si < 0 || si >= sw || sj < 0 || sj >= sh) continue;
        const v = sBuf[sj * sw + si];
        if (v) data[y * size + x] = v === 2 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return armor_shop_mono;
},
function(){
const ancient_shrine_ruin_mono = (() => {
  // 古代神殿の遺跡　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3 dynamic glowing altar face
  const base = new Uint8Array(size * size);
  // Jaggedly broken triangular pediment matching 16bit (intact left, fractured mid-right)
  const pedPoly = [
    [60, 20], [82, 34], [78, 42], [87, 46], [82, 54], [24, 54], [24, 46]
  ];

  function drawColumn(x, y, cx, topY, botY, brokenTop) {
    if (y < topY || y > botY || Math.abs(x - cx) > 7.5) return 0;
    if (brokenTop && y < topY + 6 && Math.sin(x * 0.9 + cx) * 2.5 + topY + 2.5 > y) return 0;
    const dx = x - cx;
    // Capital & base plinth blocks
    if (!brokenTop && y <= topY + 6) {
      return (y < topY + 2 || Math.abs(dx) > 6.0) ? 2 : tone(x, y, dx > 2 ? 7.0 : 1.8);
    }
    if (y >= botY - 5) {
      return (y > botY - 2 || Math.abs(dx) > 6.0) ? 2 : tone(x, y, dx > 2 ? 7.5 : 2.2);
    }
    // Fluted classical marble column shaft
    if (Math.abs(dx) > 5.2) return 2;
    const flute = Math.abs(dx) < 0.7 || Math.abs(Math.abs(dx) - 3.0) < 0.65;
    if (flute) return tone(x, y, 10.5);
    return tone(x, y, dx > 1.5 ? 5.8 : 0.8);
  }

  for (let y = 16; y <= 140; y++) {
    for (let x = 14; x <= 142; x++) {
      const idx = y * size + x;
      let val = 0;

      // Stepped classical mossy stone podium (y 112..136)
      for (let st = 0; st < 3; st++) {
        const y0 = 112 + st * 8;
        const y1 = y0 + 8;
        const x0 = 28 - st * 6;
        const x1 = 128 + st * 6;
        if (x >= x0 && x <= x1 && y >= y0 && y <= y1) {
          if (y < y0 + 2 || y > y1 - 2 || x < x0 + 2 || x > x1 - 2) val = 2;
          else {
            const jx = (x + st * 11) % 18 === 0;
            const moss = hash2(Math.floor(x / 5), Math.floor(y / 5)) > 0.78 && (x < 52 || x > 104);
            val = jx ? 2 : tone(x, y, moss ? 10.8 : (y > y0 + 4 ? 4.8 : 1.4));
          }
        }
      }

      // Four classical fluted stone columns (matching broken heights of 16bit)
      const cols = [
        [37, 54, 113, false],
        [56, 54, 113, false],
        [99, 68, 113, true],
        [119, 84, 113, true]
      ];
      for (const [cx, ty, by, brk] of cols) {
        const cv = drawColumn(x, y, cx, ty, by, brk);
        if (cv) val = cv;
      }

      // Central stone altar block between columns 2 & 3 (x 66..90, y 84..113)
      if (x >= 65 && x <= 91 && y >= 84 && y <= 113) {
        if (y < 88) {
          val = (x < 67 || x > 89 || y < 86) ? 2 : tone(x, y, 1.5);
        } else if (x < 68 || x > 88 || y > 111) {
          val = 2;
        } else {
          val = 3; // altar rune stone front
        }
      }

      // Jagged broken triangular pediment on upper-left
      const dPed = polyDist(x, y, pedPoly);
      if (dPed >= 0) {
        if (dPed < 2.6 || y > 51) val = 2;
        else {
          const inner = polyDist(x, y, [[60, 27], [78, 39], [77, 46], [34, 46]]);
          if (inner >= 0 && inner < 1.8) val = 2;
          else val = tone(x, y, inner > 1.8 ? 4.2 : 1.0);
        }
      }

      // Creeping moss clusters on upper cornice & step edges
      const mossSpots = [[30, 52, 5.5], [46, 54, 4.0], [116, 111, 6.0], [26, 121, 5.5], [128, 126, 6.2]];
      for (const [mx, my, mr] of mossSpots) {
        const d = Math.hypot(x - mx, (y - my) * 1.25);
        if (d <= mr) {
          val = d > mr - 1.2 ? 2 : tone(x, y, 10.6 + (hash2(x, y) - 0.5) * 3.0);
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

    // Smoothly fading luminous geometric rune glyphs on the central stone altar
    const runeGlow = Math.pow(0.5 + 0.5 * Math.sin(phase), 1.4);
    for (let y = 88; y <= 111; y++) {
      const rowOff = y * size;
      for (let x = 68; x <= 88; x++) {
        if (base[rowOff + x] !== 3) continue;
        const rx = x - 78, ry = y - 99;
        // Diamond + vertical arcane glyph line
        const dia = Math.abs(Math.abs(rx) + Math.abs(ry) - 6.0) < 1.25;
        const eye = Math.hypot(rx, ry) < 2.2;
        const stem = Math.abs(rx) < 1.0 && Math.abs(ry) <= 9;
        if ((dia || eye || stem) && runeGlow > 0.22) {
          data[rowOff + x] = bayer[y & 3][x & 3] < (1.0 - runeGlow) * 10 ? BLACK : WHITE;
        } else {
          data[rowOff + x] = bayer[y & 3][x & 3] < (10.5 - runeGlow * 2.0) ? BLACK : WHITE;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ancient_shrine_ruin_mono;
},
function(){
const dungeon_gate_mono = (() => {
  // ダンジョンの石門　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3 dark archway tunnel
  const base = new Uint8Array(size * size);
  const rockPoly = [
    [48, 26], [64, 20], [82, 24], [99, 21], [116, 30], [128, 46],
    [134, 68], [139, 92], [137, 118], [140, 134],
    [16, 134], [20, 114], [18, 88], [24, 64], [32, 42]
  ];

  for (let y = 18; y <= 140; y++) {
    for (let x = 12; x <= 144; x++) {
      const idx = y * size + x;
      let val = 0;

      const dRock = polyDist(x, y, rockPoly);
      if (dRock >= 0) {
        if (dRock < 2.8 || y > 131) val = 2;
        else {
          // Rugged faceted dark cliff stone using woodcut diagonal cross-hatching
          const ridge = Math.sin(x * 0.14 + y * 0.08) + Math.cos(x * 0.09 - y * 0.17);
          const hatch = ((x + y) % 5 === 0) ? 3.8 : 0;
          const nx = (x - 78) / 60;
          let dens = 5.4 + nx * 3.8 + ridge * 2.2 + hatch * 0.6;
          if (y < 38 && nx < 0.2) dens -= 2.4; // upper lit cliff edge
          // Rock fissure cracks
          const crack = (Math.abs((x - 36) + Math.sin(y * 0.16) * 5) < 1.1 && y < 105 && y > 40) ||
                        (Math.abs((x - 118) + Math.cos(y * 0.18) * 4) < 1.1 && y < 110 && y > 42);
          val = crack ? 2 : tone(x, y, clamp(dens, 1.0, 14.5));
        }
      }

      // Carved stone gateway arch with radiating voussoir blocks
      const gx = x - 78, gy = y - 82;
      const inOuter = (y <= 82 && Math.hypot(gx, gy) <= 34.5) || (y > 82 && y <= 133 && Math.abs(gx) <= 34.5);
      const inHole = (y <= 82 && Math.hypot(gx, gy) <= 23.0) || (y > 82 && y <= 132 && Math.abs(gx) <= 23.0);
      if (inOuter) {
        if (inHole) val = 3;
        else {
          const r = Math.hypot(gx, gy);
          const spoke = y <= 82 ? Math.abs(((Math.atan2(gy, gx) + Math.PI) * 9 / Math.PI) % 1 - 0.5) < 0.08
                                : ((y - 82) % 9 === 0);
          if (spoke || Math.abs(gx) > 32.0 || Math.abs(gx) < 25.2 || (y <= 82 && (r > 32.0 || r < 25.2))) {
            val = 2;
          } else {
            const bn = hash2(Math.floor(x / 8), Math.floor(y / 8));
            val = tone(x, y, clamp(3.6 + (gx > 6 ? 4.2 : 0) + (bn - 0.5) * 2.4, 0.5, 13.5));
          }
        }
      }

      // Keystone crest above top of arch
      if (Math.abs(gx) <= 8 && y >= 43 && y <= 57) {
        const kw = 8 - (y - 43) * 0.22;
        if (Math.abs(gx) <= kw) {
          val = (Math.abs(gx) > kw - 1.8 || y < 45 || y > 55) ? 2 : tone(x, y, 1.8);
        }
      }

      // Twin wall-mounted iron torch sconces (left x=36, right x=120, y=94..116)
      for (const tx of [36, 120]) {
        if (Math.abs(x - tx) <= 2.4 && y >= 94 && y <= 116) val = 2;
        if (Math.abs(x - tx) <= 5.0 && y >= 91 && y <= 95) val = 2;
      }

      base[idx] = val;
    }
  }

  const baseU32 = new Uint32Array(size * size);
  for (let i = 0; i < base.length; i++) {
    const v = base[i];
    baseU32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
  }

  function drawFlame(tx, ty, phase, idxOff) {
    for (let y = ty - 19; y <= ty; y++) {
      for (let x = tx - 8; x <= tx + 8; x++) {
        const h = (ty - y) / 18;
        const sway = Math.sin(phase * 3 + h * 4 + idxOff) * (h * 2.8);
        const w = Math.max(0, 6.2 * Math.sin(h * Math.PI * 0.85) * (1 - h * 0.25));
        const dx = Math.abs(x - (tx + sway));
        if (dx <= w + 1.2 && h >= 0 && h <= 1.0) {
          if (dx > w - 0.6) data[y * size + x] = BLACK;
          else if (h < 0.65 && dx < w * 0.68) data[y * size + x] = WHITE;
          else data[y * size + x] = bayer[y & 3][x & 3] < 4.5 ? BLACK : WHITE;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    data.set(baseU32);

    // Dark cavern interior with faint eerie cold fog wisps drifting outward at base
    for (let y = 59; y <= 132; y++) {
      const rowOff = y * size;
      for (let x = 55; x <= 101; x++) {
        if (base[rowOff + x] !== 3) continue;
        let dens = 15.6; // deep dark dungeon void
        if (y >= 108) {
          const wave = Math.sin((x - 78) * 0.14 + phase * 2) * 3.5;
          const fog = clamp((y - 110 + wave) / 22, 0, 1);
          dens = 15.5 - fog * 12.8;
        }
        data[rowOff + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      }
    }

    // Spilling pale cold mist tendrils rolling gently out front threshold (y 128..139)
    for (let k = 0; k < 4; k++) {
      const mx = 62 + k * 10 + Math.sin(phase + k * 1.6) * 5;
      const my = 132 + Math.cos(phase * 2 + k) * 2.0;
      const rx = 9.0 + Math.sin(phase + k) * 1.8;
      const ry = 4.2;
      for (let y = Math.floor(my - ry - 1); y <= Math.ceil(my + ry + 1); y++) {
        if (y > 142) continue;
        for (let x = Math.floor(mx - rx - 1); x <= Math.ceil(mx + rx + 1); x++) {
          const d = Math.hypot((x - mx) / rx, (y - my) / ry);
          if (d <= 1.0) {
            data[y * size + x] = d > 0.78 ? BLACK : (bayer[y & 3][x & 3] < 2.2 ? BLACK : WHITE);
          }
        }
      }
    }

    // Twin flickering iron wall torches
    drawFlame(36, 91, phase, 0);
    drawFlame(120, 91, phase, 2.2);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dungeon_gate_mono;
}
]);
