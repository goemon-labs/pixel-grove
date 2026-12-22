window.pixelBatch("3471-iso",[
function(){
const mag_grapple_gauntlet_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [20,18,34],
    [18,56,98],
    [36,40,56],
    [78,84,106],
    [128,138,162],
    [188,198,220],
    [158,64,18],
    [234,116,32],
    [255,186,84],
    [26,104,162],
    [52,202,248],
    [148,244,255],
    [255,255,255]
  ];
  const PAL32 = PAL.map(p => (255 << 24 | p[2] << 16 | p[1] << 8 | p[0]) >>> 0);
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const MIN = 2, MAX = S - 3;
  let OX = 36, OY = 43;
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

    // Active mid-launch at f=0, shoot forward -> pause -> reel back
    const u = (t + 10) % 48;
    const ext = u < 14 ? u / 14 : u < 28 ? 1.0 : u < 40 ? 1.0 - (u - 28) / 12 : 0.08;
    const hookX = 7 + ext * 16.5;
    // Wrist collar (-x)
    cylAxis('x', -24, -19, 0, 0, 6.2, 6.8, (a,q,lt)=> q<0.2?3:(lt>0.4?6:lt>0?5:4), 4);
    // Main forearm dark-silver vambrace with vivid orange trim stripe
    box(-19,-6.2,-5.6, -1,6.2,5.6,
      (x,y)=> (x > -10 && x < -6) ? 8 : 6,
      (x,y,z)=> (x > -10 && x < -6) ? (z > 2 ? 9 : 8) : (z > 3 ? 6 : 5),
      (x,y,z)=> (x > -10 && x < -6) ? 7 : 4);
    // Orange side guard plate
    box(-15, 6.0, -3.2, -3, 7.6, 2.8, 9, 8, 7);
    // Heavy clenched armored fist (-x->+x)
    box(-1,-6.0,-5.4, 7.5,6.0,4.8, 6, (x,y,z)=> (Math.round(x)%3===0&&z<1)?3:5, 4);
    // Armored knuckle ridges & tucked thumb
    box(5.5,-5.8,-1.5, 8.2,5.8,3.6, 6, 5, 4);
    box(1.5,5.2,-4.0, 6.5,7.6,-0.5, 6, 5, 4);
    // Mounted magnetic winch spool/reel on top of gauntlet
    box(-15,-4.6,5.6, -6,4.6,10.2, 6, 5, 4);
    cylAxis('y', -5.6, 5.6, -10.5, 10.6, 4.4, 4.4, (a,q,lt)=> {
      const sp = Math.sin(a * 4 + ext * 12) > 0.35;
      return sp ? 8 : (lt > 0.3 ? 6 : 4);
    }, 5);
    // Glowing blue magnetic cable shooting out!
    curK = 2;
    line3D(-6.2, 0, 10.6, hookX, 0, 1.5, (q)=> (Math.round(q*14+t)%2===0)?12:11, 0.8);
    if (ext > 0.25) line3D(-6.2, 0, 9.6, hookX, 0, 0.8, 10, 0.5);
    // Blue magnetic grapple claw hook at tip!
    box(hookX-1.5, -2.2, -0.5, hookX+2.0, 2.2, 3.8, 12, 11, 10, 0.9);
    // Curved magnetic claw prongs top/bottom/sides
    seg3D(hookX+1.5, 0, 3.2, hookX+5.5, 0, 6.8, 1.2, 0.7, (q)=> q>0.6?13:11, 1.0);
    seg3D(hookX+1.5, 0, 0.0, hookX+5.5, 0, -3.5, 1.2, 0.7, (q)=> q>0.6?13:11, 1.0);
    seg3D(hookX+1.5, 1.8, 1.6, hookX+5.2, 4.8, 1.6, 1.0, 0.6, ()=> 11, 1.0);
    seg3D(hookX+1.5, -1.8, 1.6, hookX+5.2, -4.8, 1.6, 1.0, 0.6, ()=> 11, 1.0);
    // Tip energy glint
    p3(hookX + 5.8, 0, 1.6, 13, 1.3);
    curK = 1;
  
    flush();
    return canvas;
  };
})();
return mag_grapple_gauntlet_iso;
},
function(){
const stealth_optic_cloak_iso = (() => {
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
    [18,54,96],
    [26,28,42],
    [54,58,76],
    [92,98,120],
    [136,144,168],
    [188,196,216],
    [22,82,138],
    [44,176,238],
    [124,234,255],
    [228,252,255],
    [255,255,255]
  ];
  const PAL32 = PAL.map(p => (255 << 24 | p[2] << 16 | p[1] << 8 | p[0]) >>> 0);
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const MIN = 2, MAX = S - 3;
  let OX = 40, OY = 42;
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

    const wave = (t % 34) / 34; // bottom->top optic camo sweep
    const sway = Math.sin(ph * 2) * 2.0;
    // Hollow 3D draped hooded cloak cone (no person inside!)
    for (let z = -22; z <= 12; z += 0.55) {
      const q = (12 - z) / 34; // 0 shoulders -> 1 lower hem
      const rx = 8.5 + q * 12.5;
      const ry = 6.8 + q * 9.5;
      const cx = sway * q * q;
      const steps = Math.max(24, Math.ceil(rx * 5.2));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const fold = Math.sin(a * 5 + q * 2.2) * (0.6 + q * 1.4);
        const hemZ = -22 + Math.sin(a * 6 + ph) * 1.8;
        if (z < hemZ) continue;
        // Slight front opening split
        if (sa > 0.7 && Math.abs(ca) < 0.24 && z < 8) continue;
        const x = cx + ca * (rx + fold * 0.45);
        const y = sa * (ry + fold * 0.45);
        // Optic hex grid transparency shimmer sweeping bottom -> top!
        const scanDist = Math.abs((1 - q) - wave);
        const inHexZone = q > 0.42 || scanDist < 0.14;
        const hexCell = Math.abs(Math.sin(a * 6.5) * Math.cos(z * 0.45));
        if (inHexZone && (scanDist < 0.14 || hexCell > 0.58)) {
          if (scanDist < 0.08) { p3(x, y, z, 11, 0.3, 2); continue; }
          if (q > 0.72 && hexCell > 0.75 && dither(x, z, t)) continue; // flickering invisibility gap!
          p3(x, y, z, hexCell > 0.78 ? 10 : 9, 0.2, 2);
          continue;
        }
        // Standard cloak fabric folds shaded top-left
        const lt = ca * LX + sa * LY + 0.15 + fold * 0.15;
        const c = (ca + sa < -0.15) ? 3 : (lt > 0.5 ? 6 : lt > 0.05 ? 5 : 4);
        p3(x, y, z, c, 0);
      }
    }
    // Silver shoulder clasp bar
    box(-4, 6.5, 9.2, 4, 8.6, 11.4, 7, 6, 5, 0.8);
    // Draped hollow hood rising at top (z = 12..27)
    for (let z = 12; z <= 27; z += 0.55) {
      const q = (z - 12) / 15;
      const rx = 8.8 * Math.cos(q * 1.15);
      const ry = 7.6 * Math.cos(q * 1.15);
      const cx = -q * 3.0;
      for (let i = 0; i < 42; i++) {
        const a = (i / 42) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        // Open dark hollow hood cavity facing down-left (+y)
        if (sa > 0.45 && Math.abs(ca) < 0.65 && q < 0.75) continue;
        const lt = ca * LX + sa * LY + 0.25;
        const c = lt > 0.45 ? 6 : lt > 0.0 ? 5 : 4;
        p3(cx + ca * rx, sa * ry, z, c, 0.2);
      }
    }
    // Dark inner hood shadow dome
    ellip(-1.5, 1.5, 17, 5.2, 4.4, 5.4, ()=> 3, -0.4);
    // Tiny floating optic sparkle motes rising from camo hem
    curK = 2;
    for (let i = 0; i < 5; i++) {
      const su = ((t + i * 10) % 24) / 24;
      const sa = i * 1.25 + 0.4;
      p3(Math.cos(sa) * 16 + sway, Math.sin(sa) * 12, -18 + su * 20, su < 0.4 ? 11 : 10, 0.9);
    }
    curK = 1;
  
    flush();
    return canvas;
  };
})();
return stealth_optic_cloak_iso;
},
function(){
const glowing_nebula_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [28,16,52],
    [42,22,82],
    [68,28,118],
    [124,48,184],
    [168,52,158],
    [234,98,196],
    [255,176,232],
    [36,112,174],
    [62,198,244],
    [158,244,255],
    [255,252,255]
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

  const lobes = [
    [-18,  4, 14, 17.0, 15.0, 1.2],
    [  7, -7, 16, 18.5, 15.5, 2.4],
    [ 18,  6, -3, 17.5, 15.0, 3.6],
    [ -6, 11, -15, 18.0, 14.5, 4.8],
    [-17, -4, -10, 15.5, 13.5, 0.5],
    [  0,  0,  0, 20.5, 17.5, 1.8]
  ];
  const stars = [
    [-13, 10, 11, 0], [10, 8, 15, 12], [17, 4, -4, 24], [-6, 15, -10, 36], [1, 12, 3, 18]
  ];
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    clr();
    curK = 1;

    curK = 2;
    // Unified seamless 3D volumetric gas cloud density field (no seams or background box!)
    for (let sy = 7; sy <= 72; sy++) {
      const z = 40 - sy;
      for (let sx = 7; sx <= 72; sx++) {
        const x = sx - 40;
        let d = 0;
        for (let i = 0; i < lobes.length; i++) {
          const l = lobes[i];
          const lx = (l[0] - l[1]) * 0.72 + Math.sin(ph + l[5]) * 2.5;
          const lz = l[2] - (l[0] + l[1]) * 0.35 + Math.cos(ph + l[5]) * 2.0;
          const dist = Math.hypot((x - lx) / l[3], (z - lz) / l[4]);
          d += Math.max(0, 1.0 - dist * dist);
        }
        if (d < 0.24) continue;
        if (d < 0.38 && dither(sx, sy, t & 1)) continue;
        const swirl = Math.sin(x * 0.12 + Math.cos(z * 0.11 + ph) * 1.6) + Math.cos(z * 0.14 - ph);
        let c;
        if (d > 1.75 && swirl > 0.25) c = 10;
        else if (d > 1.35) c = swirl > 0.4 ? 10 : swirl > -0.25 ? 7 : 6;
        else if (d > 0.92) c = swirl > 0.65 ? 9 : swirl > 0.1 ? 6 : 5;
        else if (d > 0.56) c = swirl > 0.45 ? 8 : swirl > -0.1 ? 5 : 4;
        else c = swirl > 0.35 ? 3 : 2;
        setS(sx, sy, d * 10, c, 2);
      }
    }
    // Twinkling young white stars embedded inside nebula
    for (const [sx, sy, sz, off] of stars) {
      const cy = (t + off) % 24;
      const r = cy < 6 ? 3 : cy < 12 ? 2 : 1;
      const px = Math.round(OX + sx - sy), py = Math.round(OY + (sx + sy) * 0.5 - sz);
      setS(px, py, 99, 11, 2);
      for (let k = 1; k <= r; k++) {
        const sc = k === 1 ? 10 : 7;
        setS(px + k, py, 99, sc, 2); setS(px - k, py, 99, sc, 2);
        setS(px, py + k, 99, sc, 2); setS(px, py - k, 99, sc, 2);
      }
    }
  
    flush();
    return canvas;
  };
})();
return glowing_nebula_iso;
},
function(){
const pulsar_neutron_star_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [20,24,62],
    [28,52,108],
    [44,88,164],
    [58,162,238],
    [124,228,255],
    [214,248,255],
    [136,102,226],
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

    const tilt = 0.65 + Math.sin(ph * 2) * 0.24; // wobbling pulsar axis!
    const spin = Math.cos(ph * 4);
    const dx = Math.sin(tilt), dy = Math.sin(ph * 2) * 0.32, dz = Math.cos(tilt);
    curK = 2;
    // Back half of tilted 3D magnetic accretion ring
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      const rx = Math.cos(a) * 16.5, ry = Math.sin(a) * 16.5;
      if (rx + ry >= 0) continue;
      p3(rx, ry, rx * -0.25, (Math.sin(a * 3 + ph * 2) > 0) ? 7 : 3, -0.5);
      p3(rx * 0.88, ry * 0.88, rx * -0.22, 4, -0.5);
    }
    // Twin sharp diagonal relativistic polar light beams!
    for (const dir of [-1, 1]) {
      for (let s = 3.5; s <= 29; s += 0.55) {
        const q = (s - 3.5) / 25.5;
        const rad = 1.0 + q * 3.8;
        const bx = dir * dx * s, by = dir * dy * s, bz = dir * dz * s;
        const flicker = ((Math.round(s) + t) % 4 === 0);
        for (let w = -rad; w <= rad; w += 0.8) {
          const aw = Math.abs(w);
          const c = aw < rad * 0.3 ? (flicker ? 8 : 6) : aw < rad * 0.65 ? 5 : 4;
          if (q > 0.78 && aw > rad * 0.4 && dither(bx, bz + w, t)) continue;
          p3(bx - w * dz * 0.55, by, bz + w * dx * 0.55, c, 0.3);
        }
      }
    }
    // Dazzling compact blue-white high-density neutron star core
    ellip(0, 0, 0, 6.2, 6.2, 6.2, (ox,oy,oz,lt,n)=> {
      const nv = (n[0] + n[1] + n[2]) / 1.732;
      if (nv > 0.72) return 8;
      if (nv > 0.45) return 6;
      return spin > 0 ? 5 : 4;
    }, 0.8);
    // Front half of tilted magnetic accretion ring
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      const rx = Math.cos(a) * 16.5, ry = Math.sin(a) * 16.5;
      if (rx + ry < 0) continue;
      p3(rx, ry, rx * -0.25, (Math.sin(a * 4 + ph * 2) > 0) ? 5 : 7, 1.0);
      p3(rx * 0.90, ry * 0.90, rx * -0.22, 4, 1.0);
    }
    // Orbiting cosmic dust sparks
    for (let i = 0; i < 6; i++) {
      const a = ph + i * Math.PI / 3;
      const r = 19 + (i & 1) * 4;
      p3(Math.cos(a) * r, Math.sin(a) * r, Math.sin(a * 2) * 5, (i & 1) ? 6 : 7, 1.2);
    }
  
    flush();
    return canvas;
  };
})();
return pulsar_neutron_star_iso;
},
function(){
const binary_star_pair_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [24,20,48],
    [54,28,36],
    [48,112,208],
    [92,196,252],
    [184,238,255],
    [186,62,22],
    [244,126,34],
    [255,204,76],
    [255,244,196],
    [218,128,252],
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

    const orbR = 16.5;
    const ax = Math.cos(ph) * orbR, ay = Math.sin(ph) * orbR * 0.55, az = Math.sin(ph) * 4.5;
    const bx = -ax, by = -ay, bz = -az;
    curK = 2;
    // Faint dashed 3D elliptical orbital track
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      if (i % 2 === 0) p3(Math.cos(a) * orbR, Math.sin(a) * orbR * 0.55, Math.sin(a) * 4.5, 2, -2.0);
    }
    // Swaying plasma bridge stream connecting blue & orange stars!
    for (let i = 0; i <= 30; i++) {
      const u = i / 30;
      const px = ax + (bx - ax) * u;
      const py = ay + (by - ay) * u;
      const pz = az + (bz - az) * u + Math.sin(u * Math.PI * 2 + ph * 4) * 2.2;
      const c = u < 0.35 ? 4 : u < 0.52 ? 5 : u < 0.65 ? 10 : u < 0.8 ? 8 : 7;
      p3(px, py, pz, c, 0.2);
      p3(px, py, pz + 0.9, u < 0.5 ? 5 : 9, 0.2);
      if (i % 6 === 0) p3(px, py + 1.2, pz - 1.5, u < 0.5 ? 4 : 8, 0.4);
    }
    // Blue-white star
    ellip(ax, ay, az, 9.2, 9.2, 9.2, (ox,oy,oz,lt,n)=> {
      const nv = (n[0] + n[1] + n[2]) / 1.732;
      if (nv > 0.78) return 11;
      if (nv > 0.56) return 5;
      if (nv > 0.30) return 4;
      return 3;
    }, 0.6);
    // Warm orange star
    ellip(bx, by, bz, 8.2, 8.2, 8.2, (ox,oy,oz,lt,n)=> {
      const nv = (n[0] + n[1] + n[2]) / 1.732;
      if (nv > 0.78) return 11;
      if (nv > 0.56) return 9;
      if (nv > 0.30) return 8;
      return lt > 0 ? 7 : 6;
    }, 0.6);
    // Tiny plasma flares off each star
    for (let k = 0; k < 4; k++) {
      const fa = ph * 2 + k * 1.57;
      p3(ax + Math.cos(fa) * 11, ay + Math.sin(fa) * 8, az + Math.sin(fa) * 5, 5, 0.9);
      p3(bx + Math.cos(fa) * 10, by + Math.sin(fa) * 7, bz - Math.sin(fa) * 5, 8, 0.9);
    }
  
    flush();
    return canvas;
  };
})();
return binary_star_pair_iso;
},
function(){
const supernova_shell_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [28,22,48],
    [64,34,26],
    [36,104,174],
    [58,198,248],
    [158,244,255],
    [184,66,24],
    [244,134,38],
    [255,212,86],
    [148,74,218],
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

    const pulse = Math.sin(ph * 2);
    const R = 17.5 + pulse * 1.4;
    curK = 2;
    // Crisp lacy expanding 3D gas shell ribbons (cyan + warm orange!)
    for (let i = 0; i < 6; i++) {
      const tilt = (i / 6) * Math.PI;
      const isWarm = (i & 1) === 0;
      const steps = 48;
      for (let s = 0; s < steps; s++) {
        const a = (s / steps) * Math.PI * 2 + ph * 0.5;
        if (Math.sin(a * 4 + i * 1.7) < -0.35) continue;
        const rr = R + Math.sin(a * 5 + i) * 1.8;
        const x = Math.cos(a) * rr;
        const y = Math.sin(a) * rr * Math.cos(tilt);
        const z = Math.sin(a) * rr * Math.sin(tilt);
        const c = isWarm ? (Math.sin(a * 3) > 0.3 ? 8 : 7) : (Math.sin(a * 3) > 0.3 ? 5 : 4);
        p3(x, y, z, c, 0);
        p3(x * 1.08, y * 1.08, z * 1.08, isWarm ? 6 : (i === 1 ? 9 : 3), -0.1);
      }
    }
    // Inner luminous cyan-white shock ring
    for (let i = 0; i < 56; i++) {
      const a = (i / 56) * Math.PI * 2;
      const rr = 9.8 + Math.sin(a * 5 - ph * 2) * 1.1;
      p3(Math.cos(a) * rr, Math.sin(a) * rr, Math.sin(a * 3) * 3.5, (i & 1) ? 5 : 8, 0.2);
    }
    // Central tiny white remnant neutron star
    ellip(0, 0, 0, 3.8, 3.8, 3.8, (ox,oy,oz,lt,n)=> (n[0]+n[1]+n[2])/1.732>0.5?10:5, 1.0);
    p3(5.2, 0, 0, 5, 1.2); p3(-5.2, 0, 0, 5, 1.2); p3(0, 0, 5.2, 5, 1.2); p3(0, 0, -5.2, 5, 1.2);
    for (let i = 0; i < 8; i++) {
      const sa = i * 0.785 + ph * 0.5;
      const sr = 21 + ((i + t) % 2);
      if ((i + Math.floor(t / 4)) % 2 === 0) p3(Math.cos(sa) * sr, Math.sin(sa) * sr * 0.7, Math.sin(sa * 2) * 8, (i & 1) ? 8 : 10, 1.2);
    }
  
    flush();
    return canvas;
  };
})();
return supernova_shell_iso;
},
function(){
const asteroid_cluster_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [28,20,24],
    [20,62,92],
    [58,44,40],
    [92,70,60],
    [132,102,86],
    [172,138,118],
    [204,174,152],
    [64,218,248],
    [255,216,96],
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

  const rocks = [
    [-14,  6,  9, 9.6, 8.0, 7.6, 1, 0.2, 0],
    [ 13, -6, 10, 7.8, 6.8, 6.4, 2, 1.7, 1],
    [  0,  3, -2, 8.6, 7.2, 6.6, 1, 3.1, 0],
    [ 15,  9, -13, 5.8, 5.2, 4.8, 3, 2.5, 1],
    [-15, -8, -12, 6.6, 5.4, 5.2, 2, 4.0, 0]
  ];
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    clr();
    curK = 1;

    for (const rk of rocks) {
      const [cx, cy, cz, rx, ry, rz, spd, off, oreType] = rk;
      const rot = ph * spd + off;
      const bob = Math.sin(ph + off) * 1.2;
      ellip(cx, cy, cz + bob, rx, ry, rz, (ox,oy,oz,lt)=> {
        const lon = Math.atan2(oy, ox) + rot;
        const lat = Math.atan2(oz, Math.hypot(ox, oy));
        // Jagged chipped rock silhouette modulation!
        const chip = Math.sin(lon * 5 + lat * 3) * 0.2 + Math.cos(lat * 4 - lon * 3) * 0.15;
        if (Math.hypot(ox / rx, oy / ry, oz / rz) > 0.88 + chip && chip < -0.15) return 0;
        const cr1 = Math.hypot(lon - 0.8, lat - 0.25);
        const cr2 = Math.hypot(((lon + Math.PI) % (Math.PI * 2)) - Math.PI + 1.2, lat + 0.3);
        const ridge = Math.sin(lon * 3 + lat * 2) * Math.cos(lat * 4 - lon);
        if (ridge > 0.72 && Math.sin(ph * 3 + off) > 0.1) return oreType ? 9 : 8;
        if (cr1 < 0.42 || cr2 < 0.36) return 3;
        return lt > 0.56 ? 7 : lt > 0.22 ? 6 : lt > -0.12 ? 5 : lt > -0.45 ? 4 : 3;
      });
    }
    p3(-5, 11, 15, 5, 0.5);
    p3(20, 0, 2, 4, 0.5);
    if ((t % 12) < 6) { p3(-16, 13, 12, 10, 1.5, 2); p3(15, -5, 13, 10, 1.5, 2); }
  
    flush();
    return canvas;
  };
})();
return asteroid_cluster_iso;
},
function(){
const volcanic_exoplanet_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [28,16,24],
    [64,22,18],
    [36,32,42],
    [58,52,64],
    [88,78,92],
    [124,112,126],
    [158,34,18],
    [226,74,24],
    [255,156,36],
    [255,232,96],
    [255,255,220]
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

    const breathe = Math.sin(ph * 2);
    const R = 22.5;
    // 3D rotating obsidian planet sphere with glowing ridged lava fissures!
    ellip(0, 0, 0, R, R, R, (ox,oy,oz,lt)=> {
      const r = Math.hypot(ox, oy, oz) || 1;
      const nx = ox / r, ny = oy / r, nz = oz / r;
      const ry = ny * 0.78 - nz * 0.62, rz = ny * 0.62 + nz * 0.78;
      const lon = Math.atan2(nx, ry) + ph;
      const lat = Math.asin(Math.max(-1, Math.min(1, rz)));
      const n1 = Math.sin(lon * 3.0 + Math.sin(lat * 4.0) * 1.1);
      const n2 = Math.cos(lat * 5.0 - Math.cos(lon * 2.0) * 1.3);
      const ridge = Math.abs(n1 + n2 * 0.65);
      if (ridge < 0.14) return breathe > 0.25 ? 11 : 10;
      if (ridge < 0.29) return breathe > -0.2 ? 9 : 8;
      if (ridge < 0.43) return 7;
      return lt > 0.6 ? 6 : lt > 0.28 ? 5 : lt > -0.1 ? 4 : 3;
    });
    curK = 2;
    p3(-16, 11, 12, 9, 1.0); p3(-17, 12, 10, 8, 1.0);
    const eu = (t % 24) / 24;
    p3(20 + eu * 3, -7, 9 + eu * 8, breathe > 0 ? 10 : 8, 1.0);
    p3(-13 - eu * 2.5, 9, 16 + eu * 4.5, 9, 1.0);
    curK = 1;
  
    flush();
    return canvas;
  };
})();
return volcanic_exoplanet_iso;
},
function(){
const ice_exoplanet_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [22,36,72],
    [44,104,168],
    [28,58,124],
    [54,116,192],
    [104,186,238],
    [172,228,252],
    [228,246,255],
    [255,255,255]
  ];
  const PAL32 = PAL.map(p => (255 << 24 | p[2] << 16 | p[1] << 8 | p[0]) >>> 0);
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const MIN = 2, MAX = S - 3;
  let OX = 40, OY = 43;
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

    const R = 21.5;
    // Pale-blue atmospheric halo ring behind planet (strictly 2D background depth!)
    for (let sy = 10; sy <= 72; sy++) {
      for (let sx = 10; sx <= 70; sx++) {
        const d = Math.hypot(sx - 40, sy - 43);
        if (d > R - 0.5 && d < R + 2.3) setS(sx, sy, -1e5, (d < R + 1.0) ? 6 : 2, 2);
      }
    }
    // Main 3D rotating frozen ice planet with deep navy glacial cracks!
    ellip(0, 0, 0, R, R, R, (ox,oy,oz,lt)=> {
      const r = Math.hypot(ox, oy, oz) || 1;
      const nx = ox / r, ny = oy / r, nz = oz / r;
      const ry = ny * 0.78 - nz * 0.62, rz = ny * 0.62 + nz * 0.78;
      const lon = Math.atan2(nx, ry) + ph;
      const lat = Math.asin(Math.max(-1, Math.min(1, rz)));
      const crack1 = Math.abs(Math.sin(lon * 3.0 + Math.cos(lat * 4.2) * 1.1));
      const crack2 = Math.abs(Math.sin(lat * 5.0 - lon * 2.2 + 0.6));
      if (crack1 < 0.085 || crack2 < 0.075) return 3;
      if (crack1 < 0.17) return 4;
      const band = Math.sin(lat * 6.0 + lon * 1.2);
      if (lt > 0.52) return band > 0.15 ? 8 : 7;
      if (lt > 0.12) return band > -0.05 ? 7 : 6;
      if (lt > -0.25) return 5;
      return 4;
    });
    // Cryovolcanic white/cyan ice plume erupting from top surface!
    curK = 2;
    const pu = ((t + 10) % 36) / 36;
    const pLen = Math.sin(pu * Math.PI) * 10.5;
    if (pLen > 1.2) {
      for (let k = 0; k <= pLen; k += 0.85) {
        const spread = k * 0.32;
        p3(-2 + Math.sin(k + t * 0.4) * spread, 0, R + k, k < 3.5 ? 8 : 7, 0.8);
        if (k > 2.5) p3(-2 - spread, 1, R + k - 0.5, 6, 0.7);
        if (k > 4.0) p3(-2 + spread, -1, R + k - 0.5, 6, 0.7);
      }
    }
    curK = 1;
  
    flush();
    return canvas;
  };
})();
return ice_exoplanet_iso;
},
function(){
const crystal_alien_flora_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [26,18,44],
    [22,52,96],
    [54,28,96],
    [92,48,154],
    [146,88,212],
    [36,124,188],
    [68,212,252],
    [172,248,255],
    [164,44,124],
    [238,88,184],
    [255,178,228],
    [255,255,255]
  ];
  const PAL32 = PAL.map(p => (255 << 24 | p[2] << 16 | p[1] << 8 | p[0]) >>> 0);
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const MIN = 2, MAX = S - 3;
  let OX = 40, OY = 45;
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

    const breathe = Math.sin(ph * 2);
    ellip(0, 0, -20, 6.2, 5.8, 4.8, (ox,oy,oz,lt)=> lt>0.45?5:lt>0.0?4:3);
    seg3D(0, 0, -19, 2, -1, -6, 3.4, 2.8, (q,lt)=> lt>0.4?5:lt>0.0?4:3);
    seg3D(2, -1, -6, -1, 0, 5, 2.8, 2.5, (q,lt)=> lt>0.4?5:lt>0.0?4:3);
    // Tapered curled dark-purple alien leaves flanking stem
    seg3D(0, 0, -11, -13, 3, -5, 3.2, 0.8, (q,lt)=> q>0.6?5:(lt>0.2?5:4));
    seg3D(0, 0, -10, 12, -2, -3, 3.0, 0.8, (q,lt)=> q>0.6?5:(lt>0.2?5:4));
    // Calyx cup holding crystal blossom
    cylZ(-1, 0, 4, 9, 3.8, 6.4, (a,q,lt)=> lt>0.3?5:3, 4);
    // Faceted 3D translucent cyan & pink crystal flower petals radiating in a 3D crown!
    curK = 2;
    const tilt = 0.62 + breathe * 0.14;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      const isPink = (i & 1) === 0;
      const rTip = 17.5 * Math.sin(tilt);
      const zTip = 11 + 19.5 * Math.cos(tilt);
      const ca = Math.cos(a), sa = Math.sin(a);
      const tx = -1 + ca * rTip, ty = sa * rTip;
      const px = -sa * 3.8, py = ca * 3.8;
      quad3D(
        [-1 + ca * 2, sa * 2, 8],
        [-1 + ca * 8 + px, sa * 8 + py, 14],
        [tx, ty, zTip],
        [-1 + ca * 8 - px, sa * 8 - py, 14],
        (u,v)=> {
          // Crisp faceted crystal highlight ridge!
          if (Math.abs(u - v) < 0.16) return 12;
          return isPink ? (u + v > 1.2 ? 11 : u + v > 0.65 ? 10 : 9) : (u + v > 1.2 ? 8 : u + v > 0.65 ? 7 : 6);
        }, 0.2);
    }
    // Tall central glowing pink-white crystal spire petal
    seg3D(-1, 0, 10, -1, 0, 26.5, 4.2, 0.9, (q,lt)=> q>0.7?12:(lt>0.3?11:10), 0.7);
    // Luminous pistil core
    ellip(-1, 0, 11.5, 3.6, 3.6, 3.4, (ox,oy,oz)=> Math.hypot(ox,oy,oz)<2.2?12:11, 0.9);
    // Rising luminous spore motes drifting gently upward
    for (let i = 0; i < 6; i++) {
      const su = ((t + i * 6) % 36) / 36;
      const sa = i * 1.1;
      const sr = 12 + (i % 3) * 4;
      p3(Math.cos(sa) * sr, Math.sin(sa) * sr, -2 + su * 28, (i & 1) ? 8 : 11, 1.0);
    }
    curK = 1;
  
    flush();
    return canvas;
  };
})();
return crystal_alien_flora_iso;
}
]);
