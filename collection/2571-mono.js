window.pixelBatch("2571-mono",[
function(){
const ancientgear_mono = (() => {
  // 古代の歯車　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3 rune glyph (glows white during pause!)
  const base = new Uint8Array(size * size);
  const cx = 78, cy = 78;

  for (let y = 14; y < 142; y++) {
    for (let x = 14; x < 142; x++) {
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx);

      // 8 sturdy tapered ancient bronze gear teeth
      const sector = ((a + Math.PI) / (Math.PI * 2)) * 8;
      const f = sector - Math.floor(sector); // 0..1
      const toothWidth = Math.abs(f - 0.5);
      const outerR = toothWidth < 0.24 ? 61.5 : (toothWidth < 0.30 ? 50 + (0.30 - toothWidth) / 0.06 * 11.5 : 49.5);

      if (r > outerR) continue;
      // Central axle hole cutout
      if (r < 12.5) continue;
      // 4 cutout openings between spokes
      const s4 = Math.abs((((a + Math.PI / 4) / (Math.PI / 2)) % 1 + 1) % 1 - 0.5);
      const inOpening = r > 22 && r < 34.5 && s4 > 0.14;
      if (inOpening) continue;

      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];

      // Outer, inner cutout, and axle outlines
      const winEdge = (r > 22 && r < 34.5 && s4 > 0.105 && s4 <= 0.14) ||
                      (s4 > 0.105 && ((r > 20 && r <= 23.8) || (r >= 32.8 && r < 36.2)));
      if (outerR - r < 2.8 || (toothWidth >= 0.235 && toothWidth <= 0.31 && r > 47.5 && r < outerR - 0.5 && toothWidth > 0.25 && toothWidth < 0.295) ||
          r < 15.2 || winEdge) {
        base[idx] = 2;
        continue;
      }

      // Ancient glowing cyan rune track inlaid around outer ring (r = 38.5..44)
      if (r >= 39.2 && r <= 43.2) {
        const dash = ((a + Math.PI) / (Math.PI * 2)) * 16;
        const df = dash - Math.floor(dash);
        if (df > 0.18 && df < 0.82 && Math.abs(r - 41.2) < 1.35) {
          base[idx] = 3;
          continue;
        }
        // Subtle engraved dark groove framing rune circle
        if (Math.abs(r - 39.2) < 0.8 || Math.abs(r - 43.2) < 0.8) { base[idx] = 2; continue; }
      }

      // Rivet dots on teeth ring
      if (r > 47 && r < 52 && Math.abs(f - 0.5) < 0.08 && Math.hypot(r - 49.5, (f - 0.5) * 48) < 2.6) {
        base[idx] = Math.hypot(r - 49.5, (f - 0.5) * 48) < 1.2 ? 1 : 2;
        continue;
      }

      // Aged bronze engraved radial bevel shading (lit top-left, shaded bottom-right)
      const lx = dx / 61, ly = dy / 61;
      let dens = 4.6 + lx * 3.8 + ly * 3.8;
      if (r < 22 && r > 15) dens += 1.2;
      if (r > 49.5 && lx + ly < -0.15) dens = 1.0; // crisp sunlit bronze tooth faces
      if (dens > 8.8 && (((x + y) & 3) === 0)) dens += 1.6;
      base[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const p = t < 18 ? t / 18 : (t < 24 ? 1 : (t < 42 ? 1 - (t - 24) / 18 : 0));
    const ease = p * p * (3 - 2 * p);
    const ang = ease * 0.62;
    const glow = (t >= 18 && t < 28) || (t >= 40);
    const runeCol = (glow && (t % 4 < 2)) ? WHITE : (glow ? WHITE : BLACK);

    const cos = Math.cos(ang), sin = Math.sin(ang);
    data.fill(0);
    for (let py = 12; py < 144; py++) {
      const ry = py - cy;
      const rowOff = py * size;
      for (let px = 12; px < 144; px++) {
        const rx = px - cx;
        const sx = Math.round(rx * cos + ry * sin + cx);
        const sy = Math.round(-rx * sin + ry * cos + cy);
        if (sx >= 0 && sx < size && sy >= 0 && sy < size) {
          const v = base[sy * size + sx];
          if (!v) continue;
          if (v === 3) data[rowOff + px] = glow ? runeCol : (bayer[py & 3][px & 3] < 9 ? BLACK : WHITE);
          else data[rowOff + px] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ancientgear_mono;
},
function(){
const energycore_mono = (() => {
  // エネルギーコア　12fps・48コマ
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

  // Precompute spherical dark metal containment cage mask (0 transparent over core!)
  const cage = new Uint8Array(size * size);
  const cx = 78, cy = 78;

  for (let y = 14; y < 142; y++) {
    for (let x = 14; x < 142; x++) {
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r > 61.5) continue;

      const adx = Math.abs(dx), ady = Math.abs(dy);
      // Four wide curved containment arcs at top/bottom/left/right with side clamps gripping orb
      const inOuterRing = r >= 48.0;
      const inTopBotBridge = ady >= 38 && adx <= 24;
      const inLeftRightClamp = ady <= 11 && adx >= 26;
      const inClampHead = Math.hypot(adx - 32, ady) <= 10.5 && adx >= 22;
      const inDiagNotch = r >= 45 && r < 52 && Math.abs(adx - ady) < 10;

      const solid = inOuterRing || inTopBotBridge || inLeftRightClamp || inClampHead || inDiagNotch;
      if (!solid) continue;

      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      const edge = (r > 58.6) ||
                   (r < 50.6 && !inTopBotBridge && !inLeftRightClamp && !inClampHead && !inDiagNotch) ||
                   (inClampHead && Math.hypot(adx - 32, ady) > 8.1 && adx < 34) ||
                   (inTopBotBridge && ady < 40.5 && adx < 24) ||
                   (inLeftRightClamp && ady > 8.6 && adx < 48);
      if (edge) { cage[idx] = 2; continue; }

      // Specular metallic highlight rivets at diagonal corners
      if (Math.hypot(adx - 38, ady - 38) < 4.0) {
        cage[idx] = Math.hypot(adx - 38, ady - 38) < 2.1 ? 1 : 2;
        continue;
      }
      // Dark gunmetal frame with crisp metallic rim highlights top-left
      let dens = 8.4 + (dx / 61) * 3.2 + (dy / 61) * 3.2;
      if (dx < -10 && dy < -10 && r > 50 && r < 57) dens = 1.6;
      if (inClampHead && dy < -2 && dx < 0) dens = 2.0;
      if (dens > 9.5 && (((x + y) & 3) === 0)) dens += 1.6;
      cage[idx] = b < clamp(dens, 0, 14.5) ? 2 : 1;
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

  const corners = [[40, 40], [116, 40], [116, 116], [40, 116]];

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const a0 = t * Math.PI / 24;
    const p = 1 + 0.16 * Math.sin(t * Math.PI / 12);

    data.fill(0);
    // Draw luminous rotating cyan plasma core orb behind containment cage
    for (let py = 28; py < 128; py++) {
      const dy = py - cy;
      const rowOff = py * size;
      for (let px = 28; px < 128; px++) {
        const dx = px - cx;
        const r = Math.hypot(dx, dy);
        if (r > 48.5) continue;
        const cv = cage[rowOff + px];
        if (cv) {
          data[rowOff + px] = cv === 2 ? BLACK : WHITE;
          continue;
        }
        // Rotating 3-arm energy swirl inside orb
        const ang = Math.atan2(dy, dx);
        const swirl = Math.sin((ang - a0) * 3 - r * 0.11);
        let dens = (r / 48) * 10.5 - swirl * 3.8;
        if (r < 17 * p) dens = 0.0;
        if (r > 44) dens = 13.0;
        data[rowOff + px] = bayer[py & 3][px & 3] < clamp(dens, 0, 14) ? BLACK : WHITE;
      }
    }
    // Outer ring cage pixels outside r=48
    for (let y = 14; y < 142; y++) {
      const rowOff = y * size;
      for (let x = 14; x < 142; x++) {
        const cv = cage[rowOff + x];
        if (cv && !data[rowOff + x]) data[rowOff + x] = cv === 2 ? BLACK : WHITE;
      }
    }

    // Bright flaring center star core
    sparkle(cx, cy, Math.round(9 * p));

    // Rotating corner metallic glint
    const [gx, gy] = corners[Math.floor(t / 12) % 4];
    if ((t % 12) < 9) {
      const r = Math.round(6 * pulse(t % 12, 0, 4, 5, 9));
      if (r >= 2) sparkle(gx, gy, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return energycore_mono;
},
function(){
const silveringot_mono = (() => {
  // 銀の延べ棒　12fps・48コマ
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

  // Trapezoidal 3D isometric silver bullion bar
  const topFace = [[88, 36], [122, 54], [64, 92], [30, 72]];
  const frontFace = [[30, 72], [64, 92], [58, 120], [19, 96]];
  const sideFace = [[64, 92], [122, 54], [137, 79], [58, 120]];
  const outer = [[88, 36], [122, 54], [137, 79], [58, 120], [19, 96], [30, 72]];
  const stamp = [[84, 51], [100, 60], [74, 77], [57, 68]];

  const base = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dOut = polySDF(x, y, outer);
      if (dOut < 0) continue;
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (dOut < 3.0) { base[idx] = 2; continue; }

      const dTop = polySDF(x, y, topFace);
      const dFront = polySDF(x, y, frontFace);
      const dSide = polySDF(x, y, sideFace);

      if (dTop > 0) {
        if (dTop < 1.9) { base[idx] = 1; continue; } // sharp white bevel top ridge
        const dSt = polySDF(x, y, stamp);
        if (Math.abs(dSt) < 1.4) { base[idx] = 2; continue; }
        // Luminous snowy silver top face
        let dens = 0.4 + ((x - 40) / 80) * 1.4;
        if (dSt > 0) dens = 2.0 + ((y - 52) / 24) * 2.2;
        if (dTop < 3.2 && y > 68) base[idx] = 2;
        else base[idx] = b < clamp(dens, 0, 14) ? 4 : 3;
      } else if (dFront > 0) {
        if (dFront < 1.5 && y < 86) { base[idx] = 2; continue; }
        // Airy pale cool-shaded trapezoidal left front end
        const vn = (y - 72) / 48;
        let dens = 2.8 + vn * 3.4;
        if (dFront < 4.5 && x < 34) dens = 0.0;
        base[idx] = b < clamp(dens, 0, 14) ? 4 : 3;
      } else if (dSide > 0) {
        if (dSide < 1.6 && y < 94) { base[idx] = 2; continue; }
        // Rich engraved dark metallic slanted side face
        const vn = (y - 54) / 66;
        let dens = 7.4 + vn * 3.0;
        if (x > 110) dens += 1.6;
        if (dSide < 4.0 && y > 86 && b < 4) dens = 0.0; // crisp bounce edge
        if (dens > 8.6 && (((x + y) & 3) === 0)) dens += 1.8;
        base[idx] = b < clamp(dens, 0, 14.5) ? 4 : 3;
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
    const pos = 186 - ((t * 3.2) % 148);

    for (let y = 0; y < size; y++) {
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[rowOff + x];
        if (!v) { data[rowOff + x] = 0; continue; }
        if (v === 3 || v === 4) {
          const d = Math.abs((x + y * 0.85) - pos);
          if (d < 5.5) data[rowOff + x] = WHITE;
          else if (d < 8.5 && bayer[y & 3][x & 3] < 4) data[rowOff + x] = WHITE;
          else data[rowOff + x] = v === 4 ? BLACK : WHITE;
        } else {
          data[rowOff + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    if (t >= 18 && t < 30) {
      const r = Math.round(7 * pulse(t, 18, 23, 24, 30));
      if (r >= 2) sparkle(63, 91, r);
    }
    if (t >= 30 && t < 42) {
      const r = Math.round(5.5 * pulse(t, 30, 35, 36, 42));
      if (r >= 2) sparkle(90, 42, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return silveringot_mono;
},
function(){
const ruby_mono = (() => {
  // ルビー　12fps・48コマ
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
      if (r > 59) continue;

      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (r > 56.0) { base[idx] = 2; continue; }

      const ang = Math.atan2(dy, dx);
      // Crisp 12-faceted brilliant round ruby cut!
      const nSec = 12;
      const sector = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * nSec);
      const secPhase = (((ang + Math.PI) / (Math.PI * 2)) * nSec) - sector;
      const innerR = 31.5;

      // Miter lines dividing table & crown facets
      const isTableEdge = Math.abs(r - innerR) < 1.3;
      const isMiter = r > innerR && (secPhase < 0.06 || secPhase > 0.94);

      if (isTableEdge || isMiter) {
        base[idx] = 2;
        continue;
      }

      if (r < innerR) {
        // Clear ruby flat table facet with stark white specular reflection slash
        let dens = 2.6 + (dx / 32) * 3.0 + (dy / 32) * 3.4;
        const slash = dx + dy * 0.7;
        if (slash > -26 && slash < -8 && dy < 6) dens = 0.0;
        else if (Math.hypot(dx + 10, dy + 10) < 9.5) dens = 0.0;
        base[idx] = b < clamp(dens, 0, 14) ? 4 : 3;
      } else {
        // Alternating crown pavilion facets (dramatic light-vs-dark jewel sparkle!)
        const alt = (sector & 1) ? 2.4 : -0.8;
        let dens = 5.4 + (dx / 59) * 3.8 + (dy / 59) * 4.4 + alt;
        if (dx < -8 && dy < -12) dens = Math.max(0, dens - 4.0);
        if (dx > 14 && dy > 16) dens += 2.2;
        if (r > 51 && dx + dy > 26 && b < 4) dens = 0.0; // crisp bounce rim gleam
        if (dens > 9.5 && (((x + y) & 3) === 0)) dens += 1.6;
        base[idx] = b < clamp(dens, 0, 14.5) ? 4 : 3;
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
    const pos = 68 + ((t * 4.2) % 162);

    for (let y = 0; y < size; y++) {
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[rowOff + x];
        if (!v) { data[rowOff + x] = 0; continue; }
        if (v === 3 || v === 4) {
          const d = Math.abs((x + y * 0.72) - pos);
          if (d < 5.0) data[rowOff + x] = WHITE;
          else if (d < 8.0 && bayer[y & 3][x & 3] < 4) data[rowOff + x] = WHITE;
          else data[rowOff + x] = v === 4 ? BLACK : WHITE;
        } else {
          data[rowOff + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    if (t >= 10 && t < 26) {
      const r = Math.round(9.5 * pulse(t, 10, 16, 18, 26));
      if (r >= 2) sparkle(110, 39, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ruby_mono;
},
function(){
const sapphire_mono = (() => {
  // サファイア　12fps・48コマ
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

  for (let y = 14; y < 142; y++) {
    for (let x = 26; x < 130; x++) {
      const nx = (x - cx) / 48;
      const ny = (y - cy) / 60;
      const e = Math.hypot(nx, ny);
      if (e > 1.0) continue;

      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (e > 0.946) { base[idx] = 2; continue; }

      const ang = Math.atan2(ny, nx);
      const sec = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 10);
      const secP = (((ang + Math.PI) / (Math.PI * 2)) * 10) - sec;
      const isTableEdge = Math.abs(e - 0.56) < 0.025;
      const isMiter = e > 0.56 && (secP < 0.06 || secP > 0.94);

      if (isTableEdge || isMiter) {
        base[idx] = 2;
        continue;
      }

      if (e < 0.56) {
        // Luminous icy-white/pale-blue heart of the sapphire
        let dens = 0.6 + (ny + 0.35) * 3.8 + (nx + 0.2) * 2.2;
        if (Math.hypot((nx + 0.16) / 0.24, (ny + 0.22) / 0.26) < 1.0) dens = 0.0;
        base[idx] = b < clamp(dens, 0, 14) ? 4 : 3;
      } else {
        // Deep royal-blue faceted oval rim contrast
        const alt = (sec & 1) ? 2.6 : -0.8;
        let dens = 6.2 + ny * 4.4 + nx * 3.2 + alt;
        if (nx < -0.15 && ny < -0.1) dens = Math.max(0.2, dens - 4.8);
        if (ny > 0.55) dens += 2.0;
        if (e > 0.87 && nx + ny > 0.45 && b < 4) dens = 0.0;
        if (dens > 9.5 && (((x + y) & 3) === 0)) dens += 1.6;
        base[idx] = b < clamp(dens, 0, 14.5) ? 4 : 3;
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
    const wy = 128 - ((t * 3.1) % 116);

    for (let y = 0; y < size; y++) {
      const rowOff = y * size;
      const d = Math.abs(y - wy);
      for (let x = 0; x < size; x++) {
        const v = base[rowOff + x];
        if (!v) { data[rowOff + x] = 0; continue; }
        if (v === 3 || v === 4) {
          if (d < 4.5 && ((x + y) & 1) === 0) data[rowOff + x] = WHITE;
          else if (d < 2.2) data[rowOff + x] = WHITE;
          else data[rowOff + x] = v === 4 ? BLACK : WHITE;
        } else {
          data[rowOff + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    if (t >= 18 && t < 32) {
      const r = Math.round(9 * pulse(t, 18, 24, 25, 32));
      if (r >= 2) sparkle(78, 26, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sapphire_mono;
},
function(){
const amethyst_mono = (() => {
  // アメジスト　12fps・48コマ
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

  const outer = [[78, 15], [126, 78], [78, 141], [30, 78]];
  const inner = [[78, 39], [104, 78], [78, 117], [52, 78]];
  const base = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dOut = polySDF(x, y, outer);
      if (dOut < 0) continue;
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (dOut < 3.0) { base[idx] = 2; continue; }

      const dIn = polySDF(x, y, inner);
      let miter = false;
      for (let i = 0; i < 4; i++) {
        if (distSeg(x, y, outer[i][0], outer[i][1], inner[i][0], inner[i][1]) < 1.35) { miter = true; break; }
      }
      if (miter || Math.abs(dIn) < 1.4) {
        base[idx] = (x <= 78 && y <= 78) ? 1 : 2;
        continue;
      }

      const dx = x - 78, dy = y - 78;
      if (dIn > 0) {
        // Luminous pale lavender diamond table core
        let dens = 1.4 + (dx / 26) * 2.2 + (dy / 38) * 3.0;
        if (dx < 2 && dy < 8) dens = 0.0;
        base[idx] = b < clamp(dens, 0, 14) ? 4 : 3;
      } else {
        // 4 outer diamond crown bevels with crisp stark contrast
        let dens;
        if (dx < 0 && dy < 0) dens = 1.6;        // sunlit top-left crown
        else if (dx >= 0 && dy < 0) dens = 5.4;  // mid top-right crown
        else if (dx < 0) dens = 7.4;             // rich lower-left pavilion
        else dens = 11.4;                        // deep royal-violet lower-right
        if (dens > 9.5 && (((x + y) & 3) === 0)) dens += 1.6;
        base[idx] = b < clamp(dens, 0, 14.5) ? 4 : 3;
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
    const pos = 68 + ((t * 4.2) % 162);

    for (let y = 0; y < size; y++) {
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[rowOff + x];
        if (!v) { data[rowOff + x] = 0; continue; }
        if (v === 3 || v === 4) {
          const d = Math.abs((x + y * 0.75) - pos);
          if (d < 5.0) data[rowOff + x] = WHITE;
          else if (d < 8.0 && bayer[y & 3][x & 3] < 4) data[rowOff + x] = WHITE;
          else data[rowOff + x] = v === 4 ? BLACK : WHITE;
        } else {
          data[rowOff + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    if (t >= 14 && t < 28) {
      const r = Math.round(8.5 * pulse(t, 14, 19, 21, 28));
      if (r >= 2) sparkle(78, 22, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return amethyst_mono;
},
function(){
const demonhorn_mono = (() => {
  // 魔族の角　12fps・48コマ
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
  // Sweeping S-curved cubic Bezier demon horn (thick root bottom-left -> sharp twisted tip top-right)
  const p0x = 42, p0y = 118, p1x = 24, p1y = 66, p2x = 96, p2y = 58, p3x = 128, p3y = 24;
  const pts = [];
  for (let i = 0; i <= 56; i++) {
    const t = i / 56, u = 1 - t;
    const x = u * u * u * p0x + 3 * u * u * t * p1x + 3 * u * t * t * p2x + t * t * t * p3x;
    const y = u * u * u * p0y + 3 * u * u * t * p1y + 3 * u * t * t * p2y + t * t * t * p3y;
    const tx = 3 * u * u * (p1x - p0x) + 6 * u * t * (p2x - p1x) + 3 * t * t * (p3x - p2x);
    const ty = 3 * u * u * (p1y - p0y) + 6 * u * t * (p2y - p1y) + 3 * t * t * (p3y - p2y);
    const len = Math.hypot(tx, ty) || 1;
    pts.push([x, y, -ty / len, tx / len, t]);
  }

  for (let y = 14; y < 142; y++) {
    for (let x = 14; x < 142; x++) {
      let bestD2 = Infinity, bestI = 0;
      for (let i = 0; i < pts.length; i++) {
        const dx = x - pts[i][0], dy = y - pts[i][1];
        const d2 = dx * dx + dy * dy;
        if (d2 < bestD2) { bestD2 = d2; bestI = i; }
      }
      if (bestD2 > 900) continue;
      const d = Math.sqrt(bestD2);
      const s = pts[bestI];
      const t = s[4];
      // Taper radius smoothly from thick dark-red horn root (24px) to razor obsidian tip (2.5px)
      const rad = 23.5 * Math.pow(1 - t, 0.86) + 2.2;
      if (d > rad) continue;

      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (rad - d < 2.8) { base[idx] = 2; continue; }

      const side = ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / rad; // -1 outer top/left -> +1 inner bottom/right
      // Spiral growth ring ribs wrapping across horn
      const ring = Math.sin(t * 36 + side * 1.4);
      const isGroove = ring > 0.78 && t < 0.88;

      // Dark crimson root shifting into dramatic pitch-black tip with stark white highlight ridge
      let dens = 5.4 + t * 6.8 + (side + 0.35) * 4.4;
      if (side < -0.35 && side > -0.82 && !isGroove) dens = Math.max(0.4, dens - 6.0);
      if (isGroove) dens = 14.0;
      if (t < 0.08) dens = 11.5; // rugged fractured root base edge
      if (dens > 9.6 && (((x - y) & 3) === 0)) dens += 1.6;
      base[idx] = b < clamp(dens, 0, 14.5) ? 2 : 1;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const ang = Math.sin(t * Math.PI / 24) * 0.065;
    const cos = Math.cos(ang), sin = Math.sin(ang);

    data.fill(0);
    for (let py = 12; py < 144; py++) {
      const ry = py - 114;
      const rowOff = py * size;
      for (let px = 12; px < 144; px++) {
        const rx = px - 46;
        const sx = Math.round(rx * cos + ry * sin + 46);
        const sy = Math.round(-rx * sin + ry * cos + 114);
        if (sx >= 0 && sx < size && sy >= 0 && sy < size) {
          const v = base[sy * size + sx];
          if (v) data[rowOff + px] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    // Dull crimson-white glint tracing upward along the twisted horn ridge
    const s = (t * 0.9) % 44;
    if (s < 32 && Math.abs(ang) < 0.04) {
      const p = s / 32;
      const i = Math.min(pts.length - 1, Math.floor(p * pts.length));
      const rx = pts[i][0] - pts[i][2] * (12 * (1 - p));
      const ry = pts[i][1] - pts[i][3] * (12 * (1 - p));
      for (let j = -2; j <= 2; j++) {
        for (let k = -2; k <= 2; k++) {
          if (Math.abs(j) + Math.abs(k) <= 2) plot(rx + k, ry + j, WHITE);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return demonhorn_mono;
},
function(){
const slimegel_mono = (() => {
  // スライムゼリー　12fps・48コマ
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

  for (let y = 26; y < 134; y++) {
    const yn = (y - 30) / 96; // 0 peak -> 1 puddle base
    if (yn < 0 || yn > 1) continue;
    // Plump soft teardrop mound profile flattening gently at base
    let halfW;
    if (yn < 0.72) {
      halfW = 60 * Math.pow(yn / 0.72, 0.76);
    } else {
      const k = (yn - 0.72) / 0.28;
      halfW = 60 * Math.sqrt(Math.max(0.05, 1 - k * k * 0.85));
    }
    for (let x = 14; x < 142; x++) {
      const dx = x - cx;
      const edge = halfW - Math.abs(dx);
      if (edge < 0) continue;
      // Soft rounded bottom puddle edge
      const bottomY = 117 + Math.sqrt(Math.max(0, 1 - (dx / 60) * (dx / 60))) * 12;
      if (y > bottomY) continue;
      const botEdge = bottomY - y;

      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (edge < 2.8 || botEdge < 2.8) { base[idx] = 2; continue; }

      const un = dx / Math.max(1, halfW);
      // Translucent cyan jelly shading: airy bright dome, stark glossy highlight, pale bounce rim
      let dens = 2.4 + (un + 0.35) * 4.4 + yn * 2.2;
      // Stark curved glossy liquid highlight ribbon sweeping left flank
      if (un > -0.68 && un < -0.36 && yn > 0.16 && yn < 0.62) dens = 0.0;
      // Second soft internal highlight bead
      if (Math.hypot((dx + 22) / 8, (y - 95) / 6) < 1.0) dens = 0.0;
      // Soft bright bounce crescent inside lower translucent puddle curve
      if (yn > 0.70 && yn < 0.88 && Math.abs(un) < 0.78) dens = 0.6 + (un + 0.4) * 1.4;
      // Deep shadow rim along bottom-right curve
      if (yn > 0.86 || (un > 0.62 && yn > 0.35)) dens += 3.2;
      base[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }
  function drawBubble(bx, by, r) {
    const ri = Math.ceil(r) + 1;
    for (let j = -ri; j <= ri; j++) {
      for (let i = -ri; i <= ri; i++) {
        const d = Math.hypot(i, j);
        if (d > r + 1.4) continue;
        if (d > r - 0.6) plot(bx + i, by + j, BLACK);
        else plot(bx + i, by + j, (i < 1 && j < 1) ? WHITE : (bayer[(Math.round(by) + j) & 3][(Math.round(bx) + i) & 3] < 4 ? BLACK : WHITE));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const s = Math.sin(t * Math.PI / 12);
    const sx = 1.0 + s * 0.06;
    const sy = 1.0 - s * 0.07;
    const baseY = 128;

    data.fill(0);
    for (let py = 18; py < 138; py++) {
      const ly = Math.round(baseY + (py - baseY) / sy);
      if (ly < 24 || ly >= 135) continue;
      const srcRow = ly * size;
      const dstRow = py * size;
      for (let px = 10; px < 146; px++) {
        const lx = Math.round(cx + (px - cx) / sx);
        if (lx >= 14 && lx < 142) {
          const v = base[srcRow + lx];
          if (v) data[dstRow + px] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    // Two buoyant glowing white bubbles inside translucent jelly
    const b1y = 87 + Math.sin(t * Math.PI / 24) * 5.0;
    const b2y = 101 + Math.cos(t * Math.PI / 24) * 4.0;
    drawBubble(68, b1y, 5.2);
    drawBubble(92, b2y, 3.6);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return slimegel_mono;
},
function(){
const griffinclaw_mono = (() => {
  // 怪鳥の鉤爪　12fps・48コマ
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
  // Sweeping hooked griffin talon arching up-center then down-right to a needle point
  const p0x = 42, p0y = 104, p1x = 46, p1y = 26, p2x = 122, p2y = 32, p3x = 126, p3y = 112;
  const pts = [];
  for (let i = 0; i <= 56; i++) {
    const t = i / 56, u = 1 - t;
    const x = u * u * u * p0x + 3 * u * u * t * p1x + 3 * u * t * t * p2x + t * t * t * p3x;
    const y = u * u * u * p0y + 3 * u * u * t * p1y + 3 * u * t * t * p2y + t * t * t * p3y;
    const tx = 3 * u * u * (p1x - p0x) + 6 * u * t * (p2x - p1x) + 3 * t * t * (p3x - p2x);
    const ty = 3 * u * u * (p1y - p0y) + 6 * u * t * (p2y - p1y) + 3 * t * t * (p3y - p2y);
    const len = Math.hypot(tx, ty) || 1;
    pts.push([x, y, -ty / len, tx / len, t]);
  }

  for (let y = 18; y < 138; y++) {
    for (let x = 14; x < 142; x++) {
      let bestD2 = Infinity, bestI = 0;
      for (let i = 0; i < pts.length; i++) {
        const dx = x - pts[i][0], dy = y - pts[i][1];
        const d2 = dx * dx + dy * dy;
        if (d2 < bestD2) { bestD2 = d2; bestI = i; }
      }
      if (bestD2 > 800) continue;
      const d = Math.sqrt(bestD2);
      const s = pts[bestI];
      const t = s[4];
      const rad = 24.5 * Math.pow(1 - t, 0.90) + 1.5;
      if (d > rad) continue;

      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (rad - d < 2.8) { base[idx] = 2; continue; }

      const side = ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / rad; // -1 outer arch -> +1 inner razor edge
      // Ivory bone base (t < 0.35) transitioning smoothly to dark obsidian-black keratin tip!
      let dens = 1.0 + Math.pow(t, 1.15) * 12.2 + (side + 0.15) * 3.8;
      // Crisp bright highlight ribbon along sharp upper-outer curve so dark tip gleams!
      if (side < -0.35 && side > -0.82 && t < 0.88) dens = Math.max(0.0, dens - 7.0);
      // Delicate curved bone growth ridges near ivory root
      if (t < 0.28 && Math.abs(Math.sin(t * 28)) > 0.90 && side > -0.3) dens += 2.2;
      if (t < 0.05) dens = 5.2; // base joint rim
      if (dens > 9.5 && (((x + y) & 3) === 0)) dens += 1.6;
      base[idx] = b < clamp(dens, 0, 14.5) ? 2 : 1;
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
    const ang = Math.sin(t * Math.PI / 24) * 0.075;
    const cos = Math.cos(ang), sin = Math.sin(ang);

    data.fill(0);
    for (let py = 12; py < 144; py++) {
      const ry = py - 98;
      const rowOff = py * size;
      for (let px = 12; px < 144; px++) {
        const rx = px - 44;
        const sx = Math.round(rx * cos + ry * sin + 44);
        const sy = Math.round(-rx * sin + ry * cos + 98);
        if (sx >= 0 && sx < size && sy >= 0 && sy < size) {
          const v = base[sy * size + sx];
          if (v) data[rowOff + px] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    // Gleaming white highlight racing along sharp inner curved talon edge
    if (t < 28 && Math.abs(ang) < 0.045) {
      const p = (t + 8) / 36;
      const i = Math.min(pts.length - 1, Math.floor(p * pts.length));
      const rad = 24.5 * Math.pow(1 - pts[i][4], 0.90) + 1.5;
      const gx = pts[i][0] + pts[i][2] * (rad * 0.6);
      const gy = pts[i][1] + pts[i][3] * (rad * 0.6);
      sparkle(gx, gy, 3);
    }
    if (t >= 26 && t < 38) {
      const r = Math.round(6.5 * pulse(t, 26, 31, 32, 38));
      if (r >= 2) sparkle(124, 111, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return griffinclaw_mono;
},
function(){
const silkthread_mono = (() => {
  // 魔法の絹糸　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3/4 silk bundle (for iridescent shimmer sweep)
  const base = new Uint8Array(size * size);
  const cx = 78;

  for (let y = 20; y < 138; y++) {
    for (let x = 28; x < 128; x++) {
      const dx = x - cx;
      const b = bayer[y & 3][x & 3];
      const idx = y * size + x;

      // Bottom wooden spool flange disc (y 96..132)
      const botFace = Math.hypot(dx / 45, (y - 108) / 18);
      const botSide = y >= 108 && y <= 122 && Math.hypot(dx / 45, (y - 120) / 16) <= 1.0;
      const botBot = Math.hypot(dx / 45, (y - 118) / 16);

      // Top wooden spool flange disc (y 22..54)
      const topFace = Math.hypot(dx / 45, (y - 36) / 17);
      const topRim = y >= 36 && y <= 50 && Math.abs(dx) <= 45 && Math.hypot(dx / 45, (y - 46) / 16) <= 1.0;
      const topBot = Math.hypot(dx / 45, (y - 45) / 16);

      // Central plush barrel wound tightly with pearly silk thread (y 44..108)
      const bulge = Math.sin(clamp((y - 44) / 64, 0, 1) * Math.PI) * 5.0;
      const silkHW = 33 + bulge;
      const inSilk = y >= 46 && y <= 106 && Math.abs(dx) <= silkHW;

      // Render front-to-back: top flange -> silk bundle -> bottom flange
      if (topFace <= 1.0 || topRim) {
        if (topFace > 0.94 && y <= 38) { base[idx] = 2; continue; }
        if (topBot > 0.93 && y > 38) { base[idx] = 2; continue; }
        if (topFace < 1.0 && y < 44) {
          // Central dark spindle hole on top wooden rim
          const hole = Math.hypot(dx / 12, (y - 36) / 5);
          if (hole <= 1.0) { base[idx] = hole > 0.78 ? 2 : (b < 12 ? 2 : 1); continue; }
          let dens = 2.6 + (dx / 45) * 3.8 + ((y - 22) / 30) * 2.2;
          if (dx < -6 && y < 38) dens = 0.8;
          // Wood grain rings
          if (Math.abs(Math.sin(topFace * 11)) > 0.86) dens += 2.6;
          base[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
        } else {
          // Vertical curved side thickness of top wood flange
          let dens = 4.6 + (dx / 45) * 5.5;
          if (y < 43 && topBot < 0.95) dens -= 1.2;
          if (dx < -18) dens = 1.4;
          base[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
        }
        continue;
      }

      if (inSilk) {
        const nx = dx / silkHW;
        if (silkHW - Math.abs(dx) < 2.6) { base[idx] = 2; continue; }
        // Crisp horizontal tightly-wound pearly silk thread strands!
        const thread = Math.sin(y * 1.15);
        let dens = 0.4 + Math.max(0, nx + 0.35) * 5.8;
        if (nx > -0.72 && nx < -0.20) dens = 0.0; // stark snowy silk sheen band!
        if (thread > 0.80) dens += 3.2; // crisp thread groove shadow
        else if (thread < -0.60 && nx < 0.2) dens = 0.0;
        if (y < 53) dens += 3.8; // cast shadow under top flange!
        if (y > 99) dens += 1.8;
        base[idx] = b < clamp(dens, 0, 14) ? 4 : 3;
        continue;
      }

      if (botFace <= 1.0 || botSide) {
        if (botBot > 0.93 && y > 110) { base[idx] = 2; continue; }
        if (botFace > 0.93 && y <= 112) { base[idx] = 2; continue; }
        let dens = 4.2 + (dx / 45) * 4.8 + ((y - 102) / 30) * 3.4;
        if (y > 112 && dx < -10) dens = 1.6;
        if (y < 108 && Math.abs(dx) < 35) dens += 3.4; // shadow under silk bundle
        base[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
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
    const ang = -0.22 + Math.sin(t * Math.PI / 24) * 0.1;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const shimmerY = 76 + Math.sin(t * Math.PI / 24) * 20;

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
            const d = Math.abs(sy - shimmerY);
            if (d < 4.5) data[rowOff + px] = WHITE;
            else if (d < 7.5 && ((sx + sy) & 1) === 0) data[rowOff + px] = WHITE;
            else data[rowOff + px] = v === 4 ? BLACK : WHITE;
          } else {
            data[rowOff + px] = v === 2 ? BLACK : WHITE;
          }
        }
      }
    }

    if (t >= 12 && t < 24) {
      const r = Math.round(6.5 * pulse(t, 12, 17, 18, 24));
      if (r >= 2) sparkle(60, 62, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return silkthread_mono;
}
]);
