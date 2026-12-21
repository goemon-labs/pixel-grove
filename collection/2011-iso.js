window.pixelBatch("2011-iso",[
function(){
const stalactite_iso = (() => {
  // 鍾乳石　12fps・54コマ
  const pal = {
    "K": "#291d32",
    "B": "#63475a",
    "S": "#9a736b",
    "A": "#ca9f82",
    "C": "#dfefff",
    "W": "#fffcf5",
    "I": "#ecd0a6",
    "F": "#fff2d4",
    "Q": "#104566",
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
  let S = 1, CX = 40, CY = 36;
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
    const stoneR = ["B", "S", "A", "I", "F", "W"];
    function streakFn(lx, ly, lz, nx, ny, nz, nd, f, px, py) {
      const ang = Math.atan2(ly, lx);
      const st = Math.sin(ang * 5.0 + lz * 0.25);
      const ring = Math.sin(lz * 0.9);
      if (ring > 0.72) return shade(["S", "A", "I", "F"], nd + 0.1, px, py);
      if (st > 0.55 && nd > -0.25) return shade(["A", "I", "F", "W"], nd, px, py);
      if (st < -0.5) return shade(["B", "S", "A"], nd, px, py);
      return shade(stoneR, nd, px, py);
    }

    // Irregular craggy limestone ceiling ledge (clustered rocks, NOT a smooth oval table)
    const lumps = [
      [-13, 6, 15, 10.5, 8.5, 5.2],
      [-4, 2, 16.5, 11.5, 9.5, 6.2],
      [6, -3, 15.5, 11.0, 8.8, 5.6],
      [15, -6, 14.5, 8.5, 7.2, 4.4],
      [-2, -6, 15.2, 8.0, 7.5, 5.0]
    ];
    for (let i = 0; i < lumps.length; i++) {
      const [x, y, z, rx, ry, rz] = lumps[i];
      ell(x, y, z, rx, ry, rz, stoneR, 10 + (i % 2), {
        fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
          const tex = Math.sin(lx * 0.6 + ly * 0.5) * 0.18;
          return shade(stoneR, nd + tex, px, py);
        }
      });
    }

    // 4 tapered stalactites hanging thickly from the rocky ceiling
    const spikes = [
      [-13.5, 5.5, 14.5, -5.5, 7.4, 1.3, 20],
      [-2.0, 1.8, 15.5, -17.5, 8.8, 1.3, 21],
      [9.5, -3.5, 14.5, -3.5, 6.5, 1.1, 22],
      [16.5, -6.5, 13.5, 4.5, 4.8, 1.0, 23]
    ];
    for (const [x, y, zTop, zBot, rTop, rBot, id] of spikes) {
      cyl(x, y, zBot, zTop, rBot, rTop, stoneR, id, { fn: streakFn });
      ell(x, y, zBot, rBot + 0.5, rBot + 0.5, rBot + 1.0, ["S", "A", "I", "F"], id, { noInk: 1 });
    }

    // Bright cyan-white opaque water droplet gathering & falling from longest tip
    const fill = pulse(t, 2, 29, 42, 43);
    if (fill > 0.12) {
      const fall = Math.max(0, t - 33);
      const scale = Math.min(1, fill * 1.15) * (1 - pulse(t, 37, 43, 44, 45));
      if (scale > 0.15) {
        const dz = -19.5 - fall * fall * 0.24;
        if (dz > -34) {
          ell(-2.0, 1.8, dz, 2.5 * scale, 2.5 * scale, 3.4 * scale, ["Q", "Z", "X", "C"], 30, { noInk: 1 });
          dot3(-2.7, 2.5, dz + 1.2, "W", 0, 31);
        }
      }
    }
    if (t >= 20 && t <= 26) {
      sdot(33, 30, "W", t === 23 ? 2 : 1);
      sdot(48, 25, "C", 0);
    }

    flush(3.2, true);
    return canvas;
  };
})();
return stalactite_iso;
},
function(){
const pitfall_iso = (() => {
  // 落とし穴　12fps・54コマ
  const pal = {
    "K": "#211421",
    "D": "#3f202d",
    "H": "#a8502b",
    "J": "#86412e",
    "O": "#ca6a31",
    "T": "#ef9c4d",
    "I": "#ffcb77"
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
  let S = 0.78, CX = 41, CY = 40;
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
    const dirtR = ["D", "J", "H", "O", "T", "I"];
    const rxH = 12.6, ryH = 10.6;

    // Solid isometric earth chunk with carved oval hole (all exterior walls closed, organic soil texture)
    box(0, 0, -2.5, 22.5, 20.5, 7.5, dirtR, 10, {
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        const er = Math.hypot(lx / rxH, ly / ryH);
        const hr = Math.sin(Math.atan2(ly, lx) * 7.0) * 0.05;
        if (er < 1.0 + hr) return null;
        if (f === 5) {
          if (er < 1.18 + hr) return shade(["H", "O", "T", "I"], nd + 0.1, px, py);
          const n = Math.sin(lx * 0.37 + ly * 0.23) * Math.cos(ly * 0.41 - lx * 0.19)
                  + Math.sin(lx * 0.8 + ly * 0.6) * 0.25;
          return n > 0.48 ? "I" : (n > -0.15 ? "T" : (n > -0.55 ? "O" : "H"));
        }
        if (lz > 4.5) return shade(["O", "T", "I"], nd, px, py);
        if (lz > 0.5) return shade(["H", "O", "T"], nd, px, py);
        if (lz > -4.0) return shade(["J", "H", "O"], nd, px, py);
        return shade(["D", "J", "H"], nd, px, py);
      }
    });

    // Stratified deep inner pit walls curving down into pitch-black abyss
    cyl(0, 0, -14.5, 4.9, 10.6, 12.4, ["K", "D", "J", "H"], 15, {
      openTop: true,
      fn: (lx, ly, lz, nx, ny, nz, nd, side, px, py) => {
        if (side === 1) return null;
        if (lz < 4.5) return "K";
        if (lz < 8.5) return Math.sin(lx * 0.45 + lz) > 0.1 ? "D" : "K";
        if (lz < 12.5) return shade(["D", "J", "H"], nd, px, py);
        if (lz < 16.0) return shade(["J", "H", "O"], nd, px, py);
        return shade(["H", "O", "T"], nd, px, py);
      }
    });
    cyl(0, 0, -15.0, -13.8, 12.2, 12.2, ["K"], 16, { noInk: 1 });

    // Falling dirt clods crumbling off rim
    const clods = [[-11, 7, 6, 0.3], [8, -9, 24, -0.32], [-4, -11, 37, 0.25]];
    for (const [cx0, cy0, delay, dir] of clods) {
      const a = (t + 54 - delay) % 54;
      if (a > 19) continue;
      const s = pulse(a, -1, 4, 12, 18);
      if (s < 0.2) continue;
      const z = 5.5 - a * a * 0.085;
      if (z > -12) {
        const x = cx0 + dir * a * 0.35, y = cy0 - dir * a * 0.35;
        ell(x, y, z, 2.2 * s, 2.0 * s, 1.8 * s, ["D", "H", "O", "T"], 25, { noInk: 1 });
        if (a > 6 && a < 15) dot3(cx0 - dir, cy0, z + 3.0, "T", 0, 26);
      }
    }

    flush(3.5, true);
    return canvas;
  };
})();
return pitfall_iso;
},
function(){
const icefloe_iso = (() => {
  // 浮氷　12fps・60コマ
  const pal = {
    "K": "#182744",
    "A": "#7cdcfa",
    "C": "#b5fcff",
    "W": "#fffcf5",
    "Q": "#183775",
    "Z": "#2268af",
    "X": "#459feb"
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
  const CREASE = pMap["Q"] || INK;
  let S = 1, CX = 40, CY = 40;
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

    const ang = t * Math.PI / 30;
    const bob = Math.sin(ang) * 2.0;
    const rx = Math.cos(ang) * 0.08;
    const ry = Math.sin(ang) * 0.05;
    const iceSide = ["Q", "Z", "X", "A"];
    const R = makeRot(rx, ry, 0.18);

    // True solid 7-sided polygonal ice floe prism with vertical fractured blue walls!
    const pts = [
      [21, 5], [14, 18], [-4, 21], [-20, 12], [-22, -6], [-8, -19], [14, -16]
    ];
    const hTop = 5.5, hBot = -7.0;
    function tf(x, y, z) {
      const p = mul(R, x, y, z);
      return [p[0], p[1], p[2] + bob];
    }
    const n = pts.length;
    const topPts = pts.map(([x, y]) => tf(x, y, hTop));
    const botPts = pts.map(([x, y]) => tf(x, y, hBot));
    const centerTop = tf(0, 0, hTop);
    const sweep = ((t + 48) % 60) * 1.15 - 24;

    // Flat icy top with crisp white rim & sweeping diagonal reflection!
    for (let i = 0; i < n; i++) {
      const p0 = centerTop, p1 = topPts[i], p2 = topPts[(i + 1) % n];
      tri(p0, p1, p2, ["A", "C", "W"], 10, {
        twoSided: true,
        fn: (wx, wy, wz, nx, ny, nz, nd, px, py) => {
          const edgeDist = Math.hypot(wx / 20.5, wy / 18.0);
          if (edgeDist > 0.84) return "W";
          const d = (wx + wy * 0.5) - sweep;
          if (d > -3.2 && d < 1.8 && t > 3 && t < 44) return "W";
          if (d > -5.2 && d < 3.6 && t > 3 && t < 44) return "C";
          if (Math.abs(wx - wy * 0.45 - 3) < 0.8 && wy < 5) return "Z";
          return Math.sin(wx * 0.25 + wy * 0.25) > 0.35 ? "C" : "A";
        }
      });
    }
    // Thick solid vertical icy blue side walls (zero holes!)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      quad(topPts[i], botPts[i], botPts[j], topPts[j], iceSide, 15 + i, {
        fn: (wx, wy, wz, nx, ny, nz, nd, px, py) => {
          if (wz > bob + 3.8) return "C";
          if (Math.abs((wx - wy) % 13) < 0.9) return "Q";
          return shade(iceSide, nd, px, py);
        }
      });
    }
    if (t >= 31 && t < 37) sdot(49, 28 - bob, "W", t === 34 ? 2 : 1);

    flush(3.8, true);
    return canvas;
  };
})();
return icefloe_iso;
},
function(){
const tumbleweed_iso = (() => {
  // 回転草　12fps・60コマ
  const pal = {
    "K": "#3a2130",
    "H": "#874023",
    "J": "#b0622a",
    "O": "#d38731",
    "T": "#ffbf4e",
    "I": "#ffeb82"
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
  let S = 0.96, CX = 40, CY = 42;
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

    const a = t * Math.PI / 30;
    const hop = Math.abs(Math.sin(a * 2.5)) * 4.2;
    const ca = Math.cos(a), sa = Math.sin(a);
    const twigR = ["H", "J", "O", "T", "I"];
    function rotY(x, y, z) {
      return [x * ca + z * sa, y, -x * sa + z * ca + hop];
    }
    const rings = [
      [18.5, 0.2, 0.0, 0.0, 0.2], [17.8, -0.5, 0.6, 0.4, 1.0],
      [19.2, 0.8, 1.2, -0.2, 2.1], [16.5, 1.1, 0.3, 0.7, 0.5],
      [17.2, -0.9, 1.7, 0.1, 1.4], [14.8, 0.4, 2.2, -0.5, 2.8],
      [13.5, -1.2, 0.9, 0.9, 0.9], [15.8, 0.1, 2.7, 0.6, 1.7],
      [19.8, -0.3, 1.4, -0.8, 3.2], [11.8, 0.7, 0.5, 1.2, 2.4]
    ];
    for (let rIdx = 0; rIdx < rings.length; rIdx++) {
      const [rad, tiltX, yaw, off, ph] = rings[rIdx];
      const cx0 = Math.cos(yaw), sy0 = Math.sin(yaw);
      const tx0 = Math.cos(tiltX), tz0 = Math.sin(tiltX);
      const segs = 12;
      for (let i = 0; i < segs; i++) {
        const u0 = (i / segs) * Math.PI * 2 + ph;
        const u1 = ((i + 1) / segs) * Math.PI * 2 + ph;
        const w0 = 1 + 0.1 * Math.sin(u0 * 3 + rIdx);
        const w1 = 1 + 0.1 * Math.sin(u1 * 3 + rIdx);
        let x0 = Math.cos(u0) * rad * w0, y0 = Math.sin(u0) * rad * w0, z0 = Math.sin(u0 * 2 + off) * 3.5;
        let x1 = Math.cos(u1) * rad * w1, y1 = Math.sin(u1) * rad * w1, z1 = Math.sin(u1 * 2 + off) * 3.5;
        let ny0 = y0 * tx0 - z0 * tz0, nz0 = y0 * tz0 + z0 * tx0;
        let ny1 = y1 * tx0 - z1 * tz0, nz1 = y1 * tz0 + z1 * tx0;
        const p0 = rotY(x0 * cx0 - ny0 * sy0, x0 * sy0 + ny0 * cx0, nz0);
        const p1 = rotY(x1 * cx0 - ny1 * sy0, x1 * sy0 + ny1 * cx0, nz1);
        const radT = (rIdx < 5) ? 1.0 : 0.85;
        cap(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], radT, radT, twigR, 10, { noInk: 1 });
      }
    }
    for (let k = 0; k < 6; k++) {
      const ang = k * 1.047 + 0.3;
      const elev = (k % 2 ? 0.45 : -0.35);
      const p0 = rotY(Math.cos(ang) * 16, Math.sin(ang) * 16, Math.sin(elev) * 14);
      const p1 = rotY(Math.cos(ang) * 22.5, Math.sin(ang) * 22.5, Math.sin(elev) * 19.5);
      cap(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], 0.9, 0.5, ["J", "O", "T", "I"], 12, { noInk: 1 });
    }

    flush(9, false);
    return canvas;
  };
})();
return tumbleweed_iso;
},
function(){
const cattail_plain_iso = (() => {
  // ガマの穂　12fps・72コマ
  const pal = {
    "K": "#271821",
    "H": "#61272c",
    "J": "#904025",
    "O": "#be6225",
    "T": "#ed9d47",
    "V": "#163632",
    "N": "#276032",
    "U": "#5c9b24",
    "L": "#bedc41"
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
  let S = 1.08, CX = 41, CY = 50;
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

    const w = t * Math.PI / 36;
    const stemR = ["V", "N", "U", "L"];
    const headR = ["H", "J", "O", "T"];
    ell(0, 0, -17, 4.8, 4.4, 3.6, ["V", "N", "U"], 10);
    const sBend = Math.sin(w) * 4.5;
    let px = 0, py = 0, pz = -18;
    for (let i = 1; i <= 6; i++) {
      const q = i / 6;
      const nx = sBend * q * q, ny = Math.sin(w * 0.7) * 1.4 * q * q, nz = -18 + q * 46;
      cap(px, py, pz, nx, ny, nz, 1.5 - q * 0.3, 1.4 - q * 0.3, stemR, 15, { noInk: 1 });
      px = nx; py = ny; pz = nz;
    }
    const b0x = sBend * 0.56, b0y = Math.sin(w * 0.7) * 0.8;
    const b1x = sBend * 0.90, b1y = Math.sin(w * 0.7) * 1.25;
    cap(b0x, b0y, 9.5, b1x, b1y, 24.5, 4.4, 4.2, headR, 20, {
      fn: (h, wb, wc, wz, nx, ny, nz, nd, x, y) => {
        const v = (Math.sin(h * 1.8) * Math.cos(wb * 2.1) > 0.5) ? -0.15 : 0;
        return shade(headR, nd + v, x, y);
      }
    });
    cap(b1x, b1y, 25.5, sBend * 1.15, Math.sin(w * 0.7) * 1.5, 32.0, 0.9, 0.5, ["H", "J"], 21, { noInk: 1 });
    const leaves = [
      [-14, 7, 17, -0.4, 1.1], [15, -6, 13, -0.9, 1.0],
      [-6, -13, 11, 0.6, 0.85], [9, 12, 8, 1.2, 0.9]
    ];
    for (let li = 0; li < leaves.length; li++) {
      const [tx, ty, tz, phase, thick] = leaves[li];
      const sw = Math.sin(w + phase) * 3.8;
      let lx = 0, ly = 0, lz = -16;
      for (let s = 1; s <= 5; s++) {
        const q = s / 5, arc = Math.sin(q * Math.PI * 0.82);
        const nx = (tx + sw * q) * Math.pow(q, 0.95);
        const ny = (ty + sw * 0.4 * q) * Math.pow(q, 0.95);
        const nz = -16 + (tz + 16) * arc;
        const r = thick * (1.8 - q * 1.25);
        cap(lx, ly, lz, nx, ny, nz, r, Math.max(0.45, r - 0.2), stemR, 30 + li, { noInk: 1 });
        lx = nx; ly = ny; lz = nz;
      }
    }

    flush(3.5, true);
    return canvas;
  };
})();
return cattail_plain_iso;
},
function(){
const stonearch_iso = (() => {
  // 石のアーチ　12fps・84コマ
  const pal = {
    "K": "#241d30",
    "D": "#443746",
    "B": "#6e6070",
    "S": "#988c92",
    "A": "#cbbfb4",
    "C": "#efe3ce",
    "V": "#144832",
    "N": "#1a7c42",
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
  let S = 0.92, CX = 41, CY = 43;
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

    const stoneR = ["D", "B", "S", "A", "C"];
    const mossR = ["V", "N", "U", "L"];
    function ashlar(lx, ly, lz, nx, ny, nz, nd, f, px, py) {
      const row = Math.floor((lz + 40) / 5.5);
      const off = (row % 2) * 5;
      const mortar = Math.abs((lz + 40) % 5.5) < 0.65 ||
        (Math.abs(ny) > 0.5 && Math.abs((lx + off + 40) % 10) < 0.65) ||
        (Math.abs(nx) > 0.5 && Math.abs((ly + off + 40) % 10) < 0.65);
      if (mortar) return "D";
      return shade(stoneR, nd, px, py);
    }
    for (const sgn of [-1, 1]) {
      const px = sgn * 16.5;
      box(px, 0, -18.5, 6.2, 8.2, 3.2, stoneR, sgn > 0 ? 10 : 11, { fn: ashlar, bevel: "C" });
      box(px, 0, -3.5, 5.0, 6.8, 12.2, stoneR, sgn > 0 ? 12 : 13, { fn: ashlar });
      box(px, 0, 10.2, 5.8, 7.6, 2.2, stoneR, sgn > 0 ? 14 : 15, { fn: ashlar, bevel: "C" });
    }
    // Fixed radial rotation: ry = Math.PI/2 - a gives smooth true Roman stone arch!
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI * (i / 8);
      const isKey = i === 4;
      const bx = Math.cos(a) * 16.5;
      const bz = 11.5 + Math.sin(a) * 14.5;
      const hr = isKey ? 4.4 : 3.5;
      const hw = isKey ? 5.6 : 4.5;
      const hd = isKey ? 7.6 : 6.7;
      box(bx, 0, bz, hr, hd, hw, stoneR, 20 + i, {
        rot: [0, Math.PI / 2 - a, 0],
        fn: (lx, ly, lz, nx, ny, nz, nd, f, x, y) => {
          if (Math.abs(lx) > hr - 0.6) return "D";
          return shade(stoneR, nd, x, y);
        }
      });
    }
    ell(-13.5, 3.0, 23.0, 4.6, 4.4, 2.2, mossR, 40, { noInk: 1 });
    ell(-15.5, 4.0, 19.5, 3.2, 3.2, 2.2, mossR, 40, { noInk: 1 });
    ell(18.0, 4.0, 1.5, 3.4, 3.6, 3.2, mossR, 41, { noInk: 1 });
    ell(-19.5, 5.2, -16.2, 3.8, 3.6, 2.2, mossR, 42, { noInk: 1 });

    const drops = [[12, -5.5, 19.0], [19, -4.5, 19.0], [22, -6.0, 18.5], [46, 5.2, 18.5], [50, 6.2, 18.0]];
    for (const [start, dx, zStart] of drops) {
      const k = t - start;
      if (k < 0 || k > 18) continue;
      const gz = zStart - k * k * 0.12;
      if (gz > -20) {
        dot3(dx, 3.2, gz, k > 12 ? "A" : "S", 0, 50);
        dot3(dx + 0.8, 3.0, gz - 1.0, "B", 0, 50);
      }
    }

    flush(3.4, true);
    return canvas;
  };
})();
return stonearch_iso;
},
function(){
const chimney_iso = (() => {
  // 煙突　12fps・64コマ
  const pal = {
    "K": "#271821",
    "B": "#826883",
    "A": "#afa8c5",
    "C": "#dedff5",
    "W": "#fffcf5",
    "H": "#63273a",
    "J": "#963331",
    "O": "#c85330",
    "T": "#e67744",
    "I": "#fdb65c",
    "s": "#af4227"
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
  let S = 0.84, CX = 41, CY = 48;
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
    const t = frame % 64;

    const brickR = ["H", "J", "O", "T", "I"];
    function brickPat(lx, ly, lz, nx, ny, nz, nd, f, px, py) {
      if (f === 5) return shade(["O", "T", "I"], nd, px, py);
      const row = Math.floor((lz + 40) / 4.2);
      const off = (row % 2) * 4.5;
      const mH = Math.abs((lz + 40) % 4.2) < 0.65;
      const mV = f === 3 ? Math.abs((lx + off + 40) % 9.0) < 0.65
               : f === 1 ? Math.abs((ly + off + 40) % 9.0) < 0.65 : false;
      if (mH || mV) return "H";
      const tint = (Math.sin(row * 3.1 + (f === 3 ? Math.floor((lx + off) / 9) : Math.floor((ly + off) / 9)) * 2.3) > 0.65) ? -0.18 : 0;
      return shade(brickR, nd + tint, px, py);
    }
    box(0, 0, -5, 11.2, 11.2, 16.5, brickR, 10, { fn: brickPat });
    box(0, 0, 11.8, 13.8, 13.8, 3.6, brickR, 12, { fn: brickPat, bevel: "I" });
    box(0, 0, 15.1, 8.8, 8.8, 0.7, ["K"], 14, { noInk: 1 });
    box(0, 0, 14.9, 10.6, 10.6, 0.4, ["H", "J"], 13, {
      noInk: 1,
      fn: (lx, ly) => (Math.abs(lx) < 8.4 && Math.abs(ly) < 8.4) ? null : "H"
    });
    const smokeR = ["B", "A", "C", "W"];
    for (let j = 1; j >= 0; j--) {
      const k = (t + j * 32) % 64;
      if (k > 61) continue;
      const sz = 0.25 + 0.78 * Math.sin(Math.PI * k / 64);
      const sx = -2.0 + Math.sin(k * 0.14) * 3.0 + k * 0.14;
      const sy = -k * 0.08;
      const pzz = 18.5 + k * 0.40;
      ell(sx, sy, pzz, 6.2 * sz, 5.4 * sz, 4.6 * sz, smokeR, 30 + j * 3, { noInk: 1 });
      ell(sx - 3.6 * sz, sy + 1.5 * sz, pzz - 0.8 * sz, 4.4 * sz, 4.0 * sz, 3.6 * sz, smokeR, 31 + j * 3, { noInk: 1 });
      ell(sx + 3.8 * sz, sy - 1.2 * sz, pzz + 1.1 * sz, 4.8 * sz, 4.0 * sz, 3.8 * sz, smokeR, 32 + j * 3, { noInk: 1 });
    }

    flush(3.5, true);
    return canvas;
  };
})();
return chimney_iso;
},
function(){
const doghouse_iso = (() => {
  // 犬小屋　12fps・72コマ
  const pal = {
    "K": "#291524",
    "D": "#403047",
    "M": "#751e2e",
    "E": "#ab2333",
    "R": "#d93837",
    "P": "#ff8462",
    "H": "#783725",
    "J": "#a84e29",
    "O": "#cf722e",
    "T": "#ef9945",
    "I": "#ffdc98",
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
  let S = 0.84, CX = 40, CY = 42;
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

    const woodR = ["H", "J", "O", "T", "I"];
    const roofR = ["M", "E", "R", "P"];
    const breeze = Math.sin(t * Math.PI / 18) * (0.14 + 0.14 * Math.sin(t * Math.PI / 72));
    function plank(lx, ly, lz, nx, ny, nz, nd, f, px, py) {
      if (Math.abs((lz + 40) % 4.4) < 0.55) return "H";
      return shade(woodR, nd, px, py);
    }
    box(0, 0, -5, 16.5, 14.5, 11.5, woodR, 10, {
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        if (f === 1) {
          const inArch = (Math.abs(ly) < 6.0 && lz < -1.5) || (Math.hypot(ly, lz + 1.5) < 6.0 && lz >= -1.5);
          if (inArch) return (lz < -8.0 && Math.abs(ly) < 4.5) ? "D" : "K";
          const rim = (Math.abs(ly) < 7.2 && lz < -1.5) || (Math.hypot(ly, lz + 1.5) < 7.2 && lz >= -1.5);
          if (rim) return shade(["H", "J", "O"], nd + 0.2, px, py);
        }
        return plank(lx, ly, lz, nx, ny, nz, nd, f, px, py);
      }
    });
    tri([16.5, -14.5, 6.5], [16.5, 14.5, 6.5], [16.5, 0, 20.5], woodR, 12, { fn: plank, twoSided: true });
    tri([-16.5, 14.5, 6.5], [-16.5, -14.5, 6.5], [-16.5, 0, 20.5], woodR, 12, { twoSided: true });
    function shingle(wx, wy, wz, nx, ny, nz, nd, px, py) {
      if (Math.abs((wx + 40) % 4.5) < 0.65) return "M";
      return shade(roofR, nd, px, py);
    }
    quad([-19.5, 17.5, 4.5], [19.5, 17.5, 4.5], [19.5, 0, 22.8], [-19.5, 0, 22.8], roofR, 20, { twoSided: true, fn: shingle });
    quad([-19.5, 0, 22.8], [19.5, 0, 22.8], [19.5, -17.5, 4.5], [-19.5, -17.5, 4.5], roofR, 21, { twoSided: true, fn: shingle });
    cap(19.5, 17.5, 4.5, 19.5, 0, 22.8, 1.4, 1.4, roofR, 22, { noInk: 1 });
    cap(19.5, -17.5, 4.5, 19.5, 0, 22.8, 1.4, 1.4, ["M", "E", "R"], 22, { noInk: 1 });
    cap(-19.8, 0, 23.0, 19.8, 0, 23.0, 1.6, 1.6, ["E", "R", "P"], 23, { noInk: 1 });
    const tx = 18.0, tzBase = 10.5;
    const sw = Math.sin(breeze * 2.2) * 2.5;
    box(tx + Math.abs(sw) * 0.2, sw, tzBase - 1.5, 0.9, 4.6, 2.3, ["J", "O", "T", "I", "F"], 30, {
      rot: [breeze * 0.7, 0, 0], bevel: "F"
    });
    dot3(tx, sw * 0.4, tzBase + 1.4, "H", 0, 31);

    flush(3.5, true);
    return canvas;
  };
})();
return doghouse_iso;
},
function(){
const pyramid_iso = (() => {
  // ピラミッド　12fps・72コマ
  const pal = {
    "K": "#39212c",
    "H": "#753326",
    "J": "#9d4c21",
    "O": "#c46a27",
    "T": "#ec9233",
    "G": "#fdb441",
    "Y": "#ffeaa0",
    "I": "#ffd071",
    "F": "#fffbd6"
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
  let S = 0.68, CX = 41, CY = 45;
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
    const rise = pulse(t, 9, 29, 44, 65) * 6.8;
    const sandR = ["H", "J", "O", "T", "G", "Y"];
    const base = 24.0, top = 28.0, bz = -14.0;
    function blockPat(wx, wy, wz, nx, ny, nz, nd, px, py) {
      const row = Math.floor((wz + 40) / 4.2);
      const off = (row % 2) * 4.5;
      const mH = Math.abs((wz + 40) % 4.2) < 0.65;
      const mV = Math.abs(ny) > 0.4 ? Math.abs((wx + off + 40) % 8.5) < 0.65 : Math.abs((wy + off + 40) % 8.5) < 0.65;
      if (mH || mV) return nd > 0 ? "J" : "H";
      const bonus = (wz > 16 && nd > 0) ? 0.28 : 0;
      const jitter = Math.sin(row * 2.7 + Math.floor((wx + wy + off) / 8.5) * 1.9) * 0.14;
      return shade(sandR, nd + bonus + jitter, px, py);
    }
    const pFL = [-base, base, bz], pFR = [base, base, bz], pBR = [base, -base, bz];
    const apex = [0, 0, top];
    // Fixed winding + twoSided so sunlit left face (+Y) and dark right face (+X) BOTH render crisp!
    tri(pFL, pFR, apex, sandR, 10, {
      twoSided: true,
      fn: (wx, wy, wz, nx, ny, nz, nd, px, py) => {
        if (Math.abs(wx) < 5.2 && wz < bz + 10.0) {
          if (wz > bz + rise) return "K";
          return shade(["J", "O", "T", "G"], nd + 0.1, px, py);
        }
        return blockPat(wx, wy, wz, nx, ny, nz, Math.abs(nd) + 0.30, px, py);
      }
    });
    tri(pFR, pBR, apex, sandR, 11, {
      twoSided: true,
      fn: (wx, wy, wz, nx, ny, nz, nd, px, py) => blockPat(wx, wy, wz, nx, ny, nz, -Math.abs(nd) - 0.18, px, py)
    });
    // Sunlit ridge highlight separating the two faces
    cap(0, 0, top, base, base, bz, 0.9, 0.9, ["T", "G", "Y", "F"], 15, { noInk: 1 });
    // Heavy sliding stone slab door lifting up from doorway
    if (rise > 0.2) {
      box(0, 21.6 - rise * 0.42, bz + 4.5 + rise, 4.8, 1.8, 4.2, ["H", "J", "O", "T", "I"], 20);
    }

    flush(3.5, true);
    return canvas;
  };
})();
return pyramid_iso;
},
function(){
const gazebo_iso = (() => {
  // あずまや　12fps・78コマ
  const pal = {
    "K": "#271821",
    "C": "#8dd29a",
    "W": "#fffcf5",
    "H": "#5a2930",
    "J": "#883e23",
    "O": "#b7652b",
    "T": "#e39239",
    "G": "#ffbd32",
    "I": "#ffdc98",
    "Q": "#153548",
    "Z": "#11605f",
    "X": "#1a9780"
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
  let S = 0.94, CX = 41, CY = 43;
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
    const t = frame % 78;

    function pulse(t, a, b, c, d) {
      return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
    }
    const woodR = ["H", "J", "O", "T", "I"];
    const roofR = ["Q", "Z", "X", "C"];
    const R = 19.5;
    cyl(0, 0, -18, -12, R, R, woodR, 10, {
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        if (f === 5) return Math.abs((lx + 40) % 4) < 0.5 ? "O" : shade(["O", "T", "I"], nd, px, py);
        if (Math.abs((lz + 40) % 3) < 0.5) return "H";
        return shade(woodR, nd, px, py);
      }
    });
    const posts = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      posts.push([Math.cos(a) * (R - 2.6), Math.sin(a) * (R - 2.6)]);
    }
    for (let i = 0; i < 8; i++) {
      const [px, py] = posts[i];
      cap(px, py, -12, px, py, 7, 1.35, 1.35, woodR, 15 + i, { noInk: 1 });
      if (i !== 0) {
        const [nx, ny] = posts[(i + 1) % 8];
        cap(px, py, -4.5, nx, ny, -4.5, 1.0, 1.0, woodR, 25, { noInk: 1 });
        cap(px, py, -8.5, nx, ny, -8.5, 0.7, 0.7, ["H", "J", "O"], 26, { noInk: 1 });
      }
    }
    const eaveR = R + 3.8, eaveZ = 6.0, peakZ = 24.5;
    for (let i = 0; i < 8; i++) {
      const a0 = (i / 8) * Math.PI * 2, a1 = ((i + 1) / 8) * Math.PI * 2;
      tri([Math.cos(a0) * eaveR, Math.sin(a0) * eaveR, eaveZ],
          [Math.cos(a1) * eaveR, Math.sin(a1) * eaveR, eaveZ],
          [0, 0, peakZ], roofR, 35 + i, {
        twoSided: true,
        fn: (wx, wy, wz, nx, ny, nz, nd, x, y) => {
          if (wz < eaveZ + 2.0) return "Q";
          const seam = Math.abs(Math.atan2(wy, wx) - a0) < 0.08 || Math.abs(Math.atan2(wy, wx) - a1) < 0.08;
          if (seam) return "Q";
          return shade(roofR, nd + 0.1, x, y);
        }
      });
    }
    ell(0, 0, peakZ + 2.0, 2.8, 2.8, 3.0, ["O", "T", "G", "I", "W"], 45, { noInk: 1 });
    const drips = [[-20, 12, 5], [20, 8, 21], [0, 22, 42]];
    for (const [dx, dy, off] of drips) {
      const k = t - off;
      if (k < 0 || k > 32) continue;
      const s = pulse(k, -1, 14, 25, 32);
      const dz = eaveZ - 1.5 - Math.max(0, k - 15) * Math.max(0, k - 15) * 0.14;
      if (s > 0.2 && dz > -20) {
        ell(dx, dy, dz, 1.5 * s, 1.5 * s, 2.2 * s, ["Q", "Z", "X", "C"], 50, { noInk: 1 });
        dot3(dx - 0.5, dy + 0.5, dz + 0.6, "W", 0, 51);
      }
    }

    flush(3.4, true);
    return canvas;
  };
})();
return gazebo_iso;
}
]);
