window.pixelBatch("3691-iso",[
function(){
const continueclock_iso = (() => {
  const S = 76;
  const N = 48;
  const cx = 38, cy = 54;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [26, 18, 36],     // 1 outline
    [138, 22, 38],    // 2 red deep
    [218, 46, 56],    // 3 red mid
    [255, 118, 114],  // 4 red light
    [22, 28, 56],     // 5 navy dark
    [38, 48, 86],     // 6 empty gauge track
    [26, 108, 214],   // 7 blue gauge deep
    [68, 168, 252],   // 8 blue gauge mid
    [164, 228, 255],  // 9 blue gauge bright
    [194, 138, 20],   // 10 yellow deep
    [252, 212, 48],   // 11 yellow mid
    [255, 244, 146],  // 12 yellow bright
    [255, 255, 255],  // 13 pure white glint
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

    let fillFrac = 1.0, arrowSpin = 0, glint = false;
    if (t <= 30) fillFrac = 1 - t / 30;
    else if (t <= 44) {
      const u = (t - 30) / 14;
      fillFrac = u;
      arrowSpin = u * Math.PI * 2;
      glint = u > 0.72;
    } else { fillFrac = 1; glint = true; }

    // Chunky extruded 3D red rounded-square bezel frame (clipped cleanly to rounded corners!)
    topFace(-15, 15, -4, 4, 38, 4);
    rightFace(-4, 4, 4, 34, 19, 2);
    leftFace(-19, 19, 0, 38, 4, (x, z) => {
      const rx = Math.max(0, Math.abs(x) - 15);
      const rz = Math.max(0, Math.abs(z - 19) - 15);
      if (rx * rx + rz * rz > 16) return 0;
      const irx = Math.max(0, Math.abs(x) - 12);
      const irz = Math.max(0, Math.abs(z - 19) - 12);
      if (irx * irx + irz * irz <= 9 && Math.abs(x) < 15 && z > 4 && z < 34) {
        if (irx * irx + irz * irz > 6 || Math.abs(x) > 14.1 || z < 4.9 || z > 33.1) return 1;
        // Circular blue progress ring
        const dx = x, dz = z - 19;
        const d = Math.hypot(dx, dz);
        if (d >= 9.2 && d <= 12.6) {
          if (d < 9.9 || d > 11.9) return 1;
          const a = (((Math.atan2(dx, dz) % (Math.PI * 2)) + Math.PI * 2)) % (Math.PI * 2);
          const frac = a / (Math.PI * 2);
          const active = (t <= 30) ? (frac >= (1 - fillFrac)) : (frac <= fillFrac);
          if (!active) return 6;
          return d < 10.8 ? 9 : d > 11.3 ? 7 : 8;
        }
        return 5;
      }
      return (z > 35.2 || x < -16.2) ? 4 : (z < 2.8 || x > 16.2) ? 2 : 3;
    });

    // Central rotating 3D yellow circular retry arrow
    for (let a = 0.25; a <= Math.PI * 1.56; a += 0.08) {
      const ra = a + arrowSpin - Math.PI * 0.5;
      const sp = proj(Math.cos(ra) * 5.6, 4.8, 19 - Math.sin(ra) * 5.6);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx * dx + dy * dy <= 1.2) plot(sp[0] + dx, sp[1] + dy, sp[2] + 1.5, (a < 0.85 || glint) ? 12 : (dy > 0 ? 10 : 11));
        }
      }
    }
    const hA = Math.PI * 1.58 + arrowSpin - Math.PI * 0.5;
    const tip = proj(Math.cos(hA) * 5.6, 5.2, 19 - Math.sin(hA) * 5.6);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) plot(tip[0] + dx, tip[1] + dy, tip[2] + 2.2, glint ? 13 : 12);
      }
    }

    if (glint) {
      const gp = proj(0, 5.2, 31.5);
      plot(gp[0], gp[1], gp[2] + 3, 13);
      plot(gp[0] - 1, gp[1], gp[2] + 3, 9);
      plot(gp[0] + 1, gp[1], gp[2] + 3, 9);
    }

    flush();
    return canvas;
  };
})();
return continueclock_iso;
},
function(){
const scorecounter_iso = (() => {
  const S = 82;
  const N = 40;
  const cx = 41, cy = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [18, 16, 28],     // 1 outline
    [34, 38, 54],     // 2 dark frame deep
    [60, 66, 90],     // 3 dark frame mid
    [102, 112, 142],  // 4 frame bevel hi
    [194, 138, 20],   // 5 star gold deep
    [252, 208, 52],   // 6 star gold mid
    [255, 244, 148],  // 7 star gold bright
    [18, 58, 42],     // 8 seg dim green
    [36, 178, 88],    // 9 seg lit green
    [118, 242, 138],  // 10 seg bright green
    [232, 255, 236],  // 11 seg mint peak
    [255, 255, 255],  // 12 white sparkle
    [22, 24, 34],     // 13 screen dark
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
  function inStar(x, y, outerR, innerR) {
    const a = Math.atan2(y, x) + Math.PI / 2;
    const d = Math.hypot(x, y);
    const sector = Math.PI / 5;
    let m = ((a % (2 * sector)) + 2 * sector) % (2 * sector);
    if (m > sector) m = 2 * sector - m;
    return d <= (outerR * innerR * Math.sin(sector)) / (innerR * Math.sin(m) + outerR * Math.sin(sector - m));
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

    const wavePos = (t / 28) * 7.5;
    const starBounce = (t >= 27 && t <= 37) ? Math.sin(((t - 27) / 10) * Math.PI) * 5.0 : 0;

    // Wide horizontal extruded 3D matte-black retro score counter housing
    topFace(-24, 24, -4.5, 4.5, 20, 4);
    rightFace(-4.5, 4.5, 0, 20, 24, 2);
    leftFace(-24, 24, 0, 20, 4.5, (x, z) => {
      // Recessed dark LCD display cavity on right side for 6 green LED bar segments
      if (x > -6 && x < 21 && z > 4 && z < 16) {
        if (x < -5 || x > 20 || z < 5 || z > 15) return 1;
        for (let i = 0; i < 6; i++) {
          const sx = -3.8 + i * 3.9;
          if (x >= sx && x <= sx + 2.8 && z > 6.5 && z < 13.5) {
            const dist = t <= 28 ? Math.abs(i - wavePos) : 10;
            let cTop = 9, cBot = 8;
            if (dist < 0.7) { cTop = 11; cBot = 10; }
            else if (dist < 1.5 || (t > 28 && t <= 34)) { cTop = 10; cBot = 9; }
            if (dist < 0.7 && z > 11.2 && Math.abs(x - (sx + 1.4)) < 0.7) return 12;
            return z > 10.5 ? cTop : cBot;
          }
        }
        return 13;
      }
      return (z > 18 || x < -22) ? 4 : (z < 2 || x > 22) ? 2 : 3;
    });

    // Sculpted 3D golden 5-point star badge bouncing on left front
    const stX = -15, stZ = 10 + starBounce;
    for (let dy = -6; dy <= 6; dy += 0.6) {
      for (let dx = -6; dx <= 6; dx += 0.6) {
        if (!inStar(dx, -dy, 5.8, 2.6)) continue;
        const sp = proj(stX + dx, 5.8, stZ + dy);
        let c = dy - dx > 1 ? 7 : dx - dy > 2 ? 5 : 6;
        if (starBounce >= 3 && Math.hypot(dx, dy) < 1.2) c = 12;
        plot(sp[0], sp[1], sp[2] + 1.8, c);
        plot(sp[0] + 1, sp[1], sp[2] + 1.2, 5);
      }
    }
    if (starBounce >= 3.5) {
      const sp = proj(stX, 6.2, stZ + 7);
      plot(sp[0], sp[1], sp[2] + 3, 12);
      plot(sp[0] - 4, sp[1] + 2, sp[2] + 3, 7);
      plot(sp[0] + 4, sp[1] + 2, sp[2] + 3, 7);
    }

    flush();
    return canvas;
  };
})();
return scorecounter_iso;
},
function(){
const highscoresash_iso = (() => {
  const S = 82;
  const N = 44;
  const cx = 41, cy = 58;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [32, 20, 38],     // 1 outline
    [186, 126, 22],   // 2 gold deep
    [248, 198, 52],   // 3 gold mid
    [255, 240, 134],  // 4 gold bright
    [255, 255, 255],  // 5 white sparkle
    [146, 24, 38],    // 6 red trim deep
    [224, 48, 58],    // 7 red trim mid
    [255, 118, 118],  // 8 red trim light
    [52, 162, 246],   // 9 sapphire gem
    [56, 204, 110],   // 10 emerald gem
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
  function drawStar(px, py, pz, size) {
    const sp = proj(px, py, pz);
    plot(sp[0], sp[1], sp[2] + 4, 5);
    if (size >= 2) {
      plot(sp[0] - 1, sp[1], sp[2] + 4, 5); plot(sp[0] + 1, sp[1], sp[2] + 4, 5);
      plot(sp[0], sp[1] - 1, sp[2] + 4, 5); plot(sp[0], sp[1] + 1, sp[2] + 4, 5);
    }
    if (size >= 3) {
      plot(sp[0] - 2, sp[1], sp[2] + 4, 4); plot(sp[0] + 2, sp[1], sp[2] + 4, 4);
      plot(sp[0], sp[1] - 2, sp[2] + 4, 4); plot(sp[0], sp[1] + 2, sp[2] + 4, 4);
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

    const sheenX = -20 + (t / N) * 44;
    const floatZ = Math.sin((t / N) * Math.PI * 2) * 3.0;

    // Back swallowtail red-gold ribbon tails
    leftFace(-24, -15, 2, 13, 0, (x, z) => (Math.abs(z - 7.5) < 3 && x < -20) ? 0 : (z > 10.5 || z < 4.5 ? 6 : 2), -0.8);
    leftFace(15, 24, 2, 13, 0, (x, z) => (Math.abs(z - 7.5) < 3 && x > 20) ? 0 : (z > 10.5 || z < 4.5 ? 6 : 2), -0.8);

    // Front thick horizontal gold banner ribbon with vivid red top/bottom borders
    topFace(-18, 18, -2.5, 2.5, 16, 8);
    rightFace(-2.5, 2.5, 4, 16, 18, 6);
    leftFace(-18, 18, 4, 16, 2.5, (x, z) => {
      if (z > 13.8 || z < 6.2) return z > 14.8 ? 8 : z < 5.2 ? 6 : 7;
      if (Math.abs(x) < 2.2 && z > 8 && z < 12) return (Math.abs(x) < 1.2 && z > 8.8 && z < 11.2) ? 4 : 7;
      if (Math.abs(z - 10) < 0.7 && Math.abs(x) < 12) return 2;
      if (Math.abs((x + z * 0.4) - sheenX) < 2.5) return 5;
      return z > 11.5 ? 4 : z < 8.5 ? 2 : 3;
    });

    // Floating 3D three-peaked golden crown above sash!
    const cz = 22 + floatZ;
    leftFace(-15, 15, cz, cz + 17, 2.5, (x, z) => {
      const ax = Math.abs(x);
      let topZ = cz + 8;
      if (ax < 4.8) topZ = cz + 16.5 - ax * 1.4;
      else if (ax >= 6.8 && ax <= 14.5) topZ = cz + 14.0 - Math.abs(ax - 11.2) * 1.6;
      else if (ax >= 4.8 && ax < 6.8) topZ = cz + 9.2;
      if (z > topZ) return 0;
      if (z > cz + 3 && z < cz + 6.5) {
        if (Math.abs(x) < 1.8) return 7;
        if (Math.abs(x + 8.5) < 1.8) return 9;
        if (Math.abs(x - 8.5) < 1.8) return 10;
      }
      if (Math.abs((x + z * 0.5) - sheenX) < 2.2) return 5;
      return (x < -4 || z > topZ - 1.8) ? 4 : (x > 6 || z < cz + 2.5) ? 2 : 3;
    }, 0.5);
    // 3D depth edge on crown back
    leftFace(-15, 15, cz, cz + 17, -1.5, (x, z) => {
      const ax = Math.abs(x);
      let topZ = cz + 8;
      if (ax < 4.8) topZ = cz + 16.5 - ax * 1.4;
      else if (ax >= 6.8 && ax <= 14.5) topZ = cz + 14.0 - Math.abs(ax - 11.2) * 1.6;
      else if (ax >= 4.8 && ax < 6.8) topZ = cz + 9.2;
      return z <= topZ ? 2 : 0;
    }, -0.5);
    // Pearl tips atop 3 crown peaks
    for (const [px, pz] of [[-11.2, cz + 14.8], [0, cz + 17.4], [11.2, cz + 14.8]]) {
      const sp = proj(px, 2.5, pz);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) plot(sp[0] + dx, sp[1] + dy, sp[2] + 2, dx + dy < 0 ? 5 : 4);
      }
    }

    const s1 = [0, 1, 2, 3, 2, 1, 0, 0][Math.floor(t / 5.5) % 8];
    const s2 = [0, 0, 1, 2, 3, 2, 1, 0][Math.floor(t / 5.5) % 8];
    if (s1 > 0) { drawStar(-19, 3, cz + 7, s1); drawStar(19, 3, cz + 3, s1); }
    if (s2 > 0) { drawStar(-15, 3, 18, s2); drawStar(16, 3, cz + 12, s2); }

    flush();
    return canvas;
  };
})();
return highscoresash_iso;
},
function(){
const questionblock_iso = (() => {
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
    [34, 20, 34],     // 1 outline
    [168, 72, 18],    // 2 orange deep
    [234, 118, 28],   // 3 orange mid
    [255, 168, 56],   // 4 orange light
    [194, 134, 20],   // 5 gold deep
    [248, 206, 52],   // 6 gold mid
    [255, 242, 140],  // 7 gold bright
    [255, 255, 255],  // 8 pure white glint
    [118, 52, 18],    // 9 rivet shadow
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
  function faceShade(u, v, baseC, hiC, shC, sheenShift) {
    const au = Math.abs(u), av = Math.abs(v);
    if (au > 11.2 || av > 11.2) return (u < -11.2 || v > 11.2) ? 7 : (u > 11.2 || v < -11.2) ? 5 : 6;
    if (au > 10.3 || av > 10.3) return 9;
    // 4 corner metal rivets (NO text, NO symbol!)
    if ((Math.abs(au - 8.2) < 1.2) && (Math.abs(av - 8.2) < 1.2)) return (u < 0 && v > 0) ? 8 : 5;
    if (Math.abs((u - v) - sheenShift) < 3.0) return hiC;
    if (Math.abs((u - v) - (sheenShift - 4)) < 1.2 && u < 0 && v > 0) return 7;
    return (u > 8 || v < -8) ? shC : baseC;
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
        plot(sx, sy, x + y + z, fn(x, y));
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
        plot(sx, sy, x + y + z, fn(x, z));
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
        plot(sx, sy, x + y + z, fn(y, z));
      }
    }
  }
  function drawSpark(px, py, pz, big) {
    const sp = proj(px, py, pz);
    plot(sp[0], sp[1], sp[2] + 6, 8);
    plot(sp[0] - 1, sp[1], sp[2] + 6, big ? 8 : 7);
    plot(sp[0] + 1, sp[1], sp[2] + 6, big ? 8 : 7);
    plot(sp[0], sp[1] - 1, sp[2] + 6, big ? 8 : 7);
    plot(sp[0], sp[1] + 1, sp[2] + 6, big ? 8 : 7);
    if (big) {
      plot(sp[0] - 2, sp[1], sp[2] + 6, 7); plot(sp[0] + 2, sp[1], sp[2] + 6, 7);
      plot(sp[0], sp[1] - 2, sp[2] + 6, 7); plot(sp[0], sp[1] + 2, sp[2] + 6, 7);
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

    let dz = 0;
    if (t >= 6 && t <= 16) dz = Math.sin(((t - 6) / 10) * Math.PI) * 10;
    else if (t > 16 && t <= 20) dz = -Math.sin(((t - 16) / 4) * Math.PI) * 2;
    const sh = dz > 2 ? 4 : 0;

    const r = 13.5;
    topFace(-r, r, -r, r, 27 + dz, (x, y) => faceShade(x, -y, 4, 7, 3, sh));
    leftFace(-r, r, dz, 27 + dz, r, (x, z) => faceShade(x, z - (13.5 + dz), 3, 4, 2, sh));
    rightFace(-r, r, dz, 27 + dz, r, (y, z) => faceShade(y, z - (13.5 + dz), 2, 3, 9, sh));

    if (t >= 9 && t <= 22) {
      const u = (t - 9) / 13;
      const arc = Math.sin(u * Math.PI);
      drawSpark(-8 - u * 4, 0, 32 + arc * 7, u < 0.6);
      drawSpark(0, 0, 34 + arc * 8, u < 0.75);
      drawSpark(8 + u * 4, 0, 32 + arc * 7, u < 0.6);
    }

    flush();
    return canvas;
  };
})();
return questionblock_iso;
},
function(){
const retrocontroller_iso = (() => {
  const S = 82;
  const N = 40;
  const cx = 41, cy = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [28, 22, 40],     // 1 outline
    [146, 154, 174],  // 2 body gray deep
    [206, 212, 226],  // 3 body gray mid
    [248, 250, 255],  // 4 body white top
    [60, 66, 86],     // 5 center bezel dark
    [94, 102, 128],   // 6 bezel mid gray
    [32, 34, 48],     // 7 black D-pad deep
    [66, 70, 92],     // 8 black D-pad hi
    [164, 24, 38],    // 9 red button deep
    [234, 48, 58],    // 10 red button mid
    [255, 134, 130],  // 11 red button hi
    [255, 255, 255],  // 12 pure white flash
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
  function drawBtn(bx, by, pressed) {
    const h = pressed ? 1.0 : 2.5;
    topFace(bx - 3.6, bx + 3.6, by - 3.6, by + 3.6, 5.4, (x, y) => Math.hypot(x - bx, y - by) <= 3.5 ? 5 : 0, 0.3);
    for (let z = 5.4; z <= 5.4 + h; z += 0.6) {
      topFace(bx - 2.6, bx + 2.6, by - 2.6, by + 2.6, z, (x, y) => {
        const d = Math.hypot(x - bx, y - by);
        if (d > 2.5) return 0;
        if (z < 5.4 + h - 0.5) return 9;
        if (x - bx < -0.5 && y - by < -0.5) return 12;
        return pressed ? 11 : (x - bx + (y - by) > 1.5 ? 9 : 10);
      }, 0.8 + z * 0.05);
    }
    if (pressed) {
      const sp = proj(bx, by, 7.6);
      plot(sp[0] - 3, sp[1] - 2, sp[2] + 3, 12);
      plot(sp[0] + 3, sp[1] - 2, sp[2] + 3, 12);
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

    const pressB = (t >= 4 && t <= 9) || (t >= 24 && t <= 29);
    const pressA = (t >= 13 && t <= 18) || (t >= 33 && t <= 38);
    const tiltR = (t >= 10 && t <= 20);

    // Thick rounded-rectangle white & gray retro gamepad lying in 2:1 iso
    for (let z = 0; z <= 5.4; z += 0.65) {
      const isTop = z > 4.8;
      topFace(-22, 22, -10.5, 10.5, z, (x, y) => {
        const rx = Math.max(0, Math.abs(x) - 16);
        const ry = Math.max(0, Math.abs(y) - 4.5);
        if (rx * rx + ry * ry > 36) return 0;
        if (!isTop) return (z < 1.2 || x > 14) ? 2 : 3;
        // Recessed center dark faceplate inlay
        if (Math.abs(x) < 18.5 && Math.abs(y) < 7.5) {
          const irx = Math.max(0, Math.abs(x) - 14.5);
          const iry = Math.max(0, Math.abs(y) - 3.5);
          if (irx * irx + iry * iry <= 16) {
            // Center start/select pills
            if (y > 1.2 && y < 3.4 && ((x > -4.2 && x < -1.0) || (x > 1.0 && x < 4.2))) return 7;
            if (Math.abs(x) < 5.2 && (y < -2.2 || y > 4.5)) return 5;
            return y < -5 ? 5 : 6;
          }
        }
        return (x < -17 || y < -8) ? 4 : 3;
      }, z * 0.05);
    }

    // Raised matte-black D-pad cross on left (tilts down-right when pressed)
    const dx = -12.5, dy = 0.5;
    topFace(dx - 5.2, dx + 5.2, dy - 5.2, dy + 5.2, 5.4, (x, y) => Math.hypot(x - dx, y - dy) <= 5 ? 5 : 0, 0.3);
    for (let z = 5.4; z <= 7.2; z += 0.6) {
      topFace(dx - 4.2, dx + 4.2, dy - 4.2, dy + 4.2, z, (x, y) => {
        const lx = x - dx, ly = y - dy;
        const inCross = (Math.abs(lx) < 1.6 && Math.abs(ly) < 4.2) || (Math.abs(ly) < 1.6 && Math.abs(lx) < 4.2);
        if (!inCross) return 0;
        if (Math.abs(lx) < 0.9 && Math.abs(ly) < 0.9) return 5;
        if (tiltR && lx > 1.6) return 1;
        return z > 6.6 ? 8 : 7;
      }, 0.8 + z * 0.05);
    }

    // Right pair of glossy RED round action buttons (B and A)
    drawBtn(8.2, 2.2, pressB);
    drawBtn(15.2, -1.8, pressA);

    flush();
    return canvas;
  };
})();
return retrocontroller_iso;
},
function(){
const livescounter_iso = (() => {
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
    [24, 18, 38],     // 1 outline
    [26, 108, 184],   // 2 hull cyan deep
    [68, 178, 246],   // 3 hull cyan mid
    [156, 228, 255],  // 4 hull cyan light
    [164, 24, 38],    // 5 wing red deep
    [234, 52, 62],    // 6 wing red mid
    [255, 134, 130],  // 7 wing red light
    [255, 255, 255],  // 8 pure white blink / glint
    [252, 212, 58],   // 9 engine flame gold
    [232, 238, 248],  // 10 hull silver rim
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
  const ship = [
    "....A....",
    "...AAA...",
    "...BBB...",
    "..BBWBB..",
    "..BWWCB..",
    "..BBBBB..",
    ".RBBCCBR.",
    ".RBBBBBR.",
    "RRBBCCBRR",
    "RR.BBB.RR",
    "R..R.R..R"
  ];
  function drawShip3D(sx, sy, sz, blinkWhite, flameLen) {
    const h = ship.length;
    for (let r = 0; r < h; r++) {
      const row = ship[r];
      const z = sz + (h - 1 - r) * 1.9;
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === '.') continue;
        const x = sx + (c - 4) * 1.6;
        let colF = 3, colS = 2;
        if (blinkWhite) { colF = 8; colS = 10; }
        else if (ch === 'A') { colF = 10; colS = 3; }
        else if (ch === 'B') { colF = c < 4 ? 4 : c > 5 ? 2 : 3; colS = 2; }
        else if (ch === 'C') { colF = 2; colS = 2; }
        else if (ch === 'W') { colF = 8; colS = 4; }
        else if (ch === 'R') { colF = c < 4 ? 7 : c > 6 ? 5 : 6; colS = 5; }
        for (let dy = -2; dy <= 2; dy += 1.0) {
          const sp = proj(x, sy + dy, z);
          plot(sp[0], sp[1], sp[2], dy > 1.2 ? colF : colS);
          plot(sp[0], sp[1] + 1, sp[2] - 0.1, dy > 1.2 ? colF : colS);
          plot(sp[0] + 1, sp[1], sp[2] - 0.1, dy > 1.2 ? colF : colS);
        }
      }
    }
    if (flameLen > 0) {
      const fp1 = proj(sx - 1.5, sy, sz - 1.8);
      const fp2 = proj(sx + 1.5, sy, sz - 1.8);
      plot(fp1[0], fp1[1], fp1[2] + 1, 9);
      plot(fp2[0], fp2[1], fp2[2] + 1, 9);
      if (flameLen > 1) {
        const fp3 = proj(sx, sy, sz - 3.6);
        plot(fp3[0], fp3[1], fp3[2] + 1, 8);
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

    const flame = (t % 4 < 2) ? 2 : 1;
    const blinkWhite = (t >= 8 && t <= 11) || (t >= 18 && t <= 21);
    const hop = (t >= 7 && t <= 24) ? Math.sin(((t - 7) / 17) * Math.PI) * 8.5 : 0;

    drawShip3D(-20, 0, 4, false, flame);
    drawShip3D(0, 0, 4, false, flame);
    drawShip3D(20, 0, 4 + hop, blinkWhite, flame);

    flush();
    return canvas;
  };
})();
return livescounter_iso;
},
function(){
const charaselect_iso = (() => {
  const S = 76;
  const N = 44;
  const cx = 38, cy = 54;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [20, 18, 36],     // 1 outline
    [22, 34, 82],     // 2 navy deep
    [34, 56, 134],    // 3 navy mid
    [66, 102, 198],   // 4 bevel light
    [20, 24, 48],     // 5 slot dark
    [226, 56, 66],    // 6 red
    [52, 152, 244],   // 7 blue
    [52, 198, 106],   // 8 green
    [168, 76, 224],   // 9 purple
    [255, 255, 255],  // 10 pure white
    [194, 142, 20],   // 11 cursor yellow deep
    [252, 214, 52],   // 12 cursor yellow mid
    [255, 246, 154],  // 13 cursor yellow bright
    [255, 134, 134],  // 14 red hi
    [138, 214, 255],  // 15 blue hi
    [138, 240, 154],  // 16 green hi
    [214, 152, 248],  // 17 purple hi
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
  function silCol(lx, lz, c, h, v) {
    const dHead = Math.hypot(lx, lz - 2.0);
    if (dHead <= 2.9) return lx < -0.5 && lz > 2.4 ? h : c;
    if (v === 0 && lz > 4.0 && lz < 5.7 && (Math.abs(lx) < 0.8 || Math.abs(Math.abs(lx) - 1.8) < 0.6)) return h;
    if (v === 1 && lz > 3.8 && lz < 5.2 && Math.abs(lx) < 3.8) return h;
    if (v === 2 && lz > 3.5 && lz < 5.5 && Math.abs(lx) < 1.7) return h;
    if (v === 3 && lz > 3.8 && lz < 5.7 && Math.abs(Math.abs(lx) - 2.4) < 1.1) return h;
    if (lz < -0.6 && lz > -6.0 && Math.abs(lx) < 5.2 - (lz + 6.0) * 0.45) return lx < -1.3 ? h : c;
    return 0;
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

  const slots = [
    { cx: -8.2, cz: 27.2, c: 6, h: 14, v: 0 },
    { cx: 8.2, cz: 27.2, c: 7, h: 15, v: 1 },
    { cx: 8.2, cz: 10.8, c: 9, h: 17, v: 3 },
    { cx: -8.2, cz: 10.8, c: 8, h: 16, v: 2 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    const activeIdx = Math.floor(t / 11) % 4;
    const pulse = (t % 11 < 5) ? 13 : 12;
    const act = slots[activeIdx];

    topFace(-15.2, 15.2, -3.5, 3.5, 38, 4);
    rightFace(-3.5, 3.5, 3.8, 34.2, 19, 2);
    leftFace(-19, 19, 0, 38, 3.5, (x, z) => {
      const rx = Math.max(0, Math.abs(x) - 15.2);
      const rz = Math.max(0, Math.abs(z - 19) - 15.2);
      if (rx * rx + rz * rz > 14.5) return 0;
      if (Math.abs(x) > 16.9 || z > 35.9 || z < 2.1) return (x > 16.9 || z < 2.1) ? 2 : 4;
      if (Math.abs(x) > 16.0 || z > 35.0 || z < 3.0) return (x > 16.0 || z < 3.0) ? 4 : 10;
      const adx = Math.abs(x - act.cx), adz = Math.abs(z - act.cz);
      if (adx <= 7.8 && adz <= 7.8 && (adx > 6.2 || adz > 6.2)) {
        if (adx > 6.8 && adz > 6.8) return 10;
        return (x < act.cx || z > act.cz) ? pulse : 11;
      }
      for (const s of slots) {
        const lx = x - s.cx, lz = z - s.cz;
        if (Math.abs(lx) <= 6.8 && Math.abs(lz) <= 6.8) {
          if (Math.abs(lx) > 6.1 || Math.abs(lz) > 6.1) return 1;
          const sc = silCol(lx, lz, s.c, s.h, s.v);
          return sc || 5;
        }
      }
      return 3;
    });

    flush();
    return canvas;
  };
})();
return charaselect_iso;
},
function(){
const menucursor_iso = (() => {
  const S = 82;
  const N = 36;
  const cx = 41, cy = 41;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [18, 16, 28],     // 1 bold dark outline
    [194, 206, 228],  // 2 silver bevel shadow
    [238, 244, 255],  // 3 bright crisp white mid
    [255, 255, 255],  // 4 pure white
    [255, 246, 174],  // 5 warm tip shine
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
  function flush() {
    out.set(col);
    // Bold 2px retro RPG cursor outline
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        let hit = false;
        for (let dy = -2; dy <= 2 && !hit; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy <= 4.2 && col[(y + dy) * S + (x + dx)]) { hit = true; break; }
          }
        }
        if (hit) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    const bounce = Math.sin((t / N) * Math.PI * 4) * 3.8 + Math.sin((t / N) * Math.PI * 2) * 1.4;
    const tipGlow = Math.cos((t / N) * Math.PI * 4) > 0.35;

    // Thick extruded 3D right-pointing RPG arrow cursor with clean inward notch
    const xBase = -18 + bounce;
    const lenMax = 38;
    const halfH = 18;
    for (let y = -4; y <= 4; y += 0.65) {
      const isFront = y > 3.2;
      const isBack = y < -3.2;
      for (let lz = -halfH; lz <= halfH; lz += 0.6) {
        const az = Math.abs(lz);
        const len = (1 - az / halfH) * lenMax;
        const notch = az < 5.5 ? (1 - az / 6.0) * 3.8 : 0;
        for (let lx = notch; lx <= len; lx += 0.65) {
          const isEdge = lx < notch + 0.8 || lx > len - 0.9 || Math.abs(az - (1 - lx / lenMax) * halfH) < 0.9;
          if (!isFront && !isBack && !isEdge) continue;
          let c = 3;
          if (!isFront) c = lz > 2 ? 4 : 2;
          else if (lz > 4) c = 4;
          else if (lz < -6 || (lx < notch + 3.5 && lz < 0)) c = 2;
          if (lx > lenMax - 8 && az < 4.5) c = tipGlow ? 5 : 4;
          const sp = proj(xBase + lx, y, lz);
          plot(sp[0], sp[1], sp[2], c);
        }
      }
    }

    if (tipGlow) {
      const tp = proj(xBase + lenMax - 3, 4.5, 0);
      plot(tp[0], tp[1], tp[2] + 3, 4);
      plot(tp[0] - 2, tp[1] - 1, tp[2] + 3, 4);
      plot(tp[0] - 2, tp[1] + 1, tp[2] + 3, 4);
    }

    flush();
    return canvas;
  };
})();
return menucursor_iso;
},
function(){
const cheatcodebar_iso = (() => {
  const S = 82;
  const N = 44;
  const cx = 41, cy = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [18, 16, 28],     // 1 outline
    [40, 42, 60],     // 2 plate deep
    [66, 70, 96],     // 3 plate mid
    [108, 116, 148],  // 4 plate bevel light
    [186, 198, 222],  // 5 white arrow shade
    [255, 255, 255],  // 6 pure white arrow
    [164, 24, 38],    // 7 red deep
    [234, 48, 58],    // 8 red mid
    [255, 134, 130],  // 9 red light
    [206, 148, 22],   // 10 gold deep
    [252, 214, 54],   // 11 gold mid
    [255, 246, 154],  // 12 gold flash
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
  function inArrow(lx, lz, dir) {
    if (dir === 0) return (lz >= 0 && Math.abs(lx) <= (3.2 - lz)) || (lz < 0 && lz >= -3.0 && Math.abs(lx) <= 1.2);
    if (dir === 1) return (lz <= 0 && Math.abs(lx) <= (3.2 + lz)) || (lz > 0 && lz <= 3.0 && Math.abs(lx) <= 1.2);
    if (dir === 2) return (lx <= 0 && Math.abs(lz) <= (3.2 + lx)) || (lx > 0 && lx <= 3.0 && Math.abs(lz) <= 1.2);
    return (lx >= 0 && Math.abs(lz) <= (3.2 - lx)) || (lx < 0 && lx >= -3.0 && Math.abs(lz) <= 1.2);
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

    const allFlash = (t >= 28 && t <= 35);
    const stepPos = (t < 28) ? (t / 28) * 6 : -10;
    const xs = [-16.5, -8.5, -0.5, 7.5, 16.5];

    topFace(-24, 24, -4.5, 4.5, 19, allFlash ? 12 : 4);
    rightFace(-4.5, 4.5, 1, 19, 24, allFlash ? 10 : 2);
    leftFace(-24, 24, 1, 19, 4.5, (x, z) => {
      if (Math.abs(x) < 21.8 && z > 3.2 && z < 16.8) {
        if (Math.abs(x) > 21.0 || z < 4.0 || z > 16.0) return allFlash ? 11 : 1;
        // 4 directional raised arrows: UP, DOWN, LEFT, RIGHT
        for (let i = 0; i < 4; i++) {
          const lx = x - xs[i], lz = z - 10;
          if (Math.abs(lx) < 3.6 && Math.abs(lz) < 3.6 && inArrow(lx, lz, i)) {
            const dist = Math.abs(i - stepPos);
            const lit = allFlash ? 2 : (dist < 0.7 ? 2 : dist < 1.4 ? 1 : 0);
            const cMain = lit === 2 ? 12 : lit === 1 ? 11 : 6;
            const cSh = lit > 0 ? 10 : 5;
            return lz > 0 ? cMain : cSh;
          }
        }
        // Round RED action button on right end
        const bx = x - xs[4], bz = z - 10;
        const d = Math.hypot(bx, bz);
        if (d <= 3.3) {
          const btnLit = allFlash || Math.abs(4 - stepPos) < 0.9;
          if (bx < -0.5 && bz > 0.8) return 6;
          return btnLit ? (bz - bx > 0 ? 12 : 11) : (bz - bx > 0.5 ? 9 : bx - bz > 1.5 ? 7 : 8);
        }
        return allFlash ? 10 : 2;
      }
      return (z > 17 || x < -22) ? (allFlash ? 12 : 4) : (z < 2.8 || x > 22) ? (allFlash ? 10 : 2) : (allFlash ? 10 : 3);
    });

    flush();
    return canvas;
  };
})();
return cheatcodebar_iso;
},
function(){
const stagecourse_iso = (() => {
  const S = 82;
  const N = 44;
  const cx = 41, cy = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [28, 20, 38],     // 1 outline
    [164, 24, 38],    // 2 red deep
    [232, 48, 58],    // 3 red mid
    [255, 134, 130],  // 4 red light
    [26, 82, 182],    // 5 blue deep
    [58, 146, 246],   // 6 blue mid
    [146, 214, 255],  // 7 blue light
    [194, 142, 20],   // 8 gold deep
    [252, 212, 48],   // 9 gold mid
    [255, 244, 148],  // 10 gold hi
    [255, 255, 255],  // 11 white travel orb
    [206, 216, 236],  // 12 node white rim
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
  function drawNode3D(nx, ny, d, m, l, pulse) {
    const R = pulse ? 6.8 : 6.2;
    for (let z = 0; z <= 3.6; z += 0.6) {
      const isTop = z > 3.0;
      for (let dy = -R; dy <= R; dy += 0.55) {
        for (let dx = -R; dx <= R; dx += 0.55) {
          const dist = Math.hypot(dx, dy);
          if (dist > R) continue;
          let c;
          if (!isTop) c = dist > R - 1.1 ? (pulse ? 11 : 12) : d;
          else if (dist > R - 1.3) c = pulse ? 11 : 12;
          else if (dist > R - 2.0) c = 1;
          else c = (dx + dy < -1.5) ? l : (dx + dy > 1.8 ? d : m);
          if (isTop && Math.hypot(dx + 1.5, dy + 1.5) < 1.1) c = 11;
          const sp = proj(nx + dx, ny + dy, z);
          plot(sp[0], sp[1], sp[2] + 0.5, c);
        }
      }
    }
  }
  function trailPos(u) {
    return [-19 + u * 38, Math.sin(u * Math.PI * 2) * 11];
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

    // Winding red dotted stepping trail connecting all 3 nodes
    for (let k = 0; k <= 14; k++) {
      const [dx, dy] = trailPos(k / 14);
      const sp = proj(dx, dy, 1.2);
      for (let ry = -2; ry <= 2; ry++) {
        for (let rx = -2; rx <= 2; rx++) {
          if (rx * rx + ry * ry <= 3.5) plot(sp[0] + rx, sp[1] + ry, sp[2], rx + ry < 0 ? 4 : 3);
        }
      }
    }

    const uDot = t <= 30 ? t / 30 : 1 - (t - 30) / 14;
    drawNode3D(-19, 0, 5, 6, 7, uDot < 0.08);
    drawNode3D(0, 0, 8, 9, 10, Math.abs(uDot - 0.5) < 0.08);
    drawNode3D(19, 0, 2, 3, 4, uDot > 0.92);

    // Glowing white travel orb hopping smoothly along the S-curve trail!
    const [tx, ty] = trailPos(uDot);
    const hop = Math.abs(Math.sin(uDot * Math.PI * 8)) * 5.2;
    const tp = proj(tx, ty, 5.2 + hop);
    for (let ry = -3; ry <= 3; ry++) {
      for (let rx = -3; rx <= 3; rx++) {
        const d2 = rx * rx + ry * ry;
        if (d2 > 8.5) continue;
        plot(tp[0] + rx, tp[1] + ry, tp[2] + 5, d2 <= 4 ? 11 : 10);
      }
    }

    flush();
    return canvas;
  };
})();
return stagecourse_iso;
}
]);
