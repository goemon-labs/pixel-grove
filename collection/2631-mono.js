window.pixelBatch("2631-mono",[
function(){
const flower_shop_mono = (() => {
  // 花屋　12fps・48コマ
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

  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  const base = new Uint8Array(size * size);

  for (let y = 30; y <= 134; y++) {
    for (let x = 12; x <= 144; x++) {
      const idx = y * size + x;
      let val = 0;

      // Clean white stucco cottage facade (x 22..134, y 34..128)
      if (x >= 22 && x <= 134 && y >= 34 && y <= 128) {
        if (x < 25 || x > 131 || y < 37) val = 2;
        else if (y <= 45) val = y === 42 ? 2 : tone(x, y, 0.8);
        else val = tone(x, y, x > 112 ? 3.2 : 0.6);
      }

      // Large glass display bay left (x 30..92, y 72..106)
      if (x >= 30 && x <= 92 && y >= 72 && y <= 106) {
        if (x < 33 || x > 89 || y < 75 || y > 103) val = 2;
        else {
          const diag = ((x + y) % 18) < 4;
          val = diag ? 1 : tone(x, y, 5.2);
        }
      }

      // Right wooden door with glass pane (x 100..124, y 73..126)
      if (x >= 100 && x <= 124 && y >= 73 && y <= 126) {
        if (x < 103 || x > 121 || y < 76) val = 2;
        else if (x >= 106 && x <= 118 && y >= 81 && y <= 98) {
          val = (x < 108 || x > 116 || y < 83 || y > 96) ? 2 : tone(x, y, 3.2);
        } else {
          val = Math.hypot(x - 106, y - 109) < 1.6 ? 1 : tone(x, y, 8.2);
        }
      }

      // Outdoor wooden flower shelf box filled with blooming potted flowers (x 28..94, y 104..126)
      if (x >= 28 && x <= 94 && y >= 104 && y <= 126) {
        if (y >= 111) {
          if (x < 30 || x > 92 || y < 113 || y > 124) val = 2;
          else val = (y === 117 || (x - 30) % 16 === 0) ? 2 : tone(x, y, 7.6);
        } else {
          // Crisp flower blossoms lined along shelf
          const flowers = [[38, 105], [52, 103], [67, 105], [82, 103]];
          for (const [fx, fy] of flowers) {
            const d = Math.hypot(x - fx, y - fy);
            if (d <= 6.2) {
              if (d <= 1.8) val = 2;
              else if (d > 4.6) val = 2;
              else val = 1;
            }
          }
        }
      }

      // Sidewalk stone plinth base
      if (x >= 18 && x <= 138 && y >= 124 && y <= 132) {
        if (x < 20 || x > 136 || y < 126 || y > 129) val = 2;
        else val = tone(x, y, y > 127 ? 6.8 : 2.2);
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

    // Scalloped green-and-white striped awning fluttering gently at lower edge
    for (let y = 44; y <= 72; y++) {
      const u = (y - 44) / 22;
      const halfSpan = 56 + u * 8;
      for (let x = 14; x <= 142; x++) {
        const dx = Math.abs(x - 78);
        if (dx > halfSpan) continue;
        const stripe = Math.floor((x - 14) / 12);
        const wave = Math.sin(phase * 2 + stripe * 0.8) * 1.8;
        const scallopY = 63 + wave + Math.sqrt(Math.max(0, 1 - Math.pow(((x - 14) % 12) / 6 - 1, 2))) * 4.2;
        if (y <= scallopY) {
          const edge = dx > halfSpan - 2.4 || y < 46.2 || y > scallopY - 2.1;
          if (edge) data[y * size + x] = BLACK;
          else if ((stripe & 1) === 0) {
            data[y * size + x] = bayer[y & 3][x & 3] < (y > 59 ? 10.6 : 6.2) ? BLACK : WHITE;
          } else {
            data[y * size + x] = bayer[y & 3][x & 3] < (y > 60 ? 2.4 : 0.4) ? BLACK : WHITE;
          }
        }
      }
    }

    // Drifting tiny pink blossom petal floating gracefully down from flower rack
    const pu = (t / 48);
    const px = Math.round(70 + Math.sin(pu * Math.PI * 4) * 10 - pu * 20);
    const py = Math.round(102 + pu * 28);
    if (py < 131 && px > 10 && px < 145) {
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          if (Math.abs(ox) + Math.abs(oy) <= 2) {
            data[(py + oy) * size + (px + ox)] = (Math.abs(ox) + Math.abs(oy) === 2) ? BLACK : WHITE;
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return flower_shop_mono;
},
function(){
const cafe_bistro_mono = (() => {
  // 街角のカフェ　12fps・48コマ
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

  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  // 0 empty, 1 white, 2 black, 3 warm cafe glowing pane
  const base = new Uint8Array(size * size);

  for (let y = 26; y <= 136; y++) {
    for (let x = 14; x <= 142; x++) {
      const idx = y * size + x;
      let val = 0;

      // Rooftop giant sculpted coffee-cup icon sign (cx=78, y 30..52)
      if (x >= 56 && x <= 104 && y >= 28 && y <= 55) {
        // Saucer plate
        if (y >= 49 && y <= 54 && Math.abs(x - 78) <= 22) {
          val = (y === 49 || y === 54 || Math.abs(x - 78) > 19.5) ? 2 : 1;
        }
        // Cup body
        if (y >= 30 && y <= 49 && Math.abs(x - 78) <= (15 - (y - 30) * 0.22)) {
          const hw = 15 - (y - 30) * 0.22;
          val = (Math.abs(x - 78) > hw - 2.2 || y <= 32 || y >= 47.5) ? 2 : tone(x, y, x > 80 ? 4.2 : 0.6);
        }
        // Cup handle on right
        const hr = Math.hypot(x - 93, y - 39);
        if (hr <= 6.2 && hr >= 2.8 && x >= 91) {
          val = (hr > 5.0 || hr < 3.9) ? 2 : 1;
        }
      }

      // Main warm stucco cafe facade (x 24..132, y 54..130)
      if (x >= 24 && x <= 132 && y >= 54 && y <= 130) {
        if (x < 27 || x > 129 || y < 57) val = 2;
        else if (y <= 64) val = y === 62 ? 2 : tone(x, y, 2.2);
        else val = tone(x, y, x > 110 ? 4.2 : 1.0);
      }

      // Dark brown wood-framed awning (striped cream/shade scalloped canopy)
      if (x >= 18 && x <= 138 && y >= 63 && y <= 84) {
        const u = (y - 63) / 16;
        const hw = 54 + u * 6;
        if (Math.abs(x - 78) <= hw) {
          const st = Math.floor((x - 18) / 12);
          const scY = 78 + Math.sqrt(Math.max(0, 1 - Math.pow(((x - 18) % 12) / 6 - 1, 2))) * 4.0;
          if (y <= scY) {
            if (Math.abs(x - 78) > hw - 2.4 || y < 65.5 || y > scY - 2.0) val = 2;
            else val = (st & 1) ? tone(x, y, 1.2) : tone(x, y, 7.6);
          }
        }
      }

      // Left wood-framed glowing cafe pane (x 33..76, y 88..116)
      if (x >= 33 && x <= 76 && y >= 88 && y <= 116) {
        if (x < 36 || x > 73 || y < 91 || y > 113 || Math.abs(x - 54.5) < 1.2 || Math.abs(y - 102) < 1.2) val = 2;
        else val = 3;
      }

      // Center wood door with pane (x 84..108, y 88..128)
      if (x >= 84 && x <= 108 && y >= 88 && y <= 128) {
        if (x < 87 || x > 105 || y < 91) val = 2;
        else if (x >= 90 && x <= 102 && y >= 94 && y <= 109) {
          val = (x < 92 || x > 100 || y < 96 || y > 107) ? 2 : 3;
        } else val = tone(x, y, 8.8);
      }

      // Sidewalk tiny round bistro table & cup right-front (cx=123, y 112..130)
      if (y >= 112 && y <= 115 && Math.abs(x - 123) <= 11) val = (y === 112 || y === 115 || Math.abs(x - 123) > 9) ? 2 : 1;
      if (y >= 115 && y <= 129 && Math.abs(x - 123) <= 1.8) val = 2;
      if (y >= 127 && y <= 130 && Math.abs(x - 123) <= 6) val = 2;

      // Ground sidewalk plinth
      if (x >= 18 && x <= 138 && y >= 127 && y <= 135) {
        if (x < 20 || x > 136 || y < 129 || y > 132) val = 2;
        else val = tone(x, y, y > 130 ? 6.8 : 2.2);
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

    // Warmly flickering cafe pane lights
    const glow = 0.58 + 0.42 * Math.sin(phase * 2);
    for (let y = 91; y <= 113; y++) {
      const rowOff = y * size;
      for (let x = 36; x <= 100; x++) {
        if (base[rowOff + x] !== 3) continue;
        data[rowOff + x] = bayer[y & 3][x & 3] < (1 - glow) * 4.2 ? BLACK : WHITE;
      }
    }

    // Two graceful curling white steam wisps rising from rooftop coffee cup
    for (let k = 0; k < 2; k++) {
      const u = ((t / 48) + k * 0.5) % 1;
      const sx = 72 + k * 12 + Math.sin(u * Math.PI * 2 + k) * 4;
      const sy = 25 - u * 16;
      const r = 3.6 + Math.sin(u * Math.PI) * 2.2;
      if (sy - r >= 6) {
        const x0 = Math.floor(sx - r - 1), x1 = Math.ceil(sx + r + 1);
        const y0 = Math.floor(sy - r - 1), y1 = Math.ceil(sy + r + 1);
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const d = Math.hypot(x - sx, y - sy);
            if (d <= r) data[y * size + x] = d > r - 1.3 ? BLACK : WHITE;
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cafe_bistro_mono;
},
function(){
const used_bookstore_mono = (() => {
  // 古書店　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3 glowing warm lamp pane bay
  const base = new Uint8Array(size * size);
  const roofPoly = [[26, 26], [130, 26], [140, 56], [16, 56]];

  for (let y = 20; y <= 136; y++) {
    for (let x = 12; x <= 144; x++) {
      const idx = y * size + x;
      let val = 0;

      // Deep forest-green wooden storefront framing (x 22..134, y 54..128)
      if (x >= 22 && x <= 134 && y >= 54 && y <= 128) {
        if (x < 25 || x > 131) val = 2;
        else if (y < 60) val = tone(x, y, 13.0);
        else {
          const panel = (x - 22) % 10 === 0;
          val = panel ? 2 : tone(x, y, x > 110 ? 9.6 : 6.4);
        }
      }

      // Upper fascia cornice molding band (no text!)
      if (x >= 24 && x <= 132 && y >= 62 && y <= 70) {
        val = (y === 62 || y === 70 || x === 24 || x === 132) ? 2 : tone(x, y, 2.2);
      }

      // Left glass-paned wooden door (x 31..59, y 75..128)
      if (x >= 31 && x <= 59 && y >= 75 && y <= 128) {
        if (x < 34 || x > 56 || y < 78) val = 2;
        else if (x >= 37 && x <= 53 && y >= 82 && y <= 104) {
          val = (x < 39 || x > 51 || y < 84 || y > 102) ? 2 : 3;
        } else val = tone(x, y, 8.6);
      }

      // Right wide bookstore display pane lined with upright vintage book spines (x 66..126, y 76..118)
      if (x >= 66 && x <= 126 && y >= 76 && y <= 118) {
        if (x < 69 || x > 123 || y < 79 || y > 115) val = 2;
        else if (y >= 97) {
          // Row of colorful varied book spines rendered as distinct woodcut tones
          if (y === 97 || y === 98) val = 2; // wooden shelf divider
          else {
            const bookIdx = Math.floor((x - 69) / 5);
            const bx = (x - 69) % 5;
            const hOff = Math.floor(hash2(bookIdx, 7) * 4);
            const shade = hash2(bookIdx, 13) * 10.5;
            if (y < 99 + hOff) val = tone(x, y, 11.2);
            else if (bx === 0) val = 2;
            else val = tone(x, y, clamp(shade, 0.8, 12.6));
          }
        } else {
          // Glowing warm upper glass area above bookshelf
          val = 3;
        }
      }

      // Brown pitched tiled shingle roof
      const dR = polyDist(x, y, roofPoly);
      if (dR >= 0) {
        if (dR < 2.8 || y > 53) val = 2;
        else {
          const row = Math.floor((y - 26) / 7);
          const ry = (y - 26) % 7;
          const rx = (x + (row & 1) * 6) % 12;
          val = (ry < 1.2 || rx < 1.1) ? 2 : tone(x, y, clamp(5.2 + (x > 96 ? 3.2 : 0) + (ry > 4 ? 2.2 : 0), 0.6, 13.8));
        }
      }

      // Stone plinth base
      if (x >= 18 && x <= 138 && y >= 126 && y <= 134) {
        if (x < 20 || x > 136 || y < 128 || y > 131) val = 2;
        else val = tone(x, y, y > 129 ? 7.4 : 2.6);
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

    // Warm yellow interior lamp pulsing gently inside glass panes
    const glow = 0.56 + 0.44 * Math.sin(phase);
    for (let y = 79; y <= 103; y++) {
      const rowOff = y * size;
      for (let x = 39; x <= 123; x++) {
        if (base[rowOff + x] !== 3) continue;
        const dLamp = Math.hypot((x - 96) / 24, (y - 86) / 10);
        const dens = (1 - glow) * 4.2 + (dLamp > 0.7 ? 2.2 : 0);
        data[rowOff + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      }
    }

    // Tiny swinging blank hanging door plaque on left glass door
    const sw = Math.round(Math.sin(phase * 2) * 1.8);
    const sx0 = 42 + sw, sx1 = 48 + sw;
    for (let y = 89; y <= 97; y++) {
      for (let x = sx0; x <= sx1; x++) {
        if (y === 89 && x === 45 + sw) data[(y - 1) * size + x] = BLACK;
        const edge = x === sx0 || x === sx1 || y === 89 || y === 97;
        data[y * size + x] = edge ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return used_bookstore_mono;
},
function(){
const convenience_store_mono = (() => {
  // コンビニエンスストア　12fps・48コマ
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

  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  // 0 empty, 1 white, 2 black, 3 bright glass store front, 4 automatic double sliding door
  const base = new Uint8Array(size * size);

  for (let y = 32; y <= 130; y++) {
    for (let x = 10; x <= 146; x++) {
      const idx = y * size + x;
      let val = 0;

      // Wide flat-roofed modern storefront body (x 14..142, y 36..124)
      if (x >= 14 && x <= 142 && y >= 36 && y <= 124) {
        if (x < 17 || x > 139 || y < 39) val = 2;
        else if (y <= 62) {
          // Iconic triple-stripe fascia canopy bands (NO text!)
          if (y === 47 || y === 55 || y === 62) val = 2;
          else if (y < 47) val = tone(x, y, 10.6); // dark band (green)
          else if (y < 55) val = tone(x, y, 5.2);  // mid band (orange)
          else val = tone(x, y, 0.4);              // bright crisp white band
        } else {
          // Corner piers & lower kickplate
          if (y >= 115) val = tone(x, y, 2.2);
          else val = tone(x, y, 0.8);
        }
      }

      // Full-width glass display bays flanking central sliding automatic door
      if (x >= 20 && x <= 136 && y >= 65 && y <= 116) {
        if (y < 68 || y > 113 || x < 23 || x > 133 || Math.abs(x - 56) < 1.5 || Math.abs(x - 100) < 1.5) {
          val = 2;
        } else if (x > 57 && x < 99) {
          val = 4; // automatic sliding door zone
        } else {
          val = 3; // glowing interior glass display wall
        }
      }

      // Concrete sidewalk curb plinth base (y 120..128)
      if (x >= 11 && x <= 145 && y >= 120 && y <= 128) {
        if (x < 13 || x > 143 || y < 122 || y > 125) val = 2;
        else val = tone(x, y, y > 123 ? 5.6 : 1.4);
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

    // Twinkling bright interior store ceiling light bars visible through glass
    const sparkleBand = (t / 48) * 120;
    for (let y = 68; y <= 113; y++) {
      const rowOff = y * size;
      for (let x = 23; x <= 133; x++) {
        if (base[rowOff + x] !== 3) continue;
        // Horizontal shelves in background + glowing diagonal glint
        const diag = Math.abs(((x - 23) + (y - 68) * 0.7) - sparkleBand);
        if (diag < 6.0) {
          data[rowOff + x] = WHITE;
        } else if (y < 76) {
          const tube = ((x - 26) % 18 < 12);
          data[rowOff + x] = tube ? WHITE : (bayer[y & 3][x & 3] < 4.5 ? BLACK : WHITE);
        } else if (y >= 98) {
          // Display shelves silhouettes
          const shelf = (y - 98) % 6 === 0;
          data[rowOff + x] = shelf ? BLACK : (bayer[y & 3][x & 3] < 3.4 ? BLACK : WHITE);
        } else {
          data[rowOff + x] = bayer[y & 3][x & 3] < 1.8 ? BLACK : WHITE;
        }
      }
    }

    // Automatic double glass doors gliding open & closed smoothly
    const open = Math.round(7.5 + 7.0 * Math.sin(phase));
    for (let y = 68; y <= 113; y++) {
      const rowOff = y * size;
      for (let x = 58; x <= 98; x++) {
        if (base[rowOff + x] !== 4) continue;
        const dx = Math.abs(x - 78);
        if (dx < open) {
          // Bright welcoming lit store interior behind open door
          data[rowOff + x] = bayer[y & 3][x & 3] < (y < 78 ? 0.2 : 1.5) ? BLACK : WHITE;
        } else {
          const edge = dx === open || dx === open + 1 || y === 92;
          if (edge) data[rowOff + x] = BLACK;
          else data[rowOff + x] = bayer[y & 3][x & 3] < 4.8 ? BLACK : WHITE;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return convenience_store_mono;
},
function(){
const train_station_building_mono = (() => {
  // 木造駅舎　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3 round station clock face, 4 warm ticket gate lamp
  const base = new Uint8Array(size * size);
  const cx = 78;
  const mainRoof = [[24, 38], [132, 38], [144, 70], [12, 70]];
  const gableRoof = [[cx, 22], [104, 68], [52, 68]];

  for (let y = 18; y <= 136; y++) {
    for (let x = 10; x <= 146; x++) {
      const idx = y * size + x;
      let val = 0;

      // Cream horizontal clapboard wooden siding (x 20..136, y 68..126)
      if (x >= 20 && x <= 136 && y >= 68 && y <= 126) {
        if (x < 23 || x > 133) val = 2;
        else if (y < 74) val = tone(x, y, 12.8);
        else {
          const clap = (y - 74) % 7 === 0;
          const post = Math.abs(x - 56) < 2 || Math.abs(x - 100) < 2;
          val = (clap || post) ? 2 : tone(x, y, x > 106 ? 3.8 : 1.0);
        }
      }

      // Flanking station waiting-room panes (x 30..48 & x 108..126, y 84..108)
      for (const [wx0, wx1] of [[30, 48], [108, 126]]) {
        if (x >= wx0 && x <= wx1 && y >= 84 && y <= 108) {
          if (x < wx0 + 2 || x > wx1 - 2 || y < 86 || y > 106 || Math.abs(x - (wx0 + wx1) / 2) < 1.1 || Math.abs(y - 96) < 1.1) val = 2;
          else val = tone(x, y, 9.2);
        }
      }

      // Central recessed station ticket gate archway (x 61..95, y 82..126)
      if (x >= 61 && x <= 95 && y >= 82 && y <= 126) {
        if (x < 64 || x > 92 || y < 85) val = 2;
        else val = tone(x, y, 11.4);
      }

      // Wide red-clay shingled station roof
      const dMR = polyDist(x, y, mainRoof);
      if (dMR >= 0) {
        if (dMR < 2.8 || y > 67) val = 2;
        else {
          const row = Math.floor((y - 38) / 7);
          const ry = (y - 38) % 7;
          const rx = (x + (row & 1) * 6) % 12;
          val = (ry < 1.2 || rx < 1.1) ? 2 : tone(x, y, clamp(4.8 + (x > 96 ? 3.4 : 0) + (ry > 4.5 ? 2.2 : 0), 0.5, 13.8));
        }
      }

      // Central protruding triangular clock gable
      const dGR = polyDist(x, y, gableRoof);
      if (dGR >= 0) {
        if (dGR < 2.8) val = 2;
        else {
          const inner = polyDist(x, y, [[cx, 31], [96, 65], [60, 65]]);
          if (inner >= 0 && inner < 1.8) val = 2;
          else val = tone(x, y, inner > 1.8 ? 1.2 : 6.4);
        }
      }

      // Round retro station clock bezel (cx=78, cy=52, r=12)
      const cr = Math.hypot(x - cx, y - 52);
      if (cr <= 12.6) {
        if (cr > 10.2) val = 2;
        else val = 3;
      }

      // Round pendant gate lamp zone (cx=78, cy=92, r=6)
      if (Math.hypot(x - cx, y - 92) <= 5.5) val = 4;

      // Station platform concrete plinth
      if (x >= 14 && x <= 142 && y >= 124 && y <= 132) {
        if (x < 16 || x > 140 || y < 126 || y > 129) val = 2;
        else val = tone(x, y, y > 127 ? 6.8 : 2.2);
      }

      base[idx] = val;
    }
  }

  const baseU32 = new Uint32Array(size * size);
  for (let i = 0; i < base.length; i++) {
    const v = base[i];
    baseU32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
  }

  function plotLine(x0, y0, x1, y1, col) {
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = Math.round(x0 + (x1 - x0) * u);
      const y = Math.round(y0 + (y1 - y0) * u);
      data[y * size + x] = col;
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    data.set(baseU32);

    // Draw crisp white round station clock face with tick marks & moving minute hand
    for (let y = 41; y <= 63; y++) {
      const rowOff = y * size;
      for (let x = 67; x <= 89; x++) {
        if (base[rowOff + x] !== 3) continue;
        const dx = x - cx, dy = y - 52;
        const r = Math.hypot(dx, dy);
        const tick = r > 7.4 && (Math.abs(dx) < 1 || Math.abs(dy) < 1);
        data[rowOff + x] = tick || r < 1.6 ? BLACK : WHITE;
      }
    }
    // Hour hand (fixed ~10 o'clock) + minute hand smoothly ticking forward
    plotLine(cx, 52, cx - 4.2, 48.8, BLACK);
    const minAng = -Math.PI / 2 + phase;
    plotLine(cx, 52, cx + Math.cos(minAng) * 7.6, 52 + Math.sin(minAng) * 7.6, BLACK);

    // Warmly glowing round pendant ticket-gate lamp
    const glow = 0.55 + 0.45 * Math.sin(phase * 2);
    for (let y = 86; y <= 98; y++) {
      const rowOff = y * size;
      for (let x = 72; x <= 84; x++) {
        if (base[rowOff + x] !== 4) continue;
        const r = Math.hypot(x - cx, y - 92);
        if (r > 4.0) data[rowOff + x] = BLACK;
        else data[rowOff + x] = bayer[y & 3][x & 3] < (1 - glow) * 3.5 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return train_station_building_mono;
},
function(){
const airport_terminal_mono = (() => {
  // 空港ターミナル　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3 slanted glass terminal curtain wall
  const base = new Uint8Array(size * size);

  for (let y = 30; y <= 130; y++) {
    for (let x = 8; x <= 148; x++) {
      const idx = y * size + x;
      let val = 0;

      // Right elevated passenger boarding bridge (jet-bridge, x 104..144, y 78..100)
      if (x >= 104 && x <= 144 && y >= 78 && y <= 100) {
        if (x > 141 || y < 81 || y > 97) val = 2;
        else {
          const seam = (x - 104) % 12 === 0;
          val = (seam || (y >= 86 && y <= 91 && x >= 112 && x <= 135)) ? tone(x, y, 8.8) : tone(x, y, 2.2);
        }
      }
      // Support leg under boarding bridge
      if (x >= 122 && x <= 134 && y >= 99 && y <= 122) {
        val = (x < 124 || x > 132) ? 2 : tone(x, y, 4.8);
      }

      // Terminal main glass hall beneath wide arch (x 20..108, y 62..122)
      if (x >= 20 && x <= 108 && y >= 62 && y <= 122) {
        if (x < 23 || x > 105) val = 2;
        else val = 3;
      }

      // Wide sleek silver arching airport canopy roof sweeping across top
      const dx = (x - 64) / 54;
      if (Math.abs(dx) <= 1.0) {
        const yTop = 36 + dx * dx * 32;
        const yBot = 52 + dx * dx * 22;
        if (y >= yTop && y <= yBot) {
          if (y < yTop + 2.6 || y > yBot - 2.6 || Math.abs(dx) > 0.955) val = 2;
          else {
            const v = (y - yTop) / (yBot - yTop || 1);
            const rib = Math.abs(dx * 8 - Math.round(dx * 8)) < 0.08;
            val = rib ? 2 : tone(x, y, clamp(1.2 + v * 5.2, 0.2, 9.8));
          }
        }
      }

      // Sleek concrete airport apron plinth base
      if (x >= 14 && x <= 142 && y >= 119 && y <= 128) {
        if (x < 16 || x > 140 || y < 121 || y > 125) val = 2;
        else val = tone(x, y, y > 122 ? 6.2 : 1.6);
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
    data.set(baseU32);

    // Sweeping luminous diagonal reflection across glass concourse curtain wall
    const shineX = -16 + (t / 48) * 140;
    for (let y = 62; y <= 119; y++) {
      const rowOff = y * size;
      for (let x = 23; x <= 105; x++) {
        if (base[rowOff + x] !== 3) continue;
        const mulX = (x - 23) % 14 === 0;
        const mulY = y === 82 || y === 100;
        if (mulX || mulY) {
          data[rowOff + x] = BLACK;
          continue;
        }
        const diag = (x - 23) + (y - 62) * 0.85;
        if (Math.abs(diag - shineX) < 9.5) data[rowOff + x] = WHITE;
        else data[rowOff + x] = bayer[y & 3][x & 3] < (y > 100 ? 7.6 : 4.8) ? BLACK : WHITE;
      }
    }

    // Sequential guidance beacon lights chasing left-to-right along arching roof edge
    const activeIdx = Math.floor((t / 48) * 9);
    for (let i = 0; i < 9; i++) {
      const u = -0.82 + (i / 8) * 1.64;
      const lx = Math.round(64 + u * 54);
      const ly = Math.round(52 + u * u * 22 - 4);
      const lit = (i === activeIdx) || (i === (activeIdx + 8) % 9);
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          if (Math.hypot(ox, oy) <= 2.2) {
            data[(ly + oy) * size + (lx + ox)] = (Math.hypot(ox, oy) > 1.2) ? BLACK : (lit ? WHITE : BLACK);
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return airport_terminal_mono;
},
function(){
const power_plant_mono = (() => {
  // 火力発電所　12fps・48コマ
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

  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  const base = new Uint8Array(size * size);

  for (let y = 26; y <= 138; y++) {
    for (let x = 12; x <= 144; x++) {
      const idx = y * size + x;
      let val = 0;

      // Twin tall tapering red-and-white striped smokestacks right (cx=102, cx=126, y 32..126)
      for (const sx of [102, 126]) {
        const u = (y - 32) / 94;
        const hw = 5.5 + u * 2.5;
        if (y >= 32 && y <= 126 && Math.abs(x - sx) <= hw) {
          if (Math.abs(x - sx) > hw - 1.9 || y < 35) val = 2;
          else {
            const stripe = Math.floor((y - 32) / 10) & 1;
            const dens = stripe ? (x > sx + 1 ? 12.2 : 8.4) : (x > sx + 1 ? 4.2 : 0.6);
            val = tone(x, y, dens);
          }
        }
      }

      // Main industrial concrete turbine building hall (x 34..116, y 66..129)
      if (x >= 34 && x <= 116 && y >= 66 && y <= 129) {
        if (x < 37 || x > 113 || y < 69) val = 2;
        else if (y <= 75) val = tone(x, y, 6.2);
        else {
          const seam = (x - 34) % 20 === 0;
          val = seam ? tone(x, y, 8.8) : tone(x, y, x > 92 ? 6.2 : 3.2);
        }
      }
      // Grid of industrial factory panes
      for (let py = 82; py <= 108; py += 16) {
        for (const px of [44, 66, 88]) {
          if (x >= px && x <= px + 14 && y >= py && y <= py + 11) {
            if (x < px + 2 || x > px + 12 || y < py + 2 || y > py + 9 || x === px + 7) val = 2;
            else val = tone(x, y, 9.8);
          }
        }
      }

      // Left external electrical steel-truss transformer frame (x 16..34, y 88..129)
      if (x >= 16 && x <= 34 && y >= 88 && y <= 129) {
        const outer = x <= 18 || x >= 32 || y <= 90;
        const bar = ((y - 88) % 10 < 2) || Math.abs((x - 16) - (y - 88) % 18) < 1.3;
        if (outer || bar) val = 2;
        else val = 0; // open steel truss
      }

      // Heavy industrial concrete base plinth (y 127..135)
      if (x >= 14 && x <= 140 && y >= 127 && y <= 135) {
        if (x < 16 || x > 138 || y < 129 || y > 132) val = 2;
        else val = tone(x, y, y > 130 ? 7.8 : 2.8);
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

    // Rising billowing white steam plumes from both striped smokestacks (y >= 8)
    for (const sxBase of [102, 126]) {
      for (let k = 0; k < 3; k++) {
        const u = ((t / 48) + k / 3 + (sxBase > 110 ? 0.18 : 0)) % 1;
        const sx = sxBase + Math.sin(u * Math.PI * 2 + sxBase) * 3 + u * 5;
        const sy = 28 - u * 16;
        const r = 4.4 + u * 3.8;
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
    }

    // Crackling glowing electric sparks pulsing inside left steel transformer truss
    if (Math.sin(phase * 4) > -0.2) {
      const cy = 104 + Math.round(Math.sin(phase * 6) * 8);
      for (let i = -5; i <= 5; i++) {
        plot(25 + i, cy, WHITE);
        plot(25, cy + i, WHITE);
        if (Math.abs(i) === 5) {
          plot(25 + i, cy - 1, BLACK);
          plot(25 + i, cy + 1, BLACK);
        }
      }
      plot(25, cy, BLACK);
      plot(25, cy, WHITE);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return power_plant_mono;
},
function(){
const solar_power_station_mono = (() => {
  // 太陽光発電所　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3 photovoltaic solar panel glass
  const base = new Uint8Array(size * size);
  const rows = [
    [[26, 36], [96, 36], [88, 58], [18, 58]],
    [[22, 65], [96, 65], [88, 87], [14, 87]],
    [[18, 94], [96, 94], [88, 116], [10, 116]]
  ];

  for (let y = 30; y <= 132; y++) {
    for (let x = 8; x <= 148; x++) {
      const idx = y * size + x;
      let val = 0;

      // White concrete control cabin right (x 102..140, y 58..122)
      if (x >= 102 && x <= 140 && y >= 58 && y <= 122) {
        if (x < 105 || x > 137 || y < 61) val = 2;
        else if (y <= 67) val = tone(x, y, 2.2);
        else val = tone(x, y, x > 128 ? 3.2 : 0.6);
      }
      // Control cabin steel door & small louver vent
      if (x >= 112 && x <= 130 && y >= 88 && y <= 121) {
        if (x < 114 || x > 128 || y < 90) val = 2;
        else val = tone(x, y, 8.2);
        if (Math.hypot(x - 117, y - 106) < 1.5) val = 1;
      }
      // Status indicator box above door
      if (x >= 113 && x <= 129 && y >= 72 && y <= 82) {
        val = (x < 115 || x > 127 || y < 74 || y > 80) ? 2 : tone(x, y, 10.6);
      }

      // Support posts beneath solar panel rows
      for (const px of [30, 74]) {
        if (Math.abs(x - px) <= 2.6 && y >= 55 && y <= 122) val = 2;
      }

      // 3 stacked rows of angled photovoltaic solar panels
      for (const poly of rows) {
        const dP = polyDist(x, y, poly);
        if (dP >= 0) {
          val = dP < 2.6 ? 2 : 3;
        }
      }

      // Concrete base foundation slab (y 119..128)
      if (x >= 12 && x <= 144 && y >= 119 && y <= 128) {
        if (x < 14 || x > 142 || y < 121 || y > 125) val = 2;
        else val = tone(x, y, y > 122 ? 6.8 : 2.0);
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
    data.set(baseU32);

    // Sweeping bright diagonal reflection band crossing all 3 solar panel arrays
    const shineX = -20 + (t / 48) * 145;
    for (let y = 36; y <= 116; y++) {
      const rowOff = y * size;
      for (let x = 10; x <= 96; x++) {
        if (base[rowOff + x] !== 3) continue;
        // Grid of crisp silicon photovoltaic cells
        const cellX = ((x + Math.round((y - 36) * 0.36)) % 13) < 1.3;
        const cellY = ((y - 36) % 29) === 11;
        if (cellX || cellY) {
          data[rowOff + x] = WHITE;
          continue;
        }
        const diag = (x - 10) + (y - 36) * 0.55;
        if (Math.abs(diag - shineX) < 8.0) data[rowOff + x] = WHITE;
        else data[rowOff + x] = bayer[y & 3][x & 3] < 10.6 ? BLACK : WHITE;
      }
    }

    // Regularly blinking green control cabin beacon lamp
    const lampOn = (t % 24) < 12;
    for (let y = 74; y <= 80; y++) {
      for (let x = 115; x <= 121; x++) {
        data[y * size + x] = lampOn ? WHITE : BLACK;
      }
    }
    // Roof tiny beacon
    const rt = (t % 16) < 8;
    for (let oy = -2; oy <= 2; oy++) {
      for (let ox = -2; ox <= 2; ox++) {
        if (Math.hypot(ox, oy) <= 2.4) {
          data[(55 + oy) * size + (121 + ox)] = (Math.hypot(ox, oy) > 1.3) ? BLACK : (rt ? WHITE : BLACK);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return solar_power_station_mono;
},
function(){
const zoo_entrance_mono = (() => {
  // 動物園の正門　12fps・48コマ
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

  const base = new Uint8Array(size * size);
  const cx = 78;

  for (let y = 16; y <= 136; y++) {
    for (let x = 12; x <= 144; x++) {
      const idx = y * size + x;
      let val = 0;

      // Twin tall flag poles atop left & right pillars (x=34, x=122, y 18..42)
      if (y >= 18 && y <= 46 && (Math.abs(x - 34) <= 1.2 || Math.abs(x - 122) <= 1.2)) val = 2;

      // Heavy stacked stone gate pillars left (x 22..46) & right (x 110..134, y 68..130)
      for (const [px0, px1, isR] of [[22, 46, false], [110, 134, true]]) {
        if (x >= px0 && x <= px1 && y >= 68 && y <= 130) {
          if (x < px0 + 2 || x > px1 - 2 || y > 128) val = 2;
          else {
            const row = Math.floor((y - 68) / 9);
            const ry = (y - 68) % 9;
            const rx = (x + (row & 1) * 7) % 14;
            const bn = hash2(Math.floor(x / 14), row * 13);
            val = (ry === 0 || rx === 0) ? 2 : tone(x, y, clamp(3.4 + (isR ? 3.2 : 0) + (bn - 0.5) * 2.6, 0.4, 13.5));
          }
        }
      }

      // Small ticket booth kiosk nestled inside left pillar (x 46..64, y 88..128)
      if (x >= 46 && x <= 64 && y >= 88 && y <= 128) {
        if (x > 61 || y < 91) val = 2;
        else if (y >= 96 && y <= 108 && x >= 49 && x <= 59) {
          val = (x < 51 || x > 57 || y < 98 || y > 106) ? 2 : tone(x, y, 2.2);
        } else val = tone(x, y, y > 112 ? 6.8 : 2.6);
      }

      // Sweeping green arched zoo gateway canopy roof (cx=78, cy=78)
      const rx = x - cx, ry = y - 78;
      const r = Math.hypot(rx / 60, ry / 42);
      if (y <= 80 && r <= 1.0 && r >= 0.62) {
        if (r > 0.94 || r < 0.68 || y > 77) val = 2;
        else {
          const rib = ((Math.atan2(ry, rx) * 10 / Math.PI) % 1 + 1) % 1 < 0.14;
          val = rib ? 2 : tone(x, y, clamp(4.8 + (rx > 8 ? 3.8 : 0) + (r < 0.78 ? 2.4 : 0), 0.6, 13.8));
        }
      }

      // Blank circular emblem crest plaque centered atop arch (cx=78, cy=40, r=13)
      const er = Math.hypot(x - cx, y - 40);
      if (er <= 13.2) {
        if (er > 10.6) val = 2;
        else {
          // Minimalist leaf/paw silhouette (NO text!)
          const pad = Math.hypot(x - cx, y - 42) <= 3.6;
          const toe = Math.hypot(x - (cx - 4), y - 36) <= 1.6 ||
                      Math.hypot(x - cx, y - 34) <= 1.7 ||
                      Math.hypot(x - (cx + 4), y - 36) <= 1.6;
          val = (pad || toe) ? 2 : 1;
        }
      }

      // Turnstile post base at center gap (x 84..94, y 112..128)
      if (x >= 84 && x <= 94 && y >= 114 && y <= 128) {
        val = (x < 86 || x > 92 || y < 116) ? 2 : tone(x, y, 5.2);
      }

      // Ground sidewalk plinth curb (y 126..134)
      if (x >= 16 && x <= 140 && y >= 126 && y <= 134) {
        if (x < 18 || x > 138 || y < 128 || y > 131) val = 2;
        else val = tone(x, y, y > 129 ? 6.8 : 2.2);
      }

      base[idx] = val;
    }
  }

  const baseU32 = new Uint32Array(size * size);
  for (let i = 0; i < base.length; i++) {
    const v = base[i];
    baseU32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
  }

  function drawFlag(mx, my, phase, dark) {
    for (let dx = 1; dx <= 15; dx++) {
      const wave = Math.sin(phase - dx * 0.45) * (0.4 + dx * 0.12);
      const halfH = Math.max(0.8, 4.4 * (1 - dx / 18));
      const cy = my + 4 + wave;
      for (let y = Math.floor(cy - halfH) - 1; y <= Math.ceil(cy + halfH) + 1; y++) {
        const x = mx + dx;
        if (y < 6 || y >= size - 6 || x >= size - 6) continue;
        const dist = Math.abs(y - cy);
        if (dist > halfH + 0.5) continue;
        if (dist > halfH - 0.8 || dx === 1 || dx === 15) data[y * size + x] = BLACK;
        else data[y * size + x] = bayer[y & 3][x & 3] < (dark ? 9.6 : 2.8) ? BLACK : WHITE;
      }
    }
  }

  function drawBar(x0, y0, x1, y1) {
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = Math.round(x0 + (x1 - x0) * u);
      const y = Math.round(y0 + (y1 - y0) * u);
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          data[(y + oy) * size + (x + ox)] = (ox === 0 && oy === 0) ? WHITE : BLACK;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    data.set(baseU32);

    // Two fluttering pennants on gate pillars
    drawFlag(35, 19, phase * 2, true);
    drawFlag(123, 19, phase * 2 + 1.0, false);

    // Slowly rotating turnstile barrier arm centered in entrance gap
    const armLen = 15;
    for (let k = 0; k < 3; k++) {
      const ang = phase + k * (Math.PI * 2 / 3);
      const tx = 89 + Math.cos(ang) * armLen;
      const ty = 114 + Math.sin(ang) * (armLen * 0.45);
      drawBar(89, 114, tx, ty);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return zoo_entrance_mono;
},
function(){
const concert_hall_mono = (() => {
  // コンサートホール　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3 grand curved glass foyer lobby
  const base = new Uint8Array(size * size);
  const cx = 78;

  for (let y = 26; y <= 134; y++) {
    for (let x = 10; x <= 146; x++) {
      const idx = y * size + x;
      let val = 0;

      // Sweeping fan-shaped curved white shell roof canopy (3 overlapping sails)
      const shells = [
        { ox: 60, oy: 84, rx: 46, ry: 48 },
        { ox: 96, oy: 84, rx: 46, ry: 48 },
        { ox: 78, oy: 84, rx: 42, ry: 54 }
      ];
      for (let i = 0; i < shells.length; i++) {
        const s = shells[i];
        const dr = Math.hypot((x - s.ox) / s.rx, (y - s.oy) / s.ry);
        if (y <= 82 && dr <= 1.0) {
          if (dr > 0.94 || y > 79) val = 2;
          else {
            const ang = Math.atan2(y - s.oy, x - s.ox);
            const rib = Math.abs(Math.sin(ang * 6)) < 0.08;
            val = rib ? 2 : tone(x, y, clamp(0.6 + (x > s.ox ? 2.6 : 0) + (y > 68 ? 1.8 : 0), 0.2, 7.6));
          }
        }
      }

      // Wide sweeping glass foyer lobby beneath canopy (x 24..132, y 80..124)
      if (x >= 24 && x <= 132 && y >= 80 && y <= 124) {
        if (x < 27 || x > 129 || y < 83) val = 2;
        else val = 3;
      }

      // Grand plinth steps base (y 121..130)
      if (x >= 14 && x <= 142 && y >= 121 && y <= 130) {
        if (x < 16 || x > 140 || y < 123 || y > 127) val = 2;
        else val = tone(x, y, y > 124 ? 5.8 : 1.4);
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

    // Shimmering golden chandeliers glowing behind glass foyer mullions
    const chX = [45, 78, 111];
    const glow = 0.55 + 0.45 * Math.sin(phase * 2);
    for (let y = 83; y <= 120; y++) {
      const rowOff = y * size;
      for (let x = 27; x <= 129; x++) {
        if (base[rowOff + x] !== 3) continue;
        const mul = ((x - 27) % 17 === 0) || y === 104;
        if (mul) { data[rowOff + x] = BLACK; continue; }
        let dens = 9.4;
        for (let i = 0; i < 3; i++) {
          const d = Math.hypot((x - chX[i]) / 12, (y - 96) / 15);
          if (d < 1.1) dens -= (1.1 - d) * (7.2 + glow * 3.0);
          // Crisp tiny chandelier diamond core
          if (Math.abs(x - chX[i]) + Math.abs(y - 94) <= 3) dens = -2;
        }
        data[rowOff + x] = bayer[y & 3][x & 3] < clamp(dens, 0, 14.5) ? BLACK : WHITE;
      }
    }

    // Sequential marquee lights chasing along lower canopy roof edge
    const act = Math.floor((t / 48) * 10);
    for (let i = 0; i < 10; i++) {
      const lx = 26 + i * 11.5;
      const ly = 79;
      const lit = (i === act || i === (act + 5) % 10);
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          if (Math.hypot(ox, oy) <= 2.1) {
            data[(ly + oy) * size + (Math.round(lx) + ox)] = (Math.hypot(ox, oy) > 1.2) ? BLACK : (lit ? WHITE : BLACK);
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return concert_hall_mono;
}
]);
