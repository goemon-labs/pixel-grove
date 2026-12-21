window.pixelBatch("2421-iso",[
function(){
const manticore_iso = (() => {
  // マンティコア　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#1c121e",
    "Q": "#2e151a",
    "a": "#59221c",
    "b": "#943a2b",
    "c": "#cc5c3d",
    "d": "#f09062",
    "e": "#38171c",
    "f": "#692a28",
    "g": "#9e473a",
    "w": "#231e33",
    "x": "#3c3457",
    "z": "#63568a",
    "p": "#7a1847",
    "q": "#c72c6b",
    "r": "#ff6ea3",
    "y": "#ffdf33",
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

  S = 1.02;
  CX = 40;
  CY = 52;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const shv = Math.sin(ph * 2) * 1.4;
    const sting = Math.sin(ph) * 2.8;
    const bodyR = ['a', 'b', 'c', 'd'];
    const maneR = ['e', 'f', 'g'];
    const wingR = ['w', 'x', 'z'];
    const tipR = ['p', 'q', 'r'];

    // Crouched lion legs
    const legs = [[-11, -5.0], [-11, 5.0], [7, -5.2], [7, 5.2]];
    for (let k = 0; k < 4; k++) {
      const [lx, ly] = legs[k];
      cap(lx, ly, -13, lx + 2.2, ly, -12, 2.8, 2.3, bodyR, 10 + k);
      cap(lx + 0.5, ly, -12, lx, ly, -3, 2.4, 3.2, bodyR, 10 + k);
      cap(lx, ly, -3, lx, ly * 0.85, 2.5, 3.2, 4.0, bodyR, 10 + k);
    }

    // Arching segmented scorpion tail rising high over back!
    const segs = [
      [-13, 0, 3], [-19, 0, 9], [-18, 0, 17], [-11 + sting * 0.4, 0, 23], [-2 + sting, 0, 24]
    ];
    for (let k = 0; k < segs.length - 1; k++) {
      const p0 = segs[k], p1 = segs[k + 1];
      cap(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], 3.0 - k * 0.25, 2.8 - k * 0.25, k % 2 ? tipR : maneR, 18 + k);
    }
    // Sharp venom stinger pointing forward (+X)!
    cap(-2 + sting, 0, 24, 5.2 + sting * 1.1, 0, 21.2, 2.4, 0.3, tipR, 24, { noInk: 1 });
    dot3(5.6 + sting * 1.1, 0.2, 21.0, 'r', 0, 25, 1, 2.5);

    // Muscular reddish-brown lion body
    ell(-2.0, 0, 2.5, 12.6, 7.8, 6.8, bodyR, 30);

    // Dark indigo bat wings quivering on back
    for (const sgn of [-1, 1]) {
      const pidW = sgn < 0 ? 35 : 40;
      const p0 = [3.0, sgn * 5.2, 7.0];
      const p1 = [-2.5, sgn * 10.5, 15.5 + shv];
      const p2 = [-12.0, sgn * 15.5, 17.5 + shv];
      const p3 = [-13.5, sgn * 13.0, 8.5 + shv * 0.5];
      const p4 = [-6.5, sgn * 7.5, 4.5];
      poly([p0, p1, p2, p3, p4], wingR, pidW, { twoSided: true });
      cap(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], 1.7, 1.3, wingR, pidW);
      cap(p1[0], p1[1], p1[2], p2[0], p2[1], p2[2], 1.3, 0.8, wingR, pidW);
    }

    // Thick dark mane + fierce horned head
    ell(7.0, 0, 5.5, 6.6, 7.8, 7.2, maneR, 45);
    const hx = 11.4, hz = 6.8;
    ell(hx, 0, hz, 5.2, 5.0, 4.6, bodyR, 50);
    ell(hx + 4.4, 0, hz - 1.5, 2.8, 3.2, 2.3, ['c', 'd'], 51);
    for (const sgn of [-1, 1]) {
      cap(hx - 1.5, sgn * 3.2, hz + 3.2, hx - 4.2, sgn * 4.5, hz + 7.2, 1.3, 0.4, maneR, 52, { noInk: 1 });
    }
    dot3(hx + 3.4, 3.7, hz + 0.9, 'K', 1, 55, 1, 3.0);
    dot3(hx + 3.6, 3.8, hz + 1.0, 'y', 0, 56, 1, 3.4);
    dot3(hx + 4.8, -1.6, hz + 0.9, 'K', 1, 55, 1, 3.0);
    dot3(hx + 4.9, -1.5, hz + 1.0, 'y', 0, 56, 1, 3.4);
    dot3(hx + 6.4, 1.2, hz - 2.4, 'W', 0, 57, 1, 2.8);

    flush(3.5, true);
    return canvas;
  };
})();
return manticore_iso;
},
function(){
const sphinx_iso = (() => {
  // スフィンクス　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#231824",
    "Q": "#3a2219",
    "a": "#7a4b1f",
    "b": "#b57830",
    "c": "#e8ac48",
    "d": "#ffd980",
    "e": "#1b3d85",
    "f": "#2c68c4",
    "g": "#589ef0",
    "h": "#9e6816",
    "i": "#dfa226",
    "j": "#ffe05e",
    "s": "#5e3824",
    "u": "#8f5d3e",
    "v": "#c7936e",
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

  S = 1.02;
  CX = 40;
  CY = 50;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const sw = Math.sin(ph);
    const blink = t >= 34 && t < 38;
    const lionR = ['a', 'b', 'c', 'd'];
    const blueR = ['e', 'f', 'g'];
    const goldR = ['h', 'i', 'j'];
    const skinR = ['s', 'u', 'v'];

    // Crouched lion haunches + extended regal forepaws (+X)!
    for (const sgn of [-1, 1]) {
      const hy = sgn * 6.0;
      ell(-9.5, hy * 0.9, -4.5, 6.2, 4.4, 5.2, lionR, 10 + (sgn > 0 ? 1 : 0));
      cap(-6.0, hy, -8.5, -13.0, hy, -8.5, 3.0, 2.5, lionR, 12 + (sgn > 0 ? 1 : 0));
      // Regal outstretched front paws
      cap(4.0, sgn * 5.2, -7.2, 16.5, sgn * 5.2, -8.2, 3.2, 2.7, lionR, 14 + (sgn > 0 ? 1 : 0));
      ell(17.5, sgn * 5.2, -8.4, 3.0, 2.6, 2.0, lionR, 16 + (sgn > 0 ? 1 : 0));
    }

    // Quietly swaying tufted lion tail
    const ts = sw * 3.0;
    cap(-15, 0, -5, -21, ts * 0.6, 1.5, 1.8, 1.4, lionR, 20);
    cap(-21, ts * 0.6, 1.5, -22, ts, 7.5, 1.4, 1.1, lionR, 20);
    ell(-22, ts, 8.8, 2.3, 2.1, 3.0, ['a', 'b'], 21);

    // Regal ochre lion body
    ell(-1.5, 0, -1.5, 12.8, 8.0, 6.8, lionR, 30);
    // Blue & gold collar pectoral
    cyl(6.8, 0, 2.8, 6.5, 6.4, 5.6, blueR, 32, {
      fn: (lx, ly, lz, nx, ny, nz, nd, hf, px, py) => {
        if (Math.sin(lz * 2.2) > 0.2) return shade(goldR, nd + 0.15, px, py);
        return shade(blueR, nd, px, py);
      }
    });

    // Folded hawk wings tucked along sides
    for (const sgn of [-1, 1]) {
      const wy = sgn * 8.4;
      const tipSw = sw * 1.4;
      quad([4.0, wy * 0.85, 4.0], [-1.0, wy * 1.08, 6.0], [-13.5, wy * 0.95, 3.5 + tipSw], [-10.0, wy * 0.8, -3.5], ['a', 'b', 'c'], 36 + (sgn > 0 ? 1 : 0), { twoSided: true });
      cap(-1.0, wy * 1.05, 5.8, -13.5, wy * 0.95, 3.5 + tipSw, 2.0, 0.9, ['i', 'c', 'd'], 38 + (sgn > 0 ? 1 : 0), { noInk: 1 });
    }

    // Blue & gold striped Nemes headdress framing serene face!
    const hx = 9.0, hz = 11.8;
    // Striped side flaps draping down to shoulders
    for (const sgn of [-1, 1]) {
      box(hx - 1.5, sgn * 6.0, hz - 3.6, 3.4, 2.2, 5.6, blueR, 44 + (sgn > 0 ? 1 : 0), {
        rot: [sgn * 0.18, 0, 0],
        fn: (lx, ly, lz, nx, ny, nz, nd, hf, px, py) => (Math.floor((lz + 6) / 1.8) % 2 === 0 ? shade(goldR, nd + 0.2, px, py) : shade(blueR, nd, px, py))
      });
    }
    ell(hx - 1.2, 0, hz + 2.2, 5.4, 6.8, 4.6, blueR, 46, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => (Math.floor((lz + 6) / 1.8) % 2 === 0 ? shade(goldR, nd + 0.2, px, py) : shade(blueR, nd, px, py))
    });
    // Uraeus golden cobra crest on brow
    cap(hx + 3.2, 0, hz + 4.4, hx + 4.5, 0, hz + 8.0, 1.3, 0.5, goldR, 48, { noInk: 1 });

    // Noble bronze face
    ell(hx + 1.0, 0, hz, 4.4, 4.2, 4.4, skinR, 50);
    if (blink) {
      dot3(hx + 3.8, 3.0, hz + 0.4, 'K', 0, 55, 1, 3.0);
      dot3(hx + 4.8, -1.4, hz + 0.4, 'K', 0, 55, 1, 3.0);
    } else {
      dot3(hx + 3.8, 3.0, hz + 0.4, 'E', 1, 55, 1, 3.0);
      dot3(hx + 4.0, 3.1, hz + 0.7, 'W', 0, 56, 1, 3.4);
      dot3(hx + 4.8, -1.4, hz + 0.4, 'E', 1, 55, 1, 3.0);
      dot3(hx + 5.0, -1.3, hz + 0.7, 'W', 0, 56, 1, 3.4);
    }
    dot3(hx + 5.2, 0.8, hz - 1.8, 'a', 0, 57, 1, 2.9);

    flush(3.5, true);
    return canvas;
  };
})();
return sphinx_iso;
},
function(){
const cockatrice_iso = (() => {
  // コカトリス　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#1c1f24",
    "Q": "#222b28",
    "a": "#41544d",
    "b": "#627d70",
    "c": "#8ca894",
    "d": "#bed6c2",
    "e": "#8c182a",
    "f": "#d92b3d",
    "g": "#ff7070",
    "h": "#9e6c1c",
    "i": "#dfab2b",
    "j": "#ffe066",
    "l": "#7e4f28",
    "m": "#b57b42",
    "n": "#e0b072",
    "y": "#ffdf33",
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

  S = 1.18;
  CX = 41;
  CY = 50;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const peck = Math.sin(ph * 2) * 1.4;
    const flp = Math.sin(ph) * 2.2;
    const tw = Math.sin(ph) * 3.8;
    const scaleR = ['a', 'b', 'c', 'd'];
    const combR = ['e', 'f', 'g'];
    const beakR = ['h', 'i', 'j'];
    const chestR = ['l', 'm', 'n'];

    // Long scaly serpent tail curling behind (-X)!
    cap(-4.5, 0, -2.0, -13.0, tw * 0.4, -5.0, 3.8, 2.8, scaleR, 10);
    cap(-13.0, tw * 0.4, -5.0, -20.0, tw, 1.5, 2.8, 1.8, scaleR, 10);
    cap(-20.0, tw, 1.5, -22.5, tw * 1.2, 8.5, 1.8, 0.7, scaleR, 10, { noInk: 1 });

    // Yellow bird legs & claws
    for (const sgn of [-1, 1]) {
      const ly = sgn * 4.2;
      cap(0, ly, -15.5, 3.4, ly, -15.8, 1.2, 0.6, beakR, 14, { noInk: 1 });
      cap(0, ly, -15.5, 1.2, ly + sgn * 2.2, -15.8, 1.1, 0.5, beakR, 14, { noInk: 1 });
      cap(0, ly, -15.5, -0.5, ly, -5.0, 1.6, 1.8, beakR, 15 + (sgn > 0 ? 1 : 0));
      ell(-0.5, ly * 0.85, -3.5, 3.4, 2.8, 3.6, chestR, 18 + (sgn > 0 ? 1 : 0));
    }

    // Round bird torso
    ell(0.5, 0, 2.5, 7.6, 6.8, 6.8, scaleR, 25, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (lx > 2.5) return shade(chestR, nd + 0.15, px, py);
        return shade(scaleR, nd, px, py);
      }
    });

    // Gray-green dragon bat wings
    for (const sgn of [-1, 1]) {
      const pidW = sgn < 0 ? 30 : 35;
      const p0 = [0.0, sgn * 5.8, 5.5];
      const p1 = [-4.0, sgn * 11.5, 13.5 + flp];
      const p2 = [-13.0, sgn * 15.5, 14.5 + flp];
      const p3 = [-14.0, sgn * 12.5, 6.0 + flp * 0.4];
      const p4 = [-7.0, sgn * 7.0, 2.5];
      poly([p0, p1, p2, p3, p4], scaleR, pidW, { twoSided: true });
      cap(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], 1.7, 1.2, scaleR, pidW);
      cap(p1[0], p1[1], p1[2], p2[0], p2[1], p2[2], 1.2, 0.7, scaleR, pidW);
    }

    // Rooster neck & head bobbing
    const hx = 6.5 + peck, hz = 14.8;
    cap(4.0, 0, 6.0, hx - 1.2, 0, hz - 2.0, 3.8, 3.2, scaleR, 40);
    ell(hx, 0, hz, 4.4, 4.0, 4.2, scaleR, 41);
    // Vivid red rooster comb (3 scalloped lobes) + red wattle under beak!
    for (let k = 0; k < 3; k++) {
      ell(hx - 1.8 + k * 2.0, 0, hz + 4.4 + (k === 1 ? 1.2 : 0), 1.6, 1.2, 2.3, combR, 44, { noInk: 1 });
    }
    ell(hx + 4.4, 0, hz - 2.8, 1.4, 1.3, 2.0, combR, 45, { noInk: 1 });
    // Hooked yellow beak
    cap(hx + 3.4, 0, hz - 0.2, hx + 8.6, 0, hz - 1.2, 2.0, 0.6, beakR, 46);
    // Fierce yellow eyes
    dot3(hx + 2.6, 3.2, hz + 1.0, 'K', 1, 50, 1, 2.8);
    dot3(hx + 2.8, 3.3, hz + 1.1, 'y', 0, 51, 1, 3.2);
    dot3(hx + 3.8, -1.6, hz + 1.0, 'K', 0, 50, 1, 2.8);

    flush(3.5, true);
    return canvas;
  };
})();
return cockatrice_iso;
},
function(){
const behemoth_iso = (() => {
  // ベヒーモス　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#1a1424",
    "Q": "#221830",
    "a": "#382e47",
    "b": "#584b6e",
    "c": "#80709c",
    "d": "#b0a0cc",
    "e": "#292036",
    "f": "#463959",
    "g": "#6e5c87",
    "h": "#8c8696",
    "i": "#c9c4d1",
    "W": "#fffdf5",
    "r": "#ff4444",
    "y": "#ffd84d"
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

  S = 1.07;
  CX = 40;
  CY = 49;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const br = Math.sin(ph);
    const lift = br * 1.1;
    const bodyR = ['a', 'b', 'c', 'd'];
    const plateR = ['e', 'f', 'g'];
    const tuskR = ['h', 'i', 'W'];

    // Four massive armored pillar legs!
    const legs = [[-11, -7.2], [-11, 7.2], [7, -7.2], [7, 7.2]];
    for (let k = 0; k < 4; k++) {
      const [lx, ly] = legs[k];
      cap(lx, ly, -15, lx, ly, -3, 4.4, 5.2, bodyR, 10 + k);
      dot3(lx + 3.2, ly + 1.5, -14.2, 'i', 0, 15, 1, 2.2);
      dot3(lx + 3.2, ly - 1.2, -14.2, 'i', 0, 15, 1, 2.2);
    }

    // Short heavy tail
    cap(-15, 0, 0, -21.5, br * 1.4, -4.5, 3.2, 1.4, plateR, 18);

    // Huge barrel armored beast torso
    ell(-1.5, 0, 3.5 + lift * 0.5, 15.0, 10.6, 9.8, bodyR, 25);
    // Thick shoulder armor plates
    ell(4.5, 0, 6.2 + lift * 0.8, 9.6, 11.2, 9.4, plateR, 26);

    // Row of jagged gray-white armor spikes along back spine!
    for (let k = 0; k < 4; k++) {
      const sx = -10.5 + k * 6.0;
      const sz = 11.2 + (k === 2 ? 2.2 : k === 1 ? 1.8 : 0) + lift * 0.6;
      cap(sx, 0, sz, sx - 1.8, 0, sz + 7.2 + (k === 2 ? 1.5 : 0), 2.8, 0.4, tuskR, 30 + k, { noInk: 1 });
    }

    // Heavy low-slung horned head + HUGE curved ivory tusks!
    const hx = 13.0, hz = 3.2 - lift * 0.8;
    ell(hx, 0, hz, 6.8, 6.6, 6.2, bodyR, 40);
    // Snout plate
    ell(hx + 5.2, 0, hz - 1.6, 3.8, 4.4, 3.2, plateR, 41);
    for (const sgn of [-1, 1]) {
      // Thick sweeping curved ivory tusks!
      cap(hx + 4.4, sgn * 4.4, hz - 3.4, hx + 11.0, sgn * 5.8, hz - 2.0, 2.2, 1.5, tuskR, 45, { noInk: 1 });
      cap(hx + 11.0, sgn * 5.8, hz - 2.0, hx + 13.5, sgn * 4.8, hz + 3.2, 1.5, 0.4, tuskR, 45, { noInk: 1 });
      // Brow horns
      cap(hx - 1.0, sgn * 4.8, hz + 4.0, hx - 4.5, sgn * 7.2, hz + 9.0, 2.0, 0.5, plateR, 46, { noInk: 1 });
    }
    // Fierce glowing red eyes
    dot3(hx + 4.2, 4.6, hz + 1.4, 'K', 1, 50, 1, 3.0);
    dot3(hx + 4.4, 4.7, hz + 1.5, 'r', 0, 51, 1, 3.4);
    dot3(hx + 5.4, -2.6, hz + 1.4, 'r', 0, 51, 1, 3.2);

    flush(3.6, true);
    return canvas;
  };
})();
return behemoth_iso;
},
function(){
const leviathan_iso = (() => {
  // リヴァイアサン　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#12192e",
    "Q": "#0d2248",
    "a": "#13346e",
    "b": "#1e5cb0",
    "c": "#3896e0",
    "d": "#7ad0ff",
    "e": "#276b78",
    "f": "#42b8c7",
    "g": "#a8f8ff",
    "h": "#5e759e",
    "i": "#b0c8ed",
    "j": "#e8f4ff",
    "y": "#ffdd38",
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

  S = 1;
  CX = 41;
  CY = 48;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const bodyR = ['a', 'b', 'c', 'd'];
    const finR = ['e', 'f', 'g'];
    const bellyR = ['h', 'i', 'j'];

    // Sinuous floating S-curve sea-dragon serpent body!
    const pts = [];
    for (let k = 0; k < 10; k++) {
      const u = k / 9; // 0 = tail (-X), 1 = neck (+X)
      const x = -20 + u * 31;
      const wv = Math.sin(ph - u * Math.PI * 2.2) * 3.8;
      const y = Math.sin(u * Math.PI * 2.0 + 0.4) * 7.5 + wv * 0.4;
      const z = -9 + Math.sin(u * Math.PI * 1.9 - 0.5) * 10.5 + u * 12.0 + Math.cos(ph - u * Math.PI * 2.2) * 2.2;
      const r = 1.6 + Math.pow(u, 0.7) * 3.6;
      pts.push([x, y, z, r]);
    }
    for (let k = 0; k < pts.length - 1; k++) {
      const p0 = pts[k], p1 = pts[k + 1];
      cap(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], p0[3], p1[3], bodyR, 10 + (k >> 1), {
        fn: (h, wb, wc, wz, nx, ny, nz, nd, px, py) => {
          if (nz < -0.35 || (nx > 0.5 && k >= 6)) return shade(bellyR, nd + 0.2, px, py);
          return shade(bodyR, nd, px, py);
        }
      });
      // Translucent-looking cyan dorsal crest fins rippling along spine!
      if (k % 2 === 1 || k === 0) {
        const fw = Math.sin(ph - k * 0.8) * 1.4;
        cap(p0[0], p0[1], p0[2] + p0[3] * 0.6, p0[0] - 3.6, p0[1] + fw, p0[2] + p0[3] + 5.8, 1.8, 0.4, finR, 25, { noInk: 1 });
      }
    }
    // Tail fan fin
    const tp = pts[0];
    tri([tp[0], tp[1], tp[2]], [tp[0] - 6.5, tp[1] + 2.5, tp[2] + 5.5], [tp[0] - 6.5, tp[1] - 2.5, tp[2] - 2.5], finR, 26, { twoSided: true });

    // Fierce horned sea-dragon head at front (+X)
    const hp = pts[9];
    const hx = hp[0] + 1.5, hy = hp[1], hz = hp[2] + 1.0;
    ell(hx, hy, hz, 5.2, 4.4, 4.2, bodyR, 40);
    cap(hx + 2.8, hy, hz - 0.5, hx + 9.2, hy, hz - 1.4, 2.8, 1.9, bodyR, 41);
    // Curved pale horns & cyan cheek fins
    for (const sgn of [-1, 1]) {
      cap(hx - 1.2, hy + sgn * 2.8, hz + 3.0, hx - 6.5, hy + sgn * 4.5, hz + 8.5, 1.4, 0.3, bellyR, 44, { noInk: 1 });
      // Flowing whiskers!
      const wk = Math.sin(ph + sgn) * 2.2;
      cap(hx + 6.5, hy + sgn * 2.2, hz - 1.8, hx + 9.0, hy + sgn * 6.5, hz - 6.5 + wk, 0.8, 0.3, finR, 45, { noInk: 1 });
    }
    // Bright yellow eye
    dot3(hx + 2.8, hy + 3.5, hz + 1.0, 'K', 1, 50, 1, 3.0);
    dot3(hx + 3.0, hy + 3.6, hz + 1.2, 'y', 0, 51, 1, 3.4);

    flush(3.4, true);
    return canvas;
  };
})();
return leviathan_iso;
},
function(){
const fenrir_iso = (() => {
  // フェンリル　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#1a1a29",
    "Q": "#282f42",
    "a": "#4e5870",
    "b": "#7987a6",
    "c": "#aebbd6",
    "d": "#e0e9f7",
    "e": "#384057",
    "f": "#66708c",
    "g": "#98a3bd",
    "m": "#404659",
    "n": "#737c94",
    "p": "#adb5cc",
    "i": "#1ea8ff",
    "j": "#8ae8ff",
    "W": "#ffffff",
    "s": "#d4e6ff"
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
  CY = 49;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const br = Math.sin(ph);
    const lift = br * 1.1;
    const furR = ['a', 'b', 'c', 'd'];
    const darkR = ['e', 'f', 'g'];
    const chainR = ['m', 'n', 'p'];

    // Four muscular wolf legs
    const legs = [[-11, -5.0], [-11, 5.0], [7, -5.2], [7, 5.2]];
    for (let k = 0; k < 4; k++) {
      const [lx, ly] = legs[k];
      cap(lx, ly, -15.5, lx + 2.0, ly, -14, 2.7, 2.2, darkR, 10 + k);
      cap(lx + 0.5, ly, -14, lx, ly, -4.5, 2.3, 3.0, furR, 10 + k);
      cap(lx, ly, -4.5, lx, ly * 0.85, 2.5, 3.1, 4.0, furR, 10 + k);
    }

    // Thick bushy wolf tail swaying
    const tw = Math.sin(ph) * 3.8;
    cap(-13, 0, 3, -20, tw * 0.5, 6.5, 3.4, 3.2, furR, 20);
    cap(-20, tw * 0.5, 6.5, -25, tw, 10.5, 3.0, 1.4, darkR, 20);

    // Silver-gray shaggy wolf body + thick spiked neck ruff
    ell(-2.0, 0, 3.5 + lift * 0.5, 13.0, 8.0, 7.2 + br * 0.5, furR, 30);
    ell(6.2, 0, 5.8 + lift, 7.8, 9.0, 8.4, furR, 31);
    // Spiky mane tufts along shoulder/back
    for (let k = 0; k < 5; k++) {
      const sx = -8.0 + k * 3.8, sz = 10.2 + (k === 3 ? 2.5 : k === 4 ? 2.0 : 0) + lift;
      cap(sx, 0, sz, sx - 2.8, 0, sz + 3.8, 2.0, 0.5, darkR, 32, { noInk: 1 });
    }

    // Broken iron collar & dangling chain links!
    const chSw = Math.sin(ph + 0.5) * 1.8;
    cyl(8.5, 0, 6.8 + lift, 9.2 + lift, 6.4, 6.2, chainR, 36);
    for (let l = 0; l < 3; l++) {
      ell(13.2 + chSw * l * 0.4, 3.6 + chSw * l * 0.3, 5.8 - l * 2.8 + lift, 1.5, 1.1, 1.7, chainR, 38 + l, { noInk: 1 });
    }

    // Noble fierce wolf head facing +X down-right
    const hx = 12.2, hz = 13.6 + lift;
    ell(hx, 0, hz, 5.4, 5.0, 4.8, furR, 50);
    cap(hx + 2.8, 0, hz - 0.8, hx + 9.2, 0, hz - 1.8, 3.0, 2.1, furR, 51);
    dot3(hx + 10.2, 0.2, hz - 1.2, 'K', 1, 52, 1, 2.6);
    dot3(hx + 7.2, 1.8, hz - 2.8, 's', 0, 53, 1, 2.6);
    // Pointed wolf ears
    for (const sgn of [-1, 1]) {
      cap(hx - 1.6, sgn * 3.4, hz + 3.2, hx - 3.6, sgn * 4.6, hz + 8.8, 1.8, 0.5, darkR, 54, { noInk: 1 });
    }
    // Glowing ice-blue eyes!
    dot3(hx + 3.4, 3.5, hz + 1.0, 'K', 1, 55, 1, 2.9);
    dot3(hx + 3.6, 3.6, hz + 1.1, 'i', 0, 56, 1, 3.3);
    dot3(hx + 3.7, 3.7, hz + 1.3, 'W', 0, 57, 1, 3.6);
    dot3(hx + 4.8, -1.6, hz + 1.0, 'i', 0, 56, 1, 3.2);

    flush(3.5, true);
    return canvas;
  };
})();
return fenrir_iso;
},
function(){
const fireslime_iso = (() => {
  // 炎スライム　12fps・36コマ
  const N = 80;
  const pal = {
    "K": "#38111c",
    "Q": "#521118",
    "a": "#7a1820",
    "b": "#c42d26",
    "c": "#f25c2a",
    "d": "#ff9e38",
    "e": "#ffdd4d",
    "f": "#fff8ad",
    "W": "#ffffff",
    "g": "#ff5a1f"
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
    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    const sq = Math.sin(ph);
    const sx = 1 + sq * 0.08, sz = 1 - sq * 0.11;
    const bounce = Math.max(0, -sq) * 3.2;
    const fl = Math.sin(ph * 2);
    const gelR = ['a', 'b', 'c', 'd', 'e'];

    // Squishy glowing red-orange teardrop slime dome!
    ell(0, 0, -2 + bounce, 18.5 * sx, 18.5 * sx, 15.2 * sz, ['a', 'b', 'c', 'd'], 10, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (lz < -8.0 * sz) return 'a';
        const core = Math.hypot(lx - 4, ly - 3, lz + 2);
        if (core < 6.8) return 'd';
        if (lx < -5 && ly > 4 && lz > 3 && lz < 10) return 'f';
        return shade(['a', 'b', 'b', 'c', 'd'], nd + 0.02, px, py);
      }
    });
    // Vivid pointed flickering flame crown rising from top!
    cap(0, 0, 10.0 * sz + bounce, -2.0 + fl * 2.8, 0.5, 24.5 * sz + bounce, 7.6 * sx, 0.6, ['b', 'c', 'd', 'e'], 12, { noInk: 1 });
    cap(3.5, 4.5, 9.0 * sz + bounce, 2.8 - fl * 2.0, 5.5, 19.5 * sz + bounce, 3.6, 0.5, ['b', 'c', 'd'], 13, { noInk: 1 });
    cap(-3.8, -3.5, 9.0 * sz + bounce, -5.0 + fl * 1.8, -4.5, 19.8 * sz + bounce, 3.4, 0.5, ['b', 'c', 'd'], 13, { noInk: 1 });

    // Cute glowing yellow-white oval eyes centered higher on front!
    dot3(13.6 * sx, 9.2 * sx, 1.4 + bounce, 'K', 2, 20, 1, 5.4);
    dot3(13.9 * sx, 9.4 * sx, 1.4 + bounce, 'e', 1, 21, 1, 5.9);
    dot3(14.0 * sx, 9.5 * sx, 2.1 + bounce, 'W', 0, 22, 1, 6.4);
    dot3(16.9 * sx, 1.8 * sx, 1.4 + bounce, 'K', 2, 20, 1, 5.4);
    dot3(17.1 * sx, 2.0 * sx, 1.4 + bounce, 'e', 1, 21, 1, 5.9);
    dot3(17.2 * sx, 2.1 * sx, 2.1 + bounce, 'W', 0, 22, 1, 6.4);

    // Glossy specular shine arc on upper-left (-X, +Y, +Z)
    dot3(-6.0 * sx, 10.5 * sx, 7.5 * sz + bounce, 'W', 1, 25, 1, 4.0);
    dot3(-8.5 * sx, 8.2 * sx, 5.5 * sz + bounce, 'f', 1, 25, 1, 4.0);

    flush(4.0, true);
    return canvas;
  };
})();
return fireslime_iso;
},
function(){
const iceslime_iso = (() => {
  // 氷スライム　12fps・48コマ
  const N = 80;
  const pal = {
    "K": "#162440",
    "Q": "#0e235c",
    "a": "#1b589e",
    "b": "#2d8fd4",
    "c": "#6bc8f5",
    "d": "#b8ebff",
    "e": "#e0f8ff",
    "W": "#ffffff",
    "f": "#0e235c",
    "g": "#214596",
    "h": "#90d8ff"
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
    const iceR = ['a', 'b', 'c', 'd', 'e'];

    // Smooth pale ice-blue dome with opaque translucent core & embedded crystal glint!
    ell(0, 0, -2, 18.5 * sx, 18.5 * sx, 15.8 * sz, iceR, 10, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (lz < -8.0 * sz) return 'a';
        if (Math.abs(lx + 1) + Math.abs(ly - 2) + Math.abs(lz - 1) < 5.5) return (Math.sin(ph * 2) > 0.2 ? 'W' : 'e');
        if (Math.abs(lx - 5) + Math.abs(ly + 4) + Math.abs(lz + 2) < 4.2) return 'W';
        if (Math.abs(lx + 6) + Math.abs(ly + 1) + Math.abs(lz - 4) < 3.6) return 'e';
        return shade(iceR, nd + 0.16, px, py);
      }
    });
    cap(0, 0, 10.5 * sz, 0, 0, 19.2 * sz, 8.2 * sx, 0.9, ['b', 'c', 'd', 'e'], 12, { noInk: 1 });

    // Embedded outer shimmering crystal flecks
    const gl = Math.sin(ph * 2) > 0 ? 'W' : 'e';
    dot3(-2, 12, 5 * sz, gl, 1, 18, 1, 4.8);
    dot3(5, -10, 6 * sz, gl, 1, 18, 1, 4.8);
    dot3(-7, 6, 9 * sz, 'a', 0, 18, 1, 4.5);

    // Cute deep-blue oval eyes higher on front
    dot3(13.6 * sx, 9.2 * sx, 1.4, 'f', 2, 20, 1, 5.4);
    dot3(13.8 * sx, 9.4 * sx, 2.0, 'W', 0, 22, 1, 6.0);
    dot3(16.9 * sx, 1.8 * sx, 1.4, 'f', 2, 20, 1, 5.4);
    dot3(17.1 * sx, 2.0 * sx, 2.0, 'W', 0, 22, 1, 6.0);

    // Crisp glossy specular arc
    dot3(-6.2 * sx, 10.4 * sx, 7.6 * sz, 'W', 1, 25, 1, 4.5);
    dot3(-8.8 * sx, 8.0 * sx, 5.4 * sz, 'e', 1, 25, 1, 4.5);

    flush(4.0, true);
    return canvas;
  };
})();
return iceslime_iso;
},
function(){
const poisonslime_iso = (() => {
  // 毒スライム　12fps・48コマ
  const N = 80;
  const pal = {
    "K": "#1f1229",
    "Q": "#2d1245",
    "a": "#3e1c5c",
    "b": "#6c2e9c",
    "c": "#9d4ee0",
    "d": "#cf8cff",
    "e": "#236b2c",
    "f": "#45ad36",
    "g": "#89e848",
    "h": "#d8ff78",
    "y": "#ffdf33",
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

  S = 1.06;
  CX = 40;
  CY = 48;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const sway = Math.sin(ph) * 2.0;
    const sx = 1 + Math.sin(ph * 2) * 0.06, sz = 1 - Math.sin(ph * 2) * 0.08;
    const purpR = ['a', 'b', 'c', 'd'];
    const acidR = ['e', 'f', 'g', 'h'];

    // Swirling purple & toxic green dome!
    ell(sway * 0.5, -sway * 0.4, -2, 19.0 * sx, 18.0 * sx, 14.5 * sz, purpR, 10, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        const sw = Math.sin(lx * 0.25 + lz * 0.35 + ph) + Math.cos(ly * 0.3 - lz * 0.25);
        if (sw > 0.55 || lz < -7.5 * sz) return shade(acidR, nd + 0.15, px, py);
        return shade(purpR, nd + 0.12, px, py);
      }
    });

    // Three bubbling toxic acid pustules popping in sequence!
    const bubs = [
      [-6, 6, 12.2, 0.0],
      [4, -5, 11.8, 2.1],
      [1, 8, 9.8, 4.2]
    ];
    for (let k = 0; k < bubs.length; k++) {
      const [bx, by, bz, bp] = bubs[k];
      const u = ((t / 48 + bp / (Math.PI * 2)) % 1);
      const r = u < 0.78 ? 1.8 + u * 3.4 : 0;
      if (r > 0.5) {
        ell(bx + sway * 0.4, by, bz * sz + u * 1.4, r, r, r * 0.9, acidR, 14 + k, { noInk: 1 });
        dot3(bx - 0.8 + sway * 0.4, by + 0.8, bz * sz + u * 1.4 + r * 0.7, 'h', 0, 18, 1, 3.0);
      }
    }

    // Mischievous glowing yellow eyes higher on front
    dot3(13.6 * sx + sway * 0.5, 9.2 * sx, 1.4, 'K', 2, 20, 1, 5.4);
    dot3(13.9 * sx + sway * 0.5, 9.4 * sx, 1.5, 'y', 1, 21, 1, 5.9);
    dot3(16.9 * sx + sway * 0.5, 1.8 * sx, 1.4, 'K', 2, 20, 1, 5.4);
    dot3(17.1 * sx + sway * 0.5, 2.0 * sx, 1.5, 'y', 1, 21, 1, 5.9);

    dot3(-6.2 * sx, 10.2 * sx, 7.2 * sz, 'W', 1, 25, 1, 4.5);

    flush(4.0, true);
    return canvas;
  };
})();
return poisonslime_iso;
},
function(){
const silverslime_iso = (() => {
  // 銀スライム　12fps・48コマ
  const N = 80;
  const pal = {
    "K": "#1d1f2e",
    "Q": "#2a3045",
    "a": "#4f556e",
    "b": "#828aa6",
    "c": "#b8c2db",
    "d": "#e2e9f7",
    "W": "#ffffff",
    "s": "#d4f0ff"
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
    const sx = 1 + sq * 0.09, sz = 1 - sq * 0.12;
    const bounce = Math.max(0, -sq) * 3.0;
    const sweep = Math.cos(ph) * 14;
    const metalR = ['a', 'b', 'c', 'd', 'W'];

    // Smooth glossy liquid-mercury teardrop!
    ell(0, 0, -2 + bounce, 18.5 * sx, 18.5 * sx, 15.2 * sz, metalR, 10, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (Math.abs((lx - ly) - sweep) < 3.6 && lz > 0) return 'W'; // sweeping bright metallic glint!
        if (lz < -8.0 * sz) return 'a';
        if (lz > 6.5 * sz && ly > 2) return 'd';
        return shade(metalR, nd + 0.08, px, py);
      }
    });
    cap(0, 0, 10.2 * sz + bounce, 0, 0, 18.8 * sz + bounce, 8.2 * sx, 0.8, ['b', 'c', 'd'], 12, { noInk: 1 });

    // Small cute black bead eyes higher on front
    dot3(13.6 * sx, 9.2 * sx, 1.4 + bounce, 'K', 2, 20, 1, 5.4);
    dot3(13.8 * sx, 9.4 * sx, 2.1 + bounce, 'W', 0, 22, 1, 6.0);
    dot3(16.9 * sx, 1.8 * sx, 1.4 + bounce, 'K', 2, 20, 1, 5.4);
    dot3(17.1 * sx, 2.0 * sx, 2.1 + bounce, 'W', 0, 22, 1, 6.0);

    // Extra glossy chrome specular spot
    dot3(-6.4 * sx, 10.6 * sx, 7.6 * sz + bounce, 'W', 1, 25, 1, 4.6);
    dot3(-9.0 * sx, 8.0 * sx, 5.2 * sz + bounce, 's', 1, 25, 1, 4.6);

    flush(4.0, true);
    return canvas;
  };
})();
return silverslime_iso;
}
]);
