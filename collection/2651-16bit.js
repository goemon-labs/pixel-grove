window.pixelBatch("2651-16bit",[
function(){
const lava_floor_16bit = (() => {
  // 溶岩の床 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  // 3/4 oblique cracked volcanic rock slab with glowing lava network
  const OUT = [30, 14, 22];
  const ROCK_D = [56, 30, 34];
  const ROCK_M = [82, 42, 42];
  const ROCK_H = [110, 58, 50];
  const ROCK_RIM = [144, 72, 46];
  const SIDE_D = [42, 20, 26];
  const SIDE_M = [64, 30, 34];
  const LAVA_D = [184, 52, 22];
  const LAVA_M = [238, 108, 28];
  const LAVA_H = [255, 186, 56];
  const LAVA_W = [255, 240, 152];

  // Tile bounds: x=8..59 (52px), top y=12..46, front face y=47..56 (total h=45, w=52 -> 76.5%)
  const X0 = 8, X1 = 59, TY0 = 12, TY1 = 46, SY1 = 56;
  const cx = 33.5, cy = 29;

  // Voronoi-like crust cells (deterministic rock plates)
  const seeds = [
    [15, 18], [28, 16], [42, 17], [53, 20],
    [14, 30], [26, 27], [41, 29], [53, 32],
    [18, 41], [31, 41], [46, 40], [34, 22]
  ];

  const baseType = new Uint8Array(S * S); // 0=empty, 1=out, 2=topRock, 3=lava, 4=side, 5=lavaRim
  const rockVar = new Uint8Array(S * S);
  const sideLava = new Uint8Array(S * S);

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    // Slight chipped rock corners
    const tl = (x - X0) + (y - TY0);
    const tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y);
    const br = (X1 - x) + (SY1 - y);
    if (tl < 2 || tr < 2 || bl < 2 || br < 2) return false;
    // Slight organic edge notch on left/right
    if (y === 24 && (x === X0 || x === X1)) return false;
    if (y === 38 && x === X0) return false;
    return true;
  }

  for (let y = TY0; y <= SY1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!insideSlab(x, y)) continue;
      const idx = y * S + x;
      const nEdge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
      if (nEdge) {
        baseType[idx] = 1;
        continue;
      }
      if (y <= TY1) {
        // Compute distance to 2 closest seeds (stretched slightly vertically for 3/4 view)
        let d1 = 999, d2 = 999, id1 = 0;
        for (let i = 0; i < seeds.length; i++) {
          const sx = seeds[i][0], sy = seeds[i][1];
          const warp = Math.sin(x * 0.35 + y * 0.25) * 1.1;
          const dist = Math.hypot((x - sx) * 0.92, (y - sy) * 1.15) + warp * 0.35;
          if (dist < d1) { d2 = d1; d1 = dist; id1 = i; }
          else if (dist < d2) d2 = dist;
        }
        const gap = d2 - d1;
        // Larger molten pool right at center (for bubble)
        const cDist = Math.hypot((x - cx) * 0.85, (y - cy) * 1.25);
        if (cDist < 6.4 || gap < 2.2) {
          baseType[idx] = 3;
          rockVar[idx] = Math.min(3, Math.floor((cDist < 6.4 ? (6.4 - cDist) : (2.2 - gap)) * 1.6));
        } else if (gap < 3.4 || cDist < 7.6) {
          baseType[idx] = 5;
          rockVar[idx] = id1 & 3;
        } else {
          baseType[idx] = 2;
          const h = ((x * 13 + y * 7 + id1 * 17) & 15);
          rockVar[idx] = y < TY0 + 3 || h > 11 ? 2 : h < 4 ? 0 : 1;
        }
      } else {
        baseType[idx] = 4;
        // Lava veins dripping down front wall
        const v1 = Math.abs(x - 22 - Math.sin(y * 0.5) * 1.2) < 1.1;
        const v2 = Math.abs(x - 42 + Math.cos(y * 0.4) * 1.0) < 1.1;
        if ((v1 && y < SY1 - 2) || (v2 && y < SY1 - 3)) sideLava[idx] = 1;
      }
    }
  }

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  function mix(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t)
    ];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph);
    const pulse2 = 0.5 + 0.5 * Math.sin(ph * 2 - 0.8);
    d.fill(0);

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        const idx = y * S + x;
        const tp = baseType[idx];
        if (tp === 0) continue;
        let c;
        if (tp === 1) {
          c = OUT;
        } else if (tp === 2) {
          const v = rockVar[idx];
          c = v === 0 ? ROCK_D : v === 2 ? ROCK_H : ROCK_M;
          if (y === TY1) c = ROCK_H; // front lip bevel
        } else if (tp === 5) {
          c = pulse > 0.35 || ((x + y) & 1) === 0 ? ROCK_RIM : ROCK_H;
        } else if (tp === 3) {
          const wave = Math.sin(x * 0.45 + y * 0.3 - ph) * 0.5 + 0.5;
          const hot = rockVar[idx] / 3 * 0.55 + pulse * 0.3 + wave * 0.15;
          c = hot > 0.78 ? LAVA_W : hot > 0.52 ? LAVA_H : hot > 0.25 ? LAVA_M : LAVA_D;
        } else {
          if (sideLava[idx]) {
            c = (y + Math.floor(t / 6)) % 3 === 0 ? LAVA_H : LAVA_M;
          } else {
            const band = y < TY1 + 3 ? ROCK_M : y > SY1 - 3 ? SIDE_D : SIDE_M;
            const crack = ((x * 5 + y * 11) % 13 === 0) ? SIDE_D : band;
            c = y === TY1 + 1 ? ROCK_D : crack;
          }
        }
        setPx(x, y, c);
      }
    }

    // Center lava bubble swelling & popping (offset so frame 0 shows mid-bubble!)
    const bt = (t + 18) % N; // 0..47 -> at frame 0, bt=18 (nice swelling bubble!)
    const bcx = 34, bcy = 29;
    if (bt < 30) {
      const r = bt < 22 ? 1.0 + (bt / 22) * 3.8 : 4.8 + (bt - 22) * 0.22;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const dist = Math.hypot(dx, dy * 1.15);
          if (dist <= r) {
            if (dist >= r - 1.0) setPx(bcx + dx, bcy + dy, LAVA_D);
            else if (dx < 0 && dy < 0 && dist < r * 0.65) setPx(bcx + dx, bcy + dy, LAVA_W);
            else setPx(bcx + dx, bcy + dy, dist < r * 0.5 ? LAVA_H : LAVA_M);
          }
        }
      }
    } else if (bt < 42) {
      // Pop burst ring + flying hot droplets
      const pt = bt - 30;
      const rr = 3.2 + pt * 0.48;
      for (let dy = -8; dy <= 8; dy++) {
        for (let dx = -8; dx <= 8; dx++) {
          const dist = Math.hypot(dx, dy * 1.15);
          if (Math.abs(dist - rr) < 0.75) {
            setPx(bcx + dx, bcy + dy, pt < 5 ? LAVA_W : LAVA_H);
          }
        }
      }
      const dropOff = Math.round(pt * 0.7);
      const dropUp = Math.round(pt * 1.1 - pt * pt * 0.11);
      if (pt < 10) {
        setPx(bcx - 2 - dropOff, bcy - dropUp, LAVA_W);
        setPx(bcx + 2 + dropOff, bcy - dropUp - 1, LAVA_H);
        setPx(bcx, bcy - dropUp - 2, LAVA_W);
      }
    }

    // Secondary small glowing pulse sparks on crack edges
    if (pulse2 > 0.6) {
      setPx(20, 22 - Math.round(pulse2 * 2), LAVA_W);
      setPx(47, 36 - Math.round(pulse * 2), LAVA_H);
    }

    // Side highlight drip ember
    const et = (t + 8) % 24;
    if (et < 10) {
      setPx(22, TY1 + 1 + et, mix(LAVA_H, LAVA_W, 0.5));
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lava_floor_16bit;
},
function(){
const poison_swamp_16bit = (() => {
  // 毒沼の床 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [26, 14, 34];
  const BANK_D = [52, 34, 62];
  const BANK_M = [76, 52, 74];
  const BANK_H = [98, 72, 86];
  const PURP_D = [58, 22, 92];
  const PURP_M = [96, 36, 138];
  const PURP_L = [148, 66, 194];
  const BUB_HI = [226, 168, 255];
  const TOX_D = [46, 108, 48];
  const TOX_M = [88, 178, 62];
  const TOX_H = [156, 232, 94];
  const MIST_L = [182, 236, 154];
  const MIST_D = [118, 178, 114];

  const X0 = 8, X1 = 59, TY0 = 15, TY1 = 47, SY1 = 57;

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0);
    const tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y);
    const br = (X1 - x) + (SY1 - y);
    if (tl < 3 || tr < 3 || bl < 3 || br < 3) return false;
    return true;
  }

  function isBank(x, y) {
    const wave = Math.sin(x * 0.28) * 1.6 + Math.cos(y * 0.34) * 1.5;
    const distEdge = Math.min(x - X0, X1 - x, y - TY0, TY1 - y);
    return distEdge + wave * 0.45 < 4.4;
  }

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  const bubbles = [
    [22, 27, 0],
    [44, 34, 16],
    [29, 39, 32]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    d.fill(0);

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!insideSlab(x, y)) continue;
        const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
        if (edge) { setPx(x, y, OUT); continue; }

        if (y <= TY1) {
          if (isBank(x, y)) {
            const lit = y < TY0 + 4 || ((x * 3 + y * 5) % 11 === 0);
            const c = y === TY1 ? BANK_H : lit ? BANK_H : ((x + y) % 5 === 0 ? BANK_D : BANK_M);
            setPx(x, y, c);
          } else {
            // Swirling viscous purple & toxic green sludge
            const s1 = Math.sin(x * 0.22 + y * 0.14 + ph);
            const s2 = Math.cos(x * 0.16 - y * 0.26 - ph);
            const v = s1 + s2;
            let c;
            if (v > 0.95) c = TOX_H;
            else if (v > 0.35) c = TOX_M;
            else if (v > -0.15) c = ((x + y) & 1) ? TOX_D : PURP_L;
            else if (v > -0.85) c = PURP_M;
            else c = PURP_D;
            // Ooze highlight band on bank edge
            if (isBank(x, y - 1) && !isBank(x, y)) c = PURP_D;
            setPx(x, y, c);
          }
        } else {
          // Thick boggy cliff face with slimy drips
          const drip = (x === 18 && y < TY1 + 6) || (x === 34 && y < TY1 + 8) || (x === 48 && y < TY1 + 5);
          if (drip) setPx(x, y, (y + (t >> 3)) & 1 ? TOX_M : TOX_H);
          else if (y === TY1 + 1) setPx(x, y, OUT);
          else setPx(x, y, y > SY1 - 3 ? OUT : ((x * 7 + y * 3) % 9 === 0 ? BANK_D : BANK_M));
        }
      }
    }

    // Three sequential swelling & popping purple bubbles
    for (const [bx, by, delay] of bubbles) {
      const bt = (t + N - delay) % N;
      if (bt < 20) {
        const grow = bt < 14 ? bt / 14 : 1 + (bt - 14) * 0.08;
        const r = 1.2 + grow * 3.1;
        const ri = Math.ceil(r);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const dist = Math.hypot(dx, dy * 1.15);
            if (dist <= r) {
              if (dist >= r - 0.95) setPx(bx + dx, by + dy, OUT);
              else if (dx <= -0.5 && dy <= -0.5 && dist < r * 0.65) setPx(bx + dx, by + dy, BUB_HI);
              else setPx(bx + dx, by + dy, dist < r * 0.65 ? PURP_L : PURP_M);
            }
          }
        }
      } else if (bt < 29) {
        const pt = bt - 20;
        const rr = 2.6 + pt * 0.52;
        for (let dy = -7; dy <= 7; dy++) {
          for (let dx = -7; dx <= 7; dx++) {
            const dist = Math.hypot(dx, dy * 1.2);
            if (Math.abs(dist - rr) < 0.7) {
              setPx(bx + dx, by + dy, pt < 4 ? BUB_HI : TOX_H);
            }
          }
        }
      }
    }

    // Pale green thin drifting mist wisps rising subtly (opaque checker-dithered!)
    for (let i = 0; i < 3; i++) {
      const mt = (t + i * 16) % N;
      const my = Math.round(36 - (mt / N) * 26); // stays >= 10 (safe margin!)
      const mx = Math.round(18 + i * 15 + Math.sin(ph + i * 2) * 3);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const w = 1 - (dx * dx) / 28 - (dy * dy) / 6;
          if (w <= 0) continue;
          // Dither denser at center, sparse at edges so fog feels sheer & opaque
          const px = mx + dx, py = my + dy;
          if (((px + py) & 1) === 0 && (w > 0.38 || (px & 1) === 0)) {
            if (mt < 40 || ((px + py * 3) & 3) === 0) {
              setPx(px, py, w > 0.65 ? MIST_L : MIST_D);
            }
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return poison_swamp_16bit;
},
function(){
const ice_floor_16bit = (() => {
  // 氷の床 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [24, 46, 86];
  const DEEP = [52, 114, 184];
  const MID = [96, 178, 232];
  const LIGHT = [152, 224, 250];
  const PALE = [206, 244, 255];
  const WHITE = [255, 255, 255];
  const SIDE_D = [36, 82, 146];
  const SIDE_M = [64, 134, 198];
  const SIDE_H = [116, 198, 242];

  const X0 = 8, X1 = 59, TY0 = 12, TY1 = 46, SY1 = 56;

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0);
    const tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y);
    const br = (X1 - x) + (SY1 - y);
    if (tl < 2 || tr < 2 || bl < 2 || br < 2) return false;
    return true;
  }

  // Crisp surface cracks
  const crackMask = new Uint8Array(S * S);
  function drawCrack(x0, y0, x1, y1) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / steps);
      const y = Math.round(y0 + (y1 - y0) * i / steps);
      if (x >= 0 && x < S && y >= 0 && y < S) crackMask[y * S + x] = 1;
    }
  }
  drawCrack(15, 21, 24, 26); drawCrack(24, 26, 28, 33); drawCrack(24, 26, 33, 24);
  drawCrack(42, 18, 46, 25); drawCrack(46, 25, 53, 28); drawCrack(46, 25, 41, 31);
  drawCrack(19, 38, 26, 42); drawCrack(37, 36, 44, 41);

  // Embedded ice crystals seen deep inside
  const crystals = [
    [22, 24], [38, 29], [28, 37]
  ];

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  function sparkle(cx, cy, r, col) {
    for (let i = -r; i <= r; i++) {
      setPx(cx + i, cy, col);
      setPx(cx, cy + i, col);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    d.fill(0);

    // Sweeping diagonal reflection band (visible nicely at frame 0 too!)
    const sheenPos = ((t + 16) % N) / N * 108 - 18;

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!insideSlab(x, y)) continue;
        const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
        if (edge) { setPx(x, y, OUT); continue; }

        if (y <= TY1) {
          // Smooth layered translucent blue depth
          const v = (y - TY0) / (TY1 - TY0);
          const diag = ((x - X0) * 0.55 + (y - TY0) * 0.75) / 55;
          let c = diag < 0.25 ? LIGHT : diag < 0.62 ? MID : DEEP;
          // Dither soft transition between bands
          if (Math.abs(diag - 0.25) < 0.05 && ((x + y) & 1)) c = MID;
          if (Math.abs(diag - 0.62) < 0.05 && ((x + y) & 1)) c = DEEP;

          // Subtle internal deep facets (diamond crystal hints)
          for (const [cx, cy] of crystals) {
            const dist = Math.abs(x - cx) + Math.abs(y - cy) * 1.1;
            if (dist < 4) c = v < 0.5 ? LIGHT : MID;
            else if (dist < 6 && ((x + y) & 1)) c = DEEP;
          }

          // Top frost edge highlight + front lip bevel
          if (y === TY0 + 1 || y === TY1) c = PALE;
          if (x === X0 + 1 && y < TY1) c = LIGHT;

          // Sweeping diagonal glossy white band
          const dp = (x - X0) + (y - TY0) * 0.8 - sheenPos;
          if (Math.abs(dp) < 3.0) c = WHITE;
          else if (Math.abs(dp - 5.5) < 1.3) c = PALE;

          // Crisp surface cracks
          if (crackMask[y * S + x]) {
            c = Math.abs(dp) < 5 ? WHITE : PALE;
          }
          setPx(x, y, c);
        } else {
          // Translucent layered ice front edge
          const relY = y - TY1;
          const stripe = (x + relY * 2) % 19;
          let c = relY <= 2 ? SIDE_H : relY >= 7 ? SIDE_D : SIDE_M;
          if (stripe < 2) c = LIGHT;
          else if (stripe === 2) c = PALE;
          if (relY === 1) c = WHITE;
          setPx(x, y, c);
        }
      }
    }

    // Embedded crystals flash when sheen passes each coordinate
    for (let i = 0; i < crystals.length; i++) {
      const [cx, cy] = crystals[i];
      const hitPos = (cx - X0) + (cy - TY0) * 0.8;
      const delta = Math.abs(sheenPos - hitPos);
      if (delta < 14) {
        const r = delta < 4 ? 3 : delta < 9 ? 2 : 1;
        sparkle(cx, cy, r, delta < 7 ? WHITE : PALE);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ice_floor_16bit;
},
function(){
const snowfield_tile_16bit = (() => {
  // 雪原のタイル 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  // High-contrast cool blue outline & shadows so white snow pops sharply on #dee5f0!
  const OUT = [52, 74, 114];
  const SIDE_D = [92, 122, 166];
  const SIDE_M = [128, 158, 198];
  const SHAD_D = [148, 178, 214];
  const SHAD_M = [184, 210, 238];
  const SHAD_L = [218, 236, 250];
  const SNOW_W = [255, 255, 255];
  const GLINT = [255, 255, 255];
  const GLINT_C = [166, 232, 255];

  const X0 = 8, X1 = 59, TY0 = 13, TY1 = 46, SY1 = 56;

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    // Soft plump rounded snow corners
    const tl = Math.hypot(Math.max(0, X0 + 5 - x), Math.max(0, TY0 + 4 - y));
    const tr = Math.hypot(Math.max(0, x - (X1 - 5)), Math.max(0, TY0 + 4 - y));
    const bl = Math.hypot(Math.max(0, X0 + 4 - x), Math.max(0, y - (SY1 - 4)));
    const br = Math.hypot(Math.max(0, x - (X1 - 4)), Math.max(0, y - (SY1 - 4)));
    if (tl > 5.2 || tr > 5.2 || bl > 4.4 || br > 4.4) return false;
    return true;
  }

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  const sparkles = [
    [20, 23, 0],
    [45, 29, 16],
    [30, 38, 32]
  ];

  // Heightmap for soft pillowy snow drifts (no footprints, pure soft mounds)
  const height = new Float32Array(S * S);
  for (let y = TY0; y <= TY1; y++) {
    for (let x = X0; x <= X1; x++) {
      const m1 = Math.exp(-(((x - 24) ** 2) / 140 + ((y - 24) ** 2) / 70));
      const m2 = Math.exp(-(((x - 44) ** 2) / 120 + ((y - 27) ** 2) / 75));
      const m3 = Math.exp(-(((x - 32) ** 2) / 180 + ((y - 38) ** 2) / 60));
      const edgeFall = Math.min(x - X0, X1 - x, y - TY0, TY1 - y) / 6;
      height[y * S + x] = (m1 * 0.9 + m2 * 0.78 + m3 * 0.85) * Math.min(1, edgeFall);
    }
  }

  function drawStar(cx, cy, r, phase) {
    if (r === 1) {
      setPx(cx, cy, GLINT);
      setPx(cx - 1, cy, SHAD_D); setPx(cx + 1, cy, SHAD_D);
      setPx(cx, cy - 1, SHAD_D); setPx(cx, cy + 1, SHAD_D);
    } else if (r === 2) {
      for (let i = -2; i <= 2; i++) {
        setPx(cx + i, cy, Math.abs(i) <= 1 ? GLINT : GLINT_C);
        setPx(cx, cy + i, Math.abs(i) <= 1 ? GLINT : GLINT_C);
      }
      setPx(cx - 1, cy - 1, phase ? GLINT_C : SHAD_D);
      setPx(cx + 1, cy - 1, phase ? GLINT_C : SHAD_D);
      setPx(cx - 1, cy + 1, SHAD_D); setPx(cx + 1, cy + 1, SHAD_D);
    } else {
      for (let i = -3; i <= 3; i++) {
        setPx(cx + i, cy, Math.abs(i) <= 2 ? GLINT : SHAD_D);
        setPx(cx, cy + i, Math.abs(i) <= 2 ? GLINT : SHAD_D);
      }
      setPx(cx - 1, cy - 1, GLINT_C); setPx(cx + 1, cy - 1, GLINT_C);
      setPx(cx - 1, cy + 1, GLINT_C); setPx(cx + 1, cy + 1, GLINT_C);
      setPx(cx - 2, cy - 1, SHAD_D); setPx(cx + 2, cy + 1, SHAD_D);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    d.fill(0);

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!insideSlab(x, y)) continue;
        const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
        if (edge) { setPx(x, y, OUT); continue; }

        // Plump wavy overhang lip where top snow droops onto front cliff
        const droop = Math.round(Math.sin(x * 0.25) * 1.4 + Math.cos(x * 0.14) * 1.0);
        const lipY = TY1 + droop;

        if (y <= lipY) {
          // Light from top-left -> slope determines shading
          const h = height[Math.min(TY1, y) * S + x];
          const hx = height[Math.min(TY1, y) * S + Math.min(X1, x + 1)] - h;
          const hy = height[Math.min(TY1, y + 1) * S + x] - h;
          const lit = h * 0.65 - hx * 2.2 - hy * 2.8;
          let c;
          if (y >= lipY - 1) c = SHAD_D;
          else if (y === lipY - 2) c = SHAD_M;
          else if (lit > 0.34) c = SNOW_W;
          else if (lit > 0.14) c = SHAD_L;
          else if (lit > -0.02) c = ((x + y) & 1) ? SHAD_L : SHAD_M;
          else c = SHAD_M;
          if (y === TY0 + 1) c = SHAD_L;
          setPx(x, y, c);
        } else {
          // Packed cool blue-slate snow cross-section under lip
          const dy = y - lipY;
          let c = dy === 1 ? SIDE_D : dy >= 6 ? SIDE_D : SIDE_M;
          if (dy === 3 && ((x + y) % 5 < 2)) c = SHAD_M;
          setPx(x, y, c);
        }
      }
    }

    // Three snow crystals twinkling in rotation (frame 0 already shows 1st crisp!)
    for (let i = 0; i < sparkles.length; i++) {
      const [sx, sy, delay] = sparkles[i];
      const st = (t + 6 + N - delay) % N;
      if (st < 14) {
        const r = st < 4 ? 1 : st < 9 ? 3 : 2;
        drawStar(sx, sy, r, st & 1);
      } else if (st >= 14 && st < 18) {
        setPx(sx, sy, GLINT_C);
      }
    }

    // Tiny subtle diamond grain glints on other spots
    const gt = t % 24;
    if (gt < 10) setPx(16, 33, GLINT_C);
    if (gt >= 12 && gt < 22) setPx(50, 21, GLINT_C);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return snowfield_tile_16bit;
},
function(){
const cobblestone_tile_16bit = (() => {
  // 石畳のタイル 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [34, 28, 32];
  const MORTAR = [60, 52, 50];
  const MOSS_D = [44, 88, 46];
  const MOSS_H = [88, 152, 68];
  const ST_D = [92, 82, 74];
  const ST_M = [126, 114, 102];
  const ST_L = [158, 146, 132];
  const ST_HI = [208, 200, 188];
  const WET_HI = [242, 246, 250];
  const SIDE_D = [56, 48, 46];
  const SIDE_M = [84, 74, 68];

  const X0 = 8, X1 = 59, TY0 = 12, TY1 = 46, SY1 = 56;

  // Hand-arranged uneven cut stones (x, y, w, h, toneShift)
  const stones = [
    [10, 14, 11, 7, 1], [22, 14, 15, 7, 0], [38, 14, 9, 7, -1], [48, 14, 10, 7, 1],
    [10, 22, 8, 8, 0],  [19, 22, 12, 8, 1], [32, 22, 13, 8, 0], [46, 22, 12, 8, -1],
    [10, 31, 14, 7, -1],[25, 31, 10, 7, 1], [36, 31, 11, 7, 0], [48, 31, 10, 7, 1],
    [10, 39, 10, 6, 1], [21, 39, 14, 6, 0], [36, 39, 9, 6, -1], [46, 39, 12, 6, 0]
  ];

  // Static pixel classification
  const cls = new Uint8Array(S * S); // 0=empty, 1=out, 2=mortar, 3=moss, 4=stoneTop, 5=stoneSide, 6=stoneLit, 7=wall
  const tone = new Int8Array(S * S);

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0);
    const tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y);
    const br = (X1 - x) + (SY1 - y);
    return tl >= 2 && tr >= 2 && bl >= 2 && br >= 2;
  }

  for (let y = TY0; y <= SY1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!insideSlab(x, y)) continue;
      const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
      if (edge) { cls[y * S + x] = 1; continue; }
      if (y <= TY1) cls[y * S + x] = 2;
      else cls[y * S + x] = 7;
    }
  }

  for (const [sx, sy, sw, sh, ts] of stones) {
    for (let dy = 0; dy < sh; dy++) {
      for (let dx = 0; dx < sw; dx++) {
        // Rounded cut-stone corner
        if ((dx === 0 || dx === sw - 1) && (dy === 0 || dy === sh - 1)) continue;
        const x = sx + dx, y = sy + dy;
        const idx = y * S + x;
        if (cls[idx] !== 2) continue;
        tone[idx] = ts;
        if (dy === 0 || dx === 0) cls[idx] = 6;
        else if (dy === sh - 1 || dx === sw - 1) cls[idx] = 5;
        else cls[idx] = 4;
      }
    }
  }

  // Subtle green moss tufts nestled inside mortar joints
  const mossSpots = [
    [21, 16], [21, 17], [37, 20], [38, 21], [21, 21], [22, 21],
    [18, 25], [18, 26], [31, 29], [31, 30], [45, 29], [46, 30],
    [24, 34], [24, 35], [35, 38], [36, 38], [47, 38], [20, 42]
  ];
  for (const [mx, my] of mossSpots) {
    cls[my * S + mx] = 3;
    if (cls[my * S + mx + 1] === 2) cls[my * S + mx + 1] = 3;
  }

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheen = ((t + 16) % N) / N * 102 - 14;
    d.fill(0);

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        const idx = y * S + x;
        const tp = cls[idx];
        if (tp === 0) continue;
        let c;
        if (tp === 1) c = OUT;
        else if (tp === 2) c = MORTAR;
        else if (tp === 3) c = ((x + y) & 1) ? MOSS_H : MOSS_D;
        else if (tp === 7) {
          const brick = ((x + (y > 51 ? 7 : 0)) % 14 === 0) || y === 51 || y === TY1 + 1;
          c = brick ? SIDE_D : (y > SY1 - 3 ? SIDE_D : SIDE_M);
          if (y === 48 && ((x * 3) % 11 === 0)) c = MOSS_D;
        } else {
          const ts = tone[idx];
          if (tp === 6) c = ts >= 0 ? ST_HI : ST_L;
          else if (tp === 5) c = ST_D;
          else {
            const grit = ((x * 11 + y * 5) % 17 === 0);
            c = grit ? ST_D : ts > 0 ? ST_L : ST_M;
          }
          // Slow diagonal damp sheen gliding across stone faces
          const dp = (x - X0) + (y - TY0) * 0.85 - sheen;
          if (Math.abs(dp) < 2.2) c = tp === 6 ? WET_HI : ST_HI;
          else if (Math.abs(dp - 4.2) < 1.1 && tp !== 5) c = ST_L;
        }
        setPx(x, y, c);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cobblestone_tile_16bit;
},
function(){
const sand_ripple_tile_16bit = (() => {
  // 砂紋の砂地 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [72, 42, 24];
  const SIDE_D = [128, 82, 42];
  const SIDE_M = [168, 114, 58];
  const SIDE_H = [204, 152, 82];
  const SAND_D = [182, 128, 64];
  const SAND_M = [220, 168, 88];
  const SAND_L = [244, 206, 126];
  const SAND_HI = [255, 240, 182];
  const SPARK = [255, 255, 232];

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

  // Drifting sand grains moving rightward smoothly
  const grains = [
    [0, 19, 0], [16, 25, 1], [32, 33, 2], [44, 40, 0],
    [10, 37, 1], [24, 21, 2], [40, 28, 1], [8, 30, 0]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    d.fill(0);

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!insideSlab(x, y)) continue;
        const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
        if (edge) { setPx(x, y, OUT); continue; }

        if (y <= TY1) {
          // Fine wavy wind-blown desert ripples
          const ripplePhase = (y - TY0) * 0.92 + Math.sin(x * 0.14 + y * 0.05) * 1.6;
          const crest = Math.sin(ripplePhase);
          const glintWave = Math.sin((x - t * 1.1) * 0.16 + y * 0.12);
          let c;
          if (crest > 0.65) {
            c = glintWave > 0.82 ? SPARK : SAND_HI;
          } else if (crest > 0.15) {
            c = SAND_L;
          } else if (crest > -0.45) {
            c = ((x + y) & 1) && crest > -0.15 ? SAND_L : SAND_M;
          } else {
            c = SAND_D;
          }
          if (y === TY1) c = SAND_L;
          setPx(x, y, c);
        } else {
          // Layered sandy cliff cross-section
          const dy = y - TY1;
          const strata = Math.sin(x * 0.18 + dy * 0.9) > 0.3;
          let c = dy <= 2 ? SIDE_H : dy >= 7 ? SIDE_D : (strata ? SIDE_D : SIDE_M);
          if (dy === 1) c = SAND_D;
          setPx(x, y, c);
        }
      }
    }

    // Wind-blown sand grains skimming rightward across the tile
    const span = X1 - X0 - 4;
    for (const [gx0, gy, sp] of grains) {
      const speed = sp === 0 ? 1 : sp === 1 ? 2 : 1;
      const gx = X0 + 2 + ((gx0 + Math.round((t * speed * span) / N)) % span);
      const bob = Math.round(Math.sin(ph * 2 + gx0) * 0.8);
      const y = Math.min(TY1 - 2, Math.max(TY0 + 2, gy + bob));
      setPx(gx, y, SPARK);
      if (gx > X0 + 3) setPx(gx - 1, y, SAND_HI);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sand_ripple_tile_16bit;
},
function(){
const oasis_spring_16bit = (() => {
  // 砂漠のオアシス 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [44, 30, 22];
  const SAND_D = [176, 122, 60];
  const SAND_M = [218, 166, 86];
  const SAND_H = [246, 212, 134];
  const SIDE_D = [122, 78, 38];
  const SIDE_M = [164, 112, 56];
  const WATER_D = [18, 108, 134];
  const WATER_M = [36, 168, 186];
  const WATER_L = [92, 222, 228];
  const FOAM = [232, 252, 255];
  const GRASS_D = [36, 108, 44];
  const GRASS_M = [72, 166, 62];
  const GRASS_H = [144, 214, 78];
  const TRUNK_D = [86, 52, 30];
  const TRUNK_M = [132, 82, 46];
  const TRUNK_H = [174, 116, 66];
  const LEAF_D = [24, 96, 48];
  const LEAF_M = [56, 154, 62];
  const LEAF_H = [126, 206, 80];

  const X0 = 8, X1 = 59, TY0 = 22, TY1 = 50, SY1 = 59;
  const pcx = 30, pcy = 37;

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0);
    const tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y);
    const br = (X1 - x) + (SY1 - y);
    return tl >= 3 && tr >= 3 && bl >= 3 && br >= 3;
  }

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  function putOutlineIfEmpty(x, y, col) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    if (d[(y * S + x) * 4 + 3] === 0) setPx(x, y, col);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 1.4;
    d.fill(0);

    // 1. Desert slab with lush shore and crystal-clear turquoise spring
    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!insideSlab(x, y)) continue;
        const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
        if (edge) { setPx(x, y, OUT); continue; }

        if (y <= TY1) {
          const pd = Math.hypot((x - pcx) / 14.5, (y - pcy) / 8.8) + Math.sin(x * 0.4 + y * 0.3) * 0.06;
          if (pd < 1.0) {
            // Water basin
            let c = pd < 0.45 ? WATER_D : pd < 0.8 ? WATER_M : WATER_L;
            if (pd > 0.86 && y < pcy + 2) c = SAND_D; // subtle shore rim shadow
            // Double concentric expanding white ripples!
            for (const off of [0, 24]) {
              const rp = ((t + off) % N) / N; // 0..1
              const rr = rp * 0.92;
              if (Math.abs(pd - rr) < 0.085 && rp < 0.92) {
                c = rp < 0.5 ? FOAM : WATER_L;
              }
            }
            setPx(x, y, c);
          } else if (pd < 1.24) {
            // Lush green rim grass
            const g = (x * 5 + y * 7) % 7;
            setPx(x, y, g === 0 ? GRASS_D : g > 4 ? GRASS_H : GRASS_M);
          } else {
            // Warm sand dune top
            const dune = Math.sin(y * 0.6 + x * 0.1);
            setPx(x, y, y === TY1 ? SAND_H : dune > 0.45 ? SAND_H : dune < -0.5 ? SAND_D : SAND_M);
          }
        } else {
          const dy = y - TY1;
          setPx(x, y, dy === 1 ? SAND_D : dy >= 6 ? SIDE_D : SIDE_M);
        }
      }
    }

    // 2. Small palm tree on right edge (trunk + 5 swaying fronds with crisp outlines)
    const tx0 = 46, ty0 = 33;
    const pts = [];
    for (let i = 0; i <= 18; i++) {
      const f = i / 18;
      const x = Math.round(tx0 + Math.sin(f * 1.4) * 3 + sway * f * 0.6);
      const y = ty0 - i;
      pts.push([x, y]);
      const halfW = f < 0.35 ? 2 : 1;
      for (let dx = -halfW; dx <= halfW; dx++) {
        const c = dx === -halfW ? TRUNK_H : dx === halfW ? TRUNK_D : ((i % 3 === 0) ? TRUNK_D : TRUNK_M);
        setPx(x + dx, y, c);
      }
      setPx(x - halfW - 1, y, OUT);
      setPx(x + halfW + 1, y, OUT);
    }

    const [topX, topY] = pts[pts.length - 1];
    // Coconuts
    setPx(topX - 1, topY + 2, TRUNK_D); setPx(topX + 1, topY + 2, TRUNK_M);
    setPx(topX, topY + 2, OUT);

    // 5 curved palm fronds swaying gently in breeze
    const fronds = [
      [-11, -3, -2], [-9, -8, -1], [0, -10, 0], [9, -7, 1], [11, -1, 2]
    ];
    const frondPixels = [];
    for (const [fx, fy, side] of fronds) {
      const sx = fx + sway * 1.1;
      const sy = fy + Math.sin(ph + side) * 0.9;
      for (let s = 0; s <= 12; s++) {
        const f = s / 12;
        const px = Math.round(topX + sx * f);
        const py = Math.round(topY + sy * f + f * f * 6.5);
        const thick = f > 0.15 && f < 0.8 ? 1 : 0;
        frondPixels.push([px, py, f < 0.5 ? LEAF_H : LEAF_M]);
        if (thick) {
          frondPixels.push([px, py + 1, LEAF_D]);
          frondPixels.push([px, py - 1, f < 0.45 ? LEAF_H : LEAF_M]);
        }
      }
    }
    // Draw outline around fronds first
    for (const [px, py] of frondPixels) {
      for (const [ox, oy] of [[-1,0],[1,0],[0,-1],[0,1]]) {
        const rx = px + ox, ry = py + oy;
        if (rx >= 6 && rx < S - 6 && ry >= 5 && ry < S - 6) {
          // Mark only if not already leaf? Better: outline layer then fill layer!
          setPx(rx, ry, OUT);
        }
      }
    }
    for (const [px, py, col] of frondPixels) {
      setPx(px, py, col);
    }

    // Extra tiny sparkle on water surface
    if ((t % 12) < 5) setPx(pcx - 4, pcy - 2, FOAM);
    if (((t + 6) % 12) < 5) setPx(pcx + 6, pcy + 1, FOAM);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return oasis_spring_16bit;
},
function(){
const crystal_cave_16bit = (() => {
  // 水晶の洞窟 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [18, 12, 28];
  const ROCK_D = [42, 34, 58];
  const ROCK_M = [66, 54, 86];
  const ROCK_H = [96, 82, 118];
  const CAVE_BG = [14, 14, 34];
  const CAVE_G1 = [24, 36, 78];
  const CAVE_G2 = [44, 78, 134];
  const CAVE_G3 = [86, 152, 210];

  const BL_D = [26, 72, 166];
  const BL_M = [58, 148, 236];
  const BL_L = [126, 218, 255];
  const PU_D = [78, 34, 146];
  const PU_M = [142, 74, 224];
  const PU_L = [212, 148, 255];
  const WHITE = [255, 255, 255];

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  // Cave rock mass shape (x=9..58, y=10..56 -> 50x47 -> 73.5%)
  const cx = 34, cy = 35;
  function inRock(x, y) {
    const nx = (x - cx) / 23.5;
    const ny = (y - cy) / 21.5;
    if (y > 55) return false;
    const bump = Math.sin(x * 0.27) * 0.08 + Math.cos(y * 0.31) * 0.08;
    const flatBase = y >= 47 && Math.abs(x - cx) < 23;
    return flatBase || (nx * nx + ny * ny + bump < 1.0 && y >= 11);
  }
  function inOpening(x, y) {
    if (y > 51) return false;
    const nx = (x - cx) / 14.5;
    const ny = (y - 38) / 15.5;
    return nx * nx + ny * ny < 1.0;
  }

  // Faceted crystal pillars sticking out around cave mouth: [bx, by, tx, ty, halfW, isPurple, order]
  const crystals = [
    [22, 49, 13, 27, 4, false, 0],
    [24, 50, 19, 36, 3, true,  1],
    [45, 49, 54, 29, 4, true,  2],
    [43, 50, 48, 37, 3, false, 3],
    [28, 22, 31, 31, 3, false, 4],
    [40, 22, 37, 30, 3, true,  5],
    [16, 42, 23, 39, 2.5, true, 6]
  ];

  function drawCrystal(bx, by, tx, ty, hw, isPurp, pulseT) {
    const vx = tx - bx, vy = ty - by;
    const len = Math.hypot(vx, vy);
    const nx = -vy / len, ny = vx / len;
    const cD = isPurp ? PU_D : BL_D;
    const cM = isPurp ? PU_M : BL_M;
    const cL = isPurp ? PU_L : BL_L;

    const minX = Math.floor(Math.min(bx, tx) - hw - 2);
    const maxX = Math.ceil(Math.max(bx, tx) + hw + 2);
    const minY = Math.floor(Math.min(by, ty) - hw - 2);
    const maxY = Math.ceil(Math.max(by, ty) + hw + 2);

    const pts = [];
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const px = x - bx, py = y - by;
        const along = (px * vx + py * vy) / len;
        if (along < 0 || along > len) continue;
        const side = px * nx + py * ny;
        const tA = along / len;
        const wHere = tA < 0.72 ? hw : hw * (1 - (tA - 0.72) / 0.28);
        if (Math.abs(side) > wHere) continue;
        let col = side < -0.4 ? cL : side > 0.6 ? cD : cM;
        // Center bright crystal ridge
        if (Math.abs(side) < 0.75) {
          const ridgeDist = Math.abs(tA - pulseT);
          col = ridgeDist < 0.16 ? WHITE : cL;
        }
        pts.push([x, y, col]);
      }
    }
    for (const [x, y] of pts) {
      for (const [ox, oy] of [[-1,0],[1,0],[0,-1],[0,1]]) setPx(x + ox, y + oy, OUT);
    }
    for (const [x, y, col] of pts) setPx(x, y, col);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph);
    d.fill(0);

    // 1. Dark faceted cave rock arch
    for (let y = 10; y <= 57; y++) {
      for (let x = 8; x <= 60; x++) {
        if (!inRock(x, y)) continue;
        const edge = !inRock(x - 1, y) || !inRock(x + 1, y) || !inRock(x, y - 1) || !inRock(x, y + 1);
        if (edge) { setPx(x, y, OUT); continue; }
        if (inOpening(x, y)) {
          // Deep blue glowing cavern interior pulsing softly
          const dist = Math.hypot((x - cx) / 14, (y - 40) / 14);
          const v = (1 - dist) * (0.55 + glow * 0.45);
          let c = CAVE_BG;
          if (v > 0.72) c = CAVE_G3;
          else if (v > 0.45) c = CAVE_G2;
          else if (v > 0.22) c = ((x + y) & 1) ? CAVE_G1 : CAVE_BG;
          setPx(x, y, c);
        } else {
          const rockEdge = inOpening(x - 1, y) || inOpening(x + 1, y) || inOpening(x, y - 1) || inOpening(x, y + 1);
          if (rockEdge) { setPx(x, y, OUT); continue; }
          const strata = Math.sin(x * 0.25 + y * 0.35);
          const lit = y < 24 || strata > 0.55;
          setPx(x, y, y > 50 ? ROCK_D : lit ? ROCK_H : ((x * 3 + y * 5) % 9 === 0 ? ROCK_D : ROCK_M));
        }
      }
    }

    // 2. Faceted blue & purple crystal clusters with traveling white gleams
    for (const [bx, by, tx, ty, hw, isPurp, order] of crystals) {
      const localT = ((t + order * 8) % N) / N;
      const pulseT = localT < 0.4 ? localT / 0.4 : -1;
      drawCrystal(bx, by, tx, ty, hw, isPurp, pulseT);
    }

    // 3. Soft shimmering floor reflections inside cavern
    const floorLit = glow > 0.4 ? CAVE_G3 : CAVE_G2;
    setPx(31, 47, floorLit); setPx(32, 47, WHITE); setPx(36, 48, floorLit);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crystal_cave_16bit;
},
function(){
const dungeon_stairs_down_16bit = (() => {
  // ダンジョンの下り階段 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [22, 18, 28];
  const ST_D = [64, 62, 74];
  const ST_M = [104, 102, 114];
  const ST_L = [148, 146, 156];
  const SIDE_D = [46, 44, 56];
  const SIDE_M = [76, 74, 86];
  const PIT_0 = [16, 12, 22];
  const PIT_1 = [34, 28, 40];
  const PIT_2 = [58, 50, 62];
  const PIT_3 = [92, 82, 94];
  const TORCH_R = [208, 72, 24];
  const TORCH_O = [248, 144, 42];
  const TORCH_Y = [255, 224, 96];
  const TORCH_W = [255, 250, 200];

  const X0 = 8, X1 = 59, TY0 = 11, TY1 = 46, SY1 = 56;
  const PX0 = 18, PX1 = 49, PY0 = 16, PY1 = 41;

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

  function warmMix(c, amt) {
    return [
      Math.min(255, Math.round(c[0] + amt * 130)),
      Math.min(255, Math.round(c[1] + amt * 68)),
      Math.max(0, Math.round(c[2] - amt * 18))
    ];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const flick = 0.8 + Math.sin(ph * 3) * 0.14 + Math.cos(ph * 5) * 0.08;
    const tx = 14, ty = 20;
    d.fill(0);

    for (let y = TY0; y <= SY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!insideSlab(x, y)) continue;
        const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
        if (edge) { setPx(x, y, OUT); continue; }

        if (y <= TY1) {
          if (x >= PX0 && x <= PX1 && y >= PY0 && y <= PY1) {
            // Square pit with descending steps going deeper into darkness!
            if (x === PX0 || x === PX1 || y === PY0 || y === PY1) {
              setPx(x, y, OUT);
              continue;
            }
            const relY = y - PY0;
            // Side masonry walls inside stairwell
            if (x <= PX0 + 3 || x >= PX1 - 3) {
              const depth = relY / (PY1 - PY0);
              let c = depth < 0.35 ? PIT_3 : depth < 0.65 ? PIT_2 : PIT_1;
              if ((y - PY0) % 5 === 0) c = PIT_0;
              if (x < PX0 + 5 && relY < 14) {
                const dist = Math.hypot(x - tx, y - ty);
                c = warmMix(c, Math.max(0, 1 - dist / 24) * 0.65 * flick);
              }
              setPx(x, y, c);
              continue;
            }
            // 5 receding stone steps top -> bottom getting darker
            if (relY < 5) {
              let c = relY === 4 ? PIT_1 : PIT_3;
              const dist = Math.hypot(x - tx, y - ty);
              c = warmMix(c, Math.max(0, 1 - dist / 24) * 0.72 * flick);
              setPx(x, y, c);
            } else if (relY < 10) {
              let c = relY === 9 ? PIT_0 : PIT_2;
              const dist = Math.hypot(x - tx, y - ty);
              c = warmMix(c, Math.max(0, 1 - dist / 24) * 0.56 * flick);
              setPx(x, y, c);
            } else if (relY < 15) {
              let c = relY === 14 ? PIT_0 : PIT_1;
              const dist = Math.hypot(x - tx, y - ty);
              c = warmMix(c, Math.max(0, 1 - dist / 25) * 0.42 * flick);
              setPx(x, y, c);
            } else if (relY < 20) {
              setPx(x, y, relY === 19 ? OUT : PIT_0);
            } else {
              setPx(x, y, OUT);
            }
          } else {
            // Surrounding gray dungeon stone tile floor
            const seam = (x % 12 === 0) || (y % 11 === 0);
            let c = seam ? ST_D : (y === TY0 + 1 || y === TY1 || y === PY1 + 1 ? ST_L : ST_M);
            const dist = Math.hypot(x - tx, y - ty);
            if (dist < 20) c = warmMix(c, (1 - dist / 20) * 0.55 * flick);
            setPx(x, y, c);
          }
        } else {
          const dy = y - TY1;
          const seam = (x % 13 === 0) || dy === 5;
          setPx(x, y, seam || dy >= 8 ? SIDE_D : SIDE_M);
        }
      }
    }

    // Wall-mounted iron sconce & flickering orange torch flame
    setPx(tx, ty + 2, OUT); setPx(tx, ty + 3, SIDE_D); setPx(tx, ty + 4, OUT);
    setPx(tx - 1, ty + 1, ST_D); setPx(tx + 1, ty + 1, ST_D);
    const sway = Math.round(Math.sin(ph * 4) * 0.8);
    setPx(tx, ty, TORCH_Y); setPx(tx - 1, ty, TORCH_O); setPx(tx + 1, ty, TORCH_O);
    setPx(tx, ty - 1, TORCH_W); setPx(tx + sway, ty - 2, TORCH_O);
    setPx(tx + sway, ty - 3, TORCH_R);
    if ((t % 12) < 6) setPx(tx - sway, ty - 4, TORCH_O);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dungeon_stairs_down_16bit;
},
function(){
const dungeon_stairs_up_16bit = (() => {
  // ダンジョンの上り階段 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const OUT = [24, 24, 34];
  const WALL_D = [64, 66, 78];
  const WALL_M = [102, 104, 118];
  const WALL_H = [142, 146, 158];
  const ST_D = [78, 82, 96];
  const ST_M = [120, 126, 140];
  const ST_L = [172, 178, 192];
  const SUN_L = [226, 236, 246];
  const SUN_W = [255, 254, 242];

  const X0 = 8, X1 = 59, TY0 = 10, TY1 = 57;

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > TY1) return false;
    const tl = (x - X0) + (y - TY0);
    const tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (TY1 - y);
    const br = (X1 - x) + (TY1 - y);
    return tl >= 2 && tr >= 2 && bl >= 2 && br >= 2;
  }

  function setPx(x, y, c) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  function blendLight(c, amt) {
    return [
      Math.round(c[0] + (SUN_W[0] - c[0]) * amt),
      Math.round(c[1] + (SUN_W[1] - c[1]) * amt),
      Math.round(c[2] + (SUN_W[2] - c[2]) * amt)
    ];
  }

  const motes = [
    [29, 20, 0], [34, 26, 10], [26, 33, 22], [38, 30, 32],
    [32, 39, 40], [36, 22, 16], [28, 44, 6]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pulse = 0.88 + Math.sin(ph) * 0.12;
    d.fill(0);

    for (let y = TY0; y <= TY1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!insideSlab(x, y)) continue;
        const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
        if (edge) { setPx(x, y, OUT); continue; }

        const inShaft = x >= 21 && x <= 46 && y >= 14 && y <= 50;
        let c;
        if (inShaft) {
          // Bright opening gap at top of stairs pouring white daylight
          if (y < 20) {
            c = y < 17 ? SUN_W : SUN_L;
          } else {
            // 5 receding stone steps ascending to the light
            const relY = y - 20;
            const stepIdx = Math.floor(relY / 6);
            const inStep = relY % 6;
            const topLight = 1 - stepIdx / 5;
            if (inStep === 5) c = ST_D;
            else if (inStep === 0) c = topLight > 0.5 ? SUN_L : ST_L;
            else c = topLight > 0.65 ? ST_L : topLight > 0.3 ? ST_M : ST_D;
            // Side wall shadow bevel
            if (x === 21 || x === 46) c = OUT;
          }
        } else {
          // Flanking stone brick walls enclosing the stairwell
          const row = Math.floor((y - TY0) / 6);
          const off = (row & 1) ? 5 : 0;
          const mortar = ((y - TY0) % 6 === 0) || ((x + off) % 10 === 0);
          if (y === TY0 + 1 || y === TY1 - 1) c = WALL_D;
          else if (x === 20 || x === 47) c = WALL_H;
          else c = mortar ? WALL_D : ((x * 3 + y * 7) % 11 === 0 ? WALL_H : WALL_M);
          if (y >= 51) c = (y === 51 || mortar) ? ST_D : ST_M;
        }

        // Diagonal white daylight beam pouring from top exit!
        const beamCenter = 31 + (y - 16) * 0.28;
        const beamW = 8.5 + (y - 16) * 0.14;
        const bd = Math.abs(x - beamCenter);
        if (y >= 15 && y <= 50 && bd < beamW && x >= 21 && x <= 46) {
          const strength = (1 - bd / beamW) * (1 - (y - 15) / 48) * 0.52 * pulse;
          if (strength > 0.14 || ((x + y) & 1) === 0) {
            c = blendLight(c, Math.min(0.85, strength));
          }
        }

        setPx(x, y, c);
      }
    }

    // Drifting bright dust motes floating slowly inside diagonal light beam
    for (const [mx, my, delay] of motes) {
      const mt = (t + delay) % N;
      const py = Math.round(my - (mt / N) * 10 + 5);
      const px = Math.round(mx + Math.sin(ph + delay) * 1.6);
      if (px >= 22 && px <= 45 && py >= 16 && py <= 49) {
        const bright = (mt % 16) < 10;
        setPx(px, py, bright ? SUN_W : SUN_L);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dungeon_stairs_up_16bit;
}
]);
