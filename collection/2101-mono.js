window.pixelBatch("2101-mono",[
function(){
const chainmail_mono = (() => {
  // 鎖かたびら　12fps・40コマ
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

  // Front-view short-sleeved hauberk with rounded leather collar & center hem slit
  const outer = [
    [60, 17], [78, 15], [96, 17],
    [114, 24], [134, 42], [140, 62], [128, 79], [116, 86], [107, 79],
    [108, 102], [112, 134], [104, 139], [82, 139],
    [79, 121], [77, 121], [74, 139], [52, 139], [44, 134],
    [48, 102], [49, 79], [40, 86], [28, 79], [16, 62], [22, 42], [42, 24]
  ];

  // Pixel classification: 0 transparent, 1 white, 2 black, 3 glintable light-mail ring
  const base = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const d = polyDist(x, y, outer);
      if (d < 0) continue;
      const idx = y * size + x;
      const th = y > 110 ? 3.2 : 2.6;
      if (d < th) { base[idx] = 2; continue; }

      // Rounded collar inner dark opening (neck hole)
      const dxN = (x - 78) / 18;
      const dyN = (y - 25) / 13;
      const rN = Math.hypot(dxN, dyN);
      if (rN < 1.0 && y < 38) {
        if (rN > 0.78 && y > 22) {
          // inner back shadow rim
          base[idx] = bayer[y & 3][x & 3] < 13 ? 2 : 1;
        } else {
          // dark interior opening with subtle cross-hatch texture
          const hatch = ((x + y) % 5 === 0 || (x - y + 200) % 7 === 0);
          base[idx] = (y < 29 || !hatch) ? 2 : (bayer[y & 3][x & 3] < 6 ? 2 : 1);
        }
        continue;
      }

      // Rolled leather collar trim band
      const collarDist = Math.hypot((x - 78) / 23.5, (y - 26) / 18.5);
      if (collarDist < 1.0 && y >= 15 && y < 44 && rN >= 1.0) {
        if (collarDist > 0.90 || rN < 1.12) { base[idx] = 2; continue; }
        // Leather stitching dashes
        const ang = Math.atan2(y - 26, x - 78);
        const stitch = Math.sin(ang * 14) > 0.55 && collarDist > 0.72 && collarDist < 0.85;
        if (stitch) { base[idx] = 2; continue; }
        const lit = x < 84 ? 1.5 : 5.0;
        base[idx] = bayer[y & 3][x & 3] < lit ? 2 : 1;
        continue;
      }

      // Deep dark sleeve opening cuffs
      const dSleeveL = distSeg(x, y, 22, 66, 39, 80);
      const dSleeveR = distSeg(x, y, 134, 66, 117, 80);
      if (dSleeveL < 5.0 && y > 63 && x < 42) {
        base[idx] = dSleeveL < 2.2 ? 2 : (bayer[y & 3][x & 3] < 12 ? 2 : 1);
        continue;
      }
      if (dSleeveR < 5.0 && y > 63 && x > 114) {
        base[idx] = dSleeveR < 2.2 ? 2 : (bayer[y & 3][x & 3] < 13 ? 2 : 1);
        continue;
      }

      // Hem slit shadow crease
      const dSlit = distSeg(x, y, 78, 117, 78, 139);
      if (dSlit < 2.4 && y > 117) { base[idx] = 2; continue; }

      // Curved drape & interlocking chainmail ring pattern
      const nx = (x - 78) / 56;
      const ny = (y - 24) / 114;
      const sag = Math.cos(nx * 1.4) * 3.5;
      const ry = y + sag;
      const row = Math.floor(ry / 6);
      const rowY = ry - row * 6;
      const rx = x + (row & 1) * 4;
      const col = Math.floor(rx / 8);
      const colX = rx - col * 8 - 4;
      const ringD = Math.hypot(colX * 0.85, (rowY - 2.6) * 1.15);
      const isRingLine = ringD > 1.8 && ringD < 3.4 && rowY > 0.8;
      const isRingHole = ringD <= 1.8 && rowY > 1.5;

      // Global woodcut light from upper-left
      let shade = 2.0 + Math.abs(nx) * 4.5 + ny * 3.2;
      if (nx < -0.1) shade -= 1.8;
      // Armpit creases
      const pitL = Math.hypot(x - 49, y - 76);
      const pitR = Math.hypot(x - 107, y - 76);
      if (pitL < 14) shade += (14 - pitL) * 0.55;
      if (pitR < 14) shade += (14 - pitR) * 0.6;
      // Vertical cloth drape folds across torso
      shade += Math.sin(nx * Math.PI * 3.0) * 1.8 * clamp(ny * 1.4, 0, 1);
      // Hem band slight darker weight
      if (y > 128) shade += 2.2;
      // Crisp shoulder highlight on upper-left
      if (x < 68 && y > 26 && y < 60) shade -= 2.5;
      if (x > 96 && y > 35 && y < 126) shade += 1.6;

      // Dark underside rim shadow near bottom edge
      if (d < 6.0 && y > 90) shade += 2.6;

      // Render interlocking rings with tonal shading
      if (isRingLine) {
        if (rowY > 3.7 || shade > 8.5) {
          base[idx] = 2;
        } else if (shade > 5.0 && ((x + y) & 1) === 0) {
          base[idx] = 2;
        } else {
          base[idx] = (x + y * 3) % 4 === 0 ? 2 : 3;
        }
      } else if (isRingHole) {
        base[idx] = bayer[y & 3][x & 3] < (shade + 3.8) ? 2 : 1;
      } else {
        base[idx] = bayer[y & 3][x & 3] < (shade - 0.8) ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 40 + 40) % 40;
    const wave = Math.sin(t * Math.PI / 20);
    data.fill(0);
    const glintPos = t * 3.2 - 12;

    for (let y = 0; y < size; y++) {
      const dx = y > 76 ? Math.round(((y - 76) / 62) * 3.8 * wave) : 0;
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[rowOff + x];
        if (!v) continue;
        const tx = x + dx;
        if (tx < 0 || tx >= size) continue;
        if (v === 3) {
          const gd = Math.abs((y - 18) * 0.85 + (x - 40) * 0.38 - glintPos);
          data[rowOff + tx] = gd < 9 ? WHITE : WHITE;
        } else if (v === 1) {
          data[rowOff + tx] = WHITE;
        } else {
          const gd = Math.abs((y - 18) * 0.85 + (x - 40) * 0.38 - glintPos);
          // Gleaming diagonal shimmer passing over mail rings without breaking outline
          const interior = x > 28 && x < 128 && y > 34 && y < 130 &&
            !(Math.hypot((x - 78) / 19, (y - 25) / 14) < 1.0);
          if (interior && gd < 6.5 && ((x + y) & 1) === 0 && base[rowOff + x - 1] !== 0 && base[rowOff + x + 1] !== 0) {
            data[rowOff + tx] = WHITE;
          } else {
            data[rowOff + tx] = BLACK;
          }
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return chainmail_mono;
},
function(){
const morningstar_mono = (() => {
  // モーニングスター　12fps・40コマ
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

  // Head centered at (96, 62), handle running to bottom-left pommel at (30, 128)
  const HCX = 95, HCY = 63, HR = 25;
  const spikes = [
    // [baseX, baseY, tipX, tipY, halfBaseWidth]
    [95, 42, 95, 16, 6.8],       // top
    [76, 49, 60, 27, 6.5],       // top-left
    [112, 49, 134, 30, 6.5],     // top-right
    [116, 66, 141, 70, 6.4],     // right
    [110, 81, 129, 102, 6.2],    // bottom-right
    [75, 65, 50, 58, 6.0],       // left
    [88, 56, 79, 43, 5.8],       // front upper-left protruding
    [101, 73, 108, 91, 5.5]      // front lower-right protruding
  ];

  function makeTri(bx, by, tx, ty, hw) {
    const dx = tx - bx, dy = ty - by;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    return [[bx + nx * hw, by + ny * hw], [tx, ty], [bx - nx * hw, by - ny * hw]];
  }
  const spikePolys = spikes.map(s => makeTri(s[0], s[1], s[2], s[3], s[4]));

  // Build crisp static source sprite in base Uint8Array (0 empty, 1 white, 2 black)
  const base = new Uint8Array(size * size);

  function drawSpike(sp, idx, x, y) {
    const [bx, by, tx, ty, hw] = sp;
    const d = polyDist(x, y, spikePolys[idx]);
    if (d < 0) return 0;
    if (d < 2.4) return 2;
    const dx = tx - bx, dy = ty - by;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const side = (x - bx) * nx + (y - by) * ny;
    const along = ((x - bx) * dx + (y - by) * dy) / (len * len);
    // Light from top-left (-0.7, -0.7)
    const sideSign = nx * -0.7 + ny * -0.7 > 0 ? 1 : -1;
    const lit = side * sideSign > 0;
    if (Math.abs(side) < 0.7 && along < 0.85) return 2;
    if (lit) {
      return (along > 0.2 && along < 0.82) ? 1 : (bayer[y & 3][x & 3] < 2.2 ? 2 : 1);
    }
    const dens = 7.5 + along * 2.5;
    return bayer[y & 3][x & 3] < dens ? 2 : 1;
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      let pxVal = 0;

      // Back spikes (0..5)
      for (let i = 0; i < 6; i++) {
        const sv = drawSpike(spikes[i], i, x, y);
        if (sv) pxVal = sv;
      }

      // Handle shaft & collar from (76,82) to (30,128)
      const dShaft = distSeg(x, y, 76, 82, 32, 126);
      const tH = clamp(((x - 76) * -44 + (y - 82) * 44) / (44 * 44 * 2), 0, 1);
      const hw = 7.2 + tH * 0.4;
      if (dShaft <= hw + 1.0 && x < 84 && y > 74) {
        if (dShaft > hw - 1.6) {
          pxVal = 2;
        } else {
          // Perpendicular distance across handle for lighting
          const perp = ((x - 76) + (y - 82)) * 0.707;
          // Leather cross-wrap bands
          const wrapCoord = tH * 11.5;
          const wrapFrac = wrapCoord - Math.floor(wrapCoord);
          const seam = wrapFrac < 0.22 || (wrapFrac > 0.5 && wrapFrac < 0.56);
          if (seam) {
            pxVal = 2;
          } else {
            let dens = perp < -1.5 ? 1.5 : perp < 2.0 ? 5.5 : 10.2;
            if (Math.floor(wrapCoord) & 1) dens += 1.6;
            pxVal = bayer[y & 3][x & 3] < dens ? 2 : 1;
          }
        }
      }

      // Pommel ball at end of handle
      const dPom = Math.hypot(x - 28, y - 130);
      if (dPom < 9.5) {
        if (dPom > 6.8) pxVal = 2;
        else {
          const lit = (x - 25) * 0.6 + (y - 127) * 0.8;
          pxVal = lit < -1 ? 1 : bayer[y & 3][x & 3] < (lit * 1.4 + 4.5) ? 2 : 1;
        }
      }

      // Steel collar junction near head
      const dCol = distSeg(x, y, 71, 79, 81, 89);
      if (dCol < 5.6 && x > 66 && y < 96) {
        if (dCol > 3.2) pxVal = 2;
        else pxVal = ((x + y) % 5 === 0) ? 2 : 1;
      }

      // Main steel sphere
      const ds = Math.hypot(x - HCX, y - HCY);
      if (ds <= HR) {
        if (ds > HR - 2.7) {
          pxVal = 2;
        } else {
          const nx = (x - HCX) / HR;
          const ny = (y - HCY) / HR;
          const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          const dotL = clamp(-0.55 * nx - 0.62 * ny + 0.56 * nz, 0, 1);
          // Crisp engraved metallic bands + specular crescent
          let dens = (1 - dotL) * 14.5 - 1.4;
          if (dotL > 0.86) dens = 0;
          else if (dotL > 0.72) dens = 1.0;
          if (Math.hypot(nx + 0.42, ny + 0.44) < 0.22) dens = 0;
          // Reflected rim light on lower-right edge
          if (ds > HR - 5.2 && ds < HR - 3.3 && nx + ny > 0.35) dens = 2.5;
          // Subtle base rings around spikes
          pxVal = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }

      // Front protruding spikes (6..7)
      for (let i = 6; i < 8; i++) {
        const sv = drawSpike(spikes[i], i, x, y);
        if (sv) pxVal = sv;
      }

      base[idx] = pxVal;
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
    plot(cx - 1, cy - 1, WHITE);
    plot(cx + 1, cy + 1, WHITE);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const px0 = 32, py0 = 126;

  return function(frame = 0) {
    const t = ((frame | 0) % 40 + 40) % 40;
    const lift = pulse(t, 3, 15, 19, 31);
    const angle = -0.14 * lift;
    const c = Math.cos(angle), s = Math.sin(angle);
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const dy = y - py0;
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const dx = x - px0;
        const sx = Math.round(c * dx + s * dy + px0);
        const sy = Math.round(-s * dx + c * dy + py0);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const v = base[sy * size + sx];
        if (v) data[rowOff + x] = v === 2 ? BLACK : WHITE;
      }
    }

    if (t >= 12 && t < 22) {
      const r = t >= 15 && t <= 18 ? 7 : 4;
      sparkle(94 - Math.round(lift * 12), 20 + Math.round(lift * 1), r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return morningstar_mono;
},
function(){
const knuckleduster_mono = (() => {
  // メリケンサック　12fps・44コマ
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

  // Four finger rings in a gentle convex arc
  const rings = [
    [31, 66, 17, 21],
    [61, 56, 17, 21],
    [95, 56, 17, 21],
    [125, 66, 17, 21]
  ];

  const base = new Uint8Array(size * size);

  function ringField(x, y) {
    let minOut = 999, minIn = 999;
    let bestRing = 0;
    for (let i = 0; i < 4; i++) {
      const [cx, cy, rx, ry] = rings[i];
      const e = Math.hypot((x - cx) / rx, (y - cy) / ry);
      const d = (e - 1) * 18.5;
      if (d < minOut) { minOut = d; bestRing = i; }
      const eh = Math.hypot((x - cx) / (rx - 7.5), (y - (cy + 0.5)) / (ry - 7.5));
      const dh = (eh - 1) * 11.5;
      if (dh < minIn) minIn = dh;
    }
    return [minOut, minIn, bestRing];
  }

  // Arched palm grip bar at bottom
  function gripDist(x, y) {
    const nx = (x - 78) / 56;
    if (Math.abs(nx) > 1.05) return 999;
    const archY = 123 - nx * nx * 24;
    const thick = 11.5 + (1 - nx * nx) * 2.0;
    const dArch = Math.abs(y - archY) - thick;
    const dEnd = Math.max(0, Math.abs(x - 78) - 52) * 1.4;
    return Math.max(dArch, dEnd - 6);
  }

  // Side connector bars linking outer rings to palm grip
  function sideDist(x, y) {
    const dl = Math.hypot((x - 24) / 7.5, (y - 87) / 17) - 1;
    const dr = Math.hypot((x - 132) / 7.5, (y - 87) / 17) - 1;
    return Math.min(dl, dr) * 10;
  }

  // Center bridge between middle rings and top of palm grip arch
  function bridgeDist(x, y) {
    return Math.hypot((x - 78) / 48, (y - 76) / 12) - 1;
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const [rOut, rIn, ringIdx] = ringField(x, y);
      const gD = gripDist(x, y);
      const sD = sideDist(x, y);
      const bD = bridgeDist(x, y) * 12;

      const dShape = Math.min(rOut, gD, sD, bD);
      if (dShape > 0) continue;

      // Punch out 4 finger holes
      if (rIn < 0) continue;
      // Punch out palm crescent void between finger bridge and grip arch
      const voidY = 98 - Math.pow((x - 78) / 43, 2) * 10;
      const inVoid = y > 82 && y < voidY + 12 && Math.hypot((x - 78) / 37, (y - 98) / 13.5) < 1.0;
      if (inVoid) continue;

      // Compute nearest outer edge distance (for crisp uniform outline)
      const dHoleEdge = rIn;
      const dVoidEdge = Math.abs(Math.hypot((x - 78) / 37, (y - 98) / 13.5) - 1) * 14;
      const edgeOut = -dShape;
      const edgeVoid = y > 78 ? dVoidEdge : 999;
      const minEdge = Math.min(edgeOut, dHoleEdge, edgeVoid);

      const idx = y * size + x;
      const rimThick = y > 108 ? 3.2 : 2.6;
      if (minEdge < rimThick) { base[idx] = 2; continue; }

      // Engraved metallic brass shading
      let dens = 4.0;
      if (y < 82) {
        const [cx, cy] = rings[ringIdx];
        const dy = (y - cy) / 20;
        const dx = (x - cx) / 16;
        // Bright sunlit crown ridge across top of each finger ring
        dens = 2.0 + (dy + 1) * 4.2 + (dx + 0.3) * 2.2;
        if (dy < -0.58 && dx < 0.35) dens = 0.0; // crisp white crown highlight
        else if (dHoleEdge < 4.8 && y > cy) dens += 4.2; // inside lower bevel shadow
        if (dHoleEdge < 4.2 && y < cy) dens = 1.2; // bright inner top edge
      } else {
        // Curved palm grip bar
        const nx = (x - 78) / 56;
        const archY = 123 - nx * nx * 24;
        const vy = (y - archY) / 13;
        dens = 5.2 + vy * 5.2 + Math.abs(nx) * 2.0;
        // Crisp specular highlight band riding along top of palm bar
        if (vy > -0.78 && vy < -0.38 && Math.abs(nx) < 0.85) dens = 0.3;
        // Subtle reflected bottom rim
        if (vy > 0.58 && vy < 0.78 && Math.abs(nx) < 0.7) dens = 3.5;
        // Side knuckles shaded deeper on right
        if (x > 110) dens += 2.2;
        if (x < 45) dens -= 1.0;
      }

      // Vertical brushed metal engraving lines
      if (dens > 3.5 && dens < 10.5 && ((x + (y >> 2)) % 5 === 0)) dens += 2.0;

      base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0, 14) ? 2 : 1;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function shine(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, BLACK);
      plot(cx, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE);
      plot(cx, cy + i, WHITE);
    }
    plot(cx - 1, cy - 1, WHITE);
    plot(cx + 1, cy + 1, WHITE);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 44 + 44) % 44;
    const tip = pulse(t, 6, 17, 23, 34);
    const sy = 1 - tip * 0.14;
    const cy0 = 84;
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const syi = Math.round((y - cy0) / sy + cy0);
      if (syi < 0 || syi >= size) continue;
      const srcRow = syi * size;
      const dstRow = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[srcRow + x];
        if (v) data[dstRow + x] = v === 2 ? BLACK : WHITE;
      }
    }

    if (t > 7 && t < 25) {
      const i = Math.min(3, Math.floor((t - 8) / 4));
      if (i >= 0) {
        const sx = rings[i][0];
        const syPos = Math.round((rings[i][1] - 18 - cy0) * sy + cy0);
        shine(sx, syPos, 4 + (t & 1) * 3);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return knuckleduster_mono;
},
function(){
const huntingrifle_mono = (() => {
  // 猟銃　12fps・44コマ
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

  // Oriented from lower-left stock butt (19,113) to upper-right barrel muzzle (138,24)
  const stockPoly = [
    [19, 108], [58, 82], [65, 89], [36, 129], [28, 125], [18, 115]
  ];
  const buttPoly = [
    [17, 109], [23, 105], [38, 126], [33, 132], [18, 116]
  ];
  const forendPoly = [
    [68, 72], [96, 51], [102, 59], [77, 81]
  ];
  const receiverPoly = [
    [54, 80], [72, 66], [82, 77], [63, 92]
  ];

  const base = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      let val = 0;

      // Trigger guard thin steel loop under receiver
      const dTG = Math.hypot((x - 71) / 10, (y - 96) / 7.5);
      if (dTG > 0.68 && dTG < 1.15 && y > 87 && x > 59 && x < 84) {
        val = (dTG > 0.78 && dTG < 1.05) ? 2 : 2;
      }
      // Small trigger blade inside guard
      if (distSeg(x, y, 71, 88, 69, 97) < 1.5) val = 2;

      // Long slender barrel from receiver (73,69) to muzzle (138,24)
      const dBar = distSeg(x, y, 73, 69, 137, 25);
      if (dBar < 5.8) {
        if (dBar > 3.6) val = 2;
        else {
          const perp = ((x - 73) * 0.56 + (y - 69) * 0.82);
          if (perp < -0.6) val = 1; // crisp white upper barrel ridge
          else if (perp < 1.4) val = bayer[y & 3][x & 3] < 7 ? 2 : 1;
          else val = 2;
        }
      }
      // Slight rounded muzzle end ring
      const dMuz = Math.hypot(x - 137, y - 25);
      if (dMuz < 6.4 && dMuz > 3.2 && x > 130) val = 2;

      // Wooden forend grip beneath barrel
      const dFore = polyDist(x, y, forendPoly);
      if (dFore >= 0) {
        if (dFore < 2.5) val = 2;
        else {
          const grain = Math.sin((y - 0.68 * x) * 1.6);
          const lit = ((x - 82) * 0.55 + (y - 66) * 0.83);
          let dens = lit < 1 ? 2.5 : 7.5;
          if (grain > 0.65) dens += 4.2;
          val = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }

      // Wooden buttstock with engraved curved wood grain lines
      const dSt = polyDist(x, y, stockPoly);
      if (dSt >= 0) {
        if (dSt < 2.7) val = 2;
        else {
          const u = ((x - 18) * 0.8 + (y - 110) * -0.6);
          const v = ((x - 18) * 0.6 + (y - 110) * 0.8);
          const grain = Math.sin(v * 0.9 + Math.sin(u * 0.14) * 1.8);
          let dens = 4.2 + v * 0.35;
          if (v < -3.5) dens = 1.0; // bright sunlit upper cheek crest
          if (grain > 0.58) dens += 4.8;
          val = bayer[y & 3][x & 3] < clamp(dens, 0, 14) ? 2 : 1;
        }
      }

      // Dark steel butt plate cap at lower-left
      const dButt = polyDist(x, y, buttPoly);
      if (dButt >= 0) {
        val = dButt < 2.2 ? 2 : (bayer[y & 3][x & 3] < 11 ? 2 : 1);
      }

      // Engraved metal breech/receiver
      const dRec = polyDist(x, y, receiverPoly);
      if (dRec >= 0) {
        if (dRec < 2.5) val = 2;
        else {
          const u = (x - 67) * 0.78 - (y - 78) * 0.62;
          const v = (x - 67) * 0.62 + (y - 78) * 0.78;
          let dens = 5.0 + v * 0.65;
          if (v < -2.5) dens = 0.8; // specular upper receiver highlight
          // Subtle scroll line engraving & bolt knob circle
          if (Math.hypot(x - 64, y - 81) < 3.6 && Math.hypot(x - 64, y - 81) > 2.0) dens = 13;
          if (Math.abs(u) < 1.2 && v > -3 && v < 4) dens = 12;
          val = bayer[y & 3][x & 3] < clamp(dens, 0, 14) ? 2 : 1;
        }
      }

      // Small rear hammer thumb-spur behind receiver (like 16bit)
      if (distSeg(x, y, 56, 75, 51, 70) < 3.2) {
        val = distSeg(x, y, 56, 75, 51, 70) > 1.5 ? 2 : 1;
      }

      base[idx] = val;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const px0 = 32, py0 = 116;

  return function(frame = 0) {
    const t = ((frame | 0) % 44 + 44) % 44;
    const lift = pulse(t, 4, 15, 20, 36);
    const angle = -0.11 * lift;
    const dyShift = Math.round(4 * lift);
    const c = Math.cos(angle), s = Math.sin(angle);
    data.fill(0);

    const glintT = (t >= 9 && t <= 22) ? (t - 9) / 13 : -1;
    const gx = 76 + glintT * 56;
    const gy = 66 - glintT * 39;

    for (let y = 0; y < size; y++) {
      const dy = y - py0 - dyShift;
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const dx = x - px0;
        const sx = Math.round(c * dx + s * dy + px0);
        const sy = Math.round(-s * dx + c * dy + py0);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        let v = base[sy * size + sx];
        if (!v) continue;
        if (glintT >= 0 && Math.hypot(sx - gx, sy - gy) < 5.5 && sx > 72 && sy < 72) {
          v = 1;
        }
        data[rowOff + x] = v === 2 ? BLACK : WHITE;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return huntingrifle_mono;
},
function(){
const cartridge_mono = (() => {
  // 銃弾　12fps・36コマ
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

  // Local cylindrical axis coordinates (u across width, v along axis from tip to base)
  // Tilted pointing upper-right (~37 deg: cos=0.8, sin=0.6)
  const cx = 77, cy = 79;
  const cosA = 0.78, sinA = 0.625;

  function halfWidthAt(v) {
    // v goes from -68 (bullet tip) to +68 (base rim)
    if (v < -67 || v > 67) return -1;
    if (v < -19) {
      // Smooth ogive copper bullet nose
      const t = (v + 67) / 48;
      return 21.5 * Math.pow(t, 0.56);
    }
    if (v < -11) return 21.5; // straight bullet shank
    if (v < -5) return 21.0;  // crimping band groove
    if (v < 9) {
      // Brass casing neck & subtle step shoulder
      const t = (v + 5) / 14;
      return 21.0 + t * 5.2;
    }
    if (v < 50) {
      // Main brass cylindrical casing
      return 26.2 + (v - 9) * 0.04;
    }
    if (v < 56) return 24.8; // extractor groove
    return 27.8;             // thick bottom rim
  }

  // Precompute valid silhouette mask & axis coordinates for ultra-fast animation
  const mask = new Uint8Array(size * size);
  const uArr = new Float32Array(size * size);
  const vArr = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - cx, dy = y - cy;
      // Rotate so axis points upper-right (+dx, -dy) -> v negative at tip
      const u = sinA * dx + cosA * dy;
      const v = -cosA * dx + sinA * dy;
      const hw = halfWidthAt(v);
      if (hw < 0 || Math.abs(u) > hw) continue;
      const idx = y * size + x;
      const edgeU = hw - Math.abs(u);
      const edgeV = Math.min(v + 67, 67 - v);
      // Feature seam rings (crimping line, shoulder step, extractor groove, rim)
      const isSeam = Math.abs(v + 11) < 1.3 || Math.abs(v + 5) < 1.4 ||
        Math.abs(v - 9) < 1.1 || Math.abs(v - 50) < 1.6 || Math.abs(v - 56) < 1.4;
      if (edgeU < 2.8 || edgeV < 2.8 || isSeam) {
        mask[idx] = 2; // permanent black outline / engraved ring seam
      } else {
        mask[idx] = v < -5 ? 3 : (v > 56 ? 4 : 1); // 3=copper tip, 1=brass body, 4=bottom rim
      }
      uArr[idx] = u / hw;
      vArr[idx] = v;
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 36 + 36) % 36;
    // Rolling specular band offset across cylindrical face matching 16bit
    const shift = -0.35 + 0.72 * (0.5 - 0.5 * Math.cos(t * Math.PI / 18));

    for (let i = 0; i < mask.length; i++) {
      const m = mask[i];
      if (!m) { data[i] = 0; continue; }
      if (m === 2) { data[i] = BLACK; continue; }

      const u = uArr[i];
      const v = vArr[i];
      const x = i % size, y = (i / size) | 0;
      const dBand = Math.abs(u - shift);

      let dens;
      if (m === 3) {
        // Copper bullet nose: slightly darker warm halftone + sharp rolling white stripe
        dens = 4.6 + Math.pow(u + 0.25, 2) * 8.5 + (v + 62) * 0.03;
        if (dBand < 0.20) dens = 0;
        else if (dBand < 0.34) dens = 2.0;
        if (u > 0.52) dens += 4.5;
        // Fine engraved radial shade ticks near tip
        if (v < -44 && u > 0.2) dens += 2.0;
      } else if (m === 4) {
        // Base rim cap: bright left edge, dark engraved hatching right
        dens = 5.5 + u * 6.0;
        if (dBand < 0.26) dens = 0;
        else if (dBand < 0.38) dens = 2.2;
      } else {
        // Brass casing: crisp woodcut cylinder with gleaming white rolling reflection band
        dens = 2.8 + Math.max(0, u + 0.3) * 8.8;
        if (dBand < 0.22) dens = 0;
        else if (dBand < 0.34) dens = 1.6;
        if (u > 0.55) dens += 3.8;
        // Dark crisp reflection lip at far upper-left edge
        if (u < -0.68) dens = 4.5;
        // Engraved fine band near base
        if (v > 38 && v < 46) dens += 3.2;
      }

      data[i] = bayer[y & 3][x & 3] < clamp(dens, 0, 15) ? BLACK : WHITE;
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cartridge_mono;
},
function(){
const chalice_mono = (() => {
  // 聖杯　12fps・48コマ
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

  const cx = 78;
  const base = new Uint8Array(size * size);

  function cupWidth(y) {
    if (y < 24 || y > 100) return -1;
    if (y < 36) return 44 + (y - 24) * 0.4;
    if (y < 60) {
      const t = (y - 36) / 24;
      return 48.8 - t * t * 14;
    }
    if (y < 83) {
      const t = (y - 60) / 23;
      return 34.8 * Math.sqrt(Math.max(0.1, 1 - t * t * 0.90));
    }
    // Knop & narrow stem
    if (y < 93) return 11.2;
    return 10.5;
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const dx = x - cx;
      const adx = Math.abs(dx);

      // Base circular foot (y 104..136)
      const footE = Math.hypot(dx / 42, (y - 121) / 14);
      const neckE = Math.hypot(dx / 25, (y - 110) / 12);
      const inFoot = (y >= 102 && footE <= 1.0) || (y >= 98 && y <= 116 && neckE <= 1.0);
      const inKnop = Math.hypot(dx / 15, (y - 93) / 7.5) <= 1.0;
      const cw = cupWidth(y);
      const inCup = cw > 0 && adx <= cw;
      const inStem = y >= 78 && y <= 110 && adx <= 10.5;

      // Top elliptical opening rim
      const rimOut = Math.hypot(dx / 46, (y - 26) / 10.8);
      const rimIn = Math.hypot(dx / 39, (y - 26.5) / 7.6);
      if (rimOut <= 1.0 && y >= 14) {
        if (rimOut > 0.89 || (rimIn >= 0.92 && rimIn <= 1.03)) {
          base[idx] = 2;
        } else if (rimIn < 0.92) {
          // Dark concave interior bowl with crisp back shading
          const iy = (y - 20) / 14;
          const dens = 12.5 - iy * 4.5 + (dx > 0 ? 1.5 : -1.0);
          base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        } else {
          // Bright golden outer lip
          base[idx] = (dx < 10 && bayer[y & 3][x & 3] < 1.2) ? 2 : 1;
        }
        continue;
      }

      if (inCup && y >= 29) {
        const edge = cw - adx;
        if (edge < 2.7 || (y > 82 && y < 86 && adx > 9)) { base[idx] = 2; continue; }
        const nx = dx / cw;
        const ny = (y - 54) / 30;
        // Classic engraved gold goblet cylinder shading
        let dens = 2.8 + (nx + 0.35) * 6.5 + Math.max(0, ny) * 3.8;
        if (nx > -0.68 && nx < -0.34 && ny < 0.45) dens = 0; // crisp specular highlight column
        if (nx < -0.78) dens = 4.2; // subtle dark rim reflection
        if (nx > 0.52) dens += 2.6;
        // Curved rim crease under lip
        if (y < 36 && Math.abs(Math.hypot(dx / 47, (y - 27) / 10.2) - 1.0) < 0.14) dens = 12.5;
        // Horizontal decorative gold bead band near bottom of cup
        if (Math.abs(y - 76) < 1.6) dens = 12;
        if (Math.abs(y - 73) < 1.3) dens = 0.5;
        base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0, 14) ? 2 : 1;
      } else if (inKnop) {
        const ke = Math.hypot(dx / 15, (y - 93) / 7.5);
        if (ke > 0.84) { base[idx] = 2; continue; }
        const nx = dx / 15;
        let dens = 3.5 + (nx + 0.3) * 7.0;
        if (nx > -0.6 && nx < -0.15 && y < 94) dens = 0;
        base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0, 14) ? 2 : 1;
      } else if (inStem) {
        if (adx > 7.8) { base[idx] = 2; continue; }
        const nx = dx / 10.5;
        let dens = 3.8 + (nx + 0.35) * 6.8;
        if (nx > -0.6 && nx < -0.2) dens = 0;
        base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0, 14) ? 2 : 1;
      } else if (inFoot) {
        if (footE > 0.90 || (y < 112 && neckE > 0.86 && Math.abs(dx) > 18)) { base[idx] = 2; continue; }
        const nx = dx / 42;
        let dens = 3.6 + (nx + 0.35) * 6.2 + (y > 122 ? 4.2 : 0);
        if (nx > -0.66 && nx < -0.24 && y < 123) dens = 0; // white specular gleam on dome foot
        if (Math.abs(y - 122) < 1.8 && Math.abs(dx) < 38) dens = 13.0; // base rim groove
        if (y > 126 && Math.abs(dx) < 30 && y < 131) dens -= 1.8;
        base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0, 14) ? 2 : 1;
      }

      // Central oval ruby gem set in raised gold bezel (front center of bowl)
      const gBezel = Math.hypot(dx / 15.5, (y - 56) / 19.0);
      if (gBezel <= 1.0 && y > 34 && y < 78) {
        const gIn = Math.hypot(dx / 11.2, (y - 56) / 14.2);
        if (gBezel > 0.88 || (gIn > 0.90 && gIn <= 1.05)) {
          base[idx] = 2;
        } else if (gIn > 0.90) {
          base[idx] = (dx < 0 && y < 56) ? 1 : (bayer[y & 3][x & 3] < 6 ? 2 : 1);
        } else {
          // Glossy dark ruby gemstone with crisp offset white specular droplet
          const dSpec = Math.hypot((dx + 3.5) / 3.8, (y - 49.5) / 5.2);
          const dSpec2 = Math.hypot(dx - 4.0, y - 62.5);
          if (dSpec < 1.0) base[idx] = 1;
          else if (dSpec2 < 2.1) base[idx] = bayer[y & 3][x & 3] < 3 ? 2 : 1;
          else {
            const dens = 9.5 + (dx / 11) * 3.0 + ((y - 56) / 14) * 3.0;
            base[idx] = bayer[y & 3][x & 3] < clamp(dens, 7, 15) ? 2 : 1;
          }
        }
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function shine(cx0, cy0, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx0 + i, cy0, BLACK);
      plot(cx0, cy0 + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx0 + i, cy0, WHITE);
      plot(cx0, cy0 + i, WHITE);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // 1. Glint traveling horizontally along curved upper gold rim
    if (t < 14) {
      const gx = 46 + t * 4.8;
      const gy = 33 - Math.pow((gx - cx) / 42, 2) * 5;
      shine(gx, gy, 4);
    }
    // 2. Gem sparkle bloom on upper-left of ruby stone
    if (t > 12 && t < 25) {
      const r = Math.round(7 * pulse(t, 12, 17, 19, 25));
      if (r >= 2) shine(73, 49, r);
    }
    // 3. Glint traveling down stem and flaring along base foot
    if (t > 22 && t < 37) {
      const k = t - 23;
      const gy = 84 + k * 2.8;
      const gx = gy > 108 ? 72 - (gy - 108) * 1.4 : 74;
      for (let j = -1; j <= 1; j++) {
        for (let i = -3; i <= 3; i++) plot(gx + i, gy + j, WHITE);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return chalice_mono;
},
function(){
const emerald_mono = (() => {
  // エメラルド　12fps・44コマ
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

  // Octagonal emerald-cut distance (tall vertical rectangle with chamfered corners)
  function octDist(x, y, hw, hh, ch) {
    const ax = Math.abs(x - 78);
    const ay = Math.abs(y - 78);
    const dBox = Math.max(ax - hw, ay - hh);
    const dDiag = (ax + ay - (hw + hh - ch)) * 0.7071;
    return Math.max(dBox, dDiag);
  }

  const base = new Uint8Array(size * size);
  // 0 transparent, 1 white, 2 black, 3 table facet (for traveling sheen wave)

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const d0 = octDist(x, y, 47, 62, 22);
      if (d0 > 0) continue;
      const idx = y * size + x;
      if (d0 > -2.8) { base[idx] = 2; continue; }

      const dx = x - 78, dy = y - 78;
      const d1 = octDist(x, y, 36, 50, 17);
      const d2 = octDist(x, y, 25, 37, 12);

      // Mitered diagonal corner facet divider lines
      const isCornerEdge = Math.abs(Math.abs(dx) - Math.abs(dy) + 14) < 1.2 && d2 > 0;
      const isStepLine = (Math.abs(d1) < 1.15) || (Math.abs(d2) < 1.25);

      if (isStepLine || (isCornerEdge && d2 > 1.5)) {
        base[idx] = 2;
        continue;
      }

      if (d2 < 0) {
        // Inner clear flat emerald table facet
        // Subtle diagonal internal crystal planes (matching 16bit slash facets)
        const s1 = (dx + dy * 0.55);
        let dens = 2.0;
        if (s1 < -10) dens = 0.8;
        else if (s1 < 2) dens = 4.2;
        else if (s1 < 14) dens = 1.6;
        else dens = 5.4;
        if (dy > 20) dens += 2.2;
        base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        // Mark interior for smooth crystal glint sweep
        if (d2 < -1.8) base[idx] = base[idx] === 2 ? 4 : 3;
      } else if (d1 < 0) {
        // Middle stepped crown bevel
        let dens;
        if (dx < -Math.abs(dy) * 0.65) dens = 1.2;        // bright left facet
        else if (dy < -Math.abs(dx) * 0.8) dens = 2.5;    // crisp pale top facet
        else if (dx > Math.abs(dy) * 0.65) dens = 7.2;    // rich shaded right facet
        else dens = 9.5;                                   // deep bottom emerald bevel
        // Corner chamfers
        if (dx < -14 && dy < -24) dens = 0.0;
        if (dx > 14 && dy > 24) dens = 11.5;
        if (dx > 14 && dy < -24) dens = 4.8;
        if (dx < -14 && dy > 24) dens = 5.5;
        base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      } else {
        // Outer pavilion rim bevel
        let dens;
        if (dx < -Math.abs(dy) * 0.65) dens = 0.6;
        else if (dy < -Math.abs(dx) * 0.8) dens = 1.0;
        else if (dx > Math.abs(dy) * 0.65) dens = 9.2;
        else dens = 11.2;
        if (dx < -18 && dy < -30) dens = 0.0;
        if (dx > 18 && dy > 30) dens = 13.0;
        if (dx < -18 && dy > 30) dens = 3.0;
        // Crisp bright reflected sliver along bottom-right outer bevel
        if (d0 > -5.5 && dx + dy > 42 && bayer[y & 3][x & 3] < 3) dens = 0;
        base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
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
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(cx + i, cy + j, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE);
      plot(cx, cy + i, WHITE);
    }
    plot(cx, cy, WHITE);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 44 + 44) % 44;
    const sweepActive = t >= 3 && t < 21;
    const sweepPos = (t - 4) * 5.2 - 38;

    for (let y = 0; y < size; y++) {
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[rowOff + x];
        if (!v) { data[rowOff + x] = 0; continue; }
        if (v === 3 || v === 4) {
          const d = (x - 78) + (y - 78) * 0.52 - sweepPos;
          if (sweepActive && d >= 0 && d <= 12) {
            data[rowOff + x] = (d < 6 || bayer[y & 3][x & 3] < 3) ? WHITE : BLACK;
          } else {
            data[rowOff + x] = v === 4 ? BLACK : WHITE;
          }
        } else {
          data[rowOff + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    if (t >= 14 && t < 30) {
      const r = Math.round(9 * pulse(t, 14, 19, 21, 30));
      if (r >= 2) sparkle(50, 36, r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return emerald_mono;
},
function(){
const keyhole_mono = (() => {
  // 鍵穴　12fps・40コマ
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

  // Slightly pointed top & bottom brass escutcheon shield plate
  const outer = [
    [78, 16], [122, 36], [124, 118], [78, 140], [32, 118], [34, 36]
  ];
  const innerRim = [
    [78, 29], [109, 44], [110, 110], [78, 127], [46, 110], [47, 44]
  ];

  // Classic keyhole shape: top circle + downward-flaring slot
  function inKeyhole(x, y) {
    if (Math.hypot(x - 78, y - 64) <= 17.5) return true;
    if (y >= 72 && y <= 104) {
      const hw = 9.5 + (y - 72) * 0.22;
      if (Math.abs(x - 78) <= hw) return true;
    }
    return false;
  }
  function distKeyhole(x, y) {
    const dc = Math.hypot(x - 78, y - 64) - 17.5;
    let ds = 999;
    if (y >= 64 && y <= 104) {
      const hw = 9.5 + Math.max(0, y - 72) * 0.22;
      ds = Math.max(Math.abs(x - 78) - hw, y - 104);
    }
    return Math.min(dc, ds);
  }

  // 0 empty, 1 white, 2 black, 3 dark keyhole interior
  const base = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dOut = polyDist(x, y, outer);
      if (dOut < 0) continue;
      const idx = y * size + x;
      if (dOut < 2.8) { base[idx] = 2; continue; }

      const dKh = distKeyhole(x, y);
      if (dKh < 0) {
        // Deep dark keyhole recess; thin inner right bevel hint
        if (dKh > -2.5 && x > 82 && y > 68 && y < 103) base[idx] = 1;
        else base[idx] = 3;
        continue;
      }

      const dIn = polyDist(x, y, innerRim);
      if (Math.abs(dIn) < 1.35 || (dKh >= 0 && dKh < 2.4)) {
        base[idx] = 2;
        continue;
      }

      // Rivet pin heads at top and bottom of escutcheon
      const rTop = Math.hypot(x - 78, y - 38);
      const rBot = Math.hypot(x - 78, y - 117);
      if (rTop < 5.0 || rBot < 5.0) {
        const rd = Math.min(rTop, rBot);
        if (rd > 3.1) base[idx] = 2;
        else base[idx] = (y < (rTop < rBot ? 37 : 116) && x < 79) ? 1 : (bayer[y & 3][x & 3] < 6 ? 2 : 1);
        continue;
      }

      // Engraved brass lighting (beveled outer border vs recessed flat central face)
      const nx = (x - 78) / 46;
      const ny = (y - 78) / 60;
      let dens;
      if (dIn < 0) {
        // Outer raised bevel
        if (x + y < 138) dens = 1.0;          // crisp sunlit upper-left bevel
        else if (x + y > 176) dens = 8.4;     // darker lower-right shadow bevel
        else dens = 3.8 + nx * 2.5 + ny * 1.5;
        if (dOut < 5.5 && x < 68 && y < 70) dens = 0; // shiny lip
      } else {
        // Inner brushed brass panel
        dens = 3.2 + (nx + 0.35) * 4.5 + (ny + 0.2) * 2.2;
        // Subtle vertical brushed metallic lines
        if ((x % 4 === 0) && dens > 2.5) dens += 1.4;
        // Crisp bright highlight band along inner left edge
        if (x > 49 && x < 56 && y > 48 && y < 105) dens = 0.2;
        // Shadow under keyhole top rim
        if (dKh < 7.0 && y < 74 && x < 78) dens += 3.8;
      }
      base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0, 14) ? 2 : 1;
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 40 + 40) % 40;
    const beamX = 110 - t * 1.75;

    for (let y = 0; y < size; y++) {
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[rowOff + x];
        if (!v) { data[rowOff + x] = 0; continue; }
        if (v === 3) {
          // Slender diagonal light shaft crossing right-to-left inside dark keyhole
          const dist = Math.abs(x + (y - 78) * 0.22 - beamX);
          if (dist < 2.2) data[rowOff + x] = WHITE;
          else if (dist < 5.5 && bayer[y & 3][x & 3] < (5.5 - dist) * 3.0) data[rowOff + x] = WHITE;
          else data[rowOff + x] = BLACK;
        } else {
          data[rowOff + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return keyhole_mono;
},
function(){
const woodenstake_mono = (() => {
  // 木の杭　12fps・36コマ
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

  // Tilted ~45 deg from flat end-grain top-right to lower-left pointed tip (sized for ~80% occ)
  const cx = 81, cy = 74;
  const cosA = 0.7071, sinA = 0.7071;

  const base = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - cx, dy = y - cy;
      // v: axis from top-right (-71) to tip (+72); u: perpendicular across thickness
      const v = -cosA * dx + sinA * dy;
      const u = sinA * dx + cosA * dy;

      if (v < -72 || v > 74) continue;

      // End-grain oval face centered at v = -57
      const endE = Math.hypot(u / 24.5, (v + 57) / 14.2);

      let hw = 24.5;
      if (v > 14) {
        // Tapered whittled point
        const t = clamp((v - 14) / 58, 0, 1);
        hw = 24.5 * (1 - t);
      }

      const inEnd = endE <= 1.0 && v < -41;
      const inBody = v >= -57 && v <= 72 && Math.abs(u) <= hw;
      if (!inEnd && !inBody) continue;

      const idx = y * size + x;
      if (inEnd) {
        // Flat cut top face with concentric growth rings & slight wood cracks
        if (endE > 0.86) { base[idx] = 2; continue; }
        const rings = Math.sin(endE * 17.5);
        const crack = Math.abs(u + 4) < 1.1 && v > -62 && v < -52;
        if (crack || (rings > 0.68 && bayer[y & 3][x & 3] < 11)) base[idx] = 2;
        else base[idx] = bayer[y & 3][x & 3] < 1.0 ? 2 : 1;
        continue;
      }

      // Main cylindrical shaft + carved chisel tip
      const edgeU = hw - Math.abs(u);
      const edgeTip = 72 - v;
      if (edgeU < 2.9 || edgeTip < 2.8) { base[idx] = 2; continue; }

      if (v < 14) {
        // Shaft: crisp longitudinal wood-grain engraving lines
        const grain = Math.sin(u * 0.78 + Math.sin(v * 0.08) * 1.6);
        const knot = Math.hypot(u - 7, v + 16);
        let dens = 2.4 + (u + 20) * 0.23;
        if (u < -10) dens = 0.8; // sunlit upper-left edge highlight
        if (u > 10) dens += 3.2; // shadowed lower-right underside
        if (grain > 0.54) dens += 5.2;
        if (Math.abs(knot - 5.2) < 1.2) dens = 13.5;
        base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0, 14) ? 2 : 1;
      } else {
        // Faceted carved point: 3 clean shaved wood planes
        const seamL = u / Math.max(1, hw);
        const carveLine = Math.abs(v - (14 + Math.cos(seamL * 1.6) * 5.2)) < 1.3;
        const ridge = Math.abs(seamL - 0.1) < 0.075;
        if (carveLine || ridge) { base[idx] = 2; continue; }
        let dens;
        if (seamL < 0.1) dens = 0.7 + (seamL + 1) * 1.1; // crisp bright shaved upper-left facet
        else dens = 5.4 + seamL * 4.4;                   // hatched shadow lower-right facet
        // Subtle adze shave grooves
        if (Math.sin(v * 1.0 + u * 0.2) > 0.74 && seamL > 0.1) dens += 3.8;
        base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0, 14) ? 2 : 1;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 36 + 36) % 36;
    const strike = pulse(t, 3, 6, 7, 10) + 1.3 * pulse(t, 10, 12, 14, 22);
    const step = Math.round(5.0 * strike);
    const ox = -step, oy = step;
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const sy = y - oy;
      if (sy < 0 || sy >= size) continue;
      const srcRow = sy * size;
      const dstRow = y * size;
      for (let x = 0; x < size; x++) {
        const sx = x - ox;
        if (sx < 0 || sx >= size) continue;
        const v = base[srcRow + sx];
        if (v) data[dstRow + x] = v === 2 ? BLACK : WHITE;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return woodenstake_mono;
},
function(){
const twentysideddie_mono = (() => {
  // 二十面ダイス　12fps・48コマ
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

  // Regular icosahedron projection centered at (0,0), radius 60
  const R = 60;
  const V = [
    [0, -R],                                  // 0 top
    [-R * 0.87, -R * 0.48],                   // 1 upper-left
    [R * 0.87, -R * 0.48],                    // 2 upper-right
    [-R * 0.87, R * 0.48],                    // 3 lower-left
    [R * 0.87, R * 0.48],                     // 4 lower-right
    [0, R],                                   // 5 bottom
    [-R * 0.46, -R * 0.22],                   // 6 inner upper-left
    [R * 0.46, -R * 0.22],                    // 7 inner upper-right
    [0, R * 0.42]                             // 8 inner bottom center
  ];

  // Crisp 10 visible triangular faces in icosahedral layout
  const faces = [
    [0, 1, 6],   // top-left crown
    [0, 6, 7],   // top center crown
    [0, 7, 2],   // top-right crown
    [1, 3, 6],   // left upper side
    [6, 3, 8],   // inner lower-left
    [6, 8, 7],   // big central inverted triangle
    [7, 8, 4],   // inner lower-right
    [7, 4, 2],   // right upper side
    [3, 5, 8],   // bottom-left skirt
    [8, 5, 4]    // bottom-right skirt
  ];

  // Gold pip dot positions centered cleanly inside triangular faces (no numerals)
  const pips = [
    [-29, -34], [29, -34], [0, -30],
    [-33, 4], [0, 5], [33, 4],
    [-19, 34]
  ];

  const cx0 = 78, cy0 = 80;
  // Precompute static die face map & distance to nearest edge (in centered local coordinates)
  const faceGrid = new Int8Array(size * size);
  const edgeGrid = new Float32Array(size * size);
  faceGrid.fill(-1);

  for (let y = 0; y < size; y++) {
    const py = y - cy0;
    for (let x = 0; x < size; x++) {
      const px = x - cx0;
      const idx = y * size + x;
      let hit = -1;
      for (let f = 0; f < faces.length; f++) {
        const tri = [V[faces[f][0]], V[faces[f][1]], V[faces[f][2]]];
        if (pointInPoly(px, py, tri)) { hit = f; break; }
      }
      if (hit < 0) continue;
      faceGrid[idx] = hit;
      const tri = [V[faces[hit][0]], V[faces[hit][1]], V[faces[hit][2]]];
      let dMin = 999;
      for (let e = 0; e < 3; e++) {
        const a = tri[e], b = tri[(e + 1) % 3];
        const d = distSeg(px, py, a[0], a[1], b[0], b[1]);
        if (d < dMin) dMin = d;
      }
      edgeGrid[idx] = dMin;
    }
  }

  // Face normal approximations (x, y) for dynamic lighting during roll
  const faceCenters = faces.map(f => {
    const a = V[f[0]], b = V[f[1]], c = V[f[2]];
    return [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
  });

  function isOuterEdge(x, y) {
    const px = x - cx0, py = y - cy0;
    for (let i = 0; i < 6; i++) {
      const order = [0, 2, 4, 5, 3, 1];
      const a = V[order[i]], b = V[order[(i + 1) % 6]];
      if (distSeg(px, py, a[0], a[1], b[0], b[1]) < 2.9) return true;
    }
    return false;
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
    const t = ((frame | 0) % 48 + 48) % 48;
    const turn = pulse(t, 4, 20, 24, 42);
    const angle = turn * Math.PI / 3;
    const up = -Math.round(7 * Math.sin(turn * Math.PI));
    const c = Math.cos(angle), s = Math.sin(angle);
    data.fill(0);

    // Precompute dynamic shading density per face under rotated light direction
    const faceDens = faceCenters.map(([fcx, fcy], fi) => {
      const rx = c * fcx - s * fcy;
      const ry = s * fcx + c * fcy;
      let d = 5.4 + (rx / R) * 6.8 + (ry / R) * 5.2;
      if (fi === 5) d -= 1.2; // central face slightly clearer
      return clamp(d, 0.8, 12.6);
    });

    for (let y = 0; y < size; y++) {
      const dy = y - cy0 - up;
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const dx = x - cx0;
        const sx = Math.round(c * dx + s * dy + cx0);
        const sy = Math.round(-s * dx + c * dy + cy0);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const si = sy * size + sx;
        const f = faceGrid[si];
        if (f < 0) continue;

        const e = edgeGrid[si];
        if (isOuterEdge(sx, sy)) { data[rowOff + x] = BLACK; continue; }
        if (e < 1.65) { data[rowOff + x] = BLACK; continue; }
        // Crisp bright white bevel highlight inside lit side of seams
        if (e < 3.4 && (f === 0 || f === 1 || f === 5 || f === 3)) {
          data[rowOff + x] = WHITE;
          continue;
        }

        // Gold pip dots embossed on facets
        const lx = sx - cx0, ly = sy - cy0;
        let onPip = false;
        for (let p = 0; p < pips.length; p++) {
          const pd = Math.hypot(lx - pips[p][0], ly - pips[p][1]);
          if (pd < 5.6) {
            data[rowOff + x] = pd > 3.6 ? BLACK : (pd < 2.2 ? WHITE : (bayer[y & 3][x & 3] < 3 ? BLACK : WHITE));
            onPip = true;
            break;
          }
        }
        if (onPip) continue;

        let dens = faceDens[f];
        // Subtle crisp hatching on darkest lower-right facets
        if (dens > 8.5 && ((x + y) % 4 === 0)) dens += 2.0;
        data[rowOff + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      }
    }

    if (t >= 10 && t < 19) {
      const r = t === 15 ? 7 : 4;
      sparkle(60, 40 + up, r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return twentysideddie_mono;
}
]);
