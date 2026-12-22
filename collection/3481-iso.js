window.pixelBatch("3481-iso",[
function(){
const plasma_arc_burst_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [28,18,52],
    [18,46,92],
    [148,44,184],
    [234,82,196],
    [255,172,232],
    [36,124,194],
    [58,204,252],
    [158,246,255],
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

  function hsh(n) { const v = Math.sin(n * 127.1 + 311.7) * 43758.5; return v - Math.floor(v); }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    clr();
    curK = 1;

    const step = Math.floor(t / 2);
    curK = 2;
    // 6 snapping jagged 3D plasma lightning arcs radiating outward!
    for (let bi = 0; bi < 6; bi++) {
      const baseA = (bi / 6) * Math.PI * 2 + (hsh(step * 7 + bi) - 0.5) * 0.45;
      const elev = (bi % 2 === 0 ? 0.35 : -0.35) + (hsh(step * 11 + bi) - 0.5) * 0.5;
      const isPink = (bi & 1) === 0;
      const cEdge = isPink ? 3 : 6, cMid = isPink ? 4 : 7, cCore = isPink ? 5 : 8;
      let px = 0, py = 0, pz = 0;
      for (let s = 1; s <= 5; s++) {
        const r = s * 4.8;
        const jitA = (hsh(step * 31 + bi * 13 + s * 5) - 0.5) * 0.55;
        const jitZ = (hsh(step * 19 + bi * 17 + s * 7) - 0.5) * 6.5;
        const nx = Math.cos(baseA + jitA) * r;
        const ny = Math.sin(baseA + jitA) * r * 0.72;
        const nz = elev * r + jitZ;
        line3D(px, py, pz, nx, ny, nz, s === 1 ? 9 : cCore, 0.7);
        line3D(px, py, pz + 0.9, nx, ny, nz + 0.9, cMid, 0.4);
        line3D(px, py, pz - 0.9, nx, ny, nz - 0.9, cEdge, 0.4);
        // Occasional short branch spark
        if (s === 3) {
          const bx = nx + (hsh(step + bi * 3) - 0.5) * 8;
          const by = ny + (hsh(step + bi * 5) - 0.5) * 6;
          const bz = nz + (hsh(step + bi * 9) - 0.5) * 8;
          line3D(nx, ny, nz, bx, by, bz, cMid, 0.5);
        }
        px = nx; py = ny; pz = nz;
      }
      p3(px, py, pz, 9, 1.2);
    }
    // Center glowing violet-white plasma core sphere
    ellip(0, 0, 0, 7.6, 7.6, 7.6, (ox,oy,oz,lt,n)=> {
      const nv = (n[0] + n[1] + n[2]) / 1.732;
      if (nv > 0.78) return 9;
      if (nv > 0.56) return 5;
      if (nv > 0.30) return 4;
      return 3;
    }, 1.0);
  
    flush();
    return canvas;
  };
})();
return plasma_arc_burst_iso;
},
function(){
const holo_glitch_wave_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [22,22,52],
    [68,24,78],
    [28,118,178],
    [54,204,252],
    [162,246,255],
    [158,34,114],
    [238,76,174],
    [255,168,224],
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

  const bands = [
    { z: 18, w: 17, h: 3.6, dir:  1, ph: 0.2 },
    { z:  9, w: 21, h: 3.8, dir: -1, ph: 1.4 },
    { z:  0, w: 19, h: 4.0, dir:  1, ph: 2.7 },
    { z: -9, w: 22, h: 3.8, dir: -1, ph: 3.9 },
    { z:-18, w: 16, h: 3.6, dir:  1, ph: 5.1 }
  ];
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    clr();
    curK = 1;

    const snap = ((t + 10) % 24) < 2; // brief snap pulse (split bands show crisply at f=0!)
    curK = 2;
    for (let i = 0; i < bands.length; i++) {
      const b = bands[i];
      const off = snap ? 0 : Math.round(Math.sin(t * 0.95 + b.ph) * 5.2 + Math.cos(t * 2.1 + i) * 2.0) * b.dir;
      // Rear magenta chromatic split slab shifted along iso +x / -y
      box(-b.w + off - 3, -3.5, b.z - b.h * 0.45, b.w + off - 3, -0.5, b.z + b.h * 0.45,
        8, (x,y,z)=> (snap ? 9 : dither(x, z, i) ? 7 : 6), 6, -0.2);
      // Front cyan main scanline holographic slab shifted opposite!
      box(-b.w - off * 0.6, 0.5, b.z - b.h * 0.45, b.w - off * 0.6, 3.5, b.z + b.h * 0.45,
        (x,y)=> snap ? 9 : 5,
        (x,y,z)=> {
          if (snap) return 9;
          // Torn pixel notch
          const notch = ((Math.floor((x + t * 3 + i * 7)) % 15) === 0);
          if (notch) return 0;
          return (Math.round(z) % 2 === 0) ? 5 : 4;
        },
        3, 0.4);
      // White sharp digital slice line
      if (!snap && (t + i * 5) % 6 < 3) {
        for (let x = -b.w * 0.7; x <= b.w * 0.7; x += 0.9) p3(x + off, 3.9, b.z, 9, 1.0);
      }
    }
    // Floating stray glitch voxel bits
    if (!snap) {
      for (let k = 0; k < 5; k++) {
        const gx = Math.sin(t * 1.4 + k * 2.1) * 22;
        const gz = -18 + k * 9;
        box(gx-1.2, 2, gz-1.2, gx+1.2, 4, gz+1.2, (k&1)?8:5, (k&1)?7:4, 3, 1.2);
      }
    }
  
    flush();
    return canvas;
  };
})();
return holo_glitch_wave_iso;
},
function(){
const ion_thruster_plume_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [24,22,58],
    [44,32,96],
    [78,54,186],
    [54,132,238],
    [78,214,255],
    [184,244,255],
    [255,255,255]
  ];
  const PAL32 = PAL.map(p => (255 << 24 | p[2] << 16 | p[1] << 8 | p[0]) >>> 0);
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const MIN = 2, MAX = S - 3;
  let OX = 42, OY = 40;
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

    const pulse = Math.sin(t * 1.45);
    const len = 46 + pulse * 3.0;
    const xStart = -23;
    curK = 2;
    // Translucent supersonic blue-violet exhaust cone expanding & tapering along +x!
    for (let s = 0; s <= len; s += 0.7) {
      const u = s / len; // 0 nozzle -> 1 tail tip
      const x = xStart + s;
      const rad = 11.5 * Math.sin(Math.pow(u, 0.55) * Math.PI * 0.96) + 1.2 * (1 - u);
      const steps = Math.max(10, Math.ceil(rad * 2.8));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa < -0.1) continue;
        // Fade/dither near tail tip
        if (u > 0.7 && dither(x, sa * rad, t)) continue;
        const c = u < 0.16 ? 7 : u < 0.36 ? 5 : u < 0.65 ? 4 : (dither(s, i, t) ? 3 : 2);
        p3(x, ca * rad, sa * rad, c, 0);
      }
    }
    // Three vivid cyan/white Mach shock-diamond rings rippling left -> right inside cone!
    for (let d = 0; d < 3; d++) {
      const u = ((t * 0.04 + d * 0.33) % 1);
      const dx = xStart + 4 + u * (len - 9);
      const dr = (1 - u * 0.55) * 6.5;
      for (let a = 0; a < Math.PI * 2; a += 0.18) {
        p3(dx, Math.cos(a) * dr, Math.sin(a) * dr, u < 0.45 ? 6 : 5, 0.7);
      }
      ellip(dx, 0, 0, 2.2, dr * 0.45, dr * 0.45, ()=> u < 0.35 ? 7 : 6, 0.9);
    }
    // Blazing white-hot ignition core at back-left nozzle mouth!
    ellip(xStart, 0, 0, 4.2, 5.2, 5.2, (ox,oy,oz)=> Math.hypot(ox,oy,oz)<3.2?7:6, 1.2);
    // Faint exhaust spark flecks trailing right
    for (let k = 0; k < 5; k++) {
      const su = ((t + k * 7) % 24) / 24;
      p3(xStart + 16 + su * 28, Math.sin(k * 2.3) * 5, Math.cos(k * 1.9) * 5, k & 1 ? 6 : 5, 1.3);
    }
  
    flush();
    return canvas;
  };
})();
return ion_thruster_plume_iso;
},
function(){
const hyperdrive_rings_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [20,30,68],
    [28,58,112],
    [44,114,204],
    [58,194,250],
    [158,242,255],
    [228,252,255],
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

    curK = 2;
    // Radial hyperdrive speed streaks bursting outward in 3D space!
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * Math.PI * 2 + 0.15;
      const u = ((t * 0.08 + i * 0.17) % 1);
      const r0 = 5 + u * 13, r1 = r0 + 5 + u * 5;
      const cy = Math.cos(ang), cz = Math.sin(ang);
      line3D(-10 + u * 14, cy * r0, cz * r0, -4 + u * 14, cy * r1, cz * r1, u > 0.55 ? 6 : 4, -0.5);
    }
    // Concentric expanding 3D warp-drive rings flying back (-x) -> front (+x)!
    for (let ri = 0; ri < 4; ri++) {
      const u = ((t / 24 + ri * 0.25) % 1); // 0 deep small -> 1 near big
      const rx = -14 + u * 28;
      const R = 5.5 + u * 18.5;
      const thick = 0.8 + u * 1.2;
      const c = u < 0.25 ? 6 : u < 0.55 ? 5 : u < 0.82 ? 4 : 3;
      const steps = Math.max(24, Math.ceil(R * 3.8));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        if (u > 0.85 && (i % 5 === 0)) continue;
        const py = Math.cos(a) * R, pz = Math.sin(a) * R;
        p3(rx, py, pz, (Math.sin(a * 4 + ph) > 0.6) ? 7 : c, u * 2.0);
        if (thick > 1.2) p3(rx, py * 0.93, pz * 0.93, c, u * 2.0);
      }
    }
    // Blazing central vanishing point star deep inside
    ellip(-10, 0, 0, 3.6, 3.6, 3.6, ()=> 7, 1.0);
    for (let k = 1; k <= 5; k++) {
      p3(-10, k, 0, k < 3 ? 7 : 5, 1.0); p3(-10, -k, 0, k < 3 ? 7 : 5, 1.0);
      p3(-10, 0, k, k < 3 ? 7 : 5, 1.0); p3(-10, 0, -k, k < 3 ? 7 : 5, 1.0);
    }
  
    flush();
    return canvas;
  };
})();
return hyperdrive_rings_iso;
},
function(){
const emp_pulse_dome_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [18,38,82],
    [24,62,118],
    [36,118,194],
    [58,204,252],
    [148,244,255],
    [224,252,255],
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

    const u = ((t + 16) % 48) / 48; // starts mid-large for dramatic f=0!
    const R = 7.0 + u * 13.0;
    const fade = u > 0.72;
    curK = 2;
    // Grounded elliptical shockwave base ring
    discZ(0, 0, -8, Math.max(0, R - 2.8), R + 0.4, (dx,dy,r,a)=> {
      if (fade && dither(dx, dy, t)) return 0;
      return r > R - 1.1 ? 6 : 4;
    }, 0.2);
    // Expanding translucent hemispherical electric dome!
    ellip(0, 0, -8, R, R, R * 0.92, (ox,oy,oz,lt)=> {
      if (oz < 0) return 0;
      const d = Math.hypot(ox / R, oy / R, oz / (R * 0.92));
      // Shell rim & subtle grid curvature
      const rim = Math.hypot(ox, oy) / R;
      if (fade && dither(ox, oz, t)) return 0;
      if (oz < 1.8) return 6;
      if (Math.abs(oz - Math.round(oz / 5) * 5) < 0.7 && dither(ox, oy)) return 5;
      if (lt > 0.62) return dither(ox, oz) ? 6 : 5;
      if (dither(ox, oz)) return rim > 0.72 ? 4 : 3;
      return 0;
    }, 0.0);
    // Crawling jagged white electric sparks across dome surface!
    for (let s = 0; s < 5; s++) {
      const a0 = s * 1.25 + ph * 2.0;
      for (let k = 0; k < 5; k++) {
        const el = 0.2 + k * 0.22;
        const a = a0 + Math.sin(t * 0.8 + s + k * 1.7) * 0.28;
        const px = Math.cos(a) * Math.cos(el) * (R + 0.4);
        const py = Math.sin(a) * Math.cos(el) * (R + 0.4);
        const pz = -8 + Math.sin(el) * R * 0.92;
        p3(px, py, pz, k === 2 ? 7 : 6, 1.0);
        if (k < 4) p3(px * 0.96, py * 0.96, pz + 0.8, 5, 1.0);
      }
    }
    // Central EMP ignition core
    ellip(0, 0, -6.5, 4.2, 4.2, 3.8, (ox,oy,oz)=> Math.hypot(ox,oy,oz)<2.4?7:5, 0.8);
    // Outer popping spark dots
    for (let i = 0; i < 6; i++) {
      const sa = i * 1.05 + t * 0.1;
      const sr = R + 2.8;
      p3(Math.cos(sa) * sr, Math.sin(sa) * sr, -7 + (i % 3) * 5, 6, 1.2);
    }
  
    flush();
    return canvas;
  };
})();
return emp_pulse_dome_iso;
},
function(){
const cyber_data_stream_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [18,46,74],
    [24,78,64],
    [36,124,188],
    [58,214,252],
    [162,248,255],
    [44,158,76],
    [104,238,112],
    [208,255,176],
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

    curK = 2;
    // Luminous swirl origin ring at bottom
    discZ(0, 0, -21, 7.5, 11.2, (dx,dy,r,a)=> Math.sin(a * 4 + ph * 2) > 0 ? 5 : 4, -0.3);
    // Twin rising translucent spiral energy ribbons (double helix updraft!)
    for (let h = 0; h < 2; h++) {
      const green = h === 1;
      for (let i = 0; i <= 60; i++) {
        const u = i / 60;
        const a = u * Math.PI * 3.0 - ph * 2 + h * Math.PI;
        const r = 10.5 * Math.sin(u * Math.PI * 0.82) + 2.2;
        const x = Math.cos(a) * r, y = Math.sin(a) * r, z = -20 + u * 42;
        const c = green ? (u > 0.7 ? 8 : u > 0.35 ? 7 : 6) : (u > 0.7 ? 5 : u > 0.35 ? 4 : 3);
        p3(x, y, z, c, 0.2);
        p3(x, y, z + 1.1, green ? 8 : 5, 0.2);
      }
    }
    // Continuous stream of rising crisp 3D square voxel data cubes!
    for (let i = 0; i < 10; i++) {
      const u = ((t / 48 + i * 0.1) % 1);
      const a = u * Math.PI * 3.0 + i * 1.9 - ph * 2;
      const r = 11.5 * Math.sin(u * Math.PI * 0.85) + 1.8;
      const cx = Math.cos(a) * r, cy = Math.sin(a) * r, cz = -20 + u * 42;
      const sz = u > 0.85 ? 1.5 : 2.3;
      const green = (i & 1) === 1;
      box(cx-sz, cy-sz, cz-sz, cx+sz, cy+sz, cz+sz,
        9, green ? 8 : 5, green ? 7 : 4, 0.8);
      // Glowing vertical data streak tail beneath cube
      line3D(cx, cy, cz - sz - 0.5, cx, cy, cz - sz - 4.5, green ? 7 : 4, 0.4);
    }
    // Top dissipating sparkle bits
    for (let k = 0; k < 4; k++) {
      const su = ((t + k * 6) % 24) / 24;
      p3(Math.cos(k * 1.6 + ph) * 8, Math.sin(k * 1.6 + ph) * 6, 18 + su * 7, k & 1 ? 8 : 9, 1.2);
    }
  
    flush();
    return canvas;
  };
})();
return cyber_data_stream_iso;
},
function(){
const quantum_orbit_link_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [22,20,54],
    [54,22,68],
    [36,108,188],
    [58,202,252],
    [162,246,255],
    [162,38,118],
    [242,84,182],
    [255,176,228],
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

    const orbR = 17.5;
    const ax = Math.cos(ph) * orbR, ay = Math.sin(ph) * orbR * 0.48, az = Math.sin(ph) * 4.5;
    const bx = -ax, by = -ay, bz = -az;
    curK = 2;
    // Intertwining twin sine-wave quantum entanglement ribbons between the two orbs!
    for (let w = 0; w < 2; w++) {
      const pink = w === 1;
      for (let i = 0; i <= 38; i++) {
        const u = i / 38;
        const px = ax + (bx - ax) * u;
        const py = ay + (by - ay) * u;
        const wave = Math.sin(u * Math.PI * 2 + ph * 2 + w * Math.PI) * 5.2;
        const pz = az + (bz - az) * u + wave;
        const c = (Math.abs(wave) < 1.1) ? 9 : pink ? (wave > 0 ? 8 : 7) : (wave > 0 ? 5 : 4);
        p3(px, py, pz, c, 0.3);
        p3(px, py + 0.8, pz + 0.7, pink ? 7 : 4, 0.3);
      }
    }
    // Orbit halos around each quantum orb
    discZ(ax, ay, az, 8.2, 9.6, ()=> 4, -0.2);
    discZ(bx, by, bz, 8.2, 9.6, ()=> 7, -0.2);
    // Cyan Quantum Orb
    ellip(ax, ay, az, 7.2, 7.2, 7.2, (ox,oy,oz,lt,n)=> {
      const nv = (n[0] + n[1] + n[2]) / 1.732;
      return nv > 0.78 ? 9 : nv > 0.56 ? 5 : nv > 0.30 ? 4 : 3;
    }, 0.7);
    // Magenta Quantum Orb
    ellip(bx, by, bz, 7.2, 7.2, 7.2, (ox,oy,oz,lt,n)=> {
      const nv = (n[0] + n[1] + n[2]) / 1.732;
      return nv > 0.78 ? 9 : nv > 0.56 ? 8 : nv > 0.30 ? 7 : 6;
    }, 0.7);
    // Central white entanglement intersection flash!
    ellip(0, 0, 0, 2.2 + Math.abs(Math.sin(ph * 4)) * 1.4, 2.2, 2.2, ()=> 9, 1.3);
  
    flush();
    return canvas;
  };
})();
return quantum_orbit_link_iso;
},
function(){
const hex_forcefield_hit_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [18,44,86],
    [26,78,136],
    [36,112,184],
    [54,196,248],
    [148,242,255],
    [224,252,255],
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

    const wave = (t % 24) / 24; // 0 impact center -> 1 outer rim
    const waveR = wave * 24;
    curK = 2;
    // Curved 3D isometric hexagonal honeycomb forcefield shield wall (facing down-left +y)!
    const R = 27.5;
    for (let x = -R; x <= R; x += 0.55) {
      for (let z = -R; z <= R; z += 0.55) {
        const r = Math.hypot(x, z);
        if (r > R) continue;
        // Slight outward dome bulge toward viewer (+y)
        const domeY = Math.sqrt(Math.max(0, 1 - (r / R) * (r / R))) * 9.5;
        // Hexagonal honeycomb lattice approximation
        const hx = x * 0.21, hz = z * 0.24;
        const row = Math.floor(hz);
        const fx = Math.abs((hx + (row & 1) * 0.5) - Math.round(hx + (row & 1) * 0.5));
        const fz = Math.abs(hz - Math.round(hz));
        const hexDist = Math.max(fx * 1.2 + fz * 0.6, fx * 2.0);
        const onEdge = hexDist > 0.42;
        const cellDist = Math.hypot(x, z);
        const onWave = Math.abs(cellDist - waveR) < 3.6;
        let c = 0;
        if (r > R - 1.5) c = 5;
        else if (cellDist < 3.5 && wave < 0.35) c = 7;
        else if (onEdge) c = onWave ? 7 : 4;
        else if (onWave) c = (Math.abs(cellDist - waveR) < 1.8) ? 6 : 5;
        else if (dither(x, z)) c = r > R * 0.65 ? 3 : 2;
        if (c) p3(x, domeY, z, c, 0.2);
      }
    }
    // Crisp central impact flash cross
    if (wave < 0.5) {
      const fr = Math.round((1 - wave * 2) * 7);
      for (let k = -fr; k <= fr; k++) { p3(k, 10.2, 0, Math.abs(k)<2?7:6, 1.2); p3(0, 10.2, k, Math.abs(k)<2?7:6, 1.2); }
    }
  
    flush();
    return canvas;
  };
})();
return hex_forcefield_hit_iso;
},
function(){
const plasma_fuel_cell_iso = (() => {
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
    [64,20,76],
    [44,48,66],
    [98,108,136],
    [162,174,202],
    [222,232,248],
    [136,24,114],
    [218,58,186],
    [255,134,228],
    [255,222,248],
    [24,108,58],
    [68,238,118],
    [184,236,252],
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

    const ledOn = (t % 16) < 9;
    // Heavy silver bottom metal end-cap
    cylZ(0, 0, -22, -16.5, 13.5, 13.5, (a,q,lt)=> q<0.2?3:(lt>0.4?6:lt>0?5:4), 5);
    // Back inner curved glass wall ONLY so magenta plasma shows vividly!
    for (let z = -16.5; z <= 16.5; z += 0.6) {
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa >= 0.05) continue;
        p3(ca * 10.2, sa * 10.2, z, 2, -1.0);
      }
    }
    // Bubbling vivid magenta-purple plasma liquid filling interior cylinder!
    curK = 2;
    cylZ(0, 0, -16.0, 15.8, 9.2, 9.2, (a,q,lt,z)=> {
      const wave = Math.sin(a * 3 + ph * 2) * 0.14;
      const band = Math.sin(z * 0.28 - ph * 2 + wave * 6);
      if (band > 0.65) return 10;
      if (band > 0.05) return 9;
      return lt > 0.1 ? 8 : 7;
    }, 9, 0.2);
    // Rising plasma bubbles inside liquid
    for (let b = 0; b < 5; b++) {
      const bu = ((t / 24 + b * 0.2) % 1);
      const ba = b * 1.4 + 0.5;
      p3(Math.cos(ba) * 6.8, Math.sin(ba) * 6.8, -14 + bu * 28, 10, 0.9);
      p3(Math.cos(ba) * 6.8, Math.sin(ba) * 6.8, -13 + bu * 28, 14, 0.9);
    }
    curK = 1;
    // Glass cylinder crisp specular vertical sheen streaks
    for (let z = -15.5; z <= 15.5; z += 0.8) {
      p3(-7.4, 7.0, z, (z % 6 < 3) ? 14 : 13, 1.2);
      p3(-6.0, 8.2, z, 13, 1.2);
    }
    // Protective outer silver vertical cage ribs (4 corner bars)
    for (const [sx, sy] of [[-12.2, 3.2],[12.2, -3.2],[3.2, 12.2],[-3.2, -12.2]]) {
      box(sx-1.5, sy-1.5, -17, sx+1.5, sy+1.5, 17, 6, 5, 4, 1.5);
    }
    // Horizontal silver clamp rings around front half
    for (const rz of [-6, 6]) {
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa < -0.1) continue;
        p3(ca * 11.4, sa * 11.4, rz, ca < sa ? 6 : 4, 1.6);
        p3(ca * 11.4, sa * 11.4, rz + 1.0, ca < sa ? 5 : 3, 1.6);
      }
    }
    // Heavy silver top end-cap
    cylZ(0, 0, 16.5, 22, 13.5, 12.8, (a,q,lt)=> q>0.8?6:(lt>0.4?6:lt>0?5:4), (dx,dy,r)=> r<0.45?4:(r<0.85?6:5), 1.8);
    // Blinking green status LEDs on both ends
    curK = 2;
    ellip(-4, 13.2, -19.2, 2.0, 1.5, 1.6, ()=> ledOn ? 12 : 11, 2.0);
    ellip(-4, 13.2, 19.2, 2.0, 1.5, 1.6, ()=> ledOn ? 12 : 11, 2.0);
    curK = 1;
  
    flush();
    return canvas;
  };
})();
return plasma_fuel_cell_iso;
},
function(){
const carbon_fiber_sheet_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [20,18,30],
    [68,74,92],
    [28,30,40],
    [44,48,62],
    [68,74,94],
    [114,122,148],
    [184,196,220],
    [244,248,255]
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

    const sheenPos = -30 + (((t + 24) % 48) / 48) * 60; // glossy diagonal sheen gliding corner-to-corner!
    // Sleek beveled matte-black rounded-rectangle carbon composite plate (no background!)
    box(-18,-13,-4.2, 18,13,2.2,
      (x,y)=> {
        const rx = Math.max(0, Math.abs(x) - 13.5), ry = Math.max(0, Math.abs(y) - 8.5);
        if (Math.hypot(rx, ry) > 4.6) return 0;
        if (Math.hypot(rx, ry) > 3.6 || Math.abs(x) > 17 || Math.abs(y) > 12) return (x < 0 || y > 0) ? 6 : 4;
        const dSheen = Math.abs((x + y * 0.85) - sheenPos);
        const u = Math.floor(x * 0.65), v = Math.floor(y * 0.65);
        const twill = ((u + v) & 3) < 2;
        if (dSheen < 1.9) return twill ? 8 : 7;
        if (dSheen < 4.5) return twill ? 7 : 6;
        if (dSheen < 7.0) return twill ? 6 : 5;
        return twill ? 5 : 4;
      },
      (x,y,z)=> {
        const rx = Math.max(0, Math.abs(x) - 13.5);
        if (rx > 4.2) return 0;
        return z > 0.6 ? 5 : z > -2.2 ? 4 : 3;
      },
      (x,y,z)=> {
        const ry = Math.max(0, Math.abs(y) - 8.5);
        if (ry > 4.2) return 0;
        return z > 0.6 ? 4 : 3;
      });
    for (const [rx, ry] of [[-13,-8.5],[13,-8.5],[-13,8.5],[13,8.5]]) p3(rx, ry, 2.4, 6, 0.5);
  
    flush();
    return canvas;
  };
})();
return carbon_fiber_sheet_iso;
}
]);
