window.pixelBatch("3451-iso",[
function(){
const holo_billboard_pole_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [24,18,40],
    [22,42,82],
    [44,48,68],
    [68,76,104],
    [112,124,158],
    [172,188,218],
    [26,88,128],
    [44,178,224],
    [112,232,255],
    [224,250,255],
    [124,30,96],
    [230,62,158],
    [255,146,214],
    [255,224,244],
    [36,24,58],
    [255,255,255]
  ];
  const PAL32 = PAL.map(p => (255 << 24 | p[2] << 16 | p[1] << 8 | p[0]) >>> 0);
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const MIN = 2, MAX = S - 3;
  let OX = 40, OY = 60;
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

  const verts = [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
  const faces = [[0,1,2,3,8,9],[4,5,6,7,12,13],[0,1,5,4,9,10],[2,3,7,6,11,12],[0,3,7,4,13,14],[1,2,6,5,7,8]];
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    clr();
    curK = 1;

    const bob = Math.round(Math.sin(ph * 2) * 1.0);
    const ledOn = (t % 24) < 12;
    // Pedestal stepped base
    box(-10,-10,0, 10,10,3, (x,y,z,u,v)=> (u<0.14||v<0.14)?6:(u>0.86||v>0.86)?4:5,
      (x,y,z)=> z>2.2?5:4, (x,y,z)=> z>2.2?4:3);
    box(-6.5,-6.5,3, 6.5,6.5,6.5, 5, 4, 3);
    p3(-8,10,1,6,0.4); p3(8,10,1,6,0.4); p3(10,-8,1,5,0.4); p3(10,8,1,5,0.4);
    // Vertical ribbed dark-metal pillar
    box(-3.8,-3.8,6.5, 3.8,3.8,20, 5, (x,y,z)=> (Math.round(z)%4===0)?5:4,
      (x,y,z)=> (Math.round(z)%4===0)?4:3);
    line3D(-4.6,2,6.5, -4.6,2,19, 3, 0.3);
    line3D(2,-4.6,6.5, 2,-4.6,19, 3, 0.3);
    for (let z = 10; z <= 14; z++) { p3(-0.8, 3.9, z, ledOn ? 12 : 11, 0.5); p3(0.2, 3.9, z, ledOn ? (z===14?14:13) : 11, 0.5); }
    // Emitter dish housing
    box(-8.5,-8.5,20, 8.5,8.5,23, (x,y)=> (Math.abs(x)<5&&Math.abs(y)<5)?9:6, 5, 3);
    box(-5.5,-5.5,19, 5.5,5.5,20, 4, 4, 3);
    curK = 2;
    box(-5,-5,23, 5,5,24, (x,y)=> (Math.abs(x)<3&&Math.abs(y)<3)?10:9, 9, 8);
    for (let z = 24; z <= 27; z++) {
      const s = 4 + (z - 24) * 3;
      for (let x = -s; x <= s; x += 2) if ((x + z + t) % 4 === 0) p3(x, 0, z, z > 25 ? 8 : 9, 0.1);
    }
    // Floating translucent 3D billboard panel facing down-left (+y)
    const z0 = 28 + bob, z1 = 48 + bob;
    const x0 = -18, x1 = 18, fy = 1.6;
    box(x0, fy - 2.0, z0, x1, fy, z1,
      (x,y)=> x < 0 ? 9 : 13,
      (x,y,z)=> {
        if (x < x0 + 1.8 || x > x1 - 1.8 || z < z0 + 1.8 || z > z1 - 1.8) {
          return x < 0 ? (z > 38 + bob ? 9 : 8) : (z > 38 + bob ? 13 : 12);
        }
        const pink = x > (z - 38 - bob) * 0.45;
        if (dither(x, z, 0)) return pink ? 11 : 7;
        if (Math.abs(x) < 14 && z > z0 + 3 && z < z1 - 3) return 15;
        return 0;
      },
      (x,y,z)=> (z < z0 + 1.4 || z > z1 - 1.4) ? 13 : 12
    );
    for (const [cx, cz, c] of [[x0,z1,10],[x1,z1,14],[x0,z0,14],[x1,z0,10]]) {
      const sx = cx < 0 ? 1 : -1, sz = cz > 38 + bob ? -1 : 1;
      for (let i = 0; i < 4; i++) { p3(cx + sx * i, fy + 0.3, cz, c, 0.8); p3(cx, fy + 0.3, cz + sz * i, c, 0.8); }
    }
    for (let x = -15; x <= -10; x++) { p3(x, fy+0.2, z1-4.5, 9, 0.6); p3(x, fy+0.2, z1-8.5, x<-12?8:0, 0.6); p3(x, fy+0.2, z1-12.5, 13, 0.6); }
    for (let x = 10; x <= 15; x++) { p3(x, fy+0.2, z1-4.5, 13, 0.6); p3(x, fy+0.2, z1-8.5, x>12?12:0, 0.6); p3(x, fy+0.2, z1-12.5, 9, 0.6); }
    // Rotating 3D geometric cube hovering in front of panel
    const ca = Math.cos(ph), sa = Math.sin(ph), cb = Math.cos(0.45), sb = Math.sin(0.45);
    const pr = verts.map(([x,y,z]) => {
      const x1v = x*ca + z*sa, z1v = -x*sa + z*ca;
      const y2v = y*cb - z1v*sb, z2v = y*sb + z1v*cb;
      return [x1v*5.6, fy + 4.4 - z2v*1.4, 38 + bob + y2v*5.6, z2v];
    });
    const ord = faces.map((f, idx) => ({ f, idx, z: (pr[f[0]][3]+pr[f[1]][3]+pr[f[2]][3]+pr[f[3]][3])/4 }))
      .sort((a,b) => b.z - a.z);
    for (const o of ord.slice(2)) {
      const f = o.f;
      quad3D(pr[f[0]], pr[f[1]], pr[f[2]], pr[f[3]], (u,v,x,y,z)=> dither(x, z, 0) ? f[4] : f[5], 1.2);
      for (let e = 0; e < 4; e++) {
        const a = pr[f[e]], b = pr[f[(e+1)&3]];
        line3D(a[0], a[1], a[2], b[0], b[1], b[2], (o.idx & 1) ? 14 : 10, 1.6);
      }
    }
    const scanZ = z0 + 2 + (t % 17);
    if (scanZ < z1 - 1) {
      for (let x = x0 + 2; x <= x1 - 2; x += 0.7) p3(x, fy + 0.3, scanZ, (Math.round(x) % 3 === 0) ? 16 : 10, 2.2);
    }
  
    flush();
    return canvas;
  };
})();
return holo_billboard_pole_iso;
},
function(){
const cyber_neon_lamp_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const p32 = new Uint32Array(img.data.buffer);
  const PAL = [
    [0,0,0],
    [22,16,36],
    [18,54,88],
    [28,28,44],
    [46,48,70],
    [78,84,116],
    [124,136,172],
    [22,102,148],
    [42,196,238],
    [128,242,255],
    [234,255,255],
    [124,22,82],
    [234,54,148],
    [255,148,208],
    [255,226,244],
    [255,255,255]
  ];
  const PAL32 = PAL.map(p => (255 << 24 | p[2] << 16 | p[1] << 8 | p[0]) >>> 0);
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const MIN = 2, MAX = S - 3;
  let OX = 36, OY = 58;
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

    const pulse = (Math.sin(ph * 4) + 1) * 0.5;
    const waveZ = (t % 16) * 2.6;
    // Sleek obsidian base plinth (no road)
    box(-8.5,-8.5,0, 8.5,8.5,4, (x,y,z,u,v)=> (u<0.15||v<0.15)?6:5, 4, 3);
    box(-6,-6,4, 6,6,8, 6, 5, 3);
    // Vertical lower obsidian segment
    seg3D(-9,2,8, -9,2,26, 4.0, 3.6, (q,lt)=> lt>0.6?6:lt>0.15?5:lt>-0.25?4:3);
    ellip(-9,2,26, 4.4,4.3,4.2, (ox,oy,oz,lt)=> lt>0.55?6:lt>0.1?5:3);
    // Upper diagonal segment curving right (+x)
    seg3D(-9,2,26, 0,0,46, 3.6, 3.2, (q,lt)=> lt>0.6?6:lt>0.15?5:lt>-0.25?4:3);
    ellip(0,0,46, 4.0,3.8,3.6, (ox,oy,oz,lt)=> lt>0.55?6:lt>0.1?5:3);
    // Cantilevered head arm
    box(-1,-5.5,44, 24,5.5,49,
      (x,y,z,u,v)=> (u<0.12||v<0.16)?6:5,
      (x,y,z)=> z>47?6:4, (x,y,z)=> z>47?4:3);
    // Pink neon pulse strip climbing the left (+y) side of the pole
    curK = 2;
    for (let z = 9; z <= 25; z += 0.65) {
      const dist = Math.abs(z - 9 - (waveZ % 18));
      p3(-9, 5.8, z, dist < 2.2 ? 14 : dist < 5.0 ? 13 : 12, 0.9);
    }
    for (let q = 0; q <= 1; q += 0.04) {
      const x = -9 + 9 * q, y = 2 - 2 * q, z = 26 + 20 * q;
      const dist = Math.abs(z - 9 - (waveZ % 37));
      p3(x, y + 3.6, z, dist < 2.6 ? 14 : dist < 6.0 ? 13 : 12, 0.9);
    }
    for (let x = 2; x <= 20; x += 0.7) {
      const dist = Math.abs(x - (t % 20));
      p3(x, 5.7, 46.5, dist < 2.2 ? 14 : 12, 0.9);
    }
    // Bright cyan LED bar clearly glowing along lower face of head arm
    box(2,-4.4,41.6, 23,4.4,44, 9,
      (x,y,z)=> (z > 42.6 ? 10 : 9), (x,y,z)=> (z > 42.6 ? 9 : 8), 0.7);
    // Crisp soft angled light glow rays right under the cyan bar
    for (let z = 26; z <= 41; z++) {
      const q = (41 - z) / 15;
      const x0 = 4 + q * 3, x1 = 22 + q * 4;
      const y0 = -3 - q * 3, y1 = 3 + q * 3;
      if ((z % 2) === 0 || z > 35) {
        for (let x = x0; x <= x1; x += 2.2) {
          if (dither(x + t % 2, z, 0) && (q < 0.7 || (Math.round(x) % 3 !== 0))) {
            p3(x, (q < 0.4 ? 3.5 : 1.0), z, pulse > 0.5 && z > 36 ? 10 : (z > 34 ? 9 : 8), -0.4);
          }
        }
        for (let y = y0; y <= y1; y += 2.6) {
          if (dither(y, z + (t % 2), 0) && q < 0.65) {
            p3(21 + q * 2, y, z, z > 35 ? 8 : 7, -0.4);
          }
        }
      }
    }
  
    flush();
    return canvas;
  };
})();
return cyber_neon_lamp_iso;
},
function(){
const hover_parking_dock_iso = (() => {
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
    [16,44,86],
    [44,48,66],
    [76,84,108],
    [118,128,154],
    [164,174,198],
    [208,218,236],
    [24,84,148],
    [42,162,240],
    [118,224,255],
    [228,252,255],
    [22,102,54],
    [48,208,96],
    [172,255,190],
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

    const flow = t % 24;
    const gOn = (t % 16) < 9;
    // Compact slanted isometric grey landing deck plate (occ ~82%)
    box(-17,-12.5,0, 17,12.5,5.5,
      (x,y)=> {
        if (Math.abs(x) < 0.65 || Math.abs(y) < 0.65) return 4;
        if (Math.abs(x) > 15.2 || Math.abs(y) > 10.6) return x < 0 ? 7 : 5;
        // Bold glowing cyan chevron docking lane arrows flowing toward back (-x)
        const ch = ((Math.abs(y) * 0.75 + x + 16) % 9);
        if (Math.abs(y) < 7.8 && ch > 0 && ch < 2.6 && Math.abs(x) < 13) {
          const wave = ((1 - (x + 13) / 26) * 24 - flow + 24) % 24;
          return wave < 7 ? 11 : wave < 13 ? 10 : 9;
        }
        return dither(x, y) && Math.abs(x) < 13 && Math.abs(y) < 9 ? 5 : 6;
      },
      (x,y,z)=> (z < 2.8 && ((Math.round(x) + 100) % 5 < 2) && Math.abs(x) < 12) ? 3 : (z > 4.2 ? 6 : 4),
      (x,y,z)=> (z < 2.6 && ((Math.round(y) + 100) % 5 < 2) && Math.abs(y) < 8) ? 3 : (z > 4.2 ? 5 : 3));
    // Front entry sloped ramp along +x edge
    quad3D([17,-10.5,4.8],[21.5,-10.5,0],[21.5,10.5,0],[17,10.5,4.8], (u,v)=> u > 0.65 ? 4 : 5, 0.2);
    // Twin side blue illuminated guide bollards (front -> back light flow)
    for (const side of [-1, 1]) {
      const gy = side * 12;
      for (let i = 0; i < 4; i++) {
        const gx = 12 - i * 8;
        const lit = Math.floor(flow / 6) === i;
        box(gx-1.8, gy-1.6, 5.5, gx+1.8, gy+1.6, 12.2, 7, 5, 4);
        curK = 2;
        box(gx-1.2, gy-1.8, 7.2, gx+1.2, gy+1.8, 10.8, lit?11:9, lit?11:9, lit?10:8, 0.3);
        curK = 1;
      }
      box(-14, gy-1.0, 6.8, 14, gy+1.0, 8.2, 6, 4, 3);
    }
    // Small back-right charging arm + blinking green lamp
    box(-15,-12.5,5.5, -9,-7.5,10.5, 6, 5, 4);
    seg3D(-12,-10,10.5, -9,-10,21.5, 1.8, 1.6, (q,lt)=> lt>0.4?6:4);
    seg3D(-9,-10,21.5, 0,-8,25.5, 1.6, 1.4, (q,lt)=> lt>0.4?7:5);
    box(-2,-11,23.5, 3,-5.5,27.5, 7, 5, 4);
    curK = 2;
    ellip(3.5,-8.2,26, 2.2,2.2,2.1, (ox,oy,oz,lt)=> gOn ? (lt>0.4?14:13) : 12, 0.5);
    if (gOn) { p3(6,-8.2,27,14,1.0); p3(3.5,-8.2,29,14,1.0); }
    curK = 1;
  
    flush();
    return canvas;
  };
})();
return hover_parking_dock_iso;
},
function(){
const cyber_vend_kiosk_iso = (() => {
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
    [18,46,84],
    [28,32,48],
    [48,54,76],
    [104,116,144],
    [162,174,200],
    [218,228,244],
    [20,56,112],
    [36,118,198],
    [92,202,250],
    [224,248,255],
    [228,58,148],
    [255,156,216],
    [78,228,142],
    [255,186,62],
    [255,96,104],
    [118,22,74]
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

    const scanZ = 17 + Math.round((Math.sin(ph * 2) * 0.5 + 0.5) * 21);
    const pinkOn = (t % 24) < 12;
    const rows = [
      { z: 33, cols: [16, 15, 14, 12] },
      { z: 26.5, cols: [10, 12, 15, 14] },
      { z: 20, cols: [14, 16, 10, 15] }
    ];
    box(-11.5,-9,0, 11.5,9,2.8, 5, 4, 3);
    box(-10.5,-9,2.8, 10.5,9,40,
      (x,y,z,u,v)=> (u<0.12||v<0.12)?7:6,
      (x,y,z)=> {
        if (Math.abs(x) > 8.5) return z > 28 ? 7 : 6;
        if (z >= 5.5 && z <= 13 && Math.abs(x) < 7) return 3;
        if (z >= 16 && z <= 37.5 && Math.abs(x) < 8) {
          if (Math.abs(z - scanZ) < 1.1) return 11;
          if (Math.abs(z - scanZ) < 2.1) return 10;
          for (const r of rows) {
            if (Math.abs(z - r.z) < 0.65) return 5;
            if (z > r.z && z <= r.z + 4.1) {
              const bx = Math.floor((x + 7.4) / 3.7);
              const loc = (x + 7.4) - bx * 3.7;
              if (bx >= 0 && bx < 4 && loc > 0.55 && loc < 2.95) {
                return z > r.z + 3.2 ? 7 : r.cols[bx];
              }
            }
          }
          return dither(x, z, 0) ? 9 : 8;
        }
        return 4;
      },
      (x,y,z)=> {
        if (Math.abs(y) < 2.6 && z > 17 && z < 36) return z > 30 ? 10 : 9;
        if (z > 7 && z < 15 && (Math.round(z) % 3 === 0) && Math.abs(y) < 6) return 3;
        return y < -4 ? 4 : 5;
      });
    box(-12.5,-6,3.5, -10.5,6,38.5, 7, 6, 5);
    box(10.5,-6,3.5, 12.5,6,38.5, 6, 5, 4);
    box(-11.5,-9.5,40, 11.5,9.5,43.8, (x,y)=> y > 1.5 ? 7 : 6, 6, 4);
    box(-8.5,-7,43.8, 8.5,7,46, 7, 6, 5);
    curK = 2;
    for (let x = -6; x <= 6; x += 0.8) p3(x, 9.7, 41.8, Math.abs(x)<3.5?11:10, 0.5);
    for (let x = -5.5; x <= 5.5; x += 0.8) p3(x, 9.2, 12.8, pinkOn ? (Math.abs(x)<2.5?13:12) : 17, 0.5);
    p3(8.8, 9.3, 19.5, pinkOn ? 13 : 12, 0.5);
    p3(8.8, 9.3, 21.5, 10, 0.5);
    curK = 1;
  
    flush();
    return canvas;
  };
})();
return cyber_vend_kiosk_iso;
},
function(){
const plasma_barrier_gate_iso = (() => {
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
    [18,52,96],
    [36,40,56],
    [68,74,98],
    [118,128,158],
    [178,190,218],
    [24,104,162],
    [44,196,248],
    [136,244,255],
    [234,255,255],
    [136,24,38],
    [236,52,58],
    [255,154,148],
    [255,232,126],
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

    const redOn = (t % 24) < 12;
    const bollards = [[-13.5, 8.5], [13.5, -8.5]];
    for (const [bx, by] of bollards) {
      cylZ(bx, by, 0, 3.8, 6.2, 5.2, (a,q,lt)=> lt>0.4?5:lt>0.0?4:3, 5);
      cylZ(bx, by, 3.8, 30, 4.4, 4.2, (a,q,lt,z)=> {
        if (Math.abs(z - 17) < 1.1) return 6;
        return lt>0.55?6:lt>0.15?5:lt>-0.25?4:3;
      }, 6);
      cylZ(bx, by, 30, 32.8, 4.9, 4.3, (a,q,lt)=> lt>0.3?6:4, 6);
      curK = 2;
      ellip(bx, by, 35.2, 3.2, 3.2, 3.1, (ox,oy,oz,lt)=> {
        if (redOn) return lt > 0.55 ? 14 : lt > 0.15 ? 13 : 12;
        return lt > 0.3 ? 12 : 11;
      });
      curK = 1;
    }
    const beamZs = [10, 18, 26];
    for (let bi = 0; bi < 3; bi++) {
      const bz = beamZs[bi];
      seg3D(-10.2, 6.4, bz, -8.5, 5.3, bz, 1.9, 1.5, (q,lt)=> lt>0.3?6:4);
      seg3D(10.2, -6.4, bz, 8.5, -5.3, bz, 1.9, 1.5, (q,lt)=> lt>0.3?6:4);
      curK = 2;
      const steps = 32;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = -8.5 + 17 * u;
        const y = 5.3 - 10.6 * u;
        const wave = Math.sin(u * 9 + t * 0.9 + bi * 2.1) * 1.3;
        const flick = ((i + t + bi * 3) % 5 === 0);
        p3(x, y, bz + wave, flick ? 15 : 10, 0.8);
        p3(x, y, bz + wave + 0.9, 9, 0.5);
        p3(x, y, bz + wave - 0.9, 8, 0.5);
        if (u > 0.12 && u < 0.88 && ((i + t * 2 + bi * 5) % 8 === 0)) {
          p3(x, y, bz + wave + ((i & 1) ? 2.4 : -2.4), 10, 0.9);
        }
      }
      const spU = ((t * 2 + bi * 13) % 26) / 26;
      const sx = -8 + 16 * spU, sy = 5 - 10 * spU;
      p3(sx, sy, bz, 15, 1.5);
      p3(sx + 0.7, sy - 0.4, bz + 1.1, 10, 1.4);
      p3(sx - 0.7, sy + 0.4, bz - 1.1, 9, 1.4);
      curK = 1;
    }
  
    flush();
    return canvas;
  };
})();
return plasma_barrier_gate_iso;
},
function(){
const drone_landing_pad_iso = (() => {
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
    [18,56,98],
    [42,46,62],
    [68,76,98],
    [104,114,138],
    [148,158,184],
    [22,74,126],
    [36,158,228],
    [114,228,255],
    [228,252,255],
    [255,176,62],
    [255,228,118],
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

    const ringWave = (t % 16) / 16;
    const beaconIdx = Math.floor(t / 4) % 4;
    // Compact circular platform (occ ~84%)
    cylZ(0, 0, 0, 6.5, 22.0, 21.2, (a,q,lt)=> {
      if (q > 0.2 && q < 0.7 && Math.sin(a * 12) > 0.55) return 3;
      if (q > 0.82) return 6;
      return lt>0.5?5:lt>0.05?4:3;
    }, (dx,dy,nr)=> {
      if (nr > 0.91) return 6;
      if (nr > 0.84) return 4;
      const onAxis = (Math.abs(dx) < 1.0 || Math.abs(dy) < 1.0) && nr > 0.16 && nr < 0.83;
      const waveDist = Math.min(
        Math.abs(nr - (0.88 - ringWave * 0.76)),
        Math.abs(nr - (0.88 - ((ringWave + 0.5) % 1) * 0.76))
      );
      if (waveDist < 0.06) return 10;
      if (waveDist < 0.11) return 9;
      if (Math.abs(nr - 0.70) < 0.05 || Math.abs(nr - 0.42) < 0.05 || nr < 0.16) return nr < 0.1 ? 10 : 8;
      if (onAxis) return 7;
      return dither(dx, dy) ? 4 : 5;
    });
    const corners = [[19.2, 0], [0, 19.2], [-19.2, 0], [0, -19.2]];
    for (let i = 0; i < 4; i++) {
      const [cx, cy] = corners[i];
      const on = (i === beaconIdx);
      box(cx-2.8, cy-2.8, 5.5, cx+2.8, cy+2.8, 9.6, 6, 5, 3);
      curK = 2;
      ellip(cx, cy, 11.2, 2.1, 2.1, 2.0, (ox,oy,oz,lt)=> on ? (lt>0.4?13:12) : 11, 0.5);
      if (on) p3(cx, cy, 13.8, 13, 1.0);
      curK = 1;
    }
  
    flush();
    return canvas;
  };
})();
return drone_landing_pad_iso;
},
function(){
const holo_wayfinder_pillar_iso = (() => {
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
    [18,56,96],
    [30,34,52],
    [54,60,86],
    [112,122,150],
    [172,184,212],
    [224,234,248],
    [24,88,152],
    [44,174,244],
    [124,232,255],
    [228,252,255],
    [255,255,255]
  ];
  const PAL32 = PAL.map(p => (255 << 24 | p[2] << 16 | p[1] << 8 | p[0]) >>> 0);
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const MIN = 2, MAX = S - 3;
  let OX = 40, OY = 60;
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

    const bob = Math.round(Math.sin(ph * 2) * 1.4);
    const pulse = Math.sin(ph * 4);
    const flowZ = t % 24;
    box(-9.5,-9.5,0, 9.5,9.5,3.8, (x,y,z,u,v)=> (u<0.15||v<0.15)?7:6, 5, 4);
    box(-7,-7,3.8, 7,7,6.5, 7, 5, 4);
    box(-5.2,-5.2,6.5, 5.2,5.2,30.5,
      (x,y)=> (Math.abs(x)<3&&Math.abs(y)<3)?9:6,
      (x,y,z)=> {
        if (Math.abs(x) > 3.6) {
          const lit = Math.abs(((z - 6.5) % 10) - (flowZ % 10)) < 2.2;
          return lit ? 11 : 10;
        }
        if (Math.abs(x) < 2.2 && z > 10 && z < 26 && Math.round(z) % 4 === 0) return 9;
        return dither(x, z) ? 4 : 3;
      },
      (x,y,z)=> {
        if (Math.abs(y) < 0.9 && z > 9 && z < 28) {
          const lit = Math.abs(((z - 6.5) % 9) - (flowZ % 9)) < 2.0;
          return lit ? 10 : 8;
        }
        return y < 0 ? 6 : 5;
      });
    box(-7.5,-7.5,30.5, 7.5,7.5,33.5, 7, 6, 4);
    curK = 2;
    box(-5,-5,33.5, 5,5,35, (x,y)=> (Math.abs(x)<3&&Math.abs(y)<3)?11:10, 10, 9);
    // Floating translucent holographic map ring
    discZ(0, 0, 38 + bob * 0.4, 7.5, 10.2, (dx,dy,r,a)=> (Math.sin(a * 4 + ph * 2) > 0) ? 10 : 9, 0.2);
    // Crisp 3D directional arrow pointing down-right (+x)
    const az = 44.5 + bob;
    box(-11,-2.2,az-2.4, 2,2.2,az+2.4, pulse > 0.2 ? 11 : 10, (x,y,z)=> dither(x, z) ? 10 : 9, 9, 0.8);
    // Sharp solid stepped arrowhead wedge
    for (let x = 1.5; x <= 12.5; x += 0.55) {
      const q = (x - 1.5) / 11;
      const hh = (1 - q) * 6.4 + 0.4;
      box(x, -2.2, az - hh, x + 0.7, 2.2, az + hh, 11,
        (px,py,pz)=> (pz > az + hh - 1.2) ? 12 : (pz > az ? 10 : 9), 9, 0.9);
    }
    if (pulse > 0) { p3(15, 0, az + 1.2, 12, 1.2); p3(11.5, 0, az + 6, 11, 1.2); }
    curK = 1;
  
    flush();
    return canvas;
  };
})();
return holo_wayfinder_pillar_iso;
},
function(){
const pneumatic_tube_post_iso = (() => {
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
    [28,58,86],
    [54,60,84],
    [104,116,144],
    [162,174,202],
    [218,228,244],
    [114,178,218],
    [184,232,250],
    [234,250,255],
    [136,24,42],
    [228,44,58],
    [255,134,132],
    [44,206,244],
    [255,226,112],
    [255,255,255]
  ];
  const PAL32 = PAL.map(p => (255 << 24 | p[2] << 16 | p[1] << 8 | p[0]) >>> 0);
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const MIN = 2, MAX = S - 3;
  let OX = 40, OY = 62;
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

    const u = ((t + 20) % 48) / 48;
    const capZ = 4 + u * 38; // racing cleanly bottom -> top (mid-tube at f=0!)
    // Grounded silver circular plinth
    cylZ(0, 0, 0, 5.2, 12.2, 11.2, (a,q,lt)=> q>0.8?6:lt>0.4?5:lt>0?4:3, 6);
    // Draw BACK inner curved wall of clear glass cylinder ONLY (so capsule inside stays 100% visible!)
    for (let z = 5.2; z <= 41.5; z += 0.55) {
      for (let i = 0; i < 42; i++) {
        const a = (i / 42) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa >= 0.05) continue; // skip front face so interior shows clearly!
        const x = ca * 8.4, y = sa * 8.4;
        const tint = (ca < -0.5) ? 8 : (sa < -0.5) ? 2 : 7;
        p3(x, y, z, tint, -1.0);
      }
    }
    // Speed streaks underneath racing red capsule
    curK = 2;
    for (let k = 1; k <= 10; k++) {
      const sz = capZ - 4.5 - k;
      if (sz > 6 && sz < 40) {
        if ((k + t) % 2 === 0) p3(2.2, 3.0, sz, k < 4 ? 15 : 13, 0.5);
        if ((k + t + 1) % 3 === 0) p3(-2.4, 3.8, sz, 9, 0.5);
      }
    }
    curK = 1;
    // Vivid red cylindrical transport capsule with gold trim rings inside tube!
    const zA = Math.max(5.8, capZ - 4.6), zB = Math.min(41.2, capZ + 4.6);
    if (zB > zA + 0.8) {
      cylZ(0, 0, zA, zB, 6.2, 6.2, (a,q,lt)=> {
        if (q < 0.18 || q > 0.82) return 14;
        return lt > 0.45 ? 12 : lt > -0.05 ? 11 : 10;
      }, 12, 0.7);
      if (zB < 40.8) ellip(0, 0, zB, 6.2, 6.2, 2.2, (ox,oy,oz,lt)=> lt>0.4?12:11, 0.7);
    }
    // Subtle translucent glass rim highlights on front-left & front-right edges
    for (let z = 6; z <= 41; z += 0.8) {
      p3(-7.0, 4.6, z, (z % 6 < 3) ? 15 : 9, 1.3);
      p3(-5.8, 6.0, z, 8, 1.3);
      p3(7.0, -4.6, z, 8, 1.3);
    }
    // Four slim vertical silver frame struts around outside
    for (const [sx, sy] of [[-9.6, 2.8],[9.6, -2.8],[2.8, 9.6],[-2.8, -9.6]]) {
      box(sx-1.2, sy-1.2, 5.2, sx+1.2, sy+1.2, 41.5, 6, 5, 4, 1.5);
    }
    // Two horizontal clamp rings around front half of tube
    for (const rz of [16, 30]) {
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa < -0.1) continue;
        p3(ca * 9.5, sa * 9.5, rz, ca < sa ? 6 : 4, 1.6);
        p3(ca * 9.5, sa * 9.5, rz + 0.9, ca < sa ? 5 : 3, 1.6);
      }
    }
    // Domed top silver cap
    cylZ(0, 0, 41.5, 45.8, 11.2, 12.0, (a,q,lt)=> q>0.75?6:lt>0.35?5:lt>-0.1?4:3, 6, 1.8);
    ellip(0, 0, 45.8, 10.6, 10.6, 4.0, (ox,oy,oz,lt)=> oz < 0 ? 0 : (lt>0.55?6:lt>0.15?5:4), 1.8);
    curK = 2; p3(0, 0, 49.8, 13, 2.1); curK = 1;
  
    flush();
    return canvas;
  };
})();
return pneumatic_tube_post_iso;
},
function(){
const airlock_blast_door_iso = (() => {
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
    [18,62,102],
    [36,40,56],
    [84,92,114],
    [148,158,184],
    [214,222,238],
    [242,246,252],
    [240,188,36],
    [186,126,20],
    [34,158,236],
    [114,228,255],
    [228,252,255],
    [228,58,64],
    [72,226,128],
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

    const open = t < 10 ? 0.40 + (t/10)*0.60 : t < 22 ? 1.0 : t < 36 ? 1.0 - (t-22)/14 : 0.0;
    const gap = open * 6.8;
    const lockAng = ph * 2;
    const fy = 4.5, by = -4.5;
    // Solid heavy 3D octagonal bulkhead frame (facing down-left +y)
    for (let x = -24.5; x <= 24.5; x += 0.45) {
      for (let z = -24.5; z <= 24.5; z += 0.45) {
        const oct = Math.max(Math.abs(x), Math.abs(z), (Math.abs(x) + Math.abs(z)) * 0.72);
        if (oct > 24.2) continue;
        if (oct < 14.5) {
          // Bright cyan glowing airlock chamber visible in gap!
          if (Math.abs(x) < gap) {
            const c = Math.abs(x) < gap * 0.42 ? 12 : Math.abs(z) < 9.5 ? 11 : 10;
            p3(x, by + 1.5, z, c, -0.5, 2);
            continue;
          }
          const side = x < 0 ? -1 : 1;
          const locX = Math.abs(x) - gap;
          let c = side < 0 ? 5 : 4;
          if (locX < 1.3) c = 3;
          else if (Math.abs(z) < 1.3) c = 6;
          else if (oct > 12.6) c = 4;
          else if (Math.abs(z) > 6.5 && (Math.round(locX) % 4 === 0)) c = 4;
          p3(x, fy - 1.5, z, c, 0.2);
          continue;
        }
        // Yellow-and-black diagonal hazard stripe bevel ring
        if (oct < 17.6) {
          const stripe = ((Math.floor((x + z) * 0.42) & 1) === 0);
          p3(x, fy - 0.3, z, stripe ? (z > 0 ? 8 : 9) : 3, 0.4);
          continue;
        }
        // White beveled armor bulkhead frame
        const c = (z > 10 && x < 10) ? 7 : (x > 11 || z < -11) ? 5 : 6;
        p3(x, fy, z, c, 0.5);
        // Thick 3D side/top armor extrusion along back
        if (oct > 23.0) {
          for (let y = by; y < fy; y += 0.9) {
            const tc = z > 10 ? 7 : (x > 10 ? 4 : 5);
            p3(x, y, z, tc, 0.1);
          }
        }
      }
    }
    // Corner bolts on white armor octagon
    for (const [bx, bz] of [[-17,17],[17,17],[-17,-17],[17,-17]]) p3(bx, fy+0.3, bz, 4, 0.9);
    // Top status lamp (green when open, red when locked)
    curK = 2;
    ellip(0, fy + 0.6, 20.6, 2.4, 1.4, 2.0, (ox,oy,oz,lt)=> open > 0.2 ? (lt>0.3?15:14) : 13, 0.9);
    curK = 1;
    // Central rotating locking wheel disc (or split halves when sliding open)
    if (gap < 2.2) {
      for (let a = 0; a < Math.PI * 2; a += 0.14) {
        const rx = Math.cos(a) * 5.8, rz = Math.sin(a) * 5.8;
        p3(rx, fy - 0.4, rz, 6, 1.0);
        p3(rx * 0.68, fy - 0.3, rz * 0.68, 4, 1.0);
      }
      for (let k = 0; k < 4; k++) {
        const sa = lockAng + k * Math.PI / 2;
        line3D(0, fy - 0.3, 0, Math.cos(sa) * 5.6, fy - 0.3, Math.sin(sa) * 5.6, 7, 1.2);
      }
      ellip(0, fy - 0.2, 0, 2.0, 1.0, 2.0, () => 13, 1.3);
    } else {
      for (const s of [-1, 1]) {
        for (let a = 0; a < Math.PI; a += 0.16) {
          const rx = s * (gap + Math.sin(a) * 5.0), rz = Math.cos(a) * 5.0;
          p3(rx, fy - 0.3, rz, 6, 1.1);
        }
        line3D(s * gap, fy - 0.3, 0, s * (gap + 4.8), fy - 0.3, 0, 7, 1.2);
      }
    }
  
    flush();
    return canvas;
  };
})();
return airlock_blast_door_iso;
},
function(){
const cyber_data_booth_iso = (() => {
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
    [18,56,96],
    [30,32,48],
    [58,64,90],
    [118,128,158],
    [26,88,136],
    [52,168,224],
    [132,232,255],
    [228,252,255],
    [138,24,96],
    [236,56,162],
    [255,152,222],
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

  const hex = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    hex.push([Math.cos(a) * 17.5, Math.sin(a) * 17.5]);
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    clr();
    curK = 1;

    const holoPulse = Math.sin(ph * 3) * 0.5 + 0.5;
    const neonOn = (t % 16) < 10;
    // Fast hexagonal platform base
    for (let z = 0; z <= 3.6; z += 1.2) {
      discZ(0, 0, z, 0, 18.0, (dx,dy,r,a)=> {
        const ha = ((a + Math.PI * 2) % (Math.PI / 3)) - Math.PI / 6;
        if (r * Math.cos(ha) > 15.6) return 0;
        if (z < 2.8) return Math.cos(a - 2.3) > 0.15 ? 4 : 3;
        return r > 13.5 ? 5 : 4;
      });
    }
    // Back translucent cyan glass panels
    for (let i = 2; i <= 4; i++) {
      const a = hex[i], b = hex[(i + 1) % 6];
      quad3D([a[0],a[1],3.6],[b[0],b[1],3.6],[b[0],b[1],35.5],[a[0],a[1],35.5],
        (u,v,x,y,z)=> (dither(x + y, z) ? (v > 0.72 ? 8 : 7) : (v < 0.16 ? 6 : 0)), -0.3);
    }
    // Inside operation console pedestal
    box(-6.5,-6.5,3.6, 6.5,2.8,15.5,
      (x,y)=> (Math.abs(x)<3.5&&Math.abs(y+1.8)<2.2)?7:4,
      (x,y,z)=> (z>11 && Math.round(x)%3===0)?8:4, 3);
    curK = 2;
    p3(-2.6, 3.0, 14, neonOn ? 12 : 11, 0.5);
    p3(0, 3.0, 14, 9, 0.5);
    p3(2.6, 3.0, 14, 8, 0.5);
    // Floating flickering circular cyan hologram screen inside booth
    const hz = 24.5 + Math.round(Math.sin(t * 0.5) * 0.8);
    for (let a = 0; a < Math.PI * 2; a += 0.14) {
      for (let r = 0; r <= 6.8; r += 1.0) {
        const px = Math.cos(a) * r, pz = hz + Math.sin(a) * r;
        if (r > 5.8) p3(px, 2.0, pz, holoPulse > 0.4 ? 9 : 8, 0.8);
        else if (r < 2.3 || (Math.abs(r - 4.0) < 0.8 && dither(px, pz, t))) p3(px, 2.0, pz, 8, 0.7);
      }
    }
    curK = 1;
    // Six slim vertical glass mullions
    for (const [hx, hy] of hex) {
      seg3D(hx*0.92, hy*0.92, 3.6, hx*0.92, hy*0.92, 35.5, 1.2, 1.2, (q,lt)=> lt>0.2?5:3, 0.5);
    }
    // Fast hexagonal roof cap
    for (let z = 35.5; z <= 39.8; z += 1.05) {
      discZ(0, 0, z, 0, 19.8, (dx,dy,r,a)=> {
        const ha = ((a + Math.PI * 2) % (Math.PI / 3)) - Math.PI / 6;
        if (r * Math.cos(ha) > 17.2) return 0;
        if (z > 39.0) return r < 12.8 ? 5 : 4;
        return Math.cos(a - 2.3) > 0.15 ? 4 : 3;
      }, 1.0);
    }
    // Bright pink neon rim running along all 6 outer edges of roof
    curK = 2;
    for (let i = 0; i < 6; i++) {
      const a = hex[i], b = hex[(i + 1) % 6];
      line3D(a[0]*1.04, a[1]*1.04, 36.8, b[0]*1.04, b[1]*1.04, 36.8, neonOn ? 12 : 11, 1.6);
      line3D(a[0]*1.04, a[1]*1.04, 38.0, b[0]*1.04, b[1]*1.04, 38.0, neonOn ? 11 : 10, 1.6);
    }
    curK = 1;
  
    flush();
    return canvas;
  };
})();
return cyber_data_booth_iso;
}
]);
