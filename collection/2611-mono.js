window.pixelBatch("2611-mono",[
function(){
const cathedral_spire_mono = (() => {
  // 大聖堂　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3 rose glass pane, 4 bell belfry zone
  const base = new Uint8Array(size * size);
  const cx = 80;
  const spireL = [[40, 22], [53, 66], [27, 66]];
  const spireR = [[120, 22], [133, 66], [107, 66]];
  const naveGable = [[80, 50], [108, 78], [52, 78]];

  for (let y = 11; y <= 144; y++) {
    for (let x = 20; x <= 140; x++) {
      const idx = y * size + x;
      let val = 0;

      // Central nave marble body (x 52..108, y 76..138)
      if (x >= 52 && x <= 108 && y >= 76 && y <= 138) {
        if (x < 54 || x > 106 || y > 136) val = 2;
        else {
          const course = (y - 76) % 9 === 0;
          const jx = (x + ((Math.floor((y - 76) / 9) & 1) * 9)) % 18 === 0;
          val = (course || jx) ? tone(x, y, 5.5) : tone(x, y, x > 92 ? 3.2 : 0.6);
        }
        // Horizontal stone stringcourses
        if ((y >= 74 && y <= 78) || (y >= 109 && y <= 112)) {
          val = (y === 74 || y === 78 || y === 109 || y === 112) ? 2 : tone(x, y, 1.8);
        }
      }

      // Twin tower shafts left (x 27..53) and right (x 107..133)
      for (const [tx0, tx1, isR] of [[27, 53, false], [107, 133, true]]) {
        if (x >= tx0 && x <= tx1 && y >= 65 && y <= 138) {
          if (x < tx0 + 2 || x > tx1 - 2 || y > 136) val = 2;
          else {
            const course = (y - 65) % 9 === 0;
            const jx = (x + (isR ? 6 : 0)) % 13 === 0;
            let dens = isR ? 2.6 + (x - tx0) * 0.14 : 0.6 + (x - tx0) * 0.08;
            if (y < 71) dens += 5.5;
            val = (course || jx) ? tone(x, y, clamp(dens + 4.5, 2, 14)) : tone(x, y, clamp(dens, 0.2, 13));
          }
          // Cornice collars
          if ((y >= 64 && y <= 68) || (y >= 109 && y <= 112)) {
            val = (y === 64 || y === 68 || y === 109 || y === 112) ? 2 : tone(x, y, isR ? 4.5 : 1.5);
          }
          // Tall narrow Gothic lancet slits on towers
          const tmx = (tx0 + tx1) / 2;
          for (const ly of [80, 118]) {
            const dx = x - tmx;
            const inL = (y >= ly + 5 && y <= ly + 17 && Math.abs(dx) <= 4.2) ||
                        (y >= ly && y < ly + 5 && Math.abs(dx) <= (y - ly) * 0.85);
            if (inL) {
              val = (Math.abs(dx) > 2.6 || y > ly + 15.5) ? 2 : tone(x, y, 12.2);
            }
          }
        }
      }

      // Central nave pointed gable + recessed bell arch belfry
      const dNG = polyDist(x, y, naveGable);
      if (dNG >= 0) {
        if (dNG < 2.6) val = 2;
        else val = tone(x, y, x > 84 ? 4.2 : 0.9);
      }
      const bx = x - cx, by = y - 68;
      if ((y <= 68 && Math.hypot(bx, by) <= 7.5) || (y > 68 && y <= 76 && Math.abs(bx) <= 7.5)) {
        val = ((y <= 68 && Math.hypot(bx, by) > 5.8) || Math.abs(bx) > 5.8) ? 2 : 4;
      }

      // Twin steep slate spire roofs
      for (const sp of [spireL, spireR]) {
        const dS = polyDist(x, y, sp);
        if (dS >= 0) {
          if (dS < 2.5 || y > 63) val = 2;
          else {
            const scx = sp[0][0];
            const row = (y - 22) % 7;
            const nx = (x - scx) / Math.max(2, (y - 22) * 0.31);
            let dens = 7.2 + nx * 4.5 + (row < 1.2 ? 5.0 : 0);
            if (nx < -0.25 && row >= 1.2) dens = 1.6;
            val = tone(x, y, clamp(dens, 0.3, 14.5));
          }
        }
      }

      // Crisp black spire crosses (left x=40, right x=120, y 12..23)
      for (const ccx of [40, 120]) {
        if ((Math.abs(x - ccx) <= 1.2 && y >= 12 && y <= 23) ||
            (Math.abs(y - 16) <= 1.2 && Math.abs(x - ccx) <= 4.5)) {
          val = 2;
        }
      }

      // Central grand circular stained-glass rose pane (cx=80, cy=93, r=14)
      const rx = x - cx, ry = y - 93;
      const rr = Math.hypot(rx, ry);
      if (rr <= 15.2) {
        if (rr > 12.6) val = 2;
        else if (rr > 11.0) val = tone(x, y, 2.0);
        else val = 3;
      }

      // Central grand pointed portal double doorway (x 66..94, y 116..138)
      const dx = x - cx;
      const inPortal = (y >= 125 && y <= 138 && Math.abs(dx) <= 13) ||
                       (y >= 114 && y < 125 && Math.abs(dx) <= Math.sin((y - 114) / 11 * Math.PI * 0.5) * 13);
      if (inPortal) {
        const edge = (y >= 125 && Math.abs(dx) > 10.6) ||
                     (y < 125 && Math.abs(dx) > Math.sin((y - 114) / 11 * Math.PI * 0.5) * 13 - 2.3) ||
                     Math.abs(dx) < 1.1;
        val = edge ? 2 : tone(x, y, (y < 122 ? 12.2 : 9.6));
      }

      // Wide stone podium plinth (y 136..143)
      if (x >= 23 && x <= 137 && y >= 136 && y <= 143) {
        if (x < 25 || x > 135 || y < 138 || y > 140) val = 2;
        else val = ((x - 23) % 16 === 0) ? 2 : tone(x, y, y > 138 ? 6.8 : 2.2);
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

    // Sparkling stained-glass rose pane with rotating bright quadrants
    for (let y = 80; y <= 106; y++) {
      const rowOff = y * size;
      for (let x = 67; x <= 93; x++) {
        if (base[rowOff + x] !== 3) continue;
        const rx = x - cx, ry = y - 93;
        const r = Math.hypot(rx, ry);
        const ang = Math.atan2(ry, rx) + Math.PI;
        const sec = Math.floor((ang / (Math.PI * 2)) * 8);
        const onSpoke = Math.abs(((ang / (Math.PI * 2)) * 8) % 1 - 0.5) > 0.40 || Math.abs(r - 5.5) < 0.8 || r < 2.2;
        if (onSpoke) {
          data[rowOff + x] = BLACK;
        } else {
          const lit = ((sec + Math.floor(t / 6)) % 4 === 0);
          const litAlt = ((sec & 1) === 0);
          const dens = lit ? 0.2 : (litAlt ? 4.8 : 10.6);
          data[rowOff + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
        }
      }
    }

    // Swinging bell silhouette inside central belfry arch
    const swing = Math.sin(phase * 2) * 2.4;
    for (let y = 62; y <= 75; y++) {
      const rowOff = y * size;
      for (let x = 73; x <= 87; x++) {
        if (base[rowOff + x] !== 4) continue;
        const bx = x - (cx + swing * (y - 62) / 13);
        const by = y - 64;
        const bellW = by < 3 ? 2.2 : (by < 9 ? 3.2 : 4.5);
        if (by >= 0 && by <= 10 && Math.abs(bx) <= bellW) {
          data[rowOff + x] = (Math.abs(bx) < bellW - 1.5 && bx < 0 && by < 8) ? WHITE : BLACK;
        } else {
          data[rowOff + x] = bayer[y & 3][x & 3] < 13.8 ? BLACK : WHITE;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cathedral_spire_mono;
},
function(){
const colosseum_arena_mono = (() => {
  // 円形闘技場　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3 central arena sand floor
  const base = new Uint8Array(size * size);
  const cx = 78;
  const topCY = 62, botCY = 104;
  const rxOut = 64, ryOut = 32;
  const rxMid = 50, ryMid = 23;
  const rxSand = 29, rySand = 13;

  for (let y = 18; y <= 142; y++) {
    for (let x = 10; x <= 146; x++) {
      const idx = y * size + x;
      let val = 0;

      // Exterior cylindrical amphitheater wall wrapping front (y >= topCY)
      const dx = x - cx;
      const dTopOut = Math.hypot(dx / rxOut, (y - topCY) / ryOut);
      const dBotOut = Math.hypot(dx / rxOut, (y - botCY) / ryOut);

      // Fill vertical outer wall body between top rim ellipse & bottom base ellipse
      const wallYTop = topCY + Math.sqrt(Math.max(0, 1 - (dx / rxOut) * (dx / rxOut))) * ryOut;
      const wallYBot = botCY + Math.sqrt(Math.max(0, 1 - (dx / rxOut) * (dx / rxOut))) * ryOut;

      if (Math.abs(dx) <= rxOut && y >= wallYTop - 1 && y <= wallYBot + 1) {
        if (Math.abs(dx) > rxOut - 2.4 || y > wallYBot - 2.0) {
          val = 2;
        } else {
          // Perspective angle around oval wall
          const ang = Math.asin(clamp(dx / rxOut, -1, 1));
          const u = (ang + Math.PI / 2) / Math.PI; // 0 left .. 1 right
          const v = (y - wallYTop) / (wallYBot - wallYTop || 1);
          const tier = Math.floor(v * 3);
          const tv = (v * 3) - tier;

          // Horizontal stone cornice bands between the 3 tiers
          if (tv < 0.14 || tv > 0.90) {
            val = tv < 0.08 ? 2 : tone(x, y, u > 0.55 ? 8.2 : 1.8);
          } else {
            // Repeating Roman arches around the curved cylinder wall
            const colF = u * 13;
            const colPos = colF - Math.floor(colF);
            const adx = (colPos - 0.5) * 2;
            const archTop = 0.25 + (adx * adx) * 0.28;
            const inArch = Math.abs(adx) < 0.56 && tv > archTop && tv < 0.88;
            if (inArch) {
              const rim = Math.abs(adx) > 0.44 || tv < archTop + 0.08;
              val = rim ? 2 : tone(x, y, u > 0.55 ? 14.5 : 12.2);
            } else {
              // Engraved travertine piers (bright sunlit left, cross-hatched right)
              const shade = u < 0.42 ? 1.8 + u * 2.5 : 4.5 + (u - 0.42) * 12.0;
              val = tone(x, y, clamp(shade, 0.5, 13.8));
            }
          }
        }
      }

      // Upper oval rim parapet & interior stepped seating bowl
      if (dTopOut <= 1.0) {
        const dMid = Math.hypot(dx / rxMid, (y - topCY) / ryMid);
        const dSand = Math.hypot(dx / rxSand, (y - (topCY + 3)) / rySand);
        if (dTopOut > 0.955) {
          val = 2;
        } else if (dMid > 1.0) {
          // Top thick stone parapet ring
          val = tone(x, y, dx > 12 ? 4.8 : 1.2);
          if (dMid < 1.045) val = 2;
        } else if (dSand > 1.0) {
          // Recessed interior bowl seating rings sloping inward
          const ring = Math.floor((dMid - 0.55) * 14);
          const onStep = Math.abs(((dMid - 0.55) * 14) - ring) < 0.16;
          // Back far wall sees light, near rim is shaded
          const backLit = y < topCY ? 5.6 : 9.2;
          val = onStep ? 2 : tone(x, y, clamp(backLit + (dx > 8 ? 2.5 : -1.5), 1.5, 13.5));
        } else {
          // Central flat sand floor
          val = 3;
        }
      }

      // Subtle rim banner flag poles (3 masts on far back rim)
      const poles = [[42, 33, 18], [78, 28, 13], [114, 33, 18]];
      for (const [px, pyBot, pyTop] of poles) {
        if (Math.abs(x - px) <= 1.1 && y >= pyTop && y <= pyBot) val = 2;
      }

      base[idx] = val;
    }
  }

  const baseU32 = new Uint32Array(size * size);
  for (let i = 0; i < base.length; i++) {
    const v = base[i];
    baseU32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
  }

  function drawFlag(mx, my, phase) {
    const len = 14;
    for (let dx = 1; dx <= len; dx++) {
      const wave = Math.sin(phase - dx * 0.48) * (0.4 + dx * 0.1);
      const halfH = Math.max(0.7, 3.8 * (1 - dx / (len + 3)));
      const cy = my + 3.5 + wave;
      for (let y = Math.floor(cy - halfH) - 1; y <= Math.ceil(cy + halfH) + 1; y++) {
        const x = mx + dx;
        if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) continue;
        const dist = Math.abs(y - cy);
        if (dist > halfH + 0.5) continue;
        if (dist > halfH - 0.8 || dx === 1 || dx === len) data[y * size + x] = BLACK;
        else data[y * size + x] = bayer[y & 3][x & 3] < (Math.sin(phase - dx * 0.6) > 0.3 ? 3.5 : 11.2) ? BLACK : WHITE;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    data.set(baseU32);

    // Central sandy floor with drifting pale swirling dust clouds
    const d1x = 70 + Math.sin(phase) * 9, d1y = 65 + Math.cos(phase) * 3;
    const d2x = 86 - Math.sin(phase + 1.2) * 8, d2y = 67 + Math.sin(phase * 2) * 2.5;
    for (let y = 51; y <= 79; y++) {
      const rowOff = y * size;
      for (let x = 49; x <= 107; x++) {
        if (base[rowOff + x] !== 3) continue;
        const inDust = Math.hypot((x - d1x) / 9, (y - d1y) / 4.2) < 1.0 ||
                       Math.hypot((x - d2x) / 7.5, (y - d2y) / 3.8) < 1.0;
        if (inDust) {
          data[rowOff + x] = WHITE;
        } else {
          // Light engraved sandy floor stipple
          const grain = (x + y * 3) % 7 === 0 ? 1.5 : 0;
          data[rowOff + x] = bayer[y & 3][x & 3] < (2.4 + grain) ? BLACK : WHITE;
        }
      }
    }

    // Three rim pennants waving right
    drawFlag(43, 18, phase * 2);
    drawFlag(79, 13, phase * 2 + 0.7);
    drawFlag(115, 18, phase * 2 + 1.4);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return colosseum_arena_mono;
},
function(){
const bell_tower_mono = (() => {
  // 鐘楼　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3 belfry open sky cutout behind bell
  const base = new Uint8Array(size * size);
  const cx = 80;
  const roofPoly = [[cx, 17], [116, 47], [44, 47]];

  for (let y = 12; y <= 146; y++) {
    for (let x = 36; x <= 124; x++) {
      const idx = y * size + x;
      let val = 0;

      // Main slender cream sandstone tower shaft (x 56..104, y 45..140)
      if (x >= 56 && x <= 104 && y >= 45 && y <= 140) {
        if (x < 59 || x > 101 || y > 137) val = 2;
        else {
          const row = Math.floor((y - 45) / 8);
          const ry = (y - 45) % 8;
          const jx = (x + (row & 1) * 9) % 18 === 0;
          const bn = hash2(Math.floor(x / 18), row * 11);
          const dens = 1.6 + (x > 88 ? 4.4 : 0) + (bn - 0.5) * 2.0;
          val = (ry === 0 || jx) ? tone(x, y, 7.5) : tone(x, y, clamp(dens, 0.2, 12.0));
        }

        // Cornice stone trim rings
        if ((y >= 44 && y <= 49) || (y >= 74 && y <= 79) || (y >= 134 && y <= 140)) {
          val = (y === 44 || y === 49 || y === 74 || y === 79 || y === 134 || y === 139) ? 2 : tone(x, y, x > 86 ? 6.2 : 1.4);
        }
      }

      // Widen top parapet & base plinth slightly
      if (x >= 52 && x <= 108 && ((y >= 45 && y <= 50) || (y >= 74 && y <= 79) || (y >= 134 && y <= 142))) {
        if (x < 54 || x > 106 || y === 45 || y === 49 || y === 74 || y === 79 || y === 134 || y >= 140) val = 2;
        else val = tone(x, y, x > 88 ? 6.8 : 1.5);
      }

      // Open belfry arched chamber (x 64..96, y 49..74)
      if (x >= 63 && x <= 97 && y >= 49 && y <= 74) {
        const dx = x - cx, dy = y - 61;
        const inOpen = (y <= 61 && Math.hypot(dx, dy) <= 13.5) || (y > 61 && Math.abs(dx) <= 13.5);
        if (inOpen) {
          val = 3;
        } else if (x < 65 || x > 95) {
          val = 2;
        }
      }

      // Small clock/rose medallion plaque centered on mid-shaft (cx, 94)
      const rr = Math.hypot(x - cx, y - 94);
      if (rr <= 8.5) {
        if (rr > 6.6) val = 2;
        else val = (Math.abs(x - cx) < 1 || Math.abs(y - 94) < 1) ? 2 : 1;
      }

      // Narrow dark stone slit opening
      if (Math.abs(x - cx) <= 2.5 && y >= 107 && y <= 116) val = 2;

      // Arched wooden ground entrance doorway (y 119..139)
      const ddx = x - cx, ddy = y - 125;
      const inDoor = (y <= 125 && Math.hypot(ddx, ddy) <= 8.5) || (y > 125 && y <= 139 && Math.abs(ddx) <= 8.5);
      if (inDoor) {
        if ((y <= 125 && Math.hypot(ddx, ddy) > 6.6) || Math.abs(ddx) > 6.6) val = 2;
        else val = (Math.abs(ddx) % 3 === 0) ? 2 : tone(x, y, 9.6);
      }

      // Steep red-clay pyramidal roof with finial ball & spike
      const dRoof = polyDist(x, y, roofPoly);
      if (dRoof >= 0) {
        if (dRoof < 2.6 || y > 44) val = 2;
        else {
          const row = (y - 17) % 6;
          const nx = (x - cx) / Math.max(2, (y - 17) * 1.15);
          let dens = 4.6 + nx * 4.5 + (row < 1.1 ? 5.2 : 0);
          if (nx < -0.2 && row >= 1.1) dens = 1.6;
          val = tone(x, y, clamp(dens, 0.4, 14.0));
        }
      }
      if (Math.abs(x - cx) <= 1.2 && y >= 12 && y <= 18) val = 2;
      if (Math.hypot(x - cx, y - 15) <= 2.4) val = 1;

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

    // Clear belfry background transparent, draw swinging bronze bell + clapper
    const swingAng = Math.sin(phase) * 0.42;
    const pivotX = cx, pivotY = 50;
    const ca = Math.cos(swingAng), sa = Math.sin(swingAng);

    for (let y = 49; y <= 75; y++) {
      const rowOff = y * size;
      for (let x = 64; x <= 96; x++) {
        if (base[rowOff + x] !== 3) continue;
        // Transform pixel into bell local coords
        const dx = x - pivotX, dy = y - pivotY;
        const lx = ca * dx + sa * dy;
        const ly = -sa * dx + ca * dy;
        const clapper = Math.hypot(lx, ly - 18.5) <= 2.6;
        let bellHalf = 0;
        if (ly >= 3 && ly <= 17) {
          const u = (ly - 3) / 14;
          bellHalf = 4.2 + Math.pow(u, 1.8) * 5.8;
        }
        if (ly >= 0 && ly <= 3 && Math.abs(lx) <= 1.8) {
          data[rowOff + x] = BLACK; // suspension rod
        } else if (Math.abs(lx) <= bellHalf) {
          const edge = Math.abs(lx) > bellHalf - 1.6 || ly < 4.5 || ly > 15.5;
          if (edge) data[rowOff + x] = BLACK;
          else {
            const dens = lx > 1.0 ? 10.5 : (lx < -1.5 ? 1.0 : 5.2);
            data[rowOff + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
          }
        } else if (clapper) {
          data[rowOff + x] = BLACK;
        } else {
          data[rowOff + x] = 0; // transparent sky arch opening
        }
      }
    }

    // Expanding sound-light shimmer ring blooming once per swing peak
    const ringT = (t % 24) / 24;
    if (ringT >= 0.15 && ringT <= 0.78) {
      const u = (ringT - 0.15) / 0.63;
      const rad = 11 + u * 26;
      const steps = 36;
      const side = (t < 24) ? 1 : -1;
      const ox = cx + side * 7;
      const oy = 66;
      for (let i = 0; i < steps; i++) {
        if ((i & 1) && u > 0.55) continue;
        const a = (i / steps) * Math.PI * 2;
        const px = ox + Math.cos(a) * rad;
        const py = oy + Math.sin(a) * rad * 0.72;
        plot(px, py, WHITE);
        plot(px + 1, py, BLACK);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bell_tower_mono;
},
function(){
const royal_palace_mono = (() => {
  // 王宮　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3 dynamic central golden dome
  const base = new Uint8Array(size * size);
  const cx = 78;

  for (let y = 12; y <= 140; y++) {
    for (let x = 12; x <= 144; x++) {
      const idx = y * size + x;
      let val = 0;

      // Symmetrical side wings (left x 18..54, right x 102..138, y 84..134)
      for (const [wx0, wx1, isR] of [[18, 54, false], [102, 138, true]]) {
        if (x >= wx0 && x <= wx1 && y >= 84 && y <= 134) {
          if (x < wx0 + 2 || x > wx1 - 2 || y > 132) val = 2;
          else {
            val = tone(x, y, isR ? 2.4 : 0.4);
          }
          // Wing cornice band
          if (y >= 84 && y <= 89) val = (y === 84 || y === 89) ? 2 : tone(x, y, isR ? 4.2 : 1.0);
          // Classical tall arched wing panes (2 per wing)
          const pxMid = [(wx0 + 11), (wx1 - 11)];
          for (const px of pxMid) {
            for (const py of [96, 114]) {
              const dx = x - px, dy = y - (py + 4);
              const inW = (y <= py + 4 && Math.hypot(dx, dy) <= 4.6) || (y > py + 4 && y <= py + 12 && Math.abs(dx) <= 4.6);
              if (inW) val = ((y <= py + 4 && Math.hypot(dx, dy) > 3.2) || Math.abs(dx) > 3.2) ? 2 : tone(x, y, 10.6);
            }
          }
        }
        // Wing dark blue mansard roof (y 71..85)
        if (y >= 71 && y <= 85) {
          const t = (y - 71) / 14;
          const x0 = wx0 + 5 - t * 6;
          const x1 = wx1 - 5 + t * 6;
          if (x >= x0 && x <= x1) {
            if (x < x0 + 2 || x > x1 - 2 || y < 73 || y > 83) val = 2;
            else val = tone(x, y, (y % 4 === 0) ? 12.2 : (isR ? 8.8 : 5.2));
          }
        }
        // Tiny finial spike on each wing roof
        const fx = (wx0 + wx1) / 2;
        if (Math.abs(x - fx) <= 1 && y >= 62 && y <= 72) val = 2;
      }

      // Central grand marble palace facade (x 50..106, y 72..134)
      if (x >= 50 && x <= 106 && y >= 72 && y <= 134) {
        if (x < 52 || x > 104 || y > 132) val = 2;
        else val = tone(x, y, x > 86 ? 2.4 : 0.4);
        // Marble colonnade pilasters
        for (const px of [57, 68, 88, 99]) {
          if (Math.abs(x - px) <= 2 && y >= 77 && y <= 132) {
            val = Math.abs(x - px) > 1.0 ? 2 : 1;
          }
        }
        // Cornice & balustrade parapet
        if (y >= 70 && y <= 76) {
          val = (y === 70 || y === 76 || (y > 71 && y < 75 && ((x - 50) % 6 < 2))) ? 2 : 1;
        }
      }

      // Grand royal recessed entrance portal (center x 68..88, y 100..133)
      const dx = x - cx, dy = y - 108;
      const inGate = (y <= 108 && Math.hypot(dx, dy) <= 10.5) || (y > 108 && y <= 133 && Math.abs(dx) <= 10.5);
      if (inGate) {
        if ((y <= 108 && Math.hypot(dx, dy) > 8.2) || Math.abs(dx) > 8.2) val = 2;
        else {
          const split = Math.abs(dx) < 1;
          val = split ? 2 : tone(x, y, dx > 2 ? 12.2 : 8.5);
        }
      }

      // Drum cylinder supporting central dome (x 58..98, y 62..72)
      if (x >= 58 && x <= 98 && y >= 62 && y <= 72) {
        if (x < 60 || x > 96 || y < 64) val = 2;
        else {
          const rib = ((x - 58) % 8 === 0);
          val = rib ? 2 : tone(x, y, x > 82 ? 5.6 : 1.0);
        }
      }

      // Central grand golden dome (cx=78, cy=62, rx=22, ry=31)
      if (y >= 31 && y <= 63) {
        const rx = x - cx, ry = y - 62;
        const dr = Math.hypot(rx / 21.5, ry / 30.5);
        if (dr <= 1.0) {
          val = dr > 0.89 ? 2 : 3;
        }
      }

      // Dome apex lantern mast (x=78, y 14..32)
      if (Math.abs(x - cx) <= 1.2 && y >= 15 && y <= 32) val = 2;
      if (Math.hypot(x - cx, y - 30) <= 3.6) val = Math.hypot(x - cx, y - 30) > 2.2 ? 2 : 1;

      // Wide marble grand steps plinth (y 132..140)
      if (x >= 15 && x <= 141 && y >= 132 && y <= 140) {
        if (x < 17 || x > 139 || y < 134 || y > 137) val = 2;
        else val = ((x - 15) % 18 === 0) ? 2 : tone(x, y, y > 135 ? 5.2 : 1.2);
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

    // Sweeping diagonal luminous highlight across central golden dome
    const shineX = -18 + (t / 48) * 58;
    for (let y = 32; y <= 62; y++) {
      const rowOff = y * size;
      for (let x = 57; x <= 99; x++) {
        if (base[rowOff + x] !== 3) continue;
        const dx = x - cx;
        const dy = y - 62;
        const rib = Math.abs(Math.sin(dx / (14 + dy * 0.14) * Math.PI)) < 0.12;
        const diag = dx + (y - 47) * 0.55;
        if (Math.abs(diag - shineX) < 4.5) {
          data[rowOff + x] = WHITE;
        } else if (rib) {
          data[rowOff + x] = BLACK;
        } else {
          const shade = 2.6 + (dx / 21) * 5.2 + (y > 54 ? 1.8 : 0);
          data[rowOff + x] = bayer[y & 3][x & 3] < clamp(shade, 0.2, 12.2) ? BLACK : WHITE;
        }
      }
    }

    // Waving blue royal banner pennant atop central dome spire
    for (let dx = 1; dx <= 16; dx++) {
      const wave = Math.sin(phase * 2 - dx * 0.45) * (0.4 + dx * 0.11);
      const halfH = Math.max(0.8, 4.2 * (1 - dx / 19));
      const cy = 19 + wave;
      for (let y = Math.floor(cy - halfH) - 1; y <= Math.ceil(cy + halfH) + 1; y++) {
        const x = cx + 1 + dx;
        if (y < 8 || y >= size - 8) continue;
        const dist = Math.abs(y - cy);
        if (dist > halfH + 0.5) continue;
        if (dist > halfH - 0.8 || dx === 1 || dx === 16) data[y * size + x] = BLACK;
        else data[y * size + x] = bayer[y & 3][x & 3] < (Math.sin(phase * 2 - dx * 0.55) > 0.2 ? 2.5 : 10.5) ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return royal_palace_mono;
},
function(){
const witch_cottage_mono = (() => {
  // 魔女の隠れ家　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3 eerie glowing round pane
  const base = new Uint8Array(size * size);
  // Hooked bent witch-hat roof tilting right at tip
  const roofPoly = [
    [103, 18], [98, 28], [104, 48], [122, 74], [136, 86],
    [22, 86], [34, 74], [58, 48], [80, 26]
  ];

  for (let y = 16; y <= 140; y++) {
    for (let x = 14; x <= 144; x++) {
      const idx = y * size + x;
      let val = 0;

      // Mossy stone chimney rising left (x 32..50, y 36..86)
      if (x >= 32 && x <= 50 && y >= 40 && y <= 86) {
        if (x < 34 || x > 48) val = 2;
        else {
          const row = Math.floor((y - 40) / 8);
          const ry = (y - 40) % 8;
          const rx = (x + (row & 1) * 6) % 12;
          val = (ry === 0 || rx === 0) ? 2 : tone(x, y, x > 42 ? 8.2 : 3.2);
        }
      }
      if (x >= 29 && x <= 53 && y >= 35 && y <= 42) {
        val = (x < 31 || x > 51 || y < 37 || y > 40) ? 2 : tone(x, y, 1.8);
      }

      // Cozy timber wood cabin wall (x 32..124, y 84..134)
      if (x >= 32 && x <= 124 && y >= 84 && y <= 134) {
        if (x < 35 || x > 121 || y > 131) val = 2;
        else if (y < 90) val = tone(x, y, 13.0);
        else {
          const plank = (x - 32) % 9 === 0;
          val = plank ? 2 : tone(x, y, x > 96 ? 8.0 : 4.2);
        }
      }

      // Arched plank wooden door left (x 44..66, y 100..131)
      const dx = x - 55, dy = y - 110;
      const inDoor = (y <= 110 && Math.hypot(dx, dy) <= 11) || (y > 110 && y <= 131 && Math.abs(dx) <= 11);
      if (inDoor) {
        if ((y <= 110 && Math.hypot(dx, dy) > 8.6) || Math.abs(dx) > 8.6) val = 2;
        else val = (Math.abs(dx) % 4 < 1) ? 2 : tone(x, y, 9.6);
        if (Math.hypot(x - 60, y - 119) < 1.8) val = 1;
      }

      // Large glowing circular pane right (cx=96, cy=109, r=14)
      const wr = Math.hypot(x - 96, y - 109);
      if (wr <= 15.0) {
        if (wr > 12.2) val = 2;
        else if (Math.abs(x - 96) < 1.2 || Math.abs(y - 109) < 1.2) val = 2;
        else val = 3;
      }

      // Hooked bent dark shingle witch-hat roof
      const dRoof = polyDist(x, y, roofPoly);
      if (dRoof >= 0) {
        if (dRoof < 2.8 || y > 83) val = 2;
        else {
          const row = Math.floor((y - 18) / 7);
          const ry = (y - 18) % 7;
          const rx = (x + (row & 1) * 6) % 12;
          if (ry < 1.2 || rx < 1.1) val = 2;
          else {
            const nx = (x - 78) / Math.max(8, (y - 18) * 0.85);
            let dens = 7.4 + nx * 4.5 + (ry > 4.6 ? 2.4 : 0);
            if (nx < -0.25 && ry < 3.6) dens = 1.6;
            val = tone(x, y, clamp(dens, 0.5, 14.5));
          }
        }
      }

      // Low mossy stone base plinth
      if (x >= 28 && x <= 128 && y >= 130 && y <= 138) {
        if (x < 30 || x > 126 || y < 132 || y > 135) val = 2;
        else val = ((x - 28) % 14 === 0) ? 2 : tone(x, y, y > 133 ? 8.0 : 3.2);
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

    // Eerie flickering greenish light inside round pane
    const glow = 0.55 + 0.45 * Math.sin(phase * 2);
    for (let y = 96; y <= 122; y++) {
      const rowOff = y * size;
      for (let x = 83; x <= 109; x++) {
        if (base[rowOff + x] !== 3) continue;
        const r = Math.hypot(x - 96, y - 109) / 12.2;
        const dens = r * 5.2 - glow * 3.8 + (r > 0.72 ? 2.2 : 0);
        data[rowOff + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      }
    }

    // Softly curling smoke puffs rising from mossy chimney left (stay well inside y >= 8)
    for (let k = 0; k < 3; k++) {
      const u = ((t / 48) + k / 3) % 1;
      const sx = 41 + Math.sin(u * Math.PI * 2) * 5 - u * 6;
      const sy = 31 - u * 16;
      const ro = 4.0 + u * 4.2;
      if (sy - ro >= 5) {
        const x0 = Math.floor(sx - ro - 1), x1 = Math.ceil(sx + ro + 1);
        const y0 = Math.floor(sy - ro - 1), y1 = Math.ceil(sy + ro + 1);
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const d = Math.hypot(x - sx, y - sy);
            if (d <= ro) {
              data[y * size + x] = d > ro - 1.4 ? BLACK : (bayer[y & 3][x & 3] < 2.8 + u * 3.5 ? BLACK : WHITE);
            }
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return witch_cottage_mono;
},
function(){
const bandit_camp_mono = (() => {
  // 山賊の砦　12fps・48コマ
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
  const towerRoof = [[52, 26], [76, 44], [28, 44]];
  const tentPoly = [[112, 54], [134, 96], [88, 96]];

  for (let y = 14; y <= 140; y++) {
    for (let x = 12; x <= 144; x++) {
      const idx = y * size + x;
      let val = 0;

      // High central flagstaff rising to y=15
      if (Math.abs(x - 78) <= 1.5 && y >= 16 && y <= 98) val = 2;

      // Tall wooden lookout watchtower left-center (x 34..70, y 42..100)
      if (y >= 54 && y <= 100 && (Math.abs(x - 37) <= 3 || Math.abs(x - 67) <= 3)) {
        val = (Math.abs(x - 37) === 3 || Math.abs(x - 67) === 3) ? 2 : tone(x, y, 6.2);
      }
      if (distSeg(x, y, 37, 62, 67, 92) < 2.2 || distSeg(x, y, 67, 62, 37, 92) < 2.2) {
        val = 2;
      }
      // Watchtower platform deck & wooden rail
      if (x >= 32 && x <= 72 && y >= 50 && y <= 59) {
        val = (x < 34 || x > 70 || y < 52 || y > 57) ? 2 : tone(x, y, y < 55 ? 2.8 : 7.5);
      }
      const dTR = polyDist(x, y, towerRoof);
      if (dTR >= 0) {
        if (dTR < 2.6) val = 2;
        else val = tone(x, y, (y % 5 === 0) ? 13 : (x > 52 ? 8.2 : 3.2));
      }

      // Low rear log backing stockade linking tower & tent (x 34..122, y 92..126)
      if (x >= 34 && x <= 122 && y >= 94 && y <= 126) {
        const rearTop = 94 + ((x * 3) % 5);
        if (y >= rearTop && !(x >= 60 && x <= 96 && y >= 104)) {
          val = ((x - 34) % 8 === 0 || y < rearTop + 1.5) ? 2 : tone(x, y, 10.6);
        }
      }

      // Striped cloth tent peeking inside right side
      const dTent = polyDist(x, y, tentPoly);
      if (dTent >= 0) {
        if (dTent < 2.4) val = 2;
        else {
          const stripe = Math.floor((x - 88) / 8) & 1;
          val = tone(x, y, stripe ? 7.2 : 1.2);
        }
      }

      // Front sharpened log palisade fence flanking open gate (x 16..58 & x 98..140)
      for (const [fx0, fx1] of [[16, 58], [98, 140]]) {
        if (x >= fx0 && x <= fx1) {
          const stakeW = 7;
          const sx = (x - fx0) % stakeW;
          const sIdx = Math.floor((x - fx0) / stakeW);
          const peakH = 82 + ((sIdx * 5) % 4) * 2;
          const triTop = peakH + Math.abs(sx - stakeW / 2) * 2.2;
          if (y >= triTop && y <= 135) {
            if (sx < 1.1 || sx > stakeW - 1.1 || y > 133 || y < triTop + 1.5) val = 2;
            else {
              // Cylindrical vertical log shading
              val = tone(x, y, sx > 4 ? 9.5 : (sx < 2.5 ? 2.0 : 5.2));
            }
          }
          // Horizontal lashed log cross-rails & rope bands
          if (y >= 97 && y <= 102) val = (y === 97 || y === 102) ? 2 : tone(x, y, 4.2);
          if (y >= 122 && y <= 127) val = (y === 122 || y === 127) ? 2 : tone(x, y, 5.2);
        }
      }

      // Campfire stone ring & crossed firewood logs in central gap (cx=78, y=126..134)
      if (y >= 126 && y <= 135) {
        const dx = x - 78;
        if (Math.hypot(dx / 15, (y - 130) / 5.5) <= 1.0) {
          const seg = (dx + 16) % 7 < 1;
          val = (seg || y > 133 || Math.hypot(dx / 15, (y - 130) / 5.5) > 0.78) ? 2 : tone(x, y, 5.5);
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

    // Tall waving red cloth banner right from central mast
    for (let dx = 1; dx <= 24; dx++) {
      const wave = Math.sin(phase * 2 - dx * 0.35) * (0.5 + dx * 0.14);
      const halfH = Math.max(1.2, 6.2 * (1 - dx / 28));
      const cy = 22 + wave;
      for (let y = Math.floor(cy - halfH) - 1; y <= Math.ceil(cy + halfH) + 1; y++) {
        const x = 79 + dx;
        if (y < 6 || y >= size - 6 || x >= size - 6) continue;
        const dist = Math.abs(y - cy);
        if (dist > halfH + 0.5) continue;
        if (dist > halfH - 0.9 || dx === 1 || dx === 24) data[y * size + x] = BLACK;
        else data[y * size + x] = bayer[y & 3][x & 3] < (Math.sin(phase * 2 - dx * 0.45) > 0.2 ? 3.2 : 11.4) ? BLACK : WHITE;
      }
    }

    // Roaring campfire flames inside central entrance gap
    for (let y = 100; y <= 128; y++) {
      const h = (128 - y) / 28;
      const sway = Math.sin(phase * 3 + h * 4.5) * (h * 4.5);
      const w = Math.max(0, 12.0 * Math.sin(h * Math.PI * 0.88) * (1 - h * 0.25));
      for (let x = 62; x <= 94; x++) {
        const dx = Math.abs(x - (78 + sway));
        if (dx <= w + 1.2) {
          if (dx > w - 0.8) data[y * size + x] = BLACK;
          else if (h < 0.65 && dx < w * 0.62) data[y * size + x] = WHITE;
          else data[y * size + x] = bayer[y & 3][x & 3] < 4.5 ? BLACK : WHITE;
        }
      }
    }

    // Rising bright ember sparks above campfire
    for (let k = 0; k < 4; k++) {
      const u = ((t / 48) * 2 + k * 0.26) % 1;
      const ex = Math.round(78 + Math.sin(u * 8 + k * 2.1) * 9);
      const ey = Math.round(104 - u * 26);
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          data[(ey + oy) * size + (ex + ox)] = (ox === 0 && oy === 0) ? WHITE : BLACK;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bandit_camp_mono;
},
function(){
const stable_barn_mono = (() => {
  // 馬小屋　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3 dynamic upper Dutch stable door opening
  const base = new Uint8Array(size * size);
  const roofPoly = [[78, 22], [140, 74], [134, 80], [78, 34], [22, 80], [16, 74]];
  const gableWall = [[26, 76], [78, 32], [130, 76], [130, 134], [26, 134]];

  for (let y = 18; y <= 140; y++) {
    for (let x = 12; x <= 144; x++) {
      const idx = y * size + x;
      let val = 0;

      const dGW = polyDist(x, y, gableWall);
      if (dGW >= 0) {
        if (dGW < 2.8 || y > 131) val = 2;
        else {
          // Vertical rustic barn siding boards
          const plank = (x - 26) % 9 === 0;
          const batten = (x >= 28 && x <= 32) || (x >= 124 && x <= 128);
          let dens = batten ? 7.8 : (x > 96 ? 6.8 : 3.2);
          if (y < 80 && y > 68) dens += 4.5;
          val = plank ? 2 : tone(x, y, clamp(dens, 0.4, 13.8));
        }
      }

      // Upper hayloft hatch with golden straw bale peeking out (x 61..95, y 52..72)
      if (x >= 60 && x <= 96 && y >= 50 && y <= 73) {
        if (x < 63 || x > 93 || y < 53 || y > 70) val = 2;
        else if (y > 58) {
          // Crisp cross-hatched bright hay bale
          const straw = ((x + y * 2) % 6 === 0) || ((x - y * 2 + 120) % 7 === 0);
          val = straw ? 2 : 1;
        } else {
          val = tone(x, y, 13.5);
        }
      }

      // Central Dutch split stable door frame (x 58..98, y 84..132)
      if (x >= 57 && x <= 99 && y >= 83 && y <= 132) {
        if (x < 61 || x > 95 || y < 87 || (y >= 107 && y <= 110)) val = 2;
        else if (y < 107) {
          val = 3; // upper swinging door opening
        } else {
          // Closed lower Dutch door with crisp wooden X-brace boards
          const onX = distSeg(x, y, 62, 111, 94, 130) < 2.2 || distSeg(x, y, 94, 111, 62, 130) < 2.2;
          val = onX ? tone(x, y, 2.2) : tone(x, y, (x % 6 === 0 ? 13 : 8.8));
        }
      }

      // Side small barred vent panes left & right
      for (const [vx0, vx1] of [[36, 48], [108, 120]]) {
        if (x >= vx0 && x <= vx1 && y >= 94 && y <= 110) {
          if (x < vx0 + 2 || x > vx1 - 2 || y < 96 || y > 108 || Math.abs(x - (vx0 + vx1) / 2) < 1.1) val = 2;
          else val = tone(x, y, 11.8);
        }
      }

      // Steep pitched timber shingle roof overhang
      const dR = polyDist(x, y, roofPoly);
      if (dR >= 0) {
        if (dR < 2.8) val = 2;
        else {
          const row = Math.floor((y - 22) / 6);
          const ry = (y - 22) % 6;
          val = ry < 1.1 ? 2 : tone(x, y, x > 78 ? 8.2 : 3.2);
        }
      }

      // Stone foundation plinth
      if (x >= 22 && x <= 134 && y >= 131 && y <= 138) {
        if (x < 24 || x > 132 || y < 133 || y > 135) val = 2;
        else val = ((x - 22) % 14 === 0) ? 2 : tone(x, y, y > 133 ? 7.8 : 2.8);
      }

      base[idx] = val;
    }
  }

  const baseU32 = new Uint32Array(size * size);
  for (let i = 0; i < base.length; i++) {
    const v = base[i];
    baseU32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
  }

  // Hanging lantern sprite swinging gently at (78, 36)
  const lw = 14, lh = 18, lox = 71, loy = 34;
  const lBuf = new Uint8Array(lw * lh);
  for (let j = 0; j < lh; j++) {
    for (let i = 0; i < lw; i++) {
      const px = lox + i - 78, py = loy + j - 36;
      if (py >= 0 && py <= 4 && Math.abs(px) < 1) lBuf[j * lw + i] = 2;
      else if (py >= 4 && py <= 14 && Math.abs(px) <= 4.2) {
        const edge = Math.abs(px) > 2.8 || py < 6 || py > 12;
        lBuf[j * lw + i] = edge ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    data.set(baseU32);

    // Upper Dutch barn door leaf slightly swinging ajar revealing dark interior
    const ajar = Math.round(6 + 5.5 * Math.sin(phase));
    for (let y = 87; y <= 106; y++) {
      const rowOff = y * size;
      for (let x = 61; x <= 95; x++) {
        if (base[rowOff + x] !== 3) continue;
        if (x <= 95 - ajar) {
          const brace = distSeg(x, y, 61, 87, 95 - ajar, 106) < 2.0;
          data[rowOff + x] = brace ? WHITE : (bayer[y & 3][x & 3] < ((x % 5 === 0) ? 14 : 7.5) ? BLACK : WHITE);
        } else {
          // Dark cavernous stable interior visible behind ajar upper door
          data[rowOff + x] = bayer[y & 3][x & 3] < 14.8 ? BLACK : WHITE;
        }
      }
    }

    // Swinging lantern hanging under gable apex
    const ang = Math.sin(phase * 2) * 0.22;
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let y = 34; y <= 55; y++) {
      for (let x = 68; x <= 88; x++) {
        const dx = x - 78, dy = y - 36;
        const si = Math.round(c * dx + s * dy + 78 - lox);
        const sj = Math.round(-s * dx + c * dy + 36 - loy);
        if (si < 0 || si >= lw || sj < 0 || sj >= lh) continue;
        const v = lBuf[sj * lw + si];
        if (v) data[y * size + x] = v === 2 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return stable_barn_mono;
},
function(){
const stone_crypt_mono = (() => {
  // 地下墓所の入口　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3 barred wrought-iron crypt entrance
  const base = new Uint8Array(size * size);
  const roofPoly = [[78, 22], [136, 62], [136, 68], [20, 68], [20, 62]];

  for (let y = 18; y <= 140; y++) {
    for (let x = 14; x <= 142; x++) {
      const idx = y * size + x;
      let val = 0;

      // Main mausoleum stone block walls (x 30..126, y 64..134)
      if (x >= 30 && x <= 126 && y >= 64 && y <= 134) {
        if (x < 33 || x > 123 || y > 131) val = 2;
        else if (y < 70) val = tone(x, y, 13.0);
        else {
          const row = Math.floor((y - 64) / 9);
          const ry = (y - 64) % 9;
          const rx = (x + (row & 1) * 9) % 18;
          const bn = hash2(Math.floor(x / 18), row * 7);
          const moss = bn > 0.78 && (x < 48 || x > 108);
          val = (ry === 0 || rx === 0) ? 2 : tone(x, y, clamp(moss ? 10.2 : (3.6 + (x > 96 ? 3.5 : 0) + (bn - 0.5) * 2.5), 0.5, 13.5));
        }
        // Flanking heavy stone corner pilasters
        if ((x >= 33 && x <= 44) || (x >= 112 && x <= 123)) {
          val = (x === 44 || x === 112) ? 2 : tone(x, y, x > 112 ? 7.2 : 2.2);
        }
      }

      // Wrought-iron barred double crypt door (x 56..100, y 78..131)
      const dx = x - 78, dy = y - 92;
      const inGate = (y <= 92 && Math.hypot(dx, dy) <= 21) || (y > 92 && y <= 131 && Math.abs(dx) <= 21);
      if (inGate) {
        if ((y <= 92 && Math.hypot(dx, dy) > 18.2) || Math.abs(dx) > 18.2) val = 2;
        else val = 3;
      }

      // Heavy triangular stone pediment roof with mossy overhangs
      const dR = polyDist(x, y, roofPoly);
      if (dR >= 0) {
        if (dR < 2.8 || y > 64) val = 2;
        else {
          const inner = polyDist(x, y, [[78, 32], [116, 58], [40, 58]]);
          if (inner >= 0 && inner < 1.8) val = 2;
          else val = tone(x, y, inner > 1.8 ? (x > 82 ? 7.8 : 4.2) : (x > 82 ? 5.2 : 1.6));
          // Creeping dark moss tufts
          const m = Math.hypot(x - 50, y - 55) < 6 || Math.hypot(x - 108, y - 57) < 7;
          if (m) val = tone(x, y, 11.4);
        }
      }

      // Twin flanking stone candle pedestals (x=28, x=128, y=104..134)
      for (const tx of [28, 128]) {
        if (Math.abs(x - tx) <= 6.5 && y >= 104 && y <= 134) {
          if (Math.abs(x - tx) > 4.6 || y < 106 || y > 132 || y === 110) val = 2;
          else val = tone(x, y, x > tx ? 7.8 : 2.2);
        }
      }

      // Stepped stone threshold plinth (y 131..138)
      if (x >= 20 && x <= 136 && y >= 131 && y <= 138) {
        if (x < 22 || x > 134 || y < 133 || y > 135) val = 2;
        else val = ((x - 20) % 16 === 0) ? 2 : tone(x, y, y > 133 ? 7.2 : 2.6);
      }

      base[idx] = val;
    }
  }

  const baseU32 = new Uint32Array(size * size);
  for (let i = 0; i < base.length; i++) {
    const v = base[i];
    baseU32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
  }

  function drawCandleFlame(tx, ty, phase, off) {
    for (let y = ty - 14; y <= ty; y++) {
      const h = (ty - y) / 14;
      const sway = Math.sin(phase * 3 + off + h * 3) * (h * 2.2);
      const w = Math.max(0, 4.4 * Math.sin(h * Math.PI * 0.9));
      for (let x = tx - 6; x <= tx + 6; x++) {
        const dx = Math.abs(x - (tx + sway));
        if (dx <= w + 1.1) {
          data[y * size + x] = dx > w - 0.5 ? BLACK : WHITE;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    data.set(baseU32);

    // Wrought-iron vertical bars over dark crypt with slow eerie mist creeping out
    for (let y = 74; y <= 131; y++) {
      const rowOff = y * size;
      for (let x = 59; x <= 97; x++) {
        if (base[rowOff + x] !== 3) continue;
        const bar = ((x - 60) % 6) < 2 || y === 104 || y === 105;
        if (bar) {
          const glint = ((x - 60) % 6) === 0 && (y % 4 !== 0) && y !== 104 && y !== 105;
          data[rowOff + x] = glint ? WHITE : BLACK;
        } else {
          const wave = Math.sin((x - 78) * 0.16 + phase) * 4;
          const mist = clamp((y - 102 + wave) / 26, 0, 1);
          const dens = 15.2 - mist * 11.8;
          data[rowOff + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
        }
      }
    }

    // Drifting pale mist curls sliding across front threshold
    for (let k = 0; k < 4; k++) {
      const mx = 58 + k * 13 + Math.sin(phase + k * 1.4) * 5;
      const my = 131 + Math.cos(phase * 2 + k) * 1.6;
      const rx = 8.5, ry = 3.8;
      for (let y = Math.floor(my - ry - 1); y <= Math.ceil(my + ry + 1); y++) {
        if (y > 140) continue;
        for (let x = Math.floor(mx - rx - 1); x <= Math.ceil(mx + rx + 1); x++) {
          const d = Math.hypot((x - mx) / rx, (y - my) / ry);
          if (d <= 1.0) data[y * size + x] = d > 0.78 ? BLACK : WHITE;
        }
      }
    }

    drawCandleFlame(28, 104, phase, 0);
    drawCandleFlame(128, 104, phase, 2.1);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return stone_crypt_mono;
},
function(){
const five_story_pagoda_mono = (() => {
  // 五重塔　12fps・48コマ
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
  const cx = 82;

  // 5 tiers from top (0) to bottom (4)
  const tiers = [];
  for (let i = 0; i < 5; i++) {
    const topY = 39 + i * 20;
    const rw = 20 + i * 7.5;
    const ww = 12 + i * 4.5;
    tiers.push({ topY, rw, ww });
  }

  for (let y = 11; y <= 150; y++) {
    for (let x = 22; x <= 142; x++) {
      const idx = y * size + x;
      let val = 0;

      // Tall golden sorin spire finial (x=82, y 12..40)
      if (y >= 12 && y <= 40 && Math.abs(x - cx) <= 4.5) {
        if (Math.abs(x - cx) <= 1.3) val = 2;
        if (y >= 18 && y <= 34 && ((y - 18) % 4 === 0) && Math.abs(x - cx) <= 3.8) {
          val = Math.abs(x - cx) > 2.6 ? 2 : 1;
        }
        if (Math.hypot(x - cx, y - 14) <= 2.4) val = 1;
        if (y >= 34 && y <= 40 && Math.abs(x - cx) <= 4.5) val = (Math.abs(x - cx) > 3.0 || y === 34) ? 2 : 1;
      }

      // Draw each of the 5 tiers (stories + sweeping upturned roofs)
      for (let i = 0; i < 5; i++) {
        const { topY, rw, ww } = tiers[i];
        // Lacquered vermilion story wall + white plaster infill + balustrade
        if (y >= topY + 9 && y <= topY + 21 && Math.abs(x - cx) <= ww) {
          if (Math.abs(x - cx) > ww - 2.0 || y === topY + 21) val = 2;
          else if (y < topY + 12) val = tone(x, y, 12.6);
          else {
            const pillar = Math.abs(x - cx) % 7 < 1.8;
            if (pillar) val = tone(x, y, 8.8);
            else val = tone(x, y, (x > cx + 4) ? 3.5 : 1.0);
          }
        }
        // Sweeping upturned kawara tile roof
        const roof = [
          [cx - ww + 2, topY], [cx + ww - 2, topY],
          [cx + rw - 4, topY + 7], [cx + rw + 4, topY + 4], [cx + rw + 1, topY + 10],
          [cx, topY + 11],
          [cx - rw - 1, topY + 10], [cx - rw - 4, topY + 4], [cx - rw + 4, topY + 7]
        ];
        const dR = polyDist(x, y, roof);
        if (dR >= 0) {
          if (dR < 2.2) val = 2;
          else {
            const rib = ((Math.abs(x - cx) + 0.5) % 5) < 1.3;
            const dens = (rib ? 12.5 : (x > cx + 6 ? 7.8 : 3.2)) + (y > topY + 7 ? 2.5 : 0);
            val = tone(x, y, clamp(dens, 0.5, 14.5));
          }
        }
      }

      // Stepped stone foundation plinth (y 138..148)
      if (x >= 44 && x <= 120 && y >= 138 && y <= 148) {
        if (x < 46 || x > 118 || y < 140 || y > 145) val = 2;
        else val = ((x - 44) % 14 === 0) ? 2 : tone(x, y, y > 142 ? 7.2 : 2.6);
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

  function sparkle(px, py, r) {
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

    // Tiny wind bells swaying gently from each roof corner eave
    for (let i = 0; i < 5; i++) {
      const { topY, rw } = tiers[i];
      const sway = Math.round(Math.sin(phase * 2 + i * 0.9) * 1.6);
      for (const side of [-1, 1]) {
        const bx = Math.round(cx + side * (rw - 1)) + sway;
        const by = topY + 12;
        plot(bx, by - 1, BLACK);
        plot(bx - 1, by, BLACK); plot(bx, by, WHITE); plot(bx + 1, by, BLACK);
        plot(bx - 1, by + 1, BLACK); plot(bx, by + 1, BLACK); plot(bx + 1, by + 1, BLACK);
      }
    }

    // Sequential glints climbing the golden top sorin spire
    const sparkIdx = Math.floor(t / 12);
    const spY = 34 - sparkIdx * 6;
    const sub = (t % 12) / 12;
    const r = Math.round(Math.sin(sub * Math.PI) * 5.0);
    if (r >= 2) sparkle(cx + (sparkIdx & 1 ? 5 : -5), spY, r);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return five_story_pagoda_mono;
},
function(){
const onsen_ryokan_mono = (() => {
  // 温泉旅館　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3 glowing 2nd-floor shoji panes
  const base = new Uint8Array(size * size);
  const topRoof = [[38, 30], [122, 30], [136, 56], [24, 56]];
  const midRoof = [[18, 76], [138, 76], [140, 88], [16, 88]];

  for (let y = 24; y <= 140; y++) {
    for (let x = 12; x <= 144; x++) {
      const idx = y * size + x;
      let val = 0;

      // Ground stone foundation base (y 128..136)
      if (x >= 20 && x <= 136 && y >= 128 && y <= 136) {
        if (x < 22 || x > 134 || y < 130 || y > 133) val = 2;
        else val = ((x - 20) % 14 === 0) ? 2 : tone(x, y, y > 131 ? 7.2 : 2.6);
      }

      // 1st-floor wooden slatted facade & entrance (x 24..132, y 86..129)
      if (x >= 24 && x <= 132 && y >= 86 && y <= 129) {
        if (x < 27 || x > 129) val = 2;
        else if (y < 91) val = tone(x, y, 12.8);
        else {
          const slat = (x - 24) % 5 === 0;
          const post = Math.abs(x - 56) < 1.8 || Math.abs(x - 102) < 1.8;
          val = (slat || post) ? 2 : tone(x, y, x > 102 ? 7.4 : 4.2);
        }
      }

      // 1st-floor front doorway with dark indigo noren curtain (x 64..92, y 92..129)
      if (x >= 64 && x <= 92 && y >= 92 && y <= 129) {
        if (x < 66 || x > 90 || y < 94) val = 2;
        else if (y <= 108) {
          // Split noren cloth panels
          const slit = Math.abs(x - 78) < 1.2;
          val = (slit || y === 108) ? 2 : tone(x, y, 11.4);
          if (Math.hypot(x - 71, y - 100) < 2.2 || Math.hypot(x - 85, y - 100) < 2.2) val = 1;
        } else {
          // Dark latticed sliding entrance door below noren
          const k = (x - 66) % 4 === 0 || (y - 108) % 6 === 0;
          val = k ? 2 : tone(x, y, 3.8);
        }
      }

      // 2nd-floor inn walls with glowing shoji screens (x 32..124, y 54..79)
      if (x >= 32 && x <= 124 && y >= 54 && y <= 79) {
        if (x < 35 || x > 121) val = 2;
        else if (y < 59) val = tone(x, y, 12.8);
        else val = tone(x, y, x > 106 ? 6.8 : 2.8);
      }
      // Shoji glowing pane bays on 2nd floor
      for (const [sx0, sx1] of [[42, 74], [82, 114]]) {
        if (x >= sx0 && x <= sx1 && y >= 61 && y <= 76) {
          const grid = ((x - sx0) % 6 < 1.1) || ((y - 61) % 5 < 1.1);
          val = (x < sx0 + 2 || x > sx1 - 2 || y < 63 || y > 74 || grid) ? 2 : 3;
        }
      }

      // Lower black-tiled eave awning roof
      const dMR = polyDist(x, y, midRoof);
      if (dMR >= 0) {
        if (dMR < 2.4 || y > 85) val = 2;
        else {
          const rib = ((x - 16) % 6) < 1.8;
          val = tone(x, y, rib ? 12.6 : (x > 96 ? 8.2 : 3.6));
        }
      }

      // Upper grand black-tiled hipped roof
      const dTR = polyDist(x, y, topRoof);
      if (dTR >= 0) {
        if (dTR < 2.6 || y > 53) val = 2;
        else {
          const rib = ((x - 24) % 6) < 1.8;
          val = tone(x, y, rib ? 12.8 : (x > 98 ? 8.4 : 3.4));
        }
      }
      // Ridge beam cap
      if (x >= 36 && x <= 124 && y >= 26 && y <= 32) {
        val = (x < 38 || x > 122 || y < 28 || y > 30) ? 2 : 1;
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

    // Warmly glowing 2nd-floor shoji panes
    const glow = 0.58 + 0.42 * Math.sin(phase * 2);
    for (let y = 63; y <= 74; y++) {
      const rowOff = y * size;
      for (let x = 44; x <= 112; x++) {
        if (base[rowOff + x] !== 3) continue;
        data[rowOff + x] = bayer[y & 3][x & 3] < (1 - glow) * 3.8 ? BLACK : WHITE;
      }
    }

    // Fluffy white hot-spring steam billows rising from left rear bathhouse
    for (let k = 0; k < 4; k++) {
      const u = ((t / 48) + k / 4) % 1;
      const sx = 24 + Math.sin(u * Math.PI * 2 + k) * 4 - u * 4;
      const sy = 96 - u * 66;
      const r = 6.0 + Math.sin(u * Math.PI) * 5.2;
      if (sy - r >= 6 && sx - r >= 5) {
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
return onsen_ryokan_mono;
}
]);
