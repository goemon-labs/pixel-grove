window.pixelBatch("3601-iso",[
function(){
const plasticmodelkit_iso = (() => {
  // プラモデルのランナー（iso） 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[30,22,44],
    [24,62,138],[46,114,218],[96,174,248],[194,232,255],
    [136,26,48],[220,48,68],[255,114,116],[255,204,202],
    [146,158,186],[206,216,236],[242,246,255],[255,255,255],
    [172,118,22],[250,198,46],[255,240,148],
    [54,64,92],[98,112,148],[154,172,204]
  ];
  const srcW = 54, srcH = 50;
  const src = new Uint8Array(srcW * srcH);
  const hgt = new Uint8Array(srcW * srcH);
  const isPart = new Uint8Array(srcW * srcH);

  const sset = (x, y, c, h = 3) => {
    if (x >= 0 && x < srcW && y >= 0 && y < srcH) {
      const i = y * srcW + x;
      src[i] = c;
      hgt[i] = h;
    }
  };
  const srect = (x0, y0, w, h, c, d = 3) => {
    for (let y = y0; y < y0 + h; y++)
      for (let x = x0; x < x0 + w; x++) sset(x, y, c, d);
  };
  const sbox = (x0, y0, w, h, hi, mid, lo, d = 5) => {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        let c = mid;
        if (y === y0 || x === x0) c = hi;
        else if (y === y0 + h - 1 || x === x0 + w - 1) c = lo;
        sset(x, y, c, d);
      }
    }
  };
  const scirc = (cx, cy, r, hi, mid, lo, d = 5) => {
    for (let y = cy - r; y <= cy + r; y++)
      for (let x = cx - r; x <= cx + r; x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r + 0.3) {
          sset(x, y, (dx + dy < -r * 0.35) ? hi : (dx + dy > r * 0.55) ? lo : mid, d);
        }
      }
  };

  // Outer blue runner frame
  for (let y = 0; y < srcH; y++) {
    for (let x = 0; x < srcW; x++) {
      if ((x < 2 || x > srcW - 3) && (y < 2 || y > srcH - 3)) continue;
      if (x < 4 || x >= srcW - 4 || y < 4 || y >= srcH - 4) {
        let c = 3;
        if (x === 0 || y === 0 || x === srcW - 4 || y === srcH - 4) c = 4;
        if (x === 1 && y === 1) c = 5;
        if (x === 3 || y === 3 || x === srcW - 1 || y === srcH - 1) c = 2;
        sset(x, y, c, 4);
      }
    }
  }
  // Crossbars
  srect(4, 22, srcW - 8, 3, 3, 4);
  srect(4, 22, srcW - 8, 1, 4, 4);
  srect(4, 24, srcW - 8, 1, 2, 4);
  srect(25, 4, 3, srcH - 8, 3, 4);
  srect(25, 4, 1, srcH - 8, 4, 4);
  srect(27, 4, 1, srcH - 8, 2, 4);

  // Gates
  srect(13, 4, 2, 4, 3, 2); srect(21, 12, 4, 2, 3, 2); srect(4, 12, 5, 2, 3, 2); srect(13, 19, 2, 3, 3, 2);
  srect(38, 4, 2, 4, 3, 2); srect(28, 13, 4, 2, 3, 2); srect(46, 13, 4, 2, 3, 2); srect(38, 19, 2, 3, 3, 2);
  srect(4, 32, 4, 2, 3, 2); srect(14, 25, 2, 3, 3, 2); srect(14, 39, 2, 2, 3, 2); srect(21, 32, 4, 2, 3, 2);
  srect(10, 40, 2, 6, 3, 2); srect(18, 40, 2, 6, 3, 2);
  srect(28, 33, 3, 2, 3, 2); srect(41, 25, 2, 4, 3, 2); srect(41, 42, 2, 4, 3, 2); srect(35, 39, 2, 7, 3, 2); srect(46, 35, 4, 2, 3, 2);

  // Top-left: White robot head with yellow V-fin & blue eyes
  sbox(8, 7, 13, 12, 13, 12, 10, 6);
  srect(11, 5, 7, 3, 12, 6);
  srect(12, 5, 5, 1, 13, 6);
  srect(14, 6, 2, 3, 7, 7);
  srect(13, 8, 4, 2, 15, 7);
  srect(9, 6, 4, 2, 15, 7);
  srect(17, 6, 4, 2, 15, 7);
  srect(9, 6, 2, 1, 16, 7);
  srect(19, 6, 2, 1, 16, 7);
  srect(10, 11, 9, 3, 17, 6);
  srect(11, 12, 3, 1, 4, 6);
  srect(15, 12, 3, 1, 4, 6);
  srect(13, 16, 3, 2, 11, 6);
  srect(14, 18, 2, 1, 7, 6);

  // Top-right: Red chest armor
  sbox(31, 7, 15, 12, 8, 7, 6, 6);
  srect(36, 7, 5, 12, 3, 6);
  srect(37, 8, 3, 10, 4, 6);
  srect(38, 11, 2, 4, 15, 7);
  srect(37, 17, 3, 2, 17, 6);
  sbox(33, 11, 3, 5, 16, 15, 14, 7);
  sbox(41, 11, 3, 5, 16, 15, 14, 7);
  srect(33, 5, 3, 2, 12, 5);
  srect(41, 5, 3, 2, 12, 5);

  // Bottom-left: Two white armor plates + two red foot blocks
  sbox(7, 28, 7, 10, 13, 12, 10, 6);
  srect(8, 30, 5, 2, 11, 6);
  srect(9, 33, 3, 3, 18, 6);
  sbox(16, 28, 7, 10, 13, 12, 10, 6);
  srect(17, 30, 5, 2, 11, 6);
  srect(18, 33, 3, 3, 18, 6);
  sbox(7, 40, 7, 6, 8, 7, 6, 5);
  srect(8, 41, 5, 1, 9, 5);
  sbox(16, 40, 7, 6, 8, 7, 6, 5);
  srect(17, 41, 5, 1, 9, 5);

  // Bottom-right: Red shield with white cross + gray joint rings
  sbox(31, 28, 9, 14, 8, 7, 6, 6);
  srect(32, 29, 7, 2, 9, 6);
  srect(32, 31, 7, 9, 7, 6);
  srect(34, 32, 3, 7, 12, 7);
  srect(33, 34, 5, 2, 12, 7);
  srect(35, 33, 1, 5, 13, 7);
  scirc(44, 32, 3, 19, 18, 17, 5);
  sset(44, 32, 17, 4);
  scirc(44, 41, 3, 19, 18, 17, 5);
  sset(44, 41, 17, 4);

  for (let i = 0; i < srcW * srcH; i++) {
    const c = src[i];
    if (c >= 6 && c <= 16) isPart[i] = 1;
  }

  const shadeSide = c => {
    if (c === 3 || c === 4 || c === 5) return 2;
    if (c === 7 || c === 8 || c === 9) return 6;
    if (c === 11 || c === 12 || c === 13) return 10;
    if (c === 15 || c === 16) return 14;
    if (c === 18 || c === 19) return 17;
    return c;
  };
  const shadeTop = c => {
    if (c === 3 || c === 2) return 4;
    if (c === 7 || c === 6) return 8;
    if (c === 11 || c === 12) return 13;
    if (c === 15 || c === 14) return 16;
    if (c === 18 || c === 17) return 19;
    return c;
  };

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const tilt = Math.sin(u * Math.PI * 2) * 0.08;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const sheenPos = Math.sin(u * Math.PI * 2) * 34;

    grid.fill(0);
    zbuf.fill(-9999);

    const cx = 39.5, cy = 41.5;
    // Standing 2:1 isometric plate tilted gently back in 3D space
    for (let v = 0; v < srcH; v++) {
      for (let hh = 0; hh < srcW; hh++) {
        const si = v * srcW + hh;
        const baseC = src[si];
        if (!baseC) continue;
        const depth = hgt[si];
        const rx = hh - (srcW - 1) * 0.5;
        const rz = (srcH - 1) * 0.5 - v;
        // Slight roll tilt around Y axis
        const x0 = rx * ct - rz * st;
        const z0 = rx * st + rz * ct;

        // Sheen across glossy plastic parts
        let cFront = baseC;
        if (isPart[si]) {
          const d = Math.abs((hh + v * 0.9 - 48) - sheenPos);
          if (d < 3.4) cFront = 13;
          else if (d < 5.6 && (baseC === 7 || baseC === 8)) cFront = 9;
          else if (d < 5.6 && (baseC === 11 || baseC === 12)) cFront = 13;
        }
        const cSide = shadeSide(baseC);
        const cTop = shadeTop(baseC);

        // Extrude from back (w=0) to front face (w=depth) in 2:1 iso
        for (let w = 0; w <= depth; w += 0.5) {
          const wy = w;
          const sx = Math.round(cx + x0 * 0.80 + wy * 0.62);
          const sy = Math.round(cy + x0 * 0.36 - z0 * 0.84 - wy * 0.31);
          if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) continue;
          const zVal = wy * 1.4 - x0 * 0.35 + z0 * 0.05;
          const gi = sy * S + sx;
          if (zVal < zbuf[gi]) continue;
          zbuf[gi] = zVal;
          let col = cFront;
          if (w < depth - 0.5) {
            col = (v === 0 || (v > 0 && !src[(v - 1) * srcW + hh])) ? cTop : cSide;
          }
          grid[gi] = col;
        }
        // Cast bottom/right thickness lip for clear 3D readability
        const bx = Math.round(cx + x0 * 0.80 + depth * 0.62);
        const by = Math.round(cy + x0 * 0.36 - z0 * 0.84 - depth * 0.31);
        // Connect front face cleanly without gaps
        for (let oy = 0; oy <= 1; oy++) {
          for (let ox = 0; ox <= 1; ox++) {
            const px = bx + ox, py = by + oy;
            if (px >= 2 && px < S - 2 && py >= 2 && py < S - 2) {
              const gi = py * S + px;
              const zVal = depth * 1.4 - x0 * 0.35 + z0 * 0.05 - 0.02;
              if (zVal > zbuf[gi]) {
                zbuf[gi] = zVal;
                grid[gi] = cFront;
              }
            }
          }
        }
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plasticmodelkit_iso;
},
function(){
const dollhouse_iso = (() => {
  // ミニチュアドールハウス（iso） 12fps・48コマ
  const S = 82, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[34,20,38],
    [130,28,36],[196,46,52],[238,88,80],[255,152,132],
    [146,118,96],[208,184,152],[242,228,198],[255,248,232],
    [82,46,32],[136,80,46],[186,124,72],[226,176,116],
    [60,118,162],[118,186,232],[204,238,255],
    [194,106,30],[250,178,52],[255,228,128],[255,250,204],
    [64,126,76],[112,182,110],
    [186,78,126],[238,136,176],
    [112,96,124],[164,148,176]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 41, oy = 60, sc = 0.83;
  // +X goes down-right, +Y goes down-left, +Z goes up
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y) * sc);
    const sy = Math.round(oy + (X + Y) * 0.5 * sc - Z * sc);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.02;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };
  const box = (x0, x1, y0, y1, z0, z1, cTop, cLeft, cRight) => {
    // Top face (+Z)
    for (let x = x0; x <= x1; x += 0.5)
      for (let y = y0; y <= y1; y += 0.5) put3(x, y, z1, cTop);
    // Front-left face (+Y)
    for (let x = x0; x <= x1; x += 0.5)
      for (let z = z0; z <= z1; z += 0.5) put3(x, y1, z, cLeft);
    // Front-right face (+X)
    for (let y = y0; y <= y1; y += 0.5)
      for (let z = z0; z <= z1; z += 0.5) put3(x1, y, z, cRight);
  };
  const backWallX = (x, y0, y1, z0, z1, fn) => {
    for (let y = y0; y <= y1; y += 0.5)
      for (let z = z0; z <= z1; z += 0.5) put3(x, y, z, fn(y, z));
  };
  const backWallY = (y, x0, x1, z0, z1, fn) => {
    for (let x = x0; x <= x1; x += 0.5)
      for (let z = z0; z <= z1; z += 0.5) put3(x, y, z, fn(x, z));
  };
  const floorZ = (z, x0, x1, y0, y1, fn) => {
    for (let x = x0; x <= x1; x += 0.5)
      for (let y = y0; y <= y1; y += 0.5) put3(x, y, z, fn(x, y));
  };
  const sphere = (cx, cy, cz, r, cHi, cMid, cLo) => {
    for (let dz = -r; dz <= r; dz += 0.5)
      for (let dy = -r; dy <= r; dy += 0.5)
        for (let dx = -r; dx <= r; dx += 0.5) {
          const d = dx * dx + dy * dy + dz * dz;
          if (d > r * r) continue;
          const col = dz - dx * 0.4 + dy * 0.2 > r * 0.35 ? cHi : dz < -r * 0.35 ? cLo : cMid;
          put3(cx + dx, cy + dy, cz + dz, col);
        }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const wave = Math.sin((t / N) * Math.PI * 2) * 0.5 + 0.5;
    const glow = wave > 0.72 ? 3 : wave > 0.48 ? 2 : wave > 0.28 ? 1 : 0;

    grid.fill(0);
    zbuf.fill(-9999);

    // Base plinth: X in [-18..18], Y in [-12..12]
    box(-19, 19, -13, 13, 0, 2, 13, 11, 10);

    // Outer shell: cutaway open on +Y front-left side so all 4 rooms show inside!
    // Back wall (y = -12)
    box(-18, 18, -12, -10.5, 2, 34, 13, 9, 10);
    // Thin left framing pillar so bedroom & living stay wide open!
    box(-18, -16.5, -12, -5.0, 2, 34, 13, 12, 11);
    // Right closed exterior wall (x = 16.5..18)
    box(16.5, 18, -12, 12, 2, 34, 13, 12, 7);
    // Exterior right wall gable triangle + glass opening
    for (let z = 34; z <= 48; z += 0.5) {
      const half = 12 * (1 - (z - 34) / 14);
      for (let y = -half; y <= half; y += 0.5) {
        put3(18, y, z, z > 46 ? 6 : 8);
      }
      put3(18, -half, z, 10);
      put3(18, half, z, 11);
    }
    // Exterior round attic opening on right gable
    for (let dy = -3; dy <= 3; dy += 0.5) {
      for (let dz = -3; dz <= 3; dz += 0.5) {
        const d = dy * dy + dz * dz;
        if (d > 9) continue;
        put3(18.1, dy, 40 + dz, d > 5.5 ? 10 : (Math.abs(dy) < 0.6 || Math.abs(dz) < 0.6) ? 13 : (dz > 0 && dy < 0) ? 16 : 15);
      }
    }
    // Exterior right wall small glass opening
    for (let y = -3; y <= 3; y += 0.5) {
      for (let z = 11; z <= 18; z += 0.5) {
        put3(18.1, y, z, (y === -3 || y === 3 || z === 11 || z === 18) ? 10 : (Math.abs(y) < 0.5 || z === 14.5) ? 13 : (y < 0 && z > 15) ? 16 : 15);
      }
    }

    // Interior floors & divider
    // Ground floor (z = 2)
    floorZ(2.2, -16.5, 0, -10.5, 11.5, () => 12);
    floorZ(2.2, 0, 16.5, -10.5, 11.5, (x, y) => (((Math.floor(x / 3) + Math.floor(y / 3)) & 1) ? 8 : 6));
    // 2nd floor slab (z = 17..18.5)
    box(-16.5, 16.5, -10.5, 11.5, 16.5, 18.2, 12, 13, 10);
    // Floor tile in 2nd floor right lamp room (lit by warm lamp!)
    floorZ(18.3, 0, 16.5, -10.5, 11.5, () => glow >= 2 ? 19 : glow === 1 ? 13 : 12);
    // Center vertical divider wall recessed slightly so upper-right lamp room & kitchen stay clearly open!
    box(-0.7, 0.7, -10.5, 4.5, 2, 34, 13, 12, 10);

    // Interior back walls (y = -10.2)
    // Upper-left bedroom wall + glass opening
    backWallY(-10.2, -16.5, -0.8, 18.2, 33.5, (x, z) => {
      if (x >= -12 && x <= -5 && z >= 23 && z <= 30) {
        if (x === -12 || x === -5 || z === 23 || z === 30) return 10;
        if (Math.abs(x + 8.5) < 0.6 || Math.abs(z - 26.5) < 0.6) return 13;
        return z > 27 && x < -9 ? 16 : 15;
      }
      return z > 31 ? 7 : 8;
    });
    // Lower-left living wall + glass opening
    backWallY(-10.2, -16.5, -0.8, 2.2, 16.5, (x, z) => {
      if (x >= -12 && x <= -5 && z >= 7 && z <= 13.5) {
        if (x === -12 || x === -5 || z === 7 || z === 13.5) return 10;
        if (Math.abs(x + 8.5) < 0.6 || Math.abs(z - 10) < 0.6) return 13;
        return z > 10 && x < -9 ? 16 : 15;
      }
      return z > 14 ? 7 : 8;
    });
    // Lower-right kitchen wall + glass opening
    backWallY(-10.2, 0.8, 16.5, 2.2, 16.5, (x, z) => {
      if (x >= 7 && x <= 13 && z >= 7 && z <= 13.5) {
        if (x === 7 || x === 13 || z === 7 || z === 13.5) return 10;
        if (Math.abs(x - 10) < 0.6 || Math.abs(z - 10) < 0.6) return 13;
        return z > 10 && x < 10 ? 16 : 15;
      }
      return z > 14 ? 7 : 9;
    });
    // Upper-right lamp room walls (glowing warm yellow when lamp is on!)
    const wallBase = glow >= 2 ? 19 : glow === 1 ? 9 : 7;
    const wallHi = 20;
    const wallSide = glow === 3 ? 19 : glow === 2 ? 18 : glow === 1 ? 8 : 6;
    backWallY(-10.2, 0.8, 16.5, 18.2, 33.5, (x, z) => {
      const d = Math.hypot(x - 8.5, z - 27.5);
      if (glow >= 2 && d < (glow === 3 ? 5.2 : 3.6)) return wallHi;
      if (glow >= 2 && d < (glow === 3 ? 9.0 : 6.4)) return 19;
      return z > 31 ? wallSide : wallBase;
    });
    // Right interior side wall (x = 16.2)
    backWallX(16.2, -10.2, 11.5, 18.2, 33.5, (y, z) => {
      if (glow >= 2 && Math.hypot(y - 0, z - 27.5) < 6.5) return 19;
      return wallSide;
    });
    // Inner divider right side (x = 0.9)
    backWallX(0.9, -10.2, 11.5, 18.2, 33.5, (y, z) => z > 31 ? wallSide : wallBase);

    // Room furniture (3D isometric boxes!)
    // Upper-left bedroom: pink bed + white pillow
    box(-10, -2, -8, 1, 18.3, 22.0, 24, 23, 11);
    box(-4, -2, -8, -3, 18.3, 24.5, 9, 8, 7);
    box(-10, -7, -7, -3, 22.0, 23.4, 9, 8, 7);
    // Upper-right lamp room: bookshelf + green armchair + hanging lamp
    box(2, 5.5, -9, -5, 18.3, 29, 13, 11, 10);
    box(2.5, 5, -5.2, -4.6, 25, 27, 21, 22, 21);
    box(2.5, 5, -5.2, -4.6, 21.5, 23.5, 3, 4, 2);
    box(10.5, 15, -7, -2, 18.3, 22.5, 22, 21, 21);
    box(10.5, 15, -8, -6, 18.3, 26, 22, 21, 21);
    // Hanging round lamp cord & glowing bulb clearly visible near open front!
    for (let z = 29; z <= 33.5; z += 0.5) put3(9.0, 2.0, z, 1);
    sphere(9.0, 2.0, 27.2, 2.8, glow >= 2 ? 20 : 9, glow === 3 ? 20 : glow >= 1 ? 19 : 26, glow >= 1 ? 18 : 25);

    // Lower-left living room: pink sofa + wooden mini table
    box(-14, -5, -8, -2, 2.3, 6.2, 24, 23, 23);
    box(-14, -5, -9, -7, 2.3, 9.5, 24, 23, 23);
    box(-9, -4, 2, 7, 2.3, 5.5, 13, 11, 10);

    // Lower-right kitchen: counter & cabinet
    box(2, 11, -9, -3.5, 2.3, 7.2, 9, 12, 10);
    box(5.5, 8.5, -7.5, -4.5, 7.2, 8.0, 15, 14, 14);
    box(11.5, 15.2, 0, 5, 2.3, 6.5, 13, 11, 10);

    // Front wooden eaves lip across open cutaway
    box(-19, 19, 11.2, 12.6, 33.2, 34.8, 4, 2, 2);

    // Red shingled pitched roof spanning X in [-20..20], sloping down toward -Y and +Y
    for (let z = 34; z <= 49.5; z += 0.5) {
      const f = (z - 34) / 15.5;
      const yEdge = 13.5 * (1 - f);
      for (let x = -20; x <= 20; x += 0.5) {
        const band = Math.floor(z * 0.4);
        const shift = (band & 1) * 3;
        const seam = ((Math.floor(x + shift) % 6) === 0);
        const rowEdge = (z % 2.5) < 0.55;
        const cBack = rowEdge ? 2 : seam ? 2 : (z > 47 ? 5 : 4);
        const cFront = rowEdge ? 2 : seam ? 2 : (x < -17 ? 5 : z > 47 ? 4 : 3);
        put3(x, -yEdge, z, cBack);
        put3(x, yEdge, z, cFront);
      }
    }
    // Roof ridge beam
    box(-20, 20, -1, 1, 48.8, 50.2, 5, 4, 2);

    // Red brick chimney on back-right roof slope
    box(7, 13, -9, -4, 41, 52, 4, 3, 2);
    box(6.2, 13.8, -9.8, -3.2, 51, 52.8, 5, 4, 2);

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dollhouse_iso;
},
function(){
const mini4wd_iso = (() => {
  // 四駆レーシングトイ（iso） 12fps・24コマ
  const S = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[24,20,38],
    [18,54,138],[34,110,224],[78,174,255],[188,236,255],
    [176,120,16],[244,190,34],[255,228,96],[255,250,192],
    [40,44,64],[74,80,108],[122,134,164],[206,220,242],[255,255,255],
    [176,30,44],[240,60,64],[255,148,142],
    [22,148,164],[78,220,232]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 46, sc = 0.80;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y) * sc);
    const sy = Math.round(oy + (X + Y) * 0.5 * sc - Z * sc);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.03;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };
  const wheelY = (cx, y0, y1, cz, r, spin) => {
    for (let y = y0; y <= y1; y += 0.9) {
      const side = Math.abs(y - y1) < 0.95 || Math.abs(y - y0) < 0.95;
      for (let dz = -r; dz <= r; dz += 0.75) {
        for (let dx = -r; dx <= r; dx += 0.75) {
          const d = Math.hypot(dx, dz);
          if (d > r + 0.15) continue;
          if (!side && d < r - 1.2) continue;
          const ang = Math.atan2(dz, dx) + spin;
          let c = 7;
          if (!side) {
            const tr = Math.sin(ang * 8) > 0.2;
            c = dz > 2 ? (tr ? 9 : 8) : dz < -2 ? 6 : (tr ? 8 : 7);
          } else {
            const dn = d / r;
            if (dn > 0.72) {
              const tr = Math.sin(ang * 8) > 0.2;
              c = dz > 2 ? (tr ? 9 : 8) : dz < -2 ? 6 : (tr ? 8 : 7);
            } else if (dn > 0.56) c = 1;
            else if (dn > 0.24) c = Math.abs(Math.sin(ang * 2.5)) < 0.35 ? 13 : 10;
            else c = dn < 0.12 ? 14 : 12;
          }
          put3(cx + dx, y, cz + dz, c);
        }
      }
    }
  };
  const rollerZ = (cx, cy, z0, z1, r, phase) => {
    for (let z = z0; z <= z1; z += 0.85) {
      for (let dy = -r; dy <= r; dy += 0.75) {
        for (let dx = -r; dx <= r; dx += 0.75) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const ang = Math.atan2(dy, dx) + phase;
          const c = z >= z1 - 0.85 ? (d < 1.2 ? 14 : d < 2.2 ? 12 : Math.sin(ang * 3) > 0 ? 19 : 18) : (Math.sin(ang * 3) > 0 ? 19 : 18);
          put3(cx + dx, cy + dy, z, c);
        }
      }
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const spin = u * Math.PI * 6;
    const by = Math.round(Math.sin(u * Math.PI * 8) * 1.2);
    const wy = Math.round(Math.sin(u * Math.PI * 8 - 0.5) * 0.6);

    grid.fill(0);
    zbuf.fill(-9999);

    wheelY(-14, -14.5, -10.5, 6 + wy, 6.6, spin);
    wheelY(12, -14.5, -10.5, 6 + wy, 6.6, spin);
    wheelY(-14, 10.5, 14.5, 6 + wy, 6.6, spin);
    wheelY(12, 10.5, 14.5, 6 + wy, 6.6, spin);

    for (let x = -23; x <= 24; x += 0.8) {
      const halfW = (x < -17 || x > 18) ? 14 : 11;
      for (let y = -halfW; y <= halfW; y += 0.8) {
        put3(x, y, 6.2 + by, 12);
        if (Math.abs(y) > halfW - 1.2 || x > 22.8 || x < -21.8) {
          for (let z = 3; z <= 6; z += 1.0) put3(x, y, z + by, z < 4 ? 10 : 11);
        }
      }
    }

    rollerZ(-23, -14.5, 5 + by, 7.5 + by, 3.6, -spin * 1.5);
    rollerZ(-23, 14.5, 5 + by, 7.5 + by, 3.6, -spin * 1.5);
    rollerZ(24, -14.5, 5 + by, 7.5 + by, 3.6, spin * 1.5);
    rollerZ(24, 14.5, 5 + by, 7.5 + by, 3.6, spin * 1.5);

    for (let x = -20; x <= 22; x += 0.7) {
      let zTop;
      if (x < -8) zTop = 15.5;
      else if (x < 0) zTop = 16.5 - (x + 8) * 0.05;
      else if (x < 9) zTop = 16.0 - x * 0.65;
      else if (x < 17) zTop = 10.2 - (x - 9) * 0.25;
      else zTop = 8.2 - (x - 17) * 0.45;
      const halfW = x > 14 ? 9.5 - (x - 14) * 0.55 : x < -14 ? 9.5 - (-14 - x) * 0.25 : 9.8;
      for (let y = -halfW; y <= halfW; y += 0.7) {
        const crown = (1 - (y / halfW) * (y / halfW)) * 2.2;
        const zMax = zTop + crown;
        // Top cowl face
        let ct = (y < -2 && x > -2 && x < 16) ? 5 : 4;
        if (x >= -9 && x <= 4 && Math.abs(y) < 6.4 && zMax >= 12) ct = (x < -3 && y < 0) ? 13 : x < 0 ? 11 : 10;
        if (x > 4 && x < 19 && Math.abs(y) < 1.6) ct = 14;
        if (x > 6 && x < 18 && Math.abs(Math.abs(y) - 2.3) < 0.7) ct = 16;
        put3(x, y, zMax + by, ct);
        // Right/front/left sides
        if (Math.abs(y) >= halfW - 0.9 || x >= 21.1) {
          for (let z = 6.5; z <= zMax; z += 0.75) {
            let cs = x >= 21.1 ? 2 : 3;
            if (y >= halfW - 0.9) {
              const sZ = 9.0 + (-x + 12) * 0.12;
              if (Math.abs(z - sZ) < 1.0 && x > -13 && x < 16) cs = 14;
              else if (Math.abs(z - (sZ - 1.6)) < 0.7 && x > -11 && x < 13) cs = 16;
              else if (z < 7.8) cs = 2;
            }
            if (x >= 18 && Math.abs(y) > 3.2 && Math.abs(y) < 6.5 && z >= 6.5 && z <= 8.6) cs = z > 7.8 ? 14 : 9;
            put3(x, y, z + by, cs);
          }
        }
      }
    }

    for (let z = 14; z <= 22; z += 0.7) {
      const xs = (z - 14) * 0.35;
      for (const y of [-6.5, 6.5])
        for (let x = -18 - xs; x <= -15 - xs; x += 0.7) put3(x, y, z + by, y > 0 ? 3 : 2);
    }
    for (let x = -23; x <= -15; x += 0.7) {
      for (let y = -11.5; y <= 11.5; y += 0.7) {
        put3(x, y, 23.0 + by, Math.abs(y) < 2 ? 14 : y < -2 ? 5 : 4);
        if (y > 10.7 || x > -15.8) {
          put3(x, y, 22.0 + by, 2);
          put3(x, y, 21.4 + by, 2);
        }
      }
    }
    for (let x = -24; x <= -14; x += 0.7) {
      for (let z = 19.5; z <= 24.5; z += 0.7) {
        put3(x, -12, z + by, z > 23 ? 17 : 15);
        put3(x, 12, z + by, z > 23 ? 17 : z < 21 ? 15 : 16);
      }
    }

    if (t % 2 === 0) {
      for (let i = 0; i < 4; i++) { put3(-27 - i, -6, 13 + by, 5); put3(-28 - i, 7, 11 + by, 19); }
    } else {
      for (let i = 0; i < 4; i++) { put3(-26 - i, 5, 16 + by, 14); put3(-29 - i, -3, 9 + by, 5); }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mini4wd_iso;
},
function(){
const rchelicopter_iso = (() => {
  // ラジコンヘリコプター（iso） 12fps・36コマ
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[24,20,38],
    [136,24,42],[216,42,56],[255,102,98],[255,190,182],
    [152,164,192],[214,224,242],[248,252,255],[255,255,255],
    [28,58,108],[56,122,196],[124,200,250],[214,242,255],
    [42,46,66],[82,92,124],[138,154,186],
    [194,132,20],[252,212,72]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 42, oy = 46;
  // +X = nose forward (down-right), +Y = left side (down-left), +Z = up
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y));
    const sy = Math.round(oy + (X + Y) * 0.5 - Z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.03;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };
  const blade = (cx, cy, cz, len, ang, tipC, hiC) => {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let s = -len; s <= len; s += 0.5) {
      const bx = cx + ca * s, by = cy + sa * s;
      for (let w = -1.2; w <= 1.2; w += 0.6) {
        const x = bx - sa * w, y = by + ca * w;
        const c = Math.abs(s) > len - 3.2 ? tipC : (w < 0 ? hiC : 14);
        put3(x, y, cz, c);
      }
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const hz = Math.round(Math.sin(u * Math.PI * 2) * 3.2);

    grid.fill(0);
    zbuf.fill(-9999);

    // Pair of dark landing skids (Y = -7.5 and +7.5)
    for (const sy of [-7.2, 7.2]) {
      for (let x = -8; x <= 14; x += 0.5) {
        const tipUp = x > 11 ? (x - 11) * 0.9 : 0;
        put3(x, sy, -10.5 + tipUp + hz, 15);
        put3(x, sy, -11.5 + tipUp + hz, 14);
      }
      for (const sx of [-3, 7]) {
        for (let z = -10.5; z <= -4; z += 0.5) {
          put3(sx, sy * (1 - (z + 10.5) / 16), z + hz, 14);
          put3(sx + 0.6, sy * (1 - (z + 10.5) / 16), z + hz, 15);
        }
      }
    }

    // Tail boom extending back (-X)
    for (let x = -27; x <= -6; x += 0.5) {
      const r = x < -20 ? 1.5 : x < -13 ? 2.2 : 3.0;
      const isBand = x >= -19 && x <= -15;
      for (let a = 0; a < Math.PI * 2; a += 0.35) {
        const y = Math.cos(a) * r, z = Math.sin(a) * r + 2;
        let c = isBand ? (z > 2 ? 4 : z < 0.5 ? 2 : 3) : (x < -19 ? (z > 2.2 ? 16 : 14) : (z > 3 ? 8 : z < 0.5 ? 6 : 7));
        put3(x, y, z + hz, c);
      }
    }
    // Red vertical tail fin
    for (let x = -29; x <= -23; x += 0.5) {
      for (let z = -2; z <= 9; z += 0.5) {
        if (x > -24 - (z + 2) * 0.45 && z > 2) continue;
        put3(x, 0, z + hz, z > 6 ? 4 : z < 0 ? 2 : 3);
        put3(x, 0.7, z + hz, z > 6 ? 4 : 3);
      }
    }
    // Spinning tail rotor (side face +Y)
    const tp = t % 4;
    const tang = tp * Math.PI * 0.25;
    for (let s = -4.5; s <= 4.5; s += 0.5) {
      put3(-27.5 + Math.cos(tang) * s, 2.2, 2.5 + Math.sin(tang) * s + hz, Math.abs(s) > 3.2 ? 18 : 8);
    }
    put3(-27.5, 2.3, 2.5 + hz, 18);

    // Red & white streamlined teardrop fuselage
    for (let x = -11; x <= 16; x += 0.5) {
      const rx = x < 0 ? 11.5 : 16.5;
      for (let y = -8.5; y <= 8.5; y += 0.5) {
        for (let z = -7.5; z <= 9.5; z += 0.5) {
          const ry = 7.6, rz = z < 0 ? 7.0 : 8.5;
          const d = (x * x) / (rx * rx) + (y * y) / (ry * ry) + (z * z) / (rz * rz);
          if (d > 1.0 || d < 0.72) continue;
          let c = 3;
          const whiteLine = -1.2 + x * 0.14;
          if (z < whiteLine) {
            c = z < -4.5 ? 6 : z < -2 ? 7 : 8;
          } else if (z > 5.5 && x < 4) {
            c = 4;
          } else if (x > 10 && z < 1) {
            c = 2;
          }
          // Red chevron stripe
          if (x > -5 && x < 0 && z > -3 && z < 5) c = 3;
          // Glossy dark blue canopy bubble on nose
          if (x >= 2 && z >= -1.5 && ((x - 4) * (x - 4)) / 145 + (y * y) / 44 + ((z - 2) * (z - 2)) / 36 < 0.92) {
            c = z > 4 ? 12 : y > 3 ? 10 : 11;
            if (x > 6 && x < 10 && z > 2.5 && z < 5.5 && y < 3) c = 13;
          }
          // Highlight gleam
          if (z > 6.8 && x > -5 && x < 1 && y < 0) c = 5;
          put3(x, y, z + hz, c);
        }
      }
    }
    // Side intake vent
    for (let x = -2; x <= 2; x += 0.5)
      for (let z = 1; z <= 3.5; z += 0.5) put3(x, 7.6, z + hz, (x === 0) ? 16 : 14);

    // Coaxial rotor mast shaft
    for (let z = 7; z <= 22; z += 0.5) {
      for (let dx = -1.2; dx <= 1.2; dx += 0.6)
        for (let dy = -1.2; dy <= 1.2; dy += 0.6) put3(dx, dy, z + hz, dx < 0 ? 16 : 14);
    }
    // Swashplate collar
    for (let a = 0; a < Math.PI * 2; a += 0.35) {
      put3(Math.cos(a) * 3.0, Math.sin(a) * 3.0, 14 + hz, 15);
      put3(Math.cos(a) * 3.0, Math.sin(a) * 3.0, 15 + hz, 16);
    }

    // Counter-rotating upper & lower coaxial rotor blades in true 3D iso!
    const a1 = u * Math.PI * 10;
    const a2 = -u * Math.PI * 10 + 0.8;
    blade(0, 0, 17 + hz, 23, a2, 3, 15);
    blade(0, 0, 21.5 + hz, 24, a1, 18, 16);
    // Faint motion blur arc on blade tips
    for (let s = 0; s < 5; s++) {
      const ba = a1 - 0.14 * (s + 1);
      put3(Math.cos(ba) * 22, Math.sin(ba) * 22, 21.5 + hz, s < 2 ? 13 : 9);
      put3(-Math.cos(ba) * 22, -Math.sin(ba) * 22, 21.5 + hz, s < 2 ? 13 : 9);
    }
    // Red rotor dome cap
    for (let z = 22; z <= 24; z += 0.5)
      for (let dx = -1.8; dx <= 1.8; dx += 0.6)
        for (let dy = -1.8; dy <= 1.8; dy += 0.6)
          if (dx * dx + dy * dy <= 3.2) put3(dx, dy, z + hz, z > 23 ? 5 : 3);

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rchelicopter_iso;
},
function(){
const rcboat_iso = (() => {
  // ラジコンボート（iso） 12fps・36コマ
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[24,20,38],
    [164,108,16],[228,170,24],[255,216,52],[255,246,158],
    [32,34,48],[58,62,84],[96,104,132],[146,158,186],
    [140,152,180],[200,214,236],[244,248,255],[255,255,255],
    [34,94,148],[86,174,230],[182,232,255],
    [186,32,42],[242,68,68]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 46;
  // +X = sharp bow forward (down-right), +Y = left side (down-left), +Z = up
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y));
    const sy = Math.round(oy + (X + Y) * 0.5 - Z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.03;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const bobZ = Math.sin(u * Math.PI * 2) * 2.2;
    const pitch = Math.sin(u * Math.PI * 2 + 0.7) * 0.06;
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const p3 = (x, y, z, c) => {
      const rx = x * cp - z * sp;
      const rz = x * sp + z * cp + bobZ;
      put3(rx, y, rz, c);
    };

    grid.fill(0);
    zbuf.fill(-9999);

    // Stern rudder & silver drive shaft
    for (let z = -6; z <= 2; z += 0.5)
      for (let x = -23; x <= -19.5; x += 0.5) p3(x, 0, z, z > 0 ? 11 : 10);
    for (let x = -26; x <= -21; x += 0.5) p3(x, 0, -1, 11);

    // Fast-spinning silver stern propeller
    const ps = t % 4;
    const ang = ps * Math.PI * 0.25;
    for (let s = -5.5; s <= 5.5; s += 0.5) {
      p3(-26, Math.cos(ang) * s, -1 + Math.sin(ang) * s, Math.abs(s) > 4 ? 13 : 12);
      p3(-26, Math.sin(ang) * s * 0.5, -1 - Math.cos(ang) * s * 0.5, 11);
    }
    p3(-26, 0, -1, 13);
    if (t % 2 === 0) { p3(-29, 2, 1, 13); p3(-30, -2, -2, 16); }
    else { p3(-29, -2, 1, 13); p3(-30, 2, -2, 16); }

    // Sleek yellow & black pointed V-hull speedboat
    for (let x = -21; x <= 26; x += 0.5) {
      const norm = (x + 21) / 47; // 0 stern .. 1 prow
      const halfW = norm < 0.35 ? 10.5 : 10.5 * Math.pow(1 - (norm - 0.35) / 0.65, 0.78);
      const zBot = norm < 0.75 ? -5.0 : -5.0 + ((norm - 0.75) / 0.25) * 6.5;
      const zDeck = 3.5 - norm * 1.4;
      for (let y = -halfW; y <= halfW; y += 0.5) {
        const ay = Math.abs(y) / Math.max(0.5, halfW);
        const keelZ = zBot + ay * 3.0;
        const deckZ = zDeck + (1 - ay * ay) * 1.8;
        // Top yellow deck
        let cd = norm > 0.85 ? 13 : y < -1 ? 5 : y > 4 ? 3 : 4;
        if (Math.abs(y) < 1.2 && x > 4 && x < 21) cd = 5;
        p3(x, y, deckZ, cd);
        // Side outer hull shell
        if (ay > 0.88 || x < -20.2) {
          for (let z = keelZ; z <= deckZ; z += 0.5) {
            let c = 4;
            if (z < -0.5) c = z < -2.6 ? 6 : 7;
            else if (z < 0.7) c = 17;
            else if (z < 1.8) c = 3;
            else if (z > deckZ - 0.6) c = 5;
            // Diagonal black chevron on side hull
            const chev = x - z * 1.4;
            if (chev > -12 && chev < -8 && z > 0.2) c = 7;
            if (chev > -4 && chev < -2 && z > 0.2) c = 6;
            if (x < -20.2) c = z < 0 ? 6 : 2;
            p3(x, y, z, c);
          }
        }
      }
    }

    // Raised yellow rear engine cowling scoop
    for (let x = -19; x <= -6; x += 0.5) {
      const f = (x + 19) / 13;
      const hw = 6.2 - Math.abs(f - 0.4) * 2.0;
      const zH = 7.6 - Math.abs(f - 0.45) * 3.0;
      for (let y = -hw; y <= hw; y += 0.5) {
        p3(x, y, zH, y < 0 ? 5 : 4);
        if (Math.abs(y) > hw - 0.7 || x < -18.3) {
          for (let z = 3.5; z <= zH; z += 0.5) p3(x, y, z, (x % 3 === 0 && z < 6 && y > 0) ? 7 : y > 0 ? 3 : 2);
        }
      }
    }

    // Translucent sky-blue curved windshield canopy
    for (let x = -8; x <= 6; x += 0.5) {
      const f = (x + 8) / 14;
      const hw = 6.2 - f * 2.4;
      const zTop = 8.4 - f * 4.8;
      for (let y = -hw; y <= hw; y += 0.5) {
        const z = zTop - (y / Math.max(1, hw)) * (y / Math.max(1, hw)) * 1.5;
        let c = 15;
        if (x < -7.3 || Math.abs(y) > hw - 0.65) c = 6;
        else if (y < -1 && f < 0.6) c = 16;
        else if (f > 0.7) c = 14;
        if (x > -2 && x < 2 && y > -3 && y < 0) c = 13;
        p3(x, y, z, c);
        if (Math.abs(y) > hw - 0.65) {
          for (let zz = 3.5; zz <= z; zz += 0.5) p3(x, y, zz, zz > z - 0.8 ? 6 : 15);
        }
      }
    }

    // Stern chrome rail
    for (let y = -5; y <= 5; y += 0.5) { p3(-20.5, y, 5.2, 13); p3(-20.5, y, 4.4, 11); }
    p3(-20.5, -5, 3.6, 11); p3(-20.5, 5, 3.6, 11);

    // Thin dorsal RC antenna mast sweeping back with red ball tip
    for (let i = 0; i <= 15; i += 0.5) {
      p3(-10 - i * 0.45, -2.5, 7 + i * 0.9, i > 11 ? 12 : 11);
    }
    p3(-16.8, -2.5, 20.8, 18); p3(-17.4, -2.5, 20.8, 17);

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rcboat_iso;
},
function(){
const rccontroller_iso = (() => {
  // ラジコン送信機（iso） 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[18,16,28],
    [38,40,56],[58,62,84],[88,96,126],[132,144,176],
    [136,150,180],[194,206,228],[242,246,255],[255,255,255],
    [126,18,32],[216,38,52],[255,104,102],[255,204,196],
    [28,84,158],[62,152,232],[152,216,255]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 52;
  // +X = controller right (down-right), +Y = thickness depth (front face is at +Y, down-left), +Z = up
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y));
    const sy = Math.round(oy + (X + Y) * 0.5 - Z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.03;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };
  const box = (x0, x1, y0, y1, z0, z1, cTop, cFront, cRight) => {
    for (let x = x0; x <= x1; x += 0.5)
      for (let y = y0; y <= y1; y += 0.5) put3(x, y, z1, cTop);
    for (let x = x0; x <= x1; x += 0.5)
      for (let z = z0; z <= z1; z += 0.5) put3(x, y1, z, cFront);
    for (let y = y0; y <= y1; y += 0.5)
      for (let z = z0; z <= z1; z += 0.5) put3(x1, y, z, cRight);
  };
  const sphere = (cx, cy, cz, r, cHi, cMid, cLo) => {
    for (let dz = -r; dz <= r; dz += 0.5)
      for (let dy = -r; dy <= r; dy += 0.5)
        for (let dx = -r; dx <= r; dx += 0.5) {
          if (dx * dx + dy * dy + dz * dz > r * r) continue;
          const col = (dz > r * 0.35 && dx < 0) ? cHi : (dz < -r * 0.35 || dx > r * 0.4) ? cLo : cMid;
          put3(cx + dx, cy + dy, cz + dz, col);
        }
  };
  const drawStick = (gx, gz, dx, dz) => {
    const faceY = 6.2;
    // Recessed circular gimbal bezel on front face
    for (let lx = -6.5; lx <= 6.5; lx += 0.5) {
      for (let lz = -6.5; lz <= 6.5; lz += 0.5) {
        const d = Math.hypot(lx, lz);
        if (d > 6.5) continue;
        let c = 2;
        if (d > 5.4) c = (lx + lz < 0) ? 7 : 6;
        else if (Math.abs(lx) < 1.2 || Math.abs(lz) < 1.2) c = 1;
        put3(gx + lx, faceY, gz + lz, c);
      }
    }
    // Trim slider beneath gimbal
    for (let lx = -4; lx <= 4; lx += 0.5)
      for (let lz = -9; lz <= -7.5; lz += 0.5)
        put3(gx + lx, faceY, gz + lz, Math.abs(lx) < 1.3 ? 7 : 2);
    // Silver shaft + red dome knob projecting out toward +Y
    const kx = gx + dx * 1.1, kz = gz + dz * 1.1, ky = faceY + 6.5;
    for (let i = 0; i <= 14; i++) {
      const f = i / 14;
      const sx = gx + (kx - gx) * f;
      const sy = faceY + (ky - faceY) * f;
      const sz = gz + (kz - gz) * f;
      put3(sx, sy, sz, 7);
      put3(sx, sy, sz + 0.7, 8);
      put3(sx + 0.7, sy, sz, 6);
    }
    sphere(kx, ky, kz, 2.8, 13, 11, 10);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ledOn = (t % 12) < 6;
    const ledBright = (t % 12) < 3;
    const lx = Math.sin(u * Math.PI * 2) * 3.0;
    const lz = Math.cos(u * Math.PI * 4) * 1.6;
    const rx = -Math.sin(u * Math.PI * 2 + 1.0) * 1.8;
    const rz = Math.sin(u * Math.PI * 4) * 2.8;

    grid.fill(0);
    zbuf.fill(-9999);

    // Telescoping silver antenna rising straight up from center-top
    box(-2.5, 2.5, -2.5, 2.5, 32, 36, 8, 7, 6);
    for (let z = 36; z <= 56; z += 0.5) {
      const r = z < 42 ? 1.5 : z < 49 ? 1.0 : 0.7;
      for (let dx = -r; dx <= r; dx += 0.5)
        for (let dy = -r; dy <= r; dy += 0.5)
          put3(dx, dy, z, dx < 0 ? 8 : dy > 0 ? 7 : 6);
    }
    sphere(0, 0, 57, 2.0, 9, 7, 6);

    // Shoulder carry handle bumps
    box(-18, -11, -5, 3, 31, 34, 5, 4, 2);
    box(11, 18, -5, 3, 31, 34, 5, 4, 2);

    // Main chunky dark charcoal transmitter body (rounded top/bottom edges)
    box(-23, 23, -6, 6, 0, 32, 5, 3, 2);
    // Subtle lighter chamfer along top-front edge
    for (let x = -22; x <= 22; x += 0.5) {
      put3(x, 6.0, 32, 5);
      put3(x, 6.0, 31.2, 4);
      put3(x, 6.0, 0.5, 2);
    }
    // Recessed faceplate on front (+Y = 6.1)
    for (let x = -20; x <= 20; x += 0.5) {
      for (let z = 3; z <= 29; z += 0.5) {
        let c = 3;
        if (x === -20 || x === 20 || z === 3 || z === 29) c = 2;
        else if (z > 28) c = 5;
        else if (x < -19) c = 4;
        // Blue accent trim strip
        if (z >= 5.5 && z <= 7.5 && Math.abs(x) < 17) c = z > 7 ? 15 : 14;
        // Speaker grille slots
        if (z >= 3.5 && z <= 4.7 && Math.abs(x) < 6 && Math.floor(x + 6) % 3 !== 2) c = 1;
        put3(x, 6.1, z, c);
      }
    }

    // Central red power LED & toggle switch & battery bars
    for (let lx0 = -2.2; lx0 <= 2.2; lx0 += 0.5)
      for (let lz0 = -2.2; lz0 <= 2.2; lz0 += 0.5)
        if (lx0 * lx0 + lz0 * lz0 <= 4.6)
          put3(lx0, 6.3, 24.5 + lz0, ledBright ? 13 : ledOn ? 12 : 10);
    if (ledOn) put3(-0.7, 6.4, 25.2, 9);
    if (ledBright) {
      put3(0, 6.3, 27.2, 12); put3(0, 6.3, 21.8, 12);
      put3(-2.7, 6.3, 24.5, 12); put3(2.7, 6.3, 24.5, 12);
    }
    // Slide toggle switch
    box(-2, 2, 5.8, 7.2, 16, 20.5, 8, 7, 6);
    // Battery indicator LEDs
    for (let bx = -3; bx <= 3; bx += 3) {
      const c = bx === 3 ? (ledOn ? 12 : 10) : (bx === 0 ? 16 : 15);
      for (let i = -0.8; i <= 0.8; i += 0.5) put3(bx + i, 6.3, 12, c);
    }

    // Left & right moving gimbal sticks!
    drawStick(-11.5, 18.5, lx, lz);
    drawStick(11.5, 18.5, rx, rz);

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rccontroller_iso;
},
function(){
const rainbowspring_iso = (() => {
  // レインボースプリング（iso） 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[28,18,38],
    [152,22,44],[236,52,66],[255,148,142],
    [164,66,18],[248,128,34],[255,202,118],
    [168,122,16],[250,214,42],[255,248,162],
    [22,110,56],[48,196,88],[156,246,162],
    [22,68,158],[48,142,240],[152,222,255],
    [88,34,148],[154,74,230],[226,182,255]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 60;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y));
    const sy = Math.round(oy + (X + Y) * 0.5 - Z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.04;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const raw = Math.sin(u * Math.PI * 2 - Math.PI * 0.5) * 0.5 + 0.5;
    const stretch = raw < 0.08 ? 0 : Math.min(1.0, Math.pow(raw, 0.85));

    grid.fill(0);
    zbuf.fill(-9999);

    const coils = 18;
    const R = 10.6;
    const segs = 128;
    for (let k = 0; k < coils; k++) {
      const f = k / (coils - 1);
      const band = Math.min(5, Math.floor(f * 6));
      const baseC = 2 + band * 3;

      // Stacked vertical cylinder center -> sweeping rainbow arch across X-Z iso plane
      const xCyl = 0, zCyl = k * 2.35;
      const archAng = (f - 0.5) * Math.PI * 0.88;
      const xArch = Math.sin(archAng) * 20.5;
      const zArch = 6.0 + Math.cos(archAng) * 24.5;
      const tilt = archAng * 0.92 * stretch;

      const cx = xCyl + (xArch - xCyl) * stretch;
      const cz = zCyl + (zArch - zCyl) * stretch;
      const ct = Math.cos(tilt), st = Math.sin(tilt);

      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const lx = Math.cos(a) * R;
        const ly = Math.sin(a) * R;
        const px = cx + lx * ct;
        const py = ly;
        const pz = cz - lx * st;
        const front = (px + py) > (cx + 0);
        const hi = Math.cos(a + 1.8) > 0.55;
        for (let rz = -0.8; rz <= 0.8; rz += 0.5) {
          for (let rw = -0.5; rw <= 0.5; rw += 0.5) {
            const c = rz > 0.35 ? (hi ? baseC + 2 : baseC + 1) : rz < -0.55 && front ? baseC : (front ? baseC + 1 : baseC);
            put3(px + Math.cos(a) * rw, py + Math.sin(a) * rw, pz + rz, c);
          }
        }
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rainbowspring_iso;
},
function(){
const diabolo_iso = (() => {
  // ディアボロ（iso） 12fps・36コマ
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[26,18,36],
    [136,20,38],[220,38,54],[255,98,92],[255,186,178],
    [172,118,16],[250,206,52],[255,244,162],
    [136,148,176],[206,216,238],[248,252,255],[255,255,255],
    [36,38,56],[66,70,98],[112,120,152]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 53;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y));
    const sy = Math.round(oy + (X + Y) * 0.5 - Z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.03;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };
  const stick3 = (x0, y0, z0, x1, y1, z1) => {
    const steps = 42;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const x = x0 + (x1 - x0) * f;
      const y = y0 + (y1 - y0) * f;
      const z = z0 + (z1 - z0) * f;
      const r = f < 0.36 ? 1.8 : 0.9;
      for (let dz = -r; dz <= r; dz += 0.6)
        for (let dy = -r; dy <= r; dy += 0.6) {
          let c = f > 0.34 && f < 0.39 ? 10 : f > 0.94 ? 11 : dz > 0.5 ? 15 : dz < -0.5 ? 13 : 14;
          put3(x, y + dy, z + dz, c);
        }
    }
  };
  const line3 = (x0, y0, z0, x1, y1, z1, c) => {
    const steps = 36;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      put3(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, z0 + (z1 - z0) * f, c);
      put3(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, z0 + (z1 - z0) * f - 0.8, 10);
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let hop = 0, sag = 9, stickDip = 0;
    if (u < 0.25) {
      const k = u / 0.25;
      hop = 0; sag = 10 - Math.sin(k * Math.PI) * 3; stickDip = Math.sin(k * Math.PI) * 2;
    } else if (u < 0.72) {
      const k = (u - 0.25) / 0.47;
      hop = Math.sin(k * Math.PI) * 19;
      sag = 2; stickDip = -2;
    } else {
      const k = (u - 0.72) / 0.28;
      hop = 0; sag = 9 + Math.sin(k * Math.PI) * 4; stickDip = Math.sin(k * Math.PI) * 2;
    }

    grid.fill(0);
    zbuf.fill(-9999);

    // Two black control sticks positioned in 3D isometric space
    const lx0 = -28, ly0 = 4, lz0 = 19 - stickDip;
    const lx1 = -16, ly1 = 0, lz1 = 36 - stickDip;
    const rx0 = 28, ry0 = -4, rz0 = 19 - stickDip;
    const rx1 = 16, ry1 = 0, rz1 = 36 - stickDip;
    stick3(lx0, ly0, lz0, lx1, ly1, lz1);
    stick3(rx0, ry0, rz0, rx1, ry1, rz1);

    // White string connecting the two stick tips
    const dcZ = 6 + hop;
    if (hop < 0.8) {
      line3(lx1, ly1, lz1, 0, 0, 14 - sag, 12);
      line3(rx1, ry1, rz1, 0, 0, 14 - sag, 12);
    } else {
      for (let i = 0; i <= 48; i++) {
        const f = i / 48;
        const x = lx1 + (rx1 - lx1) * f;
        const z = (1 - f) * (1 - f) * lz1 + 2 * (1 - f) * f * (7 + sag) + f * f * rz1;
        put3(x, 0, z, 12);
        put3(x, 0, z - 0.8, 10);
      }
    }

    // 3D hourglass red diabolo spinning along X-axis
    const spinPhase = u * Math.PI * 12;
    const rot = hop > 0 ? Math.sin(u * Math.PI * 4) * 0.12 : 0;
    const cr = Math.cos(rot), sr = Math.sin(rot);
    for (let lx = -14; lx <= 14; lx += 0.35) {
      const ax = Math.abs(lx);
      const r = ax < 2.5 ? 3.2 : 3.2 + Math.pow((ax - 2.5) / 11.5, 0.82) * 8.2;
      const segs = Math.max(36, Math.round(r * 10));
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const ly = Math.cos(a) * r;
        const lz = Math.sin(a) * r;
        let c = 3;
        if (ax < 2.5) {
          c = lz > 1.0 ? 12 : lz < -1.0 ? 9 : 10;
        } else {
          if (lz > r * 0.55) c = 4;
          else if (lz < -r * 0.45) c = 2;
          // Rotating yellow band around cup circumference
          const band = Math.cos(a - spinPhase) > 0.72;
          if (ax >= 7.5 && ax <= 10.5 && band) c = lz > 2 ? 8 : lz < -2 ? 6 : 7;
          // Glossy highlight strip
          if (ax >= 4.5 && ax <= 11 && lz > r * 0.3 && ly < 1) c = 5;
          if (ax >= 13) c = lz > 1 ? 4 : lz < -2 ? 2 : 3;
        }
        const rx = lx * cr - lz * sr;
        const rz = lx * sr + lz * cr;
        put3(rx, ly, dcZ + rz, c);
      }
      // Cup flat open end rims
      if (ax > 13.5) {
        for (let rr = 2; rr <= r; rr += 0.7) {
          for (let a = 0; a < Math.PI * 2; a += 0.25) {
            put3(lx * cr - Math.sin(a) * rr * sr, Math.cos(a) * rr, dcZ + lx * sr + Math.sin(a) * rr * cr, 2);
          }
        }
      }
    }

    // Motion ticks around spinning spool
    if (t % 2 === 0) {
      put3(-17, 2, dcZ + 5, 12); put3(-17, 2, dcZ + 4, 11);
      put3(17, -2, dcZ - 4, 12); put3(17, -2, dcZ - 3, 11);
    } else {
      put3(-17, -2, dcZ - 4, 12); put3(-17, -2, dcZ - 3, 11);
      put3(17, 2, dcZ + 5, 12); put3(17, 2, dcZ + 4, 11);
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return diabolo_iso;
},
function(){
const fidgetspinner_iso = (() => {
  // ハンドスピナー（iso） 12fps・36コマ
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[22,20,38],
    [16,44,122],[32,96,214],[74,162,252],[172,228,255],[255,255,255],
    [54,62,86],[106,118,148],[168,184,212],[232,240,255],
    [24,132,168],[74,214,242]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 44;
  const sc = 0.74;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y) * sc);
    const sy = Math.round(oy + (X + Y) * 0.5 * sc - Z * sc);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.05;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const baseAng = u * Math.PI * 2;
    const glintAng = u * Math.PI * 6;
    const lobeDist = 17.5, lobeR = 11.2, hubR = 11.8;

    const lobes = [];
    for (let k = 0; k < 3; k++) {
      const a = baseAng + k * (Math.PI * 2 / 3);
      lobes.push([Math.cos(a) * lobeDist, Math.sin(a) * lobeDist]);
    }

    grid.fill(0);
    zbuf.fill(-9999);

    // True 3D extruded isometric spinner lying on X-Y horizontal plane
    const H = 6.0;
    for (let wy = -30; wy <= 30; wy += 0.6) {
      for (let wx = -30; wx <= 30; wx += 0.6) {
        const dHub = Math.hypot(wx, wy) - hubR;
        let dMinLobe = 999;
        for (let k = 0; k < 3; k++) {
          const d = Math.hypot(wx - lobes[k][0], wy - lobes[k][1]) - lobeR;
          if (d < dMinLobe) dMinLobe = d;
        }
        const kS = 6.0;
        const h = Math.max(kS - Math.abs(dHub - dMinLobe), 0) / kS;
        const minD = Math.min(dHub, dMinLobe) - h * h * kS * 0.25;
        if (minD > 0) continue;

        let holeType = 0; // 0 body, 1 open hole, 2 bearing ring, 3 bezel groove
        let holeC = 1;
        for (let k = 0; k < 3; k++) {
          const lx = wx - lobes[k][0], ly = wy - lobes[k][1];
          const ld = Math.hypot(lx, ly);
          if (ld < 3.4) { holeType = 1; break; }
          if (ld < 5.8) {
            holeType = 2;
            const ba = Math.atan2(ly, lx) - glintAng * 0.5;
            holeC = Math.cos(ba * 6) > 0.25 ? ((lx + ly < 0) ? 10 : 9) : 7;
            break;
          }
          if (ld < 7.2) { holeType = 2; holeC = (lx + ly < 0) ? 10 : 7; break; }
          if (ld < 8.3) { holeType = 3; break; }
        }
        if (holeType === 1) continue;

        const hd = Math.hypot(wx, wy);
        const angPix = Math.atan2(wy, wx);
        const dg = Math.cos(angPix - glintAng);

        // Extruded dark-blue metallic outer wall (or inner hole wall)
        if (minD > -1.0 || holeType === 3) {
          for (let z = 0; z <= H; z += 0.5) {
            const sideC = holeType === 3 ? 2 : (z < 1.5 ? 2 : dg > 0.72 ? 5 : (wx - wy < 0 ? 3 : 2));
            put3(wx, wy, z, sideC);
          }
        }
        // Top bevelled face at Z = H
        let cTop = 3;
        if (holeType === 2) {
          cTop = holeC;
        } else if (holeType === 3) {
          cTop = 2;
        } else {
          if (minD > -2.0) {
            cTop = dg > 0.72 ? 6 : dg > 0.38 ? 5 : ((wx + wy < 0) ? 4 : 3);
          } else if (dg > 0.85 && minD > -3.8) {
            cTop = 6;
          } else if (dg > 0.72 && minD > -4.5) {
            cTop = 5;
          } else {
            cTop = (wx + wy < -4) ? 4 : 3;
          }
        }
        // Raised central silver bearing cap
        if (hd < 8.8) {
          const capZ = hd < 5.5 ? H + 3.0 : H + 2.0;
          if (hd > 7.4) {
            for (let z = H; z <= capZ; z += 0.5) put3(wx, wy, z, wx - wy < 0 ? 8 : 7);
          }
          const ct = hd < 5.5 ? (wx < -1 && wy < -1 ? 6 : (wx + wy < 0) ? 10 : 9) : ((wx + wy < 0) ? 10 : 8);
          put3(wx, wy, capZ, hd >= 7.8 ? 2 : ct);
        } else {
          put3(wx, wy, H, cTop);
        }
      }
    }

    // Fast-spinning crisp white speed arcs outside lobes
    for (let k = 0; k < 3; k++) {
      const a0 = baseAng + k * (Math.PI * 2 / 3) - 0.55;
      for (let s = 0; s < 7; s++) {
        const a = a0 - s * 0.065;
        put3(Math.cos(a) * 30.5, Math.sin(a) * 30.5, H * 0.6, s < 3 ? 6 : s < 5 ? 5 : 12);
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fidgetspinner_iso;
},
function(){
const bubblepoptoy_iso = (() => {
  // ぷちぷちシリコン玩具（iso） 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[28,20,38],
    [136,24,44],[228,54,70],[255,126,130],[255,204,202],
    [156,64,18],[248,136,34],[255,194,96],[255,232,172],
    [164,120,16],[250,214,42],[255,240,126],[255,252,206],
    [22,108,58],[52,196,94],[128,236,144],[206,255,212],
    [24,70,158],[50,144,242],[122,208,255],[206,242,255]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 45;
  const sc = 0.82;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y) * sc);
    const sy = Math.round(oy + (X + Y) * 0.5 * sc - Z * sc);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.05;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };
  const rowCounts = [3, 4, 5, 4, 3];
  const R = 28.0, H = 7.0;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const pops = [0, 0, 0, 0, 0];
    for (let i = 0; i < 5; i++) {
      const start = i * 4;
      const d = (t - start + N) % N;
      if (d < 3) pops[i] = 0.45 + d * 0.25;
      else if (d < 20) pops[i] = 1;
      else if (d < 24) pops[i] = 1 - (d - 20) * 0.25;
      else pops[i] = 0;
    }

    grid.fill(0);
    zbuf.fill(-9999);

    // 3D cylindrical rainbow silicone disc lying flat in 2:1 iso
    for (let wy = -R; wy <= R; wy += 0.5) {
      for (let wx = -R; wx <= R; wx += 0.5) {
        const d = Math.hypot(wx, wy);
        if (d > R) continue;
        const band = Math.min(4, Math.max(0, Math.floor(((wy + R) / (R * 2)) * 5)));
        const base = 2 + band * 4;
        // Extruded rainbow side edge wall
        if (d > R - 1.1) {
          for (let z = 0; z <= H; z += 0.5) {
            put3(wx, wy, z, z > H - 1 ? base + 2 : z < 1.5 ? base : (wx > 0 ? base : base + 1));
          }
        }
        // Top silicone disc surface with raised rim lip
        const seam = (((wy + R) / (R * 2 / 5)) % 1) < 0.08;
        let zTop = H;
        let cTop = seam ? base : base + 1;
        if (d > R - 3.2) {
          zTop = H + 1.4;
          cTop = (wx + wy < 0) ? base + 2 : base;
          if (d > R - 1.6 && wx < -6 && wy < -6) cTop = base + 3;
        }
        put3(wx, wy, zTop, cTop);
      }
    }

    // 3-4-5-4-3 hemispherical pop bubbles on top surface!
    for (let r = 0; r < 5; r++) {
      const cnt = rowCounts[r];
      const base = 2 + r * 4;
      const by = (r - 2) * 9.6;
      const spacing = 9.0;
      for (let k = 0; k < cnt; k++) {
        const bx = (k - (cnt - 1) * 0.5) * spacing;
        const p = r === 2 ? pops[k] : 0;
        const rad = 3.8;
        for (let dy = -rad; dy <= rad; dy += 0.5) {
          for (let dx = -rad; dx <= rad; dx += 0.5) {
            const dist = Math.hypot(dx, dy);
            if (dist > rad) continue;
            const dome = Math.sqrt(Math.max(0, rad * rad - dist * dist)) * 0.9;
            if (p > 0.55) {
              // Concave pushed-in dimple!
              const cz = H - dome * 0.35;
              const col = dist > 3.0 ? base : (dx + dy < -0.5 ? base : dx + dy > 2.0 ? base + 2 : base + 1);
              put3(bx + dx, by + dy, cz, col);
            } else if (p > 0.15) {
              put3(bx + dx, by + dy, H + 0.3, dist > 3.0 ? base : base + 1);
            } else {
              // Plump shiny dome popping upward!
              const cz = H + dome;
              let col = base + 1;
              if (dist > 3.25) col = 1;
              else if (dx < -0.8 && dy < -0.8 && dist < 2.2) col = base + 3;
              else if (dx + dy < -0.8) col = base + 2;
              else if (dx + dy > 2.0) col = base;
              put3(bx + dx, by + dy, cz, col);
            }
          }
        }
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bubblepoptoy_iso;
}
]);
