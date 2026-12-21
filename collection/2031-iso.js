window.pixelBatch("2031-iso",[
function(){
const walkietalkie_iso = (() => {
  // トランシーバー　12fps・54コマ
  const pal = {
    "K": "#151525",
    "D": "#2b2639",
    "B": "#494463",
    "S": "#8484a3",
    "A": "#afc3e2",
    "W": "#fffcf5",
    "M": "#7e1933",
    "R": "#f53a49",
    "P": "#ff837f",
    "O": "#ab5014",
    "T": "#de740d",
    "G": "#ffb91c",
    "Y": "#ffed6b",
    "V": "#19433b",
    "N": "#337357",
    "U": "#5aa661",
    "L": "#dcff7d"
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
  let S = 0.98, CX = 41, CY = 47;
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
    const send = pulse(t, 7, 11, 35, 40);
    const yelR = ["O", "T", "G", "Y"];
    const blkR = ["K", "D", "B", "S"];
    const levels = [2, 4, 5, 3, 2, 4];
    const bars = send > 0.65 ? levels[Math.floor(t / 2) % 6] : 0;

    // Long chunky black antenna on top-left (-X, 0) & rotary volume knob on top-right (+X)
    cap(-6.2, 0, 12.5, -6.2, 0, 31.0, 2.5, 1.4, blkR, 10);
    cyl(6.2, 0, 12.5, 19.2, 3.6, 3.2, blkR, 12);

    // Side grey PTT push-to-talk button on left side (-X)!
    const press = send * 1.4;
    box(-11.2 + press, 0, 2.0, 1.8, 4.2, 5.8, ["D", "B", "S", "A"], 15);

    // Rugged yellow-and-black handheld radio chassis (front face at +Y!)
    box(0, 0, -4.5, 10.6, 6.2, 17.5, yelR, 20, {
      bevel: "Y",
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        if (f === 3) {
          // Black protective top bezel strip + red LED transmit lamp
          if (lz > 13.8) {
            if (Math.abs(lx - 3.5) < 2.1 && Math.abs(lz - 15.6) < 1.2) {
              return send > 0.65 ? (lx > 2.8 && lz > 15.6 ? "W" : "R") : "M";
            }
            return "D";
          }
          // Black outer bumper corner edge
          if (Math.abs(lx) > 8.6 || lz < -14.8) return "D";
          // Recessed green LCD display panel
          if (Math.abs(lx) < 7.6 && lz > 2.0 && lz < 11.4) {
            if (Math.abs(lx) > 6.6 || lz < 3.0 || lz > 10.4) return "K";
            if (bars > 0 && lz > 3.6 && lz < 9.5) {
              const colIdx = Math.floor((lx + 6.0) / 2.2);
              if (colIdx >= 0 && colIdx < bars && (lz - 3.6) < (colIdx + 1) * 1.25 && ((lx + 6.0) % 2.2) < 1.5) return "L";
            }
            return lz > 7.5 ? "U" : (lz > 5.0 ? "N" : "V");
          }
          // Horizontal dark speaker grill slots on lower half
          if (Math.abs(lx) < 7.4 && lz > -12.0 && lz < -1.0) {
            return Math.abs(((lz + 20) % 2.6) - 1.3) < 0.65 ? "K" : "B";
          }
        }
        if (f === 1 || f === 2 || f === 5) {
          if (lz < -12 || Math.abs(ly) > 4.2 && f !== 5) return shade(blkR, nd, px, py);
          if (f === 5) return "D";
        }
        return shade(yelR, nd, px, py);
      }
    });

    flush(3.5, true);
    return canvas;
  };
})();
return walkietalkie_iso;
},
function(){
const flipphone_iso = (() => {
  // 折りたたみ携帯電話　12fps・72コマ
  const pal = {
    "K": "#271821",
    "D": "#403047",
    "B": "#565576",
    "S": "#8393b4",
    "A": "#afc3e2",
    "C": "#9ce1ff",
    "W": "#fffcf5",
    "M": "#781734",
    "E": "#ba1435",
    "R": "#f3374e",
    "P": "#ff9090",
    "U": "#45b547",
    "L": "#aced55",
    "Z": "#176bc3",
    "X": "#55c6fd",
    "n": "#ccffff"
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
  let S = 0.96, CX = 41, CY = 48;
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
    const fold = pulse(t, 6, 24, 29, 45);
    const lit = t >= 45 && t < 69;
    const redR = ["M", "E", "R", "P"];
    const silverR = ["B", "S", "A", "W"];

    // Flat lower keypad base lying in isometric plane!
    box(0, 7.5, -5.5, 11.0, 14.5, 2.4, redR, 10, {
      bevel: "P",
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        if (f === 5) {
          // Circular D-pad navigation button near hinge (-Y side of base)
          const dd = Math.hypot(lx, ly + 8.5);
          if (dd < 4.5) return dd < 1.8 ? (lit ? "C" : "S") : "A";
          if (Math.abs(lx - 6.0) < 1.8 && Math.abs(ly + 8.5) < 1.4) return "R";
          if (Math.abs(lx + 6.0) < 1.8 && Math.abs(ly + 8.5) < 1.4) return "U";
          // 12 crisp keypad keys (3 cols x 4 rows)
          if (Math.abs(lx) < 8.4 && ly > -2.5 && ly < 11.8) {
            const c = (lx + 8.4) % 5.6;
            const r = (ly + 2.5) % 3.5;
            if (c < 4.5 && r < 2.6) return lit ? "n" : "C";
          }
          return "E";
        }
        return shade(redR, nd, px, py);
      }
    });

    // Glossy silver hinge barrel connecting base and upper flip lid
    cap(-9.5, -7.2, -3.5, 9.5, -7.2, -3.5, 2.6, 2.6, silverR, 15, { noInk: 1 });

    // Hinged upper screen lid rotating forward & back up!
    const ang = -0.18 + fold * 1.12; // 0 = open upright, +1.12 = tilted forward closing!
    const len = 14.2;
    const midY = -7.2 + Math.sin(ang) * len;
    const midZ = -3.5 + Math.cos(ang) * len;
    box(0, midY, midZ, 10.8, 2.0, 13.8, redR, 20, {
      rot: [ang, 0, 0],
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        if (f === 3) {
          // Small top earpiece slit
          if (lz > 10.2 && Math.abs(lx) < 3.5 && Math.abs(lz - 11.2) < 0.7) return "D";
          // Glowing lime indicator LED at corner
          if (lit && Math.abs(lx - 7.5) < 1.2 && Math.abs(lz - 11.2) < 1.2) return "L";
          // Recessed LCD screen glass
          if (Math.abs(lx) < 8.2 && Math.abs(lz + 0.5) < 8.2) {
            if (Math.abs(lx) > 7.2 || Math.abs(lz + 0.5) > 7.2) return "D";
            if (lit) {
              const diag = (lx + lz) * 0.25;
              return Math.sin(diag) > 0.5 ? "W" : (lx - lz > 2 ? "C" : (lz > 1 ? "X" : "Z"));
            }
            return (lx + lz > 2) ? "S" : "B";
          }
          return "E";
        }
        return shade(redR, nd, px, py);
      }
    });

    flush(3.4, true);
    return canvas;
  };
})();
return flipphone_iso;
},
function(){
const simcard_iso = (() => {
  // SIMカード　12fps・66コマ
  const pal = {
    "K": "#271821",
    "D": "#403047",
    "S": "#8393b4",
    "A": "#afc3e2",
    "C": "#dfefff",
    "W": "#fffcf5",
    "H": "#7a372a",
    "O": "#a75a1a",
    "T": "#e28b1a",
    "G": "#ffc83c",
    "Y": "#ffef82",
    "I": "#ffe89a"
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
  let S = 0.9, CX = 45, CY = 40;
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
    const t = frame % 66;

    function pulse(t, a, b, c, d) {
      return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
    }
    const whtR = ["S", "A", "C", "W"];
    const goldR = ["H", "O", "T", "G", "Y", "I"];
    const sweep = t * 1.15 - 18;

    // Thick white beveled isometric SIM card with clipped top-right (+X, -Y) corner!
    box(0, 0, 0, 18.5, 22.0, 2.2, whtR, 10, {
      bevel: "W",
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        // Iconic chamfered corner cut on (+X, -Y) edge!
        if (lx - ly > 26.5) return null;
        if (f === 5) {
          // Large golden metallic contact pad area with brown separator grooves!
          if (Math.abs(lx + 1.0) < 12.2 && Math.abs(ly - 2.0) < 13.5) {
            const gx = lx + 1.0, gy = ly - 2.0;
            // Rounded corners on gold chip
            if (Math.abs(gx) > 10.2 && Math.abs(gy) > 11.5) return "W";
            // Inner dividing grooves separating 6 contact plates
            const groove = Math.abs(gx + 3.8) < 0.7 || Math.abs(gx - 3.8) < 0.7
                        || (Math.abs(gy - 4.2) < 0.7 && Math.abs(gx) > 3.2)
                        || (Math.abs(gy + 4.2) < 0.7 && Math.abs(gx) > 3.2)
                        || (Math.abs(gy) < 0.7 && Math.abs(gx) <= 3.8);
            if (groove) return "H";
            // Sweeping bright white/cyan sheen across gold plates!
            const d = (gx + gy * 0.65) - sweep;
            if (d > -2.5 && d < 1.2) return "W";
            if (d > -4.5 && d < 3.0) return "C";
            return (gx + gy < 0) ? "Y" : (gx < 3.5 ? "G" : "T");
          }
          return (Math.abs(lx) > 16.5 || Math.abs(ly) > 20.0) ? "C" : "W";
        }
        return shade(whtR, nd, px, py);
      }
    });
    if (t >= 26 && t <= 34) {
      const r = Math.round(2.5 * pulse(t, 25, 29, 31, 35));
      if (r > 0) sdot(39, 35, "W", r);
    }

    flush(3.4, true);
    return canvas;
  };
})();
return simcard_iso;
},
function(){
const rammodule_iso = (() => {
  // メモリーモジュール　12fps・60コマ
  const pal = {
    "K": "#141627",
    "D": "#272236",
    "B": "#44475d",
    "S": "#686d85",
    "A": "#afc3e2",
    "W": "#fffcf5",
    "H": "#783725",
    "O": "#cf722e",
    "G": "#ffbd32",
    "Y": "#fff38b",
    "I": "#ffdc98",
    "V": "#0e3c34",
    "N": "#166348",
    "U": "#1d9c65",
    "L": "#86ff96",
    "q": "#2d324b"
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
  let S = 0.96, CX = 41, CY = 40;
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

    const pcbR = ["V", "N", "U"];
    const chipR = ["K", "D", "B", "S"];
    const scanX = t * 1.15 - 32;

    // Standing green RAM PCB angled along X with 3D thickness!
    box(0, 0, 1.5, 27.5, 1.6, 11.5, pcbR, 10, {
      bevel: "L",
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        // Alignment notch cutout along bottom edge!
        if (lz < -7.5 && Math.abs(lx + 4.5) < 1.8) return null;
        if (f === 3) {
          // Gold edge connector fingers along bottom edge with scanning light!
          if (lz < -6.8) {
            if (((Math.floor(lx + 30)) % 2) === 0) {
              if (Math.abs(lx - scanX) < 3.5) return lz > -8.5 ? "W" : "Y";
              return lz > -8.5 ? "I" : "G";
            }
            return "V";
          }
          // Bright green vertical trace buses running from gold pins to DRAM chips
          const kChip = Math.floor((t - 8) / 6);
          if (lz > -6.8 && lz < -3.0 && Math.abs((lx + 26) % 8.8 - 4.4) < 0.7) {
            const idx = Math.floor((lx + 26) / 8.8);
            if (idx === kChip && t > 8 && t < 48) return "L";
            return "V";
          }
          // Tiny white capacitor/resistor dots
          if (lz > 7.8 && Math.abs((lx + 28) % 3.5) < 0.9) return "A";
          return shade(pcbR, nd, px, py);
        }
        return shade(pcbR, nd, px, py);
      }
    });

    // 6 raised matte-black DRAM memory chips aligned horizontally along front (+Y) face!
    for (let i = 0; i < 6; i++) {
      const cx = -21.0 + i * 8.4;
      const k = t - 8 - i * 6;
      box(cx, 2.2, 2.2, 3.1, 0.9, 4.6, chipR, 20 + i, {
        noInk: 1,
        fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
          if (f === 3 && lz > 3.2) return "B";
          if (k >= 0 && k <= 7 && f === 3 && Math.abs(lz + 2.0 - k * 0.8) < 1.2) return "L";
          return shade(chipR, nd, px, py);
        }
      });
    }

    flush(3.4, true);
    return canvas;
  };
})();
return rammodule_iso;
},
function(){
const motherboard_iso = (() => {
  // マザーボード　12fps・54コマ
  const pal = {
    "K": "#171926",
    "D": "#2f2c44",
    "B": "#565576",
    "S": "#8393b4",
    "A": "#afc3e2",
    "C": "#dfefff",
    "W": "#fffcf5",
    "M": "#7e1933",
    "R": "#f53a49",
    "P": "#ff837f",
    "H": "#783725",
    "O": "#cf722e",
    "G": "#ffbd32",
    "Y": "#fff38b",
    "N": "#12473f",
    "U": "#2d9272",
    "L": "#93ffc7",
    "Q": "#11263a",
    "Z": "#136362",
    "d": "#5bd4ff"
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
  let S = 0.78, CX = 41, CY = 43;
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

    const pcbR = ["Q", "N", "Z", "U"];
    const metR = ["D", "B", "S", "A", "C", "W"];
    const powerOn = t > 3 && t < 47;

    // Flat isometric deep teal-blue mainboard PCB with circuit trace shimmer!
    box(0, 0, -4.5, 22.0, 22.0, 2.0, pcbR, 10, {
      bevel: "U",
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        if (f === 5) {
          // Data pulse racing diagonally along traces
          const pulse = ((t - 6) % 24) * 1.4 - 14;
          if (Math.abs(lx - 2) < 1.2 && ly > -2 && ly < 14 && Math.abs(ly - pulse) < 2.8) return "L";
          if (Math.abs(ly + 1) < 1.2 && lx > -8 && lx < 12 && Math.abs(lx - pulse) < 2.8) return "L";
          if (Math.abs((lx + 20) % 6.0) < 0.6 || Math.abs((ly + 20) % 6.0) < 0.6) return "N";
          return "Z";
        }
        return shade(pcbR, nd, px, py);
      }
    });

    // Metallic rear I/O ports stacked along back-left (-X) edge
    box(-18.2, -11.5, 1.5, 3.6, 5.2, 4.2, metR, 12, { bevel: "W" });
    box(-18.2, 0.5, 0.8, 3.6, 4.6, 3.4, metR, 13, { bevel: "C" });
    box(-18.2, 12.0, 1.2, 3.6, 4.2, 3.8, metR, 14, { bevel: "C" });

    // Raised silver CPU socket square in upper-center
    box(-2.0, -7.5, -1.2, 7.2, 7.2, 1.6, metR, 18, {
      bevel: "W",
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        if (f === 5 && Math.abs(lx) < 5.2 && Math.abs(ly) < 5.2) return "B";
        return shade(metR, nd, px, py);
      }
    });

    // 4 raised vertical RAM DIMM slots along right (+X) side
    for (let i = 0; i < 4; i++) {
      box(10.0 + i * 2.8, -6.5, -0.5, 0.8, 8.8, 2.2, i % 2 ? ["D", "B"] : ["Q", "G", "Y"], 22 + i, { noInk: 1 });
    }
    // Two long cyan/black PCIe expansion slots along front-left (+Y) half
    box(-2.5, 8.2, -1.2, 10.2, 1.2, 1.8, ["Q", "Z", "d"], 28, { noInk: 1 });
    box(-2.5, 13.5, -1.4, 9.2, 1.2, 1.6, ["D", "B", "A"], 29, { noInk: 1 });

    // Round shiny silver CMOS coin cell battery
    cyl(12.5, 11.5, -2.5, -0.2, 4.2, 4.2, metR, 32, { noInk: 1 });

    // Tiny glowing red/pink power indicator LED!
    dot3(-11.5, 15.5, -1.8, powerOn ? "R" : "M", 1, 36);
    if (powerOn) dot3(-11.5, 15.5, -1.3, "P", 0, 36);
    if (t > 25 && t < 38) dot3(12.5, 11.5, 0.5, "Y", 0, 37);

    flush(3.4, true);
    return canvas;
  };
})();
return motherboard_iso;
},
function(){
const networkswitch_iso = (() => {
  // スイッチングハブ　12fps・48コマ
  const pal = {
    "K": "#141522",
    "D": "#202043",
    "B": "#204890",
    "S": "#2c6ac0",
    "A": "#549ae5",
    "C": "#88c1fa",
    "W": "#dcf8ff",
    "H": "#783725",
    "T": "#ef9945",
    "G": "#ffbd32",
    "Y": "#fff38b",
    "U": "#45b547",
    "L": "#aced55",
    "Q": "#104566",
    "a": "#363b63"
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
  let S = 0.96, CX = 41, CY = 42;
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

    const blueR = ["D", "B", "S", "A", "C"];

    // Sleek metallic blue rectangular network switch chassis
    box(0, 0, -2.0, 21.5, 11.5, 6.2, blueR, 10, {
      bevel: "W",
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        if (f === 3) {
          // 5 recessed RJ-45 Ethernet LAN ports with golden pins & blinking LEDs!
          if (Math.abs(lx) < 18.8) {
            const localX = lx + 18.8;
            const idx = Math.floor(localX / 7.5);
            const px0 = localX - idx * 7.5;
            const k = (t * (idx + 1) + idx * 9) % 48;
            // Status LED row above each port
            if (lz > 2.2 && lz < 3.8) {
              if (px0 > 1.0 && px0 < 2.6) return k < 32 ? "L" : "U";
              if (px0 > 4.2 && px0 < 5.8) return (k >= 18 && k < 39) ? "Y" : "H";
            }
            // Recessed LAN jack cavity
            if (px0 > 0.8 && px0 < 6.4 && lz > -4.2 && lz < 1.2) {
              if (lz > -0.2 && px0 > 1.6 && px0 < 5.6 && ((Math.floor(px0 * 2)) % 2 === 0)) return "G";
              if (lz < -2.2 && Math.abs(px0 - 3.6) < 1.2) return "a";
              return "K";
            }
          }
          return shade(blueR, nd, px, py);
        }
        if (f === 1) {
          // Side cooling ventilation louver slots
          if (Math.abs(ly) < 7.5 && Math.abs(lz) < 3.2 && ((Math.floor(ly + 10)) % 2 === 0)) return "D";
        }
        if (f === 5) {
          if (Math.abs(lx) > 19.5 || Math.abs(ly) > 9.5) return "A";
          return (lx + ly < -10) ? "W" : "C";
        }
        return shade(blueR, nd, px, py);
      }
    });
    // Four tiny dark rubber corner feet underneath
    for (const sx of [-17, 17]) for (const sy of [-8, 8]) {
      box(sx, sy, -8.8, 2.0, 2.0, 0.8, ["K", "D"], 15, { noInk: 1 });
    }

    flush(3.4, true);
    return canvas;
  };
})();
return networkswitch_iso;
},
function(){
const poweradapter_iso = (() => {
  // ACアダプター　12fps・60コマ
  const pal = {
    "K": "#17131e",
    "D": "#302c42",
    "B": "#484564",
    "S": "#666784",
    "A": "#9eabc9",
    "C": "#dfefff",
    "W": "#fffcf5",
    "N": "#1a7c42",
    "U": "#45b547",
    "L": "#aced55",
    "Q": "#104566"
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
  let S = 1.12, CX = 38, CY = 40;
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
    const dx = Math.sin(a) * 2.8, dz = Math.cos(a) * 1.6;
    const blkR = ["K", "D", "B", "S"];
    const metR = ["B", "S", "A", "C", "W"];
    const lit = t > 8 && t < 49;

    // Two flat shiny silver AC plug blades jutting up from top face!
    for (const sgn of [-1, 1]) {
      box(-9.0 + sgn * 4.2, -1.0, 14.5, 0.9, 2.6, 5.2, metR, 10 + (sgn > 0 ? 1 : 0), { bevel: "W" });
    }

    // Matte black compact power adapter brick body
    box(-9.0, -1.0, 2.0, 9.6, 7.6, 9.2, blkR, 15, {
      bevel: "S",
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        if (f === 3 && Math.abs(lx + 2.5) < 2.2 && Math.abs(lz - 3.5) < 1.6) {
          return lit ? (lz > 3.5 ? "W" : "L") : "N";
        }
        return shade(blkR, nd, px, py);
      }
    });
    // Rubber strain relief boot underneath
    cyl(-9.0, -1.0, -11.5, -7.2, 1.8, 2.8, blkR, 17, { noInk: 1 });

    // Swaying curved black DC cable looping out to right (+X) ending in cylindrical plug!
    let px = -9.0, py = -1.0, pz = -11.0;
    for (let i = 1; i <= 10; i++) {
      const u = i / 10;
      const nx = -9.0 + (29.0 + dx) * (1 - Math.cos(u * Math.PI)) * 0.5;
      const ny = -1.0 + Math.sin(u * Math.PI) * 7.5;
      const nz = -11.0 - Math.sin(u * Math.PI) * 11.5 + u * (16.0 + dz);
      cap(px, py, pz, nx, ny, nz, 1.5, 1.5, ["K", "D", "B"], 20, { noInk: 1 });
      px = nx; py = ny; pz = nz;
    }
    // Molded DC plug grip & shiny metal barrel tip
    cap(px, py, pz, px, py, pz + 7.2, 2.8, 2.5, blkR, 25);
    cap(px, py, pz + 7.2, px, py, pz + 13.0, 1.4, 1.4, metR, 26);

    flush(3.4, true);
    return canvas;
  };
})();
return poweradapter_iso;
},
function(){
const wirelesscharger_iso = (() => {
  // ワイヤレス充電器　12fps・48コマ
  const pal = {
    "K": "#191d36",
    "D": "#202949",
    "B": "#3b4663",
    "S": "#879ab9",
    "A": "#b4c6e2",
    "C": "#deecf8",
    "W": "#fffcfa",
    "Z": "#146aad",
    "X": "#12caeb",
    "n": "#bcffff"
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
  let S = 1, CX = 40, CY = 41;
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

    const run = t * Math.PI / 24;
    const navyR = ["K", "D", "B", "S"];
    const whtR = ["S", "A", "C", "W"];
    const lit = t >= 18 && t < 40;

    // Sleek circular dark-navy base body with circulating cyan LED band!
    cyl(0, 0, -6.5, 0.5, 22.0, 22.2, navyR, 10, {
      fn: (lx, ly, lz, nx, ny, nz, nd, s, px, py) => {
        if (s === 5) return "W";
        if (lz > 2.2 && lz < 4.5) {
          let ang = Math.atan2(ly, lx);
          let diff = (ang - run) % (Math.PI * 2);
          if (diff < 0) diff += Math.PI * 2;
          if (diff < 0.45) return "n";
          if (diff < 1.25) return "X";
          if (diff < 2.0) return "Z";
        }
        return shade(navyR, nd, px, py);
      }
    });

    // Crisp slightly beveled white top charging pad with lightning bolt emblem!
    cyl(0, 0, 0.5, 2.5, 21.8, 21.0, whtR, 15, {
      fn: (lx, ly, lz, nx, ny, nz, nd, s, px, py) => {
        if (s === 5) {
          // Subtle inner circular coil groove
          const r = Math.hypot(lx, ly);
          if (r > 16.5 && r < 17.5) return "C";
          // Crisp diagonal lightning bolt emblem (classic 2-triangle zigzag)
          const u = lx, v = ly;
          function inTri(px, py, ax, ay, bx, by, cx, cy) {
            const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
            const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
            const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
            const hasN = (d1 < 0) || (d2 < 0) || (d3 < 0);
            const hasP = (d1 > 0) || (d2 > 0) || (d3 > 0);
            return !(hasN && hasP);
          }
          const hit = inTri(u, v, 3.0, -11.5, -5.5, 1.5, 1.2, 1.5)
                   || inTri(u, v, -3.0, 11.5, 5.5, -1.5, -1.2, -1.5);
          if (hit) {
            return lit ? ((Math.abs(u) < 2.0 && Math.abs(v) < 3.0) ? "n" : "X") : "B";
          }
          if (r > 19.2) return "A";
          return "W";
        }
        return shade(whtR, nd, px, py);
      }
    });
    if (t >= 19 && t < 43) {
      dot3(0, 21.6, -2.5, "X", 1, 20);
      dot3(0, 21.6, -2.5, "n", 0, 20);
    }

    flush(3.6, true);
    return canvas;
  };
})();
return wirelesscharger_iso;
},
function(){
const flatbedscanner_iso = (() => {
  // スキャナー　12fps・72コマ
  const pal = {
    "K": "#1b172a",
    "D": "#403047",
    "B": "#4c526c",
    "S": "#7d8da3",
    "A": "#afbdcd",
    "C": "#dbe5ec",
    "W": "#fffdf6",
    "U": "#45b547",
    "L": "#aced55",
    "Z": "#295880",
    "X": "#559aca",
    "n": "#b1ffff"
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
  let S = 0.8, CX = 38, CY = 48;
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
    const scanRun = pulse(t, 6, 39, 43, 63);
    const barX = -13.0 + scanRun * 26.0;
    const whtR = ["B", "S", "A", "C", "W"];

    // Main white flatbed scanner base housing with recessed blue glass bed!
    box(0, 0, -6.5, 19.5, 15.0, 4.2, whtR, 10, {
      bevel: "W",
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        if (f === 5) {
          if (Math.abs(lx) < 16.0 && Math.abs(ly) < 11.8) {
            if (Math.abs(lx) > 14.8 || Math.abs(ly) > 10.6) return "D";
            // Bright cyan-white moving scan light bar beneath glass!
            if (t >= 5 && t < 65) {
              const d = Math.abs(lx - barX);
              if (d < 1.2) return "W";
              if (d < 3.0) return "n";
              if (d < 4.5) return "X";
            }
            return (lx + ly < -5) ? "X" : "Z";
          }
          return "W";
        }
        if (f === 3) {
          // Green status LED & front button strip
          if (Math.abs(lx - 10.5) < 1.8 && Math.abs(lz - 1.2) < 1.1) {
            return (t >= 5 && t < 65 && t % 10 < 6) ? "L" : "U";
          }
          if (Math.abs(lx - 5.5) < 1.6 && Math.abs(lz - 1.2) < 1.0) return "B";
        }
        return shade(whtR, nd, px, py);
      }
    });

    // Propped-open white scanner lid hinged along rear (-Y) edge!
    box(0, -21.0, 12.0, 19.5, 1.4, 15.2, whtR, 20, {
      rot: [-0.42, 0, 0],
      bevel: "W",
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        // White foam pressure pad on inner face of lid
        if (f === 3 && Math.abs(lx) < 15.0 && Math.abs(lz) < 11.5) return "C";
        return shade(whtR, nd, px, py);
      }
    });
    // Twin rear hinge brackets
    for (const sx of [-11, 11]) {
      box(sx, -14.8, -1.2, 2.2, 1.8, 2.0, ["B", "S", "A"], 25, { noInk: 1 });
    }

    flush(3.4, true);
    return canvas;
  };
})();
return flatbedscanner_iso;
},
function(){
const filamentprinter_iso = (() => {
  // 3Dプリンター　12fps・64コマ
  const pal = {
    "K": "#161726",
    "D": "#28263b",
    "B": "#494a61",
    "S": "#79809b",
    "A": "#afc3e2",
    "C": "#dfefff",
    "R": "#f53a49",
    "J": "#b84914",
    "O": "#ec5012",
    "T": "#ff8b22",
    "G": "#ffbd39",
    "X": "#24ccb8"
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
    const t = frame % 64;

    function pulse(t, a, b, c, d) {
      return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
    }
    const a = t * Math.PI / 32;
    const headX = -Math.cos(2 * a) * 8.5;
    const bedDrop = pulse(t, 5, 39, 44, 61) * 4.5;
    const blkR = ["K", "D", "B", "S"];
    const orgR = ["J", "O", "T", "G"];

    // Lower black electronics base deck with teal status LCD strip on front (+Y)!
    box(0, 0, -14.5, 19.0, 16.5, 4.2, blkR, 10, {
      bevel: "S",
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        if (f === 3) {
          if (lx > -14.0 && lx < -3.0 && Math.abs(lz) < 2.2) return "X";
          if (Math.abs(lx - 6.0) < 2.2 && Math.abs(lz) < 1.8) return "O";
        }
        return shade(blkR, nd, px, py);
      }
    });

    // Moving orange-rimmed heated print bed lowering gradually!
    box(0, 0, -5.5 - bedDrop, 13.5, 13.0, 1.4, orgR, 15, {
      bevel: "G",
      fn: (lx, ly, lz, nx, ny, nz, nd, f, px, py) => {
        if (f === 5) return (Math.abs((lx + 20) % 5) < 0.5 || Math.abs((ly + 20) % 5) < 0.5) ? "A" : "C";
        return shade(orgR, nd, px, py);
      }
    });

    // Sturdy vertical gantry uprights + top crossbar frame (black with orange corners!)
    box(-16.5, 0, 4.5, 2.2, 2.4, 15.5, blkR, 18);
    box(16.5, 0, 4.5, 2.2, 2.4, 15.5, blkR, 19);
    box(0, 0, 20.0, 18.8, 2.5, 2.2, orgR, 20, { bevel: "G" });

    // Horizontal X-axis rail + sliding orange extruder carriage & brass nozzle!
    box(0, 0, 6.5, 16.0, 1.4, 1.4, ["B", "S", "A"], 24, { noInk: 1 });
    box(headX, 1.6, 5.8, 3.6, 2.8, 4.0, orgR, 26, { bevel: "G" });
    cap(headX, 1.6, 2.0, headX, 1.6, -1.8, 1.6, 0.6, ["J", "G"], 27, { noInk: 1 });

    // Spinning orange filament spool mounted on top-left bracket!
    cap(-6.0, -5.5, 26.5, -6.0, -1.5, 26.5, 6.2, 6.2, orgR, 30, {
      fn: (h, wb, wc, wz, nx, ny, nz, nd, px, py) => {
        if (Math.hypot(wb, wc) < 2.2) return "D";
        if (Math.abs(Math.sin(Math.atan2(wc, wb) * 3 - a)) > 0.85) return "G";
        return shade(orgR, nd, px, py);
      }
    });
    // Orange filament strand curving down to moving print head
    cap(-2.0, -3.5, 24.0, headX, 1.6, 9.8, 0.7, 0.7, ["O", "T", "G"], 32, { noInk: 1 });

    flush(3.4, true);
    return canvas;
  };
})();
return filamentprinter_iso;
}
]);
