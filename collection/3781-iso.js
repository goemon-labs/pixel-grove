window.pixelBatch("3781-iso",[
function(){
const magneticstirrer_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [20, 22, 38],      // 1: outline
    [255, 255, 255],   // 2: pure white / stir bar / glare
    [234, 240, 248],   // 3: white plate light
    [194, 206, 224],   // 4: white plate shade
    [148, 162, 184],   // 5: plate deep bevel
    [192, 228, 250],   // 6: glass beaker tint
    [136, 190, 224],   // 7: glass rim shade
    [32, 118, 202],    // 8: blue liquid deep
    [64, 166, 244],    // 9: blue liquid mid
    [132, 214, 255],   // 10: blue liquid vortex light
    [198, 240, 255],   // 11: foam / crest hi
    [72, 82, 102],     // 12: knob / dark tick
    [62, 218, 124],    // 13: green led
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 48;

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
    const spin = u * Math.PI * 8;
    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. White square magnetic stirrer hotplate base in crisp 2:1 iso
    isoBox(-17, -17, -20, 17, 17, -9,
      // Top ceramic heating plate (brightest white with circular placement mark)
      (x, y) => {
        if (x < -15.4 || y < -15.4) return 2;
        if (Math.hypot(x, y) > 12.2 && Math.hypot(x, y) < 13.4) return 4;
        return 3;
      },
      // Front-left face (+y): rotary knob dial + green power lamp
      (x, z) => {
        if (z > -10.5) return 2;
        if (z < -18.5) return 5;
        const dk = Math.hypot(x + 9.5, z + 14.5);
        if (dk <= 2.9) return (x < -9.5 && z > -14.5) ? 3 : 12;
        if (x >= 8 && x <= 11.2 && z >= -15.6 && z <= -13.2) return 13;
        return 4;
      },
      // Shaded right side face (+x)
      (y, z) => (z > -10.5 ? 4 : (z < -18.5 ? 5 : 5))
    );

    // 2. Clear cylindrical glass beaker seated on plate with swirling blue vortex funnel!
    const R = 12.6, z0 = -8.5, z1 = 22.5, zLiq = 14.0;
    for (let wz = z0; wz <= z1; wz += 0.42) {
      const k = (wz - z0) / (z1 - z0);
      const ry = R * 0.5;
      const yc = oy - wz;
      for (let x = Math.ceil(ox - R); x <= Math.floor(ox + R); x++) {
        const u0 = (x - ox) / R;
        if (Math.abs(u0) > 1) continue;
        const v = Math.sqrt(Math.max(0, 1 - u0 * u0));
        const sy = Math.round(yc + v * ry);
        const wx = (u0 + v) * R * 0.707;
        const wy = (v - u0) * R * 0.707;
        const d = wx + wy + wz;

        let c;
        // Upper glass lip rim
        if (wz > z1 - 1.8) {
          c = u0 < 0 ? 2 : 7;
        } else if (wz <= zLiq + 1.0) {
          // Swirling blue liquid with concave vortex column + foam wave
          const dip = Math.exp(-u0 * u0 * 5.8) * 5.2;
          const ripple = Math.sin(u0 * 5 + spin) * 0.85;
          const surf = zLiq - dip + ripple;
          if (wz > surf) {
            c = Math.abs(u0) > 0.78 ? 7 : 6;
          } else {
            c = 9;
            if (k < 0.16 || Math.abs(u0) > 0.74) c = 8;
            const funnelW = ((wz - z0) / (zLiq - z0)) * 0.48 + 0.16;
            const spiral = Math.sin((wz - z0) * 0.65 - spin + u0 * 3);
            if (Math.abs(u0) < funnelW && spiral > 0.05) c = 10;
            if (Math.abs(u0) < funnelW * 0.42 && wz > -3) c = 11;
            if (Math.abs(wz - surf) < 1.3) c = Math.abs(u0) > 0.3 ? 11 : 10;
          }
        } else {
          c = Math.abs(u0) > 0.78 ? 7 : 6;
        }
        // Crisp glass specular streak on left side & volume tick marks on right
        if (u0 > -0.78 && u0 < -0.66) c = 2;
        if (u0 > -0.64 && u0 < -0.54 && Math.round(wz) % 4 !== 0 && wz < z1 - 4) c = 11;
        if (u0 > 0.56 && u0 < 0.82 && wz > -4 && wz < z1 - 5 && Math.abs(Math.round(wz) % 5) === 0) {
          c = u0 < 0.7 ? 2 : 7;
        }
        plot(x, sy, d, c);
      }
    }

    // Beaker back upper rim arc & pouring spout lip
    for (let a = Math.PI; a <= Math.PI * 2; a += 0.04) {
      const wx = Math.cos(a) * R, wy = Math.sin(a) * R;
      plot(Math.round(ox + (wx - wy)), Math.round(oy + (wx + wy) * 0.5 - z1), wx + wy + z1 + 0.5, wx < 0 ? 2 : 7);
    }
    // Pouring spout lip upper-left
    plot(Math.round(ox - R - 1), Math.round(oy - z1), -R + z1, 2);
    plot(Math.round(ox - R - 2), Math.round(oy - z1), -R + z1, 2);
    plot(Math.round(ox - R - 1), Math.round(oy - z1 + 1), -R + z1, 6);

    // Swirling vortex top meniscus surface ellipse inside beaker
    for (let wy = -R + 1; wy <= R - 1; wy += 0.45) {
      for (let wx = -R + 1; wx <= R - 1; wx += 0.45) {
        const d = Math.hypot(wx, wy) / (R - 0.8);
        if (d > 1.0) continue;
        const ang = Math.atan2(wy, wx);
        const funnelDip = Math.exp(-d * d * 4.5) * 4.8;
        const wz = zLiq - funnelDip + Math.sin(ang * 2 - spin) * 0.6;
        let c = 9;
        const swirl = Math.sin(ang * 3 - d * 6 - spin);
        if (d > 0.84) c = 11;
        else if (d < 0.25) c = 8;
        else if (swirl > 0.35) c = 11;
        else if (swirl > -0.1) c = 10;
        plot(Math.round(ox + (wx - wy)), Math.round(oy + (wx + wy) * 0.5 - wz), wx + wy + wz + 0.3, c);
      }
    }

    // Spinning white pill magnetic stir bar visible through liquid at bottom center!
    const sbLen = 5.8;
    const cs = Math.cos(spin), sn = Math.sin(spin);
    for (let s = -sbLen; s <= sbLen; s += 0.5) {
      const wx = s * cs, wy = s * sn, wz = z0 + 1.2;
      const px = Math.round(ox + (wx - wy)), py = Math.round(oy + (wx + wy) * 0.5 - wz);
      plot(px, py, 999, Math.abs(s) > sbLen - 1.5 ? 11 : 2);
      plot(px, py + 1, 998, 4);
    }

    flush();
    return canvas;
  };
})();
return magneticstirrer_iso;
},
function(){
const seismograph_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [22, 22, 36],      // 1: outline
    [42, 48, 64],      // 2: metal base deep
    [68, 76, 98],      // 3: metal base mid
    [108, 120, 148],   // 4: metal base hi
    [156, 170, 194],   // 5: silver arm / cap mid
    [216, 226, 244],   // 6: silver arm hi
    [255, 255, 255],   // 7: paper pure white hi
    [232, 236, 244],   // 8: paper mid
    [192, 200, 214],   // 9: paper shade
    [172, 196, 218],   // 10: faint paper grid line
    [228, 42, 54],     // 11: red ink / pen body
    [255, 138, 138],   // 12: red pen hi
    [152, 28, 38],     // 13: red deep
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
    const quake = (ph) => {
      const s = Math.sin(ph * 1.45) * 3.8 + Math.sin(ph * 3.3) * 2.0;
      const env = Math.max(0.25, Math.pow(Math.sin(ph * 0.25), 2));
      return s * env;
    };
    const scrollPhase = u * Math.PI * 4;
    const penDx = quake(scrollPhase);
    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. Heavy metal 3D iso base plate
    isoBox(-20, -12, -19, 20, 12, -12,
      (x, y) => (x < -18 || y < -10 ? 5 : 4),
      (x, z) => (z > -13.2 ? 5 : (z < -17.5 ? 2 : 3)),
      () => 2
    );

    // 2. Upright sensor frame stanchion on left (-x) + silver pivot collar
    isoBox(-17.5, -3.5, -12, -12, 3.5, 19,
      () => 5, () => 4, () => 2
    );
    const pivX = -12, pivY = 3.5, pivZ = 4.5;
    for (let dz = -3.8; dz <= 3.8; dz += 0.5) {
      for (let dx = -3.8; dx <= 3.8; dx += 0.5) {
        if (Math.hypot(dx, dz) <= 3.8) {
          plot(Math.round(ox + (pivX + dx - pivY)), Math.round(oy + (pivX + dx + pivY) * 0.5 - (pivZ + dz)),
            pivX + dx + pivY + pivZ + dz + 3, dx - dz < 0 ? 6 : 5);
        }
      }
    }

    // 3. Rotating white paper drum cylinder (centered right-side at x=6, y=0) + caps & axle
    const dcx = 6.5, dcy = 0, dR = 11.2, dz0 = -10, dz1 = 19;
    const scx = ox + (dcx - dcy);
    for (let wz = dz0; wz <= dz1; wz += 0.42) {
      const yc = oy + (dcx + dcy) * 0.5 - wz;
      for (let x = Math.ceil(scx - dR); x <= Math.floor(scx + dR); x++) {
        const u0 = (x - scx) / dR;
        if (Math.abs(u0) > 1) continue;
        const v = Math.sqrt(Math.max(0, 1 - u0 * u0));
        const sy = Math.round(yc + v * dR * 0.5);
        const wx = dcx + (u0 + v) * dR * 0.707;
        const wy = dcy + (v - u0) * dR * 0.707;
        let c = 8;
        if (wz < dz0 + 1.5 || wz > dz1 - 1.5) c = u0 < 0 ? 6 : 5;
        else {
          if (u0 < -0.52 || u0 > 0.62) c = 9;
          else if (u0 > -0.35 && u0 < 0.18) c = 7;
          // Faint scrolling horizontal graph lines
          if (Math.floor((wz + u * 24 + 40) % 6) === 0 && Math.abs(u0) < 0.92) c = 10;
          // Drawn red seismic wave trail scrolling down paper!
          const wyWave = scrollPhase - (wz - 4.5) * 0.35;
          const targetU = quake(wyWave) / 10.5;
          if (wz > dz0 + 2 && wz < dz1 - 2 && Math.abs(u0 - targetU) < 0.085) c = 11;
        }
        plot(x, sy, wx + wy + wz, c);
      }
    }
    // Top metal drum cap disc + vertical axle pin
    for (let wy = -dR; wy <= dR; wy += 0.45) {
      for (let wx = -dR; wx <= dR; wx += 0.45) {
        if (wx * wx + wy * wy > dR * dR) continue;
        const px = Math.round(ox + (dcx + wx - (dcy + wy)));
        const py = Math.round(oy + (dcx + wx + dcy + wy) * 0.5 - dz1);
        plot(px, py, dcx + wx + dcy + wy + dz1 + 0.3, wx < 0 ? 6 : 5);
      }
    }
    isoBox(dcx - 1.2, dcy - 1.2, dz1, dcx + 1.2, dcy + 1.2, dz1 + 4.0, () => 6, () => 6, () => 5);

    // 4. Right drum support bracket pillar
    isoBox(16.5, -2.5, -12, 20, 2.5, 9, () => 5, () => 3, () => 2);

    // 5. Slender silver stylus arm extending from pivot across to vibrant vibrating red nib on drum!
    const nibX = dcx + penDx * 0.72, nibY = dcy + 11.4, nibZ = 4.5;
    for (let s = 0; s <= 26; s++) {
      const k = s / 26;
      const wx = pivX + (nibX - pivX) * k;
      const wy = pivY + (nibY - pivY) * k;
      const wz = pivZ + Math.sin(k * Math.PI) * 1.1;
      const px = Math.round(ox + (wx - wy));
      const py = Math.round(oy + (wx + wy) * 0.5 - wz);
      plot(px, py, wx + wy + wz + 12, 6);
      if (k < 0.85) plot(px, py + 1, wx + wy + wz + 11.5, 5);
    }

    // Vibrant red recording pen nib vibrating right on the trace line!
    const nx = Math.round(ox + (nibX - nibY)), ny = Math.round(oy + (nibX + nibY) * 0.5 - nibZ);
    for (let dy = -2; dy <= 2; dy++) {
      plot(nx, ny + dy, 999, dy < 0 ? 12 : (dy > 1 ? 13 : 11));
    }
    plot(nx - 1, ny, 999, 11); plot(nx + 1, ny, 999, 11);

    flush();
    return canvas;
  };
})();
return seismograph_iso;
},
function(){
const oscilloscope_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [18, 22, 32],      // 1: outline
    [118, 128, 146],   // 2: gray housing deep
    [164, 174, 192],   // 3: gray housing mid
    [212, 220, 234],   // 4: gray housing hi
    [34, 42, 54],      // 5: bezel / foot dark
    [18, 56, 36],      // 6: crt dark green
    [34, 86, 54],      // 7: crt grid lines
    [122, 236, 72],    // 8: lime wave mid
    [206, 255, 134],   // 9: lime wave bright core
    [255, 255, 255],   // 10: spark crest
    [232, 66, 68],     // 11: red terminal knob
    [250, 206, 68],    // 12: yellow knob accent
    [68, 168, 238],    // 13: blue knob accent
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
    const phase = u * Math.PI * 4;
    grid.fill(0);
    zbuf.fill(-1e9);

    const bx = 19, by = 13, zBot = -14, zTop = 14;

    // 4 rubber base feet
    for (const [fx0, fy0] of [[-bx + 2, -by + 2], [bx - 6, -by + 2], [-bx + 2, by - 5.5], [bx - 6, by - 5.5]]) {
      isoBox(fx0, fy0, zBot - 3, fx0 + 4, fy0 + 3.5, zBot + 0.5, () => 5, () => 1, () => 1);
    }

    // Main gray benchtop oscilloscope 3D iso chassis
    isoBox(-bx, -by, zBot, bx, by, zTop,
      // Top casing bright gray with subtle vent slots
      (x, y) => {
        if (x < -bx + 1.5 || y > by - 1.5) return 4;
        if (Math.abs(y + 7.5) < 0.7 && x > -8 && x < 8) return 2;
        if (Math.abs(y + 5.0) < 0.7 && x > -8 && x < 8) return 2;
        return 4;
      },
      // Front-left face (+y): CRT graticule screen w/ scrolling lime sine wave + colored knobs
      (x, z) => {
        if (z > zTop - 1.4 || x < -bx + 1.4) return 4;
        if (z < zBot + 1.4 || x > bx - 1.4) return 2;
        if (Math.abs(x - 6.8) < 0.6 && z > zBot + 2 && z < zTop - 2) return 2;
        // Left recessed dark-green CRT screen bezel
        if (x >= -16.5 && x <= 4.2 && z >= -10.5 && z <= 10.5) {
          if (x < -15.0 || x > 2.7 || z > 9.0 || z < -9.0) {
            return (z > 9.0 || x < -15.0) ? 2 : 5;
          }
          const k = (x + 14.8) / 17.2;
          const waveZ = Math.sin(k * Math.PI * 3 - phase) * 5.8;
          const dz = Math.abs(z - waveZ);
          if (dz < 0.8) return (Math.abs(waveZ) > 4.2) ? 10 : 9;
          if (dz < 1.7) return 8;
          const isGrid = (Math.abs(Math.round(x + 14.8) % 5) === 0) || (Math.abs(Math.round(z + 9) % 5) === 0);
          return isGrid ? 7 : 6;
        }
        // Right control panel rotary knobs & power dot
        const kn = [[12.5, 6.2, 13], [12.5, -0.5, 12], [11.2, -9.0, 11]];
        for (const [kx, kz, col] of kn) {
          const dk = Math.hypot(x - kx, z - kz);
          if (dk <= 2.3) return dk < 0.9 && z > kz ? 10 : (z < kz - 1.2 ? 5 : col);
        }
        if (x >= 9.5 && x <= 11.4 && z >= -5.5 && z <= -3.8) return 8;
        if (x >= 13.8 && x <= 15.6 && z >= -5.5 && z <= -3.8) return 5;
        return 3;
      },
      // Right side casing (+x): darker cool gray shade + vent grille slits
      (y, z) => {
        if (z > zTop - 1.4) return 3;
        if (y > -6 && y < 6 && z > -6 && z < 6 && (Math.round(z) % 3 === 0)) return 5;
        return 2;
      }
    );

    // Top metal carry handle bar
    isoBox(-9.5, -2.0, zTop, -7.2, 2.0, zTop + 2.5, () => 4, () => 3, () => 2);
    isoBox(7.2, -2.0, zTop, 9.5, 2.0, zTop + 2.5, () => 4, () => 3, () => 2);
    isoBox(-8.0, -1.6, zTop + 2.2, 8.0, 1.6, zTop + 4.0, () => 4, () => 3, () => 2);

    flush();
    return canvas;
  };
})();
return oscilloscope_iso;
},
function(){
const voltmeter_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [16, 18, 28],      // 1: outline
    [30, 34, 48],      // 2: black case deep
    [52, 58, 76],      // 3: black case mid
    [82, 92, 118],     // 4: bevel edge hi
    [255, 255, 255],   // 5: white dial face hi
    [232, 238, 246],   // 6: dial face mid
    [194, 204, 222],   // 7: dial shade / glass glare
    [118, 128, 146],   // 8: tick mark dark-gray
    [232, 46, 56],     // 9: red needle & terminal
    [255, 144, 142],   // 10: red hi
    [138, 26, 36],     // 11: red deep
    [152, 164, 186],   // 12: silver screw / center cap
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

  function isoCyl(cx, cy, z0, z1, r, fnSide, fnTop) {
    const scx = ox + (cx - cy);
    for (let z = z0; z <= z1; z += 0.45) {
      const ry = r * 0.5, yc = oy + (cx + cy) * 0.5 - z;
      for (let x = Math.ceil(scx - r); x <= Math.floor(scx + r); x++) {
        const u = (x - scx) / Math.max(0.001, r);
        if (Math.abs(u) > 1) continue;
        const v = Math.sqrt(Math.max(0, 1 - u * u));
        plot(x, Math.round(yc + v * ry), cx + cy + z + v * r, fnSide(u));
      }
    }
    const yc = oy + (cx + cy) * 0.5 - z1, ry = r * 0.5;
    for (let py = Math.floor(yc - ry - 1); py <= Math.ceil(yc + ry + 1); py++) {
      for (let px = Math.floor(scx - r - 1); px <= Math.ceil(scx + r + 1); px++) {
        const dx = px - ox, dy = py - oy;
        const wx = dx * 0.5 + (dy + z1), wy = (dy + z1) - dx * 0.5;
        const rx = wx - cx, ryw = wy - cy, d = Math.hypot(rx, ryw);
        if (d <= r) plot(px, py, wx + wy + z1 + 0.2, fnTop(rx / r, ryw / r, d / r));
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
    let ang;
    if (u < 0.42) {
      const k = u / 0.42;
      const eased = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      ang = -0.78 + eased * 1.38;
    } else if (u < 0.65) {
      ang = 0.60 + Math.sin((u - 0.42) * 55) * 0.06;
    } else {
      const k = (u - 0.65) / 0.35;
      const eased = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      ang = 0.60 - eased * 1.38;
    }
    grid.fill(0);
    zbuf.fill(-1e9);

    const x0 = -16, x1 = 16, y0 = -12, y1 = 14, zBase = -14;
    // Classic slanted lab voltmeter wedge: lower flat terminal deck in front (+y), tall sloped meter back (-y)
    const zBack = 18;
    const zSurface = (wy) => (wy > 4 ? -4.5 : (-4.5 + ((4 - wy) / 16) * (zBack + 4.5)));

    // Right side wedge (+x) shaded dark
    for (let wy = y0; wy <= y1; wy += 0.45) {
      const zt = zSurface(wy);
      for (let wz = zBase; wz <= zt; wz += 0.45) {
        plot(Math.round(ox + (x1 - wy)), Math.round(oy + (x1 + wy) * 0.5 - wz), x1 + wy + wz,
          wz > zt - 1.2 ? 4 : (wz < zBase + 1.5 ? 2 : 2));
      }
    }
    // Front-left lower skirt (+y)
    for (let wx = x0; wx <= x1; wx += 0.45) {
      const zt = zSurface(y1);
      for (let wz = zBase; wz <= zt; wz += 0.45) {
        plot(Math.round(ox + (wx - y1)), Math.round(oy + (wx + y1) * 0.5 - wz), wx + y1 + wz,
          wz > zt - 1.2 ? 4 : (wz < zBase + 1.5 ? 2 : 3));
      }
    }

    // Sloped top meter face + flat front terminal deck
    for (let wy = y0; wy <= y1; wy += 0.36) {
      const wz = zSurface(wy);
      for (let wx = x0; wx <= x1; wx += 0.36) {
        let c = 3;
        if (wx < x0 + 1.4 || wy < y0 + 1.4) c = 4;
        if (Math.abs(wy - 4.0) < 0.7) c = 2;
        else if (wy > 4.0 && wy < 5.0) c = 4;

        // Analog white meter dial cutout on sloped upper face (wy in [-10..2.2])
        if (wy >= -10.5 && wy <= 2.4 && wx >= -13.2 && wx <= 13.2) {
          const isRim = (wx < -12.0 || wx > 12.0 || wy < -9.3 || wy > 1.3);
          if (isRim) {
            c = (wy < -9.3 || wx < -12.0) ? 2 : 4;
          } else {
            // Polar coords centered at pivot (0, 1.3)
            const dx = wx;
            const dy = (1.3 - wy) * 1.45;
            const d = Math.hypot(dx, dy);
            const a = Math.atan2(dx, dy);
            c = wy < -7.5 ? 6 : 5;
            if (Math.abs(a) < 1.02) {
              if (Math.abs(d - 10.6) < 0.55) c = 8;
              if (Math.abs(d - 9.2) < 0.55 && a > 0.35) c = 9;
              const tick = Math.abs((((a + 1.0) * 6) % 1 + 1) % 1 - 0.5);
              if (d >= 10.6 && d <= 12.8 && tick > 0.42) c = 1;
            }
            if (Math.abs((wx + 8) + (wy + 9) * 0.8) < 1.3 && wy < -2.5) c = 7;
          }
        }
        plot(Math.round(ox + (wx - wy)), Math.round(oy + (wx + wy) * 0.5 - wz), wx + wy + wz, c);
      }
    }

    // Animated slender red needle pivoting across the sloped white dial face
    const sa = Math.sin(ang), ca = Math.cos(ang);
    for (let r = 0; r <= 12.2; r += 0.35) {
      const wx = sa * r;
      const wy = 1.3 - (ca * r) / 1.45;
      if (Math.abs(wx) < 11.8 && wy > -9.2 && wy < 1.3) {
        const wz = zSurface(wy);
        plot(Math.round(ox + (wx - wy)), Math.round(oy + (wx + wy) * 0.5 - wz), wx + wy + wz + 1.2, r > 9 ? 10 : 9);
      }
    }
    // Pivot cap covering needle root
    isoCyl(0, 1.3, -4.5, -3.0, 2.5, () => 2, (rx, ry) => (ry < 0 ? 12 : 2));

    // Prominent raised RED (left) and BLACK (right) binding post terminals on front deck
    isoCyl(-8.5, 9.2, -4.5, -0.5, 3.6,
      (u0) => (u0 < 0 ? 9 : 11),
      (rx, ry, d) => (d < 0.38 ? 12 : (d > 0.78 ? 11 : (rx < 0 && ry < 0 ? 10 : 9)))
    );
    isoCyl(8.5, 9.2, -4.5, -0.5, 3.6,
      (u0) => (u0 < 0 ? 3 : 2),
      (rx, ry, d) => (d < 0.38 ? 12 : (d > 0.78 ? 2 : (rx < 0 && ry < 0 ? 4 : 3)))
    );

    flush();
    return canvas;
  };
})();
return voltmeter_iso;
},
function(){
const vandegraaff_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [20, 22, 38],      // 1: outline
    [255, 255, 255],   // 2: pure white gleam / arc core
    [226, 234, 246],   // 3: silver sphere hi / white base light
    [176, 190, 212],   // 4: silver sphere mid / base shade
    [118, 134, 160],   // 5: silver sphere shade
    [78, 92, 118],     // 6: deep metal / belt
    [194, 230, 250],   // 7: clear column glass tint
    [138, 192, 228],   // 8: clear column shade
    [74, 206, 255],    // 9: electric spark cyan
    [168, 240, 255],   // 10: electric spark pale
    [232, 54, 62],     // 11: power switch red
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 47;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function setFx(px, py, c) {
    if (px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    fx[py * S + px] = c;
  }

  function isoBox(x0, y0, z0, x1, y1, z1, fnTop, fnLeft, fnRight, rad = 0) {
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
    const ok = (u, v, u0, v0, u1, v1) => {
      if (!rad) return true;
      const du = Math.max(0, u0 + rad - u, u - (u1 - rad));
      const dv = Math.max(0, v0 + rad - v, v - (v1 - rad));
      return du * du + dv * dv <= rad * rad;
    };
    for (let py = iy0; py <= iy1; py++) {
      for (let px = ix0; px <= ix1; px++) {
        const dx = px - ox, dy = py - oy;
        const tx = dx * 0.5 + (dy + z1), ty = (dy + z1) - dx * 0.5;
        if (tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1 && ok(tx, ty, x0, y0, x1, y1)) plot(px, py, tx + ty + z1, fnTop(tx, ty));
        const lx = y1 + dx, lz = (lx + y1) * 0.5 - dy;
        if (lx >= x0 && lx <= x1 && lz >= z0 && lz <= z1 && ok(lx, lz, x0, z0, x1, z1)) plot(px, py, lx + y1 + lz, fnLeft(lx, lz));
        const ry = x1 - dx, rz = (x1 + ry) * 0.5 - dy;
        if (ry >= y0 && ry <= y1 && rz >= z0 && rz <= z1 && ok(ry, rz, y0, z0, y1, z1)) plot(px, py, x1 + ry + rz, fnRight(ry, rz));
      }
    }
  }

  function isoCyl(cx, cy, z0, z1, r, fnSide, fnTop) {
    const scx = ox + (cx - cy);
    for (let z = z0; z <= z1; z += 0.42) {
      const k = z1 === z0 ? 0 : (z - z0) / (z1 - z0);
      const ry = r * 0.5, yc = oy + (cx + cy) * 0.5 - z;
      for (let x = Math.ceil(scx - r); x <= Math.floor(scx + r); x++) {
        const u = (x - scx) / Math.max(0.001, r);
        if (Math.abs(u) > 1) continue;
        const v = Math.sqrt(Math.max(0, 1 - u * u));
        const wx = cx + (u + v) * r * 0.707, wy = cy + (v - u) * r * 0.707;
        plot(x, Math.round(yc + v * ry), wx + wy + z, fnSide(u, k, z));
      }
    }
    if (fnTop) {
      const yc = oy + (cx + cy) * 0.5 - z1, ry = r * 0.5;
      for (let py = Math.floor(yc - ry - 1); py <= Math.ceil(yc + ry + 1); py++) {
        for (let px = Math.floor(scx - r - 1); px <= Math.ceil(scx + r + 1); px++) {
          const dx = px - ox, dy = py - oy;
          const wx = dx * 0.5 + (dy + z1), wy = (dy + z1) - dx * 0.5;
          const d = Math.hypot(wx - cx, wy - cy);
          if (d <= r) plot(px, py, wx + wy + z1 + 0.1, fnTop(d / r));
        }
      }
    }
  }

  function drawArc(x0, y0, side, seed) {
    let cx = x0, cy = y0;
    for (let i = 0; i < 6; i++) {
      const nx = cx + side * 2 + (((seed + i) % 2) * side);
      const ny = cy + (((i * 7 + seed * 3) % 5) - 2);
      for (let s = 0; s <= 4; s++) {
        const px = Math.round(cx + (nx - cx) * (s / 4));
        const py = Math.round(cy + (ny - cy) * (s / 4));
        if (px >= 5 && px <= S - 6 && py >= 5 && py <= 46) {
          setFx(px, py, s % 2 === 0 ? 2 : 10);
          setFx(px, py + 1, 9);
        }
      }
      cx = nx; cy = ny;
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
    const sparkL = (t % 18) < 5;
    const sparkR = ((t + 9) % 18) < 5;
    const flash = sparkL || sparkR;
    const beltOff = Math.floor(u * 12);
    grid.fill(0);
    fx.fill(0);
    zbuf.fill(-1e9);

    // 1. White compact rounded generator base housing
    isoBox(-14, -12, -21, 14, 12, -12,
      (x, y) => (x < -12 || y < -10 ? 2 : 3),
      (x, z) => {
        if (z > -13.5 || x < -12.5) return 2;
        if (z < -19.5) return 5;
        if (x >= -9.5 && x <= -6.8 && z >= -18 && z <= -15.5) return 11;
        if (x >= 5 && x <= 8.5 && z >= -18 && z <= -15.5) return 5;
        return 3;
      },
      (y, z) => (z < -19.5 ? 5 : 4),
      2.2
    );

    // 2. Metal base & top collar rings + clear cylindrical column with moving internal belt
    isoCyl(0, 0, -12, -9.5, 7.2, (u0) => (u0 < 0 ? 3 : 5), () => 4);
    isoCyl(0, 0, -9.5, 11.5, 5.4,
      (u0, k, z) => {
        if (u0 > -0.8 && u0 < -0.58) return 2;
        if (Math.abs(u0) < 0.42) return ((Math.round(z) + beltOff) % 4 === 0) ? 5 : 6;
        return Math.abs(u0) > 0.65 ? 8 : 7;
      },
      null
    );
    isoCyl(0, 0, 11.5, 13.5, 7.0, (u0) => (u0 < 0 ? 3 : 5), null);

    // 3. Large gleaming silver metal sphere dome on top!
    const sz = 23.0, r = 12.6;
    const scx = ox, scy = oy - sz;
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const nx = dx / r, ny = dy / r;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const lum = -nx * 0.55 - ny * 0.6 + nz * 0.6;
        let c = 4;
        if (lum > 0.85) c = 2;
        else if (lum > 0.45) c = 3;
        else if (lum < 0.0) c = 6;
        else if (lum < 0.25) c = 5;
        if (sparkL && nx < -0.58) c = flash ? 10 : 9;
        if (sparkR && nx > 0.58) c = flash ? 10 : 9;
        plot(Math.round(scx + dx), Math.round(scy + dy), sz + nz * r * 1.4, c);
      }
    }

    // 4. Alternating crackling icy-blue electrostatic sparks!
    if (sparkL) {
      drawArc(scx - 13, scy - 2, -1, t);
      if (t % 2 === 0) drawArc(scx - 12, scy + 5, -1, t + 3);
    }
    if (sparkR) {
      drawArc(scx + 13, scy - 2, 1, t + 1);
      if (t % 2 === 1) drawArc(scx + 12, scy + 5, 1, t + 5);
    }

    flush();
    return canvas;
  };
})();
return vandegraaff_iso;
},
function(){
const radiometer_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [22, 24, 40],      // 1: outline
    [255, 255, 255],   // 2: pure white vane / glare
    [214, 240, 255],   // 3: glass bulb tint pale
    [152, 206, 238],   // 4: glass rim shade
    [94, 148, 186],    // 5: glass deep edge
    [32, 36, 52],      // 6: black vane dark
    [68, 76, 98],      // 7: black vane sheen
    [186, 198, 218],   // 8: silver spindle needle
    [228, 238, 248],   // 9: white vane light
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

  function isoCyl(cx, cy, z0, z1, r0, r1, fnSide, fnTop) {
    const scx = ox + (cx - cy);
    for (let z = z0; z <= z1; z += 0.42) {
      const k = z1 === z0 ? 0 : (z - z0) / (z1 - z0);
      const r = r0 + (r1 - r0) * k, ry = r * 0.5;
      const yc = oy + (cx + cy) * 0.5 - z;
      for (let x = Math.ceil(scx - r); x <= Math.floor(scx + r); x++) {
        const u = (x - scx) / Math.max(0.001, r);
        if (Math.abs(u) > 1) continue;
        const v = Math.sqrt(Math.max(0, 1 - u * u));
        const wx = cx + (u + v) * r * 0.707, wy = cy + (v - u) * r * 0.707;
        plot(x, Math.round(yc + v * ry), wx + wy + z, fnSide(u, k));
      }
    }
    if (fnTop) {
      const yc = oy + (cx + cy) * 0.5 - z1, ry = r1 * 0.5;
      for (let py = Math.floor(yc - ry - 1); py <= Math.ceil(yc + ry + 1); py++) {
        for (let px = Math.floor(scx - r1 - 1); px <= Math.ceil(scx + r1 + 1); px++) {
          const dx = px - ox, dy = py - oy;
          const wx = dx * 0.5 + (dy + z1), wy = (dy + z1) - dx * 0.5;
          const d = Math.hypot(wx - cx, wy - cy);
          if (d <= r1) plot(px, py, wx + wy + z1 + 0.1, fnTop(d / r1));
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
    const spin = u * Math.PI * 2;
    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. Round flared clear glass pedestal foot & stem
    isoCyl(0, 0, -22, -17.5, 14.5, 11.5,
      (u0) => (u0 < -0.35 ? 2 : (u0 > 0.35 ? 5 : 4)),
      (d) => (d > 0.8 ? 4 : 3)
    );
    isoCyl(0, 0, -17.5, -7, 7.2, 4.0,
      (u0) => (u0 < -0.3 ? 2 : (u0 > 0.35 ? 5 : 3)), null
    );

    // 2. Clear vacuum glass sphere bulb (back shell)
    const bz = 9.0, R = 18.8;
    const scx = ox, scy = oy - bz;
    for (let dy = -19; dy <= 19; dy++) {
      for (let dx = -19; dx <= 19; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        let c = 3;
        if (d >= 16.8) c = (dx + dy < -6) ? 2 : 5;
        else if (d >= 14.8) c = 4;
        plot(scx + dx, scy + dy, -5 + (d > 15 ? 2 : 0), c);
      }
    }

    // Top glass knob finial
    isoCyl(0, 0, 27.5, 31.0, 2.8, 2.2, (u0) => (u0 < 0 ? 2 : 4), () => 2);

    // 3. Slender vertical silver spindle rising inside glass bulb
    for (let wz = -8; wz <= 11; wz += 0.5) {
      plot(scx, Math.round(oy - wz), 0, wz > 6 ? 2 : 8);
    }

    // 4. Four spinning diamond vanes (white face / black face) orbiting in true 3D iso!
    const armR = 11.2, vz = 8.5;
    for (let i = 0; i < 4; i++) {
      const a = spin + i * (Math.PI / 2);
      const ca = Math.cos(a), sa = Math.sin(a);
      const vx = ca * armR, vy = sa * armR;
      // Tangent vector of vane plane
      const tx = -sa, ty = ca;
      // Normal facing outward toward viewer (1, 1, 0) determines white vs black side
      const facing = ca + sa;
      const isWhite = (Math.sin(a - 0.785) > 0);
      // Connecting arm spoke
      for (let s = 0; s <= armR; s += 0.5) {
        const wx = ca * s, wy = sa * s;
        plot(Math.round(ox + (wx - wy)), Math.round(oy + (wx + wy) * 0.5 - vz), wx + wy + vz, 8);
      }
      // Diamond vane panel in 3D space
      for (let dz = -6.2; dz <= 6.2; dz += 0.45) {
        const hw = (1 - Math.abs(dz) / 6.5) * 5.4;
        for (let ds = -hw; ds <= hw; ds += 0.45) {
          const wx = vx + tx * ds * 0.5 + ca * ds * 0.85;
          const wy = vy + ty * ds * 0.5 + sa * ds * 0.85;
          const wz = vz + dz;
          let c = isWhite ? 9 : 6;
          if (isWhite && (ds < 0 || dz > 1)) c = 2;
          if (!isWhite && dz > 1 && ds < 0) c = 7;
          if (Math.abs(facing) < 0.05) c = 8;
          plot(Math.round(ox + (wx - wy)), Math.round(oy + (wx + wy) * 0.5 - wz), wx + wy + wz + 0.5, c);
        }
      }
    }

    // 5. Crisp fixed white specular reflection arc on upper-left of glass sphere
    for (let dy = -16; dy <= -4; dy++) {
      for (let dx = -16; dx <= -4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 12.2 && d < 14.3 && dx + dy > -23 && dx + dy < -15) {
          plot(scx + dx, scy + dy, 999, 2);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return radiometer_iso;
},
function(){
const gyroscope_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [26, 20, 32],      // 1: outline
    [164, 114, 34],    // 2: gold ring deep
    [224, 172, 54],    // 3: gold ring mid
    [255, 224, 108],   // 4: gold ring hi
    [255, 250, 208],   // 5: gold spark glint
    [98, 110, 134],    // 6: silver deep
    [156, 170, 194],   // 7: silver mid
    [214, 226, 244],   // 8: silver hi
    [255, 255, 255],   // 9: pure white shine
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 48;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function isoCyl(cx, cy, z0, z1, r0, r1, fnSide, fnTop) {
    const scx = ox + (cx - cy);
    for (let z = z0; z <= z1; z += 0.42) {
      const k = z1 === z0 ? 0 : (z - z0) / (z1 - z0);
      const r = r0 + (r1 - r0) * k, ry = r * 0.5;
      const yc = oy + (cx + cy) * 0.5 - z;
      for (let x = Math.ceil(scx - r); x <= Math.floor(scx + r); x++) {
        const u = (x - scx) / Math.max(0.001, r);
        if (Math.abs(u) > 1) continue;
        const v = Math.sqrt(Math.max(0, 1 - u * u));
        const wx = cx + (u + v) * r * 0.707, wy = cy + (v - u) * r * 0.707;
        plot(x, Math.round(yc + v * ry), wx + wy + z, fnSide(u, k));
      }
    }
    if (fnTop) {
      const yc = oy + (cx + cy) * 0.5 - z1, ry = r1 * 0.5;
      for (let py = Math.floor(yc - ry - 1); py <= Math.ceil(yc + ry + 1); py++) {
        for (let px = Math.floor(scx - r1 - 1); px <= Math.ceil(scx + r1 + 1); px++) {
          const dx = px - ox, dy = py - oy;
          const wx = dx * 0.5 + (dy + z1), wy = (dy + z1) - dx * 0.5;
          const d = Math.hypot(wx - cx, wy - cy);
          if (d <= r1) plot(px, py, wx + wy + z1 + 0.1, fnTop(d / r1));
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
    const prec = u * Math.PI * 2;
    const tilt = 0.34;
    const spin = u * Math.PI * 10;
    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. Small sturdy silver pedestal stand resting cleanly at origin
    isoCyl(0, 0, -19, -15.5, 10.5, 8.8,
      (u0) => (u0 < -0.3 ? 8 : (u0 > 0.35 ? 6 : 7)),
      (d) => (d > 0.72 ? 6 : 8)
    );
    isoCyl(0, 0, -15.5, -7.0, 3.8, 1.3,
      (u0) => (u0 < 0 ? 8 : 6), null
    );

    // 2. True 3D precessing tilted basis centered above pivot (0, 0, -7.0)
    const cp = Math.cos(prec), sp = Math.sin(prec);
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    // Axis of gyroscope precesses in a cone around vertical z
    const az = [st * cp, st * sp, ct];
    const ax = [ct * cp, ct * sp, -st];
    const ay = [-sp, cp, 0];
    const ctr = [az[0] * 16.5, az[1] * 16.5, -7.0 + az[2] * 16.5];
    const map = (u0, v0, w0) => {
      const wx = ctr[0] + ax[0] * u0 + ay[0] * v0 + az[0] * w0;
      const wy = ctr[1] + ax[1] * u0 + ay[1] * v0 + az[1] * w0;
      const wz = ctr[2] + ax[2] * u0 + ay[2] * v0 + az[2] * w0;
      return [Math.round(ox + (wx - wy)), Math.round(oy + (wx + wy) * 0.5 - wz), wx + wy + wz];
    };

    // Steel central spindle axle piercing golden outer gimbal and flywheel
    for (let w0 = -16.5; w0 <= 16.5; w0 += 0.45) {
      const [px, py, d] = map(0, 0, w0);
      plot(px, py, d, Math.abs(w0) > 13 ? 9 : 8);
      plot(px + 1, py, d - 0.1, 6);
    }

    // Thick spinning silver flywheel disc oriented perpendicular to tilted axis (w0 ~ 0)
    const discR = 11.2;
    for (let w0 = -2.4; w0 <= 2.4; w0 += 0.7) {
      for (let v0 = -discR; v0 <= discR; v0 += 0.55) {
        for (let u0 = -discR; u0 <= discR; u0 += 0.55) {
          const r2 = u0 * u0 + v0 * v0;
          if (r2 > discR * discR) continue;
          const [px, py, d] = map(u0, v0, w0);
          const ang = Math.atan2(v0, u0) + spin;
          const rr = Math.sqrt(r2);
          let c = 7;
          if (rr > 10.6) c = w0 > 0.8 ? 9 : (Math.sin(ang * 4) > 0.5 ? 9 : 8);
          else if (Math.sin(ang * 3) > 0.55) c = 9;
          else if (w0 > 1.2) c = 8;
          else if (w0 < -1.2) c = 6;
          plot(px, py, d, c);
        }
      }
    }

    // Two orthogonal gleaming golden gimbal rings wrapping the spinning disc!
    const ringR = 15.0;
    const drawRing = (fnPt) => {
      for (let i = 0; i < 110; i++) {
        const a = (i / 110) * Math.PI * 2;
        const [u0, v0, w0] = fnPt(a);
        const [px, py, d] = map(u0, v0, w0);
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (Math.hypot(dx, dy) > 1.4) continue;
            let c = 3;
            if (w0 > 5 || (u0 + v0 < -7)) c = 4;
            if (dx === 0 && dy === 0 && w0 > 10) c = 5;
            if (w0 < -7) c = 2;
            plot(px + dx, py + dy, d + 0.3, c);
          }
        }
      }
    };
    drawRing((a) => [Math.cos(a) * ringR, 0, Math.sin(a) * ringR]);
    drawRing((a) => [Math.cos(a) * 14.0, Math.sin(a) * 14.0, 0]);

    flush();
    return canvas;
  };
})();
return gyroscope_iso;
},
function(){
const galileothermometer_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [22, 24, 40],      // 1: outline
    [255, 255, 255],   // 2: crisp white glass gleam
    [220, 242, 255],   // 3: clear liquid pale tint
    [164, 212, 242],   // 4: glass rim mid
    [104, 158, 196],   // 5: glass rim deep
    [232, 56, 66],     // 6: red bulb mid
    [255, 148, 146],   // 7: red bulb hi
    [52, 138, 232],    // 8: blue bulb mid
    [146, 212, 255],   // 9: blue bulb hi
    [244, 198, 52],    // 10: yellow bulb mid
    [255, 240, 142],   // 11: yellow bulb hi
    [58, 198, 92],     // 12: green bulb mid
    [158, 248, 174],   // 13: green bulb hi
    [172, 184, 204],   // 14: silver pendant tag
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

  function isoCyl(cx, cy, z0, z1, r0, r1, fnSide, fnTop) {
    const scx = ox + (cx - cy);
    for (let z = z0; z <= z1; z += 0.42) {
      const k = z1 === z0 ? 0 : (z - z0) / (z1 - z0);
      const r = r0 + (r1 - r0) * k, ry = r * 0.5;
      const yc = oy + (cx + cy) * 0.5 - z;
      for (let x = Math.ceil(scx - r); x <= Math.floor(scx + r); x++) {
        const u = (x - scx) / Math.max(0.001, r);
        if (Math.abs(u) > 1) continue;
        const v = Math.sqrt(Math.max(0, 1 - u * u));
        const wx = cx + (u + v) * r * 0.707, wy = cy + (v - u) * r * 0.707;
        plot(x, Math.round(yc + v * ry), wx + wy + z, fnSide(u, k, z));
      }
    }
    if (fnTop) {
      const yc = oy + (cx + cy) * 0.5 - z1, ry = r1 * 0.5;
      for (let py = Math.floor(yc - ry - 1); py <= Math.ceil(yc + ry + 1); py++) {
        for (let px = Math.floor(scx - r1 - 1); px <= Math.ceil(scx + r1 + 1); px++) {
          const dx = px - ox, dy = py - oy;
          const wx = dx * 0.5 + (dy + z1), wy = (dy + z1) - dx * 0.5;
          const d = Math.hypot(wx - cx, wy - cy);
          if (d <= r1) plot(px, py, wx + wy + z1 + 0.1, fnTop(d / r1));
        }
      }
    }
  }

  function drawBulb(wx, wy, wz, cMid, cHi) {
    const cx = ox + (wx - wy), cy = oy + (wx + wy) * 0.5 - wz;
    const r = 4.4;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        let c = cMid;
        if (dx < 0 && dy < 0 && d < 3.0) c = cHi;
        if (dx === -2 && dy === -2) c = 2;
        plot(Math.round(cx + dx), Math.round(cy + dy), 500 + (r - d), c);
      }
    }
    // Silver counterweight pendant tag underneath
    const tx = Math.round(cx), ty = Math.round(cy + 5);
    plot(tx, ty, 501, 14);
    plot(tx - 1, ty + 1, 501, 14); plot(tx, ty + 1, 501, 14); plot(tx + 1, ty + 1, 501, 14);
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
    const sheenZ = -16 + ((u * 48) % 48);
    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. Flared round clear glass pedestal foot
    isoCyl(0, 0, -23, -19.5, 16.5, 12.2,
      (u0) => (u0 < -0.3 ? 2 : (u0 > 0.35 ? 5 : 4)),
      (d) => (d > 0.78 ? 4 : 3)
    );

    // 2. Slender vertical clear glass cylinder filled with crystal pale liquid
    isoCyl(0, 0, -19.5, 29.5, 10.6, 10.6,
      (u0, k, z) => {
        if (k > 0.90) return u0 < 0 ? 2 : 4;
        if (Math.abs(k - 0.88) < 0.025) return 2;
        if (Math.abs(u0) > 0.78) return 5;
        if (Math.abs(u0) > 0.58) return 4;
        return 3;
      },
      (d) => (d > 0.82 ? 2 : 4)
    );
    // Domed glass finial top cap
    isoCyl(0, 0, 29.5, 32.5, 9.6, 4.2, (u0) => (u0 < 0 ? 2 : 4), () => 2);

    // 3. Four colorful floating glass bulbs bobbing out of phase inside!
    const orbs = [
      { wx: -1.5, wy: 1.5, wz: 17 + Math.sin(u * Math.PI * 2) * 3.8, m: 6, h: 7 },
      { wx: 2.0, wy: -1.0, wz: 6 + Math.sin(u * Math.PI * 2 + 1.7) * 4.2, m: 8, h: 9 },
      { wx: -2.2, wy: -0.5, wz: -5 + Math.sin(u * Math.PI * 2 + 3.2) * 3.8, m: 10, h: 11 },
      { wx: 1.8, wy: 1.2, wz: -14 + Math.sin(u * Math.PI * 2 + 4.8) * 3.0, m: 12, h: 13 },
    ];
    for (const o of orbs) drawBulb(o.wx, o.wy, o.wz, o.m, o.h);

    // 4. Crisp vertical glass specular highlight & gliding white light sheen
    for (let wz = -17; wz <= 28; wz += 0.5) {
      const sy = Math.round(oy - wz);
      if (Math.abs(wz - sheenZ) < 6) {
        plot(ox - 7, sy, 999, 2);
        plot(ox - 6, sy, 999, 2);
      } else if ((Math.round(wz) & 1) === 0) {
        plot(ox - 7, sy, 999, 2);
      }
    }

    flush();
    return canvas;
  };
})();
return galileothermometer_iso;
},
function(){
const springscale_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [22, 24, 40],      // 1: outline
    [54, 134, 194],    // 2: sky blue body deep
    [96, 186, 242],    // 3: sky blue body mid
    [164, 224, 255],   // 4: sky blue body hi
    [255, 255, 255],   // 5: pure white gleam
    [136, 148, 174],   // 6: silver spring/hook deep
    [194, 208, 228],   // 7: silver mid
    [232, 46, 56],     // 8: red pointer
    [176, 126, 36],    // 9: gold weight deep
    [232, 182, 58],    // 10: gold weight mid
    [255, 228, 122],   // 11: gold weight hi
    [32, 46, 66],      // 12: inner slot dark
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

  function isoCyl(cx, cy, z0, z1, r, fnSide, fnTop) {
    const scx = ox + (cx - cy);
    for (let z = z0; z <= z1; z += 0.42) {
      const k = z1 === z0 ? 0 : (z - z0) / (z1 - z0);
      const ry = r * 0.5, yc = oy + (cx + cy) * 0.5 - z;
      for (let x = Math.ceil(scx - r); x <= Math.floor(scx + r); x++) {
        const u = (x - scx) / Math.max(0.001, r);
        if (Math.abs(u) > 1) continue;
        const v = Math.sqrt(Math.max(0, 1 - u * u));
        const wx = cx + (u + v) * r * 0.707, wy = cy + (v - u) * r * 0.707;
        plot(x, Math.round(yc + v * ry), wx + wy + z, fnSide(u, k, z));
      }
    }
    if (fnTop) {
      const yc = oy + (cx + cy) * 0.5 - z1, ry = r * 0.5;
      for (let py = Math.floor(yc - ry - 1); py <= Math.ceil(yc + ry + 1); py++) {
        for (let px = Math.floor(scx - r - 1); px <= Math.ceil(scx + r + 1); px++) {
          const dx = px - ox, dy = py - oy;
          const wx = dx * 0.5 + (dy + z1), wy = (dy + z1) - dx * 0.5;
          const d = Math.hypot(wx - cx, wy - cy);
          if (d <= r) plot(px, py, wx + wy + z1 + 0.1, fnTop(d / r));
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
    let pull = 0;
    if (u < 0.4) pull = Math.sin((u / 0.4) * Math.PI * 0.5) * 5.8;
    else if (u < 0.65) pull = 5.8 + Math.sin((u - 0.4) * Math.PI * 16) * 1.0;
    else pull = Math.cos(((u - 0.65) / 0.35) * Math.PI * 0.5) * 5.8;
    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. Silver top suspension ring tilted cleanly in 2:1 iso
    for (let a = 0; a < Math.PI * 2; a += 0.1) {
      const wx = Math.cos(a) * 4.2, wy = 0, wz = 29.0 + Math.sin(a) * 4.2;
      plot(Math.round(ox + (wx - wy)), Math.round(oy + (wx + wy) * 0.5 - wz), wx + wy + wz, Math.cos(a) < 0 ? 5 : 7);
      plot(Math.round(ox + (wx - wy)) + 1, Math.round(oy + (wx + wy) * 0.5 - wz), wx + wy + wz - 0.2, 6);
    }

    // 2. Sky-blue cylindrical scale housing tube with dark recessed gauge slot
    const pointerZ = 11.5 - pull;
    isoCyl(0, 0, -5, 25, 9.6,
      (u0, k, z) => {
        if (k < 0.08 || k > 0.92) return u0 < 0 ? 5 : 7;
        // Front vertical slot revealing dark cavity, coiled silver spring, and red pointer
        if (Math.abs(u0) <= 0.38 && k >= 0.14 && k <= 0.86) return 12;
        // Tick marks flanking slot
        if (Math.abs(u0) > 0.40 && Math.abs(u0) < 0.56 && k >= 0.15 && k <= 0.85 && Math.abs(Math.round(z) % 3) === 0) return 5;
        if (u0 < -0.58) return 4;
        if (u0 > 0.52) return 2;
        return 3;
      },
      (d) => (d > 0.8 ? 5 : 7)
    );

    // Stretching silver helical coil spring drawn inside vertical slot
    for (let i = 0; i <= 28; i++) {
      const k = i / 28;
      const sz = 21.5 - k * Math.max(4, 21.5 - pointerZ);
      const sx = Math.sin(k * 5 * Math.PI * 2) * 2.5;
      plot(Math.round(ox + sx), Math.round(oy - sz + 4.8), 900, i % 2 === 0 ? 5 : 7);
    }
    // Red sliding pointer marker across vertical slot
    for (let dx = -4; dx <= 4; dx++) {
      plot(ox + dx, Math.round(oy - pointerZ + 4.8), 950, 8);
    }
    plot(ox, Math.round(oy - pointerZ + 3.8), 950, 8);

    // 3. Extending bottom steel rod & curved silver hook
    for (let wz = -5; wz >= -10 - pull; wz -= 0.5) {
      plot(ox, Math.round(oy - wz + 4.8), 800, 7);
      plot(ox - 1, Math.round(oy - wz + 4.8), 800, 5);
    }
    const hz = -10 - pull;
    plot(ox, Math.round(oy - hz + 5.8), 850, 7);
    plot(ox + 1, Math.round(oy - hz + 6.8), 850, 6);
    plot(ox, Math.round(oy - hz + 7.8), 850, 7);
    plot(ox - 1, Math.round(oy - hz + 6.8), 850, 5);

    // 4. Gleaming golden cylindrical/spherical hanging weight suspended from hook!
    const wBot = -25.5 - pull, wTop = -13.5 - pull;
    isoCyl(0, 0, wBot, wTop, 9.2,
      (u0) => (u0 < -0.4 ? 11 : (u0 > 0.42 ? 9 : 10)),
      (d) => (d < 0.35 ? 5 : (d > 0.8 ? 9 : 11))
    );
    isoCyl(0, 0, wTop, wTop + 2.4, 3.0, (u0) => (u0 < 0 ? 11 : 9), () => 5);

    flush();
    return canvas;
  };
})();
return springscale_iso;
},
function(){
const cellmitosis_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [32, 26, 62],      // 1: outline
    [68, 162, 214],    // 2: cell rim deep sky
    [122, 212, 248],   // 3: cytoplasm mid sky
    [186, 238, 255],   // 4: cytoplasm pale translucent
    [244, 252, 255],   // 5: glossy membrane hi
    [76, 36, 146],     // 6: nucleus deep purple
    [128, 72, 212],    // 7: nucleus mid purple
    [188, 134, 248],   // 8: nucleus hi lavender
    [232, 206, 255],   // 9: nucleolus core glint
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const ox = 40, oy = 40;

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
    const split = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    const sep = split * 14.5;
    const cellR = 23.5 - split * 7.0;
    const nucSep = split * 15.0;
    const nucR = 9.0 - split * 2.4;
    grid.fill(0);

    // 3D oblique isometric dividing cell (flattened slightly in Z, splitting along the x-diagonal!)
    const dxA = 0.894, dyA = 0.447; // tilted slightly down-right along iso plane
    const lCx = -sep * dxA, lCy = -sep * dyA * 0.72;
    const rCx = sep * dxA, rCy = sep * dyA * 0.72;
    const nlCx = -nucSep * dxA, nlCy = -nucSep * dyA * 0.72;
    const nrCx = nucSep * dxA, nrCy = nucSep * dyA * 0.72;

    const thresh = split < 0.08 ? 1.85 : 1.0 + (1 - split) * 0.85;
    const nt = split < 0.1 ? 1.9 : 1.0 + (1 - split) * 0.9;

    for (let py = 4; py < S - 4; py++) {
      for (let px = 4; px < S - 4; px++) {
        const x = px - ox, y = py - oy;
        const dL = Math.hypot(x - lCx, (y - lCy) * 1.18);
        const dR = Math.hypot(x - rCx, (y - rCy) * 1.18);
        const field = (cellR * cellR) / Math.max(1, dL * dL + 4) + (cellR * cellR) / Math.max(1, dR * dR + 4);
        if (field < thresh) continue;

        let c = 3;
        // 3D translucent membrane dome shading: deeper underneath (+y), bright dome on top-left
        if (field < thresh * 1.25) c = y > 4 ? 2 : 3;
        if (field < thresh * 1.14) c = 2;
        else if (y < -2 && field > thresh * 1.55) c = 4;
        // Specular crescent on upper-left of each lobe
        if (y < -2 && ((x - lCx < -3 && dL < cellR * 0.8 && dL > cellR * 0.45) ||
                       (x - rCx < -3 && dR < cellR * 0.8 && dR > cellR * 0.45))) {
          c = (y < -7 && split < 0.65) ? 5 : 4;
        }
        // Subtle 3D thickness edge under bottom curve
        if (y > 0 && field < thresh * 1.32 && dL > cellR * 0.65 && dR > cellR * 0.65) c = 2;

        // Dividing purple nucleus metaball floating inside translucent 3D cell
        const ndL = Math.hypot(x - nlCx, (y - nlCy + 1) * 1.15);
        const ndR = Math.hypot(x - nrCx, (y - nrCy + 1) * 1.15);
        const nf = (nucR * nucR) / Math.max(1, ndL * ndL + 1) + (nucR * nucR) / Math.max(1, ndR * ndR + 1);
        if (nf >= nt) {
          c = 7;
          if (nf < nt * 1.35) c = 6;
          else if (ndL < nucR * 0.56 || ndR < nucR * 0.56) c = 8;
          if ((ndL < 2.2 && x <= nlCx && y <= nlCy) || (ndR < 2.2 && x <= nrCx && y <= nrCy)) c = 9;
        }
        grid[py * S + px] = c;
      }
    }

    // Subtle migrating organelle specks inside cytoplasm
    const dots = [[-11, -7], [-9, 8], [11, -6], [10, 7], [-5, 10], [6, -10]];
    for (const [dx, dy] of dots) {
      const mx = Math.round(ox + dx + Math.sign(dx) * split * 9.5);
      const my = Math.round(oy + dy * 0.85 * (1 - split * 0.2));
      if (mx >= 4 && mx < S - 4 && my >= 4 && my < S - 4) {
        const g = grid[my * S + mx];
        if (g === 3 || g === 4) grid[my * S + mx] = 2;
      }
    }

    flush();
    return canvas;
  };
})();
return cellmitosis_iso;
}
]);
