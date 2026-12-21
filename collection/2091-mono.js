window.pixelBatch("2091-mono",[
function(){
const recycle_mono = (() => {
  // リサイクル　12fps・48コマ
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

  function wavePulse(t, center, width) {
    let d = Math.abs(t - center);
    d = Math.min(d, 48 - d);
    if (d >= width) return 0;
    return 0.5 * (1 + Math.cos((d / width) * Math.PI));
  }
  function inPoly(px, py, pts) {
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

  const grid = new Uint8Array(size * size);
  const bOut = new Uint8Array(size * size);
  const fMask = new Uint8Array(size * size);

  function drawFoldedArrow(cx, cy, ang, ext, glow) {
    const backLocal = [[-2.8, -62], [-30.5, -14.5], [-5.8, -0.5], [11.5, -33.5]];
    const backPoly = backLocal.map(([x, y]) => {
      const [rx, ry] = rotPt(x, y, ang);
      return [cx + rx, cy + ry];
    });

    const uX = 0.5, uY = 0.866, nX = 0.866, nY = -0.5;
    function toEdge(a, b) {
      const [rx, ry] = rotPt(a * uX + b * nX, -50.5 + a * uY + b * nY, ang);
      return [cx + rx, cy + ry];
    }

    const shaftEnd = 27.5 + ext;
    const tipEnd = shaftEnd + 23.0;
    const shaftPoly = [toEdge(-13.5, -9.5), toEdge(-10, 13.0), toEdge(shaftEnd, 12.8), toEdge(shaftEnd, -12.8)];
    const headPoly = [toEdge(shaftEnd - 1.6, -23.0), toEdge(shaftEnd - 1.6, 23.0), toEdge(tipEnd, 0)];

    bOut.fill(0); fMask.fill(0);
    for (let y = 8; y < size - 8; y++) {
      for (let x = 8; x < size - 8; x++) {
        const idx = y * size + x;
        if (inPoly(x, y, backPoly)) bOut[idx] = 1;
        if (inPoly(x, y, shaftPoly) || inPoly(x, y, headPoly)) fMask[idx] = 1;
      }
    }

    // Back fold underside flap (deep engraved crosshatch)
    for (let y = 8; y < size - 8; y++) {
      for (let x = 8; x < size - 8; x++) {
        const idx = y * size + x;
        if (!bOut[idx]) continue;
        const hatch = ((x + y) & 3) === 0 || ((x - y) & 3) === 0;
        grid[idx] = (hatch || bayer[y & 3][x & 3] < 11.5) ? 2 : 1;
      }
    }

    // Bold black ink separation crease between overlapping front arrow & back fold
    for (let y = 8; y < size - 8; y++) {
      for (let x = 8; x < size - 8; x++) {
        const idx = y * size + x;
        if (fMask[idx] || !bOut[idx]) continue;
        if (fMask[idx - 1] || fMask[idx + 1] || fMask[idx - size] || fMask[idx + size] ||
            fMask[idx - 2] || fMask[idx + 2] || fMask[idx - size * 2] || fMask[idx + size * 2]) {
          grid[idx] = 2;
        }
      }
    }

    const [duX, duY] = rotPt(uX, uY, ang);
    const [dnX, dnY] = rotPt(nX, nY, ang);
    const [roX, roY] = rotPt(0, -50.5, ang);

    for (let y = 8; y < size - 8; y++) {
      for (let x = 8; x < size - 8; x++) {
        const idx = y * size + x;
        if (!fMask[idx]) continue;
        const isEdge = !fMask[idx - 1] || !fMask[idx + 1] || !fMask[idx - size] || !fMask[idx + size] ||
                       !fMask[idx - 2] || !fMask[idx + 2] || !fMask[idx - size * 2] || !fMask[idx + size * 2];
        if (isEdge) { grid[idx] = 2; continue; }

        const rx = x - (cx + roX), ry = y - (cy + roY);
        const along = rx * duX + ry * duY;
        const perp = rx * dnX + ry * dnY;
        const nLit = -(dnX * 0.65 + dnY * 0.76);
        let d = 5.4 - (perp * (nLit >= 0 ? 1 : -1) > 3.5 ? 3.8 : 0) + (perp * (nLit >= 0 ? 1 : -1) < -4.2 ? 3.6 : 0);

        // Moving crisp bright white pulse sweeping along active arrow
        if (glow > 0.14) {
          const wave = -2 + (1 - glow) * (tipEnd + 4);
          if (Math.abs(along - wave) < 10.5 || (along >= shaftEnd && glow > 0.45)) d = 0.0;
        }
        grid[idx] = bayer[y & 3][x & 3] < d ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 48;
    grid.fill(0);

    const p0 = wavePulse(t, 8, 9);
    const p1 = wavePulse(t, 24, 9);
    const p2 = wavePulse(t, 40, 9);
    const angles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];
    const pulses = [p0, p1, p2];

    for (let i = 0; i < 3; i++) {
      drawFoldedArrow(78, 84, angles[i], pulses[i] * 7.8, pulses[i]);
    }

    // Outer 2px black contour pass
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const idx = row + x;
        const v = grid[idx];
        if (v) data[idx] = v === 2 ? BLACK : WHITE;
        else if (grid[idx - 1] || grid[idx + 1] || grid[idx - size] || grid[idx + size] ||
                 grid[idx - 2] || grid[idx + 2] || grid[idx - size * 2] || grid[idx + size * 2]) {
          data[idx] = BLACK;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return recycle_mono;
},
function(){
const infinity_mono = (() => {
  // 無限大　12fps・48コマ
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

  const SAMPLES = 320;
  const ptsX = new Float32Array(SAMPLES);
  const ptsY = new Float32Array(SAMPLES);
  const overFlag = new Uint8Array(SAMPLES);

  const cx = 78, cy = 78;
  const rx = 50.0, ry = 27.5;
  for (let i = 0; i < SAMPLES; i++) {
    const u = (i / SAMPLES) * Math.PI * 2;
    ptsX[i] = cx + rx * Math.sin(u);
    ptsY[i] = cy + ry * Math.sin(2 * u);
    overFlag[i] = Math.cos(u) >= 0 ? 1 : 0;
  }

  const grid = new Uint8Array(size * size);
  const overMask = new Uint8Array(size * size);

  function stampOutline() {
    const r = 13.0, r2 = r * r;
    for (let i = 0; i < SAMPLES; i++) {
      const px = ptsX[i], py = ptsY[i];
      for (let y = Math.floor(py - r); y <= Math.ceil(py + r); y++) {
        for (let x = Math.floor(px - r); x <= Math.ceil(px + r); x++) {
          const dx = x - px, dy = y - py;
          if (dx * dx + dy * dy <= r2) grid[y * size + x] = 2;
        }
      }
    }
  }

  function stampBand(targetOver, crossingBorder) {
    const r = crossingBorder ? 13.0 : 10.2;
    const r2 = r * r;
    for (let i = 0; i < SAMPLES; i++) {
      if (overFlag[i] !== targetOver) continue;
      const px = ptsX[i], py = ptsY[i];
      const distC = Math.hypot(px - cx, py - cy);
      if (crossingBorder && distC > 22) continue;
      for (let y = Math.floor(py - r); y <= Math.ceil(py + r); y++) {
        for (let x = Math.floor(px - r); x <= Math.ceil(px + r); x++) {
          const dx = x - px, dy = y - py;
          const d2 = dx * dx + dy * dy;
          if (d2 > r2) continue;
          const idx = y * size + x;
          if (crossingBorder) { grid[idx] = 2; overMask[idx] = 1; continue; }
          if (targetOver === 1 && distC < 22) overMask[idx] = 1;

          const topLight = -(dx * 0.45 + dy * 0.89) / r;
          let d = 6.8 - topLight * 4.8;
          if (targetOver === 0 && distC < 22) d += 4.5;
          grid[idx] = bayer[y & 3][x & 3] < d ? 2 : 1;
        }
      }
    }
  }

  function stampComet(headIdx) {
    const tailLen = 56;
    for (let lag = tailLen; lag >= 0; lag--) {
      const i = (headIdx - lag + SAMPLES) % SAMPLES;
      const px = ptsX[i], py = ptsY[i];
      const isUnder = overFlag[i] === 0;
      const r = lag <= 14 ? 7.8 : lag <= 30 ? 6.4 : 4.8;
      const r2 = r * r;
      for (let y = Math.floor(py - r); y <= Math.ceil(py + r); y++) {
        for (let x = Math.floor(px - r); x <= Math.ceil(px + r); x++) {
          const dx = x - px, dy = y - py;
          if (dx * dx + dy * dy > r2) continue;
          const idx = y * size + x;
          if (grid[idx] === 0) continue;
          if (isUnder && overMask[idx]) continue;
          // Preserve crisp outer border
          if (Math.hypot(x - px, y - py) < 10.2) {
            grid[idx] = lag <= 24 ? 1 : (bayer[y & 3][x & 3] < 2.2 ? 2 : 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 48;
    grid.fill(0);
    overMask.fill(0);

    const headIdx = Math.floor(((t / 48) * SAMPLES + 58) % SAMPLES);
    stampOutline();
    stampBand(0, false);
    stampBand(1, true);
    stampBand(1, false);
    stampComet(headIdx);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return infinity_mono;
},
function(){
const percent_mono = (() => {
  // パーセント　12fps・48コマ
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

  function pulse(t, center, width) {
    let d = Math.abs(t - center);
    d = Math.min(d, 48 - d);
    if (d >= width) return 0;
    return 0.5 * (1 + Math.cos((d / width) * Math.PI));
  }

  const grid = new Uint8Array(size * size);

  function drawRing(cx, cy, rOuter, rInner, p) {
    const x0 = Math.max(2, Math.floor(cx - rOuter - 2));
    const x1 = Math.min(size - 3, Math.ceil(cx + rOuter + 2));
    const y0 = Math.max(2, Math.floor(cy - rOuter - 2));
    const y1 = Math.min(size - 3, Math.ceil(cy + rOuter + 2));

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > rOuter || d < rInner) continue;
        const idx = y * size + x;
        if (d > rOuter - 2.8 || d < rInner + 2.8) { grid[idx] = 2; continue; }

        const lit = -(dx * 0.68 + dy * 0.73) / rOuter;
        let den = 5.6 - lit * 4.8;
        if (lit > 0.32) den = 0.0;
        if (p > 0.35) den -= p * 3.8;
        grid[idx] = bayer[y & 3][x & 3] < den ? 2 : 1;
      }
    }
  }

  function drawSlash(sheenPos) {
    const ax = 29, ay = 126, bx = 127, by = 30;
    const vx = bx - ax, vy = by - ay;
    const vLen2 = vx * vx + vy * vy;
    const r = 12.2;

    for (let y = 16; y < size - 16; y++) {
      for (let x = 16; x < size - 16; x++) {
        const proj = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / vLen2));
        const cx = ax + proj * vx, cy = ay + proj * vy;
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const idx = y * size + x;
        if (d > r - 2.8) { grid[idx] = 2; continue; }

        const lit = -(dx * 0.68 + dy * 0.73) / r;
        let den = 5.2 - lit * 4.4;
        const sDist = Math.abs(proj - sheenPos);
        if (sDist < 0.09) den = 0.0;
        else if (sDist < 0.16) den -= 2.5;
        grid[idx] = bayer[y & 3][x & 3] < den ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 48;
    grid.fill(0);

    const sheenPos = -0.25 + ((t + 4) % 48) / 34;
    const pTop = pulse(t, 16, 10);
    const pBot = pulse(t, 34, 10);

    drawSlash(sheenPos);
    drawRing(44, 44, 24.5 + pTop * 3.0, 9.5 + pTop * 0.4, pTop);
    drawRing(112, 112, 24.5 + pBot * 3.0, 9.5 + pBot * 0.4, pBot);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return percent_mono;
},
function(){
const dislike_mono = (() => {
  // 低評価　12fps・48コマ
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function sdRoundBox(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - hw + r;
    const dy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  function setPx(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  function drawThumb(dy) {
    // Downward-pointing rounded thumb extending from bottom-left of palm
    for (let y = 72 + dy; y <= 130 + dy; y++) {
      const v = (y - (72 + dy)) / 58;
      const cx = 69 - v * 6.5;
      const hw = 14.5 - v * 2.5;
      for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw + 1); x++) {
        const d = sdRoundBox(x, y, cx, 100 + dy, hw, 28, 11.5);
        if (d > 0) continue;
        if (d > -2.8) { setPx(x, y, BLACK); continue; }
        // Crisp bright thumbnail oval at bottom-left tip
        const dn = Math.hypot((x - (cx - 4.5)) / 5.5, (y - (116 + dy)) / 6.5);
        if (dn < 1.0) { setPx(x, y, dn > 0.72 ? BLACK : WHITE); continue; }
        const lit = (x - cx) < -1.5 ? 0.4 : (x - cx > 4 ? 6.5 : 2.8);
        setPx(x, y, bayer[y & 3][x & 3] < lit ? BLACK : WHITE);
      }
    }
  }

  function drawFist(dy) {
    // Solid palm + 4 curled horizontal fingers stacked right
    const fy = 56 + dy;
    for (let y = fy - 28; y <= fy + 29; y++) {
      for (let x = 52; x <= 136; x++) {
        const dPalm = sdRoundBox(x, y, 78, fy, 26, 26, 12);
        // 4 stacked rounded curled finger knuckles along right edge
        let dFing = 99;
        for (let i = 0; i < 4; i++) {
          const cyF = fy - 18.5 + i * 12.2;
          const df = sdRoundBox(x, y, 108 - i * 1.4, cyF, 26 - i * 1.6, 6.2, 5.5);
          if (df < dFing) dFing = df;
        }
        const dAll = Math.min(dPalm, dFing);
        if (dAll > 0) continue;
        if (dAll > -2.8) { setPx(x, y, BLACK); continue; }

        // Crisp dark horizontal ink crease lines separating curled fingers!
        let crease = false;
        if (x > 82) {
          for (let i = 0; i < 3; i++) {
            if (Math.abs(y - (fy - 12.4 + i * 12.2)) < 1.4) crease = true;
          }
        }
        if (crease) { setPx(x, y, BLACK); continue; }

        const v = (y - (fy - 26)) / 52;
        const lit = (v < 0.24 || (x < 94 && v < 0.6)) ? 0.0 : (v > 0.72 || x > 120 ? 5.8 : 2.2);
        setPx(x, y, bayer[y & 3][x & 3] < lit ? BLACK : WHITE);
      }
    }
  }

  function drawCuff(dy) {
    const cy = 58 + dy;
    for (let y = cy - 30; y <= cy + 30; y++) {
      for (let x = 18; x <= 56; x++) {
        const d = sdRoundBox(x, y, 36, cy, 16, 28, 4.5);
        if (d > 0) continue;
        if (d > -2.8) { setPx(x, y, BLACK); continue; }

        // Crisp white sleeve cuff button at lower center
        const db = Math.hypot(x - 36, y - (cy + 14));
        if (db < 6.0) {
          setPx(x, y, db > 3.8 ? BLACK : WHITE);
          continue;
        }
        // Dark engraved blue wool sleeve cuff tone with upper white highlight lip
        const v = (y - (cy - 28)) / 56;
        let den = v < 0.16 ? 0.4 : 6.8 + v * 4.5;
        if (((x + y) & 3) === 0 && v > 0.2) den += 1.6;
        setPx(x, y, bayer[y & 3][x & 3] < den ? BLACK : WHITE);
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 48;
    data.fill(0);

    const lift = pulse(t, 2, 7, 9, 13);
    const thrust = pulse(t, 12, 19, 24, 38);
    const handDy = Math.round(-3.5 * lift + 6.5 * thrust);
    const cuffDy = Math.round(-1.8 * lift + 3.0 * thrust);
    const thumbDy = Math.round(-3.5 * lift + 12.5 * thrust);

    drawThumb(thumbDy);
    drawFist(handDy);
    drawCuff(cuffDy);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dislike_mono;
},
function(){
const terminal_mono = (() => {
  // コマンド画面　12fps・48コマ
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

  function sdRoundBox(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - hw + r;
    const dy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  function setPx(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  const x0 = 16, y0 = 26, x1 = 140, y1 = 130;
  const cx = 78, cy = 78;

  return function(frame = 0) {
    const t = frame % 48;
    data.fill(0);

    const sheenCenter = 12 + (t / 48) * 145;

    for (let y = y0 - 2; y <= y1 + 2; y++) {
      for (let x = x0 - 2; x <= x1 + 2; x++) {
        const dCase = sdRoundBox(x, y, cx, cy, 60, 50, 12);
        if (dCase > 0) continue;
        if (dCase > -2.8) { setPx(x, y, BLACK); continue; }

        const dScr = sdRoundBox(x, y, cx, cy - 2, 52, 41, 6);
        if (dScr > 0) {
          // Outer dark navy casing bevel: crisp bright upper rim, dark 3D bottom lip
          if (y < y0 + 7) setPx(x, y, bayer[y & 3][x & 3] < 2.2 ? BLACK : WHITE);
          else if (y > y1 - 11) setPx(x, y, BLACK);
          else if (y > y1 - 14) setPx(x, y, WHITE);
          else setPx(x, y, bayer[y & 3][x & 3] < 10.5 ? BLACK : WHITE);
          continue;
        }

        // Top thin blue header bar with diagonal sweeping highlight sheen
        if (y < 51) {
          if (y > 48) { setPx(x, y, BLACK); continue; }
          const dSheen = Math.abs((x + (y - 34) * 0.8) - sheenCenter);
          if (dSheen < 6.0) setPx(x, y, WHITE);
          else setPx(x, y, bayer[y & 3][x & 3] < (y < 38 ? 4.5 : 8.5) ? BLACK : WHITE);
          continue;
        }

        // Classic deep black terminal display interior
        setPx(x, y, BLACK);
      }
    }

    // Subtle crisp tiny title dots in header bar right corner (classic retro UI touch)
    for (const dx of [110, 118, 126]) {
      for (let j = -2; j <= 2; j++) {
        for (let i = -2; i <= 2; i++) if (i * i + j * j <= 4) setPx(dx + i, 41 + j, WHITE);
      }
    }

    // Blink & advance sequence matching terminal_16bit
    let cursorOn = true;
    let charStep = 0;
    if (t >= 11 && t <= 15) cursorOn = false;
    else if (t >= 16 && t <= 27) charStep = 1;
    else if (t >= 28 && t <= 32) { cursorOn = false; charStep = 1; }

    // Bold bright white prompt chevron `>`
    const gx = 40, gy = 84;
    for (let j = -17; j <= 17; j++) {
      const xTip = gx + 17 - Math.abs(j);
      for (let k = -4; k <= 4; k++) {
        setPx(xTip + k, gy + j, WHITE);
      }
    }

    // Thick bright white underscore cursor `_` blinking & stepping right
    if (cursorOn) {
      const ux = 68 + charStep * 24;
      for (let y = 93; y <= 101; y++) {
        for (let x = ux; x <= ux + 22; x++) setPx(x, y, WHITE);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return terminal_mono;
},
function(){
const playlist_mono = (() => {
  // 再生リスト　12fps・48コマ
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

  function pulse(t, center, width) {
    let d = Math.abs(t - center);
    d = Math.min(d, 48 - d);
    if (d >= width) return 0;
    return 0.5 * (1 + Math.cos((d / width) * Math.PI));
  }
  function sdRoundBox(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - hw + r;
    const dy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }
  function segDist(px, py, x1, y1, x2, y2) {
    const vx = x2 - x1, vy = y2 - y1;
    const u = Math.max(0, Math.min(1, ((px - x1) * vx + (py - y1) * vy) / (vx * vx + vy * vy)));
    return Math.hypot(px - (x1 + u * vx), py - (y1 + u * vy));
  }

  function setPx(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  function drawBar(x0, y0, w, h, active) {
    const shiftX = Math.round(active * 3.5);
    const cx = x0 + shiftX + w / 2, cy = y0 + h / 2;
    for (let y = y0 - 2; y <= y0 + h + 2; y++) {
      for (let x = x0 + shiftX - 2; x <= x0 + shiftX + w + 2; x++) {
        const d = sdRoundBox(x, y, cx, cy, w / 2, h / 2, h * 0.45);
        if (d > 0) continue;
        if (d > -2.7) { setPx(x, y, BLACK); continue; }
        const v = (y - y0) / h;
        let den = active > 0.35 ? 0.6 : (v < 0.28 ? 1.0 : (v > 0.72 ? 8.5 : 5.2));
        if (active > 0.35 && v > 0.78) den = 4.2;
        setPx(x, y, bayer[y & 3][x & 3] < den ? BLACK : WHITE);
      }
    }
  }

  function drawPlayTriangle(dx, glow) {
    const ax = 86 + dx, ay = 68;
    const bx = 86 + dx, by = 128;
    const cx = 132 + dx, cy = 98;

    function insideTri(px, py) {
      const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
      const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
      const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
      return !(((d1 < 0) || (d2 < 0) || (d3 < 0)) && ((d1 > 0) || (d2 > 0) || (d3 > 0)));
    }

    for (let y = 58; y <= 138; y++) {
      for (let x = 76; x <= 146; x++) {
        const dMin = Math.min(segDist(x, y, ax, ay, bx, by), segDist(x, y, bx, by, cx, cy), segDist(x, y, cx, cy, ax, ay));
        const inShape = insideTri(x, y) || dMin <= 5.5;
        if (!inShape) {
          // Bold white/black separation rim overlapping behind horizontal bars
          if (dMin <= 8.5) setPx(x, y, BLACK);
          continue;
        }
        const edge = !insideTri(x, y) && dMin >= 2.8;
        if (edge) { setPx(x, y, BLACK); continue; }
        const lit = y < cy + 4 && x < cx - 8;
        const den = glow > 0.35 ? 0.0 : (lit ? 1.8 : (y > cy + 16 ? 8.2 : 4.8));
        setPx(x, y, bayer[y & 3][x & 3] < den ? BLACK : WHITE);
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 48;
    data.fill(0);

    const a0 = pulse(t, 6, 7);
    const a1 = pulse(t, 16, 7);
    const a2 = pulse(t, 26, 7);
    const pop = pulse(t, 36, 7.0) - 0.22 * pulse(t, 43, 3.5);

    drawBar(18, 28, 108, 21, a0);
    drawBar(18, 62, 90, 21, a1);
    drawBar(18, 96, 56, 21, a2);
    drawPlayTriangle(Math.round(pop * 7.5), Math.max(0, pop));

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return playlist_mono;
},
function(){
const bezier_mono = (() => {
  // ベジェ曲線　12fps・48コマ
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

  function setPx(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  function drawLine(x0, y0, x1, y1, r) {
    const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u, cy = y0 + (y1 - y0) * u;
      for (let j = -Math.ceil(r); j <= Math.ceil(r); j++) {
        for (let k = -Math.ceil(r); k <= Math.ceil(r); k++) {
          const d = Math.hypot(k, j);
          if (d <= r) setPx(Math.round(cx + k), Math.round(cy + j), d > r - 2.0 ? BLACK : WHITE);
        }
      }
    }
  }

  function drawSquareNode(cx, cy, half) {
    for (let y = cy - half - 2; y <= cy + half + 2; y++) {
      for (let x = cx - half - 2; x <= cx + half + 2; x++) {
        const d = Math.max(Math.abs(x - cx), Math.abs(y - cy));
        if (d > half + 2) continue;
        if (d > half - 0.5) { setPx(x, y, BLACK); continue; }
        if (d < 5.5) setPx(x, y, bayer[y & 3][x & 3] < 9.5 ? BLACK : WHITE);
        else setPx(x, y, WHITE);
      }
    }
  }

  function drawHandle(cx, cy, r) {
    for (let y = Math.floor(cy - r - 2); y <= Math.ceil(cy + r + 2); y++) {
      for (let x = Math.floor(cx - r - 2); x <= Math.ceil(cx + r + 2); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        if (d > r - 2.7) { setPx(x, y, BLACK); continue; }
        if (Math.hypot(dx + 4.2, dy + 4.2) < 3.4) { setPx(x, y, WHITE); continue; }
        const lit = -(dx * 0.65 + dy * 0.76) / r;
        setPx(x, y, bayer[y & 3][x & 3] < (6.2 - lit * 4.5) ? BLACK : WHITE);
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 48;
    data.fill(0);

    const ph = (t / 48) * Math.PI * 2;
    const sweep = 0.5 - 0.5 * Math.cos(ph);
    const ctrlX = Math.round(42 + 72 * sweep);
    const ctrlY = Math.round(33 + 4.5 * Math.sin(ph));

    const p0x = 29, p0y = 117;
    const p2x = 127, p2y = 117;

    // Thin silver helper tangent guide lines
    drawLine(p0x, p0y, ctrlX, ctrlY, 3.6);
    drawLine(ctrlX, ctrlY, p2x, p2y, 3.6);

    // Bold smooth quadratic Bezier arc
    const steps = 160;
    const rCurve = 8.2;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps, iu = 1 - u;
      const bx = iu * iu * p0x + 2 * iu * u * ctrlX + u * u * p2x;
      const by = iu * iu * p0y + 2 * iu * u * ctrlY + u * u * p2y;
      for (let j = -9; j <= 9; j++) {
        for (let k = -9; k <= 9; k++) {
          const d = Math.hypot(k, j);
          if (d <= rCurve) {
            const tx = Math.round(bx + k), ty = Math.round(by + j);
            if (d > rCurve - 2.4) setPx(tx, ty, BLACK);
            else setPx(tx, ty, (j < -1.5) ? WHITE : (bayer[ty & 3][tx & 3] < 7.2 ? BLACK : WHITE));
          }
        }
      }
    }

    drawSquareNode(p0x, p0y, 11);
    drawSquareNode(p2x, p2y, 11);
    drawHandle(ctrlX, ctrlY, 13.5);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bezier_mono;
},
function(){
const opacity_mono = (() => {
  // 不透明度　12fps・48コマ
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

  function sdRoundBox(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - hw + r;
    const dy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  function dropDist(px, py) {
    const cx = 78;
    const dx = Math.abs(px - cx);
    const by = 92, br = 29.5;
    if (py >= 85) return Math.hypot(dx, py - by) - br;
    const tipY = 34;
    if (py < tipY) return Math.hypot(dx, py - tipY);
    const u = (py - tipY) / (86 - tipY);
    return dx - br * Math.sin(u * Math.PI * 0.5);
  }

  const dropMask = new Uint8Array(size * size);
  for (let y = 26; y <= 130; y++) {
    for (let x = 36; x <= 120; x++) {
      const d = dropDist(x, y);
      if (d > 0) continue;
      const idx = y * size + x;
      if (d > -3.0) { dropMask[idx] = 2; continue; } // bold contour
      const dx = x - 78, dy = y - 92;
      const lit = -(dx * 0.62 + dy * 0.78) / 30;
      if (x < 73 && y >= 56 && y <= 94 && d > -12 && d < -5) dropMask[idx] = 4; // bright specular highlight
      else if (lit > 0.30) dropMask[idx] = 3;
      else dropMask[idx] = 1;
    }
  }

  return function(frame = 0) {
    const t = frame % 48;
    data.fill(0);

    const ph = (t / 48) * Math.PI * 2;
    const op = 0.56 + 0.44 * Math.cos(ph); // fades smoothly 1.0 -> 0.12 -> 1.0

    for (let y = 14; y <= 142; y++) {
      for (let x = 14; x <= 142; x++) {
        const dBox = sdRoundBox(x, y, 78, 78, 61, 61, 18);
        if (dBox > 0) continue;
        const idx = y * size + x;
        if (dBox > -3.2) { data[idx] = BLACK; continue; }
        if (dBox > -6.5) { data[idx] = (x + y < size) ? WHITE : (bayer[y & 3][x & 3] < 5 ? BLACK : WHITE); continue; }

        // Crisp 18x18 transparency checkerboard background
        const tx = Math.floor((x - 21) / 19);
        const ty = Math.floor((y - 21) / 19);
        const bgDens = ((tx + ty) & 1) === 0 ? 2.4 : 0.0;

        const dm = dropMask[idx];
        let den = bgDens;
        if (dm === 2) {
          // Outline remains crisp at higher opacity, softly dotted at low opacity
          den = op > 0.4 ? 16 : (op * 15 + bgDens * 0.4);
        } else if (dm === 4) {
          den = 0.0; // white specular gleam stays crisp
        } else if (dm === 3) {
          den = bgDens * (1 - op) + 4.2 * op;
        } else if (dm === 1) {
          den = bgDens * (1 - op) + 10.6 * op;
        }
        data[idx] = bayer[y & 3][x & 3] < den ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return opacity_mono;
},
function(){
const boldtext_mono = (() => {
  // 太字　12fps・48コマ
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

  function pulse(t, center, width) {
    let d = Math.abs(t - center);
    d = Math.min(d, 48 - d);
    if (d >= width) return 0;
    return 0.5 * (1 + Math.cos((d / width) * Math.PI));
  }
  function inRoundBowl(x, y, xL, cx, cy, rx, ry) {
    if (x < xL) return false;
    if (x <= cx) return Math.abs(y - cy) <= ry;
    const dx = (x - cx) / rx, dy = (y - cy) / ry;
    return dx * dx + dy * dy <= 1.0;
  }

  function sampleB(x, y, grow) {
    const stemL = 36.0 - grow * 1.6;
    const topY = 24.0 - grow * 0.9;
    const botY = 124.0 + grow * 0.9;
    const midY = 72.0;

    const uOuterRX = 29.0 + grow * 2.5;
    const uOuterRY = 25.5 + grow * 1.1;
    const uCX = 76.0 + grow * 0.9, uCY = topY + uOuterRY;

    const lOuterRX = 34.0 + grow * 2.8;
    const lOuterRY = 28.0 + grow * 1.1;
    const lCX = 79.0 + grow * 0.9, lCY = botY - lOuterRY;

    const inStem = x >= stemL && x <= 60.0 + grow * 1.5 && y >= topY && y <= botY;
    const inTop = inRoundBowl(x, y, stemL, uCX, uCY, uOuterRX, uOuterRY);
    const inBot = inRoundBowl(x, y, stemL, lCX, lCY, lOuterRX, lOuterRY);
    const inCross = x >= stemL && x <= 77 + grow && Math.abs(y - midY) <= 8.0 + grow * 0.5;
    if (!inStem && !inTop && !inBot && !inCross) return false;

    const holeL = 60.0 + grow * 1.5;
    const inUH = inRoundBowl(x, y, holeL, uCX - 1.5, uCY, Math.max(9.5, 16.0 - grow), Math.max(8, 11.5 - grow * 0.7));
    const inLH = inRoundBowl(x, y, holeL, lCX - 1.0, lCY, Math.max(12.0, 19.0 - grow), Math.max(9.5, 14.0 - grow * 0.8));
    return !inUH && !inLH;
  }

  const face = new Uint8Array(size * size);
  const merged = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = frame % 48;
    face.fill(0); merged.fill(0);

    const bold = pulse(t, 20, 15);
    const grow = bold * 4.8;
    const sheenPos = -18 + ((t + 4) % 48) * 5.2;

    for (let y = 14; y < size - 14; y++) {
      for (let x = 14; x < size - 14; x++) {
        if (sampleB(x, y, grow)) face[y * size + x] = 1;
      }
    }

    // Solid 3D drop extrusion shifted (+7, +7)
    for (let y = 14; y < size - 21; y++) {
      for (let x = 14; x < size - 21; x++) {
        if (!face[y * size + x]) continue;
        for (let k = 1; k <= 7; k++) {
          merged[(y + k) * size + (x + k)] = 3; // dark crosshatch side extrusion
        }
      }
    }

    for (let y = 14; y < size - 14; y++) {
      for (let x = 14; x < size - 14; x++) {
        const idx = y * size + x;
        if (!face[idx]) continue;
        const edge = !face[idx - 1] || !face[idx + 1] || !face[idx - size] || !face[idx + size] ||
                     !face[idx - 2] || !face[idx + 2] || !face[idx - size * 2] || !face[idx + size * 2];
        if (edge) { merged[idx] = 2; continue; }

        const dSheen = Math.abs((x * 0.8 + y * 0.6) - sheenPos);
        let d = bold > 0.3 ? 4.8 : 9.4;
        if (dSheen < 10.0) d = 0.0;
        else if (dSheen < 18.0) d -= 3.5;
        merged[idx] = bayer[y & 3][x & 3] < d ? 2 : 1;
      }
    }

    data.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const idx = row + x;
        const v = merged[idx];
        if (v === 1) data[idx] = WHITE;
        else if (v === 2) data[idx] = BLACK;
        else if (v === 3) data[idx] = ((x + y) & 1) === 0 || bayer[y & 3][x & 3] < 12 ? BLACK : WHITE;
        else if (merged[idx - 1] || merged[idx + 1] || merged[idx - size] || merged[idx + size] ||
                 merged[idx - 2] || merged[idx + 2] || merged[idx - size * 2] || merged[idx + size * 2]) {
          data[idx] = BLACK;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return boldtext_mono;
},
function(){
const yensign_mono = (() => {
  // 円記号　12fps・48コマ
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

  function pulse(t, center, width) {
    let d = Math.abs(t - center);
    d = Math.min(d, 48 - d);
    if (d >= width) return 0;
    return 0.5 * (1 + Math.cos((d / width) * Math.PI));
  }
  function inBar(px, py, cx, cy, hw, hh) {
    return Math.abs(px - cx) <= hw && Math.abs(py - cy) <= hh;
  }
  function inDiagArm(px, py, ax, ay, bx, by, ht) {
    if (py < ay || py > by + 4) return false;
    const u = (py - ay) / (by - ay);
    return Math.abs(px - (ax + (bx - ax) * u)) <= ht;
  }

  const face = new Uint8Array(size * size);
  const merged = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = frame % 48;
    face.fill(0); merged.fill(0);

    const dx1 = Math.round(-8.0 * pulse(t, 12, 10));
    const dx2 = Math.round(8.0 * pulse(t, 24, 10));
    const sheenY = 10 + ((t + 2) % 48) * 3.3;

    for (let y = 14; y < size - 14; y++) {
      for (let x = 14; x < size - 14; x++) {
        const lArm = inDiagArm(x, y, 44, 21, 74, 71, 11.2);
        const rArm = inDiagArm(x, y, 106, 21, 74, 71, 11.2);
        const stem = x >= 64 && x <= 84 && y >= 62 && y <= 126;
        const bar1 = inBar(x, y, 74 + dx1, 82, 33, 6.2);
        const bar2 = inBar(x, y, 74 + dx2, 104, 33, 6.2);
        if (lArm || rArm || stem || bar1 || bar2) face[y * size + x] = 1;
      }
    }

    // 3D golden bronze extrusion (+7, +7)
    for (let y = 14; y < size - 21; y++) {
      for (let x = 14; x < size - 21; x++) {
        if (!face[y * size + x]) continue;
        for (let k = 1; k <= 7; k++) merged[(y + k) * size + (x + k)] = 3;
      }
    }

    for (let y = 14; y < size - 14; y++) {
      for (let x = 14; x < size - 14; x++) {
        const idx = y * size + x;
        if (!face[idx]) continue;
        const edge = !face[idx - 1] || !face[idx + 1] || !face[idx - size] || !face[idx + size] ||
                     !face[idx - 2] || !face[idx + 2] || !face[idx - size * 2] || !face[idx + size * 2];
        if (edge) { merged[idx] = 2; continue; }

        const dSheen = Math.abs((y + (x - 74) * 0.22) - sheenY);
        let d = (x < 74 ? 1.8 : 4.2);
        if (dSheen < 7.0) d = 0.0;
        merged[idx] = bayer[y & 3][x & 3] < d ? 2 : 1;
      }
    }

    data.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const idx = row + x;
        const v = merged[idx];
        if (v === 1) data[idx] = WHITE;
        else if (v === 2) data[idx] = BLACK;
        else if (v === 3) data[idx] = bayer[y & 3][x & 3] < 12.2 ? BLACK : WHITE;
        else if (merged[idx - 1] || merged[idx + 1] || merged[idx - size] || merged[idx + size] ||
                 merged[idx - 2] || merged[idx + 2] || merged[idx - size * 2] || merged[idx + size * 2]) {
          data[idx] = BLACK;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return yensign_mono;
}
]);
