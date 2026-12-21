window.pixelBatch("2441-iso",[
function(){
const orcwarrior_iso = (() => {
  // オーク戦士　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#181c1a",
    "Q": "#1a241b",
    "a": "#384d3a",
    "b": "#557350",
    "c": "#799e68",
    "d": "#a8cc8d",
    "e": "#454b61",
    "f": "#747d99",
    "g": "#adb7d1",
    "h": "#e0e6f5",
    "l": "#45271d",
    "m": "#734229",
    "n": "#a3643e",
    "t": "#9e9a92",
    "u": "#e0dcd2",
    "W": "#fffdf5",
    "r": "#ff5533"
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

  S = 1.05;
  CX = 40;
  CY = 49;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const br = Math.sin(ph);
    const lift = br * 1.3;
    const skinR = ['a', 'b', 'c', 'd'];
    const steelR = ['e', 'f', 'g', 'h'];
    const loinR = ['l', 'm', 'n'];
    const tuskR = ['t', 'u', 'W'];

    // Thick orc legs & leather boots
    for (const sgn of [-1, 1]) {
      const lx = sgn > 0 ? -2.0 : 2.5, ly = sgn * 5.2;
      ell(lx + 1.5, ly, -17.5, 3.8, 3.0, 2.2, loinR, 10 + (sgn > 0 ? 1 : 0));
      cap(lx, ly, -16.0, lx, ly, -5.5, 3.2, 4.2, skinR, 12 + (sgn > 0 ? 1 : 0));
    }
    // Brown leather waist wrap & belt
    ell(0, 0, -2.0, 8.2, 9.2, 4.8, loinR, 20);
    cyl(0, 0, -0.5, 3.0, 8.6, 8.8, loinR, 21);

    // Massive gray-green barrel chest
    ell(0.5, 0, 9.5 + lift, 8.2, 10.6, 9.4 + br * 0.5, skinR, 30);

    // Single heavy iron shoulder pauldron on near (+Y) side!
    ell(0.5, 11.4, 13.2 + lift, 5.8, 5.4, 4.8, steelR, 35);
    cap(0.5, 13.5, 15.8 + lift, -0.5, 17.5, 19.2 + lift, 1.8, 0.4, steelR, 36, { noInk: 1 });
    // Bare muscular far shoulder (-Y)
    ell(1.0, -10.8, 12.6 + lift, 4.8, 4.5, 4.4, skinR, 38);

    // Arms gripping HUGE steel battleaxe held diagonally forward!
    const axS = br * 1.4;
    cap(0.5, 11.8, 11.5 + lift, 4.5, 12.5, 3.0 + lift, 3.4, 3.0, skinR, 40);
    cap(1.0, -11.2, 11.2 + lift, 6.2, -9.5, 4.5 + lift, 3.2, 2.8, skinR, 42);
    // Heavy wooden battleaxe shaft
    cap(3.5, 12.0, -5.0 + lift, 10.5, -2.0, 15.5 + lift + axS, 1.4, 1.3, loinR, 45, { noInk: 1 });
    // Massive crescent steel axe blade!
    const bx = 9.8, by = -1.2, bz = 13.8 + lift + axS;
    quad([bx - 1.5, by + 2.0, bz + 2.2], [bx + 6.5, by - 3.5, bz + 5.5], [bx + 8.5, by - 5.2, bz - 1.2], [bx + 1.0, by + 0.5, bz - 2.6], steelR, 48, { twoSided: true });
    cap(bx + 6.5, by - 3.5, bz + 5.5, bx + 8.5, by - 5.2, bz - 1.2, 1.2, 1.2, ['g', 'h', 'W'], 49, { noInk: 1 });

    // Fierce orc head with protruding lower white tusks & topknot!
    const hx = 2.6, hz = 19.6 + lift;
    ell(hx, 0, hz, 5.6, 5.4, 5.4, skinR, 50);
    cap(hx - 1.5, 0, hz + 4.4, hx - 5.5, 0, hz + 7.2, 2.2, 0.8, ['K', 'l'], 51, { noInk: 1 });
    // Underbite & tusks!
    ell(hx + 4.2, 0.2, hz - 2.8, 3.4, 3.8, 2.0, ['a', 'b', 'c'], 52);
    cap(hx + 6.4, 2.4, hz - 2.6, hx + 7.8, 2.8, hz + 1.0, 1.0, 0.25, tuskR, 53, { noInk: 1 });
    cap(hx + 6.6, -1.6, hz - 2.6, hx + 8.0, -1.8, hz + 1.0, 1.0, 0.25, tuskR, 53, { noInk: 1 });
    // Red fierce eyes
    dot3(hx + 4.0, 3.4, hz + 0.8, 'K', 1, 55, 1, 2.9);
    dot3(hx + 4.2, 3.5, hz + 0.9, 'r', 0, 56, 1, 3.3);
    dot3(hx + 5.0, -1.5, hz + 0.8, 'K', 1, 55, 1, 2.9);
    dot3(hx + 5.1, -1.4, hz + 0.9, 'r', 0, 56, 1, 3.3);

    flush(3.6, true);
    return canvas;
  };
})();
return orcwarrior_iso;
},
function(){
const darkmage_iso = (() => {
  // 闇魔導士　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#110a1a",
    "Q": "#0e0814",
    "a": "#231238",
    "b": "#422066",
    "c": "#6c38a3",
    "d": "#a66ae0",
    "g": "#8c5a18",
    "h": "#cf9323",
    "i": "#ffd44a",
    "y": "#ffdd33",
    "W": "#fffef0",
    "m": "#1b0830",
    "n": "#7020c4",
    "p": "#cc6bff",
    "q": "#fff2ff"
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
  CY = 49;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const sw = Math.sin(ph);
    const pulse = 1 + Math.sin(ph * 2) * 0.18;
    const robeR = ['a', 'b', 'c', 'd'];
    const goldR = ['g', 'h', 'i'];

    // Draped floor-length royal purple robe with gold hem & central stole!
    cyl(0, 0, -16.5, 4.0, 11.4, 5.6, robeR, 10, {
      fn: (lx, ly, lz, nx, ny, nz, nd, hf, px, py) => {
        if (lz < 2.2) return shade(goldR, nd + 0.2, px, py);
        if (lx > 3.2 && Math.abs(ly) < 2.2) return shade(goldR, nd + 0.2, px, py);
        return shade(robeR, nd, px, py);
      }
    });
    // Shoulders & wide wizard mantle
    ell(0.5, 0, 7.2, 6.2, 8.2, 6.4, robeR, 20);
    cyl(0.5, 0, 9.6, 12.2, 7.8, 5.8, goldR, 22);

    // Wide draped wizard sleeves reaching toward floating orb!
    cap(0.5, -7.2, 9.0, 5.8, -8.5, 4.8 + sw * 1.2, 3.2, 2.2, robeR, 25);
    cap(0.5, 7.2, 9.0, 6.8, 8.2, 4.2 - sw * 1.2, 3.4, 2.3, robeR, 26);

    // Floating pulsing dark-violet magic orb hovering in front (+X)!
    const ox = 14.5, oy = 3.2, oz = 6.5 + sw * 1.8;
    ell(ox, oy, oz, 4.8 * pulse, 4.8 * pulse, 4.8 * pulse, ['m', 'n', 'p', 'q'], 35, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        const d = Math.hypot(lx, ly, lz);
        if (d < 2.4) return 'q';
        if (lx < -1 && ly > 1 && lz > 1.5) return 'p';
        return shade(['m', 'm', 'n', 'p'], nd + 0.1, px, py);
      }
    });
    // Orbiting energy spark motes
    for (let k = 0; k < 2; k++) {
      const a = ph * 1.0 + k * Math.PI;
      dot3(ox + Math.cos(a) * 6.5, oy + Math.sin(a) * 6.5, oz + Math.sin(a * 2) * 2.0, 'p', 0, 38, 1, 2.0);
    }

    // Pointed deep wizard hood casting dark shadow over face + glowing golden eyes!
    const hx = 1.2, hz = 16.5;
    ell(hx, 0, hz, 6.2, 6.0, 6.4, robeR, 40, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (lx > 2.2 && Math.hypot(ly - 0.5, lz) < 4.3) return 'Q';
        return shade(robeR, nd, px, py);
      }
    });
    cap(hx - 2.0, 0, hz + 3.5, hx - 10.5, sw * 1.6, hz + 7.2, 4.4, 0.6, robeR, 42);
    // Glowing golden eyes!
    dot3(hx + 5.2, 2.4, hz + 0.4, 'y', 1, 45, 1, 3.4);
    dot3(hx + 5.4, 2.5, hz + 0.6, 'W', 0, 46, 1, 3.8);
    dot3(hx + 5.6, -1.6, hz + 0.4, 'y', 1, 45, 1, 3.4);
    dot3(hx + 5.8, -1.5, hz + 0.6, 'W', 0, 46, 1, 3.8);

    flush(3.5, true);
    return canvas;
  };
})();
return darkmage_iso;
},
function(){
const hellhound_iso = (() => {
  // ヘルハウンド　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#140c1a",
    "Q": "#0e0714",
    "a": "#241d33",
    "b": "#3d3152",
    "c": "#5c4a78",
    "d": "#826ba6",
    "f": "#8c1524",
    "g": "#e03024",
    "h": "#ff7426",
    "i": "#ffc833",
    "j": "#fff7a8",
    "r": "#e6293d",
    "W": "#fff0e6"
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

  S = 1.09;
  CX = 41;
  CY = 50;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const br = Math.sin(ph) * 0.9;
    const furR = ['a', 'b', 'c', 'd'];
    const fireR = ['f', 'g', 'h', 'i', 'j'];

    // Four low crouched black hound legs!
    const legs = [[-11, -5.2], [-11, 5.2], [7, -5.2], [7, 5.2]];
    for (let k = 0; k < 4; k++) {
      const [lx, ly] = legs[k];
      cap(lx, ly, -14, lx + 2.0, ly, -13, 2.7, 2.2, furR, 10 + k);
      cap(lx + 0.5, ly, -13, lx, ly, -4, 2.3, 3.0, furR, 10 + k);
      cap(lx, ly, -4, lx, ly * 0.85, 2.0, 3.0, 3.8, furR, 10 + k);
    }

    // Blazing flaming tail whipping back (-X)!
    const tw = Math.sin(ph * 2) * 3.0;
    cap(-13, 0, 2, -20, tw * 0.4, 8.5, 2.8, 1.8, furR, 18);
    cap(-18, tw * 0.3, 7.5, -22, tw, 17.5, 3.8, 0.5, fireR, 20, { noInk: 1 });
    cap(-14, tw * 0.2, 5.5, -17, tw * 0.6, 15.0, 3.0, 0.4, ['g', 'h', 'i'], 20, { noInk: 1 });

    // Low muscular charcoal-black hound body
    ell(-2.0, 0, 2.0 + br * 0.4, 13.0, 8.2, 6.8 + br * 0.4, furR, 30);
    ell(6.0, 0, 3.8 + br * 0.6, 7.6, 8.6, 7.2, furR, 31);

    // Roaring orange-yellow flame ridge erupting along entire spine!
    for (let k = 0; k < 5; k++) {
      const fx = -10.0 + k * 4.5;
      const wv = Math.sin(ph * 3 + k * 1.4) * 1.8;
      const h = (k === 2 ? 12.0 : 9.0 + (k % 2) * 2.5) + Math.sin(ph * 2 + k) * 2.0;
      cap(fx, 0, 7.2 + br * 0.4, fx - 1.5 + wv, 0, 7.2 + h, 3.2, 0.4, fireR, 35, { noInk: 1 });
    }

    // Snarling black hellhound head (+X)
    const hx = 12.4, hz = 8.4 + br * 0.6;
    ell(hx, 0, hz, 5.4, 5.0, 4.6, furR, 45);
    cap(hx + 2.8, 0, hz - 0.8, hx + 9.2, 0, hz - 1.8, 3.0, 2.1, furR, 46);
    dot3(hx + 7.2, 1.8, hz - 2.8, 'W', 0, 47, 1, 2.6);
    for (const sgn of [-1, 1]) {
      cap(hx - 1.6, sgn * 3.4, hz + 3.0, hx - 3.6, sgn * 4.5, hz + 8.0, 1.6, 0.4, furR, 48, { noInk: 1 });
    }
    // Glowing crimson eyes!
    dot3(hx + 3.6, 3.5, hz + 1.0, 'r', 1, 50, 1, 3.0);
    dot3(hx + 3.8, 3.6, hz + 1.1, 'W', 0, 51, 1, 3.4);
    dot3(hx + 4.8, -1.6, hz + 1.0, 'r', 0, 50, 1, 3.0);

    flush(3.5, true);
    return canvas;
  };
})();
return hellhound_iso;
},
function(){
const bonedragon_iso = (() => {
  // ボーンドラゴン　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#191724",
    "Q": "#252638",
    "a": "#7e8099",
    "b": "#b5b8cc",
    "c": "#e0e3f0",
    "d": "#fffef8",
    "e": "#4e5068",
    "f": "#8d90ab",
    "m": "#1b6ce0",
    "n": "#58c4ff",
    "p": "#d4f8ff",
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

  S = 0.96;
  CX = 41;
  CY = 50;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const flp = Math.sin(ph);
    const boneR = ['a', 'b', 'c', 'd'];
    const shadR = ['e', 'a', 'f'];

    // Skeletal claws & legs
    const legs = [[-9, -5.2], [-9, 5.2], [5.5, -5.2], [5.5, 5.2]];
    for (let k = 0; k < 4; k++) {
      const [lx, ly] = legs[k];
      cap(lx, ly, -15, lx + 2.5, ly, -14.8, 1.5, 0.8, boneR, 10 + k, { noInk: 1 });
      cap(lx, ly, -14.5, lx - 1.0, ly, -6.5, 1.4, 1.8, boneR, 10 + k);
      cap(lx - 1.0, ly, -6.5, lx, ly * 0.85, 1.5, 1.8, 2.3, boneR, 10 + k);
    }

    // Long segmented bony dragon tail whipping behind (-X)!
    const tw = Math.sin(ph) * 3.5;
    const tail = [[-9, 0, 2], [-15, tw * 0.4, 0], [-21, tw, 3.5], [-24, tw * 1.2, 10.5]];
    for (let k = 0; k < tail.length - 1; k++) {
      const p0 = tail[k], p1 = tail[k + 1];
      cap(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], 2.0 - k * 0.35, 1.6 - k * 0.35, boneR, 18 + k);
      ell(p0[0], p0[1], p0[2] + 1.8, 0.9, 0.7, 1.8, boneR, 19, { noInk: 1 });
    }

    // Exposed spine & curved white ribcage!
    cap(-9.5, 0, 2.5, 6.5, 0, 5.5, 2.0, 2.2, boneR, 25);
    for (let k = 0; k < 4; k++) {
      const rx = -5.5 + k * 3.4;
      const rz = 3.2 + k * 0.8;
      for (const sgn of [-1, 1]) {
        cap(rx, 0, rz + 2.5, rx + 0.5, sgn * 6.2, rz, 1.2, 1.0, boneR, 26 + k);
        cap(rx + 0.5, sgn * 6.2, rz, rx + 1.5, sgn * 3.5, rz - 5.2, 1.0, 0.8, shadR, 26 + k);
      }
    }
    // Dark ribcage core shadow
    ell(-1.0, 0, 2.5, 6.2, 3.8, 3.2, ['Q', 'e'], 24);

    // Skeletal bony dragon wings (open arched bone finger struts!)
    for (const sgn of [-1, 1]) {
      const pidW = sgn < 0 ? 35 : 40;
      const sh = [4.0, sgn * 4.2, 7.5];
      const elb = sgn < 0 ? [-3.5, -12.0, 15.5 + flp * 4.5] : [-0.5, 10.5, 17.5 + flp * 5.0];
      const wr = sgn < 0 ? [-13.5, -16.8, 17.8 + flp * 6.0] : [-9.5, 16.5, 21.5 + flp * 6.8];
      cap(sh[0], sh[1], sh[2], elb[0], elb[1], elb[2], 1.7, 1.4, boneR, pidW);
      cap(elb[0], elb[1], elb[2], wr[0], wr[1], wr[2], 1.4, 1.2, boneR, pidW);
      // 3 skeletal wing finger struts fanning backward/down!
      const tips = [
        [wr[0] - 8.5, wr[1] + sgn * 2.0, wr[2] - 4.0],
        [wr[0] - 6.0, wr[1] - sgn * 1.5, wr[2] - 11.5],
        [wr[0] - 1.5, wr[1] - sgn * 5.0, wr[2] - 14.5]
      ];
      for (let f = 0; f < 3; f++) {
        cap(wr[0], wr[1], wr[2], tips[f][0], tips[f][1], tips[f][2], 1.1, 0.4, boneR, pidW + 1, { noInk: 1 });
      }
    }

    // Long curved skeletal neck + horned dragon skull with blue eye flames!
    const hz = 16.5 + flp * 0.8;
    cap(6.0, 0, 6.2, 10.5, 0, hz - 2.0, 2.2, 1.9, boneR, 50);
    ell(11.5, 0, hz, 4.8, 4.2, 3.8, boneR, 51);
    cap(14.5, 0, hz - 0.4, 20.5, 0, hz - 1.4, 2.5, 1.6, boneR, 52);
    // Swept white dragon skull horns!
    for (const sgn of [-1, 1]) {
      cap(10.0, sgn * 2.8, hz + 2.8, 4.5, sgn * 5.2, hz + 7.8, 1.4, 0.35, boneR, 53, { noInk: 1 });
    }
    // Glowing pale-blue flame eyes!
    dot3(13.8, 3.2, hz + 0.8, 'K', 1, 55, 1, 2.9);
    dot3(14.0, 3.3, hz + 0.9, 'n', 0, 56, 1, 3.3);
    dot3(14.0, 3.3, hz + 2.0 + flp * 0.7, 'p', 0, 56, 1, 3.3);
    dot3(14.8, -1.6, hz + 0.8, 'n', 0, 56, 1, 3.2);

    flush(3.5, true);
    return canvas;
  };
})();
return bonedragon_iso;
},
function(){
const irongolem_iso = (() => {
  // 鉄のゴーレム　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#181822",
    "Q": "#262936",
    "a": "#383d4d",
    "b": "#5d657a",
    "c": "#8c96ad",
    "d": "#c8d1e3",
    "e": "#262936",
    "f": "#4a5063",
    "r": "#7d1020",
    "s": "#de2134",
    "u": "#ff6e5e",
    "y": "#fff299"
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
    const pulse = Math.sin(ph * 2) * 0.5 + 0.5;
    const armSw = Math.sin(ph) * 2.0;
    const ironR = ['a', 'b', 'c', 'd'];
    const darkR = ['e', 'f', 'a'];

    // Blocky heavy iron legs!
    for (const sgn of [-1, 1]) {
      const lx = sgn > 0 ? -2.0 : 2.5, ly = sgn * 5.8;
      box(lx, ly, -11.5, 4.4, 3.8, 7.2, ironR, 10 + (sgn > 0 ? 1 : 0), { bevel: 'd' });
      box(lx + 1.2, ly, -17.5, 4.8, 4.0, 2.0, darkR, 12 + (sgn > 0 ? 1 : 0));
    }

    // Riveted angular steel waist & massive torso box!
    box(0, 0, -2.0, 7.2, 8.2, 3.5, darkR, 20);
    box(0.5, 0, 9.5, 8.2, 10.6, 8.8, ironR, 25, {
      bevel: 'd',
      fn: (lx, ly, lz, nx, ny, nz, nd, hit, px, py) => {
        // Rivet corner studs on armored torso!
        if ((hit === 1 || hit === 3) && Math.abs(Math.abs(lz) - 6.8) < 1.0 && Math.abs(Math.abs(hit === 1 ? ly : lx) - (hit === 1 ? 8.2 : 6.0)) < 1.0) return 'd';
        return shade(ironR, nd, px, py);
      }
    });

    // Pulsing glowing crimson power core embedded in chest!
    const coreC = pulse > 0.65 ? 'y' : (pulse > 0.3 ? 'u' : 's');
    ell(8.6, 0.2, 9.8, 1.8, 4.0, 4.0, ['r', 's'], 30, { noInk: 1 });
    dot3(10.0, 0.4, 9.8, 's', 2, 32, 1, 3.2);
    dot3(10.2, 0.5, 9.9, coreC, 1, 33, 1, 3.6);

    // Massive boxy riveted arms!
    for (const sgn of [-1, 1]) {
      const ay = sgn * 14.5;
      const dz = sgn > 0 ? armSw : -armSw;
      box(0.5, ay, 13.8 + dz * 0.4, 5.2, 4.2, 5.0, ironR, 35 + (sgn > 0 ? 1 : 0), { bevel: 'd' });
      box(1.5, ay + sgn * 0.8, 2.0 + dz, 4.8, 4.2, 7.6, ironR, 37 + (sgn > 0 ? 1 : 0), { bevel: 'd' });
    }

    // Small angular steel head recessed between massive shoulders!
    const hx = 2.0, hz = 21.0;
    box(hx, 0, hz, 4.6, 5.0, 3.6, ironR, 50, { bevel: 'd' });
    box(hx + 3.8, 0, hz - 0.2, 1.4, 3.4, 1.2, ['K'], 52, { noInk: 1 });
    dot3(hx + 5.0, 1.6, hz - 0.2, coreC, 0, 55, 1, 3.2);
    dot3(hx + 5.1, -1.2, hz - 0.2, coreC, 0, 55, 1, 3.2);

    flush(3.6, true);
    return canvas;
  };
})();
return irongolem_iso;
},
function(){
const crystalgolem_iso = (() => {
  // 水晶ゴーレム　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#18142b",
    "Q": "#22174a",
    "a": "#38287a",
    "b": "#5e46b8",
    "c": "#8a73e8",
    "d": "#c2b8ff",
    "e": "#3898e0",
    "f": "#80e0ff",
    "g": "#e8ffff",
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

  S = 1.07;
  CX = 41;
  CY = 49;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const dip = Math.sin(ph) * 1.3;
    const glint = (t / 48);
    const crysR = ['a', 'b', 'c', 'd'];

    // Faceted crystal pillar legs
    for (const sgn of [-1, 1]) {
      const lx = sgn > 0 ? -2.0 : 2.5, ly = sgn * 5.8;
      box(lx, ly, -12.0, 4.0, 3.6, 6.8, crysR, 10 + (sgn > 0 ? 1 : 0), { rot: [sgn * 0.08, 0.08, 0.3], bevel: 'd' });
    }

    // Faceted angular crystal torso!
    box(0.5, 0, 8.8 + dip, 8.2, 10.2, 9.2, crysR, 20, {
      rot: [0, 0.08, 0.2],
      fn: (lx, ly, lz, nx, ny, nz, nd, hit, px, py) => {
        // Sweeping crystal prism highlight!
        const sw = Math.abs(((lx + lz) * 0.04 + 0.5) - glint);
        if (sw < 0.09) return 'g';
        return shade(crysR, nd + 0.14, px, py);
      }
    });

    // Glowing cyan-white diamond core in chest!
    ell(8.5, 0.4, 9.2 + dip, 2.0, 3.8, 4.2, ['e', 'f', 'g', 'W'], 30, { noInk: 1 });
    dot3(10.0, 0.6, 9.2 + dip, 'W', 1, 32, 1, 3.6);

    // Huge sharp multi-faceted crystal cluster shoulders!
    for (const sgn of [-1, 1]) {
      const py = sgn * 12.2;
      cap(0.5, py, 12.0 + dip, -0.5, py + sgn * 5.2, 23.0 + dip, 5.2, 0.4, crysR, 35 + (sgn > 0 ? 1 : 0));
      cap(2.0, py + sgn * 1.5, 10.2 + dip, 4.5, py + sgn * 6.5, 16.5 + dip, 3.6, 0.4, ['b', 'c', 'd', 'f'], 37 + (sgn > 0 ? 1 : 0), { noInk: 1 });
      // Heavy crystal gauntleted forearms
      box(2.0, py + sgn * 2.2, 0.5 + dip, 4.4, 3.8, 7.6, crysR, 40 + (sgn > 0 ? 1 : 0), { rot: [sgn * 0.12, -0.1, 0.2], bevel: 'd' });
    }

    // Crowned crystal head prism
    const hx = 1.6, hz = 21.5 + dip;
    cap(hx, 0, hz - 3.5, hx - 0.5, 0, hz + 7.5, 5.2, 0.5, crysR, 50);
    dot3(hx + 3.8, 2.2, hz + 0.2, 'f', 1, 55, 1, 3.4);
    dot3(hx + 4.0, 2.3, hz + 0.3, 'W', 0, 56, 1, 3.8);
    dot3(hx + 4.6, -1.4, hz + 0.2, 'f', 0, 55, 1, 3.4);

    flush(3.6, true);
    return canvas;
  };
})();
return crystalgolem_iso;
},
function(){
const livingarmor_iso = (() => {
  // 動く鎧　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#181a28",
    "Q": "#141e36",
    "a": "#525870",
    "b": "#8690ab",
    "c": "#bec8e0",
    "d": "#eef3ff",
    "e": "#1e70e8",
    "f": "#62c8ff",
    "g": "#d4f8ff",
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
  CY = 49;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const br = Math.sin(ph);
    const pulse = Math.sin(ph * 2) * 0.5 + 0.5;
    const glowC = pulse > 0.5 ? 'W' : (pulse > 0.2 ? 'g' : 'f');
    const plateR = ['a', 'b', 'c', 'd'];

    // Floating hollow steel greaves (tiny cyan joint glow in knees/ankles!)
    for (const sgn of [-1, 1]) {
      const lx = sgn > 0 ? -1.5 : 2.0, ly = sgn * 4.4;
      box(lx + 1.2, ly, -17.5, 3.6, 2.6, 2.0, plateR, 10 + (sgn > 0 ? 1 : 0));
      cap(lx, ly, -15.0, lx, ly, -4.0, 2.7, 3.2, plateR, 12 + (sgn > 0 ? 1 : 0));
      dot3(lx + 2.8, ly, -9.5, 'e', 1, 15, 1, 2.8);
      dot3(lx + 3.0, ly, -9.5, glowC, 0, 16, 1, 3.2);
    }

    // Hollow torso plate + glowing cyan waist gap!
    cyl(0, 0, -2.6, -0.4, 6.2, 5.8, ['e', 'f'], 18, { noInk: 1 });
    cyl(0, 0, -0.4, 2.5, 6.8, 6.0, plateR, 20);
    ell(0.5, 0, 8.8 + br * 0.9, 6.2, 7.8, 7.2, plateR, 25);

    // Floating Pauldrons + glowing shoulder joint orbs!
    for (const sgn of [-1, 1]) {
      const py = sgn * 9.8;
      dot3(0.5, py * 0.85, 11.2 + br, 'f', 1, 32, 1, 3.0);
      ell(0.5, py, 12.6 + br, 4.4, 4.2, 3.8, plateR, 35 + (sgn > 0 ? 1 : 0));
      cap(0.5, py + sgn * 0.8, 9.6 + br, 3.2, py + sgn * 1.4, 1.5 + br, 2.6, 2.3, plateR, 38 + (sgn > 0 ? 1 : 0));
      ell(3.8, py + sgn * 1.2, -0.2 + br, 2.6, 2.4, 2.4, plateR, 40 + (sgn > 0 ? 1 : 0));
    }

    // Classic knight closed great-helm + glowing cyan visor slit!
    const hx = 1.2, hz = 18.0 + br;
    ell(hx, 0, hz, 5.0, 4.8, 5.4, plateR, 50);
    // Helmet plume ridge
    cap(hx - 2.0, 0, hz + 4.8, hx + 2.2, 0, hz + 6.4, 1.4, 0.7, ['b', 'c', 'd'], 51, { noInk: 1 });
    box(hx + 4.2, 0, hz - 0.2, 1.4, 3.4, 1.2, ['Q'], 52, { noInk: 1 });
    dot3(hx + 5.2, 1.8, hz - 0.1, 'e', 1, 55, 1, 3.0);
    dot3(hx + 5.4, 1.9, hz + 0.0, glowC, 0, 56, 1, 3.4);
    dot3(hx + 5.4, -1.4, hz - 0.1, 'e', 1, 55, 1, 3.0);
    dot3(hx + 5.6, -1.3, hz + 0.0, glowC, 0, 56, 1, 3.4);

    flush(3.5, true);
    return canvas;
  };
})();
return livingarmor_iso;
},
function(){
const shadowstalker_iso = (() => {
  // 影の魔物　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#0a0812",
    "Q": "#0a0812",
    "a": "#141021",
    "b": "#231d36",
    "c": "#382f54",
    "d": "#56497d",
    "e": "#dce6ff",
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
    const bob = Math.sin(ph) * 2.2;
    const blink = t >= 34 && t < 38;
    const shR = ['K', 'a', 'b', 'c', 'd'];

    // Swirling tattered dark shadow base with rising smoke wisps!
    cyl(0, 0, -16.0 + bob, 4.5 + bob, 11.8, 5.8, shR, 10, {
      fn: (lx, ly, lz, nx, ny, nz, nd, hf, px, py) => {
        const ang = Math.atan2(ly, lx);
        if (lz < 5.5) {
          const jag = 2.5 + Math.sin(ang * 7 + ph * 2.0) * 2.4;
          if (lz < jag) return null;
        }
        return shade(shR, nd - 0.15, px, py);
      }
    });

    // Floating wispy shadow torso & jagged tendrils!
    ell(0.5, 0, 7.2 + bob, 6.2, 8.2, 7.6, shR, 20);
    for (let k = 0; k < 5; k++) {
      const a = ph + (k / 5) * Math.PI * 2;
      const sx = -4.0 + Math.cos(a) * 6.5;
      const sy = Math.sin(a) * 9.5;
      cap(sx * 0.6, sy * 0.7, 2.0 + bob, sx * 1.4, sy * 1.2, 10.5 + bob + Math.sin(ph * 2 + k) * 3.0, 2.6, 0.4, ['a', 'b', 'c'], 25, { noInk: 1 });
    }

    // Shadow head with jagged smoky horn ears
    const hx = 1.4, hz = 16.2 + bob;
    ell(hx, 0, hz, 5.6, 5.6, 5.8, shR, 40);
    for (const sgn of [-1, 1]) {
      cap(hx - 1.5, sgn * 3.2, hz + 3.8, hx - 4.5, sgn * 5.8, hz + 10.0 + Math.sin(ph * 2 + sgn) * 1.4, 2.4, 0.3, ['a', 'b'], 42, { noInk: 1 });
    }

    // Sharp glowing white eyes narrowing & widening!
    if (blink) {
      dot3(hx + 4.4, 2.8, hz + 0.5, 'e', 0, 50, 1, 3.4);
      dot3(hx + 3.6, 3.4, hz + 0.7, 'e', 0, 50, 1, 3.4);
      dot3(hx + 5.2, -1.0, hz + 0.5, 'e', 0, 50, 1, 3.4);
      dot3(hx + 5.6, -1.8, hz + 0.7, 'e', 0, 50, 1, 3.4);
    } else {
      dot3(hx + 4.2, 2.9, hz + 0.5, 'e', 1, 50, 1, 3.4);
      dot3(hx + 4.3, 3.0, hz + 0.6, 'W', 0, 51, 1, 3.8);
      dot3(hx + 5.2, -1.2, hz + 0.5, 'e', 1, 50, 1, 3.4);
      dot3(hx + 5.3, -1.1, hz + 0.6, 'W', 0, 51, 1, 3.8);
    }

    flush(3.5, true);
    return canvas;
  };
})();
return shadowstalker_iso;
},
function(){
const giantspider_iso = (() => {
  // 大クモ　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#160d1c",
    "Q": "#1d0d29",
    "a": "#291638",
    "b": "#4a2661",
    "c": "#754091",
    "d": "#ab70c4",
    "r": "#9e1129",
    "s": "#ed293c",
    "u": "#ff7070",
    "t": "#d8d0e0"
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

  S = 0.95;
  CX = 38;
  CY = 40;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const dip = Math.sin(ph * 2) * 1.6;
    const spR = ['a', 'b', 'c', 'd'];

    // 8 articulated hairy spider legs fanned cleanly in 3D isometric stance!
    for (const sgn of [-1, 1]) {
      const angs = [-0.85, -0.30, 0.25, 0.78];
      for (let k = 0; k < 4; k++) {
        const a = angs[k];
        const lift = (k === 3 && Math.sin(ph + (sgn > 0 ? 0 : Math.PI)) > 0.35) ? Math.sin(ph + (sgn > 0 ? 0 : Math.PI)) * 5.2 : 0;
        const bx = 4.0 + Math.cos(a) * 3.0;
        const by = sgn * (4.0 + Math.abs(Math.sin(a)) * 2.0);
        const kx = 4.0 + Math.sin(a) * 14.0;
        const ky = sgn * (15.5 - Math.abs(a) * 3.5);
        const kz = 8.5 + dip * 0.5 + lift * 0.6;
        const fx = 5.0 + Math.sin(a) * 21.5;
        const fy = sgn * (21.5 - Math.abs(a) * 5.0);
        const fz = -12.0 + lift;
        cap(bx, by, 0.5 + dip, kx, ky, kz, 1.8, 1.4, spR, 10 + k + (sgn > 0 ? 4 : 0));
        cap(kx, ky, kz, fx, fy, fz, 1.4, 0.65, ['a', 'b', 'c'], 10 + k + (sgn > 0 ? 4 : 0), { noInk: 1 });
      }
    }

    // Round bulbous dark-violet abdomen with vivid red hourglass mark on top!
    ell(-8.5, 0, 5.5 + dip, 10.6, 9.2, 8.6, spR, 30, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (lz > 4.2 && Math.abs(lx) < 4.5 && Math.abs(ly) < 0.8 + Math.abs(lx) * 0.55) return 's';
        return shade(spR, nd, px, py);
      }
    });

    // Cephalothorax + fangs + glowing cluster of red compound eyes!
    ell(5.5, 0, 2.0 + dip, 6.4, 5.8, 5.0, spR, 40);
    // White fangs
    cap(10.8, 2.2, 0.2 + dip, 12.6, 2.2, -3.2 + dip, 1.1, 0.35, ['t'], 42, { noInk: 1 });
    cap(10.8, -2.0, 0.2 + dip, 12.6, -2.0, -3.2 + dip, 1.1, 0.35, ['t'], 42, { noInk: 1 });
    // Glowing red spider eye cluster!
    dot3(10.6, 2.6, 3.0 + dip, 's', 1, 50, 1, 3.0);
    dot3(11.4, 0.2, 3.2 + dip, 'u', 0, 51, 1, 3.3);
    dot3(11.2, -2.0, 3.0 + dip, 's', 1, 50, 1, 3.0);
    dot3(9.4, 4.2, 3.6 + dip, 's', 0, 52, 1, 2.8);

    flush(3.5, true);
    return canvas;
  };
})();
return giantspider_iso;
},
function(){
const carnivorousplant_iso = (() => {
  // 人食い花　12fps・48コマ
  const N = 82;
  const pal = {
    "K": "#1c121e",
    "Q": "#380c24",
    "a": "#194d2c",
    "b": "#2b823f",
    "c": "#52ba50",
    "d": "#96e86b",
    "e": "#591432",
    "f": "#9e2348",
    "g": "#d94563",
    "h": "#ff8095",
    "m": "#c92a4a",
    "t": "#d8d6e0",
    "W": "#fffef7",
    "y": "#ffe870"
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
  CY = 44;
  return function(frame = 0) {
    clear();
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const chomp = 0.52 + Math.sin(ph * 2) * 0.26; // wide chomping jaws!
    const sway = Math.sin(ph) * 2.2;
    const stemR = ['a', 'b', 'c', 'd'];
    const bulbR = ['e', 'f', 'g', 'h'];
    const fangR = ['t', 'W'];

    // Base thick green root leaves fanning around base (no pot, no ground!)
    for (let k = 0; k < 4; k++) {
      const a = k * (Math.PI * 0.5) + 0.35;
      const lw = Math.sin(ph + k) * 1.4;
      const p0 = [0, 0, -14];
      const p1 = [Math.cos(a + 0.3) * 10, Math.sin(a + 0.3) * 10, -10 + lw];
      const p2 = [Math.cos(a) * 17.5, Math.sin(a) * 17.5, -14.5 + lw];
      const p3 = [Math.cos(a - 0.3) * 10, Math.sin(a - 0.3) * 10, -10 + lw];
      poly([p0, p1, p2, p3], stemR, 10 + k, { twoSided: true });
      cap(p0[0], p0[1], p0[2], p2[0], p2[1], p2[2], 1.2, 0.5, ['b', 'c', 'd'], 10 + k, { noInk: 1 });
    }

    // Thick curving emerald stalk!
    cap(0, 0, -14, -4.5 + sway * 0.4, 0, -1.5, 4.0, 3.3, stemR, 20);
    cap(-4.5 + sway * 0.4, 0, -1.5, 1.5 + sway, 0, 9.5, 3.3, 3.0, stemR, 20);
    // Tiny swaying stem side leaves
    quad([-3.5 + sway * 0.4, 2.5, -2], [-3.5 + sway * 0.4, 2.5, 2], [-12, 8.5, 4 + sway], [-11, 6.5, -1 + sway], stemR, 22, { twoSided: true });

    // Giant spotted magenta flytrap monster head gaping toward +X!
    const hx = 4.5 + sway, hz = 12.2;
    // Lower jaw bulb
    ell(hx + 4.0, 0, hz - 2.5 - chomp * 2.0, 8.8, 7.6, 5.2, bulbR, 30, {
      rot: [0, 0.35 + chomp * 0.3, 0],
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (lz > 2.2) return (Math.hypot(lx, ly) < 3.6 ? 'y' : 'Q');
        if (Math.sin(lx * 0.9) * Math.cos(ly * 0.9) > 0.65) return 'h'; // magenta spots!
        return shade(bulbR, nd, px, py);
      }
    });
    // Upper jaw bulb hinging open!
    ell(hx + 3.2, 0, hz + 5.2 + chomp * 3.8, 9.2, 7.8, 5.8, bulbR, 35, {
      rot: [0, -0.35 - chomp * 0.55, 0],
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (lz < -2.4) return (Math.hypot(lx, ly) < 3.6 ? 'y' : 'Q');
        if (Math.sin(lx * 0.9 + 1.0) * Math.cos(ly * 0.9) > 0.62) return 'h';
        return shade(bulbR, nd, px, py);
      }
    });

    // Sharp crisp white teeth/fangs spaced cleanly around gaping jaws!
    for (let k = -2; k <= 2; k += 1) {
      const fy = k * 3.1;
      cap(hx + 10.4, fy, hz - 2.0 - chomp * 2.2, hx + 11.4, fy, hz + 0.8 - chomp * 1.4, 0.95, 0.25, fangR, 40, { noInk: 1 });
      cap(hx + 9.6, fy, hz + 4.4 + chomp * 4.5, hx + 10.8, fy, hz + 1.6 + chomp * 3.2, 0.95, 0.25, fangR, 42, { noInk: 1 });
    }

    flush(3.5, true);
    return canvas;
  };
})();
return carnivorousplant_iso;
}
]);
