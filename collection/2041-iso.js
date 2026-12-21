window.pixelBatch("2041-iso",[
function(){
const shredder_iso = (() => {
  // シュレッダー　12fps・72コマ
  const pal = {
    "K": "#191827",
    "D": "#222034",
    "B": "#383958",
    "S": "#656783",
    "A": "#acbaca",
    "C": "#dae6f5",
    "W": "#fffcf5",
    "N": "#1a7c42",
    "L": "#aced55",
    "Q": "#1d2940",
    "Z": "#304667"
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
  let S = 0.9, CX = 41, CY = 46;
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
    const navyR = ["K", "D", "B", "S"];
    const topR = ["S", "A", "C", "W"];
    const cut = pulse(t, 4, 40, 48, 49);
    const pDrop = t < 41 ? cut * 16.0 : (t >= 50 ? -(72 - t) * 0.72 : -99);

    // Tall vertical dark-navy shredder cabinet with front vertical viewing slot!
    box(0, 0, -5.0, 14.5, 11.2, 16.5, navyR, 10, {
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        if (f === 3) {
          // Vertical narrow shredded-paper view pane on front (+Y) face!
          if (Math.abs(lx) < 5.6 && lz > -12.5 && lz < 7.5) {
            if (Math.abs(lx) > 4.6 || lz < -11.5 || lz > 6.5) return "D";
            // Falling crisp white shredded paper strips inside pane!
            if (t > 10 && t < 57) {
              const sIdx = Math.floor((lx + 4.5) / 2.2);
              const sy = ((t - 11 + sIdx * 4) % 16) * 1.15;
              const lyStrip = 6.0 - sy;
              if (Math.abs(lz - lyStrip) < 2.8 && ((lx + 4.5) % 2.2) < 1.2) return sIdx % 2 ? "W" : "C";
            }
            return (lx + lz * 0.4 > 1.5) ? "Z" : "Q";
          }
          // Subtle side bevel shadow
          if (Math.abs(lx) > 12.8) return "D";
        }
        return shade(navyR, nd, px, py);
      }
    });

    // Brushed silver upper shredder head bezel + dark paper feed slot!
    box(0, 0, 11.8, 15.0, 11.6, 2.8, topR, 15, {
      bevel: "W",
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        if (f === 5) {
          if (Math.abs(lx) < 10.6 && Math.abs(ly) < 1.6) return "K"; // dark slot!
          return "C";
        }
        if (f === 3 && Math.abs(lx - 9.0) < 2.0 && Math.abs(lz) < 1.1) {
          return (t >= 5 && t < 48) ? "L" : "N";
        }
        return shade(topR, nd, px, py);
      }
    });

    // Blank white sheet of paper descending smoothly into slot!
    if (pDrop > -18 && pDrop < 17) {
      const zBot = Math.max(13.6, 24.5 - pDrop);
      const zTop = 30.5 - Math.max(0, pDrop) * 0.85;
      if (zTop > 14.0) {
        const z0 = Math.max(13.5, zTop - 16.0);
        box(0, -0.2, (z0 + zTop) * 0.5, 8.8, 0.55, (zTop - z0) * 0.5, ["A", "C", "W"], 20, { noInk: 1 });
      }
    }

    flush(3.4, true);
    return canvas;
  };
})();
return shredder_iso;
},
function(){
const cashregister_iso = (() => {
  // レジスター　12fps・60コマ
  const pal = {
    "K": "#1d192b",
    "D": "#403047",
    "B": "#565576",
    "S": "#7a85a2",
    "A": "#abbcce",
    "C": "#dce5ec",
    "W": "#fffefa",
    "R": "#f53a49",
    "P": "#ff837f",
    "G": "#ffbd32",
    "V": "#10423a",
    "N": "#227747",
    "U": "#43b877",
    "L": "#99f575"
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
  let S = 0.9, CX = 40, CY = 46;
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
    const press = pulse(t, 4, 7, 10, 13);
    const slide = pulse(t, 11, 25, 39, 52) * 10.5;
    const lit = t > 8 && t < 50;
    const whtR = ["B", "S", "A", "C", "W"];
    const drwR = ["D", "B", "S", "A", "C"];

    // Sliding cash drawer box with recessed bill/coin dividers!
    box(0, 1.5 + slide, -11.5, 16.5, 14.5, 3.8, drwR, 10, {
      bevel: "W",
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        if (f === 5 && slide > 1.2) {
          if (Math.abs(lx) > 14.8 || Math.abs(ly) > 12.8) return "A";
          if (Math.abs((lx + 15) % 6.0) < 0.8 || Math.abs(ly) < 0.8) return "B";
          return "D"; // dark empty compartments
        }
        if (f === 3) {
          if (Math.abs(lx) < 5.0 && Math.abs(lz) < 1.2) return "S"; // drawer latch/handle
          return "C";
        }
        return shade(drwR, nd, px, py);
      }
    });

    // Main white upper register housing sitting on top of drawer
    box(0, -1.0, -3.2, 16.2, 13.0, 4.6, whtR, 15, { bevel: "W" });

    // Sloped colorful keypad panel with crisp dark keybed bezel
    box(0, 3.2, 3.2, 15.0, 7.6, 2.2, whtR, 20, {
      rot: [0.42, 0, 0],
      bevel: "W",
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        if (f === 5 && Math.abs(lx) < 12.8 && Math.abs(ly) < 5.8) {
          const col = Math.floor((lx + 12.8) / 4.2);
          const row = Math.floor((ly + 5.8) / 3.0);
          const cx0 = (lx + 12.8) % 4.2, cy0 = (ly + 5.8) % 3.0;
          if (cx0 > 3.2 || cy0 > 2.1) return "D";
          if (col === 5 && row === 3) return press > 0.5 ? "P" : "R";
          if (col === 4) return "U";
          if (col === 3) return "G";
          return "C";
        }
        return shade(whtR, nd, px, py);
      }
    });

    // Tall rear price display unit with black-framed bright green LCD screen!
    box(5.5, -9.5, 9.5, 8.8, 3.4, 7.2, whtR, 25, {
      bevel: "W",
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        if (f === 3 && Math.abs(lx) < 7.2 && Math.abs(lz - 1.5) < 4.2) {
          if (Math.abs(lx) > 6.2 || Math.abs(lz - 1.5) > 3.2) return "K";
          return lit ? (lz > 1.8 ? "L" : "U") : "V";
        }
        return shade(whtR, nd, px, py);
      }
    });
    // Left paper receipt roll cover bump
    box(-8.5, -8.5, 6.2, 4.8, 4.6, 5.2, whtR, 26, { bevel: "W" });

    flush(3.4, true);
    return canvas;
  };
})();
return cashregister_iso;
},
function(){
const tripod_iso = (() => {
  // 三脚　12fps・72コマ
  const pal = {
    "K": "#271821",
    "D": "#242039",
    "B": "#43405a",
    "S": "#788199",
    "A": "#afb9cc",
    "C": "#dfefff",
    "W": "#fffcf5",
    "R": "#f53a49",
    "O": "#cf722e"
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
  let S = 0.96, CX = 40, CY = 44;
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
    const up = pulse(t, 7, 25, 46, 60) * 6.5;
    const tiltA = -pulse(t, 18, 33, 42, 55) * 0.25;
    const silR = ["B", "S", "A", "C", "W"];
    const blkR = ["K", "D", "B", "S"];

    // 3 telescoping segmented legs splayed symmetrically (120° apart) resting on ground z = -19!
    for (let i = 0; i < 3; i++) {
      const a = i * (Math.PI * 2 / 3) + 0.55;
      const fx = Math.cos(a) * 19.5, fy = Math.sin(a) * 19.5;
      const j1x = Math.cos(a) * 7.2, j1y = Math.sin(a) * 7.2;
      const j2x = Math.cos(a) * 13.5, j2y = Math.sin(a) * 13.5;
      // Upper tube, middle clamp joint, lower silver tube, rubber foot
      cap(Math.cos(a) * 2.5, Math.sin(a) * 2.5, 4.5, j1x, j1y, -3.5, 2.0, 1.8, silR, 10 + i);
      cap(j1x, j1y, -3.5, j2x, j2y, -11.5, 1.7, 1.5, silR, 10 + i, {
        fn: (h, wb, wc, wz, nx, ny, nz, nd, x, y) => (h < 2.2 ? (i === 0 ? "R" : "D") : shade(silR, nd, x, y))
      });
      cap(j2x, j2y, -11.5, fx, fy, -19.5, 1.35, 1.1, silR, 10 + i);
      ell(fx, fy, -20.0, 1.8, 1.8, 1.4, blkR, 14 + i, { noInk: 1 });
      // Center locking leg collar at hub
      cap(0, 0, -2.5, j1x, j1y, -3.5, 0.75, 0.75, blkR, 18, { noInk: 1 });
    }
    // Red-accented tripod collar hub
    cyl(0, 0, 2.2, 6.8, 5.2, 4.6, blkR, 20, {
      fn: (lx, ly, lz, nx, ny, nz, nd, s, x, y) => (lz > 1.8 && lz < 3.2) ? "R" : shade(blkR, nd, x, y)
    });

    // Extending telescoping silver center column rising up!
    cyl(0, 0, 6.2, 13.5 + up, 1.7, 1.7, silR, 24);

    // Tilting black pan-tilt camera head + protruding handle bar!
    const hz = 16.5 + up;
    box(0, 0, hz, 4.8, 4.2, 3.2, blkR, 28, { rot: [0, tiltA, 0], bevel: "S" });
    // Quick-release plate on top
    box(0, 0, hz + 3.6, 5.6, 4.6, 0.8, ["D", "B", "A"], 29, { rot: [0, tiltA, 0], noInk: 1 });
    // Pan handle lever angling out toward +X/-Z
    const hx = 14.5 * Math.cos(tiltA), hdz = 14.5 * Math.sin(tiltA) - 3.2;
    cap(2.0, 0, hz, hx, 0, hz + hdz, 1.4, 1.6, blkR, 30, { noInk: 1 });

    flush(3.5, true);
    return canvas;
  };
})();
return tripod_iso;
},
function(){
const cameralens_iso = (() => {
  // カメラレンズ　12fps・60コマ
  const pal = {
    "K": "#141329",
    "D": "#272337",
    "B": "#444963",
    "S": "#747e98",
    "A": "#afc3e2",
    "C": "#dfefff",
    "W": "#fffcf5",
    "R": "#f53a49",
    "P": "#ff837f",
    "Q": "#132649",
    "Z": "#0b677a",
    "X": "#19c7ba",
    "a": "#121f50",
    "b": "#143896"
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
  let S = 0.96, CX = 40, CY = 40;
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
    const zoom = pulse(t, 6, 23, 36, 53) * 6.5;
    const iris = pulse(t, 15, 25, 30, 42);
    const blkR = ["K", "D", "B", "S", "A"];

    // Main ribbed matte-black lens barrel pointing front-right (+X) with iconic red ring!
    cap(-17.5, 0, 0, 5.5, 0, 0, 13.8, 15.6, blkR, 10, {
      fn: (h, wb, wc, wz, nx, ny, nz, nd, px, py) => {
        // Silver rear camera mount ring at -X
        if (h < 2.2) return shade(["B", "S", "A", "C"], nd, px, py);
        // Fine grooved rubber focus/zoom grip ring!
        if (h > 5.0 && h < 13.5) {
          return Math.abs(Math.sin(Math.atan2(wc, wb) * 14.0)) > 0.65 ? "K" : shade(["D", "B", "S"], nd, px, py);
        }
        // Iconic pro camera red band!
        if (h > 17.5 && h < 20.2) return nd > 0.3 ? "P" : "R";
        return shade(blkR, nd, px, py);
      }
    });

    // Extending telescoping inner lens barrel & front glass hood!
    const fx = 5.5 + zoom;
    cap(4.0, 0, 0, fx, 0, 0, 14.2, 14.2, blkR, 15);
    // Shimmering cyan-blue coated multi-element curved front glass!
    cap(fx - 0.6, 0, 0, fx + 1.0, 0, 0, 12.2, 11.4, ["Q", "a", "b", "Z", "X"], 20, {
      fn: (h, wb, wc, wz, nx, ny, nz, nd, px, py) => {
        const r = Math.hypot(wb, wc);
        // Dark shrinking/expanding iris aperture pupil right at center!
        const apR = 6.2 - iris * 3.6;
        if (r < apR) return "K";
        if (r < apR + 1.2) return "a";
        // Diagonal glossy cyan/white glass reflection arcs
        if (Math.hypot(wb + 3.2, wc - 4.2) < 3.4) return r < 7.0 ? "W" : "C";
        if (wb < -1 && wc > 0) return "X";
        if (wb > 2 && wc < -2) return "Z";
        return (r < 9.5) ? "b" : "Q";
      }
    });

    flush(3.4, true);
    return canvas;
  };
})();
return cameralens_iso;
},
function(){
const pentablet_iso = (() => {
  // ペンタブレット　12fps・60コマ
  const pal = {
    "K": "#181629",
    "D": "#29293f",
    "B": "#44475e",
    "S": "#6c738d",
    "A": "#9da9c5",
    "W": "#fffcf5",
    "Q": "#104566",
    "X": "#24ccb8",
    "c": "#198fe5",
    "n": "#bffbff"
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
  let S = 0.8, CX = 41, CY = 40;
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
    const dial = pulse(t, 3, 26, 39, 56) * 4.0 - 1.8;
    const active = t > 10 && t < 51;
    const keyIdx = active ? Math.floor((t - 11) / 10) : -1;
    const navyR = ["K", "D", "B", "S"];

    // Thin sleek dark-navy rounded drawing tablet slab!
    box(0, 0, -2.0, 24.5, 16.5, 1.8, navyR, 10, {
      bevel: "S",
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        if (f === 5) {
          // Corner rounding trim
          if (Math.abs(lx) > 22.5 && Math.abs(ly) > 14.5) return null;
          // Wide grey active drawing surface on right side with 4 crisp white corner marks!
          if (lx > -11.5 && lx < 21.0 && Math.abs(ly) < 13.0) {
            const x0 = Math.abs(lx - (-11.5)), x1 = Math.abs(lx - 21.0);
            const y0 = Math.abs(ly - (-13.0)), y1 = Math.abs(ly - 13.0);
            if (lx > -10.5 && lx < 20.0 && Math.abs(ly) < 12.0) {
              const cxM = (Math.abs(lx + 8.5) < 2.2 || Math.abs(lx - 18.0) < 2.2) && (Math.abs(ly + 9.5) < 0.8 || Math.abs(ly - 9.5) < 0.8);
              const cyM = (Math.abs(ly + 9.5) < 2.2 || Math.abs(ly - 9.5) < 2.2) && (Math.abs(lx + 8.5) < 0.8 || Math.abs(lx - 18.0) < 0.8);
              if (cxM || cyM) return "W";
              return "S";
            }
            return "B";
          }
          // Glowing cyan status bar along bottom edge
          if (lx > 1.0 && lx < 8.5 && ly > 13.8 && ly < 15.6) return active ? "n" : "Q";
          // Left ExpressKeys bezel strip (4 keys: top 2, bottom 2)
          if (lx > -21.5 && lx < -14.0) {
            const kYs = [-11.0, -7.2, 7.2, 11.0];
            for (let i = 0; i < 4; i++) {
              if (Math.abs(ly - kYs[i]) < 1.35) {
                return i === keyIdx ? "X" : "B";
              }
            }
            // Circular rotary touch wheel centered on left bezel!
            const dr = Math.hypot(lx + 17.8, ly);
            if (dr < 5.0 && dr > 2.6) {
              const ax = -17.8 + Math.sin(dial) * 3.8, ay = -Math.cos(dial) * 3.8;
              if (Math.hypot(lx - ax, ly - ay) < 1.2) return "n";
              return "A";
            }
            if (dr <= 2.6) return "D";
          }
          return "D";
        }
        return shade(navyR, nd, px, py);
      }
    });

    flush(3.4, true);
    return canvas;
  };
})();
return pentablet_iso;
},
function(){
const robotvacuum_iso = (() => {
  // ロボット掃除機　12fps・48コマ
  const pal = {
    "K": "#151629",
    "D": "#25233b",
    "B": "#363951",
    "S": "#8990aa",
    "A": "#a9b8d5",
    "C": "#d3e4f2",
    "W": "#fcfffe",
    "R": "#f53a49",
    "P": "#ff837f",
    "Z": "#108398",
    "X": "#24ccb8"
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
  let S = 0.94, CX = 40, CY = 40;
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
    const go = Math.sin(a) * 2.2;
    const turn = Math.sin(a + 0.46) * 1.4;
    const whtR = ["S", "A", "C", "W"];
    const blkR = ["K", "D", "B", "S"];

    // Spinning 3-spoke side sweeping brush protruding under front-right edge (+X, +Y)!
    const bx = 13.5 + go, by = 11.5 + turn;
    for (let k = 0; k < 3; k++) {
      const ba = a * 2 + k * (Math.PI * 2 / 3);
      cap(bx, by, -5.2, bx + Math.cos(ba) * 10.5, by + Math.sin(ba) * 10.5, -5.2, 0.9, 0.6, ["D", "B", "S", "A"], 10, { noInk: 1 });
    }

    // Round low white vacuum body with matte black front bumper arc!
    cyl(go, turn * 0.4, -5.0, 2.0, 19.5, 19.5, whtR, 15, {
      fn: (lx, ly, lz, nx, ny, nz, nd, s, px, py) => {
        if (s === 5) {
          if (Math.hypot(lx, ly) > 16.5 && lx > 4) return "D"; // black top bumper rim
          if (Math.hypot(lx, ly) > 17.5) return "C";
          // Recessed seam ring across white deck
          if (Math.abs(lx + 4.5) < 0.7) return "S";
          return "W";
        }
        // Black front bumper band facing +X
        if (lx > 4.0) return shade(blkR, nd, px, py);
        return shade(whtR, nd, px, py);
      }
    });

    // Cute raised LiDAR sensor turret cap with red button highlight!
    cyl(-3.5 + go, turn * 0.4, 2.0, 5.8, 6.8, 6.6, whtR, 20, {
      fn: (lx, ly, lz, nx, ny, nz, nd, s, px, py) => {
        if (s === 5) return "W";
        if (lz < 2.2) return "B"; // dark spinning laser slit
        return shade(whtR, nd, px, py);
      }
    });
    dot3(6.5 + go, turn * 0.4, 2.4, (t % 12 < 8) ? "X" : "Z", 1, 25);
    dot3(2.8 + go, 0.2 + turn * 0.4, 6.2, "R", 0, 26);
    dot3(1.8 + go, -1.2 + turn * 0.4, 6.2, "P", 0, 26);

    flush(3.4, true);
    return canvas;
  };
})();
return robotvacuum_iso;
},
function(){
const airpurifier_iso = (() => {
  // 空気清浄機　12fps・84コマ
  const pal = {
    "K": "#1d1b2e",
    "D": "#24243a",
    "B": "#48506d",
    "S": "#7c8ba6",
    "A": "#a9b8ce",
    "C": "#dce9f4",
    "W": "#fdfcf7",
    "O": "#cf722e",
    "T": "#ef9945",
    "U": "#45b547",
    "L": "#aced55"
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
  let S = 0.9, CX = 41, CY = 42;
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
    const t = frame % 84;

    function pulse(t, a, b, c, d) {
      return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
    }
    const run = pulse(t, 7, 21, 61, 75);
    const whtR = ["B", "S", "A", "C", "W"];

    // Dark recessed plinth base foot
    box(0, 0, -21.0, 12.2, 8.8, 1.8, ["K", "D", "B"], 10);

    // Tall sleek white rectangular air purifier tower!
    box(0, 0, 0, 13.0, 9.6, 19.6, whtR, 15, {
      bevel: "W",
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        if (f === 5) {
          // Dark recessed top air exhaust duct cavity
          if (Math.abs(lx) < 10.2 && Math.abs(ly) < 5.6) return "D";
          return "W";
        }
        if (f === 3) {
          // Front air quality status indicator bar transitioning orange -> bright green!
          if (Math.abs(lx) < 5.2 && lz > 7.8 && lz < 10.4) {
            if (Math.abs(lx) > 4.4 || lz < 8.4 || lz > 9.8) return "D";
            if (run > 0.6) {
              const frac = (t - 18) / 27;
              return (lx + 4.4) / 8.8 < frac ? (lz > 9.1 ? "L" : "U") : "T";
            }
            return lz > 9.1 ? "T" : "O";
          }
          // Lower dense intake grille perforations!
          if (Math.abs(lx) < 9.5 && lz > -15.5 && lz < 2.0) {
            const gx = Math.abs((lx + 20) % 2.4 - 1.2) < 0.6;
            const gz = Math.abs((lz + 20) % 2.4 - 1.2) < 0.6;
            if (gx && gz) return "B";
            return "C";
          }
          return "W";
        }
        return shade(whtR, nd, px, py);
      }
    });

    // Hinged white louver flap opening smoothly above top exhaust vent!
    const lAng = 0.05 + run * 0.95;
    box(0, -4.6 + Math.sin(lAng) * 1.2, 20.4 + Math.sin(lAng) * 3.8, 10.0, 4.4, 0.7, whtR, 20, {
      rot: [-lAng, 0, 0],
      bevel: "W"
    });

    flush(3.4, true);
    return canvas;
  };
})();
return airpurifier_iso;
},
function(){
const pressurecooker_iso = (() => {
  // 圧力鍋　12fps・48コマ
  const pal = {
    "K": "#1f1a2b",
    "D": "#262335",
    "B": "#464460",
    "S": "#707e98",
    "A": "#a0b9d2",
    "C": "#dfefff",
    "W": "#ffffff",
    "M": "#7e1933",
    "R": "#f53a49",
    "P": "#ff837f",
    "m": "#788eb1",
    "p": "#b9dafa"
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
  let S = 0.94, CX = 36, CY = 46;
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
    const p = pulse(t, 5, 13, 29, 40);
    const silR = ["B", "S", "A", "C", "W"];
    const blkR = ["K", "D", "B"];

    // Heavy brushed stainless cylindrical pressure cooker pot!
    cyl(0, 0, -14.0, 4.5, 14.8, 15.2, silR, 10, {
      fn: (lx, ly, lz, nx, ny, nz, nd, s, px, py) => {
        if (nx < -0.5 && ny > 0.2 && lx < -7) return "W"; // sharp metallic reflection streak
        if (nx < -0.25 && ny > 0.5 && lx < -1) return "C";
        return shade(silR, nd, px, py);
      }
    });
    // Dark thick rubber sealing gasket collar & domed stainless lid!
    cyl(0, 0, 4.2, 6.2, 16.0, 16.0, blkR, 12, { noInk: 1 });
    cyl(0, 0, 6.2, 9.2, 15.6, 13.8, silR, 14);
    // Small dark front helper handle (-X)
    box(-17.8, 0, 3.8, 3.2, 4.6, 1.8, blkR, 16);
    // Long sturdy black locking handle extending right (+X) with red slide lock switch!
    box(21.5, 0, 5.2, 9.6, 2.8, 2.2, blkR, 18, { bevel: "B" });
    box(16.8, 0, 7.6, 3.2, 2.0, 1.1, ["M", "R", "P"], 19, { noInk: 1 });

    // Small rocking silver pressure weight valve on lid!
    const rock = Math.sin(t * Math.PI / 3) * p * 0.25;
    cap(-1.5, 0, 9.2, -1.5 + Math.sin(rock) * 5.0, 0, 14.5 + p * 1.5, 2.4, 3.0, ["D", "B", "S", "A", "W"], 22, { noInk: 1 });

    // Crisp STRICTLY OPAQUE pale blue-white steam puffs bursting upward!
    const steamR = ["m", "p", "C", "W"];
    for (const start of [8, 17, 25]) {
      const k = t - start;
      const s = pulse(k, -1, 6, 8, 15);
      if (s > 0.15) {
        const sx = -2.0 - k * 0.7;
        const sz = 16.5 + k * 1.45;
        ell(sx, 0, sz, 4.2 * s, 3.8 * s, 3.8 * s, steamR, 30, { noInk: 1 });
        ell(sx - 2.6 * s, 1.2 * s, sz + 1.8 * s, 3.0 * s, 2.6 * s, 2.6 * s, steamR, 31, { noInk: 1 });
      }
    }

    flush(3.4, true);
    return canvas;
  };
})();
return pressurecooker_iso;
},
function(){
const ceilingfan_iso = (() => {
  // シーリングファン　12fps・72コマ
  const pal = {
    "K": "#271821",
    "H": "#743620",
    "J": "#914023",
    "O": "#b65a29",
    "T": "#de8a38",
    "G": "#ffb338",
    "Y": "#ffe497",
    "I": "#f9bd67"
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
  let S = 0.74, CX = 41, CY = 40;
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

    const a = t * Math.PI / 36 + 0.52 - 0.32 * Math.sin(t * Math.PI / 36);
    const brassR = ["H", "J", "O", "G", "Y"];
    const woodR = ["H", "J", "O", "T", "I"];

    // 4 sculpted horizontal wooden paddle blades rotating around vertical Z axis!
    // Viewed obliquely from slightly below/above iso so underside/hub shine clearly:
    for (let k = 0; k < 4; k++) {
      const ang = a + k * (Math.PI / 2);
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const p0 = [ca * 6.5 - sa * -2.2, sa * 6.5 + ca * -2.2, -3.5];
      const p1 = [ca * 6.5 - sa * 2.2, sa * 6.5 + ca * 2.2, -3.5];
      const p2 = [ca * 28.5 - sa * 5.2, sa * 28.5 + ca * 5.2, -3.5];
      const p3 = [ca * 28.5 - sa * -5.2, sa * 28.5 + ca * -5.2, -3.5];
      // Blade bracket + paddle top/bottom planes
      cap(ca * 5.5, sa * 5.5, -2.5, ca * 11.5, sa * 11.5, -3.5, 1.4, 1.2, brassR, 12, { noInk: 1 });
      quad(p0, p1, p2, p3, woodR, 15 + k, {
        twoSided: true,
        fn: (wx, wy, wz, nx, ny, nz, nd, x, y) => {
          const r = Math.hypot(wx, wy);
          return r > 24 ? "T" : (Math.sin(r * 0.65) > 0.3 ? "O" : "J");
        }
      });
      quad([p0[0], p0[1], -5.0], [p1[0], p1[1], -5.0], [p2[0], p2[1], -5.0], [p3[0], p3[1], -5.0], ["H", "J", "O"], 15 + k, { twoSided: true });
      cap(p3[0], p3[1], -4.2, p2[0], p2[1], -4.2, 1.0, 1.0, woodR, 19, { noInk: 1 });
    }

    // Gleaming central brass cylindrical motor housing with rotating specular glint!
    cyl(0, 0, -9.5, -0.5, 9.5, 9.2, brassR, 25, {
      fn: (lx, ly, lz, nx, ny, nz, nd, s, px, py) => {
        if (s === 5) return "H";
        const shine = Math.sin(Math.atan2(ly, lx) - a * 2);
        if (shine > 0.85) return "Y";
        return shade(brassR, nd, px, py);
      }
    });
    // Bottom finial cap knob visible beneath motor housing (under-angle cue!)
    ell(0, 0, -10.5, 3.6, 3.6, 2.2, ["H", "O", "G", "Y"], 26, { noInk: 1 });

    // Short vertical brass ceiling downrod rising behind/above hub
    cap(0, 0, 0.0, 0, 0, 14.5, 2.0, 2.0, brassR, 28, { noInk: 1 });
    // Upper canopy collar cone at very top of rod
    cyl(0, 0, 12.5, 16.5, 5.5, 8.2, brassR, 30);

    flush(3.4, true);
    return canvas;
  };
})();
return ceilingfan_iso;
},
function(){
const hairclipper_iso = (() => {
  // バリカン　12fps・36コマ
  const pal = {
    "K": "#191623",
    "D": "#272636",
    "B": "#484660",
    "S": "#778496",
    "A": "#afbed4",
    "C": "#dfefff",
    "W": "#fffcf5",
    "Q": "#122756",
    "Z": "#2452ad",
    "X": "#3799eb"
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
  let S = 1.24, CX = 38, CY = 42;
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
    const t = frame % 36;

    function pulse(t, a, b, c, d) {
      return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
    }
    const active = pulse(t, 3, 8, 24, 29);
    const vib = (active > 0.75) ? (t % 2 === 0 ? 1.4 : -1.4) : 0;
    const blueR = ["Q", "Z", "X", "C"];
    const blkR = ["K", "D", "B", "S"];
    const silR = ["B", "S", "A", "C", "W"];
    const R = makeRot(0, -0.78, 0.14);
    function tf(x, y, z) { return mul(R, x, y, z); }

    // Sculpted ergonomic blue-and-black electric hair clipper body!
    box(0, 0, 0, 15.5, 6.8, 5.4, blueR, 10, {
      rot: [0, -0.78, 0.14],
      bevel: "C",
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        if (lx > 9.8 || (f === 5 && lx < -9.2) || (f === 3 && lx < -9.2)) return shade(blkR, nd, px, py);
        if (f === 3 && lz < -1.8) return shade(blkR, nd, px, py);
        if (f === 5 && Math.abs(ly) > 4.6) return "D";
        if (f === 5 && ly < -1.0 && lx > -4 && lx < 8) return "X";
        if (f === 3 && lx > -3 && lx < 6 && lz > 0.5) return "X";
        return shade(blueR, nd, px, py);
      }
    });

    // Sliding silver thumb power switch on top face!
    const sw = tf(-2.5 + active * 5.0, 0, 5.8);
    box(sw[0], sw[1], sw[2], 3.2, 2.3, 1.5, silR, 15, { rot: [0, -0.78, 0.14], bevel: "W" });

    // Broad gleaming silver comb-style fixed base blade at upper-right (+X, +Z)!
    const bl = tf(18.0, 0, 0.8);
    box(bl[0], bl[1], bl[2], 4.2, 9.6, 1.4, silR, 20, {
      rot: [0, -0.78, 0.14],
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        if (lx > 0.8) return (Math.abs((ly + 12) % 2.1 - 1.05) < 0.58) ? "W" : null;
        return shade(silR, nd, px, py);
      }
    });

    // Rapidly reciprocating upper silver cutting blade teeth!
    const ub = tf(17.0, vib, 2.8);
    box(ub[0], ub[1], ub[2], 2.9, 8.6, 1.1, ["S", "A", "C", "W"], 22, {
      rot: [0, -0.78, 0.14],
      noInk: 1,
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        if (lx > 0.4) return (Math.abs((ly + 12) % 2.1 - 1.05) < 0.52) ? "C" : null;
        return shade(["S", "A", "C", "W"], nd, px, py);
      }
    });

    flush(3.4, true);
    return canvas;
  };
})();
return hairclipper_iso;
}
]);
