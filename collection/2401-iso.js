window.pixelBatch("2401-iso",[
function(){
const minotaur_iso = (() => {
  // ミノタウロス　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#251728",
    "Q": "#3a1a22",
    "a": "#4e231c",
    "b": "#7c3c28",
    "c": "#ac5d36",
    "d": "#d88952",
    "e": "#351c1b",
    "f": "#56302a",
    "g": "#7c4b39",
    "h": "#7c7696",
    "i": "#b7b6cd",
    "j": "#e8e8f2",
    "W": "#fffdf5",
    "l": "#9e571d",
    "m": "#df9b26",
    "n": "#ffe46b",
    "p": "#5d2a34",
    "q": "#9e4c56",
    "r": "#d97c82",
    "y": "#ffdf33"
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
    const br = Math.sin(ph);
    const br2 = Math.sin(ph * 2);
    const lift = br * 1.4;
    const furR = ['a', 'b', 'c', 'd'];
    const loinR = ['e', 'f', 'g'];
    const hornR = ['h', 'i', 'j', 'W'];
    const goldR = ['l', 'm', 'n'];
    const snoutR = ['p', 'q', 'r'];
    const hoofR = ['K', 'e', 'f'];

    // Hooves & stout legs
    const legL = { x: -3.5, y: 6.2 }, legR = { x: 4.5, y: -5.8 };
    cap(legR.x, legR.y, -20, legR.x + 0.4, legR.y, -16.5, 4.2, 3.6, hoofR, 10);
    cap(legR.x + 0.4, legR.y, -16, legR.x + 0.2, legR.y, -7, 3.5, 4.6, furR, 10);
    cap(legR.x + 0.2, legR.y, -7, 1.5, -3.5, -1, 4.6, 5.2, furR, 11);
    cap(legL.x, legL.y, -20, legL.x + 0.5, legL.y, -16.5, 4.4, 3.8, hoofR, 12);
    cap(legL.x + 0.5, legL.y, -16, legL.x, legL.y, -7, 3.7, 4.8, furR, 12);
    cap(legL.x, legL.y, -7, -1.0, 3.5, -1, 4.8, 5.4, furR, 13);

    // Loincloth + front flap + rear tail
    ell(0, 0, -1.5, 7.6, 9.2, 5.0, loinR, 20);
    box(5.6, 1.5, -5.8, 2.0, 3.8, 5.2, loinR, 21, { rot: [0, 0.2, 0.2] });
    cap(-7.5, -1, -1, -12, -1.5, -6, 1.6, 1.1, furR, 22, { noInk: 1 });
    ell(-12.5, -1.6 + br * 1.1, -7.2, 1.8, 1.8, 2.4, hoofR, 23);

    // Belt with bright gold buckle
    cyl(0, 0, 0.2, 3.5, 8.6, 8.8, loinR, 24, {
      fn: (lx, ly, lz, nx, ny, nz, nd, hf, px, py) => {
        if (lx > 6.2 && Math.abs(ly - 1.5) < 2.4) return shade(goldR, nd + 0.4, px, py);
        return shade(loinR, nd, px, py);
      }
    });

    // Broad muscular chest & shoulders
    ell(0.5, 0, 10.5 + lift, 8.6, 11.2, 9.8 + br * 0.6, furR, 30, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (lx > 4.5 && lz > -1.5 && lz < 4.5 && Math.abs(ly) < 5.5) {
          return shade(['b', 'c', 'd', 'd'], nd + 0.25, px, py);
        }
        return shade(furR, nd, px, py);
      }
    });
    ell(-2.0, 0, 17.5 + lift, 6.2, 9.0, 4.8, furR, 31);

    // Arms
    const armSw = br * 1.5;
    ell(1.5, -11.5, 14.5 + lift, 5.2, 4.6, 4.8, furR, 40);
    cap(2.0, -12.5, 13.0 + lift, 6.5, -14.0, 4.5 + armSw * 0.5, 4.0, 3.6, furR, 41);
    cap(6.5, -14.0, 4.5 + armSw * 0.5, 10.5, -11.5, -1.5 + armSw, 3.7, 3.5, furR, 42);
    ell(11.4, -10.8, -2.5 + armSw, 3.7, 3.5, 3.4, ['a', 'b', 'c'], 43);

    ell(0.5, 11.5, 14.8 + lift, 5.6, 5.0, 5.2, furR, 45);
    cap(0.8, 12.6, 13.0 + lift, 2.2, 15.2, 4.2 + armSw * 0.6, 4.4, 3.9, furR, 46);
    cap(2.2, 15.2, 4.2 + armSw * 0.6, 7.6, 13.8, -2.0 + armSw, 4.0, 3.8, furR, 47);
    ell(8.6, 13.2, -3.0 + armSw, 4.0, 3.8, 3.6, furR, 48);

    // Bull head (+X down-right)
    const hx = 4.2, hz = 21.8 + lift * 1.15;
    ell(hx, 0, hz, 6.8, 6.5, 6.0, furR, 50);
    const snD = br2 * 0.55;
    ell(hx + 6.4, 0, hz - 2.0 + snD, 4.5, 4.8, 3.4, snoutR, 51);
    // Gold nose ring
    for (let a = 0; a < 10; a++) {
      const ang = -0.3 + (a / 9) * (Math.PI + 0.6);
      const rx = hx + 9.4 + Math.sin(ang) * 1.2;
      const ry = Math.cos(ang) * 2.1;
      const rz = hz - 3.6 + snD - Math.sin(ang) * 2.4;
      dot3(rx, ry, rz, a < 4 ? 'n' : 'm', 0, 52, 1, 2.4);
    }
    // Nostrils
    dot3(hx + 9.9, 1.9, hz - 1.5 + snD, 'K', 0, 53, 1, 2.5);
    dot3(hx + 9.9, -1.6, hz - 1.5 + snD, 'K', 0, 53, 1, 2.5);
    // Brows & crisp glowing yellow eyes
    ell(hx + 4.0, 3.6, hz + 2.2, 2.0, 1.6, 1.0, ['a', 'b'], 54, { noInk: 1 });
    ell(hx + 4.2, -3.2, hz + 2.2, 2.0, 1.6, 1.0, ['a', 'b'], 54, { noInk: 1 });
    dot3(hx + 4.8, 4.1, hz + 0.7, 'K', 1, 55, 1, 2.8);
    dot3(hx + 5.0, 4.2, hz + 0.9, 'y', 0, 56, 1, 3.2);
    dot3(hx + 5.6, -2.5, hz + 0.8, 'K', 1, 55, 1, 2.8);
    dot3(hx + 5.8, -2.3, hz + 1.0, 'y', 0, 56, 1, 3.2);

    // Sweeping white horns
    for (const sgn of [-1, 1]) {
      cap(hx - 0.5, sgn * 5.2, hz + 3.0, hx - 1.2, sgn * 10.6, hz + 5.2, 2.5, 1.9, hornR, 60);
      cap(hx - 1.2, sgn * 10.6, hz + 5.2, hx + 1.8, sgn * 12.2, hz + 10.0, 1.9, 1.1, hornR, 60);
      cap(hx + 1.8, sgn * 12.2, hz + 10.0, hx + 3.8, sgn * 10.6, hz + 13.0, 1.1, 0.4, hornR, 60);
      cap(hx - 1.2, sgn * 5.6, hz + 0.4, hx - 3.0, sgn * 9.8, hz - 0.4, 1.8, 0.9, furR, 61, { noInk: 1 });
    }

    flush(3.6, true);
    return canvas;
  };
})();
return minotaur_iso;
},
function(){
const centaur_iso = (() => {
  // ケンタウロス　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#251728",
    "Q": "#3a1a22",
    "a": "#4a2117",
    "b": "#7b3822",
    "c": "#b05931",
    "d": "#da8449",
    "e": "#351c17",
    "f": "#5a3122",
    "g": "#824b31",
    "s": "#8c5136",
    "u": "#c67d54",
    "v": "#efb182",
    "w": "#ffe0ba",
    "h": "#5a6070",
    "i": "#8f98ab",
    "j": "#c4cddc",
    "m": "#2d543e",
    "n": "#4b8a60",
    "p": "#80bf86",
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

  S = 0.99;
  CX = 42;
  CY = 46;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const sw = Math.sin(ph);
    const stepL = Math.max(0, Math.sin(ph)) * 4.2;
    const stepR = Math.max(0, Math.sin(ph + Math.PI)) * 4.2;
    const bob = Math.sin(ph * 2) * 0.8;
    const horseR = ['a', 'b', 'c', 'd'];
    const hairR = ['e', 'f', 'g'];
    const skinR = ['s', 'u', 'v', 'w'];
    const hoofR = ['h', 'i', 'j'];
    const wrapR = ['m', 'n', 'p'];

    // Four horse legs (front hooves pawing alternately)
    const legs = [
      [-12, -5.2, 0],
      [-12, 5.2, 0],
      [7, -5.0, stepR],
      [7, 5.0, stepL]
    ];
    for (let k = 0; k < 4; k++) {
      const [lx, ly, up] = legs[k];
      const fx = lx + (up > 0.2 ? up * 0.7 : 0);
      cap(fx, ly, -19 + up, fx, ly, -15.5 + up, 2.5, 2.1, hoofR, 10 + k);
      cap(fx, ly, -15.5 + up, lx - 0.5, ly, -6 + up * 0.4, 1.9, 2.6, horseR, 10 + k);
      cap(lx - 0.5, ly, -6 + up * 0.4, lx, ly * 0.85, 2.5, 2.6, 3.6, horseR, 10 + k);
    }

    // Flowing chestnut tail swaying behind
    const ts = sw * 4.0;
    cap(-15, 0, 5, -21, ts * 0.55, 1.5, 2.6, 3.0, hairR, 20);
    cap(-21, ts * 0.55, 1.5, -25, ts * 1.05, -6.0, 3.0, 2.4, hairR, 20);
    cap(-25, ts * 1.05, -6.0, -24, ts * 1.35, -12.5, 2.2, 0.9, hairR, 20, { noInk: 1 });

    // Horse barrel torso
    ell(-2.5, 0, 4.5 + bob, 14.0, 8.2, 7.6, horseR, 30);
    ell(-10.5, 0, 5.5 + bob, 6.8, 7.4, 7.0, horseR, 30);
    ell(6.0, 0, 6.2 + bob, 6.8, 7.4, 7.2, horseR, 30);

    // Green woven sash at seam
    cyl(7.0, 0, 10.0 + bob, 14.2 + bob, 7.6, 5.8, wrapR, 35);

    // Muscular human torso rising vertically
    const tx = 7.4, tz = 19.2 + bob;
    ell(tx, 0, tz, 4.5, 6.2, 6.6, skinR, 40);
    // Diagonal green strap across chest
    cap(tx + 3.2, 4.2, tz - 3.2, tx + 1.0, -4.2, tz + 2.2, 1.2, 1.2, wrapR, 41, { noInk: 1 });

    // Human arms held clearly away from face!
    cap(tx + 0.5, -6.8, tz + 3.2, tx + 3.2, -9.8, tz - 2.5, 2.3, 1.9, skinR, 42);
    cap(tx + 3.2, -9.8, tz - 2.5, tx + 6.8, -9.2, tz - 4.8 + sw * 0.9, 1.9, 1.7, skinR, 43);
    cap(tx - 0.5, 6.8, tz + 3.2, tx + 0.8, 10.2, tz - 2.2, 2.4, 2.0, skinR, 44);
    cap(tx + 0.8, 10.2, tz - 2.2, tx + 4.8, 9.6, tz - 3.2 - sw * 0.9, 2.0, 1.8, skinR, 45);

    // Neck connecting cleanly to head
    cap(tx + 0.2, 0, tz + 5.2, tx + 0.6, 0, tz + 8.5, 2.4, 2.2, skinR, 48);

    // Flowing long chestnut hair trailing behind neck/back (stays behind hx!)
    const hs = sw * 2.5;
    cap(tx - 2.6, 0, tz + 12.2, tx - 8.2, hs * 0.5, tz + 5.5, 4.4, 3.8, hairR, 52);
    cap(tx - 8.2, hs * 0.5, tz + 5.5, tx - 13.0, hs, tz - 0.5, 3.6, 2.0, hairR, 52);

    // Clear human head facing +X down-right
    const hx = tx + 1.0, hz = tz + 11.4;
    ell(hx, 0, hz, 4.8, 4.6, 5.0, skinR, 50);
    // Hair cap sitting on top & back of skull (doesn't bury face!)
    ell(hx - 1.6, 0, hz + 2.4, 4.5, 4.8, 3.8, hairR, 54);
    cap(hx + 0.6, 3.6, hz + 3.2, hx + 2.2, 4.4, hz + 0.6, 1.3, 0.8, hairR, 55, { noInk: 1 });
    // Clear eyes, nose & mouth
    dot3(hx + 3.2, 3.4, hz + 0.5, 'K', 1, 56, 1, 3.0);
    dot3(hx + 3.4, 3.5, hz + 0.9, 'W', 0, 57, 1, 3.4);
    dot3(hx + 4.4, -1.6, hz + 0.5, 'K', 1, 56, 1, 3.0);
    dot3(hx + 4.5, -1.5, hz + 0.9, 'W', 0, 57, 1, 3.4);
    dot3(hx + 4.9, 1.1, hz - 1.2, 's', 0, 58, 1, 2.8);
    dot3(hx + 4.5, 1.2, hz - 2.4, 'b', 0, 58, 1, 2.8);

    flush(3.5, true);
    return canvas;
  };
})();
return centaur_iso;
},
function(){
const griffin_iso = (() => {
  // グリフォン　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#251728",
    "Q": "#3a222c",
    "a": "#7e86a8",
    "b": "#b7c0db",
    "c": "#e2e8f6",
    "d": "#fffef8",
    "e": "#7a431d",
    "f": "#b86c25",
    "g": "#e8a234",
    "h": "#ffd866",
    "i": "#8c5115",
    "j": "#cf841d",
    "l": "#ffc83d",
    "m": "#5e3018",
    "n": "#995424",
    "y": "#ffd23f",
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

  S = 0.91;
  CX = 41;
  CY = 50;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const flp = Math.sin(ph);
    const bk = Math.sin(ph * 2) * 0.7;
    const blink = t >= 34 && t < 37;
    const whiteR = ['a', 'b', 'c', 'd'];
    const goldR = ['e', 'f', 'g', 'h'];
    const beakR = ['i', 'j', 'l'];
    const tuftR = ['m', 'n', 'f'];

    // Hind lion legs & front eagle talons
    for (const sgn of [-1, 1]) {
      const ly = sgn * 5.2;
      cap(-10, ly, -15, -10, ly, -11.5, 2.8, 2.4, goldR, 10 + (sgn > 0 ? 1 : 0));
      cap(-10, ly, -11.5, -11, ly, -3, 2.4, 3.4, goldR, 10 + (sgn > 0 ? 1 : 0));
      ell(-9, ly * 0.85, -1, 4.4, 3.8, 4.4, goldR, 12 + (sgn > 0 ? 1 : 0));
      const fy = sgn * 4.8;
      cap(6.5, fy, -14.5, 9.4, fy, -14.8, 1.5, 0.8, beakR, 14 + (sgn > 0 ? 1 : 0), { noInk: 1 });
      cap(6.5, fy, -14.5, 7.2, fy + sgn * 2.2, -14.8, 1.3, 0.7, beakR, 14 + (sgn > 0 ? 1 : 0), { noInk: 1 });
      cap(6.5, fy, -14.5, 6.2, fy, -5, 2.0, 2.4, beakR, 15 + (sgn > 0 ? 1 : 0));
      cap(6.2, fy, -5, 6.0, fy * 0.9, 2, 2.8, 3.8, whiteR, 16 + (sgn > 0 ? 1 : 0));
    }

    // Lion tail curling up-back
    const ts = flp * 2.5;
    cap(-13, 0, 2, -20, ts * 0.5, 4, 1.8, 1.4, goldR, 20);
    cap(-20, ts * 0.5, 4, -22, ts, 11.5, 1.4, 1.2, goldR, 20);
    ell(-22, ts, 13.5, 2.6, 2.4, 3.6, tuftR, 21);

    // Golden lion torso + white feathered chest ruff
    ell(-2.5, 0, 3.0, 12.2, 7.6, 6.8, goldR, 30);
    ell(5.5, 0, 5.2, 7.4, 7.4, 7.2, whiteR, 31);
    ell(10.0, 0, 4.0, 4.2, 6.0, 5.2, whiteR, 32);

    // Grand white feathered wings swept outward nicely
    for (const sgn of [-1, 1]) {
      const pidW = sgn < 0 ? 40 : 45;
      const spread = 14.5 + flp * 3.8;
      const upZ = 17.0 + flp * 5.6;
      const p0 = [3.5, sgn * 5.2, 8.5];
      const p1 = [-2.5, sgn * (spread * 0.65), upZ + 2.0];
      const p2 = [-13.5, sgn * (spread * 1.08), upZ + 3.0];
      const p3 = [-16.0, sgn * (spread * 0.88), upZ - 6.0];
      const p4 = [-7.0, sgn * (spread * 0.48), 9.0 + flp * 1.8];
      poly([p0, p1, p2, p3, p4], whiteR, pidW, { twoSided: true });
      cap(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], 2.2, 1.8, whiteR, pidW);
      cap(p1[0], p1[1], p1[2], p2[0], p2[1], p2[2], 1.8, 1.2, whiteR, pidW);
      for (let f = 0; f < 4; f++) {
        const q = f / 3;
        const bx = p2[0] * (1 - q) + p4[0] * q;
        const by = p2[1] * (1 - q) + p4[1] * q;
        const bz = p2[2] * (1 - q) + p4[2] * q;
        cap(bx, by, bz, bx - 4.0, by + sgn * 1.3, bz - 2.4 + q * 1.2, 2.0, 0.7, ['a', 'b', 'c'], pidW + 1, { noInk: 1 });
      }
    }

    // Proud white eagle neck & head
    const hz = 16.5 + bk;
    cap(7.5, 0, 7.8, 10.5, 0, hz - 2.0, 5.2, 4.4, whiteR, 50);
    ell(11.0, 0, hz, 5.4, 5.0, 4.8, whiteR, 51);
    for (const sgn of [-1, 1]) {
      cap(9.0, sgn * 3.5, hz + 3.2, 5.8, sgn * 4.8, hz + 6.8, 1.6, 0.4, whiteR, 52, { noInk: 1 });
    }
    cap(15.0, 0, hz - 0.6 + bk * 0.4, 21.0, 0, hz - 1.6 + bk * 0.6, 2.8, 1.3, beakR, 53);
    cap(21.0, 0, hz - 1.6 + bk * 0.6, 22.0, 0, hz - 4.2 + bk * 0.6, 1.2, 0.4, beakR, 53, { noInk: 1 });

    if (blink) {
      dot3(13.8, 4.0, hz + 0.6, 'K', 0, 55, 1, 2.6);
      dot3(12.6, 4.3, hz + 0.6, 'K', 0, 55, 1, 2.6);
    } else {
      dot3(13.4, 4.2, hz + 0.8, 'K', 1, 55, 1, 2.8);
      dot3(13.7, 4.3, hz + 0.9, 'y', 0, 56, 1, 3.2);
    }

    flush(3.6, true);
    return canvas;
  };
})();
return griffin_iso;
},
function(){
const pegasus_iso = (() => {
  // ペガサス　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#251728",
    "Q": "#4a5275",
    "a": "#7a88ad",
    "b": "#adb9d9",
    "c": "#d8e2f6",
    "d": "#fffef8",
    "e": "#2e62a0",
    "f": "#549cd9",
    "g": "#94d2fa",
    "h": "#daf5ff",
    "i": "#646a8c",
    "j": "#98a0c0",
    "l": "#cfd6eb",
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

  S = 0.88;
  CX = 42;
  CY = 51;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const flp = Math.sin(ph);
    const wave = Math.sin(ph + 0.8);
    const blink = t >= 38 && t < 41;
    const whiteR = ['a', 'b', 'c', 'd'];
    const maneR = ['e', 'f', 'g', 'h'];
    const hoofR = ['i', 'j', 'l'];

    const legPts = [[-11, -4.6], [-11, 4.6], [7.5, -4.4], [7.5, 4.4]];
    for (let k = 0; k < 4; k++) {
      const [lx, ly] = legPts[k];
      const lift = k === 3 ? Math.max(0, flp) * 2.0 : 0;
      cap(lx, ly, -17 + lift, lx, ly, -14 + lift, 2.3, 1.9, hoofR, 10 + k);
      cap(lx, ly, -14 + lift, lx, ly, -4 + lift * 0.4, 1.8, 2.4, whiteR, 10 + k);
      cap(lx, ly, -4 + lift * 0.4, lx, ly * 0.88, 3, 2.5, 3.4, whiteR, 10 + k);
    }

    // Flowing sky-blue tail
    const ts = wave * 3.4;
    cap(-13, 0, 5, -20, ts * 0.5, 3, 2.4, 3.0, maneR, 20);
    cap(-20, ts * 0.5, 3, -24, ts, -5.5, 3.0, 2.2, maneR, 20);
    cap(-24, ts, -5.5, -22, ts * 1.2, -12, 2.0, 0.8, maneR, 20, { noInk: 1 });

    // Pure white horse torso
    ell(-2.0, 0, 4.5, 13.0, 7.6, 7.0, whiteR, 30);
    ell(-9.5, 0, 5.5, 6.2, 6.8, 6.4, whiteR, 30);
    ell(6.2, 0, 6.2, 6.4, 6.8, 6.6, whiteR, 30);

    // Big pure white feathered wings
    for (const sgn of [-1, 1]) {
      const pidW = sgn < 0 ? 40 : 45;
      const spread = 13.5 + flp * 3.8;
      const upZ = 18.0 + flp * 6.0;
      const p0 = [2.5, sgn * 5.0, 8.8];
      const p1 = [-1.8, sgn * (spread * 0.6), upZ + 2.5];
      const p2 = [-13.5, sgn * spread, upZ + 4.2];
      const p3 = [-16.2, sgn * (spread * 0.82), upZ - 5.8];
      const p4 = [-7.2, sgn * (spread * 0.42), 9.0 + flp * 1.8];
      poly([p0, p1, p2, p3, p4], whiteR, pidW, { twoSided: true });
      cap(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], 2.1, 1.7, whiteR, pidW);
      cap(p1[0], p1[1], p1[2], p2[0], p2[1], p2[2], 1.7, 1.1, whiteR, pidW);
      for (let f = 0; f < 4; f++) {
        const q = f / 3;
        const bx = p2[0] * (1 - q) + p4[0] * q;
        const by = p2[1] * (1 - q) + p4[1] * q;
        const bz = p2[2] * (1 - q) + p4[2] * q;
        cap(bx, by, bz, bx - 4.0, by + sgn * 1.2, bz - 2.2 + q, 1.9, 0.7, ['a', 'b', 'c'], pidW + 1, { noInk: 1 });
      }
    }

    // Arched neck & vivid pale-blue mane
    const hb = Math.sin(ph) * 1.0;
    cap(7.5, 0, 7.5, 11.8, 0, 17.5 + hb, 5.0, 3.6, whiteR, 50);
    for (let i = 0; i < 5; i++) {
      const q = i / 4;
      const mx = 6.2 + q * 4.2;
      const mz = 10.5 + q * 11.5 + hb * q;
      const mw = Math.sin(ph + i * 0.8) * 1.4;
      cap(mx, 0, mz, mx - 5.2, mw, mz - 1.5, 2.3, 1.0, maneR, 51, { noInk: 1 });
    }

    // Horse head facing +X (no horn!)
    const hx = 13.0, hz = 19.8 + hb;
    ell(hx, 0, hz, 4.8, 4.2, 4.1, whiteR, 52);
    cap(hx + 2.5, 0, hz - 0.8, hx + 8.6, 0, hz - 2.2, 2.8, 2.1, whiteR, 53);
    cap(hx + 0.8, 0.2, hz + 3.8, hx + 4.4, 1.6, hz + 1.8, 1.9, 0.7, maneR, 54, { noInk: 1 });
    for (const sgn of [-1, 1]) {
      cap(hx - 1.5, sgn * 2.5, hz + 3.0, hx - 2.8, sgn * 3.5, hz + 7.4, 1.3, 0.4, whiteR, 55, { noInk: 1 });
    }
    dot3(hx + 9.2, 1.0, hz - 1.7, 'a', 0, 56, 1, 2.2);
    if (blink) {
      dot3(hx + 2.4, 3.7, hz + 0.4, 'K', 0, 57, 1, 2.6);
      dot3(hx + 1.3, 3.9, hz + 0.4, 'K', 0, 57, 1, 2.6);
    } else {
      dot3(hx + 2.1, 3.8, hz + 0.6, 'K', 1, 57, 1, 2.6);
      dot3(hx + 2.4, 4.0, hz + 0.9, 'W', 0, 58, 1, 3.0);
    }

    flush(3.5, true);
    return canvas;
  };
})();
return pegasus_iso;
},
function(){
const cerberus_iso = (() => {
  // ケルベロス　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#1a1220",
    "Q": "#120b18",
    "a": "#2c243a",
    "b": "#443a59",
    "c": "#61567d",
    "d": "#877aa8",
    "e": "#4e546b",
    "f": "#818ba8",
    "g": "#bcc6de",
    "r": "#8c1828",
    "s": "#e62e3d",
    "u": "#ff7a70",
    "W": "#fff0e6",
    "t": "#e0e4f2"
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
  CX = 40;
  CY = 48;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const furR = ['a', 'b', 'c', 'd'];
    const steelR = ['e', 'f', 'g'];

    const legs = [[-11, -5.5], [-11, 5.5], [7, -5.6], [7, 5.6]];
    for (let k = 0; k < 4; k++) {
      const [lx, ly] = legs[k];
      cap(lx, ly, -15, lx + 1.8, ly, -13.5, 2.8, 2.3, furR, 10 + k);
      cap(lx + 0.5, ly, -13.5, lx, ly, -4.5, 2.4, 3.0, furR, 10 + k);
      cap(lx, ly, -4.5, lx, ly * 0.85, 2.5, 3.2, 4.0, furR, 10 + k);
    }

    const tw = Math.sin(ph) * 4.8;
    cap(-13, 0, 2, -20, tw * 0.5, 7.5, 3.2, 2.6, furR, 20);
    cap(-20, tw * 0.5, 7.5, -24, tw, 12.5, 2.5, 1.5, furR, 20);

    ell(-2, 0, 3.0, 12.5, 8.6, 7.4, furR, 30);
    ell(6.2, 0, 4.8, 7.8, 9.6, 7.8, furR, 30);

    // Three clearly fanned dog heads + iron-studded steel collars
    const heads = [
      { ox: 10.5, oy: -10.0, oz: 12.8, phase: 2.1, pid: 40 },
      { ox: 14.2, oy: -0.5, oz: 17.5, phase: 0.0, pid: 50 },
      { ox: 10.5, oy: 10.0, oz: 10.4, phase: 4.2, pid: 60 }
    ];
    for (let h = 0; h < 3; h++) {
      const hd = heads[h];
      const bob = Math.sin(ph + hd.phase) * 2.0;
      const hx = hd.ox, hy = hd.oy, hz = hd.oz + bob;
      cap(7.2, hy * 0.55, 6.0, hx - 2.0, hy, hz - 1.5, 4.0, 3.3, furR, hd.pid);
      const cx0 = 7.2 * 0.35 + (hx - 2.0) * 0.65;
      const cy0 = hy * 0.85;
      const cz0 = 6.0 * 0.35 + (hz - 1.5) * 0.65;
      ell(cx0, cy0, cz0, 4.5, 4.4, 2.4, steelR, hd.pid + 1);
      dot3(cx0 + 3.6, cy0 + 2.6, cz0, 'g', 0, hd.pid + 2, 1, 2.4);
      dot3(cx0 + 3.6, cy0 - 1.8, cz0, 'g', 0, hd.pid + 2, 1, 2.4);
      ell(hx, hy, hz, 5.2, 4.6, 4.4, furR, hd.pid + 3);
      cap(hx + 2.6, hy, hz - 0.8, hx + 8.0, hy, hz - 1.8, 2.9, 2.1, furR, hd.pid + 4);
      dot3(hx + 6.9, hy + 1.6, hz - 2.8, 't', 0, hd.pid + 5, 1, 2.5);
      for (const es of [-1, 1]) {
        cap(hx - 1.8, hy + es * 2.9, hz + 3.0, hx - 3.6, hy + es * 4.0, hz + 7.6, 1.6, 0.5, furR, hd.pid + 6, { noInk: 1 });
      }
      dot3(hx + 3.5, hy + 3.1, hz + 0.8, 's', 1, hd.pid + 7, 1, 2.8);
      dot3(hx + 3.7, hy + 3.2, hz + 1.0, 'u', 0, hd.pid + 8, 1, 3.2);
      dot3(hx + 4.2, hy - 2.0, hz + 0.8, 's', 0, hd.pid + 7, 1, 2.8);
    }

    flush(3.4, true);
    return canvas;
  };
})();
return cerberus_iso;
},
function(){
const hydra_iso = (() => {
  // ヒュドラ　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#181a24",
    "Q": "#0d2621",
    "a": "#123b32",
    "b": "#1d6647",
    "c": "#359b5c",
    "d": "#74cc73",
    "e": "#2d7b74",
    "f": "#4ec0a8",
    "g": "#9cf0d4",
    "h": "#5e733b",
    "i": "#b8c966",
    "j": "#ecfa9c",
    "r": "#9e1931",
    "s": "#f03e4f",
    "u": "#ff948a",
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
  CX = 40;
  CY = 50;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const bodyR = ['a', 'b', 'c', 'd'];
    const finR = ['e', 'f', 'g'];
    const bellyR = ['h', 'i', 'j'];
    const tongR = ['r', 's', 'u'];

    const coil = [
      [-19, -6, 8], [-20, 2, -2], [-15, 10, -10], [-4, 11, -12],
      [6, 6, -10], [4, -4, -6], [-4, -6, -1], [-1, -1, 4]
    ];
    for (let k = 0; k < coil.length - 1; k++) {
      const p0 = coil[k], p1 = coil[k + 1];
      const r0 = 2.0 + k * 0.72, r1 = 2.0 + (k + 1) * 0.72;
      cap(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], r0, r1, bodyR, 10 + (k >> 1));
    }
    // Finned tail tip
    cap(-19, -6, 8, -22, -7, 13.5, 1.8, 0.4, finR, 15, { noInk: 1 });

    ell(2, 0, -2, 8.8, 9.5, 8.2, bodyR, 20, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (lx > 2.5 && lz < 2.5) return shade(bellyR, nd + 0.15, px, py);
        return shade(bodyR, nd, px, py);
      }
    });

    for (let k = 0; k < 5; k++) {
      const wv = Math.sin(ph + k * 1.1) * 1.3;
      const fx = -16 + k * 4.2, fy = 7 - k * 2.5, fz = -4 + k * 2.6 + wv;
      cap(fx, fy, fz, fx - 2.5, fy, fz + 5.2, 2.0, 0.5, finR, 25, { noInk: 1 });
    }

    // Three cleanly separated necks & heads
    const necks = [
      { bx: -1, by: -6.5, bz: 3, mx: 5, my: -12.5, mz: 13.5, hx: 12, hy: -12.5, hz: 22.5, ph: 2.0, pid: 40 },
      { bx: 2, by: -0.5, bz: 4, mx: 9, my: -1.0, mz: 16.5, hx: 16, hy: -1.0, hz: 27.0, ph: 0.0, pid: 50 },
      { bx: 4, by: 6.5, bz: 2, mx: 10, my: 11.5, mz: 9.0, hx: 16, hy: 12.0, hz: 14.0, ph: 4.1, pid: 60 }
    ];
    for (let i = 0; i < 3; i++) {
      const nk = necks[i];
      const sw = Math.sin(ph + nk.ph) * 2.6;
      const fwd = Math.cos(ph + nk.ph) * 1.6;
      const mx = nk.mx + fwd * 0.5, my = nk.my + sw * 0.5, mz = nk.mz;
      const hx = nk.hx + fwd, hy = nk.hy + sw, hz = nk.hz;
      cap(nk.bx, nk.by, nk.bz, mx, my, mz, 4.3, 3.5, bodyR, nk.pid, {
        fn: (h, wb, wc, wz, nx, ny, nz, nd, px, py) => {
          if (nx > 0.45) return shade(bellyR, nd + 0.1, px, py);
          return shade(bodyR, nd, px, py);
        }
      });
      cap(mx, my, mz, hx - 2.5, hy, hz - 1.0, 3.4, 3.0, bodyR, nk.pid);
      cap(hx - 2.5, hy, hz + 2.0, hx - 6.8, hy, hz + 6.4, 1.8, 0.5, finR, nk.pid + 1, { noInk: 1 });
      ell(hx, hy, hz, 4.6, 3.8, 3.5, bodyR, nk.pid + 2);
      cap(hx + 2.2, hy, hz - 0.2, hx + 8.0, hy, hz - 0.8, 2.5, 1.8, bodyR, nk.pid + 3);
      const flick = Math.max(0, Math.sin(ph + nk.ph)) * 2.6;
      if (flick > 0.4) {
        cap(hx + 8.2, hy, hz - 1.4, hx + 11.2 + flick, hy, hz - 2.0, 0.7, 0.4, tongR, nk.pid + 4, { noInk: 1 });
      }
      dot3(hx + 2.6, hy + 3.1, hz + 1.0, 'K', 1, nk.pid + 5, 1, 2.6);
      dot3(hx + 2.8, hy + 3.2, hz + 1.1, 'y', 0, nk.pid + 6, 1, 3.0);
    }

    flush(3.4, true);
    return canvas;
  };
})();
return hydra_iso;
},
function(){
const medusa_iso = (() => {
  // メデューサ　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#1d1629",
    "Q": "#0f2e26",
    "a": "#133d33",
    "b": "#1e6e4e",
    "c": "#38a668",
    "d": "#78d984",
    "e": "#536245",
    "f": "#92aa68",
    "g": "#cedf95",
    "s": "#828ca8",
    "u": "#b7c2d9",
    "v": "#dfe6f5",
    "w": "#fcfdff",
    "p": "#592059",
    "q": "#993b8f",
    "r": "#db70c5",
    "y": "#ffd83b",
    "t": "#ff3b52",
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

  S = 1.04;
  CX = 40;
  CY = 50;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const sw = Math.sin(ph);
    const bob = sw * 0.9;
    const tailR = ['a', 'b', 'c', 'd'];
    const bellyR = ['e', 'f', 'g'];
    const skinR = ['s', 'u', 'v', 'w'];
    const clothR = ['p', 'q', 'r'];

    // Coiled deep-green serpent tail
    const coil = [
      [-18 + sw * 1.6, -3, -2], [-15, 7, -10], [-6, 11, -13],
      [4, 8, -11], [7, -2, -7], [3, -6, -1], [0, -1, 4]
    ];
    for (let k = 0; k < coil.length - 1; k++) {
      const p0 = coil[k], p1 = coil[k + 1];
      const r0 = 1.6 + k * 0.85, r1 = 1.6 + (k + 1) * 0.85;
      cap(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], r0, r1, tailR, 10 + (k >> 1), {
        fn: (h, wb, wc, wz, nx, ny, nz, nd, px, py) => {
          if (nx > 0.5 && k >= 3) return shade(bellyR, nd + 0.1, px, py);
          return shade(tailR, nd, px, py);
        }
      });
    }

    // Purple draped waist sash
    cyl(0, 0, 4.8, 9.2, 5.8, 4.4, clothR, 25);

    // Pale slender torso + fitted purple top
    ell(0.5, 0, 13.0 + bob, 4.0, 5.0, 5.4, skinR, 30);
    cyl(0.6, 0, 12.2 + bob, 15.2 + bob, 4.5, 4.8, clothR, 31);

    // Arms poised out
    cap(0.5, -5.2, 15.6 + bob, 4.2, -9.0, 12.4 + bob, 1.9, 1.6, skinR, 35);
    cap(4.2, -9.0, 12.4 + bob, 8.2, -7.8, 13.8 + sw * 1.4, 1.6, 1.4, skinR, 36);
    cap(0.2, 5.2, 15.6 + bob, 2.2, 9.0, 10.6 + bob, 2.0, 1.7, skinR, 37);
    cap(2.2, 9.0, 10.6 + bob, 6.8, 7.6, 10.8 - sw * 1.4, 1.7, 1.4, skinR, 38);

    // Clear neck & pale human face facing +X down-right
    cap(0.6, 0, 17.6 + bob, 1.0, 0, 20.6 + bob, 2.1, 1.9, skinR, 39);
    const hx = 1.4, hz = 23.0 + bob;
    ell(hx, 0, hz, 4.9, 4.7, 5.0, skinR, 40);
    // Sharp eyes & crimson lips clearly projected above cheek surface
    dot3(hx + 3.0, 3.6, hz + 0.3, 'K', 1, 41, 1, 3.0);
    dot3(hx + 3.2, 3.7, hz + 0.4, 'y', 0, 42, 1, 3.4);
    dot3(hx + 4.5, -1.5, hz + 0.3, 'K', 1, 41, 1, 3.0);
    dot3(hx + 4.6, -1.4, hz + 0.4, 'y', 0, 42, 1, 3.4);
    dot3(hx + 4.7, 1.2, hz - 2.1, 't', 0, 43, 1, 3.0);

    // Crown of 7 writhing snakes fanning behind & around head (never hiding eyes!)
    for (let k = 0; k < 7; k++) {
      const ang = Math.PI * 0.45 + (k / 6) * Math.PI * 1.35; // sweep from +Y side around -X back to -Y side!
      const wv = Math.sin(ph + k * 1.15) * 2.0;
      const bx = hx + Math.cos(ang) * 2.8 - 1.0;
      const by = Math.sin(ang) * 3.0;
      const bz = hz + 3.6;
      const mx = hx + Math.cos(ang) * 8.0 + wv * 0.4 - 1.2;
      const my = Math.sin(ang) * 8.0 + wv * 0.6;
      const mz = hz + 6.4 + (k % 2 ? 2.4 : -0.4) + Math.cos(ph + k) * 1.3;
      const ex = mx + Math.cos(ang) * 3.8;
      const ey = my + Math.sin(ang) * 3.8;
      const ez = mz + 0.4 + Math.sin(ph + k * 1.7) * 1.6;
      cap(bx, by, bz, mx, my, mz, 1.5, 1.3, tailR, 50 + k, { noInk: 1 });
      cap(mx, my, mz, ex, ey, ez, 1.3, 1.1, tailR, 50 + k, { noInk: 1 });
      ell(ex, ey, ez, 1.8, 1.5, 1.3, ['b', 'c', 'd'], 60 + k, { noInk: 1 });
      if (k % 2 === 0) dot3(ex + 1.0, ey + 0.7, ez + 0.3, 'y', 0, 70, 1, 2.8);
      if (k === 1 || k === 5) dot3(ex + 2.2, ey, ez - 0.3, 't', 0, 71, 1, 2.6);
    }

    flush(3.4, true);
    return canvas;
  };
})();
return medusa_iso;
},
function(){
const vampire_iso = (() => {
  // ヴァンパイア　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#16111f",
    "Q": "#110b19",
    "a": "#231e30",
    "b": "#38304d",
    "c": "#554970",
    "d": "#796a99",
    "e": "#5d1226",
    "f": "#9e1c38",
    "g": "#e0364c",
    "h": "#ff7a7a",
    "s": "#8c91ad",
    "u": "#c5cadd",
    "v": "#e8eaf5",
    "w": "#fffefe",
    "l": "#e0b438",
    "m": "#fff08a",
    "r": "#ff2e47",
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

  S = 1.24;
  CX = 42;
  CY = 49;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const sw = Math.sin(ph);
    const bob = sw * 0.9;
    const blink = t >= 34 && t < 37;
    const suitR = ['a', 'b', 'c', 'd'];
    const redR = ['e', 'f', 'g', 'h'];
    const skinR = ['s', 'u', 'v', 'w'];

    // Legs & pointed dress boots
    for (const sgn of [-1, 1]) {
      cap(0, sgn * 3.0, -17.5, 1.5, sgn * 3.0, -15.5, 2.5, 2.1, ['K', 'a', 'b'], 10 + (sgn > 0 ? 1 : 0));
      cap(0, sgn * 3.0, -15, 0, sgn * 2.8, -3.5, 2.2, 2.6, suitR, 12 + (sgn > 0 ? 1 : 0));
    }

    // Dramatic wide flaring cape with crimson inner lining
    const billow = sw * 3.2;
    const cTopL = [-2.5, 7.6, 11.8 + bob], cTopR = [-2.5, -7.6, 11.8 + bob];
    const cBotL = [-10.5 - billow, 14.2, -13.5], cBotM = [-15.5 - billow, 0, -15.0], cBotR = [-10.5 - billow, -14.2, -13.5];
    poly([cTopR, cTopL, cBotL, cBotM, cBotR], suitR, 20, { twoSided: true });
    quad([-1.2, 6.6, 10.8 + bob], [-1.2, -6.2, 10.8 + bob], [-7.5 - billow * 0.8, -11.5, -12.5], [-6.5 - billow * 0.8, 11.5, -12.5], redR, 21, { twoSided: true });

    // Tuxedo torso + white shirt + crimson vest + gold brooch
    ell(1.0, 0, 4.0 + bob, 4.8, 6.4, 8.6, suitR, 30, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (lx > 3.2 && Math.abs(ly) < 2.6) {
          if (lz > 2.5) return shade(skinR, nd + 0.3, px, py);
          return shade(redR, nd + 0.25, px, py);
        }
        return shade(suitR, nd, px, py);
      }
    });
    dot3(5.6, 0.2, 8.0 + bob, 'l', 1, 32, 1, 2.8);
    dot3(5.8, 0.4, 8.2 + bob, 'm', 0, 33, 1, 3.2);

    // High flared collar framing head cleanly
    const colPts = [[-4.0, -7.6, 17.5 + bob], [-5.2, 0, 20.8 + bob], [-4.0, 7.6, 17.5 + bob], [1.2, 6.2, 11.2 + bob], [1.2, -6.2, 11.2 + bob]];
    poly(colPts, redR, 35, { twoSided: true });
    cap(-4.0, 7.6, 17.5 + bob, -5.2, 0, 20.8 + bob, 1.3, 1.3, suitR, 36);
    cap(-5.2, 0, 20.8 + bob, -4.0, -7.6, 17.5 + bob, 1.3, 1.3, suitR, 36);

    // Arms
    cap(0.5, 6.8, 10.0 + bob, 3.0, 8.6, 2.5 + bob, 2.2, 1.9, suitR, 40);
    ell(3.5, 8.8, 1.2 + bob, 2.0, 1.9, 1.9, skinR, 41);
    cap(0.5, -6.8, 10.0 + bob, 5.2, -7.4, 5.8 + bob, 2.1, 1.8, suitR, 42);
    ell(6.0, -7.2, 5.6 + bob, 1.9, 1.8, 1.8, skinR, 43);

    // Pale aristocratic head + slick widow's peak hair
    const hx = 1.4, hz = 16.5 + bob;
    ell(hx, 0, hz, 4.9, 4.7, 5.0, skinR, 50);
    ell(hx - 1.2, 0, hz + 3.0, 4.7, 5.0, 3.1, ['K', 'a', 'b'], 51);
    dot3(hx + 3.8, 0.8, hz + 3.0, 'K', 1, 52, 1, 2.8);
    // Crisp glowing red eyes + brows + fanged smirk
    if (blink) {
      dot3(hx + 3.2, 3.6, hz + 0.3, 'K', 0, 55, 1, 3.0);
      dot3(hx + 4.4, -1.2, hz + 0.3, 'K', 0, 55, 1, 3.0);
    } else {
      dot3(hx + 3.1, 3.5, hz + 0.4, 'r', 1, 55, 1, 3.0);
      dot3(hx + 3.3, 3.6, hz + 0.6, 'W', 0, 56, 1, 3.4);
      dot3(hx + 4.4, -1.4, hz + 0.4, 'r', 1, 55, 1, 3.0);
      dot3(hx + 4.5, -1.3, hz + 0.6, 'W', 0, 56, 1, 3.4);
    }
    dot3(hx + 4.6, 1.1, hz - 2.1, 'K', 0, 57, 1, 2.9);
    dot3(hx + 4.4, 2.0, hz - 2.1, 'K', 0, 57, 1, 2.9);
    dot3(hx + 4.5, 2.1, hz - 2.8, 'w', 0, 58, 1, 3.2);
    dot3(hx + 4.8, 0.4, hz - 2.8, 'w', 0, 58, 1, 3.2);

    flush(3.4, true);
    return canvas;
  };
})();
return vampire_iso;
},
function(){
const lich_iso = (() => {
  // リッチ　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#181024",
    "Q": "#160c22",
    "a": "#2d1942",
    "b": "#522c75",
    "c": "#804ab0",
    "d": "#b580e0",
    "e": "#8c5718",
    "f": "#cf9023",
    "g": "#ffcb3d",
    "h": "#fff494",
    "s": "#7c7c99",
    "u": "#b8bad1",
    "v": "#e4e6f2",
    "w": "#fffef7",
    "m": "#1144b8",
    "n": "#2c8eff",
    "p": "#88e2ff",
    "W": "#ffffff",
    "r": "#b81d48"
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

  S = 1.16;
  CX = 41;
  CY = 49;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const floatZ = Math.sin(ph) * 2.5;
    const fl = Math.sin(ph * 2);
    const robeR = ['a', 'b', 'c', 'd'];
    const goldR = ['e', 'f', 'g', 'h'];
    const boneR = ['s', 'u', 'v', 'w'];

    // Floating tattered purple robe skirt
    cyl(0, 0, -13.5 + floatZ, 2.2 + floatZ, 10.0, 5.8, robeR, 10, {
      fn: (lx, ly, lz, nx, ny, nz, nd, hf, px, py) => {
        if (lz < 3.4) {
          const ang = Math.atan2(ly, lx);
          const jag = 1.6 + Math.sin(ang * 5 + ph) * 1.3;
          if (lz < jag) return null;
        }
        if (lx > 3.2 && Math.abs(ly) < 2.2) return shade(goldR, nd + 0.25, px, py);
        return shade(robeR, nd, px, py);
      }
    });
    ell(0.5, 0, 5.8 + floatZ, 5.4, 7.2, 6.2, robeR, 20);
    cyl(0.5, 0, 8.2 + floatZ, 11.4 + floatZ, 7.8, 5.8, goldR, 22);

    // Skeletal sleeves & bony hands
    cap(0.5, -7.2, 8.5 + floatZ, 4.2, -10.2, 5.2 + floatZ + fl, 3.0, 2.4, robeR, 30);
    ell(5.5, -10.4, 4.8 + floatZ + fl, 2.0, 1.8, 1.8, boneR, 31);
    cap(0.5, 7.2, 8.5 + floatZ, 4.5, 10.8, 4.0 + floatZ - fl, 3.2, 2.5, robeR, 32);
    ell(6.0, 10.8, 3.6 + floatZ - fl, 2.1, 1.9, 1.9, boneR, 33);

    // Pale skull head + grinning jaw
    const hx = 1.2, hz = 16.5 + floatZ;
    ell(hx, 0, hz, 5.0, 4.8, 5.2, boneR, 40);
    box(hx + 2.4, 0, hz - 3.4, 2.6, 2.8, 1.8, boneR, 41);
    dot3(hx + 4.8, 1.6, hz - 3.7, 'K', 0, 42, 1, 2.4);
    dot3(hx + 4.8, 0.2, hz - 3.7, 'K', 0, 42, 1, 2.4);
    dot3(hx + 4.8, -1.2, hz - 3.7, 'K', 0, 42, 1, 2.4);

    // Dark sockets + flickering blue flame eyes
    dot3(hx + 3.1, 3.2, hz + 0.3, 'K', 1, 45, 1, 2.8);
    dot3(hx + 4.3, -1.4, hz + 0.3, 'K', 1, 45, 1, 2.8);
    const ff = Math.sin(ph * 3) * 0.8;
    dot3(hx + 3.2, 3.3, hz + 0.4, 'm', 0, 46, 1, 3.2);
    dot3(hx + 3.3, 3.4, hz + 0.7, 'p', 0, 47, 1, 3.4);
    dot3(hx + 3.3, 3.4, hz + 1.9 + ff, 'p', 0, 47, 1, 3.4);
    dot3(hx + 4.4, -1.3, hz + 0.4, 'n', 0, 46, 1, 3.2);
    dot3(hx + 4.5, -1.2, hz + 0.7, 'W', 0, 47, 1, 3.4);

    // Gold crown with ruby jewel
    cyl(hx, 0, hz + 3.4, hz + 6.4, 5.2, 5.8, goldR, 50, { openTop: true });
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      cap(hx + Math.cos(a) * 5.0, Math.sin(a) * 5.0, hz + 6.0, hx + Math.cos(a) * 5.6, Math.sin(a) * 5.6, hz + 9.2, 1.4, 0.4, goldR, 51, { noInk: 1 });
    }
    dot3(hx + 5.6, 0.6, hz + 5.0, 'r', 1, 52, 1, 2.8);

    flush(3.4, true);
    return canvas;
  };
})();
return lich_iso;
},
function(){
const deathknight_iso = (() => {
  // デスナイト　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#120e1a",
    "Q": "#0d0914",
    "a": "#232030",
    "b": "#3a354d",
    "c": "#5c5578",
    "d": "#8a82ab",
    "e": "#5a1122",
    "f": "#991b33",
    "g": "#d93245",
    "h": "#ff7070",
    "r": "#ff293b",
    "s": "#ff8547",
    "y": "#fff4a8"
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
  CX = 40;
  CY = 48;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const br = Math.sin(ph);
    const lift = br * 1.4;
    const armR = ['a', 'b', 'c', 'd'];
    const capeR = ['e', 'f', 'g', 'h'];

    for (const sgn of [-1, 1]) {
      const lx = sgn > 0 ? -1.5 : 2.5;
      const ly = sgn * 5.2;
      box(lx + 1.4, ly, -17.0, 4.0, 2.8, 2.2, armR, 10 + (sgn > 0 ? 1 : 0));
      cap(lx, ly, -15, lx, ly, -4, 3.2, 3.6, armR, 12 + (sgn > 0 ? 1 : 0));
      ell(lx + 1.8, ly, -9.5, 2.2, 2.6, 2.6, ['b', 'c', 'd'], 14 + (sgn > 0 ? 1 : 0));
    }

    // Solid tattered crimson cape behind (no detached dots!)
    const cw = br * 2.6;
    quad([-3.0, 7.2, 13.0 + lift], [-3.0, -7.2, 13.0 + lift], [-12.5 - cw, -10.5, -12.5], [-11.5 - cw, 11.0, -11.5], capeR, 20, { twoSided: true });
    tri([-11.5 - cw, 11.0, -11.5], [-8.0 - cw * 0.5, 7.0, -8.5], [-14.0 - cw, 8.2, -16.0], capeR, 20, { twoSided: true });
    tri([-12.5 - cw, -10.5, -12.5], [-8.5 - cw * 0.5, -6.5, -9.0], [-14.5 - cw, -8.0, -16.0], capeR, 20, { twoSided: true });

    cyl(0, 0, -3.5, 2.5, 7.4, 6.2, armR, 25);

    ell(0.5, 0, 8.8 + lift, 7.0, 8.8, 8.0, armR, 30, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (lx > 5.0 && Math.abs(ly) < 2.2 && lz > -1.0 && lz < 4.5) return shade(capeR, nd + 0.3, px, py);
        return shade(armR, nd, px, py);
      }
    });

    // Symmetrical outward-angled spiked pauldrons (clear silhouette!)
    for (const sgn of [-1, 1]) {
      const py = sgn * 10.6;
      ell(0.5, py, 13.0 + lift, 5.2, 4.8, 4.4, armR, 35 + (sgn > 0 ? 1 : 0));
      cap(0.5, py + sgn * 2.5, 14.5 + lift, -0.5, py + sgn * 7.8, 16.5 + lift, 2.0, 0.4, ['b', 'c', 'd'], 37 + (sgn > 0 ? 1 : 0), { noInk: 1 });
      cap(0.5, py + sgn * 4.0, 11.8 + lift, -0.5, py + sgn * 8.2, 11.4 + lift, 1.4, 0.4, ['b', 'c', 'd'], 37 + (sgn > 0 ? 1 : 0), { noInk: 1 });
    }

    cap(0.5, -11.0, 10.5 + lift, 4.8, -12.0, 1.0 + lift, 3.0, 2.7, armR, 40);
    ell(5.5, -11.8, -0.5 + lift, 3.0, 2.8, 2.8, ['a', 'b', 'c'], 41);
    cap(0.5, 11.2, 10.5 + lift, 2.5, 13.2, 2.2 + lift, 3.2, 2.8, armR, 42);
    ell(3.5, 13.0, 0.0 + lift, 3.2, 3.0, 2.9, armR, 43);

    const hx = 1.4, hz = 18.8 + lift * 1.1;
    ell(hx, 0, hz, 5.6, 5.4, 5.8, armR, 50);
    for (const sgn of [-1, 1]) {
      cap(hx - 0.5, sgn * 4.2, hz + 3.2, hx + 0.5, sgn * 7.8, hz + 8.8, 1.7, 0.4, ['b', 'c', 'd'], 51, { noInk: 1 });
    }
    box(hx + 4.4, 0, hz - 0.2, 1.6, 3.8, 1.4, ['K'], 52, { noInk: 1 });
    dot3(hx + 5.6, 2.0, hz + 0.0, 'r', 1, 55, 1, 2.9);
    dot3(hx + 5.7, 2.1, hz + 0.2, 'y', 0, 56, 1, 3.3);
    dot3(hx + 5.8, -1.6, hz + 0.0, 'r', 1, 55, 1, 2.9);
    dot3(hx + 5.9, -1.5, hz + 0.2, 's', 0, 56, 1, 3.3);

    flush(3.6, true);
    return canvas;
  };
})();
return deathknight_iso;
}
]);
