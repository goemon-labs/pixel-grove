window.pixelBatch("2431-iso",[
function(){
const goldslime_iso = (() => {
  // 黄金スライム　12fps・48コマ
  const N = 80;
  const pal = {
    "K": "#382012",
    "Q": "#522c0c",
    "a": "#7d4214",
    "b": "#c77a1c",
    "c": "#f5b82e",
    "d": "#ffe466",
    "e": "#fff8b8",
    "W": "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const NN = N * N;
  const col = new Uint8Array(NN);
  const pid = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const noInk = new Uint8Array(NN);
  const pKeys = Object.keys(pal);
  const pMap = {};
  const pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i];
    pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K || 1;
  const CREASE = pMap.Q || INK;
  let S = 1, CX = (N >> 1), CY = (N >> 1) + 6;
  // Light: top (+Z) brightest, near side (+Y, viewer-left) well-lit, front (+X, viewer-right) crisp shadow
  const LX = -0.32, LY = 0.44, LZ = 0.84;

  function rampIdx(r) {
    const out = new Uint8Array(r.length);
    for (let i = 0; i < r.length; i++) out[i] = typeof r[i] === "number" ? r[i] : pMap[r[i]];
    return out;
  }
  function bayer(x, y) { return ((x & 1) * 2 + (y & 1) * 3) & 3; }
  function shade(ramp, nd, x, y, dith) {
    const len = ramp.length;
    if (len === 1) return ramp[0];
    let v = (nd + 0.56) * 0.72;
    if (dith) v += (bayer(x, y) - 1.5) * dith;
    const idx = v <= 0 ? 0 : v >= 1 ? len - 1 : (v * len) | 0;
    return ramp[idx];
  }
  function clear() {
    col.fill(0); pid.fill(0); zbf.fill(-1e9); noInk.fill(0); data.fill(0);
  }
  function put(x, y, t, c, part, nk) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x;
    if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c];
    if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk;
  }
  function projBounds(x0, y0, z0, x1, y1, z1, pad) {
    const p = pad === undefined ? 2 : pad;
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    const xs0 = x0, xs1 = x1, ys0 = y0, ys1 = y1, zs0 = z0, zs1 = z1;
    for (let a = 0; a < 2; a++) {
      const x = a ? xs1 : xs0;
      for (let b = 0; b < 2; b++) {
        const y = b ? ys1 : ys0;
        const sx = CX + (x - y) * S;
        const baseSy = CY + (x + y) * 0.5 * S;
        if (sx < mnX) mnX = sx; if (sx > mxX) mxX = sx;
        const sy0 = baseSy - zs0 * S, sy1 = baseSy - zs1 * S;
        if (sy0 < mnY) mnY = sy0; if (sy1 < mnY) mnY = sy1;
        if (sy0 > mxY) mxY = sy0; if (sy1 > mxY) mxY = sy1;
      }
    }
    return [
      Math.max(1, Math.floor(mnX - p)),
      Math.min(N - 2, Math.ceil(mxX + p)),
      Math.max(1, Math.floor(mnY - p)),
      Math.min(N - 2, Math.ceil(mxY + p))
    ];
  }
  function makeRot(rx, ry, rz) {
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    return [
      cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx,
      sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx,
      -sy, cy * sx, cy * cx
    ];
  }
  function box(mx, my, mz, hx, hy, hz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const bev = opt && opt.bevel;
    const rad = R ? Math.hypot(hx, hy, hz) : 0;
    const bb = R ? projBounds(mx - rad, my - rad, mz - rad, mx + rad, my + rad, mz + rad)
                 : projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    const invS = 1 / S;
    const ldx = R ? (R[0] + R[3] + R[6]) : 1;
    const ldy = R ? (R[1] + R[4] + R[7]) : 1;
    const ldz = R ? (R[2] + R[5] + R[8]) : 1;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        let ox = v + 0.5 * u - mx, oy = v - 0.5 * u - my, oz = -mz;
        if (R) {
          const lx = R[0] * ox + R[3] * oy + R[6] * oz;
          const ly = R[1] * ox + R[4] * oy + R[7] * oz;
          const lz = R[2] * ox + R[5] * oy + R[8] * oz;
          ox = lx; oy = ly; oz = lz;
        }
        let t0 = -1e9, t1 = 1e9, nx = 0, ny = 0, nz = 0, hit = 0;
        if (Math.abs(ldx) < 1e-6) { if (ox < -hx || ox > hx) continue; }
        else {
          let a = (-hx - ox) / ldx, b = (hx - ox) / ldx, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = sn; ny = 0; nz = 0; hit = sn > 0 ? 1 : 2; }
          if (t0 > t1) continue;
        }
        if (Math.abs(ldy) < 1e-6) { if (oy < -hy || oy > hy) continue; }
        else {
          let a = (-hy - oy) / ldy, b = (hy - oy) / ldy, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = sn; nz = 0; hit = sn > 0 ? 3 : 4; }
          if (t0 > t1) continue;
        }
        if (Math.abs(ldz) < 1e-6) { if (oz < -hz || oz > hz) continue; }
        else {
          let a = (-hz - oz) / ldz, b = (hz - oz) / ldz, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = 0; nz = sn; hit = sn > 0 ? 5 : 6; }
          if (t0 > t1) continue;
        }
        if (t1 <= zbf[row + px]) continue;
        const lx = ox + ldx * t1, ly = oy + ldy * t1, lz = oz + ldz * t1;
        let gnx = nx, gny = ny, gnz = nz;
        if (R) {
          gnx = R[0] * nx + R[1] * ny + R[2] * nz;
          gny = R[3] * nx + R[4] * ny + R[5] * nz;
          gnz = R[6] * nx + R[7] * ny + R[8] * nz;
        }
        const nd = gnx * LX + gny * LY + gnz * LZ;
        let c;
        if (fn) {
          c = fn(lx, ly, lz, nx, ny, nz, nd, hit, px, py);
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
        } else {
          c = shade(ramp, nd, px, py, dth);
          if (bev && ((hit === 5 && (lx > hx - 0.9 || ly > hy - 0.9)) || ((hit === 1 || hit === 3) && lz > hz - 0.85))) c = bev;
        }
        put(px, py, t1, c, part, nk);
      }
    }
  }
  function ell(mx, my, mz, rx, ry, rz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const mr = R ? Math.max(rx, ry, rz) : 0;
    const bb = R ? projBounds(mx - mr, my - mr, mz - mr, mx + mr, my + mr, mz + mr)
                 : projBounds(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz);
    const invx = 1 / (rx * rx), invy = 1 / (ry * ry), invz = 1 / (rz * rz);
    const ldx = R ? (R[0] + R[3] + R[6]) : 1;
    const ldy = R ? (R[1] + R[4] + R[7]) : 1;
    const ldz = R ? (R[2] + R[5] + R[8]) : 1;
    const A = ldx * ldx * invx + ldy * ldy * invy + ldz * ldz * invz;
    const invA = 1 / A;
    const invS = 1 / S;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        let ox = v + 0.5 * u - mx, oy = v - 0.5 * u - my, oz = -mz;
        if (R) {
          const tx = R[0] * ox + R[3] * oy + R[6] * oz;
          const ty = R[1] * ox + R[4] * oy + R[7] * oz;
          const tz = R[2] * ox + R[5] * oy + R[8] * oz;
          ox = tx; oy = ty; oz = tz;
        }
        const B = ox * ldx * invx + oy * ldy * invy + oz * ldz * invz;
        const C = ox * ox * invx + oy * oy * invy + oz * oz * invz - 1;
        const disc = B * B - A * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) * invA;
        if (t <= zbf[row + px]) continue;
        const lx = ox + ldx * t, ly = oy + ldy * t, lz = oz + ldz * t;
        let nx = lx * invx, ny = ly * invy, nz = lz * invz;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        let gnx = nx, gny = ny, gnz = nz;
        if (R) {
          gnx = R[0] * nx + R[1] * ny + R[2] * nz;
          gny = R[3] * nx + R[4] * ny + R[5] * nz;
          gnz = R[6] * nx + R[7] * ny + R[8] * nz;
        }
        const nd = gnx * LX + gny * LY + gnz * LZ;
        let c;
        if (fn) {
          c = fn(lx, ly, lz, gnx, gny, gnz, nd, px, py);
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
        } else {
          c = shade(ramp, nd, px, py, dth);
        }
        put(px, py, t, c, part, nk);
      }
    }
  }
  function cyl(mx, my, z0, z1, r0, r1, ramp, part, opt) {
    const h = z1 - z0;
    if (h <= 0.001) return;
    const rm = Math.max(r0, r1);
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const openTop = opt && opt.openTop;
    const hollow = (opt && opt.hollow) || 0;
    const bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1);
    const k = (r1 - r0) / h;
    const rb = r0 - k * z0;
    const A = 2 - k * k;
    const invA = Math.abs(A) > 1e-6 ? 1 / A : 0;
    const invS = 1 / S;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        const ox = v + 0.5 * u - mx, oy = v - 0.5 * u - my;
        if (!openTop && r1 > 0.01 && z1 > zbf[row + px]) {
          const cx1 = ox + z1, cy1 = oy + z1;
          const d2 = cx1 * cx1 + cy1 * cy1;
          if (d2 <= r1 * r1 && d2 >= hollow * hollow) {
            let c = fn ? fn(cx1, cy1, h, 0, 0, 1, LZ, 5, px, py) : undefined;
            if (c !== null) {
              if (c === undefined) c = shade(ramp, LZ, px, py, dth);
              put(px, py, z1, c, part, nk);
            }
          }
        }
        if (invA) {
          const B = ox + oy - rb * k;
          const C = ox * ox + oy * oy - rb * rb;
          const disc = B * B - A * C;
          if (disc >= 0) {
            const sq = Math.sqrt(disc);
            let ta = (-B + sq) * invA, tb = (-B - sq) * invA;
            if (tb > ta) { const w = ta; ta = tb; tb = w; }
            const lim = (openTop || hollow) ? 2 : 1;
            for (let j = 0; j < lim; j++) {
              const t = j ? tb : ta;
              if (t < z0 || t > z1 || t <= zbf[row + px]) continue;
              const lx = ox + t, ly = oy + t, lz = t - z0;
              const rad = r0 + k * lz;
              if (rad < 0) continue;
              let nx = lx, ny = ly, nz = -k * rad;
              const nl = Math.hypot(nx, ny, nz) || 1;
              nx /= nl; ny /= nl; nz /= nl;
              if (j) { nx = -nx; ny = -ny; nz = -nz; }
              const nd = nx * LX + ny * LY + nz * LZ;
              let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, j ? 2 : 1, px, py) : undefined;
              if (c === null) continue;
              if (c === undefined) c = shade(ramp, nd, px, py, dth);
              put(px, py, t, c, part, nk);
            }
          }
        }
      }
    }
  }
  function cap(x0, y0, z0, x1, y1, z1, r0, r1, ramp, part, opt) {
    const ux = x1 - x0, uy = y1 - y0, uz = z1 - z0;
    const len = Math.hypot(ux, uy, uz) || 1e-5;
    const rm = Math.max(r0, r1);
    const bb = projBounds(
      Math.min(x0, x1) - rm, Math.min(y0, y1) - rm, Math.min(z0, z1) - rm,
      Math.max(x0, x1) + rm, Math.max(y0, y1) + rm, Math.max(z0, z1) + rm
    );
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const ax = ux / len, ay = uy / len, az = uz / len;
    const rX = Math.abs(az) < 0.9 ? 0 : 1, rZ = Math.abs(az) < 0.9 ? 1 : 0;
    let bx = ay * rZ, by = az * rX - ax * rZ, bz = -ay * rX;
    const bl = Math.hypot(bx, by, bz) || 1;
    bx /= bl; by /= bl; bz /= bl;
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    const db = bx + by + bz, dc = cx + cy + cz, da = ax + ay + az;
    const k = (r1 - r0) / len;
    const A = db * db + dc * dc - k * k * da * da;
    const invA = Math.abs(A) > 1e-6 ? 1 / A : 0;
    const invS = 1 / S;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        const rx = v + 0.5 * u, ry = v - 0.5 * u;
        for (let s = 0; s < 2; s++) {
          const sx = s ? x1 : x0, sy = s ? y1 : y0, sz = s ? z1 : z0, sr = s ? r1 : r0;
          if (sr < 0.05) continue;
          const ox = rx - sx, oy = ry - sy, oz = -sz;
          const B = ox + oy + oz;
          const C = ox * ox + oy * oy + oz * oz - sr * sr;
          const disc = B * B - 3 * C;
          if (disc < 0) continue;
          const t = (-B + Math.sqrt(disc)) * 0.33333333;
          if (t <= zbf[row + px]) continue;
          const lx = ox + t, ly = oy + t, lz = oz + t;
          const nx = lx / sr, ny = ly / sr, nz = lz / sr;
          const nd = nx * LX + ny * LY + nz * LZ;
          let c = fn ? fn(s ? len : 0, lx, ly, lz, nx, ny, nz, nd, px, py) : undefined;
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
          put(px, py, t, c, part, nk);
        }
        if (invA) {
          const ox0 = rx - x0, oy0 = ry - y0, oz0 = -z0;
          const ob = ox0 * bx + oy0 * by + oz0 * bz;
          const oc = ox0 * cx + oy0 * cy + oz0 * cz;
          const oa = ox0 * ax + oy0 * ay + oz0 * az;
          const rb = r0 + k * oa;
          const B = ob * db + oc * dc - rb * k * da;
          const C = ob * ob + oc * oc - rb * rb;
          const disc = B * B - A * C;
          if (disc >= 0) {
            const t = (-B + Math.sqrt(disc)) * invA;
            if (t > zbf[row + px]) {
              const h = oa + da * t;
              if (h >= 0 && h <= len) {
                const wb = ob + db * t, wc = oc + dc * t;
                const rad = r0 + k * h;
                let lnx = wb, lny = wc, lnz = -k * rad;
                const nl = Math.hypot(lnx, lny, lnz) || 1;
                lnx /= nl; lny /= nl; lnz /= nl;
                const nx = lnx * bx + lny * cx + lnz * ax;
                const ny = lnx * by + lny * cy + lnz * ay;
                const nz = lnx * bz + lny * cz + lnz * az;
                const nd = nx * LX + ny * LY + nz * LZ;
                let c = fn ? fn(h, wb, wc, h, nx, ny, nz, nd, px, py) : undefined;
                if (c !== null) {
                  if (c === undefined) c = shade(ramp, nd, px, py, dth);
                  put(px, py, t, c, part, nk);
                }
              }
            }
          }
        }
      }
    }
  }
  function tri(p0, p1, p2, ramp, part, opt) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    const dv = nx + ny + nz;
    if (Math.abs(dv) < 1e-5) return;
    if (dv < 0) {
      if (!(opt && opt.twoSided)) return;
      nx = -nx; ny = -ny; nz = -nz;
    }
    const nd = nx * LX + ny * LY + nz * LZ;
    const dth = (opt && opt.dith) || 0;
    const nk = opt && opt.noInk ? 1 : 0;
    const fn = opt && opt.fn;
    const s0x = CX + (p0[0] - p0[1]) * S, s0y = CY + (p0[0] + p0[1]) * 0.5 * S - p0[2] * S;
    const s1x = CX + (p1[0] - p1[1]) * S, s1y = CY + (p1[0] + p1[1]) * 0.5 * S - p1[2] * S;
    const s2x = CX + (p2[0] - p2[1]) * S, s2y = CY + (p2[0] + p2[1]) * 0.5 * S - p2[2] * S;
    const mnX = Math.max(1, Math.floor(Math.min(s0x, s1x, s2x)));
    const mxX = Math.min(N - 2, Math.ceil(Math.max(s0x, s1x, s2x)));
    const mnY = Math.max(1, Math.floor(Math.min(s0y, s1y, s2y)));
    const mxY = Math.min(N - 2, Math.ceil(Math.max(s0y, s1y, s2y)));
    const area = (s1x - s0x) * (s2y - s0y) - (s2x - s0x) * (s1y - s0y);
    if (Math.abs(area) < 0.01) return;
    const invA = 1 / area;
    const fz = nx * p0[0] + ny * p0[1] + nz * p0[2];
    const invD = 1 / (nx + ny + nz);
    const invS = 1 / S;
    for (let py = mnY; py <= mxY; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = mnX; px <= mxX; px++) {
        const w1 = ((s1x - px) * (s2y - py) - (s2x - px) * (s1y - py)) * invA;
        const w2 = ((s2x - px) * (s0y - py) - (s0x - px) * (s2y - py)) * invA;
        const w3 = 1 - w1 - w2;
        if (w1 < -0.02 || w2 < -0.02 || w3 < -0.02) continue;
        const u = (px - CX) * invS;
        const rx = v + 0.5 * u, ry = v - 0.5 * u;
        const t = (fz - nx * rx - ny * ry) * invD;
        if (t <= zbf[row + px]) continue;
        let c = fn ? fn(rx + t, ry + t, t, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = shade(ramp, nd, px, py, dth);
        put(px, py, t, c, part, nk);
      }
    }
  }
  function quad(p0, p1, p2, p3, ramp, part, opt) {
    tri(p0, p1, p2, ramp, part, opt);
    tri(p0, p2, p3, ramp, part, opt);
  }
  function dot3(x, y, z, c, r, part, nk, dz) {
    const sx = Math.round(CX + (x - y) * S);
    const sy = Math.round(CY + (x + y) * 0.5 * S - z * S);
    const t = z + (dz === undefined ? 0.5 : dz);
    const rr = r || 0;
    const pr = part || 200;
    const n = nk === undefined ? 1 : nk;
    if (rr <= 0) put(sx, sy, t, c, pr, n);
    else {
      for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= rr * rr + 0.25) put(sx + dx, sy + dy, t, c, pr, n);
      }
    }
  }
  function sdot(px, py, c, r) {
    const xi = Math.round(px), yi = Math.round(py), rr = r || 0;
    if (rr <= 0) {
      if (xi >= 1 && xi < N - 1 && yi >= 1 && yi < N - 1) {
        const i = yi * N + xi;
        col[i] = typeof c === "number" ? c : pMap[c];
        noInk[i] = 1; zbf[i] = 1e6;
      }
    } else {
      for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= rr) sdot(xi + dx, yi + dy, c, 0);
      }
    }
  }
  function poly(pts, ramp, part, opt) {
    for (let i = 1; i < pts.length - 1; i++) tri(pts[0], pts[i], pts[i + 1], ramp, part, opt);
  }
  function flush(creaseGap, useCrease) {
    const cg = creaseGap === undefined ? 3.8 : creaseGap;
    const uc = useCrease === undefined ? true : useCrease;
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x;
        const c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) ||
              (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) {
            data[i] = pal32[INK];
          }
        } else {
          let dc = c;
          if (uc && !noInk[i] && pid[i] > 0) {
            const z0 = zbf[i], p0 = pid[i];
            if ((x < N - 1 && col[i + 1] && pid[i + 1] && pid[i + 1] !== p0 && !noInk[i + 1] && zbf[i + 1] - z0 > cg) ||
                (x > 0 && col[i - 1] && pid[i - 1] && pid[i - 1] !== p0 && !noInk[i - 1] && zbf[i - 1] - z0 > cg) ||
                (y < N - 1 && col[i + N] && pid[i + N] && pid[i + N] !== p0 && !noInk[i + N] && zbf[i + N] - z0 > cg) ||
                (y > 0 && col[i - N] && pid[i - N] && pid[i - N] !== p0 && !noInk[i - N] && zbf[i - N] - z0 > cg)) {
              dc = CREASE;
            }
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  S = 1.08;
  CX = 40;
  CY = 48;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const sq = Math.sin(ph);
    const sx = 1 + sq * 0.08, sz = 1 - sq * 0.11;
    const bounce = Math.max(0, -sq) * 3.0;
    const sweep = Math.cos(ph) * 14;
    const goldR = ['a', 'b', 'c', 'd', 'e'];

    ell(0, 0, -2 + bounce, 18.5 * sx, 18.5 * sx, 15.2 * sz, goldR, 10, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (Math.abs((lx - ly) - sweep) < 3.4 && lz > 0) return 'W';
        if (lz < -8.0 * sz) return 'a';
        if (lz > 6.0 * sz && ly > 2) return 'e';
        return shade(goldR, nd + 0.12, px, py);
      }
    });
    cap(0, 0, 10.2 * sz + bounce, 0, 0, 18.8 * sz + bounce, 8.2 * sx, 0.8, ['b', 'c', 'd', 'e'], 12, { noInk: 1 });

    // Cute dark oval eyes
    dot3(13.6 * sx, 9.2 * sx, 1.4 + bounce, 'K', 2, 20, 1, 5.4);
    dot3(13.8 * sx, 9.4 * sx, 2.1 + bounce, 'W', 0, 22, 1, 6.0);
    dot3(16.9 * sx, 1.8 * sx, 1.4 + bounce, 'K', 2, 20, 1, 5.4);
    dot3(17.1 * sx, 2.0 * sx, 2.1 + bounce, 'W', 0, 22, 1, 6.0);

    // Sparkling floating white star motes around golden slime!
    for (let k = 0; k < 2; k++) {
      const a = ph + k * Math.PI;
      const mx = Math.cos(a) * 19, my = Math.sin(a) * 14, mz = 10 + Math.sin(a * 2) * 4.5 + bounce;
      const sx2 = Math.round(CX + (mx - my) * S);
      const sy2 = Math.round(CY + (mx + my) * 0.5 * S - mz * S);
      sdot(sx2, sy2, 'W', 0);
      if (Math.sin(ph * 2 + k * 2) > 0) {
        sdot(sx2 - 1, sy2, 'e', 0); sdot(sx2 + 1, sy2, 'e', 0);
        sdot(sx2, sy2 - 1, 'e', 0); sdot(sx2, sy2 + 1, 'e', 0);
      }
    }
    dot3(-6.2 * sx, 10.5 * sx, 7.6 * sz + bounce, 'W', 1, 25, 1, 4.6);

    flush(4.0, true);
    return canvas;
  };
})();
return goldslime_iso;
},
function(){
const mimicbox_iso = (() => {
  // ミミック　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#21131d",
    "Q": "#1a0d1c",
    "a": "#4d2419",
    "b": "#824024",
    "c": "#b86335",
    "d": "#e39154",
    "e": "#3e4459",
    "f": "#6c7591",
    "g": "#a6b0cc",
    "h": "#dbe2f2",
    "m": "#451226",
    "n": "#9e1932",
    "p": "#e8384c",
    "q": "#ff8085",
    "t": "#dad6e3",
    "W": "#fffef7",
    "y": "#ffd833"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const NN = N * N;
  const col = new Uint8Array(NN);
  const pid = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const noInk = new Uint8Array(NN);
  const pKeys = Object.keys(pal);
  const pMap = {};
  const pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i];
    pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K || 1;
  const CREASE = pMap.Q || INK;
  let S = 1, CX = (N >> 1), CY = (N >> 1) + 6;
  // Light: top (+Z) brightest, near side (+Y, viewer-left) well-lit, front (+X, viewer-right) crisp shadow
  const LX = -0.32, LY = 0.44, LZ = 0.84;

  function rampIdx(r) {
    const out = new Uint8Array(r.length);
    for (let i = 0; i < r.length; i++) out[i] = typeof r[i] === "number" ? r[i] : pMap[r[i]];
    return out;
  }
  function bayer(x, y) { return ((x & 1) * 2 + (y & 1) * 3) & 3; }
  function shade(ramp, nd, x, y, dith) {
    const len = ramp.length;
    if (len === 1) return ramp[0];
    let v = (nd + 0.56) * 0.72;
    if (dith) v += (bayer(x, y) - 1.5) * dith;
    const idx = v <= 0 ? 0 : v >= 1 ? len - 1 : (v * len) | 0;
    return ramp[idx];
  }
  function clear() {
    col.fill(0); pid.fill(0); zbf.fill(-1e9); noInk.fill(0); data.fill(0);
  }
  function put(x, y, t, c, part, nk) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x;
    if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c];
    if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk;
  }
  function projBounds(x0, y0, z0, x1, y1, z1, pad) {
    const p = pad === undefined ? 2 : pad;
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    const xs0 = x0, xs1 = x1, ys0 = y0, ys1 = y1, zs0 = z0, zs1 = z1;
    for (let a = 0; a < 2; a++) {
      const x = a ? xs1 : xs0;
      for (let b = 0; b < 2; b++) {
        const y = b ? ys1 : ys0;
        const sx = CX + (x - y) * S;
        const baseSy = CY + (x + y) * 0.5 * S;
        if (sx < mnX) mnX = sx; if (sx > mxX) mxX = sx;
        const sy0 = baseSy - zs0 * S, sy1 = baseSy - zs1 * S;
        if (sy0 < mnY) mnY = sy0; if (sy1 < mnY) mnY = sy1;
        if (sy0 > mxY) mxY = sy0; if (sy1 > mxY) mxY = sy1;
      }
    }
    return [
      Math.max(1, Math.floor(mnX - p)),
      Math.min(N - 2, Math.ceil(mxX + p)),
      Math.max(1, Math.floor(mnY - p)),
      Math.min(N - 2, Math.ceil(mxY + p))
    ];
  }
  function makeRot(rx, ry, rz) {
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    return [
      cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx,
      sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx,
      -sy, cy * sx, cy * cx
    ];
  }
  function box(mx, my, mz, hx, hy, hz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const bev = opt && opt.bevel;
    const rad = R ? Math.hypot(hx, hy, hz) : 0;
    const bb = R ? projBounds(mx - rad, my - rad, mz - rad, mx + rad, my + rad, mz + rad)
                 : projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    const invS = 1 / S;
    const ldx = R ? (R[0] + R[3] + R[6]) : 1;
    const ldy = R ? (R[1] + R[4] + R[7]) : 1;
    const ldz = R ? (R[2] + R[5] + R[8]) : 1;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        let ox = v + 0.5 * u - mx, oy = v - 0.5 * u - my, oz = -mz;
        if (R) {
          const lx = R[0] * ox + R[3] * oy + R[6] * oz;
          const ly = R[1] * ox + R[4] * oy + R[7] * oz;
          const lz = R[2] * ox + R[5] * oy + R[8] * oz;
          ox = lx; oy = ly; oz = lz;
        }
        let t0 = -1e9, t1 = 1e9, nx = 0, ny = 0, nz = 0, hit = 0;
        if (Math.abs(ldx) < 1e-6) { if (ox < -hx || ox > hx) continue; }
        else {
          let a = (-hx - ox) / ldx, b = (hx - ox) / ldx, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = sn; ny = 0; nz = 0; hit = sn > 0 ? 1 : 2; }
          if (t0 > t1) continue;
        }
        if (Math.abs(ldy) < 1e-6) { if (oy < -hy || oy > hy) continue; }
        else {
          let a = (-hy - oy) / ldy, b = (hy - oy) / ldy, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = sn; nz = 0; hit = sn > 0 ? 3 : 4; }
          if (t0 > t1) continue;
        }
        if (Math.abs(ldz) < 1e-6) { if (oz < -hz || oz > hz) continue; }
        else {
          let a = (-hz - oz) / ldz, b = (hz - oz) / ldz, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = 0; nz = sn; hit = sn > 0 ? 5 : 6; }
          if (t0 > t1) continue;
        }
        if (t1 <= zbf[row + px]) continue;
        const lx = ox + ldx * t1, ly = oy + ldy * t1, lz = oz + ldz * t1;
        let gnx = nx, gny = ny, gnz = nz;
        if (R) {
          gnx = R[0] * nx + R[1] * ny + R[2] * nz;
          gny = R[3] * nx + R[4] * ny + R[5] * nz;
          gnz = R[6] * nx + R[7] * ny + R[8] * nz;
        }
        const nd = gnx * LX + gny * LY + gnz * LZ;
        let c;
        if (fn) {
          c = fn(lx, ly, lz, nx, ny, nz, nd, hit, px, py);
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
        } else {
          c = shade(ramp, nd, px, py, dth);
          if (bev && ((hit === 5 && (lx > hx - 0.9 || ly > hy - 0.9)) || ((hit === 1 || hit === 3) && lz > hz - 0.85))) c = bev;
        }
        put(px, py, t1, c, part, nk);
      }
    }
  }
  function ell(mx, my, mz, rx, ry, rz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const mr = R ? Math.max(rx, ry, rz) : 0;
    const bb = R ? projBounds(mx - mr, my - mr, mz - mr, mx + mr, my + mr, mz + mr)
                 : projBounds(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz);
    const invx = 1 / (rx * rx), invy = 1 / (ry * ry), invz = 1 / (rz * rz);
    const ldx = R ? (R[0] + R[3] + R[6]) : 1;
    const ldy = R ? (R[1] + R[4] + R[7]) : 1;
    const ldz = R ? (R[2] + R[5] + R[8]) : 1;
    const A = ldx * ldx * invx + ldy * ldy * invy + ldz * ldz * invz;
    const invA = 1 / A;
    const invS = 1 / S;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        let ox = v + 0.5 * u - mx, oy = v - 0.5 * u - my, oz = -mz;
        if (R) {
          const tx = R[0] * ox + R[3] * oy + R[6] * oz;
          const ty = R[1] * ox + R[4] * oy + R[7] * oz;
          const tz = R[2] * ox + R[5] * oy + R[8] * oz;
          ox = tx; oy = ty; oz = tz;
        }
        const B = ox * ldx * invx + oy * ldy * invy + oz * ldz * invz;
        const C = ox * ox * invx + oy * oy * invy + oz * oz * invz - 1;
        const disc = B * B - A * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) * invA;
        if (t <= zbf[row + px]) continue;
        const lx = ox + ldx * t, ly = oy + ldy * t, lz = oz + ldz * t;
        let nx = lx * invx, ny = ly * invy, nz = lz * invz;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        let gnx = nx, gny = ny, gnz = nz;
        if (R) {
          gnx = R[0] * nx + R[1] * ny + R[2] * nz;
          gny = R[3] * nx + R[4] * ny + R[5] * nz;
          gnz = R[6] * nx + R[7] * ny + R[8] * nz;
        }
        const nd = gnx * LX + gny * LY + gnz * LZ;
        let c;
        if (fn) {
          c = fn(lx, ly, lz, gnx, gny, gnz, nd, px, py);
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
        } else {
          c = shade(ramp, nd, px, py, dth);
        }
        put(px, py, t, c, part, nk);
      }
    }
  }
  function cyl(mx, my, z0, z1, r0, r1, ramp, part, opt) {
    const h = z1 - z0;
    if (h <= 0.001) return;
    const rm = Math.max(r0, r1);
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const openTop = opt && opt.openTop;
    const hollow = (opt && opt.hollow) || 0;
    const bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1);
    const k = (r1 - r0) / h;
    const rb = r0 - k * z0;
    const A = 2 - k * k;
    const invA = Math.abs(A) > 1e-6 ? 1 / A : 0;
    const invS = 1 / S;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        const ox = v + 0.5 * u - mx, oy = v - 0.5 * u - my;
        if (!openTop && r1 > 0.01 && z1 > zbf[row + px]) {
          const cx1 = ox + z1, cy1 = oy + z1;
          const d2 = cx1 * cx1 + cy1 * cy1;
          if (d2 <= r1 * r1 && d2 >= hollow * hollow) {
            let c = fn ? fn(cx1, cy1, h, 0, 0, 1, LZ, 5, px, py) : undefined;
            if (c !== null) {
              if (c === undefined) c = shade(ramp, LZ, px, py, dth);
              put(px, py, z1, c, part, nk);
            }
          }
        }
        if (invA) {
          const B = ox + oy - rb * k;
          const C = ox * ox + oy * oy - rb * rb;
          const disc = B * B - A * C;
          if (disc >= 0) {
            const sq = Math.sqrt(disc);
            let ta = (-B + sq) * invA, tb = (-B - sq) * invA;
            if (tb > ta) { const w = ta; ta = tb; tb = w; }
            const lim = (openTop || hollow) ? 2 : 1;
            for (let j = 0; j < lim; j++) {
              const t = j ? tb : ta;
              if (t < z0 || t > z1 || t <= zbf[row + px]) continue;
              const lx = ox + t, ly = oy + t, lz = t - z0;
              const rad = r0 + k * lz;
              if (rad < 0) continue;
              let nx = lx, ny = ly, nz = -k * rad;
              const nl = Math.hypot(nx, ny, nz) || 1;
              nx /= nl; ny /= nl; nz /= nl;
              if (j) { nx = -nx; ny = -ny; nz = -nz; }
              const nd = nx * LX + ny * LY + nz * LZ;
              let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, j ? 2 : 1, px, py) : undefined;
              if (c === null) continue;
              if (c === undefined) c = shade(ramp, nd, px, py, dth);
              put(px, py, t, c, part, nk);
            }
          }
        }
      }
    }
  }
  function cap(x0, y0, z0, x1, y1, z1, r0, r1, ramp, part, opt) {
    const ux = x1 - x0, uy = y1 - y0, uz = z1 - z0;
    const len = Math.hypot(ux, uy, uz) || 1e-5;
    const rm = Math.max(r0, r1);
    const bb = projBounds(
      Math.min(x0, x1) - rm, Math.min(y0, y1) - rm, Math.min(z0, z1) - rm,
      Math.max(x0, x1) + rm, Math.max(y0, y1) + rm, Math.max(z0, z1) + rm
    );
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const ax = ux / len, ay = uy / len, az = uz / len;
    const rX = Math.abs(az) < 0.9 ? 0 : 1, rZ = Math.abs(az) < 0.9 ? 1 : 0;
    let bx = ay * rZ, by = az * rX - ax * rZ, bz = -ay * rX;
    const bl = Math.hypot(bx, by, bz) || 1;
    bx /= bl; by /= bl; bz /= bl;
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    const db = bx + by + bz, dc = cx + cy + cz, da = ax + ay + az;
    const k = (r1 - r0) / len;
    const A = db * db + dc * dc - k * k * da * da;
    const invA = Math.abs(A) > 1e-6 ? 1 / A : 0;
    const invS = 1 / S;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        const rx = v + 0.5 * u, ry = v - 0.5 * u;
        for (let s = 0; s < 2; s++) {
          const sx = s ? x1 : x0, sy = s ? y1 : y0, sz = s ? z1 : z0, sr = s ? r1 : r0;
          if (sr < 0.05) continue;
          const ox = rx - sx, oy = ry - sy, oz = -sz;
          const B = ox + oy + oz;
          const C = ox * ox + oy * oy + oz * oz - sr * sr;
          const disc = B * B - 3 * C;
          if (disc < 0) continue;
          const t = (-B + Math.sqrt(disc)) * 0.33333333;
          if (t <= zbf[row + px]) continue;
          const lx = ox + t, ly = oy + t, lz = oz + t;
          const nx = lx / sr, ny = ly / sr, nz = lz / sr;
          const nd = nx * LX + ny * LY + nz * LZ;
          let c = fn ? fn(s ? len : 0, lx, ly, lz, nx, ny, nz, nd, px, py) : undefined;
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
          put(px, py, t, c, part, nk);
        }
        if (invA) {
          const ox0 = rx - x0, oy0 = ry - y0, oz0 = -z0;
          const ob = ox0 * bx + oy0 * by + oz0 * bz;
          const oc = ox0 * cx + oy0 * cy + oz0 * cz;
          const oa = ox0 * ax + oy0 * ay + oz0 * az;
          const rb = r0 + k * oa;
          const B = ob * db + oc * dc - rb * k * da;
          const C = ob * ob + oc * oc - rb * rb;
          const disc = B * B - A * C;
          if (disc >= 0) {
            const t = (-B + Math.sqrt(disc)) * invA;
            if (t > zbf[row + px]) {
              const h = oa + da * t;
              if (h >= 0 && h <= len) {
                const wb = ob + db * t, wc = oc + dc * t;
                const rad = r0 + k * h;
                let lnx = wb, lny = wc, lnz = -k * rad;
                const nl = Math.hypot(lnx, lny, lnz) || 1;
                lnx /= nl; lny /= nl; lnz /= nl;
                const nx = lnx * bx + lny * cx + lnz * ax;
                const ny = lnx * by + lny * cy + lnz * ay;
                const nz = lnx * bz + lny * cz + lnz * az;
                const nd = nx * LX + ny * LY + nz * LZ;
                let c = fn ? fn(h, wb, wc, h, nx, ny, nz, nd, px, py) : undefined;
                if (c !== null) {
                  if (c === undefined) c = shade(ramp, nd, px, py, dth);
                  put(px, py, t, c, part, nk);
                }
              }
            }
          }
        }
      }
    }
  }
  function tri(p0, p1, p2, ramp, part, opt) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    const dv = nx + ny + nz;
    if (Math.abs(dv) < 1e-5) return;
    if (dv < 0) {
      if (!(opt && opt.twoSided)) return;
      nx = -nx; ny = -ny; nz = -nz;
    }
    const nd = nx * LX + ny * LY + nz * LZ;
    const dth = (opt && opt.dith) || 0;
    const nk = opt && opt.noInk ? 1 : 0;
    const fn = opt && opt.fn;
    const s0x = CX + (p0[0] - p0[1]) * S, s0y = CY + (p0[0] + p0[1]) * 0.5 * S - p0[2] * S;
    const s1x = CX + (p1[0] - p1[1]) * S, s1y = CY + (p1[0] + p1[1]) * 0.5 * S - p1[2] * S;
    const s2x = CX + (p2[0] - p2[1]) * S, s2y = CY + (p2[0] + p2[1]) * 0.5 * S - p2[2] * S;
    const mnX = Math.max(1, Math.floor(Math.min(s0x, s1x, s2x)));
    const mxX = Math.min(N - 2, Math.ceil(Math.max(s0x, s1x, s2x)));
    const mnY = Math.max(1, Math.floor(Math.min(s0y, s1y, s2y)));
    const mxY = Math.min(N - 2, Math.ceil(Math.max(s0y, s1y, s2y)));
    const area = (s1x - s0x) * (s2y - s0y) - (s2x - s0x) * (s1y - s0y);
    if (Math.abs(area) < 0.01) return;
    const invA = 1 / area;
    const fz = nx * p0[0] + ny * p0[1] + nz * p0[2];
    const invD = 1 / (nx + ny + nz);
    const invS = 1 / S;
    for (let py = mnY; py <= mxY; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = mnX; px <= mxX; px++) {
        const w1 = ((s1x - px) * (s2y - py) - (s2x - px) * (s1y - py)) * invA;
        const w2 = ((s2x - px) * (s0y - py) - (s0x - px) * (s2y - py)) * invA;
        const w3 = 1 - w1 - w2;
        if (w1 < -0.02 || w2 < -0.02 || w3 < -0.02) continue;
        const u = (px - CX) * invS;
        const rx = v + 0.5 * u, ry = v - 0.5 * u;
        const t = (fz - nx * rx - ny * ry) * invD;
        if (t <= zbf[row + px]) continue;
        let c = fn ? fn(rx + t, ry + t, t, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = shade(ramp, nd, px, py, dth);
        put(px, py, t, c, part, nk);
      }
    }
  }
  function quad(p0, p1, p2, p3, ramp, part, opt) {
    tri(p0, p1, p2, ramp, part, opt);
    tri(p0, p2, p3, ramp, part, opt);
  }
  function dot3(x, y, z, c, r, part, nk, dz) {
    const sx = Math.round(CX + (x - y) * S);
    const sy = Math.round(CY + (x + y) * 0.5 * S - z * S);
    const t = z + (dz === undefined ? 0.5 : dz);
    const rr = r || 0;
    const pr = part || 200;
    const n = nk === undefined ? 1 : nk;
    if (rr <= 0) put(sx, sy, t, c, pr, n);
    else {
      for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= rr * rr + 0.25) put(sx + dx, sy + dy, t, c, pr, n);
      }
    }
  }
  function sdot(px, py, c, r) {
    const xi = Math.round(px), yi = Math.round(py), rr = r || 0;
    if (rr <= 0) {
      if (xi >= 1 && xi < N - 1 && yi >= 1 && yi < N - 1) {
        const i = yi * N + xi;
        col[i] = typeof c === "number" ? c : pMap[c];
        noInk[i] = 1; zbf[i] = 1e6;
      }
    } else {
      for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= rr) sdot(xi + dx, yi + dy, c, 0);
      }
    }
  }
  function poly(pts, ramp, part, opt) {
    for (let i = 1; i < pts.length - 1; i++) tri(pts[0], pts[i], pts[i + 1], ramp, part, opt);
  }
  function flush(creaseGap, useCrease) {
    const cg = creaseGap === undefined ? 3.8 : creaseGap;
    const uc = useCrease === undefined ? true : useCrease;
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x;
        const c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) ||
              (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) {
            data[i] = pal32[INK];
          }
        } else {
          let dc = c;
          if (uc && !noInk[i] && pid[i] > 0) {
            const z0 = zbf[i], p0 = pid[i];
            if ((x < N - 1 && col[i + 1] && pid[i + 1] && pid[i + 1] !== p0 && !noInk[i + 1] && zbf[i + 1] - z0 > cg) ||
                (x > 0 && col[i - 1] && pid[i - 1] && pid[i - 1] !== p0 && !noInk[i - 1] && zbf[i - 1] - z0 > cg) ||
                (y < N - 1 && col[i + N] && pid[i + N] && pid[i + N] !== p0 && !noInk[i + N] && zbf[i + N] - z0 > cg) ||
                (y > 0 && col[i - N] && pid[i - N] && pid[i - N] !== p0 && !noInk[i - N] && zbf[i - N] - z0 > cg)) {
              dc = CREASE;
            }
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  S = 1.06;
  CX = 40;
  CY = 52;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const jaw = 0.48 + Math.sin(ph * 2) * 0.14; // chattering open lid!
    const tongueW = Math.sin(ph) * 2.8;
    const woodR = ['a', 'b', 'c', 'd'];
    const ironR = ['e', 'f', 'g', 'h'];
    const mouthR = ['m', 'n', 'p', 'q'];
    const toothR = ['t', 'W'];

    // Lower wooden chest box with iron frame bands ONLY around edges & center strap!
    box(0, 0, -4, 14.0, 11.5, 9.0, woodR, 10, {
      fn: (lx, ly, lz, nx, ny, nz, nd, hit, px, py) => {
        if (hit === 5) return 'Q';
        const isTopBot = lz > 6.8 || lz < -6.8;
        const isCenterStrap = Math.abs(ly) < 1.3 && hit <= 2;
        const isCorner = (hit <= 2 && Math.abs(ly) > 9.1) || (hit >= 3 && hit <= 4 && Math.abs(lx) > 11.4);
        if (isTopBot || isCorner || isCenterStrap) return shade(ironR, nd + 0.08, px, py);
        if (Math.abs(lz + 2.5) < 0.5 || Math.abs(lz - 2.5) < 0.5) return 'a'; // wood plank grooves
        return shade(woodR, nd + 0.12, px, py);
      }
    });

    // Lower white jagged teeth ringing open rim (+X & +Y)!
    for (let k = -2; k <= 2; k++) {
      cap(12.2, k * 4.2, 4.8, 12.6, k * 4.2, 8.8, 1.5, 0.3, toothR, 18, { noInk: 1 });
      if (k >= -1) cap(k * 4.8, 10.6, 4.8, k * 4.8, 11.0, 8.5, 1.4, 0.3, toothR, 18, { noInk: 1 });
    }

    // Hinged upper chest lid swinging back along -X!
    const hingeX = -13.0, hingeZ = 5.0;
    const lidCx = hingeX + Math.cos(jaw) * 13.0;
    const lidCz = hingeZ + Math.sin(jaw) * 13.0;
    box(lidCx, 0, lidCz + 2.5, 14.0, 11.5, 5.2, woodR, 25, {
      rot: [0, -jaw, 0],
      fn: (lx, ly, lz, nx, ny, nz, nd, hit, px, py) => {
        if (hit === 6) return 'Q';
        const isEdge = (hit === 5 && (Math.abs(lx) > 11.4 || Math.abs(ly) > 9.1 || Math.abs(ly) < 1.3)) ||
                       (hit <= 2 && (Math.abs(ly) > 9.1 || Math.abs(lz) > 3.2)) ||
                       (hit >= 3 && hit <= 4 && (Math.abs(lx) > 11.4 || Math.abs(lz) > 3.2));
        if (isEdge) return shade(ironR, nd + 0.08, px, py);
        if (hit === 5 && Math.abs(lx) < 1.0) return 'a';
        return shade(woodR, nd + 0.12, px, py);
      }
    });
    // Upper row of fangs hanging down from open front lid edge!
    const lipX = hingeX + Math.cos(jaw) * 24.5;
    const lipZ = hingeZ + Math.sin(jaw) * 24.5;
    for (let k = -2; k <= 2; k++) {
      cap(lipX, k * 4.0, lipZ - 1.5, lipX + 1.0, k * 4.0, lipZ - 5.8, 1.4, 0.3, toothR, 28, { noInk: 1 });
    }

    // Glowing yellow monster eyes peering from dark interior!
    dot3(2.5, 4.8, 9.2, 'K', 2, 32, 1, 5.0);
    dot3(2.8, 5.0, 9.2, 'y', 1, 33, 1, 5.5);
    dot3(6.5, -3.2, 9.2, 'K', 2, 32, 1, 5.0);
    dot3(6.8, -3.0, 9.2, 'y', 1, 33, 1, 5.5);

    // Long thick waving bright crimson tongue spilling out front-right (+X)!
    cap(4.0, 0.5, 4.5, 16.5, 2.0 + tongueW * 0.4, 3.8, 3.8, 3.2, mouthR, 40);
    cap(16.5, 2.0 + tongueW * 0.4, 3.8, 22.8, 4.2 + tongueW, -2.5, 3.0, 2.0, mouthR, 40);
    cap(22.8, 4.2 + tongueW, -2.5, 25.0, 5.0 + tongueW * 1.15, -5.8, 1.9, 0.9, mouthR, 40, { noInk: 1 });

    flush(3.6, true);
    return canvas;
  };
})();
return mimicbox_iso;
},
function(){
const gazer_iso = (() => {
  // 浮遊魔眼　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#1a1026",
    "Q": "#231233",
    "a": "#381a59",
    "b": "#612d94",
    "c": "#8f4ec7",
    "d": "#c48cf2",
    "s": "#d4cfe6",
    "W": "#fffef7",
    "r": "#8c112b",
    "u": "#e62942",
    "v": "#ff7a80",
    "t": "#522575"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const NN = N * N;
  const col = new Uint8Array(NN);
  const pid = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const noInk = new Uint8Array(NN);
  const pKeys = Object.keys(pal);
  const pMap = {};
  const pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i];
    pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K || 1;
  const CREASE = pMap.Q || INK;
  let S = 1, CX = (N >> 1), CY = (N >> 1) + 6;
  // Light: top (+Z) brightest, near side (+Y, viewer-left) well-lit, front (+X, viewer-right) crisp shadow
  const LX = -0.32, LY = 0.44, LZ = 0.84;

  function rampIdx(r) {
    const out = new Uint8Array(r.length);
    for (let i = 0; i < r.length; i++) out[i] = typeof r[i] === "number" ? r[i] : pMap[r[i]];
    return out;
  }
  function bayer(x, y) { return ((x & 1) * 2 + (y & 1) * 3) & 3; }
  function shade(ramp, nd, x, y, dith) {
    const len = ramp.length;
    if (len === 1) return ramp[0];
    let v = (nd + 0.56) * 0.72;
    if (dith) v += (bayer(x, y) - 1.5) * dith;
    const idx = v <= 0 ? 0 : v >= 1 ? len - 1 : (v * len) | 0;
    return ramp[idx];
  }
  function clear() {
    col.fill(0); pid.fill(0); zbf.fill(-1e9); noInk.fill(0); data.fill(0);
  }
  function put(x, y, t, c, part, nk) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x;
    if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c];
    if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk;
  }
  function projBounds(x0, y0, z0, x1, y1, z1, pad) {
    const p = pad === undefined ? 2 : pad;
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    const xs0 = x0, xs1 = x1, ys0 = y0, ys1 = y1, zs0 = z0, zs1 = z1;
    for (let a = 0; a < 2; a++) {
      const x = a ? xs1 : xs0;
      for (let b = 0; b < 2; b++) {
        const y = b ? ys1 : ys0;
        const sx = CX + (x - y) * S;
        const baseSy = CY + (x + y) * 0.5 * S;
        if (sx < mnX) mnX = sx; if (sx > mxX) mxX = sx;
        const sy0 = baseSy - zs0 * S, sy1 = baseSy - zs1 * S;
        if (sy0 < mnY) mnY = sy0; if (sy1 < mnY) mnY = sy1;
        if (sy0 > mxY) mxY = sy0; if (sy1 > mxY) mxY = sy1;
      }
    }
    return [
      Math.max(1, Math.floor(mnX - p)),
      Math.min(N - 2, Math.ceil(mxX + p)),
      Math.max(1, Math.floor(mnY - p)),
      Math.min(N - 2, Math.ceil(mxY + p))
    ];
  }
  function makeRot(rx, ry, rz) {
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    return [
      cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx,
      sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx,
      -sy, cy * sx, cy * cx
    ];
  }
  function box(mx, my, mz, hx, hy, hz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const bev = opt && opt.bevel;
    const rad = R ? Math.hypot(hx, hy, hz) : 0;
    const bb = R ? projBounds(mx - rad, my - rad, mz - rad, mx + rad, my + rad, mz + rad)
                 : projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    const invS = 1 / S;
    const ldx = R ? (R[0] + R[3] + R[6]) : 1;
    const ldy = R ? (R[1] + R[4] + R[7]) : 1;
    const ldz = R ? (R[2] + R[5] + R[8]) : 1;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        let ox = v + 0.5 * u - mx, oy = v - 0.5 * u - my, oz = -mz;
        if (R) {
          const lx = R[0] * ox + R[3] * oy + R[6] * oz;
          const ly = R[1] * ox + R[4] * oy + R[7] * oz;
          const lz = R[2] * ox + R[5] * oy + R[8] * oz;
          ox = lx; oy = ly; oz = lz;
        }
        let t0 = -1e9, t1 = 1e9, nx = 0, ny = 0, nz = 0, hit = 0;
        if (Math.abs(ldx) < 1e-6) { if (ox < -hx || ox > hx) continue; }
        else {
          let a = (-hx - ox) / ldx, b = (hx - ox) / ldx, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = sn; ny = 0; nz = 0; hit = sn > 0 ? 1 : 2; }
          if (t0 > t1) continue;
        }
        if (Math.abs(ldy) < 1e-6) { if (oy < -hy || oy > hy) continue; }
        else {
          let a = (-hy - oy) / ldy, b = (hy - oy) / ldy, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = sn; nz = 0; hit = sn > 0 ? 3 : 4; }
          if (t0 > t1) continue;
        }
        if (Math.abs(ldz) < 1e-6) { if (oz < -hz || oz > hz) continue; }
        else {
          let a = (-hz - oz) / ldz, b = (hz - oz) / ldz, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = 0; nz = sn; hit = sn > 0 ? 5 : 6; }
          if (t0 > t1) continue;
        }
        if (t1 <= zbf[row + px]) continue;
        const lx = ox + ldx * t1, ly = oy + ldy * t1, lz = oz + ldz * t1;
        let gnx = nx, gny = ny, gnz = nz;
        if (R) {
          gnx = R[0] * nx + R[1] * ny + R[2] * nz;
          gny = R[3] * nx + R[4] * ny + R[5] * nz;
          gnz = R[6] * nx + R[7] * ny + R[8] * nz;
        }
        const nd = gnx * LX + gny * LY + gnz * LZ;
        let c;
        if (fn) {
          c = fn(lx, ly, lz, nx, ny, nz, nd, hit, px, py);
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
        } else {
          c = shade(ramp, nd, px, py, dth);
          if (bev && ((hit === 5 && (lx > hx - 0.9 || ly > hy - 0.9)) || ((hit === 1 || hit === 3) && lz > hz - 0.85))) c = bev;
        }
        put(px, py, t1, c, part, nk);
      }
    }
  }
  function ell(mx, my, mz, rx, ry, rz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const mr = R ? Math.max(rx, ry, rz) : 0;
    const bb = R ? projBounds(mx - mr, my - mr, mz - mr, mx + mr, my + mr, mz + mr)
                 : projBounds(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz);
    const invx = 1 / (rx * rx), invy = 1 / (ry * ry), invz = 1 / (rz * rz);
    const ldx = R ? (R[0] + R[3] + R[6]) : 1;
    const ldy = R ? (R[1] + R[4] + R[7]) : 1;
    const ldz = R ? (R[2] + R[5] + R[8]) : 1;
    const A = ldx * ldx * invx + ldy * ldy * invy + ldz * ldz * invz;
    const invA = 1 / A;
    const invS = 1 / S;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        let ox = v + 0.5 * u - mx, oy = v - 0.5 * u - my, oz = -mz;
        if (R) {
          const tx = R[0] * ox + R[3] * oy + R[6] * oz;
          const ty = R[1] * ox + R[4] * oy + R[7] * oz;
          const tz = R[2] * ox + R[5] * oy + R[8] * oz;
          ox = tx; oy = ty; oz = tz;
        }
        const B = ox * ldx * invx + oy * ldy * invy + oz * ldz * invz;
        const C = ox * ox * invx + oy * oy * invy + oz * oz * invz - 1;
        const disc = B * B - A * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) * invA;
        if (t <= zbf[row + px]) continue;
        const lx = ox + ldx * t, ly = oy + ldy * t, lz = oz + ldz * t;
        let nx = lx * invx, ny = ly * invy, nz = lz * invz;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        let gnx = nx, gny = ny, gnz = nz;
        if (R) {
          gnx = R[0] * nx + R[1] * ny + R[2] * nz;
          gny = R[3] * nx + R[4] * ny + R[5] * nz;
          gnz = R[6] * nx + R[7] * ny + R[8] * nz;
        }
        const nd = gnx * LX + gny * LY + gnz * LZ;
        let c;
        if (fn) {
          c = fn(lx, ly, lz, gnx, gny, gnz, nd, px, py);
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
        } else {
          c = shade(ramp, nd, px, py, dth);
        }
        put(px, py, t, c, part, nk);
      }
    }
  }
  function cyl(mx, my, z0, z1, r0, r1, ramp, part, opt) {
    const h = z1 - z0;
    if (h <= 0.001) return;
    const rm = Math.max(r0, r1);
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const openTop = opt && opt.openTop;
    const hollow = (opt && opt.hollow) || 0;
    const bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1);
    const k = (r1 - r0) / h;
    const rb = r0 - k * z0;
    const A = 2 - k * k;
    const invA = Math.abs(A) > 1e-6 ? 1 / A : 0;
    const invS = 1 / S;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        const ox = v + 0.5 * u - mx, oy = v - 0.5 * u - my;
        if (!openTop && r1 > 0.01 && z1 > zbf[row + px]) {
          const cx1 = ox + z1, cy1 = oy + z1;
          const d2 = cx1 * cx1 + cy1 * cy1;
          if (d2 <= r1 * r1 && d2 >= hollow * hollow) {
            let c = fn ? fn(cx1, cy1, h, 0, 0, 1, LZ, 5, px, py) : undefined;
            if (c !== null) {
              if (c === undefined) c = shade(ramp, LZ, px, py, dth);
              put(px, py, z1, c, part, nk);
            }
          }
        }
        if (invA) {
          const B = ox + oy - rb * k;
          const C = ox * ox + oy * oy - rb * rb;
          const disc = B * B - A * C;
          if (disc >= 0) {
            const sq = Math.sqrt(disc);
            let ta = (-B + sq) * invA, tb = (-B - sq) * invA;
            if (tb > ta) { const w = ta; ta = tb; tb = w; }
            const lim = (openTop || hollow) ? 2 : 1;
            for (let j = 0; j < lim; j++) {
              const t = j ? tb : ta;
              if (t < z0 || t > z1 || t <= zbf[row + px]) continue;
              const lx = ox + t, ly = oy + t, lz = t - z0;
              const rad = r0 + k * lz;
              if (rad < 0) continue;
              let nx = lx, ny = ly, nz = -k * rad;
              const nl = Math.hypot(nx, ny, nz) || 1;
              nx /= nl; ny /= nl; nz /= nl;
              if (j) { nx = -nx; ny = -ny; nz = -nz; }
              const nd = nx * LX + ny * LY + nz * LZ;
              let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, j ? 2 : 1, px, py) : undefined;
              if (c === null) continue;
              if (c === undefined) c = shade(ramp, nd, px, py, dth);
              put(px, py, t, c, part, nk);
            }
          }
        }
      }
    }
  }
  function cap(x0, y0, z0, x1, y1, z1, r0, r1, ramp, part, opt) {
    const ux = x1 - x0, uy = y1 - y0, uz = z1 - z0;
    const len = Math.hypot(ux, uy, uz) || 1e-5;
    const rm = Math.max(r0, r1);
    const bb = projBounds(
      Math.min(x0, x1) - rm, Math.min(y0, y1) - rm, Math.min(z0, z1) - rm,
      Math.max(x0, x1) + rm, Math.max(y0, y1) + rm, Math.max(z0, z1) + rm
    );
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const ax = ux / len, ay = uy / len, az = uz / len;
    const rX = Math.abs(az) < 0.9 ? 0 : 1, rZ = Math.abs(az) < 0.9 ? 1 : 0;
    let bx = ay * rZ, by = az * rX - ax * rZ, bz = -ay * rX;
    const bl = Math.hypot(bx, by, bz) || 1;
    bx /= bl; by /= bl; bz /= bl;
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    const db = bx + by + bz, dc = cx + cy + cz, da = ax + ay + az;
    const k = (r1 - r0) / len;
    const A = db * db + dc * dc - k * k * da * da;
    const invA = Math.abs(A) > 1e-6 ? 1 / A : 0;
    const invS = 1 / S;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        const rx = v + 0.5 * u, ry = v - 0.5 * u;
        for (let s = 0; s < 2; s++) {
          const sx = s ? x1 : x0, sy = s ? y1 : y0, sz = s ? z1 : z0, sr = s ? r1 : r0;
          if (sr < 0.05) continue;
          const ox = rx - sx, oy = ry - sy, oz = -sz;
          const B = ox + oy + oz;
          const C = ox * ox + oy * oy + oz * oz - sr * sr;
          const disc = B * B - 3 * C;
          if (disc < 0) continue;
          const t = (-B + Math.sqrt(disc)) * 0.33333333;
          if (t <= zbf[row + px]) continue;
          const lx = ox + t, ly = oy + t, lz = oz + t;
          const nx = lx / sr, ny = ly / sr, nz = lz / sr;
          const nd = nx * LX + ny * LY + nz * LZ;
          let c = fn ? fn(s ? len : 0, lx, ly, lz, nx, ny, nz, nd, px, py) : undefined;
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
          put(px, py, t, c, part, nk);
        }
        if (invA) {
          const ox0 = rx - x0, oy0 = ry - y0, oz0 = -z0;
          const ob = ox0 * bx + oy0 * by + oz0 * bz;
          const oc = ox0 * cx + oy0 * cy + oz0 * cz;
          const oa = ox0 * ax + oy0 * ay + oz0 * az;
          const rb = r0 + k * oa;
          const B = ob * db + oc * dc - rb * k * da;
          const C = ob * ob + oc * oc - rb * rb;
          const disc = B * B - A * C;
          if (disc >= 0) {
            const t = (-B + Math.sqrt(disc)) * invA;
            if (t > zbf[row + px]) {
              const h = oa + da * t;
              if (h >= 0 && h <= len) {
                const wb = ob + db * t, wc = oc + dc * t;
                const rad = r0 + k * h;
                let lnx = wb, lny = wc, lnz = -k * rad;
                const nl = Math.hypot(lnx, lny, lnz) || 1;
                lnx /= nl; lny /= nl; lnz /= nl;
                const nx = lnx * bx + lny * cx + lnz * ax;
                const ny = lnx * by + lny * cy + lnz * ay;
                const nz = lnx * bz + lny * cz + lnz * az;
                const nd = nx * LX + ny * LY + nz * LZ;
                let c = fn ? fn(h, wb, wc, h, nx, ny, nz, nd, px, py) : undefined;
                if (c !== null) {
                  if (c === undefined) c = shade(ramp, nd, px, py, dth);
                  put(px, py, t, c, part, nk);
                }
              }
            }
          }
        }
      }
    }
  }
  function tri(p0, p1, p2, ramp, part, opt) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    const dv = nx + ny + nz;
    if (Math.abs(dv) < 1e-5) return;
    if (dv < 0) {
      if (!(opt && opt.twoSided)) return;
      nx = -nx; ny = -ny; nz = -nz;
    }
    const nd = nx * LX + ny * LY + nz * LZ;
    const dth = (opt && opt.dith) || 0;
    const nk = opt && opt.noInk ? 1 : 0;
    const fn = opt && opt.fn;
    const s0x = CX + (p0[0] - p0[1]) * S, s0y = CY + (p0[0] + p0[1]) * 0.5 * S - p0[2] * S;
    const s1x = CX + (p1[0] - p1[1]) * S, s1y = CY + (p1[0] + p1[1]) * 0.5 * S - p1[2] * S;
    const s2x = CX + (p2[0] - p2[1]) * S, s2y = CY + (p2[0] + p2[1]) * 0.5 * S - p2[2] * S;
    const mnX = Math.max(1, Math.floor(Math.min(s0x, s1x, s2x)));
    const mxX = Math.min(N - 2, Math.ceil(Math.max(s0x, s1x, s2x)));
    const mnY = Math.max(1, Math.floor(Math.min(s0y, s1y, s2y)));
    const mxY = Math.min(N - 2, Math.ceil(Math.max(s0y, s1y, s2y)));
    const area = (s1x - s0x) * (s2y - s0y) - (s2x - s0x) * (s1y - s0y);
    if (Math.abs(area) < 0.01) return;
    const invA = 1 / area;
    const fz = nx * p0[0] + ny * p0[1] + nz * p0[2];
    const invD = 1 / (nx + ny + nz);
    const invS = 1 / S;
    for (let py = mnY; py <= mxY; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = mnX; px <= mxX; px++) {
        const w1 = ((s1x - px) * (s2y - py) - (s2x - px) * (s1y - py)) * invA;
        const w2 = ((s2x - px) * (s0y - py) - (s0x - px) * (s2y - py)) * invA;
        const w3 = 1 - w1 - w2;
        if (w1 < -0.02 || w2 < -0.02 || w3 < -0.02) continue;
        const u = (px - CX) * invS;
        const rx = v + 0.5 * u, ry = v - 0.5 * u;
        const t = (fz - nx * rx - ny * ry) * invD;
        if (t <= zbf[row + px]) continue;
        let c = fn ? fn(rx + t, ry + t, t, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = shade(ramp, nd, px, py, dth);
        put(px, py, t, c, part, nk);
      }
    }
  }
  function quad(p0, p1, p2, p3, ramp, part, opt) {
    tri(p0, p1, p2, ramp, part, opt);
    tri(p0, p2, p3, ramp, part, opt);
  }
  function dot3(x, y, z, c, r, part, nk, dz) {
    const sx = Math.round(CX + (x - y) * S);
    const sy = Math.round(CY + (x + y) * 0.5 * S - z * S);
    const t = z + (dz === undefined ? 0.5 : dz);
    const rr = r || 0;
    const pr = part || 200;
    const n = nk === undefined ? 1 : nk;
    if (rr <= 0) put(sx, sy, t, c, pr, n);
    else {
      for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= rr * rr + 0.25) put(sx + dx, sy + dy, t, c, pr, n);
      }
    }
  }
  function sdot(px, py, c, r) {
    const xi = Math.round(px), yi = Math.round(py), rr = r || 0;
    if (rr <= 0) {
      if (xi >= 1 && xi < N - 1 && yi >= 1 && yi < N - 1) {
        const i = yi * N + xi;
        col[i] = typeof c === "number" ? c : pMap[c];
        noInk[i] = 1; zbf[i] = 1e6;
      }
    } else {
      for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= rr) sdot(xi + dx, yi + dy, c, 0);
      }
    }
  }
  function poly(pts, ramp, part, opt) {
    for (let i = 1; i < pts.length - 1; i++) tri(pts[0], pts[i], pts[i + 1], ramp, part, opt);
  }
  function flush(creaseGap, useCrease) {
    const cg = creaseGap === undefined ? 3.8 : creaseGap;
    const uc = useCrease === undefined ? true : useCrease;
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x;
        const c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) ||
              (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) {
            data[i] = pal32[INK];
          }
        } else {
          let dc = c;
          if (uc && !noInk[i] && pid[i] > 0) {
            const z0 = zbf[i], p0 = pid[i];
            if ((x < N - 1 && col[i + 1] && pid[i + 1] && pid[i + 1] !== p0 && !noInk[i + 1] && zbf[i + 1] - z0 > cg) ||
                (x > 0 && col[i - 1] && pid[i - 1] && pid[i - 1] !== p0 && !noInk[i - 1] && zbf[i - 1] - z0 > cg) ||
                (y < N - 1 && col[i + N] && pid[i + N] && pid[i + N] !== p0 && !noInk[i + N] && zbf[i + N] - z0 > cg) ||
                (y > 0 && col[i - N] && pid[i - N] && pid[i - N] !== p0 && !noInk[i - N] && zbf[i - N] - z0 > cg)) {
              dc = CREASE;
            }
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  S = 1.04;
  CX = 41;
  CY = 48;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const floatZ = Math.sin(ph) * 2.4;
    const blink = t >= 34 && t < 38;
    const orbR = ['a', 'b', 'c', 'd'];

    // Six writhing eye-stalk tentacles radiating around body in 3D!
    const dirs = [
      [-1, 0.7, 0.9], [-0.4, -0.9, 1.0], [0.2, 0.95, 0.4],
      [-0.9, -0.6, -0.3], [-0.3, 0.85, -0.8], [0.5, -0.9, -0.4]
    ];
    for (let k = 0; k < 6; k++) {
      const [dx, dy, dz] = dirs[k];
      const l = Math.hypot(dx, dy, dz) || 1;
      const ux = dx / l, uy = dy / l, uz = dz / l;
      const wv = Math.sin(ph * 1.0 + k * 1.2) * 3.2;
      const p0x = ux * 10.5, p0y = uy * 10.5, p0z = uz * 10.5 + floatZ;
      const p1x = ux * 18.0 + wv * 0.4, p1y = uy * 18.0 + wv * 0.5, p1z = uz * 17.5 + floatZ + Math.cos(ph + k) * 2.0;
      const p2x = ux * 23.0 - wv * 0.3, p2y = uy * 23.0 + wv * 0.8, p2z = uz * 21.5 + floatZ + Math.sin(ph * 2 + k) * 2.5;
      cap(p0x, p0y, p0z, p1x, p1y, p1z, 2.3, 1.6, orbR, 10 + k);
      cap(p1x, p1y, p1z, p2x, p2y, p2z, 1.6, 1.1, ['b', 'c', 'd'], 10 + k);
      ell(p2x, p2y, p2z, 2.2, 2.2, 2.2, orbR, 20 + k, { noInk: 1 });
      dot3(p2x + 1.2, p2y + 1.2, p2z + 0.4, 'u', 0, 28, 1, 2.5);
    }

    // Giant central floating purple eyeball orb!
    ell(0, 0, floatZ, 12.6, 12.6, 12.2, orbR, 40, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        // Sclera white opening facing +X/+Y viewer center!
        const dFace = Math.hypot(lx - 9.2, ly - 5.2, lz - 0.5);
        if (dFace < 7.8) {
          if (blink && Math.abs(lz - 0.5) > 1.2) return shade(orbR, nd, px, py);
          if (dFace < 4.5 && !blink) {
            if (Math.abs(ly - 5.2) < 1.3 && Math.abs(lz - 0.5) < 3.6) return 'K'; // vertical slit pupil!
            return (dFace < 2.8 ? 'v' : 'u'); // vivid glowing red iris!
          }
          return lz > 2.5 ? 'W' : 's';
        }
        return shade(orbR, nd, px, py);
      }
    });
    if (!blink) {
      dot3(10.0, 8.2, 3.2 + floatZ, 'W', 1, 50, 1, 4.0);
    }

    flush(3.5, true);
    return canvas;
  };
})();
return gazer_iso;
},
function(){
const wraith_iso = (() => {
  // レイス　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#0e0e18",
    "Q": "#10101a",
    "a": "#1f2230",
    "b": "#363b52",
    "c": "#565d7a",
    "d": "#828aad",
    "e": "#185cd4",
    "f": "#40b4ff",
    "g": "#a8f2ff",
    "W": "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const NN = N * N;
  const col = new Uint8Array(NN);
  const pid = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const noInk = new Uint8Array(NN);
  const pKeys = Object.keys(pal);
  const pMap = {};
  const pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i];
    pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K || 1;
  const CREASE = pMap.Q || INK;
  let S = 1, CX = (N >> 1), CY = (N >> 1) + 6;
  // Light: top (+Z) brightest, near side (+Y, viewer-left) well-lit, front (+X, viewer-right) crisp shadow
  const LX = -0.32, LY = 0.44, LZ = 0.84;

  function rampIdx(r) {
    const out = new Uint8Array(r.length);
    for (let i = 0; i < r.length; i++) out[i] = typeof r[i] === "number" ? r[i] : pMap[r[i]];
    return out;
  }
  function bayer(x, y) { return ((x & 1) * 2 + (y & 1) * 3) & 3; }
  function shade(ramp, nd, x, y, dith) {
    const len = ramp.length;
    if (len === 1) return ramp[0];
    let v = (nd + 0.56) * 0.72;
    if (dith) v += (bayer(x, y) - 1.5) * dith;
    const idx = v <= 0 ? 0 : v >= 1 ? len - 1 : (v * len) | 0;
    return ramp[idx];
  }
  function clear() {
    col.fill(0); pid.fill(0); zbf.fill(-1e9); noInk.fill(0); data.fill(0);
  }
  function put(x, y, t, c, part, nk) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x;
    if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c];
    if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk;
  }
  function projBounds(x0, y0, z0, x1, y1, z1, pad) {
    const p = pad === undefined ? 2 : pad;
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    const xs0 = x0, xs1 = x1, ys0 = y0, ys1 = y1, zs0 = z0, zs1 = z1;
    for (let a = 0; a < 2; a++) {
      const x = a ? xs1 : xs0;
      for (let b = 0; b < 2; b++) {
        const y = b ? ys1 : ys0;
        const sx = CX + (x - y) * S;
        const baseSy = CY + (x + y) * 0.5 * S;
        if (sx < mnX) mnX = sx; if (sx > mxX) mxX = sx;
        const sy0 = baseSy - zs0 * S, sy1 = baseSy - zs1 * S;
        if (sy0 < mnY) mnY = sy0; if (sy1 < mnY) mnY = sy1;
        if (sy0 > mxY) mxY = sy0; if (sy1 > mxY) mxY = sy1;
      }
    }
    return [
      Math.max(1, Math.floor(mnX - p)),
      Math.min(N - 2, Math.ceil(mxX + p)),
      Math.max(1, Math.floor(mnY - p)),
      Math.min(N - 2, Math.ceil(mxY + p))
    ];
  }
  function makeRot(rx, ry, rz) {
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    return [
      cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx,
      sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx,
      -sy, cy * sx, cy * cx
    ];
  }
  function box(mx, my, mz, hx, hy, hz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const bev = opt && opt.bevel;
    const rad = R ? Math.hypot(hx, hy, hz) : 0;
    const bb = R ? projBounds(mx - rad, my - rad, mz - rad, mx + rad, my + rad, mz + rad)
                 : projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    const invS = 1 / S;
    const ldx = R ? (R[0] + R[3] + R[6]) : 1;
    const ldy = R ? (R[1] + R[4] + R[7]) : 1;
    const ldz = R ? (R[2] + R[5] + R[8]) : 1;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        let ox = v + 0.5 * u - mx, oy = v - 0.5 * u - my, oz = -mz;
        if (R) {
          const lx = R[0] * ox + R[3] * oy + R[6] * oz;
          const ly = R[1] * ox + R[4] * oy + R[7] * oz;
          const lz = R[2] * ox + R[5] * oy + R[8] * oz;
          ox = lx; oy = ly; oz = lz;
        }
        let t0 = -1e9, t1 = 1e9, nx = 0, ny = 0, nz = 0, hit = 0;
        if (Math.abs(ldx) < 1e-6) { if (ox < -hx || ox > hx) continue; }
        else {
          let a = (-hx - ox) / ldx, b = (hx - ox) / ldx, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = sn; ny = 0; nz = 0; hit = sn > 0 ? 1 : 2; }
          if (t0 > t1) continue;
        }
        if (Math.abs(ldy) < 1e-6) { if (oy < -hy || oy > hy) continue; }
        else {
          let a = (-hy - oy) / ldy, b = (hy - oy) / ldy, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = sn; nz = 0; hit = sn > 0 ? 3 : 4; }
          if (t0 > t1) continue;
        }
        if (Math.abs(ldz) < 1e-6) { if (oz < -hz || oz > hz) continue; }
        else {
          let a = (-hz - oz) / ldz, b = (hz - oz) / ldz, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = 0; nz = sn; hit = sn > 0 ? 5 : 6; }
          if (t0 > t1) continue;
        }
        if (t1 <= zbf[row + px]) continue;
        const lx = ox + ldx * t1, ly = oy + ldy * t1, lz = oz + ldz * t1;
        let gnx = nx, gny = ny, gnz = nz;
        if (R) {
          gnx = R[0] * nx + R[1] * ny + R[2] * nz;
          gny = R[3] * nx + R[4] * ny + R[5] * nz;
          gnz = R[6] * nx + R[7] * ny + R[8] * nz;
        }
        const nd = gnx * LX + gny * LY + gnz * LZ;
        let c;
        if (fn) {
          c = fn(lx, ly, lz, nx, ny, nz, nd, hit, px, py);
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
        } else {
          c = shade(ramp, nd, px, py, dth);
          if (bev && ((hit === 5 && (lx > hx - 0.9 || ly > hy - 0.9)) || ((hit === 1 || hit === 3) && lz > hz - 0.85))) c = bev;
        }
        put(px, py, t1, c, part, nk);
      }
    }
  }
  function ell(mx, my, mz, rx, ry, rz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const mr = R ? Math.max(rx, ry, rz) : 0;
    const bb = R ? projBounds(mx - mr, my - mr, mz - mr, mx + mr, my + mr, mz + mr)
                 : projBounds(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz);
    const invx = 1 / (rx * rx), invy = 1 / (ry * ry), invz = 1 / (rz * rz);
    const ldx = R ? (R[0] + R[3] + R[6]) : 1;
    const ldy = R ? (R[1] + R[4] + R[7]) : 1;
    const ldz = R ? (R[2] + R[5] + R[8]) : 1;
    const A = ldx * ldx * invx + ldy * ldy * invy + ldz * ldz * invz;
    const invA = 1 / A;
    const invS = 1 / S;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        let ox = v + 0.5 * u - mx, oy = v - 0.5 * u - my, oz = -mz;
        if (R) {
          const tx = R[0] * ox + R[3] * oy + R[6] * oz;
          const ty = R[1] * ox + R[4] * oy + R[7] * oz;
          const tz = R[2] * ox + R[5] * oy + R[8] * oz;
          ox = tx; oy = ty; oz = tz;
        }
        const B = ox * ldx * invx + oy * ldy * invy + oz * ldz * invz;
        const C = ox * ox * invx + oy * oy * invy + oz * oz * invz - 1;
        const disc = B * B - A * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) * invA;
        if (t <= zbf[row + px]) continue;
        const lx = ox + ldx * t, ly = oy + ldy * t, lz = oz + ldz * t;
        let nx = lx * invx, ny = ly * invy, nz = lz * invz;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        let gnx = nx, gny = ny, gnz = nz;
        if (R) {
          gnx = R[0] * nx + R[1] * ny + R[2] * nz;
          gny = R[3] * nx + R[4] * ny + R[5] * nz;
          gnz = R[6] * nx + R[7] * ny + R[8] * nz;
        }
        const nd = gnx * LX + gny * LY + gnz * LZ;
        let c;
        if (fn) {
          c = fn(lx, ly, lz, gnx, gny, gnz, nd, px, py);
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
        } else {
          c = shade(ramp, nd, px, py, dth);
        }
        put(px, py, t, c, part, nk);
      }
    }
  }
  function cyl(mx, my, z0, z1, r0, r1, ramp, part, opt) {
    const h = z1 - z0;
    if (h <= 0.001) return;
    const rm = Math.max(r0, r1);
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const openTop = opt && opt.openTop;
    const hollow = (opt && opt.hollow) || 0;
    const bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1);
    const k = (r1 - r0) / h;
    const rb = r0 - k * z0;
    const A = 2 - k * k;
    const invA = Math.abs(A) > 1e-6 ? 1 / A : 0;
    const invS = 1 / S;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        const ox = v + 0.5 * u - mx, oy = v - 0.5 * u - my;
        if (!openTop && r1 > 0.01 && z1 > zbf[row + px]) {
          const cx1 = ox + z1, cy1 = oy + z1;
          const d2 = cx1 * cx1 + cy1 * cy1;
          if (d2 <= r1 * r1 && d2 >= hollow * hollow) {
            let c = fn ? fn(cx1, cy1, h, 0, 0, 1, LZ, 5, px, py) : undefined;
            if (c !== null) {
              if (c === undefined) c = shade(ramp, LZ, px, py, dth);
              put(px, py, z1, c, part, nk);
            }
          }
        }
        if (invA) {
          const B = ox + oy - rb * k;
          const C = ox * ox + oy * oy - rb * rb;
          const disc = B * B - A * C;
          if (disc >= 0) {
            const sq = Math.sqrt(disc);
            let ta = (-B + sq) * invA, tb = (-B - sq) * invA;
            if (tb > ta) { const w = ta; ta = tb; tb = w; }
            const lim = (openTop || hollow) ? 2 : 1;
            for (let j = 0; j < lim; j++) {
              const t = j ? tb : ta;
              if (t < z0 || t > z1 || t <= zbf[row + px]) continue;
              const lx = ox + t, ly = oy + t, lz = t - z0;
              const rad = r0 + k * lz;
              if (rad < 0) continue;
              let nx = lx, ny = ly, nz = -k * rad;
              const nl = Math.hypot(nx, ny, nz) || 1;
              nx /= nl; ny /= nl; nz /= nl;
              if (j) { nx = -nx; ny = -ny; nz = -nz; }
              const nd = nx * LX + ny * LY + nz * LZ;
              let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, j ? 2 : 1, px, py) : undefined;
              if (c === null) continue;
              if (c === undefined) c = shade(ramp, nd, px, py, dth);
              put(px, py, t, c, part, nk);
            }
          }
        }
      }
    }
  }
  function cap(x0, y0, z0, x1, y1, z1, r0, r1, ramp, part, opt) {
    const ux = x1 - x0, uy = y1 - y0, uz = z1 - z0;
    const len = Math.hypot(ux, uy, uz) || 1e-5;
    const rm = Math.max(r0, r1);
    const bb = projBounds(
      Math.min(x0, x1) - rm, Math.min(y0, y1) - rm, Math.min(z0, z1) - rm,
      Math.max(x0, x1) + rm, Math.max(y0, y1) + rm, Math.max(z0, z1) + rm
    );
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const ax = ux / len, ay = uy / len, az = uz / len;
    const rX = Math.abs(az) < 0.9 ? 0 : 1, rZ = Math.abs(az) < 0.9 ? 1 : 0;
    let bx = ay * rZ, by = az * rX - ax * rZ, bz = -ay * rX;
    const bl = Math.hypot(bx, by, bz) || 1;
    bx /= bl; by /= bl; bz /= bl;
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    const db = bx + by + bz, dc = cx + cy + cz, da = ax + ay + az;
    const k = (r1 - r0) / len;
    const A = db * db + dc * dc - k * k * da * da;
    const invA = Math.abs(A) > 1e-6 ? 1 / A : 0;
    const invS = 1 / S;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        const rx = v + 0.5 * u, ry = v - 0.5 * u;
        for (let s = 0; s < 2; s++) {
          const sx = s ? x1 : x0, sy = s ? y1 : y0, sz = s ? z1 : z0, sr = s ? r1 : r0;
          if (sr < 0.05) continue;
          const ox = rx - sx, oy = ry - sy, oz = -sz;
          const B = ox + oy + oz;
          const C = ox * ox + oy * oy + oz * oz - sr * sr;
          const disc = B * B - 3 * C;
          if (disc < 0) continue;
          const t = (-B + Math.sqrt(disc)) * 0.33333333;
          if (t <= zbf[row + px]) continue;
          const lx = ox + t, ly = oy + t, lz = oz + t;
          const nx = lx / sr, ny = ly / sr, nz = lz / sr;
          const nd = nx * LX + ny * LY + nz * LZ;
          let c = fn ? fn(s ? len : 0, lx, ly, lz, nx, ny, nz, nd, px, py) : undefined;
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
          put(px, py, t, c, part, nk);
        }
        if (invA) {
          const ox0 = rx - x0, oy0 = ry - y0, oz0 = -z0;
          const ob = ox0 * bx + oy0 * by + oz0 * bz;
          const oc = ox0 * cx + oy0 * cy + oz0 * cz;
          const oa = ox0 * ax + oy0 * ay + oz0 * az;
          const rb = r0 + k * oa;
          const B = ob * db + oc * dc - rb * k * da;
          const C = ob * ob + oc * oc - rb * rb;
          const disc = B * B - A * C;
          if (disc >= 0) {
            const t = (-B + Math.sqrt(disc)) * invA;
            if (t > zbf[row + px]) {
              const h = oa + da * t;
              if (h >= 0 && h <= len) {
                const wb = ob + db * t, wc = oc + dc * t;
                const rad = r0 + k * h;
                let lnx = wb, lny = wc, lnz = -k * rad;
                const nl = Math.hypot(lnx, lny, lnz) || 1;
                lnx /= nl; lny /= nl; lnz /= nl;
                const nx = lnx * bx + lny * cx + lnz * ax;
                const ny = lnx * by + lny * cy + lnz * ay;
                const nz = lnx * bz + lny * cz + lnz * az;
                const nd = nx * LX + ny * LY + nz * LZ;
                let c = fn ? fn(h, wb, wc, h, nx, ny, nz, nd, px, py) : undefined;
                if (c !== null) {
                  if (c === undefined) c = shade(ramp, nd, px, py, dth);
                  put(px, py, t, c, part, nk);
                }
              }
            }
          }
        }
      }
    }
  }
  function tri(p0, p1, p2, ramp, part, opt) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    const dv = nx + ny + nz;
    if (Math.abs(dv) < 1e-5) return;
    if (dv < 0) {
      if (!(opt && opt.twoSided)) return;
      nx = -nx; ny = -ny; nz = -nz;
    }
    const nd = nx * LX + ny * LY + nz * LZ;
    const dth = (opt && opt.dith) || 0;
    const nk = opt && opt.noInk ? 1 : 0;
    const fn = opt && opt.fn;
    const s0x = CX + (p0[0] - p0[1]) * S, s0y = CY + (p0[0] + p0[1]) * 0.5 * S - p0[2] * S;
    const s1x = CX + (p1[0] - p1[1]) * S, s1y = CY + (p1[0] + p1[1]) * 0.5 * S - p1[2] * S;
    const s2x = CX + (p2[0] - p2[1]) * S, s2y = CY + (p2[0] + p2[1]) * 0.5 * S - p2[2] * S;
    const mnX = Math.max(1, Math.floor(Math.min(s0x, s1x, s2x)));
    const mxX = Math.min(N - 2, Math.ceil(Math.max(s0x, s1x, s2x)));
    const mnY = Math.max(1, Math.floor(Math.min(s0y, s1y, s2y)));
    const mxY = Math.min(N - 2, Math.ceil(Math.max(s0y, s1y, s2y)));
    const area = (s1x - s0x) * (s2y - s0y) - (s2x - s0x) * (s1y - s0y);
    if (Math.abs(area) < 0.01) return;
    const invA = 1 / area;
    const fz = nx * p0[0] + ny * p0[1] + nz * p0[2];
    const invD = 1 / (nx + ny + nz);
    const invS = 1 / S;
    for (let py = mnY; py <= mxY; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = mnX; px <= mxX; px++) {
        const w1 = ((s1x - px) * (s2y - py) - (s2x - px) * (s1y - py)) * invA;
        const w2 = ((s2x - px) * (s0y - py) - (s0x - px) * (s2y - py)) * invA;
        const w3 = 1 - w1 - w2;
        if (w1 < -0.02 || w2 < -0.02 || w3 < -0.02) continue;
        const u = (px - CX) * invS;
        const rx = v + 0.5 * u, ry = v - 0.5 * u;
        const t = (fz - nx * rx - ny * ry) * invD;
        if (t <= zbf[row + px]) continue;
        let c = fn ? fn(rx + t, ry + t, t, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = shade(ramp, nd, px, py, dth);
        put(px, py, t, c, part, nk);
      }
    }
  }
  function quad(p0, p1, p2, p3, ramp, part, opt) {
    tri(p0, p1, p2, ramp, part, opt);
    tri(p0, p2, p3, ramp, part, opt);
  }
  function dot3(x, y, z, c, r, part, nk, dz) {
    const sx = Math.round(CX + (x - y) * S);
    const sy = Math.round(CY + (x + y) * 0.5 * S - z * S);
    const t = z + (dz === undefined ? 0.5 : dz);
    const rr = r || 0;
    const pr = part || 200;
    const n = nk === undefined ? 1 : nk;
    if (rr <= 0) put(sx, sy, t, c, pr, n);
    else {
      for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= rr * rr + 0.25) put(sx + dx, sy + dy, t, c, pr, n);
      }
    }
  }
  function sdot(px, py, c, r) {
    const xi = Math.round(px), yi = Math.round(py), rr = r || 0;
    if (rr <= 0) {
      if (xi >= 1 && xi < N - 1 && yi >= 1 && yi < N - 1) {
        const i = yi * N + xi;
        col[i] = typeof c === "number" ? c : pMap[c];
        noInk[i] = 1; zbf[i] = 1e6;
      }
    } else {
      for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= rr) sdot(xi + dx, yi + dy, c, 0);
      }
    }
  }
  function poly(pts, ramp, part, opt) {
    for (let i = 1; i < pts.length - 1; i++) tri(pts[0], pts[i], pts[i + 1], ramp, part, opt);
  }
  function flush(creaseGap, useCrease) {
    const cg = creaseGap === undefined ? 3.8 : creaseGap;
    const uc = useCrease === undefined ? true : useCrease;
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x;
        const c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) ||
              (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) {
            data[i] = pal32[INK];
          }
        } else {
          let dc = c;
          if (uc && !noInk[i] && pid[i] > 0) {
            const z0 = zbf[i], p0 = pid[i];
            if ((x < N - 1 && col[i + 1] && pid[i + 1] && pid[i + 1] !== p0 && !noInk[i + 1] && zbf[i + 1] - z0 > cg) ||
                (x > 0 && col[i - 1] && pid[i - 1] && pid[i - 1] !== p0 && !noInk[i - 1] && zbf[i - 1] - z0 > cg) ||
                (y < N - 1 && col[i + N] && pid[i + N] && pid[i + N] !== p0 && !noInk[i + N] && zbf[i + N] - z0 > cg) ||
                (y > 0 && col[i - N] && pid[i - N] && pid[i - N] !== p0 && !noInk[i - N] && zbf[i - N] - z0 > cg)) {
              dc = CREASE;
            }
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  S = 1.12;
  CX = 41;
  CY = 48;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const floatZ = Math.sin(ph) * 2.6;
    const robeR = ['a', 'b', 'c', 'd'];

    // Floating smoky tattered cloak skirt!
    cyl(0, 0, -16.5 + floatZ, 4.5 + floatZ, 12.2, 6.2, robeR, 10, {
      fn: (lx, ly, lz, nx, ny, nz, nd, hf, px, py) => {
        if (lz < 5.5) {
          const ang = Math.atan2(ly, lx);
          const jag = 2.6 + Math.sin(ang * 6 + ph * 1.0) * 2.2;
          if (lz < jag) return null;
        }
        return shade(robeR, nd, px, py);
      }
    });
    // Trailing smoky wispy tails curving behind (-X)!
    for (let k = -1; k <= 1; k++) {
      const ws = Math.sin(ph + k * 1.2) * 2.4;
      cap(-7.0, k * 5.2, -9.0 + floatZ, -13.5 + ws * 0.6, k * 6.5, -16.5 + floatZ + ws * 0.4, 2.8, 0.4, robeR, 12, { noInk: 1 });
    }

    // Draped shoulder cowl & billowing sleeves
    ell(0.5, 0, 7.5 + floatZ, 6.8, 8.8, 7.2, robeR, 20);
    cap(0.5, -8.2, 9.2 + floatZ, 5.5, -10.2, 2.5 + floatZ + Math.sin(ph) * 1.4, 3.6, 1.8, robeR, 25);
    cap(0.5, 8.2, 9.2 + floatZ, 6.0, 10.6, 1.5 + floatZ - Math.sin(ph) * 1.4, 3.8, 1.8, robeR, 26);

    // Deep pointed grim hood casting dark void over face!
    const hx = 1.5, hz = 16.5 + floatZ;
    ell(hx, 0, hz, 6.4, 6.2, 6.6, robeR, 40, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (lx > 2.2 && Math.hypot(ly - 0.5, lz - 0.0) < 4.5) return 'Q'; // hollow dark face void!
        return shade(robeR, nd, px, py);
      }
    });
    // Pointed hood peak drooping backward
    cap(hx - 2.0, 0, hz + 3.5, hx - 10.5, Math.sin(ph) * 2.0, hz + 7.2, 4.4, 0.6, robeR, 42);

    // Piercing glowing cyan eyes inside hollow hood!
    const fl = Math.sin(ph * 2) > -0.2 ? 'W' : 'g';
    dot3(hx + 5.2, 2.4, hz + 0.4, 'e', 1, 45, 1, 3.4);
    dot3(hx + 5.4, 2.5, hz + 0.5, fl, 0, 46, 1, 3.8);
    dot3(hx + 5.6, -1.6, hz + 0.4, 'e', 1, 45, 1, 3.4);
    dot3(hx + 5.8, -1.5, hz + 0.5, fl, 0, 46, 1, 3.8);

    flush(3.5, true);
    return canvas;
  };
})();
return wraith_iso;
},
function(){
const banshee_iso = (() => {
  // バンシー　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#181a2e",
    "Q": "#191c33",
    "a": "#5a6d9c",
    "b": "#8ea6d9",
    "c": "#c2d8f7",
    "d": "#ebf5ff",
    "e": "#7c8cb5",
    "f": "#b8c8e8",
    "g": "#e3ecfc",
    "W": "#ffffff",
    "s": "#2e385e"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const NN = N * N;
  const col = new Uint8Array(NN);
  const pid = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const noInk = new Uint8Array(NN);
  const pKeys = Object.keys(pal);
  const pMap = {};
  const pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i];
    pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K || 1;
  const CREASE = pMap.Q || INK;
  let S = 1, CX = (N >> 1), CY = (N >> 1) + 6;
  // Light: top (+Z) brightest, near side (+Y, viewer-left) well-lit, front (+X, viewer-right) crisp shadow
  const LX = -0.32, LY = 0.44, LZ = 0.84;

  function rampIdx(r) {
    const out = new Uint8Array(r.length);
    for (let i = 0; i < r.length; i++) out[i] = typeof r[i] === "number" ? r[i] : pMap[r[i]];
    return out;
  }
  function bayer(x, y) { return ((x & 1) * 2 + (y & 1) * 3) & 3; }
  function shade(ramp, nd, x, y, dith) {
    const len = ramp.length;
    if (len === 1) return ramp[0];
    let v = (nd + 0.56) * 0.72;
    if (dith) v += (bayer(x, y) - 1.5) * dith;
    const idx = v <= 0 ? 0 : v >= 1 ? len - 1 : (v * len) | 0;
    return ramp[idx];
  }
  function clear() {
    col.fill(0); pid.fill(0); zbf.fill(-1e9); noInk.fill(0); data.fill(0);
  }
  function put(x, y, t, c, part, nk) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x;
    if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c];
    if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk;
  }
  function projBounds(x0, y0, z0, x1, y1, z1, pad) {
    const p = pad === undefined ? 2 : pad;
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    const xs0 = x0, xs1 = x1, ys0 = y0, ys1 = y1, zs0 = z0, zs1 = z1;
    for (let a = 0; a < 2; a++) {
      const x = a ? xs1 : xs0;
      for (let b = 0; b < 2; b++) {
        const y = b ? ys1 : ys0;
        const sx = CX + (x - y) * S;
        const baseSy = CY + (x + y) * 0.5 * S;
        if (sx < mnX) mnX = sx; if (sx > mxX) mxX = sx;
        const sy0 = baseSy - zs0 * S, sy1 = baseSy - zs1 * S;
        if (sy0 < mnY) mnY = sy0; if (sy1 < mnY) mnY = sy1;
        if (sy0 > mxY) mxY = sy0; if (sy1 > mxY) mxY = sy1;
      }
    }
    return [
      Math.max(1, Math.floor(mnX - p)),
      Math.min(N - 2, Math.ceil(mxX + p)),
      Math.max(1, Math.floor(mnY - p)),
      Math.min(N - 2, Math.ceil(mxY + p))
    ];
  }
  function makeRot(rx, ry, rz) {
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    return [
      cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx,
      sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx,
      -sy, cy * sx, cy * cx
    ];
  }
  function box(mx, my, mz, hx, hy, hz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const bev = opt && opt.bevel;
    const rad = R ? Math.hypot(hx, hy, hz) : 0;
    const bb = R ? projBounds(mx - rad, my - rad, mz - rad, mx + rad, my + rad, mz + rad)
                 : projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    const invS = 1 / S;
    const ldx = R ? (R[0] + R[3] + R[6]) : 1;
    const ldy = R ? (R[1] + R[4] + R[7]) : 1;
    const ldz = R ? (R[2] + R[5] + R[8]) : 1;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        let ox = v + 0.5 * u - mx, oy = v - 0.5 * u - my, oz = -mz;
        if (R) {
          const lx = R[0] * ox + R[3] * oy + R[6] * oz;
          const ly = R[1] * ox + R[4] * oy + R[7] * oz;
          const lz = R[2] * ox + R[5] * oy + R[8] * oz;
          ox = lx; oy = ly; oz = lz;
        }
        let t0 = -1e9, t1 = 1e9, nx = 0, ny = 0, nz = 0, hit = 0;
        if (Math.abs(ldx) < 1e-6) { if (ox < -hx || ox > hx) continue; }
        else {
          let a = (-hx - ox) / ldx, b = (hx - ox) / ldx, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = sn; ny = 0; nz = 0; hit = sn > 0 ? 1 : 2; }
          if (t0 > t1) continue;
        }
        if (Math.abs(ldy) < 1e-6) { if (oy < -hy || oy > hy) continue; }
        else {
          let a = (-hy - oy) / ldy, b = (hy - oy) / ldy, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = sn; nz = 0; hit = sn > 0 ? 3 : 4; }
          if (t0 > t1) continue;
        }
        if (Math.abs(ldz) < 1e-6) { if (oz < -hz || oz > hz) continue; }
        else {
          let a = (-hz - oz) / ldz, b = (hz - oz) / ldz, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = 0; nz = sn; hit = sn > 0 ? 5 : 6; }
          if (t0 > t1) continue;
        }
        if (t1 <= zbf[row + px]) continue;
        const lx = ox + ldx * t1, ly = oy + ldy * t1, lz = oz + ldz * t1;
        let gnx = nx, gny = ny, gnz = nz;
        if (R) {
          gnx = R[0] * nx + R[1] * ny + R[2] * nz;
          gny = R[3] * nx + R[4] * ny + R[5] * nz;
          gnz = R[6] * nx + R[7] * ny + R[8] * nz;
        }
        const nd = gnx * LX + gny * LY + gnz * LZ;
        let c;
        if (fn) {
          c = fn(lx, ly, lz, nx, ny, nz, nd, hit, px, py);
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
        } else {
          c = shade(ramp, nd, px, py, dth);
          if (bev && ((hit === 5 && (lx > hx - 0.9 || ly > hy - 0.9)) || ((hit === 1 || hit === 3) && lz > hz - 0.85))) c = bev;
        }
        put(px, py, t1, c, part, nk);
      }
    }
  }
  function ell(mx, my, mz, rx, ry, rz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const mr = R ? Math.max(rx, ry, rz) : 0;
    const bb = R ? projBounds(mx - mr, my - mr, mz - mr, mx + mr, my + mr, mz + mr)
                 : projBounds(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz);
    const invx = 1 / (rx * rx), invy = 1 / (ry * ry), invz = 1 / (rz * rz);
    const ldx = R ? (R[0] + R[3] + R[6]) : 1;
    const ldy = R ? (R[1] + R[4] + R[7]) : 1;
    const ldz = R ? (R[2] + R[5] + R[8]) : 1;
    const A = ldx * ldx * invx + ldy * ldy * invy + ldz * ldz * invz;
    const invA = 1 / A;
    const invS = 1 / S;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        let ox = v + 0.5 * u - mx, oy = v - 0.5 * u - my, oz = -mz;
        if (R) {
          const tx = R[0] * ox + R[3] * oy + R[6] * oz;
          const ty = R[1] * ox + R[4] * oy + R[7] * oz;
          const tz = R[2] * ox + R[5] * oy + R[8] * oz;
          ox = tx; oy = ty; oz = tz;
        }
        const B = ox * ldx * invx + oy * ldy * invy + oz * ldz * invz;
        const C = ox * ox * invx + oy * oy * invy + oz * oz * invz - 1;
        const disc = B * B - A * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) * invA;
        if (t <= zbf[row + px]) continue;
        const lx = ox + ldx * t, ly = oy + ldy * t, lz = oz + ldz * t;
        let nx = lx * invx, ny = ly * invy, nz = lz * invz;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        let gnx = nx, gny = ny, gnz = nz;
        if (R) {
          gnx = R[0] * nx + R[1] * ny + R[2] * nz;
          gny = R[3] * nx + R[4] * ny + R[5] * nz;
          gnz = R[6] * nx + R[7] * ny + R[8] * nz;
        }
        const nd = gnx * LX + gny * LY + gnz * LZ;
        let c;
        if (fn) {
          c = fn(lx, ly, lz, gnx, gny, gnz, nd, px, py);
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
        } else {
          c = shade(ramp, nd, px, py, dth);
        }
        put(px, py, t, c, part, nk);
      }
    }
  }
  function cyl(mx, my, z0, z1, r0, r1, ramp, part, opt) {
    const h = z1 - z0;
    if (h <= 0.001) return;
    const rm = Math.max(r0, r1);
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const openTop = opt && opt.openTop;
    const hollow = (opt && opt.hollow) || 0;
    const bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1);
    const k = (r1 - r0) / h;
    const rb = r0 - k * z0;
    const A = 2 - k * k;
    const invA = Math.abs(A) > 1e-6 ? 1 / A : 0;
    const invS = 1 / S;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        const ox = v + 0.5 * u - mx, oy = v - 0.5 * u - my;
        if (!openTop && r1 > 0.01 && z1 > zbf[row + px]) {
          const cx1 = ox + z1, cy1 = oy + z1;
          const d2 = cx1 * cx1 + cy1 * cy1;
          if (d2 <= r1 * r1 && d2 >= hollow * hollow) {
            let c = fn ? fn(cx1, cy1, h, 0, 0, 1, LZ, 5, px, py) : undefined;
            if (c !== null) {
              if (c === undefined) c = shade(ramp, LZ, px, py, dth);
              put(px, py, z1, c, part, nk);
            }
          }
        }
        if (invA) {
          const B = ox + oy - rb * k;
          const C = ox * ox + oy * oy - rb * rb;
          const disc = B * B - A * C;
          if (disc >= 0) {
            const sq = Math.sqrt(disc);
            let ta = (-B + sq) * invA, tb = (-B - sq) * invA;
            if (tb > ta) { const w = ta; ta = tb; tb = w; }
            const lim = (openTop || hollow) ? 2 : 1;
            for (let j = 0; j < lim; j++) {
              const t = j ? tb : ta;
              if (t < z0 || t > z1 || t <= zbf[row + px]) continue;
              const lx = ox + t, ly = oy + t, lz = t - z0;
              const rad = r0 + k * lz;
              if (rad < 0) continue;
              let nx = lx, ny = ly, nz = -k * rad;
              const nl = Math.hypot(nx, ny, nz) || 1;
              nx /= nl; ny /= nl; nz /= nl;
              if (j) { nx = -nx; ny = -ny; nz = -nz; }
              const nd = nx * LX + ny * LY + nz * LZ;
              let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, j ? 2 : 1, px, py) : undefined;
              if (c === null) continue;
              if (c === undefined) c = shade(ramp, nd, px, py, dth);
              put(px, py, t, c, part, nk);
            }
          }
        }
      }
    }
  }
  function cap(x0, y0, z0, x1, y1, z1, r0, r1, ramp, part, opt) {
    const ux = x1 - x0, uy = y1 - y0, uz = z1 - z0;
    const len = Math.hypot(ux, uy, uz) || 1e-5;
    const rm = Math.max(r0, r1);
    const bb = projBounds(
      Math.min(x0, x1) - rm, Math.min(y0, y1) - rm, Math.min(z0, z1) - rm,
      Math.max(x0, x1) + rm, Math.max(y0, y1) + rm, Math.max(z0, z1) + rm
    );
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const ax = ux / len, ay = uy / len, az = uz / len;
    const rX = Math.abs(az) < 0.9 ? 0 : 1, rZ = Math.abs(az) < 0.9 ? 1 : 0;
    let bx = ay * rZ, by = az * rX - ax * rZ, bz = -ay * rX;
    const bl = Math.hypot(bx, by, bz) || 1;
    bx /= bl; by /= bl; bz /= bl;
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    const db = bx + by + bz, dc = cx + cy + cz, da = ax + ay + az;
    const k = (r1 - r0) / len;
    const A = db * db + dc * dc - k * k * da * da;
    const invA = Math.abs(A) > 1e-6 ? 1 / A : 0;
    const invS = 1 / S;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        const rx = v + 0.5 * u, ry = v - 0.5 * u;
        for (let s = 0; s < 2; s++) {
          const sx = s ? x1 : x0, sy = s ? y1 : y0, sz = s ? z1 : z0, sr = s ? r1 : r0;
          if (sr < 0.05) continue;
          const ox = rx - sx, oy = ry - sy, oz = -sz;
          const B = ox + oy + oz;
          const C = ox * ox + oy * oy + oz * oz - sr * sr;
          const disc = B * B - 3 * C;
          if (disc < 0) continue;
          const t = (-B + Math.sqrt(disc)) * 0.33333333;
          if (t <= zbf[row + px]) continue;
          const lx = ox + t, ly = oy + t, lz = oz + t;
          const nx = lx / sr, ny = ly / sr, nz = lz / sr;
          const nd = nx * LX + ny * LY + nz * LZ;
          let c = fn ? fn(s ? len : 0, lx, ly, lz, nx, ny, nz, nd, px, py) : undefined;
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
          put(px, py, t, c, part, nk);
        }
        if (invA) {
          const ox0 = rx - x0, oy0 = ry - y0, oz0 = -z0;
          const ob = ox0 * bx + oy0 * by + oz0 * bz;
          const oc = ox0 * cx + oy0 * cy + oz0 * cz;
          const oa = ox0 * ax + oy0 * ay + oz0 * az;
          const rb = r0 + k * oa;
          const B = ob * db + oc * dc - rb * k * da;
          const C = ob * ob + oc * oc - rb * rb;
          const disc = B * B - A * C;
          if (disc >= 0) {
            const t = (-B + Math.sqrt(disc)) * invA;
            if (t > zbf[row + px]) {
              const h = oa + da * t;
              if (h >= 0 && h <= len) {
                const wb = ob + db * t, wc = oc + dc * t;
                const rad = r0 + k * h;
                let lnx = wb, lny = wc, lnz = -k * rad;
                const nl = Math.hypot(lnx, lny, lnz) || 1;
                lnx /= nl; lny /= nl; lnz /= nl;
                const nx = lnx * bx + lny * cx + lnz * ax;
                const ny = lnx * by + lny * cy + lnz * ay;
                const nz = lnx * bz + lny * cz + lnz * az;
                const nd = nx * LX + ny * LY + nz * LZ;
                let c = fn ? fn(h, wb, wc, h, nx, ny, nz, nd, px, py) : undefined;
                if (c !== null) {
                  if (c === undefined) c = shade(ramp, nd, px, py, dth);
                  put(px, py, t, c, part, nk);
                }
              }
            }
          }
        }
      }
    }
  }
  function tri(p0, p1, p2, ramp, part, opt) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    const dv = nx + ny + nz;
    if (Math.abs(dv) < 1e-5) return;
    if (dv < 0) {
      if (!(opt && opt.twoSided)) return;
      nx = -nx; ny = -ny; nz = -nz;
    }
    const nd = nx * LX + ny * LY + nz * LZ;
    const dth = (opt && opt.dith) || 0;
    const nk = opt && opt.noInk ? 1 : 0;
    const fn = opt && opt.fn;
    const s0x = CX + (p0[0] - p0[1]) * S, s0y = CY + (p0[0] + p0[1]) * 0.5 * S - p0[2] * S;
    const s1x = CX + (p1[0] - p1[1]) * S, s1y = CY + (p1[0] + p1[1]) * 0.5 * S - p1[2] * S;
    const s2x = CX + (p2[0] - p2[1]) * S, s2y = CY + (p2[0] + p2[1]) * 0.5 * S - p2[2] * S;
    const mnX = Math.max(1, Math.floor(Math.min(s0x, s1x, s2x)));
    const mxX = Math.min(N - 2, Math.ceil(Math.max(s0x, s1x, s2x)));
    const mnY = Math.max(1, Math.floor(Math.min(s0y, s1y, s2y)));
    const mxY = Math.min(N - 2, Math.ceil(Math.max(s0y, s1y, s2y)));
    const area = (s1x - s0x) * (s2y - s0y) - (s2x - s0x) * (s1y - s0y);
    if (Math.abs(area) < 0.01) return;
    const invA = 1 / area;
    const fz = nx * p0[0] + ny * p0[1] + nz * p0[2];
    const invD = 1 / (nx + ny + nz);
    const invS = 1 / S;
    for (let py = mnY; py <= mxY; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = mnX; px <= mxX; px++) {
        const w1 = ((s1x - px) * (s2y - py) - (s2x - px) * (s1y - py)) * invA;
        const w2 = ((s2x - px) * (s0y - py) - (s0x - px) * (s2y - py)) * invA;
        const w3 = 1 - w1 - w2;
        if (w1 < -0.02 || w2 < -0.02 || w3 < -0.02) continue;
        const u = (px - CX) * invS;
        const rx = v + 0.5 * u, ry = v - 0.5 * u;
        const t = (fz - nx * rx - ny * ry) * invD;
        if (t <= zbf[row + px]) continue;
        let c = fn ? fn(rx + t, ry + t, t, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = shade(ramp, nd, px, py, dth);
        put(px, py, t, c, part, nk);
      }
    }
  }
  function quad(p0, p1, p2, p3, ramp, part, opt) {
    tri(p0, p1, p2, ramp, part, opt);
    tri(p0, p2, p3, ramp, part, opt);
  }
  function dot3(x, y, z, c, r, part, nk, dz) {
    const sx = Math.round(CX + (x - y) * S);
    const sy = Math.round(CY + (x + y) * 0.5 * S - z * S);
    const t = z + (dz === undefined ? 0.5 : dz);
    const rr = r || 0;
    const pr = part || 200;
    const n = nk === undefined ? 1 : nk;
    if (rr <= 0) put(sx, sy, t, c, pr, n);
    else {
      for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= rr * rr + 0.25) put(sx + dx, sy + dy, t, c, pr, n);
      }
    }
  }
  function sdot(px, py, c, r) {
    const xi = Math.round(px), yi = Math.round(py), rr = r || 0;
    if (rr <= 0) {
      if (xi >= 1 && xi < N - 1 && yi >= 1 && yi < N - 1) {
        const i = yi * N + xi;
        col[i] = typeof c === "number" ? c : pMap[c];
        noInk[i] = 1; zbf[i] = 1e6;
      }
    } else {
      for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= rr) sdot(xi + dx, yi + dy, c, 0);
      }
    }
  }
  function poly(pts, ramp, part, opt) {
    for (let i = 1; i < pts.length - 1; i++) tri(pts[0], pts[i], pts[i + 1], ramp, part, opt);
  }
  function flush(creaseGap, useCrease) {
    const cg = creaseGap === undefined ? 3.8 : creaseGap;
    const uc = useCrease === undefined ? true : useCrease;
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x;
        const c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) ||
              (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) {
            data[i] = pal32[INK];
          }
        } else {
          let dc = c;
          if (uc && !noInk[i] && pid[i] > 0) {
            const z0 = zbf[i], p0 = pid[i];
            if ((x < N - 1 && col[i + 1] && pid[i + 1] && pid[i + 1] !== p0 && !noInk[i + 1] && zbf[i + 1] - z0 > cg) ||
                (x > 0 && col[i - 1] && pid[i - 1] && pid[i - 1] !== p0 && !noInk[i - 1] && zbf[i - 1] - z0 > cg) ||
                (y < N - 1 && col[i + N] && pid[i + N] && pid[i + N] !== p0 && !noInk[i + N] && zbf[i + N] - z0 > cg) ||
                (y > 0 && col[i - N] && pid[i - N] && pid[i - N] !== p0 && !noInk[i - N] && zbf[i - N] - z0 > cg)) {
              dc = CREASE;
            }
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  S = 1.14;
  CX = 42;
  CY = 49;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const floatZ = Math.sin(ph) * 2.4;
    const wail = Math.sin(ph * 2) * 0.5 + 0.5;
    const gownR = ['a', 'b', 'c', 'd'];
    const hairR = ['e', 'f', 'g', 'W'];

    // Floating tattered ghostly white-blue gown
    cyl(0, 0, -15.5 + floatZ, 4.5 + floatZ, 11.4, 5.4, gownR, 10, {
      fn: (lx, ly, lz, nx, ny, nz, nd, hf, px, py) => {
        if (lz < 4.8) {
          const ang = Math.atan2(ly, lx);
          const jag = 2.0 + Math.sin(ang * 5 + ph) * 1.8;
          if (lz < jag) return null;
        }
        return shade(gownR, nd, px, py);
      }
    });

    // Slender ghost torso + raised reaching spectral arms
    ell(0.5, 0, 7.5 + floatZ, 4.2, 5.2, 5.8, gownR, 20);
    cap(0.5, -5.6, 10.5 + floatZ, 5.8, -8.8, 12.2 + floatZ + Math.sin(ph) * 1.6, 1.9, 1.4, gownR, 25);
    cap(0.5, 5.6, 10.5 + floatZ, 5.2, 9.2, 6.2 + floatZ - Math.sin(ph) * 1.6, 2.0, 1.4, gownR, 26);

    // Wild billowing silver-white banshee hair sweeping back in 3D!
    const hs = Math.sin(ph) * 2.8;
    const locks = [
      [-1, 0, 20, -15, hs, 16, 4.2],
      [-2, 3, 18, -14, 7 + hs * 0.6, 10, 3.4],
      [-2, -3, 18, -14, -7 + hs * 0.6, 11, 3.4],
      [-1, 1, 16, -12, 3 + hs * 0.8, 3, 3.0]
    ];
    for (let k = 0; k < locks.length; k++) {
      const L = locks[k];
      cap(L[0], L[1], L[2] + floatZ, L[3], L[4], L[5] + floatZ, L[6], 0.9, hairR, 30 + k, { noInk: k > 0 ? 1 : 0 });
    }

    // Pale haunting face with hollow dark eyes & wailing mouth!
    const hx = 1.4, hz = 16.8 + floatZ;
    ell(hx, 0, hz, 4.8, 4.6, 5.0, ['b', 'c', 'd', 'W'], 40);
    dot3(hx + 3.2, 3.2, hz + 0.6, 'Q', 1, 45, 1, 3.0);
    dot3(hx + 4.4, -1.2, hz + 0.6, 'Q', 1, 45, 1, 3.0);
    // Open/closing hollow wailing mouth!
    dot3(hx + 4.6, 1.1, hz - 2.0, 'Q', wail > 0.35 ? 1 : 0, 48, 1, 3.1);

    flush(3.4, true);
    return canvas;
  };
})();
return banshee_iso;
},
function(){
const ghoul_iso = (() => {
  // グール　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#181c1a",
    "Q": "#1c241d",
    "a": "#3e4a41",
    "b": "#5f705e",
    "c": "#86997d",
    "d": "#b5c7a7",
    "e": "#3d2d29",
    "f": "#664a3e",
    "g": "#946e59",
    "r": "#9e182b",
    "s": "#f03242",
    "u": "#ff8080",
    "t": "#d4d2c7"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const NN = N * N;
  const col = new Uint8Array(NN);
  const pid = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const noInk = new Uint8Array(NN);
  const pKeys = Object.keys(pal);
  const pMap = {};
  const pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i];
    pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K || 1;
  const CREASE = pMap.Q || INK;
  let S = 1, CX = (N >> 1), CY = (N >> 1) + 6;
  // Light: top (+Z) brightest, near side (+Y, viewer-left) well-lit, front (+X, viewer-right) crisp shadow
  const LX = -0.32, LY = 0.44, LZ = 0.84;

  function rampIdx(r) {
    const out = new Uint8Array(r.length);
    for (let i = 0; i < r.length; i++) out[i] = typeof r[i] === "number" ? r[i] : pMap[r[i]];
    return out;
  }
  function bayer(x, y) { return ((x & 1) * 2 + (y & 1) * 3) & 3; }
  function shade(ramp, nd, x, y, dith) {
    const len = ramp.length;
    if (len === 1) return ramp[0];
    let v = (nd + 0.56) * 0.72;
    if (dith) v += (bayer(x, y) - 1.5) * dith;
    const idx = v <= 0 ? 0 : v >= 1 ? len - 1 : (v * len) | 0;
    return ramp[idx];
  }
  function clear() {
    col.fill(0); pid.fill(0); zbf.fill(-1e9); noInk.fill(0); data.fill(0);
  }
  function put(x, y, t, c, part, nk) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x;
    if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c];
    if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk;
  }
  function projBounds(x0, y0, z0, x1, y1, z1, pad) {
    const p = pad === undefined ? 2 : pad;
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    const xs0 = x0, xs1 = x1, ys0 = y0, ys1 = y1, zs0 = z0, zs1 = z1;
    for (let a = 0; a < 2; a++) {
      const x = a ? xs1 : xs0;
      for (let b = 0; b < 2; b++) {
        const y = b ? ys1 : ys0;
        const sx = CX + (x - y) * S;
        const baseSy = CY + (x + y) * 0.5 * S;
        if (sx < mnX) mnX = sx; if (sx > mxX) mxX = sx;
        const sy0 = baseSy - zs0 * S, sy1 = baseSy - zs1 * S;
        if (sy0 < mnY) mnY = sy0; if (sy1 < mnY) mnY = sy1;
        if (sy0 > mxY) mxY = sy0; if (sy1 > mxY) mxY = sy1;
      }
    }
    return [
      Math.max(1, Math.floor(mnX - p)),
      Math.min(N - 2, Math.ceil(mxX + p)),
      Math.max(1, Math.floor(mnY - p)),
      Math.min(N - 2, Math.ceil(mxY + p))
    ];
  }
  function makeRot(rx, ry, rz) {
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    return [
      cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx,
      sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx,
      -sy, cy * sx, cy * cx
    ];
  }
  function box(mx, my, mz, hx, hy, hz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const bev = opt && opt.bevel;
    const rad = R ? Math.hypot(hx, hy, hz) : 0;
    const bb = R ? projBounds(mx - rad, my - rad, mz - rad, mx + rad, my + rad, mz + rad)
                 : projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    const invS = 1 / S;
    const ldx = R ? (R[0] + R[3] + R[6]) : 1;
    const ldy = R ? (R[1] + R[4] + R[7]) : 1;
    const ldz = R ? (R[2] + R[5] + R[8]) : 1;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        let ox = v + 0.5 * u - mx, oy = v - 0.5 * u - my, oz = -mz;
        if (R) {
          const lx = R[0] * ox + R[3] * oy + R[6] * oz;
          const ly = R[1] * ox + R[4] * oy + R[7] * oz;
          const lz = R[2] * ox + R[5] * oy + R[8] * oz;
          ox = lx; oy = ly; oz = lz;
        }
        let t0 = -1e9, t1 = 1e9, nx = 0, ny = 0, nz = 0, hit = 0;
        if (Math.abs(ldx) < 1e-6) { if (ox < -hx || ox > hx) continue; }
        else {
          let a = (-hx - ox) / ldx, b = (hx - ox) / ldx, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = sn; ny = 0; nz = 0; hit = sn > 0 ? 1 : 2; }
          if (t0 > t1) continue;
        }
        if (Math.abs(ldy) < 1e-6) { if (oy < -hy || oy > hy) continue; }
        else {
          let a = (-hy - oy) / ldy, b = (hy - oy) / ldy, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = sn; nz = 0; hit = sn > 0 ? 3 : 4; }
          if (t0 > t1) continue;
        }
        if (Math.abs(ldz) < 1e-6) { if (oz < -hz || oz > hz) continue; }
        else {
          let a = (-hz - oz) / ldz, b = (hz - oz) / ldz, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = 0; nz = sn; hit = sn > 0 ? 5 : 6; }
          if (t0 > t1) continue;
        }
        if (t1 <= zbf[row + px]) continue;
        const lx = ox + ldx * t1, ly = oy + ldy * t1, lz = oz + ldz * t1;
        let gnx = nx, gny = ny, gnz = nz;
        if (R) {
          gnx = R[0] * nx + R[1] * ny + R[2] * nz;
          gny = R[3] * nx + R[4] * ny + R[5] * nz;
          gnz = R[6] * nx + R[7] * ny + R[8] * nz;
        }
        const nd = gnx * LX + gny * LY + gnz * LZ;
        let c;
        if (fn) {
          c = fn(lx, ly, lz, nx, ny, nz, nd, hit, px, py);
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
        } else {
          c = shade(ramp, nd, px, py, dth);
          if (bev && ((hit === 5 && (lx > hx - 0.9 || ly > hy - 0.9)) || ((hit === 1 || hit === 3) && lz > hz - 0.85))) c = bev;
        }
        put(px, py, t1, c, part, nk);
      }
    }
  }
  function ell(mx, my, mz, rx, ry, rz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const mr = R ? Math.max(rx, ry, rz) : 0;
    const bb = R ? projBounds(mx - mr, my - mr, mz - mr, mx + mr, my + mr, mz + mr)
                 : projBounds(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz);
    const invx = 1 / (rx * rx), invy = 1 / (ry * ry), invz = 1 / (rz * rz);
    const ldx = R ? (R[0] + R[3] + R[6]) : 1;
    const ldy = R ? (R[1] + R[4] + R[7]) : 1;
    const ldz = R ? (R[2] + R[5] + R[8]) : 1;
    const A = ldx * ldx * invx + ldy * ldy * invy + ldz * ldz * invz;
    const invA = 1 / A;
    const invS = 1 / S;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        let ox = v + 0.5 * u - mx, oy = v - 0.5 * u - my, oz = -mz;
        if (R) {
          const tx = R[0] * ox + R[3] * oy + R[6] * oz;
          const ty = R[1] * ox + R[4] * oy + R[7] * oz;
          const tz = R[2] * ox + R[5] * oy + R[8] * oz;
          ox = tx; oy = ty; oz = tz;
        }
        const B = ox * ldx * invx + oy * ldy * invy + oz * ldz * invz;
        const C = ox * ox * invx + oy * oy * invy + oz * oz * invz - 1;
        const disc = B * B - A * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) * invA;
        if (t <= zbf[row + px]) continue;
        const lx = ox + ldx * t, ly = oy + ldy * t, lz = oz + ldz * t;
        let nx = lx * invx, ny = ly * invy, nz = lz * invz;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        let gnx = nx, gny = ny, gnz = nz;
        if (R) {
          gnx = R[0] * nx + R[1] * ny + R[2] * nz;
          gny = R[3] * nx + R[4] * ny + R[5] * nz;
          gnz = R[6] * nx + R[7] * ny + R[8] * nz;
        }
        const nd = gnx * LX + gny * LY + gnz * LZ;
        let c;
        if (fn) {
          c = fn(lx, ly, lz, gnx, gny, gnz, nd, px, py);
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
        } else {
          c = shade(ramp, nd, px, py, dth);
        }
        put(px, py, t, c, part, nk);
      }
    }
  }
  function cyl(mx, my, z0, z1, r0, r1, ramp, part, opt) {
    const h = z1 - z0;
    if (h <= 0.001) return;
    const rm = Math.max(r0, r1);
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const openTop = opt && opt.openTop;
    const hollow = (opt && opt.hollow) || 0;
    const bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1);
    const k = (r1 - r0) / h;
    const rb = r0 - k * z0;
    const A = 2 - k * k;
    const invA = Math.abs(A) > 1e-6 ? 1 / A : 0;
    const invS = 1 / S;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        const ox = v + 0.5 * u - mx, oy = v - 0.5 * u - my;
        if (!openTop && r1 > 0.01 && z1 > zbf[row + px]) {
          const cx1 = ox + z1, cy1 = oy + z1;
          const d2 = cx1 * cx1 + cy1 * cy1;
          if (d2 <= r1 * r1 && d2 >= hollow * hollow) {
            let c = fn ? fn(cx1, cy1, h, 0, 0, 1, LZ, 5, px, py) : undefined;
            if (c !== null) {
              if (c === undefined) c = shade(ramp, LZ, px, py, dth);
              put(px, py, z1, c, part, nk);
            }
          }
        }
        if (invA) {
          const B = ox + oy - rb * k;
          const C = ox * ox + oy * oy - rb * rb;
          const disc = B * B - A * C;
          if (disc >= 0) {
            const sq = Math.sqrt(disc);
            let ta = (-B + sq) * invA, tb = (-B - sq) * invA;
            if (tb > ta) { const w = ta; ta = tb; tb = w; }
            const lim = (openTop || hollow) ? 2 : 1;
            for (let j = 0; j < lim; j++) {
              const t = j ? tb : ta;
              if (t < z0 || t > z1 || t <= zbf[row + px]) continue;
              const lx = ox + t, ly = oy + t, lz = t - z0;
              const rad = r0 + k * lz;
              if (rad < 0) continue;
              let nx = lx, ny = ly, nz = -k * rad;
              const nl = Math.hypot(nx, ny, nz) || 1;
              nx /= nl; ny /= nl; nz /= nl;
              if (j) { nx = -nx; ny = -ny; nz = -nz; }
              const nd = nx * LX + ny * LY + nz * LZ;
              let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, j ? 2 : 1, px, py) : undefined;
              if (c === null) continue;
              if (c === undefined) c = shade(ramp, nd, px, py, dth);
              put(px, py, t, c, part, nk);
            }
          }
        }
      }
    }
  }
  function cap(x0, y0, z0, x1, y1, z1, r0, r1, ramp, part, opt) {
    const ux = x1 - x0, uy = y1 - y0, uz = z1 - z0;
    const len = Math.hypot(ux, uy, uz) || 1e-5;
    const rm = Math.max(r0, r1);
    const bb = projBounds(
      Math.min(x0, x1) - rm, Math.min(y0, y1) - rm, Math.min(z0, z1) - rm,
      Math.max(x0, x1) + rm, Math.max(y0, y1) + rm, Math.max(z0, z1) + rm
    );
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const ax = ux / len, ay = uy / len, az = uz / len;
    const rX = Math.abs(az) < 0.9 ? 0 : 1, rZ = Math.abs(az) < 0.9 ? 1 : 0;
    let bx = ay * rZ, by = az * rX - ax * rZ, bz = -ay * rX;
    const bl = Math.hypot(bx, by, bz) || 1;
    bx /= bl; by /= bl; bz /= bl;
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    const db = bx + by + bz, dc = cx + cy + cz, da = ax + ay + az;
    const k = (r1 - r0) / len;
    const A = db * db + dc * dc - k * k * da * da;
    const invA = Math.abs(A) > 1e-6 ? 1 / A : 0;
    const invS = 1 / S;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        const rx = v + 0.5 * u, ry = v - 0.5 * u;
        for (let s = 0; s < 2; s++) {
          const sx = s ? x1 : x0, sy = s ? y1 : y0, sz = s ? z1 : z0, sr = s ? r1 : r0;
          if (sr < 0.05) continue;
          const ox = rx - sx, oy = ry - sy, oz = -sz;
          const B = ox + oy + oz;
          const C = ox * ox + oy * oy + oz * oz - sr * sr;
          const disc = B * B - 3 * C;
          if (disc < 0) continue;
          const t = (-B + Math.sqrt(disc)) * 0.33333333;
          if (t <= zbf[row + px]) continue;
          const lx = ox + t, ly = oy + t, lz = oz + t;
          const nx = lx / sr, ny = ly / sr, nz = lz / sr;
          const nd = nx * LX + ny * LY + nz * LZ;
          let c = fn ? fn(s ? len : 0, lx, ly, lz, nx, ny, nz, nd, px, py) : undefined;
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
          put(px, py, t, c, part, nk);
        }
        if (invA) {
          const ox0 = rx - x0, oy0 = ry - y0, oz0 = -z0;
          const ob = ox0 * bx + oy0 * by + oz0 * bz;
          const oc = ox0 * cx + oy0 * cy + oz0 * cz;
          const oa = ox0 * ax + oy0 * ay + oz0 * az;
          const rb = r0 + k * oa;
          const B = ob * db + oc * dc - rb * k * da;
          const C = ob * ob + oc * oc - rb * rb;
          const disc = B * B - A * C;
          if (disc >= 0) {
            const t = (-B + Math.sqrt(disc)) * invA;
            if (t > zbf[row + px]) {
              const h = oa + da * t;
              if (h >= 0 && h <= len) {
                const wb = ob + db * t, wc = oc + dc * t;
                const rad = r0 + k * h;
                let lnx = wb, lny = wc, lnz = -k * rad;
                const nl = Math.hypot(lnx, lny, lnz) || 1;
                lnx /= nl; lny /= nl; lnz /= nl;
                const nx = lnx * bx + lny * cx + lnz * ax;
                const ny = lnx * by + lny * cy + lnz * ay;
                const nz = lnx * bz + lny * cz + lnz * az;
                const nd = nx * LX + ny * LY + nz * LZ;
                let c = fn ? fn(h, wb, wc, h, nx, ny, nz, nd, px, py) : undefined;
                if (c !== null) {
                  if (c === undefined) c = shade(ramp, nd, px, py, dth);
                  put(px, py, t, c, part, nk);
                }
              }
            }
          }
        }
      }
    }
  }
  function tri(p0, p1, p2, ramp, part, opt) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    const dv = nx + ny + nz;
    if (Math.abs(dv) < 1e-5) return;
    if (dv < 0) {
      if (!(opt && opt.twoSided)) return;
      nx = -nx; ny = -ny; nz = -nz;
    }
    const nd = nx * LX + ny * LY + nz * LZ;
    const dth = (opt && opt.dith) || 0;
    const nk = opt && opt.noInk ? 1 : 0;
    const fn = opt && opt.fn;
    const s0x = CX + (p0[0] - p0[1]) * S, s0y = CY + (p0[0] + p0[1]) * 0.5 * S - p0[2] * S;
    const s1x = CX + (p1[0] - p1[1]) * S, s1y = CY + (p1[0] + p1[1]) * 0.5 * S - p1[2] * S;
    const s2x = CX + (p2[0] - p2[1]) * S, s2y = CY + (p2[0] + p2[1]) * 0.5 * S - p2[2] * S;
    const mnX = Math.max(1, Math.floor(Math.min(s0x, s1x, s2x)));
    const mxX = Math.min(N - 2, Math.ceil(Math.max(s0x, s1x, s2x)));
    const mnY = Math.max(1, Math.floor(Math.min(s0y, s1y, s2y)));
    const mxY = Math.min(N - 2, Math.ceil(Math.max(s0y, s1y, s2y)));
    const area = (s1x - s0x) * (s2y - s0y) - (s2x - s0x) * (s1y - s0y);
    if (Math.abs(area) < 0.01) return;
    const invA = 1 / area;
    const fz = nx * p0[0] + ny * p0[1] + nz * p0[2];
    const invD = 1 / (nx + ny + nz);
    const invS = 1 / S;
    for (let py = mnY; py <= mxY; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = mnX; px <= mxX; px++) {
        const w1 = ((s1x - px) * (s2y - py) - (s2x - px) * (s1y - py)) * invA;
        const w2 = ((s2x - px) * (s0y - py) - (s0x - px) * (s2y - py)) * invA;
        const w3 = 1 - w1 - w2;
        if (w1 < -0.02 || w2 < -0.02 || w3 < -0.02) continue;
        const u = (px - CX) * invS;
        const rx = v + 0.5 * u, ry = v - 0.5 * u;
        const t = (fz - nx * rx - ny * ry) * invD;
        if (t <= zbf[row + px]) continue;
        let c = fn ? fn(rx + t, ry + t, t, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = shade(ramp, nd, px, py, dth);
        put(px, py, t, c, part, nk);
      }
    }
  }
  function quad(p0, p1, p2, p3, ramp, part, opt) {
    tri(p0, p1, p2, ramp, part, opt);
    tri(p0, p2, p3, ramp, part, opt);
  }
  function dot3(x, y, z, c, r, part, nk, dz) {
    const sx = Math.round(CX + (x - y) * S);
    const sy = Math.round(CY + (x + y) * 0.5 * S - z * S);
    const t = z + (dz === undefined ? 0.5 : dz);
    const rr = r || 0;
    const pr = part || 200;
    const n = nk === undefined ? 1 : nk;
    if (rr <= 0) put(sx, sy, t, c, pr, n);
    else {
      for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= rr * rr + 0.25) put(sx + dx, sy + dy, t, c, pr, n);
      }
    }
  }
  function sdot(px, py, c, r) {
    const xi = Math.round(px), yi = Math.round(py), rr = r || 0;
    if (rr <= 0) {
      if (xi >= 1 && xi < N - 1 && yi >= 1 && yi < N - 1) {
        const i = yi * N + xi;
        col[i] = typeof c === "number" ? c : pMap[c];
        noInk[i] = 1; zbf[i] = 1e6;
      }
    } else {
      for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= rr) sdot(xi + dx, yi + dy, c, 0);
      }
    }
  }
  function poly(pts, ramp, part, opt) {
    for (let i = 1; i < pts.length - 1; i++) tri(pts[0], pts[i], pts[i + 1], ramp, part, opt);
  }
  function flush(creaseGap, useCrease) {
    const cg = creaseGap === undefined ? 3.8 : creaseGap;
    const uc = useCrease === undefined ? true : useCrease;
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x;
        const c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) ||
              (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) {
            data[i] = pal32[INK];
          }
        } else {
          let dc = c;
          if (uc && !noInk[i] && pid[i] > 0) {
            const z0 = zbf[i], p0 = pid[i];
            if ((x < N - 1 && col[i + 1] && pid[i + 1] && pid[i + 1] !== p0 && !noInk[i + 1] && zbf[i + 1] - z0 > cg) ||
                (x > 0 && col[i - 1] && pid[i - 1] && pid[i - 1] !== p0 && !noInk[i - 1] && zbf[i - 1] - z0 > cg) ||
                (y < N - 1 && col[i + N] && pid[i + N] && pid[i + N] !== p0 && !noInk[i + N] && zbf[i + N] - z0 > cg) ||
                (y > 0 && col[i - N] && pid[i - N] && pid[i - N] !== p0 && !noInk[i - N] && zbf[i - N] - z0 > cg)) {
              dc = CREASE;
            }
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  S = 1.32;
  CX = 41;
  CY = 48;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const sw = Math.sin(ph);
    const skinR = ['a', 'b', 'c', 'd'];
    const ragR = ['e', 'f', 'g'];

    // Gaunt bent legs
    for (const sgn of [-1, 1]) {
      const lx = sgn > 0 ? -1.5 : 2.0, ly = sgn * 4.2;
      cap(lx, ly, -17.5, lx + 2.2, ly, -16.8, 2.2, 1.5, skinR, 10 + (sgn > 0 ? 1 : 0));
      cap(lx, ly, -16.8, lx - 1.5, ly, -7.5, 2.0, 2.5, skinR, 12 + (sgn > 0 ? 1 : 0));
      cap(lx - 1.5, ly, -7.5, lx, ly * 0.85, -1.5, 2.5, 3.0, skinR, 12 + (sgn > 0 ? 1 : 0));
    }

    // Tattered brown loincloth
    ell(-0.5, 0, -2.0, 5.4, 5.8, 4.4, ragR, 20);
    quad([3.5, 3.0, -2.5], [3.5, -3.0, -2.5], [4.5, -2.5, -10.5], [4.2, 2.8, -10.0], ragR, 21, { twoSided: true });

    // Hunched gaunt ribby torso
    ell(-0.5, 0, 5.8 + sw * 0.6, 5.4, 6.2, 6.8, skinR, 30);
    ell(1.0, 0, 11.2 + sw * 0.8, 5.6, 6.6, 4.8, skinR, 31);

    // Long gnarled arms + pale sharp claws reaching forward!
    const armSw = Math.sin(ph) * 2.8;
    for (const sgn of [-1, 1]) {
      const ay = sgn * 7.6;
      const dx = sgn > 0 ? armSw : -armSw;
      cap(1.0, ay * 0.85, 11.2, 6.5 + dx * 0.5, ay * 1.15, 5.5, 2.2, 1.8, skinR, 35 + (sgn > 0 ? 1 : 0));
      cap(6.5 + dx * 0.5, ay * 1.15, 5.5, 12.2 + dx, ay * 0.95, 1.5 + sw * 0.8, 1.8, 1.5, skinR, 37 + (sgn > 0 ? 1 : 0));
      // Three sharp pale claws!
      for (let c = -1; c <= 1; c++) {
        cap(12.2 + dx, ay * 0.95 + c * 1.0, 1.5 + sw * 0.8, 15.6 + dx, ay * 0.95 + c * 1.4, -0.8 + sw * 0.8, 0.7, 0.25, ['t'], 40, { noInk: 1 });
      }
    }

    // Tilting ghoul head with glowing red eyes!
    const hx = 4.6, hz = 16.4 + sw * 0.8;
    ell(hx, sw * 0.7, hz, 4.8, 4.6, 5.0, skinR, 50);
    dot3(hx + 3.4, 3.0 + sw * 0.7, hz + 0.6, 'r', 1, 55, 1, 2.9);
    dot3(hx + 3.6, 3.1 + sw * 0.7, hz + 0.7, 'u', 0, 56, 1, 3.3);
    dot3(hx + 4.4, -1.6 + sw * 0.7, hz + 0.6, 'r', 1, 55, 1, 2.9);
    dot3(hx + 4.6, -1.5 + sw * 0.7, hz + 0.7, 'u', 0, 56, 1, 3.3);
    // Snarling toothy mouth
    dot3(hx + 4.6, 0.9 + sw * 0.7, hz - 2.2, 'K', 1, 57, 1, 2.8);
    dot3(hx + 4.8, 1.2 + sw * 0.7, hz - 1.9, 't', 0, 58, 1, 3.2);

    flush(3.5, true);
    return canvas;
  };
})();
return ghoul_iso;
},
function(){
const skeletonarcher_iso = (() => {
  // 骸骨弓兵　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#1c1824",
    "Q": "#242230",
    "a": "#7e8099",
    "b": "#b5b8cc",
    "c": "#e0e3f0",
    "W": "#fffef7",
    "e": "#234a31",
    "f": "#387846",
    "g": "#62b068",
    "h": "#522c1b",
    "i": "#874c2b",
    "j": "#c27948",
    "s": "#b0bac9",
    "u": "#e8eef5",
    "r": "#ff4444"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const NN = N * N;
  const col = new Uint8Array(NN);
  const pid = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const noInk = new Uint8Array(NN);
  const pKeys = Object.keys(pal);
  const pMap = {};
  const pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i];
    pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K || 1;
  const CREASE = pMap.Q || INK;
  let S = 1, CX = (N >> 1), CY = (N >> 1) + 6;
  // Light: top (+Z) brightest, near side (+Y, viewer-left) well-lit, front (+X, viewer-right) crisp shadow
  const LX = -0.32, LY = 0.44, LZ = 0.84;

  function rampIdx(r) {
    const out = new Uint8Array(r.length);
    for (let i = 0; i < r.length; i++) out[i] = typeof r[i] === "number" ? r[i] : pMap[r[i]];
    return out;
  }
  function bayer(x, y) { return ((x & 1) * 2 + (y & 1) * 3) & 3; }
  function shade(ramp, nd, x, y, dith) {
    const len = ramp.length;
    if (len === 1) return ramp[0];
    let v = (nd + 0.56) * 0.72;
    if (dith) v += (bayer(x, y) - 1.5) * dith;
    const idx = v <= 0 ? 0 : v >= 1 ? len - 1 : (v * len) | 0;
    return ramp[idx];
  }
  function clear() {
    col.fill(0); pid.fill(0); zbf.fill(-1e9); noInk.fill(0); data.fill(0);
  }
  function put(x, y, t, c, part, nk) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x;
    if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c];
    if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk;
  }
  function projBounds(x0, y0, z0, x1, y1, z1, pad) {
    const p = pad === undefined ? 2 : pad;
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    const xs0 = x0, xs1 = x1, ys0 = y0, ys1 = y1, zs0 = z0, zs1 = z1;
    for (let a = 0; a < 2; a++) {
      const x = a ? xs1 : xs0;
      for (let b = 0; b < 2; b++) {
        const y = b ? ys1 : ys0;
        const sx = CX + (x - y) * S;
        const baseSy = CY + (x + y) * 0.5 * S;
        if (sx < mnX) mnX = sx; if (sx > mxX) mxX = sx;
        const sy0 = baseSy - zs0 * S, sy1 = baseSy - zs1 * S;
        if (sy0 < mnY) mnY = sy0; if (sy1 < mnY) mnY = sy1;
        if (sy0 > mxY) mxY = sy0; if (sy1 > mxY) mxY = sy1;
      }
    }
    return [
      Math.max(1, Math.floor(mnX - p)),
      Math.min(N - 2, Math.ceil(mxX + p)),
      Math.max(1, Math.floor(mnY - p)),
      Math.min(N - 2, Math.ceil(mxY + p))
    ];
  }
  function makeRot(rx, ry, rz) {
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    return [
      cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx,
      sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx,
      -sy, cy * sx, cy * cx
    ];
  }
  function box(mx, my, mz, hx, hy, hz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const bev = opt && opt.bevel;
    const rad = R ? Math.hypot(hx, hy, hz) : 0;
    const bb = R ? projBounds(mx - rad, my - rad, mz - rad, mx + rad, my + rad, mz + rad)
                 : projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    const invS = 1 / S;
    const ldx = R ? (R[0] + R[3] + R[6]) : 1;
    const ldy = R ? (R[1] + R[4] + R[7]) : 1;
    const ldz = R ? (R[2] + R[5] + R[8]) : 1;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        let ox = v + 0.5 * u - mx, oy = v - 0.5 * u - my, oz = -mz;
        if (R) {
          const lx = R[0] * ox + R[3] * oy + R[6] * oz;
          const ly = R[1] * ox + R[4] * oy + R[7] * oz;
          const lz = R[2] * ox + R[5] * oy + R[8] * oz;
          ox = lx; oy = ly; oz = lz;
        }
        let t0 = -1e9, t1 = 1e9, nx = 0, ny = 0, nz = 0, hit = 0;
        if (Math.abs(ldx) < 1e-6) { if (ox < -hx || ox > hx) continue; }
        else {
          let a = (-hx - ox) / ldx, b = (hx - ox) / ldx, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = sn; ny = 0; nz = 0; hit = sn > 0 ? 1 : 2; }
          if (t0 > t1) continue;
        }
        if (Math.abs(ldy) < 1e-6) { if (oy < -hy || oy > hy) continue; }
        else {
          let a = (-hy - oy) / ldy, b = (hy - oy) / ldy, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = sn; nz = 0; hit = sn > 0 ? 3 : 4; }
          if (t0 > t1) continue;
        }
        if (Math.abs(ldz) < 1e-6) { if (oz < -hz || oz > hz) continue; }
        else {
          let a = (-hz - oz) / ldz, b = (hz - oz) / ldz, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = 0; nz = sn; hit = sn > 0 ? 5 : 6; }
          if (t0 > t1) continue;
        }
        if (t1 <= zbf[row + px]) continue;
        const lx = ox + ldx * t1, ly = oy + ldy * t1, lz = oz + ldz * t1;
        let gnx = nx, gny = ny, gnz = nz;
        if (R) {
          gnx = R[0] * nx + R[1] * ny + R[2] * nz;
          gny = R[3] * nx + R[4] * ny + R[5] * nz;
          gnz = R[6] * nx + R[7] * ny + R[8] * nz;
        }
        const nd = gnx * LX + gny * LY + gnz * LZ;
        let c;
        if (fn) {
          c = fn(lx, ly, lz, nx, ny, nz, nd, hit, px, py);
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
        } else {
          c = shade(ramp, nd, px, py, dth);
          if (bev && ((hit === 5 && (lx > hx - 0.9 || ly > hy - 0.9)) || ((hit === 1 || hit === 3) && lz > hz - 0.85))) c = bev;
        }
        put(px, py, t1, c, part, nk);
      }
    }
  }
  function ell(mx, my, mz, rx, ry, rz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const mr = R ? Math.max(rx, ry, rz) : 0;
    const bb = R ? projBounds(mx - mr, my - mr, mz - mr, mx + mr, my + mr, mz + mr)
                 : projBounds(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz);
    const invx = 1 / (rx * rx), invy = 1 / (ry * ry), invz = 1 / (rz * rz);
    const ldx = R ? (R[0] + R[3] + R[6]) : 1;
    const ldy = R ? (R[1] + R[4] + R[7]) : 1;
    const ldz = R ? (R[2] + R[5] + R[8]) : 1;
    const A = ldx * ldx * invx + ldy * ldy * invy + ldz * ldz * invz;
    const invA = 1 / A;
    const invS = 1 / S;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        let ox = v + 0.5 * u - mx, oy = v - 0.5 * u - my, oz = -mz;
        if (R) {
          const tx = R[0] * ox + R[3] * oy + R[6] * oz;
          const ty = R[1] * ox + R[4] * oy + R[7] * oz;
          const tz = R[2] * ox + R[5] * oy + R[8] * oz;
          ox = tx; oy = ty; oz = tz;
        }
        const B = ox * ldx * invx + oy * ldy * invy + oz * ldz * invz;
        const C = ox * ox * invx + oy * oy * invy + oz * oz * invz - 1;
        const disc = B * B - A * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) * invA;
        if (t <= zbf[row + px]) continue;
        const lx = ox + ldx * t, ly = oy + ldy * t, lz = oz + ldz * t;
        let nx = lx * invx, ny = ly * invy, nz = lz * invz;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        let gnx = nx, gny = ny, gnz = nz;
        if (R) {
          gnx = R[0] * nx + R[1] * ny + R[2] * nz;
          gny = R[3] * nx + R[4] * ny + R[5] * nz;
          gnz = R[6] * nx + R[7] * ny + R[8] * nz;
        }
        const nd = gnx * LX + gny * LY + gnz * LZ;
        let c;
        if (fn) {
          c = fn(lx, ly, lz, gnx, gny, gnz, nd, px, py);
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
        } else {
          c = shade(ramp, nd, px, py, dth);
        }
        put(px, py, t, c, part, nk);
      }
    }
  }
  function cyl(mx, my, z0, z1, r0, r1, ramp, part, opt) {
    const h = z1 - z0;
    if (h <= 0.001) return;
    const rm = Math.max(r0, r1);
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const openTop = opt && opt.openTop;
    const hollow = (opt && opt.hollow) || 0;
    const bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1);
    const k = (r1 - r0) / h;
    const rb = r0 - k * z0;
    const A = 2 - k * k;
    const invA = Math.abs(A) > 1e-6 ? 1 / A : 0;
    const invS = 1 / S;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        const ox = v + 0.5 * u - mx, oy = v - 0.5 * u - my;
        if (!openTop && r1 > 0.01 && z1 > zbf[row + px]) {
          const cx1 = ox + z1, cy1 = oy + z1;
          const d2 = cx1 * cx1 + cy1 * cy1;
          if (d2 <= r1 * r1 && d2 >= hollow * hollow) {
            let c = fn ? fn(cx1, cy1, h, 0, 0, 1, LZ, 5, px, py) : undefined;
            if (c !== null) {
              if (c === undefined) c = shade(ramp, LZ, px, py, dth);
              put(px, py, z1, c, part, nk);
            }
          }
        }
        if (invA) {
          const B = ox + oy - rb * k;
          const C = ox * ox + oy * oy - rb * rb;
          const disc = B * B - A * C;
          if (disc >= 0) {
            const sq = Math.sqrt(disc);
            let ta = (-B + sq) * invA, tb = (-B - sq) * invA;
            if (tb > ta) { const w = ta; ta = tb; tb = w; }
            const lim = (openTop || hollow) ? 2 : 1;
            for (let j = 0; j < lim; j++) {
              const t = j ? tb : ta;
              if (t < z0 || t > z1 || t <= zbf[row + px]) continue;
              const lx = ox + t, ly = oy + t, lz = t - z0;
              const rad = r0 + k * lz;
              if (rad < 0) continue;
              let nx = lx, ny = ly, nz = -k * rad;
              const nl = Math.hypot(nx, ny, nz) || 1;
              nx /= nl; ny /= nl; nz /= nl;
              if (j) { nx = -nx; ny = -ny; nz = -nz; }
              const nd = nx * LX + ny * LY + nz * LZ;
              let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, j ? 2 : 1, px, py) : undefined;
              if (c === null) continue;
              if (c === undefined) c = shade(ramp, nd, px, py, dth);
              put(px, py, t, c, part, nk);
            }
          }
        }
      }
    }
  }
  function cap(x0, y0, z0, x1, y1, z1, r0, r1, ramp, part, opt) {
    const ux = x1 - x0, uy = y1 - y0, uz = z1 - z0;
    const len = Math.hypot(ux, uy, uz) || 1e-5;
    const rm = Math.max(r0, r1);
    const bb = projBounds(
      Math.min(x0, x1) - rm, Math.min(y0, y1) - rm, Math.min(z0, z1) - rm,
      Math.max(x0, x1) + rm, Math.max(y0, y1) + rm, Math.max(z0, z1) + rm
    );
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const ax = ux / len, ay = uy / len, az = uz / len;
    const rX = Math.abs(az) < 0.9 ? 0 : 1, rZ = Math.abs(az) < 0.9 ? 1 : 0;
    let bx = ay * rZ, by = az * rX - ax * rZ, bz = -ay * rX;
    const bl = Math.hypot(bx, by, bz) || 1;
    bx /= bl; by /= bl; bz /= bl;
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    const db = bx + by + bz, dc = cx + cy + cz, da = ax + ay + az;
    const k = (r1 - r0) / len;
    const A = db * db + dc * dc - k * k * da * da;
    const invA = Math.abs(A) > 1e-6 ? 1 / A : 0;
    const invS = 1 / S;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        const rx = v + 0.5 * u, ry = v - 0.5 * u;
        for (let s = 0; s < 2; s++) {
          const sx = s ? x1 : x0, sy = s ? y1 : y0, sz = s ? z1 : z0, sr = s ? r1 : r0;
          if (sr < 0.05) continue;
          const ox = rx - sx, oy = ry - sy, oz = -sz;
          const B = ox + oy + oz;
          const C = ox * ox + oy * oy + oz * oz - sr * sr;
          const disc = B * B - 3 * C;
          if (disc < 0) continue;
          const t = (-B + Math.sqrt(disc)) * 0.33333333;
          if (t <= zbf[row + px]) continue;
          const lx = ox + t, ly = oy + t, lz = oz + t;
          const nx = lx / sr, ny = ly / sr, nz = lz / sr;
          const nd = nx * LX + ny * LY + nz * LZ;
          let c = fn ? fn(s ? len : 0, lx, ly, lz, nx, ny, nz, nd, px, py) : undefined;
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
          put(px, py, t, c, part, nk);
        }
        if (invA) {
          const ox0 = rx - x0, oy0 = ry - y0, oz0 = -z0;
          const ob = ox0 * bx + oy0 * by + oz0 * bz;
          const oc = ox0 * cx + oy0 * cy + oz0 * cz;
          const oa = ox0 * ax + oy0 * ay + oz0 * az;
          const rb = r0 + k * oa;
          const B = ob * db + oc * dc - rb * k * da;
          const C = ob * ob + oc * oc - rb * rb;
          const disc = B * B - A * C;
          if (disc >= 0) {
            const t = (-B + Math.sqrt(disc)) * invA;
            if (t > zbf[row + px]) {
              const h = oa + da * t;
              if (h >= 0 && h <= len) {
                const wb = ob + db * t, wc = oc + dc * t;
                const rad = r0 + k * h;
                let lnx = wb, lny = wc, lnz = -k * rad;
                const nl = Math.hypot(lnx, lny, lnz) || 1;
                lnx /= nl; lny /= nl; lnz /= nl;
                const nx = lnx * bx + lny * cx + lnz * ax;
                const ny = lnx * by + lny * cy + lnz * ay;
                const nz = lnx * bz + lny * cz + lnz * az;
                const nd = nx * LX + ny * LY + nz * LZ;
                let c = fn ? fn(h, wb, wc, h, nx, ny, nz, nd, px, py) : undefined;
                if (c !== null) {
                  if (c === undefined) c = shade(ramp, nd, px, py, dth);
                  put(px, py, t, c, part, nk);
                }
              }
            }
          }
        }
      }
    }
  }
  function tri(p0, p1, p2, ramp, part, opt) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    const dv = nx + ny + nz;
    if (Math.abs(dv) < 1e-5) return;
    if (dv < 0) {
      if (!(opt && opt.twoSided)) return;
      nx = -nx; ny = -ny; nz = -nz;
    }
    const nd = nx * LX + ny * LY + nz * LZ;
    const dth = (opt && opt.dith) || 0;
    const nk = opt && opt.noInk ? 1 : 0;
    const fn = opt && opt.fn;
    const s0x = CX + (p0[0] - p0[1]) * S, s0y = CY + (p0[0] + p0[1]) * 0.5 * S - p0[2] * S;
    const s1x = CX + (p1[0] - p1[1]) * S, s1y = CY + (p1[0] + p1[1]) * 0.5 * S - p1[2] * S;
    const s2x = CX + (p2[0] - p2[1]) * S, s2y = CY + (p2[0] + p2[1]) * 0.5 * S - p2[2] * S;
    const mnX = Math.max(1, Math.floor(Math.min(s0x, s1x, s2x)));
    const mxX = Math.min(N - 2, Math.ceil(Math.max(s0x, s1x, s2x)));
    const mnY = Math.max(1, Math.floor(Math.min(s0y, s1y, s2y)));
    const mxY = Math.min(N - 2, Math.ceil(Math.max(s0y, s1y, s2y)));
    const area = (s1x - s0x) * (s2y - s0y) - (s2x - s0x) * (s1y - s0y);
    if (Math.abs(area) < 0.01) return;
    const invA = 1 / area;
    const fz = nx * p0[0] + ny * p0[1] + nz * p0[2];
    const invD = 1 / (nx + ny + nz);
    const invS = 1 / S;
    for (let py = mnY; py <= mxY; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = mnX; px <= mxX; px++) {
        const w1 = ((s1x - px) * (s2y - py) - (s2x - px) * (s1y - py)) * invA;
        const w2 = ((s2x - px) * (s0y - py) - (s0x - px) * (s2y - py)) * invA;
        const w3 = 1 - w1 - w2;
        if (w1 < -0.02 || w2 < -0.02 || w3 < -0.02) continue;
        const u = (px - CX) * invS;
        const rx = v + 0.5 * u, ry = v - 0.5 * u;
        const t = (fz - nx * rx - ny * ry) * invD;
        if (t <= zbf[row + px]) continue;
        let c = fn ? fn(rx + t, ry + t, t, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = shade(ramp, nd, px, py, dth);
        put(px, py, t, c, part, nk);
      }
    }
  }
  function quad(p0, p1, p2, p3, ramp, part, opt) {
    tri(p0, p1, p2, ramp, part, opt);
    tri(p0, p2, p3, ramp, part, opt);
  }
  function dot3(x, y, z, c, r, part, nk, dz) {
    const sx = Math.round(CX + (x - y) * S);
    const sy = Math.round(CY + (x + y) * 0.5 * S - z * S);
    const t = z + (dz === undefined ? 0.5 : dz);
    const rr = r || 0;
    const pr = part || 200;
    const n = nk === undefined ? 1 : nk;
    if (rr <= 0) put(sx, sy, t, c, pr, n);
    else {
      for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= rr * rr + 0.25) put(sx + dx, sy + dy, t, c, pr, n);
      }
    }
  }
  function sdot(px, py, c, r) {
    const xi = Math.round(px), yi = Math.round(py), rr = r || 0;
    if (rr <= 0) {
      if (xi >= 1 && xi < N - 1 && yi >= 1 && yi < N - 1) {
        const i = yi * N + xi;
        col[i] = typeof c === "number" ? c : pMap[c];
        noInk[i] = 1; zbf[i] = 1e6;
      }
    } else {
      for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= rr) sdot(xi + dx, yi + dy, c, 0);
      }
    }
  }
  function poly(pts, ramp, part, opt) {
    for (let i = 1; i < pts.length - 1; i++) tri(pts[0], pts[i], pts[i + 1], ramp, part, opt);
  }
  function flush(creaseGap, useCrease) {
    const cg = creaseGap === undefined ? 3.8 : creaseGap;
    const uc = useCrease === undefined ? true : useCrease;
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x;
        const c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) ||
              (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) {
            data[i] = pal32[INK];
          }
        } else {
          let dc = c;
          if (uc && !noInk[i] && pid[i] > 0) {
            const z0 = zbf[i], p0 = pid[i];
            if ((x < N - 1 && col[i + 1] && pid[i + 1] && pid[i + 1] !== p0 && !noInk[i + 1] && zbf[i + 1] - z0 > cg) ||
                (x > 0 && col[i - 1] && pid[i - 1] && pid[i - 1] !== p0 && !noInk[i - 1] && zbf[i - 1] - z0 > cg) ||
                (y < N - 1 && col[i + N] && pid[i + N] && pid[i + N] !== p0 && !noInk[i + N] && zbf[i + N] - z0 > cg) ||
                (y > 0 && col[i - N] && pid[i - N] && pid[i - N] !== p0 && !noInk[i - N] && zbf[i - N] - z0 > cg)) {
              dc = CREASE;
            }
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  S = 1.24;
  CX = 40;
  CY = 49;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const drawBack = Math.sin(ph) * 2.2;
    const nod = Math.sin(ph) * 0.9;
    const boneR = ['a', 'b', 'c', 'W'];
    const hoodR = ['e', 'f', 'g'];
    const woodR = ['h', 'i', 'j'];

    // Slender white bone legs
    for (const sgn of [-1, 1]) {
      const lx = sgn > 0 ? -1.5 : 2.0, ly = sgn * 3.4;
      cap(lx, ly, -17.5, lx + 2.2, ly, -17.0, 1.8, 1.2, boneR, 10 + (sgn > 0 ? 1 : 0));
      cap(lx, ly, -17.0, lx, ly, -4.5, 1.4, 1.7, boneR, 12 + (sgn > 0 ? 1 : 0));
      ell(lx, ly, -10.5, 1.8, 1.8, 1.8, boneR, 14 + (sgn > 0 ? 1 : 0));
    }
    // Pelvis bone
    ell(0, 0, -2.8, 3.8, 4.6, 2.5, boneR, 18);

    // Worn green cloak billowing behind!
    quad([-2.8, 6.2, 11.5], [-2.8, -6.2, 11.5], [-10.0, -7.8, -11.5], [-9.2, 8.2, -10.5], hoodR, 20, { twoSided: true });

    // Spine & exposed ribcage!
    cap(0, 0, -2.0, 0, 0, 10.5, 1.5, 1.5, boneR, 24);
    for (let k = 0; k < 3; k++) {
      ell(0.4, 0, 2.0 + k * 2.8, 3.4, 4.6, 0.9, boneR, 26 + k);
    }

    // Left arm (-Y) extended forward holding curved wooden bow!
    const bowX = 11.5, bowY = -3.8, bowZ = 8.5;
    cap(0.5, -5.0, 9.8, bowX - 0.5, bowY, bowZ, 1.4, 1.3, boneR, 35);
    // Wooden recurve bow arc!
    const bPts = [
      [bowX - 3.5, bowY, bowZ + 12.0],
      [bowX + 1.5, bowY, bowZ + 6.5],
      [bowX + 2.2, bowY, bowZ],
      [bowX + 1.5, bowY, bowZ - 6.5],
      [bowX - 3.5, bowY, bowZ - 12.0]
    ];
    for (let k = 0; k < bPts.length - 1; k++) {
      cap(bPts[k][0], bPts[k][1], bPts[k][2], bPts[k + 1][0], bPts[k + 1][1], bPts[k + 1][2], 1.3, 1.3, woodR, 40, { noInk: 1 });
    }
    // Bowstring pulled back slightly!
    const strX = bowX - 4.0 - drawBack;
    cap(bPts[0][0], bPts[0][1], bPts[0][2], strX, bowY, bowZ, 0.55, 0.55, ['s', 'u'], 42, { noInk: 1 });
    cap(strX, bowY, bowZ, bPts[4][0], bPts[4][1], bPts[4][2], 0.55, 0.55, ['s', 'u'], 42, { noInk: 1 });
    // Ready arrow resting across bow!
    cap(strX, bowY, bowZ, bowX + 10.5, bowY, bowZ, 0.7, 0.7, woodR, 44, { noInk: 1 });
    cap(bowX + 10.5, bowY, bowZ, bowX + 13.8, bowY, bowZ, 1.5, 0.3, ['s', 'u'], 45, { noInk: 1 });

    // Right arm (+Y) pulling bowstring back
    cap(0.5, 5.2, 9.8, 2.0 - drawBack * 0.5, 6.2, bowZ, 1.4, 1.3, boneR, 48);
    cap(2.0 - drawBack * 0.5, 6.2, bowZ, strX, bowY + 1.0, bowZ, 1.3, 1.2, boneR, 48);

    // Skull & worn forest-green hood!
    const hx = 1.2, hz = 15.8 + nod;
    ell(hx - 1.0, 0, hz + 1.4, 5.6, 5.6, 5.6, hoodR, 52);
    cap(hx - 2.5, 0, hz + 3.2, hx - 9.0, 0, hz + 5.8, 3.6, 0.6, hoodR, 53);
    ell(hx + 0.8, 0, hz - 0.2, 4.4, 4.2, 4.6, boneR, 54);
    dot3(hx + 3.4, 2.8, hz + 0.0, 'K', 1, 56, 1, 3.0);
    dot3(hx + 3.6, 2.9, hz + 0.1, 'r', 0, 57, 1, 3.4);
    dot3(hx + 4.4, -1.4, hz + 0.0, 'K', 1, 56, 1, 3.0);
    dot3(hx + 4.6, -1.3, hz + 0.1, 'r', 0, 57, 1, 3.4);
    dot3(hx + 4.8, 0.8, hz - 2.8, 'K', 0, 58, 1, 2.8);

    flush(3.5, true);
    return canvas;
  };
})();
return skeletonarcher_iso;
},
function(){
const skeletonknight_iso = (() => {
  // 骸骨騎士　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#1c1622",
    "Q": "#221c2a",
    "a": "#828399",
    "b": "#b8bad1",
    "c": "#e2e4f0",
    "W": "#fffef7",
    "e": "#525669",
    "f": "#82879e",
    "g": "#bac0d6",
    "h": "#e6ebf7",
    "m": "#6e3a28",
    "n": "#9e593b",
    "p": "#5c1824",
    "q": "#9e2636",
    "r": "#d64552",
    "E": "#ff2e42",
    "y": "#ffdf5c"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const NN = N * N;
  const col = new Uint8Array(NN);
  const pid = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const noInk = new Uint8Array(NN);
  const pKeys = Object.keys(pal);
  const pMap = {};
  const pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i];
    pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K || 1;
  const CREASE = pMap.Q || INK;
  let S = 1, CX = (N >> 1), CY = (N >> 1) + 6;
  // Light: top (+Z) brightest, near side (+Y, viewer-left) well-lit, front (+X, viewer-right) crisp shadow
  const LX = -0.32, LY = 0.44, LZ = 0.84;

  function rampIdx(r) {
    const out = new Uint8Array(r.length);
    for (let i = 0; i < r.length; i++) out[i] = typeof r[i] === "number" ? r[i] : pMap[r[i]];
    return out;
  }
  function bayer(x, y) { return ((x & 1) * 2 + (y & 1) * 3) & 3; }
  function shade(ramp, nd, x, y, dith) {
    const len = ramp.length;
    if (len === 1) return ramp[0];
    let v = (nd + 0.56) * 0.72;
    if (dith) v += (bayer(x, y) - 1.5) * dith;
    const idx = v <= 0 ? 0 : v >= 1 ? len - 1 : (v * len) | 0;
    return ramp[idx];
  }
  function clear() {
    col.fill(0); pid.fill(0); zbf.fill(-1e9); noInk.fill(0); data.fill(0);
  }
  function put(x, y, t, c, part, nk) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x;
    if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c];
    if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk;
  }
  function projBounds(x0, y0, z0, x1, y1, z1, pad) {
    const p = pad === undefined ? 2 : pad;
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    const xs0 = x0, xs1 = x1, ys0 = y0, ys1 = y1, zs0 = z0, zs1 = z1;
    for (let a = 0; a < 2; a++) {
      const x = a ? xs1 : xs0;
      for (let b = 0; b < 2; b++) {
        const y = b ? ys1 : ys0;
        const sx = CX + (x - y) * S;
        const baseSy = CY + (x + y) * 0.5 * S;
        if (sx < mnX) mnX = sx; if (sx > mxX) mxX = sx;
        const sy0 = baseSy - zs0 * S, sy1 = baseSy - zs1 * S;
        if (sy0 < mnY) mnY = sy0; if (sy1 < mnY) mnY = sy1;
        if (sy0 > mxY) mxY = sy0; if (sy1 > mxY) mxY = sy1;
      }
    }
    return [
      Math.max(1, Math.floor(mnX - p)),
      Math.min(N - 2, Math.ceil(mxX + p)),
      Math.max(1, Math.floor(mnY - p)),
      Math.min(N - 2, Math.ceil(mxY + p))
    ];
  }
  function makeRot(rx, ry, rz) {
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    return [
      cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx,
      sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx,
      -sy, cy * sx, cy * cx
    ];
  }
  function box(mx, my, mz, hx, hy, hz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const bev = opt && opt.bevel;
    const rad = R ? Math.hypot(hx, hy, hz) : 0;
    const bb = R ? projBounds(mx - rad, my - rad, mz - rad, mx + rad, my + rad, mz + rad)
                 : projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    const invS = 1 / S;
    const ldx = R ? (R[0] + R[3] + R[6]) : 1;
    const ldy = R ? (R[1] + R[4] + R[7]) : 1;
    const ldz = R ? (R[2] + R[5] + R[8]) : 1;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        let ox = v + 0.5 * u - mx, oy = v - 0.5 * u - my, oz = -mz;
        if (R) {
          const lx = R[0] * ox + R[3] * oy + R[6] * oz;
          const ly = R[1] * ox + R[4] * oy + R[7] * oz;
          const lz = R[2] * ox + R[5] * oy + R[8] * oz;
          ox = lx; oy = ly; oz = lz;
        }
        let t0 = -1e9, t1 = 1e9, nx = 0, ny = 0, nz = 0, hit = 0;
        if (Math.abs(ldx) < 1e-6) { if (ox < -hx || ox > hx) continue; }
        else {
          let a = (-hx - ox) / ldx, b = (hx - ox) / ldx, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = sn; ny = 0; nz = 0; hit = sn > 0 ? 1 : 2; }
          if (t0 > t1) continue;
        }
        if (Math.abs(ldy) < 1e-6) { if (oy < -hy || oy > hy) continue; }
        else {
          let a = (-hy - oy) / ldy, b = (hy - oy) / ldy, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = sn; nz = 0; hit = sn > 0 ? 3 : 4; }
          if (t0 > t1) continue;
        }
        if (Math.abs(ldz) < 1e-6) { if (oz < -hz || oz > hz) continue; }
        else {
          let a = (-hz - oz) / ldz, b = (hz - oz) / ldz, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = 0; nz = sn; hit = sn > 0 ? 5 : 6; }
          if (t0 > t1) continue;
        }
        if (t1 <= zbf[row + px]) continue;
        const lx = ox + ldx * t1, ly = oy + ldy * t1, lz = oz + ldz * t1;
        let gnx = nx, gny = ny, gnz = nz;
        if (R) {
          gnx = R[0] * nx + R[1] * ny + R[2] * nz;
          gny = R[3] * nx + R[4] * ny + R[5] * nz;
          gnz = R[6] * nx + R[7] * ny + R[8] * nz;
        }
        const nd = gnx * LX + gny * LY + gnz * LZ;
        let c;
        if (fn) {
          c = fn(lx, ly, lz, nx, ny, nz, nd, hit, px, py);
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
        } else {
          c = shade(ramp, nd, px, py, dth);
          if (bev && ((hit === 5 && (lx > hx - 0.9 || ly > hy - 0.9)) || ((hit === 1 || hit === 3) && lz > hz - 0.85))) c = bev;
        }
        put(px, py, t1, c, part, nk);
      }
    }
  }
  function ell(mx, my, mz, rx, ry, rz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const mr = R ? Math.max(rx, ry, rz) : 0;
    const bb = R ? projBounds(mx - mr, my - mr, mz - mr, mx + mr, my + mr, mz + mr)
                 : projBounds(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz);
    const invx = 1 / (rx * rx), invy = 1 / (ry * ry), invz = 1 / (rz * rz);
    const ldx = R ? (R[0] + R[3] + R[6]) : 1;
    const ldy = R ? (R[1] + R[4] + R[7]) : 1;
    const ldz = R ? (R[2] + R[5] + R[8]) : 1;
    const A = ldx * ldx * invx + ldy * ldy * invy + ldz * ldz * invz;
    const invA = 1 / A;
    const invS = 1 / S;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        let ox = v + 0.5 * u - mx, oy = v - 0.5 * u - my, oz = -mz;
        if (R) {
          const tx = R[0] * ox + R[3] * oy + R[6] * oz;
          const ty = R[1] * ox + R[4] * oy + R[7] * oz;
          const tz = R[2] * ox + R[5] * oy + R[8] * oz;
          ox = tx; oy = ty; oz = tz;
        }
        const B = ox * ldx * invx + oy * ldy * invy + oz * ldz * invz;
        const C = ox * ox * invx + oy * oy * invy + oz * oz * invz - 1;
        const disc = B * B - A * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) * invA;
        if (t <= zbf[row + px]) continue;
        const lx = ox + ldx * t, ly = oy + ldy * t, lz = oz + ldz * t;
        let nx = lx * invx, ny = ly * invy, nz = lz * invz;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        let gnx = nx, gny = ny, gnz = nz;
        if (R) {
          gnx = R[0] * nx + R[1] * ny + R[2] * nz;
          gny = R[3] * nx + R[4] * ny + R[5] * nz;
          gnz = R[6] * nx + R[7] * ny + R[8] * nz;
        }
        const nd = gnx * LX + gny * LY + gnz * LZ;
        let c;
        if (fn) {
          c = fn(lx, ly, lz, gnx, gny, gnz, nd, px, py);
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
        } else {
          c = shade(ramp, nd, px, py, dth);
        }
        put(px, py, t, c, part, nk);
      }
    }
  }
  function cyl(mx, my, z0, z1, r0, r1, ramp, part, opt) {
    const h = z1 - z0;
    if (h <= 0.001) return;
    const rm = Math.max(r0, r1);
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const openTop = opt && opt.openTop;
    const hollow = (opt && opt.hollow) || 0;
    const bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1);
    const k = (r1 - r0) / h;
    const rb = r0 - k * z0;
    const A = 2 - k * k;
    const invA = Math.abs(A) > 1e-6 ? 1 / A : 0;
    const invS = 1 / S;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        const ox = v + 0.5 * u - mx, oy = v - 0.5 * u - my;
        if (!openTop && r1 > 0.01 && z1 > zbf[row + px]) {
          const cx1 = ox + z1, cy1 = oy + z1;
          const d2 = cx1 * cx1 + cy1 * cy1;
          if (d2 <= r1 * r1 && d2 >= hollow * hollow) {
            let c = fn ? fn(cx1, cy1, h, 0, 0, 1, LZ, 5, px, py) : undefined;
            if (c !== null) {
              if (c === undefined) c = shade(ramp, LZ, px, py, dth);
              put(px, py, z1, c, part, nk);
            }
          }
        }
        if (invA) {
          const B = ox + oy - rb * k;
          const C = ox * ox + oy * oy - rb * rb;
          const disc = B * B - A * C;
          if (disc >= 0) {
            const sq = Math.sqrt(disc);
            let ta = (-B + sq) * invA, tb = (-B - sq) * invA;
            if (tb > ta) { const w = ta; ta = tb; tb = w; }
            const lim = (openTop || hollow) ? 2 : 1;
            for (let j = 0; j < lim; j++) {
              const t = j ? tb : ta;
              if (t < z0 || t > z1 || t <= zbf[row + px]) continue;
              const lx = ox + t, ly = oy + t, lz = t - z0;
              const rad = r0 + k * lz;
              if (rad < 0) continue;
              let nx = lx, ny = ly, nz = -k * rad;
              const nl = Math.hypot(nx, ny, nz) || 1;
              nx /= nl; ny /= nl; nz /= nl;
              if (j) { nx = -nx; ny = -ny; nz = -nz; }
              const nd = nx * LX + ny * LY + nz * LZ;
              let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, j ? 2 : 1, px, py) : undefined;
              if (c === null) continue;
              if (c === undefined) c = shade(ramp, nd, px, py, dth);
              put(px, py, t, c, part, nk);
            }
          }
        }
      }
    }
  }
  function cap(x0, y0, z0, x1, y1, z1, r0, r1, ramp, part, opt) {
    const ux = x1 - x0, uy = y1 - y0, uz = z1 - z0;
    const len = Math.hypot(ux, uy, uz) || 1e-5;
    const rm = Math.max(r0, r1);
    const bb = projBounds(
      Math.min(x0, x1) - rm, Math.min(y0, y1) - rm, Math.min(z0, z1) - rm,
      Math.max(x0, x1) + rm, Math.max(y0, y1) + rm, Math.max(z0, z1) + rm
    );
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const ax = ux / len, ay = uy / len, az = uz / len;
    const rX = Math.abs(az) < 0.9 ? 0 : 1, rZ = Math.abs(az) < 0.9 ? 1 : 0;
    let bx = ay * rZ, by = az * rX - ax * rZ, bz = -ay * rX;
    const bl = Math.hypot(bx, by, bz) || 1;
    bx /= bl; by /= bl; bz /= bl;
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    const db = bx + by + bz, dc = cx + cy + cz, da = ax + ay + az;
    const k = (r1 - r0) / len;
    const A = db * db + dc * dc - k * k * da * da;
    const invA = Math.abs(A) > 1e-6 ? 1 / A : 0;
    const invS = 1 / S;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        const rx = v + 0.5 * u, ry = v - 0.5 * u;
        for (let s = 0; s < 2; s++) {
          const sx = s ? x1 : x0, sy = s ? y1 : y0, sz = s ? z1 : z0, sr = s ? r1 : r0;
          if (sr < 0.05) continue;
          const ox = rx - sx, oy = ry - sy, oz = -sz;
          const B = ox + oy + oz;
          const C = ox * ox + oy * oy + oz * oz - sr * sr;
          const disc = B * B - 3 * C;
          if (disc < 0) continue;
          const t = (-B + Math.sqrt(disc)) * 0.33333333;
          if (t <= zbf[row + px]) continue;
          const lx = ox + t, ly = oy + t, lz = oz + t;
          const nx = lx / sr, ny = ly / sr, nz = lz / sr;
          const nd = nx * LX + ny * LY + nz * LZ;
          let c = fn ? fn(s ? len : 0, lx, ly, lz, nx, ny, nz, nd, px, py) : undefined;
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
          put(px, py, t, c, part, nk);
        }
        if (invA) {
          const ox0 = rx - x0, oy0 = ry - y0, oz0 = -z0;
          const ob = ox0 * bx + oy0 * by + oz0 * bz;
          const oc = ox0 * cx + oy0 * cy + oz0 * cz;
          const oa = ox0 * ax + oy0 * ay + oz0 * az;
          const rb = r0 + k * oa;
          const B = ob * db + oc * dc - rb * k * da;
          const C = ob * ob + oc * oc - rb * rb;
          const disc = B * B - A * C;
          if (disc >= 0) {
            const t = (-B + Math.sqrt(disc)) * invA;
            if (t > zbf[row + px]) {
              const h = oa + da * t;
              if (h >= 0 && h <= len) {
                const wb = ob + db * t, wc = oc + dc * t;
                const rad = r0 + k * h;
                let lnx = wb, lny = wc, lnz = -k * rad;
                const nl = Math.hypot(lnx, lny, lnz) || 1;
                lnx /= nl; lny /= nl; lnz /= nl;
                const nx = lnx * bx + lny * cx + lnz * ax;
                const ny = lnx * by + lny * cy + lnz * ay;
                const nz = lnx * bz + lny * cz + lnz * az;
                const nd = nx * LX + ny * LY + nz * LZ;
                let c = fn ? fn(h, wb, wc, h, nx, ny, nz, nd, px, py) : undefined;
                if (c !== null) {
                  if (c === undefined) c = shade(ramp, nd, px, py, dth);
                  put(px, py, t, c, part, nk);
                }
              }
            }
          }
        }
      }
    }
  }
  function tri(p0, p1, p2, ramp, part, opt) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    const dv = nx + ny + nz;
    if (Math.abs(dv) < 1e-5) return;
    if (dv < 0) {
      if (!(opt && opt.twoSided)) return;
      nx = -nx; ny = -ny; nz = -nz;
    }
    const nd = nx * LX + ny * LY + nz * LZ;
    const dth = (opt && opt.dith) || 0;
    const nk = opt && opt.noInk ? 1 : 0;
    const fn = opt && opt.fn;
    const s0x = CX + (p0[0] - p0[1]) * S, s0y = CY + (p0[0] + p0[1]) * 0.5 * S - p0[2] * S;
    const s1x = CX + (p1[0] - p1[1]) * S, s1y = CY + (p1[0] + p1[1]) * 0.5 * S - p1[2] * S;
    const s2x = CX + (p2[0] - p2[1]) * S, s2y = CY + (p2[0] + p2[1]) * 0.5 * S - p2[2] * S;
    const mnX = Math.max(1, Math.floor(Math.min(s0x, s1x, s2x)));
    const mxX = Math.min(N - 2, Math.ceil(Math.max(s0x, s1x, s2x)));
    const mnY = Math.max(1, Math.floor(Math.min(s0y, s1y, s2y)));
    const mxY = Math.min(N - 2, Math.ceil(Math.max(s0y, s1y, s2y)));
    const area = (s1x - s0x) * (s2y - s0y) - (s2x - s0x) * (s1y - s0y);
    if (Math.abs(area) < 0.01) return;
    const invA = 1 / area;
    const fz = nx * p0[0] + ny * p0[1] + nz * p0[2];
    const invD = 1 / (nx + ny + nz);
    const invS = 1 / S;
    for (let py = mnY; py <= mxY; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = mnX; px <= mxX; px++) {
        const w1 = ((s1x - px) * (s2y - py) - (s2x - px) * (s1y - py)) * invA;
        const w2 = ((s2x - px) * (s0y - py) - (s0x - px) * (s2y - py)) * invA;
        const w3 = 1 - w1 - w2;
        if (w1 < -0.02 || w2 < -0.02 || w3 < -0.02) continue;
        const u = (px - CX) * invS;
        const rx = v + 0.5 * u, ry = v - 0.5 * u;
        const t = (fz - nx * rx - ny * ry) * invD;
        if (t <= zbf[row + px]) continue;
        let c = fn ? fn(rx + t, ry + t, t, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = shade(ramp, nd, px, py, dth);
        put(px, py, t, c, part, nk);
      }
    }
  }
  function quad(p0, p1, p2, p3, ramp, part, opt) {
    tri(p0, p1, p2, ramp, part, opt);
    tri(p0, p2, p3, ramp, part, opt);
  }
  function dot3(x, y, z, c, r, part, nk, dz) {
    const sx = Math.round(CX + (x - y) * S);
    const sy = Math.round(CY + (x + y) * 0.5 * S - z * S);
    const t = z + (dz === undefined ? 0.5 : dz);
    const rr = r || 0;
    const pr = part || 200;
    const n = nk === undefined ? 1 : nk;
    if (rr <= 0) put(sx, sy, t, c, pr, n);
    else {
      for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= rr * rr + 0.25) put(sx + dx, sy + dy, t, c, pr, n);
      }
    }
  }
  function sdot(px, py, c, r) {
    const xi = Math.round(px), yi = Math.round(py), rr = r || 0;
    if (rr <= 0) {
      if (xi >= 1 && xi < N - 1 && yi >= 1 && yi < N - 1) {
        const i = yi * N + xi;
        col[i] = typeof c === "number" ? c : pMap[c];
        noInk[i] = 1; zbf[i] = 1e6;
      }
    } else {
      for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= rr) sdot(xi + dx, yi + dy, c, 0);
      }
    }
  }
  function poly(pts, ramp, part, opt) {
    for (let i = 1; i < pts.length - 1; i++) tri(pts[0], pts[i], pts[i + 1], ramp, part, opt);
  }
  function flush(creaseGap, useCrease) {
    const cg = creaseGap === undefined ? 3.8 : creaseGap;
    const uc = useCrease === undefined ? true : useCrease;
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x;
        const c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) ||
              (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) {
            data[i] = pal32[INK];
          }
        } else {
          let dc = c;
          if (uc && !noInk[i] && pid[i] > 0) {
            const z0 = zbf[i], p0 = pid[i];
            if ((x < N - 1 && col[i + 1] && pid[i + 1] && pid[i + 1] !== p0 && !noInk[i + 1] && zbf[i + 1] - z0 > cg) ||
                (x > 0 && col[i - 1] && pid[i - 1] && pid[i - 1] !== p0 && !noInk[i - 1] && zbf[i - 1] - z0 > cg) ||
                (y < N - 1 && col[i + N] && pid[i + N] && pid[i + N] !== p0 && !noInk[i + N] && zbf[i + N] - z0 > cg) ||
                (y > 0 && col[i - N] && pid[i - N] && pid[i - N] !== p0 && !noInk[i - N] && zbf[i - N] - z0 > cg)) {
              dc = CREASE;
            }
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  S = 1.24;
  CX = 41;
  CY = 49;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const sw = Math.sin(ph);
    const boneR = ['a', 'b', 'c', 'W'];
    const steelR = ['e', 'f', 'g', 'h'];
    const rustR = ['m', 'n'];
    const capeR = ['p', 'q', 'r'];

    // Greaved skeleton legs
    for (const sgn of [-1, 1]) {
      const lx = sgn > 0 ? -1.5 : 2.0, ly = sgn * 4.2;
      box(lx + 1.2, ly, -17.5, 3.4, 2.4, 1.8, steelR, 10 + (sgn > 0 ? 1 : 0));
      cap(lx, ly, -15.5, lx, ly, -4.5, 2.4, 2.8, steelR, 12 + (sgn > 0 ? 1 : 0));
    }

    // Tattered dark crimson cape behind (-X)
    const cw = sw * 2.5;
    quad([-3.2, 6.5, 11.5], [-3.2, -6.5, 11.5], [-12.0 - cw, -9.2, -12.0], [-11.0 - cw, 9.8, -11.0], capeR, 18, { twoSided: true });

    // Armored skeleton torso
    cyl(0, 0, -2.8, 2.2, 6.2, 5.2, steelR, 22);
    ell(0.5, 0, 7.5, 5.6, 7.2, 6.8, steelR, 25, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (Math.sin(lx * 0.8 + lz * 0.9) > 0.72) return shade(rustR, nd, px, py);
        return shade(steelR, nd, px, py);
      }
    });
    for (const sgn of [-1, 1]) ell(0.5, sgn * 8.6, 11.2, 4.0, 3.8, 3.6, steelR, 28 + (sgn > 0 ? 1 : 0));

    // Near arm (+Y) wielding iron sword!
    const swRaise = sw * 2.2;
    cap(0.5, 8.8, 9.5, 4.0, 11.0, 3.2, 2.2, 1.8, boneR, 35);
    // Sword crossguard + hilt + gleaming steel blade!
    cap(3.5, 11.0, 3.0, 13.5, 11.8, 12.5 + swRaise, 1.6, 0.4, steelR, 38, { noInk: 1 });
    cap(1.8, 12.8, 4.8, 6.2, 9.2, 1.2, 1.2, 1.2, ['y', 'm'], 39, { noInk: 1 });

    // Far arm (-Y) carrying round bossed shield!
    cap(0.5, -8.5, 9.5, 5.5, -8.5, 4.2, 2.2, 1.8, boneR, 42);
    ell(7.5, -6.5, 5.5, 2.6, 6.6, 6.6, steelR, 45, {
      rot: [0, 0, 0.25],
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        const d = Math.hypot(ly, lz);
        if (d < 1.8) return shade(['m', 'y'], nd + 0.3, px, py);
        if (d < 4.8) return shade(capeR, nd + 0.1, px, py);
        return shade(steelR, nd, px, py);
      }
    });

    // Skull & rusted silver kettle/knight helm!
    const hx = 1.2, hz = 16.5;
    ell(hx, 0, hz, 4.8, 4.6, 4.8, boneR, 50);
    // Helmet dome sitting atop skull + nasal guard
    ell(hx - 0.5, 0, hz + 2.8, 5.4, 5.4, 3.8, steelR, 52, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => (Math.sin(lx + ly) > 0.68 ? shade(rustR, nd, px, py) : shade(steelR, nd, px, py))
    });
    // Glowing red eye sockets
    dot3(hx + 3.4, 2.8, hz + 0.0, 'K', 1, 55, 1, 3.0);
    dot3(hx + 3.6, 2.9, hz + 0.1, 'E', 0, 56, 1, 3.4);
    dot3(hx + 4.4, -1.4, hz + 0.0, 'K', 1, 55, 1, 3.0);
    dot3(hx + 4.6, -1.3, hz + 0.1, 'E', 0, 56, 1, 3.4);
    dot3(hx + 4.7, 0.8, hz - 2.6, 'K', 0, 57, 1, 2.9);

    flush(3.5, true);
    return canvas;
  };
})();
return skeletonknight_iso;
},
function(){
const goblinsentry_iso = (() => {
  // ゴブリン斥候　12fps・36コマ
  const N = 80;
  const pal = {
    "K": "#1c1d1a",
    "Q": "#172e19",
    "a": "#234d28",
    "b": "#3c8538",
    "c": "#68bd4d",
    "d": "#a8e36d",
    "e": "#42261b",
    "f": "#75462b",
    "g": "#ab6d42",
    "h": "#7c502c",
    "i": "#b57b46",
    "s": "#757c94",
    "u": "#b8c0d4",
    "v": "#ebf0f7",
    "y": "#ffdd33",
    "W": "#fffef0"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const NN = N * N;
  const col = new Uint8Array(NN);
  const pid = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const noInk = new Uint8Array(NN);
  const pKeys = Object.keys(pal);
  const pMap = {};
  const pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i];
    pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K || 1;
  const CREASE = pMap.Q || INK;
  let S = 1, CX = (N >> 1), CY = (N >> 1) + 6;
  // Light: top (+Z) brightest, near side (+Y, viewer-left) well-lit, front (+X, viewer-right) crisp shadow
  const LX = -0.32, LY = 0.44, LZ = 0.84;

  function rampIdx(r) {
    const out = new Uint8Array(r.length);
    for (let i = 0; i < r.length; i++) out[i] = typeof r[i] === "number" ? r[i] : pMap[r[i]];
    return out;
  }
  function bayer(x, y) { return ((x & 1) * 2 + (y & 1) * 3) & 3; }
  function shade(ramp, nd, x, y, dith) {
    const len = ramp.length;
    if (len === 1) return ramp[0];
    let v = (nd + 0.56) * 0.72;
    if (dith) v += (bayer(x, y) - 1.5) * dith;
    const idx = v <= 0 ? 0 : v >= 1 ? len - 1 : (v * len) | 0;
    return ramp[idx];
  }
  function clear() {
    col.fill(0); pid.fill(0); zbf.fill(-1e9); noInk.fill(0); data.fill(0);
  }
  function put(x, y, t, c, part, nk) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x;
    if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c];
    if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk;
  }
  function projBounds(x0, y0, z0, x1, y1, z1, pad) {
    const p = pad === undefined ? 2 : pad;
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    const xs0 = x0, xs1 = x1, ys0 = y0, ys1 = y1, zs0 = z0, zs1 = z1;
    for (let a = 0; a < 2; a++) {
      const x = a ? xs1 : xs0;
      for (let b = 0; b < 2; b++) {
        const y = b ? ys1 : ys0;
        const sx = CX + (x - y) * S;
        const baseSy = CY + (x + y) * 0.5 * S;
        if (sx < mnX) mnX = sx; if (sx > mxX) mxX = sx;
        const sy0 = baseSy - zs0 * S, sy1 = baseSy - zs1 * S;
        if (sy0 < mnY) mnY = sy0; if (sy1 < mnY) mnY = sy1;
        if (sy0 > mxY) mxY = sy0; if (sy1 > mxY) mxY = sy1;
      }
    }
    return [
      Math.max(1, Math.floor(mnX - p)),
      Math.min(N - 2, Math.ceil(mxX + p)),
      Math.max(1, Math.floor(mnY - p)),
      Math.min(N - 2, Math.ceil(mxY + p))
    ];
  }
  function makeRot(rx, ry, rz) {
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    return [
      cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx,
      sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx,
      -sy, cy * sx, cy * cx
    ];
  }
  function box(mx, my, mz, hx, hy, hz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const bev = opt && opt.bevel;
    const rad = R ? Math.hypot(hx, hy, hz) : 0;
    const bb = R ? projBounds(mx - rad, my - rad, mz - rad, mx + rad, my + rad, mz + rad)
                 : projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    const invS = 1 / S;
    const ldx = R ? (R[0] + R[3] + R[6]) : 1;
    const ldy = R ? (R[1] + R[4] + R[7]) : 1;
    const ldz = R ? (R[2] + R[5] + R[8]) : 1;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        let ox = v + 0.5 * u - mx, oy = v - 0.5 * u - my, oz = -mz;
        if (R) {
          const lx = R[0] * ox + R[3] * oy + R[6] * oz;
          const ly = R[1] * ox + R[4] * oy + R[7] * oz;
          const lz = R[2] * ox + R[5] * oy + R[8] * oz;
          ox = lx; oy = ly; oz = lz;
        }
        let t0 = -1e9, t1 = 1e9, nx = 0, ny = 0, nz = 0, hit = 0;
        if (Math.abs(ldx) < 1e-6) { if (ox < -hx || ox > hx) continue; }
        else {
          let a = (-hx - ox) / ldx, b = (hx - ox) / ldx, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = sn; ny = 0; nz = 0; hit = sn > 0 ? 1 : 2; }
          if (t0 > t1) continue;
        }
        if (Math.abs(ldy) < 1e-6) { if (oy < -hy || oy > hy) continue; }
        else {
          let a = (-hy - oy) / ldy, b = (hy - oy) / ldy, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = sn; nz = 0; hit = sn > 0 ? 3 : 4; }
          if (t0 > t1) continue;
        }
        if (Math.abs(ldz) < 1e-6) { if (oz < -hz || oz > hz) continue; }
        else {
          let a = (-hz - oz) / ldz, b = (hz - oz) / ldz, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = 0; nz = sn; hit = sn > 0 ? 5 : 6; }
          if (t0 > t1) continue;
        }
        if (t1 <= zbf[row + px]) continue;
        const lx = ox + ldx * t1, ly = oy + ldy * t1, lz = oz + ldz * t1;
        let gnx = nx, gny = ny, gnz = nz;
        if (R) {
          gnx = R[0] * nx + R[1] * ny + R[2] * nz;
          gny = R[3] * nx + R[4] * ny + R[5] * nz;
          gnz = R[6] * nx + R[7] * ny + R[8] * nz;
        }
        const nd = gnx * LX + gny * LY + gnz * LZ;
        let c;
        if (fn) {
          c = fn(lx, ly, lz, nx, ny, nz, nd, hit, px, py);
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
        } else {
          c = shade(ramp, nd, px, py, dth);
          if (bev && ((hit === 5 && (lx > hx - 0.9 || ly > hy - 0.9)) || ((hit === 1 || hit === 3) && lz > hz - 0.85))) c = bev;
        }
        put(px, py, t1, c, part, nk);
      }
    }
  }
  function ell(mx, my, mz, rx, ry, rz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const mr = R ? Math.max(rx, ry, rz) : 0;
    const bb = R ? projBounds(mx - mr, my - mr, mz - mr, mx + mr, my + mr, mz + mr)
                 : projBounds(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz);
    const invx = 1 / (rx * rx), invy = 1 / (ry * ry), invz = 1 / (rz * rz);
    const ldx = R ? (R[0] + R[3] + R[6]) : 1;
    const ldy = R ? (R[1] + R[4] + R[7]) : 1;
    const ldz = R ? (R[2] + R[5] + R[8]) : 1;
    const A = ldx * ldx * invx + ldy * ldy * invy + ldz * ldz * invz;
    const invA = 1 / A;
    const invS = 1 / S;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        let ox = v + 0.5 * u - mx, oy = v - 0.5 * u - my, oz = -mz;
        if (R) {
          const tx = R[0] * ox + R[3] * oy + R[6] * oz;
          const ty = R[1] * ox + R[4] * oy + R[7] * oz;
          const tz = R[2] * ox + R[5] * oy + R[8] * oz;
          ox = tx; oy = ty; oz = tz;
        }
        const B = ox * ldx * invx + oy * ldy * invy + oz * ldz * invz;
        const C = ox * ox * invx + oy * oy * invy + oz * oz * invz - 1;
        const disc = B * B - A * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) * invA;
        if (t <= zbf[row + px]) continue;
        const lx = ox + ldx * t, ly = oy + ldy * t, lz = oz + ldz * t;
        let nx = lx * invx, ny = ly * invy, nz = lz * invz;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        let gnx = nx, gny = ny, gnz = nz;
        if (R) {
          gnx = R[0] * nx + R[1] * ny + R[2] * nz;
          gny = R[3] * nx + R[4] * ny + R[5] * nz;
          gnz = R[6] * nx + R[7] * ny + R[8] * nz;
        }
        const nd = gnx * LX + gny * LY + gnz * LZ;
        let c;
        if (fn) {
          c = fn(lx, ly, lz, gnx, gny, gnz, nd, px, py);
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
        } else {
          c = shade(ramp, nd, px, py, dth);
        }
        put(px, py, t, c, part, nk);
      }
    }
  }
  function cyl(mx, my, z0, z1, r0, r1, ramp, part, opt) {
    const h = z1 - z0;
    if (h <= 0.001) return;
    const rm = Math.max(r0, r1);
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const openTop = opt && opt.openTop;
    const hollow = (opt && opt.hollow) || 0;
    const bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1);
    const k = (r1 - r0) / h;
    const rb = r0 - k * z0;
    const A = 2 - k * k;
    const invA = Math.abs(A) > 1e-6 ? 1 / A : 0;
    const invS = 1 / S;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        const ox = v + 0.5 * u - mx, oy = v - 0.5 * u - my;
        if (!openTop && r1 > 0.01 && z1 > zbf[row + px]) {
          const cx1 = ox + z1, cy1 = oy + z1;
          const d2 = cx1 * cx1 + cy1 * cy1;
          if (d2 <= r1 * r1 && d2 >= hollow * hollow) {
            let c = fn ? fn(cx1, cy1, h, 0, 0, 1, LZ, 5, px, py) : undefined;
            if (c !== null) {
              if (c === undefined) c = shade(ramp, LZ, px, py, dth);
              put(px, py, z1, c, part, nk);
            }
          }
        }
        if (invA) {
          const B = ox + oy - rb * k;
          const C = ox * ox + oy * oy - rb * rb;
          const disc = B * B - A * C;
          if (disc >= 0) {
            const sq = Math.sqrt(disc);
            let ta = (-B + sq) * invA, tb = (-B - sq) * invA;
            if (tb > ta) { const w = ta; ta = tb; tb = w; }
            const lim = (openTop || hollow) ? 2 : 1;
            for (let j = 0; j < lim; j++) {
              const t = j ? tb : ta;
              if (t < z0 || t > z1 || t <= zbf[row + px]) continue;
              const lx = ox + t, ly = oy + t, lz = t - z0;
              const rad = r0 + k * lz;
              if (rad < 0) continue;
              let nx = lx, ny = ly, nz = -k * rad;
              const nl = Math.hypot(nx, ny, nz) || 1;
              nx /= nl; ny /= nl; nz /= nl;
              if (j) { nx = -nx; ny = -ny; nz = -nz; }
              const nd = nx * LX + ny * LY + nz * LZ;
              let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, j ? 2 : 1, px, py) : undefined;
              if (c === null) continue;
              if (c === undefined) c = shade(ramp, nd, px, py, dth);
              put(px, py, t, c, part, nk);
            }
          }
        }
      }
    }
  }
  function cap(x0, y0, z0, x1, y1, z1, r0, r1, ramp, part, opt) {
    const ux = x1 - x0, uy = y1 - y0, uz = z1 - z0;
    const len = Math.hypot(ux, uy, uz) || 1e-5;
    const rm = Math.max(r0, r1);
    const bb = projBounds(
      Math.min(x0, x1) - rm, Math.min(y0, y1) - rm, Math.min(z0, z1) - rm,
      Math.max(x0, x1) + rm, Math.max(y0, y1) + rm, Math.max(z0, z1) + rm
    );
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const ax = ux / len, ay = uy / len, az = uz / len;
    const rX = Math.abs(az) < 0.9 ? 0 : 1, rZ = Math.abs(az) < 0.9 ? 1 : 0;
    let bx = ay * rZ, by = az * rX - ax * rZ, bz = -ay * rX;
    const bl = Math.hypot(bx, by, bz) || 1;
    bx /= bl; by /= bl; bz /= bl;
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    const db = bx + by + bz, dc = cx + cy + cz, da = ax + ay + az;
    const k = (r1 - r0) / len;
    const A = db * db + dc * dc - k * k * da * da;
    const invA = Math.abs(A) > 1e-6 ? 1 / A : 0;
    const invS = 1 / S;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        const rx = v + 0.5 * u, ry = v - 0.5 * u;
        for (let s = 0; s < 2; s++) {
          const sx = s ? x1 : x0, sy = s ? y1 : y0, sz = s ? z1 : z0, sr = s ? r1 : r0;
          if (sr < 0.05) continue;
          const ox = rx - sx, oy = ry - sy, oz = -sz;
          const B = ox + oy + oz;
          const C = ox * ox + oy * oy + oz * oz - sr * sr;
          const disc = B * B - 3 * C;
          if (disc < 0) continue;
          const t = (-B + Math.sqrt(disc)) * 0.33333333;
          if (t <= zbf[row + px]) continue;
          const lx = ox + t, ly = oy + t, lz = oz + t;
          const nx = lx / sr, ny = ly / sr, nz = lz / sr;
          const nd = nx * LX + ny * LY + nz * LZ;
          let c = fn ? fn(s ? len : 0, lx, ly, lz, nx, ny, nz, nd, px, py) : undefined;
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
          put(px, py, t, c, part, nk);
        }
        if (invA) {
          const ox0 = rx - x0, oy0 = ry - y0, oz0 = -z0;
          const ob = ox0 * bx + oy0 * by + oz0 * bz;
          const oc = ox0 * cx + oy0 * cy + oz0 * cz;
          const oa = ox0 * ax + oy0 * ay + oz0 * az;
          const rb = r0 + k * oa;
          const B = ob * db + oc * dc - rb * k * da;
          const C = ob * ob + oc * oc - rb * rb;
          const disc = B * B - A * C;
          if (disc >= 0) {
            const t = (-B + Math.sqrt(disc)) * invA;
            if (t > zbf[row + px]) {
              const h = oa + da * t;
              if (h >= 0 && h <= len) {
                const wb = ob + db * t, wc = oc + dc * t;
                const rad = r0 + k * h;
                let lnx = wb, lny = wc, lnz = -k * rad;
                const nl = Math.hypot(lnx, lny, lnz) || 1;
                lnx /= nl; lny /= nl; lnz /= nl;
                const nx = lnx * bx + lny * cx + lnz * ax;
                const ny = lnx * by + lny * cy + lnz * ay;
                const nz = lnx * bz + lny * cz + lnz * az;
                const nd = nx * LX + ny * LY + nz * LZ;
                let c = fn ? fn(h, wb, wc, h, nx, ny, nz, nd, px, py) : undefined;
                if (c !== null) {
                  if (c === undefined) c = shade(ramp, nd, px, py, dth);
                  put(px, py, t, c, part, nk);
                }
              }
            }
          }
        }
      }
    }
  }
  function tri(p0, p1, p2, ramp, part, opt) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    const dv = nx + ny + nz;
    if (Math.abs(dv) < 1e-5) return;
    if (dv < 0) {
      if (!(opt && opt.twoSided)) return;
      nx = -nx; ny = -ny; nz = -nz;
    }
    const nd = nx * LX + ny * LY + nz * LZ;
    const dth = (opt && opt.dith) || 0;
    const nk = opt && opt.noInk ? 1 : 0;
    const fn = opt && opt.fn;
    const s0x = CX + (p0[0] - p0[1]) * S, s0y = CY + (p0[0] + p0[1]) * 0.5 * S - p0[2] * S;
    const s1x = CX + (p1[0] - p1[1]) * S, s1y = CY + (p1[0] + p1[1]) * 0.5 * S - p1[2] * S;
    const s2x = CX + (p2[0] - p2[1]) * S, s2y = CY + (p2[0] + p2[1]) * 0.5 * S - p2[2] * S;
    const mnX = Math.max(1, Math.floor(Math.min(s0x, s1x, s2x)));
    const mxX = Math.min(N - 2, Math.ceil(Math.max(s0x, s1x, s2x)));
    const mnY = Math.max(1, Math.floor(Math.min(s0y, s1y, s2y)));
    const mxY = Math.min(N - 2, Math.ceil(Math.max(s0y, s1y, s2y)));
    const area = (s1x - s0x) * (s2y - s0y) - (s2x - s0x) * (s1y - s0y);
    if (Math.abs(area) < 0.01) return;
    const invA = 1 / area;
    const fz = nx * p0[0] + ny * p0[1] + nz * p0[2];
    const invD = 1 / (nx + ny + nz);
    const invS = 1 / S;
    for (let py = mnY; py <= mxY; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = mnX; px <= mxX; px++) {
        const w1 = ((s1x - px) * (s2y - py) - (s2x - px) * (s1y - py)) * invA;
        const w2 = ((s2x - px) * (s0y - py) - (s0x - px) * (s2y - py)) * invA;
        const w3 = 1 - w1 - w2;
        if (w1 < -0.02 || w2 < -0.02 || w3 < -0.02) continue;
        const u = (px - CX) * invS;
        const rx = v + 0.5 * u, ry = v - 0.5 * u;
        const t = (fz - nx * rx - ny * ry) * invD;
        if (t <= zbf[row + px]) continue;
        let c = fn ? fn(rx + t, ry + t, t, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = shade(ramp, nd, px, py, dth);
        put(px, py, t, c, part, nk);
      }
    }
  }
  function quad(p0, p1, p2, p3, ramp, part, opt) {
    tri(p0, p1, p2, ramp, part, opt);
    tri(p0, p2, p3, ramp, part, opt);
  }
  function dot3(x, y, z, c, r, part, nk, dz) {
    const sx = Math.round(CX + (x - y) * S);
    const sy = Math.round(CY + (x + y) * 0.5 * S - z * S);
    const t = z + (dz === undefined ? 0.5 : dz);
    const rr = r || 0;
    const pr = part || 200;
    const n = nk === undefined ? 1 : nk;
    if (rr <= 0) put(sx, sy, t, c, pr, n);
    else {
      for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= rr * rr + 0.25) put(sx + dx, sy + dy, t, c, pr, n);
      }
    }
  }
  function sdot(px, py, c, r) {
    const xi = Math.round(px), yi = Math.round(py), rr = r || 0;
    if (rr <= 0) {
      if (xi >= 1 && xi < N - 1 && yi >= 1 && yi < N - 1) {
        const i = yi * N + xi;
        col[i] = typeof c === "number" ? c : pMap[c];
        noInk[i] = 1; zbf[i] = 1e6;
      }
    } else {
      for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= rr) sdot(xi + dx, yi + dy, c, 0);
      }
    }
  }
  function poly(pts, ramp, part, opt) {
    for (let i = 1; i < pts.length - 1; i++) tri(pts[0], pts[i], pts[i + 1], ramp, part, opt);
  }
  function flush(creaseGap, useCrease) {
    const cg = creaseGap === undefined ? 3.8 : creaseGap;
    const uc = useCrease === undefined ? true : useCrease;
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x;
        const c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) ||
              (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) {
            data[i] = pal32[INK];
          }
        } else {
          let dc = c;
          if (uc && !noInk[i] && pid[i] > 0) {
            const z0 = zbf[i], p0 = pid[i];
            if ((x < N - 1 && col[i + 1] && pid[i + 1] && pid[i + 1] !== p0 && !noInk[i + 1] && zbf[i + 1] - z0 > cg) ||
                (x > 0 && col[i - 1] && pid[i - 1] && pid[i - 1] !== p0 && !noInk[i - 1] && zbf[i - 1] - z0 > cg) ||
                (y < N - 1 && col[i + N] && pid[i + N] && pid[i + N] !== p0 && !noInk[i + N] && zbf[i + N] - z0 > cg) ||
                (y > 0 && col[i - N] && pid[i - N] && pid[i - N] !== p0 && !noInk[i - N] && zbf[i - N] - z0 > cg)) {
              dc = CREASE;
            }
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  S = 1.28;
  CX = 38;
  CY = 49;
  return function(frame = 0) {
    clear();
    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    const bn = Math.abs(Math.sin(ph)) * 2.0;
    const ear = Math.sin(ph * 2) * 0.8;
    const skinR = ['a', 'b', 'c', 'd'];
    const hoodR = ['e', 'f', 'g'];
    const woodR = ['h', 'i'];
    const tipR = ['s', 'u', 'v'];

    // Agile bent green legs & leather boots
    for (const sgn of [-1, 1]) {
      const lx = sgn > 0 ? -1.5 : 2.0, ly = sgn * 4.2;
      ell(lx + 1.5, ly, -15.5, 3.0, 2.2, 1.8, hoodR, 10 + (sgn > 0 ? 1 : 0));
      cap(lx, ly, -14.5, lx, ly, -6.5 + bn * 0.4, 2.0, 2.5, skinR, 12 + (sgn > 0 ? 1 : 0));
    }

    // Brown leather tunic torso
    ell(0.5, 0, -0.5 + bn, 5.4, 5.8, 6.2, hoodR, 20);
    cyl(0.5, 0, -2.0 + bn, 0.8 + bn, 5.8, 5.6, ['e', 'f'], 21);

    // Arms + short wooden scout spear held diagonally forward!
    cap(0.5, -5.8, 2.5 + bn, 5.0, -7.8, 0.5 + bn, 1.9, 1.6, skinR, 25);
    cap(0.5, 5.8, 2.5 + bn, 5.2, 7.8, 0.5 + bn, 2.0, 1.7, skinR, 28);
    // Spear shaft + sharp steel spearhead
    cap(-6.0, 7.5, -3.5 + bn, 17.5, 5.5, 4.5 + bn, 1.0, 1.0, woodR, 30, { noInk: 1 });
    cap(17.5, 5.5, 4.5 + bn, 22.8, 4.8, 6.4 + bn, 1.9, 0.3, tipR, 32, { noInk: 1 });

    // Oversized goblin head, brown leather hood, and HUGE pointed green ears!
    const hx = 1.6, hz = 10.6 + bn;
    ell(hx, 0, hz, 5.4, 5.4, 5.0, skinR, 40);
    ell(hx - 1.4, 0, hz + 2.4, 5.4, 5.6, 3.6, hoodR, 42);
    for (const sgn of [-1, 1]) {
      cap(hx - 0.5, sgn * 4.8, hz + 0.6, hx - 4.5, sgn * 11.8, hz + 2.8 + ear, 2.0, 0.4, skinR, 45, { noInk: 1 });
    }
    // Cute goblin nose & fierce yellow eyes!
    ell(hx + 4.4, 0.8, hz - 0.5, 1.5, 1.3, 1.2, ['b', 'c', 'd'], 48, { noInk: 1 });
    dot3(hx + 3.4, 3.6, hz + 0.9, 'K', 1, 50, 1, 3.0);
    dot3(hx + 3.6, 3.7, hz + 1.0, 'y', 0, 51, 1, 3.4);
    dot3(hx + 4.8, -1.6, hz + 0.9, 'K', 1, 50, 1, 3.0);
    dot3(hx + 4.9, -1.5, hz + 1.0, 'y', 0, 51, 1, 3.4);

    flush(3.4, true);
    return canvas;
  };
})();
return goblinsentry_iso;
},
function(){
const goblinshaman_iso = (() => {
  // ゴブリン呪術師　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#1d1624",
    "Q": "#241436",
    "a": "#234d28",
    "b": "#3c8538",
    "c": "#68bd4d",
    "d": "#a8e36d",
    "e": "#3e1c5c",
    "f": "#6c2e9c",
    "g": "#a352e0",
    "h": "#8c8899",
    "i": "#ccc9d6",
    "W": "#fffdf5",
    "l": "#522d1a",
    "m": "#8f522e",
    "p": "#1e70e8",
    "q": "#62c8ff",
    "s": "#d4f8ff",
    "r": "#9e1b33",
    "u": "#e63c4c",
    "y": "#ffdd33"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const NN = N * N;
  const col = new Uint8Array(NN);
  const pid = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const noInk = new Uint8Array(NN);
  const pKeys = Object.keys(pal);
  const pMap = {};
  const pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i];
    pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K || 1;
  const CREASE = pMap.Q || INK;
  let S = 1, CX = (N >> 1), CY = (N >> 1) + 6;
  // Light: top (+Z) brightest, near side (+Y, viewer-left) well-lit, front (+X, viewer-right) crisp shadow
  const LX = -0.32, LY = 0.44, LZ = 0.84;

  function rampIdx(r) {
    const out = new Uint8Array(r.length);
    for (let i = 0; i < r.length; i++) out[i] = typeof r[i] === "number" ? r[i] : pMap[r[i]];
    return out;
  }
  function bayer(x, y) { return ((x & 1) * 2 + (y & 1) * 3) & 3; }
  function shade(ramp, nd, x, y, dith) {
    const len = ramp.length;
    if (len === 1) return ramp[0];
    let v = (nd + 0.56) * 0.72;
    if (dith) v += (bayer(x, y) - 1.5) * dith;
    const idx = v <= 0 ? 0 : v >= 1 ? len - 1 : (v * len) | 0;
    return ramp[idx];
  }
  function clear() {
    col.fill(0); pid.fill(0); zbf.fill(-1e9); noInk.fill(0); data.fill(0);
  }
  function put(x, y, t, c, part, nk) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x;
    if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c];
    if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk;
  }
  function projBounds(x0, y0, z0, x1, y1, z1, pad) {
    const p = pad === undefined ? 2 : pad;
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    const xs0 = x0, xs1 = x1, ys0 = y0, ys1 = y1, zs0 = z0, zs1 = z1;
    for (let a = 0; a < 2; a++) {
      const x = a ? xs1 : xs0;
      for (let b = 0; b < 2; b++) {
        const y = b ? ys1 : ys0;
        const sx = CX + (x - y) * S;
        const baseSy = CY + (x + y) * 0.5 * S;
        if (sx < mnX) mnX = sx; if (sx > mxX) mxX = sx;
        const sy0 = baseSy - zs0 * S, sy1 = baseSy - zs1 * S;
        if (sy0 < mnY) mnY = sy0; if (sy1 < mnY) mnY = sy1;
        if (sy0 > mxY) mxY = sy0; if (sy1 > mxY) mxY = sy1;
      }
    }
    return [
      Math.max(1, Math.floor(mnX - p)),
      Math.min(N - 2, Math.ceil(mxX + p)),
      Math.max(1, Math.floor(mnY - p)),
      Math.min(N - 2, Math.ceil(mxY + p))
    ];
  }
  function makeRot(rx, ry, rz) {
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    return [
      cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx,
      sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx,
      -sy, cy * sx, cy * cx
    ];
  }
  function box(mx, my, mz, hx, hy, hz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const bev = opt && opt.bevel;
    const rad = R ? Math.hypot(hx, hy, hz) : 0;
    const bb = R ? projBounds(mx - rad, my - rad, mz - rad, mx + rad, my + rad, mz + rad)
                 : projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    const invS = 1 / S;
    const ldx = R ? (R[0] + R[3] + R[6]) : 1;
    const ldy = R ? (R[1] + R[4] + R[7]) : 1;
    const ldz = R ? (R[2] + R[5] + R[8]) : 1;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        let ox = v + 0.5 * u - mx, oy = v - 0.5 * u - my, oz = -mz;
        if (R) {
          const lx = R[0] * ox + R[3] * oy + R[6] * oz;
          const ly = R[1] * ox + R[4] * oy + R[7] * oz;
          const lz = R[2] * ox + R[5] * oy + R[8] * oz;
          ox = lx; oy = ly; oz = lz;
        }
        let t0 = -1e9, t1 = 1e9, nx = 0, ny = 0, nz = 0, hit = 0;
        if (Math.abs(ldx) < 1e-6) { if (ox < -hx || ox > hx) continue; }
        else {
          let a = (-hx - ox) / ldx, b = (hx - ox) / ldx, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = sn; ny = 0; nz = 0; hit = sn > 0 ? 1 : 2; }
          if (t0 > t1) continue;
        }
        if (Math.abs(ldy) < 1e-6) { if (oy < -hy || oy > hy) continue; }
        else {
          let a = (-hy - oy) / ldy, b = (hy - oy) / ldy, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = sn; nz = 0; hit = sn > 0 ? 3 : 4; }
          if (t0 > t1) continue;
        }
        if (Math.abs(ldz) < 1e-6) { if (oz < -hz || oz > hz) continue; }
        else {
          let a = (-hz - oz) / ldz, b = (hz - oz) / ldz, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = 0; nz = sn; hit = sn > 0 ? 5 : 6; }
          if (t0 > t1) continue;
        }
        if (t1 <= zbf[row + px]) continue;
        const lx = ox + ldx * t1, ly = oy + ldy * t1, lz = oz + ldz * t1;
        let gnx = nx, gny = ny, gnz = nz;
        if (R) {
          gnx = R[0] * nx + R[1] * ny + R[2] * nz;
          gny = R[3] * nx + R[4] * ny + R[5] * nz;
          gnz = R[6] * nx + R[7] * ny + R[8] * nz;
        }
        const nd = gnx * LX + gny * LY + gnz * LZ;
        let c;
        if (fn) {
          c = fn(lx, ly, lz, nx, ny, nz, nd, hit, px, py);
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
        } else {
          c = shade(ramp, nd, px, py, dth);
          if (bev && ((hit === 5 && (lx > hx - 0.9 || ly > hy - 0.9)) || ((hit === 1 || hit === 3) && lz > hz - 0.85))) c = bev;
        }
        put(px, py, t1, c, part, nk);
      }
    }
  }
  function ell(mx, my, mz, rx, ry, rz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const mr = R ? Math.max(rx, ry, rz) : 0;
    const bb = R ? projBounds(mx - mr, my - mr, mz - mr, mx + mr, my + mr, mz + mr)
                 : projBounds(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz);
    const invx = 1 / (rx * rx), invy = 1 / (ry * ry), invz = 1 / (rz * rz);
    const ldx = R ? (R[0] + R[3] + R[6]) : 1;
    const ldy = R ? (R[1] + R[4] + R[7]) : 1;
    const ldz = R ? (R[2] + R[5] + R[8]) : 1;
    const A = ldx * ldx * invx + ldy * ldy * invy + ldz * ldz * invz;
    const invA = 1 / A;
    const invS = 1 / S;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        let ox = v + 0.5 * u - mx, oy = v - 0.5 * u - my, oz = -mz;
        if (R) {
          const tx = R[0] * ox + R[3] * oy + R[6] * oz;
          const ty = R[1] * ox + R[4] * oy + R[7] * oz;
          const tz = R[2] * ox + R[5] * oy + R[8] * oz;
          ox = tx; oy = ty; oz = tz;
        }
        const B = ox * ldx * invx + oy * ldy * invy + oz * ldz * invz;
        const C = ox * ox * invx + oy * oy * invy + oz * oz * invz - 1;
        const disc = B * B - A * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) * invA;
        if (t <= zbf[row + px]) continue;
        const lx = ox + ldx * t, ly = oy + ldy * t, lz = oz + ldz * t;
        let nx = lx * invx, ny = ly * invy, nz = lz * invz;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        let gnx = nx, gny = ny, gnz = nz;
        if (R) {
          gnx = R[0] * nx + R[1] * ny + R[2] * nz;
          gny = R[3] * nx + R[4] * ny + R[5] * nz;
          gnz = R[6] * nx + R[7] * ny + R[8] * nz;
        }
        const nd = gnx * LX + gny * LY + gnz * LZ;
        let c;
        if (fn) {
          c = fn(lx, ly, lz, gnx, gny, gnz, nd, px, py);
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
        } else {
          c = shade(ramp, nd, px, py, dth);
        }
        put(px, py, t, c, part, nk);
      }
    }
  }
  function cyl(mx, my, z0, z1, r0, r1, ramp, part, opt) {
    const h = z1 - z0;
    if (h <= 0.001) return;
    const rm = Math.max(r0, r1);
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const openTop = opt && opt.openTop;
    const hollow = (opt && opt.hollow) || 0;
    const bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1);
    const k = (r1 - r0) / h;
    const rb = r0 - k * z0;
    const A = 2 - k * k;
    const invA = Math.abs(A) > 1e-6 ? 1 / A : 0;
    const invS = 1 / S;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        const ox = v + 0.5 * u - mx, oy = v - 0.5 * u - my;
        if (!openTop && r1 > 0.01 && z1 > zbf[row + px]) {
          const cx1 = ox + z1, cy1 = oy + z1;
          const d2 = cx1 * cx1 + cy1 * cy1;
          if (d2 <= r1 * r1 && d2 >= hollow * hollow) {
            let c = fn ? fn(cx1, cy1, h, 0, 0, 1, LZ, 5, px, py) : undefined;
            if (c !== null) {
              if (c === undefined) c = shade(ramp, LZ, px, py, dth);
              put(px, py, z1, c, part, nk);
            }
          }
        }
        if (invA) {
          const B = ox + oy - rb * k;
          const C = ox * ox + oy * oy - rb * rb;
          const disc = B * B - A * C;
          if (disc >= 0) {
            const sq = Math.sqrt(disc);
            let ta = (-B + sq) * invA, tb = (-B - sq) * invA;
            if (tb > ta) { const w = ta; ta = tb; tb = w; }
            const lim = (openTop || hollow) ? 2 : 1;
            for (let j = 0; j < lim; j++) {
              const t = j ? tb : ta;
              if (t < z0 || t > z1 || t <= zbf[row + px]) continue;
              const lx = ox + t, ly = oy + t, lz = t - z0;
              const rad = r0 + k * lz;
              if (rad < 0) continue;
              let nx = lx, ny = ly, nz = -k * rad;
              const nl = Math.hypot(nx, ny, nz) || 1;
              nx /= nl; ny /= nl; nz /= nl;
              if (j) { nx = -nx; ny = -ny; nz = -nz; }
              const nd = nx * LX + ny * LY + nz * LZ;
              let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, j ? 2 : 1, px, py) : undefined;
              if (c === null) continue;
              if (c === undefined) c = shade(ramp, nd, px, py, dth);
              put(px, py, t, c, part, nk);
            }
          }
        }
      }
    }
  }
  function cap(x0, y0, z0, x1, y1, z1, r0, r1, ramp, part, opt) {
    const ux = x1 - x0, uy = y1 - y0, uz = z1 - z0;
    const len = Math.hypot(ux, uy, uz) || 1e-5;
    const rm = Math.max(r0, r1);
    const bb = projBounds(
      Math.min(x0, x1) - rm, Math.min(y0, y1) - rm, Math.min(z0, z1) - rm,
      Math.max(x0, x1) + rm, Math.max(y0, y1) + rm, Math.max(z0, z1) + rm
    );
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = (opt && opt.dith) || 0;
    const ax = ux / len, ay = uy / len, az = uz / len;
    const rX = Math.abs(az) < 0.9 ? 0 : 1, rZ = Math.abs(az) < 0.9 ? 1 : 0;
    let bx = ay * rZ, by = az * rX - ax * rZ, bz = -ay * rX;
    const bl = Math.hypot(bx, by, bz) || 1;
    bx /= bl; by /= bl; bz /= bl;
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    const db = bx + by + bz, dc = cx + cy + cz, da = ax + ay + az;
    const k = (r1 - r0) / len;
    const A = db * db + dc * dc - k * k * da * da;
    const invA = Math.abs(A) > 1e-6 ? 1 / A : 0;
    const invS = 1 / S;
    for (let py = bb[2]; py <= bb[3]; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = bb[0]; px <= bb[1]; px++) {
        const u = (px - CX) * invS;
        const rx = v + 0.5 * u, ry = v - 0.5 * u;
        for (let s = 0; s < 2; s++) {
          const sx = s ? x1 : x0, sy = s ? y1 : y0, sz = s ? z1 : z0, sr = s ? r1 : r0;
          if (sr < 0.05) continue;
          const ox = rx - sx, oy = ry - sy, oz = -sz;
          const B = ox + oy + oz;
          const C = ox * ox + oy * oy + oz * oz - sr * sr;
          const disc = B * B - 3 * C;
          if (disc < 0) continue;
          const t = (-B + Math.sqrt(disc)) * 0.33333333;
          if (t <= zbf[row + px]) continue;
          const lx = ox + t, ly = oy + t, lz = oz + t;
          const nx = lx / sr, ny = ly / sr, nz = lz / sr;
          const nd = nx * LX + ny * LY + nz * LZ;
          let c = fn ? fn(s ? len : 0, lx, ly, lz, nx, ny, nz, nd, px, py) : undefined;
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
          put(px, py, t, c, part, nk);
        }
        if (invA) {
          const ox0 = rx - x0, oy0 = ry - y0, oz0 = -z0;
          const ob = ox0 * bx + oy0 * by + oz0 * bz;
          const oc = ox0 * cx + oy0 * cy + oz0 * cz;
          const oa = ox0 * ax + oy0 * ay + oz0 * az;
          const rb = r0 + k * oa;
          const B = ob * db + oc * dc - rb * k * da;
          const C = ob * ob + oc * oc - rb * rb;
          const disc = B * B - A * C;
          if (disc >= 0) {
            const t = (-B + Math.sqrt(disc)) * invA;
            if (t > zbf[row + px]) {
              const h = oa + da * t;
              if (h >= 0 && h <= len) {
                const wb = ob + db * t, wc = oc + dc * t;
                const rad = r0 + k * h;
                let lnx = wb, lny = wc, lnz = -k * rad;
                const nl = Math.hypot(lnx, lny, lnz) || 1;
                lnx /= nl; lny /= nl; lnz /= nl;
                const nx = lnx * bx + lny * cx + lnz * ax;
                const ny = lnx * by + lny * cy + lnz * ay;
                const nz = lnx * bz + lny * cz + lnz * az;
                const nd = nx * LX + ny * LY + nz * LZ;
                let c = fn ? fn(h, wb, wc, h, nx, ny, nz, nd, px, py) : undefined;
                if (c !== null) {
                  if (c === undefined) c = shade(ramp, nd, px, py, dth);
                  put(px, py, t, c, part, nk);
                }
              }
            }
          }
        }
      }
    }
  }
  function tri(p0, p1, p2, ramp, part, opt) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    const dv = nx + ny + nz;
    if (Math.abs(dv) < 1e-5) return;
    if (dv < 0) {
      if (!(opt && opt.twoSided)) return;
      nx = -nx; ny = -ny; nz = -nz;
    }
    const nd = nx * LX + ny * LY + nz * LZ;
    const dth = (opt && opt.dith) || 0;
    const nk = opt && opt.noInk ? 1 : 0;
    const fn = opt && opt.fn;
    const s0x = CX + (p0[0] - p0[1]) * S, s0y = CY + (p0[0] + p0[1]) * 0.5 * S - p0[2] * S;
    const s1x = CX + (p1[0] - p1[1]) * S, s1y = CY + (p1[0] + p1[1]) * 0.5 * S - p1[2] * S;
    const s2x = CX + (p2[0] - p2[1]) * S, s2y = CY + (p2[0] + p2[1]) * 0.5 * S - p2[2] * S;
    const mnX = Math.max(1, Math.floor(Math.min(s0x, s1x, s2x)));
    const mxX = Math.min(N - 2, Math.ceil(Math.max(s0x, s1x, s2x)));
    const mnY = Math.max(1, Math.floor(Math.min(s0y, s1y, s2y)));
    const mxY = Math.min(N - 2, Math.ceil(Math.max(s0y, s1y, s2y)));
    const area = (s1x - s0x) * (s2y - s0y) - (s2x - s0x) * (s1y - s0y);
    if (Math.abs(area) < 0.01) return;
    const invA = 1 / area;
    const fz = nx * p0[0] + ny * p0[1] + nz * p0[2];
    const invD = 1 / (nx + ny + nz);
    const invS = 1 / S;
    for (let py = mnY; py <= mxY; py++) {
      const v = (py - CY) * invS;
      const row = py * N;
      for (let px = mnX; px <= mxX; px++) {
        const w1 = ((s1x - px) * (s2y - py) - (s2x - px) * (s1y - py)) * invA;
        const w2 = ((s2x - px) * (s0y - py) - (s0x - px) * (s2y - py)) * invA;
        const w3 = 1 - w1 - w2;
        if (w1 < -0.02 || w2 < -0.02 || w3 < -0.02) continue;
        const u = (px - CX) * invS;
        const rx = v + 0.5 * u, ry = v - 0.5 * u;
        const t = (fz - nx * rx - ny * ry) * invD;
        if (t <= zbf[row + px]) continue;
        let c = fn ? fn(rx + t, ry + t, t, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = shade(ramp, nd, px, py, dth);
        put(px, py, t, c, part, nk);
      }
    }
  }
  function quad(p0, p1, p2, p3, ramp, part, opt) {
    tri(p0, p1, p2, ramp, part, opt);
    tri(p0, p2, p3, ramp, part, opt);
  }
  function dot3(x, y, z, c, r, part, nk, dz) {
    const sx = Math.round(CX + (x - y) * S);
    const sy = Math.round(CY + (x + y) * 0.5 * S - z * S);
    const t = z + (dz === undefined ? 0.5 : dz);
    const rr = r || 0;
    const pr = part || 200;
    const n = nk === undefined ? 1 : nk;
    if (rr <= 0) put(sx, sy, t, c, pr, n);
    else {
      for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= rr * rr + 0.25) put(sx + dx, sy + dy, t, c, pr, n);
      }
    }
  }
  function sdot(px, py, c, r) {
    const xi = Math.round(px), yi = Math.round(py), rr = r || 0;
    if (rr <= 0) {
      if (xi >= 1 && xi < N - 1 && yi >= 1 && yi < N - 1) {
        const i = yi * N + xi;
        col[i] = typeof c === "number" ? c : pMap[c];
        noInk[i] = 1; zbf[i] = 1e6;
      }
    } else {
      for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= rr) sdot(xi + dx, yi + dy, c, 0);
      }
    }
  }
  function poly(pts, ramp, part, opt) {
    for (let i = 1; i < pts.length - 1; i++) tri(pts[0], pts[i], pts[i + 1], ramp, part, opt);
  }
  function flush(creaseGap, useCrease) {
    const cg = creaseGap === undefined ? 3.8 : creaseGap;
    const uc = useCrease === undefined ? true : useCrease;
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x;
        const c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) ||
              (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) {
            data[i] = pal32[INK];
          }
        } else {
          let dc = c;
          if (uc && !noInk[i] && pid[i] > 0) {
            const z0 = zbf[i], p0 = pid[i];
            if ((x < N - 1 && col[i + 1] && pid[i + 1] && pid[i + 1] !== p0 && !noInk[i + 1] && zbf[i + 1] - z0 > cg) ||
                (x > 0 && col[i - 1] && pid[i - 1] && pid[i - 1] !== p0 && !noInk[i - 1] && zbf[i - 1] - z0 > cg) ||
                (y < N - 1 && col[i + N] && pid[i + N] && pid[i + N] !== p0 && !noInk[i + N] && zbf[i + N] - z0 > cg) ||
                (y > 0 && col[i - N] && pid[i - N] && pid[i - N] !== p0 && !noInk[i - N] && zbf[i - N] - z0 > cg)) {
              dc = CREASE;
            }
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  S = 1.2;
  CX = 40;
  CY = 51;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const sw = Math.sin(ph);
    const orbPulse = 1 + Math.sin(ph * 2) * 0.22;
    const skinR = ['a', 'b', 'c', 'd'];
    const purpR = ['e', 'f', 'g'];
    const boneR = ['h', 'i', 'W'];
    const woodR = ['l', 'm'];
    const redR = ['r', 'u'];

    // Feet & legs
    for (const sgn of [-1, 1]) {
      const lx = sgn > 0 ? -1.5 : 2.0, ly = sgn * 3.8;
      ell(lx + 1.4, ly, -16.5, 2.8, 2.1, 1.7, skinR, 10 + (sgn > 0 ? 1 : 0));
      cap(lx, ly, -15.5, lx, ly, -7.0, 1.9, 2.4, skinR, 12 + (sgn > 0 ? 1 : 0));
    }

    // Purple shaman skirt & torso
    cyl(0, 0, -9.0, 0.5, 6.8, 5.2, purpR, 18);
    ell(0.5, 0, 2.8, 4.8, 5.4, 5.4, skinR, 22);
    // Bone necklace bead strip
    cyl(0.5, 0, 5.8, 7.6, 4.8, 4.4, boneR, 24);

    // Far arm (-Y) + wooden skull staff with glowing blue magic orb!
    const stUp = sw * 1.4;
    cap(0.5, -5.8, 4.5, 6.0, -7.8, 3.0 + stUp, 1.9, 1.5, skinR, 30);
    cap(7.8, -8.2, -16.5 + stUp, 8.6, -8.2, 16.5 + stUp, 1.3, 1.1, woodR, 32, { noInk: 1 });
    ell(8.6, -8.2, 18.2 + stUp, 3.0, 2.8, 3.0, boneR, 34, { noInk: 1 });
    ell(8.6, -8.2, 23.0 + stUp, 2.8 * orbPulse, 2.8 * orbPulse, 2.8 * orbPulse, ['p', 'q', 's', 'W'], 36, { noInk: 1 });

    // Near arm (+Y)
    cap(0.5, 5.8, 4.5, 3.8, 8.2, 0.0 - stUp * 0.4, 2.0, 1.6, skinR, 38);

    // Goblin head + purple bone-adorned cowl + red feather crest!
    const hx = 1.4, hz = 12.6;
    ell(hx, 0, hz, 5.2, 5.2, 4.8, skinR, 40);
    ell(hx - 1.2, 0, hz + 2.6, 5.4, 5.5, 3.8, purpR, 42);
    // Skull ornament & swaying red feathers on hood crown!
    ell(hx + 1.8, 1.2, hz + 5.8, 2.2, 2.2, 2.0, boneR, 44, { noInk: 1 });
    cap(hx - 1.0, 1.5, hz + 5.5, hx - 5.2, 3.5 + sw * 1.4, hz + 12.2, 1.8, 0.4, redR, 45, { noInk: 1 });
    cap(hx - 1.8, -1.0, hz + 5.2, hx - 6.0, -2.5 + sw * 1.4, hz + 10.6, 1.5, 0.4, purpR, 45, { noInk: 1 });
    for (const sgn of [-1, 1]) {
      cap(hx - 0.5, sgn * 4.8, hz + 0.6, hx - 4.2, sgn * 11.2, hz + 2.6, 1.9, 0.4, skinR, 46, { noInk: 1 });
    }
    ell(hx + 4.2, 0.8, hz - 0.5, 1.4, 1.2, 1.2, ['b', 'c', 'd'], 48, { noInk: 1 });
    dot3(hx + 3.4, 3.5, hz + 0.9, 'K', 1, 50, 1, 3.0);
    dot3(hx + 3.6, 3.6, hz + 1.0, 'y', 0, 51, 1, 3.4);
    dot3(hx + 4.8, -1.5, hz + 0.9, 'K', 1, 50, 1, 3.0);
    dot3(hx + 4.9, -1.4, hz + 1.0, 'y', 0, 51, 1, 3.4);

    flush(3.4, true);
    return canvas;
  };
})();
return goblinshaman_iso;
}
]);
