window.pixelBatch("2001-iso",[
function(){
const giraffe_plain_iso = (() => {
  // キリン　12fps・60コマ
  const pal = {
    "K": "#271821",
    "W": "#fffcf5",
    "H": "#713027",
    "J": "#aa5023",
    "O": "#e18425",
    "T": "#ef9945",
    "G": "#ffbd39",
    "Y": "#fff38b",
    "I": "#ffe4a5",
    "F": "#fff1ca"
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
  let S = 1, CX = 40, CY = 52;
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

    const sway = Math.sin(t * Math.PI / 30);
    const f1 = Math.max(0, Math.min(1, (t - 14) / 8, (32 - t) / 8));
    const blink = t >= 36 && t < 39;
    const coatR = ["H", "J", "O", "T", "G", "Y"];
    const spotR = ["H", "H", "J", "J", "O"];
    const paleR = ["T", "I", "F", "W"];
    const hoofR = ["K", "H", "J"];
    const headZ = 34 + sway * 1.1;

    function giraffePat(x, y, z, nd, px, py) {
      const s = Math.sin(x * 0.62 + z * 0.54) * Math.cos(y * 0.72 - z * 0.42) + Math.sin(x * 0.35 - y * 0.65) * 0.35;
      if (s > 0.50) return shade(spotR, nd, px, py);
      return shade(coatR, nd, px, py);
    }

    // Four slender legs (far right -Y side first)
    const legPos = [[-9, -4.5], [8, -4.5], [-9, 4.5], [8, 4.5]];
    for (let i = 0; i < 4; i++) {
      const [lx, ly] = legPos[i];
      const pidBase = 10 + i;
      cap(lx, ly, -15, lx, ly, -12, 2.3, 2.0, hoofR, pidBase);
      cap(lx, ly, -12, lx, ly, 3, 1.8, 2.5, ["J", "O", "T", "G"], pidBase, {
        fn: (_, wx, wy, wz, nx, ny, nz, nd, px, py) => {
          const z = wz;
          return (Math.sin(z * 0.9 + i * 2.1) > 0.65) ? shade(spotR, nd, px, py) : shade(coatR, nd, px, py);
        }
      });
    }

    // Swinging tufted tail behind (-X)
    const tailSwing = sway * 3.4 + 0.8;
    cap(-13, 0, 9, -18, tailSwing * 0.5, 2, 1.3, 1.0, coatR, 20, { noInk: 1 });
    cap(-18, tailSwing * 0.5, 2, -21, tailSwing, -5, 1.0, 0.9, coatR, 20, { noInk: 1 });
    ell(-21.5, tailSwing, -6.5, 2.2, 2.2, 3.2, ["K", "H", "H", "J"], 21);

    // Isometric plump torso (runs along X: rear -X, chest +X)
    ell(-1, 0, 6.5, 13.5, 7.6, 7.2, coatR, 30, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (lz < -3.6 && Math.abs(ly) < 4.5) return shade(["O", "T", "I", "F"], nd, px, py);
        return giraffePat(lx, ly, lz + 6, nd, px, py);
      }
    });
    // Rounded haunch and chest shoulder mass
    ell(-8.5, 0, 7.8, 6.2, 6.8, 6.5, coatR, 30, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => giraffePat(lx - 8, ly, lz + 8, nd, px, py)
    });
    ell(7.5, 0, 8.8, 6.0, 6.4, 6.8, coatR, 30, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => giraffePat(lx + 8, ly, lz + 9, nd, px, py)
    });

    // Long neck rising from front shoulder (+X, slightly tilted forward)
    cap(9, 0, 10, 16, 0, headZ - 3, 5.2, 3.2, coatR, 40, {
      fn: (h, wb, wc, wz, nx, ny, nz, nd, px, py) => {
        if (nx < -0.55) return shade(["K", "H", "H", "J"], nd, px, py); // dark mane back ridge
        return giraffePat(wb + h * 0.4, wc, h * 0.9, nd, px, py);
      }
    });
    // Short spiky dark mane tufts along rear of neck
    for (let i = 0; i < 6; i++) {
      const q = i / 5;
      const mx = 7.4 + q * 7.2;
      const mz = 14 + q * (headZ - 17);
      cap(mx, 0, mz, mx - 2.6, 0, mz + 1.0, 1.3, 0.5, ["K", "H", "J"], 41, { noInk: 1 });
    }

    // Head (faces +X down-right)
    const hx = 17.5, hz = headZ;
    ell(hx, 0, hz, 5.2, 4.3, 4.2, coatR, 50, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (lx > 1.8 && lz < 1.2) return shade(paleR, nd, px, py);
        if (lz > 2.2 && lx < 1.0) return shade(["O", "T", "G", "Y"], nd, px, py);
        if (lx < -1.0 && lz > 0.0 && Math.abs(ly) > 2.0) return shade(spotR, nd, px, py);
        return shade(coatR, nd, px, py);
      }
    });
    // Cute tapered muzzle extending +X
    cap(hx + 2.5, 0, hz - 1.2, hx + 8.5, 0, hz - 2.1, 3.0, 2.2, paleR, 51);
    // Nostrils & mouth line on tip
    dot3(hx + 9.5, 1.1, hz - 1.6, "H", 0, 52);
    dot3(hx + 9.5, -1.0, hz - 1.5, "H", 0, 52);
    dot3(hx + 8.8, 0.2, hz - 3.3, "H", 0, 52);

    // Two ossicones (horns) on crown
    for (const sgn of [-1, 1]) {
      cap(hx - 1.2, sgn * 1.9, hz + 3.2, hx - 1.6, sgn * 2.2, hz + 8.2, 0.9, 0.75, coatR, 53, { noInk: 1 });
      ell(hx - 1.7, sgn * 2.25, hz + 8.7, 1.4, 1.4, 1.3, ["K", "H", "J", "O"], 54, { noInk: 1 });
    }

    // Two ears (near ear +Y flops back during pulse)
    const earDrop = f1 * 2.6;
    cap(hx - 2.0, -3.5, hz + 2.0, hx - 5.2, -7.2, hz + 3.4, 1.4, 0.6, coatR, 55, { noInk: 1 });
    cap(hx - 2.0, 3.5, hz + 2.0, hx - 5.2 - earDrop * 0.6, 7.6, hz + 3.2 - earDrop, 1.6, 0.6, ["H", "O", "T", "Y"], 56, { noInk: 1 });

    // Expressive eyes on +Y/+X face side (plus far hint)
    if (blink) {
      dot3(hx + 2.6, 3.8, hz + 0.5, "K", 0, 58);
      dot3(hx + 1.5, 4.1, hz + 0.5, "K", 0, 58);
    } else {
      dot3(hx + 2.1, 3.9, hz + 0.7, "K", 1, 58);
      dot3(hx + 2.5, 4.1, hz + 1.2, "W", 0, 58);
    }

    flush(3.5, true);
    return canvas;
  };
})();
return giraffe_plain_iso;
},
function(){
const zebra_plain_iso = (() => {
  // シマウマ　12fps・60コマ
  const pal = {
    "K": "#271821",
    "D": "#2b253d",
    "B": "#585274",
    "S": "#8887a7",
    "A": "#afc3e2",
    "C": "#dfefff",
    "W": "#fffcf5"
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
  let S = 1.04, CX = 40, CY = 49;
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

    const lean = Math.max(0, Math.min(1, (t - 9) / 16, (48 - t) / 17));
    const swish = Math.max(0, Math.min(1, (t - 20) / 7, (41 - t) / 12));
    const earDip = Math.max(0, Math.min(1, (t - 36) / 6, (50 - t) / 7));
    const blink = t >= 41 && t <= 43;
    const whiteR = ["S", "A", "C", "W"];
    const stripeR = ["K", "D", "B"];
    const hoofR = ["K", "D", "B"];
    const shiftX = lean * 1.8;
    const headZ = 18.5 - lean * 2.2;

    function stripePat(x, y, z, nd, px, py) {
      const wave = x * 0.85 + Math.abs(y) * 0.35 + (z < 3 ? z * 0.25 : 0);
      if (Math.sin(wave * 1.15) > 0.25) return shade(stripeR, nd, px, py);
      return shade(whiteR, nd, px, py);
    }

    // Four legs
    const legs = [[-9.5, -5], [8.5, -5], [-9.5, 5], [8.5, 5]];
    for (let i = 0; i < 4; i++) {
      const [lx, ly] = legs[i];
      const topX = lx + (lx > 0 ? shiftX * 0.6 : 0);
      cap(lx, ly, -15, lx, ly, -11.5, 2.5, 2.2, hoofR, 10 + i);
      cap(lx, ly, -11.5, topX, ly, 1, 2.0, 2.8, whiteR, 10 + i, {
        fn: (h, wb, wc, wz, nx, ny, nz, nd, px, py) => {
          return Math.sin(h * 1.35 + i) > 0.25 ? shade(stripeR, nd, px, py) : shade(whiteR, nd, px, py);
        }
      });
    }

    // Swishing black-tipped tail
    const ty = swish * 6.5;
    cap(-13, 0, 5.5, -18, ty * 0.55, -2.5, 1.4, 1.1, ["D", "B", "S"], 20, { noInk: 1 });
    cap(-18, ty * 0.55, -2.5, -21, ty, -9.0, 1.6, 0.9, ["K", "D", "B"], 21, { noInk: 1 });

    // Striped body shifted slightly forward during lean
    ell(-0.5 + shiftX * 0.5, 0, 4.0, 14.5, 8.2, 7.6, whiteR, 30, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (lz < -4.2 && Math.abs(ly) < 4.8) return shade(["A", "C", "W"], nd, px, py);
        if (lz > 5.0 && Math.abs(ly) < 1.2) return shade(stripeR, nd, px, py); // dorsal stripe
        return stripePat(lx, ly, lz, nd, px, py);
      }
    });
    ell(-8.8 + shiftX * 0.4, 0, 4.5, 6.8, 7.4, 7.0, whiteR, 30, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => stripePat(lx - 8, ly, lz, nd, px, py)
    });
    ell(8.2 + shiftX * 0.7, 0, 5.5, 6.4, 7.0, 7.2, whiteR, 30, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => stripePat(lx + 8, ly, lz, nd, px, py)
    });

    // Strong arched neck
    const nx0 = 9.5 + shiftX * 0.8, nx1 = 15.8 + shiftX;
    cap(nx0, 0, 6.5, nx1, 0, headZ - 1.5, 5.8, 4.2, whiteR, 40, {
      fn: (h, wb, wc, wz, nx, ny, nz, nd, px, py) => {
        return Math.sin(h * 1.15) > 0.2 ? shade(stripeR, nd, px, py) : shade(whiteR, nd, px, py);
      }
    });
    // Spiky upright black mane ridge
    for (let i = 0; i < 6; i++) {
      const q = i / 5;
      const mx = nx0 - 3.5 + q * 6.8;
      const mz = 10.5 + q * (headZ - 9.0);
      cap(mx, 0, mz, mx - 1.4, 0, mz + 3.2, 1.5, 0.7, ["K", "D", "B"], 41, { noInk: 1 });
    }

    // Head facing +X
    const hx = 17.5 + shiftX, hz = headZ + 0.5;
    ell(hx, 0, hz, 5.4, 4.5, 4.5, whiteR, 50, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (Math.sin((lz + lx * 0.5) * 1.3) > 0.32) return shade(stripeR, nd, px, py);
        return shade(whiteR, nd, px, py);
      }
    });
    // Dark tapered muzzle
    cap(hx + 2.4, 0, hz - 1.5, hx + 8.8, 0, hz - 3.8, 3.2, 2.5, whiteR, 51, {
      fn: (h, wb, wc, wz, nx, ny, nz, nd, px, py) => {
        if (h > 4.2) return shade(["K", "D", "B", "S"], nd, px, py); // dark snout
        return Math.sin(h * 1.5) > 0.4 ? shade(stripeR, nd, px, py) : shade(whiteR, nd, px, py);
      }
    });
    // Ears
    cap(hx - 2.0, -3.0, hz + 3.0, hx - 3.2, -4.4, hz + 7.6, 1.4, 0.5, whiteR, 53, { noInk: 1 });
    cap(hx - 2.0, 3.0, hz + 3.0, hx - 3.4 - earDip * 2.5, 5.0, hz + 7.6 - earDip * 2.8, 1.5, 0.5, ["B", "A", "C", "W"], 54, { noInk: 1 });

    // Eyes
    if (blink) {
      dot3(hx + 2.2, 4.1, hz + 0.4, "K", 0, 56);
      dot3(hx + 1.0, 4.3, hz + 0.4, "K", 0, 56);
    } else {
      dot3(hx + 1.8, 4.1, hz + 0.7, "K", 1, 56);
      dot3(hx + 2.2, 4.3, hz + 1.1, "W", 0, 56);
    }

    flush(3.5, true);
    return canvas;
  };
})();
return zebra_plain_iso;
},
function(){
const seaotter_iso = (() => {
  // ラッコ　12fps・48コマ
  const pal = {
    "K": "#271821",
    "S": "#8393b4",
    "W": "#fffcf5",
    "H": "#512935",
    "J": "#804039",
    "O": "#ad6441",
    "T": "#d69760",
    "I": "#ffd69a",
    "F": "#fff2d2"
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
  let S = 1.04, CX = 39, CY = 43;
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

    const th = t * Math.PI / 24;
    const kick = Math.sin(th * 2);
    const bob = Math.sin(th) * 1.4;
    const pawBob = Math.cos(th * 2) * 0.8;
    const blink = t >= 32 && t <= 34;
    const furR = ["H", "H", "J", "O"];
    const bellyR = ["J", "O", "T", "T"];
    const faceR = ["T", "I", "F", "W"];

    // Two kicking webbed hind flippers at -X
    for (const sgn of [-1, 1]) {
      const kf = sgn * kick * 3.0;
      cap(-13.5, sgn * 4.5, -1.5 + bob, -22.5, sgn * 6.8, -0.5 + bob + kf, 3.0, 1.8, ["K", "H", "H", "J"], sgn > 0 ? 10 : 11);
      ell(-23.2, sgn * 7.2, -0.2 + bob + kf, 3.8, 2.5, 1.4, ["H", "H", "J"], sgn > 0 ? 10 : 11);
    }
    // Floating flat tail curving behind (-X)
    cap(-14.5, 0, -2.5 + bob, -25.5, Math.sin(th) * 2.0, -3.5 + bob, 4.0, 2.0, furR, 15);

    // Chubby dark brown supine torso floating on back (paws contrast sharply!)
    ell(-1, 0, -1.0 + bob, 14.5, 9.8, 7.2, furR, 20, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (lz > 3.6 && Math.abs(ly) < 5.6 && lx > -4 && lx < 10) {
          return shade(bellyR, nd, px, py);
        }
        return shade(furR, nd, px, py);
      }
    });

    // Two dark brown paws clasped clearly on chest
    for (const sgn of [-1, 1]) {
      cap(6.0, sgn * 6.5, 1.5 + bob, 4.2, sgn * 2.3, 6.2 + bob + pawBob, 2.7, 2.1, ["K", "H", "J"], 30 + (sgn > 0 ? 1 : 0));
      ell(4.0, sgn * 2.0, 6.6 + bob + pawBob, 2.5, 2.2, 1.9, ["K", "H", "J", "O"], 32);
    }

    // Round cream head resting at +X
    const hz = 2.6 + bob - Math.cos(th) * 0.9;
    ell(14.0, 0, hz, 9.0, 9.6, 7.6, faceR, 40, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (lx < -3.6 || lz < -3.0) return shade(furR, nd, px, py);
        if (lz > 2.2 && lx > -1.0) return shade(["I", "F", "W"], nd, px, py);
        return shade(faceR, nd, px, py);
      }
    });
    // Tiny cute round dark ears
    for (const sgn of [-1, 1]) {
      ell(10.5, sgn * 8.9, hz + 1.0, 2.3, 2.1, 2.3, ["K", "H", "J", "O"], 42, { noInk: 1 });
    }
    // Cute dark rounded nose
    ell(18.8, 0, hz + 5.8, 2.4, 2.9, 1.6, ["K", "H", "J"], 45, { noInk: 1 });
    // Whiskers & smile
    for (const sgn of [-1, 1]) {
      dot3(18.5, sgn * 4.8, hz + 4.8, "W", 0, 46);
      dot3(17.2, sgn * 6.2, hz + 4.2, "S", 0, 46);
    }
    dot3(21.2, 0, hz + 4.2, "H", 0, 46);
    dot3(20.6, 1.4, hz + 4.4, "H", 0, 46);
    dot3(20.6, -1.4, hz + 4.4, "H", 0, 46);
    // Blinking cute dark eyes
    for (const sgn of [-1, 1]) {
      if (blink) {
        dot3(14.3, sgn * 4.2, hz + 6.8, "K", 0, 48);
        dot3(14.8, sgn * 3.1, hz + 6.9, "K", 0, 48);
      } else {
        ell(14.2, sgn * 3.8, hz + 6.9, 1.6, 1.6, 1.1, ["K"], 48, { noInk: 1 });
        dot3(13.9, sgn * 3.4, hz + 7.6, "W", 0, 48);
      }
    }

    flush(3.2, true);
    return canvas;
  };
})();
return seaotter_iso;
},
function(){
const prairiedog_iso = (() => {
  // プレーリードッグ　12fps・60コマ
  const pal = {
    "K": "#271821",
    "D": "#403047",
    "A": "#afc3e2",
    "W": "#fffcf5",
    "H": "#783725",
    "J": "#985130",
    "O": "#d5813c",
    "T": "#efac57",
    "I": "#ffdb91",
    "F": "#ffefbf"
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
  let S = 1.15, CX = 40, CY = 52;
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

    const sniff = Math.max(0, Math.min(1, (t - 10) / 11, (45 - t) / 16));
    const twitch = Math.sin(t * Math.PI / 4) * sniff;
    const lift = sniff * 2.4;
    const blink = t >= 38 && t <= 40;
    const furR = ["H", "J", "O", "T", "I"];
    const bellyR = ["T", "I", "F", "W"];

    // Hind feet firmly planted on ground plane (z = -15)
    for (const sgn of [-1, 1]) {
      ell(2.5, sgn * 5.0, -14.2, 5.2, 3.0, 2.2, ["H", "J", "O", "T"], 10 + (sgn > 0 ? 1 : 0));
    }
    // Short black-tipped wagging tail behind (-X)
    const tw = Math.sin(t * Math.PI / 30) * 3.0;
    cap(-8, 0, -9, -18, tw, -6.5, 3.0, 2.2, furR, 15, {
      fn: (h, wb, wc, wz, nx, ny, nz, nd, px, py) => {
        return h > 7.2 ? shade(["K", "D", "H"], nd, px, py) : shade(furR, nd, px, py);
      }
    });

    // Plump upright pear-shaped torso (clean cel shading, zero noise)
    ell(0, 0, -1.5 + lift * 0.4, 9.6, 9.2, 13.5 + lift * 0.6, furR, 20, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (lx > 3.0 && Math.abs(ly) < 6.4) return shade(bellyR, nd, px, py);
        if (lz < -8 && lx < 1) return shade(["H", "J", "O"], nd, px, py);
        return shade(furR, nd, px, py);
      }
    });

    // Short cute tucked front paws
    for (const sgn of [-1, 1]) {
      cap(6.5, sgn * 5.6, 4.5 + lift * 0.6, 11.2, sgn * 3.4, 2.0 + lift * 0.8 + twitch * 0.5, 2.7, 2.0, furR, 30 + (sgn > 0 ? 1 : 0));
      ell(11.6, sgn * 3.2, 1.8 + lift * 0.8 + twitch * 0.5, 2.0, 1.8, 1.6, ["H", "J", "O", "T"], 32, { noInk: 1 });
    }

    // Rounded head tilting up slightly on sniff
    const hz = 16.0 + lift;
    ell(1.5 + sniff * 0.8, 0, hz, 8.2, 8.0, 7.2, furR, 40, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (lx > 3.8 && lz < 2.2) return shade(bellyR, nd, px, py);
        if (lz > 3.8 && lx < 0.0) return shade(["O", "T", "I", "F"], nd, px, py);
        return shade(furR, nd, px, py);
      }
    });
    // Rounded little ears
    for (const sgn of [-1, 1]) {
      ell(-2.5, sgn * 6.5, hz + 5.2, 2.1, 1.8, 2.4, ["H", "J", "O", "T"], 42, { noInk: 1 });
    }
    // Snout and twitching dark nose
    const nzOff = sniff * 1.8 + twitch * 0.5;
    ell(8.2, 0, hz - 0.6 + nzOff * 0.6, 4.2, 4.0, 3.0, bellyR, 44);
    ell(11.8, 0, hz + 0.5 + nzOff, 1.8, 2.0, 1.4, ["K", "D", "D"], 45, { noInk: 1 });
    // Crisp dark eyes
    if (blink) {
      dot3(6.0, 6.2, hz + 2.1, "K", 0, 48);
      dot3(7.0, 5.2, hz + 2.1, "K", 0, 48);
    } else {
      ell(6.4, 5.8, hz + 2.2, 1.4, 1.4, 1.4, ["K"], 48, { noInk: 1 });
      dot3(6.9, 6.2, hz + 2.8, "W", 0, 48);
      ell(6.4, -5.8, hz + 2.2, 1.3, 1.3, 1.3, ["K"], 48, { noInk: 1 });
    }

    flush(3.4, true);
    return canvas;
  };
})();
return prairiedog_iso;
},
function(){
const bushwarbler_iso = (() => {
  // ウグイス　12fps・54コマ
  const pal = {
    "K": "#271821",
    "B": "#565576",
    "A": "#afc3e2",
    "W": "#fffcf5",
    "H": "#783725",
    "J": "#a84e29",
    "O": "#cf722e",
    "T": "#987238",
    "I": "#ddc58b",
    "F": "#fff0c1",
    "V": "#40372a",
    "N": "#67622e",
    "U": "#9a973f",
    "L": "#c0bf59"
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
  let S = 1.15, CX = 41, CY = 48;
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
    const t = frame % 54;

    function pulse(t, a, b, c, d) {
      return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
    }
    const sing = pulse(t, 9, 13, 19, 22) + pulse(t, 23, 26, 28, 32);
    const tailLift = pulse(t, 6, 18, 25, 40) * 6.5;
    const blink = t >= 42 && t < 45;
    const backR = ["V", "N", "U", "L"];
    const throatR = ["T", "I", "F", "W"];
    const legR = ["H", "J", "O"];

    // Slender legs & three-toed feet
    for (const sgn of [-1, 1]) {
      cap(0, sgn * 4.2, -16, 1, sgn * 4.2, -5.5, 1.0, 1.1, legR, 10 + (sgn > 0 ? 1 : 0), { noInk: 1 });
      cap(0, sgn * 4.2, -16, 6.2, sgn * 4.2, -16.4, 0.9, 0.7, legR, 12, { noInk: 1 });
      cap(0, sgn * 4.2, -16, 4.5, sgn * 6.8, -16.4, 0.8, 0.6, legR, 12, { noInk: 1 });
      cap(0, sgn * 4.2, -16, -3.5, sgn * 4.2, -16.4, 0.8, 0.6, legR, 12, { noInk: 1 });
    }

    // Long slender tail angling upward at -X
    const tx = -24, tz = 4.5 + tailLift;
    quad([-8, -2.5, -1], [-8, 2.5, -1], [tx, 3.8, tz], [tx, -3.8, tz], backR, 15, { twoSided: true });
    quad([-8, -2.5, -1.5], [-8, 2.5, -1.5], [tx, 3.8, tz - 1.2], [tx, -3.8, tz - 1.2], ["V", "N"], 15, { twoSided: true });

    // Plump oval body (olive top/back, cream-white puffing throat/belly)
    const puff = sing * 1.4;
    ell(0, 0, 2.5, 12.0 + puff * 0.5, 9.2 + puff * 0.3, 9.8 + puff * 0.3, backR, 20, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (lx > 1.5 && lz < 3.5) return shade(throatR, nd, px, py);
        if (lz < -4.2) return shade(["T", "I", "F"], nd, px, py);
        return shade(backR, nd, px, py);
      }
    });

    // Layered folded wings on both sides
    for (const sgn of [-1, 1]) {
      ell(-1.8, sgn * 8.2, 2.5, 9.2, 2.8, 5.2, ["V", "N", "U", "L"], 25 + (sgn > 0 ? 1 : 0), {
        rot: [0, 0.18, sgn * 0.12],
        fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
          return (lx < -2 && Math.sin(lz * 1.8) > 0.3) ? shade(["V", "N"], nd, px, py) : shade(backR, nd, px, py);
        }
      });
    }

    // Head with pale eyebrow stripe (眉斑)
    const hz = 10.5 + sing * 1.0;
    ell(8.2, 0, hz, 7.6, 6.8, 6.8, backR, 30, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        // Pale eyebrow arc above eyes
        if (Math.abs(ly) > 4.2 && lx > 0.5 && lz > 1.2 && lz < 3.2) return shade(["I", "F", "W"], nd, px, py);
        if (lx > 1.8 && lz < 1.2) return shade(throatR, nd, px, py);
        return shade(backR, nd, px, py);
      }
    });

    // Puffing throat pouch on sing
    ell(10.2 + puff * 0.8, 0, hz - 4.0, 5.2 + puff * 0.8, 5.0 + puff * 0.5, 4.2 + puff * 0.7, throatR, 31, { noInk: 1 });

    // Beak opening upward/downward when singing
    const jawOpen = sing * 3.0;
    cap(14.5, 0, hz + 0.5, 22.0, 0, hz + 0.8 + jawOpen * 0.6, 2.2, 0.5, ["B", "A", "W"], 40, { noInk: 1 });
    cap(14.5, 0, hz - 0.8, 21.0, 0, hz - 1.5 - jawOpen, 1.9, 0.4, ["H", "J", "O"], 41, { noInk: 1 });

    // Eyes
    if (blink) {
      dot3(10.8, 6.2, hz + 1.0, "K", 0, 48);
      dot3(11.6, 5.6, hz + 1.0, "K", 0, 48);
    } else {
      dot3(11.2, 5.9, hz + 1.2, "K", 1, 48);
      dot3(11.6, 6.0, hz + 1.7, "W", 0, 48);
      dot3(11.2, -5.9, hz + 1.2, "K", 1, 48);
    }

    flush(3.2, true);
    return canvas;
  };
})();
return bushwarbler_iso;
},
function(){
const manta_plain_iso = (() => {
  // マンタ　12fps・48コマ
  const pal = {
    "K": "#151632",
    "D": "#242049",
    "B": "#393c79",
    "S": "#626bb5",
    "A": "#a8b9ed",
    "C": "#dfffff",
    "W": "#fffcf5",
    "Z": "#108398"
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
  let S = 1, CX = 42, CY = 40;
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
    const drift = Math.sin(ph - 1.2) * 2.0;
    const blueR = ["K", "D", "B", "S"];
    const bellyR = ["B", "S", "A", "C"];

    // Slender whip tail trailing back-left (-X)
    for (let i = 0; i < 8; i++) {
      const q0 = i / 8, q1 = (i + 1) / 8;
      const x0 = -10 - q0 * 21, x1 = -10 - q1 * 21;
      const y0 = Math.sin(ph - q0 * 2.4) * q0 * 5.0;
      const y1 = Math.sin(ph - q1 * 2.4) * q1 * 5.0;
      const z0 = drift - q0 * 2.0 + Math.cos(ph - q0 * 2.0) * q0 * 2.0;
      const z1 = drift - q1 * 2.0 + Math.cos(ph - q1 * 2.0) * q1 * 2.0;
      cap(x0, y0, z0, x1, y1, z1, 1.3 * (1 - q0 * 0.65), 1.3 * (1 - q1 * 0.65), ["K", "D", "B"], 10, { noInk: 1 });
    }

    // Thick central diamond body with white shoulder chevrons (肩模様)
    ell(2, 0, drift, 14.5, 9.5, 4.4, blueR, 20, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (lz > 1.2 && lx > 1.5 && lx < 10.5 && Math.abs(ly) > 1.8 && Math.abs(ly) < 7.8) {
          if (Math.abs((lx - 6.0) - Math.abs(ly) * 0.4) < 2.2) return shade(["A", "C", "W"], nd, px, py);
        }
        if (lz < -1.0) return shade(bellyR, nd, px, py);
        return shade(blueR, nd, px, py);
      }
    });

    // Sweeping diamond wings undulating symmetrically along Y
    for (const sgn of [-1, 1]) {
      const f1 = Math.sin(ph + (sgn > 0 ? 0.35 : -0.15)) * 4.5;
      const f2 = Math.sin(ph - 0.5 + (sgn > 0 ? 0.35 : -0.15)) * 7.8;
      const yA = sgn * 7.5, yB = sgn * 17.5, yC = sgn * 25.5;
      const zA = drift, zB = drift + f1, zC = drift + f2;
      // Inner wing panel (top & underside thickness)
      quad([11, yA, zA + 1.0], [-7, yA, zA + 0.8], [-5, yB, zB + 0.5], [7, yB, zB + 0.8], blueR, 30 + (sgn > 0 ? 1 : 0), { twoSided: true });
      quad([11, yA, zA - 1.0], [-7, yA, zA - 0.8], [-5, yB, zB - 0.8], [7, yB, zB - 0.6], bellyR, 30 + (sgn > 0 ? 1 : 0), { twoSided: true });
      // Outer wing tip
      tri([7, yB, zB + 0.8], [-5, yB, zB + 0.5], [-4, yC, zC], blueR, 32 + (sgn > 0 ? 1 : 0), { twoSided: true });
      tri([7, yB, zB - 0.6], [-5, yB, zB - 0.8], [-4, yC, zC - 0.8], bellyR, 32 + (sgn > 0 ? 1 : 0), { twoSided: true });
      // Crisp white leading edge highlight & tip
      cap(12, yA, zA + 0.4, 7, yB, zB + 0.4, 1.5, 1.0, ["B", "S", "A"], 35, { noInk: 1 });
      cap(7, yB, zB + 0.4, -4, yC, zC, 1.0, 0.7, ["B", "S", "A", "C"], 35, { noInk: 1 });
      // Subtle cyan-white cephalic inner edge / shoulder patch
      dot3(6, sgn * 10.5, (zA + zB) * 0.5 + 1.5, "C", 0, 36);
    }

    // Two curled cephalic lobes (頭びれ) projecting forward (+X)
    for (const sgn of [-1, 1]) {
      cap(13.5, sgn * 5.2, drift - 0.2, 21.5, sgn * 4.4, drift - 1.2, 1.9, 1.2, ["D", "B", "S", "A"], 40);
      dot3(21.5, sgn * 4.2, drift - 0.6, "A", 0, 41);
      // Eyes on outer head edge
      dot3(13.5, sgn * 7.8, drift + 1.0, "Z", 0, 42);
      dot3(14.0, sgn * 7.9, drift + 1.6, "W", 0, 42);
    }

    flush(4.5, true);
    return canvas;
  };
})();
return manta_plain_iso;
},
function(){
const guppy_iso = (() => {
  // グッピー　12fps・42コマ
  const pal = {
    "K": "#271821",
    "D": "#403047",
    "C": "#dfefff",
    "W": "#fffcf5",
    "E": "#d22547",
    "R": "#e94021",
    "P": "#ff837f",
    "T": "#ff8918",
    "G": "#ffbd32",
    "Y": "#fff38b",
    "I": "#ffdc98",
    "Q": "#183562",
    "Z": "#1556b7",
    "X": "#12bdec"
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
  let S = 1.06, CX = 43, CY = 40;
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
    const t = frame % 42;

    const ph = t * Math.PI / 21;
    const bob = Math.sin(ph) * 2.0;
    const beat = Math.sin(ph * 3);
    const blueR = ["Q", "Z", "X", "C"];
    const tailR = ["E", "R", "T", "G", "Y"];

    // Huge waving fan tail fin with black spots!
    const y1 = beat * 3.8, y2 = -beat * 2.6;
    for (let i = -3; i <= 3; i++) {
      const f = i / 3;
      const sx = -24 - (1 - f * f * 0.4) * 5;
      const sz = bob + f * 13.5;
      const sy = y1 * (0.6 + Math.abs(f) * 0.4) + Math.sin(ph * 3 + f * 1.4) * 2.2;
      cap(-7.5, 0, bob + f * 3.0, sx, sy, sz, 2.2, 2.8, tailR, 10, {
        fn: (h, wb, wc, wz, nx, ny, nz, nd, px, py) => {
          const edge = Math.abs(i) === 3 || h > 16.5;
          if (edge) return (i === -3 || i === 3) ? "E" : "R";
          if ((i === -1 || i === 1 || i === 0) && Math.abs(h - 11.5) < 2.2) return "K";
          if (h > 13 && (i === -2 || i === 2)) return "D";
          return shade(tailR, (f * 0.4 + 0.5) * 0.9 - 0.1, px, py);
        }
      });
    }

    // Flowing tall dorsal fin waving on top (+Z)
    const dfy = beat * 2.8;
    quad([-6, 0, bob + 5.0], [6, 0, bob + 5.0], [3, dfy * 0.5, bob + 14.5], [-10, dfy, bob + 16.5], ["E", "R", "T", "G"], 20, {
      twoSided: true,
      fn: (wx, wy, wz, nx, ny, nz, nd, px, py) => {
        if (Math.sin(wx * 0.8 + wz * 0.5) > 0.72) return "D";
        return wz > bob + 12 ? "G" : (wx < -3 ? "E" : "R");
      }
    });

    // Plump shimmering small fish body facing +X
    ell(4, 0, bob, 13.5, 5.4, 7.0, blueR, 30, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        // Red ventral/tail splash
        if (lx < -5 && lz < -0.5) return shade(["E", "R", "T"], nd, px, py);
        // Cute pale silver belly
        if (lz < -2.6 && lx > -3) return shade(["X", "C", "W"], nd, px, py);
        // Golden iridescent face sheen
        if (lx > 6.5 && lz > -1.0) return shade(["G", "Y", "I", "W"], nd, px, py);
        // Crisp dark spot accent on side
        if (Math.abs(lx + 1) < 2.2 && Math.abs(lz) < 1.8 && Math.abs(ly) > 3.5) return "K";
        if (Math.abs(lx + 2.5) < 1.2 && Math.abs(lz - 2.0) < 1.2 && Math.abs(ly) > 3.0) return "R";
        return shade(blueR, nd, px, py);
      }
    });

    // Delicate fluttering translucent-look cyan pectoral fins
    for (const sgn of [-1, 1]) {
      const f = Math.cos(ph * 3) * 3.0;
      tri([6, sgn * 4.2, bob - 1.0], [1, sgn * (9.5 + sgn * f * 0.5), bob - 4.0], [-1, sgn * (7.5 + sgn * f * 0.3), bob + 0.5], ["Z", "X", "C"], 35, { twoSided: true, noInk: 1 });
    }

    // Glossy eyes on +Y and -Y sides
    dot3(12.2, 4.2, bob + 1.8, "K", 1, 40);
    dot3(12.7, 4.5, bob + 2.3, "W", 0, 40);
    dot3(12.2, -4.2, bob + 1.8, "K", 1, 40);

    // Occasional sparkle glint on iridescent back
    if (t > 19 && t < 26) {
      const r = t === 22 ? 2 : 1;
      sdot(45, 34 - bob, "W", r);
    }

    flush(3.5, true);
    return canvas;
  };
})();
return guppy_iso;
},
function(){
const asari_iso = (() => {
  // アサリ　12fps・60コマ
  const pal = {
    "K": "#271821",
    "W": "#fffcf5",
    "P": "#ffbea1",
    "H": "#623236",
    "J": "#8b4e38",
    "O": "#af6b49",
    "T": "#da9260",
    "I": "#ebc28d",
    "F": "#ffebc4"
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
  let S = 1.06, CX = 38, CY = 44;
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
    const open = pulse(t, 8, 23, 38, 54);
    const reach = pulse(t, 18, 30, 34, 45);
    const shellR = ["H", "J", "O", "T", "I", "F"];
    const tubeR = ["T", "I", "F", "W"];

    // True rounded-triangular bivalve clam pattern: fine growth rings + tight mottled chevrons
    function clamPat(lx, ly, lz, nd, px, py) {
      const dx = lx + 13;
      const rad = Math.hypot(dx, ly * 0.92);
      const ang = Math.atan2(ly, dx);
      if (Math.abs((rad % 4.6) - 2.2) < 0.55) return shade(["H", "J", "O"], nd, px, py);
      const chev = Math.sin(rad * 1.15 + Math.abs(Math.sin(ang * 5.5)) * 2.5)
                 + Math.sin(rad * 0.7 - ang * 3.0) * 0.45;
      if (chev > 0.55) return shade(["H", "J", "O"], nd, px, py);
      if (chev > 0.05) return shade(["J", "O", "T"], nd, px, py);
      if (chev < -0.55) return shade(["I", "F", "W"], nd, px, py);
      return shade(["T", "I", "F"], nd, px, py);
    }
    // Rounded-triangular taper helper: narrow hinge at -X, broad curved edge at +X
    function clamMask(lx, ly) {
      const q = (lx + 15.5) / 31;
      const maxW = 15.5 * Math.pow(Math.max(0.08, Math.sin(Math.min(1, Math.max(0, q)) * Math.PI * 0.82)), 0.72);
      return Math.abs(ly) <= maxW;
    }

    // Lower cupped valve resting on ground plane
    ell(0, 0, -5.0, 16.5, 16.0, 6.2, shellR, 10, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (!clamMask(lx, ly)) return null;
        if (lz > 2.5) return shade(["H", "P", "P", "I"], nd, px, py);
        return clamPat(lx, ly, lz, nd, px, py);
      }
    });
    // Pink inner mantle peeking between valves when opened
    if (open > 0.12) {
      ell(2.5, 0, -1.6, 12.2, 10.2, 2.8, ["H", "P", "P", "I"], 12, { noInk: 1 });
    }

    // Two adorable cream siphons extending out toward +X when open!
    if (open > 0.45) {
      const ext = 7.0 + reach * 12.5;
      cap(6.5, -3.1, -1.0, 6.5 + ext, -3.4, 0.8, 3.1, 2.6, tubeR, 15);
      cap(6.5, 3.1, -1.2, 6.5 + ext * 0.88, 3.6, 0.4, 2.9, 2.4, tubeR, 16);
      dot3(6.5 + ext + 0.9, -3.4, 1.0, "H", 1, 17);
      dot3(6.5 + ext * 0.88 + 0.9, 3.6, 0.7, "H", 1, 17);
    }

    // Upper hinged rounded-triangular domed valve rotating open at rear hinge (-13, 0, -1)
    const ang = open * 0.46;
    const cz = -0.8 + Math.sin(ang) * 9.8;
    ell(0, 0, cz + 2.8, 16.8, 16.5, 7.2, shellR, 20, {
      rot: [0, -ang, 0],
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (!clamMask(lx, ly)) return null;
        if (lz < -2.2) return shade(["H", "P", "I"], nd, px, py);
        if (lx < -10.5 && lz > 1.8) return shade(["I", "F", "W"], nd, px, py);
        return clamPat(lx, ly, lz, nd, px, py);
      }
    });
    // Umbo hinge knob at rear-left (-X)
    ell(-13.2, 0, 1.2 + Math.sin(ang) * 1.5, 3.4, 4.2, 3.2, ["O", "T", "I", "F"], 22);

    flush(3.2, true);
    return canvas;
  };
})();
return asari_iso;
},
function(){
const stinkbug_iso = (() => {
  // カメムシ　12fps・36コマ
  const pal = {
    "K": "#271821",
    "W": "#fffcf5",
    "T": "#ef9945",
    "Y": "#fff38b",
    "I": "#ffdc98",
    "V": "#235335",
    "N": "#39882f",
    "U": "#7fc932",
    "L": "#c1f04c",
    "Q": "#193936"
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
  let S = 0.92, CX = 40, CY = 39;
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

    const beat = Math.sin(t * Math.PI / 9);
    const turn = Math.sin(t * Math.PI / 18);
    const shellR = ["Q", "V", "N", "U", "L"];
    const legR = ["V", "N", "U"];
    const bodyBob = Math.round(beat * 0.6) * 0.6;

    // 6 articulated 3D legs (compact & grounded)
    const legCfg = [[-7, 1], [1, -1], [8.5, 1]];
    for (const sgn of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const [bx, dir] = legCfg[i];
        const sw = beat * dir * 1.9;
        const kx = bx + sw * 0.5 + (i === 0 ? -4.5 : i === 2 ? 3.5 : 0);
        const ky = sgn * 13.0;
        const fx = kx + sw + (i === 0 ? -4.5 : i === 2 ? 5.0 : 0);
        const fy = sgn * 17.5;
        cap(bx, sgn * 6, -2, kx, ky, -0.8, 1.3, 1.0, legR, 10 + i, { noInk: 1 });
        cap(kx, ky, -0.8, fx, fy, -6.2, 1.0, 0.7, ["Q", "V", "N"], 10 + i, { noInk: 1 });
      }
    }

    // Two jointed antennae waving ahead (+X)
    for (const sgn of [-1, 1]) {
      const aw = turn * 2.4 * (sgn > 0 ? 1 : -0.8);
      cap(14, sgn * 3.0, 0.5, 19.5, sgn * 6.5 + aw * 0.5, 1.4, 0.9, 0.7, legR, 18, { noInk: 1 });
      cap(19.5, sgn * 6.5 + aw * 0.5, 1.4, 23.5, sgn * 9.5 + aw, 2.0, 0.7, 0.5, ["Q", "V", "T"], 18, { noInk: 1 });
    }

    // Glossy green shield-shaped carapace with dark wing membrane at rear & triangular scutellum
    ell(-1, 0, 1.5 + bodyBob, 16.5, 13.5, 5.8, shellR, 20, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (lz < -2.2) return shade(["Q", "V", "N"], nd, px, py);
        // Dark smoky membrane tip at rear (-X)
        if (lx < -10.5 && Math.abs(ly) < 7.5) return shade(["Q", "V"], nd, px, py);
        // Subtle cream-amber rim spots along shield margin
        if (Math.hypot(lx / 16.5, ly / 13.5) > 0.88 && Math.sin(lx * 1.1) > 0.35) return shade(["N", "T", "I"], nd, px, py);
        // Center triangular scutellum seam
        if (lx > -5 && lx < 7 && Math.abs(ly) < (lx + 5) * 0.58) {
          if (Math.abs(Math.abs(ly) - (lx + 5) * 0.58) < 1.1) return "V";
          return shade(["N", "U", "L", "Y"], nd, px, py);
        }
        // Pronotum shoulder edge crease
        if (Math.abs(lx - 7.5) < 0.9 && Math.abs(ly) < 10.5) return "V";
        return shade(shellR, nd, px, py);
      }
    });
    // Crisp specular highlight on domed back
    dot3(2, -3.2, 7.2 + bodyBob, "L", 1, 30);
    dot3(4, -2.5, 7.0 + bodyBob, "W", 0, 30);

    // Small trapezoidal head tucked at +X
    ell(14.5, 0, 0.5 + bodyBob, 4.5, 4.8, 3.2, ["V", "N", "U", "L"], 25);
    // Tiny dark eyes
    dot3(16.2, 3.8, 2.0 + bodyBob, "K", 0, 26);
    dot3(16.2, -3.8, 2.0 + bodyBob, "K", 0, 26);

    flush(3.5, true);
    return canvas;
  };
})();
return stinkbug_iso;
},
function(){
const earwig_iso = (() => {
  // ハサミムシ　12fps・48コマ
  const pal = {
    "K": "#271821",
    "D": "#332237",
    "B": "#614355",
    "S": "#ae7a70",
    "W": "#fffcf5",
    "H": "#612a22",
    "J": "#9d4623",
    "O": "#eb7624",
    "T": "#ef9945"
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
  let S = 0.82, CX = 41, CY = 39;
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
    const mv = Math.sin(ph * 2);
    const close = Math.max(0, Math.min(1, (t - 7) / 6, (32 - t) / 10));
    const arch = close * 3.5;
    const bodyR = ["K", "D", "H", "J"];
    const wingR = ["D", "B", "S"];
    const legR = ["H", "J", "O", "T"];
    const jawR = ["H", "J", "O"];

    // 6 tan jointed legs
    const legX = [-4, 6, 14];
    for (const sgn of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const bx = legX[i];
        const sw = mv * (i === 1 ? -1 : 1) * 2.5;
        const kx = bx + sw * 0.5 + (i === 0 ? -4 : i === 2 ? 4 : 0);
        const ky = sgn * 10.5;
        const fx = kx + sw + (i === 0 ? -5 : i === 2 ? 5 : 0);
        const fy = sgn * 15.8;
        cap(bx, sgn * 4.5, -1.5, kx, ky, 0.2, 1.1, 0.9, legR, 10 + i, { noInk: 1 });
        cap(kx, ky, 0.2, fx, fy, -6.2, 0.9, 0.6, legR, 10 + i, { noInk: 1 });
      }
    }

    // Two slender antennae waving ahead (+X)
    for (const sgn of [-1, 1]) {
      const aw = Math.sin(ph + (sgn > 0 ? 0 : 1.5)) * 2.8;
      cap(22, sgn * 2.8, 0.5, 29, sgn * 6.5 + aw * 0.5, 1.6, 0.7, 0.5, ["H", "J", "O"], 15, { noInk: 1 });
      cap(29, sgn * 6.5 + aw * 0.5, 1.6, 33.5, sgn * 9.5 + aw, 2.2, 0.6, 0.4, ["J", "O"], 15, { noInk: 1 });
    }

    // Glossy dark-brown segmented abdomen arching upward on pinch
    for (let i = 0; i < 5; i++) {
      const x = -15 + i * 4.3;
      const z = (4 - i) / 4 * arch;
      const r = 4.6 + (i === 2 || i === 3 ? 0.8 : i === 0 ? -0.4 : 0.2);
      ell(x, 0, z, 3.2, r + 1.0, 3.6, bodyR, 20 + i, {
        fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
          if (lx < -2.0) return "K";
          if (lz > 2.2 && ly < 1.2) return shade(["J", "O", "T"], nd, px, py);
          return shade(bodyR, nd, px, py);
        }
      });
    }

    // Large curved pincers (cerci) on abdomen tip (-X), closing when arching!
    const spread = 6.2 - close * 3.2;
    for (const sgn of [-1, 1]) {
      const pz = arch + 0.5;
      cap(-16.5, sgn * 3.2, pz, -24.5, sgn * (spread + 1.5), pz + 0.8, 2.0, 1.4, jawR, 30, { noInk: 1 });
      cap(-24.5, sgn * (spread + 1.5), pz + 0.8, -31.0, sgn * (spread * 0.45), pz + 1.0, 1.4, 0.7, ["K", "H", "J"], 30, { noInk: 1 });
    }

    // Short leathery glossy wing covers (tegmina)
    ell(6.0, 0, 1.0, 6.2, 5.4, 4.0, wingR, 35, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (Math.abs(ly) < 0.6 && lz > 1.5) return "K";
        return shade(wingR, nd, px, py);
      }
    });
    dot3(7.0, -1.8, 4.8, "W", 0, 36);

    // Thorax plate + amber-brown head facing +X
    ell(13.5, 0, 0.8, 4.5, 4.8, 3.6, ["H", "J", "O", "T"], 40);
    ell(19.5, 0, 0.6, 4.2, 4.2, 3.4, ["H", "J", "O", "T"], 42);
    dot3(21.2, 3.1, 2.1, "K", 0, 44);
    dot3(21.2, -3.1, 2.1, "K", 0, 44);

    flush(3.5, true);
    return canvas;
  };
})();
return earwig_iso;
}
]);
