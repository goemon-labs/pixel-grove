window.pixelBatch("2091-16bit",[
function(){
const recycle_16bit = (() => {
  // リサイクル　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 38, 30],      // 1: K crisp dark green-black outline
    [12, 74, 42],      // 2: fold deep emerald shadow
    [18, 122, 56],     // 3: ribbon lower shade
    [34, 178, 72],     // 4: vibrant green mid
    [84, 228, 96],     // 5: bright leaf green
    [164, 250, 124],   // 6: lime highlight bevel
    [234, 255, 204],   // 7: crisp specular glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function wavePulse(t, center, width) {
    let d = Math.abs(t - center);
    d = Math.min(d, N - d);
    if (d >= width) return 0;
    return 0.5 * (1 + Math.cos((d / width) * Math.PI));
  }

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    grid[iy * S + ix] = c;
  }

  // Exact point-in-convex-polygon (handles arbitrary winding via all >= 0 or all <= 0)
  function pointInPoly(px, py, pts) {
    let pos = false, neg = false;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      const cross = (b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0]);
      if (cross > 0) pos = true;
      else if (cross < 0) neg = true;
      if (pos && neg) return false;
    }
    return true;
  }

  function rotPt(x, y, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    return [x * c - y * s, x * s + y * c];
  }

  function drawFoldedArrow(cx, cy, ang, ext, glow) {
    // Canonical Arrow 0 sits around the top vertex and sweeps clockwise DOWN-RIGHT along the right side!
    // Triangle equilateral side vertices (centered at 0,0):
    //   Top vertex V0 = (0, -21), Bottom-right V1 = (18.2, 10.5), Bottom-left V2 = (-18.2, 10.5)
    // Outward normal of edge V0->V1 is (cos(-30), sin(-30)) = (0.866, -0.5)
    // Direction along edge V0->V1 is (cos(60), sin(60)) = (0.5, 0.866)
    // Back fold piece bends from incoming left-edge direction up to the top corner (-2, -20).
    //
    // Build BOTH pieces cleanly as crisp polygons in canonical coords, rotate by `ang`,
    // and rasterize with 1px inner dark fold crease separating front shaft over back fold!

    // 1. Back folded tail (tucked under top corner, descending slightly down-left along left side)
    const backPolyLocal = [
      [-1.1, -26.4],   // outer top peak behind bend
      [-12.8, -6.2],   // outer tail tip (bottom-left edge)
      [-2.4, -0.2],    // inner tail tip
      [4.9, -14.2],    // inner tucked under front bend
    ];
    const backPoly = backPolyLocal.map(([x, y]) => {
      const [rx, ry] = rotPt(x, y, ang);
      return [cx + rx, cy + ry];
    });

    // 2. Front outgoing shaft + broad flat-backed arrowhead sweeping along edge V0->V1
    const uX = 0.5, uY = 0.866;
    const nX = 0.866, nY = -0.5;
    const oX = 0.0, oY = -21.4;
    function toEdge(a, b) {
      const lx = oX + a * uX + b * nX;
      const ly = oY + a * uY + b * nY;
      const [rx, ry] = rotPt(lx, ly, ang);
      return [cx + rx, cy + ry];
    }

    const shaftEnd = 11.6 + ext;
    const tipEnd = shaftEnd + 9.8;
    const halfShaft = 5.4;
    const halfHead = 9.7;

    // Front shaft polygon (curved beveled top cap overlaps back fold crisply)
    const shaftPoly = [
      toEdge(-5.6, -halfShaft + 1.4),
      toEdge(-4.2, halfShaft + 0.1),
      toEdge(shaftEnd, halfShaft),
      toEdge(shaftEnd, -halfShaft),
    ];

    // Broad triangular arrowhead polygon
    const headPoly = [
      toEdge(shaftEnd - 0.8, -halfHead),
      toEdge(shaftEnd - 0.8, halfHead),
      toEdge(tipEnd, 0),
    ];

    // Axis-aligned bounding scan
    const minX = 2, maxX = S - 3, minY = 2, maxY = S - 3;

    // Draw back fold first (deep emerald shadow + beveled edge)
    const bOut = new Uint8Array(S * S);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        if (pointInPoly(x, y, backPoly)) bOut[y * S + x] = 1;
      }
    }
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const idx = y * S + x;
        if (!bOut[idx]) continue;
        const edge = !bOut[idx - 1] || !bOut[idx + 1] || !bOut[idx - S] || !bOut[idx + S];
        const lit = -((x - cx) * 0.55 + (y - cy) * 0.82);
        let c = 2;
        if (edge && lit > 2) c = 3;
        else if (x - cx < -6 && y - cy < 0) c = 3;
        setPx(x, y, c);
      }
    }

    // Draw front shaft + arrowhead in a clean mask so we can stamp crisp 1px dark fold seam
    // separating it from the back folded tail AND from neighboring arrows!
    const fMask = new Uint8Array(S * S);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        if (pointInPoly(x, y, shaftPoly) || pointInPoly(x, y, headPoly)) {
          fMask[y * S + x] = 1;
        }
      }
    }

    // Stamp 1px dark outline seam where front shaft/head overlaps back fold
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const idx = y * S + x;
        if (fMask[idx] || !bOut[idx]) continue;
        if (fMask[idx - 1] || fMask[idx + 1] || fMask[idx - S] || fMask[idx + S]) {
          grid[idx] = 1;
        }
      }
    }

    // Fill front arrow with bright stepped 16bit bevel shading + clockwise pulse glint
    const [duX, duY] = rotPt(uX, uY, ang);
    const [dnX, dnY] = rotPt(nX, nY, ang);
    const [roX, roY] = rotPt(oX, oY, ang);

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const idx = y * S + x;
        if (!fMask[idx]) continue;

        const rx = x - (cx + roX);
        const ry = y - (cy + roY);
        const along = rx * duX + ry * duY;
        const perp = rx * dnX + ry * dnY;

        const isEdge = !fMask[idx - 1] || !fMask[idx + 1] || !fMask[idx - S] || !fMask[idx + S];
        // Global light direction from upper-left (-0.65, -0.76)
        const nLit = -(dnX * 0.65 + dnY * 0.76);
        const isHead = along >= shaftEnd - 0.8;

        let c = 4;
        if (isEdge) {
          if (along < -2.5) c = 5;
          else if (perp * (nLit >= 0 ? 1 : -1) > 1.0) c = 6;
          else if (isHead && along < shaftEnd + 0.8) c = 3;
          else c = 3;
        } else {
          if (perp * (nLit >= 0 ? 1 : -1) > 1.8) c = 5;
          else if (perp * (nLit >= 0 ? 1 : -1) < -2.0) c = 3;
          if (isHead && along > shaftEnd + 3.0 && nLit >= -0.2) c = 5;
        }

        // Crisp bevel highlight on top-left corner edge
        if (along < 1.5 && perp > 1.5 && y < cy + 4) c = 6;

        // Traveling bright lime/white flash when arrow extends clockwise
        if (glow > 0.12) {
          const wave = -1 + (1 - glow) * (tipEnd + 2);
          if (isHead && glow > 0.3) {
            c = c >= 5 ? 7 : Math.min(6, c + 1);
          } else if (Math.abs(along - wave) < 4.5 && c >= 4) {
            c = c === 6 ? 7 : Math.min(6, c + 1);
          }
        }

        grid[idx] = c;
      }
    }
  }

  function flushWithOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Clockwise sequential arrow extension starting from the top arrow!
    const p0 = wavePulse(t, 8, 9);
    const p1 = wavePulse(t, 24, 9);
    const p2 = wavePulse(t, 40, 9);

    const cx = 34, cy = 37;
    const angles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];
    const pulses = [p0, p1, p2];

    for (let i = 0; i < 3; i++) {
      drawFoldedArrow(cx, cy, angles[i], pulses[i] * 3.8, pulses[i]);
    }

    flushWithOutline();
    return canvas;
  };
})();
return recycle_16bit;
},
function(){
const infinity_16bit = (() => {
  // 無限大　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [24, 18, 52],      // 1: K deep indigo outline
    [42, 32, 108],     // 2: crossing shadow / deep violet
    [68, 52, 174],     // 3: blue-violet shadow
    [108, 86, 232],    // 4: vivid blue-violet mid
    [148, 134, 255],   // 5: bright periwinkle
    [212, 208, 255],   // 6: lavender glow tail
    [255, 255, 255],   // 7: pure white traveling light
  ];

  const SAMPLES = 288;
  const ptsX = new Float32Array(SAMPLES);
  const ptsY = new Float32Array(SAMPLES);
  const overFlag = new Uint8Array(SAMPLES);

  const cx = 35, cy = 35;
  const rx = 23.0, ry = 12.6;
  for (let i = 0; i < SAMPLES; i++) {
    const u = (i / SAMPLES) * Math.PI * 2;
    ptsX[i] = cx + rx * Math.sin(u);
    ptsY[i] = cy + ry * Math.sin(2 * u);
    // Branch sloping down-right (cos(u) > 0) passes OVER at the center crossing
    overFlag[i] = Math.cos(u) >= 0 ? 1 : 0;
  }

  const grid = new Uint8Array(S * S);
  const overMask = new Uint8Array(S * S);

  function stampLoopOutline() {
    const r = 5.65, r2 = r * r;
    for (let i = 0; i < SAMPLES; i++) {
      const px = ptsX[i], py = ptsY[i];
      const x0 = Math.max(1, Math.floor(px - r));
      const x1 = Math.min(S - 2, Math.ceil(px + r));
      const y0 = Math.max(1, Math.floor(py - r));
      const y1 = Math.min(S - 2, Math.ceil(py + r));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x - px, dy = y - py;
          if (dx * dx + dy * dy <= r2) grid[y * S + x] = 1;
        }
      }
    }
  }

  function stampBand(targetOver, crossingOutlineOnly) {
    const r = crossingOutlineOnly ? 5.65 : 4.65;
    const r2 = r * r;
    for (let i = 0; i < SAMPLES; i++) {
      if (overFlag[i] !== targetOver) continue;
      const px = ptsX[i], py = ptsY[i];
      const distCenter = Math.hypot(px - cx, py - cy);
      if (crossingOutlineOnly && distCenter > 10.5) continue;

      const x0 = Math.max(1, Math.floor(px - r));
      const x1 = Math.min(S - 2, Math.ceil(px + r));
      const y0 = Math.max(1, Math.floor(py - r));
      const y1 = Math.min(S - 2, Math.ceil(py + r));

      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x - px, dy = y - py;
          const d2 = dx * dx + dy * dy;
          if (d2 > r2) continue;
          const idx = y * S + x;

          if (crossingOutlineOnly) {
            grid[idx] = 1;
            overMask[idx] = 1;
            continue;
          }

          if (targetOver === 1 && distCenter < 10.5) {
            overMask[idx] = 1;
          }

          const topLight = -(dx * 0.45 + dy * 0.89) / r;
          const radial = Math.sqrt(d2) / r;

          let c = 4;
          if (topLight > 0.48) c = 5;
          else if (topLight > 0.25 && radial > 0.48) c = 5;
          else if (topLight < -0.45) c = 3;
          else if (topLight < -0.22 && radial > 0.55) c = 3;

          if (dy < -1.8 && radial > 0.52 && topLight > 0.36) c = 6;

          if (targetOver === 0 && distCenter < 10.5) {
            c = distCenter < 7.5 ? 2 : Math.min(c, 3);
          }

          grid[idx] = c;
        }
      }
    }
  }

  // Dedicated final pass so adjacent ribbon samples NEVER overwrite the traveling white comet!
  function stampComet(headIdx) {
    const tailLen = 46;
    for (let lag = tailLen; lag >= 0; lag--) {
      const i = (headIdx - lag + SAMPLES) % SAMPLES;
      const px = ptsX[i], py = ptsY[i];
      const isUnder = overFlag[i] === 0;
      const r = lag <= 10 ? 3.5 : lag <= 22 ? 3.1 : 2.6;
      const r2 = r * r;
      const color = lag <= 13 ? 7 : lag <= 28 ? 6 : 5;

      const x0 = Math.max(1, Math.floor(px - r));
      const x1 = Math.min(S - 2, Math.ceil(px + r));
      const y0 = Math.max(1, Math.floor(py - r));
      const y1 = Math.min(S - 2, Math.ceil(py + r));

      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x - px, dy = y - py;
          if (dx * dx + dy * dy > r2) continue;
          const idx = y * S + x;
          // Keep 1px dark outer border intact and respect crossing occlusion!
          if (grid[idx] <= 1) continue;
          if (isUnder && overMask[idx]) continue;
          if (color > grid[idx]) grid[idx] = color;
        }
      }
    }
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = grid[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    overMask.fill(0);
    // Comet sweeps continuously around BOTH loops (right loop -> crossing -> left loop -> crossing)
    const headIdx = Math.floor(((t / N) * SAMPLES + 52) % SAMPLES);

    stampLoopOutline();
    stampBand(0, false);
    stampBand(1, true);
    stampBand(1, false);
    stampComet(headIdx);

    flush();
    return canvas;
  };
})();
return infinity_16bit;
},
function(){
const percent_16bit = (() => {
  // パーセント　12fps・48コマ
  const S = 66;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [42, 18, 28],      // 1: K deep plum-brown outline
    [136, 36, 22],     // 2: deep burnt shadow
    [204, 68, 22],     // 3: rich lower orange
    [245, 118, 28],    // 4: vivid tangerine mid
    [255, 168, 52],    // 5: bright warm orange
    [255, 218, 108],   // 6: golden bevel highlight
    [255, 249, 206],   // 7: crisp specular gloss
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function pulse(t, center, width) {
    let d = Math.abs(t - center);
    d = Math.min(d, N - d);
    if (d >= width) return 0;
    const u = d / width;
    return 0.5 * (1 + Math.cos(u * Math.PI));
  }

  function flushWithOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function drawRing(cx, cy, rOuter, rInner, p) {
    const x0 = Math.max(1, Math.floor(cx - rOuter - 1));
    const x1 = Math.min(S - 2, Math.ceil(cx + rOuter + 1));
    const y0 = Math.max(1, Math.floor(cy - rOuter - 1));
    const y1 = Math.min(S - 2, Math.ceil(cy + rOuter + 1));

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > rOuter || d < rInner) continue;

        // 3D torus bevel + top-left lighting
        const lit = -(dx * 0.68 + dy * 0.73) / rOuter;
        const mid = (rOuter + rInner) * 0.5;
        const ringPos = (d - rInner) / (rOuter - rInner);
        const rim = ringPos > 0.76 || ringPos < 0.24;

        let c = 4;
        if (ringPos > 0.80 && dy > 1.5 && dx > -2) {
          c = 2;
        } else if (lit > 0.42) {
          c = ringPos > 0.45 && ringPos < 0.75 ? 6 : 5;
        } else if (lit > 0.14) {
          c = 5;
        } else if (lit < -0.42) {
          c = rim ? 2 : 3;
        } else if (lit < -0.14) {
          c = 3;
        }

        // Crisp curved top-left specular gleam
        if (dx < -1.5 && dy < -1.5 && Math.abs(d - mid) < 1.8 && dx + dy < -6.5) {
          c = p > 0.25 ? 7 : 6;
        }
        // Subtle inner rim catchlight at bottom-right inside hole
        if (dx > 1.0 && dy > 1.0 && ringPos < 0.24) {
          c = 5;
        }

        // Pulse brightening
        if (p > 0.35 && c < 7) {
          if (lit > 0.2 && ringPos > 0.28 && ringPos < 0.72) c = p > 0.72 ? 7 : 6;
          else if (c === 4) c = 5;
          else if (c === 3) c = 4;
        }

        grid[y * S + x] = c;
      }
    }
  }

  function drawSlash(sheenPos) {
    const ax = 12.5, ay = 52.5;
    const bx = 53.5, by = 13.5;
    const vx = bx - ax, vy = by - ay;
    const vLen2 = vx * vx + vy * vy;
    const r = 4.65;

    for (let y = 6; y < S - 6; y++) {
      for (let x = 6; x < S - 6; x++) {
        const px = x - ax, py = y - ay;
        const proj = Math.max(0, Math.min(1, (px * vx + py * vy) / vLen2));
        const cx = ax + proj * vx, cy = ay + proj * vy;
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;

        // Top-left bevel perpendicular to slash
        const lit = -(dx * 0.68 + dy * 0.73) / r;
        let c = 4;
        if (lit > 0.45) c = 6;
        else if (lit > 0.12) c = 5;
        else if (lit < -0.52) c = 2;
        else if (lit < -0.15) c = 3;

        // Diagonal glossy sheen sweeping from bottom-left (proj=0) up to top-right (proj=1)
        const sDist = Math.abs(proj - sheenPos + lit * 0.05);
        if (sDist < 0.075 && lit > -0.45) {
          c = lit > 0.05 ? 7 : 6;
        } else if (sDist < 0.16 && c >= 4) {
          c = Math.min(6, c + 1);
        }

        grid[y * S + x] = c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Sheen rises cleanly along slash from bottom-left to top-right
    const sheenPos = -0.25 + ((t + 4) % N) / (N * 0.72);
    // Rings pulse in order: top-left ring then bottom-right ring
    const pTop = pulse(t, 16, 10);
    const pBot = pulse(t, 34, 10);

    drawSlash(sheenPos);
    drawRing(18.5, 19.0, 10.6 + pTop * 1.4, 4.1 + pTop * 0.2, pTop);
    drawRing(47.5, 47.0, 10.6 + pBot * 1.4, 4.1 + pBot * 0.2, pBot);

    flushWithOutline();
    return canvas;
  };
})();
return percent_16bit;
},
function(){
const dislike_16bit = (() => {
  // 低評価　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    K: "#221628",
    // Blue sleeve cuff
    a: "#152f6e", b: "#1e5ec4", c: "#3494f2", d: "#78d2ff", w: "#d9f4ff",
    // Button silver
    s: "#8ea0bd", W: "#ffffff",
    // Warm skin hand & thumb
    h: "#8a3c32", r: "#bd6043", o: "#e68e5c", p: "#ffbb86", y: "#ffe4be",
    // Fingernail / glint
    n: "#fff3df",
  };

  const cuff = { x: 7, y: 12, rows: [
    "..KKKKKKKKKKK...",
    ".KKdddddddddKK..",
    "KKdwwwwwwwwwcKK.",
    "KKdcccccccccbaK.",
    "KKdcccccccccbaK.",
    "KKdcccccccccbaK.",
    "KKdcccccccccbaK.",
    "KKdcccccccccbaK.",
    "KKdcccccccccbaK.",
    "KKdbbbbbbbbbbaK.",
    "KKdbbbbbbbbbbaK.",
    "KKdbbbbbbbbbbaK.",
    "KKdbbbbbbbbbbaK.",
    "KKdbbbbbbbbbbaK.",
    "KKdbbbbbbbbbbaK.",
    "KKdbbbbbbbbbbaK.",
    "KKdbbbbbbbbbbaK.",
    "KKdaabbbbbbbaaK.",
    "KKdaabsssbbaaaK.",
    "KKdaasWWWsaaaaK.",
    "KKdaasWWssaaaaK.",
    "KKdaabsssbbaaaK.",
    "KKdaaaaaaaaaaaK.",
    "KKdaaaaaaaaaaaK.",
    ".KKaaaaaaaaaaKK.",
    "..KKKKKKKKKKKK..",
  ] };

  const thumb = { x: 25, y: 31, rows: [
    "....KKKKKKKK...",
    "...Kpoooooork..",
    "..KKppooooorKK.",
    "..KppoooooorhK.",
    ".KKppooooorhhK.",
    ".KppoooooorhKK.",
    ".KppooooorhhK..",
    "KKyppoooorhhK..",
    "KyppooooorhhK..",
    "KyppooooorhhK..",
    "KypooooorhhKK..",
    "KyppoooorhhK...",
    "KypooooorhhK...",
    "KnyyoooorhhK...",
    "KnnyooorhhhK...",
    "KnnyoooorhKK...",
    "KnyooooorhK....",
    ".KpooooorhK....",
    ".KpooorhhKK....",
    "..KoorhhhK.....",
    "..KKhhhKK......",
    "...KKKKK.......",
  ] };

  const fist = { x: 20, y: 10, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKK.......",
    "...KKyyyyyyyyyyyyyyyyyyyyyyyKK.....",
    "..KyyyyyyyppppppppppppppppppprKK...",
    ".KyyppppppppppppppppppppppppoorrK..",
    "KKypppppppppppppppppppppppppooorK..",
    "KppooooooooooooooopppppppppppoorrK.",
    "KppooooooooooooooooooooooooooorrhK.",
    "KppoooooooooooooooooooooooooorhhhK.",
    "KppoooooooKKKKKKKKKKKKKKKKKKKKKKK..",
    "KppoooooooKKpppooooooooooooooorrrK.",
    "KppooooooooKKppoooooooooooooooorhKK",
    "KppooooooooKKppooooooooooooooorhhKK",
    "KppooooooooKKroooooooooooooooorhhK.",
    "KppoooooooKKhrhKKKKKKKKKKKKKKKKKK..",
    "KppooooooooKKpppoooooooooooooorrK..",
    "KppooooooooKKppoooooooooooooorhhKK.",
    "KppooooooooKKrooooooooooooooorhhKK.",
    "KppoooooooKKhrhKKKKKKKKKKKKKKKKKK..",
    "KppooooooooKKpppoooooooooooorrrK...",
    "KppooooooooKKroooooooooooooorhhKK..",
    "KppoooooooKKhrhKKKKKKKKKKKKKKKKK...",
    "KppooooooooKKrooooooooooooorrrK....",
    "KKrooooooooorrrooooooooooorhhKK....",
    ".KKroooooooorrrhhKKKKKhhhhhhKK.....",
    "..KKrrrrrrrhhhKKKK...KKKKKKKK......",
    "...KKKKKKKKKKK.....................",
  ] };

  // Clean small emphasis accent lines when thumb thrusts down hard
  function dot(x, y, c) {
    if (c === "." || c === undefined) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    ctx.fillStyle = PAL[c] || PAL.K;
    ctx.fillRect(ix, iy, 1, 1);
  }

  function paint(part, dx, dy) {
    for (let j = 0; j < part.rows.length; j++) {
      const row = part.rows[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === "k") ch = "K";
        dot(part.x + i + dx, part.y + j + dy, ch);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // Slight anticipation lift, then punchy downward thrust, then smooth return
    const lift = pulse(t, 2, 7, 9, 13);
    const thrust = pulse(t, 12, 19, 24, 38);
    const handDy = Math.round(-1.5 * lift + 3.0 * thrust);
    const cuffDy = Math.round(-0.8 * lift + 1.4 * thrust);
    const thumbDy = Math.round(-1.5 * lift + 6.2 * thrust);

    // Draw thumb first so upper edge cleanly sits behind curled palm shadow
    paint(thumb, Math.round(thrust * 0.5), thumbDy);
    // Fist sits solidly overlapping top root of thumb
    paint(fist, 0, handDy);
    // Blue sleeve cuff overlaps left wrist
    paint(cuff, 0, cuffDy);

    // Brief glossy top highlight sweeping along knuckles during return
    if (t >= 26 && t <= 36) {
      const gx = 25 + (t - 26) * 2;
      dot(gx, 11 + handDy, "W");
      dot(gx + 1, 11 + handDy, "W");
      dot(gx + 2, 12 + handDy, "y");
    }

    return canvas;
  };
})();
return dislike_16bit;
},
function(){
const terminal_16bit = (() => {
  // コマンド画面　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 15, 30],      // 1: K crisp dark outline
    // Dark navy casing
    [22, 27, 52],      // 2: casing deep shadow / 3D lip
    [36, 44, 78],      // 3: casing mid navy
    [60, 74, 118],     // 4: casing upper bevel
    [98, 118, 168],    // 5: casing corner glint
    // Blue top header bar
    [20, 62, 148],     // 6: header bar deep blue
    [34, 108, 224],    // 7: header bar mid blue
    [76, 170, 255],    // 8: header bar bright blue
    [164, 224, 255],   // 9: header bar highlight / sheen
    // Inner dark screen
    [10, 14, 28],      // 10: screen top inner shadow
    [15, 20, 40],      // 11: screen base black-navy
    [21, 28, 52],      // 12: screen subtle lower glow
    // Green chevron `>`
    [14, 76, 44],      // 13: chevron deep green shadow
    [28, 174, 78],     // 14: chevron mid green
    [98, 245, 126],    // 15: chevron bright green
    [208, 255, 208],   // 16: chevron specular
    // White underscore `_`
    [136, 158, 198],   // 17: underscore shadow bevel
    [222, 236, 255],   // 18: underscore cool tint
    [255, 255, 255],   // 19: underscore pure white
  ];

  const grid = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = grid[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function fillRect(x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) grid[y * S + x] = c;
    }
  }

  function drawChevron(ox, oy, glow) {
    // Bold right-pointing `>` shape with crisp 3D shadow
    // Two diagonal arms meeting at tip (ox+10, oy+7)
    const rows = [
      "KKK...........",
      "KggKK.........",
      "KgggKK........",
      ".KgggKK.......",
      "..KgggKK......",
      "...KgggKK.....",
      "....KgggKK....",
      ".....KgggKK...",
      "....KgggKK....",
      "...KgggKK.....",
      "..KgggKK......",
      ".KgggKK.......",
      "KgggKK........",
      "KggKK.........",
      "KKK...........",
    ];
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch === ".") continue;
        let c = 13;
        if (ch === "g") {
          if (j <= 3) c = glow ? 16 : 15;
          else if (j >= 10) c = 14;
          else if (i >= 4 && j >= 6 && j <= 8) c = glow ? 16 : 15;
          else c = 15;
        } else {
          c = 13;
        }
        grid[(oy + j) * S + (ox + i)] = c;
      }
    }
    // Crisp specular edge pixels along top inner edge
    grid[(oy + 1) * S + (ox + 1)] = 16;
    grid[(oy + 2) * S + (ox + 2)] = 16;
    grid[(oy + 3) * S + (ox + 3)] = 16;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Outer casing rounded rect: x=7..60 (54px), y=11..56 (46px)
    const x0 = 7, y0 = 11, x1 = 60, y1 = 56, rad = 6;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inRoundRect(x, y, x0, y0, x1, y1, rad)) continue;
        // 1px outer outline check via distance from edge
        const inside = inRoundRect(x, y, x0 + 1, y0 + 1, x1 - 1, y1 - 1, rad - 1);
        if (!inside) {
          grid[y * S + x] = 1;
          continue;
        }
        let c = 3;
        if (y === y0 + 1) c = 4;
        else if (y === y0 + 2 && x >= x0 + 5 && x <= x1 - 8) c = 5;
        else if (y >= y1 - 3) c = 2; // 3D bottom lip
        else if (x === x0 + 1) c = 4;
        else if (x === x1 - 1) c = 2;
        grid[y * S + x] = c;
      }
    }
    // Crisp bottom highlight rim of 3D bevel edge
    for (let x = x0 + 5; x <= x1 - 5; x++) {
      grid[(y1 - 4) * S + x] = 4;
    }

    // Inner display region: x=10..57, y=14..50
    // Thin top blue header bar: y=14..20
    const sheenCenter = 4 + ((t / N) * 66);
    for (let y = 14; y <= 20; y++) {
      for (let x = 10; x <= 57; x++) {
        if (!inRoundRect(x, y, 10, 14, 57, 50, 3)) continue;
        let c = 7;
        if (y === 14) c = 8;
        else if (y === 15) c = 8;
        else if (y === 20) c = 6;
        // Moving subtle diagonal highlight gleam on blue band
        const dSheen = Math.abs((x + (y - 14) * 0.8) - sheenCenter);
        if (dSheen < 2.2) c = 9;
        else if (dSheen < 4.5 && c < 8) c = 8;
        grid[y * S + x] = c;
      }
    }
    // Crisp dark separator under blue band
    for (let x = 10; x <= 57; x++) {
      grid[21 * S + x] = 1;
    }

    // Dark black-navy terminal screen body: y=22..50
    for (let y = 22; y <= 50; y++) {
      for (let x = 10; x <= 57; x++) {
        if (!inRoundRect(x, y, 10, 14, 57, 50, 3)) continue;
        let c = 11;
        if (y === 22 || y === 23) c = 10;
        else if (y >= 48) c = 12;
        else if (x === 10) c = 10;
        grid[y * S + x] = c;
      }
    }

    // Blink & advance sequence over 48 frames:
    // t=0..10: pos 0 ON | t=11..15: OFF | t=16..27: pos 1 (+1 char) ON | t=28..32: OFF | t=33..47: pos 0 ON
    let cursorOn = true;
    let charStep = 0;
    if (t >= 11 && t <= 15) {
      cursorOn = false;
    } else if (t >= 16 && t <= 27) {
      charStep = 1;
    } else if (t >= 28 && t <= 32) {
      cursorOn = false;
      charStep = 1;
    }

    // Subtle green prompt arrow pulses gently right when cursor steps forward
    drawChevron(15, 29, charStep === 1 && cursorOn);

    // Subtle faint green step-marker bar? No, keep purely clean `>` and moving white `_`
    if (cursorOn) {
      const ux = 29 + charStep * 11;
      const uy = 40;
      // Dark recess shadow underneath
      fillRect(ux, uy + 4, ux + 10, uy + 4, 1);
      // Blue-gray lower bevel
      fillRect(ux, uy + 3, ux + 10, uy + 3, 17);
      // Cool white middle
      fillRect(ux, uy + 2, ux + 10, uy + 2, 18);
      // Pure bright white top bar
      fillRect(ux, uy, ux + 10, uy + 1, 19);
    }

    flush();
    return canvas;
  };
})();
return terminal_16bit;
},
function(){
const playlist_16bit = (() => {
  // 再生リスト　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [18, 20, 40],      // 1: K crisp dark outline
    // Blue horizontal bars
    [18, 44, 108],     // 2: bar deep shadow
    [24, 86, 186],     // 3: bar mid blue
    [54, 152, 240],    // 4: bar bright blue
    [130, 212, 255],   // 5: bar highlight cyan
    [214, 246, 255],   // 6: bar active glow rim
    [255, 255, 255],   // 7: pure white glint
    // Green play triangle
    [12, 72, 42],      // 8: tri deep green shadow
    [22, 134, 62],     // 9: tri lower green
    [40, 194, 82],     // 10: tri vibrant green mid
    [116, 240, 118],   // 11: tri bright lime
    [218, 255, 192],   // 12: tri specular glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function pulse(t, center, width) {
    let d = Math.abs(t - center);
    d = Math.min(d, N - d);
    if (d >= width) return 0;
    return 0.5 * (1 + Math.cos((d / width) * Math.PI));
  }

  function addBar(x0, y0, w, h, active) {
    const r = h * 0.45;
    const x1 = x0 + w - 1;
    const y1 = y0 + h - 1;
    const boost = active > 0.35 ? 1 : 0;
    const shiftX = Math.round(active * 1.4);

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
        const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
        if (dx * dx + dy * dy > r * r) continue;

        let c = 3;
        if (y === y0) c = active > 0.45 ? 7 : 5 + boost;
        else if (y === y0 + 1) c = active > 0.35 ? 6 : 5;
        else if (y <= y0 + 4) c = active > 0.35 ? 5 : 4 + boost;
        else if (y === y1) c = active > 0.5 ? 3 : 2;
        else if (y === y1 - 1) c = active > 0.35 ? 4 : 3;
        if (x === x0 && y <= y0 + 4) c = Math.min(7, c + 1);
        if (x === x1 && y >= y0 + 3) c = Math.max(2, c - 1);

        // Crisp left-to-right active highlight glint
        if (active > 0.2 && x < x0 + Math.round(w * 0.45) && y <= y0 + 2) c = active > 0.55 ? 7 : 6;

        const tx = x + shiftX;
        if (tx >= 1 && tx < S - 1) grid[y * S + tx] = c;
      }
    }
  }

  function drawPlayTriangle(dx, glow) {
    // Bold foreground rounded right-pointing triangle overlapping bottom-right
    // Vertices: (37, 30), (37, 57), (59, 43.5)
    const ax = 38 + dx, ay = 30.5;
    const bx = 38 + dx, by = 56.5;
    const cx = 57.5 + dx, cy = 43.5;

    function segDist(px, py, x1, y1, x2, y2) {
      const vx = x2 - x1, vy = y2 - y1;
      const u = Math.max(0, Math.min(1, ((px - x1) * vx + (py - y1) * vy) / (vx * vx + vy * vy)));
      return Math.hypot(px - (x1 + u * vx), py - (y1 + u * vy));
    }

    function insideTri(px, py) {
      const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
      const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
      const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
      return !(((d1 < 0) || (d2 < 0) || (d3 < 0)) && ((d1 > 0) || (d2 > 0) || (d3 > 0)));
    }

    // Clear silhouette buffer for crisp separation outline overlapping blue bars!
    const x0 = Math.max(2, Math.floor(ax - 5));
    const x1 = Math.min(S - 3, Math.ceil(cx + 5));
    const y0 = Math.max(2, Math.floor(ay - 5));
    const y1 = Math.min(S - 3, Math.ceil(by + 5));
    const mask = new Uint8Array(S * S);

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dMin = Math.min(
          segDist(x, y, ax, ay, bx, by),
          segDist(x, y, bx, by, cx, cy),
          segDist(x, y, cx, cy, ax, ay)
        );
        if (insideTri(x, y) || dMin <= 2.3) {
          mask[y * S + x] = 1;
        }
      }
    }

    // Stamp dark outline halo around triangle so it pops clearly in front of the blue bars!
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const idx = y * S + x;
        if (mask[idx]) continue;
        if (mask[idx - 1] || mask[idx + 1] || mask[idx - S] || mask[idx + S]) {
          grid[idx] = 1;
        }
      }
    }

    // Shade triangle with crisp 16bit bevel & top-left illumination
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!mask[y * S + x]) continue;
        const dLeft = Math.abs(x - (ax - 2.3));
        const dTop = segDist(x, y, ax, ay, cx, cy);
        const dBot = segDist(x, y, bx, by, cx, cy);

        let c = 10;
        if (dBot < 3.6 && y > 44) c = 9;
        if (dBot < 1.9 && y > 45) c = 8;
        else if (dTop < 2.6 || (dLeft < 2.2 && y < 44)) c = glow > 0.35 ? 12 : 11;
        else if (dLeft < 2.2 && y >= 44) c = 9;
        if (y <= 32 && x < 43 + dx) c = 12;
        if (glow > 0.55 && c === 10 && y < 42) c = 11;
        grid[y * S + x] = c;
      }
    }
  }

  function flushWithOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Sequential bar highlights top -> middle -> bottom
    const a0 = pulse(t, 6, 7);
    const a1 = pulse(t, 16, 7);
    const a2 = pulse(t, 26, 7);

    // Triangle bounces right right after bottom bar pulses, with tiny elastic recoil
    const pop = pulse(t, 36, 7.0) - 0.22 * pulse(t, 43, 3.5);
    const triDx = Math.round(pop * 3.4);
    const triGlow = Math.max(0, pop);

    // Three different length blue bars
    addBar(8, 12, 48, 9, a0); // longest top
    addBar(8, 27, 40, 9, a1); // medium middle (passes slightly behind green triangle!)
    addBar(8, 42, 24, 9, a2); // shortest bottom

    // Overlapping green foreground play triangle
    drawPlayTriangle(triDx, triGlow);

    flushWithOutline();
    return canvas;
  };
})();
return playlist_16bit;
},
function(){
const bezier_16bit = (() => {
  // ベジェ曲線　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [22, 20, 42],      // 1: K crisp dark outline
    // Silver helper lines
    [88, 98, 128],     // 2: helper shadow slate
    [156, 170, 202],   // 3: helper mid silver
    [224, 234, 248],   // 4: helper bright rim
    // Blue Bezier arc
    [18, 48, 124],     // 5: arc deep blue shadow
    [28, 102, 212],    // 6: arc mid blue
    [68, 174, 255],    // 7: arc bright cyan-blue
    [176, 234, 255],   // 8: arc highlight rim
    // Square endpoint nodes (white/blue trim)
    [118, 138, 176],   // 9: node shadow
    [206, 224, 246],   // 10: node cool white
    [255, 255, 255],   // 11: node pure white
    // Round orange control handle
    [142, 42, 18],     // 12: orange deep shadow
    [216, 82, 24],     // 13: orange shadow
    [252, 136, 36],    // 14: orange vibrant mid
    [255, 196, 86],    // 15: orange highlight
    [255, 246, 196],   // 16: orange specular
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    grid[iy * S + ix] = c;
  }

  function drawGuideLine(x0, y0, x1, y1, cMain, cHi) {
    const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const ix = Math.round(x0 + (x1 - x0) * u);
      const iy = Math.round(y0 + (y1 - y0) * u);
      // Slim crisp 2px-wide guide line (stays thin and readable with outer outline!)
      setPx(ix, iy, cMain);
      setPx(ix + 1, iy, cMain);
      setPx(ix, iy - 1, cHi);
    }
  }

  function drawSquareNode(cx, cy, half) {
    const x0 = cx - half, x1 = cx + half;
    const y0 = cy - half, y1 = cy + half;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        if (x === x0 - 1 || x === x1 + 1 || y === y0 - 1 || y === y1 + 1) {
          setPx(x, y, 1);
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        let c = 10;
        if (y === y0 || x === x0) c = 11;
        else if (y === y1 || x === x1) c = 9;
        if (Math.abs(x - cx) <= 2 && Math.abs(y - cy) <= 2) {
          c = (x < cx && y < cy) ? 7 : 6;
          if (x === cx - 2 && y === cy - 2) c = 8;
          if (x === cx + 2 || y === cy + 2) c = 5;
        }
        setPx(x, y, c);
      }
    }
  }

  function drawOrangeHandle(cx, cy, r) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > r + 1.05) continue;
        if (d > r) {
          setPx(x, y, 1);
          continue;
        }
        const lit = -(dx * 0.65 + dy * 0.76) / r;
        let c = 14;
        if (lit > 0.50) c = 15;
        else if (lit < -0.50) c = 12;
        else if (lit < -0.15) c = 13;
        if (dx <= -1.2 && dx >= -3.1 && dy <= -1.2 && dy >= -3.1 && Math.hypot(dx + 2.0, dy + 2.0) < 1.7) {
          c = 16;
        }
        setPx(x, y, c);
      }
    }
  }

  function flushWithOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Orange control handle glides smoothly rightward and returns
    const ph = (t / N) * Math.PI * 2;
    const sweep = 0.5 - 0.5 * Math.cos(ph); // 0 -> 1 -> 0
    const ctrlX = Math.round(18 + 34 * sweep);
    const ctrlY = Math.round(14 + 2.0 * Math.sin(ph));

    const p0x = 13, p0y = 52;
    const p2x = 57, p2y = 52;

    // 1. Thin silver helper guide lines connecting endpoints to control handle
    drawGuideLine(p0x, p0y, ctrlX, ctrlY, 3, 4);
    drawGuideLine(ctrlX, ctrlY, p2x, p2y, 2, 3);

    // 2. Chunky blue quadratic Bezier arc (bulge tracks orange control point smoothly)
    const STEPS = 180;
    const rCurve = 3.2;
    const r2 = rCurve * rCurve;
    for (let i = 0; i <= STEPS; i++) {
      const u = i / STEPS;
      const iu = 1 - u;
      const bx = iu * iu * p0x + 2 * iu * u * ctrlX + u * u * p2x;
      const by = iu * iu * p0y + 2 * iu * u * ctrlY + u * u * p2y;

      const x0 = Math.max(1, Math.floor(bx - rCurve));
      const x1 = Math.min(S - 2, Math.ceil(bx + rCurve));
      const y0 = Math.max(1, Math.floor(by - rCurve));
      const y1 = Math.min(S - 2, Math.ceil(by + rCurve));

      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x - bx, dy = y - by;
          const d2 = dx * dx + dy * dy;
          if (d2 > r2) continue;
          const lit = -(dx * 0.45 + dy * 0.89) / rCurve;
          let c = 6;
          if (lit > 0.56) c = 8;
          else if (lit > 0.18) c = 7;
          else if (lit < -0.35) c = 5;
          setPx(x, y, c);
        }
      }
    }

    // 3. Left & right chunky square endpoint nodes
    drawSquareNode(p0x, p0y, 5);
    drawSquareNode(p2x, p2y, 5);

    // 4. Round glossy orange control handle on top
    drawOrangeHandle(ctrlX, ctrlY, 5.6);

    flushWithOutline();
    return canvas;
  };
})();
return bezier_16bit;
},
function(){
const opacity_16bit = (() => {
  // 不透明度　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Pure opaque RGBs; translucency effect is computed via true RGB mixing (alpha stays 0 or 255!)
  const K_OUT = [30, 36, 56];
  const BEVEL_HI = [255, 255, 255];
  const BEVEL_LO = [174, 186, 208];
  const TILE_A = [214, 222, 236]; // pale gray
  const TILE_B = [246, 248, 252]; // crisp off-white

  const DROP_OUT = [18, 28, 66];
  const DROP_SHAD = [18, 72, 174];
  const DROP_MID = [32, 134, 238];
  const DROP_HI = [98, 198, 255];
  const DROP_SPEC = [240, 252, 255];

  function mixRGB(bg, fg, a) {
    return [
      Math.round(bg[0] + (fg[0] - bg[0]) * a),
      Math.round(bg[1] + (fg[1] - bg[1]) * a),
      Math.round(bg[2] + (fg[2] - bg[2]) * a),
    ];
  }

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  // Smooth classic plump water droplet SDF (center x=34, tip y=15, belly center y=40.5, r=13.2)
  function dropDist(px, py) {
    const cx = 33.5;
    const dx = Math.abs(px - cx);
    // Belly circle
    const by = 40.5, br = 12.8;
    const dCircle = Math.hypot(dx, py - by) - br;
    if (py >= 37.5) return dCircle;
    // Smooth tapered cone upward to pointed top tip at y=14.5
    const tipY = 14.5;
    if (py < tipY) return Math.hypot(dx, py - tipY);
    const u = (py - tipY) / (38.5 - tipY); // 0 at tip, 1 at belly seam
    const halfW = br * Math.sin(u * Math.PI * 0.5);
    return dx - halfW;
  }

  // Precompute droplet mask + shading codes once
  const dropMask = new Uint8Array(S * S); // 0=none, 1=outline, 2=shadow, 3=mid, 4=hi, 5=spec
  for (let y = 10; y <= 58; y++) {
    for (let x = 14; x <= 53; x++) {
      const d = dropDist(x, y);
      if (d <= 0) {
        let code = 3;
        const dx = x - 33.5, dy = y - 40.5;
        const lit = -(dx * 0.62 + dy * 0.78) / 13.0;
        if (d > -2.2 && dy > 2.5) code = 2;
        else if (lit < -0.35) code = 2;
        else if (lit > 0.35) code = 4;
        // Curved crisp highlight along upper-left flank
        if (x < 32 && y >= 25 && y <= 41 && d > -5.5 && d < -1.8) {
          code = (y >= 30 && y <= 37 && x <= 28) ? 5 : 4;
        }
        // Subtle reflected inner rim bottom-right
        if (dx > 3 && dy > 6 && d > -3.0 && d < -1.2) code = 4;
        // Tiny top tip gleam
        if (y >= 19 && y <= 23 && x <= 33 && x >= 31) code = 5;
        dropMask[y * S + x] = code;
      }
    }
  }
  // 1px dark contour around droplet
  const dropFinal = new Uint8Array(dropMask);
  for (let y = 10; y <= 58; y++) {
    for (let x = 14; x <= 53; x++) {
      const idx = y * S + x;
      if (dropMask[idx] !== 0) continue;
      if (
        dropMask[idx - 1] !== 0 || dropMask[idx + 1] !== 0 ||
        dropMask[idx - S] !== 0 || dropMask[idx + S] !== 0
      ) {
        dropFinal[idx] = 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Droplet opacity smoothly pulses 1.0 -> 0.24 -> 1.0 (5-step clean pixel look!)
    const ph = (t / N) * Math.PI * 2;
    const rawOp = 0.62 + 0.38 * Math.cos(ph);
    // Subtle quantization gives crisp 16bit stepped transition feeling
    const op = Math.round(rawOp * 16) / 16;

    const x0 = 7, y0 = 7, x1 = 60, y1 = 60, rad = 8;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const idx = y * S + x;
        const o = idx * 4;
        if (!inRoundRect(x, y, x0, y0, x1, y1, rad)) {
          data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
          continue;
        }

        let rgb;
        const inInner = inRoundRect(x, y, x0 + 2, y0 + 2, x1 - 2, y1 - 2, rad - 2);
        const inCheck = inRoundRect(x, y, x0 + 3, y0 + 3, x1 - 3, y1 - 3, rad - 3);
        if (!inInner) {
          rgb = K_OUT;
        } else if (!inCheck) {
          rgb = (x + y < S) ? BEVEL_HI : BEVEL_LO;
        } else {
          // 8x8 pale gray / white checkerboard
          const tx = Math.floor((x - 10) / 8);
          const ty = Math.floor((y - 10) / 8);
          rgb = ((tx + ty) & 1) === 0 ? TILE_A : TILE_B;
        }

        const dc = dropFinal[idx];
        if (dc !== 0) {
          if (dc === 1) {
            // Outline softens cleanly alongside droplet translucency (remains crisp!)
            rgb = mixRGB(rgb, DROP_OUT, 0.38 + 0.62 * op);
          } else if (dc === 2) {
            rgb = mixRGB(rgb, DROP_SHAD, op);
          } else if (dc === 3) {
            rgb = mixRGB(rgb, DROP_MID, op);
          } else if (dc === 4) {
            rgb = mixRGB(rgb, DROP_HI, Math.min(1, op * 0.96 + 0.08));
          } else if (dc === 5) {
            // Specular highlight stays crisp slightly longer like real translucent glass/water
            rgb = mixRGB(rgb, DROP_SPEC, Math.min(1, op * 0.72 + 0.28));
          }
        }

        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return opacity_16bit;
},
function(){
const boldtext_16bit = (() => {
  // 太字　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [13, 16, 36],      // 1: K crisp dark outline
    [20, 31, 70],      // 2: 3D side extrusion shadow
    [28, 48, 108],     // 3: front navy deep
    [42, 74, 152],     // 4: front navy mid
    [66, 114, 204],    // 5: front bevel light navy
    [106, 186, 255],   // 6: light-blue gleam mid
    [176, 232, 255],   // 7: sky-blue shine
    [238, 252, 255],   // 8: crisp specular flash
  ];

  const face = new Uint8Array(S * S);
  const merged = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundBowl(x, y, xL, cx, cy, rx, ry) {
    if (x < xL) return false;
    if (x <= cx) return Math.abs(y - cy) <= ry;
    const dx = (x - cx) / rx;
    const dy = (y - cy) / ry;
    return dx * dx + dy * dy <= 1.0;
  }

  // Evaluate solid bold capital `B` shape (preserving two crisp counter holes!)
  function sampleB(x, y, grow) {
    // Base stem & flat top/bottom edges expand slightly outward as `grow` increases (0..2.4)
    const stemL = 16.0 - grow * 0.7;
    const topY = 10.0 - grow * 0.4;
    const botY = 55.0 + grow * 0.4;
    const midY = 31.5;

    // Upper bowl (slightly narrower than lower bowl like authentic bold typography)
    const uOuterRX = 13.0 + grow * 1.15;
    const uOuterRY = 11.4 + grow * 0.5;
    const uCenterX = 33.5 + grow * 0.4;
    const uCenterY = topY + uOuterRY;

    // Lower bowl (wider & slightly fuller)
    const lOuterRX = 15.0 + grow * 1.25;
    const lOuterRY = 12.6 + grow * 0.5;
    const lCenterX = 34.5 + grow * 0.4;
    const lCenterY = botY - lOuterRY;

    // Check outer silhouette union
    const inStem = x >= stemL && x <= 26.5 + grow * 0.7 && y >= topY && y <= botY;
    const inTopBowl = inRoundBowl(x, y, stemL, uCenterX, uCenterY, uOuterRX, uOuterRY);
    const inBotBowl = inRoundBowl(x, y, stemL, lCenterX, lCenterY, lOuterRX, lOuterRY);
    const inCross = x >= stemL && x <= 34.0 + grow * 0.5 && y >= midY - 3.6 - grow * 0.25 && y <= midY + 3.6 + grow * 0.25;

    if (!inStem && !inTopBowl && !inBotBowl && !inCross) return false;

    // Keep TWO crisp open counter holes even at maximum bold growth!
    const holeL = 26.2 + grow * 0.7; // thick vertical stem shrinks hole leftward only modestly
    const uHoleRX = Math.max(4.4, 7.2 - grow * 0.45);
    const uHoleRY = Math.max(3.6, 5.2 - grow * 0.35);
    const lHoleRX = Math.max(5.4, 8.6 - grow * 0.48);
    const lHoleRY = Math.max(4.2, 6.2 - grow * 0.38);

    const inUpperHole = inRoundBowl(x, y, holeL, uCenterX - 0.8, uCenterY + 0.1, uHoleRX, uHoleRY);
    const inLowerHole = inRoundBowl(x, y, holeL, lCenterX - 0.5, lCenterY - 0.1, lHoleRX, lHoleRY);

    return !inUpperHole && !inLowerHole;
  }

  function pulse(t, center, width) {
    let d = Math.abs(t - center);
    d = Math.min(d, N - d);
    if (d >= width) return 0;
    return 0.5 * (1 + Math.cos((d / width) * Math.PI));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    face.fill(0);
    merged.fill(0);

    // Smooth bold inflation & light-blue gleaming pulse
    const bold = pulse(t, 20, 15);
    const grow = bold * 2.1;
    // Diagonal sheen glides top-left -> bottom-right during bold peak
    const sheenPos = -10 + ((t + 4) % N) * 2.2;

    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        if (sampleB(x, y, grow)) {
          face[y * S + x] = 1;
        }
      }
    }

    // 3D extrusion copy shifted (+3, +3) in dark navy depth
    for (let y = 4; y < S - 5; y++) {
      for (let x = 4; x < S - 5; x++) {
        if (!face[y * S + x]) continue;
        for (let k = 1; k <= 3; k++) {
          const tx = x + k, ty = y + k;
          if (tx < S - 1 && ty < S - 1) merged[ty * S + tx] = 2;
        }
      }
    }

    // Front face rich navy -> sky-blue glossy sheen
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        const idx = y * S + x;
        if (!face[idx]) continue;

        const isTop = !face[idx - S];
        const isLeft = !face[idx - 1];
        const isBot = !face[idx + S];
        const isRight = !face[idx + 1];

        let c = 4;
        if (isTop || isLeft) c = 5;
        else if (isBot || isRight) c = 3;

        // Whole surface brightens smoothly toward cool light-blue at peak bold
        if (bold > 0.25) {
          c = bold > 0.65 ? Math.min(7, c + 2) : Math.min(6, c + 1);
        }

        // Crisp diagonal specular sweep across front face
        const dSheen = Math.abs((x * 0.8 + y * 0.6) - sheenPos);
        if (dSheen < 3.4) {
          c = bold > 0.3 ? 8 : 7;
        } else if (dSheen < 7.5 && c >= 4) {
          c = Math.min(7, c + 1);
        }

        // Inner bevel shadow along lower edges of both counter holes
        if (!face[idx - S] && y > 16) c = Math.max(c, 5);
        merged[idx] = c;
      }
    }

    // 1px dark outline around entire 3D letter including inside both counter holes
    out.set(merged);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (merged[idx] !== 0) continue;
        if (
          merged[idx - 1] !== 0 || merged[idx + 1] !== 0 ||
          merged[idx - S] !== 0 || merged[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return boldtext_16bit;
},
function(){
const yensign_16bit = (() => {
  // 円記号　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 22, 18],      // 1: K deep bronze-brown outline
    [110, 56, 18],     // 2: 3D side extrusion bronze
    [168, 92, 22],     // 3: front gold deep shadow
    [218, 144, 28],    // 4: rich gold mid
    [255, 196, 52],    // 5: bright warm gold
    [255, 234, 118],   // 6: pale gold bevel highlight
    [255, 252, 222],   // 7: pure gold specular flash
  ];

  const face = new Uint8Array(S * S);
  const merged = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function segDist(px, py, x1, y1, x2, y2) {
    const vx = x2 - x1, vy = y2 - y1;
    const u = Math.max(0, Math.min(1, ((px - x1) * vx + (py - y1) * vy) / (vx * vx + vy * vy)));
    return Math.hypot(px - (x1 + u * vx), py - (y1 + u * vy));
  }

  // Flat-capped thick diagonal/vertical segment test
  function inBar(px, py, cx, cy, halfW, halfH) {
    return Math.abs(px - cx) <= halfW && Math.abs(py - cy) <= halfH;
  }

  function inDiagArm(px, py, ax, ay, bx, by, halfThick) {
    // Keep top ends crisp & flat horizontally for iconic serif-less Y look
    if (py < ay || py > by + 2) return false;
    const u = (py - ay) / (by - ay);
    const cx = ax + (bx - ax) * u;
    return Math.abs(px - cx) <= halfThick;
  }

  function pulse(t, center, width) {
    let d = Math.abs(t - center);
    d = Math.min(d, N - d);
    if (d >= width) return 0;
    return 0.5 * (1 + Math.cos((d / width) * Math.PI));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    face.fill(0);
    merged.fill(0);

    // Parallel horizontal bars briefly shift slightly out of line and snap cleanly together in order!
    const s1 = pulse(t, 12, 10); // upper bar shifts left slightly -> aligns
    const s2 = pulse(t, 24, 10); // lower bar shifts right slightly -> aligns
    const dx1 = Math.round(-3.5 * s1);
    const dx2 = Math.round(3.5 * s2);

    // Vertical reflection sweeps straight down from top fork tips (y=8) to bottom base (y=58)
    const sheenY = 4 + ((t + 2) % N) * 1.45;

    for (let y = 6; y <= 60; y++) {
      for (let x = 6; x <= 60; x++) {
        // Upper forked arms of Y
        const inLeftArm = inDiagArm(x, y, 19.0, 9.0, 32.5, 31.0, 4.9);
        const inRightArm = inDiagArm(x, y, 47.0, 9.0, 32.5, 31.0, 4.9);
        // Central vertical stem
        const inStem = x >= 28 && x <= 37 && y >= 27 && y <= 55;
        // Two parallel horizontal bars with crisp vertical gap between them
        const inTopBar = inBar(x, y, 32.5 + dx1, 35.5, 14.5, 2.7);
        const inBotBar = inBar(x, y, 32.5 + dx2, 45.0, 14.5, 2.7);

        if (inLeftArm || inRightArm || inStem || inTopBar || inBotBar) {
          face[y * S + x] = 1;
        }
      }
    }

    // 3D golden-bronze extrusion shifted (+3, +3)
    for (let y = 6; y <= 58; y++) {
      for (let x = 6; x <= 58; x++) {
        if (!face[y * S + x]) continue;
        for (let k = 1; k <= 3; k++) {
          const tx = x + k, ty = y + k;
          if (tx < S - 1 && ty < S - 1) merged[ty * S + tx] = 2;
        }
      }
    }

    // Shade front face with warm stepped gold + downward reflection sweep
    for (let y = 6; y <= 60; y++) {
      for (let x = 6; x <= 60; x++) {
        const idx = y * S + x;
        if (!face[idx]) continue;

        const isTop = !face[idx - S];
        const isLeft = !face[idx - 1];
        const isBot = !face[idx + S];
        const isRight = !face[idx + 1];

        let c = 5;
        if (isTop || isLeft) c = 6;
        else if (isBot) c = 3;
        else if (isRight) c = 4;

        // Subtle inner bevel contrast along diagonal crotch & underside of bars
        if ((y === 38 || y === 39) && x >= 27 && x <= 38) c = 2;
        if ((y === 48 || y === 49) && x >= 27 && x <= 38) c = 2;
        if (segDist(x, y, 32.5, 23, 32.5, 31) < 2 && y > 26 && c > 4) c = 4;

        // Crisp slight top-left highlight edge along moving bars
        const onBar = (y >= 33 && y <= 38) || (y >= 42 && y <= 48);
        if (onBar && isTop) c = 6;

        // Downward traveling bright golden-white reflection
        const dSheen = Math.abs((y + (x - 33) * 0.22) - sheenY);
        if (dSheen < 2.3) {
          c = 7;
        } else if (dSheen < 5.0 && c >= 4) {
          c = Math.min(7, c + 1);
        }

        merged[idx] = c;
      }
    }

    // 1px dark chromatic outline
    out.set(merged);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (merged[idx] !== 0) continue;
        if (
          merged[idx - 1] !== 0 || merged[idx + 1] !== 0 ||
          merged[idx - S] !== 0 || merged[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return yensign_16bit;
}
]);
