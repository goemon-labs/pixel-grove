window.pixelBatch("3671-mono",[
function(){
const fourinarow_mono = (() => {
  // 四目並べボード 1bit engraving (156px, 40f loop)
  const S = 156, N = 40;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const staticBuf = new Uint8Array(S * S);

  const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
  const shade = (x, y, d) => (d >= 16 ? 2 : d <= 0 ? 1 : (bayer(x, y) < d ? 2 : 1));
  const setP = (buf, x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const rectD = (buf, x0, y0, x1, y1, fn) => {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        const v = fn(x, y);
        if (v) setP(buf, x, y, v);
      }
    }
  };
  const stamp = (dst, src, thick = 2) => {
    const r2 = thick * thick + 0.5;
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        if (!src[y * S + x]) continue;
        for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && !src[ny * S + nx]) dst[ny * S + nx] = 2;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
    src.fill(0);
  };

  // 6x5 chips: 0 empty, 1 dark(red), 2 bright(yellow)
  const board = [
    [0,0,0,0,0,0],
    [0,0,2,0,0,0],
    [0,1,1,2,0,1],
    [2,2,1,1,2,2],
    [1,1,2,1,2,1]
  ];
  const colXs = [36, 53, 70, 86, 103, 120];
  const rowYs = [51, 66, 80, 95, 110];

  function drawChip(dst, cx, cy, isDark, floating = false) {
    const target = floating ? tmp : dst;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const r2 = dx * dx + dy * dy;
        if (r2 > 37) continue;
        if (r2 > 26) { setP(target, cx + dx, cy + dy, 2); continue; }
        if (Math.hypot(dx + 2.2, dy + 2.2) < 1.8) { setP(target, cx + dx, cy + dy, 1); continue; }
        const d = isDark ? (9.8 + (dx + dy) * 0.55) : (0.5 + (dx + dy > 2 ? 2.5 : 0));
        setP(target, cx + dx, cy + dy, shade(cx + dx, cy + dy, d));
      }
    }
    if (floating) stamp(dst, tmp, 2);
  }

  (function bakeStatic() {
    // Wide sturdy stand feet
    rectD(tmp, 17, 118, 42, 131, (x, y) => shade(x, y, y <= 121 ? 4.5 : 12.2));
    rectD(tmp, 112, 118, 137, 131, (x, y) => shade(x, y, y <= 121 ? 4.5 : 12.2));
    rectD(tmp, 23, 110, 36, 126, (x, y) => shade(x, y, 8.2));
    rectD(tmp, 118, 110, 131, 126, (x, y) => shade(x, y, 8.2));
    stamp(staticBuf, tmp, 3);
  })();

  function drawBoardFrame(buf) {
    rectD(tmp, 25, 38, 129, 122, (x, y) => {
      if (y <= 42 || x <= 29) return shade(x, y, 4.2);
      if (y >= 117 || x >= 125) return shade(x, y, 12.5);
      return shade(x, y, 7.2);
    });
    stamp(buf, tmp, 3);
    // Cut circular slots & populate static chips
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 6; c++) {
        const cx = colXs[c], cy = rowYs[r];
        for (let dy = -6; dy <= 6; dy++) {
          for (let dx = -6; dx <= 6; dx++) {
            const d2 = dx * dx + dy * dy;
            if (d2 > 38) continue;
            if (d2 > 28) setP(buf, cx + dx, cy + dy, dy < 0 ? 2 : 1);
            else setP(buf, cx + dx, cy + dy, 2);
          }
        }
        if (board[r][c] === 1) drawChip(buf, cx, cy, true, false);
        else if (board[r][c] === 2) drawChip(buf, cx, cy, false, false);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    let dropY = 24, showDrop = true, landed = false;
    if (t <= 14) { const u = t / 14; dropY = 22 + u * u * 44; }
    else if (t <= 20) { const u = (t - 14) / 6; dropY = 66 - Math.sin(u * Math.PI) * 7 * (1 - u); landed = true; }
    else if (t <= 32) { dropY = 66; landed = true; }
    else showDrop = false;

    if (showDrop && dropY < 42) drawChip(main, 86, Math.round(dropY), false, true);
    drawBoardFrame(main);

    if (showDrop && dropY >= 42) {
      const cy = Math.round(dropY);
      for (let dy = -6; dy <= 6; dy++) {
        const py = cy + dy;
        if (py < 45 || py > 72) continue;
        const onHole = (py >= 45 && py <= 57) || (py >= 60 && py <= 72);
        if (!onHole) continue;
        for (let dx = -6; dx <= 6; dx++) {
          const r2 = dx * dx + dy * dy;
          if (r2 > 36) continue;
          if (r2 > 26) setP(main, 86 + dx, py, 2);
          else setP(main, 86 + dx, py, (Math.hypot(dx + 2, dy + 2) < 1.8) ? 1 : shade(86 + dx, py, (dx + dy > 2) ? 2.5 : 0));
        }
      }
      if (!landed) {
        rectD(main, 78, 57, 94, 59, (x, y) => (y === 58 ? shade(x, y, 7.2) : 2));
      } else {
        drawChip(main, 86, 66, false, false);
        if (t >= 15 && t <= 18) {
          rectD(main, 79, 58, 81, 60, () => 1);
          rectD(main, 91, 58, 93, 60, () => 1);
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fourinarow_mono;
},
function(){
const battleshipgrid_mono = (() => {
  // 海戦ボードゲーム 1bit engraving (156px, 44f loop)
  const S = 156, N = 44;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const staticBuf = new Uint8Array(S * S);

  const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
  const shade = (x, y, d) => (d >= 16 ? 2 : d <= 0 ? 1 : (bayer(x, y) < d ? 2 : 1));
  const setP = (buf, x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const rectD = (buf, x0, y0, x1, y1, fn) => {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        const v = fn(x, y);
        if (v) setP(buf, x, y, v);
      }
    }
  };
  const fillPoly = (buf, pts, fn) => {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = Math.floor(p[1]);
      if (p[1] > maxY) maxY = Math.ceil(p[1]);
    }
    for (let y = minY; y <= maxY; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) setP(buf, x, y, fn(x, y));
      }
    }
  };
  const stamp = (dst, src, thick = 2) => {
    const r2 = thick * thick + 0.5;
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        if (!src[y * S + x]) continue;
        for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && !src[ny * S + nx]) dst[ny * S + nx] = 2;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
    src.fill(0);
  };

  (function bakeStatic() {
    // Open folding navy case (upper lid + lower tray)
    rectD(tmp, 29, 23, 125, 76, (x, y) => shade(x, y, y <= 27 ? 6 : 11.2));
    fillPoly(tmp, [[29, 78], [125, 78], [137, 124], [17, 124]], (x, y) => shade(x, y, 11.5));
    rectD(tmp, 17, 124, 137, 131, (x, y) => shade(x, y, 14.0));
    stamp(staticBuf, tmp, 3);

    // Center hinge ridge + clasp latches
    rectD(staticBuf, 31, 76, 123, 80, () => 2);
    rectD(staticBuf, 46, 75, 55, 81, (x, y) => (y === 76 || x === 47 ? 1 : 2));
    rectD(staticBuf, 99, 75, 108, 81, (x, y) => (y === 76 || x === 100 ? 1 : 2));

    // Upper vertical radar grid (7x4 cells)
    rectD(staticBuf, 38, 34, 116, 70, () => 2);
    for (let y = 36; y <= 68; y++) {
      for (let x = 40; x <= 114; x++) {
        const isG = ((x - 40) % 10.6 < 1.0) || ((y - 36) % 8 < 1.0);
        setP(staticBuf, x, y, isG ? 1 : shade(x, y, 11.8));
      }
    }

    // Existing white miss & dark hit pins
    for (const [hx, hy] of [[55, 48], [66, 48]]) {
      rectD(staticBuf, hx - 1, hy - 1, hx + 6, hy + 6, () => 2);
      rectD(staticBuf, hx, hy, hx + 4, hy + 4, (x, y) => (x === hx + 1 && y === hy + 1 ? 1 : shade(x, y, 7.2)));
    }
    for (const [mx, my] of [[44, 40], [97, 57], [108, 40]]) {
      rectD(staticBuf, mx - 1, my - 1, mx + 6, my + 6, () => 2);
      rectD(staticBuf, mx, my, mx + 4, my + 4, () => 1);
    }

    // Lower angled horizontal fleet grid
    fillPoly(staticBuf, [[34, 84], [120, 84], [129, 118], [25, 118]], () => 2);
    for (let y = 86; y <= 116; y++) {
      const v = (y - 84) / 34;
      const xL = Math.round(34 - v * 9), xR = Math.round(120 + v * 9);
      for (let x = xL; x <= xR; x++) {
        const u = (x - xL) / Math.max(1, xR - xL);
        const isG = ((y - 84) % 8 === 0) || (Math.floor(u * 8) !== Math.floor((u - 0.015) * 8));
        setP(staticBuf, x, y, isG ? 1 : shade(x, y, 12.0));
      }
    }

    // 3 miniature sculpted ships on lower fleet grid
    rectD(tmp, 40, 91, 74, 96, (x, y) => shade(x, y, y <= 92 ? 0.5 : 4.2));
    rectD(tmp, 48, 86, 61, 91, (x, y) => shade(x, y, y <= 87 ? 0 : 3.5));
    rectD(tmp, 91, 101, 116, 107, (x, y) => shade(x, y, y <= 102 ? 0.5 : 4.5));
    rectD(tmp, 97, 97, 107, 101, (x, y) => shade(x, y, 2.0));
    rectD(tmp, 40, 108, 59, 113, (x, y) => shade(x, y, y <= 109 ? 0.5 : 4.2));
    rectD(tmp, 46, 104, 51, 108, () => 1);
    stamp(staticBuf, tmp, 2);
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    // Animated red hit peg popping into (85,46) + expanding white water ripple!
    const px0 = 84, py0 = 46;
    if (t >= 8 && t <= 32) {
      const pop = t <= 11 ? (2 - (t - 8)) * 2 : 0;
      if (t >= 11 && t <= 26) {
        const r = 7 + (t - 11) * 1.15;
        for (let a = 0; a < Math.PI * 2; a += 0.14) {
          const rx = Math.round(px0 + 4 + Math.cos(a) * r);
          const ry = Math.round(py0 + 4 + Math.sin(a) * r * 0.85);
          if (rx >= 40 && rx <= 114 && ry >= 36 && ry <= 68) {
            setP(main, rx, ry, 1);
            if (t < 19) setP(main, rx + 1, ry, 1);
          }
        }
      }
      rectD(tmp, px0, py0 - pop, px0 + 7, py0 + 7 - pop, (x, y) => {
        if (Math.hypot(x - (px0 + 2), y - (py0 + 2 - pop)) < 1.8) return 1;
        return shade(x, y, 7.2);
      });
      stamp(main, tmp, 2);
    }

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return battleshipgrid_mono;
},
function(){
const jigsawmat_mono = (() => {
  // ジグソーパズル盤 1bit engraving (156px, 44f loop)
  const S = 156, N = 44;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const staticBuf = new Uint8Array(S * S);

  const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
  const shade = (x, y, d) => (d >= 16 ? 2 : d <= 0 ? 1 : (bayer(x, y) < d ? 2 : 1));
  const setP = (buf, x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const rectD = (buf, x0, y0, x1, y1, fn) => {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        const v = fn(x, y);
        if (v) setP(buf, x, y, v);
      }
    }
  };
  const stamp = (dst, src, thick = 2) => {
    const r2 = thick * thick + 0.5;
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        if (!src[y * S + x]) continue;
        for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && !src[ny * S + nx]) dst[ny * S + nx] = 2;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
    src.fill(0);
  };

  const OX = 32, OY = 36, W = 92;

  // Scenic landscape at puzzle coords (0..91)
  function artPixel(lx, ly) {
    const gx = OX + lx, gy = OY + ly;
    const sd = Math.hypot(lx - 23, ly - 21);
    if (sd < 9.5) return sd < 7.8 ? 1 : 2; // bright sun
    // Puffy cloud top-right
    if (Math.hypot(lx - 61, ly - 25) < 9.5 || Math.hypot(lx - 72, ly - 23) < 8.0 || Math.hypot(lx - 50, ly - 27) < 6.8) {
      return ly < 28 ? 1 : shade(gx, gy, 2.0);
    }
    const hillBack = 52 + Math.sin(lx * 0.068 + 0.8) * 10.5;
    const hillFront = 65 + Math.sin(lx * 0.052 - 1.2) * 8.5;
    if (ly >= hillFront) return ly < hillFront + 3 ? 1 : shade(gx, gy, ly > 82 ? 12.2 : 9.2);
    if (ly >= hillBack) return ly < hillBack + 3 ? 1 : shade(gx, gy, 6.2);
    return shade(gx, gy, ly < 36 ? 1.5 : 3.2);
  }

  function inLastPiece(lx, ly) {
    const base = (lx >= 61 && ly >= 61);
    const leftTab = Math.hypot(lx - 60, ly - 76) <= 6.2;
    const topTab = Math.hypot(lx - 76, ly - 60) <= 6.2;
    return base || leftTab || topTab;
  }

  function isSeam(lx, ly) {
    if (lx <= 0 || lx >= W - 1 || ly <= 0 || ly >= W - 1) return false;
    if (lx === 30 && (ly < 38 || ly > 50)) return true;
    if (lx >= 28 && lx <= 34 && (ly === 38 || ly === 50)) return true;
    if (lx === 34 && ly >= 38 && ly <= 50) return true;
    if (lx === 61 && ly >= 1 && ly <= 59) return true;
    if (ly === 30 && (lx < 38 || lx > 50)) return true;
    if (ly >= 26 && ly <= 32 && (lx === 38 || lx === 50)) return true;
    if (ly === 26 && lx >= 38 && lx <= 50) return true;
    if (ly === 61 && lx >= 1 && lx <= 59) return true;
    return false;
  }

  (function bakeStatic() {
    // Chunky wooden board frame mat
    rectD(tmp, 23, 27, 132, 136, (x, y) => {
      if (y <= 32 || x <= 28) return shade(x, y, 2.5);
      if (y >= 131 || x >= 127) return shade(x, y, 10.5);
      return shade(x, y, 6.2);
    });
    stamp(staticBuf, tmp, 3);

    for (let ly = 0; ly < W; ly++) {
      for (let lx = 0; lx < W; lx++) {
        if (inLastPiece(lx, ly)) setP(staticBuf, OX + lx, OY + ly, shade(OX + lx, OY + ly, 13.5));
        else if (isSeam(lx, ly)) setP(staticBuf, OX + lx, OY + ly, 2);
        else setP(staticBuf, OX + lx, OY + ly, artPixel(lx, ly));
      }
    }
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    let floatY = 25, glint = -1;
    if (t <= 14) { const u = t / 14; floatY = Math.round((1 - u * u) * 26); }
    else if (t <= 34) { floatY = 0; if (t >= 16 && t <= 28) glint = t - 16; }
    else { const u = (t - 34) / 10; floatY = Math.round(u * u * 26); }

    if (floatY > 0) {
      for (let ly = 53; ly < W; ly++) {
        for (let lx = 53; lx < W; lx++) {
          if (!inLastPiece(lx, ly)) continue;
          setP(tmp, OX + lx, OY + ly - floatY, artPixel(lx, ly));
        }
      }
      stamp(main, tmp, 2);
    } else {
      for (let ly = 53; ly < W; ly++) {
        for (let lx = 53; lx < W; lx++) {
          if (!inLastPiece(lx, ly)) continue;
          setP(main, OX + lx, OY + ly, artPixel(lx, ly));
        }
      }
      for (let ly = 53; ly < W; ly++) {
        for (let lx = 53; lx < W; lx++) {
          if (inLastPiece(lx, ly) && (isSeam(lx, ly) || !inLastPiece(lx - 1, ly) || !inLastPiece(lx, ly - 1))) {
            setP(main, OX + lx, OY + ly, 2);
          }
        }
      }
    }

    // Diagonal white sparkle sweep over completed puzzle
    if (glint >= 0) {
      const diag = glint * 17 - 16;
      for (let ly = 0; ly < W; ly++) {
        for (let lx = 0; lx < W; lx++) {
          if (Math.abs((lx + ly) - diag) <= 5) setP(main, OX + lx, OY + ly, 1);
        }
      }
      if (glint >= 5 && glint <= 10) {
        const sx = 110, sy = 110;
        for (let i = -5; i <= 5; i++) {
          setP(main, sx + i, sy, 2); setP(main, sx, sy + i, 2);
        }
        for (let i = -4; i <= 4; i++) {
          setP(main, sx + i, sy, 1); setP(main, sx, sy + i, 1);
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return jigsawmat_mono;
},
function(){
const tangrampuzzle_mono = (() => {
  // タングラムパズル 1bit engraving (156px, 44f loop)
  const S = 156, N = 44;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const staticBuf = new Uint8Array(S * S);

  const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
  const shade = (x, y, d) => (d >= 16 ? 2 : d <= 0 ? 1 : (bayer(x, y) < d ? 2 : 1));
  const setP = (buf, x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const rectD = (buf, x0, y0, x1, y1, fn) => {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        const v = fn(x, y);
        if (v) setP(buf, x, y, v);
      }
    }
  };
  const fillPoly = (buf, pts, fn) => {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = Math.floor(p[1]);
      if (p[1] > maxY) maxY = Math.ceil(p[1]);
    }
    for (let y = minY; y <= maxY; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) setP(buf, x, y, fn(x, y));
      }
    }
  };
  const stamp = (dst, src, thick = 2) => {
    const r2 = thick * thick + 0.5;
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        if (!src[y * S + x]) continue;
        for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && !src[ny * S + nx]) dst[ny * S + nx] = 2;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
    src.fill(0);
  };

  const OX = 32, OY = 32, W = 92;
  const P = (u, v) => [OX + u * (W / 44), OY + v * (W / 44)];

  (function bakeStatic() {
    // Outer square dark tray frame
    rectD(tmp, OX - 9, OY - 9, OX + W + 9, OY + W + 9, (x, y) => {
      if (y <= OY - 4 || x <= OX - 4) return shade(x, y, 4.2);
      if (y >= OY + W + 4 || x >= OX + W + 4) return shade(x, y, 13.5);
      return shade(x, y, 10.2);
    });
    stamp(staticBuf, tmp, 3);
    rectD(staticBuf, OX, OY, OX + W, OY + W, () => 2);

    // 6 static tangram tiles with rich distinct monochrome patterns
    const pieces = [
      { pts: [P(0,0), P(22,22), P(0,44)], fn: (x, y) => shade(x, y, 10.8) },                    // Red: dark Bayer
      { pts: [P(44,22), P(44,44), P(22,44)], fn: (x, y) => ((x + y) % 5 === 0 ? 2 : 1) },       // Green: crisp diagonal stripes
      { pts: [P(22,22), P(33,11), P(44,22), P(33,33)], fn: (x, y) => shade(x, y, 0.8) },        // Yellow: bright pure white
      { pts: [P(33,11), P(44,0), P(44,22)], fn: (x, y) => (y % 4 === 0 ? 2 : 1) },              // Orange: horizontal engraved lines
      { pts: [P(11,33), P(22,22), P(33,33)], fn: (x, y) => ((x % 4 === 0 && y % 4 === 0) ? 1 : 2) }, // Purple: rich dotted dark
      { pts: [P(0,44), P(11,33), P(33,33), P(22,44)], fn: (x, y) => shade(x, y, 5.2) }          // Cyan: balanced halftone
    ];
    for (const sp of pieces) {
      fillPoly(tmp, sp.pts, sp.fn);
      stamp(staticBuf, tmp, 2);
    }
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    // Hero rotating top large triangle (lifts, spins 360, settles flush)
    let angle = 0, lift = 0;
    if (t >= 6 && t <= 36) {
      const u = (t - 6) / 30;
      lift = Math.sin(u * Math.PI) * 10.5;
      angle = u * Math.PI * 2;
    }
    const baseTri = [P(0, 0), P(44, 0), P(22, 22)];
    const cx = OX + W * 0.5, cy = OY + W * (7.3 / 44);
    const cosA = Math.cos(angle), sinA = Math.sin(angle);
    const rotTri = baseTri.map(([x, y]) => {
      const dx = x - cx, dy = y - cy;
      return [cx + dx * cosA - dy * sinA, cy + dx * sinA + dy * cosA - lift];
    });
    if (lift > 1.2) {
      fillPoly(main, baseTri.map(([x, y]) => [x + 2, y + 2]), () => 2);
    }
    fillPoly(tmp, rotTri, (x, y) => (((x - y) % 5 === 0) ? 2 : shade(x, y, 7.2)));
    stamp(main, tmp, 2);

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tangrampuzzle_mono;
},
function(){
const slidepuzzle_mono = (() => {
  // スライドパズル盤 1bit engraving (156px, 48f loop)
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const staticBuf = new Uint8Array(S * S);

  const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
  const shade = (x, y, d) => (d >= 16 ? 2 : d <= 0 ? 1 : (bayer(x, y) < d ? 2 : 1));
  const setP = (buf, x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const rectD = (buf, x0, y0, x1, y1, fn) => {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        const v = fn(x, y);
        if (v) setP(buf, x, y, v);
      }
    }
  };
  const stamp = (dst, src, thick = 2) => {
    const r2 = thick * thick + 0.5;
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        if (!src[y * S + x]) continue;
        for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && !src[ny * S + nx]) dst[ny * S + nx] = 2;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
    src.fill(0);
  };

  const GX = 32, GY = 32, STEP = 23;

  (function bakeStatic() {
    // Chunky glossy rounded red outer frame casing
    for (let y = 21; y <= 133; y++) {
      for (let x = 21; x <= 133; x++) {
        const cx = x < 30 ? 30 - x : (x > 124 ? x - 124 : 0);
        const cy = y < 30 ? 30 - y : (y > 124 ? y - 124 : 0);
        if (cx * cx + cy * cy > 81) continue;
        let d = 9.2;
        if (y <= 26 || x <= 26) d = 3.5;
        else if (y >= 127 || x >= 127) d = 12.8;
        setP(tmp, x, y, shade(x, y, d));
      }
    }
    stamp(staticBuf, tmp, 3);
    // Dark recessed interior tray (4x4 grid of 23px cells)
    rectD(staticBuf, GX - 2, GY - 2, GX + 93, GY + 93, () => 2);
  })();

  function drawTile(x0, y0, moving) {
    const x1 = x0 + 20, y1 = y0 + 20;
    rectD(main, x0, y0, x1, y1, () => 2);
    rectD(main, x0 + 2, y0 + 2, x1 - 2, y1 - 2, (x, y) => {
      if (y <= y0 + 4 || x <= x0 + 4) return 1;
      if (y >= y1 - 3 || x >= x1 - 3) return shade(x, y, moving ? 7.5 : 4.2);
      return moving ? shade(x, y, 2.0) : 1;
    });
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    // Clack-clack sliding sequence matching 16bit
    let dxA = 0, dyB = 0;
    if (t >= 4 && t <= 10) dxA = ((t - 4) / 6) * STEP;
    else if (t > 10 && t < 34) dxA = STEP;
    else if (t >= 34 && t <= 40) dxA = (1 - (t - 34) / 6) * STEP;
    if (t >= 14 && t <= 20) dyB = ((t - 14) / 6) * STEP;
    else if (t > 20 && t < 24) dyB = STEP;
    else if (t >= 24 && t <= 30) dyB = (1 - (t - 24) / 6) * STEP;

    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (r === 3 && c === 3) continue;
        let ox = GX + c * STEP, oy = GY + r * STEP, mv = false;
        if (r === 3 && c === 2) { ox += dxA; mv = dxA > 0 && dxA < STEP; }
        if (r === 2 && c === 2) { oy += dyB; mv = dyB > 0 && dyB < STEP; }
        drawTile(Math.round(ox), Math.round(oy), mv);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return slidepuzzle_mono;
},
function(){
const cryptexbox_mono = (() => {
  // 脱出パズル暗号箱 1bit engraving (156px, 44f loop)
  const S = 156, N = 44;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const staticBuf = new Uint8Array(S * S);

  const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
  const shade = (x, y, d) => (d >= 16 ? 2 : d <= 0 ? 1 : (bayer(x, y) < d ? 2 : 1));
  const setP = (buf, x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const rectD = (buf, x0, y0, x1, y1, fn) => {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        const v = fn(x, y);
        if (v) setP(buf, x, y, v);
      }
    }
  };
  const stamp = (dst, src, thick = 2) => {
    const r2 = thick * thick + 0.5;
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        if (!src[y * S + x]) continue;
        for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && !src[ny * S + nx]) dst[ny * S + nx] = 2;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
    src.fill(0);
  };

  function drawGear(cx, cy, r, teeth, rot) {
    for (let dy = -r - 4; dy <= r + 4; dy++) {
      for (let dx = -r - 4; dx <= r + 4; dx++) {
        const d = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx) + rot;
        const tooth = Math.cos(a * teeth) > 0.2 ? 3.2 : 0;
        if (d > r + tooth || d < 4.5) continue;
        const dTone = (dx + dy < -2) ? 0.5 : (dx + dy > 4 ? 7.5 : 3.2);
        setP(tmp, cx + dx, cy + dy, shade(cx + dx, cy + dy, dTone));
      }
    }
    stamp(main, tmp, 2);
  }

  (function bakeStatic() {
    // Dark walnut puzzle box body
    rectD(tmp, 27, 65, 127, 129, (x, y) => {
      if (y <= 71) return shade(x, y, 5.2);
      if (y >= 120) return shade(x, y, 13.5);
      if (y === 96 || y === 97) return 2;
      return shade(x, y, 9.5 + ((x % 17 === 0) ? 1.5 : 0));
    });
    stamp(staticBuf, tmp, 3);

    // Brass corner brackets
    for (const [bx, by] of [[27, 65], [116, 65], [27, 118], [116, 118]]) {
      rectD(staticBuf, bx, by, bx + 11, by + 11, (x, y) => {
        if (x === bx || x === bx + 11 || y === by || y === by + 11) return 2;
        return shade(x, y, (x < bx + 5 && y < by + 5) ? 0.5 : 4.5);
      });
    }
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    let dialRot = 0, gearRot = 0, lidLift = 0;
    if (t >= 4 && t <= 16) dialRot = ((t - 4) / 12) * Math.PI * 2;
    if (t >= 8 && t <= 26) gearRot = ((t - 8) / 18) * Math.PI;
    if (t >= 16 && t <= 23) lidLift = Math.round(((t - 16) / 7) * 17);
    else if (t > 23 && t <= 31) lidLift = 17;
    else if (t > 31 && t <= 39) lidLift = Math.round((1 - (t - 31) / 8) * 17);

    // Interlocking brass gears on left & right
    drawGear(42, 95, 10.5, 6, gearRot);
    drawGear(114, 95, 10.5, 6, -gearRot + 0.5);

    // 3 vertical tumbler combination dials
    for (let i = 0; i < 3; i++) {
      const dx = 61 + i * 17;
      rectD(main, dx - 5, 81, dx + 5, 113, () => 2);
      const shift = i === 1 ? Math.round((dialRot / (Math.PI * 2)) * 16) : 0;
      for (let y = 83; y <= 111; y++) {
        const notch = ((y - 83 + shift) % 7 + 7) % 7;
        for (let x = dx - 3; x <= dx + 3; x++) {
          if (notch === 0) setP(main, x, y, 2);
          else setP(main, x, y, shade(x, y, x < dx ? 0.5 : (x > dx + 1 ? 6.8 : 2.8)));
        }
      }
      if (i === 1 && t >= 4 && t <= 16) rectD(main, dx - 1, 96, dx + 1, 98, () => 1);
    }

    // Glowing light spilling out when lid opens
    if (lidLift > 0) {
      rectD(main, 33, 65 - lidLift, 121, 66, (x, y) => {
        const g = Math.abs(x - 77) < 33;
        return g ? 1 : shade(x, y, 3.0);
      });
      if (lidLift >= 10) {
        const s1 = (t * 3) % 16;
        for (const [sx, sy] of [[59, 44 - s1 * 0.4], [93, 42 - ((s1 + 8) % 16) * 0.4], [78, 36]]) {
          rectD(main, sx - 1, sy - 1, sx + 1, sy + 1, () => 1);
        }
      }
    }

    // Beveled lifting lid + brass strap bands & lock clasp
    const ly = 44 - lidLift;
    rectD(tmp, 23, ly, 131, ly + 21, (x, y) => {
      if (y <= ly + 5) return shade(x, y, 4.5);
      if (y >= ly + 17) return shade(x, y, 13.5);
      return shade(x, y, 8.8);
    });
    stamp(main, tmp, 3);
    // Strap bands
    for (const bx of [34, 114]) {
      rectD(main, bx, ly, bx + 7, ly + 21, (x, y) => (x === bx || x === bx + 7 ? 2 : shade(x, y, y <= ly + 4 ? 0.5 : 4.2)));
    }
    // Center brass lock clasp
    rectD(main, 71, ly + 12, 83, ly + 23, (x, y) => (x === 71 || x === 83 || y === ly + 12 || y === ly + 23 ? 2 : shade(x, y, y <= ly + 16 ? 0.5 : 5.5)));

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cryptexbox_mono;
},
function(){
const escapepadlock_mono = (() => {
  // 謎解きダイヤル錠 1bit engraving (156px, 44f loop)
  const S = 156, N = 44;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
  const shade = (x, y, d) => (d >= 16 ? 2 : d <= 0 ? 1 : (bayer(x, y) < d ? 2 : 1));
  const setP = (buf, x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const rectD = (buf, x0, y0, x1, y1, fn) => {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        const v = fn(x, y);
        if (v) setP(buf, x, y, v);
      }
    }
  };
  const stamp = (dst, src, thick = 2) => {
    const r2 = thick * thick + 0.5;
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        if (!src[y * S + x]) continue;
        for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && !src[ny * S + nx]) dst[ny * S + nx] = 2;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
    src.fill(0);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);

    let spin = 0, pop = 0;
    if (t >= 4 && t <= 16) spin = ((t - 4) / 12) * 34;
    if (t >= 15 && t <= 19) pop = Math.round(((t - 15) / 4) * 14);
    else if (t > 19 && t <= 31) pop = 14;
    else if (t > 31 && t <= 37) pop = Math.round((1 - (t - 31) / 6) * 14);

    const CX = 78;
    // Thick curved polished steel U-shackle snapping upward
    for (let y = 24 - pop; y <= 67 - pop; y++) {
      for (let x = 48; x <= 108; x++) {
        if (y < 49 - pop) {
          const d = Math.hypot(x - CX, y - (49 - pop));
          if (d > 28.5 || d < 16.5) continue;
          const shine = (x < 70 && y < 38 - pop) || d < 20.0;
          setP(tmp, x, y, shade(x, y, shine ? 0 : d > 25.0 ? 8.5 : 3.8));
        } else {
          const inL = x >= 50 && x <= 61;
          const inR = x >= 95 && x <= 106 && y <= 61 - pop + (pop > 0 ? 0 : 6);
          if (!inL && !inR) continue;
          setP(tmp, x, y, shade(x, y, (x <= 54 || x <= 99 && x >= 95) ? 0.5 : (x >= 59 || x >= 104 ? 8.8 : 4.0)));
        }
      }
    }
    stamp(main, tmp, 3);

    // Tall sleek black metal padlock body
    for (let y = 62; y <= 136; y++) {
      for (let x = 52; x <= 104; x++) {
        if ((y <= 64 || y >= 134) && (x < 57 || x > 99)) continue;
        const d = (x <= 59 || y <= 67) ? 7.5 : (x >= 97 || y >= 131 ? 14.5 : 11.8);
        setP(tmp, x, y, shade(x, y, d));
      }
    }
    stamp(main, tmp, 3);

    // 4 distinct horizontal knurled combination dial rings
    const rings = [
      { y: 72, base: 10.2, rot: 0 },     // red
      { y: 87, base: 6.2, rot: 0 },      // blue
      { y: 102, base: 1.0, rot: 0 },     // yellow
      { y: 117, base: 8.0, rot: spin }   // green (rotates!)
    ];
    for (const r of rings) {
      rectD(main, 48, r.y, 108, r.y + 11, () => 2);
      for (let y = r.y + 2; y <= r.y + 9; y++) {
        for (let x = 50; x <= 106; x++) {
          const g = Math.floor(((x - 50 + r.rot) % 9 + 9) % 9);
          let d = r.base + (x > 84 ? 3.5 : x < 64 ? -2.5 : 0);
          if (g === 0) d = 16;
          if (x >= 56 && x <= 60 && y === r.y + 3) d = 0;
          setP(main, x, y, shade(x, y, d));
        }
      }
    }

    // Crisp metallic clasp snap flash
    if (t >= 18 && t <= 22) {
      const sx = 104, sy = 53;
      for (let i = -6; i <= 6; i++) {
        setP(main, sx + i, sy, 2); setP(main, sx, sy + i, 2);
      }
      for (let i = -5; i <= 5; i++) {
        setP(main, sx + i, sy, 1); setP(main, sx, sy + i, 1);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return escapepadlock_mono;
},
function(){
const sugorokumap_mono = (() => {
  // すごろくボード 1bit engraving (156px, 48f loop)
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const staticBuf = new Uint8Array(S * S);

  const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
  const shade = (x, y, d) => (d >= 16 ? 2 : d <= 0 ? 1 : (bayer(x, y) < d ? 2 : 1));
  const setP = (buf, x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const rectD = (buf, x0, y0, x1, y1, fn) => {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        const v = fn(x, y);
        if (v) setP(buf, x, y, v);
      }
    }
  };
  const dottedLine = (buf, x0, y0, x1, y1) => {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist));
    for (let i = 0; i <= steps; i++) {
      if ((i % 6) < 3) {
        const u = i / steps;
        const cx = Math.round(x0 + (x1 - x0) * u), cy = Math.round(y0 + (y1 - y0) * u);
        setP(buf, cx, cy, 2); setP(buf, cx + 1, cy, 2); setP(buf, cx, cy + 1, 2);
      }
    }
  };
  const stamp = (dst, src, thick = 2) => {
    const r2 = thick * thick + 0.5;
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        if (!src[y * S + x]) continue;
        for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && !src[ny * S + nx]) dst[ny * S + nx] = 2;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
    src.fill(0);
  };

  const nodes = [
    [38, 111], [63, 113], [90, 113], [116, 109],
    [118, 84], [118, 57], [107, 38], [80, 36],
    [53, 38], [38, 57], [42, 82], [65, 86],
    [86, 80], [86, 61], [67, 61]
  ];

  (function bakeStatic() {
    // Parchment board sheet
    rectD(tmp, 19, 21, 135, 132, (x, y) => {
      if (y <= 27 || x <= 25) return 1;
      if (y >= 125 || x >= 128) return shade(x, y, 4.5);
      return shade(x, y, 1.0);
    });
    stamp(staticBuf, tmp, 3);
    // Double inner border
    rectD(staticBuf, 25, 27, 129, 28, () => 2);
    rectD(staticBuf, 25, 124, 129, 125, () => 2);
    rectD(staticBuf, 25, 27, 26, 125, () => 2);
    rectD(staticBuf, 128, 27, 129, 125, () => 2);

    // Spiral dotted stepping road
    for (let i = 0; i < nodes.length - 1; i++) {
      dottedLine(staticBuf, nodes[i][0], nodes[i][1], nodes[i + 1][0], nodes[i + 1][1]);
    }

    // 15 circular stepping stones with crisp miniature icons
    for (let i = 0; i < nodes.length; i++) {
      const [nx, ny] = nodes[i];
      const isGoal = i === nodes.length - 1;
      for (let dy = -7; dy <= 7; dy++) {
        for (let dx = -7; dx <= 7; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 7.4) continue;
          if (d > 5.6) setP(staticBuf, nx + dx, ny + dy, 2);
          else setP(staticBuf, nx + dx, ny + dy, isGoal ? shade(nx + dx, ny + dy, 4.2) : 1);
        }
      }
      if (isGoal) {
        rectD(staticBuf, nx - 1, ny - 1, nx + 1, ny + 1, () => 2);
      } else if (i % 4 === 1) {
        // Tiny mountain peak icon
        for (let k = 0; k < 4; k++) rectD(staticBuf, nx - k, ny - 2 + k, nx + k, ny - 2 + k, () => 2);
      } else if (i % 4 === 2) {
        // Tiny flower icon
        for (const [fx, fy] of [[-2,0],[2,0],[0,-2],[0,2]]) setP(staticBuf, nx + fx, ny + fy, 2);
        setP(staticBuf, nx, ny, 2);
      } else if (i % 4 === 3) {
        // Tiny pond dot
        rectD(staticBuf, nx - 2, ny - 1, nx + 2, ny + 2, (x, y) => shade(x, y, 8.5));
      }
    }
  })();

  function drawPawn(cx, cy) {
    const ix = Math.round(cx), iy = Math.round(cy);
    rectD(tmp, ix - 5, iy - 3, ix + 5, iy, (x, y) => shade(x, y, x > ix + 1 ? 12.5 : 8.8));
    rectD(tmp, ix - 3, iy - 9, ix + 3, iy - 3, (x, y) => shade(x, y, x > ix + 1 ? 12.5 : 8.8));
    for (let dy = -5; dy <= 3; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (dx * dx + dy * dy <= 21) {
          setP(tmp, ix + dx, iy - 13 + dy, (dx <= -1 && dy <= -1) ? 1 : shade(ix + dx, iy - 13 + dy, 9.2 + (dx + dy) * 0.5));
        }
      }
    }
    stamp(main, tmp, 2);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    let pxPos = nodes[0][0], pyPos = nodes[0][1], hop = 0;
    if (t >= 4 && t <= 12) {
      const u = (t - 4) / 8;
      pxPos = nodes[0][0] + (nodes[1][0] - nodes[0][0]) * u;
      pyPos = nodes[0][1] + (nodes[1][1] - nodes[0][1]) * u;
      hop = Math.sin(u * Math.PI) * 16;
    } else if (t > 12 && t <= 16) { pxPos = nodes[1][0]; pyPos = nodes[1][1]; }
    else if (t > 16 && t <= 24) {
      const u = (t - 16) / 8;
      pxPos = nodes[1][0] + (nodes[2][0] - nodes[1][0]) * u;
      pyPos = nodes[1][1] + (nodes[2][1] - nodes[1][1]) * u;
      hop = Math.sin(u * Math.PI) * 16;
    } else if (t > 24 && t <= 30) { pxPos = nodes[2][0]; pyPos = nodes[2][1]; }
    else if (t > 30 && t <= 44) {
      const u = (t - 30) / 14;
      pxPos = nodes[2][0] + (nodes[0][0] - nodes[2][0]) * u;
      pyPos = nodes[2][1] + (nodes[0][1] - nodes[2][1]) * u;
      hop = Math.sin(u * Math.PI) * 12;
    }

    rectD(main, pxPos - 5, pyPos, pxPos + 5, pyPos + 2, (x, y) => shade(x, y, 8));
    drawPawn(pxPos, pyPos - hop);

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sugorokumap_mono;
},
function(){
const trpgscreen_mono = (() => {
  // TRPGマスター衝立 1bit engraving (156px, 44f loop)
  const S = 156, N = 44;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const staticBuf = new Uint8Array(S * S);

  const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
  const shade = (x, y, d) => (d >= 16 ? 2 : d <= 0 ? 1 : (bayer(x, y) < d ? 2 : 1));
  const setP = (buf, x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const rectD = (buf, x0, y0, x1, y1, fn) => {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        const v = fn(x, y);
        if (v) setP(buf, x, y, v);
      }
    }
  };
  const fillPoly = (buf, pts, fn) => {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = Math.floor(p[1]);
      if (p[1] > maxY) maxY = Math.ceil(p[1]);
    }
    for (let y = minY; y <= maxY; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) setP(buf, x, y, fn(x, y));
      }
    }
  };
  const stamp = (dst, src, thick = 2) => {
    const r2 = thick * thick + 0.5;
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        if (!src[y * S + x]) continue;
        for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && !src[ny * S + nx]) dst[ny * S + nx] = 2;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
    src.fill(0);
  };

  function drawDie(cx, cy, r, tone, spin) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = spin + i * (Math.PI / 3);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    fillPoly(tmp, pts, (x, y) => shade(x, y, tone));
    const inner = [];
    for (let i = 0; i < 3; i++) {
      const a = spin + i * (Math.PI * 2 / 3) - Math.PI / 2;
      inner.push([cx + Math.cos(a) * (r * 0.52), cy + Math.sin(a) * (r * 0.52)]);
    }
    fillPoly(tmp, [pts[0], pts[1], inner[0]], () => 1);
    fillPoly(tmp, [pts[2], pts[3], inner[1]], (x, y) => shade(x, y, tone + 4.5));
    fillPoly(tmp, [pts[4], pts[5], inner[2]], (x, y) => shade(x, y, tone + 4.5));
    fillPoly(tmp, inner, (x, y) => shade(x, y, Math.max(0, tone - 4.0)));
    stamp(main, tmp, 2);
  }

  (function bakeStatic() {
    // 3-fold angled screen
    fillPoly(tmp, [[17, 36], [51, 27], [51, 103], [17, 112]], (x, y) => shade(x, y, 13.5));
    rectD(tmp, 51, 27, 103, 103, (x, y) => shade(x, y, 11.2));
    fillPoly(tmp, [[103, 27], [137, 36], [137, 112], [103, 103]], (x, y) => shade(x, y, 13.5));
    stamp(staticBuf, tmp, 3);

    // Center fantasy castle, forest hills, moon & stars
    for (const [sx, sy] of [[63, 40], [91, 44], [74, 36]]) rectD(staticBuf, sx - 1, sy - 1, sx + 1, sy + 1, () => 1);
    fillPoly(staticBuf, [[53, 99], [53, 80], [72, 72], [101, 82], [101, 99]], (x, y) => shade(x, y, 8.8));
    rectD(staticBuf, 65, 61, 88, 86, (x, y) => shade(x, y, 3.2));
    rectD(staticBuf, 69, 48, 76, 86, () => 1);
    rectD(staticBuf, 82, 53, 89, 86, (x, y) => shade(x, y, 4.0));
    fillPoly(staticBuf, [[67, 48], [72.5, 35], [78, 48]], () => 1);
    fillPoly(staticBuf, [[80, 53], [85.5, 40], [91, 53]], (x, y) => shade(x, y, 2.5));
    // Castle windows
    rectD(staticBuf, 72, 60, 73, 64, () => 2);
    rectD(staticBuf, 84, 65, 85, 69, () => 2);
    // Side wing map swirls
    for (const [wx, wy] of [[29, 50], [36, 63], [32, 88], [120, 54], [114, 72], [124, 84]]) {
      rectD(staticBuf, wx - 2, wy - 1, wx + 2, wy + 1, () => 1);
    }
    // Fold hinge lines
    rectD(staticBuf, 50, 27, 52, 103, () => 1);
    rectD(staticBuf, 102, 27, 104, 103, () => 1);
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    // Sweeping gold-lit trim sheen
    const sheenX = 21 + Math.round((t / N) * 126);
    for (let x = 51; x <= 103; x++) {
      const lit = Math.abs(x - sheenX) < 11;
      setP(main, x, 27, lit ? 1 : 2); setP(main, x, 28, 1); setP(main, x, 29, 2);
      setP(main, x, 101, 2); setP(main, x, 102, lit ? 1 : shade(x, 102, 4)); setP(main, x, 103, 2);
    }

    // Two polyhedral dice (steady right, spinning/hopping left)
    let spin = 0, hop = 0;
    if (t >= 6 && t <= 26) {
      const u = (t - 6) / 20;
      spin = u * Math.PI * 2;
      hop = Math.sin(u * Math.PI) * 10.5;
    }
    drawDie(101, 120, 13.0, 9.5, 0.25);
    drawDie(59, 120 - hop, 14.2, 5.2, spin);

    if (t >= 26 && t <= 31) {
      const sx = 50, sy = 109;
      for (let i = -4; i <= 4; i++) {
        setP(main, sx + i, sy, 2); setP(main, sx, sy + i, 2);
      }
      for (let i = -3; i <= 3; i++) {
        setP(main, sx + i, sy, 1); setP(main, sx, sy + i, 1);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return trpgscreen_mono;
},
function(){
const meeplegroup_mono = (() => {
  // ボードゲーム木駒セット 1bit engraving (156px, 40f loop)
  const S = 156, N = 40;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
  const shade = (x, y, d) => (d >= 16 ? 2 : d <= 0 ? 1 : (bayer(x, y) < d ? 2 : 1));
  const setP = (buf, x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const stamp = (dst, src, thick = 2) => {
    const r2 = thick * thick + 0.5;
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        if (!src[y * S + x]) continue;
        for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && !src[ny * S + nx]) dst[ny * S + nx] = 2;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
    src.fill(0);
  };

  function inMeeple(ux, uy) {
    // Smooth high-res plump board-game meeple SDF in [-1..1] x [0..1]
    const ax = Math.abs(ux);
    // Head circle
    if (Math.hypot(ux, uy - 0.16) <= 0.19) return true;
    // Outstretched rounded arms
    if (uy >= 0.28 && uy <= 0.56) {
      const armW = 0.50 - Math.abs(uy - 0.42) * 0.65;
      if (ax <= armW) return true;
    }
    // Torso
    if (uy >= 0.30 && uy <= 0.72 && ax <= 0.28) return true;
    // Splayed legs
    if (uy >= 0.62 && uy <= 1.0) {
      const spread = (uy - 0.62) / 0.38;
      const legCenter = 0.12 + spread * 0.18;
      if (Math.abs(ax - legCenter) <= 0.15) return true;
    }
    return false;
  }

  function drawMeeple(cx, botY, toneFn, squash) {
    const h = 38 - squash;
    const w = 28 + Math.round(squash * 0.6);
    const y0 = Math.round(botY - h);
    for (let r = 0; r < h; r++) {
      const uy = r / h;
      for (let c = -Math.ceil(w * 0.55); c <= Math.ceil(w * 0.55); c++) {
        const ux = c / (w * 0.55);
        if (!inMeeple(ux, uy)) continue;
        const x = Math.round(cx + c), y = y0 + r;
        const isSide = !inMeeple(ux + 0.12, uy);
        setP(tmp, x, y, isSide ? 2 : toneFn(x, y, ux, uy));
      }
    }
    stamp(main, tmp, 2);
  }

  const pawns = [
    { x: 25, start: 2, fn: (x, y, ux, uy) => shade(x, y, uy < 0.15 && ux < 0 ? 1.5 : 10.2) },          // red: rich dark Bayer
    { x: 60, start: 9, fn: (x, y, ux, uy) => shade(x, y, 5.5 + ux * 2.5) },                            // blue: smooth mid halftone
    { x: 96, start: 16, fn: (x, y, ux, uy) => shade(x, y, uy > 0.8 || ux > 0.35 ? 2.5 : 0) },          // yellow: crisp white
    { x: 131, start: 23, fn: (x, y, ux, uy) => ((x + y) % 5 === 0 ? 2 : shade(x, y, 7.2)) }            // green: diagonal textured
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);

    for (const p of pawns) {
      const dt = t - p.start;
      let hop = 0, squash = 0;
      if (dt >= 0 && dt <= 10) hop = Math.round(Math.sin((dt / 10) * Math.PI) * 34);
      else if (dt === 11 || dt === 12) squash = 4;
      drawMeeple(p.x, 114 - hop, p.fn, squash);
    }

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return meeplegroup_mono;
}
]);
