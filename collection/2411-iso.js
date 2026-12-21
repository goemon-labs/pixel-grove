window.pixelBatch("2411-iso",[
function(){
const dullahan_iso = (() => {
  // デュラハン　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#12101f",
    "Q": "#0d0c18",
    "a": "#232436",
    "b": "#3c3e59",
    "c": "#5e6287",
    "d": "#8f96bd",
    "e": "#1f4978",
    "f": "#3074a8",
    "g": "#5aa4cf",
    "h": "#1855c9",
    "i": "#3ea6ff",
    "j": "#9beeff",
    "W": "#ffffff",
    "s": "#141f38"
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
  CX = 41;
  CY = 49;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const br = Math.sin(ph);
    const lift = br * 1.1;
    const armR = ['a', 'b', 'c', 'd'];
    const trimR = ['e', 'f', 'g'];
    const flameR = ['h', 'i', 'j', 'W'];

    // Armored greaves & sabatons
    for (const sgn of [-1, 1]) {
      const lx = sgn > 0 ? -1.5 : 2.5, ly = sgn * 5.0;
      box(lx + 1.4, ly, -17.5, 4.0, 2.7, 2.2, armR, 10 + (sgn > 0 ? 1 : 0));
      cap(lx, ly, -15, lx, ly, -3.5, 3.2, 3.6, armR, 12 + (sgn > 0 ? 1 : 0));
      ell(lx + 1.8, ly, -9.5, 2.2, 2.5, 2.5, trimR, 14 + (sgn > 0 ? 1 : 0));
    }

    // Blue-trimmed waist tassets + torso armor
    cyl(0, 0, -3.5, 2.5, 7.2, 6.2, trimR, 20);
    ell(0.5, 0, 8.8 + lift, 6.8, 8.5, 7.8, armR, 25, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (lx > 4.6 && Math.abs(ly) < 2.2 && lz > -1.0 && lz < 4.5) return shade(trimR, nd + 0.3, px, py);
        return shade(armR, nd, px, py);
      }
    });
    // Neck collar ring (hollow dark opening!)
    cyl(0.5, 0, 14.5 + lift, 17.5 + lift, 5.2, 5.6, armR, 26, { openTop: true });
    cyl(0.5, 0, 15.8 + lift, 17.6 + lift, 4.2, 4.4, ['s'], 27);

    // Ghostly roaring cyan flame erupting from headless neck!
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 + ph * 0.5;
      const wv = Math.sin(ph * 2 + k * 1.4) * 1.4;
      const fx = 0.5 + Math.cos(a) * 1.8 + wv * 0.5;
      const fy = Math.sin(a) * 1.8;
      const h = (k === 0 ? 12.0 : 8.5 + (k % 2) * 2.5) + Math.sin(ph * 3 + k) * 1.8;
      cap(fx, fy, 16.5 + lift, fx * 0.6 + wv, fy * 0.7, 16.5 + lift + h, 2.3 - (k === 0 ? 0 : 0.4), 0.3, flameR, 30, { noInk: 1 });
    }
    ell(0.5, 0, 18.8 + lift, 3.2, 3.2, 3.0, ['i', 'j', 'W'], 31, { noInk: 1 });

    // Layered pauldrons
    for (const sgn of [-1, 1]) {
      ell(0.5, sgn * 10.2, 12.8 + lift, 5.0, 4.8, 4.2, armR, 35 + (sgn > 0 ? 1 : 0));
    }
    // Far arm (-Y) hanging ready
    cap(0.5, -10.5, 10.5 + lift, 3.2, -12.0, 2.2 + lift, 3.0, 2.6, armR, 40);
    ell(3.8, -11.8, 0.5 + lift, 2.8, 2.6, 2.6, trimR, 41);

    // Near arm (+Y) cradling glowing helmet-head!
    cap(0.5, 10.5, 10.8 + lift, 3.5, 12.8, 4.2 + lift, 3.1, 2.7, armR, 45);
    cap(3.5, 12.8, 4.2 + lift, 8.8, 10.0, 5.8 + lift, 2.7, 2.5, armR, 46);

    // Cradled ghostly steel helmet-head on hip/arm (+X, +Y)!
    const hx = 9.0, hy = 8.4, hz = 8.8 + lift + br * 0.5;
    ell(hx, hy, hz, 4.6, 4.6, 5.0, trimR, 50);
    // Helmet crest
    cap(hx - 1.5, hy, hz + 4.4, hx + 2.0, hy, hz + 6.2, 1.5, 0.6, ['i', 'j'], 51, { noInk: 1 });
    // Visor slit & glowing blue eyes
    box(hx + 3.6, hy, hz - 0.5, 1.4, 3.2, 1.4, ['s'], 52, { noInk: 1 });
    const glow = Math.sin(ph * 2) > -0.3 ? 'W' : 'j';
    dot3(hx + 4.7, hy + 1.6, hz - 0.3, 'i', 1, 55, 1, 3.0);
    dot3(hx + 4.8, hy + 1.7, hz - 0.2, glow, 0, 56, 1, 3.4);
    dot3(hx + 4.8, hy - 1.2, hz - 0.3, 'i', 0, 55, 1, 3.0);
    dot3(hx + 4.9, hy - 1.1, hz - 0.2, glow, 0, 56, 1, 3.4);

    flush(3.5, true);
    return canvas;
  };
})();
return dullahan_iso;
},
function(){
const harpy_iso = (() => {
  // ハーピー　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#251728",
    "Q": "#381e1c",
    "a": "#4e2a1e",
    "b": "#7d462e",
    "c": "#b56e40",
    "d": "#e3a261",
    "s": "#8c5136",
    "u": "#c67d54",
    "v": "#efb182",
    "w": "#ffe0ba",
    "g": "#9e681c",
    "h": "#dfa52e",
    "i": "#ffe066",
    "j": "#fff8ad",
    "r": "#82182b",
    "m": "#cc2d43",
    "n": "#ff6f78",
    "E": "#232136",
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

  S = 0.96;
  CX = 41;
  CY = 48;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const flp = Math.sin(ph);
    const hover = Math.sin(ph) * 2.2;
    const featherR = ['a', 'b', 'c', 'd'];
    const skinR = ['s', 'u', 'v', 'w'];
    const hairR = ['g', 'h', 'i', 'j'];
    const redR = ['r', 'm', 'n'];

    // Dangling bird legs & golden talons (lag behind wing beat)
    const legLag = Math.sin(ph - 0.6) * 2.2;
    for (const sgn of [-1, 1]) {
      const ly = sgn * 3.8;
      cap(-1.5, ly, -4 + hover, -3.5 + legLag * 0.4, ly, -11.5 + hover, 2.5, 2.0, featherR, 10 + (sgn > 0 ? 1 : 0));
      cap(-3.5 + legLag * 0.4, ly, -11.5 + hover, -2.5 + legLag * 0.7, ly, -16.8 + hover, 1.3, 1.1, hairR, 12 + (sgn > 0 ? 1 : 0));
      // Three spread bird claws
      cap(-2.5 + legLag * 0.7, ly, -16.8 + hover, 1.2 + legLag * 0.7, ly + sgn * 0.8, -19.2 + hover, 0.9, 0.4, hairR, 14, { noInk: 1 });
      cap(-2.5 + legLag * 0.7, ly, -16.8 + hover, -0.2 + legLag * 0.7, ly + sgn * 2.4, -19.0 + hover, 0.8, 0.4, hairR, 14, { noInk: 1 });
      cap(-2.5 + legLag * 0.7, ly, -16.8 + hover, -4.8 + legLag * 0.7, ly, -18.8 + hover, 0.8, 0.4, hairR, 14, { noInk: 1 });
    }

    // Feathered tail fan behind
    quad([-4, -3.5, -2 + hover], [-4, 3.5, -2 + hover], [-15, 7.2, -9 + hover + legLag], [-15, -7.2, -9 + hover + legLag], featherR, 20, { twoSided: true });

    // Slim feathered lower body + peach human torso
    ell(0, 0, 2.5 + hover, 4.4, 5.2, 6.2, featherR, 25);
    ell(0.6, 0, 8.2 + hover, 4.0, 4.8, 5.0, skinR, 30);
    cyl(0.6, 0, 6.5 + hover, 9.6 + hover, 4.6, 4.6, featherR, 31);

    // Big flapping brown wing-arms fanning wide!
    for (const sgn of [-1, 1]) {
      const pidW = sgn < 0 ? 35 : 40;
      const spread = 18.0;
      const tipZ = 18.5 + flp * 7.5 + hover;
      const p0 = [0.5, sgn * 4.6, 10.5 + hover];
      const p1 = [-1.5, sgn * 12.5, tipZ * 0.65 + 4.5];
      const p2 = [-3.0, sgn * spread, tipZ + 1.5];
      const p3 = [-9.5, sgn * (spread - 2.0), tipZ - 7.5];
      const p4 = [-4.0, sgn * 8.0, 5.0 + hover + flp * 2.0];
      poly([p0, p1, p2, p3, p4], featherR, pidW, { twoSided: true });
      cap(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], 2.2, 1.8, featherR, pidW);
      cap(p1[0], p1[1], p1[2], p2[0], p2[1], p2[2], 1.8, 1.2, featherR, pidW);
      for (let f = 0; f < 4; f++) {
        const q = f / 3;
        const bx = p2[0] * (1 - q) + p4[0] * q;
        const by = p2[1] * (1 - q) + p4[1] * q;
        const bz = p2[2] * (1 - q) + p4[2] * q;
        cap(bx, by, bz, bx - 3.6, by + sgn * 1.4, bz - 2.6 + q, 1.8, 0.6, ['a', 'b', 'c'], pidW + 1, { noInk: 1 });
      }
    }

    // Golden short hair, red feather hairpin crest, and cute human head
    const hx = 1.2, hz = 16.5 + hover;
    ell(hx, 0, hz, 4.8, 4.6, 4.8, skinR, 50);
    ell(hx - 1.2, 0, hz + 2.6, 4.8, 5.0, 3.6, hairR, 51);
    cap(hx - 2.5, 0, hz + 1.5, hx - 6.0, legLag * 0.6, hz - 1.8, 3.6, 1.8, hairR, 52);
    // Vivid red feather ornament!
    cap(hx - 0.5, 3.8, hz + 3.8, hx - 4.2, 6.2, hz + 9.2 + legLag * 0.4, 1.9, 0.5, redR, 53, { noInk: 1 });
    cap(hx - 1.8, 3.6, hz + 3.5, hx - 6.4, 5.4, hz + 6.8 + legLag * 0.4, 1.5, 0.4, redR, 53, { noInk: 1 });
    // Eyes & tiny smile
    dot3(hx + 3.1, 3.4, hz + 0.3, 'E', 1, 55, 1, 3.0);
    dot3(hx + 3.3, 3.6, hz + 0.6, 'W', 0, 56, 1, 3.4);
    dot3(hx + 4.4, -1.4, hz + 0.3, 'E', 1, 55, 1, 3.0);
    dot3(hx + 4.5, -1.3, hz + 0.6, 'W', 0, 56, 1, 3.4);
    dot3(hx + 4.6, 1.2, hz - 1.8, 'b', 0, 57, 1, 3.0);

    flush(3.5, true);
    return canvas;
  };
})();
return harpy_iso;
},
function(){
const cyclops_iso = (() => {
  // サイクロプス　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#231b26",
    "Q": "#21191d",
    "a": "#4d3f3c",
    "b": "#736158",
    "c": "#9c8678",
    "d": "#c9b4a2",
    "e": "#40251c",
    "f": "#6e3f28",
    "g": "#9e623d",
    "y": "#9e7314",
    "z": "#ebb926",
    "u": "#fff06b",
    "W": "#fffef5",
    "l": "#8c5722",
    "m": "#c9883a"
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

  S = 1.18;
  CX = 41;
  CY = 48;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const br = Math.sin(ph);
    const lift = br * 1.4;
    const blink = t >= 30 && t < 35;
    const skinR = ['a', 'b', 'c', 'd'];
    const loinR = ['e', 'f', 'g'];

    // Thick pillar legs
    for (const sgn of [-1, 1]) {
      const lx = sgn > 0 ? -2.0 : 3.0, ly = sgn * 5.8;
      ell(lx + 1.5, ly, -18.5, 4.4, 3.4, 2.2, ['a', 'b', 'c'], 10 + (sgn > 0 ? 1 : 0));
      cap(lx, ly, -17.5, lx, ly, -6.5, 3.8, 4.8, skinR, 12 + (sgn > 0 ? 1 : 0));
      ell(lx, ly * 0.8, -3.5, 5.2, 5.0, 4.8, skinR, 14 + (sgn > 0 ? 1 : 0));
    }

    // Leather loincloth + brass belt buckle
    ell(0, 0, -2.0, 8.6, 9.8, 5.2, loinR, 20);
    cyl(0, 0, -0.5, 3.2, 9.2, 9.5, loinR, 22, {
      fn: (lx, ly, lz, nx, ny, nz, nd, hf, px, py) => {
        if (lx > 6.8 && Math.abs(ly - 1.2) < 2.6) return shade(['l', 'm', 'u'], nd + 0.4, px, py);
        return shade(loinR, nd, px, py);
      }
    });

    // Huge barrel torso & hunched shoulders
    ell(0.5, 0, 9.8 + lift, 9.4, 11.8, 10.6 + br * 0.7, skinR, 30);
    ell(-1.0, 0, 17.0 + lift, 7.2, 9.6, 6.2, skinR, 31);

    // Massive thick arms hanging down
    const armSw = br * 1.4;
    for (const sgn of [-1, 1]) {
      const ay = sgn * 12.6;
      ell(0.5, ay, 13.8 + lift, 5.4, 5.0, 5.0, skinR, 35 + (sgn > 0 ? 1 : 0));
      cap(0.5, ay + sgn * 1.4, 12.2 + lift, 2.5, ay + sgn * 2.8, 2.8 + armSw * 0.5, 4.2, 3.9, skinR, 37 + (sgn > 0 ? 1 : 0));
      cap(2.5, ay + sgn * 2.8, 2.8 + armSw * 0.5, 6.2, ay + sgn * 1.2, -5.0 + armSw, 3.9, 3.8, skinR, 39 + (sgn > 0 ? 1 : 0));
      ell(6.8, ay + sgn * 0.8, -6.2 + armSw, 4.2, 4.0, 3.8, ['a', 'b', 'c'], 41 + (sgn > 0 ? 1 : 0));
    }

    // Thick head with ONE HUGE glowing yellow eye in center!
    const hx = 4.2, hz = 21.8 + lift;
    ell(hx, 0, hz, 6.4, 6.2, 6.2, skinR, 50);
    // Heavy brow ridge
    cap(hx + 3.0, -3.5, hz + 3.4, hx + 3.6, 3.8, hz + 3.4, 1.7, 1.7, ['a', 'b', 'c'], 51, { noInk: 1 });
    // Center eye!
    const ex = hx + 5.7, ey = 1.2, ez = hz + 0.5;
    if (blink) {
      for (let d = -2; d <= 2; d++) dot3(ex, ey + d * 0.9, ez, 'K', 0, 55, 1, 3.8);
    } else {
      dot3(ex, ey, ez, 'K', 3, 54, 1, 3.3);
      dot3(ex, ey, ez, 'z', 2, 55, 1, 3.7);
      dot3(ex + 0.3, ey + 0.3, ez, 'K', 1, 56, 1, 4.1);
      dot3(ex + 0.4, ey + 0.5, ez + 0.6, 'W', 0, 57, 1, 4.4);
    }
    // Grumpy mouth line
    for (let d = -1; d <= 1; d++) dot3(hx + 5.8, 0.8 + d * 1.1, hz - 3.2, 'K', 0, 58, 1, 2.9);

    flush(3.6, true);
    return canvas;
  };
})();
return cyclops_iso;
},
function(){
const troll_iso = (() => {
  // トロール　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#1d211d",
    "Q": "#1a2618",
    "a": "#354a2e",
    "b": "#52703f",
    "c": "#789e52",
    "d": "#a8cc78",
    "e": "#453528",
    "f": "#6b533b",
    "g": "#967653",
    "h": "#9e9890",
    "i": "#dbd6cc",
    "W": "#fffcf5",
    "y": "#ffdf3b"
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
  CX = 38;
  CY = 43;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const br = Math.sin(ph);
    const drop = br * 1.8;
    const armSw = Math.sin(ph - 0.5) * 3.0;
    const mossR = ['a', 'b', 'c', 'd'];
    const loinR = ['e', 'f', 'g'];
    const tuskR = ['h', 'i', 'W'];

    // Thick hunched legs
    for (const sgn of [-1, 1]) {
      const lx = sgn > 0 ? -3.0 : 1.0, ly = sgn * 5.6;
      ell(lx + 1.5, ly, -18.0, 4.2, 3.4, 2.2, ['a', 'b'], 10 + (sgn > 0 ? 1 : 0));
      cap(lx, ly, -16.8, lx - 0.5, ly, -6.5, 3.4, 4.4, mossR, 12 + (sgn > 0 ? 1 : 0));
    }
    // Ragged loincloth
    ell(-1.0, 0, -2.5, 8.2, 9.4, 5.2, loinR, 20);
    cyl(-1.0, 0, -1.0, 2.8, 8.6, 8.8, loinR, 21);

    // Big moss-green hunched back & pot belly
    ell(-1.5, 0, 7.5 + drop * 0.5, 9.2, 10.2, 9.0, mossR, 30);
    ell(-3.0, 0, 14.5 + drop * 0.8, 8.2, 10.4, 7.4, mossR, 31);

    // Very long dangling ape-like troll arms swinging forward/back!
    for (const sgn of [-1, 1]) {
      const ay = sgn * 11.4;
      const sx = sgn > 0 ? armSw : -armSw;
      ell(0.0, ay, 12.2 + drop, 4.8, 4.4, 4.6, mossR, 35 + (sgn > 0 ? 1 : 0));
      cap(0.0, ay + sgn * 1.2, 10.8 + drop, 3.0 + sx * 0.5, ay + sgn * 2.0, -1.0 + drop * 0.5, 3.6, 3.4, mossR, 37 + (sgn > 0 ? 1 : 0));
      cap(3.0 + sx * 0.5, ay + sgn * 2.0, -1.0 + drop * 0.5, 7.2 + sx, ay + sgn * 1.2, -11.5, 3.4, 3.8, mossR, 39 + (sgn > 0 ? 1 : 0));
      ell(7.8 + sx, ay + sgn * 0.8, -12.6, 4.0, 3.8, 3.6, ['a', 'b', 'c'], 41 + (sgn > 0 ? 1 : 0));
    }

    // Forward-jutting lumpy troll head & huge lower tusks!
    const hx = 6.2, hz = 16.5 + drop;
    ell(hx, 0, hz, 6.2, 5.8, 5.6, mossR, 50);
    // Big nose
    ell(hx + 5.6, 0.4, hz - 0.6, 2.5, 2.4, 2.0, ['b', 'c', 'd'], 51, { noInk: 1 });
    // Heavy underbite jaw + 2 white protruding lower tusks
    ell(hx + 4.0, 0.2, hz - 3.6, 3.8, 4.2, 2.2, ['a', 'b', 'c'], 52);
    cap(hx + 6.4, 2.6, hz - 3.2, hx + 8.0, 3.0, hz + 0.6, 1.1, 0.3, tuskR, 53, { noInk: 1 });
    cap(hx + 6.6, -1.8, hz - 3.2, hx + 8.2, -2.0, hz + 0.6, 1.1, 0.3, tuskR, 53, { noInk: 1 });
    // Small sharp yellow eyes under heavy brow
    dot3(hx + 4.4, 3.4, hz + 1.4, 'K', 1, 55, 1, 2.8);
    dot3(hx + 4.6, 3.5, hz + 1.5, 'y', 0, 56, 1, 3.2);
    dot3(hx + 5.4, -1.6, hz + 1.4, 'K', 1, 55, 1, 2.8);
    dot3(hx + 5.5, -1.5, hz + 1.5, 'y', 0, 56, 1, 3.2);

    flush(3.6, true);
    return canvas;
  };
})();
return troll_iso;
},
function(){
const imp_iso = (() => {
  // インプ　12fps・36コマ
  const N = 80;
  const pal = {
    "K": "#1d1221",
    "Q": "#2b0d1b",
    "a": "#6e1628",
    "b": "#b02438",
    "c": "#e6424a",
    "d": "#ff8c78",
    "e": "#231c30",
    "f": "#3d3152",
    "g": "#645282",
    "h": "#9e8b76",
    "i": "#e0d3bc",
    "W": "#fffdf2",
    "y": "#ffd933"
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
    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    const bob = Math.sin(ph) * 2.6;
    const flap = Math.sin(ph * 2.0);
    const redR = ['a', 'b', 'c', 'd'];
    const wingR = ['e', 'f', 'g'];
    const hornR = ['h', 'i', 'W'];

    // Pointed arrow-tip demon tail bobbing behind!
    const tBounce = Math.sin(ph * 2 + 1.0) * 3.2;
    cap(-3.5, 0, -3 + bob, -11.5, 2.5 + tBounce * 0.4, -5.5 + bob, 1.8, 1.3, redR, 10);
    cap(-11.5, 2.5 + tBounce * 0.4, -5.5 + bob, -18.0, 5.0 + tBounce, 2.5 + bob + tBounce * 0.6, 1.3, 1.0, redR, 10);
    // Spade arrowhead tip clearly visible
    const tx = -18.8, ty = 5.4 + tBounce, tz = 3.5 + bob + tBounce * 0.6;
    tri([tx - 3.6, ty + 0.5, tz + 3.2], [tx + 1.6, ty + 2.8, tz + 0.4], [tx + 1.6, ty - 2.6, tz - 0.8], redR, 12, { twoSided: true });

    // Little bent floating legs
    for (const sgn of [-1, 1]) {
      cap(0.5, sgn * 3.0, -4 + bob, 2.0, sgn * 3.6, -10.5 + bob, 2.2, 1.6, redR, 15 + (sgn > 0 ? 1 : 0));
      cap(2.0, sgn * 3.6, -10.5 + bob, 0.2, sgn * 3.4, -14.8 + bob, 1.5, 1.0, ['a', 'b'], 17 + (sgn > 0 ? 1 : 0));
    }

    // Bat wings flapping rapidly!
    for (const sgn of [-1, 1]) {
      const pidW = sgn < 0 ? 20 : 25;
      const tipZ = 16.5 + flap * 6.5 + bob;
      const p0 = [-1.5, sgn * 4.5, 7.0 + bob];
      const p1 = [-4.0, sgn * 10.5, tipZ];
      const p2 = [-12.0, sgn * 16.5, tipZ + 2.0];
      const p3 = [-14.0, sgn * 14.0, tipZ - 8.0];
      const p4 = [-7.0, sgn * 8.0, 2.0 + bob + flap * 2.0];
      poly([p0, p1, p2, p3, p4], wingR, pidW, { twoSided: true });
      cap(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], 1.6, 1.3, wingR, pidW);
      cap(p1[0], p1[1], p1[2], p2[0], p2[1], p2[2], 1.3, 0.8, wingR, pidW);
    }

    // Chubby crimson imp torso & mischievous arms
    ell(0.5, 0, 2.0 + bob, 5.2, 5.6, 6.2, redR, 30);
    cap(0.5, -5.8, 5.0 + bob, 4.5, -8.5, 1.8 + bob + flap, 2.0, 1.6, redR, 32);
    cap(0.5, 5.8, 5.0 + bob, 4.8, 8.8, 2.8 + bob - flap, 2.0, 1.6, redR, 33);

    // Oversized cute mischievous imp head!
    const hx = 1.5, hz = 12.2 + bob;
    ell(hx, 0, hz, 6.0, 6.2, 5.8, redR, 40);
    // Pointed demon ears
    for (const sgn of [-1, 1]) {
      cap(hx - 1.5, sgn * 5.2, hz + 1.0, hx - 4.5, sgn * 9.8, hz + 2.8, 1.8, 0.4, redR, 42, { noInk: 1 });
      // Curved cream horns
      cap(hx - 0.5, sgn * 3.4, hz + 4.4, hx - 2.2, sgn * 5.8, hz + 9.2, 1.8, 0.4, hornR, 44, { noInk: 1 });
    }
    // Glowing yellow imp eyes + cheeky grin!
    dot3(hx + 3.8, 3.8, hz + 0.5, 'K', 2, 46, 1, 2.8);
    dot3(hx + 4.0, 3.9, hz + 0.6, 'y', 1, 47, 1, 3.2);
    dot3(hx + 4.1, 4.0, hz + 0.8, 'W', 0, 48, 1, 3.6);
    dot3(hx + 5.2, -1.6, hz + 0.5, 'K', 2, 46, 1, 2.8);
    dot3(hx + 5.3, -1.5, hz + 0.6, 'y', 1, 47, 1, 3.2);
    dot3(hx + 5.2, 1.2, hz - 2.2, 'K', 0, 49, 1, 3.1);
    dot3(hx + 5.0, 2.2, hz - 2.0, 'K', 0, 49, 1, 3.1);
    dot3(hx + 5.5, 0.4, hz - 2.0, 'K', 0, 49, 1, 3.1);

    flush(3.4, true);
    return canvas;
  };
})();
return imp_iso;
},
function(){
const kobold_iso = (() => {
  // コボルト　12fps・36コマ
  const N = 80;
  const pal = {
    "K": "#251728",
    "Q": "#3a1b19",
    "a": "#52231a",
    "b": "#873d29",
    "c": "#c4633b",
    "d": "#eda06b",
    "e": "#8c6042",
    "f": "#cc9e76",
    "g": "#f7dec2",
    "h": "#38221b",
    "i": "#663c28",
    "j": "#99603f",
    "l": "#dfb038",
    "m": "#fff08a",
    "y": "#ffd24c",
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

  S = 1.22;
  CX = 41;
  CY = 49;
  return function(frame = 0) {
    clear();
    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    const bn = Math.abs(Math.sin(ph)) * 2.2;
    const wag = Math.sin(ph * 2) * 4.5;
    const earTwitch = t >= 12 && t < 18 ? 1.8 : 0;
    const furR = ['a', 'b', 'c', 'd'];
    const creamR = ['e', 'f', 'g'];
    const leatherR = ['h', 'i', 'j'];

    // Wagging bushy dog tail
    cap(-5.0, 0, -2.5 + bn * 0.5, -12.0, wag * 0.5, -0.5 + bn * 0.5, 2.8, 3.0, furR, 10);
    cap(-12.0, wag * 0.5, -0.5 + bn * 0.5, -17.0, wag, 4.5 + bn * 0.5, 2.8, 1.4, creamR, 10);

    // Agile crouched dog legs
    for (const sgn of [-1, 1]) {
      const ly = sgn * 4.4, fx = sgn > 0 ? -1.5 : 2.5;
      cap(fx, ly, -15.5, fx + 2.5, ly, -14.2, 2.4, 1.9, furR, 12 + (sgn > 0 ? 1 : 0));
      cap(fx, ly, -14.2, fx - 2.0, ly, -7.0 + bn * 0.5, 2.1, 2.6, furR, 12 + (sgn > 0 ? 1 : 0));
      cap(fx - 2.0, ly, -7.0 + bn * 0.5, fx, ly * 0.85, -1.0 + bn, 2.8, 3.4, furR, 12 + (sgn > 0 ? 1 : 0));
    }

    // Leather waist belt & pouch
    ell(0, 0, -1.0 + bn, 5.8, 6.2, 4.4, leatherR, 20);
    box(1.5, 5.8, -2.0 + bn, 2.4, 1.8, 2.6, leatherR, 21);
    dot3(1.6, 7.6, -1.5 + bn, 'l', 0, 22, 1, 2.4);

    // Leaned torso with cream chest
    ell(1.5, 0, 5.5 + bn, 5.8, 6.2, 6.2, furR, 30, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (lx > 2.6 && Math.abs(ly) < 3.6) return shade(creamR, nd + 0.15, px, py);
        return shade(furR, nd, px, py);
      }
    });

    // Agile bent arms
    cap(1.5, -6.2, 7.8 + bn, 5.5, -7.8, 2.5 + bn, 2.3, 1.9, furR, 35);
    ell(6.2, -7.6, 1.5 + bn, 2.2, 2.0, 2.0, creamR, 36);
    cap(1.5, 6.2, 7.8 + bn, 4.5, 8.2, 2.0 + bn, 2.4, 2.0, furR, 37);
    ell(5.5, 8.0, 1.2 + bn, 2.2, 2.0, 2.0, creamR, 38);

    // Dog head + cream snout + pointy twitching ears!
    const hx = 4.2, hz = 14.5 + bn;
    ell(hx, 0, hz, 5.4, 5.2, 4.8, furR, 40);
    cap(hx + 2.8, 0, hz - 1.2, hx + 8.8, 0, hz - 2.2, 3.0, 2.2, creamR, 41);
    dot3(hx + 10.0, 0.2, hz - 1.6, 'K', 1, 42, 1, 2.6);
    for (const sgn of [-1, 1]) {
      const tw = sgn > 0 ? earTwitch : 0;
      cap(hx - 1.8, sgn * 3.4, hz + 3.2, hx - 3.6 - tw * 0.4, sgn * 5.2, hz + 9.8 - tw, 2.0, 0.5, furR, 45, { noInk: 1 });
    }
    dot3(hx + 3.2, 3.6, hz + 0.9, 'K', 1, 46, 1, 3.0);
    dot3(hx + 3.4, 3.8, hz + 1.2, 'W', 0, 47, 1, 3.4);
    dot3(hx + 4.8, -1.6, hz + 0.9, 'K', 1, 46, 1, 3.0);
    dot3(hx + 4.9, -1.5, hz + 1.2, 'W', 0, 47, 1, 3.4);

    flush(3.4, true);
    return canvas;
  };
})();
return kobold_iso;
},
function(){
const lizardman_iso = (() => {
  // リザードマン　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#18211f",
    "Q": "#0e2920",
    "a": "#164234",
    "b": "#247548",
    "c": "#42ab59",
    "d": "#82d96c",
    "e": "#8f7224",
    "f": "#d4b43e",
    "g": "#fae275",
    "h": "#1e5e61",
    "i": "#38a196",
    "j": "#7ce6cf",
    "l": "#42291c",
    "m": "#73472c",
    "n": "#a36b43",
    "y": "#ffcf33",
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

  S = 1.22;
  CX = 42;
  CY = 49;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const sw = Math.sin(ph);
    const br = Math.sin(ph * 2) * 0.9;
    const scaleR = ['a', 'b', 'c', 'd'];
    const bellyR = ['e', 'f', 'g'];
    const finR = ['h', 'i', 'j'];
    const beltR = ['l', 'm', 'n'];

    // Thick swaying lizard tail sweeping back!
    const ts = sw * 4.2;
    cap(-4.5, 0, -2.5, -13.0, ts * 0.4, -7.0, 4.4, 3.2, scaleR, 10);
    cap(-13.0, ts * 0.4, -7.0, -20.5, ts, -9.5, 3.2, 1.5, scaleR, 10);
    cap(-20.5, ts, -9.5, -24.5, ts * 1.25, -7.8, 1.5, 0.5, finR, 11, { noInk: 1 });

    // Sturdy clawed lizard legs
    for (const sgn of [-1, 1]) {
      const lx = sgn > 0 ? -1.5 : 2.5, ly = sgn * 5.0;
      cap(lx, ly, -17.0, lx + 3.2, ly, -16.8, 2.2, 1.2, scaleR, 14 + (sgn > 0 ? 1 : 0));
      cap(lx, ly, -16.5, lx, ly, -5.5, 2.8, 3.8, scaleR, 14 + (sgn > 0 ? 1 : 0));
    }

    // Leather waist belt
    cyl(0, 0, -2.0, 1.8, 6.8, 6.6, beltR, 20);

    // Muscular scaly torso + bright yellow belly plates!
    ell(0.8, 0, 7.2 + br * 0.4, 6.6 + br * 0.4, 7.2, 8.2, scaleR, 25, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (lx > 3.2 && Math.abs(ly) < 4.2) return shade(bellyR, nd + 0.2, px, py);
        return shade(scaleR, nd, px, py);
      }
    });

    // Teal dorsal fin ridge down back!
    for (let k = 0; k < 4; k++) {
      cap(-4.2, 0, 13.0 - k * 3.8, -8.5, 0, 14.5 - k * 4.2, 1.7, 0.4, finR, 28, { noInk: 1 });
    }

    // Muscular arms
    cap(0.8, -7.5, 11.5, 4.5, -10.8, 1.8, 2.8, 2.4, scaleR, 35);
    ell(5.2, -10.8, 0.5, 2.6, 2.4, 2.4, scaleR, 36);
    cap(0.5, 7.5, 11.5, 3.2, 10.2, 3.5, 2.9, 2.5, scaleR, 37);
    ell(4.0, 10.0, 2.2, 2.7, 2.5, 2.4, scaleR, 38);

    // Reptilian snout head + pulsing throat sac!
    const hx = 2.6, hz = 18.2;
    ell(hx + 1.2, 0, hz - 3.2, 3.4 + br * 0.6, 3.4, 2.6 + br * 0.5, bellyR, 41);
    ell(hx, 0, hz, 5.4, 4.8, 4.4, scaleR, 40);
    cap(hx + 2.8, 0, hz - 0.4, hx + 10.4, 0, hz - 1.2, 3.4, 2.1, scaleR, 42);
    // Head fin crest
    cap(hx - 1.0, 0, hz + 3.2, hx - 5.5, 0, hz + 6.8, 2.0, 0.5, finR, 44, { noInk: 1 });
    // Fierce yellow eyes & white tooth glint
    dot3(hx + 3.4, 3.6, hz + 1.2, 'K', 1, 46, 1, 2.8);
    dot3(hx + 3.6, 3.7, hz + 1.3, 'y', 0, 47, 1, 3.2);
    dot3(hx + 4.8, -1.6, hz + 1.2, 'K', 1, 46, 1, 2.8);
    dot3(hx + 4.9, -1.5, hz + 1.3, 'y', 0, 47, 1, 3.2);
    dot3(hx + 8.6, 1.8, hz - 2.3, 'W', 0, 48, 1, 2.6);

    flush(3.5, true);
    return canvas;
  };
})();
return lizardman_iso;
},
function(){
const ogre_iso = (() => {
  // オーガ　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#24141d",
    "Q": "#301318",
    "a": "#591e1e",
    "b": "#94342d",
    "c": "#cc563d",
    "d": "#f08a62",
    "e": "#382822",
    "f": "#614839",
    "g": "#8f6e56",
    "h": "#8c889e",
    "i": "#c9c6d6",
    "W": "#fffdf5",
    "p": "#1f1c2e",
    "q": "#473d5e",
    "y": "#ffda33"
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
    const br = Math.sin(ph);
    const lift = br * 1.4;
    const skinR = ['a', 'b', 'c', 'd'];
    const furR = ['e', 'f', 'g'];
    const hornR = ['h', 'i', 'W'];
    const clothR = ['p', 'q'];

    // Thick legs & sturdy bare feet
    for (const sgn of [-1, 1]) {
      const lx = sgn > 0 ? -2.0 : 3.0, ly = sgn * 5.6;
      ell(lx + 1.5, ly, -18.5, 4.2, 3.4, 2.2, ['a', 'b'], 10 + (sgn > 0 ? 1 : 0));
      cap(lx, ly, -17.0, lx, ly, -6.5, 3.6, 4.6, skinR, 12 + (sgn > 0 ? 1 : 0));
    }

    // Fur-trimmed oni loincloth!
    ell(0, 0, -2.0, 8.8, 10.2, 5.4, furR, 20);
    cyl(0, 0, -0.5, 3.5, 9.2, 9.4, clothR, 21);

    // Broad-chested reddish oni torso & expanding belly!
    ell(0.5 + br * 0.6, 0, 5.2, 8.2 + br * 0.9, 9.8, 7.2, skinR, 28);
    ell(0.5, 0, 12.2 + lift, 8.4, 11.4, 8.4, skinR, 30);

    // Thick muscular arms puffed out
    for (const sgn of [-1, 1]) {
      const ay = sgn * 12.4;
      ell(0.5, ay, 13.8 + lift, 5.2, 4.8, 4.8, skinR, 35 + (sgn > 0 ? 1 : 0));
      cap(0.5, ay + sgn * 1.4, 12.4 + lift, 2.8, ay + sgn * 3.0, 3.5 + lift, 4.1, 3.8, skinR, 37 + (sgn > 0 ? 1 : 0));
      cap(2.8, ay + sgn * 3.0, 3.5 + lift, 6.8, ay + sgn * 1.6, -2.5 + lift, 3.8, 3.8, skinR, 39 + (sgn > 0 ? 1 : 0));
      ell(7.5, ay + sgn * 1.2, -3.5 + lift, 4.0, 3.8, 3.6, ['a', 'b', 'c'], 41 + (sgn > 0 ? 1 : 0));
    }

    // Oni head, dark wild hair, and TWO sharp white brow horns!
    const hx = 3.2, hz = 22.0 + lift;
    ell(hx, 0, hz, 6.0, 5.8, 5.8, skinR, 50);
    ell(hx - 1.4, 0, hz + 3.2, 5.6, 6.0, 3.2, clothR, 51);
    for (const sgn of [-1, 1]) {
      cap(hx + 2.0, sgn * 2.8, hz + 4.4, hx + 4.8, sgn * 3.8, hz + 10.6, 1.8, 0.3, hornR, 52, { noInk: 1 });
    }
    // Fierce yellow eyes & lower fangs
    dot3(hx + 4.2, 3.4, hz + 0.6, 'K', 1, 55, 1, 2.9);
    dot3(hx + 4.4, 3.5, hz + 0.7, 'y', 0, 56, 1, 3.3);
    dot3(hx + 5.2, -1.6, hz + 0.6, 'K', 1, 55, 1, 2.9);
    dot3(hx + 5.3, -1.5, hz + 0.7, 'y', 0, 56, 1, 3.3);
    dot3(hx + 5.6, 1.6, hz - 2.6, 'K', 0, 57, 1, 2.9);
    dot3(hx + 5.6, 0.4, hz - 2.6, 'K', 0, 57, 1, 2.9);
    dot3(hx + 5.6, 2.2, hz - 1.9, 'W', 0, 58, 1, 3.2);
    dot3(hx + 5.8, -0.4, hz - 1.9, 'W', 0, 58, 1, 3.2);

    flush(3.6, true);
    return canvas;
  };
})();
return ogre_iso;
},
function(){
const darkelf_iso = (() => {
  // ダークエルフ　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#191224",
    "Q": "#1d122b",
    "a": "#4f3229",
    "b": "#7a5242",
    "c": "#a87860",
    "d": "#d1a388",
    "e": "#7e85a3",
    "f": "#b3bad6",
    "g": "#dfe3f2",
    "h": "#fffefe",
    "p": "#2d1b40",
    "q": "#542c78",
    "r": "#874cc2",
    "s": "#be8cf0",
    "m": "#262238",
    "E": "#e63e62",
    "W": "#fffef5"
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

  S = 1.26;
  CX = 41;
  CY = 49;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const sw = Math.sin(ph);
    const bob = sw * 0.7;
    const blink = t >= 34 && t < 37;
    const skinR = ['a', 'b', 'c', 'd'];
    const hairR = ['e', 'f', 'g', 'h'];
    const armR = ['p', 'q', 'r', 's'];

    // Slender dark-armored legs & boots
    for (const sgn of [-1, 1]) {
      const lx = sgn > 0 ? -1.0 : 1.5, ly = sgn * 3.0;
      cap(lx, ly, -17.5, lx + 1.2, ly, -15.5, 2.2, 1.9, ['m', 'p', 'q'], 10 + (sgn > 0 ? 1 : 0));
      cap(lx, ly, -15.0, lx, ly, -4.5, 1.8, 2.3, ['m', 'p'], 12 + (sgn > 0 ? 1 : 0));
    }

    // Swaying purple hip sash/loincloth
    quad([3.2, 3.8, -1.5 + bob], [3.2, -3.8, -1.5 + bob], [3.8 + sw * 1.4, -4.5, -12.0], [3.6 + sw * 1.4, 4.5, -12.0], armR, 20, { twoSided: true });
    quad([-3.0, 4.2, -1.0 + bob], [-3.0, -4.2, -1.0 + bob], [-6.8 - sw * 1.8, -5.8, -13.0], [-6.2 - sw * 1.8, 5.8, -13.0], armR, 21, { twoSided: true });

    // Fitted purple/black light armor torso
    ell(0.6, 0, 4.8 + bob, 4.2, 5.2, 7.2, armR, 30);
    cyl(0.6, 0, 0.2 + bob, 2.4 + bob, 5.0, 4.8, ['m', 'p'], 31);

    // Agile arms
    cap(0.6, -5.8, 9.6 + bob, 4.2, -8.2, 4.8 + bob, 2.0, 1.7, skinR, 35);
    ell(5.0, -8.0, 4.6 + bob, 1.8, 1.7, 1.7, skinR, 36);
    cap(0.2, 5.8, 9.6 + bob, 2.5, 8.2, 3.0 + bob, 2.1, 1.8, skinR, 37);
    ell(3.5, 8.0, 2.0 + bob, 1.8, 1.7, 1.7, skinR, 38);

    // Long flowing silver hair trailing behind in breeze!
    const hs = sw * 3.0;
    cap(-2.0, 0, 16.5 + bob, -7.8, hs * 0.5, 10.0 + bob, 4.6, 4.2, hairR, 40);
    cap(-7.8, hs * 0.5, 10.0 + bob, -12.5, hs, 1.5, 4.0, 2.2, hairR, 40);

    // Head + sharp long pointed elf ears + crimson eyes!
    const hx = 1.0, hz = 15.8 + bob;
    ell(hx, 0, hz, 4.6, 4.5, 4.8, skinR, 50);
    ell(hx - 1.4, 0, hz + 2.6, 4.6, 4.8, 3.5, hairR, 51);
    for (const sgn of [-1, 1]) {
      cap(hx - 1.0, sgn * 4.2, hz + 0.4, hx - 4.6, sgn * 9.8, hz + 2.6, 1.3, 0.3, skinR, 52, { noInk: 1 });
    }
    if (blink) {
      dot3(hx + 3.1, 3.4, hz + 0.3, 'K', 0, 55, 1, 3.0);
      dot3(hx + 4.3, -1.4, hz + 0.3, 'K', 0, 55, 1, 3.0);
    } else {
      dot3(hx + 3.1, 3.3, hz + 0.4, 'E', 1, 55, 1, 3.0);
      dot3(hx + 3.3, 3.5, hz + 0.6, 'W', 0, 56, 1, 3.4);
      dot3(hx + 4.3, -1.3, hz + 0.4, 'E', 0, 55, 1, 3.0);
    }
    dot3(hx + 4.5, 1.0, hz - 2.0, 'a', 0, 57, 1, 2.9);

    flush(3.4, true);
    return canvas;
  };
})();
return darkelf_iso;
},
function(){
const chimera_iso = (() => {
  // キメラ　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#241724",
    "Q": "#3a221c",
    "a": "#7a491c",
    "b": "#b5742c",
    "c": "#e6a642",
    "d": "#ffd978",
    "e": "#4d2617",
    "f": "#824322",
    "g": "#b86c33",
    "h": "#8c91ab",
    "i": "#c4c9de",
    "j": "#ebedf7",
    "W": "#fffef8",
    "m": "#194d36",
    "n": "#2a854d",
    "p": "#54c46c",
    "r": "#f03c4e",
    "y": "#ffcf33"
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

  S = 1.1;
  CX = 41;
  CY = 50;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const lb = Math.sin(ph) * 1.4;
    const gb = Math.sin(ph + Math.PI) * 1.6;
    const sw = Math.sin(ph * 1.0) * 3.0;
    const lionR = ['a', 'b', 'c', 'd'];
    const maneR = ['e', 'f', 'g'];
    const goatR = ['h', 'i', 'j', 'W'];
    const snakeR = ['m', 'n', 'p'];

    // Four stout lion legs
    const legs = [[-10, -5.0], [-10, 5.0], [7, -5.0], [7, 5.0]];
    for (let k = 0; k < 4; k++) {
      const [lx, ly] = legs[k];
      cap(lx, ly, -15, lx + 1.5, ly, -13.5, 2.7, 2.2, lionR, 10 + k);
      cap(lx, ly, -13.5, lx, ly, -4, 2.3, 3.0, lionR, 10 + k);
      cap(lx, ly, -4, lx, ly * 0.85, 2.5, 3.0, 3.8, lionR, 10 + k);
    }

    // Green venomous serpent tail curling up behind (-X)!
    cap(-13, 0, 3, -20, sw * 0.5, 7, 2.6, 2.1, snakeR, 20);
    cap(-20, sw * 0.5, 7, -21, sw, 16.5, 2.1, 1.8, snakeR, 20);
    ell(-19.5, sw, 18.2, 3.2, 2.5, 2.3, snakeR, 21);
    dot3(-16.2, sw + 0.8, 17.8, 'r', 0, 22, 1, 2.6);
    dot3(-17.8, sw + 1.8, 18.9, 'y', 0, 23, 1, 2.8);

    // Ochre lion body
    ell(-2.0, 0, 3.5, 12.6, 7.8, 7.0, lionR, 30);

    // White GOAT head rising from mid-back!
    const gx = -5.2, gz = 19.0 + gb;
    cap(-3.8, 0, 9.0, gx - 0.5, 0, gz - 2.0, 3.8, 3.1, goatR, 35);
    ell(gx, 0, gz, 4.2, 3.8, 3.8, goatR, 36);
    cap(gx + 2.0, 0, gz - 0.8, gx + 6.5, 0, gz - 1.8, 2.4, 1.7, goatR, 37);
    // Goat horns sweeping back!
    for (const sgn of [-1, 1]) {
      cap(gx - 0.8, sgn * 2.0, gz + 2.8, gx - 4.8, sgn * 3.0, gz + 7.2, 1.2, 0.4, ['e', 'f', 'g'], 38, { noInk: 1 });
    }
    dot3(gx + 2.5, 3.0, gz + 0.8, 'K', 1, 39, 1, 2.8);
    dot3(gx + 2.7, 3.1, gz + 1.0, 'y', 0, 39, 1, 3.1);

    // Lion mane ruff + roaring lion head (+X)
    ell(7.5, 0, 6.8 + lb * 0.5, 6.4, 7.8, 7.6, maneR, 45);
    const lx = 11.8, lz = 8.6 + lb;
    ell(lx, 0, lz, 5.2, 5.0, 4.8, lionR, 50);
    ell(lx + 4.4, 0, lz - 1.6, 2.9, 3.4, 2.4, ['c', 'd', 'W'], 51);
    dot3(lx + 6.8, 0.4, lz - 1.2, 'K', 0, 52, 1, 2.6);
    dot3(lx + 3.4, 3.7, lz + 1.0, 'K', 1, 55, 1, 2.9);
    dot3(lx + 3.6, 3.8, lz + 1.2, 'y', 0, 56, 1, 3.3);
    dot3(lx + 4.6, -1.6, lz + 1.0, 'K', 1, 55, 1, 2.9);
    dot3(lx + 4.7, -1.5, lz + 1.2, 'y', 0, 56, 1, 3.3);

    flush(3.5, true);
    return canvas;
  };
})();
return chimera_iso;
}
]);
