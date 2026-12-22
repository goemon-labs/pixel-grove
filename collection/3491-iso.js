window.pixelBatch("3491-iso",[
function(){
const optical_fiber_coil_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [18,34,68],
    [24,62,118],
    [28,88,148],
    [48,168,228],
    [118,224,252],
    [208,246,255],
    [255,255,255],
    [48,54,76],
    [104,114,140]
  ];
  const PAL32 = PAL.map(p => (255 << 24 | p[2] << 16 | p[1] << 8 | p[0]) >>> 0);
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const MIN = 2, MAX = S - 3;
  let OX = 39, OY = 41;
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

  function flush(olS = 1, olG = 1) {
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

    const pulseA = ph * 2;
    const pulseB = ph * 2 + Math.PI;
    // Neat exiting optical fiber lead tail curving down-right emitting bright light!
    curK = 2;
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      const x = 15 + u * 10, y = 4 + u * 5, z = -3 - u * 4 + Math.sin(u * Math.PI) * 2;
      seg3D(x, y, z, x + 0.6, y + 0.3, z - 0.1, 1.8, 1.8, (q,lt)=> lt>0.2?6:5, 0.2);
    }
    // Spark burst at cable tip!
    const tipLit = (t % 12) < 6;
    ellip(25.5, 9.2, -7.2, tipLit ? 2.6 : 1.9, 2.4, 2.4, ()=> tipLit ? 7 : 6, 1.0);
    if (tipLit) { p3(28, 9.5, -7.2, 7, 1.2); p3(25.5, 11.5, -5.5, 6, 1.2); }
    // Short secondary upper-left fiber tail
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      seg3D(-14 - u * 6, -4 - u * 2, 4 + u * 5, -14.5 - u * 6, -4 - u * 2, 4.4 + u * 5, 1.6, 1.6, ()=> 5, -0.2);
    }
    // Neatly wound multi-strand 3D circular torus coil (3 stacked concentric solid layers!)
    for (let layer = 0; layer < 3; layer++) {
      const R = 17.5 + layer * 1.9;
      const zOff = (layer - 1) * 3.4;
      const steps = 84;
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const x = Math.cos(a) * R, y = Math.sin(a) * R;
        const da1 = Math.abs(Math.sin((a - pulseA - layer * 0.7) * 0.5));
        const da2 = Math.abs(Math.sin((a - pulseB - layer * 0.7) * 0.5));
        const isPulse = da1 < 0.16 || da2 < 0.16;
        const cTop = isPulse ? 7 : 6;
        const cSide = isPulse ? 6 : (Math.sin(a) > 0 ? 5 : 4);
        const cDark = isPulse ? 5 : 3;
        for (let rOff = -1.2; rOff <= 1.2; rOff += 1.2) {
          p3(Math.cos(a) * (R + rOff), Math.sin(a) * (R + rOff), zOff + 1.5, cTop, 0.3);
          p3(Math.cos(a) * (R + rOff), Math.sin(a) * (R + rOff), zOff, cSide, 0.3);
          p3(Math.cos(a) * (R + rOff), Math.sin(a) * (R + rOff), zOff - 1.3, cDark, 0.2);
        }
      }
    }
    curK = 1;
    for (const ta of [0.8, 2.35, 3.9, 5.5]) {
      const tx = Math.cos(ta) * 19.2, ty = Math.sin(ta) * 19.2;
      box(tx - 1.9, ty - 1.9, -5.8, tx + 1.9, ty + 1.9, 5.8, 9, 9, 8, 1.0);
    }
  
    flush();
    return canvas;
  };
})();
return optical_fiber_coil_iso;
},
function(){
const antimatter_capsule_iso = (() => {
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
    [54,28,88],
    [36,38,52],
    [78,82,104],
    [164,122,28],
    [234,184,56],
    [255,232,126],
    [168,230,252],
    [54,196,248],
    [158,244,255],
    [38,16,58],
    [124,42,194],
    [218,128,255],
    [255,255,255]
  ];
  const PAL32 = PAL.map(p => (255 << 24 | p[2] << 16 | p[1] << 8 | p[0]) >>> 0);
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const MIN = 2, MAX = S - 3;
  let OX = 40, OY = 40;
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

    const pulse = Math.sin(ph * 3);
    const vibX = Math.sin(t * 2.3) * 0.7;
    const vibZ = Math.cos(t * 1.9) * 0.7;
    // Lower black & gold magnetic containment cap (NO pedestal!)
    cylZ(0, 0, -21, -14.5, 13.5, 12.2, (a,q,lt)=> q>0.4&&q<0.75?(lt>0.2?7:6):(lt>0.2?4:3), 6);
    // Back inner glass wall ONLY
    for (let z = -14.5; z <= 14.5; z += 0.6) {
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa >= 0.05) continue;
        p3(ca * 9.8, sa * 9.8, z, 2, -1.0);
      }
    }
    // Glowing cyan magnetic field emitter cones top & bottom!
    curK = 2;
    cylZ(0, 0, -14.5, -8.5, 8.8, 2.8, (a,q)=> dither(a*6, q*6, t)?10:9, 9, 0.1);
    cylZ(0, 0, 8.5, 14.5, 2.8, 8.8, (a,q)=> dither(a*6, q*6, t)?10:9, 9, 0.1);
    // Floating dark violet-black antimatter orb trembling at center!
    ellip(vibX, 0, vibZ, 6.2 + pulse * 0.5, 6.2 + pulse * 0.5, 6.2 + pulse * 0.5, (ox,oy,oz,lt,n)=> {
      const nv = (n[0] + n[1] + n[2]) / 1.732;
      if (nv > 0.58) return 11;
      if (nv > 0.34) return 12;
      return pulse > 0 ? 13 : 12;
    }, 0.6);
    // Swirling violet rim arcs around dark orb
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2 + ph * 2;
      const r = 8.0 + Math.sin(a * 2 + ph * 3) * 1.1;
      p3(Math.cos(a) * r + vibX, Math.sin(a) * r * 0.65, Math.sin(a) * 5.2 + vibZ, (i & 1) ? 13 : 14, 1.0);
    }
    curK = 1;
    // Translucent glass specular streaks
    for (let z = -14; z <= 14; z += 0.8) {
      p3(-7.0, 6.8, z, (z % 6 < 3) ? 14 : 8, 1.2);
      p3(-5.5, 8.0, z, 8, 1.2);
      p3(6.8, -5.2, z, 8, 1.1);
    }
    // Thin vertical corner containment struts
    for (const [sx, sy] of [[-11.2, 2.8],[11.2, -2.8]]) {
      box(sx-1.2, sy-1.2, -15, sx+1.2, sy+1.2, 15, 6, 4, 3, 1.4);
    }
    // Upper black & gold magnetic containment cap
    cylZ(0, 0, 14.5, 21, 12.2, 13.5, (a,q,lt)=> q>0.25&&q<0.6?(lt>0.2?7:6):(lt>0.2?4:3), (dx,dy,r)=> r<0.5?5:(r<0.8?7:4), 1.8);
    // Cyan glowing energy slit rings on caps
    curK = 2;
    for (let a = 0; a < Math.PI * 2; a += 0.16) {
      if (Math.cos(a) + Math.sin(a) < -0.1) continue;
      p3(Math.cos(a) * 12.9, Math.sin(a) * 12.9, -15.2, 10, 2.0);
      p3(Math.cos(a) * 12.9, Math.sin(a) * 12.9, 15.2, 10, 2.0);
    }
    curK = 1;
  
    flush();
    return canvas;
  };
})();
return antimatter_capsule_iso;
},
function(){
const lunar_ore_sample_iso = (() => {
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
    [24,62,102],
    [48,54,72],
    [104,114,140],
    [172,184,212],
    [224,234,248],
    [78,82,92],
    [124,128,138],
    [172,176,186],
    [36,124,194],
    [64,212,255],
    [224,252,255],
    [172,226,248],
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

    const tilt = Math.sin(ph) * 0.18;
    const glow = Math.sin(ph * 2) > -0.2;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    function tp(x, y, z) { return [x * ct + z * st, y, -x * st + z * ct]; }
    // Flat tilted silver bottom cap disc stack
    for (let z = -19.5; z <= -14.5; z += 0.9) {
      for (let a = 0; a < Math.PI * 2; a += 0.12) {
        const p = tp(Math.cos(a) * 11.2, Math.sin(a) * 11.2, z);
        p3(p[0], p[1], p[2], z < -18 ? 3 : (Math.cos(a) < 0 ? 6 : 4), 0.2);
      }
      if (z === -14.5 || z < -15.2) {
        for (let r = 0; r <= 11; r += 1.4) for (let a = 0; a < Math.PI * 2; a += 0.25) {
          const p = tp(Math.cos(a) * r, Math.sin(a) * r, -14.5);
          p3(p[0], p[1], p[2], 5, -0.3);
        }
      }
    }
    // Rugged jagged gray lunar rock chunk encased inside with pulsing cyan ore veins!
    const rock = tp(0, 0, 0);
    ellip(rock[0], rock[1], rock[2], 9.4, 8.4, 10.6, (ox,oy,oz,lt)=> {
      const lon = Math.atan2(oy, ox), lat = Math.atan2(oz, Math.hypot(ox, oy));
      const bump = Math.sin(lon * 4 + lat * 2) + Math.cos(lat * 5 - lon * 2);
      const vein = Math.abs(Math.sin(lon * 2.5 + oz * 0.24)) < 0.20 && Math.abs(ox + oz) < 10;
      if (vein) return glow ? 12 : 11;
      if (Math.abs(Math.sin(lon * 2.5 + oz * 0.24)) < 0.30 && Math.abs(ox + oz) < 10.5) return 10;
      if (bump > 0.6 && lt > 0.2) return 9;
      return lt > 0.35 ? 9 : lt > -0.1 ? 8 : 7;
    }, 0.2);
    const nub = tp(6.2, 3.0, 4.2);
    ellip(nub[0], nub[1], nub[2], 2.8, 2.5, 3.2, ()=> glow ? 12 : 11, 0.5, 2);
    const nub2 = tp(-5.2, 4.2, -3.5);
    ellip(nub2[0], nub2[1], nub2[2], 2.4, 2.2, 2.8, ()=> glow ? 11 : 10, 0.5, 2);
    // Clear glass cylinder specular streaks tilted with case
    for (let z = -14; z <= 14; z += 0.8) {
      const pL = tp(-9.5, 5.5, z), pL2 = tp(-8.0, 7.2, z), pR = tp(9.5, -4.5, z);
      p3(pL[0], pL[1], pL[2], (z % 6 < 3) ? 14 : 13, 1.4);
      p3(pL2[0], pL2[1], pL2[2], 13, 1.4);
      p3(pR[0], pR[1], pR[2], 13, 1.4);
    }
    // Flat tilted silver top cap disc
    for (let z = 14.5; z <= 19.5; z += 0.9) {
      for (let a = 0; a < Math.PI * 2; a += 0.12) {
        const p = tp(Math.cos(a) * 11.2, Math.sin(a) * 11.2, z);
        p3(p[0], p[1], p[2], z > 18.5 ? 6 : (Math.cos(a) < 0 ? 5 : 4), 1.6);
      }
    }
    for (let r = 0; r <= 11.2; r += 1.0) {
      for (let a = 0; a < Math.PI * 2; a += 0.14) {
        const p = tp(Math.cos(a) * r, Math.sin(a) * r, 19.5);
        p3(p[0], p[1], p[2], r > 9.2 ? 6 : 5, 1.7);
      }
    }
    // Side protective glass latch bars
    for (const sx of [-11.5, 11.5]) {
      const s0 = tp(sx, 0, -14.8), s1 = tp(sx, 0, 14.8);
      seg3D(s0[0], s0[1], s0[2], s1[0], s1[1], s1[2], 1.1, 1.1, ()=> 5, 1.8);
    }
  
    flush();
    return canvas;
  };
})();
return lunar_ore_sample_iso;
},
function(){
const nano_alloy_ingot_iso = (() => {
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
    [24,62,102],
    [68,74,98],
    [114,124,152],
    [162,174,202],
    [208,218,238],
    [242,246,255],
    [48,186,242],
    [148,242,255],
    [255,168,224],
    [255,232,126],
    [136,248,176]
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

  function flush(olS = 1, olG = 1) {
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

    const sheen = -30 + (t / 48) * 60;
    const iris = [9, 10, 11, 12];
    const irisIdx = Math.floor(t / 12) % 4;
    // Heavy beveled trapezoidal futuristic silver nano-alloy ingot (NO floor!)
    for (let z = -8.5; z <= 8.5; z += 0.55) {
      const q = (z + 8.5) / 17.0; // 0 wide base -> 1 beveled narrow top
      const hx = 21.0 - q * 5.0;
      const hy = 12.5 - q * 3.0;
      const isTop = z >= 8.0;
      if (!isTop) {
        // Sloped side bevels shaded cleanly top-left bright / right dark!
        for (let x = -hx; x <= hx; x += 0.65) {
          const dSh = Math.abs((x + z * 0.9) - sheen);
          const c = dSh < 2.2 ? 7 : dSh < 4.5 ? iris[irisIdx] : (q > 0.85 ? 6 : q > 0.45 ? 5 : 4);
          p3(x, hy, z, c, 0);
        }
        for (let y = -hy; y <= hy; y += 0.65) {
          const dSh = Math.abs((hx + y * 0.8 - z) - sheen);
          const c = dSh < 2.0 ? 6 : (q > 0.85 ? 5 : 3);
          p3(hx, y, z, c, 0);
        }
      }
    }
    // Gleaming beveled top face etched with crisp cyan isometric hexagonal lattice!
    box(-16,-9.5,8.0, 16,9.5,8.8,
      (x,y)=> {
        if (Math.abs(x) > 15 || Math.abs(y) > 8.6) return 7; // crisp bevel highlight rim!
        const dSh = Math.abs((x + y * 0.8) - sheen);
        if (dSh < 2.0) return 7;
        if (dSh < 4.6) return iris[(irisIdx + 1) % 4];
        // Staggered hexagonal micro-etching!
        const hx = x * 0.28, hy = y * 0.34;
        const row = Math.floor(hy);
        const fx = Math.abs((hx + (row & 1) * 0.5) - Math.round(hx + (row & 1) * 0.5));
        const fy = Math.abs(hy - Math.round(hy));
        if (Math.max(fx * 1.2 + fy * 0.6, fx * 2.0) > 0.43) {
          return (Math.sin(x * 0.3 + y * 0.2 + ph * 2) > 0.3) ? 9 : 8;
        }
        return dither(x, y) ? 6 : 5;
      }, 0, 0, 0.3);
  
    flush();
    return canvas;
  };
})();
return nano_alloy_ingot_iso;
},
function(){
const cyber_courier_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [22,16,32],
    [18,52,96],
    [36,40,58],
    [64,70,96],
    [104,114,146],
    [228,176,142],
    [236,56,162],
    [255,156,222],
    [26,104,168],
    [48,196,248],
    [148,244,255],
    [44,48,66],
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

    const step = Math.sin(ph * 4);
    const bob = Math.abs(Math.round(Math.cos(ph * 4) * 1.8));
    const caseOn = (t % 16) < 8;
    const legA = step * 5.2;
    // Jogging dark legs & chunky cyber sneakers (facing forward-down-right +x!)
    seg3D(-1, -3.5, -10 + bob, -1 + legA, -3.5, -21, 3.0, 2.5, (q,lt)=> q>0.7?3:4);
    box(-4 + legA, -6.2, -23.5, 4 + legA, -0.8, -20.0, 4, 4, 3);
    seg3D(1, 3.5, -10 + bob, 1 - legA, 3.5, -21, 3.0, 2.5, (q,lt)=> q>0.7?3:4);
    box(-2 - legA, 0.8, -23.5, 6 - legA, 6.2, -20.0, 5, 4, 3);
    p3(5.5 - legA, 3.5, -21.5, 10, 0.6, 2); p3(3.5 + legA, -3.5, -21.5, 10, 0.6, 2);
    // Glowing cyan courier delivery backpack box strapped behind (-x)!
    box(-17,-8.2,-7+bob, -6,8.2,11+bob, 5, (x,y,z)=> (x<-8.2&&x>-14.8&&z>-3.5+bob&&z<8+bob)?(caseOn?10:9):4, 3);
    curK = 2;
    box(-18.2,-6.0,-4+bob, -16.8,6.0,8+bob, 11, caseOn?11:10, caseOn?10:9, 0.4);
    if (caseOn) { p3(-18.5, 0, 2+bob, 13, 0.9); p3(-11.5, 8.4, 2.5+bob, 13, 0.9); }
    curK = 1;
    // Leaning forward hooded dark jacket torso
    box(-5.5,-7.2,-9+bob, 6.5,7.2,8.5+bob, 5,
      (x,y,z)=> (z < -6 + bob) ? 10 : (x > 2 ? 5 : 4),
      (x,y,z)=> (z < -6 + bob) ? 9 : 3);
    // Pumping front arm
    seg3D(2, 8.2, 4+bob, 7 - legA * 0.6, 9.2, -3+bob, 2.6, 2.2, (q,lt)=> lt>0.3?5:4);
    ellip(8 - legA * 0.6, 9.2, -4+bob, 2.4, 2.2, 2.2, ()=> 3);
    // Expressive big chibi hooded head!
    ellip(2.5, 0, 16.5+bob, 9.8, 9.6, 9.2, (ox,oy,oz,lt)=> {
      // Face opening facing +x (down-right)
      if (ox > 6.2 && oz > -4.5 && oz < 4.5 && Math.abs(oy) < 6.0) return 6;
      return lt > 0.45 ? 5 : lt > 0.0 ? 4 : 3;
    });
    // Vivid glowing pink curved cyber visor across eyes!
    curK = 2;
    box(9.2, -5.8, 15.8+bob, 12.2, 5.8, 19.6+bob, 8, (x,y,z)=> z>18+bob?13:8, 7, 0.8);
    if (caseOn) p3(12.6, 2, 18.2+bob, 8, 1.0);
    curK = 1;
  
    flush();
    return canvas;
  };
})();
return cyber_courier_iso;
},
function(){
const mecha_engineer_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [26,18,28],
    [18,56,98],
    [158,64,20],
    [234,114,32],
    [255,172,78],
    [244,198,162],
    [92,52,32],
    [136,84,48],
    [54,60,82],
    [124,134,162],
    [196,208,232],
    [48,196,248],
    [162,244,255],
    [168,122,74],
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

    const wave = Math.sin(ph * 2);
    const sway = Math.round(wave * 1.4);
    // Sturdy dark mechanic boots & orange legs (facing down-left +y!)
    box(-6.8,-4,-23, -1.5,4,-19, 10, 9, 9);
    box(1.5,-4,-23, 6.8,4,-19, 10, 9, 9);
    seg3D(-4, 0, -19, -4, 0, -8, 3.0, 3.2, (q,lt)=> lt>0.3?4:3);
    seg3D(4, 0, -19, 4, 0, -8, 3.0, 3.2, (q,lt)=> lt>0.3?4:3);
    // Bright orange jumpsuit torso with dark tool belt & swaying leather pouch!
    box(-7.5,-6.2,-8, 7.5,6.2,9, 5, (x,y,z)=> {
      if (z < -3.5 && z > -6.5) return 9;
      if (Math.abs(x) < 1.2 && z > -3) return 9;
      return x < -2 ? 5 : 4;
    }, (x,y,z)=> z < -3.5 && z > -6.5 ? 9 : 3);
    box(-10.5 + sway*0.4, 2, -9.5, -7.2 + sway*0.4, 6.2, -3.5, 14, 14, 7);
    // Left resting hand on belt
    seg3D(-8.5, 0, 5, -9.5, 3, -3, 2.6, 2.2, (q,lt)=> q>0.75?6:4);
    // Right arm wielding glowing plasma wrench!
    const ang = wave * 0.35;
    seg3D(8.5, 1, 5, 13, 5, 2 + Math.round(ang * 4), 2.6, 2.2, (q,lt)=> lt>0.3?5:4);
    const hx = 14, hy = 6, hz = 3 + Math.round(ang * 4);
    ellip(hx, hy, hz, 2.4, 2.4, 2.4, ()=> 6);
    seg3D(hx, hy, hz, hx + 6, hy + 4, hz + 10 + Math.round(ang * 5), 1.7, 1.5, ()=> 11, 0.4);
    // Wrench C-head with cyan plasma sparks!
    curK = 2;
    ellip(hx + 6.5, hy + 4.5, hz + 11.5 + Math.round(ang * 5), 3.4, 2.4, 3.0, (ox,oy,oz)=> Math.hypot(ox,oy,oz)<2.2?13:12, 0.6);
    if ((t % 8) < 4) { p3(hx + 10, hy + 6, hz + 14 + Math.round(ang * 5), 15, 1.2); p3(hx + 4, hy + 3, hz + 16, 13, 1.2); }
    curK = 1;
    // Cute big chibi head with brown hair & glowing blue welding goggles on forehead!
    ellip(0, 0, 17, 9.6, 9.2, 9.0, (ox,oy,oz,lt)=> {
      if (oy > 4.5 && oz < 2.2 && oz > -6 && Math.abs(ox) < 6.8) return 6;
      return lt > 0.45 ? 8 : 7;
    });
    // Crisp dark pixel eyes
    p3(-2.6, 9.1, 16.5, 1, 1.0); p3(2.6, 9.1, 16.5, 1, 1.0);
    // Forehead blue welding goggles
    box(-7.2, 4.5, 19.5, 7.2, 9.4, 23.6, 10, (x,y,z)=> (Math.abs(x)<0.9)?10:12, 9, 0.8);
    p3(-3.8, 9.6, 22.0, 15, 1.2); p3(2.8, 9.6, 22.0, 13, 1.2);
  
    flush();
    return canvas;
  };
})();
return mecha_engineer_iso;
},
function(){
const orbital_navigator_iso = (() => {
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
    [18,56,98],
    [30,44,88],
    [52,74,138],
    [228,234,248],
    [244,200,164],
    [64,68,96],
    [124,132,168],
    [240,194,64],
    [48,196,248],
    [158,244,255],
    [255,255,255]
  ];
  const PAL32 = PAL.map(p => (255 << 24 | p[2] << 16 | p[1] << 8 | p[0]) >>> 0);
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const MIN = 2, MAX = S - 3;
  let OX = 39, OY = 41;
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

    const sway = Math.sin(ph * 2) * 1.8;
    // Flowing navy navigator mini-cape swaying behind shoulders (-y)!
    quad3D([-8,-5,8],[8,-5,8],[10+sway,-14,-13],[-10+sway,-14,-13], (u,v)=> v>0.8?3:(u<0.35?4:3));
    // Crisp navy & white starfleet boots & legs
    box(-6.4,-3.5,-23, -1.2,3.5,-18.5, 5, 4, 3);
    box(1.2,-3.5,-23, 6.4,3.5,-18.5, 5, 4, 3);
    seg3D(-3.8, 0, -18.5, -3.8, 0, -8, 2.8, 3.0, ()=> 3);
    seg3D(3.8, 0, -18.5, 3.8, 0, -8, 2.8, 3.0, ()=> 3);
    // Crisp white & navy starfleet uniform jacket with gold epaulets!
    box(-7.2,-5.6,-8, 7.2,5.6,9, 5, (x,y,z)=> {
      if (z < -4 && z > -6) return 9;
      if (Math.abs(x) < 1.5 && z > 2) return 9;
      return x < -2 ? 5 : 4;
    }, 3);
    box(-9.2,-5.2,5.2, -5.8,5.2,9.2, 9, 9, 9);
    box(5.8,-5.2,5.2, 9.2,5.2,9.2, 9, 9, 9);
    // Raised right arm manipulating floating cyan holographic star chart!
    seg3D(8, 2, 5, 13, 6, 3 + Math.sin(ph * 4) * 1.0, 2.4, 2.0, (q,lt)=> q>0.75?6:5);
    // Rotating floating cyan 3D holographic star chart orb & ring!
    curK = 2;
    const ox = 15, oy = 8, oz = 10;
    discZ(ox, oy, oz, 5.2, 6.8, (dx,dy,r,a)=> Math.sin(a * 4 + ph * 2) > 0 ? 11 : 10, 0.4);
    for (let i = 0; i < 6; i++) {
      const a = ph * 2 + i * Math.PI / 3;
      p3(ox + Math.cos(a) * 4.5, oy + Math.sin(a) * 4.5, oz + Math.sin(a * 2) * 3.0, 12, 1.0);
    }
    ellip(ox, oy, oz, 2.8, 2.8, 2.8, (px,py,pz,lt,n)=> (n[0]+n[1]+n[2])/1.732>0.4?12:10, 0.8);
    curK = 1;
    // Poised chibi head with swept slate hair
    ellip(0, 0, 17, 9.4, 9.0, 8.8, (px,py,pz,lt)=> {
      if (py > 4.2 && pz < 2.2 && pz > -6 && Math.abs(px) < 6.8) return 6;
      return lt > 0.45 ? 8 : 7;
    });
    p3(-2.6, 8.9, 16.5, 1, 1.0); p3(2.6, 8.9, 16.5, 1, 1.0);
    // Starfleet navy officer cap brim
    box(-7.5, 2.0, 22.8, 7.5, 10.2, 24.4, 4, 3, 3);
    p3(0, 10.3, 24.2, 9, 1.0);
  
    flush();
    return canvas;
  };
})();
return orbital_navigator_iso;
},
function(){
const astro_botanist_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [22,26,38],
    [24,78,56],
    [124,162,138],
    [184,218,194],
    [234,244,248],
    [244,198,166],
    [134,88,58],
    [36,134,64],
    [74,214,98],
    [184,252,182],
    [114,192,226],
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

    const sway = Math.sin(ph * 2);
    const ledOn = (t % 16) < 8;
    // White & pastel-green env-suit boots & legs
    box(-6.2,-3.5,-23, -1.2,3.5,-18.5, 5, 4, 3);
    box(1.2,-3.5,-23, 6.2,3.5,-18.5, 5, 4, 3);
    seg3D(-3.6, 0, -18.5, -3.6, 0, -8, 2.9, 3.1, ()=> 5);
    seg3D(3.6, 0, -18.5, 3.6, 0, -8, 2.9, 3.1, ()=> 4);
    // Lightweight white & pastel-green env-suit torso
    box(-7.2,-5.6,-8, 7.2,5.6,9, 5, (x,y,z)=> (z < -4 && z > -6.5) ? 4 : (x < -2 ? 5 : 4), 3);
    // Cute pastel-green shoulder collar
    box(-8.5,-6.2,6.5, 8.5,6.2,9.8, 4, 4, 3);
    // Arms cradling glowing glass specimen dome in front (+y)!
    seg3D(-8, 1, 4, -5.5, 9.5, 0, 2.5, 2.2, (q,lt)=> q>0.75?6:5);
    seg3D(8, 1, 4, 5.5, 9.5, 0, 2.5, 2.2, (q,lt)=> q>0.75?6:4);
    // Clear dome pot holding gently swaying glowing green sprout!
    cylZ(0, 10.5, -4.5, -1.2, 5.8, 6.2, (a,q,lt)=> lt>0.2?4:3, 7);
    curK = 2;
    line3D(0, 10.5, -1.2, sway * 1.4, 10.5, 4.5, 9, 0.5);
    ellip(-2.4 + sway * 1.4, 10.5, 4.8, 2.8, 1.5, 1.8, ()=> 9, 0.6);
    ellip(2.4 + sway * 1.4, 10.5, 5.2, 2.8, 1.5, 1.8, ()=> 10, 0.6);
    curK = 1;
    // Translucent glass dome rim highlights over sprout
    for (let a = 0; a <= Math.PI; a += 0.14) {
      p3(Math.cos(a) * 6.2, 10.5 + 1.5, -1.2 + Math.sin(a) * 8.2, 11, 1.0);
      p3(Math.cos(a) * 5.2, 10.5 + 3.2, -1.2 + Math.sin(a) * 7.2, 12, 1.0);
    }
    // Round clear glass astronaut helmet showing friendly face & hair inside!
    ellip(0, 0, 17.5, 8.6, 8.2, 8.2, (px,py,pz,lt)=> {
      if (py > 3.5 && pz < 2.2 && pz > -5.5 && Math.abs(px) < 6.4) return 6;
      return 7;
    });
    p3(-2.4, 8.2, 17.0, 1, 1.0); p3(2.4, 8.2, 17.0, 1, 1.0);
    // Outer glass bubble rim arcs
    for (let a = 0; a < Math.PI * 2; a += 0.12) {
      const rx = Math.cos(a) * 10.8, rz = 17.5 + Math.sin(a) * 10.4;
      p3(rx, -0.5, rz, (rx < 0 && rz > 18) ? 12 : 11, -0.4);
    }
    // Blinking green helmet side lamp
    curK = 2;
    ellip(10.6, 1.5, 19.5, 2.0, 1.8, 2.0, ()=> ledOn ? 10 : 8, 1.0);
    if (ledOn) p3(12.8, 1.5, 20.5, 12, 1.2);
    curK = 1;
  
    flush();
    return canvas;
  };
})();
return astro_botanist_iso;
},
function(){
const cyborg_scout_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [20,18,28],
    [92,18,28],
    [36,38,50],
    [68,72,88],
    [108,114,136],
    [234,194,166],
    [44,44,58],
    [124,134,158],
    [184,194,218],
    [236,42,58],
    [255,148,154],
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

    const eyeFlash = (t % 24) < 5;
    const fist = Math.sin(ph * 2) > 0.2;
    // Heavy dark boots & legs
    box(-6.6,-3.5,-23, -1.2,3.5,-18.5, 4, 3, 3);
    box(1.2,-3.5,-23, 6.6,3.5,-18.5, 4, 3, 3);
    // Sweeping dark-gray high-collar scout trench coat!
    for (let z = -19; z <= 9; z += 0.7) {
      const q = (9 - z) / 28;
      const hx = 7.2 + q * 3.8, hy = 5.6 + q * 2.6;
      box(-hx, -hy, z, hx, hy, z + 0.8, 5,
        (x,y)=> Math.abs(x) < 1.1 ? 3 : (x < -2 ? 5 : 4),
        (x,y)=> y < -2 ? 3 : 4);
    }
    // High dramatic coat collar wrapping lower chin
    box(-8.2,-6.5,7.5, 8.2,6.5,12.2, 5, 4, 3);
    // Left arm in coat sleeve
    seg3D(-8.5, 0, 5, -9.5, 3, -5, 2.6, 2.2, ()=> 4);
    // Right silver cybernetic prosthetic arm clenching/opening!
    seg3D(8.5, 1, 5, 12.2, 4.5, -1.5, 2.8, 2.5, (q,lt)=> lt>0.2?9:8);
    ellip(13, 5.5, fist ? -2.8 : -2.2, fist ? 2.6 : 3.2, 2.6, 2.6, (ox,oy,oz,lt)=> lt>0.3?9:8);
    if (!fist) { p3(16.2, 6.2, -1.5, 9, 0.8); p3(15.5, 7.6, -2.5, 9, 0.8); }
    // Calm chibi head with dark hair
    ellip(0, 0, 18.2, 9.2, 8.8, 8.6, (px,py,pz,lt)=> {
      if (py > 4.2 && pz < 2.2 && pz > -5.5 && Math.abs(px) < 6.5) return 6;
      return lt > 0.3 ? 4 : 7;
    });
    // Left natural dark eye
    p3(-2.6, 8.7, 17.6, 1, 1.0);
    // Right vivid glowing red optical cyber-eye flashing with crimson focus glint!
    curK = 2;
    ellip(3.0, 8.6, 17.8, 2.1, 1.4, 2.0, ()=> 10, 1.1);
    if (eyeFlash) {
      p3(3.0, 9.5, 17.8, 11, 1.5);
      p3(5.6, 9.2, 17.8, 10, 1.5); p3(0.4, 9.2, 17.8, 10, 1.5);
      p3(3.0, 9.2, 20.6, 10, 1.5); p3(3.0, 9.2, 15.0, 10, 1.5);
    }
    curK = 1;
  
    flush();
    return canvas;
  };
})();
return cyborg_scout_iso;
},
function(){
const exo_geologist_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [22,20,30],
    [18,56,98],
    [162,114,22],
    [234,182,36],
    [255,224,96],
    [36,40,56],
    [244,198,166],
    [114,124,150],
    [168,228,252],
    [48,198,248],
    [158,244,255],
    [255,255,255]
  ];
  const PAL32 = PAL.map(p => (255 << 24 | p[2] << 16 | p[1] << 8 | p[0]) >>> 0);
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const MIN = 2, MAX = S - 3;
  let OX = 39, OY = 41;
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

    const tilt = Math.sin(ph * 2) * 0.25;
    const beamOn = (t % 24) < 15;
    // Chunky black sturdy boots & bright yellow hazard suit legs
    box(-6.8,-3.8,-23, -1.2,3.8,-18.5, 6, 6, 6);
    box(1.2,-3.8,-23, 6.8,3.8,-18.5, 6, 6, 6);
    seg3D(-3.8, 0, -18.5, -3.8, 0, -8, 3.2, 3.4, (q,lt)=> lt>0.2?5:4);
    seg3D(3.8, 0, -18.5, 3.8, 0, -8, 3.2, 3.4, (q,lt)=> lt>0.2?4:3);
    // Chunky bright yellow hazard env-suit torso & black harness straps
    box(-7.8,-6.0,-8, 7.8,6.0,9, 5, (x,y,z)=> {
      if (Math.abs(x + 3.2) < 1.1 || Math.abs(x - 3.2) < 1.1 || Math.abs(z + 4.5) < 1.1) return 6;
      return x < -2 ? 5 : 4;
    }, (x,y,z)=> Math.abs(z + 4.5) < 1.1 ? 6 : 3);
    // Left arm & thick shoulder
    seg3D(-8.8, 0, 5, -9.8, 3, -4, 2.8, 2.4, (q,lt)=> q>0.75?6:4);
    // Right arm holding blue scanner wand forward (+x / +y)!
    const sx0 = 8.5, sy0 = 2.0, sz0 = 4.0;
    const sx1 = 15.5, sy1 = 6.5, sz1 = 1.5 - tilt * 6.0;
    seg3D(sx0, sy0, sz0, 12, 4.5, 2, 2.8, 2.4, (q,lt)=> q>0.75?6:4);
    seg3D(12, 4.5, 2, sx1, sy1, sz1, 1.5, 1.6, ()=> 8, 0.4);
    curK = 2;
    ellip(sx1 + 0.8, sy1 + 0.5, sz1, 2.0, 2.0, 2.0, ()=> 11, 0.8);
    // Fan-shaped glowing cyan survey scan beam sweeping outward!
    if (beamOn) {
      const len = 13;
      for (let s = 1.5; s <= len; s += 0.9) {
        const sp = s * 0.48;
        for (let w = -sp; w <= sp; w += 1.2) {
          if (dither(s, w, t)) {
            p3(sx1 + s * 0.85, sy1 + s * 0.55 + w * 0.25, sz1 - s * 0.2 + w * 0.75, s < 5 ? 11 : 10, 0.4);
          }
        }
      }
    }
    curK = 1;
    // Round clear glass helmet showing determined face inside!
    ellip(0, 0, 17.5, 8.6, 8.2, 8.2, (px,py,pz,lt)=> {
      if (py > 3.5 && pz < 2.2 && pz > -5.5 && Math.abs(px) < 6.4) return 7;
      return 4;
    });
    p3(-2.4, 8.2, 17.0, 1, 1.0); p3(2.4, 8.2, 17.0, 1, 1.0);
    // Yellow helmet rim & clear bubble specular arc
    for (let a = 0; a < Math.PI * 2; a += 0.12) {
      const rx = Math.cos(a) * 10.6, rz = 17.5 + Math.sin(a) * 10.2;
      p3(rx, -0.5, rz, (rx < 0 && rz > 18) ? 12 : 9, -0.4);
    }
    // Neck collar ring
    cylZ(0, 0, 8.0, 10.2, 7.6, 7.8, (a,q,lt)=> lt>0.2?8:6, 5, 0.5);
  
    flush();
    return canvas;
  };
})();
return exo_geologist_iso;
}
]);
