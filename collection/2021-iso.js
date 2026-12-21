window.pixelBatch("2021-iso",[
function(){
const workbench_iso = (() => {
  // 作業台　12fps・60コマ
  const pal = {
    "K": "#271821",
    "B": "#565576",
    "A": "#afc3e2",
    "H": "#562536",
    "J": "#8e4326",
    "O": "#be662a",
    "T": "#e79340",
    "I": "#fed580"
  };
  const N = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const NN = N * N;
  const col = new Uint8Array(NN);
  const pid = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const nbf = new Float32Array(NN); // stores packed or simple shade/normal flag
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
  const CREASE = pMap["K"] || INK;
  let S = 0.9, CX = 40, CY = 42;
  // Light vector: top (+Z) brightest, front-left (+Y) mid, front-right (+X) deepest shadow
  const LX = -0.44, LY = 0.34, LZ = 0.83;

  function bayer(x, y) {
    return ((x & 1) * 2 + (y & 1) * 3) % 4;
  }
  function shade(ramp, nd, x, y, dith = 0) {
    const len = ramp.length;
    if (len === 1) return ramp[0];
    let v = (nd + 0.55) / 1.42;
    if (dith) v += (bayer(x, y) - 1.5) * dith;
    const idx = v <= 0 ? 0 : v >= 1 ? len - 1 : Math.floor(v * len);
    return ramp[idx];
  }
  function clear() {
    col.fill(0);
    pid.fill(0);
    zbf.fill(-1e9);
    nbf.fill(0);
    noInk.fill(0);
    data.fill(0);
  }
  function put(x, y, t, c, part, nk = 0, nv = 0) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x;
    if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c];
    if (!ci) return;
    zbf[i] = t;
    col[i] = ci;
    pid[i] = part;
    noInk[i] = nk;
    nbf[i] = nv;
  }
  function projBounds(x0, y0, z0, x1, y1, z1, pad = 2) {
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) {
      const sx = CX + (xs[a] - ys[b]) * S;
      const sy = CY + (xs[a] + ys[b]) * 0.5 * S - zs[c] * S;
      if (sx < mnX) mnX = sx; if (sx > mxX) mxX = sx;
      if (sy < mnY) mnY = sy; if (sy > mxY) mxY = sy;
    }
    return [
      Math.max(1, Math.floor(mnX - pad)),
      Math.min(N - 2, Math.ceil(mxX + pad)),
      Math.max(1, Math.floor(mnY - pad)),
      Math.min(N - 2, Math.ceil(mxY + pad))
    ];
  }
  function makeRot(rx, ry, rz) {
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    // R = Rz * Ry * Rx
    return [
      cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx,
      sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx,
      -sy,     cy * sx,                cy * cx
    ];
  }
  function mulT(m, x, y, z) {
    return [
      m[0] * x + m[3] * y + m[6] * z,
      m[1] * x + m[4] * y + m[7] * z,
      m[2] * x + m[5] * y + m[8] * z
    ];
  }
  function mul(m, x, y, z) {
    return [
      m[0] * x + m[1] * y + m[2] * z,
      m[3] * x + m[4] * y + m[5] * z,
      m[6] * x + m[7] * y + m[8] * z
    ];
  }
  function ray(px, py) {
    const u = (px - CX) / S;
    const v = (py - CY) / S;
    return [v + 0.5 * u, v - 0.5 * u];
  }
  // Axis-aligned or oriented box: half-extents (hx, hy, hz), center (mx, my, mz)
  function box(mx, my, mz, hx, hy, hz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    const rad = R ? Math.hypot(hx, hy, hz) : 0;
    const bb = R ? projBounds(mx - rad, my - rad, mz - rad, mx + rad, my + rad, mz + rad)
                 : projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    const ldx = R ? mCol(R, 0) : 1, ldy = R ? mCol(R, 1) : 1, ldz = R ? mCol(R, 2) : 1;
    function mCol(m, i) { return m[i] + m[3 + i] + m[6 + i]; }
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [rx, ry] = ray(px, py);
        let ox = rx - mx, oy = ry - my, oz = -mz;
        if (R) {
          const lx = R[0] * ox + R[3] * oy + R[6] * oz;
          const ly = R[1] * ox + R[4] * oy + R[7] * oz;
          const lz = R[2] * ox + R[5] * oy + R[8] * oz;
          ox = lx; oy = ly; oz = lz;
        }
        let t0 = -1e9, t1 = 1e9, nx = 0, ny = 0, nz = 0, hitFace = 0;
        // X slab
        if (Math.abs(ldx) < 1e-6) { if (ox < -hx || ox > hx) continue; }
        else {
          let a = (-hx - ox) / ldx, b = (hx - ox) / ldx, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = sn; ny = 0; nz = 0; hitFace = sn > 0 ? 1 : 2; }
          if (t0 > t1) continue;
        }
        // Y slab
        if (Math.abs(ldy) < 1e-6) { if (oy < -hy || oy > hy) continue; }
        else {
          let a = (-hy - oy) / ldy, b = (hy - oy) / ldy, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = sn; nz = 0; hitFace = sn > 0 ? 3 : 4; }
          if (t0 > t1) continue;
        }
        // Z slab
        if (Math.abs(ldz) < 1e-6) { if (oz < -hz || oz > hz) continue; }
        else {
          let a = (-hz - oz) / ldz, b = (hz - oz) / ldz, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = 0; nz = sn; hitFace = sn > 0 ? 5 : 6; }
          if (t0 > t1) continue;
        }
        const t = t1;
        if (t <= zbf[py * N + px]) continue;
        const lx = ox + ldx * t, ly = oy + ldy * t, lz = oz + ldz * t;
        let gnx = nx, gny = ny, gnz = nz;
        if (R) {
          gnx = R[0] * nx + R[1] * ny + R[2] * nz;
          gny = R[3] * nx + R[4] * ny + R[5] * nz;
          gnz = R[6] * nx + R[7] * ny + R[8] * nz;
        }
        const nd = gnx * LX + gny * LY + gnz * LZ;
        let c;
        if (fn) {
          c = fn(lx, ly, lz, nx, ny, nz, nd, hitFace, px, py);
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
        } else {
          c = shade(ramp, nd, px, py, dth);
          // subtle top-edge crisp iso highlight on pure boxes
          if (opt && opt.bevel && ((hitFace === 5 && (lx > hx - 1.1 || ly > hy - 1.1)) || (hitFace === 1 && lz > hz - 1.0) || (hitFace === 3 && lz > hz - 1.0))) {
            c = opt.bevel;
          }
        }
        put(px, py, t, c, part, nk, hitFace);
      }
    }
  }
  // Ellipsoid (optionally rotated) centered at (mx, my, mz) with radii (rx, ry, rz)
  function ell(mx, my, mz, rx, ry, rz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    const mr = R ? Math.max(rx, ry, rz) : 0;
    const bb = R ? projBounds(mx - mr, my - mr, mz - mr, mx + mr, my + mr, mz + mr)
                 : projBounds(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz);
    const invx = 1 / (rx * rx), invy = 1 / (ry * ry), invz = 1 / (rz * rz);
    const ldx = R ? (R[0] + R[3] + R[6]) : 1;
    const ldy = R ? (R[1] + R[4] + R[7]) : 1;
    const ldz = R ? (R[2] + R[5] + R[8]) : 1;
    const A = ldx * ldx * invx + ldy * ldy * invy + ldz * ldz * invz;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        let ox = sx - mx, oy = sy - my, oz = -mz;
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
        const t = (-B + Math.sqrt(disc)) / A;
        if (t <= zbf[py * N + px]) continue;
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
        put(px, py, t, c, part, nk, 1);
      }
    }
  }
  // Vertical cylinder / frustum / cone from z0 to z1 with radii r0 (bottom) to r1 (top)
  function cyl(mx, my, z0, z1, r0, r1, ramp, part, opt) {
    const h = z1 - z0;
    if (h <= 0.001) return;
    const rm = Math.max(r0, r1);
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    const openTop = opt && opt.openTop;
    const hollow = opt && opt.hollow || 0; // inner radius ratio or absolute thickness
    const bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1);
    const k = (r1 - r0) / h;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        const ox = sx - mx, oy = sy - my;
        // 1. Top cap (z = z1)
        if (!openTop && r1 > 0.01) {
          const tc = z1;
          const cx1 = ox + tc, cy1 = oy + tc;
          const d2 = cx1 * cx1 + cy1 * cy1;
          if (d2 <= r1 * r1 && d2 >= hollow * hollow && tc > zbf[py * N + px]) {
            const nd = LZ;
            let c = fn ? fn(cx1, cy1, h, 0, 0, 1, nd, 5, px, py) : undefined;
            if (c !== null) {
              if (c === undefined) c = shade(ramp, nd, px, py, dth);
              put(px, py, tc, c, part, nk, 5);
            }
          }
        }
        // 2. Curved side: (ox + t)^2 + (oy + t)^2 = (r0 + k*(t - z0))^2
        const rb = r0 - k * z0;
        const A = 2 - k * k;
        const B = ox + oy - rb * k;
        const C = ox * ox + oy * oy - rb * rb;
        const disc = B * B - A * C;
        if (disc >= 0 && Math.abs(A) > 1e-6) {
          const sq = Math.sqrt(disc);
          let ta = (-B + sq) / A, tb = (-B - sq) / A;
          if (tb > ta) { const w = ta; ta = tb; tb = w; }
          const ts = [ta, tb];
          for (let j = 0; j < 2; j++) {
            const t = ts[j];
            if (t < z0 || t > z1 || t <= zbf[py * N + px]) continue;
            if (j === 1 && !openTop && !hollow) continue;
            const lx = ox + t, ly = oy + t, lz = t - z0;
            const rad = r0 + k * lz;
            if (rad < 0) continue;
            let nx = lx, ny = ly, nz = -k * rad;
            const nl = Math.hypot(nx, ny, nz) || 1;
            nx /= nl; ny /= nl; nz /= nl;
            if (j === 1) { nx = -nx; ny = -ny; nz = -nz; }
            const nd = nx * LX + ny * LY + nz * LZ;
            let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, j === 0 ? 1 : 2, px, py) : undefined;
            if (c === null) continue;
            if (c === undefined) c = shade(ramp, nd, px, py, dth);
            put(px, py, t, c, part, nk, j === 0 ? 1 : 2);
          }
        }
      }
    }
  }
  // Capsule (tapered rounded tube) between two 3D points (x0,y0,z0) -> (x1,y1,z1) with radii r0 -> r1
  function cap(x0, y0, z0, x1, y1, z1, r0, r1, ramp, part, opt) {
    const ux = x1 - x0, uy = y1 - y0, uz = z1 - z0;
    const len2 = ux * ux + uy * uy + uz * uz;
    const len = Math.sqrt(len2) || 1e-5;
    const rm = Math.max(r0, r1);
    const bb = projBounds(
      Math.min(x0, x1) - rm, Math.min(y0, y1) - rm, Math.min(z0, z1) - rm,
      Math.max(x0, x1) + rm, Math.max(y0, y1) + rm, Math.max(z0, z1) + rm
    );
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    // Fast exact axis-aligned/general cylinder + end spheres via iterative plane-perp?
    // Build orthonormal basis around axis u
    const ax = ux / len, ay = uy / len, az = uz / len;
    const refX = Math.abs(az) < 0.9 ? 0 : 1, refY = 0, refZ = Math.abs(az) < 0.9 ? 1 : 0;
    let bx = ay * refZ - az * refY, by = az * refX - ax * refZ, bz = ax * refY - ay * refX;
    const bl = Math.hypot(bx, by, bz) || 1;
    bx /= bl; by /= bl; bz /= bl;
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    // Ray dir in local frame (b, c, a):
    const db = bx + by + bz, dc = cx + cy + cz, da = ax + ay + az;
    const k = (r1 - r0) / len;
    const A = db * db + dc * dc - k * k * da * da;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [rx, ry] = ray(px, py);
        const curZ = zbf[py * N + px];
        // Check end spheres
        for (let s = 0; s < 2; s++) {
          const sx = s ? x1 : x0, sy = s ? y1 : y0, sz = s ? z1 : z0, sr = s ? r1 : r0;
          if (sr < 0.05) continue;
          const ox = rx - sx, oy = ry - sy, oz = -sz;
          const B = ox + oy + oz;
          const C = ox * ox + oy * oy + oz * oz - sr * sr;
          const disc = B * B - 3 * C;
          if (disc < 0) continue;
          const t = (-B + Math.sqrt(disc)) / 3;
          if (t <= curZ || t <= zbf[py * N + px]) continue;
          const lx = ox + t, ly = oy + t, lz = oz + t;
          const nx = lx / sr, ny = ly / sr, nz = lz / sr;
          const nd = nx * LX + ny * LY + nz * LZ;
          let c = fn ? fn(s ? len : 0, lx, ly, lz, nx, ny, nz, nd, px, py) : undefined;
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
          put(px, py, t, c, part, nk, 1);
        }
        // Check tapered shaft
        const ox0 = rx - x0, oy0 = ry - y0, oz0 = -z0;
        const ob = ox0 * bx + oy0 * by + oz0 * bz;
        const oc = ox0 * cx + oy0 * cy + oz0 * cz;
        const oa = ox0 * ax + oy0 * ay + oz0 * az;
        const rb = r0 + k * oa;
        const B = ob * db + oc * dc - rb * k * da;
        const C = ob * ob + oc * oc - rb * rb;
        const disc = B * B - A * C;
        if (disc >= 0 && Math.abs(A) > 1e-6) {
          const t = (-B + Math.sqrt(disc)) / A;
          if (t > zbf[py * N + px]) {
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
                put(px, py, t, c, part, nk, 1);
              }
            }
          }
        }
      }
    }
  }
  // Convex/simple polygon extruded or flat quad via 3D triangle rasterization in exact depth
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
    const dth = opt && opt.dith || 0;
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
    const t0 = p0[2] - 0.5 * (p0[0] + p0[1]) + (p0[0] + p0[1]) * 0.5;
    // Note: in our ray P(t) = (ox + t, oy + t, t), at hit point p=(x,y,z), t = z!
    const fz = nx * p0[0] + ny * p0[1] + nz * p0[2];
    const invD = 1 / (nx + ny + nz);
    for (let py = mnY; py <= mxY; py++) {
      for (let px = mnX; px <= mxX; px++) {
        const w1 = ((s1x - px) * (s2y - py) - (s2x - px) * (s1y - py)) * invA;
        const w2 = ((s2x - px) * (s0y - py) - (s0x - px) * (s2y - py)) * invA;
        const w3 = 1 - w1 - w2;
        if (w1 < -0.02 || w2 < -0.02 || w3 < -0.02) continue;
        const [rx, ry] = ray(px, py);
        const t = (fz - nx * rx - ny * ry) * invD;
        if (t <= zbf[py * N + px]) continue;
        const wx = rx + t, wy = ry + t, wz = t;
        let c = fn ? fn(wx, wy, wz, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = shade(ramp, nd, px, py, dth);
        put(px, py, t, c, part, nk, 3);
      }
    }
  }
  function quad(p0, p1, p2, p3, ramp, part, opt) {
    tri(p0, p1, p2, ramp, part, opt);
    tri(p0, p2, p3, ramp, part, opt);
  }
  // Extruded flat polygon (pts in 2D plane + thickness vector) or simple prism helper
  function dot3(x, y, z, c, r = 0, part = 200, nk = 1) {
    const sx = Math.round(CX + (x - y) * S);
    const sy = Math.round(CY + (x + y) * 0.5 * S - z * S);
    const t = z + 0.05;
    if (r <= 0) put(sx, sy, t, c, part, nk, 0);
    else {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) put(sx + dx, sy + dy, t, c, part, nk, 0);
      }
    }
  }
  // Screen-space crisp dot/sparkle (strictly opaque)
  function sdot(px, py, c, r = 0) {
    const xi = Math.round(px), yi = Math.round(py);
    if (r <= 0) {
      if (xi >= 1 && xi < N - 1 && yi >= 1 && yi < N - 1) {
        const i = yi * N + xi;
        col[i] = typeof c === "number" ? c : pMap[c];
        noInk[i] = 1;
        zbf[i] = 1e6;
      }
    } else {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= r) sdot(xi + dx, yi + dy, c, 0);
      }
    }
  }
  function flush(creaseGap = 4.2, useCrease = true) {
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
          let drawC = c;
          if (useCrease && !noInk[i] && pid[i] > 0) {
            const z0 = zbf[i];
            for (let k = 0; k < 4; k++) {
              const nx = x + (k === 0 ? 1 : k === 2 ? -1 : 0);
              const ny = y + (k === 1 ? 1 : k === 3 ? -1 : 0);
              if (nx < 0 || nx >= N || ny < 0 || ny >= N) continue;
              const j = ny * N + nx;
              if (col[j] && pid[j] > 0 && pid[j] !== pid[i] && !noInk[j] && (zbf[j] - z0) > creaseGap) {
                drawC = CREASE;
                break;
              }
            }
          }
          data[i] = pal32[drawC];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    clear();
    const t = frame % 60;

    function pulse(t, a, b, c, d) {
      return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
    }
    const woodR = ["H", "J", "O", "T", "I"];
    const steelR = ["B", "A"];
    const loose = pulse(t, 4, 25, 34, 54);
    const shift = loose * 4.5;

    // 4 heavy square corner legs
    const legP = [[-17, -9], [17, -9], [-17, 9], [17, 9]];
    for (let i = 0; i < 4; i++) {
      box(legP[i][0], legP[i][1], -7, 2.5, 2.5, 13.0, woodR, 10 + i);
    }
    // Lower shelf board spanning between legs
    box(0, 0, -10.5, 18.0, 9.8, 1.4, woodR, 15, { bevel: "I" });

    // Thick butcher-block tabletop with round bench-dog holes!
    box(0, 0, 8.2, 22.0, 13.0, 3.0, woodR, 20, {
      bevel: "I",
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        if (f === 5) {
          // 5 round dog holes along back row
          for (let i = -2; i <= 2; i++) {
            if (Math.hypot(lx - i * 8.0, ly + 4.0) < 1.8) return "H";
            if (Math.hypot(lx - i * 8.0, ly - 5.0) < 1.8) return "H";
          }
          // Subtle plank seams
          if (Math.abs((ly + 40) % 5.5) < 0.45) return "O";
          return shade(["O", "T", "I"], nd, px, py);
        }
        return shade(woodR, nd, px, py);
      }
    });

    // Sliding wooden front vise jaw on front-left (+Y) face + steel screws + spinning crossbar handle!
    const vy = 14.5 + shift;
    cap(-11, 12.5, 6.2, -11, vy, 6.2, 1.2, 1.2, steelR, 24, { noInk: 1 });
    cap(-1, 12.5, 6.2, -1, vy, 6.2, 1.2, 1.2, steelR, 25, { noInk: 1 });
    box(-6, vy, 6.0, 8.2, 2.2, 3.4, woodR, 28, { bevel: "I" });
    // Center vise hub & rotating handle bar
    cap(-6, vy + 1.8, 6.0, -6, vy + 4.4, 6.0, 1.7, 1.7, steelR, 29, { noInk: 1 });
    const ang = loose * 2.8;
    const hx = -6 + Math.cos(ang) * 7.2, hz = 6.0 + Math.sin(ang) * 7.2;
    const hx2 = -6 - Math.cos(ang) * 7.2, hz2 = 6.0 - Math.sin(ang) * 7.2;
    cap(hx, vy + 4.6, hz, hx2, vy + 4.6, hz2, 1.0, 1.0, ["J", "O", "T", "I"], 30, { noInk: 1 });
    ell(hx, vy + 4.6, hz, 1.5, 1.5, 1.5, ["H", "O", "T"], 31, { noInk: 1 });
    ell(hx2, vy + 4.6, hz2, 1.5, 1.5, 1.5, ["H", "O", "T"], 32, { noInk: 1 });

    flush(3.4, true);
    return canvas;
  };
})();
return workbench_iso;
},
function(){
const smelter_iso = (() => {
  // 溶鉱炉　12fps・48コマ
  const pal = {
    "K": "#271821",
    "D": "#403047",
    "B": "#62566a",
    "S": "#8e8192",
    "A": "#c5b7b0",
    "C": "#dfefff",
    "E": "#cb2324",
    "R": "#ff5022",
    "H": "#6f3434",
    "J": "#97452b",
    "O": "#be5932",
    "T": "#e88755",
    "G": "#ffad16",
    "Y": "#fff069",
    "F": "#fff1ca"
  };
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const NN = N * N;
  const col = new Uint8Array(NN);
  const pid = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const nbf = new Float32Array(NN); // stores packed or simple shade/normal flag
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
  const CREASE = pMap["K"] || INK;
  let S = 1.04, CX = 38, CY = 42;
  // Light vector: top (+Z) brightest, front-left (+Y) mid, front-right (+X) deepest shadow
  const LX = -0.44, LY = 0.34, LZ = 0.83;

  function bayer(x, y) {
    return ((x & 1) * 2 + (y & 1) * 3) % 4;
  }
  function shade(ramp, nd, x, y, dith = 0) {
    const len = ramp.length;
    if (len === 1) return ramp[0];
    let v = (nd + 0.55) / 1.42;
    if (dith) v += (bayer(x, y) - 1.5) * dith;
    const idx = v <= 0 ? 0 : v >= 1 ? len - 1 : Math.floor(v * len);
    return ramp[idx];
  }
  function clear() {
    col.fill(0);
    pid.fill(0);
    zbf.fill(-1e9);
    nbf.fill(0);
    noInk.fill(0);
    data.fill(0);
  }
  function put(x, y, t, c, part, nk = 0, nv = 0) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x;
    if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c];
    if (!ci) return;
    zbf[i] = t;
    col[i] = ci;
    pid[i] = part;
    noInk[i] = nk;
    nbf[i] = nv;
  }
  function projBounds(x0, y0, z0, x1, y1, z1, pad = 2) {
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) {
      const sx = CX + (xs[a] - ys[b]) * S;
      const sy = CY + (xs[a] + ys[b]) * 0.5 * S - zs[c] * S;
      if (sx < mnX) mnX = sx; if (sx > mxX) mxX = sx;
      if (sy < mnY) mnY = sy; if (sy > mxY) mxY = sy;
    }
    return [
      Math.max(1, Math.floor(mnX - pad)),
      Math.min(N - 2, Math.ceil(mxX + pad)),
      Math.max(1, Math.floor(mnY - pad)),
      Math.min(N - 2, Math.ceil(mxY + pad))
    ];
  }
  function makeRot(rx, ry, rz) {
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    // R = Rz * Ry * Rx
    return [
      cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx,
      sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx,
      -sy,     cy * sx,                cy * cx
    ];
  }
  function mulT(m, x, y, z) {
    return [
      m[0] * x + m[3] * y + m[6] * z,
      m[1] * x + m[4] * y + m[7] * z,
      m[2] * x + m[5] * y + m[8] * z
    ];
  }
  function mul(m, x, y, z) {
    return [
      m[0] * x + m[1] * y + m[2] * z,
      m[3] * x + m[4] * y + m[5] * z,
      m[6] * x + m[7] * y + m[8] * z
    ];
  }
  function ray(px, py) {
    const u = (px - CX) / S;
    const v = (py - CY) / S;
    return [v + 0.5 * u, v - 0.5 * u];
  }
  // Axis-aligned or oriented box: half-extents (hx, hy, hz), center (mx, my, mz)
  function box(mx, my, mz, hx, hy, hz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    const rad = R ? Math.hypot(hx, hy, hz) : 0;
    const bb = R ? projBounds(mx - rad, my - rad, mz - rad, mx + rad, my + rad, mz + rad)
                 : projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    const ldx = R ? mCol(R, 0) : 1, ldy = R ? mCol(R, 1) : 1, ldz = R ? mCol(R, 2) : 1;
    function mCol(m, i) { return m[i] + m[3 + i] + m[6 + i]; }
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [rx, ry] = ray(px, py);
        let ox = rx - mx, oy = ry - my, oz = -mz;
        if (R) {
          const lx = R[0] * ox + R[3] * oy + R[6] * oz;
          const ly = R[1] * ox + R[4] * oy + R[7] * oz;
          const lz = R[2] * ox + R[5] * oy + R[8] * oz;
          ox = lx; oy = ly; oz = lz;
        }
        let t0 = -1e9, t1 = 1e9, nx = 0, ny = 0, nz = 0, hitFace = 0;
        // X slab
        if (Math.abs(ldx) < 1e-6) { if (ox < -hx || ox > hx) continue; }
        else {
          let a = (-hx - ox) / ldx, b = (hx - ox) / ldx, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = sn; ny = 0; nz = 0; hitFace = sn > 0 ? 1 : 2; }
          if (t0 > t1) continue;
        }
        // Y slab
        if (Math.abs(ldy) < 1e-6) { if (oy < -hy || oy > hy) continue; }
        else {
          let a = (-hy - oy) / ldy, b = (hy - oy) / ldy, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = sn; nz = 0; hitFace = sn > 0 ? 3 : 4; }
          if (t0 > t1) continue;
        }
        // Z slab
        if (Math.abs(ldz) < 1e-6) { if (oz < -hz || oz > hz) continue; }
        else {
          let a = (-hz - oz) / ldz, b = (hz - oz) / ldz, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = 0; nz = sn; hitFace = sn > 0 ? 5 : 6; }
          if (t0 > t1) continue;
        }
        const t = t1;
        if (t <= zbf[py * N + px]) continue;
        const lx = ox + ldx * t, ly = oy + ldy * t, lz = oz + ldz * t;
        let gnx = nx, gny = ny, gnz = nz;
        if (R) {
          gnx = R[0] * nx + R[1] * ny + R[2] * nz;
          gny = R[3] * nx + R[4] * ny + R[5] * nz;
          gnz = R[6] * nx + R[7] * ny + R[8] * nz;
        }
        const nd = gnx * LX + gny * LY + gnz * LZ;
        let c;
        if (fn) {
          c = fn(lx, ly, lz, nx, ny, nz, nd, hitFace, px, py);
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
        } else {
          c = shade(ramp, nd, px, py, dth);
          // subtle top-edge crisp iso highlight on pure boxes
          if (opt && opt.bevel && ((hitFace === 5 && (lx > hx - 1.1 || ly > hy - 1.1)) || (hitFace === 1 && lz > hz - 1.0) || (hitFace === 3 && lz > hz - 1.0))) {
            c = opt.bevel;
          }
        }
        put(px, py, t, c, part, nk, hitFace);
      }
    }
  }
  // Ellipsoid (optionally rotated) centered at (mx, my, mz) with radii (rx, ry, rz)
  function ell(mx, my, mz, rx, ry, rz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    const mr = R ? Math.max(rx, ry, rz) : 0;
    const bb = R ? projBounds(mx - mr, my - mr, mz - mr, mx + mr, my + mr, mz + mr)
                 : projBounds(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz);
    const invx = 1 / (rx * rx), invy = 1 / (ry * ry), invz = 1 / (rz * rz);
    const ldx = R ? (R[0] + R[3] + R[6]) : 1;
    const ldy = R ? (R[1] + R[4] + R[7]) : 1;
    const ldz = R ? (R[2] + R[5] + R[8]) : 1;
    const A = ldx * ldx * invx + ldy * ldy * invy + ldz * ldz * invz;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        let ox = sx - mx, oy = sy - my, oz = -mz;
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
        const t = (-B + Math.sqrt(disc)) / A;
        if (t <= zbf[py * N + px]) continue;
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
        put(px, py, t, c, part, nk, 1);
      }
    }
  }
  // Vertical cylinder / frustum / cone from z0 to z1 with radii r0 (bottom) to r1 (top)
  function cyl(mx, my, z0, z1, r0, r1, ramp, part, opt) {
    const h = z1 - z0;
    if (h <= 0.001) return;
    const rm = Math.max(r0, r1);
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    const openTop = opt && opt.openTop;
    const hollow = opt && opt.hollow || 0; // inner radius ratio or absolute thickness
    const bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1);
    const k = (r1 - r0) / h;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        const ox = sx - mx, oy = sy - my;
        // 1. Top cap (z = z1)
        if (!openTop && r1 > 0.01) {
          const tc = z1;
          const cx1 = ox + tc, cy1 = oy + tc;
          const d2 = cx1 * cx1 + cy1 * cy1;
          if (d2 <= r1 * r1 && d2 >= hollow * hollow && tc > zbf[py * N + px]) {
            const nd = LZ;
            let c = fn ? fn(cx1, cy1, h, 0, 0, 1, nd, 5, px, py) : undefined;
            if (c !== null) {
              if (c === undefined) c = shade(ramp, nd, px, py, dth);
              put(px, py, tc, c, part, nk, 5);
            }
          }
        }
        // 2. Curved side: (ox + t)^2 + (oy + t)^2 = (r0 + k*(t - z0))^2
        const rb = r0 - k * z0;
        const A = 2 - k * k;
        const B = ox + oy - rb * k;
        const C = ox * ox + oy * oy - rb * rb;
        const disc = B * B - A * C;
        if (disc >= 0 && Math.abs(A) > 1e-6) {
          const sq = Math.sqrt(disc);
          let ta = (-B + sq) / A, tb = (-B - sq) / A;
          if (tb > ta) { const w = ta; ta = tb; tb = w; }
          const ts = [ta, tb];
          for (let j = 0; j < 2; j++) {
            const t = ts[j];
            if (t < z0 || t > z1 || t <= zbf[py * N + px]) continue;
            if (j === 1 && !openTop && !hollow) continue;
            const lx = ox + t, ly = oy + t, lz = t - z0;
            const rad = r0 + k * lz;
            if (rad < 0) continue;
            let nx = lx, ny = ly, nz = -k * rad;
            const nl = Math.hypot(nx, ny, nz) || 1;
            nx /= nl; ny /= nl; nz /= nl;
            if (j === 1) { nx = -nx; ny = -ny; nz = -nz; }
            const nd = nx * LX + ny * LY + nz * LZ;
            let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, j === 0 ? 1 : 2, px, py) : undefined;
            if (c === null) continue;
            if (c === undefined) c = shade(ramp, nd, px, py, dth);
            put(px, py, t, c, part, nk, j === 0 ? 1 : 2);
          }
        }
      }
    }
  }
  // Capsule (tapered rounded tube) between two 3D points (x0,y0,z0) -> (x1,y1,z1) with radii r0 -> r1
  function cap(x0, y0, z0, x1, y1, z1, r0, r1, ramp, part, opt) {
    const ux = x1 - x0, uy = y1 - y0, uz = z1 - z0;
    const len2 = ux * ux + uy * uy + uz * uz;
    const len = Math.sqrt(len2) || 1e-5;
    const rm = Math.max(r0, r1);
    const bb = projBounds(
      Math.min(x0, x1) - rm, Math.min(y0, y1) - rm, Math.min(z0, z1) - rm,
      Math.max(x0, x1) + rm, Math.max(y0, y1) + rm, Math.max(z0, z1) + rm
    );
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    // Fast exact axis-aligned/general cylinder + end spheres via iterative plane-perp?
    // Build orthonormal basis around axis u
    const ax = ux / len, ay = uy / len, az = uz / len;
    const refX = Math.abs(az) < 0.9 ? 0 : 1, refY = 0, refZ = Math.abs(az) < 0.9 ? 1 : 0;
    let bx = ay * refZ - az * refY, by = az * refX - ax * refZ, bz = ax * refY - ay * refX;
    const bl = Math.hypot(bx, by, bz) || 1;
    bx /= bl; by /= bl; bz /= bl;
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    // Ray dir in local frame (b, c, a):
    const db = bx + by + bz, dc = cx + cy + cz, da = ax + ay + az;
    const k = (r1 - r0) / len;
    const A = db * db + dc * dc - k * k * da * da;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [rx, ry] = ray(px, py);
        const curZ = zbf[py * N + px];
        // Check end spheres
        for (let s = 0; s < 2; s++) {
          const sx = s ? x1 : x0, sy = s ? y1 : y0, sz = s ? z1 : z0, sr = s ? r1 : r0;
          if (sr < 0.05) continue;
          const ox = rx - sx, oy = ry - sy, oz = -sz;
          const B = ox + oy + oz;
          const C = ox * ox + oy * oy + oz * oz - sr * sr;
          const disc = B * B - 3 * C;
          if (disc < 0) continue;
          const t = (-B + Math.sqrt(disc)) / 3;
          if (t <= curZ || t <= zbf[py * N + px]) continue;
          const lx = ox + t, ly = oy + t, lz = oz + t;
          const nx = lx / sr, ny = ly / sr, nz = lz / sr;
          const nd = nx * LX + ny * LY + nz * LZ;
          let c = fn ? fn(s ? len : 0, lx, ly, lz, nx, ny, nz, nd, px, py) : undefined;
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
          put(px, py, t, c, part, nk, 1);
        }
        // Check tapered shaft
        const ox0 = rx - x0, oy0 = ry - y0, oz0 = -z0;
        const ob = ox0 * bx + oy0 * by + oz0 * bz;
        const oc = ox0 * cx + oy0 * cy + oz0 * cz;
        const oa = ox0 * ax + oy0 * ay + oz0 * az;
        const rb = r0 + k * oa;
        const B = ob * db + oc * dc - rb * k * da;
        const C = ob * ob + oc * oc - rb * rb;
        const disc = B * B - A * C;
        if (disc >= 0 && Math.abs(A) > 1e-6) {
          const t = (-B + Math.sqrt(disc)) / A;
          if (t > zbf[py * N + px]) {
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
                put(px, py, t, c, part, nk, 1);
              }
            }
          }
        }
      }
    }
  }
  // Convex/simple polygon extruded or flat quad via 3D triangle rasterization in exact depth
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
    const dth = opt && opt.dith || 0;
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
    const t0 = p0[2] - 0.5 * (p0[0] + p0[1]) + (p0[0] + p0[1]) * 0.5;
    // Note: in our ray P(t) = (ox + t, oy + t, t), at hit point p=(x,y,z), t = z!
    const fz = nx * p0[0] + ny * p0[1] + nz * p0[2];
    const invD = 1 / (nx + ny + nz);
    for (let py = mnY; py <= mxY; py++) {
      for (let px = mnX; px <= mxX; px++) {
        const w1 = ((s1x - px) * (s2y - py) - (s2x - px) * (s1y - py)) * invA;
        const w2 = ((s2x - px) * (s0y - py) - (s0x - px) * (s2y - py)) * invA;
        const w3 = 1 - w1 - w2;
        if (w1 < -0.02 || w2 < -0.02 || w3 < -0.02) continue;
        const [rx, ry] = ray(px, py);
        const t = (fz - nx * rx - ny * ry) * invD;
        if (t <= zbf[py * N + px]) continue;
        const wx = rx + t, wy = ry + t, wz = t;
        let c = fn ? fn(wx, wy, wz, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = shade(ramp, nd, px, py, dth);
        put(px, py, t, c, part, nk, 3);
      }
    }
  }
  function quad(p0, p1, p2, p3, ramp, part, opt) {
    tri(p0, p1, p2, ramp, part, opt);
    tri(p0, p2, p3, ramp, part, opt);
  }
  // Extruded flat polygon (pts in 2D plane + thickness vector) or simple prism helper
  function dot3(x, y, z, c, r = 0, part = 200, nk = 1) {
    const sx = Math.round(CX + (x - y) * S);
    const sy = Math.round(CY + (x + y) * 0.5 * S - z * S);
    const t = z + 0.05;
    if (r <= 0) put(sx, sy, t, c, part, nk, 0);
    else {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) put(sx + dx, sy + dy, t, c, part, nk, 0);
      }
    }
  }
  // Screen-space crisp dot/sparkle (strictly opaque)
  function sdot(px, py, c, r = 0) {
    const xi = Math.round(px), yi = Math.round(py);
    if (r <= 0) {
      if (xi >= 1 && xi < N - 1 && yi >= 1 && yi < N - 1) {
        const i = yi * N + xi;
        col[i] = typeof c === "number" ? c : pMap[c];
        noInk[i] = 1;
        zbf[i] = 1e6;
      }
    } else {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= r) sdot(xi + dx, yi + dy, c, 0);
      }
    }
  }
  function flush(creaseGap = 4.2, useCrease = true) {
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
          let drawC = c;
          if (useCrease && !noInk[i] && pid[i] > 0) {
            const z0 = zbf[i];
            for (let k = 0; k < 4; k++) {
              const nx = x + (k === 0 ? 1 : k === 2 ? -1 : 0);
              const ny = y + (k === 1 ? 1 : k === 3 ? -1 : 0);
              if (nx < 0 || nx >= N || ny < 0 || ny >= N) continue;
              const j = ny * N + nx;
              if (col[j] && pid[j] > 0 && pid[j] !== pid[i] && !noInk[j] && (zbf[j] - z0) > creaseGap) {
                drawC = CREASE;
                break;
              }
            }
          }
          data[i] = pal32[drawC];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    clear();
    const t = frame % 48;

    const a = t * Math.PI / 24;
    const brickR = ["H", "J", "O", "T"];
    const ironR = ["D", "B", "S", "A", "C"];
    function fBrick(lx, ly, lz, nx, ny, nz, nd, s, px, py) {
      const ang = Math.atan2(ly, lx);
      const row = Math.floor((lz + 40) / 4.2);
      const mH = Math.abs((lz + 40) % 4.2) < 0.65;
      const mV = Math.abs(((ang + (row % 2) * 0.35 + 10) % 0.7)) < 0.09;
      if (mH || mV) return "D";
      return shade(brickR, nd, px, py);
    }

    // Thick stone base ring
    cyl(0, 0, -18, -12, 18.5, 17.5, ["D", "B", "S", "A"], 10);
    // Main round tapered firebrick smelting chamber with glowing front firebox (+Y)!
    const glow = 0.8 + 0.2 * Math.sin(5 * a) + 0.1 * Math.cos(7 * a);
    cyl(0, 0, -12, 10, 16.5, 11.8, brickR, 12, {
      fn: (lx, ly, lz, nx, ny, nz, nd, s, px, py) => {
        // Arched red-glowing firebox mouth on front-left (+Y) face!
        if (ly > 7.5 && Math.abs(lx) < 6.8 && lz < 11.5) {
          const d = Math.hypot(lx / 6.2, (lz - 5.5) / 6.2);
          if (d < 1.0) {
            if (lz < 3.5 + glow * 2.5) return Math.sin(lx * 0.9 + t * 0.6) > 0.2 ? "F" : "Y";
            if (lz < 6.5 + glow * 2.5) return Math.sin(lx * 0.7 - t * 0.4) > 0.0 ? "G" : "R";
            return "E";
          }
          if (d < 1.25) return "D";
        }
        return fBrick(lx, ly, lz, nx, ny, nz, nd, s, px, py);
      }
    });
    // Heavy riveted iron bands strapped around furnace
    cyl(0, 0, -7, -4.5, 16.0, 15.6, ironR, 14, { noInk: 1 });
    cyl(0, 0, 2, 4.5, 14.0, 13.6, ironR, 15, { noInk: 1 });
    // Narrow top cylindrical flue chimney vent + iron collar
    cyl(0, 0, 10, 22, 6.2, 5.4, ironR, 18);
    cyl(0, 0, 21.5, 22.8, 6.2, 6.2, ["K"], 19, { noInk: 1 });
    // Short pouring trough extending down-right (+X,+Y) carrying glowing molten metal!
    box(3.5, 17.5, -13.5, 4.2, 7.2, 2.2, ironR, 22, {
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        if (f === 5 && Math.abs(lx) < 2.6) {
          const wave = ((ly + 7 - (t % 16) * 0.9 + 16) % 16);
          return wave < 3.0 ? "F" : wave < 6.0 ? "Y" : wave < 10.5 ? "G" : "R";
        }
        return shade(ironR, nd, px, py);
      }
    });
    // Rising spark ember above firebox
    const em = t % 12;
    if (em < 10) dot3(Math.cos(3 * a) * 2.5, 15.0, -5.0 + em * 1.1, em < 5 ? "F" : "Y", 0, 30);

    flush(3.4, true);
    return canvas;
  };
})();
return smelter_iso;
},
function(){
const cauldron_iso = (() => {
  // 大釜　12fps・48コマ
  const pal = {
    "K": "#1c1427",
    "D": "#30243e",
    "B": "#433952",
    "S": "#636482",
    "A": "#9192bf",
    "C": "#c6d6e7",
    "Y": "#fcff8b",
    "F": "#fff1ca",
    "V": "#114d35",
    "N": "#1e942c",
    "U": "#70d622",
    "L": "#c0ff2b"
  };
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const NN = N * N;
  const col = new Uint8Array(NN);
  const pid = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const nbf = new Float32Array(NN); // stores packed or simple shade/normal flag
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
  const CREASE = pMap["K"] || INK;
  let S = 0.98, CX = 40, CY = 40;
  // Light vector: top (+Z) brightest, front-left (+Y) mid, front-right (+X) deepest shadow
  const LX = -0.44, LY = 0.34, LZ = 0.83;

  function bayer(x, y) {
    return ((x & 1) * 2 + (y & 1) * 3) % 4;
  }
  function shade(ramp, nd, x, y, dith = 0) {
    const len = ramp.length;
    if (len === 1) return ramp[0];
    let v = (nd + 0.55) / 1.42;
    if (dith) v += (bayer(x, y) - 1.5) * dith;
    const idx = v <= 0 ? 0 : v >= 1 ? len - 1 : Math.floor(v * len);
    return ramp[idx];
  }
  function clear() {
    col.fill(0);
    pid.fill(0);
    zbf.fill(-1e9);
    nbf.fill(0);
    noInk.fill(0);
    data.fill(0);
  }
  function put(x, y, t, c, part, nk = 0, nv = 0) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x;
    if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c];
    if (!ci) return;
    zbf[i] = t;
    col[i] = ci;
    pid[i] = part;
    noInk[i] = nk;
    nbf[i] = nv;
  }
  function projBounds(x0, y0, z0, x1, y1, z1, pad = 2) {
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) {
      const sx = CX + (xs[a] - ys[b]) * S;
      const sy = CY + (xs[a] + ys[b]) * 0.5 * S - zs[c] * S;
      if (sx < mnX) mnX = sx; if (sx > mxX) mxX = sx;
      if (sy < mnY) mnY = sy; if (sy > mxY) mxY = sy;
    }
    return [
      Math.max(1, Math.floor(mnX - pad)),
      Math.min(N - 2, Math.ceil(mxX + pad)),
      Math.max(1, Math.floor(mnY - pad)),
      Math.min(N - 2, Math.ceil(mxY + pad))
    ];
  }
  function makeRot(rx, ry, rz) {
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    // R = Rz * Ry * Rx
    return [
      cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx,
      sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx,
      -sy,     cy * sx,                cy * cx
    ];
  }
  function mulT(m, x, y, z) {
    return [
      m[0] * x + m[3] * y + m[6] * z,
      m[1] * x + m[4] * y + m[7] * z,
      m[2] * x + m[5] * y + m[8] * z
    ];
  }
  function mul(m, x, y, z) {
    return [
      m[0] * x + m[1] * y + m[2] * z,
      m[3] * x + m[4] * y + m[5] * z,
      m[6] * x + m[7] * y + m[8] * z
    ];
  }
  function ray(px, py) {
    const u = (px - CX) / S;
    const v = (py - CY) / S;
    return [v + 0.5 * u, v - 0.5 * u];
  }
  // Axis-aligned or oriented box: half-extents (hx, hy, hz), center (mx, my, mz)
  function box(mx, my, mz, hx, hy, hz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    const rad = R ? Math.hypot(hx, hy, hz) : 0;
    const bb = R ? projBounds(mx - rad, my - rad, mz - rad, mx + rad, my + rad, mz + rad)
                 : projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    const ldx = R ? mCol(R, 0) : 1, ldy = R ? mCol(R, 1) : 1, ldz = R ? mCol(R, 2) : 1;
    function mCol(m, i) { return m[i] + m[3 + i] + m[6 + i]; }
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [rx, ry] = ray(px, py);
        let ox = rx - mx, oy = ry - my, oz = -mz;
        if (R) {
          const lx = R[0] * ox + R[3] * oy + R[6] * oz;
          const ly = R[1] * ox + R[4] * oy + R[7] * oz;
          const lz = R[2] * ox + R[5] * oy + R[8] * oz;
          ox = lx; oy = ly; oz = lz;
        }
        let t0 = -1e9, t1 = 1e9, nx = 0, ny = 0, nz = 0, hitFace = 0;
        // X slab
        if (Math.abs(ldx) < 1e-6) { if (ox < -hx || ox > hx) continue; }
        else {
          let a = (-hx - ox) / ldx, b = (hx - ox) / ldx, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = sn; ny = 0; nz = 0; hitFace = sn > 0 ? 1 : 2; }
          if (t0 > t1) continue;
        }
        // Y slab
        if (Math.abs(ldy) < 1e-6) { if (oy < -hy || oy > hy) continue; }
        else {
          let a = (-hy - oy) / ldy, b = (hy - oy) / ldy, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = sn; nz = 0; hitFace = sn > 0 ? 3 : 4; }
          if (t0 > t1) continue;
        }
        // Z slab
        if (Math.abs(ldz) < 1e-6) { if (oz < -hz || oz > hz) continue; }
        else {
          let a = (-hz - oz) / ldz, b = (hz - oz) / ldz, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = 0; nz = sn; hitFace = sn > 0 ? 5 : 6; }
          if (t0 > t1) continue;
        }
        const t = t1;
        if (t <= zbf[py * N + px]) continue;
        const lx = ox + ldx * t, ly = oy + ldy * t, lz = oz + ldz * t;
        let gnx = nx, gny = ny, gnz = nz;
        if (R) {
          gnx = R[0] * nx + R[1] * ny + R[2] * nz;
          gny = R[3] * nx + R[4] * ny + R[5] * nz;
          gnz = R[6] * nx + R[7] * ny + R[8] * nz;
        }
        const nd = gnx * LX + gny * LY + gnz * LZ;
        let c;
        if (fn) {
          c = fn(lx, ly, lz, nx, ny, nz, nd, hitFace, px, py);
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
        } else {
          c = shade(ramp, nd, px, py, dth);
          // subtle top-edge crisp iso highlight on pure boxes
          if (opt && opt.bevel && ((hitFace === 5 && (lx > hx - 1.1 || ly > hy - 1.1)) || (hitFace === 1 && lz > hz - 1.0) || (hitFace === 3 && lz > hz - 1.0))) {
            c = opt.bevel;
          }
        }
        put(px, py, t, c, part, nk, hitFace);
      }
    }
  }
  // Ellipsoid (optionally rotated) centered at (mx, my, mz) with radii (rx, ry, rz)
  function ell(mx, my, mz, rx, ry, rz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    const mr = R ? Math.max(rx, ry, rz) : 0;
    const bb = R ? projBounds(mx - mr, my - mr, mz - mr, mx + mr, my + mr, mz + mr)
                 : projBounds(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz);
    const invx = 1 / (rx * rx), invy = 1 / (ry * ry), invz = 1 / (rz * rz);
    const ldx = R ? (R[0] + R[3] + R[6]) : 1;
    const ldy = R ? (R[1] + R[4] + R[7]) : 1;
    const ldz = R ? (R[2] + R[5] + R[8]) : 1;
    const A = ldx * ldx * invx + ldy * ldy * invy + ldz * ldz * invz;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        let ox = sx - mx, oy = sy - my, oz = -mz;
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
        const t = (-B + Math.sqrt(disc)) / A;
        if (t <= zbf[py * N + px]) continue;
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
        put(px, py, t, c, part, nk, 1);
      }
    }
  }
  // Vertical cylinder / frustum / cone from z0 to z1 with radii r0 (bottom) to r1 (top)
  function cyl(mx, my, z0, z1, r0, r1, ramp, part, opt) {
    const h = z1 - z0;
    if (h <= 0.001) return;
    const rm = Math.max(r0, r1);
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    const openTop = opt && opt.openTop;
    const hollow = opt && opt.hollow || 0; // inner radius ratio or absolute thickness
    const bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1);
    const k = (r1 - r0) / h;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        const ox = sx - mx, oy = sy - my;
        // 1. Top cap (z = z1)
        if (!openTop && r1 > 0.01) {
          const tc = z1;
          const cx1 = ox + tc, cy1 = oy + tc;
          const d2 = cx1 * cx1 + cy1 * cy1;
          if (d2 <= r1 * r1 && d2 >= hollow * hollow && tc > zbf[py * N + px]) {
            const nd = LZ;
            let c = fn ? fn(cx1, cy1, h, 0, 0, 1, nd, 5, px, py) : undefined;
            if (c !== null) {
              if (c === undefined) c = shade(ramp, nd, px, py, dth);
              put(px, py, tc, c, part, nk, 5);
            }
          }
        }
        // 2. Curved side: (ox + t)^2 + (oy + t)^2 = (r0 + k*(t - z0))^2
        const rb = r0 - k * z0;
        const A = 2 - k * k;
        const B = ox + oy - rb * k;
        const C = ox * ox + oy * oy - rb * rb;
        const disc = B * B - A * C;
        if (disc >= 0 && Math.abs(A) > 1e-6) {
          const sq = Math.sqrt(disc);
          let ta = (-B + sq) / A, tb = (-B - sq) / A;
          if (tb > ta) { const w = ta; ta = tb; tb = w; }
          const ts = [ta, tb];
          for (let j = 0; j < 2; j++) {
            const t = ts[j];
            if (t < z0 || t > z1 || t <= zbf[py * N + px]) continue;
            if (j === 1 && !openTop && !hollow) continue;
            const lx = ox + t, ly = oy + t, lz = t - z0;
            const rad = r0 + k * lz;
            if (rad < 0) continue;
            let nx = lx, ny = ly, nz = -k * rad;
            const nl = Math.hypot(nx, ny, nz) || 1;
            nx /= nl; ny /= nl; nz /= nl;
            if (j === 1) { nx = -nx; ny = -ny; nz = -nz; }
            const nd = nx * LX + ny * LY + nz * LZ;
            let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, j === 0 ? 1 : 2, px, py) : undefined;
            if (c === null) continue;
            if (c === undefined) c = shade(ramp, nd, px, py, dth);
            put(px, py, t, c, part, nk, j === 0 ? 1 : 2);
          }
        }
      }
    }
  }
  // Capsule (tapered rounded tube) between two 3D points (x0,y0,z0) -> (x1,y1,z1) with radii r0 -> r1
  function cap(x0, y0, z0, x1, y1, z1, r0, r1, ramp, part, opt) {
    const ux = x1 - x0, uy = y1 - y0, uz = z1 - z0;
    const len2 = ux * ux + uy * uy + uz * uz;
    const len = Math.sqrt(len2) || 1e-5;
    const rm = Math.max(r0, r1);
    const bb = projBounds(
      Math.min(x0, x1) - rm, Math.min(y0, y1) - rm, Math.min(z0, z1) - rm,
      Math.max(x0, x1) + rm, Math.max(y0, y1) + rm, Math.max(z0, z1) + rm
    );
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    // Fast exact axis-aligned/general cylinder + end spheres via iterative plane-perp?
    // Build orthonormal basis around axis u
    const ax = ux / len, ay = uy / len, az = uz / len;
    const refX = Math.abs(az) < 0.9 ? 0 : 1, refY = 0, refZ = Math.abs(az) < 0.9 ? 1 : 0;
    let bx = ay * refZ - az * refY, by = az * refX - ax * refZ, bz = ax * refY - ay * refX;
    const bl = Math.hypot(bx, by, bz) || 1;
    bx /= bl; by /= bl; bz /= bl;
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    // Ray dir in local frame (b, c, a):
    const db = bx + by + bz, dc = cx + cy + cz, da = ax + ay + az;
    const k = (r1 - r0) / len;
    const A = db * db + dc * dc - k * k * da * da;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [rx, ry] = ray(px, py);
        const curZ = zbf[py * N + px];
        // Check end spheres
        for (let s = 0; s < 2; s++) {
          const sx = s ? x1 : x0, sy = s ? y1 : y0, sz = s ? z1 : z0, sr = s ? r1 : r0;
          if (sr < 0.05) continue;
          const ox = rx - sx, oy = ry - sy, oz = -sz;
          const B = ox + oy + oz;
          const C = ox * ox + oy * oy + oz * oz - sr * sr;
          const disc = B * B - 3 * C;
          if (disc < 0) continue;
          const t = (-B + Math.sqrt(disc)) / 3;
          if (t <= curZ || t <= zbf[py * N + px]) continue;
          const lx = ox + t, ly = oy + t, lz = oz + t;
          const nx = lx / sr, ny = ly / sr, nz = lz / sr;
          const nd = nx * LX + ny * LY + nz * LZ;
          let c = fn ? fn(s ? len : 0, lx, ly, lz, nx, ny, nz, nd, px, py) : undefined;
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
          put(px, py, t, c, part, nk, 1);
        }
        // Check tapered shaft
        const ox0 = rx - x0, oy0 = ry - y0, oz0 = -z0;
        const ob = ox0 * bx + oy0 * by + oz0 * bz;
        const oc = ox0 * cx + oy0 * cy + oz0 * cz;
        const oa = ox0 * ax + oy0 * ay + oz0 * az;
        const rb = r0 + k * oa;
        const B = ob * db + oc * dc - rb * k * da;
        const C = ob * ob + oc * oc - rb * rb;
        const disc = B * B - A * C;
        if (disc >= 0 && Math.abs(A) > 1e-6) {
          const t = (-B + Math.sqrt(disc)) / A;
          if (t > zbf[py * N + px]) {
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
                put(px, py, t, c, part, nk, 1);
              }
            }
          }
        }
      }
    }
  }
  // Convex/simple polygon extruded or flat quad via 3D triangle rasterization in exact depth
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
    const dth = opt && opt.dith || 0;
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
    const t0 = p0[2] - 0.5 * (p0[0] + p0[1]) + (p0[0] + p0[1]) * 0.5;
    // Note: in our ray P(t) = (ox + t, oy + t, t), at hit point p=(x,y,z), t = z!
    const fz = nx * p0[0] + ny * p0[1] + nz * p0[2];
    const invD = 1 / (nx + ny + nz);
    for (let py = mnY; py <= mxY; py++) {
      for (let px = mnX; px <= mxX; px++) {
        const w1 = ((s1x - px) * (s2y - py) - (s2x - px) * (s1y - py)) * invA;
        const w2 = ((s2x - px) * (s0y - py) - (s0x - px) * (s2y - py)) * invA;
        const w3 = 1 - w1 - w2;
        if (w1 < -0.02 || w2 < -0.02 || w3 < -0.02) continue;
        const [rx, ry] = ray(px, py);
        const t = (fz - nx * rx - ny * ry) * invD;
        if (t <= zbf[py * N + px]) continue;
        const wx = rx + t, wy = ry + t, wz = t;
        let c = fn ? fn(wx, wy, wz, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = shade(ramp, nd, px, py, dth);
        put(px, py, t, c, part, nk, 3);
      }
    }
  }
  function quad(p0, p1, p2, p3, ramp, part, opt) {
    tri(p0, p1, p2, ramp, part, opt);
    tri(p0, p2, p3, ramp, part, opt);
  }
  // Extruded flat polygon (pts in 2D plane + thickness vector) or simple prism helper
  function dot3(x, y, z, c, r = 0, part = 200, nk = 1) {
    const sx = Math.round(CX + (x - y) * S);
    const sy = Math.round(CY + (x + y) * 0.5 * S - z * S);
    const t = z + 0.05;
    if (r <= 0) put(sx, sy, t, c, part, nk, 0);
    else {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) put(sx + dx, sy + dy, t, c, part, nk, 0);
      }
    }
  }
  // Screen-space crisp dot/sparkle (strictly opaque)
  function sdot(px, py, c, r = 0) {
    const xi = Math.round(px), yi = Math.round(py);
    if (r <= 0) {
      if (xi >= 1 && xi < N - 1 && yi >= 1 && yi < N - 1) {
        const i = yi * N + xi;
        col[i] = typeof c === "number" ? c : pMap[c];
        noInk[i] = 1;
        zbf[i] = 1e6;
      }
    } else {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= r) sdot(xi + dx, yi + dy, c, 0);
      }
    }
  }
  function flush(creaseGap = 4.2, useCrease = true) {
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
          let drawC = c;
          if (useCrease && !noInk[i] && pid[i] > 0) {
            const z0 = zbf[i];
            for (let k = 0; k < 4; k++) {
              const nx = x + (k === 0 ? 1 : k === 2 ? -1 : 0);
              const ny = y + (k === 1 ? 1 : k === 3 ? -1 : 0);
              if (nx < 0 || nx >= N || ny < 0 || ny >= N) continue;
              const j = ny * N + nx;
              if (col[j] && pid[j] > 0 && pid[j] !== pid[i] && !noInk[j] && (zbf[j] - z0) > creaseGap) {
                drawC = CREASE;
                break;
              }
            }
          }
          data[i] = pal32[drawC];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    clear();
    const t = frame % 48;

    const ph = t * Math.PI / 24;
    const ironR = ["K", "D", "B", "S", "A"];
    const brewR = ["V", "N", "U", "L"];

    // 3 short chunky cast-iron tripod feet
    for (let i = 0; i < 3; i++) {
      const a = i * (Math.PI * 2 / 3) + 0.5;
      cap(Math.cos(a) * 11, Math.sin(a) * 11, -10, Math.cos(a) * 12, Math.sin(a) * 12, -19.5, 3.8, 3.0, ironR, 10 + i);
    }

    // Two round iron side handles on -X and +X
    for (const sgn of [-1, 1]) {
      const hx = sgn * 18.8;
      cap(hx, -4.5, 3.5, hx + sgn * 3.8, -3.5, 1.5, 1.6, 1.5, ironR, 15, { noInk: 1 });
      cap(hx + sgn * 3.8, -3.5, 1.5, hx + sgn * 3.8, 3.5, 1.5, 1.5, 1.5, ironR, 15, { noInk: 1 });
      cap(hx + sgn * 3.8, 3.5, 1.5, hx, 4.5, 3.5, 1.5, 1.6, ironR, 15, { noInk: 1 });
    }

    // Bulbous cast-iron kettle pot belly
    ell(0, 0, -2.5, 19.2, 19.2, 14.2, ironR, 20, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (lz > 9.0) return null; // cut open top mouth!
        if (nx < -0.55 && ny > 0.25 && lz > -3 && lz < 7) return "C"; // crisp metal highlight
        return shade(ironR, nd, px, py);
      }
    });

    // Flared thick cast-iron lip rim
    cyl(0, 0, 7.2, 12.2, 16.0, 17.5, ironR, 22, { hollow: 13.0 });

    // Glowing wavy bubbling yellow-green potion surface!
    cyl(0, 0, 8.2, 10.2, 13.6, 13.6, brewR, 25, {
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        if (f !== 5) return "V";
        const r = Math.hypot(lx, ly);
        if (r > 12.2) return "V";
        const wave = Math.sin(lx * 0.4 + ph * 3) * Math.cos(ly * 0.4 - ph * 2);
        return wave > 0.55 ? "Y" : wave > 0.1 ? "L" : wave > -0.45 ? "U" : "N";
      }
    });

    // Expanding & popping glossy bubbles!
    const bubs = [[-6.5, 2.5, 0, 4.2], [5.5, -3.0, 14, 3.5], [1.0, 4.0, 29, 4.8]];
    for (const [bx, by, start, maxR] of bubs) {
      const k = (t + 48 - start) % 48;
      if (k < 14) {
        const s = Math.max(0, Math.min(1, (k + 1) / 11, (14 - k) / 2));
        if (s > 0.2) {
          const r = maxR * s;
          ell(bx, by, 10.2 + r * 0.85, r, r, r, ["V", "N", "U", "L", "Y"], 30, { noInk: 1 });
          if (r > 1.8) dot3(bx - r * 0.4, by + r * 0.3, 10.2 + r * 1.4, "F", 0, 31);
        }
      } else if (k < 22) {
        const u = k - 14;
        dot3(bx - 1.5 - u * 0.4, by + u * 0.3, 15.5 + u * 0.5, "L", 0, 32);
        dot3(bx + 1.5 + u * 0.4, by - u * 0.2, 16.5 + u * 0.3, "Y", 0, 32);
      }
    }

    flush(3.4, true);
    return canvas;
  };
})();
return cauldron_iso;
},
function(){
const crystalball_iso = (() => {
  // 水晶玉　12fps・72コマ
  const pal = {
    "K": "#291331",
    "C": "#dfefff",
    "W": "#fffcf5",
    "M": "#d7ccff",
    "P": "#e2ffff",
    "H": "#783725",
    "J": "#a84e29",
    "O": "#cf722e",
    "G": "#ffbd32",
    "Y": "#fff38b",
    "I": "#ffdc98",
    "a": "#28227d",
    "b": "#2953c9",
    "c": "#4691fe",
    "d": "#6adfff",
    "f": "#472161",
    "g": "#7042c2",
    "h": "#956aff",
    "i": "#edc5ff"
  };
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const NN = N * N;
  const col = new Uint8Array(NN);
  const pid = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const nbf = new Float32Array(NN); // stores packed or simple shade/normal flag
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
  const CREASE = pMap["K"] || INK;
  let S = 1, CX = 40, CY = 44;
  // Light vector: top (+Z) brightest, front-left (+Y) mid, front-right (+X) deepest shadow
  const LX = -0.44, LY = 0.34, LZ = 0.83;

  function bayer(x, y) {
    return ((x & 1) * 2 + (y & 1) * 3) % 4;
  }
  function shade(ramp, nd, x, y, dith = 0) {
    const len = ramp.length;
    if (len === 1) return ramp[0];
    let v = (nd + 0.55) / 1.42;
    if (dith) v += (bayer(x, y) - 1.5) * dith;
    const idx = v <= 0 ? 0 : v >= 1 ? len - 1 : Math.floor(v * len);
    return ramp[idx];
  }
  function clear() {
    col.fill(0);
    pid.fill(0);
    zbf.fill(-1e9);
    nbf.fill(0);
    noInk.fill(0);
    data.fill(0);
  }
  function put(x, y, t, c, part, nk = 0, nv = 0) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x;
    if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c];
    if (!ci) return;
    zbf[i] = t;
    col[i] = ci;
    pid[i] = part;
    noInk[i] = nk;
    nbf[i] = nv;
  }
  function projBounds(x0, y0, z0, x1, y1, z1, pad = 2) {
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) {
      const sx = CX + (xs[a] - ys[b]) * S;
      const sy = CY + (xs[a] + ys[b]) * 0.5 * S - zs[c] * S;
      if (sx < mnX) mnX = sx; if (sx > mxX) mxX = sx;
      if (sy < mnY) mnY = sy; if (sy > mxY) mxY = sy;
    }
    return [
      Math.max(1, Math.floor(mnX - pad)),
      Math.min(N - 2, Math.ceil(mxX + pad)),
      Math.max(1, Math.floor(mnY - pad)),
      Math.min(N - 2, Math.ceil(mxY + pad))
    ];
  }
  function makeRot(rx, ry, rz) {
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    // R = Rz * Ry * Rx
    return [
      cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx,
      sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx,
      -sy,     cy * sx,                cy * cx
    ];
  }
  function mulT(m, x, y, z) {
    return [
      m[0] * x + m[3] * y + m[6] * z,
      m[1] * x + m[4] * y + m[7] * z,
      m[2] * x + m[5] * y + m[8] * z
    ];
  }
  function mul(m, x, y, z) {
    return [
      m[0] * x + m[1] * y + m[2] * z,
      m[3] * x + m[4] * y + m[5] * z,
      m[6] * x + m[7] * y + m[8] * z
    ];
  }
  function ray(px, py) {
    const u = (px - CX) / S;
    const v = (py - CY) / S;
    return [v + 0.5 * u, v - 0.5 * u];
  }
  // Axis-aligned or oriented box: half-extents (hx, hy, hz), center (mx, my, mz)
  function box(mx, my, mz, hx, hy, hz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    const rad = R ? Math.hypot(hx, hy, hz) : 0;
    const bb = R ? projBounds(mx - rad, my - rad, mz - rad, mx + rad, my + rad, mz + rad)
                 : projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    const ldx = R ? mCol(R, 0) : 1, ldy = R ? mCol(R, 1) : 1, ldz = R ? mCol(R, 2) : 1;
    function mCol(m, i) { return m[i] + m[3 + i] + m[6 + i]; }
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [rx, ry] = ray(px, py);
        let ox = rx - mx, oy = ry - my, oz = -mz;
        if (R) {
          const lx = R[0] * ox + R[3] * oy + R[6] * oz;
          const ly = R[1] * ox + R[4] * oy + R[7] * oz;
          const lz = R[2] * ox + R[5] * oy + R[8] * oz;
          ox = lx; oy = ly; oz = lz;
        }
        let t0 = -1e9, t1 = 1e9, nx = 0, ny = 0, nz = 0, hitFace = 0;
        // X slab
        if (Math.abs(ldx) < 1e-6) { if (ox < -hx || ox > hx) continue; }
        else {
          let a = (-hx - ox) / ldx, b = (hx - ox) / ldx, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = sn; ny = 0; nz = 0; hitFace = sn > 0 ? 1 : 2; }
          if (t0 > t1) continue;
        }
        // Y slab
        if (Math.abs(ldy) < 1e-6) { if (oy < -hy || oy > hy) continue; }
        else {
          let a = (-hy - oy) / ldy, b = (hy - oy) / ldy, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = sn; nz = 0; hitFace = sn > 0 ? 3 : 4; }
          if (t0 > t1) continue;
        }
        // Z slab
        if (Math.abs(ldz) < 1e-6) { if (oz < -hz || oz > hz) continue; }
        else {
          let a = (-hz - oz) / ldz, b = (hz - oz) / ldz, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = 0; nz = sn; hitFace = sn > 0 ? 5 : 6; }
          if (t0 > t1) continue;
        }
        const t = t1;
        if (t <= zbf[py * N + px]) continue;
        const lx = ox + ldx * t, ly = oy + ldy * t, lz = oz + ldz * t;
        let gnx = nx, gny = ny, gnz = nz;
        if (R) {
          gnx = R[0] * nx + R[1] * ny + R[2] * nz;
          gny = R[3] * nx + R[4] * ny + R[5] * nz;
          gnz = R[6] * nx + R[7] * ny + R[8] * nz;
        }
        const nd = gnx * LX + gny * LY + gnz * LZ;
        let c;
        if (fn) {
          c = fn(lx, ly, lz, nx, ny, nz, nd, hitFace, px, py);
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
        } else {
          c = shade(ramp, nd, px, py, dth);
          // subtle top-edge crisp iso highlight on pure boxes
          if (opt && opt.bevel && ((hitFace === 5 && (lx > hx - 1.1 || ly > hy - 1.1)) || (hitFace === 1 && lz > hz - 1.0) || (hitFace === 3 && lz > hz - 1.0))) {
            c = opt.bevel;
          }
        }
        put(px, py, t, c, part, nk, hitFace);
      }
    }
  }
  // Ellipsoid (optionally rotated) centered at (mx, my, mz) with radii (rx, ry, rz)
  function ell(mx, my, mz, rx, ry, rz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    const mr = R ? Math.max(rx, ry, rz) : 0;
    const bb = R ? projBounds(mx - mr, my - mr, mz - mr, mx + mr, my + mr, mz + mr)
                 : projBounds(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz);
    const invx = 1 / (rx * rx), invy = 1 / (ry * ry), invz = 1 / (rz * rz);
    const ldx = R ? (R[0] + R[3] + R[6]) : 1;
    const ldy = R ? (R[1] + R[4] + R[7]) : 1;
    const ldz = R ? (R[2] + R[5] + R[8]) : 1;
    const A = ldx * ldx * invx + ldy * ldy * invy + ldz * ldz * invz;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        let ox = sx - mx, oy = sy - my, oz = -mz;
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
        const t = (-B + Math.sqrt(disc)) / A;
        if (t <= zbf[py * N + px]) continue;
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
        put(px, py, t, c, part, nk, 1);
      }
    }
  }
  // Vertical cylinder / frustum / cone from z0 to z1 with radii r0 (bottom) to r1 (top)
  function cyl(mx, my, z0, z1, r0, r1, ramp, part, opt) {
    const h = z1 - z0;
    if (h <= 0.001) return;
    const rm = Math.max(r0, r1);
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    const openTop = opt && opt.openTop;
    const hollow = opt && opt.hollow || 0; // inner radius ratio or absolute thickness
    const bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1);
    const k = (r1 - r0) / h;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        const ox = sx - mx, oy = sy - my;
        // 1. Top cap (z = z1)
        if (!openTop && r1 > 0.01) {
          const tc = z1;
          const cx1 = ox + tc, cy1 = oy + tc;
          const d2 = cx1 * cx1 + cy1 * cy1;
          if (d2 <= r1 * r1 && d2 >= hollow * hollow && tc > zbf[py * N + px]) {
            const nd = LZ;
            let c = fn ? fn(cx1, cy1, h, 0, 0, 1, nd, 5, px, py) : undefined;
            if (c !== null) {
              if (c === undefined) c = shade(ramp, nd, px, py, dth);
              put(px, py, tc, c, part, nk, 5);
            }
          }
        }
        // 2. Curved side: (ox + t)^2 + (oy + t)^2 = (r0 + k*(t - z0))^2
        const rb = r0 - k * z0;
        const A = 2 - k * k;
        const B = ox + oy - rb * k;
        const C = ox * ox + oy * oy - rb * rb;
        const disc = B * B - A * C;
        if (disc >= 0 && Math.abs(A) > 1e-6) {
          const sq = Math.sqrt(disc);
          let ta = (-B + sq) / A, tb = (-B - sq) / A;
          if (tb > ta) { const w = ta; ta = tb; tb = w; }
          const ts = [ta, tb];
          for (let j = 0; j < 2; j++) {
            const t = ts[j];
            if (t < z0 || t > z1 || t <= zbf[py * N + px]) continue;
            if (j === 1 && !openTop && !hollow) continue;
            const lx = ox + t, ly = oy + t, lz = t - z0;
            const rad = r0 + k * lz;
            if (rad < 0) continue;
            let nx = lx, ny = ly, nz = -k * rad;
            const nl = Math.hypot(nx, ny, nz) || 1;
            nx /= nl; ny /= nl; nz /= nl;
            if (j === 1) { nx = -nx; ny = -ny; nz = -nz; }
            const nd = nx * LX + ny * LY + nz * LZ;
            let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, j === 0 ? 1 : 2, px, py) : undefined;
            if (c === null) continue;
            if (c === undefined) c = shade(ramp, nd, px, py, dth);
            put(px, py, t, c, part, nk, j === 0 ? 1 : 2);
          }
        }
      }
    }
  }
  // Capsule (tapered rounded tube) between two 3D points (x0,y0,z0) -> (x1,y1,z1) with radii r0 -> r1
  function cap(x0, y0, z0, x1, y1, z1, r0, r1, ramp, part, opt) {
    const ux = x1 - x0, uy = y1 - y0, uz = z1 - z0;
    const len2 = ux * ux + uy * uy + uz * uz;
    const len = Math.sqrt(len2) || 1e-5;
    const rm = Math.max(r0, r1);
    const bb = projBounds(
      Math.min(x0, x1) - rm, Math.min(y0, y1) - rm, Math.min(z0, z1) - rm,
      Math.max(x0, x1) + rm, Math.max(y0, y1) + rm, Math.max(z0, z1) + rm
    );
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    // Fast exact axis-aligned/general cylinder + end spheres via iterative plane-perp?
    // Build orthonormal basis around axis u
    const ax = ux / len, ay = uy / len, az = uz / len;
    const refX = Math.abs(az) < 0.9 ? 0 : 1, refY = 0, refZ = Math.abs(az) < 0.9 ? 1 : 0;
    let bx = ay * refZ - az * refY, by = az * refX - ax * refZ, bz = ax * refY - ay * refX;
    const bl = Math.hypot(bx, by, bz) || 1;
    bx /= bl; by /= bl; bz /= bl;
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    // Ray dir in local frame (b, c, a):
    const db = bx + by + bz, dc = cx + cy + cz, da = ax + ay + az;
    const k = (r1 - r0) / len;
    const A = db * db + dc * dc - k * k * da * da;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [rx, ry] = ray(px, py);
        const curZ = zbf[py * N + px];
        // Check end spheres
        for (let s = 0; s < 2; s++) {
          const sx = s ? x1 : x0, sy = s ? y1 : y0, sz = s ? z1 : z0, sr = s ? r1 : r0;
          if (sr < 0.05) continue;
          const ox = rx - sx, oy = ry - sy, oz = -sz;
          const B = ox + oy + oz;
          const C = ox * ox + oy * oy + oz * oz - sr * sr;
          const disc = B * B - 3 * C;
          if (disc < 0) continue;
          const t = (-B + Math.sqrt(disc)) / 3;
          if (t <= curZ || t <= zbf[py * N + px]) continue;
          const lx = ox + t, ly = oy + t, lz = oz + t;
          const nx = lx / sr, ny = ly / sr, nz = lz / sr;
          const nd = nx * LX + ny * LY + nz * LZ;
          let c = fn ? fn(s ? len : 0, lx, ly, lz, nx, ny, nz, nd, px, py) : undefined;
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
          put(px, py, t, c, part, nk, 1);
        }
        // Check tapered shaft
        const ox0 = rx - x0, oy0 = ry - y0, oz0 = -z0;
        const ob = ox0 * bx + oy0 * by + oz0 * bz;
        const oc = ox0 * cx + oy0 * cy + oz0 * cz;
        const oa = ox0 * ax + oy0 * ay + oz0 * az;
        const rb = r0 + k * oa;
        const B = ob * db + oc * dc - rb * k * da;
        const C = ob * ob + oc * oc - rb * rb;
        const disc = B * B - A * C;
        if (disc >= 0 && Math.abs(A) > 1e-6) {
          const t = (-B + Math.sqrt(disc)) / A;
          if (t > zbf[py * N + px]) {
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
                put(px, py, t, c, part, nk, 1);
              }
            }
          }
        }
      }
    }
  }
  // Convex/simple polygon extruded or flat quad via 3D triangle rasterization in exact depth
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
    const dth = opt && opt.dith || 0;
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
    const t0 = p0[2] - 0.5 * (p0[0] + p0[1]) + (p0[0] + p0[1]) * 0.5;
    // Note: in our ray P(t) = (ox + t, oy + t, t), at hit point p=(x,y,z), t = z!
    const fz = nx * p0[0] + ny * p0[1] + nz * p0[2];
    const invD = 1 / (nx + ny + nz);
    for (let py = mnY; py <= mxY; py++) {
      for (let px = mnX; px <= mxX; px++) {
        const w1 = ((s1x - px) * (s2y - py) - (s2x - px) * (s1y - py)) * invA;
        const w2 = ((s2x - px) * (s0y - py) - (s0x - px) * (s2y - py)) * invA;
        const w3 = 1 - w1 - w2;
        if (w1 < -0.02 || w2 < -0.02 || w3 < -0.02) continue;
        const [rx, ry] = ray(px, py);
        const t = (fz - nx * rx - ny * ry) * invD;
        if (t <= zbf[py * N + px]) continue;
        const wx = rx + t, wy = ry + t, wz = t;
        let c = fn ? fn(wx, wy, wz, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = shade(ramp, nd, px, py, dth);
        put(px, py, t, c, part, nk, 3);
      }
    }
  }
  function quad(p0, p1, p2, p3, ramp, part, opt) {
    tri(p0, p1, p2, ramp, part, opt);
    tri(p0, p2, p3, ramp, part, opt);
  }
  // Extruded flat polygon (pts in 2D plane + thickness vector) or simple prism helper
  function dot3(x, y, z, c, r = 0, part = 200, nk = 1) {
    const sx = Math.round(CX + (x - y) * S);
    const sy = Math.round(CY + (x + y) * 0.5 * S - z * S);
    const t = z + 0.05;
    if (r <= 0) put(sx, sy, t, c, part, nk, 0);
    else {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) put(sx + dx, sy + dy, t, c, part, nk, 0);
      }
    }
  }
  // Screen-space crisp dot/sparkle (strictly opaque)
  function sdot(px, py, c, r = 0) {
    const xi = Math.round(px), yi = Math.round(py);
    if (r <= 0) {
      if (xi >= 1 && xi < N - 1 && yi >= 1 && yi < N - 1) {
        const i = yi * N + xi;
        col[i] = typeof c === "number" ? c : pMap[c];
        noInk[i] = 1;
        zbf[i] = 1e6;
      }
    } else {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= r) sdot(xi + dx, yi + dy, c, 0);
      }
    }
  }
  function flush(creaseGap = 4.2, useCrease = true) {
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
          let drawC = c;
          if (useCrease && !noInk[i] && pid[i] > 0) {
            const z0 = zbf[i];
            for (let k = 0; k < 4; k++) {
              const nx = x + (k === 0 ? 1 : k === 2 ? -1 : 0);
              const ny = y + (k === 1 ? 1 : k === 3 ? -1 : 0);
              if (nx < 0 || nx >= N || ny < 0 || ny >= N) continue;
              const j = ny * N + nx;
              if (col[j] && pid[j] > 0 && pid[j] !== pid[i] && !noInk[j] && (zbf[j] - z0) > creaseGap) {
                drawC = CREASE;
                break;
              }
            }
          }
          data[i] = pal32[drawC];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    clear();
    const t = frame % 72;

    const a = t * Math.PI / 36;
    const goldR = ["H", "J", "O", "G", "Y", "I"];
    const orbR = ["a", "f", "g", "b", "c", "d"];

    // Ornate stepped golden pedestal base
    cyl(0, 0, -17.5, -13.0, 17.5, 14.5, goldR, 10);
    cyl(0, 0, -13.0, -7.8, 12.2, 15.2, goldR, 12, {
      hollow: 9.5,
      fn: (lx, ly, lz, nx, ny, nz, nd, s, px, py) => {
        if (Math.sin(Math.atan2(ly, lx) * 8.0) > 0.65 && lz > 1.5 && lz < 3.5) return "Y";
        return shade(goldR, nd, px, py);
      }
    });

    // Luminous blue-violet crystal sphere with opaque swirling mist bands!
    ell(0, 0, 7.5, 18.2, 18.2, 18.2, orbR, 20, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        // Swirling opaque internal mist ribbons rotating in 3D!
        const r = Math.hypot(lx, ly, lz);
        const theta = Math.atan2(ly, lx) + a * 2 + lz * 0.14;
        const swirl = Math.sin(theta * 2.0 + Math.sin(lz * 0.25 + a) * 1.4);
        const core = Math.hypot(lx + 4, ly - 5, lz - 5);
        // Glossy top-left glass reflection patch (always vivid!)
        const hl = Math.hypot(lx + 7.5, ly - 8.5, lz - 9.0);
        if (hl < 5.6) return hl < 2.8 ? "W" : "P";
        if (core < 9.5 && nd > 0.35) return "d";
        // Lower internal bounce glow
        if (lz < -9.5 && nd > -0.35) return Math.sin(theta * 2) > 0 ? "d" : "i";
        // Swirling opaque mist ribbon layers!
        if (Math.abs(lz + Math.sin(theta) * 5.0) < 3.6 && swirl > 0.15) return swirl > 0.62 ? "W" : (swirl > 0.4 ? "M" : "i");
        if (Math.abs(lz - Math.cos(theta - a) * 4.5) < 2.6 && swirl < -0.25) return "P";
        // Subtle blue-violet glass gradient
        if (nd < -0.3) return "a";
        if (nd < 0.0) return "f";
        if (nd < 0.3) return "g";
        if (nd < 0.55) return "b";
        return "c";
      }
    });

    // Crisp twinkling white star glints on glass surface
    const stars = [[31, 24, 19], [44, 31, 34], [51, 23, 53], [29, 37, 62]];
    for (const [sx, sy, st] of stars) {
      const r = Math.round(2.4 * Math.max(0, Math.min(1, (t - (st - 7)) / 7, (st + 8 - t) / 7)));
      if (r > 0) sdot(sx, sy, "W", Math.min(2, r));
    }

    flush(3.6, true);
    return canvas;
  };
})();
return crystalball_iso;
},
function(){
const cranehook_iso = (() => {
  // 吊りフック　12fps・60コマ
  const pal = {
    "K": "#271821",
    "D": "#403047",
    "B": "#565476",
    "S": "#8795ae",
    "A": "#acbed4",
    "C": "#dfefff",
    "W": "#fffcf5",
    "O": "#e47e13",
    "G": "#ffbc15",
    "Y": "#fff176",
    "q": "#382b37"
  };
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const NN = N * N;
  const col = new Uint8Array(NN);
  const pid = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const nbf = new Float32Array(NN); // stores packed or simple shade/normal flag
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
  const CREASE = pMap["K"] || INK;
  let S = 0.96, CX = 40, CY = 38;
  // Light vector: top (+Z) brightest, front-left (+Y) mid, front-right (+X) deepest shadow
  const LX = -0.44, LY = 0.34, LZ = 0.83;

  function bayer(x, y) {
    return ((x & 1) * 2 + (y & 1) * 3) % 4;
  }
  function shade(ramp, nd, x, y, dith = 0) {
    const len = ramp.length;
    if (len === 1) return ramp[0];
    let v = (nd + 0.55) / 1.42;
    if (dith) v += (bayer(x, y) - 1.5) * dith;
    const idx = v <= 0 ? 0 : v >= 1 ? len - 1 : Math.floor(v * len);
    return ramp[idx];
  }
  function clear() {
    col.fill(0);
    pid.fill(0);
    zbf.fill(-1e9);
    nbf.fill(0);
    noInk.fill(0);
    data.fill(0);
  }
  function put(x, y, t, c, part, nk = 0, nv = 0) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x;
    if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c];
    if (!ci) return;
    zbf[i] = t;
    col[i] = ci;
    pid[i] = part;
    noInk[i] = nk;
    nbf[i] = nv;
  }
  function projBounds(x0, y0, z0, x1, y1, z1, pad = 2) {
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) {
      const sx = CX + (xs[a] - ys[b]) * S;
      const sy = CY + (xs[a] + ys[b]) * 0.5 * S - zs[c] * S;
      if (sx < mnX) mnX = sx; if (sx > mxX) mxX = sx;
      if (sy < mnY) mnY = sy; if (sy > mxY) mxY = sy;
    }
    return [
      Math.max(1, Math.floor(mnX - pad)),
      Math.min(N - 2, Math.ceil(mxX + pad)),
      Math.max(1, Math.floor(mnY - pad)),
      Math.min(N - 2, Math.ceil(mxY + pad))
    ];
  }
  function makeRot(rx, ry, rz) {
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    // R = Rz * Ry * Rx
    return [
      cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx,
      sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx,
      -sy,     cy * sx,                cy * cx
    ];
  }
  function mulT(m, x, y, z) {
    return [
      m[0] * x + m[3] * y + m[6] * z,
      m[1] * x + m[4] * y + m[7] * z,
      m[2] * x + m[5] * y + m[8] * z
    ];
  }
  function mul(m, x, y, z) {
    return [
      m[0] * x + m[1] * y + m[2] * z,
      m[3] * x + m[4] * y + m[5] * z,
      m[6] * x + m[7] * y + m[8] * z
    ];
  }
  function ray(px, py) {
    const u = (px - CX) / S;
    const v = (py - CY) / S;
    return [v + 0.5 * u, v - 0.5 * u];
  }
  // Axis-aligned or oriented box: half-extents (hx, hy, hz), center (mx, my, mz)
  function box(mx, my, mz, hx, hy, hz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    const rad = R ? Math.hypot(hx, hy, hz) : 0;
    const bb = R ? projBounds(mx - rad, my - rad, mz - rad, mx + rad, my + rad, mz + rad)
                 : projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    const ldx = R ? mCol(R, 0) : 1, ldy = R ? mCol(R, 1) : 1, ldz = R ? mCol(R, 2) : 1;
    function mCol(m, i) { return m[i] + m[3 + i] + m[6 + i]; }
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [rx, ry] = ray(px, py);
        let ox = rx - mx, oy = ry - my, oz = -mz;
        if (R) {
          const lx = R[0] * ox + R[3] * oy + R[6] * oz;
          const ly = R[1] * ox + R[4] * oy + R[7] * oz;
          const lz = R[2] * ox + R[5] * oy + R[8] * oz;
          ox = lx; oy = ly; oz = lz;
        }
        let t0 = -1e9, t1 = 1e9, nx = 0, ny = 0, nz = 0, hitFace = 0;
        // X slab
        if (Math.abs(ldx) < 1e-6) { if (ox < -hx || ox > hx) continue; }
        else {
          let a = (-hx - ox) / ldx, b = (hx - ox) / ldx, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = sn; ny = 0; nz = 0; hitFace = sn > 0 ? 1 : 2; }
          if (t0 > t1) continue;
        }
        // Y slab
        if (Math.abs(ldy) < 1e-6) { if (oy < -hy || oy > hy) continue; }
        else {
          let a = (-hy - oy) / ldy, b = (hy - oy) / ldy, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = sn; nz = 0; hitFace = sn > 0 ? 3 : 4; }
          if (t0 > t1) continue;
        }
        // Z slab
        if (Math.abs(ldz) < 1e-6) { if (oz < -hz || oz > hz) continue; }
        else {
          let a = (-hz - oz) / ldz, b = (hz - oz) / ldz, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = 0; nz = sn; hitFace = sn > 0 ? 5 : 6; }
          if (t0 > t1) continue;
        }
        const t = t1;
        if (t <= zbf[py * N + px]) continue;
        const lx = ox + ldx * t, ly = oy + ldy * t, lz = oz + ldz * t;
        let gnx = nx, gny = ny, gnz = nz;
        if (R) {
          gnx = R[0] * nx + R[1] * ny + R[2] * nz;
          gny = R[3] * nx + R[4] * ny + R[5] * nz;
          gnz = R[6] * nx + R[7] * ny + R[8] * nz;
        }
        const nd = gnx * LX + gny * LY + gnz * LZ;
        let c;
        if (fn) {
          c = fn(lx, ly, lz, nx, ny, nz, nd, hitFace, px, py);
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
        } else {
          c = shade(ramp, nd, px, py, dth);
          // subtle top-edge crisp iso highlight on pure boxes
          if (opt && opt.bevel && ((hitFace === 5 && (lx > hx - 1.1 || ly > hy - 1.1)) || (hitFace === 1 && lz > hz - 1.0) || (hitFace === 3 && lz > hz - 1.0))) {
            c = opt.bevel;
          }
        }
        put(px, py, t, c, part, nk, hitFace);
      }
    }
  }
  // Ellipsoid (optionally rotated) centered at (mx, my, mz) with radii (rx, ry, rz)
  function ell(mx, my, mz, rx, ry, rz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    const mr = R ? Math.max(rx, ry, rz) : 0;
    const bb = R ? projBounds(mx - mr, my - mr, mz - mr, mx + mr, my + mr, mz + mr)
                 : projBounds(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz);
    const invx = 1 / (rx * rx), invy = 1 / (ry * ry), invz = 1 / (rz * rz);
    const ldx = R ? (R[0] + R[3] + R[6]) : 1;
    const ldy = R ? (R[1] + R[4] + R[7]) : 1;
    const ldz = R ? (R[2] + R[5] + R[8]) : 1;
    const A = ldx * ldx * invx + ldy * ldy * invy + ldz * ldz * invz;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        let ox = sx - mx, oy = sy - my, oz = -mz;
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
        const t = (-B + Math.sqrt(disc)) / A;
        if (t <= zbf[py * N + px]) continue;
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
        put(px, py, t, c, part, nk, 1);
      }
    }
  }
  // Vertical cylinder / frustum / cone from z0 to z1 with radii r0 (bottom) to r1 (top)
  function cyl(mx, my, z0, z1, r0, r1, ramp, part, opt) {
    const h = z1 - z0;
    if (h <= 0.001) return;
    const rm = Math.max(r0, r1);
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    const openTop = opt && opt.openTop;
    const hollow = opt && opt.hollow || 0; // inner radius ratio or absolute thickness
    const bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1);
    const k = (r1 - r0) / h;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        const ox = sx - mx, oy = sy - my;
        // 1. Top cap (z = z1)
        if (!openTop && r1 > 0.01) {
          const tc = z1;
          const cx1 = ox + tc, cy1 = oy + tc;
          const d2 = cx1 * cx1 + cy1 * cy1;
          if (d2 <= r1 * r1 && d2 >= hollow * hollow && tc > zbf[py * N + px]) {
            const nd = LZ;
            let c = fn ? fn(cx1, cy1, h, 0, 0, 1, nd, 5, px, py) : undefined;
            if (c !== null) {
              if (c === undefined) c = shade(ramp, nd, px, py, dth);
              put(px, py, tc, c, part, nk, 5);
            }
          }
        }
        // 2. Curved side: (ox + t)^2 + (oy + t)^2 = (r0 + k*(t - z0))^2
        const rb = r0 - k * z0;
        const A = 2 - k * k;
        const B = ox + oy - rb * k;
        const C = ox * ox + oy * oy - rb * rb;
        const disc = B * B - A * C;
        if (disc >= 0 && Math.abs(A) > 1e-6) {
          const sq = Math.sqrt(disc);
          let ta = (-B + sq) / A, tb = (-B - sq) / A;
          if (tb > ta) { const w = ta; ta = tb; tb = w; }
          const ts = [ta, tb];
          for (let j = 0; j < 2; j++) {
            const t = ts[j];
            if (t < z0 || t > z1 || t <= zbf[py * N + px]) continue;
            if (j === 1 && !openTop && !hollow) continue;
            const lx = ox + t, ly = oy + t, lz = t - z0;
            const rad = r0 + k * lz;
            if (rad < 0) continue;
            let nx = lx, ny = ly, nz = -k * rad;
            const nl = Math.hypot(nx, ny, nz) || 1;
            nx /= nl; ny /= nl; nz /= nl;
            if (j === 1) { nx = -nx; ny = -ny; nz = -nz; }
            const nd = nx * LX + ny * LY + nz * LZ;
            let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, j === 0 ? 1 : 2, px, py) : undefined;
            if (c === null) continue;
            if (c === undefined) c = shade(ramp, nd, px, py, dth);
            put(px, py, t, c, part, nk, j === 0 ? 1 : 2);
          }
        }
      }
    }
  }
  // Capsule (tapered rounded tube) between two 3D points (x0,y0,z0) -> (x1,y1,z1) with radii r0 -> r1
  function cap(x0, y0, z0, x1, y1, z1, r0, r1, ramp, part, opt) {
    const ux = x1 - x0, uy = y1 - y0, uz = z1 - z0;
    const len2 = ux * ux + uy * uy + uz * uz;
    const len = Math.sqrt(len2) || 1e-5;
    const rm = Math.max(r0, r1);
    const bb = projBounds(
      Math.min(x0, x1) - rm, Math.min(y0, y1) - rm, Math.min(z0, z1) - rm,
      Math.max(x0, x1) + rm, Math.max(y0, y1) + rm, Math.max(z0, z1) + rm
    );
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    // Fast exact axis-aligned/general cylinder + end spheres via iterative plane-perp?
    // Build orthonormal basis around axis u
    const ax = ux / len, ay = uy / len, az = uz / len;
    const refX = Math.abs(az) < 0.9 ? 0 : 1, refY = 0, refZ = Math.abs(az) < 0.9 ? 1 : 0;
    let bx = ay * refZ - az * refY, by = az * refX - ax * refZ, bz = ax * refY - ay * refX;
    const bl = Math.hypot(bx, by, bz) || 1;
    bx /= bl; by /= bl; bz /= bl;
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    // Ray dir in local frame (b, c, a):
    const db = bx + by + bz, dc = cx + cy + cz, da = ax + ay + az;
    const k = (r1 - r0) / len;
    const A = db * db + dc * dc - k * k * da * da;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [rx, ry] = ray(px, py);
        const curZ = zbf[py * N + px];
        // Check end spheres
        for (let s = 0; s < 2; s++) {
          const sx = s ? x1 : x0, sy = s ? y1 : y0, sz = s ? z1 : z0, sr = s ? r1 : r0;
          if (sr < 0.05) continue;
          const ox = rx - sx, oy = ry - sy, oz = -sz;
          const B = ox + oy + oz;
          const C = ox * ox + oy * oy + oz * oz - sr * sr;
          const disc = B * B - 3 * C;
          if (disc < 0) continue;
          const t = (-B + Math.sqrt(disc)) / 3;
          if (t <= curZ || t <= zbf[py * N + px]) continue;
          const lx = ox + t, ly = oy + t, lz = oz + t;
          const nx = lx / sr, ny = ly / sr, nz = lz / sr;
          const nd = nx * LX + ny * LY + nz * LZ;
          let c = fn ? fn(s ? len : 0, lx, ly, lz, nx, ny, nz, nd, px, py) : undefined;
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
          put(px, py, t, c, part, nk, 1);
        }
        // Check tapered shaft
        const ox0 = rx - x0, oy0 = ry - y0, oz0 = -z0;
        const ob = ox0 * bx + oy0 * by + oz0 * bz;
        const oc = ox0 * cx + oy0 * cy + oz0 * cz;
        const oa = ox0 * ax + oy0 * ay + oz0 * az;
        const rb = r0 + k * oa;
        const B = ob * db + oc * dc - rb * k * da;
        const C = ob * ob + oc * oc - rb * rb;
        const disc = B * B - A * C;
        if (disc >= 0 && Math.abs(A) > 1e-6) {
          const t = (-B + Math.sqrt(disc)) / A;
          if (t > zbf[py * N + px]) {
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
                put(px, py, t, c, part, nk, 1);
              }
            }
          }
        }
      }
    }
  }
  // Convex/simple polygon extruded or flat quad via 3D triangle rasterization in exact depth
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
    const dth = opt && opt.dith || 0;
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
    const t0 = p0[2] - 0.5 * (p0[0] + p0[1]) + (p0[0] + p0[1]) * 0.5;
    // Note: in our ray P(t) = (ox + t, oy + t, t), at hit point p=(x,y,z), t = z!
    const fz = nx * p0[0] + ny * p0[1] + nz * p0[2];
    const invD = 1 / (nx + ny + nz);
    for (let py = mnY; py <= mxY; py++) {
      for (let px = mnX; px <= mxX; px++) {
        const w1 = ((s1x - px) * (s2y - py) - (s2x - px) * (s1y - py)) * invA;
        const w2 = ((s2x - px) * (s0y - py) - (s0x - px) * (s2y - py)) * invA;
        const w3 = 1 - w1 - w2;
        if (w1 < -0.02 || w2 < -0.02 || w3 < -0.02) continue;
        const [rx, ry] = ray(px, py);
        const t = (fz - nx * rx - ny * ry) * invD;
        if (t <= zbf[py * N + px]) continue;
        const wx = rx + t, wy = ry + t, wz = t;
        let c = fn ? fn(wx, wy, wz, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = shade(ramp, nd, px, py, dth);
        put(px, py, t, c, part, nk, 3);
      }
    }
  }
  function quad(p0, p1, p2, p3, ramp, part, opt) {
    tri(p0, p1, p2, ramp, part, opt);
    tri(p0, p2, p3, ramp, part, opt);
  }
  // Extruded flat polygon (pts in 2D plane + thickness vector) or simple prism helper
  function dot3(x, y, z, c, r = 0, part = 200, nk = 1) {
    const sx = Math.round(CX + (x - y) * S);
    const sy = Math.round(CY + (x + y) * 0.5 * S - z * S);
    const t = z + 0.05;
    if (r <= 0) put(sx, sy, t, c, part, nk, 0);
    else {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) put(sx + dx, sy + dy, t, c, part, nk, 0);
      }
    }
  }
  // Screen-space crisp dot/sparkle (strictly opaque)
  function sdot(px, py, c, r = 0) {
    const xi = Math.round(px), yi = Math.round(py);
    if (r <= 0) {
      if (xi >= 1 && xi < N - 1 && yi >= 1 && yi < N - 1) {
        const i = yi * N + xi;
        col[i] = typeof c === "number" ? c : pMap[c];
        noInk[i] = 1;
        zbf[i] = 1e6;
      }
    } else {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= r) sdot(xi + dx, yi + dy, c, 0);
      }
    }
  }
  function flush(creaseGap = 4.2, useCrease = true) {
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
          let drawC = c;
          if (useCrease && !noInk[i] && pid[i] > 0) {
            const z0 = zbf[i];
            for (let k = 0; k < 4; k++) {
              const nx = x + (k === 0 ? 1 : k === 2 ? -1 : 0);
              const ny = y + (k === 1 ? 1 : k === 3 ? -1 : 0);
              if (nx < 0 || nx >= N || ny < 0 || ny >= N) continue;
              const j = ny * N + nx;
              if (col[j] && pid[j] > 0 && pid[j] !== pid[i] && !noInk[j] && (zbf[j] - z0) > creaseGap) {
                drawC = CREASE;
                break;
              }
            }
          }
          data[i] = pal32[drawC];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    clear();
    const t = frame % 60;

    function pulse(t, a, b, c, d) {
      return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
    }
    const sway = Math.sin(t * Math.PI / 30) * 0.14;
    const open = pulse(t, 6, 17, 24, 36);
    const steelR = ["D", "B", "S", "A", "C", "W"];
    const hazR = ["O", "G", "Y"];

    // Helper rotating around pulley pivot (0, 0, 22)
    function sw(x, y, z) {
      const dz = z - 22, cs = Math.cos(sway), sn = Math.sin(sway);
      return [x * cs - dz * sn, y, 22 + x * sn + dz * cs];
    }

    // Thick yellow-and-black diagonal hazard pulley block at top!
    box(0, 0, 12.0, 12.5, 6.2, 10.5, hazR, 10, {
      rot: [0, sway * 0.4, 0],
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        if (Math.abs(ly) > 5.8 && Math.hypot(lx, lz) < 4.5) return shade(steelR, nd, px, py); // axle hub
        if ((f === 3 || f === 4 || f === 1 || f === 5) && ((Math.floor((lx + lz + 40) / 4.2)) % 2 === 0)) {
          return "q";
        }
        return shade(hazR, nd, px, py);
      }
    });
    // Twin wire rope eyelets rising from pulley block
    for (const sgn of [-1, 1]) {
      cap(sgn * 6.5, 0, 22, sgn * 6.5, 0, 28, 1.5, 1.5, steelR, 12, { noInk: 1 });
    }

    // Swivel collar connecting hook shank
    const sh0 = sw(0, 0, 2.0), sh1 = sw(0, 0, -5.0);
    cap(sh0[0], sh0[1], sh0[2], sh1[0], sh1[1], sh1[2], 3.4, 3.0, steelR, 16);

    // Big chunky curved silver J-hook opening toward +X (right)!
    const hPts = [
      [0, -4.5], [-6.5, -8.5], [-10.0, -14.5], [-6.5, -21.5], [1.5, -23.5], [9.5, -19.5], [12.5, -12.5]
    ];
    for (let i = 0; i < hPts.length - 1; i++) {
      const p0 = sw(hPts[i][0], 0, hPts[i][1]);
      const p1 = sw(hPts[i + 1][0], 0, hPts[i + 1][1]);
      const r0 = 3.2 - i * 0.25, r1 = 3.2 - (i + 1) * 0.25;
      cap(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], r0, r1, steelR, 20);
    }

    // Hinged yellow safety latch bar closing across hook throat (+X)
    const lp0 = sw(1.0, 0, -5.5);
    const lAng = open * 0.72;
    const lp1 = sw(1.0 + Math.cos(-0.62 - lAng) * 12.2, 0, -5.5 + Math.sin(-0.62 - lAng) * 12.2);
    cap(lp0[0], lp0[1], lp0[2], lp1[0], lp1[1], lp1[2], 1.4, 1.1, ["O", "G", "Y"], 25, { noInk: 1 });

    flush(3.5, true);
    return canvas;
  };
})();
return cranehook_iso;
},
function(){
const winch_iso = (() => {
  // ウインチ　12fps・48コマ
  const pal = {
    "K": "#271821",
    "D": "#403047",
    "B": "#565576",
    "S": "#8393b4",
    "A": "#afc3e2",
    "C": "#dfefff",
    "W": "#fffcf5",
    "M": "#781c31",
    "E": "#b42632",
    "R": "#e94637",
    "P": "#ff9285"
  };
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const NN = N * N;
  const col = new Uint8Array(NN);
  const pid = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const nbf = new Float32Array(NN); // stores packed or simple shade/normal flag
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
  const CREASE = pMap["K"] || INK;
  let S = 0.9, CX = 40, CY = 40;
  // Light vector: top (+Z) brightest, front-left (+Y) mid, front-right (+X) deepest shadow
  const LX = -0.44, LY = 0.34, LZ = 0.83;

  function bayer(x, y) {
    return ((x & 1) * 2 + (y & 1) * 3) % 4;
  }
  function shade(ramp, nd, x, y, dith = 0) {
    const len = ramp.length;
    if (len === 1) return ramp[0];
    let v = (nd + 0.55) / 1.42;
    if (dith) v += (bayer(x, y) - 1.5) * dith;
    const idx = v <= 0 ? 0 : v >= 1 ? len - 1 : Math.floor(v * len);
    return ramp[idx];
  }
  function clear() {
    col.fill(0);
    pid.fill(0);
    zbf.fill(-1e9);
    nbf.fill(0);
    noInk.fill(0);
    data.fill(0);
  }
  function put(x, y, t, c, part, nk = 0, nv = 0) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x;
    if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c];
    if (!ci) return;
    zbf[i] = t;
    col[i] = ci;
    pid[i] = part;
    noInk[i] = nk;
    nbf[i] = nv;
  }
  function projBounds(x0, y0, z0, x1, y1, z1, pad = 2) {
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) {
      const sx = CX + (xs[a] - ys[b]) * S;
      const sy = CY + (xs[a] + ys[b]) * 0.5 * S - zs[c] * S;
      if (sx < mnX) mnX = sx; if (sx > mxX) mxX = sx;
      if (sy < mnY) mnY = sy; if (sy > mxY) mxY = sy;
    }
    return [
      Math.max(1, Math.floor(mnX - pad)),
      Math.min(N - 2, Math.ceil(mxX + pad)),
      Math.max(1, Math.floor(mnY - pad)),
      Math.min(N - 2, Math.ceil(mxY + pad))
    ];
  }
  function makeRot(rx, ry, rz) {
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    // R = Rz * Ry * Rx
    return [
      cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx,
      sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx,
      -sy,     cy * sx,                cy * cx
    ];
  }
  function mulT(m, x, y, z) {
    return [
      m[0] * x + m[3] * y + m[6] * z,
      m[1] * x + m[4] * y + m[7] * z,
      m[2] * x + m[5] * y + m[8] * z
    ];
  }
  function mul(m, x, y, z) {
    return [
      m[0] * x + m[1] * y + m[2] * z,
      m[3] * x + m[4] * y + m[5] * z,
      m[6] * x + m[7] * y + m[8] * z
    ];
  }
  function ray(px, py) {
    const u = (px - CX) / S;
    const v = (py - CY) / S;
    return [v + 0.5 * u, v - 0.5 * u];
  }
  // Axis-aligned or oriented box: half-extents (hx, hy, hz), center (mx, my, mz)
  function box(mx, my, mz, hx, hy, hz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    const rad = R ? Math.hypot(hx, hy, hz) : 0;
    const bb = R ? projBounds(mx - rad, my - rad, mz - rad, mx + rad, my + rad, mz + rad)
                 : projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    const ldx = R ? mCol(R, 0) : 1, ldy = R ? mCol(R, 1) : 1, ldz = R ? mCol(R, 2) : 1;
    function mCol(m, i) { return m[i] + m[3 + i] + m[6 + i]; }
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [rx, ry] = ray(px, py);
        let ox = rx - mx, oy = ry - my, oz = -mz;
        if (R) {
          const lx = R[0] * ox + R[3] * oy + R[6] * oz;
          const ly = R[1] * ox + R[4] * oy + R[7] * oz;
          const lz = R[2] * ox + R[5] * oy + R[8] * oz;
          ox = lx; oy = ly; oz = lz;
        }
        let t0 = -1e9, t1 = 1e9, nx = 0, ny = 0, nz = 0, hitFace = 0;
        // X slab
        if (Math.abs(ldx) < 1e-6) { if (ox < -hx || ox > hx) continue; }
        else {
          let a = (-hx - ox) / ldx, b = (hx - ox) / ldx, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = sn; ny = 0; nz = 0; hitFace = sn > 0 ? 1 : 2; }
          if (t0 > t1) continue;
        }
        // Y slab
        if (Math.abs(ldy) < 1e-6) { if (oy < -hy || oy > hy) continue; }
        else {
          let a = (-hy - oy) / ldy, b = (hy - oy) / ldy, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = sn; nz = 0; hitFace = sn > 0 ? 3 : 4; }
          if (t0 > t1) continue;
        }
        // Z slab
        if (Math.abs(ldz) < 1e-6) { if (oz < -hz || oz > hz) continue; }
        else {
          let a = (-hz - oz) / ldz, b = (hz - oz) / ldz, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = 0; nz = sn; hitFace = sn > 0 ? 5 : 6; }
          if (t0 > t1) continue;
        }
        const t = t1;
        if (t <= zbf[py * N + px]) continue;
        const lx = ox + ldx * t, ly = oy + ldy * t, lz = oz + ldz * t;
        let gnx = nx, gny = ny, gnz = nz;
        if (R) {
          gnx = R[0] * nx + R[1] * ny + R[2] * nz;
          gny = R[3] * nx + R[4] * ny + R[5] * nz;
          gnz = R[6] * nx + R[7] * ny + R[8] * nz;
        }
        const nd = gnx * LX + gny * LY + gnz * LZ;
        let c;
        if (fn) {
          c = fn(lx, ly, lz, nx, ny, nz, nd, hitFace, px, py);
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
        } else {
          c = shade(ramp, nd, px, py, dth);
          // subtle top-edge crisp iso highlight on pure boxes
          if (opt && opt.bevel && ((hitFace === 5 && (lx > hx - 1.1 || ly > hy - 1.1)) || (hitFace === 1 && lz > hz - 1.0) || (hitFace === 3 && lz > hz - 1.0))) {
            c = opt.bevel;
          }
        }
        put(px, py, t, c, part, nk, hitFace);
      }
    }
  }
  // Ellipsoid (optionally rotated) centered at (mx, my, mz) with radii (rx, ry, rz)
  function ell(mx, my, mz, rx, ry, rz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    const mr = R ? Math.max(rx, ry, rz) : 0;
    const bb = R ? projBounds(mx - mr, my - mr, mz - mr, mx + mr, my + mr, mz + mr)
                 : projBounds(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz);
    const invx = 1 / (rx * rx), invy = 1 / (ry * ry), invz = 1 / (rz * rz);
    const ldx = R ? (R[0] + R[3] + R[6]) : 1;
    const ldy = R ? (R[1] + R[4] + R[7]) : 1;
    const ldz = R ? (R[2] + R[5] + R[8]) : 1;
    const A = ldx * ldx * invx + ldy * ldy * invy + ldz * ldz * invz;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        let ox = sx - mx, oy = sy - my, oz = -mz;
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
        const t = (-B + Math.sqrt(disc)) / A;
        if (t <= zbf[py * N + px]) continue;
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
        put(px, py, t, c, part, nk, 1);
      }
    }
  }
  // Vertical cylinder / frustum / cone from z0 to z1 with radii r0 (bottom) to r1 (top)
  function cyl(mx, my, z0, z1, r0, r1, ramp, part, opt) {
    const h = z1 - z0;
    if (h <= 0.001) return;
    const rm = Math.max(r0, r1);
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    const openTop = opt && opt.openTop;
    const hollow = opt && opt.hollow || 0; // inner radius ratio or absolute thickness
    const bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1);
    const k = (r1 - r0) / h;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        const ox = sx - mx, oy = sy - my;
        // 1. Top cap (z = z1)
        if (!openTop && r1 > 0.01) {
          const tc = z1;
          const cx1 = ox + tc, cy1 = oy + tc;
          const d2 = cx1 * cx1 + cy1 * cy1;
          if (d2 <= r1 * r1 && d2 >= hollow * hollow && tc > zbf[py * N + px]) {
            const nd = LZ;
            let c = fn ? fn(cx1, cy1, h, 0, 0, 1, nd, 5, px, py) : undefined;
            if (c !== null) {
              if (c === undefined) c = shade(ramp, nd, px, py, dth);
              put(px, py, tc, c, part, nk, 5);
            }
          }
        }
        // 2. Curved side: (ox + t)^2 + (oy + t)^2 = (r0 + k*(t - z0))^2
        const rb = r0 - k * z0;
        const A = 2 - k * k;
        const B = ox + oy - rb * k;
        const C = ox * ox + oy * oy - rb * rb;
        const disc = B * B - A * C;
        if (disc >= 0 && Math.abs(A) > 1e-6) {
          const sq = Math.sqrt(disc);
          let ta = (-B + sq) / A, tb = (-B - sq) / A;
          if (tb > ta) { const w = ta; ta = tb; tb = w; }
          const ts = [ta, tb];
          for (let j = 0; j < 2; j++) {
            const t = ts[j];
            if (t < z0 || t > z1 || t <= zbf[py * N + px]) continue;
            if (j === 1 && !openTop && !hollow) continue;
            const lx = ox + t, ly = oy + t, lz = t - z0;
            const rad = r0 + k * lz;
            if (rad < 0) continue;
            let nx = lx, ny = ly, nz = -k * rad;
            const nl = Math.hypot(nx, ny, nz) || 1;
            nx /= nl; ny /= nl; nz /= nl;
            if (j === 1) { nx = -nx; ny = -ny; nz = -nz; }
            const nd = nx * LX + ny * LY + nz * LZ;
            let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, j === 0 ? 1 : 2, px, py) : undefined;
            if (c === null) continue;
            if (c === undefined) c = shade(ramp, nd, px, py, dth);
            put(px, py, t, c, part, nk, j === 0 ? 1 : 2);
          }
        }
      }
    }
  }
  // Capsule (tapered rounded tube) between two 3D points (x0,y0,z0) -> (x1,y1,z1) with radii r0 -> r1
  function cap(x0, y0, z0, x1, y1, z1, r0, r1, ramp, part, opt) {
    const ux = x1 - x0, uy = y1 - y0, uz = z1 - z0;
    const len2 = ux * ux + uy * uy + uz * uz;
    const len = Math.sqrt(len2) || 1e-5;
    const rm = Math.max(r0, r1);
    const bb = projBounds(
      Math.min(x0, x1) - rm, Math.min(y0, y1) - rm, Math.min(z0, z1) - rm,
      Math.max(x0, x1) + rm, Math.max(y0, y1) + rm, Math.max(z0, z1) + rm
    );
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    // Fast exact axis-aligned/general cylinder + end spheres via iterative plane-perp?
    // Build orthonormal basis around axis u
    const ax = ux / len, ay = uy / len, az = uz / len;
    const refX = Math.abs(az) < 0.9 ? 0 : 1, refY = 0, refZ = Math.abs(az) < 0.9 ? 1 : 0;
    let bx = ay * refZ - az * refY, by = az * refX - ax * refZ, bz = ax * refY - ay * refX;
    const bl = Math.hypot(bx, by, bz) || 1;
    bx /= bl; by /= bl; bz /= bl;
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    // Ray dir in local frame (b, c, a):
    const db = bx + by + bz, dc = cx + cy + cz, da = ax + ay + az;
    const k = (r1 - r0) / len;
    const A = db * db + dc * dc - k * k * da * da;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [rx, ry] = ray(px, py);
        const curZ = zbf[py * N + px];
        // Check end spheres
        for (let s = 0; s < 2; s++) {
          const sx = s ? x1 : x0, sy = s ? y1 : y0, sz = s ? z1 : z0, sr = s ? r1 : r0;
          if (sr < 0.05) continue;
          const ox = rx - sx, oy = ry - sy, oz = -sz;
          const B = ox + oy + oz;
          const C = ox * ox + oy * oy + oz * oz - sr * sr;
          const disc = B * B - 3 * C;
          if (disc < 0) continue;
          const t = (-B + Math.sqrt(disc)) / 3;
          if (t <= curZ || t <= zbf[py * N + px]) continue;
          const lx = ox + t, ly = oy + t, lz = oz + t;
          const nx = lx / sr, ny = ly / sr, nz = lz / sr;
          const nd = nx * LX + ny * LY + nz * LZ;
          let c = fn ? fn(s ? len : 0, lx, ly, lz, nx, ny, nz, nd, px, py) : undefined;
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
          put(px, py, t, c, part, nk, 1);
        }
        // Check tapered shaft
        const ox0 = rx - x0, oy0 = ry - y0, oz0 = -z0;
        const ob = ox0 * bx + oy0 * by + oz0 * bz;
        const oc = ox0 * cx + oy0 * cy + oz0 * cz;
        const oa = ox0 * ax + oy0 * ay + oz0 * az;
        const rb = r0 + k * oa;
        const B = ob * db + oc * dc - rb * k * da;
        const C = ob * ob + oc * oc - rb * rb;
        const disc = B * B - A * C;
        if (disc >= 0 && Math.abs(A) > 1e-6) {
          const t = (-B + Math.sqrt(disc)) / A;
          if (t > zbf[py * N + px]) {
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
                put(px, py, t, c, part, nk, 1);
              }
            }
          }
        }
      }
    }
  }
  // Convex/simple polygon extruded or flat quad via 3D triangle rasterization in exact depth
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
    const dth = opt && opt.dith || 0;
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
    const t0 = p0[2] - 0.5 * (p0[0] + p0[1]) + (p0[0] + p0[1]) * 0.5;
    // Note: in our ray P(t) = (ox + t, oy + t, t), at hit point p=(x,y,z), t = z!
    const fz = nx * p0[0] + ny * p0[1] + nz * p0[2];
    const invD = 1 / (nx + ny + nz);
    for (let py = mnY; py <= mxY; py++) {
      for (let px = mnX; px <= mxX; px++) {
        const w1 = ((s1x - px) * (s2y - py) - (s2x - px) * (s1y - py)) * invA;
        const w2 = ((s2x - px) * (s0y - py) - (s0x - px) * (s2y - py)) * invA;
        const w3 = 1 - w1 - w2;
        if (w1 < -0.02 || w2 < -0.02 || w3 < -0.02) continue;
        const [rx, ry] = ray(px, py);
        const t = (fz - nx * rx - ny * ry) * invD;
        if (t <= zbf[py * N + px]) continue;
        const wx = rx + t, wy = ry + t, wz = t;
        let c = fn ? fn(wx, wy, wz, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = shade(ramp, nd, px, py, dth);
        put(px, py, t, c, part, nk, 3);
      }
    }
  }
  function quad(p0, p1, p2, p3, ramp, part, opt) {
    tri(p0, p1, p2, ramp, part, opt);
    tri(p0, p2, p3, ramp, part, opt);
  }
  // Extruded flat polygon (pts in 2D plane + thickness vector) or simple prism helper
  function dot3(x, y, z, c, r = 0, part = 200, nk = 1) {
    const sx = Math.round(CX + (x - y) * S);
    const sy = Math.round(CY + (x + y) * 0.5 * S - z * S);
    const t = z + 0.05;
    if (r <= 0) put(sx, sy, t, c, part, nk, 0);
    else {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) put(sx + dx, sy + dy, t, c, part, nk, 0);
      }
    }
  }
  // Screen-space crisp dot/sparkle (strictly opaque)
  function sdot(px, py, c, r = 0) {
    const xi = Math.round(px), yi = Math.round(py);
    if (r <= 0) {
      if (xi >= 1 && xi < N - 1 && yi >= 1 && yi < N - 1) {
        const i = yi * N + xi;
        col[i] = typeof c === "number" ? c : pMap[c];
        noInk[i] = 1;
        zbf[i] = 1e6;
      }
    } else {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= r) sdot(xi + dx, yi + dy, c, 0);
      }
    }
  }
  function flush(creaseGap = 4.2, useCrease = true) {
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
          let drawC = c;
          if (useCrease && !noInk[i] && pid[i] > 0) {
            const z0 = zbf[i];
            for (let k = 0; k < 4; k++) {
              const nx = x + (k === 0 ? 1 : k === 2 ? -1 : 0);
              const ny = y + (k === 1 ? 1 : k === 3 ? -1 : 0);
              if (nx < 0 || nx >= N || ny < 0 || ny >= N) continue;
              const j = ny * N + nx;
              if (col[j] && pid[j] > 0 && pid[j] !== pid[i] && !noInk[j] && (zbf[j] - z0) > creaseGap) {
                drawC = CREASE;
                break;
              }
            }
          }
          data[i] = pal32[drawC];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    clear();
    const t = frame % 48;

    function pulse(t, a, b, c, d) {
      return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
    }
    const wind = pulse(t, 2, 19, 25, 44);
    const ang = wind * Math.PI * 2;
    const redR = ["M", "E", "R", "P"];
    const steelR = ["D", "B", "S", "A", "C", "W"];

    // Sturdy red steel base plate & twin upright side brackets
    box(0, 0, -5.5, 19.5, 14.5, 2.5, redR, 10, { bevel: "P" });
    box(-14.5, 0, 5.5, 2.6, 12.5, 11.5, redR, 12, { bevel: "P" });
    box(14.5, 0, 5.5, 2.6, 12.5, 11.5, redR, 13, { bevel: "P" });

    // Horizontal steel cable drum coiled with ribbed wire wraps!
    cap(-12.0, 0, 6.5, 12.0, 0, 6.5, 8.6, 8.6, steelR, 20, {
      fn: (h, wb, wc, wz, nx, ny, nz, nd, px, py) => {
        // Coiled wire ribs + spinning specular streak
        if (Math.abs((h % 2.4) - 1.2) < 0.45) return "D";
        const shine = Math.sin(Math.atan2(ny, nz) - ang * 2);
        if (shine > 0.86 && nd > 0.0) return "W";
        return shade(steelR, nd, px, py);
      }
    });
    // Steel side flanges holding coiled wire
    for (const sx of [-11.8, 11.8]) {
      cap(sx - 0.8, 0, 6.5, sx + 0.8, 0, 6.5, 10.6, 10.6, ["D", "B", "S"], 21);
    }

    // Hanging steel wire line descending forward-left (+Y) shortening when wound!
    const drop = 16.5 - wind * 10.5;
    cap(0, 8.5, 6.5, 0, 14.5, -2.5 - drop, 1.35, 1.35, ["D", "S", "C"], 25, { noInk: 1 });
    // Forged steel eyelet ring at hanging end
    cap(0, 14.5, -2.5 - drop, 0, 14.5, -6.5 - drop, 2.6, 2.6, steelR, 26, {
      fn: (h, wb, wc, wz, nx, ny, nz, nd, px, py) => shade(steelR, nd, px, py)
    });
    dot3(0, 14.5, -4.5 - drop, "K", 1, 27);

    // Hand crank arm + dark grip spinning on right (+X) face!
    const cx = 17.5, cz = 6.5;
    const gx = cx + 1.8, gy = Math.sin(ang) * 11.5, gz = cz + Math.cos(ang) * 11.5;
    cap(cx, 0, cz, gx, gy, gz, 1.9, 1.5, steelR, 30, { noInk: 1 });
    cap(gx, gy, gz, gx + 7.2, gy, gz, 2.0, 2.0, ["K", "D", "B", "S"], 31, { noInk: 1 });

    flush(3.4, true);
    return canvas;
  };
})();
return winch_iso;
},
function(){
const shippingcontainer_iso = (() => {
  // 貨物コンテナ　12fps・72コマ
  const pal = {
    "K": "#271821",
    "D": "#403047",
    "B": "#565576",
    "S": "#8393b4",
    "A": "#afc3e2",
    "C": "#dfefff",
    "M": "#7f1e31",
    "E": "#b32a30",
    "R": "#e74632",
    "P": "#ff8665"
  };
  const N = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const NN = N * N;
  const col = new Uint8Array(NN);
  const pid = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const nbf = new Float32Array(NN); // stores packed or simple shade/normal flag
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
  const CREASE = pMap["K"] || INK;
  let S = 0.9, CX = 40, CY = 40;
  // Light vector: top (+Z) brightest, front-left (+Y) mid, front-right (+X) deepest shadow
  const LX = -0.44, LY = 0.34, LZ = 0.83;

  function bayer(x, y) {
    return ((x & 1) * 2 + (y & 1) * 3) % 4;
  }
  function shade(ramp, nd, x, y, dith = 0) {
    const len = ramp.length;
    if (len === 1) return ramp[0];
    let v = (nd + 0.55) / 1.42;
    if (dith) v += (bayer(x, y) - 1.5) * dith;
    const idx = v <= 0 ? 0 : v >= 1 ? len - 1 : Math.floor(v * len);
    return ramp[idx];
  }
  function clear() {
    col.fill(0);
    pid.fill(0);
    zbf.fill(-1e9);
    nbf.fill(0);
    noInk.fill(0);
    data.fill(0);
  }
  function put(x, y, t, c, part, nk = 0, nv = 0) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x;
    if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c];
    if (!ci) return;
    zbf[i] = t;
    col[i] = ci;
    pid[i] = part;
    noInk[i] = nk;
    nbf[i] = nv;
  }
  function projBounds(x0, y0, z0, x1, y1, z1, pad = 2) {
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) {
      const sx = CX + (xs[a] - ys[b]) * S;
      const sy = CY + (xs[a] + ys[b]) * 0.5 * S - zs[c] * S;
      if (sx < mnX) mnX = sx; if (sx > mxX) mxX = sx;
      if (sy < mnY) mnY = sy; if (sy > mxY) mxY = sy;
    }
    return [
      Math.max(1, Math.floor(mnX - pad)),
      Math.min(N - 2, Math.ceil(mxX + pad)),
      Math.max(1, Math.floor(mnY - pad)),
      Math.min(N - 2, Math.ceil(mxY + pad))
    ];
  }
  function makeRot(rx, ry, rz) {
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    // R = Rz * Ry * Rx
    return [
      cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx,
      sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx,
      -sy,     cy * sx,                cy * cx
    ];
  }
  function mulT(m, x, y, z) {
    return [
      m[0] * x + m[3] * y + m[6] * z,
      m[1] * x + m[4] * y + m[7] * z,
      m[2] * x + m[5] * y + m[8] * z
    ];
  }
  function mul(m, x, y, z) {
    return [
      m[0] * x + m[1] * y + m[2] * z,
      m[3] * x + m[4] * y + m[5] * z,
      m[6] * x + m[7] * y + m[8] * z
    ];
  }
  function ray(px, py) {
    const u = (px - CX) / S;
    const v = (py - CY) / S;
    return [v + 0.5 * u, v - 0.5 * u];
  }
  // Axis-aligned or oriented box: half-extents (hx, hy, hz), center (mx, my, mz)
  function box(mx, my, mz, hx, hy, hz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    const rad = R ? Math.hypot(hx, hy, hz) : 0;
    const bb = R ? projBounds(mx - rad, my - rad, mz - rad, mx + rad, my + rad, mz + rad)
                 : projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    const ldx = R ? mCol(R, 0) : 1, ldy = R ? mCol(R, 1) : 1, ldz = R ? mCol(R, 2) : 1;
    function mCol(m, i) { return m[i] + m[3 + i] + m[6 + i]; }
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [rx, ry] = ray(px, py);
        let ox = rx - mx, oy = ry - my, oz = -mz;
        if (R) {
          const lx = R[0] * ox + R[3] * oy + R[6] * oz;
          const ly = R[1] * ox + R[4] * oy + R[7] * oz;
          const lz = R[2] * ox + R[5] * oy + R[8] * oz;
          ox = lx; oy = ly; oz = lz;
        }
        let t0 = -1e9, t1 = 1e9, nx = 0, ny = 0, nz = 0, hitFace = 0;
        // X slab
        if (Math.abs(ldx) < 1e-6) { if (ox < -hx || ox > hx) continue; }
        else {
          let a = (-hx - ox) / ldx, b = (hx - ox) / ldx, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = sn; ny = 0; nz = 0; hitFace = sn > 0 ? 1 : 2; }
          if (t0 > t1) continue;
        }
        // Y slab
        if (Math.abs(ldy) < 1e-6) { if (oy < -hy || oy > hy) continue; }
        else {
          let a = (-hy - oy) / ldy, b = (hy - oy) / ldy, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = sn; nz = 0; hitFace = sn > 0 ? 3 : 4; }
          if (t0 > t1) continue;
        }
        // Z slab
        if (Math.abs(ldz) < 1e-6) { if (oz < -hz || oz > hz) continue; }
        else {
          let a = (-hz - oz) / ldz, b = (hz - oz) / ldz, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = 0; nz = sn; hitFace = sn > 0 ? 5 : 6; }
          if (t0 > t1) continue;
        }
        const t = t1;
        if (t <= zbf[py * N + px]) continue;
        const lx = ox + ldx * t, ly = oy + ldy * t, lz = oz + ldz * t;
        let gnx = nx, gny = ny, gnz = nz;
        if (R) {
          gnx = R[0] * nx + R[1] * ny + R[2] * nz;
          gny = R[3] * nx + R[4] * ny + R[5] * nz;
          gnz = R[6] * nx + R[7] * ny + R[8] * nz;
        }
        const nd = gnx * LX + gny * LY + gnz * LZ;
        let c;
        if (fn) {
          c = fn(lx, ly, lz, nx, ny, nz, nd, hitFace, px, py);
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
        } else {
          c = shade(ramp, nd, px, py, dth);
          // subtle top-edge crisp iso highlight on pure boxes
          if (opt && opt.bevel && ((hitFace === 5 && (lx > hx - 1.1 || ly > hy - 1.1)) || (hitFace === 1 && lz > hz - 1.0) || (hitFace === 3 && lz > hz - 1.0))) {
            c = opt.bevel;
          }
        }
        put(px, py, t, c, part, nk, hitFace);
      }
    }
  }
  // Ellipsoid (optionally rotated) centered at (mx, my, mz) with radii (rx, ry, rz)
  function ell(mx, my, mz, rx, ry, rz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    const mr = R ? Math.max(rx, ry, rz) : 0;
    const bb = R ? projBounds(mx - mr, my - mr, mz - mr, mx + mr, my + mr, mz + mr)
                 : projBounds(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz);
    const invx = 1 / (rx * rx), invy = 1 / (ry * ry), invz = 1 / (rz * rz);
    const ldx = R ? (R[0] + R[3] + R[6]) : 1;
    const ldy = R ? (R[1] + R[4] + R[7]) : 1;
    const ldz = R ? (R[2] + R[5] + R[8]) : 1;
    const A = ldx * ldx * invx + ldy * ldy * invy + ldz * ldz * invz;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        let ox = sx - mx, oy = sy - my, oz = -mz;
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
        const t = (-B + Math.sqrt(disc)) / A;
        if (t <= zbf[py * N + px]) continue;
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
        put(px, py, t, c, part, nk, 1);
      }
    }
  }
  // Vertical cylinder / frustum / cone from z0 to z1 with radii r0 (bottom) to r1 (top)
  function cyl(mx, my, z0, z1, r0, r1, ramp, part, opt) {
    const h = z1 - z0;
    if (h <= 0.001) return;
    const rm = Math.max(r0, r1);
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    const openTop = opt && opt.openTop;
    const hollow = opt && opt.hollow || 0; // inner radius ratio or absolute thickness
    const bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1);
    const k = (r1 - r0) / h;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        const ox = sx - mx, oy = sy - my;
        // 1. Top cap (z = z1)
        if (!openTop && r1 > 0.01) {
          const tc = z1;
          const cx1 = ox + tc, cy1 = oy + tc;
          const d2 = cx1 * cx1 + cy1 * cy1;
          if (d2 <= r1 * r1 && d2 >= hollow * hollow && tc > zbf[py * N + px]) {
            const nd = LZ;
            let c = fn ? fn(cx1, cy1, h, 0, 0, 1, nd, 5, px, py) : undefined;
            if (c !== null) {
              if (c === undefined) c = shade(ramp, nd, px, py, dth);
              put(px, py, tc, c, part, nk, 5);
            }
          }
        }
        // 2. Curved side: (ox + t)^2 + (oy + t)^2 = (r0 + k*(t - z0))^2
        const rb = r0 - k * z0;
        const A = 2 - k * k;
        const B = ox + oy - rb * k;
        const C = ox * ox + oy * oy - rb * rb;
        const disc = B * B - A * C;
        if (disc >= 0 && Math.abs(A) > 1e-6) {
          const sq = Math.sqrt(disc);
          let ta = (-B + sq) / A, tb = (-B - sq) / A;
          if (tb > ta) { const w = ta; ta = tb; tb = w; }
          const ts = [ta, tb];
          for (let j = 0; j < 2; j++) {
            const t = ts[j];
            if (t < z0 || t > z1 || t <= zbf[py * N + px]) continue;
            if (j === 1 && !openTop && !hollow) continue;
            const lx = ox + t, ly = oy + t, lz = t - z0;
            const rad = r0 + k * lz;
            if (rad < 0) continue;
            let nx = lx, ny = ly, nz = -k * rad;
            const nl = Math.hypot(nx, ny, nz) || 1;
            nx /= nl; ny /= nl; nz /= nl;
            if (j === 1) { nx = -nx; ny = -ny; nz = -nz; }
            const nd = nx * LX + ny * LY + nz * LZ;
            let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, j === 0 ? 1 : 2, px, py) : undefined;
            if (c === null) continue;
            if (c === undefined) c = shade(ramp, nd, px, py, dth);
            put(px, py, t, c, part, nk, j === 0 ? 1 : 2);
          }
        }
      }
    }
  }
  // Capsule (tapered rounded tube) between two 3D points (x0,y0,z0) -> (x1,y1,z1) with radii r0 -> r1
  function cap(x0, y0, z0, x1, y1, z1, r0, r1, ramp, part, opt) {
    const ux = x1 - x0, uy = y1 - y0, uz = z1 - z0;
    const len2 = ux * ux + uy * uy + uz * uz;
    const len = Math.sqrt(len2) || 1e-5;
    const rm = Math.max(r0, r1);
    const bb = projBounds(
      Math.min(x0, x1) - rm, Math.min(y0, y1) - rm, Math.min(z0, z1) - rm,
      Math.max(x0, x1) + rm, Math.max(y0, y1) + rm, Math.max(z0, z1) + rm
    );
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    // Fast exact axis-aligned/general cylinder + end spheres via iterative plane-perp?
    // Build orthonormal basis around axis u
    const ax = ux / len, ay = uy / len, az = uz / len;
    const refX = Math.abs(az) < 0.9 ? 0 : 1, refY = 0, refZ = Math.abs(az) < 0.9 ? 1 : 0;
    let bx = ay * refZ - az * refY, by = az * refX - ax * refZ, bz = ax * refY - ay * refX;
    const bl = Math.hypot(bx, by, bz) || 1;
    bx /= bl; by /= bl; bz /= bl;
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    // Ray dir in local frame (b, c, a):
    const db = bx + by + bz, dc = cx + cy + cz, da = ax + ay + az;
    const k = (r1 - r0) / len;
    const A = db * db + dc * dc - k * k * da * da;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [rx, ry] = ray(px, py);
        const curZ = zbf[py * N + px];
        // Check end spheres
        for (let s = 0; s < 2; s++) {
          const sx = s ? x1 : x0, sy = s ? y1 : y0, sz = s ? z1 : z0, sr = s ? r1 : r0;
          if (sr < 0.05) continue;
          const ox = rx - sx, oy = ry - sy, oz = -sz;
          const B = ox + oy + oz;
          const C = ox * ox + oy * oy + oz * oz - sr * sr;
          const disc = B * B - 3 * C;
          if (disc < 0) continue;
          const t = (-B + Math.sqrt(disc)) / 3;
          if (t <= curZ || t <= zbf[py * N + px]) continue;
          const lx = ox + t, ly = oy + t, lz = oz + t;
          const nx = lx / sr, ny = ly / sr, nz = lz / sr;
          const nd = nx * LX + ny * LY + nz * LZ;
          let c = fn ? fn(s ? len : 0, lx, ly, lz, nx, ny, nz, nd, px, py) : undefined;
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
          put(px, py, t, c, part, nk, 1);
        }
        // Check tapered shaft
        const ox0 = rx - x0, oy0 = ry - y0, oz0 = -z0;
        const ob = ox0 * bx + oy0 * by + oz0 * bz;
        const oc = ox0 * cx + oy0 * cy + oz0 * cz;
        const oa = ox0 * ax + oy0 * ay + oz0 * az;
        const rb = r0 + k * oa;
        const B = ob * db + oc * dc - rb * k * da;
        const C = ob * ob + oc * oc - rb * rb;
        const disc = B * B - A * C;
        if (disc >= 0 && Math.abs(A) > 1e-6) {
          const t = (-B + Math.sqrt(disc)) / A;
          if (t > zbf[py * N + px]) {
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
                put(px, py, t, c, part, nk, 1);
              }
            }
          }
        }
      }
    }
  }
  // Convex/simple polygon extruded or flat quad via 3D triangle rasterization in exact depth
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
    const dth = opt && opt.dith || 0;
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
    const t0 = p0[2] - 0.5 * (p0[0] + p0[1]) + (p0[0] + p0[1]) * 0.5;
    // Note: in our ray P(t) = (ox + t, oy + t, t), at hit point p=(x,y,z), t = z!
    const fz = nx * p0[0] + ny * p0[1] + nz * p0[2];
    const invD = 1 / (nx + ny + nz);
    for (let py = mnY; py <= mxY; py++) {
      for (let px = mnX; px <= mxX; px++) {
        const w1 = ((s1x - px) * (s2y - py) - (s2x - px) * (s1y - py)) * invA;
        const w2 = ((s2x - px) * (s0y - py) - (s0x - px) * (s2y - py)) * invA;
        const w3 = 1 - w1 - w2;
        if (w1 < -0.02 || w2 < -0.02 || w3 < -0.02) continue;
        const [rx, ry] = ray(px, py);
        const t = (fz - nx * rx - ny * ry) * invD;
        if (t <= zbf[py * N + px]) continue;
        const wx = rx + t, wy = ry + t, wz = t;
        let c = fn ? fn(wx, wy, wz, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = shade(ramp, nd, px, py, dth);
        put(px, py, t, c, part, nk, 3);
      }
    }
  }
  function quad(p0, p1, p2, p3, ramp, part, opt) {
    tri(p0, p1, p2, ramp, part, opt);
    tri(p0, p2, p3, ramp, part, opt);
  }
  // Extruded flat polygon (pts in 2D plane + thickness vector) or simple prism helper
  function dot3(x, y, z, c, r = 0, part = 200, nk = 1) {
    const sx = Math.round(CX + (x - y) * S);
    const sy = Math.round(CY + (x + y) * 0.5 * S - z * S);
    const t = z + 0.05;
    if (r <= 0) put(sx, sy, t, c, part, nk, 0);
    else {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) put(sx + dx, sy + dy, t, c, part, nk, 0);
      }
    }
  }
  // Screen-space crisp dot/sparkle (strictly opaque)
  function sdot(px, py, c, r = 0) {
    const xi = Math.round(px), yi = Math.round(py);
    if (r <= 0) {
      if (xi >= 1 && xi < N - 1 && yi >= 1 && yi < N - 1) {
        const i = yi * N + xi;
        col[i] = typeof c === "number" ? c : pMap[c];
        noInk[i] = 1;
        zbf[i] = 1e6;
      }
    } else {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= r) sdot(xi + dx, yi + dy, c, 0);
      }
    }
  }
  function flush(creaseGap = 4.2, useCrease = true) {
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
          let drawC = c;
          if (useCrease && !noInk[i] && pid[i] > 0) {
            const z0 = zbf[i];
            for (let k = 0; k < 4; k++) {
              const nx = x + (k === 0 ? 1 : k === 2 ? -1 : 0);
              const ny = y + (k === 1 ? 1 : k === 3 ? -1 : 0);
              if (nx < 0 || nx >= N || ny < 0 || ny >= N) continue;
              const j = ny * N + nx;
              if (col[j] && pid[j] > 0 && pid[j] !== pid[i] && !noInk[j] && (zbf[j] - z0) > creaseGap) {
                drawC = CREASE;
                break;
              }
            }
          }
          data[i] = pal32[drawC];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    clear();
    const t = frame % 72;

    function pulse(t, a, b, c, d) {
      return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
    }
    const release = pulse(t, 4, 14, 54, 65);
    const open = pulse(t, 15, 34, 38, 54);
    const redR = ["M", "E", "R", "P"];
    const steelR = ["D", "B", "S", "A", "C"];

    // Main horizontal corrugated red shipping container (long along X, doors on +X right end!)
    box(0, 0, 0, 22.0, 12.2, 12.8, redR, 10, {
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        // Steel corner castings on all 8 corners!
        if (Math.abs(lx) > 19.6 && Math.abs(ly) > 9.8 && Math.abs(lz) > 10.2) return shade(steelR, nd, px, py);
        if (f === 1) {
          // Dark hollow interior behind opening right-hand door
          if (ly > -0.5 && ly < 11.2 && Math.abs(lz) < 11.0) return "K";
          // Fixed closed left half-door with silver locking bars
          if (Math.abs(ly + 6.0) < 0.6 || Math.abs(ly + 3.0) < 0.6) return shade(steelR, nd + 0.15, px, py);
          if (Math.abs(ly) < 0.5) return "M";
          return shade(redR, nd, px, py);
        }
        // Corrugated vertical ribs on left side (+Y) & top roof (+Z)
        if (f === 3 || f === 5) {
          if (Math.abs(lx) > 19.5 || (f === 3 && Math.abs(lz) > 10.8) || (f === 5 && Math.abs(ly) > 10.2)) {
            return shade(redR, nd + 0.08, px, py);
          }
          const rib = Math.sin(lx * 1.15);
          return shade(redR, nd + (rib > 0.3 ? 0.20 : rib < -0.3 ? -0.18 : 0), px, py);
        }
        return shade(redR, nd, px, py);
      }
    });

    // Swinging right-hand double cargo door pivoted at (22, 11.5, 0)!
    const dAng = open * 1.15;
    const w = 11.5;
    const cxD = 22.0 + Math.sin(dAng) * (w / 2);
    const cyD = 11.5 - Math.cos(dAng) * (w / 2);
    box(cxD, cyD, 0, 1.0, w / 2, 11.2, redR, 20, {
      rot: [0, 0, dAng],
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        if (Math.abs(ly + 2.0) < 0.65 || Math.abs(ly - 2.0) < 0.65) return shade(steelR, nd + 0.2, px, py);
        return shade(redR, nd, px, py);
      }
    });
    // Small flipping silver latch bar on swinging door
    if (release > 0.1 || open < 0.05) {
      const lx0 = cxD + Math.cos(dAng) * 1.5, ly0 = cyD + Math.sin(dAng) * 1.5;
      cap(lx0, ly0 - 1.5, -1.5, lx0, ly0 + 1.5, -1.5 + release * 2.8, 0.8, 0.8, steelR, 25, { noInk: 1 });
    }

    flush(3.4, true);
    return canvas;
  };
})();
return shippingcontainer_iso;
},
function(){
const handcart_iso = (() => {
  // 荷車　12fps・48コマ
  const pal = {
    "K": "#271821",
    "D": "#403047",
    "B": "#565576",
    "S": "#8393b4",
    "A": "#afc3e2",
    "C": "#dfefff",
    "H": "#602b28",
    "J": "#984520",
    "O": "#d5752b",
    "T": "#f6a847",
    "I": "#fce199"
  };
  const N = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const NN = N * N;
  const col = new Uint8Array(NN);
  const pid = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const nbf = new Float32Array(NN); // stores packed or simple shade/normal flag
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
  const CREASE = pMap["K"] || INK;
  let S = 0.86, CX = 36, CY = 42;
  // Light vector: top (+Z) brightest, front-left (+Y) mid, front-right (+X) deepest shadow
  const LX = -0.44, LY = 0.34, LZ = 0.83;

  function bayer(x, y) {
    return ((x & 1) * 2 + (y & 1) * 3) % 4;
  }
  function shade(ramp, nd, x, y, dith = 0) {
    const len = ramp.length;
    if (len === 1) return ramp[0];
    let v = (nd + 0.55) / 1.42;
    if (dith) v += (bayer(x, y) - 1.5) * dith;
    const idx = v <= 0 ? 0 : v >= 1 ? len - 1 : Math.floor(v * len);
    return ramp[idx];
  }
  function clear() {
    col.fill(0);
    pid.fill(0);
    zbf.fill(-1e9);
    nbf.fill(0);
    noInk.fill(0);
    data.fill(0);
  }
  function put(x, y, t, c, part, nk = 0, nv = 0) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x;
    if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c];
    if (!ci) return;
    zbf[i] = t;
    col[i] = ci;
    pid[i] = part;
    noInk[i] = nk;
    nbf[i] = nv;
  }
  function projBounds(x0, y0, z0, x1, y1, z1, pad = 2) {
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) {
      const sx = CX + (xs[a] - ys[b]) * S;
      const sy = CY + (xs[a] + ys[b]) * 0.5 * S - zs[c] * S;
      if (sx < mnX) mnX = sx; if (sx > mxX) mxX = sx;
      if (sy < mnY) mnY = sy; if (sy > mxY) mxY = sy;
    }
    return [
      Math.max(1, Math.floor(mnX - pad)),
      Math.min(N - 2, Math.ceil(mxX + pad)),
      Math.max(1, Math.floor(mnY - pad)),
      Math.min(N - 2, Math.ceil(mxY + pad))
    ];
  }
  function makeRot(rx, ry, rz) {
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    // R = Rz * Ry * Rx
    return [
      cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx,
      sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx,
      -sy,     cy * sx,                cy * cx
    ];
  }
  function mulT(m, x, y, z) {
    return [
      m[0] * x + m[3] * y + m[6] * z,
      m[1] * x + m[4] * y + m[7] * z,
      m[2] * x + m[5] * y + m[8] * z
    ];
  }
  function mul(m, x, y, z) {
    return [
      m[0] * x + m[1] * y + m[2] * z,
      m[3] * x + m[4] * y + m[5] * z,
      m[6] * x + m[7] * y + m[8] * z
    ];
  }
  function ray(px, py) {
    const u = (px - CX) / S;
    const v = (py - CY) / S;
    return [v + 0.5 * u, v - 0.5 * u];
  }
  // Axis-aligned or oriented box: half-extents (hx, hy, hz), center (mx, my, mz)
  function box(mx, my, mz, hx, hy, hz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    const rad = R ? Math.hypot(hx, hy, hz) : 0;
    const bb = R ? projBounds(mx - rad, my - rad, mz - rad, mx + rad, my + rad, mz + rad)
                 : projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    const ldx = R ? mCol(R, 0) : 1, ldy = R ? mCol(R, 1) : 1, ldz = R ? mCol(R, 2) : 1;
    function mCol(m, i) { return m[i] + m[3 + i] + m[6 + i]; }
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [rx, ry] = ray(px, py);
        let ox = rx - mx, oy = ry - my, oz = -mz;
        if (R) {
          const lx = R[0] * ox + R[3] * oy + R[6] * oz;
          const ly = R[1] * ox + R[4] * oy + R[7] * oz;
          const lz = R[2] * ox + R[5] * oy + R[8] * oz;
          ox = lx; oy = ly; oz = lz;
        }
        let t0 = -1e9, t1 = 1e9, nx = 0, ny = 0, nz = 0, hitFace = 0;
        // X slab
        if (Math.abs(ldx) < 1e-6) { if (ox < -hx || ox > hx) continue; }
        else {
          let a = (-hx - ox) / ldx, b = (hx - ox) / ldx, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = sn; ny = 0; nz = 0; hitFace = sn > 0 ? 1 : 2; }
          if (t0 > t1) continue;
        }
        // Y slab
        if (Math.abs(ldy) < 1e-6) { if (oy < -hy || oy > hy) continue; }
        else {
          let a = (-hy - oy) / ldy, b = (hy - oy) / ldy, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = sn; nz = 0; hitFace = sn > 0 ? 3 : 4; }
          if (t0 > t1) continue;
        }
        // Z slab
        if (Math.abs(ldz) < 1e-6) { if (oz < -hz || oz > hz) continue; }
        else {
          let a = (-hz - oz) / ldz, b = (hz - oz) / ldz, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = 0; nz = sn; hitFace = sn > 0 ? 5 : 6; }
          if (t0 > t1) continue;
        }
        const t = t1;
        if (t <= zbf[py * N + px]) continue;
        const lx = ox + ldx * t, ly = oy + ldy * t, lz = oz + ldz * t;
        let gnx = nx, gny = ny, gnz = nz;
        if (R) {
          gnx = R[0] * nx + R[1] * ny + R[2] * nz;
          gny = R[3] * nx + R[4] * ny + R[5] * nz;
          gnz = R[6] * nx + R[7] * ny + R[8] * nz;
        }
        const nd = gnx * LX + gny * LY + gnz * LZ;
        let c;
        if (fn) {
          c = fn(lx, ly, lz, nx, ny, nz, nd, hitFace, px, py);
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
        } else {
          c = shade(ramp, nd, px, py, dth);
          // subtle top-edge crisp iso highlight on pure boxes
          if (opt && opt.bevel && ((hitFace === 5 && (lx > hx - 1.1 || ly > hy - 1.1)) || (hitFace === 1 && lz > hz - 1.0) || (hitFace === 3 && lz > hz - 1.0))) {
            c = opt.bevel;
          }
        }
        put(px, py, t, c, part, nk, hitFace);
      }
    }
  }
  // Ellipsoid (optionally rotated) centered at (mx, my, mz) with radii (rx, ry, rz)
  function ell(mx, my, mz, rx, ry, rz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    const mr = R ? Math.max(rx, ry, rz) : 0;
    const bb = R ? projBounds(mx - mr, my - mr, mz - mr, mx + mr, my + mr, mz + mr)
                 : projBounds(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz);
    const invx = 1 / (rx * rx), invy = 1 / (ry * ry), invz = 1 / (rz * rz);
    const ldx = R ? (R[0] + R[3] + R[6]) : 1;
    const ldy = R ? (R[1] + R[4] + R[7]) : 1;
    const ldz = R ? (R[2] + R[5] + R[8]) : 1;
    const A = ldx * ldx * invx + ldy * ldy * invy + ldz * ldz * invz;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        let ox = sx - mx, oy = sy - my, oz = -mz;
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
        const t = (-B + Math.sqrt(disc)) / A;
        if (t <= zbf[py * N + px]) continue;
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
        put(px, py, t, c, part, nk, 1);
      }
    }
  }
  // Vertical cylinder / frustum / cone from z0 to z1 with radii r0 (bottom) to r1 (top)
  function cyl(mx, my, z0, z1, r0, r1, ramp, part, opt) {
    const h = z1 - z0;
    if (h <= 0.001) return;
    const rm = Math.max(r0, r1);
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    const openTop = opt && opt.openTop;
    const hollow = opt && opt.hollow || 0; // inner radius ratio or absolute thickness
    const bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1);
    const k = (r1 - r0) / h;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        const ox = sx - mx, oy = sy - my;
        // 1. Top cap (z = z1)
        if (!openTop && r1 > 0.01) {
          const tc = z1;
          const cx1 = ox + tc, cy1 = oy + tc;
          const d2 = cx1 * cx1 + cy1 * cy1;
          if (d2 <= r1 * r1 && d2 >= hollow * hollow && tc > zbf[py * N + px]) {
            const nd = LZ;
            let c = fn ? fn(cx1, cy1, h, 0, 0, 1, nd, 5, px, py) : undefined;
            if (c !== null) {
              if (c === undefined) c = shade(ramp, nd, px, py, dth);
              put(px, py, tc, c, part, nk, 5);
            }
          }
        }
        // 2. Curved side: (ox + t)^2 + (oy + t)^2 = (r0 + k*(t - z0))^2
        const rb = r0 - k * z0;
        const A = 2 - k * k;
        const B = ox + oy - rb * k;
        const C = ox * ox + oy * oy - rb * rb;
        const disc = B * B - A * C;
        if (disc >= 0 && Math.abs(A) > 1e-6) {
          const sq = Math.sqrt(disc);
          let ta = (-B + sq) / A, tb = (-B - sq) / A;
          if (tb > ta) { const w = ta; ta = tb; tb = w; }
          const ts = [ta, tb];
          for (let j = 0; j < 2; j++) {
            const t = ts[j];
            if (t < z0 || t > z1 || t <= zbf[py * N + px]) continue;
            if (j === 1 && !openTop && !hollow) continue;
            const lx = ox + t, ly = oy + t, lz = t - z0;
            const rad = r0 + k * lz;
            if (rad < 0) continue;
            let nx = lx, ny = ly, nz = -k * rad;
            const nl = Math.hypot(nx, ny, nz) || 1;
            nx /= nl; ny /= nl; nz /= nl;
            if (j === 1) { nx = -nx; ny = -ny; nz = -nz; }
            const nd = nx * LX + ny * LY + nz * LZ;
            let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, j === 0 ? 1 : 2, px, py) : undefined;
            if (c === null) continue;
            if (c === undefined) c = shade(ramp, nd, px, py, dth);
            put(px, py, t, c, part, nk, j === 0 ? 1 : 2);
          }
        }
      }
    }
  }
  // Capsule (tapered rounded tube) between two 3D points (x0,y0,z0) -> (x1,y1,z1) with radii r0 -> r1
  function cap(x0, y0, z0, x1, y1, z1, r0, r1, ramp, part, opt) {
    const ux = x1 - x0, uy = y1 - y0, uz = z1 - z0;
    const len2 = ux * ux + uy * uy + uz * uz;
    const len = Math.sqrt(len2) || 1e-5;
    const rm = Math.max(r0, r1);
    const bb = projBounds(
      Math.min(x0, x1) - rm, Math.min(y0, y1) - rm, Math.min(z0, z1) - rm,
      Math.max(x0, x1) + rm, Math.max(y0, y1) + rm, Math.max(z0, z1) + rm
    );
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    // Fast exact axis-aligned/general cylinder + end spheres via iterative plane-perp?
    // Build orthonormal basis around axis u
    const ax = ux / len, ay = uy / len, az = uz / len;
    const refX = Math.abs(az) < 0.9 ? 0 : 1, refY = 0, refZ = Math.abs(az) < 0.9 ? 1 : 0;
    let bx = ay * refZ - az * refY, by = az * refX - ax * refZ, bz = ax * refY - ay * refX;
    const bl = Math.hypot(bx, by, bz) || 1;
    bx /= bl; by /= bl; bz /= bl;
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    // Ray dir in local frame (b, c, a):
    const db = bx + by + bz, dc = cx + cy + cz, da = ax + ay + az;
    const k = (r1 - r0) / len;
    const A = db * db + dc * dc - k * k * da * da;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [rx, ry] = ray(px, py);
        const curZ = zbf[py * N + px];
        // Check end spheres
        for (let s = 0; s < 2; s++) {
          const sx = s ? x1 : x0, sy = s ? y1 : y0, sz = s ? z1 : z0, sr = s ? r1 : r0;
          if (sr < 0.05) continue;
          const ox = rx - sx, oy = ry - sy, oz = -sz;
          const B = ox + oy + oz;
          const C = ox * ox + oy * oy + oz * oz - sr * sr;
          const disc = B * B - 3 * C;
          if (disc < 0) continue;
          const t = (-B + Math.sqrt(disc)) / 3;
          if (t <= curZ || t <= zbf[py * N + px]) continue;
          const lx = ox + t, ly = oy + t, lz = oz + t;
          const nx = lx / sr, ny = ly / sr, nz = lz / sr;
          const nd = nx * LX + ny * LY + nz * LZ;
          let c = fn ? fn(s ? len : 0, lx, ly, lz, nx, ny, nz, nd, px, py) : undefined;
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
          put(px, py, t, c, part, nk, 1);
        }
        // Check tapered shaft
        const ox0 = rx - x0, oy0 = ry - y0, oz0 = -z0;
        const ob = ox0 * bx + oy0 * by + oz0 * bz;
        const oc = ox0 * cx + oy0 * cy + oz0 * cz;
        const oa = ox0 * ax + oy0 * ay + oz0 * az;
        const rb = r0 + k * oa;
        const B = ob * db + oc * dc - rb * k * da;
        const C = ob * ob + oc * oc - rb * rb;
        const disc = B * B - A * C;
        if (disc >= 0 && Math.abs(A) > 1e-6) {
          const t = (-B + Math.sqrt(disc)) / A;
          if (t > zbf[py * N + px]) {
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
                put(px, py, t, c, part, nk, 1);
              }
            }
          }
        }
      }
    }
  }
  // Convex/simple polygon extruded or flat quad via 3D triangle rasterization in exact depth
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
    const dth = opt && opt.dith || 0;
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
    const t0 = p0[2] - 0.5 * (p0[0] + p0[1]) + (p0[0] + p0[1]) * 0.5;
    // Note: in our ray P(t) = (ox + t, oy + t, t), at hit point p=(x,y,z), t = z!
    const fz = nx * p0[0] + ny * p0[1] + nz * p0[2];
    const invD = 1 / (nx + ny + nz);
    for (let py = mnY; py <= mxY; py++) {
      for (let px = mnX; px <= mxX; px++) {
        const w1 = ((s1x - px) * (s2y - py) - (s2x - px) * (s1y - py)) * invA;
        const w2 = ((s2x - px) * (s0y - py) - (s0x - px) * (s2y - py)) * invA;
        const w3 = 1 - w1 - w2;
        if (w1 < -0.02 || w2 < -0.02 || w3 < -0.02) continue;
        const [rx, ry] = ray(px, py);
        const t = (fz - nx * rx - ny * ry) * invD;
        if (t <= zbf[py * N + px]) continue;
        const wx = rx + t, wy = ry + t, wz = t;
        let c = fn ? fn(wx, wy, wz, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = shade(ramp, nd, px, py, dth);
        put(px, py, t, c, part, nk, 3);
      }
    }
  }
  function quad(p0, p1, p2, p3, ramp, part, opt) {
    tri(p0, p1, p2, ramp, part, opt);
    tri(p0, p2, p3, ramp, part, opt);
  }
  // Extruded flat polygon (pts in 2D plane + thickness vector) or simple prism helper
  function dot3(x, y, z, c, r = 0, part = 200, nk = 1) {
    const sx = Math.round(CX + (x - y) * S);
    const sy = Math.round(CY + (x + y) * 0.5 * S - z * S);
    const t = z + 0.05;
    if (r <= 0) put(sx, sy, t, c, part, nk, 0);
    else {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) put(sx + dx, sy + dy, t, c, part, nk, 0);
      }
    }
  }
  // Screen-space crisp dot/sparkle (strictly opaque)
  function sdot(px, py, c, r = 0) {
    const xi = Math.round(px), yi = Math.round(py);
    if (r <= 0) {
      if (xi >= 1 && xi < N - 1 && yi >= 1 && yi < N - 1) {
        const i = yi * N + xi;
        col[i] = typeof c === "number" ? c : pMap[c];
        noInk[i] = 1;
        zbf[i] = 1e6;
      }
    } else {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= r) sdot(xi + dx, yi + dy, c, 0);
      }
    }
  }
  function flush(creaseGap = 4.2, useCrease = true) {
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
          let drawC = c;
          if (useCrease && !noInk[i] && pid[i] > 0) {
            const z0 = zbf[i];
            for (let k = 0; k < 4; k++) {
              const nx = x + (k === 0 ? 1 : k === 2 ? -1 : 0);
              const ny = y + (k === 1 ? 1 : k === 3 ? -1 : 0);
              if (nx < 0 || nx >= N || ny < 0 || ny >= N) continue;
              const j = ny * N + nx;
              if (col[j] && pid[j] > 0 && pid[j] !== pid[i] && !noInk[j] && (zbf[j] - z0) > creaseGap) {
                drawC = CREASE;
                break;
              }
            }
          }
          data[i] = pal32[drawC];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    clear();
    const t = frame % 48;

    const a = t * Math.PI / 24;
    const tilt = Math.sin(a * 2) * 0.055;
    const woodR = ["H", "J", "O", "T", "I"];
    const rimR = ["D", "B", "S", "A"];

    // Two long wooden pull shafts extending right (+X) gently bobbing up & down!
    for (const sgn of [-1, 1]) {
      cap(10, sgn * 8.5, -2.5, 34, sgn * 8.5, -1.5 + Math.sin(a * 2) * 2.2, 1.5, 1.3, woodR, 10, { noInk: 1 });
    }

    // Hollow slatted wooden cart bed (4 walls + floor plank, clearly open top!)
    box(-4, 0, -3.5, 16.0, 11.2, 1.6, woodR, 14, { rot: [0, tilt, 0], bevel: "I" });
    box(-4, -10.2, 3.5, 16.0, 1.2, 6.2, woodR, 15, { rot: [0, tilt, 0], fn: (lx,ly,lz,nx,ny,nz,nd,f,x,y) => Math.abs((lz+40)%4)<0.55 ? "H" : shade(woodR,nd,x,y) });
    box(-4, 10.2, 3.5, 16.0, 1.2, 6.2, woodR, 16, { rot: [0, tilt, 0], fn: (lx,ly,lz,nx,ny,nz,nd,f,x,y) => Math.abs((lz+40)%4)<0.55 ? "H" : shade(woodR,nd,x,y) });
    box(-19.0, 0, 3.5, 1.2, 11.2, 6.2, woodR, 17, { rot: [0, tilt, 0] });
    box(11.0, 0, 3.5, 1.2, 11.2, 6.2, woodR, 18, { rot: [0, tilt, 0] });

    // Two big spoked wooden wheels on -Y and +Y sides!
    for (const sgn of [-1, 1]) {
      const wy = sgn * 13.5, wz = -5.5, wx = -4.0, r = 11.2;
      const segs = 12;
      for (let i = 0; i < segs; i++) {
        const u0 = (i / segs) * Math.PI * 2;
        const u1 = ((i + 1) / segs) * Math.PI * 2;
        cap(wx + Math.cos(u0) * r, wy, wz + Math.sin(u0) * r,
            wx + Math.cos(u1) * r, wy, wz + Math.sin(u1) * r, 1.6, 1.6, rimR, 20 + (sgn > 0 ? 1 : 0), { noInk: 1 });
      }
      // Rotating wooden spokes!
      for (let k = 0; k < 4; k++) {
        const sa = a + k * (Math.PI / 4);
        cap(wx + Math.cos(sa) * (r - 1), wy, wz + Math.sin(sa) * (r - 1),
            wx - Math.cos(sa) * (r - 1), wy, wz - Math.sin(sa) * (r - 1), 0.9, 0.9, woodR, 25, { noInk: 1 });
      }
      // Axle hub
      cap(wx, wy - sgn * 1.8, wz, wx, wy + sgn * 1.2, wz, 2.5, 2.5, rimR, 28, { noInk: 1 });
    }

    flush(3.5, true);
    return canvas;
  };
})();
return handcart_iso;
},
function(){
const golfcart_iso = (() => {
  // ゴルフカート　12fps・48コマ
  const pal = {
    "K": "#271821",
    "D": "#302a40",
    "B": "#545974",
    "S": "#8393b4",
    "A": "#afc3e2",
    "C": "#dfefff",
    "W": "#fffcf5",
    "R": "#f53a49",
    "P": "#ff837f",
    "Y": "#fff38b",
    "V": "#093532",
    "N": "#087553",
    "U": "#1ebc72",
    "L": "#9fe04f"
  };
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const NN = N * N;
  const col = new Uint8Array(NN);
  const pid = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const nbf = new Float32Array(NN); // stores packed or simple shade/normal flag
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
  const CREASE = pMap["K"] || INK;
  let S = 0.94, CX = 40, CY = 42;
  // Light vector: top (+Z) brightest, front-left (+Y) mid, front-right (+X) deepest shadow
  const LX = -0.44, LY = 0.34, LZ = 0.83;

  function bayer(x, y) {
    return ((x & 1) * 2 + (y & 1) * 3) % 4;
  }
  function shade(ramp, nd, x, y, dith = 0) {
    const len = ramp.length;
    if (len === 1) return ramp[0];
    let v = (nd + 0.55) / 1.42;
    if (dith) v += (bayer(x, y) - 1.5) * dith;
    const idx = v <= 0 ? 0 : v >= 1 ? len - 1 : Math.floor(v * len);
    return ramp[idx];
  }
  function clear() {
    col.fill(0);
    pid.fill(0);
    zbf.fill(-1e9);
    nbf.fill(0);
    noInk.fill(0);
    data.fill(0);
  }
  function put(x, y, t, c, part, nk = 0, nv = 0) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x;
    if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c];
    if (!ci) return;
    zbf[i] = t;
    col[i] = ci;
    pid[i] = part;
    noInk[i] = nk;
    nbf[i] = nv;
  }
  function projBounds(x0, y0, z0, x1, y1, z1, pad = 2) {
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) {
      const sx = CX + (xs[a] - ys[b]) * S;
      const sy = CY + (xs[a] + ys[b]) * 0.5 * S - zs[c] * S;
      if (sx < mnX) mnX = sx; if (sx > mxX) mxX = sx;
      if (sy < mnY) mnY = sy; if (sy > mxY) mxY = sy;
    }
    return [
      Math.max(1, Math.floor(mnX - pad)),
      Math.min(N - 2, Math.ceil(mxX + pad)),
      Math.max(1, Math.floor(mnY - pad)),
      Math.min(N - 2, Math.ceil(mxY + pad))
    ];
  }
  function makeRot(rx, ry, rz) {
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    // R = Rz * Ry * Rx
    return [
      cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx,
      sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx,
      -sy,     cy * sx,                cy * cx
    ];
  }
  function mulT(m, x, y, z) {
    return [
      m[0] * x + m[3] * y + m[6] * z,
      m[1] * x + m[4] * y + m[7] * z,
      m[2] * x + m[5] * y + m[8] * z
    ];
  }
  function mul(m, x, y, z) {
    return [
      m[0] * x + m[1] * y + m[2] * z,
      m[3] * x + m[4] * y + m[5] * z,
      m[6] * x + m[7] * y + m[8] * z
    ];
  }
  function ray(px, py) {
    const u = (px - CX) / S;
    const v = (py - CY) / S;
    return [v + 0.5 * u, v - 0.5 * u];
  }
  // Axis-aligned or oriented box: half-extents (hx, hy, hz), center (mx, my, mz)
  function box(mx, my, mz, hx, hy, hz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    const rad = R ? Math.hypot(hx, hy, hz) : 0;
    const bb = R ? projBounds(mx - rad, my - rad, mz - rad, mx + rad, my + rad, mz + rad)
                 : projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    const ldx = R ? mCol(R, 0) : 1, ldy = R ? mCol(R, 1) : 1, ldz = R ? mCol(R, 2) : 1;
    function mCol(m, i) { return m[i] + m[3 + i] + m[6 + i]; }
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [rx, ry] = ray(px, py);
        let ox = rx - mx, oy = ry - my, oz = -mz;
        if (R) {
          const lx = R[0] * ox + R[3] * oy + R[6] * oz;
          const ly = R[1] * ox + R[4] * oy + R[7] * oz;
          const lz = R[2] * ox + R[5] * oy + R[8] * oz;
          ox = lx; oy = ly; oz = lz;
        }
        let t0 = -1e9, t1 = 1e9, nx = 0, ny = 0, nz = 0, hitFace = 0;
        // X slab
        if (Math.abs(ldx) < 1e-6) { if (ox < -hx || ox > hx) continue; }
        else {
          let a = (-hx - ox) / ldx, b = (hx - ox) / ldx, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = sn; ny = 0; nz = 0; hitFace = sn > 0 ? 1 : 2; }
          if (t0 > t1) continue;
        }
        // Y slab
        if (Math.abs(ldy) < 1e-6) { if (oy < -hy || oy > hy) continue; }
        else {
          let a = (-hy - oy) / ldy, b = (hy - oy) / ldy, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = sn; nz = 0; hitFace = sn > 0 ? 3 : 4; }
          if (t0 > t1) continue;
        }
        // Z slab
        if (Math.abs(ldz) < 1e-6) { if (oz < -hz || oz > hz) continue; }
        else {
          let a = (-hz - oz) / ldz, b = (hz - oz) / ldz, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = 0; nz = sn; hitFace = sn > 0 ? 5 : 6; }
          if (t0 > t1) continue;
        }
        const t = t1;
        if (t <= zbf[py * N + px]) continue;
        const lx = ox + ldx * t, ly = oy + ldy * t, lz = oz + ldz * t;
        let gnx = nx, gny = ny, gnz = nz;
        if (R) {
          gnx = R[0] * nx + R[1] * ny + R[2] * nz;
          gny = R[3] * nx + R[4] * ny + R[5] * nz;
          gnz = R[6] * nx + R[7] * ny + R[8] * nz;
        }
        const nd = gnx * LX + gny * LY + gnz * LZ;
        let c;
        if (fn) {
          c = fn(lx, ly, lz, nx, ny, nz, nd, hitFace, px, py);
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
        } else {
          c = shade(ramp, nd, px, py, dth);
          // subtle top-edge crisp iso highlight on pure boxes
          if (opt && opt.bevel && ((hitFace === 5 && (lx > hx - 1.1 || ly > hy - 1.1)) || (hitFace === 1 && lz > hz - 1.0) || (hitFace === 3 && lz > hz - 1.0))) {
            c = opt.bevel;
          }
        }
        put(px, py, t, c, part, nk, hitFace);
      }
    }
  }
  // Ellipsoid (optionally rotated) centered at (mx, my, mz) with radii (rx, ry, rz)
  function ell(mx, my, mz, rx, ry, rz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    const mr = R ? Math.max(rx, ry, rz) : 0;
    const bb = R ? projBounds(mx - mr, my - mr, mz - mr, mx + mr, my + mr, mz + mr)
                 : projBounds(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz);
    const invx = 1 / (rx * rx), invy = 1 / (ry * ry), invz = 1 / (rz * rz);
    const ldx = R ? (R[0] + R[3] + R[6]) : 1;
    const ldy = R ? (R[1] + R[4] + R[7]) : 1;
    const ldz = R ? (R[2] + R[5] + R[8]) : 1;
    const A = ldx * ldx * invx + ldy * ldy * invy + ldz * ldz * invz;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        let ox = sx - mx, oy = sy - my, oz = -mz;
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
        const t = (-B + Math.sqrt(disc)) / A;
        if (t <= zbf[py * N + px]) continue;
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
        put(px, py, t, c, part, nk, 1);
      }
    }
  }
  // Vertical cylinder / frustum / cone from z0 to z1 with radii r0 (bottom) to r1 (top)
  function cyl(mx, my, z0, z1, r0, r1, ramp, part, opt) {
    const h = z1 - z0;
    if (h <= 0.001) return;
    const rm = Math.max(r0, r1);
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    const openTop = opt && opt.openTop;
    const hollow = opt && opt.hollow || 0; // inner radius ratio or absolute thickness
    const bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1);
    const k = (r1 - r0) / h;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        const ox = sx - mx, oy = sy - my;
        // 1. Top cap (z = z1)
        if (!openTop && r1 > 0.01) {
          const tc = z1;
          const cx1 = ox + tc, cy1 = oy + tc;
          const d2 = cx1 * cx1 + cy1 * cy1;
          if (d2 <= r1 * r1 && d2 >= hollow * hollow && tc > zbf[py * N + px]) {
            const nd = LZ;
            let c = fn ? fn(cx1, cy1, h, 0, 0, 1, nd, 5, px, py) : undefined;
            if (c !== null) {
              if (c === undefined) c = shade(ramp, nd, px, py, dth);
              put(px, py, tc, c, part, nk, 5);
            }
          }
        }
        // 2. Curved side: (ox + t)^2 + (oy + t)^2 = (r0 + k*(t - z0))^2
        const rb = r0 - k * z0;
        const A = 2 - k * k;
        const B = ox + oy - rb * k;
        const C = ox * ox + oy * oy - rb * rb;
        const disc = B * B - A * C;
        if (disc >= 0 && Math.abs(A) > 1e-6) {
          const sq = Math.sqrt(disc);
          let ta = (-B + sq) / A, tb = (-B - sq) / A;
          if (tb > ta) { const w = ta; ta = tb; tb = w; }
          const ts = [ta, tb];
          for (let j = 0; j < 2; j++) {
            const t = ts[j];
            if (t < z0 || t > z1 || t <= zbf[py * N + px]) continue;
            if (j === 1 && !openTop && !hollow) continue;
            const lx = ox + t, ly = oy + t, lz = t - z0;
            const rad = r0 + k * lz;
            if (rad < 0) continue;
            let nx = lx, ny = ly, nz = -k * rad;
            const nl = Math.hypot(nx, ny, nz) || 1;
            nx /= nl; ny /= nl; nz /= nl;
            if (j === 1) { nx = -nx; ny = -ny; nz = -nz; }
            const nd = nx * LX + ny * LY + nz * LZ;
            let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, j === 0 ? 1 : 2, px, py) : undefined;
            if (c === null) continue;
            if (c === undefined) c = shade(ramp, nd, px, py, dth);
            put(px, py, t, c, part, nk, j === 0 ? 1 : 2);
          }
        }
      }
    }
  }
  // Capsule (tapered rounded tube) between two 3D points (x0,y0,z0) -> (x1,y1,z1) with radii r0 -> r1
  function cap(x0, y0, z0, x1, y1, z1, r0, r1, ramp, part, opt) {
    const ux = x1 - x0, uy = y1 - y0, uz = z1 - z0;
    const len2 = ux * ux + uy * uy + uz * uz;
    const len = Math.sqrt(len2) || 1e-5;
    const rm = Math.max(r0, r1);
    const bb = projBounds(
      Math.min(x0, x1) - rm, Math.min(y0, y1) - rm, Math.min(z0, z1) - rm,
      Math.max(x0, x1) + rm, Math.max(y0, y1) + rm, Math.max(z0, z1) + rm
    );
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    // Fast exact axis-aligned/general cylinder + end spheres via iterative plane-perp?
    // Build orthonormal basis around axis u
    const ax = ux / len, ay = uy / len, az = uz / len;
    const refX = Math.abs(az) < 0.9 ? 0 : 1, refY = 0, refZ = Math.abs(az) < 0.9 ? 1 : 0;
    let bx = ay * refZ - az * refY, by = az * refX - ax * refZ, bz = ax * refY - ay * refX;
    const bl = Math.hypot(bx, by, bz) || 1;
    bx /= bl; by /= bl; bz /= bl;
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    // Ray dir in local frame (b, c, a):
    const db = bx + by + bz, dc = cx + cy + cz, da = ax + ay + az;
    const k = (r1 - r0) / len;
    const A = db * db + dc * dc - k * k * da * da;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [rx, ry] = ray(px, py);
        const curZ = zbf[py * N + px];
        // Check end spheres
        for (let s = 0; s < 2; s++) {
          const sx = s ? x1 : x0, sy = s ? y1 : y0, sz = s ? z1 : z0, sr = s ? r1 : r0;
          if (sr < 0.05) continue;
          const ox = rx - sx, oy = ry - sy, oz = -sz;
          const B = ox + oy + oz;
          const C = ox * ox + oy * oy + oz * oz - sr * sr;
          const disc = B * B - 3 * C;
          if (disc < 0) continue;
          const t = (-B + Math.sqrt(disc)) / 3;
          if (t <= curZ || t <= zbf[py * N + px]) continue;
          const lx = ox + t, ly = oy + t, lz = oz + t;
          const nx = lx / sr, ny = ly / sr, nz = lz / sr;
          const nd = nx * LX + ny * LY + nz * LZ;
          let c = fn ? fn(s ? len : 0, lx, ly, lz, nx, ny, nz, nd, px, py) : undefined;
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
          put(px, py, t, c, part, nk, 1);
        }
        // Check tapered shaft
        const ox0 = rx - x0, oy0 = ry - y0, oz0 = -z0;
        const ob = ox0 * bx + oy0 * by + oz0 * bz;
        const oc = ox0 * cx + oy0 * cy + oz0 * cz;
        const oa = ox0 * ax + oy0 * ay + oz0 * az;
        const rb = r0 + k * oa;
        const B = ob * db + oc * dc - rb * k * da;
        const C = ob * ob + oc * oc - rb * rb;
        const disc = B * B - A * C;
        if (disc >= 0 && Math.abs(A) > 1e-6) {
          const t = (-B + Math.sqrt(disc)) / A;
          if (t > zbf[py * N + px]) {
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
                put(px, py, t, c, part, nk, 1);
              }
            }
          }
        }
      }
    }
  }
  // Convex/simple polygon extruded or flat quad via 3D triangle rasterization in exact depth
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
    const dth = opt && opt.dith || 0;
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
    const t0 = p0[2] - 0.5 * (p0[0] + p0[1]) + (p0[0] + p0[1]) * 0.5;
    // Note: in our ray P(t) = (ox + t, oy + t, t), at hit point p=(x,y,z), t = z!
    const fz = nx * p0[0] + ny * p0[1] + nz * p0[2];
    const invD = 1 / (nx + ny + nz);
    for (let py = mnY; py <= mxY; py++) {
      for (let px = mnX; px <= mxX; px++) {
        const w1 = ((s1x - px) * (s2y - py) - (s2x - px) * (s1y - py)) * invA;
        const w2 = ((s2x - px) * (s0y - py) - (s0x - px) * (s2y - py)) * invA;
        const w3 = 1 - w1 - w2;
        if (w1 < -0.02 || w2 < -0.02 || w3 < -0.02) continue;
        const [rx, ry] = ray(px, py);
        const t = (fz - nx * rx - ny * ry) * invD;
        if (t <= zbf[py * N + px]) continue;
        const wx = rx + t, wy = ry + t, wz = t;
        let c = fn ? fn(wx, wy, wz, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = shade(ramp, nd, px, py, dth);
        put(px, py, t, c, part, nk, 3);
      }
    }
  }
  function quad(p0, p1, p2, p3, ramp, part, opt) {
    tri(p0, p1, p2, ramp, part, opt);
    tri(p0, p2, p3, ramp, part, opt);
  }
  // Extruded flat polygon (pts in 2D plane + thickness vector) or simple prism helper
  function dot3(x, y, z, c, r = 0, part = 200, nk = 1) {
    const sx = Math.round(CX + (x - y) * S);
    const sy = Math.round(CY + (x + y) * 0.5 * S - z * S);
    const t = z + 0.05;
    if (r <= 0) put(sx, sy, t, c, part, nk, 0);
    else {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) put(sx + dx, sy + dy, t, c, part, nk, 0);
      }
    }
  }
  // Screen-space crisp dot/sparkle (strictly opaque)
  function sdot(px, py, c, r = 0) {
    const xi = Math.round(px), yi = Math.round(py);
    if (r <= 0) {
      if (xi >= 1 && xi < N - 1 && yi >= 1 && yi < N - 1) {
        const i = yi * N + xi;
        col[i] = typeof c === "number" ? c : pMap[c];
        noInk[i] = 1;
        zbf[i] = 1e6;
      }
    } else {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= r) sdot(xi + dx, yi + dy, c, 0);
      }
    }
  }
  function flush(creaseGap = 4.2, useCrease = true) {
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
          let drawC = c;
          if (useCrease && !noInk[i] && pid[i] > 0) {
            const z0 = zbf[i];
            for (let k = 0; k < 4; k++) {
              const nx = x + (k === 0 ? 1 : k === 2 ? -1 : 0);
              const ny = y + (k === 1 ? 1 : k === 3 ? -1 : 0);
              if (nx < 0 || nx >= N || ny < 0 || ny >= N) continue;
              const j = ny * N + nx;
              if (col[j] && pid[j] > 0 && pid[j] !== pid[i] && !noInk[j] && (zbf[j] - z0) > creaseGap) {
                drawC = CREASE;
                break;
              }
            }
          }
          data[i] = pal32[drawC];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    clear();
    const t = frame % 48;

    const a = t * Math.PI / 24;
    const dy = Math.sin(a * 2) * 0.9;
    const rdy = Math.sin(a * 2 - 0.48) * 1.4;
    const grnR = ["V", "N", "U", "L"];
    const whtR = ["S", "A", "C", "W"];
    const tireR = ["K", "D", "B"];

    // 4 chunky tires with rotating silver rims!
    const wPos = [[-13, -10.5], [13, -10.5], [-13, 10.5], [13, 10.5]];
    for (let i = 0; i < 4; i++) {
      const [wx, wy] = wPos[i];
      cap(wx, wy - 2.2, -10.5, wx, wy + 2.2, -10.5, 5.2, 5.2, tireR, 10 + i);
      const ry = wy + (wy > 0 ? 2.4 : -2.4);
      dot3(wx + Math.cos(a * 2) * 2.1, ry, -10.5 + Math.sin(a * 2) * 2.1, "W", 0, 15);
      dot3(wx - Math.cos(a * 2) * 2.1, ry, -10.5 - Math.sin(a * 2) * 2.1, "A", 0, 15);
    }

    // Dark chassis floor deck + green front hood (+X) + green rear body (-X)
    box(0, 0, -7.8 + dy, 18.5, 11.2, 1.8, ["D", "B"], 18);
    box(13.0, 0, -1.8 + dy, 6.2, 10.8, 5.2, grnR, 20, {
      bevel: "L",
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        if (f === 1 && Math.abs(ly) > 5.5 && lz > 0.5 && lz < 3.5) return "Y"; // headlights!
        return shade(grnR, nd, px, py);
      }
    });
    box(-11.8, 0, -2.0 + dy, 7.2, 10.8, 4.8, grnR, 22, {
      bevel: "L",
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        if (f === 2 && Math.abs(ly) > 6 && lz > 0.5) return "R"; // taillights
        return shade(grnR, nd, px, py);
      }
    });
    // White bench seat & dark backrest inside open cab
    box(-5.8, 0, -1.5 + dy, 5.2, 9.8, 2.2, whtR, 25);
    box(-10.2, 0, 4.2 + dy, 1.4, 9.2, 3.8, whtR, 26);
    // Steering column & wheel
    cap(10.0, 3.0, 1.5 + dy, 5.5, 3.0, 7.0 + dy, 0.9, 0.9, ["D", "B"], 28, { noInk: 1 });
    ell(5.2, 3.0, 7.2 + dy, 1.2, 3.0, 3.0, ["K", "D", "B"], 29, { rot: [0, 0.6, 0], noInk: 1 });

    // 4 slender steel roof support pillars
    const pPos = [[-13.5, -9.2], [11.5, -9.2], [-13.5, 9.2], [11.5, 9.2]];
    for (const [px, py] of pPos) {
      cap(px, py, 2.5 + dy, px, py, 16.5 + rdy, 0.85, 0.85, ["B", "S", "A"], 32, { noInk: 1 });
    }
    // Flat white rounded roof bouncing slightly delayed behind chassis!
    box(-1.5, 0, 17.5 + rdy, 16.2, 11.4, 1.6, whtR, 35, { bevel: "W" });

    flush(3.4, true);
    return canvas;
  };
})();
return golfcart_iso;
},
function(){
const spaceshuttle_iso = (() => {
  // スペースシャトル　12fps・48コマ
  const pal = {
    "K": "#161425",
    "D": "#2d253b",
    "B": "#535677",
    "S": "#878eae",
    "A": "#afbfd6",
    "C": "#deedfa",
    "W": "#fffdf4",
    "Q": "#104566",
    "Z": "#177be2",
    "X": "#4ecefd"
  };
  const N = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const NN = N * N;
  const col = new Uint8Array(NN);
  const pid = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const nbf = new Float32Array(NN); // stores packed or simple shade/normal flag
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
  const CREASE = pMap["K"] || INK;
  let S = 1.08, CX = 43, CY = 40;
  // Light vector: top (+Z) brightest, front-left (+Y) mid, front-right (+X) deepest shadow
  const LX = -0.44, LY = 0.34, LZ = 0.83;

  function bayer(x, y) {
    return ((x & 1) * 2 + (y & 1) * 3) % 4;
  }
  function shade(ramp, nd, x, y, dith = 0) {
    const len = ramp.length;
    if (len === 1) return ramp[0];
    let v = (nd + 0.55) / 1.42;
    if (dith) v += (bayer(x, y) - 1.5) * dith;
    const idx = v <= 0 ? 0 : v >= 1 ? len - 1 : Math.floor(v * len);
    return ramp[idx];
  }
  function clear() {
    col.fill(0);
    pid.fill(0);
    zbf.fill(-1e9);
    nbf.fill(0);
    noInk.fill(0);
    data.fill(0);
  }
  function put(x, y, t, c, part, nk = 0, nv = 0) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x;
    if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c];
    if (!ci) return;
    zbf[i] = t;
    col[i] = ci;
    pid[i] = part;
    noInk[i] = nk;
    nbf[i] = nv;
  }
  function projBounds(x0, y0, z0, x1, y1, z1, pad = 2) {
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) {
      const sx = CX + (xs[a] - ys[b]) * S;
      const sy = CY + (xs[a] + ys[b]) * 0.5 * S - zs[c] * S;
      if (sx < mnX) mnX = sx; if (sx > mxX) mxX = sx;
      if (sy < mnY) mnY = sy; if (sy > mxY) mxY = sy;
    }
    return [
      Math.max(1, Math.floor(mnX - pad)),
      Math.min(N - 2, Math.ceil(mxX + pad)),
      Math.max(1, Math.floor(mnY - pad)),
      Math.min(N - 2, Math.ceil(mxY + pad))
    ];
  }
  function makeRot(rx, ry, rz) {
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    // R = Rz * Ry * Rx
    return [
      cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx,
      sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx,
      -sy,     cy * sx,                cy * cx
    ];
  }
  function mulT(m, x, y, z) {
    return [
      m[0] * x + m[3] * y + m[6] * z,
      m[1] * x + m[4] * y + m[7] * z,
      m[2] * x + m[5] * y + m[8] * z
    ];
  }
  function mul(m, x, y, z) {
    return [
      m[0] * x + m[1] * y + m[2] * z,
      m[3] * x + m[4] * y + m[5] * z,
      m[6] * x + m[7] * y + m[8] * z
    ];
  }
  function ray(px, py) {
    const u = (px - CX) / S;
    const v = (py - CY) / S;
    return [v + 0.5 * u, v - 0.5 * u];
  }
  // Axis-aligned or oriented box: half-extents (hx, hy, hz), center (mx, my, mz)
  function box(mx, my, mz, hx, hy, hz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    const rad = R ? Math.hypot(hx, hy, hz) : 0;
    const bb = R ? projBounds(mx - rad, my - rad, mz - rad, mx + rad, my + rad, mz + rad)
                 : projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    const ldx = R ? mCol(R, 0) : 1, ldy = R ? mCol(R, 1) : 1, ldz = R ? mCol(R, 2) : 1;
    function mCol(m, i) { return m[i] + m[3 + i] + m[6 + i]; }
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [rx, ry] = ray(px, py);
        let ox = rx - mx, oy = ry - my, oz = -mz;
        if (R) {
          const lx = R[0] * ox + R[3] * oy + R[6] * oz;
          const ly = R[1] * ox + R[4] * oy + R[7] * oz;
          const lz = R[2] * ox + R[5] * oy + R[8] * oz;
          ox = lx; oy = ly; oz = lz;
        }
        let t0 = -1e9, t1 = 1e9, nx = 0, ny = 0, nz = 0, hitFace = 0;
        // X slab
        if (Math.abs(ldx) < 1e-6) { if (ox < -hx || ox > hx) continue; }
        else {
          let a = (-hx - ox) / ldx, b = (hx - ox) / ldx, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = sn; ny = 0; nz = 0; hitFace = sn > 0 ? 1 : 2; }
          if (t0 > t1) continue;
        }
        // Y slab
        if (Math.abs(ldy) < 1e-6) { if (oy < -hy || oy > hy) continue; }
        else {
          let a = (-hy - oy) / ldy, b = (hy - oy) / ldy, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = sn; nz = 0; hitFace = sn > 0 ? 3 : 4; }
          if (t0 > t1) continue;
        }
        // Z slab
        if (Math.abs(ldz) < 1e-6) { if (oz < -hz || oz > hz) continue; }
        else {
          let a = (-hz - oz) / ldz, b = (hz - oz) / ldz, sn = 1;
          if (a > b) { const w = a; a = b; b = w; sn = -1; }
          if (a > t0) t0 = a;
          if (b < t1) { t1 = b; nx = 0; ny = 0; nz = sn; hitFace = sn > 0 ? 5 : 6; }
          if (t0 > t1) continue;
        }
        const t = t1;
        if (t <= zbf[py * N + px]) continue;
        const lx = ox + ldx * t, ly = oy + ldy * t, lz = oz + ldz * t;
        let gnx = nx, gny = ny, gnz = nz;
        if (R) {
          gnx = R[0] * nx + R[1] * ny + R[2] * nz;
          gny = R[3] * nx + R[4] * ny + R[5] * nz;
          gnz = R[6] * nx + R[7] * ny + R[8] * nz;
        }
        const nd = gnx * LX + gny * LY + gnz * LZ;
        let c;
        if (fn) {
          c = fn(lx, ly, lz, nx, ny, nz, nd, hitFace, px, py);
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
        } else {
          c = shade(ramp, nd, px, py, dth);
          // subtle top-edge crisp iso highlight on pure boxes
          if (opt && opt.bevel && ((hitFace === 5 && (lx > hx - 1.1 || ly > hy - 1.1)) || (hitFace === 1 && lz > hz - 1.0) || (hitFace === 3 && lz > hz - 1.0))) {
            c = opt.bevel;
          }
        }
        put(px, py, t, c, part, nk, hitFace);
      }
    }
  }
  // Ellipsoid (optionally rotated) centered at (mx, my, mz) with radii (rx, ry, rz)
  function ell(mx, my, mz, rx, ry, rz, ramp, part, opt) {
    const R = opt && opt.rot ? makeRot(opt.rot[0], opt.rot[1], opt.rot[2]) : null;
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    const mr = R ? Math.max(rx, ry, rz) : 0;
    const bb = R ? projBounds(mx - mr, my - mr, mz - mr, mx + mr, my + mr, mz + mr)
                 : projBounds(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz);
    const invx = 1 / (rx * rx), invy = 1 / (ry * ry), invz = 1 / (rz * rz);
    const ldx = R ? (R[0] + R[3] + R[6]) : 1;
    const ldy = R ? (R[1] + R[4] + R[7]) : 1;
    const ldz = R ? (R[2] + R[5] + R[8]) : 1;
    const A = ldx * ldx * invx + ldy * ldy * invy + ldz * ldz * invz;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        let ox = sx - mx, oy = sy - my, oz = -mz;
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
        const t = (-B + Math.sqrt(disc)) / A;
        if (t <= zbf[py * N + px]) continue;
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
        put(px, py, t, c, part, nk, 1);
      }
    }
  }
  // Vertical cylinder / frustum / cone from z0 to z1 with radii r0 (bottom) to r1 (top)
  function cyl(mx, my, z0, z1, r0, r1, ramp, part, opt) {
    const h = z1 - z0;
    if (h <= 0.001) return;
    const rm = Math.max(r0, r1);
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    const openTop = opt && opt.openTop;
    const hollow = opt && opt.hollow || 0; // inner radius ratio or absolute thickness
    const bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1);
    const k = (r1 - r0) / h;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        const ox = sx - mx, oy = sy - my;
        // 1. Top cap (z = z1)
        if (!openTop && r1 > 0.01) {
          const tc = z1;
          const cx1 = ox + tc, cy1 = oy + tc;
          const d2 = cx1 * cx1 + cy1 * cy1;
          if (d2 <= r1 * r1 && d2 >= hollow * hollow && tc > zbf[py * N + px]) {
            const nd = LZ;
            let c = fn ? fn(cx1, cy1, h, 0, 0, 1, nd, 5, px, py) : undefined;
            if (c !== null) {
              if (c === undefined) c = shade(ramp, nd, px, py, dth);
              put(px, py, tc, c, part, nk, 5);
            }
          }
        }
        // 2. Curved side: (ox + t)^2 + (oy + t)^2 = (r0 + k*(t - z0))^2
        const rb = r0 - k * z0;
        const A = 2 - k * k;
        const B = ox + oy - rb * k;
        const C = ox * ox + oy * oy - rb * rb;
        const disc = B * B - A * C;
        if (disc >= 0 && Math.abs(A) > 1e-6) {
          const sq = Math.sqrt(disc);
          let ta = (-B + sq) / A, tb = (-B - sq) / A;
          if (tb > ta) { const w = ta; ta = tb; tb = w; }
          const ts = [ta, tb];
          for (let j = 0; j < 2; j++) {
            const t = ts[j];
            if (t < z0 || t > z1 || t <= zbf[py * N + px]) continue;
            if (j === 1 && !openTop && !hollow) continue;
            const lx = ox + t, ly = oy + t, lz = t - z0;
            const rad = r0 + k * lz;
            if (rad < 0) continue;
            let nx = lx, ny = ly, nz = -k * rad;
            const nl = Math.hypot(nx, ny, nz) || 1;
            nx /= nl; ny /= nl; nz /= nl;
            if (j === 1) { nx = -nx; ny = -ny; nz = -nz; }
            const nd = nx * LX + ny * LY + nz * LZ;
            let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, j === 0 ? 1 : 2, px, py) : undefined;
            if (c === null) continue;
            if (c === undefined) c = shade(ramp, nd, px, py, dth);
            put(px, py, t, c, part, nk, j === 0 ? 1 : 2);
          }
        }
      }
    }
  }
  // Capsule (tapered rounded tube) between two 3D points (x0,y0,z0) -> (x1,y1,z1) with radii r0 -> r1
  function cap(x0, y0, z0, x1, y1, z1, r0, r1, ramp, part, opt) {
    const ux = x1 - x0, uy = y1 - y0, uz = z1 - z0;
    const len2 = ux * ux + uy * uy + uz * uz;
    const len = Math.sqrt(len2) || 1e-5;
    const rm = Math.max(r0, r1);
    const bb = projBounds(
      Math.min(x0, x1) - rm, Math.min(y0, y1) - rm, Math.min(z0, z1) - rm,
      Math.max(x0, x1) + rm, Math.max(y0, y1) + rm, Math.max(z0, z1) + rm
    );
    const fn = opt && opt.fn;
    const nk = opt && opt.noInk ? 1 : 0;
    const dth = opt && opt.dith || 0;
    // Fast exact axis-aligned/general cylinder + end spheres via iterative plane-perp?
    // Build orthonormal basis around axis u
    const ax = ux / len, ay = uy / len, az = uz / len;
    const refX = Math.abs(az) < 0.9 ? 0 : 1, refY = 0, refZ = Math.abs(az) < 0.9 ? 1 : 0;
    let bx = ay * refZ - az * refY, by = az * refX - ax * refZ, bz = ax * refY - ay * refX;
    const bl = Math.hypot(bx, by, bz) || 1;
    bx /= bl; by /= bl; bz /= bl;
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    // Ray dir in local frame (b, c, a):
    const db = bx + by + bz, dc = cx + cy + cz, da = ax + ay + az;
    const k = (r1 - r0) / len;
    const A = db * db + dc * dc - k * k * da * da;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [rx, ry] = ray(px, py);
        const curZ = zbf[py * N + px];
        // Check end spheres
        for (let s = 0; s < 2; s++) {
          const sx = s ? x1 : x0, sy = s ? y1 : y0, sz = s ? z1 : z0, sr = s ? r1 : r0;
          if (sr < 0.05) continue;
          const ox = rx - sx, oy = ry - sy, oz = -sz;
          const B = ox + oy + oz;
          const C = ox * ox + oy * oy + oz * oz - sr * sr;
          const disc = B * B - 3 * C;
          if (disc < 0) continue;
          const t = (-B + Math.sqrt(disc)) / 3;
          if (t <= curZ || t <= zbf[py * N + px]) continue;
          const lx = ox + t, ly = oy + t, lz = oz + t;
          const nx = lx / sr, ny = ly / sr, nz = lz / sr;
          const nd = nx * LX + ny * LY + nz * LZ;
          let c = fn ? fn(s ? len : 0, lx, ly, lz, nx, ny, nz, nd, px, py) : undefined;
          if (c === null) continue;
          if (c === undefined) c = shade(ramp, nd, px, py, dth);
          put(px, py, t, c, part, nk, 1);
        }
        // Check tapered shaft
        const ox0 = rx - x0, oy0 = ry - y0, oz0 = -z0;
        const ob = ox0 * bx + oy0 * by + oz0 * bz;
        const oc = ox0 * cx + oy0 * cy + oz0 * cz;
        const oa = ox0 * ax + oy0 * ay + oz0 * az;
        const rb = r0 + k * oa;
        const B = ob * db + oc * dc - rb * k * da;
        const C = ob * ob + oc * oc - rb * rb;
        const disc = B * B - A * C;
        if (disc >= 0 && Math.abs(A) > 1e-6) {
          const t = (-B + Math.sqrt(disc)) / A;
          if (t > zbf[py * N + px]) {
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
                put(px, py, t, c, part, nk, 1);
              }
            }
          }
        }
      }
    }
  }
  // Convex/simple polygon extruded or flat quad via 3D triangle rasterization in exact depth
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
    const dth = opt && opt.dith || 0;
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
    const t0 = p0[2] - 0.5 * (p0[0] + p0[1]) + (p0[0] + p0[1]) * 0.5;
    // Note: in our ray P(t) = (ox + t, oy + t, t), at hit point p=(x,y,z), t = z!
    const fz = nx * p0[0] + ny * p0[1] + nz * p0[2];
    const invD = 1 / (nx + ny + nz);
    for (let py = mnY; py <= mxY; py++) {
      for (let px = mnX; px <= mxX; px++) {
        const w1 = ((s1x - px) * (s2y - py) - (s2x - px) * (s1y - py)) * invA;
        const w2 = ((s2x - px) * (s0y - py) - (s0x - px) * (s2y - py)) * invA;
        const w3 = 1 - w1 - w2;
        if (w1 < -0.02 || w2 < -0.02 || w3 < -0.02) continue;
        const [rx, ry] = ray(px, py);
        const t = (fz - nx * rx - ny * ry) * invD;
        if (t <= zbf[py * N + px]) continue;
        const wx = rx + t, wy = ry + t, wz = t;
        let c = fn ? fn(wx, wy, wz, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = shade(ramp, nd, px, py, dth);
        put(px, py, t, c, part, nk, 3);
      }
    }
  }
  function quad(p0, p1, p2, p3, ramp, part, opt) {
    tri(p0, p1, p2, ramp, part, opt);
    tri(p0, p2, p3, ramp, part, opt);
  }
  // Extruded flat polygon (pts in 2D plane + thickness vector) or simple prism helper
  function dot3(x, y, z, c, r = 0, part = 200, nk = 1) {
    const sx = Math.round(CX + (x - y) * S);
    const sy = Math.round(CY + (x + y) * 0.5 * S - z * S);
    const t = z + 0.05;
    if (r <= 0) put(sx, sy, t, c, part, nk, 0);
    else {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) put(sx + dx, sy + dy, t, c, part, nk, 0);
      }
    }
  }
  // Screen-space crisp dot/sparkle (strictly opaque)
  function sdot(px, py, c, r = 0) {
    const xi = Math.round(px), yi = Math.round(py);
    if (r <= 0) {
      if (xi >= 1 && xi < N - 1 && yi >= 1 && yi < N - 1) {
        const i = yi * N + xi;
        col[i] = typeof c === "number" ? c : pMap[c];
        noInk[i] = 1;
        zbf[i] = 1e6;
      }
    } else {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= r) sdot(xi + dx, yi + dy, c, 0);
      }
    }
  }
  function flush(creaseGap = 4.2, useCrease = true) {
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
          let drawC = c;
          if (useCrease && !noInk[i] && pid[i] > 0) {
            const z0 = zbf[i];
            for (let k = 0; k < 4; k++) {
              const nx = x + (k === 0 ? 1 : k === 2 ? -1 : 0);
              const ny = y + (k === 1 ? 1 : k === 3 ? -1 : 0);
              if (nx < 0 || nx >= N || ny < 0 || ny >= N) continue;
              const j = ny * N + nx;
              if (col[j] && pid[j] > 0 && pid[j] !== pid[i] && !noInk[j] && (zbf[j] - z0) > creaseGap) {
                drawC = CREASE;
                break;
              }
            }
          }
          data[i] = pal32[drawC];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    clear();
    const t = frame % 48;

    const a = t * Math.PI / 24;
    const pitch = -0.34 - Math.sin(a) * 0.08; // tilted nose up-right (+X, +Z)!
    const bob = Math.cos(a) * 1.8;
    const push = Math.sin(a * 6) * 2.2;
    const whtR = ["S", "A", "C", "W"];
    const blkR = ["K", "D", "B"];
    const flameR = ["Q", "Z", "X", "C", "W"];
    const R = makeRot(0, pitch, 0);
    function tf(x, y, z) {
      const p = mul(R, x, y, z);
      return [p[0], p[1], p[2] + bob];
    }

    // Pulsing blue-cyan-white exhaust plume trailing behind (-X)!
    for (const [oy, oz, len] of [[0, 1.8, 17 + push], [-3.2, -1.6, 13 + push * 0.7], [3.2, -1.6, 13 + push * 0.7]]) {
      const p0 = tf(-15.5, oy, oz);
      const p1 = tf(-15.5 - len, oy, oz);
      cap(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], 3.2, 0.7, flameR, 10, { noInk: 1 });
    }

    // Wide delta wings with black thermal leading edge!
    for (const sgn of [-1, 1]) {
      const w0 = tf(10, sgn * 4.5, -2.2);
      const w1 = tf(-14, sgn * 4.5, -2.2);
      const w2 = tf(-13, sgn * 22.0, -2.2);
      const w3 = tf(-6, sgn * 22.0, -2.2);
      quad(w0, w1, w2, w3, whtR, 15 + (sgn > 0 ? 1 : 0), {
        twoSided: true,
        fn: (wx, wy, wz, nx, ny, nz, nd, px, py) => {
          return shade(whtR, nd + 0.1, px, py);
        }
      });
      // Crisp black leading edge tile strip
      cap(w0[0], w0[1], w0[2], w3[0], w3[1], w3[2], 1.2, 1.1, blkR, 18, { noInk: 1 });
    }

    // Main cylindrical white fuselage + black belly & black nose cone!
    const f0 = tf(-14, 0, 0), f1 = tf(16, 0, 0);
    cap(f0[0], f0[1], f0[2], f1[0], f1[1], f1[2], 6.4, 5.2, whtR, 20, {
      fn: (h, wb, wc, wz, nx, ny, nz, nd, px, py) => {
        if (nz < -0.5) return "D"; // black thermal belly
        if (h > 25) return "D"; // black nose cone tip
        if (h > 19.5 && h < 23.0 && nz > 0.25 && Math.abs(ny) < 0.7) return "K"; // cockpit windows!
        return shade(whtR, nd + 0.08, px, py);
      }
    });
    const nose = tf(21.5, 0, -0.6);
    cap(f1[0], f1[1], f1[2], nose[0], nose[1], nose[2], 5.1, 1.8, blkR, 22);

    // Tall swept vertical tail fin at rear (-X, +Z)
    const t0 = tf(-4, 0, 4.5), t1 = tf(-14.5, 0, 4.5), t2 = tf(-17.5, 0, 17.5), t3 = tf(-11.5, 0, 17.5);
    quad(t0, t1, t2, t3, whtR, 25, { twoSided: true });

    // Three dark engine bell nozzles protruding at tail end
    for (const [oy, oz] of [[0, 1.8], [-3.2, -1.6], [3.2, -1.6]]) {
      const e0 = tf(-13.5, oy, oz), e1 = tf(-16.5, oy, oz);
      cap(e0[0], e0[1], e0[2], e1[0], e1[1], e1[2], 2.2, 2.8, ["K", "D", "B"], 28, { noInk: 1 });
    }

    flush(3.4, true);
    return canvas;
  };
})();
return spaceshuttle_iso;
}
]);
