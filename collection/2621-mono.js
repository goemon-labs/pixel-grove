window.pixelBatch("2621-mono",[
function(){
const tea_house_mono = (() => {
  // 茶室　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3 round bamboo-lattice shoji pane
  const base = new Uint8Array(size * size);
  const roofPoly = [[32, 32], [124, 32], [140, 74], [16, 74]];

  for (let y = 26; y <= 136; y++) {
    for (let x = 12; x <= 144; x++) {
      const idx = y * size + x;
      let val = 0;

      // Clay-plaster rustic tea-house walls (x 26..130, y 72..126)
      if (x >= 26 && x <= 130 && y >= 72 && y <= 126) {
        if (x < 29 || x > 127) val = 2;
        else if (y < 78) val = tone(x, y, 13.0);
        else {
          // Timber corner posts & mid horizontal beam
          const post = Math.abs(x - 29) < 2 || Math.abs(x - 74) < 2 || Math.abs(x - 127) < 2;
          const beam = y >= 121 && y <= 125;
          val = (post || beam) ? 2 : tone(x, y, (x > 98 ? 4.4 : 1.6));
        }
      }

      // Low square crawling entrance door (nijiriguchi, left x 38..62, y 94..122)
      if (x >= 38 && x <= 62 && y >= 94 && y <= 122) {
        if (x < 40 || x > 60 || y < 96 || y > 120) val = 2;
        else {
          const wood = (x - 40) % 5 === 0 || (y - 96) % 7 === 0;
          val = wood ? 2 : tone(x, y, 8.8);
        }
      }

      // Large round bamboo-latticed shoji pane (shitajimado) on right (cx=101, cy=99, r=14)
      const wr = Math.hypot(x - 101, y - 99);
      if (wr <= 15.2) {
        if (wr > 12.6) val = 2;
        else val = 3;
      }

      // Low brown thatched/bark shingle gable roof
      const dR = polyDist(x, y, roofPoly);
      if (dR >= 0) {
        if (dR < 2.8 || y > 71) val = 2;
        else {
          const row = Math.floor((y - 32) / 6);
          const ry = (y - 32) % 6;
          const rx = (x + (row & 1) * 6) % 12;
          if (ry < 1.1 || rx < 1.0) val = 2;
          else val = tone(x, y, clamp(5.2 + (x > 92 ? 3.2 : 0) + (ry > 4 ? 2.4 : 0), 0.6, 13.8));
        }
      }
      // Ridge beam cap
      if (x >= 30 && x <= 126 && y >= 28 && y <= 34) {
        val = (x < 32 || x > 124 || y < 30 || y > 32) ? 2 : 1;
      }

      // Low stone stepping base foundation (y 124..132)
      if (x >= 22 && x <= 134 && y >= 124 && y <= 132) {
        if (x < 24 || x > 132 || y < 126 || y > 129) val = 2;
        else val = ((x - 22) % 15 === 0) ? 2 : tone(x, y, y > 127 ? 6.8 : 2.4);
      }

      // Single flat stepping stone below nijiriguchi
      if (Math.hypot((x - 50) / 14, (y - 131) / 4.2) <= 1.0) {
        val = Math.hypot((x - 50) / 14, (y - 131) / 4.2) > 0.78 ? 2 : tone(x, y, 2.2);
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

    // Subtle soft brightening behind round bamboo shoji pane
    const glow = 0.55 + 0.45 * Math.sin(phase);
    for (let y = 86; y <= 112; y++) {
      const rowOff = y * size;
      for (let x = 88; x <= 114; x++) {
        if (base[rowOff + x] !== 3) continue;
        const lattice = ((x - 88) % 6 === 0) || ((y - 86) % 7 === 0);
        if (lattice) data[rowOff + x] = BLACK;
        else data[rowOff + x] = bayer[y & 3][x & 3] < (1 - glow) * 4.2 ? BLACK : WHITE;
      }
    }

    // Crisp glistening raindrop falling slowly from right eave (y 74..134)
    const u = (t / 48);
    if (u >= 0.12 && u <= 0.88) {
      const p = (u - 0.12) / 0.76;
      const dx = 136;
      const dy = Math.round(74 + p * p * 58);
      if (dy <= 132) {
        data[(dy - 2) * size + dx] = BLACK;
        data[(dy - 1) * size + dx] = WHITE;
        data[dy * size + dx - 1] = BLACK;
        data[dy * size + dx] = WHITE;
        data[dy * size + dx + 1] = BLACK;
        data[(dy + 1) * size + dx] = BLACK;
      } else {
        // Tiny splash ring at stone base
        for (let ox = -4; ox <= 4; ox += 2) {
          data[132 * size + dx + ox] = WHITE;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tea_house_mono;
},
function(){
const castle_gatehouse_mono = (() => {
  // 城の大手門　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3 dynamic double wooden gate doors
  const base = new Uint8Array(size * size);
  const roofPoly = [
    [28, 28], [128, 28], [136, 48], [144, 52], [142, 60],
    [14, 60], [12, 52], [20, 48]
  ];

  for (let y = 20; y <= 140; y++) {
    for (let x = 10; x <= 146; x++) {
      const idx = y * size + x;
      let val = 0;

      // Heavy angled Japanese castle stone walls (ishigaki) left & right (y 86..136)
      for (const [wx0, wx1, isR] of [[18, 56, false], [100, 138, true]]) {
        const slope = (y - 86) / 50 * 4;
        const lx0 = isR ? wx0 : wx0 - slope;
        const lx1 = isR ? wx1 + slope : wx1;
        if (x >= lx0 && x <= lx1 && y >= 86 && y <= 136) {
          if (x < lx0 + 2 || x > lx1 - 2 || y > 134) val = 2;
          else {
            const row = Math.floor((y - 86) / 10);
            const ry = (y - 86) % 10;
            const shift = (row & 1) * 8 + Math.floor(hash2(row, 11) * 4);
            const rx = (Math.round(x) + shift) % 16;
            const bn = hash2(Math.floor((x + shift) / 16), row * 17);
            val = (ry === 0 || rx === 0) ? 2 : tone(x, y, clamp(3.8 + (isR ? 3.5 : 0) + (bn - 0.5) * 3.0, 0.8, 13.5));
          }
        }
      }

      // Upper white plaster turret hall (yagura, x 24..132, y 56..88)
      if (x >= 24 && x <= 132 && y >= 56 && y <= 88) {
        if (x < 27 || x > 129 || y > 86) val = 2;
        else if (y < 61) val = tone(x, y, 12.8);
        else {
          // Bright crisp white shikkui plaster with dark horizontal lintel
          val = (y === 82 || y === 83) ? 2 : tone(x, y, x > 108 ? 3.4 : 0.4);
        }
      }
      // Three barred castle turret casement panes (格子窓)
      for (const [wx0, wx1] of [[34, 54], [68, 88], [102, 122]]) {
        if (x >= wx0 && x <= wx1 && y >= 65 && y <= 78) {
          const bar = (x - wx0) % 4 === 0;
          val = (x < wx0 + 2 || x > wx1 - 2 || y < 67 || y > 76 || bar) ? 2 : tone(x, y, 10.5);
        }
      }

      // Massive recessed gateway opening (x 54..102, y 86..136)
      if (x >= 54 && x <= 102 && y >= 86 && y <= 136) {
        if (x < 57 || x > 99 || y < 89) val = 2;
        else val = 3;
      }

      // Grand sweeping black-tiled castle roof with upturned gable horns
      const dR = polyDist(x, y, roofPoly);
      if (dR >= 0) {
        if (dR < 2.8 || y > 57) val = 2;
        else {
          const rib = ((x - 14) % 6) < 1.8;
          val = tone(x, y, rib ? 12.8 : (x > 96 ? 8.2 : 3.4));
        }
      }
      // Ridge beam & white shachihoko/onigawara end finials
      if (x >= 26 && x <= 130 && y >= 24 && y <= 30) {
        val = (x < 28 || x > 128 || y < 26 || y > 28) ? 2 : 1;
      }
      for (const fx of [26, 130]) {
        if (Math.hypot(x - fx, y - 24) <= 4.5) val = Math.hypot(x - fx, y - 24) > 2.6 ? 2 : 1;
      }

      base[idx] = val;
    }
  }

  const baseU32 = new Uint32Array(size * size);
  for (let i = 0; i < base.length; i++) {
    const v = base[i];
    baseU32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
  }

  function drawLantern(lx, ly) {
    for (let y = ly - 2; y <= ly + 11; y++) {
      for (let x = lx - 5; x <= lx + 5; x++) {
        if (y < ly && Math.abs(x - lx) < 1) data[y * size + x] = BLACK;
        const r = Math.hypot((x - lx) * 1.1, (y - (ly + 5)) * 0.85);
        if (r <= 4.6) {
          data[y * size + x] = (r > 3.2 || Math.abs(y - (ly + 5)) === 2) ? BLACK : WHITE;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    data.set(baseU32);

    // Double massive wooden studded gates slowly parting open & closing
    const open = Math.round(5.0 + 4.5 * Math.sin(phase));
    for (let y = 89; y <= 135; y++) {
      const rowOff = y * size;
      for (let x = 57; x <= 99; x++) {
        if (base[rowOff + x] !== 3) continue;
        const dx = Math.abs(x - 78);
        if (dx < open) {
          data[rowOff + x] = bayer[y & 3][x & 3] < 14.8 ? BLACK : WHITE;
        } else {
          const lx = dx - open;
          const strap = y === 98 || y === 116 || y === 128;
          const stud = strap && (lx % 6 === 2);
          if (stud) data[rowOff + x] = WHITE;
          else if (strap || (lx % 6 === 0)) data[rowOff + x] = BLACK;
          else data[rowOff + x] = bayer[y & 3][x & 3] < 8.6 ? BLACK : WHITE;
        }
      }
    }

    // Twin swinging white paper lanterns hanging from gateway eaves
    const sway = Math.round(Math.sin(phase * 2) * 1.8);
    drawLantern(60 + sway, 89);
    drawLantern(96 + sway, 89);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return castle_gatehouse_mono;
},
function(){
const machiya_townhouse_mono = (() => {
  // 京町家　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3 glowing slatted lattice lower facade
  const base = new Uint8Array(size * size);
  const topRoof = [[32, 22], [124, 22], [134, 48], [22, 48]];
  const midRoof = [[20, 74], [136, 74], [140, 86], [16, 86]];

  for (let y = 18; y <= 140; y++) {
    for (let x = 14; x <= 142; x++) {
      const idx = y * size + x;
      let val = 0;

      // Ground stone base curb (y 130..138)
      if (x >= 24 && x <= 132 && y >= 130 && y <= 138) {
        if (x < 26 || x > 130 || y < 132 || y > 135) val = 2;
        else val = ((x - 24) % 14 === 0) ? 2 : tone(x, y, y > 133 ? 7.2 : 2.6);
      }

      // 1st-floor dark vertical koshi timber lattice (left glowing bay x 28..88, entry x 88..126)
      if (x >= 26 && x <= 130 && y >= 84 && y <= 131) {
        if (x < 29 || x > 127) val = 2;
        else if (y < 89) val = tone(x, y, 13.0);
        else if (x <= 88) {
          val = 3; // glowing lattice bay
        } else {
          val = ((x - 88) % 6 === 0) ? 2 : tone(x, y, 8.8);
        }
      }

      // 2nd-floor Kyoto plaster wall with twin mushikomado vertical-slat vents
      if (x >= 28 && x <= 128 && y >= 46 && y <= 76) {
        if (x < 31 || x > 125) val = 2;
        else if (y < 51) val = tone(x, y, 12.6);
        else val = tone(x, y, (x > 106 ? 6.8 : 4.2));
      }
      for (const [mx0, mx1] of [[38, 70], [86, 118]]) {
        if (x >= mx0 && x <= mx1 && y >= 55 && y <= 69) {
          if (x < mx0 + 2 || x > mx1 - 2 || y < 57 || y > 67) val = 2;
          else val = ((x - mx0) % 4 < 2) ? 2 : 1;
        }
      }

      // Mid lower tile eave (hisashi)
      const dMR = polyDist(x, y, midRoof);
      if (dMR >= 0) {
        if (dMR < 2.4 || y > 83) val = 2;
        else {
          const rib = ((x - 16) % 6) < 1.8;
          val = tone(x, y, rib ? 12.6 : (x > 96 ? 8.2 : 3.4));
        }
      }

      // Upper main tiled roof
      const dTR = polyDist(x, y, topRoof);
      if (dTR >= 0) {
        if (dTR < 2.6 || y > 45) val = 2;
        else {
          const rib = ((x - 22) % 6) < 1.8;
          val = tone(x, y, rib ? 12.8 : (x > 96 ? 8.4 : 3.4));
        }
      }
      if (x >= 30 && x <= 126 && y >= 18 && y <= 24) {
        val = (x < 32 || x > 124 || y < 20 || y > 22) ? 2 : 1;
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

    // Soft warm glow behind dark koshi lattice bars on left bay
    const glow = 0.55 + 0.45 * Math.sin(phase);
    for (let y = 89; y <= 130; y++) {
      const rowOff = y * size;
      for (let x = 29; x <= 88; x++) {
        if (base[rowOff + x] !== 3) continue;
        const bar = ((x - 29) % 5 < 2) || y < 94 || y > 125;
        if (bar) {
          data[rowOff + x] = BLACK;
        } else {
          const dens = (1 - glow) * 4.2 + (y < 97 || y > 120 ? 3.5 : 0);
          data[rowOff + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
        }
      }
    }

    // Swaying cloth brown noren curtain in right entry doorway (x 90..124, y 86..108)
    for (let p = 0; p < 3; p++) {
      const px0 = 90 + p * 11.5;
      const sway = Math.sin(phase * 2 + p * 0.5) * 2.2;
      for (let y = 86; y <= 108; y++) {
        const off = sway * ((y - 86) / 22);
        const x0 = Math.round(px0 + off);
        const x1 = Math.round(px0 + 9.8 + off);
        for (let x = x0; x <= x1; x++) {
          const edge = x === x0 || x === x1 || y === 86 || y === 108;
          if (edge) data[y * size + x] = BLACK;
          else data[y * size + x] = bayer[y & 3][x & 3] < 9.4 ? BLACK : WHITE;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return machiya_townhouse_mono;
},
function(){
const ramen_shop_mono = (() => {
  // ラーメン屋　12fps・48コマ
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
  const roofPoly = [[22, 34], [122, 34], [134, 64], [10, 64]];

  for (let y = 26; y <= 138; y++) {
    for (let x = 10; x <= 146; x++) {
      const idx = y * size + x;
      let val = 0;

      // Side kitchen exhaust vent duct box on right (x 118..137, y 78..104)
      if (x >= 118 && x <= 137 && y >= 78 && y <= 104) {
        if (x > 134 || y < 81 || y > 101) val = 2;
        else {
          const louver = (y - 82) % 5 < 2;
          val = louver ? 2 : tone(x, y, 3.8);
        }
      }

      // Main cedar wood storefront wall (x 22..120, y 62..130)
      if (x >= 22 && x <= 120 && y >= 62 && y <= 130) {
        if (x < 25 || x > 117) val = 2;
        else if (y < 68) val = tone(x, y, 12.8);
        else {
          const plank = (x - 22) % 7 === 0;
          val = plank ? 2 : tone(x, y, x > 98 ? 7.2 : 3.6);
        }
      }

      // Sliding wooden lattice doorway center (x 48..108, y 76..130)
      if (x >= 48 && x <= 108 && y >= 76 && y <= 130) {
        if (x < 51 || x > 105 || y < 79) val = 2;
        else {
          const slat = (x - 51) % 6 < 1.5;
          const rail = y === 106 || y === 107;
          val = (slat || rail) ? 2 : tone(x, y, y < 98 ? 9.5 : 2.6);
        }
      }

      // Hanging red paper lantern left eave (cx=35, cy=84)
      const lx = x - 35, ly = y - 84;
      const lr = Math.hypot(lx * 1.15, ly * 0.88);
      if (y >= 64 && y <= 75 && Math.abs(lx) < 1.2) val = 2;
      if (lr <= 9.2) {
        if (lr > 7.4 || Math.abs(ly) > 8.0) val = 2;
        else if (Math.abs(ly) === 3 || Math.abs(ly) === 0) val = tone(x, y, 8.2);
        else val = tone(x, y, Math.abs(lx) < 3.5 ? 0.5 : 4.2);
      }

      // Sloped kawara tile roof
      const dR = polyDist(x, y, roofPoly);
      if (dR >= 0) {
        if (dR < 2.8 || y > 61) val = 2;
        else {
          const rib = ((x - 10) % 7) < 1.8;
          val = tone(x, y, rib ? 12.6 : (x > 92 ? 8.2 : 3.6));
        }
      }
      // Roof ridge cap
      if (x >= 20 && x <= 124 && y >= 30 && y <= 36) {
        val = (x < 22 || x > 122 || y < 32 || y > 34) ? 2 : 1;
      }

      // Stone plinth base (y 128..136)
      if (x >= 18 && x <= 124 && y >= 128 && y <= 136) {
        if (x < 20 || x > 122 || y < 130 || y > 133) val = 2;
        else val = ((x - 18) % 14 === 0) ? 2 : tone(x, y, y > 131 ? 7.2 : 2.8);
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

    // Three red noren curtain panels billowing up gently in wind
    for (let p = 0; p < 3; p++) {
      const x0 = 50 + p * 19.5;
      const lift = Math.max(0, Math.sin(phase * 2 + p * 0.7)) * 6.5;
      const sway = Math.sin(phase * 2 + p * 0.7) * 2.0;
      const yBot = Math.round(97 - lift);
      for (let y = 74; y <= yBot; y++) {
        const u = (y - 74) / Math.max(1, yBot - 74);
        const ox = Math.round(sway * u * u);
        for (let x = Math.round(x0) + ox; x <= Math.round(x0 + 16.5) + ox; x++) {
          const edge = x === Math.round(x0) + ox || x === Math.round(x0 + 16.5) + ox || y === 74 || y === yBot;
          if (edge) data[y * size + x] = BLACK;
          else {
            // Crisp white minimalist circular crest emblem (no text)
            const ex = x - (x0 + 8.2 + ox), ey = y - (74 + (yBot - 74) * 0.52);
            const crest = Math.hypot(ex, ey) <= 4.2 && Math.hypot(ex, ey) >= 2.2 && yBot > 87;
            data[y * size + x] = crest ? WHITE : (bayer[y & 3][x & 3] < 9.8 ? BLACK : WHITE);
          }
        }
      }
    }

    // Billowing steam clouds rising out of right exhaust vent
    for (let k = 0; k < 4; k++) {
      const u = ((t / 48) + k / 4) % 1;
      const sx = 134 + Math.sin(u * Math.PI * 2 + k) * 3.5;
      const sy = 80 - u * 48;
      const r = 4.6 + Math.sin(u * Math.PI) * 4.5;
      if (sy - r >= 6 && sx + r < size - 5) {
        const x0 = Math.floor(sx - r - 1), x1 = Math.ceil(sx + r + 1);
        const y0 = Math.floor(sy - r - 1), y1 = Math.ceil(sy + r + 1);
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const d = Math.hypot(x - sx, y - sy);
            if (d <= r) {
              if (d > r - 1.3) data[y * size + x] = ((x + y) & 1) === 0 ? BLACK : WHITE;
              else data[y * size + x] = bayer[y & 3][x & 3] < 0.8 ? BLACK : WHITE;
            }
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ramen_shop_mono;
},
function(){
const sushi_shop_mono = (() => {
  // 寿司屋　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3 warm interior glowing lattice pane
  const base = new Uint8Array(size * size);
  const roofPoly = [[26, 36], [130, 36], [142, 66], [14, 66]];

  for (let y = 28; y <= 136; y++) {
    for (let x = 12; x <= 144; x++) {
      const idx = y * size + x;
      let val = 0;

      // Pale hinoki wood vertical slatted facade (x 24..132, y 64..128)
      if (x >= 24 && x <= 132 && y >= 64 && y <= 128) {
        if (x < 27 || x > 129) val = 2;
        else if (y < 70) val = tone(x, y, 12.6);
        else {
          const slat = (x - 24) % 6 === 0;
          val = slat ? tone(x, y, 9.2) : tone(x, y, x > 106 ? 3.8 : 1.4);
        }
      }

      // Left sliding door entry (x 36..76, y 78..128)
      if (x >= 36 && x <= 76 && y >= 78 && y <= 128) {
        if (x < 39 || x > 73 || y < 81) val = 2;
        else val = ((x - 39) % 5 === 0) ? 2 : tone(x, y, 6.2);
      }

      // Right wide slatted wooden lattice pane with warm interior glow (x 84..122, y 82..118)
      if (x >= 84 && x <= 122 && y >= 82 && y <= 118) {
        if (x < 87 || x > 119 || y < 85 || y > 115) val = 2;
        else val = 3;
      }

      // Round white paper lantern hanging right side (cx=124, cy=80)
      const lx = x - 124, ly = y - 80;
      if (y >= 65 && y <= 72 && Math.abs(lx) < 1.2) val = 2;
      const lr = Math.hypot(lx, ly);
      if (lr <= 8.5) {
        if (lr > 6.6 || Math.abs(ly) > 7.2) val = 2;
        else val = tone(x, y, (Math.abs(ly) === 3 || Math.abs(ly) === 0) ? 5.2 : 0.4);
      }

      // Tiled sloping roof
      const dR = polyDist(x, y, roofPoly);
      if (dR >= 0) {
        if (dR < 2.8 || y > 63) val = 2;
        else {
          const rib = ((x - 14) % 7) < 1.8;
          val = tone(x, y, rib ? 12.6 : (x > 94 ? 8.0 : 3.2));
        }
      }
      if (x >= 24 && x <= 132 && y >= 32 && y <= 38) {
        val = (x < 26 || x > 130 || y < 34 || y > 36) ? 2 : 1;
      }

      // Low pale stone foundation curb
      if (x >= 20 && x <= 136 && y >= 126 && y <= 134) {
        if (x < 22 || x > 134 || y < 128 || y > 131) val = 2;
        else val = ((x - 20) % 16 === 0) ? 2 : tone(x, y, y > 129 ? 6.8 : 2.2);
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

    // Warm softly breathing light inside lattice bay on right
    const glow = 0.6 + 0.4 * Math.sin(phase);
    for (let y = 85; y <= 115; y++) {
      const rowOff = y * size;
      for (let x = 87; x <= 119; x++) {
        if (base[rowOff + x] !== 3) continue;
        const bar = ((x - 87) % 6 < 1.5) || Math.abs(y - 100) < 1;
        if (bar) data[rowOff + x] = BLACK;
        else data[rowOff + x] = bayer[y & 3][x & 3] < (1 - glow) * 4.5 ? BLACK : WHITE;
      }
    }

    // Softly swaying navy-blue split noren curtain over left door (3 panels)
    for (let p = 0; p < 3; p++) {
      const x0 = 37 + p * 13;
      const sway = Math.sin(phase * 2 + p * 0.6) * 2.4;
      for (let y = 76; y <= 101; y++) {
        const u = (y - 76) / 25;
        const ox = Math.round(sway * u * u);
        for (let x = x0 + ox; x <= x0 + 11 + ox; x++) {
          const edge = x === x0 + ox || x === x0 + 11 + ox || y === 76 || y === 101;
          if (edge) data[y * size + x] = BLACK;
          else {
            const waveArc = Math.abs(y - 95 - Math.sin((x - x0) * 0.5) * 1.4) < 0.9;
            data[y * size + x] = waveArc ? WHITE : (bayer[y & 3][x & 3] < 11.2 ? BLACK : WHITE);
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sushi_shop_mono;
},
function(){
const izakaya_pub_mono = (() => {
  // 居酒屋　12fps・48コマ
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
  const roofPoly = [[24, 34], [132, 34], [142, 65], [14, 65]];

  for (let y = 26; y <= 136; y++) {
    for (let x = 12; x <= 144; x++) {
      const idx = y * size + x;
      let val = 0;

      // Dark charred-cedar (yakisugi) vertical siding wall (x 22..134, y 62..128)
      if (x >= 22 && x <= 134 && y >= 62 && y <= 128) {
        if (x < 25 || x > 131) val = 2;
        else if (y < 68) val = tone(x, y, 13.5);
        else {
          const plank = (x - 22) % 7 === 0;
          const groove = ((x + y) % 13 === 0) ? 1.5 : 0;
          val = plank ? 2 : tone(x, y, clamp(7.2 + groove + (x > 106 ? 2.5 : 0), 3.0, 14.0));
        }
      }

      // Recessed dark central doorway (x 59..97, y 78..128)
      if (x >= 59 && x <= 97 && y >= 78 && y <= 128) {
        if (x < 62 || x > 94 || y < 81) val = 2;
        else val = tone(x, y, 12.6);
      }

      // Small flanking glowing side lattice panes
      for (const [wx0, wx1] of [[31, 51], [105, 125]]) {
        if (x >= wx0 && x <= wx1 && y >= 94 && y <= 114) {
          if (x < wx0 + 2 || x > wx1 - 2 || y < 96 || y > 112 || (x - wx0) % 5 === 0) val = 2;
          else val = tone(x, y, 2.2);
        }
      }

      // Sweeping dark-tiled roof
      const dR = polyDist(x, y, roofPoly);
      if (dR >= 0) {
        if (dR < 2.8 || y > 62) val = 2;
        else {
          const rib = ((x - 14) % 7) < 1.8;
          val = tone(x, y, rib ? 12.8 : (x > 96 ? 8.4 : 3.6));
        }
      }
      if (x >= 22 && x <= 134 && y >= 30 && y <= 36) {
        val = (x < 24 || x > 132 || y < 32 || y > 34) ? 2 : 1;
      }

      // Stone plinth base
      if (x >= 18 && x <= 138 && y >= 126 && y <= 134) {
        if (x < 20 || x > 136 || y < 128 || y > 131) val = 2;
        else val = ((x - 18) % 14 === 0) ? 2 : tone(x, y, y > 129 ? 8.0 : 3.2);
      }

      base[idx] = val;
    }
  }

  const baseU32 = new Uint32Array(size * size);
  for (let i = 0; i < base.length; i++) {
    const v = base[i];
    baseU32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
  }

  const lanternX = [41, 78, 115];

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    data.set(baseU32);

    // Gently swaying hemp rope curtain (nawanoren) hanging across doorway
    for (let i = 0; i < 8; i++) {
      const rx0 = 64 + i * 4.0;
      const sway = Math.sin(phase * 2 + i * 0.45) * 2.1;
      for (let y = 81; y <= 121; y++) {
        const u = (y - 81) / 40;
        const x = Math.round(rx0 + sway * u * u);
        if (y % 3 === 0) {
          data[y * size + x] = WHITE;
          data[y * size + x + 1] = BLACK;
        } else {
          data[y * size + x] = BLACK;
          data[y * size + x + 1] = WHITE;
        }
      }
    }

    // Three glowing red paper lanterns pulsing warmly in alternating cadence
    for (let i = 0; i < 3; i++) {
      const lx = lanternX[i];
      const ly = 78;
      const glow = 0.5 + 0.5 * Math.sin(phase * 2 - i * 2.1);
      // Hanging cord
      for (let y = 64; y <= 70; y++) data[y * size + lx] = BLACK;
      for (let y = ly - 8; y <= ly + 9; y++) {
        for (let x = lx - 8; x <= lx + 8; x++) {
          const dx = x - lx, dy = y - ly;
          const r = Math.hypot(dx * 1.15, dy * 0.92);
          if (r <= 8.0) {
            if (r > 6.4 || Math.abs(dy) > 7.2) data[y * size + x] = BLACK;
            else if (Math.abs(dy) === 3 || Math.abs(dy) === 0) {
              data[y * size + x] = bayer[y & 3][x & 3] < 8.5 ? BLACK : WHITE;
            } else {
              const dens = (1 - glow) * 6.5 + (Math.abs(dx) > 4.0 ? 2.5 : 0);
              data[y * size + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
            }
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return izakaya_pub_mono;
},
function(){
const kura_storehouse_mono = (() => {
  // 土蔵　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3 dynamic shuttered upper vent, 4 roof ridge sheen zone
  const base = new Uint8Array(size * size);
  const roofPoly = [[26, 26], [130, 26], [142, 58], [14, 58]];

  for (let y = 18; y <= 140; y++) {
    for (let x = 12; x <= 144; x++) {
      const idx = y * size + x;
      let val = 0;

      // Thick white shikkui plaster upper wall (x 28..128, y 56..134)
      if (x >= 28 && x <= 128 && y >= 56 && y <= 134) {
        if (x < 31 || x > 125 || y > 131) val = 2;
        else if (y < 62) val = tone(x, y, 12.6);
        else if (y >= 97) {
          // Iconic black-and-white diagonal namako-kabe diamond dado!
          const diag1 = Math.abs(((x + y) % 14) - 7);
          const diag2 = Math.abs(((x - y + 200) % 14) - 7);
          const onJoint = diag1 < 1.5 || diag2 < 1.5 || y === 97 || y === 98;
          val = onJoint ? 1 : tone(x, y, 12.0);
          if (y === 97) val = 2;
        } else {
          // Luminous white fireproof plaster wall
          val = tone(x, y, x > 112 ? 3.2 : 0.4);
        }
      }

      // Upper small shuttered fireproof vent pane right-of-center (x 90..112, y 68..88)
      if (x >= 89 && x <= 113 && y >= 67 && y <= 89) {
        if (x < 92 || x > 110 || y < 70 || y > 86) val = 2;
        else val = 3;
      }

      // Heavy black double vault entrance door center-lower (x 58..98, y 92..131)
      if (x >= 56 && x <= 100 && y >= 90 && y <= 131) {
        if (x < 60 || x > 96 || y < 94) val = 2;
        else {
          const split = Math.abs(x - 78) < 1.2;
          const border = x === 63 || x === 93 || y === 97 || y === 127;
          const handle = Math.hypot(x - 73, y - 112) < 1.8 || Math.hypot(x - 83, y - 112) < 1.8;
          if (handle) val = 1;
          else if (split || border) val = 1;
          else val = tone(x, y, 12.6);
        }
      }

      // Massive kawara tiled gable roof
      const dR = polyDist(x, y, roofPoly);
      if (dR >= 0) {
        if (dR < 2.8 || y > 55) val = 2;
        else {
          const rib = ((x - 14) % 7) < 1.8;
          val = tone(x, y, rib ? 12.8 : (x > 96 ? 8.2 : 3.2));
        }
      }
      // Thick white-trimmed roof ridge beam with sliding highlight
      if (x >= 24 && x <= 132 && y >= 21 && y <= 29) {
        if (x < 26 || x > 130 || y < 23 || y > 27) val = 2;
        else val = 4;
      }
      // Upturned end finial tiles (onigawara)
      for (const fx of [24, 132]) {
        if (Math.hypot(x - fx, y - 22) <= 5.0) val = Math.hypot(x - fx, y - 22) > 2.8 ? 2 : 1;
      }

      // Heavy stone plinth base
      if (x >= 24 && x <= 132 && y >= 130 && y <= 138) {
        if (x < 26 || x > 130 || y < 132 || y > 135) val = 2;
        else val = ((x - 24) % 16 === 0) ? 2 : tone(x, y, y > 133 ? 7.4 : 2.6);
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

    // Animated hinged iron shutters opening slightly on upper small vent
    const open = Math.round(4.0 + 3.5 * Math.sin(phase));
    for (let y = 70; y <= 86; y++) {
      const rowOff = y * size;
      for (let x = 92; x <= 110; x++) {
        if (base[rowOff + x] !== 3) continue;
        const dx = Math.abs(x - 101);
        if (dx < open) {
          data[rowOff + x] = bayer[y & 3][x & 3] < 14.8 ? BLACK : WHITE;
        } else {
          data[rowOff + x] = (dx === open || y === 78) ? WHITE : BLACK;
        }
      }
    }

    // Crisp luminous sheen sweeping left-to-right across roof ridge
    const glintX = 16 + (t / 48) * 124;
    for (let y = 23; y <= 27; y++) {
      const rowOff = y * size;
      for (let x = 26; x <= 130; x++) {
        if (base[rowOff + x] !== 4) continue;
        if (Math.abs(x - glintX) < 10) data[rowOff + x] = WHITE;
        else data[rowOff + x] = bayer[y & 3][x & 3] < (y === 25 ? 2.5 : 8.5) ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return kura_storehouse_mono;
},
function(){
const water_shrine_mono = (() => {
  // 水上の社　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3 narrow shimmering pool water
  const base = new Uint8Array(size * size);
  const cx = 78;
  const roofPoly = [
    [34, 24], [122, 24], [132, 46], [140, 50], [138, 57],
    [18, 57], [16, 50], [24, 46]
  ];

  for (let y = 18; y <= 140; y++) {
    for (let x = 10; x <= 146; x++) {
      const idx = y * size + x;
      let val = 0;

      // Narrow oval water basin around stilt footings (cx=78, cy=124, rx=62, ry=15)
      if (Math.hypot((x - cx) / 62, (y - 124) / 14.5) <= 1.0) {
        const dW = Math.hypot((x - cx) / 62, (y - 124) / 14.5);
        val = dW > 0.94 ? 2 : 3;
      }

      // Vermilion-lacquered stilt pillars standing into the water (4 pilings)
      for (const px of [34, 58, 98, 122]) {
        if (Math.abs(x - px) <= 3.6 && y >= 88 && y <= 125) {
          val = Math.abs(x - px) > 2.2 ? 2 : tone(x, y, x > px ? 9.8 : 4.2);
        }
      }

      // Deck catwalk & vermilion balustrade railings (x 18..138, y 78..90)
      if (x >= 18 && x <= 138 && y >= 86 && y <= 92) {
        val = (x < 20 || x > 136 || y < 88 || y > 90) ? 2 : tone(x, y, 3.6);
      }
      if (x >= 20 && x <= 136 && y >= 78 && y <= 86) {
        const rail = y <= 80;
        const post = ((x - 20) % 16 < 3);
        if (rail || post) val = (y === 78 || y === 80 || (x - 20) % 16 === 0) ? 2 : tone(x, y, 6.2);
      }

      // Main small shrine pavilion wall (x 50..106, y 54..86)
      if (x >= 50 && x <= 106 && y >= 54 && y <= 86) {
        if (x < 53 || x > 103) val = 2;
        else if (y < 60) val = tone(x, y, 12.8);
        else {
          const post = Math.abs(x - 53) < 2 || Math.abs(x - 103) < 2;
          val = post ? 2 : tone(x, y, x > 92 ? 4.8 : 1.0);
        }
      }
      // Sanctuary wooden doorway centered
      if (x >= 68 && x <= 88 && y >= 64 && y <= 86) {
        if (x < 70 || x > 86 || y < 66 || Math.abs(x - cx) < 1) val = 2;
        else val = tone(x, y, 11.2);
      }

      // Sweeping upturned dark-tiled shrine roof
      const dR = polyDist(x, y, roofPoly);
      if (dR >= 0) {
        if (dR < 2.6 || y > 54) val = 2;
        else {
          const rib = ((x - 18) % 6) < 1.8;
          val = tone(x, y, rib ? 12.6 : (x > 96 ? 8.2 : 3.4));
        }
      }
      // White-trimmed ridge beam & golden finials
      if (x >= 32 && x <= 124 && y >= 20 && y <= 26) {
        val = (x < 34 || x > 122 || y < 22 || y > 24) ? 2 : 1;
      }

      base[idx] = val;
    }
  }

  const baseU32 = new Uint32Array(size * size);
  for (let i = 0; i < base.length; i++) {
    const v = base[i];
    baseU32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
  }

  function drawShide(sx, sy, sway) {
    // Crisp white paper zigzag shide streamer hanging under eave
    const pts = [[0, 0], [2, 3], [-1, 6], [2, 10]];
    for (let k = 0; k < pts.length; k++) {
      const px = Math.round(sx + pts[k][0] + sway * (k / 3));
      const py = sy + pts[k][1];
      for (let oy = -1; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          const edge = Math.abs(ox) === 2 || oy === -1 || oy === 2;
          data[(py + oy) * size + (px + ox)] = edge ? BLACK : WHITE;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    data.set(baseU32);

    // Expanding concentric white double water ripples around pilings
    const rp = (t / 48);
    for (let y = 109; y <= 139; y++) {
      const rowOff = y * size;
      for (let x = 16; x <= 140; x++) {
        if (base[rowOff + x] !== 3) continue;
        // Mid-blue engraved water with double animated bright ripple ovals around stilts
        let isWhite = false;
        for (const px of [34, 58, 98, 122]) {
          const d = Math.hypot((x - px) / 1.8, (y - 125) / 0.52);
          const r1 = 3.5 + rp * 10.5;
          const r2 = 3.5 + ((rp + 0.5) % 1) * 10.5;
          if (Math.abs(d - r1) < 0.85 || Math.abs(d - r2) < 0.85) isWhite = true;
        }
        data[rowOff + x] = isWhite ? WHITE : (bayer[y & 3][x & 3] < ((y > 125 ? 7.8 : 5.4) + (Math.sin(x * 0.25 + phase) > 0.7 ? -1.8 : 0)) ? BLACK : WHITE);
      }
    }

    // Swaying white paper shide streamers along the sacred rope under the eave
    const sway = Math.sin(phase * 2) * 2.4;
    drawShide(54, 59, sway);
    drawShide(78, 59, sway * 0.9);
    drawShide(102, 59, sway * 1.1);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return water_shrine_mono;
},
function(){
const art_museum_mono = (() => {
  // 美術館　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3 dynamic slanted curtain-wall glass bay
  const base = new Uint8Array(size * size);

  for (let y = 30; y <= 132; y++) {
    for (let x = 10; x <= 146; x++) {
      const idx = y * size + x;
      let val = 0;

      // Clean modernist rectangular white-marble gallery building (x 16..140, y 34..122)
      if (x >= 16 && x <= 140 && y >= 34 && y <= 122) {
        if (x < 19 || x > 137 || y < 37) val = 2;
        else if (y <= 46) {
          // Flat projecting white roof cornice slab
          val = y === 44 ? 2 : tone(x, y, 0.8);
        } else {
          // Subtle modernist ashlar stone panel joints
          const seamX = (x - 16) % 24 === 0;
          const seamY = (y - 46) % 18 === 0;
          val = (seamX || seamY) ? tone(x, y, 5.2) : tone(x, y, x > 112 ? 2.4 : 0.4);
        }
      }

      // Flanking minimalist framed abstract exhibition plaques on outer marble wings
      for (const [px0, px1] of [[25, 42], [114, 131]]) {
        if (x >= px0 && x <= px1 && y >= 62 && y <= 98) {
          if (x < px0 + 2 || x > px1 - 2 || y < 64 || y > 96) val = 2;
          else val = tone(x, y, 1.4);
        }
      }

      // Slanted full-height glass entrance curtain wall jutting cleanly center (x 50..106, y 46..122)
      const slant = (122 - y) * 0.08;
      if (x >= 50 - slant && x <= 106 + slant && y >= 48 && y <= 122) {
        if (x < 53 - slant || x > 103 + slant || y < 51) val = 2;
        else val = 3;
      }

      // Wide sleek stone podium stairs base (y 120..129)
      if (x >= 12 && x <= 144 && y >= 120 && y <= 129) {
        if (x < 14 || x > 142 || y < 122 || y > 126) val = 2;
        else val = tone(x, y, y > 124 ? 5.2 : 1.0);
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

    // Sweeping white diagonal glass sheen + blinking bright gallery ceiling spotlights inside
    const shinePos = -24 + (t / 48) * 140;
    const lampOn = (idx) => (Math.sin(phase * 2 + idx * 1.6) > -0.25);
    for (let y = 51; y <= 120; y++) {
      const rowOff = y * size;
      for (let x = 44; x <= 112; x++) {
        if (base[rowOff + x] !== 3) continue;
        // Crisp dark curtain-wall mullions
        const mullionX = Math.abs(x - 66) < 1.3 || Math.abs(x - 90) < 1.3 || Math.abs(x - 78) < 1.1;
        const mullionY = Math.abs(y - 75) < 1.2 || Math.abs(y - 98) < 1.2;
        if (mullionX || mullionY) {
          data[rowOff + x] = BLACK;
          continue;
        }
        const diag = (x - 44) + (y - 51);
        const onShine = Math.abs(diag - shinePos) < 9.0 || Math.abs(diag - (shinePos - 18)) < 3.0;
        if (onShine) {
          data[rowOff + x] = WHITE;
        } else {
          // Soft ceiling gallery spot pools illuminating interior panes
          let dens = 8.4;
          const lights = [[60, 62, 0], [78, 62, 1], [96, 62, 2]];
          for (const [lx, ly, li] of lights) {
            if (lampOn(li)) {
              const d = Math.hypot((x - lx) / 14, (y - (ly + 14)) / 24);
              if (d < 1.0) dens -= (1 - d) * 6.8;
            }
          }
          // Darker lower recessed double glass entry doors
          if (y > 99 && x > 67 && x < 89) dens += 3.0;
          data[rowOff + x] = bayer[y & 3][x & 3] < clamp(dens, 0.2, 14.5) ? BLACK : WHITE;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return art_museum_mono;
},
function(){
const aquarium_building_mono = (() => {
  // 水族館　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3 giant circular aquarium tank pane
  const base = new Uint8Array(size * size);

  function waveRoofTop(x) {
    // High crest left sloping smoothly down-right like 16bit aquarium
    const u = clamp((x - 14) / 128, 0, 1);
    return 24 + u * 26 - Math.sin(u * Math.PI * 1.4) * 14;
  }

  for (let y = 20; y <= 136; y++) {
    for (let x = 10; x <= 146; x++) {
      const idx = y * size + x;
      let val = 0;

      // Pale modern concrete lower facade (x 20..136, y 54..128)
      if (x >= 20 && x <= 136 && y >= 50 && y <= 128) {
        if (x < 23 || x > 133) val = 2;
        else {
          const seam = ((x - 20) % 20 === 0);
          val = seam ? tone(x, y, 5.2) : tone(x, y, x > 110 ? 3.2 : 0.8);
        }
      }

      // Massive undulating blue wave roof sweeping overhead
      if (x >= 12 && x <= 144) {
        const yt = waveRoofTop(x);
        const yb = yt + 24;
        if (y >= yt && y <= yb) {
          if (y < yt + 2.8 || y > yb - 2.6 || x < 15 || x > 141) val = 2;
          else {
            const v = (y - yt) / 24;
            const band = ((y - yt) % 6 < 1.2);
            val = band ? 2 : tone(x, y, clamp(3.6 + v * 5.2 + (x > 96 ? 2.4 : 0), 0.5, 13.5));
          }
        }
      }

      // Giant circular aquarium viewing tank pane front-center (cx=78, cy=90, r=28)
      const dx = x - 78, dy = y - 90;
      const r = Math.hypot(dx, dy);
      if (r <= 31.5) {
        if (r > 28.0) val = 2;
        else if (r > 25.5) val = 1; // crisp beveled white bezel ring
        else if (r > 24.0) val = 2;
        else val = 3;
      }

      // Stone foundation plinth base (y 124..132)
      if (x >= 16 && x <= 140 && y >= 124 && y <= 132) {
        if (x < 18 || x > 138 || y < 126 || y > 129) val = 2;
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

    // Animated swimming fish positions right-to-left
    const fishes = [
      { u: (t / 48 + 0.15) % 1, y: 82, s: 1.0 },
      { u: (t / 48 + 0.62) % 1, y: 96, s: 0.85 },
      { u: (t / 48 + 0.40) % 1, y: 105, s: 0.7 }
    ];

    for (let y = 65; y <= 115; y++) {
      const rowOff = y * size;
      for (let x = 53; x <= 103; x++) {
        if (base[rowOff + x] !== 3) continue;
        // Shimmering diagonal sunlit caustic water light rays
        const caust = Math.sin((x - y * 0.5) * 0.25 + phase * 2) * 2.2;
        const depth = (y - 65) / 50 * 4.5;
        let dens = 4.6 + depth + caust;
        if (y < 76 && Math.sin(x * 0.3 + phase) > 0.2) dens = 1.2;

        // Crisp dark fish silhouettes gliding right-to-left
        let isFish = false;
        for (const f of fishes) {
          const fx = 104 - f.u * 54;
          const fy = f.y + Math.sin(phase * 2 + f.y) * 2.0;
          const dx = (x - fx) / f.s;
          const dy = (y - fy) / f.s;
          const body = Math.hypot(dx / 5.5, dy / 2.6) <= 1.0;
          const tail = dx >= 4.2 && dx <= 8.5 && Math.abs(dy) <= (dx - 3.6) * 0.7;
          if (body || tail) isFish = true;
        }
        data[rowOff + x] = isFish ? BLACK : (bayer[y & 3][x & 3] < clamp(dens, 0.2, 13.8) ? BLACK : WHITE);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return aquarium_building_mono;
}
]);
