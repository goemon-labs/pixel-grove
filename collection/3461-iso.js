window.pixelBatch("3461-iso",[
function(){
const neon_rain_canopy_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [22,18,38],
    [20,44,88],
    [36,40,58],
    [76,84,112],
    [134,146,176],
    [202,214,236],
    [36,96,154],
    [78,176,228],
    [162,232,255],
    [234,252,255],
    [104,34,168],
    [168,78,244],
    [232,164,255],
    [255,255,255]
  ];
  const PAL32 = PAL.map(p => (255 << 24 | p[2] << 16 | p[1] << 8 | p[0]) >>> 0);
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const MIN = 2, MAX = S - 3;
  let OX = 40, OY = 56;
  let curK = 1;
  const LX = -0.40, LY = 0.56, LZ = 0.72; // normalized top-left key light

  function clr() { grid.fill(0); kind.fill(0); zbuf.fill(-1e9); }
  function setS(ix, iy, d, c, k) {
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; kind[i] = k || curK; }
  }
  function setOver(ix, iy, c, k) {
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (grid[i]) { grid[i] = c; if (k) kind[i] = k; }
  }
  function p3(x, y, z, c, bias, k) {
    if (!c) return;
    const ix = Math.round(OX + x - y);
    const iy = Math.round(OY + (x + y) * 0.5 - z);
    setS(ix, iy, x + y + z + (bias || 0), c, k);
  }
  function dither(x, y, p) { return (((Math.round(x) + Math.round(y) + (p || 0)) & 1) === 0); }
  function val(f, a, b, c, d, e) { return typeof f === "function" ? f(a, b, c, d, e) : f; }

  function box(x0, y0, z0, x1, y1, z1, fT, fL, fR, bias) {
    const b = bias || 0;
    const tx0 = Math.max(MIN, Math.floor(OX + x0 - y1 - 1));
    const tx1 = Math.min(MAX, Math.ceil(OX + x1 - y0 + 1));
    const ty0 = Math.max(MIN, Math.floor(OY + (x0 + y0) * 0.5 - z1 - 1));
    const ty1 = Math.min(MAX, Math.ceil(OY + (x1 + y1) * 0.5 - z1 + 1));
    if (fT) {
      for (let sy = ty0; sy <= ty1; sy++) {
        const Y = sy - OY + z1;
        for (let sx = tx0; sx <= tx1; sx++) {
          const X = sx - OX;
          const x = Y + X * 0.5, y = Y - X * 0.5;
          if (x >= x0 - 0.01 && x <= x1 + 0.01 && y >= y0 - 0.01 && y <= y1 + 0.01) {
            const c = val(fT, x, y, z1, (x - x0) / Math.max(1e-4, x1 - x0), (y - y0) / Math.max(1e-4, y1 - y0));
            if (c) setS(sx, sy, x + y + z1 + b, c);
          }
        }
      }
    }
    if (fL) {
      const lx0 = Math.max(MIN, Math.floor(OX + x0 - y1 - 1));
      const lx1 = Math.min(MAX, Math.ceil(OX + x1 - y1 + 1));
      const ly0 = Math.max(MIN, Math.floor(OY + (x0 + y1) * 0.5 - z1 - 1));
      const ly1 = Math.min(MAX, Math.ceil(OY + (x1 + y1) * 0.5 - z0 + 1));
      for (let sy = ly0; sy <= ly1; sy++) {
        const Y = sy - OY;
        for (let sx = lx0; sx <= lx1; sx++) {
          const x = sx - OX + y1;
          const z = (x + y1) * 0.5 - Y;
          if (x >= x0 - 0.01 && x <= x1 + 0.01 && z >= z0 - 0.01 && z <= z1 + 0.01) {
            const c = val(fL, x, y1, z, (x - x0) / Math.max(1e-4, x1 - x0), (z - z0) / Math.max(1e-4, z1 - z0));
            if (c) setS(sx, sy, x + y1 + z + b, c);
          }
        }
      }
    }
    if (fR) {
      const rx0 = Math.max(MIN, Math.floor(OX + x1 - y1 - 1));
      const rx1 = Math.min(MAX, Math.ceil(OX + x1 - y0 + 1));
      const ry0 = Math.max(MIN, Math.floor(OY + (x1 + y0) * 0.5 - z1 - 1));
      const ry1 = Math.min(MAX, Math.ceil(OY + (x1 + y1) * 0.5 - z0 + 1));
      for (let sy = ry0; sy <= ry1; sy++) {
        const Y = sy - OY;
        for (let sx = rx0; sx <= rx1; sx++) {
          const y = x1 - (sx - OX);
          const z = (x1 + y) * 0.5 - Y;
          if (y >= y0 - 0.01 && y <= y1 + 0.01 && z >= z0 - 0.01 && z <= z1 + 0.01) {
            const c = val(fR, x1, y, z, (y - y0) / Math.max(1e-4, y1 - y0), (z - z0) / Math.max(1e-4, z1 - z0));
            if (c) setS(sx, sy, x1 + y + z + b, c);
          }
        }
      }
    }
  }

  function ellip(cx, cy, cz, rx, ry, rz, fn, bias) {
    const b = bias || 0;
    const radX = Math.hypot(rx, ry) + 2;
    const radY = Math.hypot(rx * 0.5, ry * 0.5, rz) + 2;
    const scx = OX + cx - cy, scy = OY + (cx + cy) * 0.5 - cz;
    const x0 = Math.max(MIN, Math.floor(scx - radX)), x1 = Math.min(MAX, Math.ceil(scx + radX));
    const y0 = Math.max(MIN, Math.floor(scy - radY)), y1 = Math.min(MAX, Math.ceil(scy + radY));
    const vx = 1 / rx, vy = 1 / ry, vz = 1 / rz;
    const A = vx * vx + vy * vy + vz * vz;
    for (let sy = y0; sy <= y1; sy++) {
      const Y = sy - OY;
      for (let sx = x0; sx <= x1; sx++) {
        const X = sx - OX;
        const xb = Y + X * 0.5, yb = Y - X * 0.5;
        const ax = (xb - cx) * vx, ay = (yb - cy) * vy, az = -cz * vz;
        const B = ax * vx + ay * vy + az * vz;
        const C = ax * ax + ay * ay + az * az - 1;
        const disc = B * B - A * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) / A;
        const x = xb + t, y = yb + t, z = t;
        const nx0 = (x - cx) * vx * vx, ny0 = (y - cy) * vy * vy, nz0 = (z - cz) * vz * vz;
        const nl = Math.hypot(nx0, ny0, nz0) || 1;
        const nx = nx0 / nl, ny = ny0 / nl, nz = nz0 / nl;
        const c = fn(x - cx, y - cy, z - cz, nx * LX + ny * LY + nz * LZ, [nx, ny, nz]);
        if (c) setS(sx, sy, x + y + z + b, c);
      }
    }
  }

  function cylZ(cx, cy, z0, z1, rBot, rTop, fSide, fTop, bias) {
    const b = bias || 0;
    const rm = Math.max(rBot, rTop);
    const scx = OX + cx - cy;
    const x0 = Math.max(MIN, Math.floor(scx - rm * 1.45 - 2)), x1 = Math.min(MAX, Math.ceil(scx + rm * 1.45 + 2));
    const y0 = Math.max(MIN, Math.floor(OY + (cx + cy) * 0.5 - z1 - rm - 2));
    const y1 = Math.min(MAX, Math.ceil(OY + (cx + cy) * 0.5 - z0 + rm + 2));
    const h = Math.max(1e-4, z1 - z0);
    if (fTop && rTop > 0.05) {
      for (let sy = y0; sy <= Math.min(MAX, Math.ceil(OY + (cx + cy) * 0.5 - z1 + rTop + 2)); sy++) {
        const Y = sy - OY + z1;
        for (let sx = x0; sx <= x1; sx++) {
          const X = sx - OX;
          const x = Y + X * 0.5, y = Y - X * 0.5;
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy);
          if (d <= rTop + 0.02) {
            const c = val(fTop, dx, dy, d / rTop, Math.atan2(dy, dx));
            if (c) setS(sx, sy, x + y + z1 + b, c);
          }
        }
      }
    }
    if (fSide) {
      const steps = Math.max(8, Math.ceil(rm * Math.PI * 2.6));
      for (let z = z0; z <= z1; z += 0.5) {
        const q = (z - z0) / h;
        const r = rBot + (rTop - rBot) * q;
        for (let i = 0; i < steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          if (ca + sa < -0.15) continue;
          const x = cx + ca * r, y = cy + sa * r;
          const lt = ca * LX + sa * LY + 0.28;
          const c = val(fSide, a, q, lt, z, r);
          if (c) p3(x, y, z, c, b);
        }
      }
    }
  }

  function cylAxis(axis, p0, p1, c1, c2, r0, r1, fSide, fCap, bias) {
    // axis "x" or "y" horizontal cylinder
    const b = bias || 0;
    const len = Math.max(1e-4, Math.abs(p1 - p0));
    const rm = Math.max(r0, r1);
    const steps = Math.max(10, Math.ceil(rm * Math.PI * 2.8));
    const dir = p1 >= p0 ? 1 : -1;
    if (fSide) {
      for (let s = 0; s <= len; s += 0.5) {
        const p = p0 + s * dir;
        const q = s / len;
        const r = r0 + (r1 - r0) * q;
        for (let i = 0; i < steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          let x, y, z, lt;
          if (axis === "x") { x = p; y = c1 + ca * r; z = c2 + sa * r; if (ca + sa < -0.15) continue; lt = ca * LY + sa * LZ; }
          else { x = c1 + ca * r; y = p; z = c2 + sa * r; if (ca + sa < -0.15) continue; lt = ca * LX + sa * LZ; }
          const c = val(fSide, a, q, lt, p, r);
          if (c) p3(x, y, z, c, b);
        }
      }
    }
    if (fCap && r1 > 0.05) {
      for (let u = -Math.ceil(r1); u <= Math.ceil(r1); u += 0.5) {
        for (let v = -Math.ceil(r1); v <= Math.ceil(r1); v += 0.5) {
          const d = Math.hypot(u, v);
          if (d <= r1 + 0.02) {
            const x = axis === "x" ? p1 : c1 + u;
            const y = axis === "x" ? c1 + u : p1;
            const z = c2 + v;
            const c = val(fCap, u, v, d / r1, Math.atan2(v, u));
            if (c) p3(x, y, z, c, b);
          }
        }
      }
    }
  }

  function seg3D(ax, ay, az, bx, by, bz, r0, r1, fn, bias) {
    const b = bias || 0;
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    const len = Math.hypot(dx, dy, dz);
    const rm = Math.max(r0, r1);
    const step = Math.max(0.5, rm * 0.48);
    const n = Math.max(1, Math.ceil(len / step));
    for (let i = 0; i <= n; i++) {
      const q = i / n;
      const x = ax + dx * q, y = ay + dy * q, z = az + dz * q;
      const r = r0 + (r1 - r0) * q;
      if (r <= 0.48) {
        const c = val(fn, q, 0.7, 0.5, x, y);
        if (c) p3(x, y, z, c, b);
      } else {
        ellip(x, y, z, r, r, r, (ox, oy, oz, lt) => val(fn, q, lt, oz / r, x + ox, y + oy), b);
      }
    }
  }

  function line3D(ax, ay, az, bx, by, bz, c, bias) {
    const len = Math.hypot(bx - ax, by - ay, bz - az);
    const n = Math.max(1, Math.ceil(len * 2.2));
    for (let i = 0; i <= n; i++) {
      const q = i / n;
      p3(ax + (bx - ax) * q, ay + (by - ay) * q, az + (bz - az) * q, val(c, q), bias || 0);
    }
  }

  function discZ(cx, cy, z, rIn, rOut, fn, bias) {
    const b = bias || 0;
    const scx = OX + cx - cy, scy = OY + (cx + cy) * 0.5 - z;
    const x0 = Math.max(MIN, Math.floor(scx - rOut * 1.45 - 2)), x1 = Math.min(MAX, Math.ceil(scx + rOut * 1.45 + 2));
    const y0 = Math.max(MIN, Math.floor(scy - rOut - 2)), y1 = Math.min(MAX, Math.ceil(scy + rOut + 2));
    for (let sy = y0; sy <= y1; sy++) {
      const Y = sy - OY + z;
      for (let sx = x0; sx <= x1; sx++) {
        const X = sx - OX;
        const x = Y + X * 0.5, y = Y - X * 0.5;
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d >= rIn && d <= rOut) {
          const c = val(fn, dx, dy, d, Math.atan2(dy, dx));
          if (c) setS(sx, sy, x + y + z + b, c);
        }
      }
    }
  }

  function quad3D(p0, p1, p2, p3p, fn, bias) {
    const b = bias || 0;
    const m = Math.max(
      Math.hypot(p1[0]-p0[0], p1[1]-p0[1], p1[2]-p0[2]),
      Math.hypot(p2[0]-p3p[0], p2[1]-p3p[1], p2[2]-p3p[2])
    );
    const n = Math.max(
      Math.hypot(p3p[0]-p0[0], p3p[1]-p0[1], p3p[2]-p0[2]),
      Math.hypot(p2[0]-p1[0], p2[1]-p1[1], p2[2]-p1[2])
    );
    const nu = Math.max(2, Math.ceil(m * 2.2)), nv = Math.max(2, Math.ceil(n * 2.2));
    for (let iv = 0; iv <= nv; iv++) {
      const v = iv / nv;
      const ax = p0[0] + (p3p[0] - p0[0]) * v, ay = p0[1] + (p3p[1] - p0[1]) * v, az = p0[2] + (p3p[2] - p0[2]) * v;
      const bx = p1[0] + (p2[0] - p1[0]) * v, by = p1[1] + (p2[1] - p1[1]) * v, bz = p1[2] + (p2[2] - p1[2]) * v;
      for (let iu = 0; iu <= nu; iu++) {
        const u = iu / nu;
        const x = ax + (bx - ax) * u, y = ay + (by - ay) * u, z = az + (bz - az) * u;
        const c = val(fn, u, v, x, y, z);
        if (c) p3(x, y, z, c, b);
      }
    }
  }

  function poly2D(pts, z, fn, bias) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(MIN, Math.floor(minY)), y1 = Math.min(MAX, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(MIN, Math.ceil(xs[k])), xb = Math.min(MAX, Math.floor(xs[k + 1]));
        for (let x = xa; x <= xb; x++) {
          const c = val(fn, x, y);
          if (c) setS(x, y, z + (bias || 0), c);
        }
      }
    }
  }

  function flush(olS = 1, olG = 2) {
    p32.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        const c = grid[i];
        if (c) { p32[i] = PAL32[c]; continue; }
        const k1 = kind[i - 1], k2 = kind[i + 1], k3 = kind[i - S], k4 = kind[i + S];
        if (k1 === 1 || k2 === 1 || k3 === 1 || k4 === 1) { if (olS) p32[i] = PAL32[olS]; }
        else if ((k1 === 2 || k2 === 2 || k3 === 2 || k4 === 2) && olG) p32[i] = PAL32[olG];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    clr();
    curK = 1;

    const flow = t % 24;
    // Back metal support pillars & curved roof ribs
    for (const px of [-17, 17]) {
      box(px-1.6, -10.5, 0, px+1.6, -7.5, 30, 6, 5, 3);
      seg3D(px, -9, 25, px, -3, 33, 1.5, 1.3, (q,lt)=> lt>0.3?6:4);
      // Small base foot tab
      box(px-3.0, -11.8, 0, px+3.0, -6.2, 2.2, 6, 5, 4);
    }
    // Translucent glass back screen with sliding rain light streaks
    quad3D([-16,-8.6,4],[16,-8.6,4],[16,-8.6,28],[-16,-8.6,28], (u,v,x,y,z)=> {
      const rx = (x + 16) % 7;
      const rz = (z + t * 2.1 + Math.floor(x / 7) * 9) % 22;
      if (rx < 1.2 && rz > 16) return 10;
      if (rx < 1.2 && rz > 12) return 9;
      return dither(x, z) ? 7 : (v > 0.72 || v < 0.14 ? 8 : 0);
    }, -0.2);
    // Sleek metal bench under canopy
    box(-13,-6.5,7.5, 13,1.5,10, (x,y)=> (Math.abs(x)<11&&Math.abs(y+2.5)<2.5)?6:5, 5, 4);
    box(-12,-5,0, -9,-1,7.5, 5, 4, 3);
    box(9,-5,0, 12,-1,7.5, 5, 4, 3);
    // Curved translucent glass canopy roof arching from back (-y) forward (+y)
    const segs = 14;
    for (let i = 0; i < segs; i++) {
      const v0 = i / segs, v1 = (i + 1) / segs;
      const y0 = -11 + v0 * 24, y1 = -11 + v1 * 24;
      const z0 = 28 + Math.sin(v0 * Math.PI * 0.85) * 9.5;
      const z1 = 28 + Math.sin(v1 * Math.PI * 0.85) * 9.5;
      quad3D([-20,y0,z0],[20,y0,z0],[20,y1,z1],[-20,y1,z1], (u,v,x,y,z)=> {
        if (u < 0.06 || u > 0.94 || i === 0 || i === segs - 1) return 4;
        const rain = ((Math.round(x * 1.2 + y) + t) % 9 === 0);
        if (rain) return 10;
        return dither(x, y) ? 8 : 7;
      }, 0.4);
    }
    // Neon cyan & purple tube edges sweeping left -> right along front canopy lip!
    curK = 2;
    for (let x = -20; x <= 20; x += 0.65) {
      const q = (x + 20) / 40;
      const dist = Math.abs(q - (flow / 24));
      const cFront = dist < 0.14 ? 14 : (q < 0.5 ? 9 : 12);
      p3(x, 13, 32.3, cFront, 1.0);
      p3(x, 13, 33.4, q < 0.5 ? 10 : 13, 1.0);
      p3(x, -11, 28, q < 0.5 ? 8 : 11, 0.8);
    }
    for (let i = 0; i < segs; i++) {
      const v0 = i / segs;
      const y0 = -11 + v0 * 24, z0 = 28 + Math.sin(v0 * Math.PI * 0.85) * 9.5;
      p3(-20, y0, z0 + 0.6, 10, 1.1);
      p3(20, y0, z0 + 0.6, 13, 1.1);
    }
    // Raindrop sparks sliding down front space
    for (let r = 0; r < 6; r++) {
      const rx = -15 + r * 6;
      const rz = 31 - ((t * 2 + r * 5) % 24);
      if (rz > 4) p3(rx, 8.5, rz, (r & 1) ? 10 : 9, 0.6);
    }
    curK = 1;
  
    flush();
    return canvas;
  };
})();
return neon_rain_canopy_iso;
},
function(){
const maglev_rail_pylon_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [22,20,38],
    [18,54,96],
    [84,92,114],
    [136,146,170],
    [186,196,216],
    [226,232,244],
    [246,248,255],
    [28,84,152],
    [48,176,246],
    [132,232,255],
    [234,252,255],
    [255,186,62],
    [255,255,255]
  ];
  const PAL32 = PAL.map(p => (255 << 24 | p[2] << 16 | p[1] << 8 | p[0]) >>> 0);
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const MIN = 2, MAX = S - 3;
  let OX = 40, OY = 55;
  let curK = 1;
  const LX = -0.40, LY = 0.56, LZ = 0.72; // normalized top-left key light

  function clr() { grid.fill(0); kind.fill(0); zbuf.fill(-1e9); }
  function setS(ix, iy, d, c, k) {
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; kind[i] = k || curK; }
  }
  function setOver(ix, iy, c, k) {
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (grid[i]) { grid[i] = c; if (k) kind[i] = k; }
  }
  function p3(x, y, z, c, bias, k) {
    if (!c) return;
    const ix = Math.round(OX + x - y);
    const iy = Math.round(OY + (x + y) * 0.5 - z);
    setS(ix, iy, x + y + z + (bias || 0), c, k);
  }
  function dither(x, y, p) { return (((Math.round(x) + Math.round(y) + (p || 0)) & 1) === 0); }
  function val(f, a, b, c, d, e) { return typeof f === "function" ? f(a, b, c, d, e) : f; }

  function box(x0, y0, z0, x1, y1, z1, fT, fL, fR, bias) {
    const b = bias || 0;
    const tx0 = Math.max(MIN, Math.floor(OX + x0 - y1 - 1));
    const tx1 = Math.min(MAX, Math.ceil(OX + x1 - y0 + 1));
    const ty0 = Math.max(MIN, Math.floor(OY + (x0 + y0) * 0.5 - z1 - 1));
    const ty1 = Math.min(MAX, Math.ceil(OY + (x1 + y1) * 0.5 - z1 + 1));
    if (fT) {
      for (let sy = ty0; sy <= ty1; sy++) {
        const Y = sy - OY + z1;
        for (let sx = tx0; sx <= tx1; sx++) {
          const X = sx - OX;
          const x = Y + X * 0.5, y = Y - X * 0.5;
          if (x >= x0 - 0.01 && x <= x1 + 0.01 && y >= y0 - 0.01 && y <= y1 + 0.01) {
            const c = val(fT, x, y, z1, (x - x0) / Math.max(1e-4, x1 - x0), (y - y0) / Math.max(1e-4, y1 - y0));
            if (c) setS(sx, sy, x + y + z1 + b, c);
          }
        }
      }
    }
    if (fL) {
      const lx0 = Math.max(MIN, Math.floor(OX + x0 - y1 - 1));
      const lx1 = Math.min(MAX, Math.ceil(OX + x1 - y1 + 1));
      const ly0 = Math.max(MIN, Math.floor(OY + (x0 + y1) * 0.5 - z1 - 1));
      const ly1 = Math.min(MAX, Math.ceil(OY + (x1 + y1) * 0.5 - z0 + 1));
      for (let sy = ly0; sy <= ly1; sy++) {
        const Y = sy - OY;
        for (let sx = lx0; sx <= lx1; sx++) {
          const x = sx - OX + y1;
          const z = (x + y1) * 0.5 - Y;
          if (x >= x0 - 0.01 && x <= x1 + 0.01 && z >= z0 - 0.01 && z <= z1 + 0.01) {
            const c = val(fL, x, y1, z, (x - x0) / Math.max(1e-4, x1 - x0), (z - z0) / Math.max(1e-4, z1 - z0));
            if (c) setS(sx, sy, x + y1 + z + b, c);
          }
        }
      }
    }
    if (fR) {
      const rx0 = Math.max(MIN, Math.floor(OX + x1 - y1 - 1));
      const rx1 = Math.min(MAX, Math.ceil(OX + x1 - y0 + 1));
      const ry0 = Math.max(MIN, Math.floor(OY + (x1 + y0) * 0.5 - z1 - 1));
      const ry1 = Math.min(MAX, Math.ceil(OY + (x1 + y1) * 0.5 - z0 + 1));
      for (let sy = ry0; sy <= ry1; sy++) {
        const Y = sy - OY;
        for (let sx = rx0; sx <= rx1; sx++) {
          const y = x1 - (sx - OX);
          const z = (x1 + y) * 0.5 - Y;
          if (y >= y0 - 0.01 && y <= y1 + 0.01 && z >= z0 - 0.01 && z <= z1 + 0.01) {
            const c = val(fR, x1, y, z, (y - y0) / Math.max(1e-4, y1 - y0), (z - z0) / Math.max(1e-4, z1 - z0));
            if (c) setS(sx, sy, x1 + y + z + b, c);
          }
        }
      }
    }
  }

  function ellip(cx, cy, cz, rx, ry, rz, fn, bias) {
    const b = bias || 0;
    const radX = Math.hypot(rx, ry) + 2;
    const radY = Math.hypot(rx * 0.5, ry * 0.5, rz) + 2;
    const scx = OX + cx - cy, scy = OY + (cx + cy) * 0.5 - cz;
    const x0 = Math.max(MIN, Math.floor(scx - radX)), x1 = Math.min(MAX, Math.ceil(scx + radX));
    const y0 = Math.max(MIN, Math.floor(scy - radY)), y1 = Math.min(MAX, Math.ceil(scy + radY));
    const vx = 1 / rx, vy = 1 / ry, vz = 1 / rz;
    const A = vx * vx + vy * vy + vz * vz;
    for (let sy = y0; sy <= y1; sy++) {
      const Y = sy - OY;
      for (let sx = x0; sx <= x1; sx++) {
        const X = sx - OX;
        const xb = Y + X * 0.5, yb = Y - X * 0.5;
        const ax = (xb - cx) * vx, ay = (yb - cy) * vy, az = -cz * vz;
        const B = ax * vx + ay * vy + az * vz;
        const C = ax * ax + ay * ay + az * az - 1;
        const disc = B * B - A * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) / A;
        const x = xb + t, y = yb + t, z = t;
        const nx0 = (x - cx) * vx * vx, ny0 = (y - cy) * vy * vy, nz0 = (z - cz) * vz * vz;
        const nl = Math.hypot(nx0, ny0, nz0) || 1;
        const nx = nx0 / nl, ny = ny0 / nl, nz = nz0 / nl;
        const c = fn(x - cx, y - cy, z - cz, nx * LX + ny * LY + nz * LZ, [nx, ny, nz]);
        if (c) setS(sx, sy, x + y + z + b, c);
      }
    }
  }

  function cylZ(cx, cy, z0, z1, rBot, rTop, fSide, fTop, bias) {
    const b = bias || 0;
    const rm = Math.max(rBot, rTop);
    const scx = OX + cx - cy;
    const x0 = Math.max(MIN, Math.floor(scx - rm * 1.45 - 2)), x1 = Math.min(MAX, Math.ceil(scx + rm * 1.45 + 2));
    const y0 = Math.max(MIN, Math.floor(OY + (cx + cy) * 0.5 - z1 - rm - 2));
    const y1 = Math.min(MAX, Math.ceil(OY + (cx + cy) * 0.5 - z0 + rm + 2));
    const h = Math.max(1e-4, z1 - z0);
    if (fTop && rTop > 0.05) {
      for (let sy = y0; sy <= Math.min(MAX, Math.ceil(OY + (cx + cy) * 0.5 - z1 + rTop + 2)); sy++) {
        const Y = sy - OY + z1;
        for (let sx = x0; sx <= x1; sx++) {
          const X = sx - OX;
          const x = Y + X * 0.5, y = Y - X * 0.5;
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy);
          if (d <= rTop + 0.02) {
            const c = val(fTop, dx, dy, d / rTop, Math.atan2(dy, dx));
            if (c) setS(sx, sy, x + y + z1 + b, c);
          }
        }
      }
    }
    if (fSide) {
      const steps = Math.max(8, Math.ceil(rm * Math.PI * 2.6));
      for (let z = z0; z <= z1; z += 0.5) {
        const q = (z - z0) / h;
        const r = rBot + (rTop - rBot) * q;
        for (let i = 0; i < steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          if (ca + sa < -0.15) continue;
          const x = cx + ca * r, y = cy + sa * r;
          const lt = ca * LX + sa * LY + 0.28;
          const c = val(fSide, a, q, lt, z, r);
          if (c) p3(x, y, z, c, b);
        }
      }
    }
  }

  function cylAxis(axis, p0, p1, c1, c2, r0, r1, fSide, fCap, bias) {
    // axis "x" or "y" horizontal cylinder
    const b = bias || 0;
    const len = Math.max(1e-4, Math.abs(p1 - p0));
    const rm = Math.max(r0, r1);
    const steps = Math.max(10, Math.ceil(rm * Math.PI * 2.8));
    const dir = p1 >= p0 ? 1 : -1;
    if (fSide) {
      for (let s = 0; s <= len; s += 0.5) {
        const p = p0 + s * dir;
        const q = s / len;
        const r = r0 + (r1 - r0) * q;
        for (let i = 0; i < steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          let x, y, z, lt;
          if (axis === "x") { x = p; y = c1 + ca * r; z = c2 + sa * r; if (ca + sa < -0.15) continue; lt = ca * LY + sa * LZ; }
          else { x = c1 + ca * r; y = p; z = c2 + sa * r; if (ca + sa < -0.15) continue; lt = ca * LX + sa * LZ; }
          const c = val(fSide, a, q, lt, p, r);
          if (c) p3(x, y, z, c, b);
        }
      }
    }
    if (fCap && r1 > 0.05) {
      for (let u = -Math.ceil(r1); u <= Math.ceil(r1); u += 0.5) {
        for (let v = -Math.ceil(r1); v <= Math.ceil(r1); v += 0.5) {
          const d = Math.hypot(u, v);
          if (d <= r1 + 0.02) {
            const x = axis === "x" ? p1 : c1 + u;
            const y = axis === "x" ? c1 + u : p1;
            const z = c2 + v;
            const c = val(fCap, u, v, d / r1, Math.atan2(v, u));
            if (c) p3(x, y, z, c, b);
          }
        }
      }
    }
  }

  function seg3D(ax, ay, az, bx, by, bz, r0, r1, fn, bias) {
    const b = bias || 0;
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    const len = Math.hypot(dx, dy, dz);
    const rm = Math.max(r0, r1);
    const step = Math.max(0.5, rm * 0.48);
    const n = Math.max(1, Math.ceil(len / step));
    for (let i = 0; i <= n; i++) {
      const q = i / n;
      const x = ax + dx * q, y = ay + dy * q, z = az + dz * q;
      const r = r0 + (r1 - r0) * q;
      if (r <= 0.48) {
        const c = val(fn, q, 0.7, 0.5, x, y);
        if (c) p3(x, y, z, c, b);
      } else {
        ellip(x, y, z, r, r, r, (ox, oy, oz, lt) => val(fn, q, lt, oz / r, x + ox, y + oy), b);
      }
    }
  }

  function line3D(ax, ay, az, bx, by, bz, c, bias) {
    const len = Math.hypot(bx - ax, by - ay, bz - az);
    const n = Math.max(1, Math.ceil(len * 2.2));
    for (let i = 0; i <= n; i++) {
      const q = i / n;
      p3(ax + (bx - ax) * q, ay + (by - ay) * q, az + (bz - az) * q, val(c, q), bias || 0);
    }
  }

  function discZ(cx, cy, z, rIn, rOut, fn, bias) {
    const b = bias || 0;
    const scx = OX + cx - cy, scy = OY + (cx + cy) * 0.5 - z;
    const x0 = Math.max(MIN, Math.floor(scx - rOut * 1.45 - 2)), x1 = Math.min(MAX, Math.ceil(scx + rOut * 1.45 + 2));
    const y0 = Math.max(MIN, Math.floor(scy - rOut - 2)), y1 = Math.min(MAX, Math.ceil(scy + rOut + 2));
    for (let sy = y0; sy <= y1; sy++) {
      const Y = sy - OY + z;
      for (let sx = x0; sx <= x1; sx++) {
        const X = sx - OX;
        const x = Y + X * 0.5, y = Y - X * 0.5;
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d >= rIn && d <= rOut) {
          const c = val(fn, dx, dy, d, Math.atan2(dy, dx));
          if (c) setS(sx, sy, x + y + z + b, c);
        }
      }
    }
  }

  function quad3D(p0, p1, p2, p3p, fn, bias) {
    const b = bias || 0;
    const m = Math.max(
      Math.hypot(p1[0]-p0[0], p1[1]-p0[1], p1[2]-p0[2]),
      Math.hypot(p2[0]-p3p[0], p2[1]-p3p[1], p2[2]-p3p[2])
    );
    const n = Math.max(
      Math.hypot(p3p[0]-p0[0], p3p[1]-p0[1], p3p[2]-p0[2]),
      Math.hypot(p2[0]-p1[0], p2[1]-p1[1], p2[2]-p1[2])
    );
    const nu = Math.max(2, Math.ceil(m * 2.2)), nv = Math.max(2, Math.ceil(n * 2.2));
    for (let iv = 0; iv <= nv; iv++) {
      const v = iv / nv;
      const ax = p0[0] + (p3p[0] - p0[0]) * v, ay = p0[1] + (p3p[1] - p0[1]) * v, az = p0[2] + (p3p[2] - p0[2]) * v;
      const bx = p1[0] + (p2[0] - p1[0]) * v, by = p1[1] + (p2[1] - p1[1]) * v, bz = p1[2] + (p2[2] - p1[2]) * v;
      for (let iu = 0; iu <= nu; iu++) {
        const u = iu / nu;
        const x = ax + (bx - ax) * u, y = ay + (by - ay) * u, z = az + (bz - az) * u;
        const c = val(fn, u, v, x, y, z);
        if (c) p3(x, y, z, c, b);
      }
    }
  }

  function poly2D(pts, z, fn, bias) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(MIN, Math.floor(minY)), y1 = Math.min(MAX, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(MIN, Math.ceil(xs[k])), xb = Math.min(MAX, Math.floor(xs[k + 1]));
        for (let x = xa; x <= xb; x++) {
          const c = val(fn, x, y);
          if (c) setS(x, y, z + (bias || 0), c);
        }
      }
    }
  }

  function flush(olS = 1, olG = 2) {
    p32.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        const c = grid[i];
        if (c) { p32[i] = PAL32[c]; continue; }
        const k1 = kind[i - 1], k2 = kind[i + 1], k3 = kind[i - S], k4 = kind[i + S];
        if (k1 === 1 || k2 === 1 || k3 === 1 || k4 === 1) { if (olS) p32[i] = PAL32[olS]; }
        else if ((k1 === 2 || k2 === 2 || k3 === 2 || k4 === 2) && olG) p32[i] = PAL32[olG];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    clr();
    curK = 1;

    const pulse = (t % 16) / 16;
    const blink = (t % 16) < 8;
    // Grounded white concrete plinth base (no wide floor)
    box(-7.5,-8.5,0, 7.5,8.5,4, 7, 6, 4);
    box(-5.2,-6.2,4, 5.2,6.2,7, 7, 5, 4);
    // Tall white Y-shaped concrete pylon shaft
    box(-3.8,-4.0,7, 3.8,4.0,21, 7, (x,y,z)=> Math.abs(x)<0.8?4:6, (x,y,z)=> Math.abs(y)<0.8?3:4);
    // Flared twin Y-arms curving outward along y (-y back-right, +y front-left)
    seg3D(0,-2,19, 0,-11,29, 3.4, 2.8, (q,lt)=> lt>0.4?7:lt>0.0?6:lt>-0.3?5:4);
    seg3D(0,2,19, 0,11,29, 3.4, 2.8, (q,lt)=> lt>0.4?7:lt>0.0?6:lt>-0.3?5:4);
    // Sleek concrete cross cradle beneath track
    box(-5,-12.5,27.5, 5,12.5,30.5, 7, 6, 4);
    // Maglev coil guideway track beam running along x (front +x -> back -x)
    box(-17.5,-13.0,30.5, 17.5,13.0,34.5,
      (x,y)=> {
        if (Math.abs(y) > 10.2) return 7;
        if (Math.abs(y) > 4.2 && Math.abs(y) < 8.6) {
          const u = (17.5 - x) / 35;
          const dist = Math.abs(u - pulse);
          const dist2 = Math.abs(u - ((pulse + 0.5) % 1));
          if (dist < 0.13 || dist2 < 0.13) return 11;
          return dither(x, y) ? 10 : 9;
        }
        if (Math.abs(y) < 1.1) return 4;
        return 6;
      },
      (x,y,z)=> z > 33.2 ? 7 : 5,
      (x,y,z)=> z > 33.2 ? 6 : 4);
    // Side blinking amber warning beacons
    curK = 2;
    ellip(-4.0, 13.5, 32.5, 1.7, 1.4, 1.5, ()=> blink ? 13 : 12, 0.7);
    ellip(11.5, 13.5, 32.5, 1.7, 1.4, 1.5, ()=> !blink ? 13 : 12, 0.7);
    for (let x = -15; x <= 15; x += 2) {
      const u = (17.5 - x) / 35;
      const lit = Math.abs(u - pulse) < 0.15;
      p3(x, 13.3, 31.6, lit ? 11 : 9, 0.6);
    }
    curK = 1;
  
    flush();
    return canvas;
  };
})();
return maglev_rail_pylon_iso;
},
function(){
const cybernetic_arm_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [20,16,34],
    [16,52,96],
    [28,32,48],
    [54,60,84],
    [104,116,144],
    [164,178,206],
    [222,232,248],
    [26,104,162],
    [48,194,244],
    [136,242,255],
    [234,254,255]
  ];
  const PAL32 = PAL.map(p => (255 << 24 | p[2] << 16 | p[1] << 8 | p[0]) >>> 0);
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const MIN = 2, MAX = S - 3;
  let OX = 42, OY = 41;
  let curK = 1;
  const LX = -0.40, LY = 0.56, LZ = 0.72; // normalized top-left key light

  function clr() { grid.fill(0); kind.fill(0); zbuf.fill(-1e9); }
  function setS(ix, iy, d, c, k) {
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; kind[i] = k || curK; }
  }
  function setOver(ix, iy, c, k) {
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (grid[i]) { grid[i] = c; if (k) kind[i] = k; }
  }
  function p3(x, y, z, c, bias, k) {
    if (!c) return;
    const ix = Math.round(OX + x - y);
    const iy = Math.round(OY + (x + y) * 0.5 - z);
    setS(ix, iy, x + y + z + (bias || 0), c, k);
  }
  function dither(x, y, p) { return (((Math.round(x) + Math.round(y) + (p || 0)) & 1) === 0); }
  function val(f, a, b, c, d, e) { return typeof f === "function" ? f(a, b, c, d, e) : f; }

  function box(x0, y0, z0, x1, y1, z1, fT, fL, fR, bias) {
    const b = bias || 0;
    const tx0 = Math.max(MIN, Math.floor(OX + x0 - y1 - 1));
    const tx1 = Math.min(MAX, Math.ceil(OX + x1 - y0 + 1));
    const ty0 = Math.max(MIN, Math.floor(OY + (x0 + y0) * 0.5 - z1 - 1));
    const ty1 = Math.min(MAX, Math.ceil(OY + (x1 + y1) * 0.5 - z1 + 1));
    if (fT) {
      for (let sy = ty0; sy <= ty1; sy++) {
        const Y = sy - OY + z1;
        for (let sx = tx0; sx <= tx1; sx++) {
          const X = sx - OX;
          const x = Y + X * 0.5, y = Y - X * 0.5;
          if (x >= x0 - 0.01 && x <= x1 + 0.01 && y >= y0 - 0.01 && y <= y1 + 0.01) {
            const c = val(fT, x, y, z1, (x - x0) / Math.max(1e-4, x1 - x0), (y - y0) / Math.max(1e-4, y1 - y0));
            if (c) setS(sx, sy, x + y + z1 + b, c);
          }
        }
      }
    }
    if (fL) {
      const lx0 = Math.max(MIN, Math.floor(OX + x0 - y1 - 1));
      const lx1 = Math.min(MAX, Math.ceil(OX + x1 - y1 + 1));
      const ly0 = Math.max(MIN, Math.floor(OY + (x0 + y1) * 0.5 - z1 - 1));
      const ly1 = Math.min(MAX, Math.ceil(OY + (x1 + y1) * 0.5 - z0 + 1));
      for (let sy = ly0; sy <= ly1; sy++) {
        const Y = sy - OY;
        for (let sx = lx0; sx <= lx1; sx++) {
          const x = sx - OX + y1;
          const z = (x + y1) * 0.5 - Y;
          if (x >= x0 - 0.01 && x <= x1 + 0.01 && z >= z0 - 0.01 && z <= z1 + 0.01) {
            const c = val(fL, x, y1, z, (x - x0) / Math.max(1e-4, x1 - x0), (z - z0) / Math.max(1e-4, z1 - z0));
            if (c) setS(sx, sy, x + y1 + z + b, c);
          }
        }
      }
    }
    if (fR) {
      const rx0 = Math.max(MIN, Math.floor(OX + x1 - y1 - 1));
      const rx1 = Math.min(MAX, Math.ceil(OX + x1 - y0 + 1));
      const ry0 = Math.max(MIN, Math.floor(OY + (x1 + y0) * 0.5 - z1 - 1));
      const ry1 = Math.min(MAX, Math.ceil(OY + (x1 + y1) * 0.5 - z0 + 1));
      for (let sy = ry0; sy <= ry1; sy++) {
        const Y = sy - OY;
        for (let sx = rx0; sx <= rx1; sx++) {
          const y = x1 - (sx - OX);
          const z = (x1 + y) * 0.5 - Y;
          if (y >= y0 - 0.01 && y <= y1 + 0.01 && z >= z0 - 0.01 && z <= z1 + 0.01) {
            const c = val(fR, x1, y, z, (y - y0) / Math.max(1e-4, y1 - y0), (z - z0) / Math.max(1e-4, z1 - z0));
            if (c) setS(sx, sy, x1 + y + z + b, c);
          }
        }
      }
    }
  }

  function ellip(cx, cy, cz, rx, ry, rz, fn, bias) {
    const b = bias || 0;
    const radX = Math.hypot(rx, ry) + 2;
    const radY = Math.hypot(rx * 0.5, ry * 0.5, rz) + 2;
    const scx = OX + cx - cy, scy = OY + (cx + cy) * 0.5 - cz;
    const x0 = Math.max(MIN, Math.floor(scx - radX)), x1 = Math.min(MAX, Math.ceil(scx + radX));
    const y0 = Math.max(MIN, Math.floor(scy - radY)), y1 = Math.min(MAX, Math.ceil(scy + radY));
    const vx = 1 / rx, vy = 1 / ry, vz = 1 / rz;
    const A = vx * vx + vy * vy + vz * vz;
    for (let sy = y0; sy <= y1; sy++) {
      const Y = sy - OY;
      for (let sx = x0; sx <= x1; sx++) {
        const X = sx - OX;
        const xb = Y + X * 0.5, yb = Y - X * 0.5;
        const ax = (xb - cx) * vx, ay = (yb - cy) * vy, az = -cz * vz;
        const B = ax * vx + ay * vy + az * vz;
        const C = ax * ax + ay * ay + az * az - 1;
        const disc = B * B - A * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) / A;
        const x = xb + t, y = yb + t, z = t;
        const nx0 = (x - cx) * vx * vx, ny0 = (y - cy) * vy * vy, nz0 = (z - cz) * vz * vz;
        const nl = Math.hypot(nx0, ny0, nz0) || 1;
        const nx = nx0 / nl, ny = ny0 / nl, nz = nz0 / nl;
        const c = fn(x - cx, y - cy, z - cz, nx * LX + ny * LY + nz * LZ, [nx, ny, nz]);
        if (c) setS(sx, sy, x + y + z + b, c);
      }
    }
  }

  function cylZ(cx, cy, z0, z1, rBot, rTop, fSide, fTop, bias) {
    const b = bias || 0;
    const rm = Math.max(rBot, rTop);
    const scx = OX + cx - cy;
    const x0 = Math.max(MIN, Math.floor(scx - rm * 1.45 - 2)), x1 = Math.min(MAX, Math.ceil(scx + rm * 1.45 + 2));
    const y0 = Math.max(MIN, Math.floor(OY + (cx + cy) * 0.5 - z1 - rm - 2));
    const y1 = Math.min(MAX, Math.ceil(OY + (cx + cy) * 0.5 - z0 + rm + 2));
    const h = Math.max(1e-4, z1 - z0);
    if (fTop && rTop > 0.05) {
      for (let sy = y0; sy <= Math.min(MAX, Math.ceil(OY + (cx + cy) * 0.5 - z1 + rTop + 2)); sy++) {
        const Y = sy - OY + z1;
        for (let sx = x0; sx <= x1; sx++) {
          const X = sx - OX;
          const x = Y + X * 0.5, y = Y - X * 0.5;
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy);
          if (d <= rTop + 0.02) {
            const c = val(fTop, dx, dy, d / rTop, Math.atan2(dy, dx));
            if (c) setS(sx, sy, x + y + z1 + b, c);
          }
        }
      }
    }
    if (fSide) {
      const steps = Math.max(8, Math.ceil(rm * Math.PI * 2.6));
      for (let z = z0; z <= z1; z += 0.5) {
        const q = (z - z0) / h;
        const r = rBot + (rTop - rBot) * q;
        for (let i = 0; i < steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          if (ca + sa < -0.15) continue;
          const x = cx + ca * r, y = cy + sa * r;
          const lt = ca * LX + sa * LY + 0.28;
          const c = val(fSide, a, q, lt, z, r);
          if (c) p3(x, y, z, c, b);
        }
      }
    }
  }

  function cylAxis(axis, p0, p1, c1, c2, r0, r1, fSide, fCap, bias) {
    // axis "x" or "y" horizontal cylinder
    const b = bias || 0;
    const len = Math.max(1e-4, Math.abs(p1 - p0));
    const rm = Math.max(r0, r1);
    const steps = Math.max(10, Math.ceil(rm * Math.PI * 2.8));
    const dir = p1 >= p0 ? 1 : -1;
    if (fSide) {
      for (let s = 0; s <= len; s += 0.5) {
        const p = p0 + s * dir;
        const q = s / len;
        const r = r0 + (r1 - r0) * q;
        for (let i = 0; i < steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          let x, y, z, lt;
          if (axis === "x") { x = p; y = c1 + ca * r; z = c2 + sa * r; if (ca + sa < -0.15) continue; lt = ca * LY + sa * LZ; }
          else { x = c1 + ca * r; y = p; z = c2 + sa * r; if (ca + sa < -0.15) continue; lt = ca * LX + sa * LZ; }
          const c = val(fSide, a, q, lt, p, r);
          if (c) p3(x, y, z, c, b);
        }
      }
    }
    if (fCap && r1 > 0.05) {
      for (let u = -Math.ceil(r1); u <= Math.ceil(r1); u += 0.5) {
        for (let v = -Math.ceil(r1); v <= Math.ceil(r1); v += 0.5) {
          const d = Math.hypot(u, v);
          if (d <= r1 + 0.02) {
            const x = axis === "x" ? p1 : c1 + u;
            const y = axis === "x" ? c1 + u : p1;
            const z = c2 + v;
            const c = val(fCap, u, v, d / r1, Math.atan2(v, u));
            if (c) p3(x, y, z, c, b);
          }
        }
      }
    }
  }

  function seg3D(ax, ay, az, bx, by, bz, r0, r1, fn, bias) {
    const b = bias || 0;
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    const len = Math.hypot(dx, dy, dz);
    const rm = Math.max(r0, r1);
    const step = Math.max(0.5, rm * 0.48);
    const n = Math.max(1, Math.ceil(len / step));
    for (let i = 0; i <= n; i++) {
      const q = i / n;
      const x = ax + dx * q, y = ay + dy * q, z = az + dz * q;
      const r = r0 + (r1 - r0) * q;
      if (r <= 0.48) {
        const c = val(fn, q, 0.7, 0.5, x, y);
        if (c) p3(x, y, z, c, b);
      } else {
        ellip(x, y, z, r, r, r, (ox, oy, oz, lt) => val(fn, q, lt, oz / r, x + ox, y + oy), b);
      }
    }
  }

  function line3D(ax, ay, az, bx, by, bz, c, bias) {
    const len = Math.hypot(bx - ax, by - ay, bz - az);
    const n = Math.max(1, Math.ceil(len * 2.2));
    for (let i = 0; i <= n; i++) {
      const q = i / n;
      p3(ax + (bx - ax) * q, ay + (by - ay) * q, az + (bz - az) * q, val(c, q), bias || 0);
    }
  }

  function discZ(cx, cy, z, rIn, rOut, fn, bias) {
    const b = bias || 0;
    const scx = OX + cx - cy, scy = OY + (cx + cy) * 0.5 - z;
    const x0 = Math.max(MIN, Math.floor(scx - rOut * 1.45 - 2)), x1 = Math.min(MAX, Math.ceil(scx + rOut * 1.45 + 2));
    const y0 = Math.max(MIN, Math.floor(scy - rOut - 2)), y1 = Math.min(MAX, Math.ceil(scy + rOut + 2));
    for (let sy = y0; sy <= y1; sy++) {
      const Y = sy - OY + z;
      for (let sx = x0; sx <= x1; sx++) {
        const X = sx - OX;
        const x = Y + X * 0.5, y = Y - X * 0.5;
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d >= rIn && d <= rOut) {
          const c = val(fn, dx, dy, d, Math.atan2(dy, dx));
          if (c) setS(sx, sy, x + y + z + b, c);
        }
      }
    }
  }

  function quad3D(p0, p1, p2, p3p, fn, bias) {
    const b = bias || 0;
    const m = Math.max(
      Math.hypot(p1[0]-p0[0], p1[1]-p0[1], p1[2]-p0[2]),
      Math.hypot(p2[0]-p3p[0], p2[1]-p3p[1], p2[2]-p3p[2])
    );
    const n = Math.max(
      Math.hypot(p3p[0]-p0[0], p3p[1]-p0[1], p3p[2]-p0[2]),
      Math.hypot(p2[0]-p1[0], p2[1]-p1[1], p2[2]-p1[2])
    );
    const nu = Math.max(2, Math.ceil(m * 2.2)), nv = Math.max(2, Math.ceil(n * 2.2));
    for (let iv = 0; iv <= nv; iv++) {
      const v = iv / nv;
      const ax = p0[0] + (p3p[0] - p0[0]) * v, ay = p0[1] + (p3p[1] - p0[1]) * v, az = p0[2] + (p3p[2] - p0[2]) * v;
      const bx = p1[0] + (p2[0] - p1[0]) * v, by = p1[1] + (p2[1] - p1[1]) * v, bz = p1[2] + (p2[2] - p1[2]) * v;
      for (let iu = 0; iu <= nu; iu++) {
        const u = iu / nu;
        const x = ax + (bx - ax) * u, y = ay + (by - ay) * u, z = az + (bz - az) * u;
        const c = val(fn, u, v, x, y, z);
        if (c) p3(x, y, z, c, b);
      }
    }
  }

  function poly2D(pts, z, fn, bias) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(MIN, Math.floor(minY)), y1 = Math.min(MAX, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(MIN, Math.ceil(xs[k])), xb = Math.min(MAX, Math.floor(xs[k + 1]));
        for (let x = xa; x <= xb; x++) {
          const c = val(fn, x, y);
          if (c) setS(x, y, z + (bias || 0), c);
        }
      }
    }
  }

  function flush(olS = 1, olG = 2) {
    p32.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        const c = grid[i];
        if (c) { p32[i] = PAL32[c]; continue; }
        const k1 = kind[i - 1], k2 = kind[i + 1], k3 = kind[i - S], k4 = kind[i + S];
        if (k1 === 1 || k2 === 1 || k3 === 1 || k4 === 1) { if (olS) p32[i] = PAL32[olS]; }
        else if ((k1 === 2 || k2 === 2 || k3 === 2 || k4 === 2) && olG) p32[i] = PAL32[olG];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    clr();
    curK = 1;

    const curl = Math.sin(ph - 1.1) * 0.5 + 0.5; // open hand showcase at f=0!
    const pulse = Math.sin(ph * 3) * 0.5 + 0.5;
    // Wrist/elbow socket collar on back-left (-x)
    cylAxis('x', -24, -18, 0, 2, 7.2, 7.8, (a,q,lt)=> q<0.2?3:(lt>0.4?6:lt>0?5:4), 4);
    // Glowing cyan synthetic muscle fiber core running through forearm
    curK = 2;
    cylAxis('x', -19, 4, 0, 2, 4.8, 4.6, (a,q,lt)=> (pulse>0.45 && Math.sin(a*6)>0.2)?11:(lt>0.2?10:9), 0);
    curK = 1;
    // Segmented black & silver armored forearm plates wrapped around core
    box(-19,-6.8,-3.5, -8,6.8,7.8, (x,y)=> x>-10?7:6, (x,y,z)=> Math.abs(z-2)<1.3?9:5, 4);
    box(-5.5,-6.2,-2.8, 5.5,6.2,7.2, (x,y)=> x<-3.5?7:6, (x,y,z)=> Math.abs(z-2)<1.3?(pulse>0.5?11:10):5, 4);
    // Joint piston ring & wrist cuff
    cylAxis('x', 5, 9, 0, 2, 6.2, 6.8, (a,q,lt)=> lt>0.4?7:lt>0?6:4, 5);
    curK = 2;
    p3(7, 6.5, 2, pulse > 0.4 ? 11 : 10, 0.7);
    p3(-6.8, 5.5, 4.5, pulse > 0.4 ? 11 : 9, 0.7);
    curK = 1;
    // Armored palm box angled forward-right (+x)
    box(9,-6.8,-2.2, 18.5,6.8,6.8, 7, (x,y,z)=> z>4?6:5, 4);
    // Thumb curling on down-left (+y) side
    const thAng = 0.25 + curl * 0.85;
    const tx1 = 15 + Math.cos(thAng) * 5.2, ty1 = 7.2 + Math.sin(thAng) * 2.5, tz1 = -1.2 - curl * 2.2;
    seg3D(13, 6.2, 0.5, tx1, ty1, tz1, 2.0, 1.7, (q,lt)=> q>0.5?6:4, 0.4);
    seg3D(tx1, ty1, tz1, tx1 + 2.8 - curl * 2.2, ty1 - curl * 2.2, tz1 - 1.5, 1.7, 1.4, (q,lt)=> lt>0.3?7:5, 0.4);
    // Four articulated metallic fingers smoothly curling open <-> closed fist!
    const fyArr = [4.6, 1.5, -1.6, -4.6];
    for (let i = 0; i < 4; i++) {
      const fy = fyArr[i];
      const len1 = i === 3 ? 4.4 : 5.4, len2 = i === 3 ? 3.8 : 4.8;
      const a1 = curl * 1.15 + (i * 0.05);
      const a2 = curl * 1.85 + (i * 0.06);
      const x1 = 18.5 + Math.cos(a1) * len1, z1 = 4.2 - Math.sin(a1) * len1 * 0.85;
      const x2 = x1 + Math.cos(a2) * len2, z2 = z1 - Math.sin(a2) * len2 * 0.95;
      seg3D(18.0, fy, 4.5, x1, fy, z1, 1.7, 1.5, (q,lt)=> lt>0.3?7:5, 0.5);
      seg3D(x1, fy, z1, x2, fy, z2, 1.5, 1.2, (q,lt)=> q>0.6?6:4, 0.5);
      // Glowing cyan knuckle joint
      p3(x1, fy + 1.1, z1 + 0.8, 10, 0.9, 2);
    }
  
    flush();
    return canvas;
  };
})();
return cybernetic_arm_iso;
},
function(){
const holo_wrist_band_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [20,18,36],
    [18,56,96],
    [34,38,54],
    [64,70,94],
    [108,118,144],
    [164,174,200],
    [22,88,144],
    [44,182,238],
    [124,236,255],
    [228,252,255],
    [28,118,64],
    [68,236,118],
    [255,255,255]
  ];
  const PAL32 = PAL.map(p => (255 << 24 | p[2] << 16 | p[1] << 8 | p[0]) >>> 0);
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const MIN = 2, MAX = S - 3;
  let OX = 40, OY = 49;
  let curK = 1;
  const LX = -0.40, LY = 0.56, LZ = 0.72; // normalized top-left key light

  function clr() { grid.fill(0); kind.fill(0); zbuf.fill(-1e9); }
  function setS(ix, iy, d, c, k) {
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; kind[i] = k || curK; }
  }
  function setOver(ix, iy, c, k) {
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (grid[i]) { grid[i] = c; if (k) kind[i] = k; }
  }
  function p3(x, y, z, c, bias, k) {
    if (!c) return;
    const ix = Math.round(OX + x - y);
    const iy = Math.round(OY + (x + y) * 0.5 - z);
    setS(ix, iy, x + y + z + (bias || 0), c, k);
  }
  function dither(x, y, p) { return (((Math.round(x) + Math.round(y) + (p || 0)) & 1) === 0); }
  function val(f, a, b, c, d, e) { return typeof f === "function" ? f(a, b, c, d, e) : f; }

  function box(x0, y0, z0, x1, y1, z1, fT, fL, fR, bias) {
    const b = bias || 0;
    const tx0 = Math.max(MIN, Math.floor(OX + x0 - y1 - 1));
    const tx1 = Math.min(MAX, Math.ceil(OX + x1 - y0 + 1));
    const ty0 = Math.max(MIN, Math.floor(OY + (x0 + y0) * 0.5 - z1 - 1));
    const ty1 = Math.min(MAX, Math.ceil(OY + (x1 + y1) * 0.5 - z1 + 1));
    if (fT) {
      for (let sy = ty0; sy <= ty1; sy++) {
        const Y = sy - OY + z1;
        for (let sx = tx0; sx <= tx1; sx++) {
          const X = sx - OX;
          const x = Y + X * 0.5, y = Y - X * 0.5;
          if (x >= x0 - 0.01 && x <= x1 + 0.01 && y >= y0 - 0.01 && y <= y1 + 0.01) {
            const c = val(fT, x, y, z1, (x - x0) / Math.max(1e-4, x1 - x0), (y - y0) / Math.max(1e-4, y1 - y0));
            if (c) setS(sx, sy, x + y + z1 + b, c);
          }
        }
      }
    }
    if (fL) {
      const lx0 = Math.max(MIN, Math.floor(OX + x0 - y1 - 1));
      const lx1 = Math.min(MAX, Math.ceil(OX + x1 - y1 + 1));
      const ly0 = Math.max(MIN, Math.floor(OY + (x0 + y1) * 0.5 - z1 - 1));
      const ly1 = Math.min(MAX, Math.ceil(OY + (x1 + y1) * 0.5 - z0 + 1));
      for (let sy = ly0; sy <= ly1; sy++) {
        const Y = sy - OY;
        for (let sx = lx0; sx <= lx1; sx++) {
          const x = sx - OX + y1;
          const z = (x + y1) * 0.5 - Y;
          if (x >= x0 - 0.01 && x <= x1 + 0.01 && z >= z0 - 0.01 && z <= z1 + 0.01) {
            const c = val(fL, x, y1, z, (x - x0) / Math.max(1e-4, x1 - x0), (z - z0) / Math.max(1e-4, z1 - z0));
            if (c) setS(sx, sy, x + y1 + z + b, c);
          }
        }
      }
    }
    if (fR) {
      const rx0 = Math.max(MIN, Math.floor(OX + x1 - y1 - 1));
      const rx1 = Math.min(MAX, Math.ceil(OX + x1 - y0 + 1));
      const ry0 = Math.max(MIN, Math.floor(OY + (x1 + y0) * 0.5 - z1 - 1));
      const ry1 = Math.min(MAX, Math.ceil(OY + (x1 + y1) * 0.5 - z0 + 1));
      for (let sy = ry0; sy <= ry1; sy++) {
        const Y = sy - OY;
        for (let sx = rx0; sx <= rx1; sx++) {
          const y = x1 - (sx - OX);
          const z = (x1 + y) * 0.5 - Y;
          if (y >= y0 - 0.01 && y <= y1 + 0.01 && z >= z0 - 0.01 && z <= z1 + 0.01) {
            const c = val(fR, x1, y, z, (y - y0) / Math.max(1e-4, y1 - y0), (z - z0) / Math.max(1e-4, z1 - z0));
            if (c) setS(sx, sy, x1 + y + z + b, c);
          }
        }
      }
    }
  }

  function ellip(cx, cy, cz, rx, ry, rz, fn, bias) {
    const b = bias || 0;
    const radX = Math.hypot(rx, ry) + 2;
    const radY = Math.hypot(rx * 0.5, ry * 0.5, rz) + 2;
    const scx = OX + cx - cy, scy = OY + (cx + cy) * 0.5 - cz;
    const x0 = Math.max(MIN, Math.floor(scx - radX)), x1 = Math.min(MAX, Math.ceil(scx + radX));
    const y0 = Math.max(MIN, Math.floor(scy - radY)), y1 = Math.min(MAX, Math.ceil(scy + radY));
    const vx = 1 / rx, vy = 1 / ry, vz = 1 / rz;
    const A = vx * vx + vy * vy + vz * vz;
    for (let sy = y0; sy <= y1; sy++) {
      const Y = sy - OY;
      for (let sx = x0; sx <= x1; sx++) {
        const X = sx - OX;
        const xb = Y + X * 0.5, yb = Y - X * 0.5;
        const ax = (xb - cx) * vx, ay = (yb - cy) * vy, az = -cz * vz;
        const B = ax * vx + ay * vy + az * vz;
        const C = ax * ax + ay * ay + az * az - 1;
        const disc = B * B - A * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) / A;
        const x = xb + t, y = yb + t, z = t;
        const nx0 = (x - cx) * vx * vx, ny0 = (y - cy) * vy * vy, nz0 = (z - cz) * vz * vz;
        const nl = Math.hypot(nx0, ny0, nz0) || 1;
        const nx = nx0 / nl, ny = ny0 / nl, nz = nz0 / nl;
        const c = fn(x - cx, y - cy, z - cz, nx * LX + ny * LY + nz * LZ, [nx, ny, nz]);
        if (c) setS(sx, sy, x + y + z + b, c);
      }
    }
  }

  function cylZ(cx, cy, z0, z1, rBot, rTop, fSide, fTop, bias) {
    const b = bias || 0;
    const rm = Math.max(rBot, rTop);
    const scx = OX + cx - cy;
    const x0 = Math.max(MIN, Math.floor(scx - rm * 1.45 - 2)), x1 = Math.min(MAX, Math.ceil(scx + rm * 1.45 + 2));
    const y0 = Math.max(MIN, Math.floor(OY + (cx + cy) * 0.5 - z1 - rm - 2));
    const y1 = Math.min(MAX, Math.ceil(OY + (cx + cy) * 0.5 - z0 + rm + 2));
    const h = Math.max(1e-4, z1 - z0);
    if (fTop && rTop > 0.05) {
      for (let sy = y0; sy <= Math.min(MAX, Math.ceil(OY + (cx + cy) * 0.5 - z1 + rTop + 2)); sy++) {
        const Y = sy - OY + z1;
        for (let sx = x0; sx <= x1; sx++) {
          const X = sx - OX;
          const x = Y + X * 0.5, y = Y - X * 0.5;
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy);
          if (d <= rTop + 0.02) {
            const c = val(fTop, dx, dy, d / rTop, Math.atan2(dy, dx));
            if (c) setS(sx, sy, x + y + z1 + b, c);
          }
        }
      }
    }
    if (fSide) {
      const steps = Math.max(8, Math.ceil(rm * Math.PI * 2.6));
      for (let z = z0; z <= z1; z += 0.5) {
        const q = (z - z0) / h;
        const r = rBot + (rTop - rBot) * q;
        for (let i = 0; i < steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          if (ca + sa < -0.15) continue;
          const x = cx + ca * r, y = cy + sa * r;
          const lt = ca * LX + sa * LY + 0.28;
          const c = val(fSide, a, q, lt, z, r);
          if (c) p3(x, y, z, c, b);
        }
      }
    }
  }

  function cylAxis(axis, p0, p1, c1, c2, r0, r1, fSide, fCap, bias) {
    // axis "x" or "y" horizontal cylinder
    const b = bias || 0;
    const len = Math.max(1e-4, Math.abs(p1 - p0));
    const rm = Math.max(r0, r1);
    const steps = Math.max(10, Math.ceil(rm * Math.PI * 2.8));
    const dir = p1 >= p0 ? 1 : -1;
    if (fSide) {
      for (let s = 0; s <= len; s += 0.5) {
        const p = p0 + s * dir;
        const q = s / len;
        const r = r0 + (r1 - r0) * q;
        for (let i = 0; i < steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          let x, y, z, lt;
          if (axis === "x") { x = p; y = c1 + ca * r; z = c2 + sa * r; if (ca + sa < -0.15) continue; lt = ca * LY + sa * LZ; }
          else { x = c1 + ca * r; y = p; z = c2 + sa * r; if (ca + sa < -0.15) continue; lt = ca * LX + sa * LZ; }
          const c = val(fSide, a, q, lt, p, r);
          if (c) p3(x, y, z, c, b);
        }
      }
    }
    if (fCap && r1 > 0.05) {
      for (let u = -Math.ceil(r1); u <= Math.ceil(r1); u += 0.5) {
        for (let v = -Math.ceil(r1); v <= Math.ceil(r1); v += 0.5) {
          const d = Math.hypot(u, v);
          if (d <= r1 + 0.02) {
            const x = axis === "x" ? p1 : c1 + u;
            const y = axis === "x" ? c1 + u : p1;
            const z = c2 + v;
            const c = val(fCap, u, v, d / r1, Math.atan2(v, u));
            if (c) p3(x, y, z, c, b);
          }
        }
      }
    }
  }

  function seg3D(ax, ay, az, bx, by, bz, r0, r1, fn, bias) {
    const b = bias || 0;
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    const len = Math.hypot(dx, dy, dz);
    const rm = Math.max(r0, r1);
    const step = Math.max(0.5, rm * 0.48);
    const n = Math.max(1, Math.ceil(len / step));
    for (let i = 0; i <= n; i++) {
      const q = i / n;
      const x = ax + dx * q, y = ay + dy * q, z = az + dz * q;
      const r = r0 + (r1 - r0) * q;
      if (r <= 0.48) {
        const c = val(fn, q, 0.7, 0.5, x, y);
        if (c) p3(x, y, z, c, b);
      } else {
        ellip(x, y, z, r, r, r, (ox, oy, oz, lt) => val(fn, q, lt, oz / r, x + ox, y + oy), b);
      }
    }
  }

  function line3D(ax, ay, az, bx, by, bz, c, bias) {
    const len = Math.hypot(bx - ax, by - ay, bz - az);
    const n = Math.max(1, Math.ceil(len * 2.2));
    for (let i = 0; i <= n; i++) {
      const q = i / n;
      p3(ax + (bx - ax) * q, ay + (by - ay) * q, az + (bz - az) * q, val(c, q), bias || 0);
    }
  }

  function discZ(cx, cy, z, rIn, rOut, fn, bias) {
    const b = bias || 0;
    const scx = OX + cx - cy, scy = OY + (cx + cy) * 0.5 - z;
    const x0 = Math.max(MIN, Math.floor(scx - rOut * 1.45 - 2)), x1 = Math.min(MAX, Math.ceil(scx + rOut * 1.45 + 2));
    const y0 = Math.max(MIN, Math.floor(scy - rOut - 2)), y1 = Math.min(MAX, Math.ceil(scy + rOut + 2));
    for (let sy = y0; sy <= y1; sy++) {
      const Y = sy - OY + z;
      for (let sx = x0; sx <= x1; sx++) {
        const X = sx - OX;
        const x = Y + X * 0.5, y = Y - X * 0.5;
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d >= rIn && d <= rOut) {
          const c = val(fn, dx, dy, d, Math.atan2(dy, dx));
          if (c) setS(sx, sy, x + y + z + b, c);
        }
      }
    }
  }

  function quad3D(p0, p1, p2, p3p, fn, bias) {
    const b = bias || 0;
    const m = Math.max(
      Math.hypot(p1[0]-p0[0], p1[1]-p0[1], p1[2]-p0[2]),
      Math.hypot(p2[0]-p3p[0], p2[1]-p3p[1], p2[2]-p3p[2])
    );
    const n = Math.max(
      Math.hypot(p3p[0]-p0[0], p3p[1]-p0[1], p3p[2]-p0[2]),
      Math.hypot(p2[0]-p1[0], p2[1]-p1[1], p2[2]-p1[2])
    );
    const nu = Math.max(2, Math.ceil(m * 2.2)), nv = Math.max(2, Math.ceil(n * 2.2));
    for (let iv = 0; iv <= nv; iv++) {
      const v = iv / nv;
      const ax = p0[0] + (p3p[0] - p0[0]) * v, ay = p0[1] + (p3p[1] - p0[1]) * v, az = p0[2] + (p3p[2] - p0[2]) * v;
      const bx = p1[0] + (p2[0] - p1[0]) * v, by = p1[1] + (p2[1] - p1[1]) * v, bz = p1[2] + (p2[2] - p1[2]) * v;
      for (let iu = 0; iu <= nu; iu++) {
        const u = iu / nu;
        const x = ax + (bx - ax) * u, y = ay + (by - ay) * u, z = az + (bz - az) * u;
        const c = val(fn, u, v, x, y, z);
        if (c) p3(x, y, z, c, b);
      }
    }
  }

  function poly2D(pts, z, fn, bias) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(MIN, Math.floor(minY)), y1 = Math.min(MAX, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(MIN, Math.ceil(xs[k])), xb = Math.min(MAX, Math.floor(xs[k + 1]));
        for (let x = xa; x <= xb; x++) {
          const c = val(fn, x, y);
          if (c) setS(x, y, z + (bias || 0), c);
        }
      }
    }
  }

  function flush(olS = 1, olG = 2) {
    p32.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        const c = grid[i];
        if (c) { p32[i] = PAL32[c]; continue; }
        const k1 = kind[i - 1], k2 = kind[i + 1], k3 = kind[i - S], k4 = kind[i + S];
        if (k1 === 1 || k2 === 1 || k3 === 1 || k4 === 1) { if (olS) p32[i] = PAL32[olS]; }
        else if ((k1 === 2 || k2 === 2 || k3 === 2 || k4 === 2) && olG) p32[i] = PAL32[olG];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    clr();
    curK = 1;

    const gOn = (t % 16) < 9;
    // Thick dark-gray metallic wrist cuff ring (hollow interior, no arm!)
    for (let y = -11; y <= 11; y += 0.65) {
      for (let i = 0; i < 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        const rx = 17.5, rz = 10.5;
        const ca = Math.cos(a), sa = Math.sin(a);
        const x = ca * rx, z = -7 + sa * rz;
        // Skip far interior hidden behind top arch
        if (y < -4 && sa < -0.3) continue;
        // Outer metallic shell thickness
        const c = (sa > 0.4) ? (Math.abs(y) > 9 ? 6 : 5) : (sa > -0.2 ? 4 : 3);
        const ridge = (Math.abs(y) < 1.0 && Math.abs(ca) < 0.7) ? 6 : c;
        p3(x, y, z, ridge, 0.0);
        // Inner dark lining visible inside open cuff
        if (y > -9 && y < 9) {
          p3(ca * (rx - 2.6), y, -7 + sa * (rz - 2.2), sa < 0 ? 4 : 3, -0.3);
        }
      }
    }
    // Raised bevel holo-emitter bezel on top of wristband
    box(-8.5,-7.5,2.2, 8.5,7.5,5.8, (x,y)=> (Math.abs(x)<6&&Math.abs(y)<5)?8:6, 5, 4);
    curK = 2;
    box(-6.2,-5.2,5.6, 6.2,5.2,6.4, (x,y)=> (Math.abs(x)<3.8&&Math.abs(y)<3)?10:9, 9, 8);
    // Blinking green status LED on side cheek (+y)
    ellip(5.5, 8.2, 4.0, 1.8, 1.5, 1.6, ()=> gOn ? 12 : 11, 0.6);
    if (gOn) p3(5.5, 10.0, 4.6, 13, 1.0);
    // Translucent 3D holographic waveform & equalizer bars hovering above band!
    const hz = 16;
    // Translucent cyan holo display sheet behind waveform so silhouette reads crisply!
    quad3D([-18, -0.5, hz - 7], [18, -0.5, hz - 7], [18, -0.5, hz + 11], [-18, -0.5, hz + 11],
      (u,v,x,y,z)=> (u<0.04||u>0.96||v<0.06||v>0.94) ? 9 : (dither(x, z) ? 7 : 0), 0.2);
    // Glowing animated waveform line & translucent bar pillars!
    for (let b = -6; b <= 6; b++) {
      const bx = b * 2.5;
      const h = 4 + Math.round((Math.sin(ph * 2 + b * 0.72) * 0.5 + 0.5) * 9.5);
      for (let z = hz - 5; z <= hz - 5 + h; z += 0.85) {
        if (dither(bx, z, 0) || z > hz - 5 + h - 1.5) {
          p3(bx, 0, z, z > hz - 5 + h - 1.6 ? 10 : z > hz - 2 ? 9 : 8, 0.7);
          p3(bx + 1.0, 0, z, z > hz - 5 + h - 1.6 ? 9 : 7, 0.6);
        }
      }
    }
    // Sharp sinusoidal crest wave sweeping over the bars
    for (let x = -16; x <= 16; x += 0.6) {
      const wz = hz + 1.5 + Math.sin((x / 16) * Math.PI * 2 + ph * 2) * 5.2;
      p3(x, 1.5, wz, Math.cos(x * 0.3 + ph) > 0.3 ? 13 : 10, 1.1);
    }
    curK = 1;
  
    flush();
    return canvas;
  };
})();
return holo_wrist_band_iso;
},
function(){
const gravity_boots_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [20,18,38],
    [18,56,98],
    [44,58,96],
    [54,116,204],
    [104,178,244],
    [162,174,202],
    [218,226,242],
    [246,248,255],
    [28,96,158],
    [52,202,248],
    [148,244,255],
    [255,255,255]
  ];
  const PAL32 = PAL.map(p => (255 << 24 | p[2] << 16 | p[1] << 8 | p[0]) >>> 0);
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const MIN = 2, MAX = S - 3;
  let OX = 39, OY = 47;
  let curK = 1;
  const LX = -0.40, LY = 0.56, LZ = 0.72; // normalized top-left key light

  function clr() { grid.fill(0); kind.fill(0); zbuf.fill(-1e9); }
  function setS(ix, iy, d, c, k) {
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; kind[i] = k || curK; }
  }
  function setOver(ix, iy, c, k) {
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (grid[i]) { grid[i] = c; if (k) kind[i] = k; }
  }
  function p3(x, y, z, c, bias, k) {
    if (!c) return;
    const ix = Math.round(OX + x - y);
    const iy = Math.round(OY + (x + y) * 0.5 - z);
    setS(ix, iy, x + y + z + (bias || 0), c, k);
  }
  function dither(x, y, p) { return (((Math.round(x) + Math.round(y) + (p || 0)) & 1) === 0); }
  function val(f, a, b, c, d, e) { return typeof f === "function" ? f(a, b, c, d, e) : f; }

  function box(x0, y0, z0, x1, y1, z1, fT, fL, fR, bias) {
    const b = bias || 0;
    const tx0 = Math.max(MIN, Math.floor(OX + x0 - y1 - 1));
    const tx1 = Math.min(MAX, Math.ceil(OX + x1 - y0 + 1));
    const ty0 = Math.max(MIN, Math.floor(OY + (x0 + y0) * 0.5 - z1 - 1));
    const ty1 = Math.min(MAX, Math.ceil(OY + (x1 + y1) * 0.5 - z1 + 1));
    if (fT) {
      for (let sy = ty0; sy <= ty1; sy++) {
        const Y = sy - OY + z1;
        for (let sx = tx0; sx <= tx1; sx++) {
          const X = sx - OX;
          const x = Y + X * 0.5, y = Y - X * 0.5;
          if (x >= x0 - 0.01 && x <= x1 + 0.01 && y >= y0 - 0.01 && y <= y1 + 0.01) {
            const c = val(fT, x, y, z1, (x - x0) / Math.max(1e-4, x1 - x0), (y - y0) / Math.max(1e-4, y1 - y0));
            if (c) setS(sx, sy, x + y + z1 + b, c);
          }
        }
      }
    }
    if (fL) {
      const lx0 = Math.max(MIN, Math.floor(OX + x0 - y1 - 1));
      const lx1 = Math.min(MAX, Math.ceil(OX + x1 - y1 + 1));
      const ly0 = Math.max(MIN, Math.floor(OY + (x0 + y1) * 0.5 - z1 - 1));
      const ly1 = Math.min(MAX, Math.ceil(OY + (x1 + y1) * 0.5 - z0 + 1));
      for (let sy = ly0; sy <= ly1; sy++) {
        const Y = sy - OY;
        for (let sx = lx0; sx <= lx1; sx++) {
          const x = sx - OX + y1;
          const z = (x + y1) * 0.5 - Y;
          if (x >= x0 - 0.01 && x <= x1 + 0.01 && z >= z0 - 0.01 && z <= z1 + 0.01) {
            const c = val(fL, x, y1, z, (x - x0) / Math.max(1e-4, x1 - x0), (z - z0) / Math.max(1e-4, z1 - z0));
            if (c) setS(sx, sy, x + y1 + z + b, c);
          }
        }
      }
    }
    if (fR) {
      const rx0 = Math.max(MIN, Math.floor(OX + x1 - y1 - 1));
      const rx1 = Math.min(MAX, Math.ceil(OX + x1 - y0 + 1));
      const ry0 = Math.max(MIN, Math.floor(OY + (x1 + y0) * 0.5 - z1 - 1));
      const ry1 = Math.min(MAX, Math.ceil(OY + (x1 + y1) * 0.5 - z0 + 1));
      for (let sy = ry0; sy <= ry1; sy++) {
        const Y = sy - OY;
        for (let sx = rx0; sx <= rx1; sx++) {
          const y = x1 - (sx - OX);
          const z = (x1 + y) * 0.5 - Y;
          if (y >= y0 - 0.01 && y <= y1 + 0.01 && z >= z0 - 0.01 && z <= z1 + 0.01) {
            const c = val(fR, x1, y, z, (y - y0) / Math.max(1e-4, y1 - y0), (z - z0) / Math.max(1e-4, z1 - z0));
            if (c) setS(sx, sy, x1 + y + z + b, c);
          }
        }
      }
    }
  }

  function ellip(cx, cy, cz, rx, ry, rz, fn, bias) {
    const b = bias || 0;
    const radX = Math.hypot(rx, ry) + 2;
    const radY = Math.hypot(rx * 0.5, ry * 0.5, rz) + 2;
    const scx = OX + cx - cy, scy = OY + (cx + cy) * 0.5 - cz;
    const x0 = Math.max(MIN, Math.floor(scx - radX)), x1 = Math.min(MAX, Math.ceil(scx + radX));
    const y0 = Math.max(MIN, Math.floor(scy - radY)), y1 = Math.min(MAX, Math.ceil(scy + radY));
    const vx = 1 / rx, vy = 1 / ry, vz = 1 / rz;
    const A = vx * vx + vy * vy + vz * vz;
    for (let sy = y0; sy <= y1; sy++) {
      const Y = sy - OY;
      for (let sx = x0; sx <= x1; sx++) {
        const X = sx - OX;
        const xb = Y + X * 0.5, yb = Y - X * 0.5;
        const ax = (xb - cx) * vx, ay = (yb - cy) * vy, az = -cz * vz;
        const B = ax * vx + ay * vy + az * vz;
        const C = ax * ax + ay * ay + az * az - 1;
        const disc = B * B - A * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) / A;
        const x = xb + t, y = yb + t, z = t;
        const nx0 = (x - cx) * vx * vx, ny0 = (y - cy) * vy * vy, nz0 = (z - cz) * vz * vz;
        const nl = Math.hypot(nx0, ny0, nz0) || 1;
        const nx = nx0 / nl, ny = ny0 / nl, nz = nz0 / nl;
        const c = fn(x - cx, y - cy, z - cz, nx * LX + ny * LY + nz * LZ, [nx, ny, nz]);
        if (c) setS(sx, sy, x + y + z + b, c);
      }
    }
  }

  function cylZ(cx, cy, z0, z1, rBot, rTop, fSide, fTop, bias) {
    const b = bias || 0;
    const rm = Math.max(rBot, rTop);
    const scx = OX + cx - cy;
    const x0 = Math.max(MIN, Math.floor(scx - rm * 1.45 - 2)), x1 = Math.min(MAX, Math.ceil(scx + rm * 1.45 + 2));
    const y0 = Math.max(MIN, Math.floor(OY + (cx + cy) * 0.5 - z1 - rm - 2));
    const y1 = Math.min(MAX, Math.ceil(OY + (cx + cy) * 0.5 - z0 + rm + 2));
    const h = Math.max(1e-4, z1 - z0);
    if (fTop && rTop > 0.05) {
      for (let sy = y0; sy <= Math.min(MAX, Math.ceil(OY + (cx + cy) * 0.5 - z1 + rTop + 2)); sy++) {
        const Y = sy - OY + z1;
        for (let sx = x0; sx <= x1; sx++) {
          const X = sx - OX;
          const x = Y + X * 0.5, y = Y - X * 0.5;
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy);
          if (d <= rTop + 0.02) {
            const c = val(fTop, dx, dy, d / rTop, Math.atan2(dy, dx));
            if (c) setS(sx, sy, x + y + z1 + b, c);
          }
        }
      }
    }
    if (fSide) {
      const steps = Math.max(8, Math.ceil(rm * Math.PI * 2.6));
      for (let z = z0; z <= z1; z += 0.5) {
        const q = (z - z0) / h;
        const r = rBot + (rTop - rBot) * q;
        for (let i = 0; i < steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          if (ca + sa < -0.15) continue;
          const x = cx + ca * r, y = cy + sa * r;
          const lt = ca * LX + sa * LY + 0.28;
          const c = val(fSide, a, q, lt, z, r);
          if (c) p3(x, y, z, c, b);
        }
      }
    }
  }

  function cylAxis(axis, p0, p1, c1, c2, r0, r1, fSide, fCap, bias) {
    // axis "x" or "y" horizontal cylinder
    const b = bias || 0;
    const len = Math.max(1e-4, Math.abs(p1 - p0));
    const rm = Math.max(r0, r1);
    const steps = Math.max(10, Math.ceil(rm * Math.PI * 2.8));
    const dir = p1 >= p0 ? 1 : -1;
    if (fSide) {
      for (let s = 0; s <= len; s += 0.5) {
        const p = p0 + s * dir;
        const q = s / len;
        const r = r0 + (r1 - r0) * q;
        for (let i = 0; i < steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          let x, y, z, lt;
          if (axis === "x") { x = p; y = c1 + ca * r; z = c2 + sa * r; if (ca + sa < -0.15) continue; lt = ca * LY + sa * LZ; }
          else { x = c1 + ca * r; y = p; z = c2 + sa * r; if (ca + sa < -0.15) continue; lt = ca * LX + sa * LZ; }
          const c = val(fSide, a, q, lt, p, r);
          if (c) p3(x, y, z, c, b);
        }
      }
    }
    if (fCap && r1 > 0.05) {
      for (let u = -Math.ceil(r1); u <= Math.ceil(r1); u += 0.5) {
        for (let v = -Math.ceil(r1); v <= Math.ceil(r1); v += 0.5) {
          const d = Math.hypot(u, v);
          if (d <= r1 + 0.02) {
            const x = axis === "x" ? p1 : c1 + u;
            const y = axis === "x" ? c1 + u : p1;
            const z = c2 + v;
            const c = val(fCap, u, v, d / r1, Math.atan2(v, u));
            if (c) p3(x, y, z, c, b);
          }
        }
      }
    }
  }

  function seg3D(ax, ay, az, bx, by, bz, r0, r1, fn, bias) {
    const b = bias || 0;
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    const len = Math.hypot(dx, dy, dz);
    const rm = Math.max(r0, r1);
    const step = Math.max(0.5, rm * 0.48);
    const n = Math.max(1, Math.ceil(len / step));
    for (let i = 0; i <= n; i++) {
      const q = i / n;
      const x = ax + dx * q, y = ay + dy * q, z = az + dz * q;
      const r = r0 + (r1 - r0) * q;
      if (r <= 0.48) {
        const c = val(fn, q, 0.7, 0.5, x, y);
        if (c) p3(x, y, z, c, b);
      } else {
        ellip(x, y, z, r, r, r, (ox, oy, oz, lt) => val(fn, q, lt, oz / r, x + ox, y + oy), b);
      }
    }
  }

  function line3D(ax, ay, az, bx, by, bz, c, bias) {
    const len = Math.hypot(bx - ax, by - ay, bz - az);
    const n = Math.max(1, Math.ceil(len * 2.2));
    for (let i = 0; i <= n; i++) {
      const q = i / n;
      p3(ax + (bx - ax) * q, ay + (by - ay) * q, az + (bz - az) * q, val(c, q), bias || 0);
    }
  }

  function discZ(cx, cy, z, rIn, rOut, fn, bias) {
    const b = bias || 0;
    const scx = OX + cx - cy, scy = OY + (cx + cy) * 0.5 - z;
    const x0 = Math.max(MIN, Math.floor(scx - rOut * 1.45 - 2)), x1 = Math.min(MAX, Math.ceil(scx + rOut * 1.45 + 2));
    const y0 = Math.max(MIN, Math.floor(scy - rOut - 2)), y1 = Math.min(MAX, Math.ceil(scy + rOut + 2));
    for (let sy = y0; sy <= y1; sy++) {
      const Y = sy - OY + z;
      for (let sx = x0; sx <= x1; sx++) {
        const X = sx - OX;
        const x = Y + X * 0.5, y = Y - X * 0.5;
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d >= rIn && d <= rOut) {
          const c = val(fn, dx, dy, d, Math.atan2(dy, dx));
          if (c) setS(sx, sy, x + y + z + b, c);
        }
      }
    }
  }

  function quad3D(p0, p1, p2, p3p, fn, bias) {
    const b = bias || 0;
    const m = Math.max(
      Math.hypot(p1[0]-p0[0], p1[1]-p0[1], p1[2]-p0[2]),
      Math.hypot(p2[0]-p3p[0], p2[1]-p3p[1], p2[2]-p3p[2])
    );
    const n = Math.max(
      Math.hypot(p3p[0]-p0[0], p3p[1]-p0[1], p3p[2]-p0[2]),
      Math.hypot(p2[0]-p1[0], p2[1]-p1[1], p2[2]-p1[2])
    );
    const nu = Math.max(2, Math.ceil(m * 2.2)), nv = Math.max(2, Math.ceil(n * 2.2));
    for (let iv = 0; iv <= nv; iv++) {
      const v = iv / nv;
      const ax = p0[0] + (p3p[0] - p0[0]) * v, ay = p0[1] + (p3p[1] - p0[1]) * v, az = p0[2] + (p3p[2] - p0[2]) * v;
      const bx = p1[0] + (p2[0] - p1[0]) * v, by = p1[1] + (p2[1] - p1[1]) * v, bz = p1[2] + (p2[2] - p1[2]) * v;
      for (let iu = 0; iu <= nu; iu++) {
        const u = iu / nu;
        const x = ax + (bx - ax) * u, y = ay + (by - ay) * u, z = az + (bz - az) * u;
        const c = val(fn, u, v, x, y, z);
        if (c) p3(x, y, z, c, b);
      }
    }
  }

  function poly2D(pts, z, fn, bias) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(MIN, Math.floor(minY)), y1 = Math.min(MAX, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(MIN, Math.ceil(xs[k])), xb = Math.min(MAX, Math.floor(xs[k + 1]));
        for (let x = xa; x <= xb; x++) {
          const c = val(fn, x, y);
          if (c) setS(x, y, z + (bias || 0), c);
        }
      }
    }
  }

  function flush(olS = 1, olG = 2) {
    p32.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        const c = grid[i];
        if (c) { p32[i] = PAL32[c]; continue; }
        const k1 = kind[i - 1], k2 = kind[i + 1], k3 = kind[i - S], k4 = kind[i + S];
        if (k1 === 1 || k2 === 1 || k3 === 1 || k4 === 1) { if (olS) p32[i] = PAL32[olS]; }
        else if ((k1 === 2 || k2 === 2 || k3 === 2 || k4 === 2) && olG) p32[i] = PAL32[olG];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    clr();
    curK = 1;

    const bob = Math.sin(ph * 2) * 2.2;
    const ringR = 13.5 + Math.sin(ph * 2 + 0.8) * 1.8;
    // Floating glowing cyan anti-gravity ring aura beneath sole!
    curK = 2;
    discZ(2, 0, -14, ringR - 2.4, ringR, (dx,dy,r,a)=> Math.cos(a - ph * 2) > -0.2 ? 11 : 10, 0.1);
    discZ(2, 0, -11, ringR * 0.55 - 1.5, ringR * 0.55, ()=> 10, 0.0);
    // Tiny rising levitation sparks
    for (let i = 0; i < 4; i++) {
      const su = ((t + i * 12) % 24) / 24;
      const sx = -8 + i * 6.5, sz = -13 + su * 10;
      p3(sx, (i & 1) ? 4 : -4, sz, su < 0.5 ? 12 : 10, 0.5);
    }
    curK = 1;
    // Boot sole anti-gravity thruster pods (right-facing +x)
    const bz = bob - 4;
    box(-14,-7.5,bz, 18,7.5,bz+4.2, 6, (x,y,z)=> z<bz+1.8?3:5, (x,y,z)=> z<bz+1.8?3:4);
    curK = 2;
    cylZ(-7, 0, bz - 1.6, bz + 0.4, 5.2, 5.6, ()=> 10, 11, 0.2);
    cylZ(10, 0, bz - 1.6, bz + 0.4, 5.2, 5.6, ()=> 10, 11, 0.2);
    curK = 1;
    // Main streamlined white & blue high-tech boot body!
    // Ankle/shin tall shaft (-x side)
    box(-14,-7.2,bz+4.2, 1.5,7.2,bz+28,
      (x,y)=> Math.abs(y)>5?5:8,
      (x,y,z)=> (z > bz + 21 ? 4 : z > bz + 12 && x > -5 ? 5 : (x < -10 ? 7 : 8)),
      (x,y,z)=> (z > bz + 21 ? 3 : 6));
    // Padded blue collar rim at top of boot
    box(-15,-8,bz+25, 2.5,8,bz+29.5, (x,y)=> (Math.abs(x+6.2)<6&&Math.abs(y)<5)?3:5, 4, 3);
    // Streamlined rounded toe vamp box projecting forward-right (+x)
    ellip(9, 0, bz + 6.8, 10.5, 7.6, 5.6, (ox,oy,oz,lt)=> {
      if (oz < -2.2) return 4;
      if (ox > 5.5 && oz < 1.2) return 5;
      return lt > 0.45 ? 8 : lt > 0.05 ? 7 : 6;
    });
    // Diagonal blue aero stripes & glowing ankle dial
    for (let i = 0; i < 6; i++) {
      p3(-9 + i * 2.2, 7.3, bz + 10 + i * 1.4, 4, 0.6);
      p3(-9 + i * 2.2, 7.3, bz + 11 + i * 1.4, 5, 0.6);
    }
    curK = 2;
    ellip(-4, 7.5, bz + 18, 2.6, 1.4, 2.6, (ox,oy,oz,lt)=> lt>0.4?12:11, 0.8);
    curK = 1;
  
    flush();
    return canvas;
  };
})();
return gravity_boots_iso;
},
function(){
const exo_harness_frame_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [22,18,34],
    [18,52,96],
    [40,44,58],
    [82,88,108],
    [136,144,166],
    [156,102,22],
    [224,162,34],
    [252,216,74],
    [255,244,168],
    [26,78,144],
    [48,176,244],
    [134,236,255],
    [255,255,255]
  ];
  const PAL32 = PAL.map(p => (255 << 24 | p[2] << 16 | p[1] << 8 | p[0]) >>> 0);
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const MIN = 2, MAX = S - 3;
  let OX = 42, OY = 41;
  let curK = 1;
  const LX = -0.40, LY = 0.56, LZ = 0.72; // normalized top-left key light

  function clr() { grid.fill(0); kind.fill(0); zbuf.fill(-1e9); }
  function setS(ix, iy, d, c, k) {
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; kind[i] = k || curK; }
  }
  function setOver(ix, iy, c, k) {
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (grid[i]) { grid[i] = c; if (k) kind[i] = k; }
  }
  function p3(x, y, z, c, bias, k) {
    if (!c) return;
    const ix = Math.round(OX + x - y);
    const iy = Math.round(OY + (x + y) * 0.5 - z);
    setS(ix, iy, x + y + z + (bias || 0), c, k);
  }
  function dither(x, y, p) { return (((Math.round(x) + Math.round(y) + (p || 0)) & 1) === 0); }
  function val(f, a, b, c, d, e) { return typeof f === "function" ? f(a, b, c, d, e) : f; }

  function box(x0, y0, z0, x1, y1, z1, fT, fL, fR, bias) {
    const b = bias || 0;
    const tx0 = Math.max(MIN, Math.floor(OX + x0 - y1 - 1));
    const tx1 = Math.min(MAX, Math.ceil(OX + x1 - y0 + 1));
    const ty0 = Math.max(MIN, Math.floor(OY + (x0 + y0) * 0.5 - z1 - 1));
    const ty1 = Math.min(MAX, Math.ceil(OY + (x1 + y1) * 0.5 - z1 + 1));
    if (fT) {
      for (let sy = ty0; sy <= ty1; sy++) {
        const Y = sy - OY + z1;
        for (let sx = tx0; sx <= tx1; sx++) {
          const X = sx - OX;
          const x = Y + X * 0.5, y = Y - X * 0.5;
          if (x >= x0 - 0.01 && x <= x1 + 0.01 && y >= y0 - 0.01 && y <= y1 + 0.01) {
            const c = val(fT, x, y, z1, (x - x0) / Math.max(1e-4, x1 - x0), (y - y0) / Math.max(1e-4, y1 - y0));
            if (c) setS(sx, sy, x + y + z1 + b, c);
          }
        }
      }
    }
    if (fL) {
      const lx0 = Math.max(MIN, Math.floor(OX + x0 - y1 - 1));
      const lx1 = Math.min(MAX, Math.ceil(OX + x1 - y1 + 1));
      const ly0 = Math.max(MIN, Math.floor(OY + (x0 + y1) * 0.5 - z1 - 1));
      const ly1 = Math.min(MAX, Math.ceil(OY + (x1 + y1) * 0.5 - z0 + 1));
      for (let sy = ly0; sy <= ly1; sy++) {
        const Y = sy - OY;
        for (let sx = lx0; sx <= lx1; sx++) {
          const x = sx - OX + y1;
          const z = (x + y1) * 0.5 - Y;
          if (x >= x0 - 0.01 && x <= x1 + 0.01 && z >= z0 - 0.01 && z <= z1 + 0.01) {
            const c = val(fL, x, y1, z, (x - x0) / Math.max(1e-4, x1 - x0), (z - z0) / Math.max(1e-4, z1 - z0));
            if (c) setS(sx, sy, x + y1 + z + b, c);
          }
        }
      }
    }
    if (fR) {
      const rx0 = Math.max(MIN, Math.floor(OX + x1 - y1 - 1));
      const rx1 = Math.min(MAX, Math.ceil(OX + x1 - y0 + 1));
      const ry0 = Math.max(MIN, Math.floor(OY + (x1 + y0) * 0.5 - z1 - 1));
      const ry1 = Math.min(MAX, Math.ceil(OY + (x1 + y1) * 0.5 - z0 + 1));
      for (let sy = ry0; sy <= ry1; sy++) {
        const Y = sy - OY;
        for (let sx = rx0; sx <= rx1; sx++) {
          const y = x1 - (sx - OX);
          const z = (x1 + y) * 0.5 - Y;
          if (y >= y0 - 0.01 && y <= y1 + 0.01 && z >= z0 - 0.01 && z <= z1 + 0.01) {
            const c = val(fR, x1, y, z, (y - y0) / Math.max(1e-4, y1 - y0), (z - z0) / Math.max(1e-4, z1 - z0));
            if (c) setS(sx, sy, x1 + y + z + b, c);
          }
        }
      }
    }
  }

  function ellip(cx, cy, cz, rx, ry, rz, fn, bias) {
    const b = bias || 0;
    const radX = Math.hypot(rx, ry) + 2;
    const radY = Math.hypot(rx * 0.5, ry * 0.5, rz) + 2;
    const scx = OX + cx - cy, scy = OY + (cx + cy) * 0.5 - cz;
    const x0 = Math.max(MIN, Math.floor(scx - radX)), x1 = Math.min(MAX, Math.ceil(scx + radX));
    const y0 = Math.max(MIN, Math.floor(scy - radY)), y1 = Math.min(MAX, Math.ceil(scy + radY));
    const vx = 1 / rx, vy = 1 / ry, vz = 1 / rz;
    const A = vx * vx + vy * vy + vz * vz;
    for (let sy = y0; sy <= y1; sy++) {
      const Y = sy - OY;
      for (let sx = x0; sx <= x1; sx++) {
        const X = sx - OX;
        const xb = Y + X * 0.5, yb = Y - X * 0.5;
        const ax = (xb - cx) * vx, ay = (yb - cy) * vy, az = -cz * vz;
        const B = ax * vx + ay * vy + az * vz;
        const C = ax * ax + ay * ay + az * az - 1;
        const disc = B * B - A * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) / A;
        const x = xb + t, y = yb + t, z = t;
        const nx0 = (x - cx) * vx * vx, ny0 = (y - cy) * vy * vy, nz0 = (z - cz) * vz * vz;
        const nl = Math.hypot(nx0, ny0, nz0) || 1;
        const nx = nx0 / nl, ny = ny0 / nl, nz = nz0 / nl;
        const c = fn(x - cx, y - cy, z - cz, nx * LX + ny * LY + nz * LZ, [nx, ny, nz]);
        if (c) setS(sx, sy, x + y + z + b, c);
      }
    }
  }

  function cylZ(cx, cy, z0, z1, rBot, rTop, fSide, fTop, bias) {
    const b = bias || 0;
    const rm = Math.max(rBot, rTop);
    const scx = OX + cx - cy;
    const x0 = Math.max(MIN, Math.floor(scx - rm * 1.45 - 2)), x1 = Math.min(MAX, Math.ceil(scx + rm * 1.45 + 2));
    const y0 = Math.max(MIN, Math.floor(OY + (cx + cy) * 0.5 - z1 - rm - 2));
    const y1 = Math.min(MAX, Math.ceil(OY + (cx + cy) * 0.5 - z0 + rm + 2));
    const h = Math.max(1e-4, z1 - z0);
    if (fTop && rTop > 0.05) {
      for (let sy = y0; sy <= Math.min(MAX, Math.ceil(OY + (cx + cy) * 0.5 - z1 + rTop + 2)); sy++) {
        const Y = sy - OY + z1;
        for (let sx = x0; sx <= x1; sx++) {
          const X = sx - OX;
          const x = Y + X * 0.5, y = Y - X * 0.5;
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy);
          if (d <= rTop + 0.02) {
            const c = val(fTop, dx, dy, d / rTop, Math.atan2(dy, dx));
            if (c) setS(sx, sy, x + y + z1 + b, c);
          }
        }
      }
    }
    if (fSide) {
      const steps = Math.max(8, Math.ceil(rm * Math.PI * 2.6));
      for (let z = z0; z <= z1; z += 0.5) {
        const q = (z - z0) / h;
        const r = rBot + (rTop - rBot) * q;
        for (let i = 0; i < steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          if (ca + sa < -0.15) continue;
          const x = cx + ca * r, y = cy + sa * r;
          const lt = ca * LX + sa * LY + 0.28;
          const c = val(fSide, a, q, lt, z, r);
          if (c) p3(x, y, z, c, b);
        }
      }
    }
  }

  function cylAxis(axis, p0, p1, c1, c2, r0, r1, fSide, fCap, bias) {
    // axis "x" or "y" horizontal cylinder
    const b = bias || 0;
    const len = Math.max(1e-4, Math.abs(p1 - p0));
    const rm = Math.max(r0, r1);
    const steps = Math.max(10, Math.ceil(rm * Math.PI * 2.8));
    const dir = p1 >= p0 ? 1 : -1;
    if (fSide) {
      for (let s = 0; s <= len; s += 0.5) {
        const p = p0 + s * dir;
        const q = s / len;
        const r = r0 + (r1 - r0) * q;
        for (let i = 0; i < steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          let x, y, z, lt;
          if (axis === "x") { x = p; y = c1 + ca * r; z = c2 + sa * r; if (ca + sa < -0.15) continue; lt = ca * LY + sa * LZ; }
          else { x = c1 + ca * r; y = p; z = c2 + sa * r; if (ca + sa < -0.15) continue; lt = ca * LX + sa * LZ; }
          const c = val(fSide, a, q, lt, p, r);
          if (c) p3(x, y, z, c, b);
        }
      }
    }
    if (fCap && r1 > 0.05) {
      for (let u = -Math.ceil(r1); u <= Math.ceil(r1); u += 0.5) {
        for (let v = -Math.ceil(r1); v <= Math.ceil(r1); v += 0.5) {
          const d = Math.hypot(u, v);
          if (d <= r1 + 0.02) {
            const x = axis === "x" ? p1 : c1 + u;
            const y = axis === "x" ? c1 + u : p1;
            const z = c2 + v;
            const c = val(fCap, u, v, d / r1, Math.atan2(v, u));
            if (c) p3(x, y, z, c, b);
          }
        }
      }
    }
  }

  function seg3D(ax, ay, az, bx, by, bz, r0, r1, fn, bias) {
    const b = bias || 0;
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    const len = Math.hypot(dx, dy, dz);
    const rm = Math.max(r0, r1);
    const step = Math.max(0.5, rm * 0.48);
    const n = Math.max(1, Math.ceil(len / step));
    for (let i = 0; i <= n; i++) {
      const q = i / n;
      const x = ax + dx * q, y = ay + dy * q, z = az + dz * q;
      const r = r0 + (r1 - r0) * q;
      if (r <= 0.48) {
        const c = val(fn, q, 0.7, 0.5, x, y);
        if (c) p3(x, y, z, c, b);
      } else {
        ellip(x, y, z, r, r, r, (ox, oy, oz, lt) => val(fn, q, lt, oz / r, x + ox, y + oy), b);
      }
    }
  }

  function line3D(ax, ay, az, bx, by, bz, c, bias) {
    const len = Math.hypot(bx - ax, by - ay, bz - az);
    const n = Math.max(1, Math.ceil(len * 2.2));
    for (let i = 0; i <= n; i++) {
      const q = i / n;
      p3(ax + (bx - ax) * q, ay + (by - ay) * q, az + (bz - az) * q, val(c, q), bias || 0);
    }
  }

  function discZ(cx, cy, z, rIn, rOut, fn, bias) {
    const b = bias || 0;
    const scx = OX + cx - cy, scy = OY + (cx + cy) * 0.5 - z;
    const x0 = Math.max(MIN, Math.floor(scx - rOut * 1.45 - 2)), x1 = Math.min(MAX, Math.ceil(scx + rOut * 1.45 + 2));
    const y0 = Math.max(MIN, Math.floor(scy - rOut - 2)), y1 = Math.min(MAX, Math.ceil(scy + rOut + 2));
    for (let sy = y0; sy <= y1; sy++) {
      const Y = sy - OY + z;
      for (let sx = x0; sx <= x1; sx++) {
        const X = sx - OX;
        const x = Y + X * 0.5, y = Y - X * 0.5;
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d >= rIn && d <= rOut) {
          const c = val(fn, dx, dy, d, Math.atan2(dy, dx));
          if (c) setS(sx, sy, x + y + z + b, c);
        }
      }
    }
  }

  function quad3D(p0, p1, p2, p3p, fn, bias) {
    const b = bias || 0;
    const m = Math.max(
      Math.hypot(p1[0]-p0[0], p1[1]-p0[1], p1[2]-p0[2]),
      Math.hypot(p2[0]-p3p[0], p2[1]-p3p[1], p2[2]-p3p[2])
    );
    const n = Math.max(
      Math.hypot(p3p[0]-p0[0], p3p[1]-p0[1], p3p[2]-p0[2]),
      Math.hypot(p2[0]-p1[0], p2[1]-p1[1], p2[2]-p1[2])
    );
    const nu = Math.max(2, Math.ceil(m * 2.2)), nv = Math.max(2, Math.ceil(n * 2.2));
    for (let iv = 0; iv <= nv; iv++) {
      const v = iv / nv;
      const ax = p0[0] + (p3p[0] - p0[0]) * v, ay = p0[1] + (p3p[1] - p0[1]) * v, az = p0[2] + (p3p[2] - p0[2]) * v;
      const bx = p1[0] + (p2[0] - p1[0]) * v, by = p1[1] + (p2[1] - p1[1]) * v, bz = p1[2] + (p2[2] - p1[2]) * v;
      for (let iu = 0; iu <= nu; iu++) {
        const u = iu / nu;
        const x = ax + (bx - ax) * u, y = ay + (by - ay) * u, z = az + (bz - az) * u;
        const c = val(fn, u, v, x, y, z);
        if (c) p3(x, y, z, c, b);
      }
    }
  }

  function poly2D(pts, z, fn, bias) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(MIN, Math.floor(minY)), y1 = Math.min(MAX, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(MIN, Math.ceil(xs[k])), xb = Math.min(MAX, Math.floor(xs[k + 1]));
        for (let x = xa; x <= xb; x++) {
          const c = val(fn, x, y);
          if (c) setS(x, y, z + (bias || 0), c);
        }
      }
    }
  }

  function flush(olS = 1, olG = 2) {
    p32.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        const c = grid[i];
        if (c) { p32[i] = PAL32[c]; continue; }
        const k1 = kind[i - 1], k2 = kind[i + 1], k3 = kind[i - S], k4 = kind[i + S];
        if (k1 === 1 || k2 === 1 || k3 === 1 || k4 === 1) { if (olS) p32[i] = PAL32[olS]; }
        else if ((k1 === 2 || k2 === 2 || k3 === 2 || k4 === 2) && olG) p32[i] = PAL32[olG];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    clr();
    curK = 1;

    const flex = Math.round(Math.sin(ph * 2) * 1.6);
    const bars = Math.floor((t % 24) / 5); // 0..4 charge bars lit
    // Wearable waist belt frame (open center, no person!)
    for (let a = 0; a < Math.PI * 2; a += 0.08) {
      const x = Math.cos(a) * 12, y = Math.sin(a) * 10;
      const c = Math.sin(a) > 0 ? 5 : 4;
      p3(x, y, -4, c, 0);
      p3(x, y, -2, c, 0);
      p3(x, y, 0, Math.sin(a) > 0 ? 7 : 6, 0);
    }
    // Lower hip hydraulic pistons extending cleanly below waist belt
    for (const s of [-1, 1]) {
      const hy = s * 10.5;
      box(-2.5, hy-2.2, -16, 2.5, hy+2.2, -2, 8, 7, 6);
      cylZ(0, hy, -20, -14, 1.8, 1.8, ()=> 5, 5);
    }
    // Spine column on back (-x) holding glowing blue battery pack
    box(-13,-4.5,-2, -7,4.5,20, 5, 4, 3);
    // Glowing blue battery pack on back (-x, facing slightly up-left/visible on left profile)
    box(-18,-6.2,1, -12,6.2,19, 8, 7, 4);
    curK = 2;
    for (let bi = 0; bi < 4; bi++) {
      const bz = 3.5 + bi * 3.8;
      const lit = bi < bars;
      box(-19.2, -4.2, bz, -17.5, 4.2, bz + 2.4, lit?12:10, lit?12:10, lit?11:10, 0.3);
    }
    curK = 1;
    // Curved twin industrial yellow shoulder harness hoops (open front!)
    for (const s of [-1, 1]) {
      const sy = s * 11.5;
      // Back shoulder vertical riser & telescopic piston
      seg3D(-9, s*5, 16, -5, sy, 22 + flex * 0.5, 2.8, 2.6, (q,lt)=> lt>0.4?8:lt>0?7:6);
      seg3D(-5, sy, 22 + flex * 0.5, 7, sy, 18 + flex, 3.2, 2.8, (q,lt)=> lt>0.4?8:lt>0?7:6);
      // Heavy shoulder hydraulic cylinder housing
      box(3, sy-3.4, 14+flex, 10, sy+3.4, 21+flex, 9, 8, 6);
      // Downward articulated arm brace struts
      seg3D(6.5, sy, 14+flex, 6.5, sy, 1, 2.2, 2.0, (q,lt)=> q>0.5?5:4);
      // Glowing joint dot
      curK = 2; p3(6.5, sy + s*3.6, 17.5+flex, 12, 0.8); curK = 1;
    }
    // Upper arched neck rollbar frame
    seg3D(-9, -6, 19, -9, 6, 19, 2.2, 2.2, (q,lt)=> lt>0.2?8:6);
  
    flush();
    return canvas;
  };
})();
return exo_harness_frame_iso;
},
function(){
const plasma_cutter_tool_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [22,18,34],
    [16,52,96],
    [34,36,50],
    [66,72,92],
    [124,134,158],
    [158,100,20],
    [228,166,34],
    [254,220,76],
    [255,246,184],
    [28,98,158],
    [52,202,248],
    [148,244,255],
    [255,255,255]
  ];
  const PAL32 = PAL.map(p => (255 << 24 | p[2] << 16 | p[1] << 8 | p[0]) >>> 0);
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const MIN = 2, MAX = S - 3;
  let OX = 43, OY = 41;
  let curK = 1;
  const LX = -0.40, LY = 0.56, LZ = 0.72; // normalized top-left key light

  function clr() { grid.fill(0); kind.fill(0); zbuf.fill(-1e9); }
  function setS(ix, iy, d, c, k) {
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; kind[i] = k || curK; }
  }
  function setOver(ix, iy, c, k) {
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (grid[i]) { grid[i] = c; if (k) kind[i] = k; }
  }
  function p3(x, y, z, c, bias, k) {
    if (!c) return;
    const ix = Math.round(OX + x - y);
    const iy = Math.round(OY + (x + y) * 0.5 - z);
    setS(ix, iy, x + y + z + (bias || 0), c, k);
  }
  function dither(x, y, p) { return (((Math.round(x) + Math.round(y) + (p || 0)) & 1) === 0); }
  function val(f, a, b, c, d, e) { return typeof f === "function" ? f(a, b, c, d, e) : f; }

  function box(x0, y0, z0, x1, y1, z1, fT, fL, fR, bias) {
    const b = bias || 0;
    const tx0 = Math.max(MIN, Math.floor(OX + x0 - y1 - 1));
    const tx1 = Math.min(MAX, Math.ceil(OX + x1 - y0 + 1));
    const ty0 = Math.max(MIN, Math.floor(OY + (x0 + y0) * 0.5 - z1 - 1));
    const ty1 = Math.min(MAX, Math.ceil(OY + (x1 + y1) * 0.5 - z1 + 1));
    if (fT) {
      for (let sy = ty0; sy <= ty1; sy++) {
        const Y = sy - OY + z1;
        for (let sx = tx0; sx <= tx1; sx++) {
          const X = sx - OX;
          const x = Y + X * 0.5, y = Y - X * 0.5;
          if (x >= x0 - 0.01 && x <= x1 + 0.01 && y >= y0 - 0.01 && y <= y1 + 0.01) {
            const c = val(fT, x, y, z1, (x - x0) / Math.max(1e-4, x1 - x0), (y - y0) / Math.max(1e-4, y1 - y0));
            if (c) setS(sx, sy, x + y + z1 + b, c);
          }
        }
      }
    }
    if (fL) {
      const lx0 = Math.max(MIN, Math.floor(OX + x0 - y1 - 1));
      const lx1 = Math.min(MAX, Math.ceil(OX + x1 - y1 + 1));
      const ly0 = Math.max(MIN, Math.floor(OY + (x0 + y1) * 0.5 - z1 - 1));
      const ly1 = Math.min(MAX, Math.ceil(OY + (x1 + y1) * 0.5 - z0 + 1));
      for (let sy = ly0; sy <= ly1; sy++) {
        const Y = sy - OY;
        for (let sx = lx0; sx <= lx1; sx++) {
          const x = sx - OX + y1;
          const z = (x + y1) * 0.5 - Y;
          if (x >= x0 - 0.01 && x <= x1 + 0.01 && z >= z0 - 0.01 && z <= z1 + 0.01) {
            const c = val(fL, x, y1, z, (x - x0) / Math.max(1e-4, x1 - x0), (z - z0) / Math.max(1e-4, z1 - z0));
            if (c) setS(sx, sy, x + y1 + z + b, c);
          }
        }
      }
    }
    if (fR) {
      const rx0 = Math.max(MIN, Math.floor(OX + x1 - y1 - 1));
      const rx1 = Math.min(MAX, Math.ceil(OX + x1 - y0 + 1));
      const ry0 = Math.max(MIN, Math.floor(OY + (x1 + y0) * 0.5 - z1 - 1));
      const ry1 = Math.min(MAX, Math.ceil(OY + (x1 + y1) * 0.5 - z0 + 1));
      for (let sy = ry0; sy <= ry1; sy++) {
        const Y = sy - OY;
        for (let sx = rx0; sx <= rx1; sx++) {
          const y = x1 - (sx - OX);
          const z = (x1 + y) * 0.5 - Y;
          if (y >= y0 - 0.01 && y <= y1 + 0.01 && z >= z0 - 0.01 && z <= z1 + 0.01) {
            const c = val(fR, x1, y, z, (y - y0) / Math.max(1e-4, y1 - y0), (z - z0) / Math.max(1e-4, z1 - z0));
            if (c) setS(sx, sy, x1 + y + z + b, c);
          }
        }
      }
    }
  }

  function ellip(cx, cy, cz, rx, ry, rz, fn, bias) {
    const b = bias || 0;
    const radX = Math.hypot(rx, ry) + 2;
    const radY = Math.hypot(rx * 0.5, ry * 0.5, rz) + 2;
    const scx = OX + cx - cy, scy = OY + (cx + cy) * 0.5 - cz;
    const x0 = Math.max(MIN, Math.floor(scx - radX)), x1 = Math.min(MAX, Math.ceil(scx + radX));
    const y0 = Math.max(MIN, Math.floor(scy - radY)), y1 = Math.min(MAX, Math.ceil(scy + radY));
    const vx = 1 / rx, vy = 1 / ry, vz = 1 / rz;
    const A = vx * vx + vy * vy + vz * vz;
    for (let sy = y0; sy <= y1; sy++) {
      const Y = sy - OY;
      for (let sx = x0; sx <= x1; sx++) {
        const X = sx - OX;
        const xb = Y + X * 0.5, yb = Y - X * 0.5;
        const ax = (xb - cx) * vx, ay = (yb - cy) * vy, az = -cz * vz;
        const B = ax * vx + ay * vy + az * vz;
        const C = ax * ax + ay * ay + az * az - 1;
        const disc = B * B - A * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) / A;
        const x = xb + t, y = yb + t, z = t;
        const nx0 = (x - cx) * vx * vx, ny0 = (y - cy) * vy * vy, nz0 = (z - cz) * vz * vz;
        const nl = Math.hypot(nx0, ny0, nz0) || 1;
        const nx = nx0 / nl, ny = ny0 / nl, nz = nz0 / nl;
        const c = fn(x - cx, y - cy, z - cz, nx * LX + ny * LY + nz * LZ, [nx, ny, nz]);
        if (c) setS(sx, sy, x + y + z + b, c);
      }
    }
  }

  function cylZ(cx, cy, z0, z1, rBot, rTop, fSide, fTop, bias) {
    const b = bias || 0;
    const rm = Math.max(rBot, rTop);
    const scx = OX + cx - cy;
    const x0 = Math.max(MIN, Math.floor(scx - rm * 1.45 - 2)), x1 = Math.min(MAX, Math.ceil(scx + rm * 1.45 + 2));
    const y0 = Math.max(MIN, Math.floor(OY + (cx + cy) * 0.5 - z1 - rm - 2));
    const y1 = Math.min(MAX, Math.ceil(OY + (cx + cy) * 0.5 - z0 + rm + 2));
    const h = Math.max(1e-4, z1 - z0);
    if (fTop && rTop > 0.05) {
      for (let sy = y0; sy <= Math.min(MAX, Math.ceil(OY + (cx + cy) * 0.5 - z1 + rTop + 2)); sy++) {
        const Y = sy - OY + z1;
        for (let sx = x0; sx <= x1; sx++) {
          const X = sx - OX;
          const x = Y + X * 0.5, y = Y - X * 0.5;
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy);
          if (d <= rTop + 0.02) {
            const c = val(fTop, dx, dy, d / rTop, Math.atan2(dy, dx));
            if (c) setS(sx, sy, x + y + z1 + b, c);
          }
        }
      }
    }
    if (fSide) {
      const steps = Math.max(8, Math.ceil(rm * Math.PI * 2.6));
      for (let z = z0; z <= z1; z += 0.5) {
        const q = (z - z0) / h;
        const r = rBot + (rTop - rBot) * q;
        for (let i = 0; i < steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          if (ca + sa < -0.15) continue;
          const x = cx + ca * r, y = cy + sa * r;
          const lt = ca * LX + sa * LY + 0.28;
          const c = val(fSide, a, q, lt, z, r);
          if (c) p3(x, y, z, c, b);
        }
      }
    }
  }

  function cylAxis(axis, p0, p1, c1, c2, r0, r1, fSide, fCap, bias) {
    // axis "x" or "y" horizontal cylinder
    const b = bias || 0;
    const len = Math.max(1e-4, Math.abs(p1 - p0));
    const rm = Math.max(r0, r1);
    const steps = Math.max(10, Math.ceil(rm * Math.PI * 2.8));
    const dir = p1 >= p0 ? 1 : -1;
    if (fSide) {
      for (let s = 0; s <= len; s += 0.5) {
        const p = p0 + s * dir;
        const q = s / len;
        const r = r0 + (r1 - r0) * q;
        for (let i = 0; i < steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          let x, y, z, lt;
          if (axis === "x") { x = p; y = c1 + ca * r; z = c2 + sa * r; if (ca + sa < -0.15) continue; lt = ca * LY + sa * LZ; }
          else { x = c1 + ca * r; y = p; z = c2 + sa * r; if (ca + sa < -0.15) continue; lt = ca * LX + sa * LZ; }
          const c = val(fSide, a, q, lt, p, r);
          if (c) p3(x, y, z, c, b);
        }
      }
    }
    if (fCap && r1 > 0.05) {
      for (let u = -Math.ceil(r1); u <= Math.ceil(r1); u += 0.5) {
        for (let v = -Math.ceil(r1); v <= Math.ceil(r1); v += 0.5) {
          const d = Math.hypot(u, v);
          if (d <= r1 + 0.02) {
            const x = axis === "x" ? p1 : c1 + u;
            const y = axis === "x" ? c1 + u : p1;
            const z = c2 + v;
            const c = val(fCap, u, v, d / r1, Math.atan2(v, u));
            if (c) p3(x, y, z, c, b);
          }
        }
      }
    }
  }

  function seg3D(ax, ay, az, bx, by, bz, r0, r1, fn, bias) {
    const b = bias || 0;
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    const len = Math.hypot(dx, dy, dz);
    const rm = Math.max(r0, r1);
    const step = Math.max(0.5, rm * 0.48);
    const n = Math.max(1, Math.ceil(len / step));
    for (let i = 0; i <= n; i++) {
      const q = i / n;
      const x = ax + dx * q, y = ay + dy * q, z = az + dz * q;
      const r = r0 + (r1 - r0) * q;
      if (r <= 0.48) {
        const c = val(fn, q, 0.7, 0.5, x, y);
        if (c) p3(x, y, z, c, b);
      } else {
        ellip(x, y, z, r, r, r, (ox, oy, oz, lt) => val(fn, q, lt, oz / r, x + ox, y + oy), b);
      }
    }
  }

  function line3D(ax, ay, az, bx, by, bz, c, bias) {
    const len = Math.hypot(bx - ax, by - ay, bz - az);
    const n = Math.max(1, Math.ceil(len * 2.2));
    for (let i = 0; i <= n; i++) {
      const q = i / n;
      p3(ax + (bx - ax) * q, ay + (by - ay) * q, az + (bz - az) * q, val(c, q), bias || 0);
    }
  }

  function discZ(cx, cy, z, rIn, rOut, fn, bias) {
    const b = bias || 0;
    const scx = OX + cx - cy, scy = OY + (cx + cy) * 0.5 - z;
    const x0 = Math.max(MIN, Math.floor(scx - rOut * 1.45 - 2)), x1 = Math.min(MAX, Math.ceil(scx + rOut * 1.45 + 2));
    const y0 = Math.max(MIN, Math.floor(scy - rOut - 2)), y1 = Math.min(MAX, Math.ceil(scy + rOut + 2));
    for (let sy = y0; sy <= y1; sy++) {
      const Y = sy - OY + z;
      for (let sx = x0; sx <= x1; sx++) {
        const X = sx - OX;
        const x = Y + X * 0.5, y = Y - X * 0.5;
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d >= rIn && d <= rOut) {
          const c = val(fn, dx, dy, d, Math.atan2(dy, dx));
          if (c) setS(sx, sy, x + y + z + b, c);
        }
      }
    }
  }

  function quad3D(p0, p1, p2, p3p, fn, bias) {
    const b = bias || 0;
    const m = Math.max(
      Math.hypot(p1[0]-p0[0], p1[1]-p0[1], p1[2]-p0[2]),
      Math.hypot(p2[0]-p3p[0], p2[1]-p3p[1], p2[2]-p3p[2])
    );
    const n = Math.max(
      Math.hypot(p3p[0]-p0[0], p3p[1]-p0[1], p3p[2]-p0[2]),
      Math.hypot(p2[0]-p1[0], p2[1]-p1[1], p2[2]-p1[2])
    );
    const nu = Math.max(2, Math.ceil(m * 2.2)), nv = Math.max(2, Math.ceil(n * 2.2));
    for (let iv = 0; iv <= nv; iv++) {
      const v = iv / nv;
      const ax = p0[0] + (p3p[0] - p0[0]) * v, ay = p0[1] + (p3p[1] - p0[1]) * v, az = p0[2] + (p3p[2] - p0[2]) * v;
      const bx = p1[0] + (p2[0] - p1[0]) * v, by = p1[1] + (p2[1] - p1[1]) * v, bz = p1[2] + (p2[2] - p1[2]) * v;
      for (let iu = 0; iu <= nu; iu++) {
        const u = iu / nu;
        const x = ax + (bx - ax) * u, y = ay + (by - ay) * u, z = az + (bz - az) * u;
        const c = val(fn, u, v, x, y, z);
        if (c) p3(x, y, z, c, b);
      }
    }
  }

  function poly2D(pts, z, fn, bias) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(MIN, Math.floor(minY)), y1 = Math.min(MAX, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(MIN, Math.ceil(xs[k])), xb = Math.min(MAX, Math.floor(xs[k + 1]));
        for (let x = xa; x <= xb; x++) {
          const c = val(fn, x, y);
          if (c) setS(x, y, z + (bias || 0), c);
        }
      }
    }
  }

  function flush(olS = 1, olG = 2) {
    p32.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        const c = grid[i];
        if (c) { p32[i] = PAL32[c]; continue; }
        const k1 = kind[i - 1], k2 = kind[i + 1], k3 = kind[i - S], k4 = kind[i + S];
        if (k1 === 1 || k2 === 1 || k3 === 1 || k4 === 1) { if (olS) p32[i] = PAL32[olS]; }
        else if ((k1 === 2 || k2 === 2 || k3 === 2 || k4 === 2) && olG) p32[i] = PAL32[olG];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    clr();
    curK = 1;

    const ext = ((t + 12) % 48) < 28 ? 0.92 : Math.max(0.2, 0.92 - (((t + 12) % 48) - 28) * 0.04);
    const bladeLen = 22 * ext;
    const jit = Math.sin(t * 2.1) * 0.9;
    // Chunky rugged industrial yellow & black handle grip (-x side)
    box(-21,-3.2,-15.5, -12,3.2,0, 7, (x,y,z)=> (Math.round(z)%4===0)?3:4, 3);
    box(-12,-2.0,-7, -5,2.0,-5.0, 4, 4, 3);
    p3(-9.5, 1.8, -2.5, 8, 0.4);
    // Main boxy chunky industrial cutter body oriented along +x
    box(-24,-6.2,-2, 2,6.2,12.5,
      (x,y)=> (x < -18 ? 5 : 8),
      (x,y,z)=> {
        if (z < 2.2 && x > -14 && x < 0 && ((Math.floor(x + z) & 1) === 0)) return 3;
        if (z > 10.2) return 9;
        return x < -19 ? 4 : 7;
      },
      (x,y,z)=> z > 10 ? 7 : 6);
    cylAxis('x', -28, -24, 0, 5.2, 4.2, 4.6, (a,q,lt)=> lt>0.2?5:3, 4);
    box(-17,-2.6,12.5, 0,2.6,15.6, 5, 4, 3);
    curK = 2;
    for (let x = -13; x <= -3; x += 1.0) p3(x, 6.4, 6.6, ext > 0.5 ? 12 : 11, 0.5);
    curK = 1;
    // Three protruding dark emitter prongs around front nozzle!
    for (const [py, pz] of [[0, 10.0], [-4.8, 1.5], [4.8, 1.5]]) {
      box(2, py-1.4, pz-1.4, 11, py+1.4, pz+1.4, 6, 5, 3);
      p3(11.5, py, pz, 12, 0.6, 2);
    }
    // Bright cyan horizontal plasma cutting blade extending out & trembling!
    curK = 2;
    for (let x = 3; x <= 7 + bladeLen; x += 0.6) {
      const q = (x - 3) / Math.max(1, bladeLen + 4);
      const rad = Math.sin(q * Math.PI * 0.85) * 4.4 + 0.6;
      for (let z = -rad; z <= rad; z += 0.75) {
        const az = 5.4 + z + (q > 0.3 ? jit : 0);
        const c = Math.abs(z) < rad * 0.36 ? 13 : Math.abs(z) < rad * 0.72 ? 12 : 11;
        p3(x, 0, az, c, 0.6);
      }
      if (q > 0.25 && ((Math.round(x) + t) % 5 === 0)) p3(x, 1.6, 5.4 + ((t & 1) ? 5.2 : -5.2), 12, 0.8);
    }
    curK = 1;
  
    flush();
    return canvas;
  };
})();
return plasma_cutter_tool_iso;
},
function(){
const neural_headgear_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [20,18,38],
    [18,54,96],
    [44,50,70],
    [104,116,144],
    [164,178,206],
    [222,232,248],
    [26,98,158],
    [48,194,244],
    [136,242,255],
    [234,254,255],
    [172,226,248],
    [255,255,255]
  ];
  const PAL32 = PAL.map(p => (255 << 24 | p[2] << 16 | p[1] << 8 | p[0]) >>> 0);
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const MIN = 2, MAX = S - 3;
  let OX = 40, OY = 47;
  let curK = 1;
  const LX = -0.40, LY = 0.56, LZ = 0.72; // normalized top-left key light

  function clr() { grid.fill(0); kind.fill(0); zbuf.fill(-1e9); }
  function setS(ix, iy, d, c, k) {
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; kind[i] = k || curK; }
  }
  function setOver(ix, iy, c, k) {
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (grid[i]) { grid[i] = c; if (k) kind[i] = k; }
  }
  function p3(x, y, z, c, bias, k) {
    if (!c) return;
    const ix = Math.round(OX + x - y);
    const iy = Math.round(OY + (x + y) * 0.5 - z);
    setS(ix, iy, x + y + z + (bias || 0), c, k);
  }
  function dither(x, y, p) { return (((Math.round(x) + Math.round(y) + (p || 0)) & 1) === 0); }
  function val(f, a, b, c, d, e) { return typeof f === "function" ? f(a, b, c, d, e) : f; }

  function box(x0, y0, z0, x1, y1, z1, fT, fL, fR, bias) {
    const b = bias || 0;
    const tx0 = Math.max(MIN, Math.floor(OX + x0 - y1 - 1));
    const tx1 = Math.min(MAX, Math.ceil(OX + x1 - y0 + 1));
    const ty0 = Math.max(MIN, Math.floor(OY + (x0 + y0) * 0.5 - z1 - 1));
    const ty1 = Math.min(MAX, Math.ceil(OY + (x1 + y1) * 0.5 - z1 + 1));
    if (fT) {
      for (let sy = ty0; sy <= ty1; sy++) {
        const Y = sy - OY + z1;
        for (let sx = tx0; sx <= tx1; sx++) {
          const X = sx - OX;
          const x = Y + X * 0.5, y = Y - X * 0.5;
          if (x >= x0 - 0.01 && x <= x1 + 0.01 && y >= y0 - 0.01 && y <= y1 + 0.01) {
            const c = val(fT, x, y, z1, (x - x0) / Math.max(1e-4, x1 - x0), (y - y0) / Math.max(1e-4, y1 - y0));
            if (c) setS(sx, sy, x + y + z1 + b, c);
          }
        }
      }
    }
    if (fL) {
      const lx0 = Math.max(MIN, Math.floor(OX + x0 - y1 - 1));
      const lx1 = Math.min(MAX, Math.ceil(OX + x1 - y1 + 1));
      const ly0 = Math.max(MIN, Math.floor(OY + (x0 + y1) * 0.5 - z1 - 1));
      const ly1 = Math.min(MAX, Math.ceil(OY + (x1 + y1) * 0.5 - z0 + 1));
      for (let sy = ly0; sy <= ly1; sy++) {
        const Y = sy - OY;
        for (let sx = lx0; sx <= lx1; sx++) {
          const x = sx - OX + y1;
          const z = (x + y1) * 0.5 - Y;
          if (x >= x0 - 0.01 && x <= x1 + 0.01 && z >= z0 - 0.01 && z <= z1 + 0.01) {
            const c = val(fL, x, y1, z, (x - x0) / Math.max(1e-4, x1 - x0), (z - z0) / Math.max(1e-4, z1 - z0));
            if (c) setS(sx, sy, x + y1 + z + b, c);
          }
        }
      }
    }
    if (fR) {
      const rx0 = Math.max(MIN, Math.floor(OX + x1 - y1 - 1));
      const rx1 = Math.min(MAX, Math.ceil(OX + x1 - y0 + 1));
      const ry0 = Math.max(MIN, Math.floor(OY + (x1 + y0) * 0.5 - z1 - 1));
      const ry1 = Math.min(MAX, Math.ceil(OY + (x1 + y1) * 0.5 - z0 + 1));
      for (let sy = ry0; sy <= ry1; sy++) {
        const Y = sy - OY;
        for (let sx = rx0; sx <= rx1; sx++) {
          const y = x1 - (sx - OX);
          const z = (x1 + y) * 0.5 - Y;
          if (y >= y0 - 0.01 && y <= y1 + 0.01 && z >= z0 - 0.01 && z <= z1 + 0.01) {
            const c = val(fR, x1, y, z, (y - y0) / Math.max(1e-4, y1 - y0), (z - z0) / Math.max(1e-4, z1 - z0));
            if (c) setS(sx, sy, x1 + y + z + b, c);
          }
        }
      }
    }
  }

  function ellip(cx, cy, cz, rx, ry, rz, fn, bias) {
    const b = bias || 0;
    const radX = Math.hypot(rx, ry) + 2;
    const radY = Math.hypot(rx * 0.5, ry * 0.5, rz) + 2;
    const scx = OX + cx - cy, scy = OY + (cx + cy) * 0.5 - cz;
    const x0 = Math.max(MIN, Math.floor(scx - radX)), x1 = Math.min(MAX, Math.ceil(scx + radX));
    const y0 = Math.max(MIN, Math.floor(scy - radY)), y1 = Math.min(MAX, Math.ceil(scy + radY));
    const vx = 1 / rx, vy = 1 / ry, vz = 1 / rz;
    const A = vx * vx + vy * vy + vz * vz;
    for (let sy = y0; sy <= y1; sy++) {
      const Y = sy - OY;
      for (let sx = x0; sx <= x1; sx++) {
        const X = sx - OX;
        const xb = Y + X * 0.5, yb = Y - X * 0.5;
        const ax = (xb - cx) * vx, ay = (yb - cy) * vy, az = -cz * vz;
        const B = ax * vx + ay * vy + az * vz;
        const C = ax * ax + ay * ay + az * az - 1;
        const disc = B * B - A * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) / A;
        const x = xb + t, y = yb + t, z = t;
        const nx0 = (x - cx) * vx * vx, ny0 = (y - cy) * vy * vy, nz0 = (z - cz) * vz * vz;
        const nl = Math.hypot(nx0, ny0, nz0) || 1;
        const nx = nx0 / nl, ny = ny0 / nl, nz = nz0 / nl;
        const c = fn(x - cx, y - cy, z - cz, nx * LX + ny * LY + nz * LZ, [nx, ny, nz]);
        if (c) setS(sx, sy, x + y + z + b, c);
      }
    }
  }

  function cylZ(cx, cy, z0, z1, rBot, rTop, fSide, fTop, bias) {
    const b = bias || 0;
    const rm = Math.max(rBot, rTop);
    const scx = OX + cx - cy;
    const x0 = Math.max(MIN, Math.floor(scx - rm * 1.45 - 2)), x1 = Math.min(MAX, Math.ceil(scx + rm * 1.45 + 2));
    const y0 = Math.max(MIN, Math.floor(OY + (cx + cy) * 0.5 - z1 - rm - 2));
    const y1 = Math.min(MAX, Math.ceil(OY + (cx + cy) * 0.5 - z0 + rm + 2));
    const h = Math.max(1e-4, z1 - z0);
    if (fTop && rTop > 0.05) {
      for (let sy = y0; sy <= Math.min(MAX, Math.ceil(OY + (cx + cy) * 0.5 - z1 + rTop + 2)); sy++) {
        const Y = sy - OY + z1;
        for (let sx = x0; sx <= x1; sx++) {
          const X = sx - OX;
          const x = Y + X * 0.5, y = Y - X * 0.5;
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy);
          if (d <= rTop + 0.02) {
            const c = val(fTop, dx, dy, d / rTop, Math.atan2(dy, dx));
            if (c) setS(sx, sy, x + y + z1 + b, c);
          }
        }
      }
    }
    if (fSide) {
      const steps = Math.max(8, Math.ceil(rm * Math.PI * 2.6));
      for (let z = z0; z <= z1; z += 0.5) {
        const q = (z - z0) / h;
        const r = rBot + (rTop - rBot) * q;
        for (let i = 0; i < steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          if (ca + sa < -0.15) continue;
          const x = cx + ca * r, y = cy + sa * r;
          const lt = ca * LX + sa * LY + 0.28;
          const c = val(fSide, a, q, lt, z, r);
          if (c) p3(x, y, z, c, b);
        }
      }
    }
  }

  function cylAxis(axis, p0, p1, c1, c2, r0, r1, fSide, fCap, bias) {
    // axis "x" or "y" horizontal cylinder
    const b = bias || 0;
    const len = Math.max(1e-4, Math.abs(p1 - p0));
    const rm = Math.max(r0, r1);
    const steps = Math.max(10, Math.ceil(rm * Math.PI * 2.8));
    const dir = p1 >= p0 ? 1 : -1;
    if (fSide) {
      for (let s = 0; s <= len; s += 0.5) {
        const p = p0 + s * dir;
        const q = s / len;
        const r = r0 + (r1 - r0) * q;
        for (let i = 0; i < steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          let x, y, z, lt;
          if (axis === "x") { x = p; y = c1 + ca * r; z = c2 + sa * r; if (ca + sa < -0.15) continue; lt = ca * LY + sa * LZ; }
          else { x = c1 + ca * r; y = p; z = c2 + sa * r; if (ca + sa < -0.15) continue; lt = ca * LX + sa * LZ; }
          const c = val(fSide, a, q, lt, p, r);
          if (c) p3(x, y, z, c, b);
        }
      }
    }
    if (fCap && r1 > 0.05) {
      for (let u = -Math.ceil(r1); u <= Math.ceil(r1); u += 0.5) {
        for (let v = -Math.ceil(r1); v <= Math.ceil(r1); v += 0.5) {
          const d = Math.hypot(u, v);
          if (d <= r1 + 0.02) {
            const x = axis === "x" ? p1 : c1 + u;
            const y = axis === "x" ? c1 + u : p1;
            const z = c2 + v;
            const c = val(fCap, u, v, d / r1, Math.atan2(v, u));
            if (c) p3(x, y, z, c, b);
          }
        }
      }
    }
  }

  function seg3D(ax, ay, az, bx, by, bz, r0, r1, fn, bias) {
    const b = bias || 0;
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    const len = Math.hypot(dx, dy, dz);
    const rm = Math.max(r0, r1);
    const step = Math.max(0.5, rm * 0.48);
    const n = Math.max(1, Math.ceil(len / step));
    for (let i = 0; i <= n; i++) {
      const q = i / n;
      const x = ax + dx * q, y = ay + dy * q, z = az + dz * q;
      const r = r0 + (r1 - r0) * q;
      if (r <= 0.48) {
        const c = val(fn, q, 0.7, 0.5, x, y);
        if (c) p3(x, y, z, c, b);
      } else {
        ellip(x, y, z, r, r, r, (ox, oy, oz, lt) => val(fn, q, lt, oz / r, x + ox, y + oy), b);
      }
    }
  }

  function line3D(ax, ay, az, bx, by, bz, c, bias) {
    const len = Math.hypot(bx - ax, by - ay, bz - az);
    const n = Math.max(1, Math.ceil(len * 2.2));
    for (let i = 0; i <= n; i++) {
      const q = i / n;
      p3(ax + (bx - ax) * q, ay + (by - ay) * q, az + (bz - az) * q, val(c, q), bias || 0);
    }
  }

  function discZ(cx, cy, z, rIn, rOut, fn, bias) {
    const b = bias || 0;
    const scx = OX + cx - cy, scy = OY + (cx + cy) * 0.5 - z;
    const x0 = Math.max(MIN, Math.floor(scx - rOut * 1.45 - 2)), x1 = Math.min(MAX, Math.ceil(scx + rOut * 1.45 + 2));
    const y0 = Math.max(MIN, Math.floor(scy - rOut - 2)), y1 = Math.min(MAX, Math.ceil(scy + rOut + 2));
    for (let sy = y0; sy <= y1; sy++) {
      const Y = sy - OY + z;
      for (let sx = x0; sx <= x1; sx++) {
        const X = sx - OX;
        const x = Y + X * 0.5, y = Y - X * 0.5;
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d >= rIn && d <= rOut) {
          const c = val(fn, dx, dy, d, Math.atan2(dy, dx));
          if (c) setS(sx, sy, x + y + z + b, c);
        }
      }
    }
  }

  function quad3D(p0, p1, p2, p3p, fn, bias) {
    const b = bias || 0;
    const m = Math.max(
      Math.hypot(p1[0]-p0[0], p1[1]-p0[1], p1[2]-p0[2]),
      Math.hypot(p2[0]-p3p[0], p2[1]-p3p[1], p2[2]-p3p[2])
    );
    const n = Math.max(
      Math.hypot(p3p[0]-p0[0], p3p[1]-p0[1], p3p[2]-p0[2]),
      Math.hypot(p2[0]-p1[0], p2[1]-p1[1], p2[2]-p1[2])
    );
    const nu = Math.max(2, Math.ceil(m * 2.2)), nv = Math.max(2, Math.ceil(n * 2.2));
    for (let iv = 0; iv <= nv; iv++) {
      const v = iv / nv;
      const ax = p0[0] + (p3p[0] - p0[0]) * v, ay = p0[1] + (p3p[1] - p0[1]) * v, az = p0[2] + (p3p[2] - p0[2]) * v;
      const bx = p1[0] + (p2[0] - p1[0]) * v, by = p1[1] + (p2[1] - p1[1]) * v, bz = p1[2] + (p2[2] - p1[2]) * v;
      for (let iu = 0; iu <= nu; iu++) {
        const u = iu / nu;
        const x = ax + (bx - ax) * u, y = ay + (by - ay) * u, z = az + (bz - az) * u;
        const c = val(fn, u, v, x, y, z);
        if (c) p3(x, y, z, c, b);
      }
    }
  }

  function poly2D(pts, z, fn, bias) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(MIN, Math.floor(minY)), y1 = Math.min(MAX, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(MIN, Math.ceil(xs[k])), xb = Math.min(MAX, Math.floor(xs[k + 1]));
        for (let x = xa; x <= xb; x++) {
          const c = val(fn, x, y);
          if (c) setS(x, y, z + (bias || 0), c);
        }
      }
    }
  }

  function flush(olS = 1, olG = 2) {
    p32.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        const c = grid[i];
        if (c) { p32[i] = PAL32[c]; continue; }
        const k1 = kind[i - 1], k2 = kind[i + 1], k3 = kind[i - S], k4 = kind[i + S];
        if (k1 === 1 || k2 === 1 || k3 === 1 || k4 === 1) { if (olS) p32[i] = PAL32[olS]; }
        else if ((k1 === 2 || k2 === 2 || k3 === 2 || k4 === 2) && olG) p32[i] = PAL32[olG];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    clr();
    curK = 1;

    const bob = Math.sin(ph) * 1.4;
    const alt = (t % 24) < 12;
    // Sweeping arched silver headband (hollow interior, no head!)
    for (let a = -0.15; a <= Math.PI + 0.15; a += 0.04) {
      const x = 0, y = Math.cos(a) * 18.5, z = Math.sin(a) * 19.5 + bob;
      const thick = Math.sin(Math.max(0, Math.min(Math.PI, a))) * 1.5 + 2.6;
      // Outer silver arch band
      for (let w = -3.8; w <= 3.8; w += 0.9) {
        const c = z > 15 + bob ? 6 : (w < -1 ? 5 : 4);
        p3(x + w, y, z, c, 0.0);
        p3(x + w, y * 1.04, z + thick * 0.6, z > 12 + bob ? 6 : 5, 0.1);
      }
      // Inner dark cushion padding
      p3(x, y * 0.86, z - 0.6, 3, -0.3);
    }
    // Back inner rear tension arc for strong 3D volume
    for (let a = -Math.PI * 0.6; a <= Math.PI * 0.6; a += 0.06) {
      const x = -Math.cos(a) * 14.5, y = Math.sin(a) * 18.2, z = -1.5 + bob;
      p3(x, y, z, 4, -0.5);
      p3(x, y, z + 1.4, 5, -0.4);
    }
    // Left (+y) & Right (-y) temple sensor ear-pods with alternately pulsing cyan glow!
    for (const [sy, lit] of [[18.5, alt], [-18.5, !alt]]) {
      cylAxis('y', sy - 3, sy + 3, 0, bob, 7.6, 6.8, (a,q,lt)=> lt>0.4?6:lt>0?5:4, 4);
      curK = 2;
      cylAxis('y', sy + (sy>0?2.6:-2.6), sy + (sy>0?3.4:-3.4), 0, bob, 4.8, 4.8, ()=> lit?10:8, (u,v,r)=> r<0.45?(lit?12:9):(lit?10:7), 0.5);
      if (lit) p3(0, sy + (sy>0?4.8:-4.8), bob + 3, 12, 1.0);
      curK = 1;
    }
    // Slender curved transparent blue microphone boom sweeping forward (+x) from left pod (+y)
    curK = 2;
    for (let q = 0; q <= 1; q += 0.03) {
      const mx = q * 16.5;
      const my = 18.5 * (1 - q * 0.45);
      const mz = bob - 4.0 - Math.sin(q * Math.PI * 0.7) * 5.0;
      p3(mx, my, mz, q > 0.85 ? 12 : 11, 0.8);
      p3(mx, my, mz + 0.8, 9, 0.7);
    }
    ellip(17, 9.8, bob - 8.2, 2.0, 1.6, 1.6, ()=> 12, 1.0);
    curK = 1;
  
    flush();
    return canvas;
  };
})();
return neural_headgear_iso;
},
function(){
const thruster_wing_pack_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [20,18,38],
    [16,52,102],
    [28,44,86],
    [48,72,134],
    [148,162,192],
    [216,224,242],
    [246,248,255],
    [26,108,168],
    [48,198,248],
    [136,244,255],
    [234,254,255],
    [255,255,255]
  ];
  const PAL32 = PAL.map(p => (255 << 24 | p[2] << 16 | p[1] << 8 | p[0]) >>> 0);
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const MIN = 2, MAX = S - 3;
  let OX = 40, OY = 41;
  let curK = 1;
  const LX = -0.40, LY = 0.56, LZ = 0.72; // normalized top-left key light

  function clr() { grid.fill(0); kind.fill(0); zbuf.fill(-1e9); }
  function setS(ix, iy, d, c, k) {
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; kind[i] = k || curK; }
  }
  function setOver(ix, iy, c, k) {
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (grid[i]) { grid[i] = c; if (k) kind[i] = k; }
  }
  function p3(x, y, z, c, bias, k) {
    if (!c) return;
    const ix = Math.round(OX + x - y);
    const iy = Math.round(OY + (x + y) * 0.5 - z);
    setS(ix, iy, x + y + z + (bias || 0), c, k);
  }
  function dither(x, y, p) { return (((Math.round(x) + Math.round(y) + (p || 0)) & 1) === 0); }
  function val(f, a, b, c, d, e) { return typeof f === "function" ? f(a, b, c, d, e) : f; }

  function box(x0, y0, z0, x1, y1, z1, fT, fL, fR, bias) {
    const b = bias || 0;
    const tx0 = Math.max(MIN, Math.floor(OX + x0 - y1 - 1));
    const tx1 = Math.min(MAX, Math.ceil(OX + x1 - y0 + 1));
    const ty0 = Math.max(MIN, Math.floor(OY + (x0 + y0) * 0.5 - z1 - 1));
    const ty1 = Math.min(MAX, Math.ceil(OY + (x1 + y1) * 0.5 - z1 + 1));
    if (fT) {
      for (let sy = ty0; sy <= ty1; sy++) {
        const Y = sy - OY + z1;
        for (let sx = tx0; sx <= tx1; sx++) {
          const X = sx - OX;
          const x = Y + X * 0.5, y = Y - X * 0.5;
          if (x >= x0 - 0.01 && x <= x1 + 0.01 && y >= y0 - 0.01 && y <= y1 + 0.01) {
            const c = val(fT, x, y, z1, (x - x0) / Math.max(1e-4, x1 - x0), (y - y0) / Math.max(1e-4, y1 - y0));
            if (c) setS(sx, sy, x + y + z1 + b, c);
          }
        }
      }
    }
    if (fL) {
      const lx0 = Math.max(MIN, Math.floor(OX + x0 - y1 - 1));
      const lx1 = Math.min(MAX, Math.ceil(OX + x1 - y1 + 1));
      const ly0 = Math.max(MIN, Math.floor(OY + (x0 + y1) * 0.5 - z1 - 1));
      const ly1 = Math.min(MAX, Math.ceil(OY + (x1 + y1) * 0.5 - z0 + 1));
      for (let sy = ly0; sy <= ly1; sy++) {
        const Y = sy - OY;
        for (let sx = lx0; sx <= lx1; sx++) {
          const x = sx - OX + y1;
          const z = (x + y1) * 0.5 - Y;
          if (x >= x0 - 0.01 && x <= x1 + 0.01 && z >= z0 - 0.01 && z <= z1 + 0.01) {
            const c = val(fL, x, y1, z, (x - x0) / Math.max(1e-4, x1 - x0), (z - z0) / Math.max(1e-4, z1 - z0));
            if (c) setS(sx, sy, x + y1 + z + b, c);
          }
        }
      }
    }
    if (fR) {
      const rx0 = Math.max(MIN, Math.floor(OX + x1 - y1 - 1));
      const rx1 = Math.min(MAX, Math.ceil(OX + x1 - y0 + 1));
      const ry0 = Math.max(MIN, Math.floor(OY + (x1 + y0) * 0.5 - z1 - 1));
      const ry1 = Math.min(MAX, Math.ceil(OY + (x1 + y1) * 0.5 - z0 + 1));
      for (let sy = ry0; sy <= ry1; sy++) {
        const Y = sy - OY;
        for (let sx = rx0; sx <= rx1; sx++) {
          const y = x1 - (sx - OX);
          const z = (x1 + y) * 0.5 - Y;
          if (y >= y0 - 0.01 && y <= y1 + 0.01 && z >= z0 - 0.01 && z <= z1 + 0.01) {
            const c = val(fR, x1, y, z, (y - y0) / Math.max(1e-4, y1 - y0), (z - z0) / Math.max(1e-4, z1 - z0));
            if (c) setS(sx, sy, x1 + y + z + b, c);
          }
        }
      }
    }
  }

  function ellip(cx, cy, cz, rx, ry, rz, fn, bias) {
    const b = bias || 0;
    const radX = Math.hypot(rx, ry) + 2;
    const radY = Math.hypot(rx * 0.5, ry * 0.5, rz) + 2;
    const scx = OX + cx - cy, scy = OY + (cx + cy) * 0.5 - cz;
    const x0 = Math.max(MIN, Math.floor(scx - radX)), x1 = Math.min(MAX, Math.ceil(scx + radX));
    const y0 = Math.max(MIN, Math.floor(scy - radY)), y1 = Math.min(MAX, Math.ceil(scy + radY));
    const vx = 1 / rx, vy = 1 / ry, vz = 1 / rz;
    const A = vx * vx + vy * vy + vz * vz;
    for (let sy = y0; sy <= y1; sy++) {
      const Y = sy - OY;
      for (let sx = x0; sx <= x1; sx++) {
        const X = sx - OX;
        const xb = Y + X * 0.5, yb = Y - X * 0.5;
        const ax = (xb - cx) * vx, ay = (yb - cy) * vy, az = -cz * vz;
        const B = ax * vx + ay * vy + az * vz;
        const C = ax * ax + ay * ay + az * az - 1;
        const disc = B * B - A * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) / A;
        const x = xb + t, y = yb + t, z = t;
        const nx0 = (x - cx) * vx * vx, ny0 = (y - cy) * vy * vy, nz0 = (z - cz) * vz * vz;
        const nl = Math.hypot(nx0, ny0, nz0) || 1;
        const nx = nx0 / nl, ny = ny0 / nl, nz = nz0 / nl;
        const c = fn(x - cx, y - cy, z - cz, nx * LX + ny * LY + nz * LZ, [nx, ny, nz]);
        if (c) setS(sx, sy, x + y + z + b, c);
      }
    }
  }

  function cylZ(cx, cy, z0, z1, rBot, rTop, fSide, fTop, bias) {
    const b = bias || 0;
    const rm = Math.max(rBot, rTop);
    const scx = OX + cx - cy;
    const x0 = Math.max(MIN, Math.floor(scx - rm * 1.45 - 2)), x1 = Math.min(MAX, Math.ceil(scx + rm * 1.45 + 2));
    const y0 = Math.max(MIN, Math.floor(OY + (cx + cy) * 0.5 - z1 - rm - 2));
    const y1 = Math.min(MAX, Math.ceil(OY + (cx + cy) * 0.5 - z0 + rm + 2));
    const h = Math.max(1e-4, z1 - z0);
    if (fTop && rTop > 0.05) {
      for (let sy = y0; sy <= Math.min(MAX, Math.ceil(OY + (cx + cy) * 0.5 - z1 + rTop + 2)); sy++) {
        const Y = sy - OY + z1;
        for (let sx = x0; sx <= x1; sx++) {
          const X = sx - OX;
          const x = Y + X * 0.5, y = Y - X * 0.5;
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy);
          if (d <= rTop + 0.02) {
            const c = val(fTop, dx, dy, d / rTop, Math.atan2(dy, dx));
            if (c) setS(sx, sy, x + y + z1 + b, c);
          }
        }
      }
    }
    if (fSide) {
      const steps = Math.max(8, Math.ceil(rm * Math.PI * 2.6));
      for (let z = z0; z <= z1; z += 0.5) {
        const q = (z - z0) / h;
        const r = rBot + (rTop - rBot) * q;
        for (let i = 0; i < steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          if (ca + sa < -0.15) continue;
          const x = cx + ca * r, y = cy + sa * r;
          const lt = ca * LX + sa * LY + 0.28;
          const c = val(fSide, a, q, lt, z, r);
          if (c) p3(x, y, z, c, b);
        }
      }
    }
  }

  function cylAxis(axis, p0, p1, c1, c2, r0, r1, fSide, fCap, bias) {
    // axis "x" or "y" horizontal cylinder
    const b = bias || 0;
    const len = Math.max(1e-4, Math.abs(p1 - p0));
    const rm = Math.max(r0, r1);
    const steps = Math.max(10, Math.ceil(rm * Math.PI * 2.8));
    const dir = p1 >= p0 ? 1 : -1;
    if (fSide) {
      for (let s = 0; s <= len; s += 0.5) {
        const p = p0 + s * dir;
        const q = s / len;
        const r = r0 + (r1 - r0) * q;
        for (let i = 0; i < steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          let x, y, z, lt;
          if (axis === "x") { x = p; y = c1 + ca * r; z = c2 + sa * r; if (ca + sa < -0.15) continue; lt = ca * LY + sa * LZ; }
          else { x = c1 + ca * r; y = p; z = c2 + sa * r; if (ca + sa < -0.15) continue; lt = ca * LX + sa * LZ; }
          const c = val(fSide, a, q, lt, p, r);
          if (c) p3(x, y, z, c, b);
        }
      }
    }
    if (fCap && r1 > 0.05) {
      for (let u = -Math.ceil(r1); u <= Math.ceil(r1); u += 0.5) {
        for (let v = -Math.ceil(r1); v <= Math.ceil(r1); v += 0.5) {
          const d = Math.hypot(u, v);
          if (d <= r1 + 0.02) {
            const x = axis === "x" ? p1 : c1 + u;
            const y = axis === "x" ? c1 + u : p1;
            const z = c2 + v;
            const c = val(fCap, u, v, d / r1, Math.atan2(v, u));
            if (c) p3(x, y, z, c, b);
          }
        }
      }
    }
  }

  function seg3D(ax, ay, az, bx, by, bz, r0, r1, fn, bias) {
    const b = bias || 0;
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    const len = Math.hypot(dx, dy, dz);
    const rm = Math.max(r0, r1);
    const step = Math.max(0.5, rm * 0.48);
    const n = Math.max(1, Math.ceil(len / step));
    for (let i = 0; i <= n; i++) {
      const q = i / n;
      const x = ax + dx * q, y = ay + dy * q, z = az + dz * q;
      const r = r0 + (r1 - r0) * q;
      if (r <= 0.48) {
        const c = val(fn, q, 0.7, 0.5, x, y);
        if (c) p3(x, y, z, c, b);
      } else {
        ellip(x, y, z, r, r, r, (ox, oy, oz, lt) => val(fn, q, lt, oz / r, x + ox, y + oy), b);
      }
    }
  }

  function line3D(ax, ay, az, bx, by, bz, c, bias) {
    const len = Math.hypot(bx - ax, by - ay, bz - az);
    const n = Math.max(1, Math.ceil(len * 2.2));
    for (let i = 0; i <= n; i++) {
      const q = i / n;
      p3(ax + (bx - ax) * q, ay + (by - ay) * q, az + (bz - az) * q, val(c, q), bias || 0);
    }
  }

  function discZ(cx, cy, z, rIn, rOut, fn, bias) {
    const b = bias || 0;
    const scx = OX + cx - cy, scy = OY + (cx + cy) * 0.5 - z;
    const x0 = Math.max(MIN, Math.floor(scx - rOut * 1.45 - 2)), x1 = Math.min(MAX, Math.ceil(scx + rOut * 1.45 + 2));
    const y0 = Math.max(MIN, Math.floor(scy - rOut - 2)), y1 = Math.min(MAX, Math.ceil(scy + rOut + 2));
    for (let sy = y0; sy <= y1; sy++) {
      const Y = sy - OY + z;
      for (let sx = x0; sx <= x1; sx++) {
        const X = sx - OX;
        const x = Y + X * 0.5, y = Y - X * 0.5;
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d >= rIn && d <= rOut) {
          const c = val(fn, dx, dy, d, Math.atan2(dy, dx));
          if (c) setS(sx, sy, x + y + z + b, c);
        }
      }
    }
  }

  function quad3D(p0, p1, p2, p3p, fn, bias) {
    const b = bias || 0;
    const m = Math.max(
      Math.hypot(p1[0]-p0[0], p1[1]-p0[1], p1[2]-p0[2]),
      Math.hypot(p2[0]-p3p[0], p2[1]-p3p[1], p2[2]-p3p[2])
    );
    const n = Math.max(
      Math.hypot(p3p[0]-p0[0], p3p[1]-p0[1], p3p[2]-p0[2]),
      Math.hypot(p2[0]-p1[0], p2[1]-p1[1], p2[2]-p1[2])
    );
    const nu = Math.max(2, Math.ceil(m * 2.2)), nv = Math.max(2, Math.ceil(n * 2.2));
    for (let iv = 0; iv <= nv; iv++) {
      const v = iv / nv;
      const ax = p0[0] + (p3p[0] - p0[0]) * v, ay = p0[1] + (p3p[1] - p0[1]) * v, az = p0[2] + (p3p[2] - p0[2]) * v;
      const bx = p1[0] + (p2[0] - p1[0]) * v, by = p1[1] + (p2[1] - p1[1]) * v, bz = p1[2] + (p2[2] - p1[2]) * v;
      for (let iu = 0; iu <= nu; iu++) {
        const u = iu / nu;
        const x = ax + (bx - ax) * u, y = ay + (by - ay) * u, z = az + (bz - az) * u;
        const c = val(fn, u, v, x, y, z);
        if (c) p3(x, y, z, c, b);
      }
    }
  }

  function poly2D(pts, z, fn, bias) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(MIN, Math.floor(minY)), y1 = Math.min(MAX, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(MIN, Math.ceil(xs[k])), xb = Math.min(MAX, Math.floor(xs[k + 1]));
        for (let x = xa; x <= xb; x++) {
          const c = val(fn, x, y);
          if (c) setS(x, y, z + (bias || 0), c);
        }
      }
    }
  }

  function flush(olS = 1, olG = 2) {
    p32.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        const c = grid[i];
        if (c) { p32[i] = PAL32[c]; continue; }
        const k1 = kind[i - 1], k2 = kind[i + 1], k3 = kind[i - S], k4 = kind[i + S];
        if (k1 === 1 || k2 === 1 || k3 === 1 || k4 === 1) { if (olS) p32[i] = PAL32[olS]; }
        else if ((k1 === 2 || k2 === 2 || k3 === 2 || k4 === 2) && olG) p32[i] = PAL32[olG];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    clr();
    curK = 1;

    const flap = Math.sin(ph * 2); // -1..1
    const spread = 1.0 + flap * 0.14;
    const sweepZ = flap * 3.5;
    // Symmetrical translucent cyan energy wings fanning left (+y) and right (-y)!
    curK = 2;
    for (const s of [-1, 1]) {
      // Upper main swept energy wing blade
      const p0 = [-4, s * 6, 8];
      const p1 = [-10, s * 24 * spread, 20 + sweepZ];
      const p2 = [-8, s * 21 * spread, 8 + sweepZ * 0.6];
      const p3p = [-4, s * 7, 1];
      quad3D(p0, p1, p2, p3p, (u,v)=> {
        if (v < 0.14) return 12; // crisp leading edge
        if (v > 0.82 && dither(u * 20, v * 20)) return 9;
        return u > 0.75 ? 11 : (dither(u * 18, v * 18) ? 10 : 9);
      }, -0.1);
      // Lower secondary feather wing blade
      quad3D([-4, s*6, 1], [-8, s*18*spread, 4 + sweepZ*0.4], [-6, s*14*spread, -8 + sweepZ*0.2], [-3, s*5, -6],
        (u,v)=> (v < 0.15 ? 11 : (dither(u*16, v*16) ? 9 : 8)), -0.2);
      // Crisp bright wing veins
      line3D(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], 12, 0.3);
      line3D(-5, s*8, 4, -8, s*20*spread, 12 + sweepZ*0.7, 11, 0.2);
    }
    curK = 1;
    // Compact white & navy thruster backpack housing
    box(-5.5,-7.5,-9, 5.5,7.5,11, 7, (x,y,z)=> Math.abs(z)>7?4:6, (x,y,z)=> Math.abs(z)>7?3:5);
    // Navy side thruster wing-mount shoulder armor pods
    box(-4,-10.5,-5, 4,-6.5,9, 4, 4, 3);
    box(-4,6.5,-5, 4,10.5,9, 4, 4, 3);
    // Twin bottom jet nozzles
    cylZ(-1, -4.5, -13.5, -9, 3.0, 2.5, (a,q,lt)=> lt>0.2?5:3, 3);
    cylZ(-1, 4.5, -13.5, -9, 3.0, 2.5, (a,q,lt)=> lt>0.2?5:3, 3);
    // Subtle nozzle cyan exhaust glow
    curK = 2;
    ellip(-1, -4.5, -15, 2.0, 2.0, 2.5 + (flap > 0 ? 1.5 : 0), ()=> flap > 0 ? 11 : 9, 0.2);
    ellip(-1, 4.5, -15, 2.0, 2.0, 2.5 + (flap > 0 ? 1.5 : 0), ()=> flap > 0 ? 11 : 9, 0.2);
    // Radiant central blue-white energy core on backpack face (+x)
    ellip(6.2, 0, 1.5, 2.2, 4.6, 5.2, (ox,oy,oz,lt,n)=> {
      const nv = (n[0] + n[1] + n[2]) / 1.732;
      return nv > 0.62 ? 12 : nv > 0.32 ? 11 : 9;
    }, 0.8);
    curK = 1;
  
    flush();
    return canvas;
  };
})();
return thruster_wing_pack_iso;
},
function(){
const cryo_blaster_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [20,20,38],
    [28,68,112],
    [44,58,84],
    [124,142,172],
    [188,202,226],
    [234,242,252],
    [36,104,168],
    [64,174,238],
    [148,232,255],
    [224,248,255],
    [255,255,255]
  ];
  const PAL32 = PAL.map(p => (255 << 24 | p[2] << 16 | p[1] << 8 | p[0]) >>> 0);
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const MIN = 2, MAX = S - 3;
  let OX = 42, OY = 42;
  let curK = 1;
  const LX = -0.40, LY = 0.56, LZ = 0.72; // normalized top-left key light

  function clr() { grid.fill(0); kind.fill(0); zbuf.fill(-1e9); }
  function setS(ix, iy, d, c, k) {
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; kind[i] = k || curK; }
  }
  function setOver(ix, iy, c, k) {
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (grid[i]) { grid[i] = c; if (k) kind[i] = k; }
  }
  function p3(x, y, z, c, bias, k) {
    if (!c) return;
    const ix = Math.round(OX + x - y);
    const iy = Math.round(OY + (x + y) * 0.5 - z);
    setS(ix, iy, x + y + z + (bias || 0), c, k);
  }
  function dither(x, y, p) { return (((Math.round(x) + Math.round(y) + (p || 0)) & 1) === 0); }
  function val(f, a, b, c, d, e) { return typeof f === "function" ? f(a, b, c, d, e) : f; }

  function box(x0, y0, z0, x1, y1, z1, fT, fL, fR, bias) {
    const b = bias || 0;
    const tx0 = Math.max(MIN, Math.floor(OX + x0 - y1 - 1));
    const tx1 = Math.min(MAX, Math.ceil(OX + x1 - y0 + 1));
    const ty0 = Math.max(MIN, Math.floor(OY + (x0 + y0) * 0.5 - z1 - 1));
    const ty1 = Math.min(MAX, Math.ceil(OY + (x1 + y1) * 0.5 - z1 + 1));
    if (fT) {
      for (let sy = ty0; sy <= ty1; sy++) {
        const Y = sy - OY + z1;
        for (let sx = tx0; sx <= tx1; sx++) {
          const X = sx - OX;
          const x = Y + X * 0.5, y = Y - X * 0.5;
          if (x >= x0 - 0.01 && x <= x1 + 0.01 && y >= y0 - 0.01 && y <= y1 + 0.01) {
            const c = val(fT, x, y, z1, (x - x0) / Math.max(1e-4, x1 - x0), (y - y0) / Math.max(1e-4, y1 - y0));
            if (c) setS(sx, sy, x + y + z1 + b, c);
          }
        }
      }
    }
    if (fL) {
      const lx0 = Math.max(MIN, Math.floor(OX + x0 - y1 - 1));
      const lx1 = Math.min(MAX, Math.ceil(OX + x1 - y1 + 1));
      const ly0 = Math.max(MIN, Math.floor(OY + (x0 + y1) * 0.5 - z1 - 1));
      const ly1 = Math.min(MAX, Math.ceil(OY + (x1 + y1) * 0.5 - z0 + 1));
      for (let sy = ly0; sy <= ly1; sy++) {
        const Y = sy - OY;
        for (let sx = lx0; sx <= lx1; sx++) {
          const x = sx - OX + y1;
          const z = (x + y1) * 0.5 - Y;
          if (x >= x0 - 0.01 && x <= x1 + 0.01 && z >= z0 - 0.01 && z <= z1 + 0.01) {
            const c = val(fL, x, y1, z, (x - x0) / Math.max(1e-4, x1 - x0), (z - z0) / Math.max(1e-4, z1 - z0));
            if (c) setS(sx, sy, x + y1 + z + b, c);
          }
        }
      }
    }
    if (fR) {
      const rx0 = Math.max(MIN, Math.floor(OX + x1 - y1 - 1));
      const rx1 = Math.min(MAX, Math.ceil(OX + x1 - y0 + 1));
      const ry0 = Math.max(MIN, Math.floor(OY + (x1 + y0) * 0.5 - z1 - 1));
      const ry1 = Math.min(MAX, Math.ceil(OY + (x1 + y1) * 0.5 - z0 + 1));
      for (let sy = ry0; sy <= ry1; sy++) {
        const Y = sy - OY;
        for (let sx = rx0; sx <= rx1; sx++) {
          const y = x1 - (sx - OX);
          const z = (x1 + y) * 0.5 - Y;
          if (y >= y0 - 0.01 && y <= y1 + 0.01 && z >= z0 - 0.01 && z <= z1 + 0.01) {
            const c = val(fR, x1, y, z, (y - y0) / Math.max(1e-4, y1 - y0), (z - z0) / Math.max(1e-4, z1 - z0));
            if (c) setS(sx, sy, x1 + y + z + b, c);
          }
        }
      }
    }
  }

  function ellip(cx, cy, cz, rx, ry, rz, fn, bias) {
    const b = bias || 0;
    const radX = Math.hypot(rx, ry) + 2;
    const radY = Math.hypot(rx * 0.5, ry * 0.5, rz) + 2;
    const scx = OX + cx - cy, scy = OY + (cx + cy) * 0.5 - cz;
    const x0 = Math.max(MIN, Math.floor(scx - radX)), x1 = Math.min(MAX, Math.ceil(scx + radX));
    const y0 = Math.max(MIN, Math.floor(scy - radY)), y1 = Math.min(MAX, Math.ceil(scy + radY));
    const vx = 1 / rx, vy = 1 / ry, vz = 1 / rz;
    const A = vx * vx + vy * vy + vz * vz;
    for (let sy = y0; sy <= y1; sy++) {
      const Y = sy - OY;
      for (let sx = x0; sx <= x1; sx++) {
        const X = sx - OX;
        const xb = Y + X * 0.5, yb = Y - X * 0.5;
        const ax = (xb - cx) * vx, ay = (yb - cy) * vy, az = -cz * vz;
        const B = ax * vx + ay * vy + az * vz;
        const C = ax * ax + ay * ay + az * az - 1;
        const disc = B * B - A * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) / A;
        const x = xb + t, y = yb + t, z = t;
        const nx0 = (x - cx) * vx * vx, ny0 = (y - cy) * vy * vy, nz0 = (z - cz) * vz * vz;
        const nl = Math.hypot(nx0, ny0, nz0) || 1;
        const nx = nx0 / nl, ny = ny0 / nl, nz = nz0 / nl;
        const c = fn(x - cx, y - cy, z - cz, nx * LX + ny * LY + nz * LZ, [nx, ny, nz]);
        if (c) setS(sx, sy, x + y + z + b, c);
      }
    }
  }

  function cylZ(cx, cy, z0, z1, rBot, rTop, fSide, fTop, bias) {
    const b = bias || 0;
    const rm = Math.max(rBot, rTop);
    const scx = OX + cx - cy;
    const x0 = Math.max(MIN, Math.floor(scx - rm * 1.45 - 2)), x1 = Math.min(MAX, Math.ceil(scx + rm * 1.45 + 2));
    const y0 = Math.max(MIN, Math.floor(OY + (cx + cy) * 0.5 - z1 - rm - 2));
    const y1 = Math.min(MAX, Math.ceil(OY + (cx + cy) * 0.5 - z0 + rm + 2));
    const h = Math.max(1e-4, z1 - z0);
    if (fTop && rTop > 0.05) {
      for (let sy = y0; sy <= Math.min(MAX, Math.ceil(OY + (cx + cy) * 0.5 - z1 + rTop + 2)); sy++) {
        const Y = sy - OY + z1;
        for (let sx = x0; sx <= x1; sx++) {
          const X = sx - OX;
          const x = Y + X * 0.5, y = Y - X * 0.5;
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy);
          if (d <= rTop + 0.02) {
            const c = val(fTop, dx, dy, d / rTop, Math.atan2(dy, dx));
            if (c) setS(sx, sy, x + y + z1 + b, c);
          }
        }
      }
    }
    if (fSide) {
      const steps = Math.max(8, Math.ceil(rm * Math.PI * 2.6));
      for (let z = z0; z <= z1; z += 0.5) {
        const q = (z - z0) / h;
        const r = rBot + (rTop - rBot) * q;
        for (let i = 0; i < steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          if (ca + sa < -0.15) continue;
          const x = cx + ca * r, y = cy + sa * r;
          const lt = ca * LX + sa * LY + 0.28;
          const c = val(fSide, a, q, lt, z, r);
          if (c) p3(x, y, z, c, b);
        }
      }
    }
  }

  function cylAxis(axis, p0, p1, c1, c2, r0, r1, fSide, fCap, bias) {
    // axis "x" or "y" horizontal cylinder
    const b = bias || 0;
    const len = Math.max(1e-4, Math.abs(p1 - p0));
    const rm = Math.max(r0, r1);
    const steps = Math.max(10, Math.ceil(rm * Math.PI * 2.8));
    const dir = p1 >= p0 ? 1 : -1;
    if (fSide) {
      for (let s = 0; s <= len; s += 0.5) {
        const p = p0 + s * dir;
        const q = s / len;
        const r = r0 + (r1 - r0) * q;
        for (let i = 0; i < steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          let x, y, z, lt;
          if (axis === "x") { x = p; y = c1 + ca * r; z = c2 + sa * r; if (ca + sa < -0.15) continue; lt = ca * LY + sa * LZ; }
          else { x = c1 + ca * r; y = p; z = c2 + sa * r; if (ca + sa < -0.15) continue; lt = ca * LX + sa * LZ; }
          const c = val(fSide, a, q, lt, p, r);
          if (c) p3(x, y, z, c, b);
        }
      }
    }
    if (fCap && r1 > 0.05) {
      for (let u = -Math.ceil(r1); u <= Math.ceil(r1); u += 0.5) {
        for (let v = -Math.ceil(r1); v <= Math.ceil(r1); v += 0.5) {
          const d = Math.hypot(u, v);
          if (d <= r1 + 0.02) {
            const x = axis === "x" ? p1 : c1 + u;
            const y = axis === "x" ? c1 + u : p1;
            const z = c2 + v;
            const c = val(fCap, u, v, d / r1, Math.atan2(v, u));
            if (c) p3(x, y, z, c, b);
          }
        }
      }
    }
  }

  function seg3D(ax, ay, az, bx, by, bz, r0, r1, fn, bias) {
    const b = bias || 0;
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    const len = Math.hypot(dx, dy, dz);
    const rm = Math.max(r0, r1);
    const step = Math.max(0.5, rm * 0.48);
    const n = Math.max(1, Math.ceil(len / step));
    for (let i = 0; i <= n; i++) {
      const q = i / n;
      const x = ax + dx * q, y = ay + dy * q, z = az + dz * q;
      const r = r0 + (r1 - r0) * q;
      if (r <= 0.48) {
        const c = val(fn, q, 0.7, 0.5, x, y);
        if (c) p3(x, y, z, c, b);
      } else {
        ellip(x, y, z, r, r, r, (ox, oy, oz, lt) => val(fn, q, lt, oz / r, x + ox, y + oy), b);
      }
    }
  }

  function line3D(ax, ay, az, bx, by, bz, c, bias) {
    const len = Math.hypot(bx - ax, by - ay, bz - az);
    const n = Math.max(1, Math.ceil(len * 2.2));
    for (let i = 0; i <= n; i++) {
      const q = i / n;
      p3(ax + (bx - ax) * q, ay + (by - ay) * q, az + (bz - az) * q, val(c, q), bias || 0);
    }
  }

  function discZ(cx, cy, z, rIn, rOut, fn, bias) {
    const b = bias || 0;
    const scx = OX + cx - cy, scy = OY + (cx + cy) * 0.5 - z;
    const x0 = Math.max(MIN, Math.floor(scx - rOut * 1.45 - 2)), x1 = Math.min(MAX, Math.ceil(scx + rOut * 1.45 + 2));
    const y0 = Math.max(MIN, Math.floor(scy - rOut - 2)), y1 = Math.min(MAX, Math.ceil(scy + rOut + 2));
    for (let sy = y0; sy <= y1; sy++) {
      const Y = sy - OY + z;
      for (let sx = x0; sx <= x1; sx++) {
        const X = sx - OX;
        const x = Y + X * 0.5, y = Y - X * 0.5;
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d >= rIn && d <= rOut) {
          const c = val(fn, dx, dy, d, Math.atan2(dy, dx));
          if (c) setS(sx, sy, x + y + z + b, c);
        }
      }
    }
  }

  function quad3D(p0, p1, p2, p3p, fn, bias) {
    const b = bias || 0;
    const m = Math.max(
      Math.hypot(p1[0]-p0[0], p1[1]-p0[1], p1[2]-p0[2]),
      Math.hypot(p2[0]-p3p[0], p2[1]-p3p[1], p2[2]-p3p[2])
    );
    const n = Math.max(
      Math.hypot(p3p[0]-p0[0], p3p[1]-p0[1], p3p[2]-p0[2]),
      Math.hypot(p2[0]-p1[0], p2[1]-p1[1], p2[2]-p1[2])
    );
    const nu = Math.max(2, Math.ceil(m * 2.2)), nv = Math.max(2, Math.ceil(n * 2.2));
    for (let iv = 0; iv <= nv; iv++) {
      const v = iv / nv;
      const ax = p0[0] + (p3p[0] - p0[0]) * v, ay = p0[1] + (p3p[1] - p0[1]) * v, az = p0[2] + (p3p[2] - p0[2]) * v;
      const bx = p1[0] + (p2[0] - p1[0]) * v, by = p1[1] + (p2[1] - p1[1]) * v, bz = p1[2] + (p2[2] - p1[2]) * v;
      for (let iu = 0; iu <= nu; iu++) {
        const u = iu / nu;
        const x = ax + (bx - ax) * u, y = ay + (by - ay) * u, z = az + (bz - az) * u;
        const c = val(fn, u, v, x, y, z);
        if (c) p3(x, y, z, c, b);
      }
    }
  }

  function poly2D(pts, z, fn, bias) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(MIN, Math.floor(minY)), y1 = Math.min(MAX, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(MIN, Math.ceil(xs[k])), xb = Math.min(MAX, Math.floor(xs[k + 1]));
        for (let x = xa; x <= xb; x++) {
          const c = val(fn, x, y);
          if (c) setS(x, y, z + (bias || 0), c);
        }
      }
    }
  }

  function flush(olS = 1, olG = 2) {
    p32.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        const c = grid[i];
        if (c) { p32[i] = PAL32[c]; continue; }
        const k1 = kind[i - 1], k2 = kind[i + 1], k3 = kind[i - S], k4 = kind[i + S];
        if (k1 === 1 || k2 === 1 || k3 === 1 || k4 === 1) { if (olS) p32[i] = PAL32[olS]; }
        else if ((k1 === 2 || k2 === 2 || k3 === 2 || k4 === 2) && olG) p32[i] = PAL32[olG];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    clr();
    curK = 1;

    // Ergonomic dark grip & trigger guard (-x)
    box(-19,-2.4,-14, -12,2.4,-1, 4, 4, 3);
    box(-12,-1.6,-6, -7,1.6,-4.5, 4, 4, 3);
    // Rounded SF white & cyan blaster barrel body oriented along +x
    cylAxis('x', -21, 7, 0, 3, 6.2, 6.8, (a,q,lt,x)=> {
      if (x > -2 && x < 2) return 8;
      if (q < 0.14) return 4;
      return lt > 0.45 ? 6 : lt > 0.05 ? 5 : 4;
    }, 5);
    // Flared cyan cryo emitter muzzle cone
    cylAxis('x', 7, 13, 0, 3, 4.8, 6.4, (a,q,lt)=> q>0.75?9:(lt>0.3?8:7), 10);
    // Mounted blue cylindrical coolant tank on side (+y) & top ridge
    box(-14,-2.2,8.5, 1,2.2,11.2, 6, 5, 4);
    curK = 2;
    cylAxis('x', -14, -1, 7.6, 3.2, 3.2, 3.2, (a,q,lt)=> {
      if (q < 0.18 || q > 0.82) return 4;
      return lt > 0.4 ? 10 : lt > 0 ? 9 : 8;
    }, 9, 0.4);
    // Ice-blue cold mist & tiny floating snowflake crystals drifting from muzzle!
    for (let i = 0; i < 6; i++) {
      const u = ((t + i * 8) % 24) / 24;
      const sx = 14 + u * 16;
      const sy = Math.sin(i * 2.1 + u * 4) * 3.5;
      const sz = 3 + Math.cos(i * 1.7 + u * 3) * 4.5 + u * 2.2;
      if (i % 2 === 0) {
        p3(sx, sy, sz, u < 0.4 ? 11 : 10, 0.7);
        if (u < 0.6) {
          p3(sx+1, sy, sz, 9, 0.6); p3(sx-1, sy, sz, 9, 0.6);
          p3(sx, sy, sz+1, 9, 0.6); p3(sx, sy, sz-1, 9, 0.6);
        }
      } else if (dither(sx, sz, t)) {
        p3(sx, sy, sz, 9, 0.4);
      }
    }
    curK = 1;
  
    flush();
    return canvas;
  };
})();
return cryo_blaster_iso;
}
]);
