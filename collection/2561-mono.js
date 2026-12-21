window.pixelBatch("2561-mono",[
function(){
const dragonscale_mono = (() => {
  // 竜の鱗　12fps・48コマ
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

  // Precompute diagonal kite/diamond dragon scale in unrotated buffer
  // 0 empty, 1 white, 2 black, 3 face-white, 4 face-black (for diagonal gold sheen)
  const base = new Uint8Array(size * size);
  const cosR = Math.cos(-0.78), sinR = Math.sin(-0.78);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Transform into local upright shield-scale coordinates (u = across, v = base->tip)
      const dx = x - 78, dy = y - 78;
      const u = dx * cosR - dy * sinR;
      const v = dx * sinR + dy * cosR;

      // Plump rounded base (v < 0) tapering to pointed dragon-scale tip (v = 74)
      const vn = (v + 58) / 132;
      if (vn < 0 || vn > 1) continue;
      let halfW;
      if (vn < 0.34) {
        const s = (0.34 - vn) / 0.34;
        halfW = 55 * Math.sqrt(Math.max(0, 1 - s * s * 0.92));
      } else {
        const s = (vn - 0.34) / 0.66;
        halfW = 55 * (1 - s * s * 0.85) * (1 - s * 0.14);
      }
      // Subtle central base notch indent like 16bit top-left scale root
      const notch = (vn < 0.08 && Math.abs(u) < 11) ? (0.08 - vn) * 58 : 0;
      const edge = halfW - Math.abs(u) - notch;
      if (edge < 0) continue;

      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (edge < 3.0) { base[idx] = 2; continue; }

      // Gleaming beveled golden rim border
      if (edge < 9.5) {
        let gd = 1.6 + (u > 0 ? 3.8 : 0.0) + vn * 2.8;
        if (edge < 4.4 && u > 4) gd += 3.0;
        if (u < -8 && vn < 0.45) gd = 0.0;
        base[idx] = b < clamp(gd, 0, 14) ? 2 : 1;
        continue;
      }

      // Inner rim separator crease
      if (edge < 11.4) { base[idx] = 2; continue; }

      // Deep crimson dragon scale body with central ridge keel & diagonal vein striations
      const un = u / Math.max(1, halfW - 11);
      const ridge = Math.abs(u);
      // Central raised keel highlight
      let dens = 6.2 + (un > 0 ? un * 4.2 + 1.8 : un * 2.0) + vn * 2.0;
      if (ridge < 3.2 && un <= 0.2) dens = 1.2 + vn * 3.0;
      else if (ridge < 5.0 && un > 0) dens = 12.2;

      // Fine radiating V-chevron scale striations
      const chevron = (v - ridge * 0.55);
      const stripe = Math.sin(chevron * 0.58);
      if (stripe > 0.86) dens += 4.2;
      else if (stripe < -0.78 && un < 0.15) dens -= 3.2;

      // Classic woodcut crosshatch along lower-right armor shadow
      if (un > 0.35 && dens > 8.5 && (((x + y) & 3) === 0)) dens += 2.0;
      const isBlack = b < clamp(dens, 0, 14.5);
      base[idx] = isBlack ? 4 : 3;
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
    const ang = Math.sin(t * Math.PI / 24) * 0.11;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const sheenOn = Math.abs(ang) <= 0.08;
    const sheenPos = 82 + ((t * 4.4) % 156);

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
            if (sheenOn) {
              const d = Math.abs((px + py * 0.75) - sheenPos);
              if (d < 5.5) {
                data[rowOff + px] = (d < 3.4 || bayer[py & 3][px & 3] < 4) ? WHITE : BLACK;
                continue;
              }
            }
            data[rowOff + px] = v === 4 ? BLACK : WHITE;
          } else {
            data[rowOff + px] = v === 2 ? BLACK : WHITE;
          }
        }
      }
    }

    if (t >= 10 && t < 22) {
      const r = Math.round(7.5 * pulse(t, 10, 15, 16, 22));
      if (r >= 2) sparkle(55, 42, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dragonscale_mono;
},
function(){
const phoenixfeather_mono = (() => {
  // 不死鳥の羽　12fps・48コマ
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

  // Curved quadratic feather spine from quill base (24,132) to tip (128,28)
  const p0x = 26, p0y = 132, p1x = 64, p1y = 68, p2x = 128, p2y = 26;
  const samples = [];
  for (let i = 0; i <= 48; i++) {
    const t = i / 48, u = 1 - t;
    const x = u * u * p0x + 2 * u * t * p1x + t * t * p2x;
    const y = u * u * p0y + 2 * u * t * p1y + t * t * p2y;
    const tx = 2 * u * (p1x - p0x) + 2 * t * (p2x - p1x);
    const ty = 2 * u * (p1y - p0y) + 2 * t * (p2y - p1y);
    const len = Math.hypot(tx, ty) || 1;
    samples.push([x, y, -ty / len, tx / len, t]);
  }

  for (let y = 18; y < 140; y++) {
    for (let x = 18; x < 140; x++) {
      let bestD2 = Infinity, bestIdx = 0;
      for (let i = 0; i < samples.length; i++) {
        const s = samples[i];
        const dx = x - s[0], dy = y - s[1];
        const d2 = dx * dx + dy * dy;
        if (d2 < bestD2) { bestD2 = d2; bestIdx = i; }
      }
      if (bestD2 > 1225) continue;
      const bestD = Math.sqrt(bestD2);
      const bs = samples[bestIdx];
      const bestT = bs[4];
      const bestS = (x - bs[0]) * bs[2] + (y - bs[1]) * bs[3];
      const bestSign = bestS >= 0 ? 1 : -1;

      // Quill shaft thickness tapering toward tip
      const shaftR = (1 - bestT) * 2.5 + 0.9;
      if (bestD <= shaftR + 2.1) {
        const idx = y * size + x;
        if (bestD > shaftR) base[idx] = 2;
        else base[idx] = (bestSign > 0 && bestT > 0.25 && bayer[y & 3][x & 3] < 4) ? 2 : 1;
        continue;
      }

      // Feather vane starts at t = 0.24
      if (bestT < 0.22 || bestT > 0.995) continue;
      const vt = (bestT - 0.22) / 0.775;
      // Graceful asymmetrical plume width with characteristic sharp phoenix barb notches
      let wMax = Math.sin(Math.pow(vt, 0.72) * Math.PI) * (bestSign < 0 ? 27 : 31);
      // Flame-like layered feather notches along edges
      const notch = (Math.abs(vt - 0.32) < 0.032 && bestSign < 0) ||
                    (Math.abs(vt - 0.56) < 0.035 && bestSign > 0) ||
                    (Math.abs(vt - 0.74) < 0.028 && bestSign < 0) ||
                    (Math.abs(vt - 0.85) < 0.026 && bestSign > 0);
      if (notch) wMax *= 0.62;
      // Subtle wavy flame-barb edge contour
      wMax += Math.sin(vt * 28 + bestSign * 1.4) * 1.6;

      const absS = Math.abs(bestS);
      if (absS > wMax) continue;

      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (wMax - absS < 2.3) { base[idx] = 2; continue; }

      // Engraved barb lines sweeping diagonally outward from shaft
      const barbCoord = bestT * 42 - absS * 0.22;
      const barbLine = Math.abs((barbCoord % 1) - 0.5) > 0.37;

      // Fiery golden base (bright high-key) -> orange mid -> deep crimson engraved tip!
      let dens = 1.2 + Math.pow(vt, 1.35) * 9.8 + (bestSign > 0 ? 1.8 : -0.4);
      if (vt < 0.35 && bestSign < 0 && absS < wMax * 0.65) dens = 0.0;
      if (barbLine && absS > 6) dens += 3.2;
      if (vt > 0.72 && (absS / wMax) > 0.65) dens += 2.2;
      // Keep dramatic white highlights along central vane barbs so tip never crushes solid black
      if (vt > 0.68 && absS < 8 && !barbLine) dens -= 3.8;
      base[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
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
  function drawEmber(cx0, cy0, big) {
    const r = big ? 2.6 : 1.8;
    for (let j = -3; j <= 3; j++) {
      for (let i = -3; i <= 3; i++) {
        const d = Math.hypot(i, j);
        if (d <= r + 1.0) plot(cx0 + i, cy0 + j, d <= r * 0.68 ? WHITE : BLACK);
      }
    }
  }
  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const ang = Math.sin(t * Math.PI / 24) * 0.085;
    const dy = Math.round(Math.sin(t * Math.PI / 24 + 0.8) * 2.4);
    const cos = Math.cos(ang), sin = Math.sin(ang);

    data.fill(0);
    for (let py = 10; py < 146; py++) {
      const ry = py - 118 - dy;
      const rowOff = py * size;
      for (let px = 10; px < 146; px++) {
        const rx = px - 36;
        const sx = Math.round(rx * cos + ry * sin + 36);
        const sy = Math.round(-rx * sin + ry * cos + 118);
        if (sx >= 0 && sx < size && sy >= 0 && sy < size) {
          const v = base[sy * size + sx];
          if (v) data[rowOff + px] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    // 3 rising golden embers drifting up from the crimson plume tip
    for (let i = 0; i < 3; i++) {
      const k = (t + i * 16) % 48;
      if (k < 28) {
        const p = k / 28;
        const ex = 114 + i * 6 + Math.sin(p * 6 + i) * 4.5;
        const ey = 38 - p * 22 + dy;
        if (ey > 8 && ex < 146) drawEmber(ex, ey, p < 0.45);
      }
    }

    if (t >= 6 && t < 18) {
      const r = Math.round(6 * pulse(t, 6, 11, 12, 18));
      if (r >= 2) sparkle(98, 46 + dy, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return phoenixfeather_mono;
},
function(){
const mithrilore_mono = (() => {
  // ミスリル鉱石　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3 vein-white, 4 vein-black (for gleaming sheen)
  const base = new Uint8Array(size * size);

  const rockPts = [
    [52, 24], [84, 18], [115, 29], [134, 52], [138, 86],
    [126, 118], [100, 134], [62, 137], [34, 122], [19, 92],
    [22, 56], [34, 34]
  ];

  // Five distinct angular silver-blue mithril nuggets embedded in dark rock
  const veins = [
    [[64, 34], [86, 30], [96, 46], [82, 60], [60, 52]],
    [[34, 56], [56, 49], [61, 68], [48, 83], [31, 74]],
    [[96, 62], [118, 56], [126, 74], [112, 92], [93, 84]],
    [[48, 92], [68, 86], [76, 102], [62, 117], [44, 109]],
    [[82, 98], [102, 94], [107, 110], [92, 122], [79, 113]]
  ];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dR = polySDF(x, y, rockPts);
      if (dR < 0) continue;
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (dR < 3.0) { base[idx] = 2; continue; }

      // Check embedded glowing mithril ore lumps first
      let inVein = false;
      for (let vi = 0; vi < veins.length; vi++) {
        const pts = veins[vi];
        const dV = polySDF(x, y, pts);
        if (dV > 0) {
          if (dV < 2.5) { base[idx] = 2; inVein = true; break; }
          const cx0 = pts[0][0] + 14, cy0 = pts[0][1] + 12;
          const dx = x - cx0, dy = y - cy0;
          // Crisp bright crystalline facet division inside each nugget
          const facetLine = Math.abs(dx * 0.7 - dy * 0.8);
          let dens = 0.0;
          if (facetLine < 1.1) dens = 12.0;
          else if (dx + dy * 0.5 < -2) dens = 0.0; // stark snowy white facet
          else if (dy > 4 && dx > 0) dens = 4.2;   // pale cool shadow facet
          else dens = 1.6;
          base[idx] = b < dens ? 4 : 3;
          inVein = true;
          break;
        }
      }
      if (inVein) continue;

      // Craggy dark slate host rock with engraved geological fracture cracks
      const nx = (x - 78) / 60, ny = (y - 78) / 60;
      let dens = 7.4 + nx * 2.8 + ny * 3.2;
      // Subtle top rock lighting so boulders read round
      if (ny < -0.55 && nx < 0.25) dens -= 3.8;
      // Angular rock fracture cracks radiating between ore chunks
      const crack1 = Math.abs(distSeg(x, y, 56, 52, 74, 78));
      const crack2 = Math.abs(distSeg(x, y, 74, 78, 96, 68));
      const crack3 = Math.abs(distSeg(x, y, 74, 78, 70, 108));
      const crack4 = Math.abs(distSeg(x, y, 36, 98, 52, 86));
      if (crack1 < 1.4 || crack2 < 1.4 || crack3 < 1.4 || crack4 < 1.3) dens = 14.5;
      // Classic woodcut crag hatching
      if (dens > 8.6 && (((x + y) & 3) === 0)) dens += 2.0;
      if (dens > 11.4 && (((x - y) & 3) === 0)) dens += 1.6;
      base[idx] = b < clamp(dens, 1, 14.5) ? 2 : 1;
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
  const glintPts = [[45, 64], [76, 44], [58, 102], [110, 72], [93, 108]];

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const pos = 30 + ((t * 2.8) % 136);

    for (let y = 0; y < size; y++) {
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[rowOff + x];
        if (!v) { data[rowOff + x] = 0; continue; }
        if (v === 3 || v === 4) {
          const d = Math.abs((x + y * 0.25) - pos);
          data[rowOff + pxIndex(x)] = d < 6.0 ? WHITE : (v === 4 ? BLACK : WHITE);
        } else {
          data[rowOff + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    for (let i = 0; i < glintPts.length; i++) {
      const [gx, gy] = glintPts[i];
      const k = (t - i * 8 + 48) % 48;
      if (k < 12) {
        const r = Math.round(6.5 * pulse(k, 0, 5, 6, 12));
        if (r >= 2) sparkle(gx, gy, r);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
  function pxIndex(x) { return x; }
})();
return mithrilore_mono;
},
function(){
const orichalcum_mono = (() => {
  // オリハルコン塊　12fps・48コマ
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

  // Faceted polygonal orichalcum nugget (0 empty, 1 white, 2 black, 3/4 sheen-masked body)
  const base = new Uint8Array(size * size);
  const outer = [
    [60, 22], [96, 26], [126, 48], [136, 80], [124, 114],
    [92, 134], [52, 130], [26, 108], [20, 74], [34, 42]
  ];
  const facets = [
    { pts: [[60, 22], [96, 26], [76, 56], [34, 42]], dens: 0.4, hatch: 0 },       // bright sunlit crown
    { pts: [[34, 42], [76, 56], [56, 86], [20, 74]], dens: 2.2, hatch: 0 },       // luminous left bevel
    { pts: [[96, 26], [126, 48], [94, 72], [76, 56]], dens: 4.4, hatch: 0 },      // upper-right warm facet
    { pts: [[76, 56], [94, 72], [86, 106], [56, 86]], dens: 3.4, hatch: 0 },      // crisp center gold plane
    { pts: [[20, 74], [56, 86], [52, 130], [26, 108]], dens: 6.8, hatch: 1 },     // mid-dark lower-left
    { pts: [[94, 72], [126, 48], [136, 80], [110, 96]], dens: 8.6, hatch: 1 },    // shaded right face
    { pts: [[56, 86], [86, 106], [92, 134], [52, 130]], dens: 9.2, hatch: 1 },    // deep lower gold face
    { pts: [[86, 106], [110, 96], [136, 80], [124, 114], [92, 134]], dens: 11.2, hatch: 2 } // rich dark base facet
  ];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dOut = polySDF(x, y, outer);
      if (dOut < 0) continue;
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (dOut < 2.9) { base[idx] = 2; continue; }

      // Determine facet
      let chosen = facets[0];
      let minEdge = 999;
      for (let i = 0; i < facets.length; i++) {
        const d = polySDF(x, y, facets[i].pts);
        if (d >= 0) {
          chosen = facets[i];
          minEdge = d;
          break;
        }
      }
      // Crisp bright bevel edge highlight on upper-left ridges vs dark ink seam
      if (minEdge < 1.35) {
        base[idx] = (y < 76 && x < 92) ? 1 : 2;
        continue;
      }
      let dens = chosen.dens;
      if (chosen.hatch === 1 && (((x + y) & 3) === 0)) dens += 1.6;
      if (chosen.hatch === 2 && (((x - y) & 3) === 0)) dens += 1.6;
      // Subtle iridescent white reflected glint along bottom-right edge
      if (dOut < 6.5 && x > 92 && y > 100 && b < 4) dens = 0.0;
      base[idx] = b < clamp(dens, 0, 14) ? 4 : 3;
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
    const pos = 52 + ((t * 3.2) % 156);

    for (let y = 0; y < size; y++) {
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[rowOff + x];
        if (!v) { data[rowOff + x] = 0; continue; }
        if (v === 3 || v === 4) {
          const d = Math.abs((x + y * 0.65) - pos);
          if (d < 4.5) data[rowOff + x] = WHITE;
          else if (d < 7.8) data[rowOff + x] = bayer[y & 3][x & 3] < 4 ? WHITE : (v === 4 ? BLACK : WHITE);
          else data[rowOff + x] = v === 4 ? BLACK : WHITE;
        } else {
          data[rowOff + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    if (t >= 4 && t < 16) {
      const r = Math.round(7.5 * pulse(t, 4, 9, 10, 16));
      if (r >= 2) sparkle(66, 30, r);
    }
    if (t >= 24 && t < 36) {
      const r = Math.round(5.5 * pulse(t, 24, 29, 30, 36));
      if (r >= 2) sparkle(114, 54, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return orichalcum_mono;
},
function(){
const magicstone_mono = (() => {
  // 魔石　12fps・48コマ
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

  const base = new Uint8Array(size * size);
  const outer = [[78, 15], [126, 48], [126, 108], [78, 141], [30, 108], [30, 48]];
  const inner = [[78, 34], [106, 56], [106, 100], [78, 122], [50, 100], [50, 56]];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dOut = polySDF(x, y, outer);
      if (dOut < 0) continue;
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (dOut < 3.0) { base[idx] = 2; continue; }

      const dIn = polySDF(x, y, inner);
      // Miter lines joining outer hex corners to inner hex table
      let miter = false;
      for (let i = 0; i < 6; i++) {
        if (distSeg(x, y, outer[i][0], outer[i][1], inner[i][0], inner[i][1]) < 1.35) { miter = true; break; }
      }
      if (miter || Math.abs(dIn) < 1.45) {
        base[idx] = (x < 78 && y < 74 && miter) ? 1 : 2;
        continue;
      }

      if (dIn > 0) {
        // Deep blue-violet crystal core bed (dark around edges so breathing cyan orb glows vividly!)
        const rd = Math.hypot((x - 78) / 28, (y - 78) / 42);
        let dens = 7.2 + rd * 5.2;
        if (x < 78 && y < 70) dens -= 2.0;
        base[idx] = b < clamp(dens, 3, 14) ? 2 : 1;
      } else {
        // Outer crown facets (matching 16bit bright left/top, deep indigo-violet right/bottom)
        const dx = x - 78, dy = y - 78;
        let dens;
        if (dx < 0 && dy < -18) dens = 1.6;        // luminous upper-left
        else if (dx >= 0 && dy < -18) dens = 5.4;  // mid upper-right
        else if (dx < 0 && dy < 22) dens = 4.6;    // cool left side
        else if (dx >= 0 && dy < 22) dens = 10.6;  // deep violet right side
        else if (dx < 0) dens = 8.4;               // lower-left shade
        else dens = 12.2;                          // deepest lower-right
        if (dOut < 6.0 && dx < -10) dens = 0.0;
        if (dens > 9.0 && (((x + y) & 3) === 0)) dens += 1.6;
        base[idx] = b < clamp(dens, 0, 14.5) ? 2 : 1;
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
    const g = 0.5 + 0.5 * Math.sin(t * Math.PI / 24);
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Breathing glowing magic orb radiating from heart of gem
    const rx = 12 + g * 8;
    const ry = 17 + g * 10;
    for (let j = -28; j <= 28; j++) {
      for (let i = -21; i <= 21; i++) {
        const d = (i * i) / (rx * rx) + (j * j) / (ry * ry);
        if (d > 1.0) continue;
        const px = 78 + i, py = 78 + j;
        if (d < 0.36) plot(px, py, WHITE);
        else if (d < 0.68) plot(px, py, bayer[py & 3][px & 3] < (d - 0.36) * 14 ? BLACK : WHITE);
        else plot(px, py, bayer[py & 3][px & 3] < 8 + (d - 0.68) * 16 ? BLACK : WHITE);
      }
    }

    if (t >= 8 && t < 22) {
      const r = Math.round(8.5 * pulse(t, 8, 13, 15, 22));
      if (r >= 2) sparkle(78, 22, r);
    }
    if (t >= 28 && t < 40) {
      const r = Math.round(5.5 * pulse(t, 28, 33, 34, 40));
      if (r >= 2) sparkle(42, 50, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return magicstone_mono;
},
function(){
const starfragment_mono = (() => {
  // 星のかけら　12fps・48コマ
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

  // 5-pointed star crystal with chipped-off upper-right arm (matching 16bit silhouette)
  const starPts = [
    [72, 20],   // top apex
    [89, 58],   // inner upper-right valley
    [108, 59],  // chipped upper-right stub top!
    [114, 71],  // jagged break corner
    [98, 86],   // inner right valley
    [118, 128], // lower-right tip
    [76, 106],  // inner bottom valley
    [38, 132],  // lower-left tip
    [54, 86],   // inner left valley
    [19, 63],   // left tip
    [58, 58]    // inner upper-left valley
  ];

  // Center ridge vertex for crisp star crystal facets
  const cx = 73, cy = 78;
  const base = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const d = polySDF(x, y, starPts);
      if (d < 0) continue;
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (d < 2.8) { base[idx] = 2; continue; }

      // Check crisp facet ridge lines from center to vertices
      let onRidge = false;
      for (let i = 0; i < starPts.length; i++) {
        if (i === 2 || i === 3) continue;
        if (distSeg(x, y, cx, cy, starPts[i][0], starPts[i][1]) < 1.15) { onRidge = true; break; }
      }
      // Subtle translucent white bevel inside chipped fracture face
      const dChip = distSeg(x, y, 108, 59, 114, 71);
      if (dChip < 4.5 && x > 100) {
        base[idx] = b < 9.5 ? 2 : 1;
        continue;
      }

      // Compute angle from center to tint alternate star crystal facets (high-key pale gold!)
      const ang = Math.atan2(y - cy, x - cx);
      let dens = 1.0;
      if (ang < -1.6) dens = 0.0;                 // pure white upper-left face
      else if (ang < -0.5) dens = 2.8;            // upper-right shaded bevel
      else if (ang < 0.7) dens = 5.4;             // right-lower golden shade
      else if (ang < 1.8) dens = 4.2;             // lower face
      else if (ang < 2.7) dens = 2.2;             // lower-left bevel
      else dens = 0.0;                            // left sunlit facet

      // Slight darkening toward lower-right tips for crystal depth
      if (y > 92 && x > 78) dens += 2.2;
      if (onRidge) {
        base[idx] = (x < cx && y < cy) ? 1 : (b < 8 ? 2 : 1);
        continue;
      }
      base[idx] = b < clamp(dens, 0, 14) ? 4 : 3;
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
  const tips = [[72, 24], [24, 64], [42, 126], [113, 124]];

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const dy = Math.round(Math.sin(t * Math.PI / 24) * 4.5);
    const pos = 66 + ((t * 3.8) % 156);

    data.fill(0);
    for (let y = 0; y < size; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= size) continue;
      const srcRow = sy * size;
      const dstRow = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[srcRow + x];
        if (!v) continue;
        if (v === 3 || v === 4) {
          const d = Math.abs((x + sy * 0.7) - pos);
          data[dstRow + x] = d < 5.5 ? WHITE : (v === 4 ? BLACK : WHITE);
        } else {
          data[dstRow + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    for (let i = 0; i < tips.length; i++) {
      const [tx, ty] = tips[i];
      const k = (t - i * 11 + 48) % 48;
      if (k < 12) {
        const r = Math.round(6.5 * pulse(k, 0, 5, 6, 12));
        if (r >= 2) sparkle(tx, ty + dy, r);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return starfragment_mono;
},
function(){
const magicdust_mono = (() => {
  // 魔法の粉　12fps・48コマ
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

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const base = new Uint8Array(size * size);

  // Softly curved conical mound of sparkling fairy/magic powder
  for (let y = 32; y < 134; y++) {
    const vn = (y - 34) / 92; // 0 apex -> 1 base edge
    const halfW = vn < 0 ? 0 : Math.pow(vn, 0.94) * 58;
    const baseCurve = 122 + Math.cos(((y > 110) ? 0 : 0));
    for (let x = 16; x < 140; x++) {
      const dx = x - 78;
      // Gently rounded curved bottom base ellipse
      const bottomY = 122 + Math.sqrt(Math.max(0, 1 - (dx / 59) * (dx / 59))) * 9;
      if (y > bottomY || vn < 0) continue;
      // Organic slightly uneven powder slope edge
      const wobble = (hash2(Math.floor(x / 3), Math.floor(y / 3)) - 0.5) * 2.2;
      const edge = halfW + wobble - Math.abs(dx);
      if (edge < 0) continue;

      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      const botEdge = bottomY - y;
      if (edge < 2.6 || botEdge < 2.6) { base[idx] = 2; continue; }

      const un = dx / Math.max(1, halfW); // -1 left -> +1 right
      const n = hash2(x, y);
      const grain = hash2(x >> 1, y >> 1);
      // Airy bright shimmering left side, softly stippled engraved mid-shade on right
      let dens = 1.6 + (un + 1.0) * 3.2 + (y / bottomY) * 1.4;
      if (un < -0.25 && vn < 0.72) dens = 0.8 + vn * 1.4;
      // Glittering crystalline sand speckles (pairs of crisp white or dark dots)
      if (grain > 0.86) dens = 0.0;
      else if (grain < 0.14) dens += 3.8;
      // Fine magic dust band shimmer lines
      if (Math.abs(Math.sin(vn * 9 + un * 2.4)) > 0.9 && n > 0.55) dens -= 2.2;
      base[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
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
  function drawMote(cx0, cy0, big) {
    const r = big ? 2.4 : 1.7;
    for (let j = -3; j <= 3; j++) {
      for (let i = -3; i <= 3; i++) {
        const d = Math.hypot(i, j);
        if (d <= r + 1.0) plot(cx0 + i, cy0 + j, d <= r * 0.65 ? WHITE : BLACK);
      }
    }
  }

  const twPts = [
    [58, 92], [90, 82], [70, 109], [103, 106],
    [45, 114], [81, 66], [112, 116]
  ];

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    for (let i = 0; i < twPts.length; i++) {
      const [sx, sy] = twPts[i];
      const k = (t + i * 7) % 48;
      if (k < 10) {
        sparkle(sx, sy, (k >= 3 && k <= 6) ? 4 : 2);
      }
    }

    // 4 floating magic dust motes drifting up from the conical apex
    for (let i = 0; i < 4; i++) {
      const k = (t + i * 12) % 48;
      if (k < 32) {
        const p = k / 32;
        const mx = 78 + Math.sin(p * 6 + i * 2) * (5 + p * 8);
        const my = 36 - p * 23;
        if (my > 9) drawMote(mx, my, p < 0.4);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return magicdust_mono;
},
function(){
const ethercrystal_mono = (() => {
  // エーテル結晶　12fps・48コマ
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

  // Separate tag buffers for sequential upward pulse:
  // 0 empty, 1 white, 2 black, 3/4 center pillar, 5/6 left pillar, 7/8 right pillar
  const base = new Uint8Array(size * size);

  function drawPrism(cx0, topY, botY, hw, tilt, whiteTag, blackTag) {
    const dx = tilt;
    const pts = [
      [cx0 - dx * 0.5, topY],
      [cx0 + hw - dx * 0.25, topY + 22],
      [cx0 + hw + dx * 0.45, botY - 18],
      [cx0 + dx * 0.5, botY],
      [cx0 - hw + dx * 0.45, botY - 18],
      [cx0 - hw - dx * 0.25, topY + 22]
    ];
    for (let y = Math.floor(topY - 2); y <= Math.ceil(botY + 2); y++) {
      for (let x = Math.floor(cx0 - hw - Math.abs(tilt) - 4); x <= Math.ceil(cx0 + hw + Math.abs(tilt) + 4); x++) {
        if (x < 0 || x >= size || y < 0 || y >= size) continue;
        const d = polySDF(x, y, pts);
        if (d < 0) continue;
        const idx = y * size + x;
        const b = bayer[y & 3][x & 3];
        if (d < 2.6) { base[idx] = 2; continue; }

        const yn = (y - topY) / (botY - topY);
        const midX = cx0 + dx * (yn - 0.5);
        const lx = x - midX;
        // Facet rib dividers running length of prism
        const leftRib = midX - hw * 0.36;
        const rightRib = midX + hw * 0.36;
        const tipLine = topY + 24;
        if (Math.abs(y - tipLine) < 1.2 || Math.abs(x - leftRib) < 1.1 || Math.abs(x - rightRib) < 1.1) {
          base[idx] = Math.abs(x - leftRib) < 1.1 && y < botY - 20 ? whiteTag : 2;
          continue;
        }

        let dens;
        if (lx < -hw * 0.36) dens = 0.0;          // icy bright white left crystal plane
        else if (lx < hw * 0.36) dens = 2.6;      // translucent pale center face
        else dens = 7.4;                          // deep clear cyan shaded right plane
        if (y < tipLine) dens = lx < 0 ? 0.0 : 3.8;
        if (y > botY - 24) dens += 3.2;           // slightly darker pointed base
        base[idx] = b < clamp(dens, 0, 14) ? blackTag : whiteTag;
      }
    }
  }

  // Draw side pillars slightly angled outward first, then tall central crystal
  drawPrism(44, 52, 134, 17, -14, 5, 6);
  drawPrism(112, 52, 134, 17, 14, 7, 8);
  drawPrism(78, 18, 138, 21, 0, 3, 4);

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
    const cY = (t >= 2 && t < 20) ? 132 - (t - 2) * 6.4 : -999;
    const sY = (t >= 16 && t < 34) ? 130 - (t - 16) * 4.8 : -999;

    for (let y = 0; y < size; y++) {
      const rowOff = y * size;
      const onC = Math.abs(y - cY) <= 7.0;
      const onS = Math.abs(y - sY) <= 6.5;
      for (let x = 0; x < size; x++) {
        const v = base[rowOff + x];
        if (!v) { data[rowOff + x] = 0; continue; }
        if (v === 2) { data[rowOff + x] = BLACK; continue; }
        if (v === 1) { data[rowOff + x] = WHITE; continue; }
        if (v === 3 || v === 4) {
          data[rowOff + x] = (onC && (Math.abs(y - cY) < 4.2 || bayer[y & 3][x & 3] < 4)) ? WHITE : (v === 4 ? BLACK : WHITE);
        } else {
          data[rowOff + x] = (onS && (Math.abs(y - sY) < 4.0 || bayer[y & 3][x & 3] < 4)) ? WHITE : ((v === 6 || v === 8) ? BLACK : WHITE);
        }
      }
    }

    if (t >= 16 && t < 26) {
      const r = Math.round(7 * pulse(t, 16, 20, 21, 26));
      if (r >= 2) sparkle(78, 22, r);
    }
    if (t >= 30 && t < 40) {
      const r = Math.round(5.5 * pulse(t, 30, 34, 35, 40));
      if (r >= 2) { sparkle(37, 56, r); sparkle(119, 56, r); }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ethercrystal_mono;
},
function(){
const darkcrystal_mono = (() => {
  // 闇の結晶　12fps・48コマ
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

  const base = new Uint8Array(size * size);
  const mainShard = [[78, 16], [116, 52], [110, 112], [78, 140], [46, 112], [40, 52]];
  const leftShard = [[22, 66], [48, 48], [60, 118], [32, 110]];
  const rightShard = [[132, 72], [112, 46], [98, 118], [124, 108]];

  function fillShard(pts, leftDens, rightDens, highlightLeft) {
    for (let y = 12; y < 144; y++) {
      for (let x = 16; x < 140; x++) {
        const d = polySDF(x, y, pts);
        if (d < 0) continue;
        const idx = y * size + x;
        const b = bayer[y & 3][x & 3];
        if (d < 2.8) { base[idx] = 2; continue; }
        // Crisp bright rim bevel on sharp obsidian edge so silhouette never crushes into blob!
        if (highlightLeft && d < 5.6 && x < 84) {
          base[idx] = b < 2.0 ? 2 : 1;
          continue;
        }
        const midX = (pts[0][0] + pts[2][0]) * 0.5;
        if (Math.abs(x - midX) < 1.3 && y < 126) { base[idx] = 1; continue; } // sharp glowing vertical crystal spine
        let dens = x < midX ? leftDens : rightDens;
        if (y > 96) dens += 2.2;
        if (dens > 9.5 && (((x + y) & 3) === 0)) dens += 1.6;
        base[idx] = b < clamp(dens, 1, 14.5) ? 2 : 1;
      }
    }
  }

  fillShard(leftShard, 7.6, 12.2, true);
  fillShard(rightShard, 9.8, 13.0, false);
  fillShard(mainShard, 8.8, 12.6, true);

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

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const glow = 0.5 + 0.5 * Math.sin(t * Math.PI / 24);
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Eerie pulsing luminous violet core in pitch-black obsidian heart
    const rx = 11 + glow * 6.5;
    const ry = 16 + glow * 8.0;
    for (let j = -25; j <= 25; j++) {
      for (let i = -18; i <= 18; i++) {
        const d = (i * i) / (rx * rx) + (j * j) / (ry * ry);
        if (d > 1.0) continue;
        const px = 78 + i, py = 78 + j;
        if (d < 0.34) plot(px, py, WHITE);
        else if (d < 0.72) plot(px, py, bayer[py & 3][px & 3] < (d - 0.34) * 16 ? BLACK : WHITE);
        else plot(px, py, bayer[py & 3][px & 3] < 10 + (d - 0.72) * 14 ? BLACK : WHITE);
      }
    }

    // Shifting sharp highlights along obsidian facets
    if (glow > 0.42) {
      for (let k = 0; k < 14; k++) {
        plot(46 - k * 0.25, 58 + k * 2, WHITE);
        plot(112 + k * 0.15, 54 + k * 1.4, WHITE);
      }
    }
    if (glow > 0.78) sparkle(78, 78, 6);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return darkcrystal_mono;
},
function(){
const holybranch_mono = (() => {
  // 聖なる枝　12fps・48コマ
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

  // Tapered curved silver god-tree twig + left bud twig + two young golden leaves
  const mainSegs = [[26, 128, 60, 94, 5.2, 4.0], [60, 94, 88, 64, 4.0, 3.2], [88, 64, 108, 44, 3.2, 2.4]];
  const sideTwig = [[60, 94, 48, 60, 3.0, 2.2], [48, 60, 44, 48, 2.2, 1.8]];

  function drawBranchSegs(segs) {
    for (const [ax, ay, bx, by, r0, r1] of segs) {
      const steps = 40;
      for (let i = 0; i <= steps; i++) {
        const k = i / steps;
        const cx0 = ax + (bx - ax) * k, cy0 = ay + (by - ay) * k;
        const rad = r0 + (r1 - r0) * k;
        for (let py = Math.floor(cy0 - rad - 3); py <= Math.ceil(cy0 + rad + 3); py++) {
          for (let px = Math.floor(cx0 - rad - 3); px <= Math.ceil(cx0 + rad + 3); px++) {
            const d = Math.hypot(px - cx0, py - cy0);
            if (d > rad + 2.4) continue;
            const idx = py * size + px;
            if (d > rad) { if (!base[idx]) base[idx] = 2; }
            else {
              const side = (px - cx0) + (py - cy0);
              base[idx] = (side > rad * 0.45 && bayer[py & 3][px & 3] < 6) ? 2 : 1;
            }
          }
        }
      }
    }
  }

  function drawGoldenLeaf(cx0, cy0, ang, rx, ry) {
    const cos = Math.cos(ang), sin = Math.sin(ang);
    for (let y = Math.floor(cy0 - ry - 10); y <= Math.ceil(cy0 + ry + 10); y++) {
      for (let x = Math.floor(cx0 - rx - 10); x <= Math.ceil(cx0 + rx + 10); x++) {
        if (x < 0 || x >= size || y < 0 || y >= size) continue;
        const u = (x - cx0) * cos + (y - cy0) * sin;
        const v = -(x - cx0) * sin + (y - cy0) * cos;
        const e = Math.hypot(u / rx, v / ry);
        // Pointed almond leaf shape
        const pinch = Math.max(0, 1 - (Math.abs(u) / rx));
        const maxV = ry * Math.pow(pinch, 0.72) * (1 + Math.abs(u) / rx * 0.35);
        const edge = maxV - Math.abs(v);
        if (Math.abs(u) > rx || edge < 0) continue;
        const idx = y * size + x;
        const b = bayer[y & 3][x & 3];
        if (edge < 2.6) { base[idx] = 2; continue; }
        // Luminous gold center vein + crisp leaf shading
        if (Math.abs(v) < 1.3 && Math.abs(u) < rx * 0.8) { base[idx] = 1; continue; }
        let dens = 1.6 + (v / maxV + 0.6) * 2.8 + (u / rx + 0.5) * 2.0;
        if (v < 0 && u < rx * 0.2) dens = 0.0;
        base[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
      }
    }
  }

  function drawBud(cx0, cy0, r) {
    for (let y = cy0 - r - 3; y <= cy0 + r + 3; y++) {
      for (let x = cx0 - r - 3; x <= cx0 + r + 3; x++) {
        const d = Math.hypot(x - cx0, y - cy0);
        if (d > r + 2.4) continue;
        const idx = y * size + x;
        if (d > r) base[idx] = 2;
        else {
          let dens = 1.0 + ((x - cx0 + y - cy0) / (r * 2)) * 4.2;
          if (x < cx0 && y < cy0) dens = 0.0;
          base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0, 14) ? 2 : 1;
        }
      }
    }
  }

  drawBranchSegs(mainSegs);
  drawBranchSegs(sideTwig);
  drawGoldenLeaf(95, 34, -1.25, 22, 11);
  drawGoldenLeaf(121, 56, -0.15, 22, 11);
  drawBud(45, 42, 9);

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
    const ang = Math.sin(t * Math.PI / 24) * 0.065;
    const cos = Math.cos(ang), sin = Math.sin(ang);

    data.fill(0);
    for (let py = 8; py < 148; py++) {
      const ry = py - 126;
      const rowOff = py * size;
      for (let px = 8; px < 148; px++) {
        const rx = px - 28;
        const sx = Math.round(rx * cos + ry * sin + 28);
        const sy = Math.round(-rx * sin + ry * cos + 126);
        if (sx >= 0 && sx < size && sy >= 0 && sy < size) {
          const v = base[sy * size + sx];
          if (v) data[rowOff + px] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    if (t >= 2 && t < 16) {
      const r = Math.round(6.5 * pulse(t, 2, 7, 9, 16));
      if (r >= 2) sparkle(98, 22, r);
    }
    if (t >= 18 && t < 32) {
      const r = Math.round(6 * pulse(t, 18, 23, 25, 32));
      if (r >= 2) sparkle(126, 52, r);
    }
    if (t >= 30 && t < 44) {
      const r = Math.round(5.5 * pulse(t, 30, 35, 37, 44));
      if (r >= 2) sparkle(44, 38, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return holybranch_mono;
}
]);
