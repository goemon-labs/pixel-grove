window.pixelBatch("3791-iso",[
function(){
const mriscanner_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [20, 24, 40],      // 1: outline
    [255, 255, 255],   // 2: pure white gantry hi
    [234, 240, 249],   // 3: white body light
    [194, 206, 224],   // 4: white body shade
    [148, 162, 186],   // 5: white deep depth
    [40, 50, 74],      // 6: deep bore tunnel
    [26, 34, 52],      // 7: tunnel shadow core
    [48, 164, 248],    // 8: blue guide light ring
    [152, 226, 255],   // 9: blue guide ring bright
    [82, 178, 232],    // 10: sky blue table pad mid
    [158, 224, 255],   // 11: sky blue table pad hi
    [48, 126, 180],    // 12: sky blue table shade
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const baseGrid = new Uint8Array(S * S);
  const baseZ = new Float32Array(S * S);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ringMask = new Uint8Array(S * S);
  const ox = 40, oy = 47;

  function plotBuf(g, zb, px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return false;
    const i = py * S + px;
    if (d >= zb[i]) { zb[i] = d; g[i] = c; return true; }
    return false;
  }

  function isoBox(g, zb, x0, y0, z0, x1, y1, z1, fnTop, fnLeft, fnRight) {
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    let px0 = S, px1 = 0, py0 = S, py1 = 0;
    for (const x of xs) for (const y of ys) for (const z of zs) {
      const sx = ox + (x - y), sy = oy + (x + y) * 0.5 - z;
      if (sx < px0) px0 = sx;
      if (sx > px1) px1 = sx;
      if (sy < py0) py0 = sy;
      if (sy > py1) py1 = sy;
    }
    const ix0 = Math.max(2, Math.floor(px0) - 1), ix1 = Math.min(S - 3, Math.ceil(px1) + 1);
    const iy0 = Math.max(2, Math.floor(py0) - 1), iy1 = Math.min(S - 3, Math.ceil(py1) + 1);
    for (let py = iy0; py <= iy1; py++) {
      for (let px = ix0; px <= ix1; px++) {
        const dx = px - ox, dy = py - oy;
        const tx = dx * 0.5 + (dy + z1), ty = (dy + z1) - dx * 0.5;
        if (tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1) plotBuf(g, zb, px, py, tx + ty + z1, fnTop(tx, ty));
        const lx = y1 + dx, lz = (lx + y1) * 0.5 - dy;
        if (lx >= x0 && lx <= x1 && lz >= z0 && lz <= z1) plotBuf(g, zb, px, py, lx + y1 + lz, fnLeft(lx, lz));
        const ry = x1 - dx, rz = (x1 + ry) * 0.5 - dy;
        if (ry >= y0 && ry <= y1 && rz >= z0 && rz <= z1) plotBuf(g, zb, px, py, x1 + ry + rz, fnRight(ry, rz));
      }
    }
  }

  // Precompute static white MRI donut gantry & pedestal once at init!
  baseZ.fill(-1e9);
  const gX0 = -20, gX1 = -3.5;
  const gZ = 5.5, rOut = 17.5, rBore = 8.4;

  for (let wx = gX0; wx <= gX1; wx += 0.65) {
    const isFront = wx > gX1 - 0.8;
    for (let wz = -14; wz <= 23.5; wz += 0.5) {
      for (let wy = -18; wy <= 18; wy += 0.5) {
        const dOut = Math.hypot(wy / rOut, (wz - gZ) / rOut);
        const inFoot = (wz <= -4 && wz >= -14 && Math.abs(wy) <= 15.8);
        if (dOut > 1.0 && !inFoot) continue;
        const dBore = Math.hypot(wy / rBore, (wz - gZ) / rBore);
        if (dBore < 0.94) {
          if (dBore > 0.78 && wx < gX1 - 1.2) {
            const px = Math.round(ox + (wx - wy)), py = Math.round(oy + (wx + wy) * 0.5 - wz);
            const isRing = (wx > gX1 - 4.0 && wx < gX1 - 2.0);
            if (plotBuf(baseGrid, baseZ, px, py, wx + wy + wz, isRing ? 8 : (wz < gZ ? 6 : 7))) {
              if (isRing) ringMask[py * S + px] = 1;
            }
          }
          continue;
        }
        if (!isFront && wx > gX0 + 0.8 && dOut < 0.93 && !(inFoot && Math.abs(wy) > 14.8)) continue;
        const px = Math.round(ox + (wx - wy)), py = Math.round(oy + (wx + wy) * 0.5 - wz);
        let c = 3;
        if (!isFront) {
          c = wz > gZ + 8 ? 2 : (wy > 10 || wz < -10 ? 5 : 4);
        } else {
          if (dBore <= 1.20) c = wz > gZ ? 5 : 2;
          else if (wz > gZ + 11 || wy < -10) c = 2;
          else if (wy > 11 || wz < -10) c = 4;
          if (Math.abs(dOut - 0.74) < 0.05 && wz > gZ + 3) c = 8;
        }
        plotBuf(baseGrid, baseZ, px, py, wx + wy + wz, c);
      }
    }
  }
  for (let wz = gZ - rBore; wz <= gZ + rBore; wz += 0.6) {
    for (let wy = -rBore; wy <= rBore; wy += 0.6) {
      if (Math.hypot(wy / rBore, (wz - gZ) / rBore) > 0.92) continue;
      const wx = gX0 + 1.5;
      plotBuf(baseGrid, baseZ, Math.round(ox + (wx - wy)), Math.round(oy + (wx + wy) * 0.5 - wz), wx + wy + wz - 0.5, 7);
    }
  }
  isoBox(baseGrid, baseZ, 7.5, -5.5, -17, 17.5, 5.5, -2.5, () => 3, () => 4, () => 5);
  isoBox(baseGrid, baseZ, 5.5, -7.5, -17, 19.5, 7.5, -14.2, () => 4, () => 4, () => 5);

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const slide = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    const glowHi = Math.sin(u * Math.PI * 4) > 0;
    grid.set(baseGrid);
    zbuf.set(baseZ);

    if (glowHi) {
      for (let i = 0; i < S * S; i++) if (ringMask[i]) grid[i] = 9;
    }

    // Sliding pale sky-blue patient bed sliding smoothly into donut bore!
    const bedShift = slide * 9.5;
    const xFront = 25.0 - bedShift;
    const xBack = -3.0 - bedShift;
    isoBox(grid, zbuf, Math.max(-10, xBack), -5.6, -2.5, xFront, 5.6, -0.2, () => 2, () => 4, () => 5);
    for (let wx = xBack; wx <= xFront; wx += 0.65) {
      for (let wy = -5.2; wy <= 5.2; wy += 0.65) {
        for (let wz = -0.2; wz <= 2.4; wz += 0.85) {
          if (wx < gX1 - 0.5 && wx > gX0) {
            if (Math.hypot(wy / (rBore - 0.3), (wz - gZ) / (rBore - 0.3)) > 0.98) continue;
          }
          plotBuf(grid, zbuf, Math.round(ox + (wx - wy)), Math.round(oy + (wx + wy) * 0.5 - wz),
            wx + wy + wz, wz > 1.7 ? 11 : (wx > xFront - 0.9 ? 12 : 10));
        }
      }
    }

    flush();
    return canvas;
  };
})();
return mriscanner_iso;
},
function(){
const ultrasound_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [20, 22, 36],      // 1: outline
    [255, 255, 255],   // 2: pure white hi
    [234, 240, 248],   // 3: white cart light
    [194, 206, 224],   // 4: white cart shade
    [148, 162, 186],   // 5: white deep
    [32, 38, 52],      // 6: wheel / bezel / probe dark
    [16, 20, 28],      // 7: black monitor screen
    [98, 108, 122],    // 8: echo gray deep
    [156, 168, 182],   // 9: echo gray mid
    [214, 224, 236],   // 10: echo gray-white bright
    [64, 198, 248],    // 11: probe/status cyan glow
    [172, 238, 255],   // 12: probe glow bright
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 38, oy = 47;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function isoBox(x0, y0, z0, x1, y1, z1, fnTop, fnLeft, fnRight) {
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    let px0 = S, px1 = 0, py0 = S, py1 = 0;
    for (const x of xs) for (const y of ys) for (const z of zs) {
      const sx = ox + (x - y), sy = oy + (x + y) * 0.5 - z;
      if (sx < px0) px0 = sx;
      if (sx > px1) px1 = sx;
      if (sy < py0) py0 = sy;
      if (sy > py1) py1 = sy;
    }
    const ix0 = Math.max(2, Math.floor(px0) - 1), ix1 = Math.min(S - 3, Math.ceil(px1) + 1);
    const iy0 = Math.max(2, Math.floor(py0) - 1), iy1 = Math.min(S - 3, Math.ceil(py1) + 1);
    for (let py = iy0; py <= iy1; py++) {
      for (let px = ix0; px <= ix1; px++) {
        const dx = px - ox, dy = py - oy;
        const tx = dx * 0.5 + (dy + z1), ty = (dy + z1) - dx * 0.5;
        if (tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1) plot(px, py, tx + ty + z1, fnTop(tx, ty));
        const lx = y1 + dx, lz = (lx + y1) * 0.5 - dy;
        if (lx >= x0 && lx <= x1 && lz >= z0 && lz <= z1) plot(px, py, lx + y1 + lz, fnLeft(lx, lz));
        const ry = x1 - dx, rz = (x1 + ry) * 0.5 - dy;
        if (ry >= y0 && ry <= y1 && rz >= z0 && rz <= z1) plot(px, py, x1 + ry + rz, fnRight(ry, rz));
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const scanA = Math.sin(u * Math.PI * 4) * 0.52;
    const glow = Math.sin(u * Math.PI * 2) > 0;
    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. Four black caster wheels underneath mobile cart
    for (const [fx0, fy0] of [[-12, -9], [7, -9], [-12, 6], [7, 6]]) {
      isoBox(fx0, fy0, -22, fx0 + 4, fy0 + 3.5, -18, () => 5, () => 6, () => 6);
    }

    // 2. White wheeled mobile cart body
    isoBox(-13, -10, -18, 11, 10, -2.5,
      (x, y) => (x < -11 || y < -8 ? 2 : 3),
      (x, z) => (Math.abs(z + 10) < 0.7 ? 5 : (z > -4 ? 2 : (z < -16 ? 5 : 3))),
      (y, z) => (z > -4 ? 4 : 5)
    );

    // 3. Angled top control console keyboard deck + cyan trackball dot
    isoBox(-14, -10, -2.5, 12, 11, 1.5,
      (x, y) => {
        if (x >= 4 && x <= 7.5 && y >= 2 && y <= 5.5) return 11;
        if (y >= 0 && y <= 8 && x >= -11 && x <= 2 && Math.abs(Math.round(x) % 3) !== 0 && Math.abs(Math.round(y) % 2) === 0) return 6;
        return y < -8 || x < -12 ? 2 : 3;
      },
      () => 3,
      () => 5
    );

    // 4. Support pillar & tilted white monitor frame displaying flickering fan-shaped echo sector
    isoBox(-4, -8, 1.5, 2, -3, 8.5, () => 2, () => 3, () => 5);
    isoBox(-13, -8.5, 7.5, 11, -3.2, 26.5,
      () => 2,
      (x, z) => {
        const isBezel = (x < -11.0 || x > 9.0 || z < 9.5 || z > 24.5);
        if (isBezel) return (z > 24.5 || x < -11.0) ? 2 : 4;
        // Black ultrasound display with flickering fan echo sector & sweeping scan ray
        const dx = x + 1.0, dy = 24.0 - z;
        const d = Math.hypot(dx, dy);
        const a = Math.atan2(dx, dy);
        if (d >= 1.5 && d <= 13.0 && Math.abs(a) < 0.64) {
          const pulse = Math.sin(d * 0.9 - u * Math.PI * 4) * 0.5 + 0.5;
          const blob = Math.sin(dx * 0.7 + u * 6.28) * Math.cos(dy * 0.6 - u * 6.28);
          const lum = pulse * 0.5 + blob * 0.4 + (1 - d / 16) * 0.3;
          let c = lum > 0.7 ? 10 : (lum > 0.32 ? 9 : 8);
          if (Math.abs(a - scanA) < 0.08) c = 10;
          return c;
        }
        return 7;
      },
      () => 5
    );

    // 5. Right side bracket, draped probe cord, and handheld ultrasound transducer probe
    isoBox(11, -2, -2, 16.5, 2, 0.5, () => 4, () => 4, () => 5);
    // Draped dark cord looping from cart side up into probe bottom
    for (let i = 0; i <= 22; i++) {
      const k = i / 22;
      const wx = 11 + Math.sin(k * Math.PI) * 9.5;
      const wy = 2 + k * 2;
      const wz = -14 + k * 8.5;
      plot(Math.round(ox + (wx - wy)), Math.round(oy + (wx + wy) * 0.5 - wz), wx + wy + wz + 1.0, 6);
    }
    // Handheld transducer probe body & glowing cyan sensor tip head
    isoBox(14.5, -2.5, -6, 18.5, 2.5, 8.5,
      () => (glow ? 12 : 11),
      (x, z) => (z > 6.0 ? (glow ? 12 : 11) : (x < 16 ? 2 : 3)),
      (y, z) => (z > 6.0 ? (glow ? 12 : 11) : 5)
    );
    isoBox(13.8, -3.2, 8.5, 19.2, 3.2, 12.2,
      () => (glow ? 12 : 11), () => (glow ? 12 : 11), () => 11
    );

    flush();
    return canvas;
  };
})();
return ultrasound_iso;
},
function(){
const eyechart_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [22, 24, 38],      // 1: outline / crisp Landolt C black
    [255, 255, 255],   // 2: pure white panel hi
    [238, 242, 248],   // 3: white panel face
    [198, 208, 224],   // 4: frame bevel shade
    [148, 162, 184],   // 5: side edge depth
    [122, 134, 156],   // 6: silver corner screw / hang dot
    [32, 36, 48],      // 7: ring crisp dark edge
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 42;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function isoBox(x0, y0, z0, x1, y1, z1, fnTop, fnLeft, fnRight) {
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    let px0 = S, px1 = 0, py0 = S, py1 = 0;
    for (const x of xs) for (const y of ys) for (const z of zs) {
      const sx = ox + (x - y), sy = oy + (x + y) * 0.5 - z;
      if (sx < px0) px0 = sx;
      if (sx > px1) px1 = sx;
      if (sy < py0) py0 = sy;
      if (sy > py1) py1 = sy;
    }
    const ix0 = Math.max(2, Math.floor(px0) - 1), ix1 = Math.min(S - 3, Math.ceil(px1) + 1);
    const iy0 = Math.max(2, Math.floor(py0) - 1), iy1 = Math.min(S - 3, Math.ceil(py1) + 1);
    for (let py = iy0; py <= iy1; py++) {
      for (let px = ix0; px <= ix1; px++) {
        const dx = px - ox, dy = py - oy;
        const tx = dx * 0.5 + (dy + z1), ty = (dy + z1) - dx * 0.5;
        if (tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1) plot(px, py, tx + ty + z1, fnTop(tx, ty));
        const lx = y1 + dx, lz = (lx + y1) * 0.5 - dy;
        if (lx >= x0 && lx <= x1 && lz >= z0 && lz <= z1) plot(px, py, lx + y1 + lz, fnLeft(lx, lz));
        const ry = x1 - dx, rz = (x1 + ry) * 0.5 - dy;
        if (ry >= y0 && ry <= y1 && rz >= z0 && rz <= z1) plot(px, py, x1 + ry + rz, fnRight(ry, rz));
      }
    }
  }

  function testC(x, z, cx, cz, rOut, rIn, gapAng) {
    const dx = x - cx, dz = z - cz;
    const d = Math.hypot(dx, dz);
    if (d > rOut || d < rIn) return 0;
    let da = Math.atan2(-dz, dx) - gapAng;
    da = ((da + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    if (Math.abs(da) < 0.44) return 0;
    return d < rOut - 0.65 ? 1 : 7;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    let centerAng = 0;
    if (t < 14) {
      const k = t / 13;
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      centerAng = e * Math.PI;
    } else if (t < 28) {
      centerAng = Math.PI;
    } else if (t < 42) {
      const k = (t - 28) / 13;
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      centerAng = Math.PI - e * Math.PI;
    }
    grid.fill(0);
    zbuf.fill(-1e9);

    const bx = 14.8, by = 3.2, z0 = -24, z1 = 24;

    // Crisp rigid white 3D iso vision test chart board with slab depth
    isoBox(-bx, -by, z0, bx, by, z1,
      // Top bevel brightest white
      () => 2,
      // Front-left face (+y): bright white panel + 4 screws + 3 rows of Landolt C rings
      (x, z) => {
        if (z > z1 - 1.5 || x < -bx + 1.5) return 2;
        if (z < z0 + 1.5 || x > bx - 1.5) return 4;
        // 4 corner screw heads
        if ((Math.abs(x) > bx - 3.6 && Math.abs(x) < bx - 2.2) && (Math.abs(z) > z1 - 3.8 && Math.abs(z) < z1 - 2.4)) return 6;
        // Row 1: large top Landolt C opening downward
        const c1 = testC(x, z, 0, 12.2, 6.8, 3.8, Math.PI * 0.5);
        if (c1) return c1;
        // Row 2: animated rotating hero Landolt C
        const c2 = testC(x, z, 0, -2.5, 5.6, 3.0, centerAng);
        if (c2) return c2;
        // Row 3: 3 crisp small Landolt C rings
        const c3a = testC(x, z, -8.8, -14.8, 3.3, 1.6, Math.PI);
        if (c3a) return c3a;
        const c3b = testC(x, z, 0, -14.8, 3.3, 1.6, -Math.PI * 0.5);
        if (c3b) return c3b;
        const c3c = testC(x, z, 8.8, -14.8, 3.3, 1.6, 0);
        if (c3c) return c3c;
        return 3;
      },
      // Shaded right edge (+x) showing 3D slab depth
      (y, z) => (z > z1 - 1.5 ? 4 : 5)
    );

    flush();
    return canvas;
  };
})();
return eyechart_iso;
},
function(){
const surgicaltray_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [22, 24, 38],      // 1: outline
    [255, 255, 255],   // 2: pure white crisp shine
    [222, 232, 246],   // 3: silver hi
    [176, 190, 212],   // 4: silver mid
    [122, 136, 160],   // 5: silver shade
    [82, 94, 118],     // 6: deep basin recess
    [206, 224, 242],   // 7: forceps cool shine
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const baseGrid = new Uint8Array(S * S);
  const baseZ = new Float32Array(S * S);
  const rimWX = new Float32Array(S * S);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 46;

  function plotBuf(g, zb, px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return false;
    const i = py * S + px;
    if (d >= zb[i]) { zb[i] = d; g[i] = c; return true; }
    return false;
  }

  function drawLine3D(p0, p1, r, cHi, cLo) {
    const [x0, y0, z0] = p0, [x1, y1, z1] = p1;
    const steps = Math.max(10, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.5));
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const wx = x0 + (x1 - x0) * k, wy = y0 + (y1 - y0) * k, wz = z0 + (z1 - z0) * k;
      const cx = ox + (wx - wy), cy = oy + (wx + wy) * 0.5 - wz;
      const ir = Math.ceil(r + 0.5);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (Math.hypot(dx, dy) <= r) {
            plotBuf(grid, zbuf, Math.round(cx + dx), Math.round(cy + dy), wx + wy + wz + 6, dy < 0 ? cHi : cLo);
          }
        }
      }
    }
  }

  // Precompute static silver kidney-shaped emesis basin once at init!
  baseZ.fill(-1e9);
  rimWX.fill(999);
  const kidneyDist = (wx, wy) => {
    const nx = wx / 23.0;
    const curveY = -nx * nx * 7.0;
    const ny = (wy - curveY) / 14.0;
    const wMod = 1.0 - Math.exp(-nx * nx * 4.2) * 0.18;
    return Math.hypot(nx, ny / wMod);
  };
  for (let wz = -6; wz <= 3.0; wz += 0.55) {
    const k = (wz + 6) / 9.0;
    const sc = 0.86 + k * 0.14;
    for (let wy = -20; wy <= 20; wy += 0.5) {
      for (let wx = -26; wx <= 26; wx += 0.5) {
        const d = kidneyDist(wx / sc, wy / sc);
        if (d > 1.0) continue;
        const px = Math.round(ox + (wx - wy));
        const py = Math.round(oy + (wx + wy) * 0.5 - wz);
        if (wz < 2.2) {
          if (wz < -5.2 && d < 0.78) {
            plotBuf(baseGrid, baseZ, px, py, wx + wy + wz, (wx < -6 && wy < 2) ? 3 : (wx > 10 || wy > 5 ? 5 : 4));
          } else if (d >= 0.80) {
            plotBuf(baseGrid, baseZ, px, py, wx + wy + wz, wx > 10 || wy > 8 ? 6 : (wx < -10 ? 4 : 5));
          } else if (d >= 0.66) {
            plotBuf(baseGrid, baseZ, px, py, wx + wy + wz, wy < 0 ? 6 : 5);
          }
        } else if (d >= 0.78) {
          const c = (wx < 4 && wy < 4) ? 2 : (wx > 12 || wy > 8 ? 5 : 3);
          if (plotBuf(baseGrid, baseZ, px, py, wx + wy + wz + 0.4, c)) rimWX[py * S + px] = wx;
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const pinch = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    const sheenPos = Math.sin(u * Math.PI * 2) * 24;
    grid.set(baseGrid);
    zbuf.set(baseZ);

    // Gliding crisp pure-white sheen along tray rim
    for (let i = 0; i < S * S; i++) {
      if (rimWX[i] < 900 && Math.abs(rimWX[i] - sheenPos) < 4.5) grid[i] = 2;
    }

    // Slender crossed silver surgical forceps resting obliquely across kidney tray!
    const spread = 1.0 + pinch * 3.0;
    drawLine3D([-15, 3, 2.5], [16, -6 - spread, 4.5], 1.1, 2, 5);
    drawLine3D([-13, 8, 2.5], [17, -4 + spread, 4.5], 1.1, 7, 6);
    const rx = 2, ry = 1, rz = 3.8;
    plotBuf(grid, zbuf, Math.round(ox + (rx - ry)), Math.round(oy + (rx + ry) * 0.5 - rz), 999, 6);
    plotBuf(grid, zbuf, Math.round(ox + (rx - ry)) + 1, Math.round(oy + (rx + ry) * 0.5 - rz), 999, 2);

    for (const [lx, ly] of [[-17.5, 4.5], [-14.5, 10.2]]) {
      for (let a = 0; a < Math.PI * 2; a += 0.14) {
        const wx = lx + Math.cos(a) * 3.6, wy = ly + Math.sin(a) * 3.0, wz = 2.6;
        plotBuf(grid, zbuf, Math.round(ox + (wx - wy)), Math.round(oy + (wx + wy) * 0.5 - wz),
          wx + wy + wz + 7, Math.cos(a) + Math.sin(a) < 0 ? 2 : 5);
      }
    }

    flush();
    return canvas;
  };
})();
return surgicaltray_iso;
},
function(){
const scalpel_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [22, 24, 38],      // 1: outline
    [255, 255, 255],   // 2: razor white sheen
    [226, 234, 246],   // 3: steel hi
    [176, 190, 212],   // 4: steel mid
    [122, 136, 160],   // 5: steel shade
    [76, 88, 112],     // 6: grip groove deep
    [194, 224, 248],   // 7: icy blade edge tint
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 40;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // Crisp 3D diagonal scalpel silhouette angled upper-right with bold visible blade belly & handle thickness!
    const tilt = Math.sin(u * Math.PI * 2) * 0.065;
    const glintK = 1.15 - ((u * 1.4) % 1.4);
    const ca = Math.cos(tilt - 0.74), sa = Math.sin(tilt - 0.74);
    grid.fill(0);
    zbuf.fill(-1e9);

    for (let s = -38; s <= 38; s += 0.4) {
      const isBlade = s >= 12;
      let wTop = 0, wBot = 0;
      if (!isBlade) {
        if (s < -32) {
          const cap = Math.sqrt(Math.max(0, 1 - Math.pow((-32 - s) / 6.2, 2)));
          wTop = -5.0 * cap; wBot = 5.0 * cap;
        } else if (s < 4) {
          wTop = -5.0 + (s + 32) * 0.032;
          wBot = 5.0 - (s + 32) * 0.032;
        } else {
          wTop = -3.8 + (s - 4) * 0.16;
          wBot = 3.8 - (s - 4) * 0.16;
        }
      } else {
        const bk = (s - 12) / 26;
        wTop = -3.1 + bk * 2.1;
        wBot = 5.8 * Math.pow(Math.sin(Math.pow(1 - bk, 0.72) * Math.PI * 0.85), 0.75) + wTop + 0.7;
        if (bk < 0.08) wBot = 4.6;
      }

      const normK = (s + 38) / 76;
      const inGlint = Math.abs(normK - glintK) < 0.065;
      const thickLayers = isBlade ? 1 : 4;

      for (let dz = 0; dz < thickLayers; dz++) {
        // Depth offset gives crisp 2:1 isometric beveled side thickness underneath the blade/handle!
        const offX = dz * 0.65;
        const offY = dz * 0.75;
        for (let w = wTop; w <= wBot; w += 0.42) {
          const sx = Math.round(ox + s * ca - w * sa + offX);
          const sy = Math.round(oy + s * sa + w * ca + offY);
          const d = 10 - dz + (isBlade ? 0 : 0.2);

          let c = 4;
          if (dz > 0) {
            c = w > 0 ? 6 : 5;
          } else if (isBlade) {
            if (w > wBot - 1.2) c = 2;
            else if (w < wTop + 0.9) c = 5;
            else c = 7;
          } else {
            if (w < wTop + 1.1) c = 3;
            else if (w > wBot - 1.1) c = 5;
            if (s >= -19 && s <= 0 && Math.floor(s) % 3 === 0 && Math.abs(w) < 2.6) c = 6;
            if (s >= 4 && s <= 8.5 && Math.abs(w) < 0.75) c = 6;
          }
          if (inGlint && dz === 0) c = 2;
          plot(sx, sy, d, c);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return scalpel_iso;
},
function(){
const hearingaid_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [32, 26, 36],      // 1: outline
    [255, 255, 255],   // 2: pure white sheen
    [250, 232, 210],   // 3: pale beige hi
    [224, 194, 162],   // 4: pale beige mid
    [184, 150, 118],   // 5: beige shade
    [142, 112, 86],    // 6: beige deep / slot
    [206, 236, 252],   // 7: clear tube tint
    [152, 206, 234],   // 8: clear ear-dome shade
    [88, 196, 248],    // 9: sky blue sound wave mid
    [176, 234, 255],   // 10: sky blue sound wave pale
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 39, oy = 42;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function setFx(px, py, c) {
    if (px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    fx[py * S + px] = c;
  }

  function drawArcWave(cx, cy, r, a0, a1, c) {
    for (let i = 0; i <= 28; i++) {
      const a = a0 + (a1 - a0) * (i / 28);
      const px = Math.round(cx + Math.cos(a) * r);
      const py = Math.round(cy + Math.sin(a) * r);
      if (px >= 5 && px <= S - 6 && py >= 5 && py <= S - 6) {
        setFx(px, py, c);
        setFx(px, py + 1, c);
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = P32[fx[i] || out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const sheenZ = -18 + ((u * 42) % 42);
    grid.fill(0);
    fx.fill(0);
    zbuf.fill(-1e9);

    // 1. Clear curved translucent sound tube arching forward-right down to ear-dome tip
    for (let i = 0; i <= 36; i++) {
      const k = i / 36;
      const wx = -2 + Math.sin(k * 2.3) * 14.5 + k * 4.5;
      const wy = -3 + k * 5.0;
      const wz = 25 - k * 41;
      const px = Math.round(ox + (wx - wy));
      const py = Math.round(oy + (wx + wy) * 0.5 - wz);
      plot(px, py, wx + wy + wz, 7);
      plot(px + 1, py, wx + wy + wz - 0.1, 8);
      plot(px, py + 1, wx + wy + wz + 0.1, 2);
    }

    // 2. Round translucent soft ear-dome tip at bottom end of tube
    const ex = 6, ey = 2, ez = -17.5;
    const ecx = ox + (ex - ey), ecy = oy + (ex + ey) * 0.5 - ez;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx / 6.2, dy / 5.5);
        if (d > 1.0) continue;
        const nz = Math.sqrt(Math.max(0, 1 - d * d));
        let c = 7;
        if (d > 0.78) c = 8;
        else if (dx < -1 && dy < -1) c = 2;
        plot(Math.round(ecx + dx), Math.round(ecy + dy), ex + ey + ez + nz * 6, c);
      }
    }

    // 3. Sculpted 3D pale-beige curved comma/magatama BTE hearing aid body!
    for (let i = 0; i <= 54; i++) {
      const k = i / 54;
      const ang = -1.35 + k * 2.65;
      const wx = -4 - Math.cos(ang) * 14.5;
      const wy = -1 + Math.sin(k * Math.PI) * 3.0;
      const wz = 2 - Math.sin(ang) * 21.0;
      const r = 3.4 + Math.sin(k * Math.PI) * 5.2 + (k > 0.6 ? 1.4 : 0);
      const cx = ox + (wx - wy), cy = oy + (wx + wy) * 0.5 - wz;
      const ir = Math.ceil(r + 0.6);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > r * r) continue;
          const d = Math.sqrt(d2);
          const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
          let c = 4;
          if (dx < -1.2 || dy < -1.5) c = 3;
          else if (dx > r * 0.45 || dy > r * 0.45) c = 5;
          if (d > r - 0.9 && dx > 0) c = 6;
          if (Math.abs(wz - sheenZ) < 2.5 && dx < 0 && d < r * 0.85) c = 2;
          // Rocker switch slit & battery door notch on outer curve
          if (k > 0.34 && k < 0.56 && dx < -r * 0.55 && dx > -r * 0.8) c = 6;
          if (k > 0.72 && k < 0.75 && Math.abs(dx) < r * 0.6) c = 6;
          plot(Math.round(cx + dx), Math.round(cy + dy), wx + wy + wz + nz * r * 1.4, c);
        }
      }
    }

    // 4. Two soft sky-blue sound wave arcs gently pulsing outward on upper-right!
    for (let w = 0; w < 2; w++) {
      const p = (u + w * 0.5) % 1;
      if (p > 0.85) continue;
      const rad = 8 + p * 15;
      drawArcWave(46, 30, rad, -0.85, 0.45, p < 0.45 ? 9 : 10);
    }

    flush();
    return canvas;
  };
})();
return hearingaid_iso;
},
function(){
const surgicallamp_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [22, 24, 38],      // 1: outline
    [255, 255, 255],   // 2: pure white light emit
    [234, 242, 252],   // 3: white dome light
    [194, 208, 226],   // 4: white dome shade
    [146, 162, 186],   // 5: dome deep rim
    [122, 134, 156],   // 6: joint metal / collar
    [206, 232, 255],   // 7: lens dim cool glow
    [238, 248, 255],   // 8: soft downward light veil
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const baseGrid = new Uint8Array(S * S);
  const baseZ = new Float32Array(S * S);
  const podDist = new Float32Array(S * S);
  const grid = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const ox = 40, oy = 38;

  function plotBuf(g, zb, px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return false;
    const i = py * S + px;
    if (d >= zb[i]) { zb[i] = d; g[i] = c; return true; }
    return false;
  }

  function setFx(px, py, c) {
    if (px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    fx[py * S + px] = c;
  }

  // Precompute static articulated ceiling arm, white angled canopy disc & 6 flower-ring pods!
  baseZ.fill(-1e9);
  podDist.fill(99);

  // Curved white overhead ceiling arm & pivot collars
  for (let y = 7; y <= 25; y++) {
    for (let x = ox - 4; x <= ox + 4; x++) {
      const c = (y === 16 || y === 17 || y === 23 || y === 24) ? 6 : (x < ox - 2 ? 2 : (x > ox + 2 ? 5 : 3));
      plotBuf(baseGrid, baseZ, x, y, 5, c);
    }
  }
  for (let x = ox - 6; x <= ox + 6; x++) {
    plotBuf(baseGrid, baseZ, x, 16, 6, 6);
    plotBuf(baseGrid, baseZ, x, 17, 6, 4);
  }

  // Angled 3D circular surgical lamp canopy disc (clearly tilted facing viewer-down-left!)
  const cx = ox, cy = 37;
  // Back canopy rim depth showing sturdy 3D thickness
  for (let dy = -16; dy <= 13; dy++) {
    for (let dx = -24; dx <= 24; dx++) {
      if (Math.hypot(dx / 23.8, (dy + 3) / 14.5) <= 1.0) {
        plotBuf(baseGrid, baseZ, cx + dx, cy + dy - 2, 10, dy < -4 ? 2 : 4);
      }
    }
  }
  // Front sloped circular face tilted toward viewer showing all 6 flower-ring LED lens pods!
  for (let dy = -15; dy <= 15; dy++) {
    for (let dx = -24; dx <= 24; dx++) {
      const d = Math.hypot(dx / 23.5, dy / 14.2);
      if (d > 1.0) continue;
      const px = cx + dx, py = cy + dy;
      let c = 3;
      if (d >= 0.86) c = (dy > 4 || dx > 10) ? 5 : 2;
      else if (d < 0.25) c = 4;

      let bestPod = 99;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
        const lx = Math.cos(a) * 13.0, ly = Math.sin(a) * 7.8;
        const pd = Math.hypot((dx - lx) / 4.8, (dy - ly) / 3.7);
        if (pd < bestPod) bestPod = pd;
      }
      if (bestPod <= 1.0) {
        c = bestPod >= 0.82 ? 6 : 7;
        if (bestPod < 0.82) podDist[py * S + px] = bestPod;
      }
      plotBuf(baseGrid, baseZ, px, py, 20, c);
    }
  }
  // Central sterile grab handle nub protruding downward-front
  for (let dy = -3; dy <= 4; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (Math.hypot(dx, dy) <= 3.1) {
        plotBuf(baseGrid, baseZ, cx + dx, cy + dy + 1, 30, dy < 0 && dx < 0 ? 2 : (dy > 2 ? 5 : 6));
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = P32[out[i] || fx[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const glow = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    grid.set(baseGrid);
    fx.fill(0);

    // Pulse all 6 flower-ring LED lens pods together!
    const coreThresh = 0.45 + glow * 0.42;
    for (let i = 0; i < S * S; i++) {
      const pd = podDist[i];
      if (pd < 0.82) {
        grid[i] = pd < coreThresh ? 2 : (glow > 0.45 ? 8 : 7);
      }
    }

    // Soft pure-white diffused illumination cone fanning downward!
    if (glow > 0.12) {
      const beamH = Math.round(10 + glow * 16);
      for (let dy = 0; dy <= beamH; dy++) {
        const y = 48 + dy;
        if (y > S - 6) break;
        const spread = 15 + dy * 0.72;
        for (let x = Math.round(ox - spread); x <= Math.round(ox + spread); x++) {
          if (x < 8 || x > S - 9) continue;
          const fade = dy / Math.max(1, beamH);
          const dither = ((x + y) & 1) === 0;
          if (fade < 0.45 && glow > 0.42) setFx(x, y, glow > 0.72 && dither ? 2 : 8);
          else if (fade < 0.85 && dither) setFx(x, y, 8);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return surgicallamp_iso;
},
function(){
const hospitalbed_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [20, 24, 38],      // 1: outline
    [255, 255, 255],   // 2: pure white rail / pillow hi
    [234, 240, 248],   // 3: white frame light
    [194, 206, 224],   // 4: white frame shade
    [144, 158, 182],   // 5: metal frame deep
    [42, 48, 66],      // 6: wheel / actuator dark
    [96, 182, 232],    // 7: sky blue sheet mid
    [158, 222, 255],   // 8: sky blue sheet hi
    [54, 130, 184],    // 9: sky blue sheet shade
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 47;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function isoBox(x0, y0, z0, x1, y1, z1, fnTop, fnLeft, fnRight) {
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    let px0 = S, px1 = 0, py0 = S, py1 = 0;
    for (const x of xs) for (const y of ys) for (const z of zs) {
      const sx = ox + (x - y), sy = oy + (x + y) * 0.5 - z;
      if (sx < px0) px0 = sx;
      if (sx > px1) px1 = sx;
      if (sy < py0) py0 = sy;
      if (sy > py1) py1 = sy;
    }
    const ix0 = Math.max(2, Math.floor(px0) - 1), ix1 = Math.min(S - 3, Math.ceil(px1) + 1);
    const iy0 = Math.max(2, Math.floor(py0) - 1), iy1 = Math.min(S - 3, Math.ceil(py1) + 1);
    for (let py = iy0; py <= iy1; py++) {
      for (let px = ix0; px <= ix1; px++) {
        const dx = px - ox, dy = py - oy;
        const tx = dx * 0.5 + (dy + z1), ty = (dy + z1) - dx * 0.5;
        if (tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1) plot(px, py, tx + ty + z1, fnTop(tx, ty));
        const lx = y1 + dx, lz = (lx + y1) * 0.5 - dy;
        if (lx >= x0 && lx <= x1 && lz >= z0 && lz <= z1) plot(px, py, lx + y1 + lz, fnLeft(lx, lz));
        const ry = x1 - dx, rz = (x1 + ry) * 0.5 - dy;
        if (ry >= y0 && ry <= y1 && rz >= z0 && rz <= z1) plot(px, py, x1 + ry + rz, fnRight(ry, rz));
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const raise = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    const ang = raise * 0.72;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. Four caster wheels + under-bed hydraulic frame
    for (const [fx0, fy0] of [[-19, -9.5], [15, -9.5], [-19, 6], [15, 6]]) {
      isoBox(fx0, fy0, -18, fx0 + 3.5, fy0 + 3.2, -13, () => 5, () => 6, () => 6);
    }
    isoBox(-20, -10, -13, 20, 10, -10, () => 4, () => 5, () => 5);
    isoBox(-7, -5, -10, 7, 5, -4, () => 5, () => 6, () => 6);

    // 2. White footboard (left, -x) and headboard (right, +x)
    isoBox(-22, -11, -11, -19, 11, 3, () => 2, () => 3, () => 5);
    isoBox(19, -11, -11, 22, 11, 10, () => 2, () => 3, () => 5);

    // 3. Bed deck frame + lower flat sky-blue sheet mattress (with folded white sheet cuff!)
    isoBox(-19, -10.5, -5.5, 19, 10.5, -2.5, () => 3, () => 4, () => 5);
    isoBox(-18.5, -9.8, -2.5, 2.0, 9.8, 1.5,
      (x, y) => (x > -2.0 ? (y < -4 ? 2 : 3) : (y < -6 ? 8 : 7)),
      (x) => (x > -2.0 ? 3 : 9),
      () => 9
    );

    // 4. Hinged right backrest mattress section + plump white pillow pivoting smoothly upward!
    const pivX = 2.0, pivZ = -1.2;
    for (let s = 0; s <= 17.5; s += 0.42) {
      for (let h = 0; h <= 4.0; h += 0.5) {
        const wx = pivX + s * ca - h * sa;
        const wz = pivZ + s * sa + h * ca;
        for (let wy = -9.6; wy <= 9.6; wy += 0.55) {
          if (wx > 20.5) continue;
          let c = 7;
          if (h > 3.2) c = (s > 10.5 && s < 16.5 && Math.abs(wy) < 6.8) ? 2 : 8;
          else if (h < 0.8) c = 4;
          else if (wy > 8.8) c = 9;
          plot(Math.round(ox + (wx - wy)), Math.round(oy + (wx + wy) * 0.5 - wz), wx + wy + wz, c);
        }
      }
    }
    // Plump white pillow resting near top end of hinged backrest
    for (let s = 11.2; s <= 16.4; s += 0.45) {
      for (let wy = -6.0; wy <= 6.0; wy += 0.5) {
        const bump = Math.sqrt(Math.max(0, 1 - Math.pow((s - 13.8) / 2.7, 2) - Math.pow(wy / 6.2, 2))) * 2.8;
        const h = 4.0 + bump;
        const wx = pivX + s * ca - h * sa;
        const wz = pivZ + s * sa + h * ca;
        plot(Math.round(ox + (wx - wy)), Math.round(oy + (wx + wy) * 0.5 - wz), wx + wy + wz + 0.5, bump > 1.2 ? 2 : 3);
      }
    }

    // 5. Crisp white side protective safety rail along front-left edge (+y)
    isoBox(-14, 10.2, 4.5, 5.5, 11.8, 6.2, () => 2, () => 4, () => 5);
    for (const rx of [-13.5, -7.5, -1.5, 4.0]) {
      isoBox(rx, 10.3, -3.5, rx + 1.4, 11.6, 5.0, () => 2, () => 3, () => 4);
    }
    // Subtle back safety rail top edge peeking along -y
    isoBox(-14, -11.5, 4.5, 5.5, -10.2, 6.2, () => 2, () => 3, () => 5);

    flush();
    return canvas;
  };
})();
return hospitalbed_iso;
},
function(){
const pillorganizer_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [24, 24, 40],      // 1: outline
    [255, 255, 255],   // 2: pure white / pills
    [226, 236, 246],   // 3: clear white case hi
    [186, 202, 220],   // 4: clear white shade
    [142, 160, 184],   // 5: partition deep
    [62, 148, 232],    // 6: day 1 blue
    [52, 198, 212],    // 7: day 2 cyan
    [72, 204, 108],    // 8: day 3 green
    [248, 206, 58],    // 9: day 4 yellow
    [250, 134, 52],    // 10: day 5 orange
    [244, 104, 164],   // 11: day 6 pink
    [148, 104, 224],   // 12: day 7 purple
    [156, 214, 255],   // 13: blue lid underside / hi
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 46;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function isoBox(x0, y0, z0, x1, y1, z1, fnTop, fnLeft, fnRight) {
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    let px0 = S, px1 = 0, py0 = S, py1 = 0;
    for (const x of xs) for (const y of ys) for (const z of zs) {
      const sx = ox + (x - y), sy = oy + (x + y) * 0.5 - z;
      if (sx < px0) px0 = sx;
      if (sx > px1) px1 = sx;
      if (sy < py0) py0 = sy;
      if (sy > py1) py1 = sy;
    }
    const ix0 = Math.max(2, Math.floor(px0) - 1), ix1 = Math.min(S - 3, Math.ceil(px1) + 1);
    const iy0 = Math.max(2, Math.floor(py0) - 1), iy1 = Math.min(S - 3, Math.ceil(py1) + 1);
    for (let py = iy0; py <= iy1; py++) {
      for (let px = ix0; px <= ix1; px++) {
        const dx = px - ox, dy = py - oy;
        const tx = dx * 0.5 + (dy + z1), ty = (dy + z1) - dx * 0.5;
        if (tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1) plot(px, py, tx + ty + z1, fnTop(tx, ty));
        const lx = y1 + dx, lz = (lx + y1) * 0.5 - dy;
        if (lx >= x0 && lx <= x1 && lz >= z0 && lz <= z1) plot(px, py, lx + y1 + lz, fnLeft(lx, lz));
        const ry = x1 - dx, rz = (x1 + ry) * 0.5 - dy;
        if (ry >= y0 && ry <= y1 && rz >= z0 && rz <= z1) plot(px, py, x1 + ry + rz, fnRight(ry, rz));
      }
    }
  }

  function drawPill(wx, wy, wz) {
    const cx = ox + (wx - wy), cy = oy + (wx + wy) * 0.5 - wz;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx / 2.3, dy / 1.8) <= 1.0) {
          plot(Math.round(cx + dx), Math.round(cy + dy), wx + wy + wz + 6, dy < 0 ? 2 : (dy > 1 ? 4 : 3));
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    let lidOpen = 0;
    if (t < 8) lidOpen = t / 7;
    else if (t < 28) lidOpen = 1;
    else if (t < 36) lidOpen = 1 - (t - 28) / 7;
    grid.fill(0);
    zbuf.fill(-1e9);

    const bayW = 6.2;
    const x0 = -(7 * bayW) * 0.5;
    const x1 = -x0;
    const y0 = -8.5, y1 = 8.5, zBot = -8, zTop = 3.5;

    // 1. Translucent white 7-bay pill organizer base body
    isoBox(x0, y0, zBot, x1, y1, zTop,
      () => 4,
      // Front-left translucent side (+y) showing dividers & faint peeking white pills
      (x, z) => {
        if (z > zTop - 1.0) return 2;
        if (z < zBot + 1.5) return 4;
        const rel = x - x0;
        const idx = Math.floor(rel / bayW);
        const loc = rel - idx * bayW;
        if (loc < 0.7 || loc > bayW - 0.5) return 5;
        if (loc >= 1.6 && loc <= 4.6 && z >= -5.5 && z <= -1.2) return 2;
        return 3;
      },
      // Right side (+x)
      (y, z) => (z > zTop - 1.0 ? 4 : 5)
    );

    // 2. Seven rainbow-colored compartment snap lids along top deck!
    const lidColors = [6, 7, 8, 9, 10, 11, 12];
    for (let i = 0; i < 7; i++) {
      const bx0 = x0 + i * bayW;
      const bx1 = bx0 + bayW - 0.35;
      if (i === 0 && lidOpen > 0.15) {
        // Open compartment cavity exposing 2 crisp round white tablets!
        isoBox(bx0, y0 + 0.5, zTop - 0.2, bx1, y1 - 0.5, zTop + 0.6,
          (x, y) => (x < bx0 + 0.9 || x > bx1 - 0.9 || y < y0 + 1.4 || y > y1 - 1.4 ? 5 : 4),
          () => 5, () => 5
        );
        if (lidOpen > 0.3) {
          drawPill(bx0 + 2.0, -2.0, zTop + 1.2);
          drawPill(bx0 + 3.8, 2.2, zTop + 1.2);
        }
        // Hinged blue snap lid flipping smoothly upward & back around rear hinge (-y)!
        const ang = lidOpen * 1.65;
        const hY = y0 + 0.3, hZ = zTop + 0.6;
        const len = y1 - y0 - 0.8;
        for (let s = 0; s <= 18; s++) {
          const k = s / 18;
          const wy = hY + Math.cos(ang) * (k * len);
          const wz = hZ + Math.sin(ang) * (k * len);
          for (let wx = bx0; wx <= bx1; wx += 0.45) {
            const px = Math.round(ox + (wx - wy)), py = Math.round(oy + (wx + wy) * 0.5 - wz);
            plot(px, py, wx + wy + wz + 1.5, k > 0.88 || wx < bx0 + 0.7 ? 13 : 6);
            plot(px, py + 1, wx + wy + wz + 0.8, 5);
          }
        }
      } else {
        const col = lidColors[i];
        isoBox(bx0, y0 + 0.3, zTop, bx1, y1 - 0.3, zTop + 2.2,
          (x, y) => (y < y0 + 1.5 ? 2 : (x < bx0 + 1.0 ? 3 : (y > y1 - 1.5 ? 4 : col))),
          () => col,
          () => 5
        );
      }
    }

    flush();
    return canvas;
  };
})();
return pillorganizer_iso;
},
function(){
const dentalchair_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [22, 24, 38],      // 1: outline
    [255, 255, 255],   // 2: pure white base/lamp hi
    [232, 238, 248],   // 3: white body light
    [192, 206, 224],   // 4: white shade
    [144, 158, 182],   // 5: white deep / metal joint
    [52, 134, 188],    // 6: sky cushion deep
    [98, 186, 238],    // 7: sky cushion mid
    [164, 224, 255],   // 8: sky cushion hi
    [255, 248, 210],   // 9: dental lamp warm-white glow
    [76, 86, 104],     // 10: dark hinge base
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 47;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function isoBox(x0, y0, z0, x1, y1, z1, fnTop, fnLeft, fnRight) {
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    let px0 = S, px1 = 0, py0 = S, py1 = 0;
    for (const x of xs) for (const y of ys) for (const z of zs) {
      const sx = ox + (x - y), sy = oy + (x + y) * 0.5 - z;
      if (sx < px0) px0 = sx;
      if (sx > px1) px1 = sx;
      if (sy < py0) py0 = sy;
      if (sy > py1) py1 = sy;
    }
    const ix0 = Math.max(2, Math.floor(px0) - 1), ix1 = Math.min(S - 3, Math.ceil(px1) + 1);
    const iy0 = Math.max(2, Math.floor(py0) - 1), iy1 = Math.min(S - 3, Math.ceil(py1) + 1);
    for (let py = iy0; py <= iy1; py++) {
      for (let px = ix0; px <= ix1; px++) {
        const dx = px - ox, dy = py - oy;
        const tx = dx * 0.5 + (dy + z1), ty = (dy + z1) - dx * 0.5;
        if (tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1) plot(px, py, tx + ty + z1, fnTop(tx, ty));
        const lx = y1 + dx, lz = (lx + y1) * 0.5 - dy;
        if (lx >= x0 && lx <= x1 && lz >= z0 && lz <= z1) plot(px, py, lx + y1 + lz, fnLeft(lx, lz));
        const ry = x1 - dx, rz = (x1 + ry) * 0.5 - dy;
        if (ry >= y0 && ry <= y1 && rz >= z0 && rz <= z1) plot(px, py, x1 + ry + rz, fnRight(ry, rz));
      }
    }
  }

  function drawTube3D(p0, p1, r, cHi, cLo) {
    const [x0, y0, z0] = p0, [x1, y1, z1] = p1;
    const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.5));
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const wx = x0 + (x1 - x0) * k, wy = y0 + (y1 - y0) * k, wz = z0 + (z1 - z0) * k;
      const cx = ox + (wx - wy), cy = oy + (wx + wy) * 0.5 - wz;
      const ir = Math.ceil(r + 0.5);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (Math.hypot(dx, dy) <= r) plot(Math.round(cx + dx), Math.round(cy + dy), wx + wy + wz + 2, dx + dy < 0 ? cHi : cLo);
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const recline = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    const backAng = 0.25 + recline * 0.65;
    const sa = Math.sin(backAng), ca = Math.cos(backAng);
    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. Sturdy white hydraulic base floor plate & lift pillar
    isoBox(-11, -9, -20, 11, 9, -15.5, () => 2, () => 4, () => 5);
    isoBox(-5, -5, -15.5, 5, 5, -5.5, () => 3, () => 3, () => 5);

    // 2. White side cuspidor / rinse bowl unit perched beside seat (-y back side)
    isoBox(3, -15.5, -12, 12, -8.5, 4, () => 2, () => 3, () => 5);
    for (let dy = -3; dy <= 3; dy += 0.5) {
      for (let dx = -4.2; dx <= 4.2; dx += 0.5) {
        if (Math.hypot(dx / 4.2, dy / 3.0) <= 1.0) {
          const wx = 7.5 + dx, wy = -12 + dy, wz = 4.6;
          plot(Math.round(ox + (wx - wy)), Math.round(oy + (wx + wy) * 0.5 - wz), wx + wy + wz + 1.0, dy < 0 ? 4 : 2);
        }
      }
    }

    // 3. Tall white articulated overhead dental lamp post & glowing lamp head!
    drawTube3D([7.5, -12, 4], [7.5, -12, 22], 1.7, 2, 4);
    drawTube3D([7.5, -12, 22], [10.5, -1, 25], 1.4, 2, 4);
    isoBox(6.5, -4, 21.5, 13.5, 3, 26.0,
      () => 2,
      (x, z) => (z < 22.8 ? 9 : 3),
      () => 4
    );

    // 4. Right-facing sky-blue cushioned seat pan & angled leg rest + molded white underside!
    isoBox(-8, -7, -6.5, 8, 7, -4.5, () => 3, () => 5, () => 5);
    isoBox(-8.5, -7.2, -4.5, 8.5, 7.2, -1.0, () => 8, () => 7, () => 6);
    // Angled leg rest descending down-right (+x)
    for (let s = 0; s <= 14; s += 0.45) {
      const wx = 8.2 + s * 0.85, wz = -1.8 - s * 0.65;
      for (let wy = -6.8; wy <= 6.8; wy += 0.5) {
        for (let h = -2.2; h <= 0.8; h += 0.8) {
          const c = h > 0 ? 8 : (h < -1.5 ? 6 : (wy > 6 ? 6 : 7));
          plot(Math.round(ox + (wx - wy)), Math.round(oy + (wx + wy) * 0.5 - (wz + h)), wx + wy + wz + h, c);
        }
      }
    }

    // 5. Articulated sky-blue cushioned backrest & contoured headrest pivoting backward (-x)!
    const px = -7.5, pz = -2.0;
    for (let s = 0; s <= 21; s += 0.42) {
      for (let w = -2.2; w <= 2.2; w += 0.65) {
        const wx = px - s * sa + w * ca;
        const wz = pz + s * ca + w * sa;
        for (let wy = -6.8; wy <= 6.8; wy += 0.55) {
          let c = 7;
          if (w < -1.0) c = 5;
          else if (w > 1.2) c = 8;
          else if (wy > 6.0) c = 6;
          plot(Math.round(ox + (wx - wy)), Math.round(oy + (wx + wy) * 0.5 - wz), wx + wy + wz, c);
        }
      }
    }
    // Contoured sky-blue headrest cushion atop backrest
    const hx = px - 23 * sa, hz = pz + 23 * ca;
    for (let s = -2.5; s <= 2.5; s += 0.5) {
      for (let wy = -4.8; wy <= 4.8; wy += 0.5) {
        if (Math.hypot(s / 2.6, wy / 5.0) > 1.0) continue;
        const wx = hx - s * sa, wz = hz + s * ca;
        plot(Math.round(ox + (wx - wy)), Math.round(oy + (wx + wy) * 0.5 - wz), wx + wy + wz + 1.5, s > 0 ? 8 : 6);
      }
    }

    // 6. Dark pivot hub & sturdy white front armrest
    isoBox(-8.5, 6.8, -3.5, -5.5, 8.2, -0.5, () => 10, () => 10, () => 10);
    isoBox(-5.5, 7.2, -4.5, -3.5, 8.8, 1.5, () => 2, () => 4, () => 5);
    isoBox(2.5, 7.2, -4.5, 4.5, 8.8, 1.5, () => 2, () => 4, () => 5);
    isoBox(-6.0, 6.8, 1.2, 5.2, 9.2, 3.0, () => 2, () => 4, () => 5);

    flush();
    return canvas;
  };
})();
return dentalchair_iso;
}
]);
