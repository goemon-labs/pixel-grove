window.pixelBatch("3671-hi",[
function(){
const fourinarow_hi = (() => {
  // 四目並べボード 12fps・40コマ
  const S = 164;
  const N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(arr) { return arr.map(hex); }
  function dIdx(v, len, x, y, sp = 0.34) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rBlue = ramp(["#0e245c", "#183e94", "#245bc8", "#3a7ee8", "#6ca8f8", "#a8d2ff"]);
  const rRed = ramp(["#56101e", "#901a2a", "#ca2a38", "#ee4e54", "#ff8a86", "#ffd6d2", "#ffffff"]);
  const rYel = ramp(["#6e4608", "#b27a10", "#e6b01c", "#fcd438", "#ffea7e", "#fff7c8", "#ffffff"]);
  const rHole = ramp(["#11162c", "#1a2240", "#263258"]);
  const outD = hex("#14122a"), outM = hex("#262448");

  const board = [
    [0, 0, 0, 0, 0, 0],
    [0, 0, 2, 0, 0, 0],
    [0, 1, 1, 2, 0, 1],
    [2, 2, 1, 1, 2, 2],
    [1, 1, 2, 1, 2, 1]
  ];
  const colXs = [37, 55, 73, 91, 109, 127];
  const rowYs = [54, 70, 86, 102, 118];

  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const baseOut = new Uint32Array(S * S);
  const tmpOcc = new Uint8Array(S * S);
  const tmpCol = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = c;
  }
  function setD(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    data[y * S + x] = c;
  }
  function setT(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    tmpOcc[i] = 1;
    tmpCol[i] = c;
  }
  function commitT(outC) {
    for (let y = 9; y < S - 9; y++) {
      const r = y * S;
      for (let x = 9; x < S - 9; x++) {
        const i = r + x;
        if (!tmpOcc[i] && (tmpOcc[i - 1] || tmpOcc[i + 1] || tmpOcc[i - S] || tmpOcc[i + S])) {
          data[i] = outC;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpOcc[i]) { data[i] = tmpCol[i]; tmpOcc[i] = 0; }
    }
  }

  // Sturdy flared blue stand feet flanking vertical grid board
  for (const [fx0, fx1, px0, px1] of [[18, 45, 25, 38], [119, 146, 126, 139]]) {
    for (let y = 114; y <= 140; y++) {
      const x0 = y < 126 ? px0 : fx0;
      const x1 = y < 126 ? px1 : fx1;
      for (let x = x0; x <= x1; x++) {
        const isEdge = y === 126 || x === x0;
        const v = isEdge ? 0.85 : y > 136 ? 0.16 : 0.44 - (x - x0) / Math.max(1, x1 - x0) * 0.24;
        setB(x, y, rBlue[dIdx(v, rBlue.length, x, y, 0.26)]);
      }
    }
  }

  // Main glossy molded blue vertical grid board frame
  for (let y = 40; y <= 130; y++) {
    for (let x = 26; x <= 138; x++) {
      const dx = Math.max(0, 30 - x, x - 134);
      const dy = Math.max(0, 44 - y, y - 126);
      if (Math.hypot(dx, dy) > 4.2) continue;
      let v = 0.56 - (y - 40) / 90 * 0.22 - (x - 26) / 112 * 0.14 + (hash2(x, y) - 0.5) * 0.03;
      if (y <= 43 || x <= 29) v = 0.84;
      if (y >= 127 || x >= 135) v = 0.18;
      setB(x, y, rBlue[dIdx(v, rBlue.length, x, y)]);
    }
  }

  // Cut 6x5 beveled circular slots & recess static chips
  function drawChipTo(fn, cx, cy, isRed) {
    const pal = isRed ? rRed : rYel;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 6.3) continue;
        let v = 0.58 - (dx + dy) * 0.055;
        if (d > 4.5 && d <= 5.4) v -= 0.20; // molded chip ridge
        if (Math.hypot(dx + 2.0, dy + 2.1) < 1.5) v = 1.0;
        fn(cx + dx, cy + dy, pal[dIdx(v, pal.length, cx + dx, cy + dy, 0.22)]);
      }
    }
  }
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 6; c++) {
      const cx = colXs[c], cy = rowYs[r];
      for (let dy = -7; dy <= 7; dy++) {
        for (let dx = -7; dx <= 7; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 7.4) continue;
          if (d > 6.3) setB(cx + dx, cy + dy, dy < 0 ? rBlue[0] : rBlue[4]);
          else setB(cx + dx, cy + dy, rHole[d < 4.2 ? 0 : 1]);
        }
      }
      if (board[r][c] === 1) drawChipTo(setB, cx, cy, true);
      else if (board[r][c] === 2) drawChipTo(setB, cx, cy, false);
    }
  }

  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (baseOcc[i]) { baseOut[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        baseOut[i] = y > 120 ? outD : outM;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseOut);

    // Falling yellow chip drops into column 3, row 1 (x=91, targetY=70)
    let dropY = 25, showDrop = true, landed = false;
    if (t <= 14) {
      const u = t / 14;
      dropY = 24 + u * u * 46;
    } else if (t <= 20) {
      const u = (t - 14) / 6;
      dropY = 70 - Math.sin(u * Math.PI) * 8 * (1 - u);
      landed = true;
    } else if (t <= 32) {
      dropY = 70;
      landed = true;
    } else {
      showDrop = false;
    }

    if (showDrop && dropY < 45) {
      drawChipTo(setT, 91, Math.round(dropY), false);
      commitT(outD);
    } else if (showDrop) {
      const cy = Math.round(dropY);
      for (let dy = -6; dy <= 6; dy++) {
        const py = cy + dy;
        const inHole0 = Math.hypot(0, py - 54) <= 6.3;
        const inHole1 = Math.hypot(0, py - 70) <= 6.3;
        if (!inHole0 && !inHole1 && !landed) continue;
        for (let dx = -6; dx <= 6; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 6.3) continue;
          if (!landed && Math.hypot(dx, py - 54) > 6.3 && Math.hypot(dx, py - 70) > 6.3) continue;
          let v = 0.58 - (dx + dy) * 0.055;
          if (d > 4.5 && d <= 5.4) v -= 0.20;
          if (Math.hypot(dx + 2.0, dy + 2.1) < 1.5) v = 1.0;
          setD(91 + dx, py, rYel[dIdx(v, rYel.length, 91 + dx, py, 0.22)]);
        }
      }
      if (landed) {
        drawChipTo(setD, 91, 70, false);
        if (t >= 15 && t <= 18) {
          setD(83, 62, rYel[6]); setD(99, 62, rYel[6]);
          setD(84, 62, rYel[4]); setD(98, 62, rYel[4]);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return fourinarow_hi;
},
function(){
const battleshipgrid_hi = (() => {
  // 海戦ボードゲーム 12fps・44コマ
  const S = 164;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(arr) { return arr.map(hex); }
  function dIdx(v, len, x, y, sp = 0.34) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rNavy = ramp(["#11172c", "#1b2547", "#2a3b6e", "#3d5698", "#5876be", "#809ce0"]);
  const rOcean = ramp(["#0b385f", "#12568c", "#1d79b8", "#349ed8", "#6ec4ee", "#bcf0ff"]);
  const rShip = ramp(["#4e586e", "#76829a", "#a2aec4", "#cdd6e6", "#eef3fa", "#ffffff"]);
  const rRed = ramp(["#5a101c", "#9c1e2e", "#e23642", "#ff7e7c", "#ffe6e4"]);
  const rWht = ramp(["#96a4be", "#cad4e6", "#edf2fa", "#ffffff"]);
  const outD = hex("#131122"), outM = hex("#262240");

  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const baseOut = new Uint32Array(S * S);
  const tmpOcc = new Uint8Array(S * S);
  const tmpCol = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = c;
  }
  function setD(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    data[y * S + x] = c;
  }
  function setT(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    tmpOcc[i] = 1;
    tmpCol[i] = c;
  }
  function commitT(outC, tCol, tOcc) {
    for (let y = 9; y < S - 9; y++) {
      const r = y * S;
      for (let x = 9; x < S - 9; x++) {
        const i = r + x;
        if (!tmpOcc[i] && (tmpOcc[i - 1] || tmpOcc[i + 1] || tmpOcc[i - S] || tmpOcc[i + S])) {
          tCol[i] = outC;
          if (tOcc) tOcc[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpOcc[i]) { tCol[i] = tmpCol[i]; if (tOcc) tOcc[i] = 1; tmpOcc[i] = 0; }
    }
  }
  function poly(fn, pts, shadeFn) {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = Math.floor(p[1]);
      if (p[1] > maxY) maxY = Math.ceil(p[1]);
    }
    for (let y = Math.max(8, minY); y <= Math.min(S - 9, maxY); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(8, Math.floor(xs[i])); x <= Math.min(S - 9, Math.ceil(xs[i + 1])); x++) {
          fn(x, y, shadeFn(x, y));
        }
      }
    }
  }

  // Upper vertical navy tactical lid
  for (let y = 24; y <= 82; y++) {
    for (let x = 31; x <= 132; x++) {
      const dx = Math.max(0, 35 - x, x - 128);
      const dy = Math.max(0, 28 - y, y - 78);
      if (Math.hypot(dx, dy) > 4.2) continue;
      let v = 0.52 - (y - 24) / 58 * 0.22 + (hash2(x, y) - 0.5) * 0.03;
      if (y <= 27 || x <= 34) v = 0.80;
      if (x >= 129 || y >= 79) v = 0.22;
      setB(x, y, rNavy[dIdx(v, rNavy.length, x, y)]);
    }
  }
  // Lower angled horizontal navy tray base
  poly(setB, [[31, 82], [132, 82], [145, 132], [18, 132]], (x, y) => {
    const v = 0.48 - (y - 82) / 50 * 0.18 + (hash2(x, y) - 0.5) * 0.03;
    return rNavy[dIdx(v, rNavy.length, x, y)];
  });
  for (let y = 132; y <= 139; y++) {
    for (let x = 18; x <= 145; x++) {
      setB(x, y, rNavy[y === 132 ? 4 : y >= 137 ? 0 : 2]);
    }
  }
  // Hinge knuckles along center spine
  for (const hx of [48, 105]) {
    for (let y = 80; y <= 85; y++) {
      for (let x = hx; x <= hx + 10; x++) setB(x, y, rNavy[y < 82 ? 5 : 1]);
    }
  }

  // Upper vertical blue ocean radar grid (7x4 cells)
  for (let y = 36; y <= 74; y++) {
    for (let x = 40; x <= 123; x++) {
      if (x === 40 || x === 123 || y === 36 || y === 74) { setB(x, y, rOcean[0]); continue; }
      const gx = (x - 41) % 12, gy = (y - 37) % 9;
      if (gx === 0 || gy === 0) setB(x, y, rOcean[3]);
      else {
        const v = 0.36 + (y - 36) / 38 * 0.16 + (Math.hypot(gx - 6, gy - 4.5) < 1.3 ? -0.18 : 0);
        setB(x, y, rOcean[dIdx(v, rOcean.length, x, y, 0.28)]);
      }
    }
  }
  // Lower angled horizontal fleet ocean grid
  for (let y = 89; y <= 125; y++) {
    const v = (y - 89) / 36;
    const xL = Math.round(35 - v * 9), xR = Math.round(128 + v * 9);
    for (let x = xL; x <= xR; x++) {
      const u = (x - xL) / Math.max(1, xR - xL);
      const isG = ((y - 89) % 9 === 0) || (Math.abs((u * 8) - Math.round(u * 8)) < 0.08);
      setB(x, y, isG ? rOcean[3] : rOcean[dIdx(0.38 + v * 0.16, rOcean.length, x, y, 0.26)]);
    }
  }

  // Miniature sculpted gray battleships seated on lower grid
  function drawShip(x0, y0, w, h, bridgeX, bridgeW) {
    for (let y = y0; y <= y0 + h; y++) {
      for (let x = x0; x <= x0 + w; x++) {
        const taper = (x - x0 < 4 && (y === y0 || y === y0 + h)) || (x0 + w - x < 4 && (y === y0 || y === y0 + h));
        if (taper) continue;
        setT(x, y, rShip[dIdx(0.62 - (y - y0) / h * 0.34, rShip.length, x, y, 0.22)]);
      }
    }
    for (let y = y0 - 5; y <= y0; y++) {
      for (let x = bridgeX; x <= bridgeX + bridgeW; x++) {
        setT(x, y, rShip[y === y0 - 5 ? 5 : x === bridgeX + bridgeW ? 1 : 3]);
      }
    }
    for (let y = y0 - 8; y <= y0 - 5; y++) setT(bridgeX + (bridgeW >> 1), y, rShip[4]);
    commitT(outD, baseCol, baseOcc);
  }
  drawShip(42, 97, 36, 6, 51, 13);
  drawShip(96, 108, 27, 7, 102, 11);
  drawShip(42, 114, 21, 5, 48, 7);

  // Static hit/miss pegs on upper radar board
  function drawPeg(fn, cx, cy, isRed) {
    const pal = isRed ? rRed : rWht;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 3.6) continue;
        fn(cx + dx, cy + dy, d > 2.8 ? outD : pal[dIdx(0.70 - (dx + dy) * 0.14, pal.length, cx + dx, cy + dy, 0.18)]);
      }
    }
  }
  drawPeg(setB, 58, 50, true);
  drawPeg(setB, 70, 50, true);
  drawPeg(setB, 46, 41, false);
  drawPeg(setB, 106, 59, false);
  drawPeg(setB, 118, 41, false);

  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (baseOcc[i]) { baseOut[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        baseOut[i] = y > 120 ? outD : outM;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseOut);

    // Animated red hit peg pops into upper radar grid with expanding crisp cyan-white ripple
    const px0 = 94, py0 = 50;
    if (t >= 8 && t <= 32) {
      if (t >= 11 && t <= 26) {
        const r = 6.5 + (t - 11) * 1.25;
        for (let a = 0; a < Math.PI * 2; a += 0.16) {
          const rx = Math.round(px0 + Math.cos(a) * r);
          const ry = Math.round(py0 + Math.sin(a) * r * 0.85);
          if (rx >= 42 && rx <= 121 && ry >= 38 && ry <= 72) {
            setD(rx, ry, t < 18 ? rOcean[5] : rOcean[4]);
          }
        }
      }
      const pop = t <= 11 ? (2 - (t - 8)) * 3 : 0;
      drawPeg(setD, px0, py0 - pop, true);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return battleshipgrid_hi;
},
function(){
const jigsawmat_hi = (() => {
  // ジグソーパズル盤 12fps・44コマ
  const S = 164;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(arr) { return arr.map(hex); }
  function dIdx(v, len, x, y, sp = 0.34) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rWood = ramp(["#3a1f10", "#61361c", "#8c5228", "#b4713a", "#d69656", "#ecc07e", "#f9dfa8"]);
  const rSky = ramp(["#1e6cc4", "#3292e6", "#5eb8f8", "#9edaff", "#d6f2ff", "#ffffff"]);
  const rHill = ramp(["#13522b", "#1e7c3e", "#32a652", "#58c866", "#98e48c"]);
  const rSun = ramp(["#d69412", "#f6c62e", "#ffea74", "#fffad0"]);
  const rSlot = ramp(["#151828", "#20253a", "#2e3552"]);
  const outD = hex("#1f162c"), outM = hex("#382636");
  const seamSky = hex("#1a4678"), seamHill = hex("#144a2a");
  const white = hex("#ffffff");

  const ox = 33, oy = 35, W = 98;
  function artPixel(lx, ly) {
    const sd = Math.hypot(lx - 24, ly - 22);
    if (sd < 10.5) return rSun[dIdx(1 - sd / 11, rSun.length, lx, ly, 0.25)];
    // Soft puffy sunlit cloud
    const c1 = Math.hypot((lx - 65) / 11, (ly - 27) / 9);
    const c2 = Math.hypot((lx - 76) / 9.5, (ly - 25) / 8);
    const c3 = Math.hypot((lx - 54) / 8, (ly - 29) / 7);
    const cd = Math.min(c1, c2, c3);
    if (cd < 1.0) return rSky[dIdx(0.95 - (ly - 20) / 22 * 0.24, rSky.length, lx, ly, 0.22)];
    const hBack = 55 + Math.sin(lx * 0.064 + 0.8) * 11;
    const hFront = 69 + Math.sin(lx * 0.052 - 1.2) * 9;
    if (ly >= hFront) {
      const l = 0.72 - (ly - hFront) / 36 * 0.42 + (hash2(lx, ly) - 0.5) * 0.04;
      return rHill[dIdx(l, rHill.length, lx, ly, 0.30)];
    }
    if (ly >= hBack) {
      const l = 0.48 - (ly - hBack) / 30 * 0.30 + (hash2(lx, ly) - 0.5) * 0.04;
      return rHill[dIdx(l, rHill.length, lx, ly, 0.30)];
    }
    const sv = 0.68 - (ly / 68) * 0.38;
    return rSky[dIdx(sv, rSky.length, lx, ly, 0.34)];
  }
  function isHill(lx, ly) {
    return ly >= 55 + Math.sin(lx * 0.064 + 0.8) * 11;
  }

  function inLastPiece(lx, ly) {
    const base = (lx >= 64 && ly >= 64);
    const leftTab = Math.hypot(lx - 63, ly - 80) <= 6.8;
    const topTab = Math.hypot(lx - 80, ly - 63) <= 6.8;
    return base || leftTab || topTab;
  }
  function isSeam(lx, ly) {
    if (lx <= 0 || lx >= W - 1 || ly <= 0 || ly >= W - 1) return false;
    if (Math.abs(lx - 32) <= 0 && (ly < 40 || ly > 54)) return true;
    if (Math.hypot(lx - 32, ly - 47) >= 6.0 && Math.hypot(lx - 32, ly - 47) <= 7.2 && lx >= 32) return true;
    if (Math.abs(lx - 64) <= 0 && ly < 64) return true;
    if (Math.abs(ly - 32) <= 0 && (lx < 40 || lx > 54)) return true;
    if (Math.hypot(lx - 47, ly - 32) >= 6.0 && Math.hypot(lx - 47, ly - 32) <= 7.2 && ly <= 32) return true;
    if (Math.abs(ly - 64) <= 0 && lx < 64) return true;
    // Last piece border check
    const inP = inLastPiece(lx, ly);
    if (inP && (!inLastPiece(lx - 1, ly) || !inLastPiece(lx + 1, ly) || !inLastPiece(lx, ly - 1) || !inLastPiece(lx, ly + 1))) return true;
    return false;
  }

  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const baseOut = new Uint32Array(S * S);
  const tmpOcc = new Uint8Array(S * S);
  const tmpCol = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = c;
  }
  function setD(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    data[y * S + x] = c;
  }
  function setT(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    tmpOcc[i] = 1;
    tmpCol[i] = c;
  }
  function commitT() {
    for (let y = 9; y < S - 9; y++) {
      const r = y * S;
      for (let x = 9; x < S - 9; x++) {
        const i = r + x;
        if (!tmpOcc[i] && (tmpOcc[i - 1] || tmpOcc[i + 1] || tmpOcc[i - S] || tmpOcc[i + S])) {
          data[i] = outD;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpOcc[i]) { data[i] = tmpCol[i]; tmpOcc[i] = 0; }
    }
  }

  // Chunky wooden mitered jigsaw puzzle frame
  for (let y = 24; y <= 143; y++) {
    for (let x = 22; x <= 141; x++) {
      const dx = Math.max(0, 26 - x, x - 137);
      const dy = Math.max(0, 28 - y, y - 139);
      if (Math.hypot(dx, dy) > 4.2) continue;
      const horiz = y < oy || y >= oy + W;
      const g = Math.sin((horiz ? y : x) * 0.6 + Math.sin((horiz ? x : y) * 0.14) * 1.2) * 0.06 + (hash2(x, y) - 0.5) * 0.03;
      let v = (y < oy ? 0.72 : y >= oy + W ? 0.28 : x < ox ? 0.64 : 0.36) + g;
      if (y === 24 || x === 22) v = 0.88;
      if (y === 143 || x === 141) v = 0.14;
      setB(x, y, rWood[dIdx(v, rWood.length, x, y)]);
    }
  }
  for (let y = oy - 1; y <= oy + W; y++) {
    for (let x = ox - 1; x <= ox + W; x++) {
      if (x === ox - 1 || x === ox + W || y === oy - 1 || y === oy + W) {
        setB(x, y, outD);
      }
    }
  }
  // 8 fitted puzzle pieces + recessed bottom-right missing piece cavity
  for (let ly = 0; ly < W; ly++) {
    for (let lx = 0; lx < W; lx++) {
      if (inLastPiece(lx, ly)) {
        const edge = !inLastPiece(lx - 1, ly) || !inLastPiece(lx, ly - 1) || !inLastPiece(lx - 2, ly) || !inLastPiece(lx, ly - 2);
        setB(ox + lx, oy + ly, rSlot[edge ? 0 : 1]);
      } else if (isSeam(lx, ly)) {
        setB(ox + lx, oy + ly, isHill(lx, ly) ? seamHill : seamSky);
      } else {
        setB(ox + lx, oy + ly, artPixel(lx, ly));
      }
    }
  }

  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (baseOcc[i]) { baseOut[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        baseOut[i] = y > 130 ? outD : outM;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseOut);

    // Last interlocking piece floats gently downward & snaps home, followed by sparkling gleam
    let floatY = 24, glint = -1;
    if (t <= 14) {
      const u = t / 14;
      floatY = Math.round((1 - u * u) * 28);
    } else if (t <= 34) {
      floatY = 0;
      if (t >= 16 && t <= 28) glint = t - 16;
    } else {
      const u = (t - 34) / 10;
      floatY = Math.round(u * u * 28);
    }

    if (floatY > 2) {
      for (let ly = 58; ly < W; ly++) {
        for (let lx = 58; lx < W; lx++) {
          if (inLastPiece(lx, ly) && ox + lx + 3 < ox + W && oy + ly + 3 < oy + W) {
            setD(ox + lx + 3, oy + ly + 3, rSlot[0]);
          }
        }
      }
      for (let ly = 54; ly < W; ly++) {
        for (let lx = 54; lx < W; lx++) {
          if (!inLastPiece(lx, ly)) continue;
          setT(ox + lx, oy + ly - floatY, artPixel(lx, ly));
        }
      }
      commitT();
    } else {
      for (let ly = 54; ly < W; ly++) {
        for (let lx = 54; lx < W; lx++) {
          if (!inLastPiece(lx, ly)) continue;
          const col = isSeam(lx, ly) ? (isHill(lx, ly) ? seamHill : seamSky) : artPixel(lx, ly);
          setD(ox + lx, oy + ly, col);
        }
      }
    }

    // Sweeping diagonal white sparkle glint across finished puzzle picture
    if (glint >= 0) {
      const diag = glint * 18 - 16;
      for (let ly = 0; ly < W; ly++) {
        for (let lx = 0; lx < W; lx++) {
          if (Math.abs((lx + ly) - diag) <= 5) setD(ox + lx, oy + ly, white);
        }
      }
      if (glint >= 5 && glint <= 10) {
        for (let d = -6; d <= 6; d++) {
          setD(115 + d, 115, Math.abs(d) < 2 ? white : rSun[2]);
          setD(115, 115 + d, Math.abs(d) < 2 ? white : rSun[2]);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return jigsawmat_hi;
},
function(){
const tangrampuzzle_hi = (() => {
  // タングラムパズル 12fps・44コマ
  const S = 164;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(arr) { return arr.map(hex); }
  function dIdx(v, len, x, y, sp = 0.30) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rTray = ramp(["#151828", "#232840", "#384062", "#545f8c", "#7c88b4"]);
  const tiles = {
    r: ramp(["#761422", "#b42232", "#e03a44", "#ff7c78", "#ffc2bc"]),
    b: ramp(["#10387c", "#1e62be", "#3694f0", "#7ec4ff", "#c8e8ff"]),
    y: ramp(["#7a4f0a", "#bd8614", "#ecc024", "#ffde58", "#fff4a8"]),
    g: ramp(["#12542e", "#1d8c4c", "#32b868", "#74e092", "#bcf8c8"]),
    o: ramp(["#7c320c", "#c05618", "#ec8028", "#ffba5e", "#ffe4a8"]),
    p: ramp(["#4e1c78", "#7c32b4", "#a852e0", "#d48cf8", "#f0ccff"]),
    c: ramp(["#0e586c", "#1a8fa6", "#2ac0d6", "#78e2f0", "#c8f8ff"]),
  };
  const outD = hex("#181326"), outM = hex("#2e243e");

  const ox = 31, oy = 31, W = 102;
  const p = (x, y) => [ox + x, oy + y];

  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const baseOut = new Uint32Array(S * S);
  const tmpOcc = new Uint8Array(S * S);
  const tmpCol = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = c;
  }
  function setT(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    tmpOcc[i] = 1;
    tmpCol[i] = c;
  }
  function commitT(tCol, tOcc, outC) {
    for (let y = 9; y < S - 9; y++) {
      const r = y * S;
      for (let x = 9; x < S - 9; x++) {
        const i = r + x;
        if (!tmpOcc[i] && (tmpOcc[i - 1] || tmpOcc[i + 1] || tmpOcc[i - S] || tmpOcc[i + S])) {
          tCol[i] = outC;
          if (tOcc) tOcc[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpOcc[i]) { tCol[i] = tmpCol[i]; if (tOcc) tOcc[i] = 1; tmpOcc[i] = 0; }
    }
  }
  function polyT(pts, pal, cx, cy, isLifted) {
    let minY = S, maxY = 0;
    for (const pt of pts) {
      if (pt[1] < minY) minY = Math.floor(pt[1]);
      if (pt[1] > maxY) maxY = Math.ceil(pt[1]);
    }
    for (let y = Math.max(8, minY); y <= Math.min(S - 9, maxY); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(8, Math.floor(xs[i])); x <= Math.min(S - 9, Math.ceil(xs[i + 1])); x++) {
          let v = 0.56 - (x - cx) / 56 * 0.24 - (y - cy) / 56 * 0.28 + (hash2(x, y) - 0.5) * 0.03;
          if (isLifted) v += 0.10;
          setT(x, y, pal[dIdx(v, pal.length, x, y, 0.26)]);
        }
      }
    }
    // Crisp beveled edge highlight along upper tile rims
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      const len = Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1]));
      const lit = (a[1] + b[1]) * 0.5 < cy || (a[0] + b[0]) * 0.5 < cx;
      for (let s = 0; s <= len; s++) {
        const ex = Math.round(a[0] + (b[0] - a[0]) * (s / len));
        const ey = Math.round(a[1] + (b[1] - a[1]) * (s / len));
        setT(ex, ey, pal[lit ? 4 : 0]);
      }
    }
  }

  // Dark beveled wooden/slate recessed tray frame
  for (let y = 21; y <= 142; y++) {
    for (let x = 21; x <= 142; x++) {
      const dx = Math.max(0, 25 - x, x - 138);
      const dy = Math.max(0, 25 - y, y - 138);
      if (Math.hypot(dx, dy) > 4.2) continue;
      if (x >= ox && x <= ox + W && y >= oy && y <= oy + W) {
        setB(x, y, outD);
      } else {
        let v = y <= 24 || x <= 24 ? 0.80 : y >= 139 || x >= 139 ? 0.20 : 0.48;
        setB(x, y, rTray[dIdx(v + (hash2(x, y) - 0.5) * 0.04, rTray.length, x, y)]);
      }
    }
  }

  const staticPieces = [
    { pts: [p(0, 0), p(51, 51), p(0, 102)], pal: tiles.r },
    { pts: [p(102, 51), p(102, 102), p(51, 102)], pal: tiles.g },
    { pts: [p(51, 51), p(76.5, 25.5), p(102, 51), p(76.5, 76.5)], pal: tiles.y },
    { pts: [p(76.5, 25.5), p(102, 0), p(102, 51)], pal: tiles.o },
    { pts: [p(25.5, 76.5), p(51, 51), p(76.5, 76.5)], pal: tiles.p },
    { pts: [p(0, 102), p(25.5, 76.5), p(76.5, 76.5), p(51, 102)], pal: tiles.c },
  ];
  for (const sp of staticPieces) {
    let cx = 0, cy = 0;
    for (const pt of sp.pts) { cx += pt[0]; cy += pt[1]; }
    cx /= sp.pts.length; cy /= sp.pts.length;
    polyT(sp.pts, sp.pal, cx, cy, false);
    commitT(baseCol, baseOcc, outD);
  }

  baseOut.set(baseCol);
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (!baseOcc[i] && (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S])) {
        baseOut[i] = y > 130 ? outD : outM;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseOut);

    // Hero top blue triangle lifts slightly, rotates smoothly 360°, settles flush
    let angle = 0, lift = 0;
    if (t >= 6 && t <= 36) {
      const u = (t - 6) / 30;
      lift = Math.sin(u * Math.PI) * 11;
      angle = u * Math.PI * 2;
    }
    const baseTri = [p(0, 0), p(102, 0), p(51, 51)];
    const cx = ox + 51, cy = oy + 17;
    const cosA = Math.cos(angle), sinA = Math.sin(angle);
    const rotTri = baseTri.map(([x, y]) => {
      const dx = x - cx, dy = y - cy;
      return [cx + dx * cosA - dy * sinA, cy + dx * sinA + dy * cosA - lift];
    });
    if (lift > 1.2) {
      const shTri = baseTri.map(([x, y]) => [x + 3, y + 3]);
      let minY = S, maxY = 0;
      for (const pt of shTri) { if (pt[1] < minY) minY = Math.floor(pt[1]); if (pt[1] > maxY) maxY = Math.ceil(pt[1]); }
      for (let y = Math.max(8, minY); y <= Math.min(S - 9, maxY); y++) {
        const xs = [];
        for (let i = 0; i < 3; i++) {
          const a = shTri[i], b = shTri[(i + 1) % 3];
          if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
        xs.sort((a, b) => a - b);
        if (xs.length >= 2) {
          for (let x = Math.max(8, Math.floor(xs[0])); x <= Math.min(S - 9, Math.ceil(xs[1])); x++) data[y * S + x] = outD;
        }
      }
    }
    polyT(rotTri, tiles.b, cx, cy - lift, lift > 1);
    commitT(data, null, outD);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tangrampuzzle_hi;
},
function(){
const slidepuzzle_hi = (() => {
  // スライドパズル盤 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(arr) { return arr.map(hex); }
  function dIdx(v, len, x, y, sp = 0.34) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rRed = ramp(["#4a0d1c", "#821828", "#ba2634", "#e04048", "#f86c6e", "#ffaba8"]);
  const rTile = ramp(["#929cb6", "#b8c0d4", "#d8deec", "#eef2f9", "#ffffff"]);
  const rWarm = ramp(["#b68492", "#d8abb6", "#f0cfd6", "#ffebf0"]);
  const rSlot = ramp(["#151424", "#211e34", "#302c48"]);
  const outD = hex("#1d1122"), outM = hex("#3a1b2c");

  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const baseOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = c;
  }
  function setD(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    data[y * S + x] = c;
  }

  const gx = 32, gy = 32, step = 25;

  // Glossy red molded square frame casing
  for (let y = 21; y <= 142; y++) {
    for (let x = 21; x <= 142; x++) {
      const dx = Math.max(0, 30 - x, x - 133);
      const dy = Math.max(0, 30 - y, y - 133);
      if (Math.hypot(dx, dy) > 9.4) continue;
      if (x >= gx - 2 && x <= gx + step * 4 + 1 && y >= gy - 2 && y <= gy + step * 4 + 1) {
        if (x < gx || x >= gx + step * 4 || y < gy || y >= gy + step * 4) setB(x, y, outD);
        else setB(x, y, rSlot[dIdx(0.2 + (y - gy) / 100 * 0.3, rSlot.length, x, y, 0.24)]);
      } else {
        let v = 0.56 - (y - 21) / 121 * 0.26 - (x - 21) / 121 * 0.14 + (hash2(x, y) - 0.5) * 0.03;
        if (y <= 25 || x <= 25) v = 0.84;
        if (y >= 137 || x >= 137) v = 0.18;
        setB(x, y, rRed[dIdx(v, rRed.length, x, y)]);
      }
    }
  }

  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (baseOcc[i]) { baseOut[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        baseOut[i] = y > 130 ? outD : outM;
      }
    }
  }

  function drawTile(x0, y0, sliding) {
    const s = 23;
    const pal = sliding ? rWarm : rTile;
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const px = x0 + x, py = y0 + y;
        const corner = (x === 0 || x === s - 1) && (y === 0 || y === s - 1);
        if (corner) { setD(px, py, outD); continue; }
        if (x === 0 || x === s - 1 || y === 0 || y === s - 1) {
          setD(px, py, outD);
          continue;
        }
        let v = 0.68 - (x / s) * 0.18 - (y / s) * 0.22;
        if (x <= 2 || y <= 2) v = 0.94;
        else if (x >= s - 3 || y >= s - 3) v = 0.22;
        else if (x + y < 14) v += 0.10;
        setD(px, py, pal[dIdx(v, pal.length, px, py, 0.22)]);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseOut);

    // Clack-clack sliding tiles around bottom-right empty slot (no digits/text)
    let tileA_dx = 0, tileB_dy = 0;
    if (t >= 4 && t <= 10) tileA_dx = ((t - 4) / 6) * step;
    else if (t > 10 && t < 34) tileA_dx = step;
    else if (t >= 34 && t <= 40) tileA_dx = (1 - (t - 34) / 6) * step;

    if (t >= 14 && t <= 20) tileB_dy = ((t - 14) / 6) * step;
    else if (t > 20 && t < 24) tileB_dy = step;
    else if (t >= 24 && t <= 30) tileB_dy = (1 - (t - 24) / 6) * step;

    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (r === 3 && c === 3) continue;
        let ox = gx + c * step + 1, oy = gy + r * step + 1;
        let sliding = false;
        if (r === 3 && c === 2) { ox += tileA_dx; sliding = tileA_dx > 0 && tileA_dx < step; }
        if (r === 2 && c === 2) { oy += tileB_dy; sliding = tileB_dy > 0 && tileB_dy < step; }
        drawTile(Math.round(ox), Math.round(oy), sliding);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return slidepuzzle_hi;
},
function(){
const cryptexbox_hi = (() => {
  // 脱出パズル暗号箱 12fps・44コマ
  const S = 164;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(arr) { return arr.map(hex); }
  function dIdx(v, len, x, y, sp = 0.36) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rWalnut = ramp(["#22110b", "#3a1e11", "#5a301b", "#7f4626", "#a46036", "#c6824e", "#e0a870"]);
  const rBrass = ramp(["#4f2e0b", "#8a5614", "#c28422", "#e8b038", "#ffd866", "#fff0aa", "#ffffff"]);
  const rGlow = ramp(["#c88418", "#f4be32", "#ffe674", "#fffad0", "#ffffff"]);
  const outD = hex("#1b111c"), outM = hex("#321f22");

  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const baseOut = new Uint32Array(S * S);
  const tmpOcc = new Uint8Array(S * S);
  const tmpCol = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = c;
  }
  function setD(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    data[y * S + x] = c;
  }
  function setT(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    tmpOcc[i] = 1;
    tmpCol[i] = c;
  }
  function commitT(outC) {
    for (let y = 9; y < S - 9; y++) {
      const r = y * S;
      for (let x = 9; x < S - 9; x++) {
        const i = r + x;
        if (!tmpOcc[i] && (tmpOcc[i - 1] || tmpOcc[i + 1] || tmpOcc[i - S] || tmpOcc[i + S])) {
          data[i] = outC;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpOcc[i]) { data[i] = tmpCol[i]; tmpOcc[i] = 0; }
    }
  }

  // Dark walnut puzzle box main lower chassis
  for (let y = 69; y <= 136; y++) {
    for (let x = 28; x <= 135; x++) {
      const g = Math.sin(y * 0.55 + Math.sin(x * 0.12) * 1.1) * 0.06 + (hash2(x, y) - 0.5) * 0.03;
      let v = 0.52 - (y - 69) / 67 * 0.24 - (x - 82) / 110 * 0.14 + g;
      if (y <= 75) v += 0.16;
      if (y === 103) v = 0.08; // plank join seam
      if (y >= 130) v = 0.20;
      setB(x, y, rWalnut[dIdx(v, rWalnut.length, x, y)]);
    }
  }
  // Ornate riveted brass corner reinforcement brackets
  for (const [bx, by] of [[28, 69], [122, 69], [28, 123], [122, 123]]) {
    for (let y = by; y <= by + 13; y++) {
      for (let x = bx; x <= bx + 13; x++) {
        if ((y > by + 5 && y < by + 8) && (x > bx + 5 && x < bx + 8)) continue;
        const v = 0.64 - (y - by) / 13 * 0.28 - (x - bx) / 13 * 0.20;
        setB(x, y, rBrass[dIdx(v, rBrass.length, x, y, 0.26)]);
      }
    }
    setB(bx + 3, by + 3, outD);
    setB(bx + 10, by + 10, outD);
  }

  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (baseOcc[i]) { baseOut[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        baseOut[i] = y > 125 ? outD : outM;
      }
    }
  }

  function drawGear(cx, cy, r, teeth, rot) {
    const ir = Math.ceil(r) + 5;
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx) + rot;
        const tooth = Math.cos(a * teeth) > 0.2 ? 3.4 : 0;
        if (d > r + tooth || d < 4.5) continue;
        if (d > r + tooth - 1.0) { setD(cx + dx, cy + dy, outD); continue; }
        let v = 0.62 - (dx + dy) * 0.04;
        if (d < 7.2) v = 0.26;
        else if (d < r - 2.5 && d > r - 4.0) v = 0.16;
        setD(cx + dx, cy + dy, rBrass[dIdx(v, rBrass.length, cx + dx, cy + dy, 0.22)]);
      }
    }
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 10) setD(cx + dx, cy + dy, outD);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseOut);

    let dialRot = 0, gearRot = 0, lidLift = 0;
    if (t >= 4 && t <= 16) dialRot = ((t - 4) / 12) * Math.PI * 2;
    if (t >= 8 && t <= 26) gearRot = ((t - 8) / 18) * Math.PI;
    if (t >= 16 && t <= 23) lidLift = Math.round(((t - 16) / 7) * 18);
    else if (t > 23 && t <= 31) lidLift = 18;
    else if (t > 31 && t <= 39) lidLift = Math.round((1 - (t - 31) / 8) * 18);

    // Interlocking spinning brass gears on left & right of tumbler dials
    drawGear(44, 100, 11.5, 6, gearRot);
    drawGear(119, 100, 11.5, 6, -gearRot + 0.5);

    // 3 brass tumbler dials across front face (no letters/digits)
    for (let i = 0; i < 3; i++) {
      const dx = 64 + i * 18;
      const shift = i === 1 ? Math.round((dialRot / (Math.PI * 2)) * 18) : 0;
      for (let y = 85; y <= 119; y++) {
        for (let x = dx - 5; x <= dx + 5; x++) {
          if (x === dx - 5 || x === dx + 5 || y === 85 || y === 119) { setD(x, y, outD); continue; }
          const notch = ((y - 86 + shift) % 8 + 8) % 8;
          let v = 0.60 - Math.abs(x - dx) / 5 * 0.28;
          if (notch === 0) v = 0.12;
          else if (notch === 1) v += 0.16;
          if (i === 1 && t >= 4 && t <= 16 && Math.abs(y - 102) <= 1) v = 0.96;
          setD(x, y, rBrass[dIdx(v, rBrass.length, x, y, 0.20)]);
        }
      }
    }

    // Golden mystical radiance spilling out under raised lid
    if (lidLift > 0) {
      for (let y = 69 - lidLift; y <= 69; y++) {
        for (let x = 35; x <= 128; x++) {
          const k = 1 - Math.abs(x - 81.5) / 48;
          const v = clamp(k * 0.8 + (y - (69 - lidLift)) / Math.max(1, lidLift) * 0.3, 0, 1);
          setD(x, y, rGlow[dIdx(v, rGlow.length, x, y, 0.28)]);
        }
      }
      if (lidLift >= 10) {
        const s1 = (t * 4) % 18;
        setD(62, Math.round(48 - s1 * 0.5), rGlow[4]);
        setD(98, Math.round(46 - ((s1 + 9) % 18) * 0.5), rGlow[3]);
        setD(82, Math.round(42 - lidLift * 0.25), rGlow[4]);
      }
    }

    // Ornate beveled walnut top lid lifting upward cleanly
    const ly = 46 - lidLift;
    for (let y = ly; y <= ly + 23; y++) {
      for (let x = 23; x <= 140; x++) {
        const g = Math.sin(y * 0.6 + Math.sin(x * 0.1) * 1.1) * 0.06 + (hash2(x, y) - 0.5) * 0.03;
        let v = y <= ly + 5 ? 0.78 : y >= ly + 19 ? 0.26 : 0.52;
        setT(x, y, rWalnut[dIdx(v + g, rWalnut.length, x, y)]);
      }
    }
    // Dual vertical brass straps & ornate front clasp lock plate
    for (const sx of [36, 120]) {
      for (let y = ly; y <= ly + 23; y++) {
        for (let x = sx; x <= sx + 7; x++) {
          setT(x, y, rBrass[dIdx(0.68 - (x - sx) / 7 * 0.34 - (y - ly) / 23 * 0.18, rBrass.length, x, y, 0.22)]);
        }
      }
    }
    for (let y = ly + 13; y <= ly + 25; y++) {
      for (let x = 75; x <= 88; x++) {
        const isEdge = x === 75 || x === 88 || y === ly + 13 || y === ly + 25;
        setT(x, y, isEdge ? rBrass[1] : rBrass[dIdx(0.76 - (y - (ly + 13)) / 12 * 0.38, rBrass.length, x, y, 0.2)]);
      }
    }
    setT(81, ly + 18, outD); setT(82, ly + 18, outD); setT(81, ly + 19, outD); setT(82, ly + 19, outD);
    commitT(outD);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cryptexbox_hi;
},
function(){
const escapepadlock_hi = (() => {
  // 謎解きダイヤル錠 12fps・44コマ
  const S = 164;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(arr) { return arr.map(hex); }
  function dIdx(v, len, x, y, sp = 0.34) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }

  const rDark = ramp(["#151724", "#232638", "#353a54", "#4f5676", "#737da0"]);
  const rSilver = ramp(["#3f4862", "#6b7796", "#98a6c4", "#cad5ea", "#f0f5fc", "#ffffff"]);
  const dialRamps = [
    ramp(["#540f1c", "#921a2a", "#d02c3a", "#f2585c", "#ff9a96", "#ffe0dc"]),
    ramp(["#103478", "#1d5eb8", "#3490ec", "#72baff", "#c2e4ff", "#eef8ff"]),
    ramp(["#6e480a", "#b47e14", "#ecc024", "#ffe056", "#fff2a4", "#fffce0"]),
    ramp(["#10522c", "#1d8c4c", "#32c268", "#74e498", "#c2fad0", "#ecfff2"]),
  ];
  const outD = hex("#161124"), outM = hex("#2c2440");

  const tmpOcc = new Uint8Array(S * S);
  const tmpCol = new Uint32Array(S * S);
  function setD(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    data[y * S + x] = c;
  }
  function setT(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    tmpOcc[i] = 1;
    tmpCol[i] = c;
  }
  function commitT(outC) {
    for (let y = 9; y < S - 9; y++) {
      const r = y * S;
      for (let x = 9; x < S - 9; x++) {
        const i = r + x;
        if (!tmpOcc[i] && (tmpOcc[i - 1] || tmpOcc[i + 1] || tmpOcc[i - S] || tmpOcc[i + S])) {
          data[i] = outC;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpOcc[i]) { data[i] = tmpCol[i]; tmpOcc[i] = 0; }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);

    // Bottom green ring spins -> silver U-shackle snaps open upward -> holds -> snaps shut
    let spin = 0, pop = 0;
    if (t >= 4 && t <= 16) spin = ((t - 4) / 12) * 32;
    if (t >= 15 && t <= 19) pop = Math.round(((t - 15) / 4) * 14);
    else if (t > 19 && t <= 31) pop = 14;
    else if (t > 31 && t <= 37) pop = Math.round((1 - (t - 31) / 6) * 14);

    const cx = 82;

    // Thick polished chrome U-shaped padlock shackle
    for (let y = 26 - pop; y <= 69 - pop; y++) {
      for (let x = 51; x <= 113; x++) {
        if (y < 52 - pop) {
          const d = Math.hypot(x - cx, y - (52 - pop));
          if (d > 30.0 || d < 17.5) continue;
          const tube = (d - 17.5) / 12.5;
          let v = 0.25 + Math.sin(tube * Math.PI) * 0.70 - (x - cx) / 60 * 0.16;
          if (x < 75 && y < 42 - pop) v += 0.18;
          setT(x, y, rSilver[dIdx(v, rSilver.length, x, y, 0.24)]);
        } else {
          const inL = x >= 52 && x <= 64;
          const inR = x >= 100 && x <= 112 && y <= 63 - pop + (pop > 0 ? 0 : 9);
          if (!inL && !inR) continue;
          const u = inL ? (x - 52) / 12 : (x - 100) / 12;
          const v = 0.28 + Math.sin(u * Math.PI) * 0.70 - u * 0.16;
          setT(x, y, rSilver[dIdx(v, rSilver.length, x, y, 0.22)]);
        }
      }
    }
    commitT(outD);

    // Sleek matte black metal padlock body chassis
    for (let y = 64; y <= 145; y++) {
      for (let x = 55; x <= 109; x++) {
        const dx = Math.max(0, 61 - x, x - 103);
        const dy = Math.max(0, 70 - y, y - 139);
        if (Math.hypot(dx, dy) > 6.2) continue;
        const nx = (x - cx) / 27;
        let v = 0.56 - nx * 0.26 - (y - 64) / 81 * 0.18;
        if (x <= 60 || y <= 68) v += 0.22;
        if (x >= 104 || y >= 140) v -= 0.18;
        setT(x, y, rDark[dIdx(v, rDark.length, x, y, 0.28)]);
      }
    }
    commitT(outD);

    // 4 stacked color-coded knurled dial rings (red, blue, yellow, green — no digits)
    const ys = [75, 91, 107, 123];
    for (let i = 0; i < 4; i++) {
      const pal = dialRamps[i];
      const ry = ys[i];
      const rot = i === 3 ? spin : 0;
      for (let y = ry; y <= ry + 12; y++) {
        for (let x = 51; x <= 113; x++) {
          if (x === 51 || x === 113 || y === ry || y === ry + 12) {
            setD(x, y, outD);
            continue;
          }
          const nx = (x - cx) / 31;
          const cyl = Math.cos(nx * Math.PI * 0.48) * 0.34 - nx * 0.24;
          const groove = (((x - 52 + rot) % 10 + 10) % 10);
          let v = 0.50 + cyl - Math.abs(y - (ry + 6)) / 10 * 0.18;
          if (groove < 1.8) v -= 0.34;
          else if (groove < 3.4) v += 0.14;
          if (y === ry + 2 && x > 60 && x < 74) v += 0.20;
          setD(x, y, pal[dIdx(v, pal.length, x, y, 0.24)]);
        }
      }
    }

    // Crisp metallic snap flash when shackle pops open
    if (t >= 18 && t <= 22) {
      for (let d = -6; d <= 6; d++) {
        setD(109 + d, 56, Math.abs(d) < 2 ? rSilver[5] : dialRamps[2][3]);
        setD(109, 56 + d, Math.abs(d) < 2 ? rSilver[5] : dialRamps[2][3]);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return escapepadlock_hi;
},
function(){
const sugorokumap_hi = (() => {
  // すごろくボード 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(arr) { return arr.map(hex); }
  function dIdx(v, len, x, y, sp = 0.34) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rPaper = ramp(["#b89e74", "#d6c096", "#ead8b2", "#f6e9cc", "#fff8e4"]);
  const rTrim = ramp(["#5a3b20", "#8a5f38", "#b28252"]);
  const rMtn = ramp(["#1e5a34", "#368a48", "#68b862"]);
  const rFlw = ramp(["#b83a68", "#f06ea0", "#ffb4d2"]);
  const rPond = ramp(["#1d68ac", "#4ea6ee", "#a6e0ff"]);
  const rGold = ramp(["#9e6814", "#eab426", "#ffe46e", "#ffffff"]);
  const rRed = ramp(["#5a101e", "#941a2a", "#d22e3c", "#f25a5c", "#ffa29e", "#ffffff"]);
  const outD = hex("#261a24"), outM = hex("#4a3430");

  const nodes = [
    [40, 118], [67, 120], [96, 120], [122, 116],
    [124, 89], [124, 60], [113, 40], [84, 38],
    [55, 40], [40, 60], [44, 87], [69, 91],
    [91, 84], [91, 64], [71, 64]
  ];

  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const baseOut = new Uint32Array(S * S);
  const tmpOcc = new Uint8Array(S * S);
  const tmpCol = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = c;
  }
  function setD(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    data[y * S + x] = c;
  }
  function setT(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    tmpOcc[i] = 1;
    tmpCol[i] = c;
  }
  function commitT() {
    for (let y = 9; y < S - 9; y++) {
      const r = y * S;
      for (let x = 9; x < S - 9; x++) {
        const i = r + x;
        if (!tmpOcc[i] && (tmpOcc[i - 1] || tmpOcc[i + 1] || tmpOcc[i - S] || tmpOcc[i + S])) {
          data[i] = outD;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpOcc[i]) { data[i] = tmpCol[i]; tmpOcc[i] = 0; }
    }
  }

  // Warm cream parchment board sheet with textured edges & inner border
  for (let y = 21; y <= 141; y++) {
    for (let x = 20; x <= 143; x++) {
      const dx = Math.max(0, 24 - x, x - 139);
      const dy = Math.max(0, 25 - y, y - 137);
      if (Math.hypot(dx, dy) > 4.2) continue;
      let v = 0.68 - (x - 20) / 123 * 0.16 - (y - 21) / 120 * 0.18 + (hash2(x, y) - 0.5) * 0.06;
      if (y <= 25 || x <= 24) v += 0.18;
      if (y >= 134 || x >= 137) v -= 0.22;
      setB(x, y, rPaper[dIdx(v, rPaper.length, x, y, 0.36)]);
    }
  }
  // Ornate thin double brown frame border
  for (let x = 27; x <= 136; x++) {
    setB(x, 28, rTrim[1]); setB(x, 134, rTrim[1]);
    setB(x, 30, rTrim[2]); setB(x, 132, rTrim[2]);
  }
  for (let y = 28; y <= 134; y++) {
    setB(27, y, rTrim[1]); setB(136, y, rTrim[1]);
    setB(29, y, rTrim[2]); setB(134, y, rTrim[2]);
  }

  // Dotted winding spiral path connecting all stepping stones
  for (let i = 0; i < nodes.length - 1; i++) {
    const [x0, y0] = nodes[i], [x1, y1] = nodes[i + 1];
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.ceil(dist);
    for (let s = 0; s <= steps; s++) {
      if ((s % 5) < 3) {
        const px = Math.round(x0 + (x1 - x0) * (s / steps));
        const py = Math.round(y0 + (y1 - y0) * (s / steps));
        setB(px, py, rTrim[1]); setB(px + 1, py, rTrim[2]);
      }
    }
  }

  // Stepping stone circles with tiny landscape emblems (mountains, flowers, pond, gold goal)
  for (let i = 0; i < nodes.length; i++) {
    const [nx, ny] = nodes[i];
    const isGoal = (i === nodes.length - 1);
    const rad = isGoal ? 9.5 : 8.2;
    const ir = Math.ceil(rad);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rad) continue;
        if (d > rad - 1.5) setB(nx + dx, ny + dy, rTrim[dy < 0 ? 1 : 2]);
        else setB(nx + dx, ny + dy, isGoal ? rGold[d < 3.5 ? 3 : 1] : rPaper[4]);
      }
    }
    if (isGoal) {
      for (let d = -3; d <= 3; d++) {
        setB(nx + d, ny, rRed[2]); setB(nx, ny + d, rRed[2]);
      }
      setB(nx, ny, rGold[3]);
    } else if (i % 4 === 1) {
      // Tiny green mountain icon
      for (let dy = -3; dy <= 2; dy++) {
        const hw = Math.round((dy + 3) * 0.7);
        for (let dx = -hw; dx <= hw; dx++) setB(nx + dx, ny + dy, dx < 0 ? rMtn[2] : dy < -1 ? rMtn[0] : rMtn[1]);
      }
    } else if (i % 4 === 2) {
      // Tiny pink flower emblem
      for (const [fx, fy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) {
        setB(nx + fx, ny + fy, rFlw[1]); setB(nx + fx, ny + fy - 1, rFlw[2]);
      }
      setB(nx, ny, rGold[1]);
    } else if (i % 4 === 3) {
      // Tiny blue pond emblem
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx / 9 + dy * dy / 4 <= 1) setB(nx + dx, ny + dy, rPond[dy < 0 ? 2 : 1]);
        }
      }
    }
  }

  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (baseOcc[i]) { baseOut[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        baseOut[i] = y > 130 ? outD : outM;
      }
    }
  }

  function drawPawn(cx, cy) {
    const ix = Math.round(cx), iy = Math.round(cy);
    // Flared wooden pawn base & neck
    for (let y = -10; y <= 0; y++) {
      const u = (y + 10) / 10;
      const hw = 2.6 + u * u * 3.8;
      const ih = Math.ceil(hw);
      for (let dx = -ih; dx <= ih; dx++) {
        if (Math.abs(dx) > hw) continue;
        setT(ix + dx, iy + y, rRed[dIdx(0.58 - (dx / hw) * 0.34, rRed.length, ix + dx, iy + y, 0.22)]);
      }
    }
    // Round glossy pawn head knob
    for (let dy = -5; dy <= 3; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.8) continue;
        let v = 0.62 - (dx + dy) * 0.08;
        if (dx === -2 && dy === -2) v = 1.0;
        setT(ix + dx, iy - 13 + dy, rRed[dIdx(v, rRed.length, ix + dx, iy - 13 + dy, 0.20)]);
      }
    }
    commitT();
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseOut);

    // Red pawn hops joyfully 2 spaces forward (0 -> 1 -> 2), pauses, hops back
    let px = nodes[0][0], py = nodes[0][1], hop = 0;
    if (t >= 4 && t <= 12) {
      const u = (t - 4) / 8;
      px = nodes[0][0] + (nodes[1][0] - nodes[0][0]) * u;
      py = nodes[0][1] + (nodes[1][1] - nodes[0][1]) * u;
      hop = Math.sin(u * Math.PI) * 18;
    } else if (t > 12 && t <= 16) { px = nodes[1][0]; py = nodes[1][1]; }
    else if (t > 16 && t <= 24) {
      const u = (t - 16) / 8;
      px = nodes[1][0] + (nodes[2][0] - nodes[1][0]) * u;
      py = nodes[1][1] + (nodes[2][1] - nodes[1][1]) * u;
      hop = Math.sin(u * Math.PI) * 18;
    } else if (t > 24 && t <= 30) { px = nodes[2][0]; py = nodes[2][1]; }
    else if (t > 30 && t <= 44) {
      const u = (t - 30) / 14;
      px = nodes[2][0] + (nodes[0][0] - nodes[2][0]) * u;
      py = nodes[2][1] + (nodes[0][1] - nodes[2][1]) * u;
      hop = Math.sin(u * Math.PI) * 13;
    }

    for (let dx = -5; dx <= 5; dx++) {
      for (let dy = -2; dy <= 2; dy++) {
        if (dx * dx / 25 + dy * dy / 4 <= 1) setD(Math.round(px) + dx, Math.round(py) + 1 + dy, rPaper[0]);
      }
    }
    drawPawn(px, py - hop);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sugorokumap_hi;
},
function(){
const trpgscreen_hi = (() => {
  // TRPGマスター衝立 12fps・44コマ
  const S = 164;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(arr) { return arr.map(hex); }
  function dIdx(v, len, x, y, sp = 0.34) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rNavy = ramp(["#0f152e", "#19244d", "#263874", "#3b54a0", "#5b79c6"]);
  const rGold = ramp(["#6a420c", "#aa721c", "#e4ae32", "#ffda68", "#fff6be", "#ffffff"]);
  const rStone = ramp(["#5a6882", "#8494b0", "#b2c0d6", "#dce4f2"]);
  const rHill = ramp(["#154434", "#22664a", "#3a8c62"]);
  const rBlue = ramp(["#10347a", "#1e60be", "#3694f0", "#7ec4ff", "#d8f2ff", "#ffffff"]);
  const rRed = ramp(["#5c1220", "#9c2232", "#dc3a46", "#ff8482", "#ffe2de", "#ffffff"]);
  const outD = hex("#141122"), outM = hex("#262040");

  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const baseOut = new Uint32Array(S * S);
  const tmpOcc = new Uint8Array(S * S);
  const tmpCol = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = c;
  }
  function setD(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    data[y * S + x] = c;
  }
  function setT(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    tmpOcc[i] = 1;
    tmpCol[i] = c;
  }
  function commitT() {
    for (let y = 9; y < S - 9; y++) {
      const r = y * S;
      for (let x = 9; x < S - 9; x++) {
        const i = r + x;
        if (!tmpOcc[i] && (tmpOcc[i - 1] || tmpOcc[i + 1] || tmpOcc[i - S] || tmpOcc[i + S])) {
          data[i] = outD;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpOcc[i]) { data[i] = tmpCol[i]; tmpOcc[i] = 0; }
    }
  }
  function poly(fn, pts, shadeFn) {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = Math.floor(p[1]);
      if (p[1] > maxY) maxY = Math.ceil(p[1]);
    }
    for (let y = Math.max(8, minY); y <= Math.min(S - 9, maxY); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(8, Math.floor(xs[i])); x <= Math.min(S - 9, Math.ceil(xs[i + 1])); x++) {
          fn(x, y, shadeFn(x, y));
        }
      }
    }
  }

  // Three-fold angled TRPG master screen panels
  poly(setB, [[18, 38], [54, 29], [54, 108], [18, 117]], (x, y) => {
    const v = 0.28 + (x - 18) / 36 * 0.22 - (y - 38) / 79 * 0.14 + (hash2(x, y) - 0.5) * 0.04;
    return rNavy[dIdx(v, rNavy.length, x, y)];
  });
  for (let y = 29; y <= 108; y++) {
    for (let x = 54; x <= 109; x++) {
      const v = 0.56 - (y - 29) / 79 * 0.30 + (hash2(x, y) - 0.5) * 0.04;
      setB(x, y, rNavy[dIdx(v, rNavy.length, x, y)]);
    }
  }
  poly(setB, [[109, 29], [145, 38], [145, 117], [109, 108]], (x, y) => {
    const v = 0.38 - (x - 109) / 36 * 0.22 - (y - 29) / 79 * 0.14 + (hash2(x, y) - 0.5) * 0.04;
    return rNavy[dIdx(v, rNavy.length, x, y)];
  });

  // Painted starry sky, rolling pine forest & fantasy castle keep on central panel
  for (const [sx, sy] of [[65, 42], [95, 46], [76, 37], [60, 56], [101, 60]]) {
    setB(sx, sy, rGold[4]); setB(sx + 1, sy, rGold[3]);
  }
  poly(setB, [[56, 105], [56, 84], [76, 75], [107, 86], [107, 105]], (x, y) => rHill[dIdx(0.75 - (y - 75) / 30 * 0.65, rHill.length, x, y, 0.30)]);
  // Castle keep walls & twin tall spires
  for (let y = 64; y <= 92; y++) {
    for (let x = 69; x <= 94; x++) {
      setB(x, y, rStone[dIdx(0.62 - (x - 69) / 25 * 0.38, rStone.length, x, y, 0.25)]);
    }
  }
  for (let y = 51; y <= 92; y++) {
    for (let x = 73; x <= 80; x++) setB(x, y, rStone[dIdx(0.80 - (x - 73) / 7 * 0.30, rStone.length, x, y, 0.22)]);
    for (let x = 86; x <= 93; x++) setB(x, y, rStone[dIdx(0.66 - (x - 86) / 7 * 0.36, rStone.length, x, y, 0.22)]);
  }
  poly(setB, [[71, 51], [76.5, 37], [82, 51]], (x, y) => rGold[x < 77 ? 3 : 1]);
  poly(setB, [[84, 51], [89.5, 39], [95, 51]], (x, y) => rGold[x < 90 ? 2 : 0]);
  // Tiny warm glowing castle tower lights
  setB(76, 63, rGold[4]); setB(77, 63, rGold[4]);
  setB(89, 67, rGold[4]); setB(90, 67, rGold[4]);

  // Subtle compass rose & chart filigree on side panels
  for (const [cx, cy] of [[35, 68], [128, 74]]) {
    for (let d = -6; d <= 6; d++) {
      setB(cx + d, cy, rNavy[4]); setB(cx, cy + d, rNavy[4]);
    }
  }

  // Gold hinge strips
  for (let y = 29; y <= 108; y++) {
    setB(53, y, rGold[2]); setB(54, y, rGold[3]);
    setB(109, y, rGold[3]); setB(110, y, rGold[1]);
  }

  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (baseOcc[i]) { baseOut[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        baseOut[i] = y > 102 ? outD : outM;
      }
    }
  }

  function drawDie(cx, cy, r, pal, spin) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = spin + i * (Math.PI / 3);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    const inner = [];
    for (let i = 0; i < 3; i++) {
      const a = spin + i * (Math.PI * 2 / 3) - Math.PI / 2;
      inner.push([cx + Math.cos(a) * (r * 0.52), cy + Math.sin(a) * (r * 0.52)]);
    }
    poly(setT, pts, () => pal[2]);
    poly(setT, [pts[0], pts[1], inner[0]], () => pal[3]);
    poly(setT, [pts[2], pts[3], inner[1]], () => pal[0]);
    poly(setT, [pts[4], pts[5], inner[2]], () => pal[1]);
    poly(setT, inner, (x, y) => pal[dIdx(0.75 - (x - cx + y - cy) / (r * 2), pal.length, x, y, 0.20)]);
    setT(Math.round(cx - 2), Math.round(cy - 2), pal[5]);
    commitT();
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseOut);

    // Sweeping golden shimmer moving across top & bottom gold trim rails
    const sheenX = 18 + (t / N) * 128;
    function trimC(x) { return Math.abs(x - sheenX) < 11 ? rGold[5] : rGold[2]; }
    for (let x = 54; x <= 109; x++) {
      setD(x, 29, trimC(x)); setD(x, 30, rGold[1]);
      setD(x, 107, rGold[1]); setD(x, 108, trimC(x));
    }
    for (let i = 0; i <= 36; i++) {
      setD(18 + i, Math.round(38 - i * 0.25), trimC(18 + i));
      setD(109 + i, Math.round(29 + i * 0.25), trimC(109 + i));
      setD(18 + i, Math.round(117 - i * 0.25), rGold[1]);
      setD(109 + i, Math.round(108 + i * 0.25), rGold[1]);
    }

    // Foreground pair of faceted polyhedral d20 dice; blue die rolls & sparkles
    let spin = 0, hop = 0;
    if (t >= 6 && t <= 26) {
      const u = (t - 6) / 20;
      spin = u * Math.PI * 2;
      hop = Math.sin(u * Math.PI) * 12;
    }
    drawDie(106, 126, 13.5, rRed, 0.25);
    drawDie(62, 126 - hop, 15.0, rBlue, spin);

    if (t >= 26 && t <= 31) {
      for (let d = -5; d <= 5; d++) {
        setD(53 + d, 114, Math.abs(d) < 2 ? rBlue[5] : rGold[4]);
        setD(53, 114 + d, Math.abs(d) < 2 ? rBlue[5] : rGold[4]);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return trpgscreen_hi;
},
function(){
const meeplegroup_hi = (() => {
  // ボードゲーム木駒セット 12fps・40コマ
  const S = 164;
  const N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(arr) { return arr.map(hex); }
  function dIdx(v, len, x, y, sp = 0.30) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const pawns = [
    { x: 29, start: 2, pal: ramp(["#5a101e", "#941c2c", "#cc2c3a", "#ee5458", "#ff9692", "#ffdcd8"]) },
    { x: 63, start: 9, pal: ramp(["#10367c", "#1d5eb8", "#328ee8", "#6cb8ff", "#bae0ff", "#ecf8ff"]) },
    { x: 97, start: 16, pal: ramp(["#6e480a", "#b47e14", "#ecc024", "#ffde56", "#fff2a2", "#fffce0"]) },
    { x: 131, start: 23, pal: ramp(["#10522c", "#1d8c4c", "#32c268", "#74e498", "#c2fad0", "#ecfff2"]) }
  ];
  const outD = hex("#1d1428");

  const tmpOcc = new Uint8Array(S * S);
  const tmpCol = new Uint32Array(S * S);
  function setT(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    tmpOcc[i] = 1;
    tmpCol[i] = c;
  }
  function commitT() {
    for (let y = 9; y < S - 9; y++) {
      const r = y * S;
      for (let x = 9; x < S - 9; x++) {
        const i = r + x;
        if (!tmpOcc[i] && (tmpOcc[i - 1] || tmpOcc[i + 1] || tmpOcc[i - S] || tmpOcc[i + S])) {
          data[i] = outD;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpOcc[i]) { data[i] = tmpCol[i]; tmpOcc[i] = 0; }
    }
  }

  // Smooth plump wooden meeple SDF (head, outstretched arms, stout torso, splayed legs)
  function inMeeple(lx, ly) {
    // lx in [-14..14], ly in [-38..0]
    const head = Math.hypot(lx / 8.0, (ly + 31) / 7.2) <= 1.0;
    const torso = Math.abs(lx) <= (ly > -25 && ly < -11 ? 7.2 + (ly + 25) * 0.08 : 0) && ly >= -25 && ly <= -11;
    const arms = Math.hypot((Math.abs(lx) - 6.8) / 7.2, (ly + 19.5 - Math.abs(lx) * 0.22) / 4.2) <= 1.0 && ly < -14 && ly > -26;
    const legC = Math.abs(lx) - (3.2 + (ly + 12) * 0.30);
    const legs = ly >= -12 && ly <= 0 && Math.abs(legC) <= 4.3;
    return head || torso || arms || legs;
  }

  function drawMeeple(cx, botY, pal, squash) {
    const syScale = 1 - squash * 0.12;
    const sxScale = 1 + squash * 0.08;
    // Soft painted wood side extrusion depth (+4px right)
    for (let ly = -39; ly <= 0; ly++) {
      for (let lx = -14; lx <= 14; lx++) {
        if (!inMeeple(lx / sxScale, ly / syScale)) continue;
        const px = Math.round(cx + lx + 4), py = Math.round(botY + ly);
        setT(px, py, pal[0]);
      }
    }
    // Front painted glossy wooden face with subtle vertical wood grain
    for (let ly = -39; ly <= 0; ly++) {
      for (let lx = -14; lx <= 14; lx++) {
        if (!inMeeple(lx / sxScale, ly / syScale)) continue;
        const px = Math.round(cx + lx), py = Math.round(botY + ly);
        const grain = Math.sin(lx * 0.8 + Math.sin(ly * 0.2) * 0.9) * 0.05 + (hash2(px, py) - 0.5) * 0.03;
        let v = 0.58 - (lx / 14) * 0.24 - ((ly + 39) / 39) * 0.20 + grain;
        if (ly <= -35 || (lx < -5 && ly < -15)) v += 0.20;
        if (ly > -6) v -= 0.14;
        if (Math.hypot(lx + 2.8, ly + 33.5) < 1.9) v = 1.0;
        setT(px, py, pal[dIdx(v, pal.length, px, py, 0.26)]);
      }
    }
    commitT();
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);

    // Wave hop from left red meeple to right green meeple & settle back
    for (const p of pawns) {
      const dt = t - p.start;
      let hop = 0, squash = 0;
      if (dt >= 0 && dt <= 10) {
        hop = Math.round(Math.sin((dt / 10) * Math.PI) * 34);
      } else if (dt === 11 || dt === 12) {
        squash = 1.0;
      }
      drawMeeple(p.x, 121 - hop, p.pal, squash);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return meeplegroup_hi;
}
]);
