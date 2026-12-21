window.pixelBatch("2751-mono",[
function(){
const maritozzo_mono = (() => {
  // マリトッツォ　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const cx = 80;
  const sc = 2.34;
  const ox = (x) => cx + (x - 34) * sc;
  const oy = (y) => 80 + (y - 34) * sc;

  const lowerBuf = new Uint8Array(S * S); // 0 empty, 1 white, 2 black
  const upperBuf = new Uint8Array(S * S);
  const bunCapY = (x) => {
    const u = (x - cx) / (24.8 * sc);
    return oy(27.0) - 5.5 * sc * Math.sqrt(Math.max(0, 1 - u * u * 0.95));
  };

  // Precompute static lower and upper brioche buns
  for (let y = 14; y < S - 14; y++) {
    for (let x = 14; x < S - 14; x++) {
      const idx = y * S + x;
      // Lower plump brioche bun
      const lnx = (x - cx) / (25.0 * sc);
      const lny = (y - oy(45.0)) / (13.5 * sc);
      const ld = lnx * lnx + (lny < 0 ? lny * lny * 0.85 : lny * lny * 1.12);
      if (ld <= 1.0 && !(y > oy(57.2) && Math.abs(lnx) < 0.65)) {
        if (ld > 0.89 || y > oy(56.0)) {
          lowerBuf[idx] = 2;
        } else {
          let dens = 4.6 + lnx * 2.8 + lny * 4.4;
          if (lny > 0.45) dens += 3.2;
          if (lny < 0.05 && lnx < -0.15) dens -= 2.2;
          // Fine engraved crust curve hatching on shadow underside
          if (lny > 0.35 && ((x + y) % 5 === 0) && dens > 6) dens += 2.2;
          lowerBuf[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.8, 14.0) ? 2 : 1;
        }
      }

      // Upper domed brioche hood
      const unx = (x - cx) / (25.0 * sc);
      const uny = (y - oy(24.0)) / (15.2 * sc);
      const ud = unx * unx + uny * uny;
      if (ud <= 1.0) {
        const lip = bunCapY(x);
        if (y <= lip + 4.8) {
          if (ud > 0.90 && uny < 0.1) {
            upperBuf[idx] = 2;
          } else if (y > lip + 1.4) {
            upperBuf[idx] = 2; // crisp dark underside lip edge
          } else if (y > lip - 2.2) {
            // Pale baked crumb rim peeking under glazed top
            const dens = Math.abs(unx) > 0.78 ? 5.2 : 1.0;
            upperBuf[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          } else {
            let dens = 3.8 + unx * 3.4 + uny * 2.4;
            if (unx > 0.48) dens += 2.8;
            if (uny < -0.45 && unx < 0.15) dens -= 1.8;
            if (ud > 0.82 && unx > 0.25) dens += 2.2;
            // Smooth oval glossy brioche highlight on upper left dome
            const hd = Math.hypot((unx + 0.30) * 1.1, (uny + 0.60) * 2.0);
            if (hd < 0.23) dens = 0.0;
            else if (hd < 0.32) dens = 0.5;
            // Delicate baked sheen contour hatching near right edge
            if (unx > 0.55 && uny > -0.5 && (y % 4 === 0)) dens += 2.2;
            upperBuf[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.0, 14.0) ? 2 : 1;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const jiggleX = Math.sin(phase) * 1.7;
    const jiggleY = Math.cos(phase * 2) * 1.2;
    const shinePos = -0.66 + 1.32 * (0.5 + 0.5 * Math.sin(phase - Math.PI / 2));

    data.fill(0);

    // 1. Draw lower brioche bun
    for (let i = 0; i < lowerBuf.length; i++) {
      const v = lowerBuf[i];
      if (v) data[i] = v === 2 ? BLACK : WHITE;
    }

    // 2. Huge snowy-white whipped cream mountain with subtle jiggle & sweeping gloss
    const creamCx = cx + jiggleX;
    const creamCy = oy(32.5) + jiggleY;
    const crx = 24.8 * sc;
    const cry = 17.6 * sc;
    const y0 = Math.floor(oy(14)), y1 = Math.ceil(oy(51));
    const x0 = Math.floor(cx - crx - 2), x1 = Math.ceil(cx + crx + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x - creamCx) / crx;
        const ny = (y - creamCy) / cry;
        const frontArc = oy(43.2) + 4.4 * sc * Math.sqrt(Math.max(0, 1 - nx * nx * 0.90)) + jiggleY * 0.35;
        if (y > frontArc + 4.8) continue;
        const d = nx * nx + ny * ny * (ny < 0 ? 1.12 : 0.92);
        if (d > 1.0) continue;
        const idx = y * S + x;
        if (y > frontArc + 1.8) {
          // Pale lower crumb edge lip resting right beneath cream
          const cd = Math.abs(nx) < 0.84 ? 1.2 : 4.5;
          data[idx] = bayer[y & 3][x & 3] < cd ? BLACK : WHITE;
          continue;
        }
        if (y > frontArc - 0.8 || d > 0.92) {
          data[idx] = BLACK;
          continue;
        }
        // Cast shadow under upper brioche lip
        const lip = bunCapY(x);
        const underLip = y - (lip + 4.8);
        let dens = 0.0;
        if (underLip < 6.5) {
          dens = 6.2 - underLip * 0.75;
        } else if (y > frontArc - 7.5) {
          dens = 3.2 + (y - (frontArc - 7.5)) * 0.48;
        } else if (nx > 0.42) {
          dens = 1.4 + (nx - 0.42) * 5.8 + Math.max(0, ny) * 2.2;
        } else if (ny > 0.25) {
          dens = (ny - 0.25) * 3.8;
        }
        // Subtle sweeping spatula sheen carved bright white
        const glintD = Math.hypot((nx - shinePos) * 1.25, (ny + 0.14) * 1.55);
        if (glintD < 0.24) dens = 0.0;
        else if (glintD < 0.38 && underLip > 4.0) dens *= 0.25;
        // Delicate woodcut curved line hinting smooth whipped volume
        const arc = Math.abs(ny - 0.32 + Math.cos(nx * 2.0) * 0.12);
        if (arc < 0.025 && nx > -0.45 && nx < 0.65 && dens > 0.5) dens += 2.2;
        data[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.0, 12.5) ? BLACK : WHITE;
      }
    }

    // 3. Draw upper brioche hood on top
    for (let i = 0; i < upperBuf.length; i++) {
      const v = upperBuf[i];
      if (v) data[i] = v === 2 ? BLACK : WHITE;
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return maritozzo_mono;
},
function(){
const egg_tart_mono = (() => {
  // エッグタルト　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const cx = 80;
  const sc = 2.45;
  const rimY = 71;
  const rxTop = 25.5 * sc;
  const ryTop = 14.5 * sc;
  const botY = Math.round(rimY + 25 * sc);
  const rxC = rxTop * 0.76;
  const ryC = ryTop * 0.74;

  const base = new Uint8Array(S * S);
  const custardMask = new Uint8Array(S * S); // 1 normal custard, 2 scorch patch

  for (let y = 16; y < S - 14; y++) {
    for (let x = 14; x < S - 14; x++) {
      const idx = y * S + x;
      // 1. Tapered flaky multi-layered puff pastry cup body
      if (y >= rimY && y <= botY) {
        const v = (y - rimY) / (botY - rimY);
        const hw = rxTop * (1.0 - 0.33 * Math.pow(v, 1.05));
        const u = (x - cx) / hw;
        if (Math.abs(u) <= 1.0) {
          const botArc = botY - 5.2 * sc + 5.2 * sc * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
          if (y <= botArc) {
            if (Math.abs(u) > 0.945 || y > botArc - 3.0) {
              base[idx] = 2;
            } else {
              const ang = Math.asin(clamp(u, -1, 1));
              const layerWave = Math.sin((y - rimY) / sc * 1.65 + Math.cos(ang * 3.0) * 1.4 + u * 2.0);
              const pleat = Math.sin(ang * 9.0);
              let dens = 4.6 + u * 3.8 + v * 2.2;
              if (layerWave < -0.58) dens += 5.4; // crisp flaky pastry layer crease
              else if (layerWave > 0.52 && u < 0.35) dens -= 3.2;
              if (pleat < -0.68) dens += 2.2;
              else if (pleat > 0.65 && u < 0.25) dens -= 1.5;
              if (v > 0.82) dens += 3.0;
              base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.2, 14.2) ? 2 : 1;
            }
          }
        }
      }

      // 2. Ruffled concentric flaky golden rim ring
      const nx = (x - cx) / rxTop;
      const ny = (y - rimY) / ryTop;
      const ang = Math.atan2(ny, nx);
      const ruff = 0.032 * Math.sin(ang * 14.0) + 0.02 * Math.cos(ang * 7.0);
      const d = Math.hypot(nx, ny);
      if (d <= 1.0 + ruff && d > 0.72) {
        if (d > 0.94 + ruff * 0.7 || d < 0.76) {
          base[idx] = 2;
        } else {
          const ring = Math.sin((d - 0.74) * 38.0 + Math.sin(ang * 6.0));
          let dens = 2.8 + (ny > 0.25 ? 2.4 : 0) + (nx > 0.45 ? 2.6 : 0);
          if (ring < -0.52) dens += 5.8;
          else if (ring > 0.48 && ny < 0.2 && nx < 0.45) dens = 0.0;
          base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.0, 14.0) ? 2 : 1;
        }
        custardMask[idx] = 0;
      }

      // 3. Custard pool mask
      const cnx = (x - cx) / rxC;
      const cny = (y - (rimY + 1.5)) / ryC;
      const cd = cnx * cnx + cny * cny;
      if (cd <= 1.0) {
        const bx1 = (cnx - 0.36) / 0.44, by1 = (cny + 0.32) / 0.38;
        const bx2 = (cnx + 0.42) / 0.36, by2 = (cny - 0.28) / 0.30;
        const bx3 = (cnx - 0.10) / 0.28, by3 = (cny - 0.48) / 0.25;
        const bField = Math.max(
          1 - (bx1 * bx1 + by1 * by1),
          1 - (bx2 * bx2 + by2 * by2),
          1 - (bx3 * bx3 + by3 * by3)
        ) + Math.sin(cnx * 5.0 + cny * 4.0) * 0.14;
        if (cd > 0.90) {
          base[idx] = 2;
          custardMask[idx] = 0;
        } else {
          custardMask[idx] = bField > 0.50 ? 3 : bField > 0.22 ? 2 : 1;
          base[idx] = 1;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const shineX = -0.32 + Math.sin(phase) * 0.24;
    const shineY = -0.22 + Math.cos(phase) * 0.14;
    const diagShift = Math.sin(phase) * 0.75;

    for (let i = 0; i < base.length; i++) {
      const m = custardMask[i];
      if (!m) {
        const v = base[i];
        data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
        continue;
      }
      const x = i % S, y = (i / S) | 0;
      const nx = (x - cx) / rxC;
      const ny = (y - (rimY + 1.5)) / ryC;
      const d = nx * nx + ny * ny;
      const ripple = Math.sin(Math.sqrt(d) * 9.5 - phase) * 0.5 + 0.5;
      let dens;
      if (m === 3) {
        dens = 12.6; // dark caramel scorched blister
        const glint = Math.abs(nx + ny * 0.7 - diagShift);
        if (glint < 0.085) dens = 0.0;
      } else if (m === 2) {
        dens = 7.8; // toasted amber blister edge
      } else {
        dens = 1.6 + (ny > 0.35 ? 1.4 : 0) + (nx > 0.4 ? 1.4 : 0);
        if (ripple > 0.62 && d < 0.62) dens = 0.2;
      }
      const sd = Math.hypot((nx - shineX) * 0.85, (ny - shineY) * 1.15);
      if (sd < 0.22 && m !== 3) dens = 0.0;
      else if (sd < 0.35 && m === 1) dens = Math.min(dens, 0.5);
      data[i] = bayer[y & 3][x & 3] < clamp(dens, 0.0, 14.5) ? BLACK : WHITE;
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return egg_tart_mono;
},
function(){
const lemon_tart_mono = (() => {
  // レモンタルト　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const cx = 80;
  const sc = 2.40;
  const rimY = 78;
  const rx = 27.0 * sc;
  const ry = 14.5 * sc;
  const botY = Math.round(rimY + 22 * sc);
  const rxC = rx * 0.80;
  const ryC = ry * 0.79;

  const base = new Uint8Array(S * S);
  const curdMask = new Uint8Array(S * S);
  const meringueBuf = new Uint8Array(S * S);

  for (let y = 18; y < S - 14; y++) {
    for (let x = 10; x < S - 10; x++) {
      const idx = y * S + x;
      // 1. Fluted scalloped tart wall
      if (y >= rimY && y <= botY) {
        const v = (y - rimY) / (botY - rimY);
        const hw = rx * (1.0 - 0.14 * v);
        const u = (x - cx) / hw;
        if (Math.abs(u) <= 1.02) {
          const botArc = botY - 5.8 * sc + 5.8 * sc * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
          if (y <= botArc) {
            const ang = Math.asin(clamp(u, -1, 1));
            const flute = Math.sin(ang * 13.0);
            if (Math.abs(u) > 0.965 || y > botArc - 3.0) {
              base[idx] = 2;
            } else {
              let dens = 5.4 + u * 2.8 + v * 2.4;
              if (flute < -0.52) dens += 5.4; // crisp vertical flute shadow crease
              else if (flute > 0.35 && u < 0.25) dens -= 2.8;
              base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.5, 14.5) ? 2 : 1;
            }
          }
        }
      }

      // 2. Scalloped wavy top crust rim
      const nx = (x - cx) / rx;
      const ny = (y - rimY) / ry;
      const ang = Math.atan2(ny, nx);
      const scallop = 0.068 * Math.sin(ang * 14.0);
      const d = Math.hypot(nx, ny);
      if (d <= 1.0 + scallop && d > 0.77) {
        if (d > 0.94 + scallop || d < 0.80) {
          base[idx] = 2;
        } else {
          let dens = 3.8 + (ny > 0.25 ? 2.2 : 0) + (nx > 0.45 ? 2.5 : 0);
          if (scallop < -0.025) dens += 3.0;
          else if (scallop > 0.03 && ny < 0.3) dens = 1.2;
          base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.4, 14.0) ? 2 : 1;
        }
      }

      // 3. Lemon curd pool mask
      const cnx = (x - cx) / rxC;
      const cny = (y - rimY) / ryC;
      if (cnx * cnx + cny * cny <= 1.0) {
        if (cnx * cnx + cny * cny > 0.90) base[idx] = 2;
        else curdMask[idx] = 1;
      }

      // Cast shadow on curd right under meringue rosette
      const sdx = (x - (cx + 2.5)) / (9.8 * sc);
      const sdy = (y - (rimY + 3.2)) / (3.4 * sc);
      if (sdx * sdx + sdy * sdy <= 1.0 && curdMask[idx]) curdMask[idx] = 2;
    }
  }

  // 4. Precompute cute swirled white meringue rosette (3 tiers + curved kiss tip)
  const tiers = [
    { cy: rimY - 3.6, rx: 8.8 * sc, ry: 4.5 * sc },
    { cy: rimY - 14.4, rx: 6.4 * sc, ry: 3.7 * sc },
    { cy: rimY - 22.8, rx: 3.8 * sc, ry: 2.9 * sc }
  ];
  for (let ti = 0; ti < tiers.length; ti++) {
    const tr = tiers[ti];
    for (let dy = -Math.ceil(tr.ry) - 3; dy <= Math.ceil(tr.ry) + 3; dy++) {
      for (let dx = -Math.ceil(tr.rx) - 3; dx <= Math.ceil(tr.rx) + 3; dx++) {
        const u = dx / tr.rx;
        const v = dy / tr.ry;
        const ruff = 0.09 * Math.sin(Math.atan2(v, u) * 6.0 + ti);
        const d = u * u + v * v;
        if (d > 1.0 + ruff) continue;
        const xi = Math.round(cx + dx), yi = Math.round(tr.cy + dy);
        if (xi < 0 || xi >= S || yi < 0 || yi >= S) continue;
        const idx = yi * S + xi;
        if (d > 0.80 + ruff * 0.7 || (ti > 0 && v > 0.76)) {
          meringueBuf[idx] = 2;
        } else {
          let dens = 0.0;
          if (u > 0.35 || v > 0.38) dens = 2.6 + Math.max(0, u) * 2.5;
          // Delicate golden torched ridge on upper right swirl
          if (ti >= 1 && v < -0.35 && u > 0.12) dens = ti === 2 ? 7.5 : 4.8;
          else if (ti === 0 && Math.sin(u * 5.0) > 0.72 && v < 0.08) dens = 4.2;
          meringueBuf[idx] = bayer[yi & 3][xi & 3] < clamp(dens, 0.0, 12.0) ? 2 : 1;
        }
      }
    }
  }
  // Curved kiss tip on top of rosette
  for (let k = 0; k < 10; k++) {
    const tx = Math.round(cx + k * 0.65);
    const ty = Math.round(rimY - 28.0 - k * 0.65);
    const r = k < 4 ? 3 : k < 7 ? 2 : 1;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.5) {
          meringueBuf[(ty + dy) * S + (tx + dx)] = (dy >= r - 1 || dx >= r) ? 2 : 1;
        }
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) data[yi * S + xi] = col;
  }

  function sparkle(sx, sy, r) {
    // Crisp diamond sparkle with dark ink halo on white background
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(sx + i, sy, BLACK);
      plot(sx, sy + i, BLACK);
    }
    for (let j = -r; j <= r; j++) {
      for (let i = -r; i <= r; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(sx + i, sy + j, BLACK);
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(sx + i, sy, WHITE);
      plot(sx, sy + i, WHITE);
    }
    plot(sx, sy, WHITE);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sweep = -1.6 + (t / N) * 3.2;

    for (let i = 0; i < base.length; i++) {
      const m = curdMask[i];
      if (m) {
        const x = i % S, y = (i / S) | 0;
        const nx = (x - cx) / rxC;
        const ny = (y - rimY) / ryC;
        let dens = m === 2 ? 7.2 : (1.5 + (ny > 0.35 ? 1.4 : 0) + (nx > 0.45 ? 1.3 : 0));
        const diag = (nx * 0.75 + ny * 0.65) - sweep;
        if (m === 1 && Math.abs(diag) < 0.17) dens = 0.0;
        else if (m === 1 && Math.abs(diag + 0.32) < 0.08) dens = 0.0;
        data[i] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      } else {
        const v = base[i];
        data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
      }
      const mr = meringueBuf[i];
      if (mr) data[i] = mr === 2 ? BLACK : WHITE;
    }

    const spark = Math.pow(0.5 + 0.5 * Math.sin(phase * 2), 4.5);
    const sr = Math.round(spark * 7.5);
    if (sr >= 2) sparkle(cx + 12, rimY - 40, sr);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return lemon_tart_mono;
},
function(){
const madeleine_cake_mono = (() => {
  // マドレーヌ　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const cx = 80;
  const cy = 81;
  const sc = 2.52;
  const ca = Math.cos(-0.24), sa = Math.sin(-0.24);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const puff = 0.5 + 0.5 * Math.sin(phase - Math.PI / 2);
    const scaleY = (1.0 + puff * 0.045) * sc;
    const scaleX = (1.0 - puff * 0.015) * sc;
    const sheenAng = -0.85 + (t / N) * 1.7;

    data.fill(0);

    // 1. Thick baked underside rim beneath tilted scallop shell
    for (let y = 16; y <= S - 12; y++) {
      for (let x = 14; x <= S - 14; x++) {
        const dx = (x - cx) / scaleX;
        const dy = (y - (cy + 4.4 * sc)) / scaleY;
        const lx = dx * ca - dy * sa;
        const ly = dx * sa + dy * ca;
        const v = (20 - ly) / 39;
        if (v < 0 || v > 1.1) continue;
        const halfW = 5.2 + 21.8 * Math.pow(Math.sin(Math.min(1, v) * Math.PI * 0.68), 0.72);
        const fanAng = Math.atan2(lx, Math.max(1, 22 - ly));
        const scallop = v > 0.72 ? Math.max(0, Math.cos(fanAng * 10.6)) * 3.0 : 0;
        const topEdge = -16.5 - scallop + Math.pow(lx / 23, 2) * 8.5;
        if (Math.abs(lx) > halfW || ly < topEdge) continue;
        const isOut = Math.abs(lx) > halfW - 1.2 || v < 0.055;
        if (isOut) data[y * S + x] = BLACK;
        else {
          const dens = (ly > 9 || lx > 6) ? 10.8 : 7.8;
          data[y * S + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
        }
      }
    }

    // 2. Scalloped fan shell with 7 unmistakable rounded engraved ribs
    for (let y = 12; y <= S - 16; y++) {
      for (let x = 12; x <= S - 12; x++) {
        const dx = (x - cx) / scaleX;
        const dy = (y - (cy - 0.6 * sc)) / scaleY;
        const lx = dx * ca - dy * sa;
        const ly = dx * sa + dy * ca;
        const v = (20 - ly) / 39;
        if (v < 0 || v > 1.1) continue;
        const halfW = 5.0 + 21.8 * Math.pow(Math.sin(Math.min(1, v) * Math.PI * 0.68), 0.72);
        const distFromHinge = Math.hypot(lx, 22.0 - ly);
        const fanAng = Math.atan2(lx, Math.max(1.5, 22.5 - ly));
        const rib = Math.cos(fanAng * 10.6);
        const scallop = v > 0.70 ? Math.max(0, rib) * 3.0 : 0;
        const topEdge = -16.5 - scallop + Math.pow(lx / 23, 2) * 8.2;
        if (Math.abs(lx) > halfW || ly < topEdge) continue;

        const isOut = Math.abs(lx) > halfW - 1.2 || ly < topEdge + 1.1 || v < 0.04;
        if (isOut) { data[y * S + x] = BLACK; continue; }

        const isToasted = Math.abs(lx) > halfW - 2.6 || ly < topEdge + 2.2 || v < 0.11;
        const dome = Math.max(0, 1 - Math.pow(lx / halfW, 2) * 0.85 - Math.pow((v - 0.52) / 0.56, 2) * 0.65);

        let dens = 2.6 + (lx > 6 ? 2.4 : 0) + (distFromHinge < 10 ? 2.8 : 0);
        if (isToasted) {
          dens += 4.2;
        } else {
          if (rib < -0.76) dens = 13.5; // crisp dark engraved flute groove
          else if (rib < -0.30) dens += 4.4;
          else if (rib > 0.35 && dome > 0.18) dens -= 2.2;
        }
        // Subtle sweeping silky gloss across rounded ribs
        const dSheen = Math.abs(fanAng - sheenAng);
        if (!isToasted && rib > 0.05 && dSheen < 0.22 && distFromHinge > 9) {
          dens = 0.0;
        } else if (!isToasted && rib > -0.15 && dSheen < 0.32) {
          dens *= 0.3;
        }
        data[y * S + x] = bayer[y & 3][x & 3] < clamp(dens, 0.0, 14.5) ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return madeleine_cake_mono;
},
function(){
const financier_cake_mono = (() => {
  // フィナンシェ　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const sc = 2.40;
  const ox = (x) => 80 + (x - 33.5) * sc;
  const oy = (y) => 80 + (y - 35.5) * sc;
  const topN = [ox(40), oy(15)];
  const topE = [ox(60), oy(26)];
  const topS = [ox(27), oy(45)];
  const topW = [ox(7),  oy(34)];
  const sideH = Math.round(12 * sc);

  const det = (topE[0] - topN[0]) * (topS[1] - topE[1]) - (topE[1] - topN[1]) * (topS[0] - topE[0]);
  function xyToUV(px, py) {
    const dx = px - topN[0];
    const dy = py - topN[1];
    const u = (dx * (topS[1] - topE[1]) - dy * (topS[0] - topE[0])) / det;
    const v = ((topE[0] - topN[0]) * dy - (topE[1] - topN[1]) * dx) / det;
    return [u, v];
  }

  const base = new Uint8Array(S * S);
  const topMask = new Uint8Array(S * S);

  // 1. Left-front trapezoid wall (warm baked mid-light)
  for (let x = Math.round(topW[0]); x <= Math.round(topS[0]); x++) {
    const f = (x - topW[0]) / (topS[0] - topW[0]);
    const yTop = topW[1] + (topS[1] - topW[1]) * f;
    for (let d = -1; d <= sideH; d++) {
      const taper = Math.round((Math.max(0, d) / sideH) * 4.0);
      const y = Math.round(yTop + d);
      const px = x + (f < 0.5 ? taper : -Math.round(taper * 0.25));
      if (px < 0 || px >= S || y < 0 || y >= S) continue;
      const idx = y * S + px;
      if (d >= sideH - 2.6 || x <= topW[0] + 2.8 || x >= topS[0] - 1.5) {
        base[idx] = 2;
      } else {
        const wave = Math.sin(x * 0.35 + d * 0.45);
        let dens = 4.6 + (Math.max(0, d) / sideH) * 3.8;
        if (d < 3.5) dens = 1.6;
        else if (wave < -0.58) dens += 2.6;
        else if (wave > 0.55) dens -= 1.8;
        base[idx] = bayer[y & 3][px & 3] < clamp(dens, 0.5, 13.8) ? 2 : 1;
      }
    }
  }

  // 2. Right-front long trapezoid wall (rich woodcut shadow side)
  for (let x = Math.round(topS[0]); x <= Math.round(topE[0]); x++) {
    const f = (x - topS[0]) / (topE[0] - topS[0]);
    const yTop = topS[1] + (topE[1] - topS[1]) * f;
    for (let d = -1; d <= sideH; d++) {
      const y = Math.round(yTop + d);
      const taper = Math.round((Math.max(0, d) / sideH) * 4.0 * f);
      const px = x - taper;
      if (px < 0 || px >= S || y < 0 || y >= S) continue;
      const idx = y * S + px;
      if (d >= sideH - 2.8 || x >= topE[0] - 2.8 || x <= topS[0] + 2.2) {
        base[idx] = 2;
      } else {
        const wave = Math.sin(x * 0.3 - d * 0.4);
        let dens = 8.4 + (Math.max(0, d) / sideH) * 2.8;
        if (d < 3.2) dens = 4.8;
        else if (wave > 0.60 && d < sideH - 6) dens -= 2.8;
        if (px % 4 === 0 && d > 4 && d < sideH - 4) dens += 1.6;
        base[idx] = bayer[y & 3][px & 3] < clamp(dens, 2.0, 14.2) ? 2 : 1;
      }
    }
  }

  // 3. Top flat caramelized golden ingot face
  for (let y = 18; y < S - 24; y++) {
    for (let x = 10; x < S - 10; x++) {
      const [u, v] = xyToUV(x, y);
      if (u < 0 || u > 1 || v < 0 || v > 1) continue;
      const cornerCut = Math.min(u, 1 - u) + Math.min(v, 1 - v);
      if (cornerCut < 0.08) continue;
      const idx = y * S + x;
      const edgeDist = Math.min(u, 1 - u, v, 1 - v);
      if (edgeDist < 0.036 || cornerCut < 0.115) {
        base[idx] = 2;
        topMask[idx] = 0;
      } else {
        topMask[idx] = 1;
        base[idx] = 1;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) data[yi * S + xi] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sheenPos = -0.35 + (t / N) * 1.7;

    for (let i = 0; i < base.length; i++) {
      if (topMask[i]) {
        const x = i % S, y = (i / S) | 0;
        const [u, v] = xyToUV(x, y);
        const edgeDist = Math.min(u, 1 - u, v, 1 - v);
        let dens;
        if (edgeDist < 0.10) dens = (u > 0.78 || v > 0.85) ? 9.4 : 7.0;
        else if (edgeDist < 0.20) dens = (u > 0.72 || v > 0.80) ? 5.8 : 4.2;
        else {
          const cxDist = Math.hypot((u - 0.45) * 1.1, (v - 0.46) * 0.9);
          dens = cxDist < 0.30 ? 1.4 : 2.6;
          if (Math.sin(x * 0.45) * Math.cos(y * 0.45) > 0.72) dens += 2.0; // subtle almond crumb pore
        }
        const dSheen = Math.abs(v - sheenPos + (u - 0.5) * 0.3);
        if (edgeDist > 0.12 && dSheen < 0.085) dens = 0.0;
        else if (edgeDist > 0.10 && dSheen < 0.16) dens *= 0.35;
        data[i] = bayer[y & 3][x & 3] < clamp(dens, 0.0, 14.0) ? BLACK : WHITE;
      } else {
        const v = base[i];
        data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
      }
    }

    // Crisp corner sparkle glint
    const spark = Math.pow(0.5 + 0.5 * Math.sin(phase * 2 - 0.8), 5);
    const r = Math.round(spark * 7);
    if (r >= 2) {
      const sx = Math.round(topS[0]), sy = Math.round(topS[1] - 2);
      for (let i = -r - 1; i <= r + 1; i++) { plot(sx + i, sy, BLACK); plot(sx, sy + i, BLACK); }
      for (let i = -r; i <= r; i++) { plot(sx + i, sy, WHITE); plot(sx, sy + i, WHITE); }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return financier_cake_mono;
},
function(){
const french_toast_mono = (() => {
  // フレンチトースト　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const sc = 2.34;
  const ox = (x) => 80 + (x - 35) * sc;
  const oy = (y) => 78 + (y - 35) * sc;
  const topN = [ox(35), oy(13)];
  const topE = [ox(62), oy(27)];
  const topS = [ox(35), oy(42)];
  const topW = [ox(8),  oy(27)];
  const sideH = Math.round(16 * sc);

  function xyToUV(px, py) {
    const dx = px - topN[0];
    const dy = py - topN[1];
    const hw = 27 * sc;
    const hh = 14.5 * sc;
    return [(dx / hw + dy / hh) * 0.5, (dy / hh - dx / hw) * 0.5];
  }

  const base = new Uint8Array(S * S);

  // 1. Thick left-front bread wall (light porous eggy crumb)
  for (let x = Math.round(topW[0]); x <= Math.round(topS[0]); x++) {
    const f = (x - topW[0]) / (topS[0] - topW[0]);
    const yTop = Math.round(topW[1] + (topS[1] - topW[1]) * f);
    for (let d = 0; d <= sideH; d++) {
      const y = yTop + d;
      if (y < 0 || y >= S) continue;
      const idx = y * S + x;
      if (d <= 2 || d >= sideH - 2 || x <= topW[0] + 2) {
        base[idx] = 2;
      } else if (d <= 6 || d >= sideH - 6 || x <= topW[0] + 5) {
        base[idx] = bayer[y & 3][x & 3] < 7.8 ? 2 : 1; // toasted crust frame
      } else {
        const pore = Math.sin(x * 0.42 + d * 0.36) * Math.cos(x * 0.22 - d * 0.48);
        let dens = 2.0 + (d / sideH) * 1.6;
        if (pore < -0.52) dens += 4.2;
        else if (pore > 0.35) dens = 0.0;
        base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.0, 12.5) ? 2 : 1;
      }
    }
  }

  // 2. Thick right-front bread wall (shaded mid-dark crumb)
  for (let x = Math.round(topS[0]); x <= Math.round(topE[0]); x++) {
    const f = (x - topS[0]) / (topE[0] - topS[0]);
    const yTop = Math.round(topS[1] + (topE[1] - topS[1]) * f);
    for (let d = 0; d <= sideH; d++) {
      const y = yTop + d;
      if (y < 0 || y >= S) continue;
      const idx = y * S + x;
      if (d <= 2 || d >= sideH - 2 || x >= topE[0] - 2 || x <= topS[0] + 2) {
        base[idx] = 2;
      } else if (d <= 5 || d >= sideH - 6) {
        base[idx] = bayer[y & 3][x & 3] < 10.6 ? 2 : 1;
      } else {
        const pore = Math.sin(x * 0.38 - d * 0.34);
        let dens = 5.6 + (d / sideH) * 2.4;
        if (pore < -0.54) dens += 3.6;
        else if (pore > 0.55 && d < sideH - 10) dens -= 2.5;
        base[idx] = bayer[y & 3][x & 3] < clamp(dens, 1.5, 13.8) ? 2 : 1;
      }
    }
  }

  // 3. Top golden-toasted eggy surface
  for (let y = 16; y < 110; y++) {
    for (let x = 14; x < S - 14; x++) {
      const [u, v] = xyToUV(x, y);
      if (u < 0 || u > 1 || v < 0 || v > 1) continue;
      const eDist = Math.min(u, 1 - u, v, 1 - v);
      const idx = y * S + x;
      if (eDist < 0.036) {
        base[idx] = 2;
      } else if (eDist < 0.12) {
        base[idx] = bayer[y & 3][x & 3] < ((u > 0.8 || v > 0.8) ? 9.5 : 6.4) ? 2 : 1;
      } else {
        const sear = Math.sin(u * 8.0 + v * 4.5) * Math.cos(v * 6.5 - u * 4.0);
        let dens = sear > 0.42 ? 5.2 : sear > 0.02 ? 3.2 : sear < -0.5 ? 0.5 : 1.6;
        base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const melt = 0.5 + 0.5 * Math.sin(phase - Math.PI / 2);
    const dripShift = t / N;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // 4. Glossy dark-amber maple syrup puddle spreading over top face
    const pEdge = 0.40 + melt * 0.03;
    for (let y = 26; y <= 104; y++) {
      for (let x = 24; x <= S - 24; x++) {
        const [u, v] = xyToUV(x, y);
        if (u < 0.04 || u > 0.98 || v < 0.04 || v > 0.98) continue;
        const d = Math.hypot((u - 0.52) * 1.05, (v - 0.52) * 1.05);
        const lobe = 0.07 * Math.sin(Math.atan2(v - 0.5, u - 0.5) * 4.0 + 0.5);
        if (d > pEdge + lobe) continue;
        const idx = y * S + x;
        if (d > pEdge + lobe - 0.035) {
          data[idx] = BLACK;
        } else {
          let dens = d < 0.28 && u < 0.65 && v < 0.65 ? 8.2 : 10.6;
          if (Math.abs(d - (0.18 + 0.16 * ((dripShift * 2) % 1))) < 0.042 && u < 0.68) dens = 0.0;
          data[idx] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
        }
      }
    }

    // 3 thick glossy syrup drips trailing down front walls
    const drips = [
      { side: 'L', f: 0.66, len: (7.0 + melt * 3.0) * sc },
      { side: 'L', f: 0.88, len: (11.0 + melt * 2.5) * sc },
      { side: 'R', f: 0.20, len: (9.0 + melt * 3.0) * sc }
    ];
    for (const dr of drips) {
      const x0 = Math.round(dr.side === 'L' ? topW[0] + (topS[0] - topW[0]) * dr.f : topS[0] + (topE[0] - topS[0]) * dr.f);
      const y0 = Math.round(dr.side === 'L' ? topW[1] + (topS[1] - topW[1]) * dr.f : topS[1] + (topE[1] - topS[1]) * dr.f);
      const lenI = Math.round(dr.len);
      const glintK = (dripShift * 1.4 % 1) * (lenI + 2);
      for (let k = 0; k <= lenI; k++) {
        const w = k >= lenI - 5 ? 5 : 3.5;
        for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
          if (Math.abs(dx) > w) continue;
          const py = y0 + k, px = x0 + dx;
          if (px < 0 || px >= S || py < 0 || py >= S) continue;
          if (Math.abs(dx) > w - 1.5 || k >= lenI - 1) {
            data[py * S + px] = BLACK;
          } else if (dx === -1 && (Math.abs(k - glintK) < 3.0 || k === lenI - 3)) {
            data[py * S + px] = WHITE;
          } else {
            data[py * S + px] = bayer[py & 3][px & 3] < 9.5 ? BLACK : WHITE;
          }
        }
      }
    }

    // 5. Crisp snowy-white square butter pat sinking/melting slightly on top
    const bx = ox(35);
    const by = oy(24.5 + melt * 1.4);
    const bH = Math.round((5 - melt * 1.2) * sc);
    const bhw = 7.5 * sc, bhh = 4.2 * sc;
    for (let dy = -Math.ceil(bhh) - 2; dy <= Math.ceil(bhh) + bH + 2; dy++) {
      for (let dx = -Math.ceil(bhw) - 2; dx <= Math.ceil(bhw) + 2; dx++) {
        const bu = (dx / bhw + dy / bhh) * 0.5;
        const bv = (dy / bhh - dx / bhw) * 0.5;
        if (Math.abs(bu) <= 0.54 && Math.abs(bv) <= 0.54) {
          // Draw lower butter wall side
          const py = Math.round(by + dy + bH), px = Math.round(bx + dx);
          if (px >= 0 && px < S && py >= 0 && py < S) data[py * S + px] = BLACK;
        }
      }
    }
    for (let dy = -Math.ceil(bhh); dy <= Math.ceil(bhh); dy++) {
      for (let dx = -Math.ceil(bhw); dx <= Math.ceil(bhw); dx++) {
        const bu = (dx / bhw + dy / bhh) * 0.5;
        const bv = (dy / bhh - dx / bhw) * 0.5;
        if (Math.abs(bu) > 0.50 || Math.abs(bv) > 0.50) continue;
        for (let h = 1; h <= bH; h++) {
          const py = Math.round(by + dy + h), px = Math.round(bx + dx);
          if (Math.abs(bu) > 0.44 || Math.abs(bv) > 0.44 || h === bH) data[py * S + px] = BLACK;
          else data[py * S + px] = bayer[py & 3][px & 3] < (bu > 0 ? 4.2 : 1.5) ? BLACK : WHITE;
        }
      }
    }
    for (let dy = -Math.ceil(bhh); dy <= Math.ceil(bhh); dy++) {
      for (let dx = -Math.ceil(bhw); dx <= Math.ceil(bhw); dx++) {
        const bu = (dx / bhw + dy / bhh) * 0.5;
        const bv = (dy / bhh - dx / bhw) * 0.5;
        if (Math.abs(bu) > 0.50 || Math.abs(bv) > 0.50) continue;
        const py = Math.round(by + dy), px = Math.round(bx + dx);
        if (Math.abs(bu) > 0.43 || Math.abs(bv) > 0.43) data[py * S + px] = BLACK;
        else data[py * S + px] = (bu > 0.25 || bv > 0.25) ? (bayer[py & 3][px & 3] < 1.2 ? BLACK : WHITE) : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return french_toast_mono;
},
function(){
const creme_brulee_mono = (() => {
  // クレームブリュレ　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function hash(x, y) {
    const n = Math.sin(x * 89.3 + y * 241.9) * 43758.5453;
    return n - Math.floor(n);
  }

  const cx = 80;
  const sc = 2.40;
  const rimY = 66;
  const rx = 26.2 * sc;
  const ry = 13.8 * sc;
  const botY = Math.round(rimY + 27 * sc);
  const rxC = rx * 0.85;
  const ryC = ry * 0.84;

  const base = new Uint8Array(S * S);
  const caramelDens = new Float32Array(S * S); // > 0 means caramelized crust

  for (let y = 18; y < S - 14; y++) {
    for (let x = 10; x < S - 10; x++) {
      const idx = y * S + x;
      // 1. White fluted porcelain ramekin cup body
      if (y >= rimY && y <= botY) {
        const v = (y - rimY) / (botY - rimY);
        const hw = rx * (1.0 - 0.14 * Math.pow(v, 1.4));
        const u = (x - cx) / hw;
        if (Math.abs(u) <= 1.0) {
          const botArc = botY - 6.0 * sc + 6.0 * sc * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
          if (y <= botArc) {
            const ang = Math.asin(clamp(u, -1, 1));
            const rib = Math.sin(ang * 15.0);
            const frontRimArc = rimY + ry * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
            if (Math.abs(u) > 0.95 || y > botArc - 3.0) {
              base[idx] = 2;
            } else if (y >= frontRimArc && y <= frontRimArc + 3.2 * sc) {
              // Crisp white rolled porcelain lip band
              const dens = u > 0.45 ? 3.2 : 0.0;
              base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
            } else if (y > frontRimArc + 3.2 * sc && y <= frontRimArc + 4.4 * sc) {
              base[idx] = 2; // dark crease right under porcelain lip
            } else {
              let dens = u > 0.45 ? 5.6 : u > 0.12 ? 2.6 : 0.4;
              if (rib < -0.74) dens = 11.5; // crisp vertical porcelain fluting line
              else if (rib < -0.30) dens += 3.0;
              if (v > 0.85) dens += 3.2;
              base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.0, 14.0) ? 2 : 1;
            }
          }
        }
      }

      // 2. White ceramic rim oval ring
      const nx = (x - cx) / rx;
      const ny = (y - rimY) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0 && d > 0.71) {
        if (d > 0.92 || d < 0.75) base[idx] = 2;
        else {
          const dens = (nx > 0.45 || (ny < -0.25 && d < 0.82)) ? 2.8 : 0.0;
          base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }

      // 3. Brim-full glassy caramelized amber sugar crust
      const cnx = (x - cx) / rxC;
      const cny = (y - rimY) / ryC;
      const cd = cnx * cnx + cny * cny;
      if (cd <= 1.0) {
        if (cd > 0.90) {
          base[idx] = 2;
          caramelDens[idx] = 0;
        } else {
          const patch = Math.sin(cnx * 5.2 + 0.8) * Math.cos(cny * 4.8 - 0.5) + Math.sin((cnx - cny) * 3.4) * 0.5;
          let dens = 9.4;
          if (patch > 0.60) dens = 13.0;
          else if (patch > 0.20) dens = 11.0;
          else if (patch < -0.50) dens = 5.4;
          else if (patch < -0.10) dens = 7.4;
          if (hash(x, y) < 0.04) dens += 2.0;
          caramelDens[idx] = clamp(dens, 4.0, 14.0);
          base[idx] = 1;
        }
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) data[yi * S + xi] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sweep = -1.7 + (t / N) * 3.4;

    for (let i = 0; i < base.length; i++) {
      const cd = caramelDens[i];
      if (cd > 0) {
        const x = i % S, y = (i / S) | 0;
        const nx = (x - cx) / rxC;
        const ny = (y - rimY) / ryC;
        const diag = (nx * 0.72 + ny * 0.68) - sweep;
        let dens = cd;
        if (Math.abs(diag) < 0.14 || Math.abs(diag + 0.34) < 0.07) dens = 0.0;
        else if (Math.abs(diag) < 0.23) dens = Math.min(dens, 2.2);
        data[i] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      } else {
        const v = base[i];
        data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
      }
    }

    // Crisp sparkling star glint on glassy caramelized crust
    const spark = Math.pow(0.5 + 0.5 * Math.sin(phase * 2), 5);
    const r = Math.round(spark * 7.5);
    if (r >= 2) {
      const sx = cx - 16, sy = rimY - 7;
      for (let i = -r - 1; i <= r + 1; i++) { plot(sx + i, sy - 1, BLACK); plot(sx + i, sy + 1, BLACK); plot(sx - 1, sy + i, BLACK); plot(sx + 1, sy + i, BLACK); }
      for (let i = -r; i <= r; i++) { plot(sx + i, sy, WHITE); plot(sx, sy + i, WHITE); }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return creme_brulee_mono;
},
function(){
const affogato_bowl_mono = (() => {
  // アフォガート　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const cx = 80;
  const sc = 2.52;
  const oy = (y) => 80 + (y - 34.5) * sc;
  const rimY = oy(27);
  const rx = 25.0 * sc;
  const ry = 10.2 * sc;
  const botY = Math.round(oy(58));
  const rPoolX = rx * 0.90;
  const rPoolY = ry * 0.88;

  // Precompute foot ring & back rim & glass rim highlight band
  const staticFoot = new Uint8Array(S * S);
  for (let y = Math.round(oy(52)); y <= botY; y++) {
    const v = (y - oy(52)) / (6 * sc);
    const hw = (11.2 + v * 2.0) * sc;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botArc = botY - 2.0 * sc + 2.0 * sc * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > botArc) continue;
      if (Math.abs(u) > 0.90 || y > botArc - 2.6 || y < oy(52.4)) {
        staticFoot[y * S + x] = 2;
      } else {
        const dens = u < -0.35 ? 0.0 : u > 0.35 ? 7.5 : 2.5;
        staticFoot[y * S + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sink = 0.5 + 0.5 * Math.sin(phase - Math.PI / 2);

    data.fill(0);
    for (let i = 0; i < staticFoot.length; i++) {
      const v = staticFoot[i];
      if (v) data[i] = v === 2 ? BLACK : WHITE;
    }

    // Back clear glass rim behind scoop
    for (let y = Math.round(rimY - ry - 2); y <= Math.round(rimY + 4); y++) {
      for (let x = Math.round(cx - rx - 2); x <= Math.round(cx + rx + 2); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny < 0.16) {
          if (d > 0.91 || (d > 0.78 && d < 0.82)) data[y * S + x] = BLACK;
          else data[y * S + x] = (d > 0.82 || nx < -0.25) ? WHITE : (bayer[y & 3][x & 3] < 2.2 ? BLACK : WHITE);
        }
      }
    }

    // Glass bowl body filled with rich dark swirling espresso
    const liquidLevel = oy(33.5 - sink * 0.8);
    const bodyBot = Math.round(oy(53));
    for (let y = Math.round(rimY); y <= bodyBot; y++) {
      const v = (y - rimY) / (bodyBot - rimY);
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.05)));
      const hw = Math.max(10.0 * sc, rx * (0.35 + 0.65 * curve));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const idx = y * S + x;
        if (Math.abs(u) > 0.955 || y >= bodyBot - 2) {
          data[idx] = BLACK;
          continue;
        }
        // Thick clear curved glass base
        if (v > 0.85 && Math.abs(u) < 0.84) {
          data[idx] = bayer[y & 3][x & 3] < (u < 0 ? 1.5 : 4.2) ? BLACK : WHITE;
          continue;
        }
        if (y > liquidLevel && y >= rimY + 2) {
          const swirl = Math.sin(u * 5.0 + v * 4.5 + phase) * 0.5 + 0.5;
          let dens = v > 0.78 || Math.abs(u) > 0.86 ? 12.8 : (v < 0.45 && swirl > 0.58 ? 6.2 : 10.6);
          // Crisp vertical glass specular highlights inside left & right glass walls
          if ((u > -0.76 && u < -0.58 && v > 0.34 && v < 0.78) || (u > 0.68 && u < 0.80 && v > 0.38 && v < 0.68)) {
            dens = 0.0;
          }
          data[idx] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
        } else {
          data[idx] = bayer[y & 3][x & 3] < (u > 0.45 ? 4.5 : 0.8) ? BLACK : WHITE;
        }
      }
    }

    // Rippling espresso pool inside glass rim
    for (let y = Math.round(rimY - rPoolY + 2); y <= Math.round(rimY + rPoolY + 3); y++) {
      for (let x = Math.round(cx - rPoolX); x <= Math.round(cx + rPoolX); x++) {
        const nx = (x - cx) / rPoolX;
        const ny = (y - (rimY + 3)) / rPoolY;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const rip = Math.sin(Math.sqrt(d) * 14.0 - phase * 2.0 + sink * 1.4);
        let dens = 10.8;
        if (d > 0.88) dens = 13.5;
        else if (d > 0.66 && rip > 0.15) dens = 5.4;
        else if (rip > 0.45) dens = 3.6;
        else if (rip > 0.15) dens = 7.8;
        if (ny > 0.16 && nx < -0.15 && Math.abs(rip - 0.68) < 0.24) dens = 0.0;
        data[y * S + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      }
    }

    // Plump snowy-white vanilla ice cream scoop bobbing with dark espresso cascade
    const scoopY = oy(23.0 + sink * 2.0);
    const rxS = (14.5 + sink * 0.4) * sc;
    const ryS = (12.8 - sink * 0.5) * sc;
    for (let y = Math.round(scoopY - ryS - 2); y <= Math.round(scoopY + ryS + 4); y++) {
      for (let x = Math.round(cx - rxS - 2); x <= Math.round(cx + rxS + 2); x++) {
        const nx = (x - cx) / rxS;
        const ny = (y - scoopY) / ryS;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const poolEdge = oy(27 + 3.6) + 4.4 * sc * Math.sqrt(Math.max(0, 1 - nx * nx * 0.6));
        if (y > poolEdge) continue;
        if (d > 0.90) { data[y * S + x] = BLACK; continue; }

        let dens = 0.0;
        if (ny > 0.35 || nx > 0.52) dens = 3.8;
        else if (ny > 0.08 || nx > 0.28 || d > 0.80) dens = 1.6;

        // Glossy dark espresso cascade pouring neatly down 3 rounded lobes
        const lobe = -0.34
          + 0.42 * Math.exp(-Math.pow((nx + 0.48) / 0.22, 2))
          + 0.65 * Math.exp(-Math.pow((nx - 0.04) / 0.26, 2)) * (0.9 + 0.15 * sink)
          + 0.38 * Math.exp(-Math.pow((nx - 0.50) / 0.20, 2));
        if (ny < lobe - 0.14) {
          dens = 11.4;
          const hl1 = Math.hypot((nx + 0.30) * 1.15, (ny + 0.50) * 1.85);
          const hl2 = Math.hypot((nx + 0.08) * 1.9, (ny + 0.36) * 1.25);
          if (hl1 < 0.24 || hl2 < 0.14) dens = 0.0; // smooth curved liquid sheen
        } else if (ny < lobe - 0.01) {
          dens = 15.0; // bold ink contour of pouring espresso
        } else if (ny < lobe + 0.08 && nx > -0.8 && nx < 0.8) {
          dens = 4.6; // crema rim shadow
        }

        // Tiny vanilla bean flecks on clean white scoop
        if (ny > lobe + 0.15 && (
          Math.hypot(x - (cx - 15), y - (scoopY + 5)) < 1.8 ||
          Math.hypot(x - (cx + 15), y - (scoopY + 3)) < 1.8 ||
          Math.hypot(x - (cx + 5), y - (scoopY + 13)) < 1.8
        )) dens = 15.0;

        data[y * S + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      }
    }

    // Crisp continuous translucent front glass rim band
    for (let x = Math.round(cx - rx + 2); x <= Math.round(cx + rx - 2); x++) {
      const u = (x - cx) / rx;
      const frontRim = Math.round(rimY + ry * Math.sqrt(Math.max(0, 1 - u * u * 0.96)));
      data[(frontRim - 3) * S + x] = BLACK;
      data[(frontRim - 2) * S + x] = WHITE;
      data[(frontRim - 1) * S + x] = WHITE;
      data[frontRim * S + x] = WHITE;
      data[(frontRim + 1) * S + x] = BLACK;
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return affogato_bowl_mono;
},
function(){
const gelato_cone_mono = (() => {
  // 二段ジェラート　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function hash(x, y) {
    const n = Math.sin(x * 119.3 + y * 283.1) * 43758.5453;
    return n - Math.floor(n);
  }

  const cx = 80;
  const sc = 2.08;
  const oy = (y) => 80 + (y - 35.5) * sc;
  const coneTop = Math.round(oy(38));
  const coneBot = Math.round(oy(66));

  const base = new Uint8Array(S * S);

  // 1. Crisp tapered waffle cone with diagonal crisscross grid
  for (let y = coneTop; y <= coneBot; y++) {
    const v = (y - coneTop) / (coneBot - coneTop);
    const hw = 14.5 * sc * (1.0 - v * 0.90);
    for (let x = Math.round(cx - hw - 1); x <= Math.round(cx + hw + 1); x++) {
      const u = (x - cx) / Math.max(1.2, hw);
      if (Math.abs(u) > 1.0) continue;
      const idx = y * S + x;
      if (Math.abs(u) > 0.90 || y >= coneBot - 2) { base[idx] = 2; continue; }
      const g1 = Math.sin((x + y) / sc * 1.15);
      const g2 = Math.sin((x - y) / sc * 1.15);
      const isLine = g1 < -0.58 || g2 < -0.58;
      let dens;
      if (isLine) dens = u > 0.2 ? 13.5 : 10.2;
      else {
        dens = u > 0.42 ? 6.2 : u < -0.25 ? 1.0 : 3.2;
        if (g1 > 0.45 && g2 > 0.45 && u < 0.05) dens = 0.0;
      }
      if (y < coneTop + 6) dens += 3.5;
      base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.0, 14.5) ? 2 : 1;
    }
  }

  // Thick rolled waffle rim collar
  for (let y = coneTop - 5; y <= coneTop + 9; y++) {
    for (let x = Math.round(cx - 16.5 * sc); x <= Math.round(cx + 16.5 * sc); x++) {
      const u = (x - cx) / (16.5 * sc);
      if (Math.abs(u) > 1.0) continue;
      const arc = coneTop + 3.0 * sc * Math.sqrt(Math.max(0, 1 - u * u));
      const d = Math.abs(y - arc);
      if (d > 4.2) continue;
      if (d > 2.8 || Math.abs(u) > 0.94) base[y * S + x] = 2;
      else base[y * S + x] = bayer[y & 3][x & 3] < (y < arc ? 1.2 : 6.2) ? 2 : 1;
    }
  }

  // 2. Lower scoop: pale pistachio gelato with nut flecks & scalloped skirt
  const py0 = oy(31.5), rxP = 16.0 * sc, ryP = 12.6 * sc;
  for (let y = Math.round(py0 - ryP - 2); y <= Math.round(py0 + ryP + 2); y++) {
    for (let x = Math.round(cx - rxP - 2); x <= Math.round(cx + rxP + 2); x++) {
      const nx = (x - cx) / rxP;
      const ny = (y - py0) / ryP;
      const d = nx * nx + ny * ny;
      if (d > 1.0) continue;
      const rimArc = coneTop + 3.6 + 2.4 * sc * Math.sqrt(Math.max(0, 1 - nx * nx * 0.9));
      if (y > rimArc) continue;
      const idx = y * S + x;
      if (d > 0.91) { base[idx] = 2; continue; }
      let dens = 2.0 + Math.max(0, nx) * 4.2 + Math.max(0, ny) * 3.0;
      if (ny < -0.45) dens += 4.2; // cast shadow under upper berry scoop
      if (nx < -0.25 && ny > -0.28 && ny < 0.12) dens = 0.0;
      if (hash(Math.floor(x / 2), Math.floor(y / 2)) < 0.035 && d < 0.80) dens = 14.0; // crushed nut speck
      base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.0, 14.2) ? 2 : 1;
    }
  }
  for (let a = -3; a <= 3; a++) {
    const bx = cx + a * 4.5 * sc;
    const by = coneTop + 1.0 + (Math.abs(a) % 2) * 1.8;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const dd = dx * dx + dy * dy;
        if (dd > 22) continue;
        const xi = Math.round(bx + dx), yi = Math.round(by + dy);
        if (dd > 11 && dy > -1) base[yi * S + xi] = 2;
        else base[yi * S + xi] = bayer[yi & 3][xi & 3] < (dy > 1 ? 6.0 : a < 0 ? 0.6 : 2.8) ? 2 : 1;
      }
    }
  }

  // 3. Upper scoop: rich dark berry gelato (high contrast vs pale pistachio!)
  const by0 = oy(18.2), rxB = 14.5 * sc, ryB = 12.6 * sc;
  const berryMask = new Uint8Array(S * S);
  for (let y = Math.round(by0 - ryB - 2); y <= Math.round(by0 + ryB + 2); y++) {
    for (let x = Math.round(cx - rxB - 2); x <= Math.round(cx + rxB + 2); x++) {
      const nx = (x - cx) / rxB;
      const ny = (y - by0) / ryB;
      const d = nx * nx + ny * ny;
      if (d > 1.0) continue;
      const idx = y * S + x;
      if (d > 0.90) base[idx] = 2;
      else { berryMask[idx] = 1; base[idx] = 1; }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sheenShift = Math.sin(phase) * 0.12;

    for (let i = 0; i < base.length; i++) {
      if (berryMask[i]) {
        const x = i % S, y = (i / S) | 0;
        const nx = (x - cx) / rxB;
        const ny = (y - by0) / ryB;
        let dens = 8.4 + nx * 3.4 + ny * 3.2;
        if (nx < -0.15 && ny < -0.15) dens = 6.2;
        // Crisp curved white glossy highlight arc
        const hd = Math.hypot((nx + 0.36 - sheenShift) * 1.15, (ny + 0.42) * 1.45);
        if (hd < 0.22 && nx < -0.02) dens = 0.0;
        else if (hd < 0.32 && ny < -0.02) dens = 3.0;
        data[i] = bayer[y & 3][x & 3] < clamp(dens, 0.0, 14.2) ? BLACK : WHITE;
      } else {
        const v = base[i];
        data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
      }
    }

    // Thick glossy melting berry drip stretching smoothly from upper scoop
    const dripStretch = (3.0 + Math.pow(Math.sin((t / N) * Math.PI), 0.8) * 6.5) * sc;
    const dx0 = Math.round(cx - 5 * sc);
    const dy0 = Math.round(oy(27.5));
    const lenI = Math.round(dripStretch);
    for (let k = 0; k <= lenI; k++) {
      const isTip = k >= lenI - 5;
      const w = isTip ? 4.4 : 2.8;
      for (let ox2 = -5; ox2 <= 5; ox2++) {
        if (Math.abs(ox2) > w) continue;
        const px = dx0 + ox2, py = dy0 + k;
        if (Math.abs(ox2) > w - 1.4 || k >= lenI - 1) data[py * S + px] = BLACK;
        else if (ox2 === -1 && (isTip ? k === lenI - 3 : true)) data[py * S + px] = WHITE;
        else data[py * S + px] = bayer[py & 3][px & 3] < 9.5 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return gelato_cone_mono;
},
function(){
const cinnamon_roll_mono = (() => {
  // シナモンロール　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const cx = 80;
  const sc = 2.18;
  const oy = (y) => 82 + (y - 34) * sc;
  const topY = oy(38);
  const rx = 25.5 * sc;
  const ry = 15.0 * sc;
  const botY = Math.round(oy(61));

  const base = new Uint8Array(S * S);
  const glazeMask = new Uint8Array(S * S);

  for (let y = 30; y < S - 12; y++) {
    for (let x = 14; x < S - 14; x++) {
      const idx = y * S + x;
      // 1. Round plump golden-baked side wall
      if (y >= topY && y <= botY) {
        const v = (y - topY) / (botY - topY);
        const hw = rx * (1.0 - 0.08 * v * v);
        const u = (x - cx) / hw;
        if (Math.abs(u) <= 1.0) {
          const botArc = botY - 6.0 * sc + 6.0 * sc * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
          if (y <= botArc) {
            if (Math.abs(u) > 0.945 || y > botArc - 2.8) base[idx] = 2;
            else {
              const fold = Math.sin(u * 4.5);
              let dens = 4.0 + v * 3.8 + u * 2.8;
              if (fold < -0.72) dens += 4.5;
              else if (u < -0.25 && v < 0.45) dens -= 1.8;
              base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.8, 13.8) ? 2 : 1;
            }
          }
        }
      }

      // 2. Plump oval top face showcasing the bold dark cinnamon spiral
      const nx = (x - cx) / rx;
      const ny = (y - topY) / ry;
      const d = Math.hypot(nx, ny);
      if (d <= 1.0) {
        if (d > 0.94) base[idx] = 2;
        else {
          const ang = Math.atan2(ny, nx);
          const wave = Math.sin(d * 18.0 - ang);
          let dens;
          if (wave < -0.45) dens = wave < -0.76 ? 14.5 : 11.2; // crisp dark cinnamon-sugar swirl
          else if (wave < -0.18) dens = 6.8;
          else dens = 1.6 + (ny > 0.35 ? 2.0 : 0) + (nx > 0.5 ? 2.2 : 0);
          base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }

      // 3. Delicate organic pure-white icing glaze ribbons bordered with crisp ink edge
      if (d <= 0.98 && ny > -0.82 && nx > -0.88 && nx < 0.88) {
        const r1 = Math.abs((nx * 0.82 - ny * 0.56) + 0.34 - Math.sin(ny * 3.8) * 0.08);
        const r2 = Math.abs((nx * 0.82 - ny * 0.56) - 0.04 + Math.cos(ny * 3.5) * 0.07);
        const r3 = Math.abs((nx * 0.82 - ny * 0.56) - 0.40 - Math.sin(ny * 3.4) * 0.06);
        const minR = Math.min(r1, r2, r3);
        const thick = 0.088 + 0.02 * Math.sin(nx * 6.0 - ny * 5.0);
        if (minR < thick) {
          glazeMask[idx] = minR > thick - 0.024 ? 2 : 1;
        }
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) data[yi * S + xi] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const ooze = 0.5 + 0.5 * Math.sin(phase - Math.PI / 2);

    for (let i = 0; i < base.length; i++) {
      const g = glazeMask[i];
      if (g) {
        data[i] = g === 2 ? BLACK : WHITE;
      } else {
        const v = base[i];
        data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
      }
    }

    // 3 glossy white icing drips oozing gently down front flank
    const frontDrips = [
      { x: Math.round(cx - 12 * sc), baseLen: 6 * sc, phaseOff: 0.0 },
      { x: Math.round(cx + 1 * sc),  baseLen: 9 * sc, phaseOff: 1.5 },
      { x: Math.round(cx + 13 * sc), baseLen: 7 * sc, phaseOff: 3.1 }
    ];
    for (const fd of frontDrips) {
      const u = (fd.x - cx) / rx;
      const startY = Math.round(topY + ry * Math.sqrt(Math.max(0, 1 - u * u)) - 4);
      const len = Math.round(fd.baseLen + (0.5 + 0.5 * Math.sin(phase + fd.phaseOff)) * 5.5 + ooze * 1.0);
      for (let k = 0; k <= len; k++) {
        const isTip = k >= len - 5;
        const w = isTip ? 4.2 : 3.0;
        for (let dx = -5; dx <= 5; dx++) {
          if (Math.abs(dx) > w) continue;
          const py = startY + k, px = fd.x + dx;
          data[py * S + px] = (Math.abs(dx) > w - 1.3 || k >= len - 1) ? BLACK : WHITE;
        }
      }
    }

    // 2 delicate curling white steam wisps with dark ink halo rising above
    const strands = [
      { bx: cx - 18, by: topY - ry - 4, h: 36, off: 0.4, amp: 4.0 },
      { bx: cx + 18, by: topY - ry - 6, h: 32, off: 3.0, amp: 3.8 }
    ];
    for (const st of strands) {
      const lift = ((t + Math.round(st.off * 8)) % N) / N;
      const sy = st.by - Math.round(lift * 6);
      for (let k = 0; k < st.h; k++) {
        const u = k / st.h;
        if (u > 0.72 && ((k + Math.round(t / 2)) % 4 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 12) continue;
        const x = Math.round(st.bx + Math.sin(u * 4.5 - phase + st.off) * st.amp);
        if (data[y * S + x] !== 0) continue;
        const bw = u < 0.6 ? 2 : 1;
        for (let dx = -1; dx <= bw; dx++) {
          const px = x + dx;
          if (dx === -1 || dx === bw) {
            if (data[y * S + px] === 0 && (u < 0.70 || k % 2 === 0)) plot(px, y, BLACK);
          } else plot(px, y, WHITE);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cinnamon_roll_mono;
}
]);
