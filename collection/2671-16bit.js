window.pixelBatch("2671-16bit",[
function(){
const bamboo_bridge_16bit = (() => {
  // 竹の丸木橋 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [26, 28, 22];
  const BG_D = [46, 86, 36];
  const BG_M = [88, 146, 52];
  const BG_H = [152, 206, 82];
  const BY_D = [118, 94, 42];
  const BY_M = [168, 138, 66];
  const BY_H = [218, 192, 108];
  const ROPE_D = [98, 68, 36];
  const ROPE_M = [156, 114, 62];
  const ROPE_H = [208, 166, 98];

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    // Gentle dip as if someone steps across the center of the bridge
    const sag = Math.max(0, Math.sin(ph - 0.3)) * 2.8;
    const ropeSway = Math.round(Math.sin(ph * 2) * 0.9);
    d.fill(0);

    // 5 thick bundled bamboo poles spanning diagonally/obliquely across x=7..60
    const X0 = 7, X1 = 60;
    const poles = [
      [21, false],
      [26, true],
      [31, false],
      [36, true],
      [41, false]
    ];

    // Draw support cross-logs underneath at both ends
    for (const lx of [12, 55]) {
      for (let y = 20; y <= 49; y++) {
        for (let dx = -2; dx <= 2; dx++) {
          const isEdge = dx === -2 || dx === 2 || y === 20 || y === 49;
          setPx(lx + dx, y, isEdge ? OUT : dx === -1 ? BY_H : dx === 1 ? BY_D : BY_M);
        }
      }
    }

    // Thick bamboo logs with nodes and subtle center sag
    for (let p = 0; p < poles.length; p++) {
      const [baseY, isOchre] = poles[p];
      const cD = isOchre ? BY_D : BG_D;
      const cM = isOchre ? BY_M : BG_M;
      const cH = isOchre ? BY_H : BG_H;
      for (let x = X0; x <= X1; x++) {
        const u = (x - X0) / (X1 - X0); // 0..1
        const bend = Math.round(Math.sin(u * Math.PI) * sag);
        const cy = baseY + bend;
        const isNode = (x === 19 || x === 31 || x === 43 || x === 52);
        const isEnd = (x === X0 || x === X1);
        for (let dy = -2; dy <= 3; dy++) {
          if (isEnd && (dy === -2 || dy === 3)) continue;
          let col;
          if (dy === -2 || dy === 3 || isEnd) col = OUT;
          else if (isNode && x % 1 === 0) col = dy === -1 ? cH : cD;
          else if (dy === -1) col = cH;
          else if (dy === 2) col = cD;
          else col = cM;
          setPx(x, cy + dy, col);
        }
        // Subtle vertical ridge shadow at node
        if (isNode) {
          setPx(x - 1, cy - 1, cD);
          setPx(x - 1, cy + 2, OUT);
        }
      }
    }

    // Bound hemp rope wraps at left & right ends with gently swaying loose tassels
    for (const [rx, side] of [[12, -1], [55, 1]]) {
      for (let y = 18; y <= 46; y++) {
        for (let dx = -2; dx <= 2; dx++) {
          const isEdge = dx === -2 || dx === 2 || y === 18 || y === 46;
          if (isEdge) {
            if (Math.abs(dx) === 2 && (y === 18 || y === 46)) continue;
            setPx(rx + dx, y, OUT);
          } else {
            const twist = ((y + dx) % 3 === 0);
            setPx(rx + dx, y, twist ? ROPE_D : dx === -1 ? ROPE_H : ROPE_M);
          }
        }
      }
      // Small knotted rope tail dangling gently below each binding
      const kx = rx + side * 2;
      for (let k = 0; k < 5; k++) {
        const sw = k >= 2 ? ropeSway : 0;
        setPx(kx + sw, 46 + k, k === 4 ? OUT : ROPE_M);
        setPx(kx + sw - 1, 46 + k, OUT);
        setPx(kx + sw + 1, 46 + k, OUT);
      }
      // Rope knot bump at top
      setPx(rx + side, 17, ROPE_H);
      setPx(rx, 17, ROPE_M);
      setPx(rx - 1, 16, OUT); setPx(rx, 16, OUT); setPx(rx + 1, 16, OUT);
    }

    // Tiny subtle bamboo leaf accent at upper right corner knot (no river/bg!)
    setPx(57, 17 + (ropeSway > 0 ? 1 : 0), BG_H);
    setPx(58, 16 + (ropeSway > 0 ? 1 : 0), BG_M);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bamboo_bridge_16bit;
},
function(){
const stone_arch_bridge_16bit = (() => {
  // 石の太鼓橋 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [26, 26, 36];
  const ARCH_D = [46, 48, 60];
  const ST_D = [84, 86, 98];
  const ST_M = [126, 128, 140];
  const ST_L = [170, 172, 184];
  const ST_HI = [224, 228, 236];
  const SHAD = [62, 68, 86];
  const SHAD_D = [42, 46, 62];
  const RAIL_M = [148, 150, 162];
  const RAIL_H = [196, 198, 208];

  const X0 = 6, X1 = 61;

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sheenX = 6 + ((t + 12) % N) / N * 66 - 6;
    const shadowWave = Math.sin(ph * 2) * 1.1;
    d.fill(0);

    for (let x = X0; x <= X1; x++) {
      const u = (x - 33.5) / 27.5; // -1..1
      const archCurve = u * u * 16; // high center, low ends
      const deckTop = Math.round(27 + archCurve);
      const railTop = deckTop - 8;
      const archUnder = Math.round(39 + Math.min(18, u * u * 28));
      const baseBottom = 55;

      // Ground/under-arch swaying soft water-less cast shadow strip beneath arch span
      if (Math.abs(u) < 0.72) {
        const shY = 53 + Math.round(Math.sin(x * 0.25 + ph) * 0.6);
        const sLen = 2 + (Math.abs(u) < 0.45 ? 1 : 0);
        for (let dy = 0; dy < sLen; dy++) {
          const wob = ((x + dy + Math.round(shadowWave)) % 3 !== 0);
          if (wob) setPx(x, shY + dy, dy === 0 ? SHAD_D : SHAD);
        }
      }

      // Draw low stone railing posts & balustrade along curve
      const isPost = (x === 9 || x === 21 || x === 34 || x === 46 || x === 58);
      for (let y = railTop - (isPost ? 2 : 0); y <= baseBottom; y++) {
        // Empty space beneath semicircular stone arch!
        const inArchHole = Math.abs(x - 33.5) < 16.5 && y > 40 + ((x - 33.5) ** 2) * 0.055;
        if (inArchHole) continue;
        // Cut bottom sides neatly flush
        if (y > baseBottom) continue;

        const isOuterX = x === X0 || x === X1;
        const isTop = y === railTop - (isPost ? 2 : 0);
        const isBot = y === baseBottom;
        const archRim = Math.abs(x - 33.5) < 17.5 && y >= 39 + ((x - 33.5) ** 2) * 0.055 && !inArchHole;

        if (isOuterX || isTop || isBot) { setPx(x, y, OUT); continue; }

        let c;
        if (y < deckTop) {
          // Railing stone balustrade & capped posts
          if (isPost) {
            c = y === railTop - 1 ? RAIL_H : ((x === 10 || x === 22 || x === 35 || x === 47 || x === 59) ? ST_D : RAIL_M);
          } else {
            if (y === railTop + 1) c = RAIL_H;
            else if (y === railTop + 2 || y === deckTop - 1) c = ST_M;
            else if (y === railTop + 3) c = ST_D;
            else {
              // Small rhythmic carved balusters (cut openings every 4px)
              if ((x % 4 === 0) && y > railTop + 3 && y < deckTop - 2) continue;
              c = (x % 4 === 1) ? RAIL_H : ST_M;
            }
          }
        } else if (y < deckTop + 6) {
          // Curved cobblestone deck face visible in 3/4 oblique view
          const joint = (x % 6 === 0) || (y === deckTop + 3);
          const lit = y === deckTop + 1;
          c = joint ? ST_D : lit ? ST_L : ST_M;
          // Smooth soft light reflection gliding over the stone curve!
          const dist = Math.abs(x - sheenX);
          if (dist < 4.5 && !joint) c = dist < 2.0 ? ST_HI : ST_L;
        } else if (archRim && y <= 43 + ((x - 33.5) ** 2) * 0.055) {
          // Keystone arch voussoir ring stones
          const kStone = Math.abs(x - 33.5) < 2.5;
          const vSeam = (Math.floor((x - 16) / 4) !== Math.floor((x - 17) / 4));
          c = vSeam ? ARCH_D : kStone ? ST_HI : ST_L;
        } else {
          // Bridge pier masonry walls
          const row = Math.floor((y - deckTop) / 5);
          const off = (row & 1) ? 4 : 0;
          const mortar = ((y - deckTop) % 5 === 0) || ((x + off) % 9 === 0);
          c = mortar ? ST_D : (y > 49 ? ST_D : ST_M);
          if (y === archUnder) c = ST_D;
        }
        setPx(x, y, c);
      }

      // Outline inner arch edge cleanly
      if (Math.abs(x - 33.5) < 16.5) {
        const iy = Math.floor(40 + ((x - 33.5) ** 2) * 0.055);
        if (iy <= baseBottom) setPx(x, iy, OUT);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stone_arch_bridge_16bit;
},
function(){
const volcanic_crater_16bit = (() => {
  // 火山の火口 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [22, 12, 16];
  const RK_D = [46, 28, 28];
  const RK_M = [76, 46, 42];
  const RK_H = [114, 68, 54];
  const RK_RIM = [156, 74, 42];
  const MAG_D = [164, 34, 18];
  const MAG_M = [232, 88, 24];
  const MAG_H = [255, 174, 48];
  const MAG_W = [255, 240, 146];
  const SM_D = [92, 86, 98];
  const SM_L = [144, 138, 152];

  const cx = 33.5, cy = 41;

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  function inRim(x, y) {
    const nx = (x - cx) / 25.5;
    const ny = (y - cy) / 14.5;
    const jagged = Math.sin(x * 0.42 + 0.3) * 0.1 + Math.cos(x * 0.25 - y * 0.3) * 0.08;
    // Slightly higher rocky ridge back, steeper cliff front
    const extra = y < cy ? -Math.abs(Math.sin(x * 0.3)) * 0.14 : 0.05;
    return nx * nx + ny * ny + jagged + extra < 1.0;
  }
  function inMagma(x, y) {
    const nx = (x - cx) / 14.5;
    const ny = (y - (cy - 2)) / 7.5;
    const rough = Math.sin(x * 0.5) * 0.08;
    return nx * nx + ny * ny + rough < 1.0;
  }

  const sparks = [
    [28, 0, -1], [35, 10, 0], [40, 22, 1], [31, 30, -0.5], [37, 40, 0.8]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const boil = 0.5 + 0.5 * Math.sin(ph * 2);
    d.fill(0);

    // 1. Billowing asymmetric gray smoke puffs drifting upward and slightly right (opaque dithered!)
    const puffs = [
      [0, 31, 0], [12, 35, 1], [24, 33, -1], [36, 36, 0.5]
    ];
    for (const [delay, sx0, dir] of puffs) {
      const pt = (t + delay) % N;
      const u = pt / N; // 0..1 bottom -> top
      if (u > 0.88) continue;
      const py = Math.round(33 - u * 23);
      const px = Math.round(sx0 + u * 8 + dir * 2 + Math.sin(ph + delay) * 1.6);
      const rad = 2.6 + u * 3.8;
      const ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri - 1; dx <= ri + 1; dx++) {
          const dist = Math.hypot(dx / (rad * 1.25), dy / (rad * 0.78));
          if (dist > 1.0) continue;
          const gx = px + dx, gy = py + dy;
          if (gy < 9) continue;
          // Fade density near top with opaque checker-dither (zero semi-transparency)
          if (u > 0.55 && ((gx + gy) & 1) === 1) continue;
          if (dist > 0.72 && ((gx + gy) & 1) === 0) continue;
          setPx(gx, gy, dist < 0.48 && dy < 0 ? SM_L : SM_D);
        }
      }
    }

    // 2. Jagged dark-brown volcanic crater rim + simmering red-orange magma pool
    for (let y = 21; y <= 57; y++) {
      for (let x = 7; x <= 60; x++) {
        if (!inRim(x, y)) continue;
        const edge = !inRim(x - 1, y) || !inRim(x + 1, y) || !inRim(x, y - 1) || !inRim(x, y + 1);
        if (edge) { setPx(x, y, OUT); continue; }

        if (inMagma(x, y)) {
          const w1 = Math.sin(x * 0.35 + ph);
          const w2 = Math.cos(y * 0.55 - ph * 2);
          const dist = Math.hypot((x - cx) / 14, (y - (cy - 2)) / 7);
          const heat = (1 - dist * 0.65) + (w1 + w2) * 0.22 + boil * 0.18;
          let c = heat > 1.05 ? MAG_W : heat > 0.72 ? MAG_H : heat > 0.36 ? MAG_M : MAG_D;
          setPx(x, y, c);
        } else {
          const innerRim = inMagma(x - 1, y) || inMagma(x + 1, y) || inMagma(x, y - 1) || inMagma(x, y + 1);
          const nearGlow = inMagma(x, y + 2) || inMagma(x, y + 3) || inMagma(x - 2, y) || inMagma(x + 2, y);
          if (innerRim) setPx(x, y, RK_RIM);
          else if (nearGlow && y < cy + 4) setPx(x, y, boil > 0.35 ? RK_RIM : RK_H);
          else {
            const ridge = Math.sin(x * 0.48 + y * 0.3);
            setPx(x, y, y > 49 ? RK_D : (ridge > 0.4 || y < 32 ? RK_H : RK_M));
          }
        }
      }
    }

    // 3. Hot sparks leaping upward out of boiling magma
    for (const [sx0, delay, drift] of sparks) {
      const st = (t + delay) % 24;
      if (st > 16) continue;
      const sx = Math.round(sx0 + drift * st * 0.55);
      const sy = Math.round(37 - st * 1.45 + st * st * 0.045);
      if (sy >= 11 && sy <= 50) {
        setPx(sx, sy, st < 7 ? MAG_W : st < 12 ? MAG_H : MAG_M);
        if (st < 6) setPx(sx, sy + 1, MAG_H);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return volcanic_crater_16bit;
},
function(){
const floating_island_16bit = (() => {
  // 浮遊島 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [24, 24, 30];
  const DIRT_D = [64, 44, 36];
  const DIRT_M = [104, 70, 50];
  const DIRT_H = [146, 102, 72];
  const ROCK_D = [74, 70, 82];
  const ROCK_M = [112, 106, 118];
  const GRASS_D = [32, 98, 42];
  const GRASS_M = [68, 166, 56];
  const GRASS_H = [144, 222, 82];
  const TRUNK_D = [84, 50, 28];
  const TRUNK_M = [132, 82, 46];
  const LEAF_D = [24, 86, 40];
  const LEAF_M = [52, 148, 56];
  const LEAF_H = [128, 212, 78];

  const cx = 33.5;

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2.5);
    d.fill(0);

    // 1. Inverted cone rocky underside + lush green grass top cap
    const topY = 29 + bob;
    const tipY = 53 + bob;

    for (let y = topY - 4; y <= tipY; y++) {
      for (let x = 13; x <= 54; x++) {
        let inside = false;
        let zone = 0; // 1=grass, 2=dirt, 3=rock
        if (y <= topY + 2) {
          // Flat oval grassy island crown
          const dist = Math.hypot((x - cx) / 19.5, (y - (topY + 1)) / 5.5);
          if (dist < 1.0) { inside = true; zone = 1; }
        }
        if (!inside && y > topY && y <= tipY) {
          const f = (y - topY) / (tipY - topY); // 0..1
          const halfW = (1 - f) * 18.8 + Math.sin(y * 0.6) * 1.4;
          const jag = Math.abs(x - cx) <= halfW;
          if (jag) {
            inside = true;
            // Overhanging grassy tuft skirt at rim
            const turfH = 3 + ((x * 5) % 3);
            if (y < topY + turfH) zone = 1;
            else if (f < 0.42) zone = 2;
            else zone = 3;
          }
        }
        if (!inside) continue;

        const isOut = (y === tipY) ||
          (y === topY - 4) ||
          (Math.abs(x - cx) > ((y - topY > 0 ? (1 - (y - topY) / (tipY - topY)) * 18.8 + Math.sin(y * 0.6) * 1.4 : Math.sqrt(Math.max(0, 1 - ((y - (topY + 1)) / 5.5) ** 2)) * 19.5) - 1.15));

        if (isOut) { setPx(x, y, OUT); continue; }

        if (zone === 1) {
          const lit = y < topY - 1 || (x < cx - 3 && y < topY + 2);
          setPx(x, y, y > topY + 3 ? GRASS_D : lit ? GRASS_H : GRASS_M);
        } else if (zone === 2) {
          const strata = (x * 3 + y * 5) % 11;
          setPx(x, y, x > cx + 6 || strata === 0 ? DIRT_D : x < cx - 5 ? DIRT_H : DIRT_M);
        } else {
          const strata = (x * 5 + y * 7) % 13;
          setPx(x, y, x > cx + 3 || y > tipY - 4 || strata === 0 ? ROCK_D : ROCK_M);
        }
      }
    }

    // Small dangling grass shadow seam under crown
    for (let x = 16; x <= 51; x++) {
      const turfY = topY + 3 + ((x * 5) % 3);
      if (Math.abs(x - cx) < 16) setPx(x, turfY, OUT);
    }

    // 2. Small cute tree sitting left-of-center on top of island
    const tx = 27, ty = topY - 1;
    // Trunk
    for (let y = ty - 9; y <= ty; y++) {
      setPx(tx - 2, y, OUT);
      setPx(tx - 1, y, TRUNK_M);
      setPx(tx, y, TRUNK_D);
      setPx(tx + 1, y, OUT);
    }
    // Layered round foliage canopy (crisp 16bit puffs with outline)
    const canopy = [
      [tx - 1, ty - 14, 7.2, 6.0],
      [tx - 6, ty - 11, 5.2, 4.5],
      [tx + 4, ty - 11, 5.2, 4.5]
    ];
    for (const [bx, by, rx, ry] of canopy) {
      for (let dy = -Math.ceil(ry) - 1; dy <= Math.ceil(ry) + 1; dy++) {
        for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx++) {
          const dist = Math.hypot(dx / rx, dy / ry);
          if (dist <= 1.15 && dist > 0.92) setPx(bx + dx, by + dy, OUT);
        }
      }
    }
    for (const [bx, by, rx, ry] of canopy) {
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const dist = Math.hypot(dx / rx, dy / ry);
          if (dist <= 0.92) {
            const lit = -dx * 0.1 - dy * 0.2;
            setPx(bx + dx, by + dy, lit > 0.35 ? LEAF_H : lit < -0.25 ? LEAF_D : LEAF_M);
          }
        }
      }
    }

    // Small rock pebble tuft on right side of meadow
    setPx(41, topY - 2, ROCK_M); setPx(42, topY - 2, ROCK_D);
    setPx(41, topY - 3, OUT); setPx(42, topY - 3, OUT);
    setPx(40, topY - 2, OUT); setPx(43, topY - 2, OUT);

    // 3. Single little pebble falling from the pointed bottom tip and resetting cleanly!
    const pt = (t + 10) % 24;
    if (pt < 18) {
      const py = Math.min(60, Math.round(tipY + 2 + pt * pt * 0.032));
      const px = Math.round(cx + Math.sin(ph) * 0.6);
      if (py < 61) {
        setPx(px, py, ROCK_M);
        setPx(px + 1, py, OUT);
        setPx(px, py + 1, OUT);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return floating_island_16bit;
},
function(){
const cyber_grid_floor_16bit = (() => {
  // 電脳グリッド床 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [14, 30, 52];
  const BASE_D = [8, 10, 18];
  const BASE_M = [14, 18, 30];
  const SIDE_D = [12, 20, 36];
  const SIDE_M = [20, 36, 58];
  const GRID_D = [24, 96, 134];
  const GRID_M = [48, 188, 224];
  const GRID_H = [140, 240, 255];
  const WHITE = [242, 255, 255];

  const X0 = 8, X1 = 59, TY0 = 12, TY1 = 46, SY1 = 56;

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0);
    const tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y);
    const br = (X1 - x) + (SY1 - y);
    return tl >= 2 && tr >= 2 && bl >= 2 && br >= 2;
  }

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  const gridX = [17, 25, 33, 41, 49];
  const gridY = [19, 27, 35, 43];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Traveling light pulse front -> back? Spec: 奥から手前へ順に走る (top -> bottom!)
    const pulseY = TY0 + ((t + 10) % N) / N * (TY1 - TY0 + 18) - 6;
    d.fill(0);

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!insideSlab(x, y)) continue;
        const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
        if (edge) { setPx(x, y, OUT); continue; }

        if (y <= TY1) {
          const onV = gridX.includes(x);
          const onH = gridY.includes(y);
          const distPulse = Math.abs(y - pulseY);

          if (onV && onH) {
            setPx(x, y, distPulse < 5.5 ? WHITE : GRID_H);
          } else if (onV || onH) {
            if (distPulse < 2.2) setPx(x, y, WHITE);
            else if (distPulse < 5.5) setPx(x, y, GRID_H);
            else setPx(x, y, ((x + y) & 1) ? GRID_M : GRID_M);
          } else {
            // Subtle digital dark substrate with tiny border circuit glow
            const nearLine = gridX.some(gx => Math.abs(x - gx) === 1) || gridY.some(gy => Math.abs(y - gy) === 1);
            if (nearLine && distPulse < 4.5) setPx(x, y, GRID_D);
            else if (y === TY1) setPx(x, y, GRID_M);
            else if (y === TY0 + 1) setPx(x, y, GRID_D);
            else setPx(x, y, ((x + y) % 4 === 0) ? BASE_M : BASE_D);
          }
        } else {
          const dy = y - TY1;
          const vTrace = gridX.includes(x) && dy < 7;
          if (vTrace) setPx(x, y, dy < 3 ? GRID_H : GRID_M);
          else if (dy === 1) setPx(x, y, GRID_M);
          else if (dy === 5) setPx(x, y, GRID_D);
          else setPx(x, y, dy >= 8 ? SIDE_D : SIDE_M);
        }
      }
    }

    // Extra glowing cross nodes right as pulse sweeps over each row
    for (const gy of gridY) {
      if (Math.abs(gy - pulseY) < 4.5) {
        for (const gx of gridX) {
          setPx(gx - 1, gy, GRID_H); setPx(gx + 1, gy, GRID_H);
          setPx(gx, gy - 1, GRID_H); setPx(gx, gy + 1, GRID_H);
          setPx(gx, gy, WHITE);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cyber_grid_floor_16bit;
},
function(){
const gas_lamp_16bit = (() => {
  // レトロなガス灯 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [20, 18, 28];
  const IR_D = [36, 38, 50];
  const IR_M = [64, 68, 84];
  const IR_H = [108, 114, 134];
  const GL_BG = [92, 62, 42];
  const GL_HI = [196, 224, 240];
  const FL_R = [214, 82, 24];
  const FL_O = [250, 156, 46];
  const FL_Y = [255, 226, 102];
  const FL_W = [255, 252, 214];
  const WARM = [255, 178, 82];

  const cx = 34;

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  function warmTint(c, amt) {
    return [
      Math.min(255, Math.round(c[0] + (WARM[0] - c[0]) * amt)),
      Math.min(255, Math.round(c[1] + (WARM[1] - c[1]) * amt)),
      Math.min(255, Math.round(c[2] + (WARM[2] - c[2]) * amt))
    ];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.round(Math.sin(ph * 3) * 0.9);
    const glow = 0.72 + Math.sin(ph * 4) * 0.16 + Math.cos(ph * 2) * 0.12;
    d.fill(0);

    // 1. Ornate cast-iron post & base (y=29..60, bottom wide pedestal)
    for (let y = 29; y <= 60; y++) {
      let hw = 2;
      if (y === 31 || y === 32) hw = 4;       // decorative collar below lantern
      else if (y === 49 || y === 50) hw = 3;  // mid ornamental ring
      else if (y >= 54 && y <= 56) hw = 5;
      else if (y >= 57) hw = 7;
      for (let x = cx - hw; x <= cx + hw; x++) {
        const edge = x === cx - hw || x === cx + hw || y === 60;
        if (edge) { setPx(x, y, OUT); continue; }
        let c = x === cx - hw + 1 ? IR_H : x >= cx + hw - 1 ? IR_D : IR_M;
        // Warm lamp light reflecting gently down onto top iron collar & shaft
        if (y < 38) {
          c = warmTint(c, (1 - (y - 29) / 10) * 0.45 * glow);
        }
        setPx(x, y, c);
      }
    }
    // Decorative scroll brackets flanking lamp base
    for (const dir of [-1, 1]) {
      setPx(cx + dir * 4, 30, IR_M);
      setPx(cx + dir * 5, 29, OUT); setPx(cx + dir * 5, 30, IR_H); setPx(cx + dir * 5, 31, OUT);
      setPx(cx + dir * 6, 28, OUT); setPx(cx + dir * 6, 29, IR_M); setPx(cx + dir * 6, 30, OUT);
    }
    // Side decorative crossbar
    for (let dx = -6; dx <= 6; dx++) {
      setPx(cx + dx, 31, dx === -6 || dx === 6 ? OUT : IR_D);
    }

    // 2. Hexagonal glass lantern cage (y=13..29)
    for (let y = 14; y <= 28; y++) {
      const f = (y - 14) / 14;
      const hw = Math.round(7 - f * 2.2); // wider top, tapered bottom
      for (let x = cx - hw; x <= cx + hw; x++) {
        const isFrame = x === cx - hw || x === cx + hw || x === cx - Math.floor(hw * 0.48) || x === cx + Math.floor(hw * 0.48);
        if (x === cx - hw || x === cx + hw || y === 14 || y === 28) {
          setPx(x, y, warmTint(OUT, 0.25 * glow));
        } else if (isFrame) {
          setPx(x, y, warmTint(IR_M, 0.55 * glow));
        } else {
          // Warm amber glass interior radiating around flame
          const dist = Math.hypot((x - cx) / 5.8, (y - 21) / 5.5);
          let c = dist < 0.45 ? FL_Y : dist < 0.78 ? FL_O : dist < 1.05 ? FL_R : GL_BG;
          if (x === cx - hw + 1 && y < 20) c = GL_HI; // crisp glass glint
          setPx(x, y, c);
        }
      }
    }

    // 3. Flickering gas flame inside the glass
    const fy = 22;
    for (let dy = -5; dy <= 2; dy++) {
      const fw = dy <= -4 ? 0 : dy <= -2 ? 1 : 2;
      for (let dx = -fw; dx <= fw; dx++) {
        const ox = dy <= -2 ? sway : 0;
        const c = (dx === 0 && dy >= -1 && dy <= 1) ? FL_W : (Math.abs(dx) <= 1 && dy >= -3) ? FL_Y : FL_O;
        setPx(cx + dx + ox, fy + dy, c);
      }
    }
    // Tiny brass burner pipe beneath flame
    setPx(cx, 25, IR_D); setPx(cx, 26, IR_M); setPx(cx, 27, IR_D);

    // 4. Stepped iron dome cap & finial spire (y=7..14)
    const capRows = [
      [13, 9], [12, 8], [11, 6], [10, 4], [9, 2], [8, 1], [7, 0]
    ];
    for (const [y, hw] of capRows) {
      for (let x = cx - hw; x <= cx + hw; x++) {
        const edge = x === cx - hw || x === cx + hw || y === 7 || y === 13;
        if (edge) setPx(x, y, OUT);
        else {
          let c = x < cx ? IR_H : x > cx + 2 ? IR_D : IR_M;
          if (y === 12) c = warmTint(c, 0.35 * glow);
          setPx(x, y, c);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gas_lamp_16bit;
},
function(){
const bulletin_board_16bit = (() => {
  // 街の掲示板 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [34, 24, 20];
  const ROOF_D = [56, 62, 78];
  const ROOF_M = [88, 96, 114];
  const ROOF_H = [132, 142, 162];
  const WD_D = [84, 50, 28];
  const WD_M = [128, 78, 42];
  const WD_L = [174, 116, 64];
  const WD_HI = [228, 182, 118];
  const BACK_D = [98, 66, 38];
  const BACK_M = [134, 94, 54];
  const PAP_W = [252, 250, 242];
  const PAP_WS = [208, 204, 194];
  const PAP_Y = [252, 236, 168];
  const PAP_YS = [212, 190, 120];
  const PIN_R = [216, 54, 48];
  const PIN_B = [66, 134, 214];

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sheenX = 12 + ((t + 8) % N) / N * 44;
    const curl = Math.max(0, Math.sin(ph)) * 3.5; // right-bottom note corner curls up & settles back
    d.fill(0);

    // 1. Two sturdy wooden support legs (y=44..59)
    for (const lx of [16, 48]) {
      for (let y = 44; y <= 59; y++) {
        for (let dx = 0; dx < 4; dx++) {
          const edge = dx === 0 || dx === 3 || y === 59;
          setPx(lx + dx, y, edge ? OUT : dx === 1 ? WD_L : WD_D);
        }
      }
      // Small stone footing bevel
      for (let dx = -1; dx <= 4; dx++) setPx(lx + dx, 59, OUT);
    }

    // 2. Wooden board frame & cork/wood backing (x=11..56, y=18..45)
    for (let y = 18; y <= 45; y++) {
      for (let x = 11; x <= 56; x++) {
        const outer = x === 11 || x === 56 || y === 18 || y === 45;
        if (outer) { setPx(x, y, OUT); continue; }
        const inFrame = x <= 14 || x >= 53 || y <= 21 || y >= 42;
        if (inFrame) {
          let c = (y <= 20) ? WD_L : (y >= 43) ? WD_D : (x <= 13 ? WD_L : WD_M);
          // Subtle traveling sheen across top wooden beam!
          if (y >= 19 && y <= 21 && Math.abs(x - sheenX) < 5) {
            c = Math.abs(x - sheenX) < 2.2 ? WD_HI : WD_L;
          }
          if (x === 14 || x === 53 || y === 21 || y === 42) c = OUT;
          setPx(x, y, c);
        } else {
          const plank = (y % 5 === 0) ? BACK_D : BACK_M;
          setPx(x, y, plank);
        }
      }
    }

    // 3. Four blank posted flyers (white & pale yellow, NO text!)
    const notes = [
      [18, 24, 12, 8, false],
      [33, 23, 10, 9, true],
      [45, 25, 6, 7, false],
      [19, 34, 11, 7, true]
    ];
    for (const [nx, ny, nw, nh, isYel] of notes) {
      const col = isYel ? PAP_Y : PAP_W;
      const sh = isYel ? PAP_YS : PAP_WS;
      for (let dy = 0; dy < nh; dy++) {
        for (let dx = 0; dx < nw; dx++) {
          const isEdge = dx === 0 || dx === nw - 1 || dy === 0 || dy === nh - 1;
          setPx(nx + dx, ny + dy, isEdge ? OUT : dy === nh - 2 ? sh : col);
        }
      }
      // Colored pin head
      setPx(nx + (nw >> 1), ny + 1, isYel ? PIN_B : PIN_R);
    }

    // Bottom-right curling flyer (x=34..47, y=33..41)
    const rx = 35, ry = 33, rw = 13, rh = 8;
    const cAmt = Math.round(curl);
    for (let dy = 0; dy < rh; dy++) {
      for (let dx = 0; dx < rw; dx++) {
        const fold = (dx - (rw - 1 - cAmt)) + (dy - (rh - 1 - cAmt));
        if (fold > 1) {
          // Lifted shadow underside triangle beneath curled corner
          if (dx === rw - 1 && dy === rh - 1) continue;
          setPx(rx + dx, ry + dy, BACK_D);
        } else if (cAmt >= 1 && fold >= 0) {
          // Curled back flap highlighted!
          setPx(rx + dx, ry + dy, PAP_YS);
        } else {
          const isEdge = dx === 0 || dy === 0 || dx === rw - 1 || dy === rh - 1;
          setPx(rx + dx, ry + dy, isEdge ? OUT : dy === rh - 2 ? PAP_WS : PAP_W);
        }
      }
    }
    setPx(rx + 6, ry + 1, PIN_R);

    // 4. Small tiled gable roof capping the bulletin board (y=9..18)
    for (let y = 9; y <= 18; y++) {
      const f = (y - 9) / 9;
      const x0 = Math.round(14 - f * 6);
      const x1 = Math.round(53 + f * 6);
      for (let x = x0; x <= x1; x++) {
        const edge = x === x0 || x === x1 || y === 9 || y === 18;
        if (edge) { setPx(x, y, OUT); continue; }
        const tile = (x % 4 === 0);
        const ridge = y === 10;
        let c = ridge ? ROOF_H : tile ? ROOF_D : (y < 14 ? ROOF_H : ROOF_M);
        if (y === 17) c = ROOF_D;
        setPx(x, y, c);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bulletin_board_16bit;
},
function(){
const bronze_statue_16bit = (() => {
  // 広場の銅像 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [18, 28, 30];
  const BR_DD = [26, 54, 50];
  const BR_D = [42, 86, 78];
  const BR_M = [72, 142, 126];
  const BR_L = [122, 196, 174];
  const BR_HI = [186, 238, 214];
  const ST_D = [76, 78, 92];
  const ST_M = [122, 124, 138];
  const ST_L = [174, 178, 192];
  const WHITE = [255, 255, 255];

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  // Hand-sculpted 16bit hero statue pixel art (verdigris cloak + helmet + armor + raised sword!)
  const statue = [
    "...........................K..",
    "..........................KWK.",
    ".........................KWK..",
    "........................KLLK..",
    ".......................KLMK...",
    "......................KLMK....",
    ".....................KLMK.....",
    "....................KLMK......",
    "...................KLMK.......",
    "..................KLMK........",
    ".................KDDMK........",
    "...........KKKK.KLLMLKKK......",
    "..........KLLMK..KLMKMMK......",
    ".........KLMMLK...KMMK........",
    ".........KMDDMK..KMLK.........",
    ".........KLLMLK.KLMK..........",
    ".......KKKDDMMKKMMK...........",
    "......KLMMLMMLLLLMK...........",
    ".....KDMMLMMMMMDMMK...........",
    "....KDMMLMMLMMMMMDK...........",
    "...KDMMLMMLMMLMMMMK...........",
    "...KDDMLMDKMLLMMMMK...........",
    "..KDDMLMDK.KLLMDMMK...........",
    "..KDMDMDK..KDDMLLMK...........",
    "..KDDMDK...KLMK.KMK...........",
    "..KDDMK....KLMK.KLMK..........",
    "..KDDK.....KDDK.KDDK..........",
    "...KK.....KLLMK.KLLMK.........",
    "..........KDDMK.KDDMK.........",
    "..........KDDMK.KDDMK.........",
    "..........KDDDK.KDDDK.........",
    ".........KLLMMK.KMMLLK........",
    ".........KKKKKK.KKKKKK........"
  ];

  const colMap = {
    K: OUT, D: BR_D, M: BR_M, L: BR_L, W: BR_HI, d: BR_DD
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenPos = 18 + ((t + 14) % N) / N * 66;
    d.fill(0);

    // 1. Chunky tiered stone pedestal (y=43..59)
    for (let y = 43; y <= 59; y++) {
      let x0 = 23, x1 = 44;
      if (y <= 46) { x0 = 20; x1 = 47; }
      else if (y >= 55) { x0 = 18; x1 = 49; }
      for (let x = x0; x <= x1; x++) {
        const edge = x === x0 || x === x1 || y === 43 || y === 59 || y === 46 || y === 55;
        if (edge) { setPx(x, y, OUT); continue; }
        setPx(x, y, (y === 44 || y === 56 || x <= x0 + 2) ? ST_L : (y >= 58 || x >= x1 - 2) ? ST_D : ST_M);
      }
    }
    // Verdigris bronze plaque centered on pedestal
    for (let y = 49; y <= 52; y++) {
      for (let x = 28; x <= 39; x++) {
        setPx(x, y, y === 49 || x === 28 ? BR_L : (y === 52 || x === 39 ? BR_DD : BR_M));
      }
    }

    // 2. Crisp sculpted bronze hero statue resting flush on top of pedestal (ox=21, oy=11)
    const ox = 21, oy = 11;
    for (let j = 0; j < statue.length; j++) {
      const row = statue[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === '.') continue;
        const x = ox + i, y = oy + j;
        let c = colMap[ch];
        // Slow diagonal polished sheen gliding over shoulder, cloak, and sword blade!
        if (ch !== 'K') {
          const dp = x + y * 0.65 - sheenPos;
          if (Math.abs(dp) < 1.8) c = WHITE;
          else if (Math.abs(dp - 3.0) < 1.2) c = BR_HI;
        }
        setPx(x, y, c);
      }
    }

    // 3. Crisp 4-point twinkling gleam right on the raised sword tip (x=48, y=12)!
    const gt = (t + 4) % 24;
    if (gt < 12) {
      const r = gt < 4 ? 1 : gt < 8 ? 3 : 2;
      const sx = 48, sy = 12;
      for (let i = -r; i <= r; i++) {
        setPx(sx + i, sy, WHITE);
        setPx(sx, sy + i, WHITE);
      }
      if (r >= 2) {
        setPx(sx - 1, sy - 1, BR_HI);
        setPx(sx + 1, sy + 1, BR_HI);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bronze_statue_16bit;
},
function(){
const brick_flowerbed_16bit = (() => {
  // レンガの花壇 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [34, 18, 18];
  const BR_D = [112, 46, 36];
  const BR_M = [164, 72, 52];
  const BR_H = [212, 114, 82];
  const MORT = [72, 44, 38];
  const SOIL_D = [46, 28, 22];
  const SOIL_M = [72, 46, 34];
  const LEAF_D = [26, 86, 40];
  const LEAF_M = [56, 152, 58];
  const LEAF_H = [128, 212, 78];
  const RED = [234, 58, 66];
  const RED_L = [255, 134, 134];
  const YEL = [250, 212, 62];
  const YEL_L = [255, 246, 158];
  const WHT = [252, 252, 255];
  const ORG = [238, 128, 38];

  const X0 = 8, X1 = 59, TY0 = 28, TY1 = 44, SY1 = 56;

  function insideBed(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    return !((x === X0 || x === X1) && (y === TY0 || y === SY1));
  }

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  const flowers = [
    [17, 30, RED, RED_L, YEL],
    [25, 34, YEL, YEL_L, ORG],
    [33, 29, WHT, WHT, YEL],
    [42, 33, RED, RED_L, YEL],
    [50, 30, YEL, YEL_L, ORG],
    [22, 26, WHT, WHT, YEL],
    [38, 25, RED, RED_L, YEL],
    [46, 26, WHT, WHT, YEL]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.round(Math.max(0, Math.sin(ph)) * 1.4); // gentle breeze blowing rightward
    d.fill(0);

    // 1. Rectangular terracotta brick planter filled with rich dark soil
    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!insideBed(x, y)) continue;
        const edge = !insideBed(x - 1, y) || !insideBed(x + 1, y) || !insideBed(x, y - 1) || !insideBed(x, y + 1);
        if (edge) { setPx(x, y, OUT); continue; }

        if (y <= TY1) {
          const isRim = x <= X0 + 3 || x >= X1 - 3 || y <= TY0 + 2 || y >= TY1 - 2;
          if (isRim) {
            const seam = (x % 8 === 0 && (y <= TY0 + 2 || y >= TY1 - 2)) || (y % 6 === 0 && (x <= X0 + 3 || x >= X1 - 3));
            setPx(x, y, seam ? MORT : (y === TY0 + 1 || y === TY1 - 2 ? BR_H : BR_M));
          } else {
            const clump = (x * 7 + y * 13) % 9;
            setPx(x, y, clump < 3 ? SOIL_D : SOIL_M);
          }
        } else {
          const dy = y - TY1;
          const row = Math.floor(dy / 5);
          const off = (row & 1) ? 4 : 0;
          const mortar = (dy % 5 === 0) || ((x + off) % 8 === 0);
          setPx(x, y, mortar ? MORT : dy === 1 ? BR_H : dy > 9 ? BR_D : BR_M);
        }
      }
    }

    // 2. Lush leafy bed backing behind blooms swaying subtly rightward
    for (const [fx, fy] of flowers) {
      const lx = fx + (sway > 0 ? 1 : 0);
      for (let dy = -3; dy <= 4; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.hypot(dx, dy * 1.1) <= 3.1 && fy + dy < 40) {
            setPx(lx + dx, fy + dy + 2, dy > 1 ? LEAF_D : dy < -1 ? LEAF_H : LEAF_M);
          }
        }
      }
    }

    // 3. Vibrant red, yellow, & white blossoms swaying rightward in breeze
    for (let i = 0; i < flowers.length; i++) {
      const [fx, fy, cM, cL, cMid] = flowers[i];
      const sw = Math.round(Math.max(0, Math.sin(ph - i * 0.3)) * 1.5);
      const px = fx + sw, py = fy;
      setPx(fx, fy + 4, LEAF_D); setPx(px, py + 3, LEAF_M);
      // Softly shaded petal ring (no muddy black outline shrinking the tiny flowers!)
      setPx(px - 1, py - 1, cL); setPx(px + 1, py - 1, cM);
      setPx(px - 1, py + 1, cM); setPx(px + 1, py + 1, cM);
      setPx(px - 2, py, cL); setPx(px + 2, py, cM);
      setPx(px, py - 2, cL); setPx(px, py + 2, cM);
      setPx(px - 1, py, cL); setPx(px + 1, py, cL);
      setPx(px, py - 1, cL); setPx(px, py + 1, cM);
      setPx(px, py, cMid);
    }

    // 4. Single red flower petal fluttering gracefully off toward upper right
    const pt = (t + 12) % N;
    const ppx = Math.round(37 + (pt / N) * 18);
    const ppy = Math.round(25 - Math.sin((pt / N) * Math.PI) * 12 + Math.sin(ph * 3) * 1.5);
    if (pt < 42) {
      setPx(ppx, ppy, RED);
      setPx(ppx + 1, ppy, RED_L);
      setPx(ppx, ppy + 1, OUT);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brick_flowerbed_16bit;
},
function(){
const iron_arch_gate_16bit = (() => {
  // 鉄のアーチ門 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [18, 18, 26];
  const IR_D = [34, 36, 48];
  const IR_M = [64, 68, 84];
  const IR_H = [122, 128, 148];
  const ST_D = [74, 74, 86];
  const ST_M = [120, 122, 134];
  const ST_L = [172, 174, 186];
  const GOLD = [242, 206, 98];
  const WHITE = [255, 255, 255];

  const cx = 33.5;

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const swing = Math.sin(ph); // subtle swaying of central low iron gate doors
    d.fill(0);

    // 1. Flanking stone pillars (left x=9..17, right x=50..58, y=27..59)
    for (const [px0, px1] of [[9, 17], [50, 58]]) {
      for (let y = 26; y <= 59; y++) {
        const cap = y <= 29;
        const x0 = cap ? px0 - 1 : px0;
        const x1 = cap ? px1 + 1 : px1;
        for (let x = x0; x <= x1; x++) {
          const edge = x === x0 || x === x1 || y === 26 || y === 59;
          if (edge) { setPx(x, y, OUT); continue; }
          const mortar = (y === 29 || y === 38 || y === 47 || y === 55);
          setPx(x, y, mortar ? ST_D : x <= x0 + 2 || y === 27 ? ST_L : x >= x1 - 2 ? ST_D : ST_M);
        }
      }
      // Decorative stone finial ball atop each pillar
      const pc = (px0 + px1) >> 1;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 5) {
            setPx(pc + dx, 23 + dy, dx * dx + dy * dy > 3 ? OUT : dx < 0 ? ST_L : ST_M);
          }
        }
      }
    }

    // 2. Ornate black wrought-iron arch spanning pillar to pillar!
    for (let a = 0; a <= 180; a++) {
      const rad = (a * Math.PI) / 180;
      for (const r of [19.0, 21.0, 23.0]) {
        const x = Math.round(cx + Math.cos(rad) * r);
        const y = Math.round(35 - Math.sin(rad) * (r * 0.85));
        if (r === 21.0) {
          setPx(x, y, IR_M);
          setPx(x, y - 1, IR_H);
        } else {
          setPx(x, y, OUT);
        }
      }
      // Scrollwork filigree rings between outer & inner arch bars
      if (a % 18 === 9) {
        const x = Math.round(cx + Math.cos(rad) * 21.0);
        const y = Math.round(35 - Math.sin(rad) * (21.0 * 0.85));
        setPx(x, y, IR_H);
      }
    }
    // Decorative top spearhead finial at apex of arch (x=33..34, y=8..14)
    for (let y = 9; y <= 16; y++) {
      const hw = y === 9 ? 0 : y <= 12 ? 1 : y === 13 ? 2 : 1;
      for (let dx = -hw; dx <= hw; dx++) {
        const edge = Math.abs(dx) === hw || y === 9;
        setPx(33 + dx, y, edge ? OUT : dx < 0 ? IR_H : GOLD);
      }
    }

    // 3. Central low wrought-iron double swinging gate doors (subtle continuous sway!)
    const gapShift = Math.round(swing * 2.2);
    const doorSpecs = [
      [19, 32 - Math.max(0, gapShift)],
      [35 + Math.max(0, gapShift), 48]
    ];
    for (const [dx0, dx1] of doorSpecs) {
      for (let y = 37; y <= 57; y++) {
        const horiz = y === 39 || y === 48 || y === 56;
        for (let x = dx0; x <= dx1; x++) {
          const isBar = (x === dx0 || x === dx1 || (x - dx0) % 4 === 0);
          if (horiz) {
            setPx(x, y, y === 39 ? IR_H : y === 56 ? OUT : IR_M);
          } else if (isBar) {
            setPx(x, y, x === dx0 ? IR_H : IR_D);
            if (y === 37) setPx(x, y, GOLD); // small pointed spear tips
            if (y === 36) setPx(x, y, OUT);
          }
        }
      }
      // Small scroll dot inside center door frame
      const mx = (dx0 + dx1) >> 1;
      setPx(mx, 44, IR_H); setPx(mx - 1, 43, IR_M); setPx(mx + 1, 43, IR_M);
    }

    // Crisp glint flashing at the top apex spearhead!
    const gt = t % 24;
    if (gt < 10) {
      const r = gt < 3 ? 1 : gt < 7 ? 3 : 2;
      for (let i = -r; i <= r; i++) {
        setPx(33 + i, 9, WHITE);
        setPx(33, 9 + i, WHITE);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iron_arch_gate_16bit;
}
]);
