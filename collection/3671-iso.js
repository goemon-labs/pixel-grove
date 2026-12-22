window.pixelBatch("3671-iso",[
function(){
const fourinarow_iso = (() => {
  const S = 82;
  const N = 40;
  const cx = 41, cy = 58;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [26, 20, 42],     // 1 outline
    [22, 68, 162],    // 2 blue deep
    [42, 118, 224],   // 3 blue mid
    [110, 184, 255],  // 4 blue hi
    [162, 24, 38],    // 5 red deep
    [232, 48, 58],    // 6 red mid
    [255, 134, 130],  // 7 red hi
    [194, 138, 20],   // 8 yellow deep
    [250, 208, 48],   // 9 yellow mid
    [255, 244, 142],  // 10 yellow hi
    [255, 255, 255],  // 11 pure white glint
    [32, 42, 74],     // 12 empty slot dark recess
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function topFace(x0, x1, y0, y1, z, fn) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx, x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, fn, bias = 0) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y, z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, z) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, fn) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx), z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(y, z) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight) {
    topFace(x0, x1, y0, y1, z1, cTop);
    leftFace(x0, x1, z0, z1, y1, cLeft);
    rightFace(y0, y1, z0, z1, x1, cRight);
  }
  function drawChipAt(bx, by, bz, isRed, bias = 0.8) {
    const p = proj(bx, by, bz);
    const d = isRed ? 5 : 8, m = isRed ? 6 : 9, l = isRed ? 7 : 10;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy > 5) continue;
        let c = dx + dy > 1.2 ? d : dx + dy < -1 ? l : m;
        if (dx === -1 && dy === -1) c = 11;
        plot(p[0] + dx, p[1] + dy, p[2] + bias, c);
      }
    }
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  // 6 columns x 5 rows (matches 16bit!)
  const board = [
    [0, 0, 0, 0, 0, 0],
    [0, 0, 2, 0, 0, 0],
    [0, 1, 1, 2, 0, 1],
    [2, 2, 1, 1, 2, 2],
    [1, 1, 2, 1, 2, 1]
  ];
  const colXs = [-14.5, -8.7, -2.9, 2.9, 8.7, 14.5];
  const rowZs = [32, 26, 20, 14, 8];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    // Wide sturdy blue stand feet supporting vertical grid board
    box(-21, -8, 0, -14, 8, 3.5, 4, 3, 2);
    box(14, -8, 0, 21, 8, 3.5, 4, 3, 2);
    box(-19, -5.5, 3.5, -16, 5.5, 8, 4, 3, 2);
    box(16, -5.5, 3.5, 19, 5.5, 8, 4, 3, 2);

    // Falling yellow chip drop into col 3 (x=2.9), row 1 (z=26)
    let dropZ = 44, showDrop = true, landed = false;
    if (t <= 14) { const u = t / 14; dropZ = 44 - u * u * 18; }
    else if (t <= 20) {
      const u = (t - 14) / 6;
      dropZ = 26 + Math.sin(u * Math.PI) * 3.2 * (1 - u);
      landed = true;
    } else if (t <= 32) { dropZ = 26; landed = true; }
    else showDrop = false;

    // Vertical blue grid board body with 6x5 circular cutouts
    box(-18, -3, 3.5, 18, 3, 37,
      (x, y) => Math.abs(y) < 1.2 ? 12 : 4,
      (x, z) => {
        for (let r = 0; r < 5; r++) {
          for (let c = 0; c < 6; c++) {
            const d = Math.hypot(x - colXs[c], z - rowZs[r]);
            if (d <= 2.4) {
              const v = board[r][c];
              if (v === 1) return (x - colXs[c] + (rowZs[r] - z) > 1.2) ? 5 : (x < colXs[c] - 0.6 && z > rowZs[r] + 0.6 ? 11 : 6);
              if (v === 2) return (x - colXs[c] + (rowZs[r] - z) > 1.2) ? 8 : (x < colXs[c] - 0.6 && z > rowZs[r] + 0.6 ? 11 : 9);
              if (showDrop && c === 3 && Math.hypot(x - colXs[3], z - dropZ) <= 2.3) {
                return (x - colXs[3] + (dropZ - z) > 1.2) ? 8 : (x < colXs[3] - 0.6 && z > dropZ + 0.6 ? 11 : 9);
              }
              return d > 1.9 ? (z > rowZs[r] ? 2 : 4) : 12;
            }
          }
        }
        return (z > 35.5 || x < -16.5) ? 4 : (z < 5 || x > 16.5) ? 2 : 3;
      },
      2
    );

    if (showDrop && dropZ > 36) {
      drawChipAt(colXs[3], 0, dropZ, false, 1.0);
    }
    if (landed && t >= 15 && t <= 18) {
      const sp = proj(colXs[3], 3.5, 29);
      plot(sp[0] - 2, sp[1], sp[2] + 3, 11);
      plot(sp[0] + 2, sp[1], sp[2] + 3, 11);
    }

    flush();
    return canvas;
  };
})();
return fourinarow_iso;
},
function(){
const battleshipgrid_iso = (() => {
  const S = 82;
  const N = 44;
  const cx = 41, cy = 54;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [22, 18, 36],     // 1 outline
    [28, 38, 72],     // 2 navy deep
    [46, 64, 116],    // 3 navy mid
    [82, 108, 168],   // 4 navy light
    [20, 88, 138],    // 5 radar ocean deep
    [34, 132, 194],   // 6 radar ocean mid
    [68, 174, 232],   // 7 radar grid line
    [138, 148, 168],  // 8 ship gray deep
    [194, 204, 222],  // 9 ship gray mid
    [244, 248, 255],  // 10 pure white ping/pin
    [176, 26, 42],    // 11 red peg deep
    [244, 58, 66],    // 12 red peg bright
    [164, 236, 255],  // 13 ripple cyan-white
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function topFace(x0, x1, y0, y1, z, fn) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx, x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, fn, bias = 0) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y, z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, z) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, fn) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx), z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(y, z) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight) {
    topFace(x0, x1, y0, y1, z1, cTop);
    leftFace(x0, x1, z0, z1, y1, cLeft);
    rightFace(y0, y1, z0, z1, x1, cRight);
  }
  function drawPeg(px, py, pz, isRed) {
    const p = proj(px, py, pz);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        plot(p[0] + dx, p[1] + dy, p[2] + 1.5, (dx === -1 && dy === -1) ? 10 : isRed ? (dx > 0 || dy > 0 ? 11 : 12) : (dx > 0 ? 8 : 10));
      }
    }
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    // Lower horizontal navy ocean tray (player fleet grid)
    box(-18, -11, 0, 18, 12, 5,
      (x, y) => {
        if (Math.abs(x) > 15.5 || y < -8.5 || y > 9.5) return (x < -15 || y < -8.5) ? 4 : 3;
        const g = (Math.abs((x + 15) % 4.4) < 0.65) || (Math.abs((y + 8) % 4.2) < 0.65);
        return g ? 7 : 6;
      },
      (x, z) => z > 3.8 ? 4 : 3,
      2
    );

    // Hinged upright navy radar lid behind tray
    box(-18, -13, 5, 18, -9.5, 31, 4,
      (x, z) => {
        if (Math.abs(x) > 15.2 || z < 8 || z > 28) {
          if (z < 7.2 && (Math.abs(x + 9) < 2 || Math.abs(x - 9) < 2)) return 4;
          return z > 29 ? 4 : 3;
        }
        const g = (Math.abs((x + 15) % 4.4) < 0.65) || (Math.abs((z - 8) % 4.2) < 0.65);
        return g ? 7 : 6;
      },
      2
    );

    // Miniature 3D gray fleet ships parked cleanly on the lower ocean grid
    box(-13, -3, 5, -1, 0, 7.2, 9, 9, 8);
    box(-9.5, -2.5, 7.2, -4.5, -0.5, 9.2, 10, 9, 8);
    box(3, 3, 5, 13, 6, 7.2, 9, 9, 8);
    box(6, 3.5, 7.2, 10, 5.5, 9.0, 10, 9, 8);
    box(-12, 5, 5, -4, 7.5, 7.2, 9, 9, 8);
    box(-9, 5.4, 7.2, -7, 7.1, 8.6, 10, 9, 8);

    // Existing white miss & red hit pegs on upper vertical radar lid
    drawPeg(-9, -8.8, 19, true);
    drawPeg(-4.6, -8.8, 19, true);
    drawPeg(-13.4, -8.8, 23, false);
    drawPeg(8.6, -8.8, 14.5, false);
    drawPeg(13, -8.8, 23, false);

    // Animated red hit peg popping into (4.2, -8.8, 19) + expanding crisp white ripple!
    if (t >= 8 && t <= 32) {
      const pop = t <= 11 ? (2 - (t - 8)) * 1.4 : 0;
      drawPeg(4.2, -8.8 + pop, 19, true);
      if (t >= 11 && t <= 26) {
        const r = 2.6 + (t - 11) * 0.45;
        for (let a = 0; a < Math.PI * 2; a += 0.35) {
          const wx = 4.2 + Math.cos(a) * r;
          const wz = 19 + Math.sin(a) * r;
          if (wx > -14.8 && wx < 14.8 && wz > 8.5 && wz < 27.5) {
            const rp = proj(wx, -9.2, wz);
            plot(rp[0], rp[1], rp[2] + 1.2, t < 18 ? 10 : 13);
          }
        }
      }
    }

    flush();
    return canvas;
  };
})();
return battleshipgrid_iso;
},
function(){
const jigsawmat_iso = (() => {
  const S = 82;
  const N = 44;
  const cx = 41, cy = 47;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [28, 22, 42],     // 1 outline
    [54, 146, 236],   // 2 sky blue mid
    [122, 206, 255],  // 3 sky blue light
    [255, 255, 255],  // 4 cloud / glint white
    [252, 214, 58],   // 5 sun yellow
    [255, 244, 152],  // 6 sun bright
    [34, 134, 62],    // 7 hill green deep
    [62, 186, 86],    // 8 hill green mid
    [124, 226, 118],  // 9 hill green light
    [118, 72, 34],    // 10 wood deep
    [176, 114, 56],   // 11 wood mid
    [224, 168, 96],   // 12 wood light
    [40, 44, 66],     // 13 empty recessed slot
    [36, 82, 126],    // 14 seam sky tint
    [26, 92, 46],     // 15 seam hill tint
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function topFace(x0, x1, y0, y1, z, fn, bias = 0) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx, x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, c) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y, z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        plot(sx, sy, x + y + z, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, c) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx), z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        plot(sx, sy, x + y + z, c);
      }
    }
  }
  function artPixel(lx, ly) {
    const sd = Math.hypot(lx + 7.5, ly + 7.5);
    if (sd < 3.6) return sd < 1.9 ? 6 : 5;
    if (Math.hypot(lx - 5.5, ly + 6) < 3.2 || Math.hypot(lx - 9.2, ly + 6.5) < 2.6 || Math.hypot(lx - 2.2, ly + 5.5) < 2.2) {
      return ly < -5 ? 4 : 3;
    }
    const hillBack = 1.5 + Math.sin(lx * 0.24 + 0.8) * 3.5;
    const hillFront = 6 + Math.sin(lx * 0.2 - 1.2) * 3;
    if (ly >= hillFront) return ly < hillFront + 1.5 ? 9 : (ly > 12 ? 7 : 8);
    if (ly >= hillBack) return ly < hillBack + 1.5 ? 8 : 7;
    return ly < -2 ? 3 : 2;
  }
  function inLastPiece(lx, ly) {
    const base = (lx >= 5 && ly >= 5);
    const leftTab = Math.hypot(lx - 4.5, ly - 10) <= 2.3;
    const topTab = Math.hypot(lx - 10, ly - 4.5) <= 2.3;
    return base || leftTab || topTab;
  }
  function isSeam(lx, ly) {
    if (Math.abs(lx + 5) < 0.45 || Math.abs(lx - 5) < 0.45 || Math.abs(ly + 5) < 0.45 || Math.abs(ly - 5) < 0.45) return true;
    return false;
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    let floatZ = 10, glint = -1;
    if (t <= 14) { const u = t / 14; floatZ = (1 - u * u) * 11; }
    else if (t <= 34) { floatZ = 0; if (t >= 16 && t <= 28) glint = t - 16; }
    else { const u = (t - 34) / 10; floatZ = u * u * 11; }

    // Chunky wooden puzzle frame slab
    leftFace(-17, 17, 0, 4.5, 17, 11);
    rightFace(-17, 17, 0, 4.5, 17, 10);
    topFace(-17, 17, -17, 17, 4.5, (x, y) => {
      if (Math.abs(x) > 14.5 || Math.abs(y) > 14.5) return (x < -14.5 || y < -14.5) ? 12 : 11;
      if (inLastPiece(x, y)) return 13;
      if (isSeam(x, y)) {
        const b = artPixel(x, y);
        return (b === 7 || b === 8 || b === 9) ? 15 : 14;
      }
      return artPixel(x, y);
    });

    // Floating 3D final jigsaw piece lowering cleanly into bottom-right slot
    const pz = 4.5 + floatZ;
    if (floatZ > 0.2) {
      for (let dz = 0; dz <= 1.8; dz += 0.6) {
        topFace(2, 14.5, 2, 14.5, pz + dz, (x, y) => {
          if (!inLastPiece(x, y)) return 0;
          return dz > 1.2 ? artPixel(x, y) : 10;
        }, 1.5);
      }
    } else {
      topFace(2, 14.5, 2, 14.5, 4.5, (x, y) => {
        if (!inLastPiece(x, y)) return 0;
        if (isSeam(x, y)) return (artPixel(x, y) >= 7) ? 15 : 14;
        return artPixel(x, y);
      }, 0.5);
    }

    // Radiant white glint wave sweeping diagonally across finished puzzle
    if (glint >= 0) {
      const diag = glint * 4.5 - 24;
      topFace(-14.5, 14.5, -14.5, 14.5, 4.8, (x, y) => (Math.abs((x + y) - diag) < 1.8 ? 4 : 0), 2.5);
    }

    flush();
    return canvas;
  };
})();
return jigsawmat_iso;
},
function(){
const tangrampuzzle_iso = (() => {
  const S = 82;
  const N = 44;
  const cx = 41, cy = 47;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [28, 22, 40],     // 1 outline
    [40, 42, 62],     // 2 dark frame base
    [76, 80, 108],    // 3 frame bevel light
    [228, 48, 58],    // 4 red
    [255, 118, 118],  // 5 red light
    [42, 128, 232],   // 6 blue
    [138, 208, 255],  // 7 blue light
    [248, 208, 46],   // 8 yellow
    [255, 242, 140],  // 9 yellow light
    [46, 178, 92],    // 10 green
    [122, 226, 134],  // 11 green light
    [244, 132, 34],   // 12 orange
    [255, 194, 92],   // 13 orange light
    [152, 74, 208],   // 14 purple
    [212, 142, 246],  // 15 purple light
    [34, 194, 214],   // 16 sky cyan
    [146, 236, 246],  // 17 sky cyan light
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function tri3D(p0, p1, p2, c, bias = 0) {
    const a = proj(p0[0], p0[1], p0[2]), b = proj(p1[0], p1[1], p1[2]), d0 = proj(p2[0], p2[1], p2[2]);
    const minX = Math.max(2, Math.floor(Math.min(a[0], b[0], d0[0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(a[0], b[0], d0[0])));
    const minY = Math.max(2, Math.floor(Math.min(a[1], b[1], d0[1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(a[1], b[1], d0[1])));
    const area = (b[0] - a[0]) * (d0[1] - a[1]) - (b[1] - a[1]) * (d0[0] - a[0]);
    if (Math.abs(area) < 0.01) return;
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const w0 = ((b[0] - sx) * (d0[1] - sy) - (b[1] - sy) * (d0[0] - sx)) / area;
        const w1 = ((d0[0] - sx) * (a[1] - sy) - (d0[1] - sy) * (a[0] - sx)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
        plot(sx, sy, w0 * a[2] + w1 * b[2] + w2 * d0[2] + bias, c);
      }
    }
  }
  function topFace(x0, x1, y0, y1, z, fn) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx, x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, c) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y, z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        plot(sx, sy, x + y + z, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, c) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx), z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        plot(sx, sy, x + y + z, c);
      }
    }
  }
  function drawTile(pts, z0, z1, cBase, cTop) {
    // Extruded vertical side walls
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      tri3D([a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], cBase);
      tri3D([a[0], a[1], z0], [b[0], b[1], z1], [a[0], a[1], z1], cBase);
    }
    // Top cap fan
    for (let i = 1; i < pts.length - 1; i++) {
      tri3D([pts[0][0], pts[0][1], z1], [pts[i][0], pts[i][1], z1], [pts[i + 1][0], pts[i + 1][1], z1], cTop, 0.25);
    }
    // Crisp dark edge seams around top
    for (let i = 0; i < pts.length; i++) {
      const a = proj(pts[i][0], pts[i][1], z1), b = proj(pts[(i + 1) % pts.length][0], pts[(i + 1) % pts.length][1], z1);
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.5));
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        plot(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u + 0.5, 1);
      }
    }
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  // Exact 7-piece tangram square centered in [-14..14]
  const s = 14 / 22;
  const pt = (u, v) => [(u - 22) * s, (v - 22) * s];
  const staticPieces = [
    { pts: [pt(0, 0), pt(22, 22), pt(0, 44)], d: 4, l: 5 },
    { pts: [pt(44, 22), pt(44, 44), pt(22, 44)], d: 10, l: 11 },
    { pts: [pt(22, 22), pt(33, 11), pt(44, 22), pt(33, 33)], d: 8, l: 9 },
    { pts: [pt(33, 11), pt(44, 0), pt(44, 22)], d: 12, l: 13 },
    { pts: [pt(11, 33), pt(22, 22), pt(33, 33)], d: 14, l: 15 },
    { pts: [pt(0, 44), pt(11, 33), pt(33, 33), pt(22, 44)], d: 16, l: 17 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    // Dark recessed square tray
    leftFace(-17, 17, 0, 4.5, 17, 3);
    rightFace(-17, 17, 0, 4.5, 17, 2);
    topFace(-17, 17, -17, 17, 4.5, (x, y) => (Math.abs(x) > 14.3 || Math.abs(y) > 14.3) ? (x < -14.3 || y < -14.3 ? 3 : 2) : 1);

    // 6 static extruded tangram tiles
    for (const sp of staticPieces) drawTile(sp.pts, 4.5, 6.2, sp.d, sp.l);

    // Hero rotating BLUE large triangle lifts up, spins 360°, settles flush!
    let ang = 0, lift = 0;
    if (t >= 6 && t <= 36) {
      const u = (t - 6) / 30;
      lift = Math.sin(u * Math.PI) * 9;
      ang = u * Math.PI * 2;
    }
    const baseTri = [pt(0, 0), pt(44, 0), pt(22, 22)];
    const mcx = 0, mcy = (7.3 - 22) * s;
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    const rotTri = baseTri.map(([x, y]) => {
      const dx = x - mcx, dy = y - mcy;
      return [mcx + dx * cosA - dy * sinA, mcy + dx * sinA + dy * cosA];
    });
    if (lift > 0.6) {
      tri3D([baseTri[0][0], baseTri[0][1], 4.6], [baseTri[1][0], baseTri[1][1], 4.6], [baseTri[2][0], baseTri[2][1], 4.6], 1, 0.1);
    }
    drawTile(rotTri, 4.5 + lift, 6.6 + lift, 6, 7);

    flush();
    return canvas;
  };
})();
return tangrampuzzle_iso;
},
function(){
const slidepuzzle_iso = (() => {
  const S = 82;
  const N = 48;
  const cx = 41, cy = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [30, 18, 36],     // 1 outline
    [138, 22, 38],    // 2 red deep
    [214, 46, 56],    // 3 red mid
    [255, 118, 114],  // 4 red light
    [176, 184, 204],  // 5 white tile shade
    [232, 238, 248],  // 6 white tile mid
    [255, 255, 255],  // 7 pure white hi
    [34, 30, 48],     // 8 empty recessed slot
    [214, 152, 162],  // 9 soft warm moving tint
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function topFace(x0, x1, y0, y1, z, fn, bias = 0) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx, x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, c, bias = 0) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y, z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, c, bias = 0) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx), z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight) {
    topFace(x0, x1, y0, y1, z1, cTop);
    leftFace(x0, x1, z0, z1, y1, cLeft);
    rightFace(y0, y1, z0, z1, x1, cRight);
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    // Chunky glossy red square outer puzzle casing
    leftFace(-17, 17, 0, 5.5, 17, 3);
    rightFace(-17, 17, 0, 5.5, 17, 2);
    topFace(-17, 17, -17, 17, 5.5, (x, y) => {
      if (Math.abs(x) > 14 || Math.abs(y) > 14) return (x < -14 || y < -14) ? 4 : 3;
      return 8;
    });

    // Sliding sequence around empty bottom-right corner slot (matches 16bit N=48)
    const step = 7.0;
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
        let x0 = -13.6 + c * step;
        let y0 = -13.6 + r * step;
        let hi = false;
        if (r === 3 && c === 2) { x0 += tileA_dx; hi = tileA_dx > 0 && tileA_dx < step; }
        if (r === 2 && c === 2) { y0 += tileB_dy; hi = tileB_dy > 0 && tileB_dy < step; }
        const x1 = x0 + 6.2, y1 = y0 + 6.2;
        leftFace(x0, x1, 5.5, 7.6, y1, hi ? 9 : 6, 0.3);
        rightFace(y0, y1, 5.5, 7.6, x1, 5, 0.3);
        topFace(x0, x1, y0, y1, 7.6, (x, y) => {
          if (x < x0 + 0.6 || y < y0 + 0.6 || x > x1 - 0.6 || y > y1 - 0.6) {
            return (x < x0 + 0.6 || y < y0 + 0.6) ? 7 : (hi ? 9 : 5);
          }
          return hi ? 7 : 6;
        }, 0.5);
      }
    }

    flush();
    return canvas;
  };
})();
return slidepuzzle_iso;
},
function(){
const cryptexbox_iso = (() => {
  const S = 82;
  const N = 44;
  const cx = 41, cy = 54;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [28, 18, 32],     // 1 outline
    [76, 40, 22],     // 2 dark walnut deep
    [122, 68, 36],    // 3 dark walnut mid
    [172, 106, 56],   // 4 walnut hi
    [176, 122, 28],   // 5 brass deep
    [238, 184, 58],   // 6 brass mid
    [255, 236, 134],  // 7 brass hi
    [255, 255, 255],  // 8 pure white glint
    [34, 24, 34],     // 9 dark recess
    [255, 224, 96],   // 10 golden interior glow
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function topFace(x0, x1, y0, y1, z, fn, bias = 0) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx, x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, fn, bias = 0) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y, z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, z) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, fn, bias = 0) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx), z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(y, z) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight) {
    topFace(x0, x1, y0, y1, z1, cTop);
    leftFace(x0, x1, z0, z1, y1, cLeft);
    rightFace(y0, y1, z0, z1, x1, cRight);
  }
  function drawGearOnFront(gx, gz, r, teeth, rot) {
    leftFace(gx - r - 2, gx + r + 2, gz - r - 2, gz + r + 2, 12.6, (x, z) => {
      const dx = x - gx, dz = z - gz;
      const d = Math.hypot(dx, dz);
      const a = Math.atan2(dz, dx) + rot;
      const tooth = Math.cos(a * teeth) > 0.2 ? 1.4 : 0;
      if (d > r + tooth || d < 1.2) return 0;
      if (d < 2.2) return 5;
      return (dz - dx > 1) ? 7 : (dx - dz > 1.5 ? 5 : 6);
    }, 0.9);
  }
  function drawGearOnRight(gy, gz, r, teeth, rot) {
    rightFace(gy - r - 2, gy + r + 2, gz - r - 2, gz + r + 2, 15.6, (y, z) => {
      const dy = y - gy, dz = z - gz;
      const d = Math.hypot(dy, dz);
      const a = Math.atan2(dz, dy) + rot;
      const tooth = Math.cos(a * teeth) > 0.2 ? 1.4 : 0;
      if (d > r + tooth || d < 1.2) return 0;
      if (d < 2.2) return 9;
      return dz > 0 ? 6 : 5;
    }, 0.9);
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    let dialRot = 0, gearRot = 0, lidLift = 0;
    if (t >= 4 && t <= 16) dialRot = ((t - 4) / 12) * Math.PI * 2;
    if (t >= 8 && t <= 26) gearRot = ((t - 8) / 18) * Math.PI;
    if (t >= 16 && t <= 23) lidLift = ((t - 16) / 7) * 7.5;
    else if (t > 23 && t <= 31) lidLift = 7.5;
    else if (t > 31 && t <= 39) lidLift = (1 - (t - 31) / 8) * 7.5;

    // Dark walnut escape puzzle box body
    box(-15, -12, 0, 15, 12, 20,
      lidLift > 0.5 ? 10 : 4,
      (x, z) => {
        if ((Math.abs(x) > 12 || z < 2.5 || z > 17.5) && (Math.abs(x) > 11.5 && (z < 3.5 || z > 16.5))) return (x < 0 && z > 16) ? 7 : 6;
        if (Math.abs(z - 10) < 0.6) return 2;
        return z < 2.5 ? 2 : z > 17.5 ? 4 : 3;
      },
      (y, z) => {
        if (Math.abs(y) > 9 && (z < 3.5 || z > 16.5)) return 5;
        if (Math.abs(z - 10) < 0.6) return 9;
        return 2;
      }
    );

    // Spinning brass gears on left-front and right-front faces
    drawGearOnFront(-9.5, 10, 3.8, 6, gearRot);
    drawGearOnFront(9.5, 10, 3.8, 6, -gearRot + 0.5);
    drawGearOnRight(0, 10, 5.2, 7, -gearRot);

    // 3 brass tumbler combination dials across front-left center
    for (let i = 0; i < 3; i++) {
      const dx = -4 + i * 4;
      const shift = i === 1 ? Math.round((dialRot / (Math.PI * 2)) * 8) : 0;
      leftFace(dx - 1.3, dx + 1.3, 5.5, 14.5, 12.6, (x, z) => {
        if (Math.abs(x - dx) > 0.9 || z < 6 || z > 14) return 1;
        const notch = ((Math.floor(z) + shift) % 3 + 3) % 3;
        if (i === 1 && t >= 4 && t <= 16 && Math.abs(z - 10) < 0.7) return 8;
        return notch === 0 ? 5 : x < dx ? 7 : 6;
      }, 0.8);
    }

    // Golden light pouring out from lifted lid gap
    if (lidLift > 0.5) {
      leftFace(-13, 13, 20, 20 + lidLift, 11.8, (x, z) => Math.abs(x) < 10 ? (z > 20 + lidLift * 0.55 ? 8 : 10) : 6, 0.2);
      rightFace(-10, 10, 20, 20 + lidLift, 14.8, (y, z) => z > 20 + lidLift * 0.55 ? 7 : 10, 0.2);
      if (lidLift >= 5) {
        const p1 = proj(-5, 12, 23 + (t % 5));
        const p2 = proj(6, 10, 22 + ((t + 3) % 5));
        plot(p1[0], p1[1], p1[2] + 3, 8);
        plot(p2[0], p2[1], p2[2] + 3, 7);
      }
    }

    // Beveled walnut top lid with brass straps & lock clasp lifting straight up
    const lz0 = 20 + lidLift, lz1 = 26.5 + lidLift;
    box(-16, -13, lz0, 16, 13, lz1,
      (x, y) => {
        if (Math.abs(x + 9) < 1.6 || Math.abs(x - 9) < 1.6) return 7;
        if (Math.abs(x) > 13.5 || Math.abs(y) > 10.5) return 4;
        return 3;
      },
      (x, z) => {
        if (Math.abs(x) < 2.2 && z < lz0 + 4) return z < lz0 + 1.5 ? 5 : 7;
        if (Math.abs(x + 9) < 1.6 || Math.abs(x - 9) < 1.6) return 6;
        return z > lz1 - 1.5 ? 4 : 3;
      },
      (y, z) => z > lz1 - 1.5 ? 3 : 2
    );

    flush();
    return canvas;
  };
})();
return cryptexbox_iso;
},
function(){
const escapepadlock_iso = (() => {
  const S = 82;
  const N = 44;
  const cx = 41, cy = 62;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [24, 18, 36],     // 1 outline
    [40, 44, 62],     // 2 dark metal deep
    [72, 78, 102],    // 3 dark metal mid
    [118, 126, 154],  // 4 dark metal hi
    [146, 158, 184],  // 5 silver shackle deep
    [206, 216, 236],  // 6 silver shackle mid
    [252, 254, 255],  // 7 pure white glint
    [164, 24, 38],    // 8 red deep
    [232, 52, 62],    // 9 red mid
    [255, 134, 130],  // 10 red light
    [26, 82, 178],    // 11 blue deep
    [58, 144, 244],   // 12 blue mid
    [146, 214, 255],  // 13 blue light
    [194, 142, 22],   // 14 yellow deep
    [250, 212, 54],   // 15 yellow mid
    [255, 244, 148],  // 16 yellow light
    [26, 132, 68],    // 17 green deep
    [56, 194, 98],    // 18 green mid
    [138, 240, 154],  // 19 green light
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function topFace(x0, x1, y0, y1, z, c) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx, x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        plot(sx, sy, x + y + z, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, fn) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y, z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, z) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, fn) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx), z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(y, z) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight) {
    topFace(x0, x1, y0, y1, z1, cTop);
    leftFace(x0, x1, z0, z1, y1, cLeft);
    rightFace(y0, y1, z0, z1, x1, cRight);
  }
  function segThick(p0, p1, r, c, cHi) {
    const a = proj(p0[0], p0[1], p0[2]), b = proj(p1[0], p1[1], p1[2]);
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.8));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const sx = a[0] + (b[0] - a[0]) * u, sy = a[1] + (b[1] - a[1]) * u, d = a[2] + (b[2] - a[2]) * u;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy > r * r + 0.35) continue;
          plot(sx + dx, sy + dy, d, (cHi && dx + dy < -0.5) ? cHi : c);
        }
      }
    }
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    let spin = 0, pop = 0;
    if (t >= 4 && t <= 16) spin = ((t - 4) / 12) * 14;
    if (t >= 15 && t <= 19) pop = ((t - 15) / 4) * 6.5;
    else if (t > 19 && t <= 31) pop = 6.5;
    else if (t > 31 && t <= 37) pop = (1 - (t - 31) / 6) * 6.5;

    // Thick polished silver U-shaped shackle rising out of lock top
    const sR = 7.8;
    const archPts = 20;
    for (let i = 0; i < archPts; i++) {
      const a0 = Math.PI - (i / archPts) * Math.PI;
      const a1 = Math.PI - ((i + 1) / archPts) * Math.PI;
      segThick([Math.cos(a0) * sR, 0, 38 + pop + Math.sin(a0) * sR], [Math.cos(a1) * sR, 0, 38 + pop + Math.sin(a1) * sR], 2.2, 6, 7);
    }
    segThick([-sR, 0, 31], [-sR, 0, 38 + pop], 2.2, 6, 7);
    segThick([sR, 0, 34 + pop], [sR, 0, 38 + pop], 2.2, 5, 6);
    if (pop < 0.8) segThick([sR, 0, 31], [sR, 0, 34.5], 2.2, 5, 6);

    // Tall sleek black metal padlock body frame
    box(-10.5, -6.5, 0, 10.5, 6.5, 32, 4, 3, 2);

    // 4 stacked color-coded 3D horizontal combination dial rings (RED, BLUE, YELLOW, GREEN)
    const rings = [
      { z0: 23, d: 8, m: 9, l: 10, rot: 0 },
      { z0: 17, d: 11, m: 12, l: 13, rot: 0 },
      { z0: 11, d: 14, m: 15, l: 16, rot: 0 },
      { z0: 5, d: 17, m: 18, l: 19, rot: spin }
    ];
    for (const r of rings) {
      box(-11.4, -7.4, r.z0, 11.4, 7.4, r.z0 + 4.4, r.l,
        (x, z) => {
          const g = Math.floor(((x + 12 + r.rot) % 4 + 4) % 4);
          if (g === 0) return r.d;
          return x < -4 ? r.l : x > 6 ? r.d : r.m;
        },
        (y, z) => {
          const g = Math.floor(((y + 8 + r.rot) % 4 + 4) % 4);
          return g === 0 ? 1 : r.d;
        }
      );
    }

    if (t >= 18 && t <= 22) {
      const sp = proj(sR + 2, 2, 34 + pop);
      plot(sp[0], sp[1], sp[2] + 4, 7);
      plot(sp[0] - 2, sp[1], sp[2] + 4, 16);
      plot(sp[0] + 2, sp[1], sp[2] + 4, 16);
      plot(sp[0], sp[1] - 2, sp[2] + 4, 7);
    }

    flush();
    return canvas;
  };
})();
return escapepadlock_iso;
},
function(){
const sugorokumap_iso = (() => {
  const S = 82;
  const N = 48;
  const cx = 41, cy = 46;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [34, 24, 38],     // 1 outline
    [206, 186, 146],  // 2 parchment shade
    [244, 228, 192],  // 3 parchment mid
    [255, 248, 226],  // 4 parchment light
    [164, 114, 68],   // 5 path border tan
    [138, 176, 86],   // 6 mountain green
    [62, 134, 72],    // 7 mountain dark
    [248, 118, 164],  // 8 flower pink
    [252, 212, 62],   // 9 goal yellow
    [164, 24, 38],    // 10 red pawn deep
    [234, 48, 58],    // 11 red pawn mid
    [255, 134, 130],  // 12 red pawn light
    [76, 176, 242],   // 13 pond blue
    [255, 255, 255],  // 14 white glint
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function topFace(x0, x1, y0, y1, z, fn, bias = 0) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx, x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, c) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y, z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        plot(sx, sy, x + y + z, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, c) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx), z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        plot(sx, sy, x + y + z, c);
      }
    }
  }
  function drawPawn(px, py, pz) {
    const p = proj(px, py, pz);
    // Flared wooden red pawn base + round cap
    for (let dx = -2; dx <= 2; dx++) plot(p[0] + dx, p[1], p[2] + 1.5, dx > 1 ? 10 : 11);
    for (let dy = -3; dy <= -1; dy++) {
      plot(p[0] - 1, p[1] + dy, p[2] + 1.5, 12);
      plot(p[0], p[1] + dy, p[2] + 1.5, 11);
      plot(p[0] + 1, p[1] + dy, p[2] + 1.5, 10);
    }
    for (let dy = -6; dy <= -3; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + (dy + 4.5) * (dy + 4.5) > 4.2) continue;
        plot(p[0] + dx, p[1] + dy, p[2] + 2.0, dx + dy < -5.5 ? 12 : dx > 1 ? 10 : 11);
      }
    }
    plot(p[0] - 1, p[1] - 5, p[2] + 2.4, 14);
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  // Spiral board path nodes inside [-15..15]
  const nodes = [
    [-12, 12], [-4, 12], [4, 12], [12, 12],
    [12, 4], [12, -4], [12, -12], [4, -12],
    [-4, -12], [-12, -12], [-12, -4], [-12, 4],
    [-4, 4], [4, 4], [4, -4], [-2, -4]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    // Cream parchment 3D game board slab
    leftFace(-17, 17, 0, 3.2, 17, 3);
    rightFace(-17, 17, 0, 3.2, 17, 2);
    topFace(-17, 17, -17, 17, 3.2, (x, y) => {
      if (Math.abs(x) > 15.2 || Math.abs(y) > 15.2) return 4;
      if (Math.abs(x) > 14.5 || Math.abs(y) > 14.5) return 5;
      return 3;
    });

    // Connecting tan stepping-road segments between nodes
    for (let i = 0; i < nodes.length - 1; i++) {
      const a = proj(nodes[i][0], nodes[i][1], 3.4);
      const b = proj(nodes[i + 1][0], nodes[i + 1][1], 3.4);
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.4));
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        plot(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u + 0.1, 5);
      }
    }

    // Circular stepping stone nodes with tiny mountain / flower / pond / goal marks
    for (let i = 0; i < nodes.length; i++) {
      const [nx, ny] = nodes[i];
      const isGoal = (i === nodes.length - 1);
      topFace(nx - 2.6, nx + 2.6, ny - 2.6, ny + 2.6, 3.4, (x, y) => {
        const d = Math.hypot(x - nx, y - ny);
        if (d > 2.4) return 0;
        if (d > 1.8) return 5;
        return isGoal ? 9 : 4;
      }, 0.2);
      const np = proj(nx, ny, 3.5);
      if (isGoal) { plot(np[0], np[1], np[2] + 0.8, 14); plot(np[0] - 1, np[1], np[2] + 0.8, 11); plot(np[0] + 1, np[1], np[2] + 0.8, 11); }
      else if (i % 4 === 1) { plot(np[0], np[1] - 1, np[2] + 0.8, 7); plot(np[0] - 1, np[1], np[2] + 0.8, 6); plot(np[0] + 1, np[1], np[2] + 0.8, 7); }
      else if (i % 4 === 2) { plot(np[0], np[1], np[2] + 0.8, 9); plot(np[0] - 1, np[1], np[2] + 0.8, 8); plot(np[0] + 1, np[1], np[2] + 0.8, 8); }
      else if (i % 4 === 3) { plot(np[0], np[1], np[2] + 0.8, 13); plot(np[0] - 1, np[1], np[2] + 0.8, 13); }
    }

    // Animated red pawn hopping 2 spaces forward (0->1->2) and back!
    let px = nodes[0][0], py = nodes[0][1], hop = 0;
    if (t >= 4 && t <= 12) {
      const u = (t - 4) / 8;
      px = nodes[0][0] + (nodes[1][0] - nodes[0][0]) * u;
      hop = Math.sin(u * Math.PI) * 8;
    } else if (t > 12 && t <= 16) px = nodes[1][0];
    else if (t > 16 && t <= 24) {
      const u = (t - 16) / 8;
      px = nodes[1][0] + (nodes[2][0] - nodes[1][0]) * u;
      hop = Math.sin(u * Math.PI) * 8;
    } else if (t > 24 && t <= 30) px = nodes[2][0];
    else if (t > 30 && t <= 44) {
      const u = (t - 30) / 14;
      px = nodes[2][0] + (nodes[0][0] - nodes[2][0]) * u;
      hop = Math.sin(u * Math.PI) * 6;
    }
    const sh = proj(px, py, 3.6);
    plot(sh[0], sh[1], sh[2] + 0.6, 2);
    plot(sh[0] - 1, sh[1], sh[2] + 0.6, 2);
    plot(sh[0] + 1, sh[1], sh[2] + 0.6, 2);
    drawPawn(px, py, 4.0 + hop);

    flush();
    return canvas;
  };
})();
return sugorokumap_iso;
},
function(){
const trpgscreen_iso = (() => {
  const S = 82;
  const N = 44;
  const cx = 41, cy = 53;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [22, 18, 36],     // 1 outline
    [24, 34, 72],     // 2 navy deep
    [40, 58, 114],    // 3 navy mid
    [66, 94, 158],    // 4 navy hi
    [186, 134, 28],   // 5 gold deep
    [248, 204, 66],   // 6 gold mid
    [255, 244, 148],  // 7 gold glint
    [118, 138, 168],  // 8 castle shade
    [176, 194, 218],  // 9 castle light
    [48, 134, 236],   // 10 blue die mid
    [146, 216, 255],  // 11 blue die light
    [22, 72, 158],    // 12 blue die deep
    [224, 52, 62],    // 13 red die mid
    [255, 138, 132],  // 14 red die light
    [146, 26, 40],    // 15 red die deep
    [255, 255, 255],  // 16 pure white specular
    [42, 118, 86],    // 17 pine forest hill
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function drawPanel(p0, p1, h, fn) {
    // Solid thick vertical panel (back layer gives crisp 3D edge)
    const samplesU = 56, samplesV = 64;
    for (let j = 0; j <= samplesV; j++) {
      const v = j / samplesV;
      const z = v * h;
      for (let i = 0; i <= samplesU; i++) {
        const u = i / samplesU;
        const x = p0[0] + (p1[0] - p0[0]) * u;
        const y = p0[1] + (p1[1] - p0[1]) * u;
        const c = fn(u, v);
        const sp = proj(x, y, z);
        plot(sp[0], sp[1], sp[2], c);
        if (v > 0.96) {
          const spB = proj(x, y - 2, z);
          plot(spB[0], spB[1], spB[2] - 0.5, 5);
        }
      }
    }
  }
  function drawDie(dx, dy, dz, r, cD, cM, cL, spin) {
    const p = proj(dx, dy, dz);
    for (let dy0 = -Math.ceil(r); dy0 <= Math.ceil(r); dy0++) {
      for (let dx0 = -Math.ceil(r); dx0 <= Math.ceil(r); dx0++) {
        const d = Math.hypot(dx0, dy0);
        if (d > r) continue;
        let c = cM;
        if (d > r * 0.85) c = cD;
        else if (d < r * 0.45) c = cL;
        else {
          const a = ((Math.atan2(dy0, dx0) - spin) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
          c = a < 2.1 ? cL : a < 4.2 ? cM : cD;
        }
        plot(p[0] + dx0, p[1] + dy0, p[2] + (r - d * 0.5) + 4, c);
      }
    }
    plot(p[0] - 1, p[1] - 1, p[2] + r + 5, 16);
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    const sheen = (t / N) * 3.0;
    const h = 34;

    // 3-fold angled TRPG master screen facing squarely toward viewer (wide open readability!)
    // Left angled wing
    drawPanel([-24, 6], [-12, -2], h, (u, v) => {
      if (u < 0.08 || u > 0.92 || v < 0.05 || v > 0.95) return Math.abs(u - sheen) < 0.16 ? 7 : 6;
      if (v < 0.25 && u > 0.22 && u < 0.78) return 17;
      if (Math.abs(u - 0.5) < 0.09 && Math.abs(v - 0.65) < 0.08) return 4;
      if (Math.abs(u - 0.35) < 0.06 && Math.abs(v - 0.45) < 0.05) return 7;
      return 2;
    });

    // Center hero panel with fantasy castle & twin spires
    drawPanel([-12, -2], [8, -12], h, (u, v) => {
      if (u < 0.06 || u > 0.94 || v < 0.05 || v > 0.95) return Math.abs((u + 1) - sheen) < 0.16 ? 7 : 6;
      // Castle keep & twin pointed spires
      if (v > 0.18 && v < 0.55 && u > 0.28 && u < 0.72) {
        if (v > 0.34 && u > 0.32 && u < 0.45) return 9;
        if (v > 0.30 && u > 0.55 && u < 0.68) return 8;
        if (v > 0.20 && v < 0.28 && Math.abs(u - 0.5) < 0.06) return 7;
        return 8;
      }
      if (v >= 0.55 && v < 0.73 && u > 0.30 && u < 0.47 && Math.abs(u - 0.385) < (0.73 - v) * 0.45) return 6;
      if (v >= 0.51 && v < 0.69 && u > 0.53 && u < 0.70 && Math.abs(u - 0.615) < (0.69 - v) * 0.45) return 5;
      // Rolling green forest hills
      if (v < 0.24 + Math.sin(u * 4.5) * 0.07) return 17;
      // Stars & moon glow
      if ((Math.abs(u - 0.20) < 0.04 && Math.abs(v - 0.78) < 0.04) ||
          (Math.abs(u - 0.80) < 0.03 && Math.abs(v - 0.74) < 0.03)) return 7;
      return 3;
    });

    // Right angled wing folded open
    drawPanel([8, -12], [20, -14], h, (u, v) => {
      if (u < 0.08 || u > 0.92 || v < 0.05 || v > 0.95) return Math.abs((u + 2) - sheen) < 0.16 ? 7 : 6;
      if (v < 0.26 && u > 0.20 && u < 0.80) return 17;
      if (Math.abs(u - 0.48) < 0.09 && Math.abs(v - 0.58) < 0.08) return 4;
      if (Math.abs(u - 0.70) < 0.06 && Math.abs(v - 0.76) < 0.05) return 7;
      return 2;
    });

    // Foreground pair of 3D polyhedral dice
    let blueSpin = 0, hop = 0;
    if (t >= 6 && t <= 26) {
      const u = (t - 6) / 20;
      blueSpin = u * Math.PI * 2;
      hop = Math.sin(u * Math.PI) * 7.5;
    }
    drawDie(10, 8, 5, 5.4, 15, 13, 14, 0.25);
    drawDie(-5, 11, 5 + hop, 6.0, 12, 10, 11, blueSpin);

    if (t >= 26 && t <= 31) {
      const sp = proj(-5, 11, 12);
      plot(sp[0], sp[1], sp[2] + 8, 16);
      plot(sp[0] - 2, sp[1], sp[2] + 8, 7);
      plot(sp[0] + 2, sp[1], sp[2] + 8, 7);
    }

    flush();
    return canvas;
  };
})();
return trpgscreen_iso;
},
function(){
const meeplegroup_iso = (() => {
  const S = 82;
  const N = 40;
  const cx = 41, cy = 54;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [28, 20, 38],     // 1 outline
    [164, 24, 38],    // 2 red deep
    [232, 52, 62],    // 3 red mid
    [255, 134, 130],  // 4 red light
    [26, 82, 182],    // 5 blue deep
    [58, 146, 246],   // 6 blue mid
    [146, 214, 255],  // 7 blue light
    [194, 138, 22],   // 8 yellow deep
    [252, 210, 52],   // 9 yellow mid
    [255, 244, 148],  // 10 yellow light
    [26, 134, 68],    // 11 green deep
    [56, 194, 98],    // 12 green mid
    [138, 240, 154],  // 13 green light
    [255, 255, 255],  // 14 white glint
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function topFace(x0, x1, y0, y1, z, c) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx, x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        plot(sx, sy, x + y + z, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, c) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y, z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        plot(sx, sy, x + y + z, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, c) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx), z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        plot(sx, sy, x + y + z, c);
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight) {
    topFace(x0, x1, y0, y1, z1, cTop);
    leftFace(x0, x1, z0, z1, y1, cLeft);
    rightFace(y0, y1, z0, z1, x1, cRight);
  }
  function drawMeeple(mx, my, mz, d, m, l, squash) {
    const s = squash ? 0.86 : 1.0;
    const ty = my - 3.2, by = my + 3.2;
    // Left & right legs
    box(mx - 4.8, ty, mz, mx - 1.0, by, mz + 6.8 * s, l, m, d);
    box(mx + 1.0, ty, mz, mx + 4.8, by, mz + 6.8 * s, l, m, d);
    // Torso
    box(mx - 3.6, ty, mz + 6.4 * s, mx + 3.6, by, mz + 13.0 * s, l, m, d);
    // Outstretched arms
    box(mx - 5.6, ty, mz + 10.6 * s, mx + 5.6, by, mz + 15.6 * s, l, m, d);
    // Plump rounded head cube
    box(mx - 3.2, ty, mz + 15.6 * s, mx + 3.2, by, mz + 21.4 * s, l, m, d);
    const gl = proj(mx - 1.8, by + 0.2, mz + 19.8 * s);
    plot(gl[0], gl[1], gl[2] + 1, 14);
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  const pawns = [
    { x: -19.5, d: 2, m: 3, l: 4, start: 2 },
    { x: -6.5, d: 5, m: 6, l: 7, start: 9 },
    { x: 6.5, d: 8, m: 9, l: 10, start: 16 },
    { x: 19.5, d: 11, m: 12, l: 13, start: 23 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    for (const p of pawns) {
      const dt = t - p.start;
      let hop = 0, squash = false;
      if (dt >= 0 && dt <= 10) hop = Math.sin((dt / 10) * Math.PI) * 14;
      else if (dt === 11 || dt === 12) squash = true;
      drawMeeple(p.x, 0, hop, p.d, p.m, p.l, squash);
    }

    flush();
    return canvas;
  };
})();
return meeplegroup_iso;
}
]);
