window.pixelBatch("2121-mono",[
function(){
const schoolbag_mono = (() => {
  // ランドセル　12fps・42コマ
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

  // Helper for rounded box signed distance
  function roundBox(x, y, cx, cy, hw, hh, r) {
    const qx = Math.abs(x - cx) - hw + r;
    const qy = Math.abs(y - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  // Static boxy body, side gusset, top handle, back shoulder strap
  const bodyBase = new Uint8Array(size * size);
  const coverBase = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      let val = 0;

      // Back curved shoulder strap looping on far right
      const dStrap = Math.hypot((x - 102) / 28, (y - 84) / 38);
      if (dStrap > 0.72 && dStrap < 1.0 && x > 98) {
        val = (dStrap < 0.79 || dStrap > 0.93) ? 2 : (bayer[y & 3][x & 3] < (x > 118 ? 10 : 6.5) ? 2 : 1);
      }

      // Small top carrying handle loop
      const dHandle = Math.hypot((x - 74) / 14, (y - 30) / 12);
      if (dHandle > 0.56 && dHandle < 1.0 && y < 34) {
        val = (dHandle < 0.68 || dHandle > 0.88) ? 2 : (y < 24 ? 1 : (bayer[y & 3][x & 3] < 7 ? 2 : 1));
      }

      // Boxy main body & thick right side gusset (machi)
      const dBox = roundBox(x, y, 72, 82, 46, 52, 13);
      if (dBox <= 0) {
        if (dBox > -2.8) val = 2;
        else if (x > 89) {
          // Thick right side gusset compartment
          const seam = Math.abs(x - 91) < 1.3;
          const beltLoop = y >= 72 && y <= 84 && x >= 94 && x <= 107;
          const dHook = Math.hypot(x - 100, y - 78);
          if (seam) val = 2;
          else if (beltLoop && (x === 94 || x === 107 || y === 72 || y === 84)) val = 2;
          else if (dHook < 4.5 && dHook > 2.2) val = 1; // small gold side hook ring
          else val = bayer[y & 3][x & 3] < (x > 106 ? 11.2 : 9.0) ? 2 : 1;
        } else {
          // Front lower body exposed beneath flap
          val = bayer[y & 3][x & 3] < (y > 120 ? 11.5 : 8.5) ? 2 : 1;
          // Gold bottom buckle slot strap peeking under flap
          if (x >= 48 && x <= 61 && y >= 106 && y <= 122) {
            val = (x < 50 || x > 59 || y < 108 || y > 120) ? 2 : (x < 55 ? 1 : (bayer[y & 3][x & 3] < 4 ? 2 : 1));
          }
        }
      }
      bodyBase[idx] = val;

      // Broad curved glossy red leather front flap cover (kabuse)
      const dFlap = roundBox(x, y, 60, 74, 34, 41, 14);
      if (dFlap <= 0 && y <= 113) {
        let cv = 0;
        if (dFlap > -2.8) cv = 2;
        else if (dFlap > -6.8 && (x % 5 < 2 || y % 5 < 2) && dFlap < -4.5) {
          // Delicate stitched leather border seam
          cv = 2;
        } else {
          const nx = (x - 26) / 68;
          const ny = (y - 33) / 80;
          // Glossy red randoseru leather halftone shading
          let dens = 5.4 + nx * 4.2 + ny * 3.0;
          // Crisp gleaming top arch bevel highlight
          if (ny < 0.14 && nx < 0.7) dens = 0.2;
          else if (nx > 0.08 && nx < 0.28 && ny < 0.55) dens = 1.6;
          // Subtle recessed diagonal leather sheen lines
          if (Math.abs(nx - 0.18) < 0.03 && ny > 0.22 && ny < 0.85) dens = 10.5;
          if (Math.abs(nx - 0.82) < 0.03 && ny > 0.22 && ny < 0.85) dens = 10.5;
          cv = bayer[y & 3][x & 3] < clamp(dens, 0, 14) ? 2 : 1;
        }
        coverBase[idx] = cv;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 42 + 42) % 42;
    const open = pulse(t, 4, 14, 16, 30);
    const sx = 1 + open * 0.06;
    const sy = 1 - open * 0.14;
    const anchorX = 68, anchorY = 34;

    for (let i = 0; i < bodyBase.length; i++) {
      const v = bodyBase[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Scaled front cover flap lifting slightly at bottom edge
    for (let y = 0; y < size; y++) {
      const srcY = Math.round((y - anchorY) / sy + anchorY);
      if (srcY < 0 || srcY >= size) continue;
      const srcRow = srcY * size;
      const dstRow = y * size;
      for (let x = 0; x < size; x++) {
        const srcX = Math.round((x - anchorX) / sx + anchorX);
        if (srcX < 0 || srcX >= size) continue;
        const cv = coverBase[srcRow + srcX];
        if (cv) data[dstRow + x] = cv === 2 ? BLACK : WHITE;
      }
    }

    // Swinging golden latch clasp attached near bottom edge of flap
    const cx = 54 - Math.round(open * 2);
    const cy = Math.round((107 - anchorY) * sy + anchorY);
    const swing = 0.28 * Math.sin((t - 7) * Math.PI / 9) * pulse(t, 6, 12, 28, 40);
    const cosA = Math.cos(swing), sinA = Math.sin(swing);
    for (let j = -10; j <= 10; j++) {
      for (let i = -9; i <= 9; i++) {
        const rx = cosA * i + sinA * j;
        const ry = -sinA * i + cosA * j;
        const d = Math.hypot(rx / 7.5, ry / 8.5);
        if (d <= 1.0) {
          if (d > 0.72) plot(cx + i, cy + j, BLACK);
          else if (rx < -1 && ry < 1) plot(cx + i, cy + j, WHITE);
          else if (Math.abs(rx) < 1.2 && ry > -1 && ry < 4) plot(cx + i, cy + j, BLACK);
          else plot(cx + i, cy + j, bayer[(cy + j) & 3][(cx + i) & 3] < 4 ? BLACK : WHITE);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return schoolbag_mono;
},
function(){
const boarderaser_mono = (() => {
  // 黒板消し　12fps・42コマ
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
  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  function polyDist(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return pointInPoly(px, py, pts) ? d : -d;
  }

  // Isometric chalkboard eraser vertices matching 16bit orientation
  const TL = [86, 36];
  const TR = [139, 66];
  const BR = [68, 107];
  const BL = [15, 77];

  const feltH = 21;
  const boardH = 9;

  // Static lower grey felt pad
  const feltBase = new Uint8Array(size * size);
  const feltSL = [BL, BR, [BR[0], BR[1] + feltH], [BL[0], BL[1] + feltH]];
  const feltSR = [BR, TR, [TR[0], TR[1] + feltH], [BR[0], BR[1] + feltH]];
  const feltAll = [TL, TR, [TR[0], TR[1] + feltH], [BR[0], BR[1] + feltH], [BL[0], BL[1] + feltH], BL];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const d = polyDist(x, y, feltAll);
      if (d < 0) continue;
      const idx = y * size + x;
      if (d < 2.8) { feltBase[idx] = 2; continue; }
      const dSL = polyDist(x, y, feltSL);
      const dSR = polyDist(x, y, feltSR);
      // Horizontal fuzzy felt fiber striations + subtle chalk dust marks
      const stripe = ((x + y * 3) % 5 === 0) ? 1.5 : 0;
      if (dSL >= 0 && dSL >= dSR) {
        if (dSL < 1.3) feltBase[idx] = 2;
        else {
          const dust = (y > 90 && x > 32 && x < 54) ? -2.2 : 0;
          feltBase[idx] = bayer[y & 3][x & 3] < clamp(5.8 + stripe + dust, 1, 13) ? 2 : 1;
        }
      } else if (dSR >= 0) {
        if (dSR < 1.3) feltBase[idx] = 2;
        else feltBase[idx] = bayer[y & 3][x & 3] < clamp(8.8 + stripe, 3, 14) ? 2 : 1;
      } else {
        feltBase[idx] = 1;
      }
    }
  }

  // Precompute upper orange wooden board + arched navy cloth grip strap
  const topBase = new Uint8Array(size * size);
  const topPoly = [
    [TL[0], TL[1] - boardH], [TR[0], TR[1] - boardH],
    [BR[0], BR[1] - boardH], [BL[0], BL[1] - boardH]
  ];
  const boardSL = [topPoly[3], topPoly[2], BR, BL];
  const boardSR = [topPoly[2], topPoly[1], TR, BR];
  const boardAll = [topPoly[0], topPoly[1], TR, BR, BL, topPoly[3]];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      let val = 0;

      const dB = polyDist(x, y, boardAll);
      if (dB >= 0) {
        if (dB < 2.6) val = 2;
        else if (polyDist(x, y, topPoly) >= 0) {
          // Light sunlit top orange board with faint diagonal grain
          const grain = Math.sin((x * 0.14 + y * 0.24)) > 0.7 ? 1.8 : 0;
          val = bayer[y & 3][x & 3] < (1.4 + grain) ? 2 : 1;
        } else if (polyDist(x, y, boardSL) >= 0) {
          val = bayer[y & 3][x & 3] < 4.5 ? 2 : 1;
        } else if (polyDist(x, y, boardSR) >= 0) {
          val = bayer[y & 3][x & 3] < 8.5 ? 2 : 1;
        }
      }

      // Cleaner curved cloth arch ribbon on top spanning cleanly across orange board
      const dxA = x - 77, dyA = y - 61;
      const eOut = Math.hypot(dxA / 24, dyA / 23);
      const eIn = Math.hypot(dxA / 14.5, (dyA - 4) / 14.5);
      if (eOut <= 1.0 && eIn >= 0.92 && y <= 71 && Math.abs(dxA + dyA * 0.15) < 25) {
        if (eOut > 0.87 || eIn < 1.08) val = 2;
        else {
          const weave = ((x + y) % 4 === 0) ? 1.8 : 0;
          const dens = (dxA < -4 ? 6.8 : 10.6) + weave;
          val = bayer[y & 3][x & 3] < clamp(dens, 2, 14) ? 2 : 1;
        }
      }

      topBase[idx] = val;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 42 + 42) % 42;
    const press = Math.round(7.0 * pulse(t, 5, 16, 20, 30));

    for (let i = 0; i < feltBase.length; i++) {
      const v = feltBase[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    for (let y = 0; y < size; y++) {
      const sy = y - press;
      if (sy < 0 || sy >= size) continue;
      const srcRow = sy * size;
      const dstRow = y * size;
      for (let x = 0; x < size; x++) {
        const tv = topBase[srcRow + x];
        if (tv) data[dstRow + x] = tv === 2 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return boarderaser_mono;
},
function(){
const inkstone_mono = (() => {
  // 硯　12fps・44コマ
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
  function roundBox(x, y, cx, cy, hw, hh, r) {
    const qx = Math.abs(x - cx) - hw + r;
    const qy = Math.abs(y - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  // 0 empty, 1 white, 2 black, 3 dark glossy ink pool
  const base = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const dOut = roundBox(x, y, 78, 79, 44, 61, 18);
      if (dOut > 0) continue;

      // Crisp hand-engraved black outer rim with slight underside stone thickness
      const rim = y > 125 ? 4.0 : 2.8;
      if (dOut > -rim) { base[idx] = 2; continue; }

      // Bottom beveled front wall edge of dark stone slab
      if (y > 128) {
        base[idx] = bayer[y & 3][x & 3] < (x < 78 ? 8.5 : 12.2) ? 2 : 1;
        continue;
      }

      const dIn = roundBox(x, y, 78, 74, 34, 51, 13);
      if (dIn > 0) {
        // Raised polished outer stone bezel wall
        const nx = (x - 78) / 44;
        const ny = (y - 74) / 58;
        let dens = 7.6 + nx * 3.8 + ny * 2.2;
        if (dIn < 2.2) dens = 13.5; // crisp dark inner basin lip
        // Crisp bright slate specular highlight rim on upper-left wall
        if (dOut > -7.2 && (x < 88 && y < 65)) dens = 1.0;
        if (dOut > -6.5 && x < 44 && y < 115) dens = 1.8;
        base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0, 14) ? 2 : 1;
        continue;
      }

      // Upper deep recessed oval ink well (umi)
      const wellE = Math.hypot((x - 78) / 28, (y - 52) / 21);
      if (wellE <= 1.0) {
        if (wellE > 0.90) {
          base[idx] = 2;
        } else if (y < 40) {
          // Sloped back inner stone wall descending into ink pool
          base[idx] = bayer[y & 3][x & 3] < 10.5 ? 2 : 1;
        } else {
          // Glossy sumi ink pool
          base[idx] = 3;
        }
        continue;
      }

      // Lower flat smooth grinding deck (oka)
      const ny = (y - 68) / 56;
      const nx = (x - 78) / 34;
      let dens = 7.8 + ny * 2.6 + nx * 2.4;
      // Sleek curved stone polish sheen sweeping across lower deck
      if (y > 106 && y < 114 && Math.abs(x - 78) < 26) dens = 2.6;
      // Delicate diagonal whetstone texture striations
      if ((x + y * 2) % 7 === 0) dens += 1.4;
      base[idx] = bayer[y & 3][x & 3] < clamp(dens, 1, 13) ? 2 : 1;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 44 + 44) % 44;
    const swell = pulse(t, 1, 18, 20, 39);

    for (let y = 0; y < size; y++) {
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[rowOff + x];
        if (!v) { data[rowOff + x] = 0; continue; }
        if (v !== 3) { data[rowOff + x] = v === 2 ? BLACK : WHITE; continue; }

        // Dark glossy ink with delicate shimmering concentric ripple curves
        const dx = x - 78;
        const rWave = Math.sin(dx * 0.22 + t * Math.PI / 11) * (1.2 + swell * 2.0);
        const crest1 = Math.abs((y - 53) - rWave) < 1.25 && Math.abs(dx) < 22;
        const crest2 = Math.abs((y - 46) - Math.sin(dx * 0.25 - t * 0.2) * 1.1) < 1.0 && Math.abs(dx) < 18 && swell > 0.35;
        const glint = Math.abs(dx - (t - 22) * 1.4) < 5 && Math.abs(y - 52) < 1.6;
        if (crest1 || crest2 || glint) {
          data[rowOff + x] = WHITE;
        } else {
          data[rowOff + x] = bayer[y & 3][x & 3] < 13.8 ? BLACK : WHITE;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return inkstone_mono;
},
function(){
const calligraphybrush_mono = (() => {
  // 毛筆　12fps・38コマ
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

  // Diagonal axis from top-right hanging cord (132, 24) to lower-left brush tip (26, 130)
  const cx = 78, cy = 78;
  const cosA = 0.7071, sinA = 0.7071;

  const handleBase = new Uint8Array(size * size);
  const tuftBase = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const dx = x - cx, dy = y - cy;
      const v = -cosA * dx + sinA * dy; // -65 top-right .. +65 bottom-left
      const u = sinA * dx + cosA * dy;  // perpendicular across thickness

      // Small black hanging cord loop joined snugly to top-right cap
      const dCord = Math.hypot((x - 130) / 8.0, (y - 26) / 8.0);
      if (dCord >= 0.56 && dCord <= 1.0 && (x > 124 || y < 32)) {
        handleBase[idx] = 2;
      }

      // Black end cap & bamboo shaft (v -67..+8)
      if (v >= -67 && v <= 8) {
        const hw = v > -9 ? 9.4 : (v < -59 ? 8.6 : 7.5);
        if (Math.abs(u) <= hw) {
          const edge = hw - Math.abs(u);
          const isCap = v < -57;
          const isFerrule = v > -9;
          const isNode = Math.abs(v + 34) < 1.4;
          if (edge < 2.6 || v < -64.5 || isNode) handleBase[idx] = 2;
          else if (isCap) {
            handleBase[idx] = bayer[y & 3][x & 3] < (u < -1.8 ? 6.5 : 13.5) ? 2 : 1;
          } else if (isFerrule) {
            // Pale ivory/silver collar joining shaft & tuft
            let dens = 2.0 + (u + 4.5) * 0.65;
            if (u < -2.4) dens = 0;
            handleBase[idx] = bayer[y & 3][x & 3] < clamp(dens, 0, 12) ? 2 : 1;
          } else {
            // Warm bamboo grain lines + crisp sunlit left ridge
            const grain = Math.sin(u * 1.25) > 0.70 ? 2.6 : 0;
            let dens = 2.8 + (u + 4.5) * 0.72 + grain;
            if (u < -2.2) dens = 0.2;
            handleBase[idx] = bayer[y & 3][x & 3] < clamp(dens, 0, 13) ? 2 : 1;
          }
        }
      }

      // Plump teardrop brush hair tuft (v 6..72)
      if (v >= 5 && v <= 72) {
        const t = (v - 5) / 67;
        const hw = 18.5 * Math.sin(Math.pow(t, 0.72) * Math.PI * 0.92) + (1 - t) * 8.8;
        if (Math.abs(u) <= hw) {
          const edge = hw - Math.abs(u);
          if (edge < 2.7 || v > 70.5) tuftBase[idx] = 2;
          else {
            // Crisp bristle hair lines graduating from pure white base to ink-black tip!
            const bristle = Math.sin((u / Math.max(1, hw)) * 18.0) > 0.62 ? 2.6 : 0;
            let dens;
            if (t < 0.44) {
              // Crisp white goat-hair upper tuft
              dens = 0.4 + Math.max(0, u / hw) * 2.5 + bristle * 0.6;
            } else {
              // Ink-soaked black tip gradient
              const ink = (t - 0.44) / 0.56;
              dens = 2.5 + ink * 14.5 + Math.max(0, u / hw) * 2.0 + bristle;
            }
            tuftBase[idx] = bayer[y & 3][x & 3] < clamp(dens, 0, 15) ? 2 : 1;
          }
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 38 + 38) % 38;
    const dab = pulse(t, 3, 14, 19, 31);
    const press = Math.round(5.0 * dab);
    data.fill(0);

    // Draw shifted handle
    for (let y = 0; y < size; y++) {
      const sy = y - press;
      if (sy < 0 || sy >= size) continue;
      const srcRow = sy * size;
      const dstRow = y * size;
      for (let x = 0; x < size; x++) {
        const v = handleBase[srcRow + x];
        if (v) data[dstRow + x] = v === 2 ? BLACK : WHITE;
      }
    }

    // Draw bending ink-dipped tuft flexing gracefully leftward as it dabs
    for (let y = 0; y < size; y++) {
      const sy = y - press;
      if (sy < 0 || sy >= size) continue;
      const flexX = Math.max(0, sy - 86) * 0.24 * dab;
      const srcRow = sy * size;
      const dstRow = y * size;
      for (let x = 0; x < size; x++) {
        const sx = Math.round(x + flexX);
        if (sx < 0 || sx >= size) continue;
        const tv = tuftBase[srcRow + sx];
        if (tv) data[dstRow + x] = tv === 2 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return calligraphybrush_mono;
},
function(){
const easel_mono = (() => {
  // イーゼル　12fps・46コマ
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

  const base = new Uint8Array(size * size);

  function woodTone(u, v) {
    const grain = Math.sin(u * 1.1 + Math.sin(v * 0.14) * 1.2) > 0.68 ? 2.4 : 0;
    return clamp(2.8 + u * 0.6 + grain, 0.5, 11.5);
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      let val = 0;

      // Central rear support leg (narrower behind front frame)
      if (y >= 92 && y <= 136 && Math.abs(x - 78) <= 6.2) {
        val = Math.abs(x - 78) > 3.8 || y > 133 ? 2 : (bayer[y & 3][x & 3] < woodTone(x - 78 + 3, y) + 2.8 ? 2 : 1);
      }

      // Tall central vertical mast column (y 18..100)
      if (y >= 17 && y <= 98 && Math.abs(x - 78) <= 7.0) {
        if (Math.abs(x - 78) > 4.4 || y < 20) val = 2;
        else val = bayer[y & 3][x & 3] < woodTone(x - 78, y) ? 2 : 1;
      }

      // Top horizontal wooden header bar
      if (x >= 50 && x <= 106 && y >= 28 && y <= 40) {
        if (x < 53 || x > 103 || y < 31 || y > 37) val = 2;
        else val = bayer[y & 3][x & 3] < (y < 34 ? 1.2 : 5.5) ? 2 : 1;
      }

      // Splayed left & right front A-frame wooden legs
      const dLegL = distSeg(x, y, 54, 34, 33, 137);
      const dLegR = distSeg(x, y, 102, 34, 123, 137);
      if (dLegL <= 7.0 && y >= 31 && y <= 139) {
        if (dLegL > 4.4 || y > 136) val = 2;
        else val = bayer[y & 3][x & 3] < woodTone((x - (54 - (y - 34) * 0.2)), y) ? 2 : 1;
      }
      if (dLegR <= 7.0 && y >= 31 && y <= 139) {
        if (dLegR > 4.4 || y > 136) val = 2;
        else val = bayer[y & 3][x & 3] < woodTone((x - (102 + (y - 34) * 0.2)) + 2.5, y) ? 2 : 1;
      }

      // Wide horizontal canvas shelf ledge across middle (x 26..130, y 92..106)
      if (x >= 26 && x <= 130 && y >= 92 && y <= 106) {
        if (x < 29 || x > 127 || y < 95 || y > 103) val = 2;
        else {
          const dens = y < 99 ? 1.0 : 6.8;
          val = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }

      base[idx] = val;
    }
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
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE);
      plot(cx, cy + i, WHITE);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 46 + 46) % 46;
    const slide = pulse(t, 4, 18, 26, 39);
    const cy = 39 + Math.round(28 * slide);

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Sliding wooden top clamp block with silver wing-knob screw
    for (let y = cy - 7; y <= cy + 7; y++) {
      for (let x = 60; x <= 96; x++) {
        const edge = x < 63 || x > 93 || y < cy - 4 || y > cy + 4;
        if (edge) plot(x, y, BLACK);
        else {
          // Metallic screw head center
          const dScrew = Math.hypot(x - 78, y - cy);
          if (dScrew < 4.5) {
            plot(x, y, dScrew > 2.8 ? BLACK : (x < 78 ? WHITE : BLACK));
          } else {
            plot(x, y, bayer[y & 3][x & 3] < (y < cy ? 1.5 : 6.0) ? BLACK : WHITE);
          }
        }
      }
    }

    if (t >= 15 && t <= 22) {
      sparkle(78, cy - 2, t === 18 ? 6 : 3);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return easel_mono;
},
function(){
const paletteknife_mono = (() => {
  // ペインティングナイフ　12fps・36コマ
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
  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  function polyDist(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return pointInPoly(px, py, pts) ? d : -d;
  }

  // Stepped handle + cranked neck (static)
  const handleBase = new Uint8Array(size * size);
  // Flexible diamond-shaped steel trowel blade (animated)
  const bladeBase = new Uint8Array(size * size);
  const bladePoly = [[79, 64], [91, 47], [134, 21], [111, 61], [92, 74]];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      let hv = 0;

      // Tapered turned reddish-brown wooden handle (lower-left)
      const dH = distSeg(x, y, 25, 130, 62, 95);
      const tH = clamp(((x - 25) * 37 + (y - 130) * -35) / (37 * 37 + 35 * 35), 0, 1);
      const hw = 10.5 - tH * 2.8;
      if (dH <= hw) {
        if (dH > hw - 2.6) hv = 2;
        else {
          const perp = (x - 25) * 0.68 + (y - 130) * 0.73;
          const grain = Math.sin(perp * 1.1) > 0.68 ? 2.4 : 0;
          let dens = 4.6 + perp * 0.55 + grain;
          if (perp < -2.2) dens = 1.0;
          hv = bayer[y & 3][x & 3] < clamp(dens, 0, 14) ? 2 : 1;
        }
      }

      // Brass ferrule ring collar
      const dFer = distSeg(x, y, 60, 96, 67, 89);
      if (dFer <= 7.2) {
        hv = dFer > 4.6 ? 2 : (((x - 63) + (y - 93) < -1) ? 1 : (bayer[y & 3][x & 3] < 6 ? 2 : 1));
      }

      // Slender stepped/cranked steel neck leading to blade base
      const dN1 = distSeg(x, y, 66, 90, 77, 79);
      const dN2 = distSeg(x, y, 77, 79, 86, 68);
      const dN = Math.min(dN1, dN2);
      if (dN <= 4.4) {
        hv = dN > 2.2 ? 2 : 1;
      }
      handleBase[idx] = hv;

      // Elongated diamond-shaped thin silver steel blade
      const dB = polyDist(x, y, bladePoly);
      if (dB >= 0) {
        if (dB < 2.6) bladeBase[idx] = 2;
        else {
          // Spine line from neck (85,68) to tip (134,21)
          const dSpine = ((x - 85) * -47 - (y - 68) * 49) / 68;
          if (Math.abs(dSpine) < 0.7) bladeBase[idx] = 2;
          else if (dSpine < 0) {
            // Upper-left sunlit steel plane
            bladeBase[idx] = bayer[y & 3][x & 3] < 0.6 ? 2 : 1;
          } else {
            // Lower-right cool shaded bevel plane
            const dens = 2.8 + dSpine * 0.25;
            bladeBase[idx] = bayer[y & 3][x & 3] < clamp(dens, 1, 9) ? 2 : 1;
          }
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const px0 = 83, py0 = 70;

  return function(frame = 0) {
    const t = ((frame | 0) % 36 + 36) % 36;
    const flex = pulse(t, 2, 13, 16, 28);
    const angle = 0.14 * flex;
    const c = Math.cos(angle), s = Math.sin(angle);

    for (let i = 0; i < handleBase.length; i++) {
      const v = handleBase[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Glint traveling out toward tip of blade
    const glintT = (t > 3 && t < 18) ? (t - 4) / 14 : -1;
    const gx = 86 + glintT * 46;
    const gy = 66 - glintT * 42;

    for (let y = 0; y < size; y++) {
      const dy = y - py0;
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const dx = x - px0;
        const sx = Math.round(c * dx + s * dy + px0);
        const sy = Math.round(-s * dx + c * dy + py0);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        let bv = bladeBase[sy * size + sx];
        if (!bv) continue;
        if (glintT >= 0 && Math.hypot(sx - gx, sy - gy) < 7.5 && bv === 1) bv = 1;
        else if (glintT >= 0 && Math.hypot(sx - gx, sy - gy) < 5.0) bv = 1;
        data[rowOff + x] = bv === 2 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return paletteknife_mono;
},
function(){
const sketchbook_mono = (() => {
  // スケッチブック　12fps・52コマ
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

  // Landscape spiral-bound sketchbook base
  const base = new Uint8Array(size * size);
  const rings = [34, 52, 70, 88, 106, 124];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      let val = 0;

      // Thick orange backing cardboard cover extending around edges
      if (x >= 16 && x <= 140 && y >= 32 && y <= 136) {
        const corner = Math.abs(x - 78) > 58 && y > 132;
        if (!corner) {
          if (x < 19 || x > 137 || y < 35 || y > 133) val = 2;
          else if (x >= 23 && x <= 133 && y >= 36 && y <= 118) {
            // Crisp white drawing paper top sheet
            if (x < 25 || x > 131 || y > 116) val = 2;
            else {
              // Very subtle paper tooth texture near bottom rim
              val = (y > 110 && bayer[y & 3][x & 3] < 2.2) ? 2 : 1;
            }
          } else if (y > 118 && y <= 127 && x >= 23 && x <= 133) {
            // Stacked paper sheet thickness lines below front page
            val = (y % 3 === 0 || x < 25 || x > 131) ? 2 : 1;
          } else {
            // Orange thick backing rim (mid-tone woodcut hatching)
            const dens = y > 127 ? 6.5 : 5.2;
            val = bayer[y & 3][x & 3] < dens ? 2 : 1;
          }
        }
      }

      // Punched round binding holes & silver twin-wire spiral rings along top edge
      for (let r = 0; r < rings.length; r++) {
        const rx = rings[r];
        const dHole = Math.hypot(x - rx, y - 44);
        if (dHole <= 4.2) val = dHole > 2.6 ? 2 : 2;
        // Metal loop wrapping over top spine
        if (Math.abs(x - rx) <= 4.0 && y >= 21 && y <= 45) {
          const isLoopEdge = Math.abs(x - rx) > 1.9 || y < 23;
          if (isLoopEdge) val = 2;
          else val = x < rx ? 1 : (bayer[y & 3][x & 3] < 6 ? 2 : 1);
        }
      }

      base[idx] = val;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 52 + 52) % 52;
    const turn = pulse(t, 5, 21, 25, 43);

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Generous bottom-right page corner curling up and back
    if (turn > 0.02) {
      const s = 44 * turn;
      const cx = 132, cy = 117;
      for (let j = 0; j <= Math.ceil(s); j++) {
        for (let i = 0; i <= Math.ceil(s - j); i++) {
          const px = cx - i;
          const py = cy - j;
          // Revealed next paper sheet underneath with soft shadow edge
          const dDiag = (i + j) - s;
          if (Math.abs(dDiag) < 2.2) plot(px, py, BLACK);
          else plot(px, py, bayer[py & 3][px & 3] < (3.8 + dDiag * -0.15) ? BLACK : WHITE);
        }
      }
      // Curled back-side triangular flap folding upward-left
      for (let j = 0; j <= Math.ceil(s); j++) {
        for (let i = 0; i <= Math.ceil(s - j); i++) {
          const px = cx - Math.round(s) + i;
          const py = cy - Math.round(s) + j;
          const isEdge = i < 2 || j < 2 || Math.abs((i + j) - s) < 2.2;
          if (isEdge) plot(px, py, BLACK);
          else plot(px, py, bayer[py & 3][px & 3] < (1.4 + (i + j) * 0.08) ? BLACK : WHITE);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sketchbook_mono;
},
function(){
const stampinkpad_mono = (() => {
  // スタンプ台　12fps・48コマ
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
  function roundBox(x, y, cx, cy, hw, hh, r) {
    const qx = Math.abs(x - cx) - hw + r;
    const qy = Math.abs(y - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  // Lower navy tray housing velvety vermilion-red ink pad
  const baseTray = new Uint8Array(size * size);
  // Inner concave lid face (open)
  const lidIn = new Uint8Array(size * size);
  // Outer glossy navy lid face (closed)
  const lidOut = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;

      // Base case (y 76..134)
      const dTray = roundBox(x, y, 78, 106, 61, 28, 10);
      if (dTray <= 0) {
        const dRim = roundBox(x, y, 78, 101, 52, 18, 6);
        if (dTray > -2.8) baseTray[idx] = 2;
        else if (y > 119) {
          // Front navy plastic case wall with center latch dimple
          const latch = Math.abs(x - 78) < 12 && y >= 122 && y <= 128;
          if (latch) baseTray[idx] = 1;
          else baseTray[idx] = bayer[y & 3][x & 3] < (y > 125 ? 11.5 : 8.2) ? 2 : 1;
        } else if (dRim <= 0) {
          // Thick vermilion-red ink-soaked cushion pad!
          if (dRim > -2.4) baseTray[idx] = 2;
          else {
            const nx = (x - 78) / 50;
            const ny = (y - 101) / 16;
            // Velvety fine halftone stipple with soft pillow highlight
            let dens = 7.6 + nx * 2.8 + ny * 3.0;
            if (nx < -0.2 && ny < -0.3) dens = 2.8;
            baseTray[idx] = bayer[y & 3][x & 3] < clamp(dens, 1, 14) ? 2 : 1;
          }
        } else {
          // Pale upper bezel lip around ink pad
          baseTray[idx] = bayer[y & 3][x & 3] < 4.5 ? 2 : 1;
        }
      }

      // Open lid inner face (centered around y=48 relative to hinge y=76)
      const dLid = roundBox(x, y, 78, 49, 61, 27, 10);
      if (dLid <= 0) {
        const dWell = roundBox(x, y, 78, 49, 51, 18, 6);
        if (dLid > -2.8) lidIn[idx] = 2;
        else if (dWell <= 0) {
          if (dWell > -2.2) lidIn[idx] = 2;
          else {
            // Subtle diagonal brushed interior recess
            const band = Math.abs((x - 70) + (y - 48) * 1.1) < 12 ? -2.0 : 0;
            lidIn[idx] = bayer[y & 3][x & 3] < clamp(6.0 + band, 1, 11) ? 2 : 1;
          }
        } else {
          lidIn[idx] = bayer[y & 3][x & 3] < (y < 32 ? 1.5 : 5.5) ? 2 : 1;
        }
      }

      // Closed lid outer cover face (flipped across hinge)
      if (dLid <= 0) {
        const dPanel = roundBox(x, y, 78, 49, 50, 17, 5);
        if (dLid > -2.8) lidOut[idx] = 2;
        else if (dPanel <= 0) {
          if (dPanel > -1.8) lidOut[idx] = 2;
          else {
            const streak = Math.abs((x - 62) + (y - 49) * 1.3) < 8 ? 1.5 : 9.2;
            lidOut[idx] = bayer[y & 3][x & 3] < streak ? 2 : 1;
          }
        } else {
          lidOut[idx] = bayer[y & 3][x & 3] < 10.5 ? 2 : 1;
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const hingeY = 76;

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const angle = Math.PI * pulse(t, 4, 20, 24, 41);
    const scale = Math.cos(angle);
    const dy = -Math.round(14 * Math.min(1, 1 - scale));
    data.fill(0);

    // Base tray shifted slightly upward as lid folds closed
    for (let y = 0; y < size; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= size) continue;
      const srcRow = sy * size;
      const dstRow = y * size;
      for (let x = 0; x < size; x++) {
        const v = baseTray[srcRow + x];
        if (v) data[dstRow + x] = v === 2 ? BLACK : WHITE;
      }
    }

    // Hinged lid opening/closing with foreshortened perspective
    const srcLid = scale >= 0 ? lidIn : lidOut;
    const absS = Math.max(0.14, Math.abs(scale));
    const dir = scale >= 0 ? -1 : 1;
    for (let y = 0; y < size; y++) {
      const distFromHinge = (y - (hingeY + dy)) * dir;
      if (distFromHinge < 0) continue;
      const origY = Math.round(hingeY - distFromHinge / absS);
      if (origY < 0 || origY >= size) continue;
      const srcRow = origY * size;
      const dstRow = y * size;
      for (let x = 0; x < size; x++) {
        const lv = srcLid[srcRow + x];
        if (lv) data[dstRow + x] = lv === 2 ? BLACK : WHITE;
      }
    }

    // Two bright metallic hinge barrels along seam
    for (const hx of [42, 114]) {
      for (let j = -4; j <= 4; j++) {
        for (let i = -9; i <= 9; i++) {
          const py = hingeY + dy + j, px = hx + i;
          if (py >= 0 && py < size && px >= 0 && px < size) {
            data[py * size + px] = (Math.abs(j) === 4 || Math.abs(i) === 9) ? BLACK : (j < 0 ? WHITE : BLACK);
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return stampinkpad_mono;
},
function(){
const filingbinder_mono = (() => {
  // リングファイル　12fps・42コマ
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

  // Static open thick green ring binder cover
  const coverBase = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      if (x < 16 || x > 140 || y < 28 || y > 128) continue;
      if (Math.abs(x - 78) > 59 && (y < 31 || y > 125)) continue;
      if (x < 19 || x > 137 || y < 31 || y > 125) { coverBase[idx] = 2; continue; }

      // Center darker spine valley & metallic rivet plate
      if (x >= 68 && x <= 88) {
        if (x < 71 || x > 85) coverBase[idx] = 2;
        else if (x >= 73 && x <= 83 && y >= 40 && y <= 116) {
          if (x === 73 || x === 83 || y === 40 || y === 116) coverBase[idx] = 2;
          else coverBase[idx] = bayer[y & 3][x & 3] < (x < 77 ? 1.8 : 7.5) ? 2 : 1;
        } else {
          coverBase[idx] = bayer[y & 3][x & 3] < 10.5 ? 2 : 1;
        }
        continue;
      }

      // Left pocket outline trim inside cover
      if (x >= 26 && x <= 60 && y >= 40 && y <= 116 && (x === 26 || x === 60 || y === 40 || y === 116)) {
        coverBase[idx] = 2;
        continue;
      }

      // Green pebbled binder cover halftone
      const pebble = ((x + y * 2) % 6 === 0) ? 1.2 : 0;
      const dens = (x > 88 ? 6.6 : 4.8) + (y > 112 ? 1.8 : 0) + pebble;
      coverBase[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function drawRingHalf(cx, cy, side, openAng) {
    const c = Math.cos(openAng), s = Math.sin(openAng);
    for (let j = -16; j <= 16; j++) {
      for (let i = -24; i <= 24; i++) {
        const rx = c * i + s * j;
        const ry = -s * i + c * j;
        // Curved D-ring arc
        const eOut = Math.hypot(rx / 18, ry / 13);
        const eIn = Math.hypot(rx / 12, ry / 7.5);
        if (eOut <= 1.0 && eIn >= 0.92 && (side < 0 ? rx <= 2 : rx >= -2)) {
          const isEdge = eOut > 0.87 || eIn < 1.08;
          if (isEdge) plot(cx + i, cy + j, BLACK);
          else plot(cx + i, cy + j, ry < -2 ? WHITE : (bayer[(cy + j) & 3][(cx + i) & 3] < 6 ? BLACK : WHITE));
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 42 + 42) % 42;
    const release = pulse(t, 5, 12, 23, 32);
    const gap = Math.round(9 * release);
    const up = pulse(t, 11, 18, 21, 28);

    for (let i = 0; i < coverBase.length; i++) {
      const v = coverBase[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // White punched paper sheet stacked on right side, lifting gently when rings open
    const px0 = 86;
    const px1 = 132 - Math.round(6 * up);
    const py0 = 39 - Math.round(4 * up);
    const py1 = 117 - Math.round(4 * up);
    for (let y = py0; y <= py1; y++) {
      for (let x = px0; x <= px1; x++) {
        // Two crisp round binder punch holes
        const h1 = Math.hypot(x - 95, y - (60 - Math.round(4 * up)));
        const h2 = Math.hypot(x - 95, y - (96 - Math.round(4 * up)));
        if (h1 < 4.5 || h2 < 4.5) {
          plot(x, y, h1 > 2.8 && h2 > 2.8 ? BLACK : BLACK);
          continue;
        }
        const isEdge = x < px0 + 2 || x > px1 - 2 || y < py0 + 2 || y > py1 - 2;
        if (isEdge) plot(x, y, BLACK);
        else plot(x, y, (y > py1 - 6 && bayer[y & 3][x & 3] < 4) ? BLACK : WHITE);
      }
    }

    // Two silver arch binder ring pairs snapping open symmetrically
    for (const ry of [60, 96]) {
      drawRingHalf(78 - gap, ry, -1, -0.45 * release);
      drawRingHalf(78 + gap, ry, 1, 0.45 * release);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return filingbinder_mono;
},
function(){
const postcard_mono = (() => {
  // はがき　12fps・48コマ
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

  // Landscape cream postal postcard (no text!)
  const base = new Uint8Array(size * size);

  for (let y = 34; y <= 122; y++) {
    for (let x = 15; x <= 141; x++) {
      const idx = y * size + x;
      // Rounded corners
      if ((x < 19 || x > 137) && (y < 38 || y > 118)) continue;
      if (x < 18 || x > 138 || y < 37 || y > 119) { base[idx] = 2; continue; }
      // Bottom paper thickness drop bevel
      if (y > 115) {
        base[idx] = bayer[y & 3][x & 3] < 6.0 ? 2 : 1;
        continue;
      }

      // Vertical divider rule between left message area & right address area
      if (Math.abs(x - 78) < 1.2 && y >= 47 && y <= 108) { base[idx] = 2; continue; }

      // Perforated printed stamp frame in upper-right corner (no text)
      if (x >= 106 && x <= 130 && y >= 44 && y <= 69) {
        const onEdge = x < 109 || x > 127 || y < 47 || y > 66;
        if (onEdge) {
          // Perforated dashed postage stamp edge
          base[idx] = ((x + y) % 4 < 2) ? 2 : 1;
        } else {
          // Stylized minimal flower/seal emblem inside stamp frame
          const d = Math.hypot(x - 118, y - 56.5);
          if (d < 5.5 && d > 2.8) base[idx] = 1;
          else base[idx] = bayer[y & 3][x & 3] < 8.5 ? 2 : 1;
        }
        continue;
      }

      // Horizontal address guide lines (lower right, no text)
      if (x >= 87 && x <= 130 && (y === 82 || y === 93 || y === 104)) {
        base[idx] = bayer[y & 3][x & 3] < 9.0 ? 2 : 1;
        continue;
      }

      // Subtle warm parchment shading around edges
      const edgeFade = Math.max(0, 1 - Math.min(x - 18, 138 - x, y - 37, 115 - y) / 14);
      base[idx] = bayer[y & 3][x & 3] < (edgeFade * 2.0) ? 2 : 1;
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const phase = Math.PI * t / 24;
    data.fill(0);

    for (let x = 14; x <= 142; x++) {
      const lx = x - 78;
      const curl = Math.round(Math.sin(phase - lx / 28) * (lx * lx) / 380);
      for (let y = 33; y <= 123; y++) {
        const v = base[y * size + x];
        if (!v) continue;
        const ty = y + curl;
        if (ty >= 1 && ty < size - 1) {
          data[ty * size + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return postcard_mono;
}
]);
