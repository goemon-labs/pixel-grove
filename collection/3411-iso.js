window.pixelBatch("3411-iso",[
function(){
const orbital_repair_pod_iso = (() => {
  // 軌道作業ポッド  12fps・24コマ

  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#1a1424","#8e580e","#ce8e16","#fac62c","#fff08a","#444c5e","#76829a","#b0bcd4","#e8f0fc","#1a304e","#3694da","#8ae0ff","#ffffff","#202230","#e84a30","#62f2ff"];
  const P = PAL_HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });
  const col = new Uint8Array(S * S);
  const zb = new Float32Array(S * S);
  const om = new Uint8Array(S * S);
  const pid = new Uint8Array(S * S);
  let ox0 = S * 0.5, oy0 = S * 0.5;
  let curPart = 1;
  let curOL = 1;

  function clear() {
    col.fill(0);
    zb.fill(-1e9);
    om.fill(0);
    pid.fill(0);
    curPart = 1;
    curOL = 1;
  }

  function proj(x, y, z) {
    return [ox0 + (x - y), oy0 + (x + y) * 0.5 - z];
  }

  function put(sx, sy, t, c, ol = curOL, pt = curPart) {
    const xi = sx | 0, yi = sy | 0;
    if (!c || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (t >= zb[i]) {
      zb[i] = t;
      col[i] = c;
      om[i] = ol;
      pid[i] = pt;
    }
  }

  function putRaw(sx, sy, c, ol = 0) {
    const xi = sx | 0, yi = sy | 0;
    if (!c || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (col[i] === 0) {
      col[i] = c;
      om[i] = ol;
    }
  }

  function putOver(sx, sy, c, ol = 0) {
    const xi = sx | 0, yi = sy | 0;
    if (!c || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    col[i] = c;
    if (ol) om[i] = ol;
  }

  function dot3(x, y, z, c, r = 0, ol = curOL) {
    const px = ox0 + (x - y);
    const py = oy0 + (x + y) * 0.5 - z;
    const t = (x + y + z) * 0.3333333;
    if (r <= 0.4) {
      put(Math.round(px), Math.round(py), t, c, ol);
      return;
    }
    const rr = r * r;
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= rr) put(Math.round(px + dx), Math.round(py + dy), t + 0.1, c, ol);
      }
    }
  }

  function line3(x0, y0, z0, x1, y1, z1, c, r = 0, ol = curOL) {
    const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const len = Math.max(Math.abs(dx - dy), Math.abs((dx + dy) * 0.5 - dz), 1);
    const steps = Math.ceil(len * 1.6);
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      dot3(x0 + dx * f, y0 + dy * f, z0 + dz * f, typeof c === "function" ? c(f) : c, r, ol);
    }
  }

  // Exact ray-AABB box in 2:1 iso: ray origin O(u,v) + t*(1,1,1), frontmost hit is tExit
  function box(x0, y0, z0, x1, y1, z1, fn, ol = curOL, pt = curPart) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const px = i & 1 ? x1 : x0;
      const py = i & 2 ? y1 : y0;
      const pz = i & 4 ? z1 : z0;
      const sx = ox0 + (px - py);
      const sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx;
      if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1);
    const sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1);
    const sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz = -v * 0.6666667;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3;
        const oy = -u * 0.5 + v3;
        const tEn = Math.max(x0 - ox, y0 - oy, z0 - oz);
        const tx1 = x1 - ox, ty1 = y1 - oy, tz1 = z1 - oz;
        const tEx = Math.min(tx1, ty1, tz1);
        if (tEn > tEx + 1e-4) continue;
        const i = sy * S + sx;
        if (tEx < zb[i]) continue;
        const hx = ox + tEx, hy = oy + tEx, hz = oz + tEx;
        let face = 0; // 0=top(+z), 1=left(+y), 2=right(+x)
        if (tz1 <= tx1 && tz1 <= ty1) face = 0;
        else if (ty1 <= tx1) face = 1;
        else face = 2;
        const c = typeof fn === "function" ? fn(face, hx, hy, hz) : fn[face];
        if (c) {
          zb[i] = tEx;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Convex half-space polyhedron: planes = [[nx,ny,nz,d,faceId], ...] keeping n.p <= d
  function poly(planes, bbox, fn, ol = curOL, pt = curPart) {
    const [bx0, by0, bz0, bx1, by1, bz1] = bbox;
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const px = i & 1 ? bx1 : bx0;
      const py = i & 2 ? by1 : by0;
      const pz = i & 4 ? bz1 : bz0;
      const sx = ox0 + (px - py);
      const sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx;
      if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1);
    const sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1);
    const sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    const np = planes.length;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz = -v * 0.6666667;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3;
        const oy = -u * 0.5 + v3;
        let tEn = -1e9, tEx = 1e9, hitFace = 0;
        for (let k = 0; k < np; k++) {
          const pl = planes[k];
          const nx = pl[0], ny = pl[1], nz = pl[2], d = pl[3];
          const denom = nx + ny + nz;
          const num = d - (nx * ox + ny * oy + nz * oz);
          if (Math.abs(denom) < 1e-6) {
            if (num < -1e-4) { tEn = 1e9; break; }
          } else {
            const t = num / denom;
            if (denom > 0) {
              if (t < tEx) { tEx = t; hitFace = pl[4] !== undefined ? pl[4] : k; }
            } else {
              if (t > tEn) tEn = t;
            }
          }
          if (tEn > tEx + 1e-4) break;
        }
        if (tEn > tEx + 1e-4) continue;
        const i = sy * S + sx;
        if (tEx < zb[i]) continue;
        const hx = ox + tEx, hy = oy + tEx, hz = oz + tEx;
        const hp = planes[hitFace] || planes[0];
        const c = fn(hitFace, hx, hy, hz, hp[0], hp[1], hp[2]);
        if (c) {
          zb[i] = tEx;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Exact ray-ellipsoid (also sphere & dome with zClip)
  function ellip(cx, cy, cz, rx, ry, rz, fn, ol = curOL, pt = curPart, opt = null) {
    const scx = ox0 + (cx - cy);
    const scy = oy0 + (cx + cy) * 0.5 - cz;
    const radX = rx + ry + 1;
    const radY = (rx + ry) * 0.5 + rz + 1;
    const sx0 = Math.max(2, Math.floor(scx - radX));
    const sx1 = Math.min(S - 3, Math.ceil(scx + radX));
    const sy0 = Math.max(2, Math.floor(scy - radY));
    const sy1 = Math.min(S - 3, Math.ceil(scy + radY));
    const irx2 = 1 / (rx * rx), iry2 = 1 / (ry * ry), irz2 = 1 / (rz * rz);
    const a = irx2 + iry2 + irz2;
    const zMin = opt && opt.zMin !== undefined ? opt.zMin : -1e9;
    const zMax = opt && opt.zMax !== undefined ? opt.zMax : 1e9;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz = -v * 0.6666667 - cz;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3 - cx;
        const oy = -u * 0.5 + v3 - cy;
        const b = ox * irx2 + oy * iry2 + oz * irz2;
        const cc = ox * ox * irx2 + oy * oy * iry2 + oz * oz * irz2 - 1;
        const disc = b * b - a * cc;
        if (disc < 0) continue;
        const sd = Math.sqrt(disc);
        let t = (-b + sd) / a;
        let hz = oz + t + cz;
        if (hz < zMin || hz > zMax) {
          t = (-b - sd) / a;
          hz = oz + t + cz;
          if (hz < zMin || hz > zMax) continue;
        }
        const i = sy * S + sx;
        if (t < zb[i]) continue;
        const px = ox + t, py = oy + t, pz = oz + t;
        const nx = px * irx2, ny = py * iry2, nz = pz * irz2;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        const c = fn(cx + px, cy + py, hz, nx / nLen, ny / nLen, nz / nLen, px / rx, py / ry, pz / rz);
        if (c) {
          zb[i] = t;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Axis-aligned tapered cylinder/cone along Z, X, or Y
  function cyl(axis, c0, c1, p0, p1, r0, r1, fn, ol = curOL, pt = curPart) {
    // axis: 2=Z (c0=cx,c1=cy,p=z), 0=X (c0=cy,c1=cz,p=x), 1=Y (c0=cx,c1=cz,p=y)
    const mr = Math.max(r0, r1);
    const b0 = [0, 0, 0], b1 = [0, 0, 0];
    if (axis === 2) { b0[0] = c0 - mr; b1[0] = c0 + mr; b0[1] = c1 - mr; b1[1] = c1 + mr; b0[2] = p0; b1[2] = p1; }
    else if (axis === 0) { b0[0] = p0; b1[0] = p1; b0[1] = c0 - mr; b1[1] = c0 + mr; b0[2] = c1 - mr; b1[2] = c1 + mr; }
    else { b0[0] = c0 - mr; b1[0] = c0 + mr; b0[1] = p0; b1[1] = p1; b0[2] = c1 - mr; b1[2] = c1 + mr; }
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const px = i & 1 ? b1[0] : b0[0];
      const py = i & 2 ? b1[1] : b0[1];
      const pz = i & 4 ? b1[2] : b0[2];
      const sx = ox0 + (px - py), sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx; if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy; if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1), sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1), sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    const len = p1 - p0 || 1e-4;
    const dr = (r1 - r0) / len;
    const a = 2 - dr * dr;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz0 = -v * 0.6666667;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3;
        const oy = -u * 0.5 + v3;
        const oz = oz0;
        let q0, q1, qp;
        if (axis === 2) { q0 = ox - c0; q1 = oy - c1; qp = oz; }
        else if (axis === 0) { q0 = oy - c0; q1 = oz - c1; qp = ox; }
        else { q0 = ox - c0; q1 = oz - c1; qp = oy; }
        // Cap at p1 (front cap)
        let bestT = -1e9, hitCap = 0;
        const tCap = p1 - qp;
        const capA = q0 + tCap, capB = q1 + tCap;
        if (capA * capA + capB * capB <= r1 * r1 + 1e-4) {
          bestT = tCap;
          hitCap = 1;
        }
        // Lateral tapered surface: (q0+t)^2 + (q1+t)^2 = (r0 + dr*(qp+t-p0))^2
        const rr0 = r0 + dr * (qp - p0);
        const b = (q0 + q1) - dr * rr0;
        const cc = q0 * q0 + q1 * q1 - rr0 * rr0;
        const disc = b * b - a * cc;
        if (a > 1e-4 && disc >= 0) {
          const tLat = (-b + Math.sqrt(disc)) / a;
          const pv = qp + tLat;
          if (pv >= p0 - 1e-4 && pv <= p1 + 1e-4 && tLat > bestT) {
            bestT = tLat;
            hitCap = 0;
          }
        }
        if (bestT <= -1e8) continue;
        const i = sy * S + sx;
        if (bestT < zb[i]) continue;
        const hx = ox + bestT, hy = oy + bestT, hz = oz + bestT;
        let nx, ny, nz, ang;
        if (hitCap) {
          nx = axis === 0 ? 1 : 0; ny = axis === 1 ? 1 : 0; nz = axis === 2 ? 1 : 0;
          ang = Math.atan2((axis === 2 ? hy : hz) - c1, (axis === 0 ? hy : hx) - c0);
        } else {
          const a0 = q0 + bestT, a1 = q1 + bestT;
          const rad = Math.hypot(a0, a1) || 1;
          const u0 = a0 / rad, u1 = a1 / rad, up = -dr;
          const nl = Math.hypot(u0, u1, up) || 1;
          if (axis === 2) { nx = u0 / nl; ny = u1 / nl; nz = up / nl; }
          else if (axis === 0) { nx = up / nl; ny = u0 / nl; nz = u1 / nl; }
          else { nx = u0 / nl; ny = up / nl; nz = u1 / nl; }
          ang = Math.atan2(a1, a0);
        }
        const pf = ((axis === 2 ? hz : axis === 0 ? hx : hy) - p0) / len;
        const c = fn(hitCap, hx, hy, hz, nx, ny, nz, pf, ang);
        if (c) {
          zb[i] = bestT;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Helper: regular n-gon prism along Z using poly()
  function ngonZ(cx, cy, z0, z1, r, n, rot, fn, ol = curOL, pt = curPart) {
    const planes = [
      [0, 0, 1, z1, 0],
      [0, 0, -1, -z0, 1]
    ];
    const rc = r * Math.cos(Math.PI / n);
    for (let k = 0; k < n; k++) {
      const a = rot + (k + 0.5) * (Math.PI * 2 / n);
      const nx = Math.cos(a), ny = Math.sin(a);
      planes.push([nx, ny, 0, nx * cx + ny * cy + rc, 2 + k]);
    }
    poly(planes, [cx - r, cy - r, z0, cx + r, cy + r, z1], fn, ol, pt);
  }

  // Helper: regular n-gon prism along X
  function ngonX(x0, x1, cy, cz, r, n, rot, fn, ol = curOL, pt = curPart) {
    const planes = [
      [1, 0, 0, x1, 0],
      [-1, 0, 0, -x0, 1]
    ];
    const rc = r * Math.cos(Math.PI / n);
    for (let k = 0; k < n; k++) {
      const a = rot + (k + 0.5) * (Math.PI * 2 / n);
      const ny = Math.cos(a), nz = Math.sin(a);
      planes.push([0, ny, nz, ny * cy + nz * cz + rc, 2 + k]);
    }
    poly(planes, [x0, cy - r, cz - r, x1, cy + r, cz + r], fn, ol, pt);
  }

  // Standard 3-direction upper-left iso light dot product
  function lit(nx, ny, nz) {
    return -0.52 * nx + 0.34 * ny + 0.78 * nz;
  }

  // Parametric dense torus/ring with arbitrary normal axis (nx,ny,nz)
  function ring3(cx, cy, cz, ux, uy, uz, vx, vy, vz, R, tubeR, fn, ol = curOL, pt = curPart) {
    const segs = Math.max(48, Math.ceil(R * 7));
    const nx0 = uy * vz - uz * vy, ny0 = uz * vx - ux * vz, nz0 = ux * vy - uy * vx;
    const prevP = curPart, prevO = curOL;
    curPart = pt; curOL = ol;
    for (let k = 0; k < segs; k++) {
      const a = (k / segs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const px = cx + (ux * ca + vx * sa) * R;
      const py = cy + (uy * ca + vy * sa) * R;
      const pz = cz + (uz * ca + vz * sa) * R;
      const rx = ux * ca + vx * sa, ry = uy * ca + vy * sa, rz = uz * ca + vz * sa;
      const c = fn(a, k, px, py, pz, rx, ry, rz, nx0, ny0, nz0);
      if (c) dot3(px, py, pz, c, tubeR, ol);
    }
    curPart = prevP; curOL = prevO;
  }

  // Exact rotated 3D box (local orthonormal axes U,V,W)
  function rbox(cx, cy, cz, hx, hy, hz, ux, uy, uz, vx, vy, vz, wx, wy, wz, fn, ol = curOL, pt = curPart) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const a = i & 1 ? hx : -hx, b = i & 2 ? hy : -hy, c = i & 4 ? hz : -hz;
      const px = cx + a * ux + b * vx + c * wx;
      const py = cy + a * uy + b * vy + c * wy;
      const pz = cz + a * uz + b * vz + c * wz;
      const sx = ox0 + (px - py), sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx; if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy; if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1), sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1), sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    const du = ux + uy + uz, dv = vx + vy + vz, dw = wx + wy + wz;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0, v3 = v * 0.3333333, oz = -v * 0.6666667 - cz;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0, ox = u * 0.5 + v3 - cx, oy = -u * 0.5 + v3 - cy;
        let tEn = -1e9, tEx = 1e9, fId = 0, fSgn = 1;
        const tests = [
          [ox * ux + oy * uy + oz * uz, du, hx, 0],
          [ox * vx + oy * vy + oz * vz, dv, hy, 1],
          [ox * wx + oy * wy + oz * wz, dw, hz, 2]
        ];
        for (let k = 0; k < 3; k++) {
          const [oL, dL, hL, id] = tests[k];
          if (Math.abs(dL) < 1e-6) {
            if (Math.abs(oL) > hL + 1e-4) { tEn = 1e9; break; }
          } else {
            let t0 = (-hL - oL) / dL, t1 = (hL - oL) / dL, sg = 1;
            if (t0 > t1) { const tmp = t0; t0 = t1; t1 = tmp; sg = -1; }
            if (t0 > tEn) tEn = t0;
            if (t1 < tEx) { tEx = t1; fId = id; fSgn = sg; }
          }
          if (tEn > tEx + 1e-4) break;
        }
        if (tEn > tEx + 1e-4) continue;
        const i = sy * S + sx;
        if (tEx < zb[i]) continue;
        const px = ox + tEx, py = oy + tEx, pz = oz + tEx;
        const lu = px * ux + py * uy + pz * uz;
        const lv = px * vx + py * vy + pz * vz;
        const lw = px * wx + py * wy + pz * wz;
        const nx = fId === 0 ? ux * fSgn : fId === 1 ? vx * fSgn : wx * fSgn;
        const ny = fId === 0 ? uy * fSgn : fId === 1 ? vy * fSgn : wy * fSgn;
        const nz = fId === 0 ? uz * fSgn : fId === 1 ? vz * fSgn : wz * fSgn;
        const colOut = fn(fId, lu, lv, lw, nx, ny, nz);
        if (colOut) { zb[i] = tEx; col[i] = colOut; om[i] = ol; pid[i] = pt; }
      }
    }
  }

  // Soft textured 3D parallelogram/quad (for solar sails, wings, fins, holo planes)
  function quad3(ax, ay, az, ux, uy, uz, vx, vy, vz, nu, nv, fn, ol = curOL, pt = curPart) {
    for (let j = 0; j <= nv; j++) {
      const fv = j / nv;
      for (let i = 0; i <= nu; i++) {
        const fu = i / nu;
        const x = ax + ux * fu + vx * fv;
        const y = ay + uy * fu + vy * fv;
        const z = az + uz * fu + vz * fv;
        const c = fn(fu, fv, x, y, z);
        if (c) {
          const sx = Math.round(ox0 + (x - y));
          const sy = Math.round(oy0 + (x + y) * 0.5 - z);
          put(sx, sy, (x + y + z) * 0.3333333, c, ol, pt);
        }
      }
    }
  }

  function finish(olColor = 1, creaseDelta = 0) {
    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        let c = col[i];
        if (!c) {
          if ((x > 0 && om[i - 1]) || (x < S - 1 && om[i + 1]) ||
              (y > 0 && om[i - S]) || (y < S - 1 && om[i + S])) {
            c = olColor;
          }
        } else if (creaseDelta > 0 && om[i] && pid[i]) {
          const p = pid[i], z = zb[i];
          if ((x > 0 && pid[i - 1] && pid[i - 1] !== p && zb[i - 1] - z > creaseDelta) ||
              (x < S - 1 && pid[i + 1] && pid[i + 1] !== p && zb[i + 1] - z > creaseDelta) ||
              (y > 0 && pid[i - S] && pid[i - S] !== p && zb[i - S] - z > creaseDelta) ||
              (y < S - 1 && pid[i + S] && pid[i + S] !== p && zb[i + S] - z > creaseDelta)) {
            c = olColor;
          }
        }
        px32[i] = c ? P[c] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }


  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 1.4;
    const extL = Math.sin(ph * 2) * 3.0 + 1.5;
    const extR = Math.sin(ph * 2 + Math.PI) * 3.0 + 1.5;
    clear();
    ox0 = 40;
    oy0 = 43 - bob;

    // Rear RCS cyan puff behind thruster pack (no outline)
    if ((t % 6) < 4) {
      for (let k = 0; k < 5; k++) {
        dot3(-18 - k * 1.4, Math.sin(k + t) * 1.2, 1 + Math.cos(k) * 0.8, k < 2 ? 13 : 16, Math.max(0.5, 1.8 - k * 0.3), 0);
      }
    }

    // Rear dark thruster pack & red collar valve
    curPart = 2;
    box(-18.5, -7.5, -5.5, -9.5, 7.5, 7.5, (f, hx, hy, hz) => {
      if (f === 0) return 8;
      if (f === 1) return Math.abs(hz - 1) < 1.8 ? 15 : 7;
      return 6;
    });

    // Main chunky yellow spherical cabin!
    curPart = 1;
    ellip(0, 0, 1, 13.5, 13.5, 13.0, (hx, hy, hz, nx, ny, nz) => {
      // Big round cyan-glass front viewport facing +x
      const vd = Math.hypot(hy, hz - 2.0);
      if (hx > 7.5 && vd < 8.4) {
        if (vd > 6.8) return 7; // metallic rim
        if (hy < -1.8 && hz > 4.2 && vd < 5.6) return 13;
        return hz > 2.5 ? 12 : hy > 2.5 ? 10 : 11;
      }
      // Red equator stripe
      if (hz > -2.5 && hz < -0.5) return 15;
      const l = lit(nx, ny, nz);
      return l > 0.58 ? 5 : l > 0.18 ? 4 : l > -0.25 ? 3 : 2;
    });

    // Top hatch & work strobe
    curPart = 3;
    cyl(2, -1, 0, 12.5, 16.0, 5.2, 4.6, (cap, hx, hy, hz, nx, ny, nz) => cap ? 8 : lit(nx, ny, nz) > 0 ? 7 : 6);
    dot3(-1, 0, 17.5, (t % 8) < 4 ? 13 : 16, 1.0, 0);

    // Lower landing skid bar
    line3(-8, 10, -10.5, 10, 10, -10.5, 7, 1.2);
    line3(-8, -10, -10.5, 10, -10, -10.5, 6, 1.2);
    line3(-3, 8, -8, -3, 10, -10.5, 6, 0.9);
    line3(4, 8, -8, 4, 10, -10.5, 6, 0.9);

    // Two articulated front steel manipulator arms alternating extension!
    const arms = [[1, extL, 4], [-1, extR, 5]];
    for (const [sgn, ext, pt] of arms) {
      curPart = pt;
      const sx = 6.5, sy = sgn * 11.8, sz = -2.0;
      const ex = 15.5 + ext * 0.6, ey = sgn * (14.5 + ext * 0.3), ez = -3.0 + ext * 0.4;
      const wx = 22.0 + ext, wy = sgn * 10.5, wz = -1.5 + ext * 0.5;
      line3(sx, sy, sz, ex, ey, ez, sgn > 0 ? 8 : 7, 1.8);
      dot3(ex, ey, ez, 14, 1.7);
      line3(ex, ey, ez, wx, wy, wz, 9, 1.5);
      // Pincer claws
      line3(wx, wy, wz, wx + 4, wy + sgn * 1.4, wz + 2.5, 8, 0.9);
      line3(wx, wy, wz, wx + 4, wy - sgn * 1.2, wz - 2.2, 7, 0.9);
    }
    return finish(1, 0);
  };

})();
return orbital_repair_pod_iso;
},
function(){
const cryo_colony_ark_iso = (() => {
  // 恒星間移民船  12fps・24コマ

  const S = 82;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#16162a","#525e76","#8a98b2","#c4d0e4","#acb8ce","#e0e8f4","#ffffff","#1c2a44","#2a86e4","#76d6ff","#e4fcff","#ffd06c","#44bcec"];
  const P = PAL_HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });
  const col = new Uint8Array(S * S);
  const zb = new Float32Array(S * S);
  const om = new Uint8Array(S * S);
  const pid = new Uint8Array(S * S);
  let ox0 = S * 0.5, oy0 = S * 0.5;
  let curPart = 1;
  let curOL = 1;

  function clear() {
    col.fill(0);
    zb.fill(-1e9);
    om.fill(0);
    pid.fill(0);
    curPart = 1;
    curOL = 1;
  }

  function proj(x, y, z) {
    return [ox0 + (x - y), oy0 + (x + y) * 0.5 - z];
  }

  function put(sx, sy, t, c, ol = curOL, pt = curPart) {
    const xi = sx | 0, yi = sy | 0;
    if (!c || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (t >= zb[i]) {
      zb[i] = t;
      col[i] = c;
      om[i] = ol;
      pid[i] = pt;
    }
  }

  function putRaw(sx, sy, c, ol = 0) {
    const xi = sx | 0, yi = sy | 0;
    if (!c || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (col[i] === 0) {
      col[i] = c;
      om[i] = ol;
    }
  }

  function putOver(sx, sy, c, ol = 0) {
    const xi = sx | 0, yi = sy | 0;
    if (!c || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    col[i] = c;
    if (ol) om[i] = ol;
  }

  function dot3(x, y, z, c, r = 0, ol = curOL) {
    const px = ox0 + (x - y);
    const py = oy0 + (x + y) * 0.5 - z;
    const t = (x + y + z) * 0.3333333;
    if (r <= 0.4) {
      put(Math.round(px), Math.round(py), t, c, ol);
      return;
    }
    const rr = r * r;
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= rr) put(Math.round(px + dx), Math.round(py + dy), t + 0.1, c, ol);
      }
    }
  }

  function line3(x0, y0, z0, x1, y1, z1, c, r = 0, ol = curOL) {
    const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const len = Math.max(Math.abs(dx - dy), Math.abs((dx + dy) * 0.5 - dz), 1);
    const steps = Math.ceil(len * 1.6);
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      dot3(x0 + dx * f, y0 + dy * f, z0 + dz * f, typeof c === "function" ? c(f) : c, r, ol);
    }
  }

  // Exact ray-AABB box in 2:1 iso: ray origin O(u,v) + t*(1,1,1), frontmost hit is tExit
  function box(x0, y0, z0, x1, y1, z1, fn, ol = curOL, pt = curPart) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const px = i & 1 ? x1 : x0;
      const py = i & 2 ? y1 : y0;
      const pz = i & 4 ? z1 : z0;
      const sx = ox0 + (px - py);
      const sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx;
      if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1);
    const sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1);
    const sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz = -v * 0.6666667;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3;
        const oy = -u * 0.5 + v3;
        const tEn = Math.max(x0 - ox, y0 - oy, z0 - oz);
        const tx1 = x1 - ox, ty1 = y1 - oy, tz1 = z1 - oz;
        const tEx = Math.min(tx1, ty1, tz1);
        if (tEn > tEx + 1e-4) continue;
        const i = sy * S + sx;
        if (tEx < zb[i]) continue;
        const hx = ox + tEx, hy = oy + tEx, hz = oz + tEx;
        let face = 0; // 0=top(+z), 1=left(+y), 2=right(+x)
        if (tz1 <= tx1 && tz1 <= ty1) face = 0;
        else if (ty1 <= tx1) face = 1;
        else face = 2;
        const c = typeof fn === "function" ? fn(face, hx, hy, hz) : fn[face];
        if (c) {
          zb[i] = tEx;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Convex half-space polyhedron: planes = [[nx,ny,nz,d,faceId], ...] keeping n.p <= d
  function poly(planes, bbox, fn, ol = curOL, pt = curPart) {
    const [bx0, by0, bz0, bx1, by1, bz1] = bbox;
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const px = i & 1 ? bx1 : bx0;
      const py = i & 2 ? by1 : by0;
      const pz = i & 4 ? bz1 : bz0;
      const sx = ox0 + (px - py);
      const sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx;
      if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1);
    const sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1);
    const sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    const np = planes.length;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz = -v * 0.6666667;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3;
        const oy = -u * 0.5 + v3;
        let tEn = -1e9, tEx = 1e9, hitFace = 0;
        for (let k = 0; k < np; k++) {
          const pl = planes[k];
          const nx = pl[0], ny = pl[1], nz = pl[2], d = pl[3];
          const denom = nx + ny + nz;
          const num = d - (nx * ox + ny * oy + nz * oz);
          if (Math.abs(denom) < 1e-6) {
            if (num < -1e-4) { tEn = 1e9; break; }
          } else {
            const t = num / denom;
            if (denom > 0) {
              if (t < tEx) { tEx = t; hitFace = pl[4] !== undefined ? pl[4] : k; }
            } else {
              if (t > tEn) tEn = t;
            }
          }
          if (tEn > tEx + 1e-4) break;
        }
        if (tEn > tEx + 1e-4) continue;
        const i = sy * S + sx;
        if (tEx < zb[i]) continue;
        const hx = ox + tEx, hy = oy + tEx, hz = oz + tEx;
        const hp = planes[hitFace] || planes[0];
        const c = fn(hitFace, hx, hy, hz, hp[0], hp[1], hp[2]);
        if (c) {
          zb[i] = tEx;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Exact ray-ellipsoid (also sphere & dome with zClip)
  function ellip(cx, cy, cz, rx, ry, rz, fn, ol = curOL, pt = curPart, opt = null) {
    const scx = ox0 + (cx - cy);
    const scy = oy0 + (cx + cy) * 0.5 - cz;
    const radX = rx + ry + 1;
    const radY = (rx + ry) * 0.5 + rz + 1;
    const sx0 = Math.max(2, Math.floor(scx - radX));
    const sx1 = Math.min(S - 3, Math.ceil(scx + radX));
    const sy0 = Math.max(2, Math.floor(scy - radY));
    const sy1 = Math.min(S - 3, Math.ceil(scy + radY));
    const irx2 = 1 / (rx * rx), iry2 = 1 / (ry * ry), irz2 = 1 / (rz * rz);
    const a = irx2 + iry2 + irz2;
    const zMin = opt && opt.zMin !== undefined ? opt.zMin : -1e9;
    const zMax = opt && opt.zMax !== undefined ? opt.zMax : 1e9;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz = -v * 0.6666667 - cz;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3 - cx;
        const oy = -u * 0.5 + v3 - cy;
        const b = ox * irx2 + oy * iry2 + oz * irz2;
        const cc = ox * ox * irx2 + oy * oy * iry2 + oz * oz * irz2 - 1;
        const disc = b * b - a * cc;
        if (disc < 0) continue;
        const sd = Math.sqrt(disc);
        let t = (-b + sd) / a;
        let hz = oz + t + cz;
        if (hz < zMin || hz > zMax) {
          t = (-b - sd) / a;
          hz = oz + t + cz;
          if (hz < zMin || hz > zMax) continue;
        }
        const i = sy * S + sx;
        if (t < zb[i]) continue;
        const px = ox + t, py = oy + t, pz = oz + t;
        const nx = px * irx2, ny = py * iry2, nz = pz * irz2;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        const c = fn(cx + px, cy + py, hz, nx / nLen, ny / nLen, nz / nLen, px / rx, py / ry, pz / rz);
        if (c) {
          zb[i] = t;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Axis-aligned tapered cylinder/cone along Z, X, or Y
  function cyl(axis, c0, c1, p0, p1, r0, r1, fn, ol = curOL, pt = curPart) {
    // axis: 2=Z (c0=cx,c1=cy,p=z), 0=X (c0=cy,c1=cz,p=x), 1=Y (c0=cx,c1=cz,p=y)
    const mr = Math.max(r0, r1);
    const b0 = [0, 0, 0], b1 = [0, 0, 0];
    if (axis === 2) { b0[0] = c0 - mr; b1[0] = c0 + mr; b0[1] = c1 - mr; b1[1] = c1 + mr; b0[2] = p0; b1[2] = p1; }
    else if (axis === 0) { b0[0] = p0; b1[0] = p1; b0[1] = c0 - mr; b1[1] = c0 + mr; b0[2] = c1 - mr; b1[2] = c1 + mr; }
    else { b0[0] = c0 - mr; b1[0] = c0 + mr; b0[1] = p0; b1[1] = p1; b0[2] = c1 - mr; b1[2] = c1 + mr; }
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const px = i & 1 ? b1[0] : b0[0];
      const py = i & 2 ? b1[1] : b0[1];
      const pz = i & 4 ? b1[2] : b0[2];
      const sx = ox0 + (px - py), sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx; if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy; if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1), sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1), sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    const len = p1 - p0 || 1e-4;
    const dr = (r1 - r0) / len;
    const a = 2 - dr * dr;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz0 = -v * 0.6666667;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3;
        const oy = -u * 0.5 + v3;
        const oz = oz0;
        let q0, q1, qp;
        if (axis === 2) { q0 = ox - c0; q1 = oy - c1; qp = oz; }
        else if (axis === 0) { q0 = oy - c0; q1 = oz - c1; qp = ox; }
        else { q0 = ox - c0; q1 = oz - c1; qp = oy; }
        // Cap at p1 (front cap)
        let bestT = -1e9, hitCap = 0;
        const tCap = p1 - qp;
        const capA = q0 + tCap, capB = q1 + tCap;
        if (capA * capA + capB * capB <= r1 * r1 + 1e-4) {
          bestT = tCap;
          hitCap = 1;
        }
        // Lateral tapered surface: (q0+t)^2 + (q1+t)^2 = (r0 + dr*(qp+t-p0))^2
        const rr0 = r0 + dr * (qp - p0);
        const b = (q0 + q1) - dr * rr0;
        const cc = q0 * q0 + q1 * q1 - rr0 * rr0;
        const disc = b * b - a * cc;
        if (a > 1e-4 && disc >= 0) {
          const tLat = (-b + Math.sqrt(disc)) / a;
          const pv = qp + tLat;
          if (pv >= p0 - 1e-4 && pv <= p1 + 1e-4 && tLat > bestT) {
            bestT = tLat;
            hitCap = 0;
          }
        }
        if (bestT <= -1e8) continue;
        const i = sy * S + sx;
        if (bestT < zb[i]) continue;
        const hx = ox + bestT, hy = oy + bestT, hz = oz + bestT;
        let nx, ny, nz, ang;
        if (hitCap) {
          nx = axis === 0 ? 1 : 0; ny = axis === 1 ? 1 : 0; nz = axis === 2 ? 1 : 0;
          ang = Math.atan2((axis === 2 ? hy : hz) - c1, (axis === 0 ? hy : hx) - c0);
        } else {
          const a0 = q0 + bestT, a1 = q1 + bestT;
          const rad = Math.hypot(a0, a1) || 1;
          const u0 = a0 / rad, u1 = a1 / rad, up = -dr;
          const nl = Math.hypot(u0, u1, up) || 1;
          if (axis === 2) { nx = u0 / nl; ny = u1 / nl; nz = up / nl; }
          else if (axis === 0) { nx = up / nl; ny = u0 / nl; nz = u1 / nl; }
          else { nx = u0 / nl; ny = up / nl; nz = u1 / nl; }
          ang = Math.atan2(a1, a0);
        }
        const pf = ((axis === 2 ? hz : axis === 0 ? hx : hy) - p0) / len;
        const c = fn(hitCap, hx, hy, hz, nx, ny, nz, pf, ang);
        if (c) {
          zb[i] = bestT;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Helper: regular n-gon prism along Z using poly()
  function ngonZ(cx, cy, z0, z1, r, n, rot, fn, ol = curOL, pt = curPart) {
    const planes = [
      [0, 0, 1, z1, 0],
      [0, 0, -1, -z0, 1]
    ];
    const rc = r * Math.cos(Math.PI / n);
    for (let k = 0; k < n; k++) {
      const a = rot + (k + 0.5) * (Math.PI * 2 / n);
      const nx = Math.cos(a), ny = Math.sin(a);
      planes.push([nx, ny, 0, nx * cx + ny * cy + rc, 2 + k]);
    }
    poly(planes, [cx - r, cy - r, z0, cx + r, cy + r, z1], fn, ol, pt);
  }

  // Helper: regular n-gon prism along X
  function ngonX(x0, x1, cy, cz, r, n, rot, fn, ol = curOL, pt = curPart) {
    const planes = [
      [1, 0, 0, x1, 0],
      [-1, 0, 0, -x0, 1]
    ];
    const rc = r * Math.cos(Math.PI / n);
    for (let k = 0; k < n; k++) {
      const a = rot + (k + 0.5) * (Math.PI * 2 / n);
      const ny = Math.cos(a), nz = Math.sin(a);
      planes.push([0, ny, nz, ny * cy + nz * cz + rc, 2 + k]);
    }
    poly(planes, [x0, cy - r, cz - r, x1, cy + r, cz + r], fn, ol, pt);
  }

  // Standard 3-direction upper-left iso light dot product
  function lit(nx, ny, nz) {
    return -0.52 * nx + 0.34 * ny + 0.78 * nz;
  }

  // Parametric dense torus/ring with arbitrary normal axis (nx,ny,nz)
  function ring3(cx, cy, cz, ux, uy, uz, vx, vy, vz, R, tubeR, fn, ol = curOL, pt = curPart) {
    const segs = Math.max(48, Math.ceil(R * 7));
    const nx0 = uy * vz - uz * vy, ny0 = uz * vx - ux * vz, nz0 = ux * vy - uy * vx;
    const prevP = curPart, prevO = curOL;
    curPart = pt; curOL = ol;
    for (let k = 0; k < segs; k++) {
      const a = (k / segs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const px = cx + (ux * ca + vx * sa) * R;
      const py = cy + (uy * ca + vy * sa) * R;
      const pz = cz + (uz * ca + vz * sa) * R;
      const rx = ux * ca + vx * sa, ry = uy * ca + vy * sa, rz = uz * ca + vz * sa;
      const c = fn(a, k, px, py, pz, rx, ry, rz, nx0, ny0, nz0);
      if (c) dot3(px, py, pz, c, tubeR, ol);
    }
    curPart = prevP; curOL = prevO;
  }

  // Exact rotated 3D box (local orthonormal axes U,V,W)
  function rbox(cx, cy, cz, hx, hy, hz, ux, uy, uz, vx, vy, vz, wx, wy, wz, fn, ol = curOL, pt = curPart) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const a = i & 1 ? hx : -hx, b = i & 2 ? hy : -hy, c = i & 4 ? hz : -hz;
      const px = cx + a * ux + b * vx + c * wx;
      const py = cy + a * uy + b * vy + c * wy;
      const pz = cz + a * uz + b * vz + c * wz;
      const sx = ox0 + (px - py), sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx; if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy; if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1), sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1), sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    const du = ux + uy + uz, dv = vx + vy + vz, dw = wx + wy + wz;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0, v3 = v * 0.3333333, oz = -v * 0.6666667 - cz;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0, ox = u * 0.5 + v3 - cx, oy = -u * 0.5 + v3 - cy;
        let tEn = -1e9, tEx = 1e9, fId = 0, fSgn = 1;
        const tests = [
          [ox * ux + oy * uy + oz * uz, du, hx, 0],
          [ox * vx + oy * vy + oz * vz, dv, hy, 1],
          [ox * wx + oy * wy + oz * wz, dw, hz, 2]
        ];
        for (let k = 0; k < 3; k++) {
          const [oL, dL, hL, id] = tests[k];
          if (Math.abs(dL) < 1e-6) {
            if (Math.abs(oL) > hL + 1e-4) { tEn = 1e9; break; }
          } else {
            let t0 = (-hL - oL) / dL, t1 = (hL - oL) / dL, sg = 1;
            if (t0 > t1) { const tmp = t0; t0 = t1; t1 = tmp; sg = -1; }
            if (t0 > tEn) tEn = t0;
            if (t1 < tEx) { tEx = t1; fId = id; fSgn = sg; }
          }
          if (tEn > tEx + 1e-4) break;
        }
        if (tEn > tEx + 1e-4) continue;
        const i = sy * S + sx;
        if (tEx < zb[i]) continue;
        const px = ox + tEx, py = oy + tEx, pz = oz + tEx;
        const lu = px * ux + py * uy + pz * uz;
        const lv = px * vx + py * vy + pz * vz;
        const lw = px * wx + py * wy + pz * wz;
        const nx = fId === 0 ? ux * fSgn : fId === 1 ? vx * fSgn : wx * fSgn;
        const ny = fId === 0 ? uy * fSgn : fId === 1 ? vy * fSgn : wy * fSgn;
        const nz = fId === 0 ? uz * fSgn : fId === 1 ? vz * fSgn : wz * fSgn;
        const colOut = fn(fId, lu, lv, lw, nx, ny, nz);
        if (colOut) { zb[i] = tEx; col[i] = colOut; om[i] = ol; pid[i] = pt; }
      }
    }
  }

  // Soft textured 3D parallelogram/quad (for solar sails, wings, fins, holo planes)
  function quad3(ax, ay, az, ux, uy, uz, vx, vy, vz, nu, nv, fn, ol = curOL, pt = curPart) {
    for (let j = 0; j <= nv; j++) {
      const fv = j / nv;
      for (let i = 0; i <= nu; i++) {
        const fu = i / nu;
        const x = ax + ux * fu + vx * fv;
        const y = ay + uy * fu + vy * fv;
        const z = az + uz * fu + vz * fv;
        const c = fn(fu, fv, x, y, z);
        if (c) {
          const sx = Math.round(ox0 + (x - y));
          const sy = Math.round(oy0 + (x + y) * 0.5 - z);
          put(sx, sy, (x + y + z) * 0.3333333, c, ol, pt);
        }
      }
    }
  }

  function finish(olColor = 1, creaseDelta = 0) {
    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        let c = col[i];
        if (!c) {
          if ((x > 0 && om[i - 1]) || (x < S - 1 && om[i + 1]) ||
              (y > 0 && om[i - S]) || (y < S - 1 && om[i + S])) {
            c = olColor;
          }
        } else if (creaseDelta > 0 && om[i] && pid[i]) {
          const p = pid[i], z = zb[i];
          if ((x > 0 && pid[i - 1] && pid[i - 1] !== p && zb[i - 1] - z > creaseDelta) ||
              (x < S - 1 && pid[i + 1] && pid[i + 1] !== p && zb[i + 1] - z > creaseDelta) ||
              (y > 0 && pid[i - S] && pid[i - S] !== p && zb[i - S] - z > creaseDelta) ||
              (y < S - 1 && pid[i + S] && pid[i + S] !== p && zb[i + S] - z > creaseDelta)) {
            c = olColor;
          }
        }
        px32[i] = c ? P[c] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }


  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pulse = Math.sin(ph) * 0.5 + 0.5;
    clear();
    ox0 = 40;
    oy0 = 42;

    // Pulsing blue main engine plume at rear (-x) (no outline)
    const fl = 7 + Math.round(pulse * 5);
    for (let j = 0; j < fl; j++) {
      const f = j / Math.max(1, fl - 1);
      const r = Math.max(0.8, 3.6 * (1 - f * 0.72));
      for (let dy = -4; dy <= 4; dy++) {
        for (let dz = -4; dz <= 4; dz++) {
          if (Math.hypot(dy, dz) > r) continue;
          if (f > 0.6 && ((dy + dz + j + t) & 1)) continue;
          dot3(-24.5 - j, dy * 0.85, dz * 0.85, f < 0.35 && Math.hypot(dy, dz) < r * 0.45 ? 11 : f < 0.72 ? 10 : 9, 0, 0);
        }
      }
    }

    // Main long silver central spine along X
    curPart = 1;
    cyl(0, 0, 0, -24, -18, 5.2, 3.2, (cap, hx, hy, hz, nx, ny, nz) => cap ? 8 : lit(nx, ny, nz) > 0.1 ? 4 : 2);
    cyl(0, 0, 0, -18, 17, 3.0, 3.0, (cap, hx, hy, hz, nx, ny, nz) => {
      const rib = Math.abs((hx + 30) % 5) < 0.8;
      if (rib) return 2;
      const l = lit(nx, ny, nz);
      return l > 0.45 ? 7 : l > 0 ? 4 : l > -0.35 ? 3 : 2;
    });
    // Tapered sleek command bow at +x
    cyl(0, 0, 0, 17, 26, 4.4, 1.0, (cap, hx, hy, hz, nx, ny, nz) => {
      if (hx > 22 && hz > 0) return 13;
      const l = lit(nx, ny, nz);
      return l > 0.4 ? 7 : l > 0 ? 4 : 2;
    });

    // TWO large rotating white habitation rings encircling spine (Y-Z plane)!
    const ringXs = [-7.5, 6.5];
    for (let ri = 0; ri < 2; ri++) {
      const rx = ringXs[ri];
      const rotOff = ri === 0 ? ph : -ph;
      curPart = 2 + ri;
      // 4 radial spokes connecting spine to ring
      for (let s = 0; s < 4; s++) {
        const a = rotOff + s * Math.PI * 0.5;
        line3(rx, 0, 0, rx, Math.cos(a) * 18.5, Math.sin(a) * 18.5, 3, 1.1);
      }
      // Thick white segmented torus ring
      ring3(rx, 0, 0, 0, 1, 0, 0, 0, 1, 18.5, 3.2, (a) => {
        const ny = Math.cos(a), nz = Math.sin(a);
        const seg = (a + rotOff + Math.PI * 4) % (Math.PI * 0.5);
        // Warm habitat windows and cryo-blue ring strip alternating
        if (seg > 0.25 && seg < 0.55) return 12;
        if (seg > 0.9 && seg < 1.12) return 13;
        const l = lit(0.15, ny, nz);
        return l > 0.5 ? 7 : l > 0.05 ? 6 : 5;
      }, 1, 2 + ri);
    }
    return finish(1, 0);
  };

})();
return cryo_colony_ark_iso;
},
function(){
const cyber_sky_tram_iso = (() => {
  // 未来空中トラム  12fps・24コマ

  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#161426","#8896b0","#c2cee4","#f0f6ff","#202a44","#1a88d4","#60e0ff","#e0fcff","#d67a34","#fabc4e","#ffec9a","#446c9e","#92caf2"];
  const P = PAL_HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });
  const col = new Uint8Array(S * S);
  const zb = new Float32Array(S * S);
  const om = new Uint8Array(S * S);
  const pid = new Uint8Array(S * S);
  let ox0 = S * 0.5, oy0 = S * 0.5;
  let curPart = 1;
  let curOL = 1;

  function clear() {
    col.fill(0);
    zb.fill(-1e9);
    om.fill(0);
    pid.fill(0);
    curPart = 1;
    curOL = 1;
  }

  function proj(x, y, z) {
    return [ox0 + (x - y), oy0 + (x + y) * 0.5 - z];
  }

  function put(sx, sy, t, c, ol = curOL, pt = curPart) {
    const xi = sx | 0, yi = sy | 0;
    if (!c || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (t >= zb[i]) {
      zb[i] = t;
      col[i] = c;
      om[i] = ol;
      pid[i] = pt;
    }
  }

  function putRaw(sx, sy, c, ol = 0) {
    const xi = sx | 0, yi = sy | 0;
    if (!c || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (col[i] === 0) {
      col[i] = c;
      om[i] = ol;
    }
  }

  function putOver(sx, sy, c, ol = 0) {
    const xi = sx | 0, yi = sy | 0;
    if (!c || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    col[i] = c;
    if (ol) om[i] = ol;
  }

  function dot3(x, y, z, c, r = 0, ol = curOL) {
    const px = ox0 + (x - y);
    const py = oy0 + (x + y) * 0.5 - z;
    const t = (x + y + z) * 0.3333333;
    if (r <= 0.4) {
      put(Math.round(px), Math.round(py), t, c, ol);
      return;
    }
    const rr = r * r;
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= rr) put(Math.round(px + dx), Math.round(py + dy), t + 0.1, c, ol);
      }
    }
  }

  function line3(x0, y0, z0, x1, y1, z1, c, r = 0, ol = curOL) {
    const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const len = Math.max(Math.abs(dx - dy), Math.abs((dx + dy) * 0.5 - dz), 1);
    const steps = Math.ceil(len * 1.6);
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      dot3(x0 + dx * f, y0 + dy * f, z0 + dz * f, typeof c === "function" ? c(f) : c, r, ol);
    }
  }

  // Exact ray-AABB box in 2:1 iso: ray origin O(u,v) + t*(1,1,1), frontmost hit is tExit
  function box(x0, y0, z0, x1, y1, z1, fn, ol = curOL, pt = curPart) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const px = i & 1 ? x1 : x0;
      const py = i & 2 ? y1 : y0;
      const pz = i & 4 ? z1 : z0;
      const sx = ox0 + (px - py);
      const sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx;
      if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1);
    const sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1);
    const sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz = -v * 0.6666667;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3;
        const oy = -u * 0.5 + v3;
        const tEn = Math.max(x0 - ox, y0 - oy, z0 - oz);
        const tx1 = x1 - ox, ty1 = y1 - oy, tz1 = z1 - oz;
        const tEx = Math.min(tx1, ty1, tz1);
        if (tEn > tEx + 1e-4) continue;
        const i = sy * S + sx;
        if (tEx < zb[i]) continue;
        const hx = ox + tEx, hy = oy + tEx, hz = oz + tEx;
        let face = 0; // 0=top(+z), 1=left(+y), 2=right(+x)
        if (tz1 <= tx1 && tz1 <= ty1) face = 0;
        else if (ty1 <= tx1) face = 1;
        else face = 2;
        const c = typeof fn === "function" ? fn(face, hx, hy, hz) : fn[face];
        if (c) {
          zb[i] = tEx;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Convex half-space polyhedron: planes = [[nx,ny,nz,d,faceId], ...] keeping n.p <= d
  function poly(planes, bbox, fn, ol = curOL, pt = curPart) {
    const [bx0, by0, bz0, bx1, by1, bz1] = bbox;
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const px = i & 1 ? bx1 : bx0;
      const py = i & 2 ? by1 : by0;
      const pz = i & 4 ? bz1 : bz0;
      const sx = ox0 + (px - py);
      const sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx;
      if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1);
    const sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1);
    const sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    const np = planes.length;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz = -v * 0.6666667;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3;
        const oy = -u * 0.5 + v3;
        let tEn = -1e9, tEx = 1e9, hitFace = 0;
        for (let k = 0; k < np; k++) {
          const pl = planes[k];
          const nx = pl[0], ny = pl[1], nz = pl[2], d = pl[3];
          const denom = nx + ny + nz;
          const num = d - (nx * ox + ny * oy + nz * oz);
          if (Math.abs(denom) < 1e-6) {
            if (num < -1e-4) { tEn = 1e9; break; }
          } else {
            const t = num / denom;
            if (denom > 0) {
              if (t < tEx) { tEx = t; hitFace = pl[4] !== undefined ? pl[4] : k; }
            } else {
              if (t > tEn) tEn = t;
            }
          }
          if (tEn > tEx + 1e-4) break;
        }
        if (tEn > tEx + 1e-4) continue;
        const i = sy * S + sx;
        if (tEx < zb[i]) continue;
        const hx = ox + tEx, hy = oy + tEx, hz = oz + tEx;
        const hp = planes[hitFace] || planes[0];
        const c = fn(hitFace, hx, hy, hz, hp[0], hp[1], hp[2]);
        if (c) {
          zb[i] = tEx;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Exact ray-ellipsoid (also sphere & dome with zClip)
  function ellip(cx, cy, cz, rx, ry, rz, fn, ol = curOL, pt = curPart, opt = null) {
    const scx = ox0 + (cx - cy);
    const scy = oy0 + (cx + cy) * 0.5 - cz;
    const radX = rx + ry + 1;
    const radY = (rx + ry) * 0.5 + rz + 1;
    const sx0 = Math.max(2, Math.floor(scx - radX));
    const sx1 = Math.min(S - 3, Math.ceil(scx + radX));
    const sy0 = Math.max(2, Math.floor(scy - radY));
    const sy1 = Math.min(S - 3, Math.ceil(scy + radY));
    const irx2 = 1 / (rx * rx), iry2 = 1 / (ry * ry), irz2 = 1 / (rz * rz);
    const a = irx2 + iry2 + irz2;
    const zMin = opt && opt.zMin !== undefined ? opt.zMin : -1e9;
    const zMax = opt && opt.zMax !== undefined ? opt.zMax : 1e9;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz = -v * 0.6666667 - cz;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3 - cx;
        const oy = -u * 0.5 + v3 - cy;
        const b = ox * irx2 + oy * iry2 + oz * irz2;
        const cc = ox * ox * irx2 + oy * oy * iry2 + oz * oz * irz2 - 1;
        const disc = b * b - a * cc;
        if (disc < 0) continue;
        const sd = Math.sqrt(disc);
        let t = (-b + sd) / a;
        let hz = oz + t + cz;
        if (hz < zMin || hz > zMax) {
          t = (-b - sd) / a;
          hz = oz + t + cz;
          if (hz < zMin || hz > zMax) continue;
        }
        const i = sy * S + sx;
        if (t < zb[i]) continue;
        const px = ox + t, py = oy + t, pz = oz + t;
        const nx = px * irx2, ny = py * iry2, nz = pz * irz2;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        const c = fn(cx + px, cy + py, hz, nx / nLen, ny / nLen, nz / nLen, px / rx, py / ry, pz / rz);
        if (c) {
          zb[i] = t;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Axis-aligned tapered cylinder/cone along Z, X, or Y
  function cyl(axis, c0, c1, p0, p1, r0, r1, fn, ol = curOL, pt = curPart) {
    // axis: 2=Z (c0=cx,c1=cy,p=z), 0=X (c0=cy,c1=cz,p=x), 1=Y (c0=cx,c1=cz,p=y)
    const mr = Math.max(r0, r1);
    const b0 = [0, 0, 0], b1 = [0, 0, 0];
    if (axis === 2) { b0[0] = c0 - mr; b1[0] = c0 + mr; b0[1] = c1 - mr; b1[1] = c1 + mr; b0[2] = p0; b1[2] = p1; }
    else if (axis === 0) { b0[0] = p0; b1[0] = p1; b0[1] = c0 - mr; b1[1] = c0 + mr; b0[2] = c1 - mr; b1[2] = c1 + mr; }
    else { b0[0] = c0 - mr; b1[0] = c0 + mr; b0[1] = p0; b1[1] = p1; b0[2] = c1 - mr; b1[2] = c1 + mr; }
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const px = i & 1 ? b1[0] : b0[0];
      const py = i & 2 ? b1[1] : b0[1];
      const pz = i & 4 ? b1[2] : b0[2];
      const sx = ox0 + (px - py), sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx; if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy; if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1), sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1), sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    const len = p1 - p0 || 1e-4;
    const dr = (r1 - r0) / len;
    const a = 2 - dr * dr;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz0 = -v * 0.6666667;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3;
        const oy = -u * 0.5 + v3;
        const oz = oz0;
        let q0, q1, qp;
        if (axis === 2) { q0 = ox - c0; q1 = oy - c1; qp = oz; }
        else if (axis === 0) { q0 = oy - c0; q1 = oz - c1; qp = ox; }
        else { q0 = ox - c0; q1 = oz - c1; qp = oy; }
        // Cap at p1 (front cap)
        let bestT = -1e9, hitCap = 0;
        const tCap = p1 - qp;
        const capA = q0 + tCap, capB = q1 + tCap;
        if (capA * capA + capB * capB <= r1 * r1 + 1e-4) {
          bestT = tCap;
          hitCap = 1;
        }
        // Lateral tapered surface: (q0+t)^2 + (q1+t)^2 = (r0 + dr*(qp+t-p0))^2
        const rr0 = r0 + dr * (qp - p0);
        const b = (q0 + q1) - dr * rr0;
        const cc = q0 * q0 + q1 * q1 - rr0 * rr0;
        const disc = b * b - a * cc;
        if (a > 1e-4 && disc >= 0) {
          const tLat = (-b + Math.sqrt(disc)) / a;
          const pv = qp + tLat;
          if (pv >= p0 - 1e-4 && pv <= p1 + 1e-4 && tLat > bestT) {
            bestT = tLat;
            hitCap = 0;
          }
        }
        if (bestT <= -1e8) continue;
        const i = sy * S + sx;
        if (bestT < zb[i]) continue;
        const hx = ox + bestT, hy = oy + bestT, hz = oz + bestT;
        let nx, ny, nz, ang;
        if (hitCap) {
          nx = axis === 0 ? 1 : 0; ny = axis === 1 ? 1 : 0; nz = axis === 2 ? 1 : 0;
          ang = Math.atan2((axis === 2 ? hy : hz) - c1, (axis === 0 ? hy : hx) - c0);
        } else {
          const a0 = q0 + bestT, a1 = q1 + bestT;
          const rad = Math.hypot(a0, a1) || 1;
          const u0 = a0 / rad, u1 = a1 / rad, up = -dr;
          const nl = Math.hypot(u0, u1, up) || 1;
          if (axis === 2) { nx = u0 / nl; ny = u1 / nl; nz = up / nl; }
          else if (axis === 0) { nx = up / nl; ny = u0 / nl; nz = u1 / nl; }
          else { nx = u0 / nl; ny = up / nl; nz = u1 / nl; }
          ang = Math.atan2(a1, a0);
        }
        const pf = ((axis === 2 ? hz : axis === 0 ? hx : hy) - p0) / len;
        const c = fn(hitCap, hx, hy, hz, nx, ny, nz, pf, ang);
        if (c) {
          zb[i] = bestT;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Helper: regular n-gon prism along Z using poly()
  function ngonZ(cx, cy, z0, z1, r, n, rot, fn, ol = curOL, pt = curPart) {
    const planes = [
      [0, 0, 1, z1, 0],
      [0, 0, -1, -z0, 1]
    ];
    const rc = r * Math.cos(Math.PI / n);
    for (let k = 0; k < n; k++) {
      const a = rot + (k + 0.5) * (Math.PI * 2 / n);
      const nx = Math.cos(a), ny = Math.sin(a);
      planes.push([nx, ny, 0, nx * cx + ny * cy + rc, 2 + k]);
    }
    poly(planes, [cx - r, cy - r, z0, cx + r, cy + r, z1], fn, ol, pt);
  }

  // Helper: regular n-gon prism along X
  function ngonX(x0, x1, cy, cz, r, n, rot, fn, ol = curOL, pt = curPart) {
    const planes = [
      [1, 0, 0, x1, 0],
      [-1, 0, 0, -x0, 1]
    ];
    const rc = r * Math.cos(Math.PI / n);
    for (let k = 0; k < n; k++) {
      const a = rot + (k + 0.5) * (Math.PI * 2 / n);
      const ny = Math.cos(a), nz = Math.sin(a);
      planes.push([0, ny, nz, ny * cy + nz * cz + rc, 2 + k]);
    }
    poly(planes, [x0, cy - r, cz - r, x1, cy + r, cz + r], fn, ol, pt);
  }

  // Standard 3-direction upper-left iso light dot product
  function lit(nx, ny, nz) {
    return -0.52 * nx + 0.34 * ny + 0.78 * nz;
  }

  // Parametric dense torus/ring with arbitrary normal axis (nx,ny,nz)
  function ring3(cx, cy, cz, ux, uy, uz, vx, vy, vz, R, tubeR, fn, ol = curOL, pt = curPart) {
    const segs = Math.max(48, Math.ceil(R * 7));
    const nx0 = uy * vz - uz * vy, ny0 = uz * vx - ux * vz, nz0 = ux * vy - uy * vx;
    const prevP = curPart, prevO = curOL;
    curPart = pt; curOL = ol;
    for (let k = 0; k < segs; k++) {
      const a = (k / segs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const px = cx + (ux * ca + vx * sa) * R;
      const py = cy + (uy * ca + vy * sa) * R;
      const pz = cz + (uz * ca + vz * sa) * R;
      const rx = ux * ca + vx * sa, ry = uy * ca + vy * sa, rz = uz * ca + vz * sa;
      const c = fn(a, k, px, py, pz, rx, ry, rz, nx0, ny0, nz0);
      if (c) dot3(px, py, pz, c, tubeR, ol);
    }
    curPart = prevP; curOL = prevO;
  }

  // Exact rotated 3D box (local orthonormal axes U,V,W)
  function rbox(cx, cy, cz, hx, hy, hz, ux, uy, uz, vx, vy, vz, wx, wy, wz, fn, ol = curOL, pt = curPart) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const a = i & 1 ? hx : -hx, b = i & 2 ? hy : -hy, c = i & 4 ? hz : -hz;
      const px = cx + a * ux + b * vx + c * wx;
      const py = cy + a * uy + b * vy + c * wy;
      const pz = cz + a * uz + b * vz + c * wz;
      const sx = ox0 + (px - py), sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx; if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy; if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1), sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1), sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    const du = ux + uy + uz, dv = vx + vy + vz, dw = wx + wy + wz;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0, v3 = v * 0.3333333, oz = -v * 0.6666667 - cz;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0, ox = u * 0.5 + v3 - cx, oy = -u * 0.5 + v3 - cy;
        let tEn = -1e9, tEx = 1e9, fId = 0, fSgn = 1;
        const tests = [
          [ox * ux + oy * uy + oz * uz, du, hx, 0],
          [ox * vx + oy * vy + oz * vz, dv, hy, 1],
          [ox * wx + oy * wy + oz * wz, dw, hz, 2]
        ];
        for (let k = 0; k < 3; k++) {
          const [oL, dL, hL, id] = tests[k];
          if (Math.abs(dL) < 1e-6) {
            if (Math.abs(oL) > hL + 1e-4) { tEn = 1e9; break; }
          } else {
            let t0 = (-hL - oL) / dL, t1 = (hL - oL) / dL, sg = 1;
            if (t0 > t1) { const tmp = t0; t0 = t1; t1 = tmp; sg = -1; }
            if (t0 > tEn) tEn = t0;
            if (t1 < tEx) { tEx = t1; fId = id; fSgn = sg; }
          }
          if (tEn > tEx + 1e-4) break;
        }
        if (tEn > tEx + 1e-4) continue;
        const i = sy * S + sx;
        if (tEx < zb[i]) continue;
        const px = ox + tEx, py = oy + tEx, pz = oz + tEx;
        const lu = px * ux + py * uy + pz * uz;
        const lv = px * vx + py * vy + pz * vz;
        const lw = px * wx + py * wy + pz * wz;
        const nx = fId === 0 ? ux * fSgn : fId === 1 ? vx * fSgn : wx * fSgn;
        const ny = fId === 0 ? uy * fSgn : fId === 1 ? vy * fSgn : wy * fSgn;
        const nz = fId === 0 ? uz * fSgn : fId === 1 ? vz * fSgn : wz * fSgn;
        const colOut = fn(fId, lu, lv, lw, nx, ny, nz);
        if (colOut) { zb[i] = tEx; col[i] = colOut; om[i] = ol; pid[i] = pt; }
      }
    }
  }

  // Soft textured 3D parallelogram/quad (for solar sails, wings, fins, holo planes)
  function quad3(ax, ay, az, ux, uy, uz, vx, vy, vz, nu, nv, fn, ol = curOL, pt = curPart) {
    for (let j = 0; j <= nv; j++) {
      const fv = j / nv;
      for (let i = 0; i <= nu; i++) {
        const fu = i / nu;
        const x = ax + ux * fu + vx * fv;
        const y = ay + uy * fu + vy * fv;
        const z = az + uz * fu + vz * fv;
        const c = fn(fu, fv, x, y, z);
        if (c) {
          const sx = Math.round(ox0 + (x - y));
          const sy = Math.round(oy0 + (x + y) * 0.5 - z);
          put(sx, sy, (x + y + z) * 0.3333333, c, ol, pt);
        }
      }
    }
  }

  function finish(olColor = 1, creaseDelta = 0) {
    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        let c = col[i];
        if (!c) {
          if ((x > 0 && om[i - 1]) || (x < S - 1 && om[i + 1]) ||
              (y > 0 && om[i - S]) || (y < S - 1 && om[i + S])) {
            c = olColor;
          }
        } else if (creaseDelta > 0 && om[i] && pid[i]) {
          const p = pid[i], z = zb[i];
          if ((x > 0 && pid[i - 1] && pid[i - 1] !== p && zb[i - 1] - z > creaseDelta) ||
              (x < S - 1 && pid[i + 1] && pid[i + 1] !== p && zb[i + 1] - z > creaseDelta) ||
              (y > 0 && pid[i - S] && pid[i - S] !== p && zb[i - S] - z > creaseDelta) ||
              (y < S - 1 && pid[i + S] && pid[i + S] !== p && zb[i + S] - z > creaseDelta)) {
            c = olColor;
          }
        }
        px32[i] = c ? P[c] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }


  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 1.1;
    const flow = (t * 2.5) % 16;
    clear();
    ox0 = 40;
    oy0 = 45 - bob;

    // Flowing magnetic blue-white light streaks below tram (no outline)
    for (let i = 0; i < 4; i++) {
      const xs = 20 - ((flow + i * 10) % 42);
      for (let k = 0; k < 6; k++) {
        dot3(xs - k, (i & 1 ? 3 : -3), -12.5, k < 2 ? 8 : 7, 0.4, 0);
      }
    }

    // Lower cyan magnetic guide rail beam
    curPart = 2;
    box(-21, -5.5, -10.2, 21, 5.5, -7.8, (f, hx) => {
      const litBand = ((Math.floor(hx + t * 1.4 + 40) % 8) < 3);
      if (f === 1) return litBand ? 8 : 7;
      return f === 0 ? 7 : 6;
    });

    // Panoramic glass streamlined tram cabin with warm amber interior!
    curPart = 1;
    poly([
      [1, 0, 0, 22.5, 0], [-1, 0, 0, 22.5, 1],
      [0, 1, 0, 9.6, 2], [0, -1, 0, 9.6, 3],
      [0, 0, 1, 7.6, 4], [0, 0, -1, 7.8, 5],
      [0.7, 0, 0.7, 19.6, 6], [-0.7, 0, 0.7, 19.6, 7]
    ], [-23, -10, -8, 23, 10, 8], (f, hx, hy, hz) => {
      if (f === 4) {
        if (Math.abs(hy) < 4.5 && Math.abs(hx) < 16) return 7; // top mag strip inset
        return hx < 4 ? 4 : 3;
      }
      if (f === 2) {
        // Silver bottom & top trim + dark glass mullions
        if (hz < -4.2 || hz > 5.0) return hz > 5 ? 4 : 2;
        if (Math.abs((hx + 22) % 8) < 0.9 || Math.abs(hx) > 19.5) return 5;
        // Cool glass diagonal sheen across warm glowing cabin!
        const sheen = Math.abs((hx * 0.5 + hz) - 4) < 1.2 || Math.abs((hx * 0.5 + hz) + 6) < 1.1;
        if (sheen) return 13;
        return hz < -0.5 ? 11 : hz < 2.2 ? 10 : hz < 3.6 ? 9 : 12;
      }
      if (f === 6 || f === 0) {
        if (Math.abs(hy) < 6.8 && hz > -3.5 && hz < 4.2) return hz > 1 ? 13 : 11;
        return 3;
      }
      return 2;
    });

    // Upper cyan mag-rail guide strip along roof center
    curPart = 3;
    box(-17, -3.6, 7.6, 17, 3.6, 10.6, (f, hx) => {
      if (f === 0) return 4;
      return ((Math.floor(hx + t + 40) % 6) < 2) ? 8 : 7;
    });
    return finish(1, 0);
  };

})();
return cyber_sky_tram_iso;
},
function(){
const heavy_loader_mech_iso = (() => {
  // 重機パワーローダー  12fps・24コマ

  const S = 82;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#1c1622","#88540c","#d09416","#faca2a","#fff090","#343a48","#626c80","#9ca8c0","#dce4f2","#1c1e2a","#e85c18","#ffe45c","#ffffff"];
  const P = PAL_HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });
  const col = new Uint8Array(S * S);
  const zb = new Float32Array(S * S);
  const om = new Uint8Array(S * S);
  const pid = new Uint8Array(S * S);
  let ox0 = S * 0.5, oy0 = S * 0.5;
  let curPart = 1;
  let curOL = 1;

  function clear() {
    col.fill(0);
    zb.fill(-1e9);
    om.fill(0);
    pid.fill(0);
    curPart = 1;
    curOL = 1;
  }

  function proj(x, y, z) {
    return [ox0 + (x - y), oy0 + (x + y) * 0.5 - z];
  }

  function put(sx, sy, t, c, ol = curOL, pt = curPart) {
    const xi = sx | 0, yi = sy | 0;
    if (!c || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (t >= zb[i]) {
      zb[i] = t;
      col[i] = c;
      om[i] = ol;
      pid[i] = pt;
    }
  }

  function putRaw(sx, sy, c, ol = 0) {
    const xi = sx | 0, yi = sy | 0;
    if (!c || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (col[i] === 0) {
      col[i] = c;
      om[i] = ol;
    }
  }

  function putOver(sx, sy, c, ol = 0) {
    const xi = sx | 0, yi = sy | 0;
    if (!c || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    col[i] = c;
    if (ol) om[i] = ol;
  }

  function dot3(x, y, z, c, r = 0, ol = curOL) {
    const px = ox0 + (x - y);
    const py = oy0 + (x + y) * 0.5 - z;
    const t = (x + y + z) * 0.3333333;
    if (r <= 0.4) {
      put(Math.round(px), Math.round(py), t, c, ol);
      return;
    }
    const rr = r * r;
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= rr) put(Math.round(px + dx), Math.round(py + dy), t + 0.1, c, ol);
      }
    }
  }

  function line3(x0, y0, z0, x1, y1, z1, c, r = 0, ol = curOL) {
    const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const len = Math.max(Math.abs(dx - dy), Math.abs((dx + dy) * 0.5 - dz), 1);
    const steps = Math.ceil(len * 1.6);
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      dot3(x0 + dx * f, y0 + dy * f, z0 + dz * f, typeof c === "function" ? c(f) : c, r, ol);
    }
  }

  // Exact ray-AABB box in 2:1 iso: ray origin O(u,v) + t*(1,1,1), frontmost hit is tExit
  function box(x0, y0, z0, x1, y1, z1, fn, ol = curOL, pt = curPart) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const px = i & 1 ? x1 : x0;
      const py = i & 2 ? y1 : y0;
      const pz = i & 4 ? z1 : z0;
      const sx = ox0 + (px - py);
      const sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx;
      if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1);
    const sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1);
    const sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz = -v * 0.6666667;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3;
        const oy = -u * 0.5 + v3;
        const tEn = Math.max(x0 - ox, y0 - oy, z0 - oz);
        const tx1 = x1 - ox, ty1 = y1 - oy, tz1 = z1 - oz;
        const tEx = Math.min(tx1, ty1, tz1);
        if (tEn > tEx + 1e-4) continue;
        const i = sy * S + sx;
        if (tEx < zb[i]) continue;
        const hx = ox + tEx, hy = oy + tEx, hz = oz + tEx;
        let face = 0; // 0=top(+z), 1=left(+y), 2=right(+x)
        if (tz1 <= tx1 && tz1 <= ty1) face = 0;
        else if (ty1 <= tx1) face = 1;
        else face = 2;
        const c = typeof fn === "function" ? fn(face, hx, hy, hz) : fn[face];
        if (c) {
          zb[i] = tEx;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Convex half-space polyhedron: planes = [[nx,ny,nz,d,faceId], ...] keeping n.p <= d
  function poly(planes, bbox, fn, ol = curOL, pt = curPart) {
    const [bx0, by0, bz0, bx1, by1, bz1] = bbox;
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const px = i & 1 ? bx1 : bx0;
      const py = i & 2 ? by1 : by0;
      const pz = i & 4 ? bz1 : bz0;
      const sx = ox0 + (px - py);
      const sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx;
      if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1);
    const sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1);
    const sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    const np = planes.length;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz = -v * 0.6666667;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3;
        const oy = -u * 0.5 + v3;
        let tEn = -1e9, tEx = 1e9, hitFace = 0;
        for (let k = 0; k < np; k++) {
          const pl = planes[k];
          const nx = pl[0], ny = pl[1], nz = pl[2], d = pl[3];
          const denom = nx + ny + nz;
          const num = d - (nx * ox + ny * oy + nz * oz);
          if (Math.abs(denom) < 1e-6) {
            if (num < -1e-4) { tEn = 1e9; break; }
          } else {
            const t = num / denom;
            if (denom > 0) {
              if (t < tEx) { tEx = t; hitFace = pl[4] !== undefined ? pl[4] : k; }
            } else {
              if (t > tEn) tEn = t;
            }
          }
          if (tEn > tEx + 1e-4) break;
        }
        if (tEn > tEx + 1e-4) continue;
        const i = sy * S + sx;
        if (tEx < zb[i]) continue;
        const hx = ox + tEx, hy = oy + tEx, hz = oz + tEx;
        const hp = planes[hitFace] || planes[0];
        const c = fn(hitFace, hx, hy, hz, hp[0], hp[1], hp[2]);
        if (c) {
          zb[i] = tEx;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Exact ray-ellipsoid (also sphere & dome with zClip)
  function ellip(cx, cy, cz, rx, ry, rz, fn, ol = curOL, pt = curPart, opt = null) {
    const scx = ox0 + (cx - cy);
    const scy = oy0 + (cx + cy) * 0.5 - cz;
    const radX = rx + ry + 1;
    const radY = (rx + ry) * 0.5 + rz + 1;
    const sx0 = Math.max(2, Math.floor(scx - radX));
    const sx1 = Math.min(S - 3, Math.ceil(scx + radX));
    const sy0 = Math.max(2, Math.floor(scy - radY));
    const sy1 = Math.min(S - 3, Math.ceil(scy + radY));
    const irx2 = 1 / (rx * rx), iry2 = 1 / (ry * ry), irz2 = 1 / (rz * rz);
    const a = irx2 + iry2 + irz2;
    const zMin = opt && opt.zMin !== undefined ? opt.zMin : -1e9;
    const zMax = opt && opt.zMax !== undefined ? opt.zMax : 1e9;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz = -v * 0.6666667 - cz;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3 - cx;
        const oy = -u * 0.5 + v3 - cy;
        const b = ox * irx2 + oy * iry2 + oz * irz2;
        const cc = ox * ox * irx2 + oy * oy * iry2 + oz * oz * irz2 - 1;
        const disc = b * b - a * cc;
        if (disc < 0) continue;
        const sd = Math.sqrt(disc);
        let t = (-b + sd) / a;
        let hz = oz + t + cz;
        if (hz < zMin || hz > zMax) {
          t = (-b - sd) / a;
          hz = oz + t + cz;
          if (hz < zMin || hz > zMax) continue;
        }
        const i = sy * S + sx;
        if (t < zb[i]) continue;
        const px = ox + t, py = oy + t, pz = oz + t;
        const nx = px * irx2, ny = py * iry2, nz = pz * irz2;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        const c = fn(cx + px, cy + py, hz, nx / nLen, ny / nLen, nz / nLen, px / rx, py / ry, pz / rz);
        if (c) {
          zb[i] = t;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Axis-aligned tapered cylinder/cone along Z, X, or Y
  function cyl(axis, c0, c1, p0, p1, r0, r1, fn, ol = curOL, pt = curPart) {
    // axis: 2=Z (c0=cx,c1=cy,p=z), 0=X (c0=cy,c1=cz,p=x), 1=Y (c0=cx,c1=cz,p=y)
    const mr = Math.max(r0, r1);
    const b0 = [0, 0, 0], b1 = [0, 0, 0];
    if (axis === 2) { b0[0] = c0 - mr; b1[0] = c0 + mr; b0[1] = c1 - mr; b1[1] = c1 + mr; b0[2] = p0; b1[2] = p1; }
    else if (axis === 0) { b0[0] = p0; b1[0] = p1; b0[1] = c0 - mr; b1[1] = c0 + mr; b0[2] = c1 - mr; b1[2] = c1 + mr; }
    else { b0[0] = c0 - mr; b1[0] = c0 + mr; b0[1] = p0; b1[1] = p1; b0[2] = c1 - mr; b1[2] = c1 + mr; }
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const px = i & 1 ? b1[0] : b0[0];
      const py = i & 2 ? b1[1] : b0[1];
      const pz = i & 4 ? b1[2] : b0[2];
      const sx = ox0 + (px - py), sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx; if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy; if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1), sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1), sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    const len = p1 - p0 || 1e-4;
    const dr = (r1 - r0) / len;
    const a = 2 - dr * dr;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz0 = -v * 0.6666667;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3;
        const oy = -u * 0.5 + v3;
        const oz = oz0;
        let q0, q1, qp;
        if (axis === 2) { q0 = ox - c0; q1 = oy - c1; qp = oz; }
        else if (axis === 0) { q0 = oy - c0; q1 = oz - c1; qp = ox; }
        else { q0 = ox - c0; q1 = oz - c1; qp = oy; }
        // Cap at p1 (front cap)
        let bestT = -1e9, hitCap = 0;
        const tCap = p1 - qp;
        const capA = q0 + tCap, capB = q1 + tCap;
        if (capA * capA + capB * capB <= r1 * r1 + 1e-4) {
          bestT = tCap;
          hitCap = 1;
        }
        // Lateral tapered surface: (q0+t)^2 + (q1+t)^2 = (r0 + dr*(qp+t-p0))^2
        const rr0 = r0 + dr * (qp - p0);
        const b = (q0 + q1) - dr * rr0;
        const cc = q0 * q0 + q1 * q1 - rr0 * rr0;
        const disc = b * b - a * cc;
        if (a > 1e-4 && disc >= 0) {
          const tLat = (-b + Math.sqrt(disc)) / a;
          const pv = qp + tLat;
          if (pv >= p0 - 1e-4 && pv <= p1 + 1e-4 && tLat > bestT) {
            bestT = tLat;
            hitCap = 0;
          }
        }
        if (bestT <= -1e8) continue;
        const i = sy * S + sx;
        if (bestT < zb[i]) continue;
        const hx = ox + bestT, hy = oy + bestT, hz = oz + bestT;
        let nx, ny, nz, ang;
        if (hitCap) {
          nx = axis === 0 ? 1 : 0; ny = axis === 1 ? 1 : 0; nz = axis === 2 ? 1 : 0;
          ang = Math.atan2((axis === 2 ? hy : hz) - c1, (axis === 0 ? hy : hx) - c0);
        } else {
          const a0 = q0 + bestT, a1 = q1 + bestT;
          const rad = Math.hypot(a0, a1) || 1;
          const u0 = a0 / rad, u1 = a1 / rad, up = -dr;
          const nl = Math.hypot(u0, u1, up) || 1;
          if (axis === 2) { nx = u0 / nl; ny = u1 / nl; nz = up / nl; }
          else if (axis === 0) { nx = up / nl; ny = u0 / nl; nz = u1 / nl; }
          else { nx = u0 / nl; ny = up / nl; nz = u1 / nl; }
          ang = Math.atan2(a1, a0);
        }
        const pf = ((axis === 2 ? hz : axis === 0 ? hx : hy) - p0) / len;
        const c = fn(hitCap, hx, hy, hz, nx, ny, nz, pf, ang);
        if (c) {
          zb[i] = bestT;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Helper: regular n-gon prism along Z using poly()
  function ngonZ(cx, cy, z0, z1, r, n, rot, fn, ol = curOL, pt = curPart) {
    const planes = [
      [0, 0, 1, z1, 0],
      [0, 0, -1, -z0, 1]
    ];
    const rc = r * Math.cos(Math.PI / n);
    for (let k = 0; k < n; k++) {
      const a = rot + (k + 0.5) * (Math.PI * 2 / n);
      const nx = Math.cos(a), ny = Math.sin(a);
      planes.push([nx, ny, 0, nx * cx + ny * cy + rc, 2 + k]);
    }
    poly(planes, [cx - r, cy - r, z0, cx + r, cy + r, z1], fn, ol, pt);
  }

  // Helper: regular n-gon prism along X
  function ngonX(x0, x1, cy, cz, r, n, rot, fn, ol = curOL, pt = curPart) {
    const planes = [
      [1, 0, 0, x1, 0],
      [-1, 0, 0, -x0, 1]
    ];
    const rc = r * Math.cos(Math.PI / n);
    for (let k = 0; k < n; k++) {
      const a = rot + (k + 0.5) * (Math.PI * 2 / n);
      const ny = Math.cos(a), nz = Math.sin(a);
      planes.push([0, ny, nz, ny * cy + nz * cz + rc, 2 + k]);
    }
    poly(planes, [x0, cy - r, cz - r, x1, cy + r, cz + r], fn, ol, pt);
  }

  // Standard 3-direction upper-left iso light dot product
  function lit(nx, ny, nz) {
    return -0.52 * nx + 0.34 * ny + 0.78 * nz;
  }

  // Parametric dense torus/ring with arbitrary normal axis (nx,ny,nz)
  function ring3(cx, cy, cz, ux, uy, uz, vx, vy, vz, R, tubeR, fn, ol = curOL, pt = curPart) {
    const segs = Math.max(48, Math.ceil(R * 7));
    const nx0 = uy * vz - uz * vy, ny0 = uz * vx - ux * vz, nz0 = ux * vy - uy * vx;
    const prevP = curPart, prevO = curOL;
    curPart = pt; curOL = ol;
    for (let k = 0; k < segs; k++) {
      const a = (k / segs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const px = cx + (ux * ca + vx * sa) * R;
      const py = cy + (uy * ca + vy * sa) * R;
      const pz = cz + (uz * ca + vz * sa) * R;
      const rx = ux * ca + vx * sa, ry = uy * ca + vy * sa, rz = uz * ca + vz * sa;
      const c = fn(a, k, px, py, pz, rx, ry, rz, nx0, ny0, nz0);
      if (c) dot3(px, py, pz, c, tubeR, ol);
    }
    curPart = prevP; curOL = prevO;
  }

  // Exact rotated 3D box (local orthonormal axes U,V,W)
  function rbox(cx, cy, cz, hx, hy, hz, ux, uy, uz, vx, vy, vz, wx, wy, wz, fn, ol = curOL, pt = curPart) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const a = i & 1 ? hx : -hx, b = i & 2 ? hy : -hy, c = i & 4 ? hz : -hz;
      const px = cx + a * ux + b * vx + c * wx;
      const py = cy + a * uy + b * vy + c * wy;
      const pz = cz + a * uz + b * vz + c * wz;
      const sx = ox0 + (px - py), sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx; if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy; if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1), sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1), sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    const du = ux + uy + uz, dv = vx + vy + vz, dw = wx + wy + wz;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0, v3 = v * 0.3333333, oz = -v * 0.6666667 - cz;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0, ox = u * 0.5 + v3 - cx, oy = -u * 0.5 + v3 - cy;
        let tEn = -1e9, tEx = 1e9, fId = 0, fSgn = 1;
        const tests = [
          [ox * ux + oy * uy + oz * uz, du, hx, 0],
          [ox * vx + oy * vy + oz * vz, dv, hy, 1],
          [ox * wx + oy * wy + oz * wz, dw, hz, 2]
        ];
        for (let k = 0; k < 3; k++) {
          const [oL, dL, hL, id] = tests[k];
          if (Math.abs(dL) < 1e-6) {
            if (Math.abs(oL) > hL + 1e-4) { tEn = 1e9; break; }
          } else {
            let t0 = (-hL - oL) / dL, t1 = (hL - oL) / dL, sg = 1;
            if (t0 > t1) { const tmp = t0; t0 = t1; t1 = tmp; sg = -1; }
            if (t0 > tEn) tEn = t0;
            if (t1 < tEx) { tEx = t1; fId = id; fSgn = sg; }
          }
          if (tEn > tEx + 1e-4) break;
        }
        if (tEn > tEx + 1e-4) continue;
        const i = sy * S + sx;
        if (tEx < zb[i]) continue;
        const px = ox + tEx, py = oy + tEx, pz = oz + tEx;
        const lu = px * ux + py * uy + pz * uz;
        const lv = px * vx + py * vy + pz * vz;
        const lw = px * wx + py * wy + pz * wz;
        const nx = fId === 0 ? ux * fSgn : fId === 1 ? vx * fSgn : wx * fSgn;
        const ny = fId === 0 ? uy * fSgn : fId === 1 ? vy * fSgn : wy * fSgn;
        const nz = fId === 0 ? uz * fSgn : fId === 1 ? vz * fSgn : wz * fSgn;
        const colOut = fn(fId, lu, lv, lw, nx, ny, nz);
        if (colOut) { zb[i] = tEx; col[i] = colOut; om[i] = ol; pid[i] = pt; }
      }
    }
  }

  // Soft textured 3D parallelogram/quad (for solar sails, wings, fins, holo planes)
  function quad3(ax, ay, az, ux, uy, uz, vx, vy, vz, nu, nv, fn, ol = curOL, pt = curPart) {
    for (let j = 0; j <= nv; j++) {
      const fv = j / nv;
      for (let i = 0; i <= nu; i++) {
        const fu = i / nu;
        const x = ax + ux * fu + vx * fv;
        const y = ay + uy * fu + vy * fv;
        const z = az + uz * fu + vz * fv;
        const c = fn(fu, fv, x, y, z);
        if (c) {
          const sx = Math.round(ox0 + (x - y));
          const sy = Math.round(oy0 + (x + y) * 0.5 - z);
          put(sx, sy, (x + y + z) * 0.3333333, c, ol, pt);
        }
      }
    }
  }

  function finish(olColor = 1, creaseDelta = 0) {
    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        let c = col[i];
        if (!c) {
          if ((x > 0 && om[i - 1]) || (x < S - 1 && om[i + 1]) ||
              (y > 0 && om[i - S]) || (y < S - 1 && om[i + S])) {
            c = olColor;
          }
        } else if (creaseDelta > 0 && om[i] && pid[i]) {
          const p = pid[i], z = zb[i];
          if ((x > 0 && pid[i - 1] && pid[i - 1] !== p && zb[i - 1] - z > creaseDelta) ||
              (x < S - 1 && pid[i + 1] && pid[i + 1] !== p && zb[i + 1] - z > creaseDelta) ||
              (y > 0 && pid[i - S] && pid[i - S] !== p && zb[i - S] - z > creaseDelta) ||
              (y < S - 1 && pid[i + S] && pid[i + S] !== p && zb[i + S] - z > creaseDelta)) {
            c = olColor;
          }
        }
        px32[i] = c ? P[c] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }


  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const clamp = Math.sin(ph * 2) * 0.5 + 0.5;
    const dip = clamp > 0.65 ? 1.2 : 0;
    const beaconOn = (t % 8) < 4;
    clear();
    ox0 = 38;
    oy0 = 49 + dip;

    // Two sturdy bipedal loader legs & wide industrial feet
    for (const sgn of [-1, 1]) {
      const ly = sgn * 8.5;
      curPart = sgn > 0 ? 2 : 3;
      // Wide foot pad on ground z=-16..-12
      box(-6, ly - 4.0, -16 - dip, 8, ly + 4.0, -12.5 - dip, [8, sgn > 0 ? 7 : 6, 6]);
      // Lower piston shin
      line3(-2, ly, -12.5 - dip, 3, ly, -4, sgn > 0 ? 8 : 7, 2.3);
      // Heavy yellow upper thigh armor
      line3(3, ly, -4, -3, ly, 5, sgn > 0 ? 4 : 3, 2.7);
      dot3(3, ly, -4, 10, 2.0);
    }

    // Yellow armored pelvis & heavy loader torso roll-cage (open industrial cockpit!)
    curPart = 1;
    box(-7.5, -8.5, 2, 6.5, 8.5, 8.0, (f, hx, hy, hz) => f === 1 && hz < 4.5 ? ((Math.floor(hx + 20) & 2) ? 10 : 4) : f === 0 ? 4 : f === 1 ? 3 : 2);
    // Dark cockpit recess interior core
    box(-9.0, -7.8, 8.5, 6.8, 7.8, 22.8, (f, hx, hy, hz) => {
      if (f === 0) return 5;
      if (f === 1) {
        if (hx > -2 && hz > 12 && hz < 21) return hx > 1 && hz > 16 ? 7 : 6;
        if (hz < 11.2) return ((Math.floor(hx + hz + 20) & 2) ? 10 : 4);
        return hz > 20.5 ? 5 : 4;
      }
      if (hz > 11.5 && hz < 21.2 && Math.abs(hy) < 6.0) return 10;
      return 3;
    });
    // Crisp yellow roll-cage framing pillars wrapping the cockpit opening!
    for (const sy of [-8.4, 8.4]) {
      line3(7.4, sy, 8.2, 7.4, sy, 23.6, sy > 0 ? 4 : 3, 1.3);
      line3(-9.2, sy, 23.6, 7.4, sy, 23.6, 5, 1.2);
      line3(7.4, sy, 8.2, -9.2, sy, 8.2, 4, 1.2);
    }
    line3(7.4, -8.4, 23.6, 7.4, 8.4, 23.6, 5, 1.2);
    line3(7.4, -8.4, 15.8, 7.4, 8.4, 15.8, 4, 0.9);
    // Back yellow reactor pack + gray hydraulic exhaust tanks
    box(-14.5, -7.2, 10.5, -9.0, 7.2, 22.5, [4, 3, 2]);
    cyl(2, -13.5, -4.5, 18, 26.5, 2.0, 2.0, () => 7);
    cyl(2, -13.5, 4.5, 18, 26.5, 2.0, 2.0, () => 8);

    // Shoulder flashing yellow-amber rotating beacon light!
    curPart = 4;
    cyl(2, -2, 8.2, 24.5, 28.5, 2.4, 2.1, (cap) => cap ? 13 : beaconOn ? 12 : 11);
    if (beaconOn) dot3(-2, 8.2, 29.5, 13, 1.3, 0);

    // Twin articulated shoulder arms tipped with HUGE opening/closing hydraulic pincer claws!
    const jaw = 2.0 + (1 - clamp) * 4.5;
    for (const sgn of [-1, 1]) {
      curPart = sgn > 0 ? 5 : 6;
      const sy = sgn * 13.5;
      dot3(2, sy, 20.5, 10, 2.8);
      line3(2, sy, 20.5, 11, sy, 13.5, sgn > 0 ? 4 : 3, 2.5);
      dot3(11, sy, 13.5, 8, 2.2);
      line3(11, sy, 13.5, 19.5, sy * 0.9, 13.0, sgn > 0 ? 9 : 8, 2.0);
      // Opening/closing hydraulic jaws
      line3(19.5, sy * 0.9, 13.0, 26.5, sy * 0.85, 13.5 + jaw, 9, 1.5);
      line3(19.5, sy * 0.9, 13.0, 26.5, sy * 0.85, 12.0 - jaw, 7, 1.5);
    }
    return finish(1, 0);
  };

})();
return heavy_loader_mech_iso;
},
function(){
const recon_hover_drone_iso = (() => {
  // 偵察ホバー機  12fps・24コマ

  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#0e0e18","#1e202e","#34384c","#58607c","#8e98b8","#1680d0","#60daff","#defaff","#8a1224","#e42638","#ff868a","#fff4f4"];
  const P = PAL_HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });
  const col = new Uint8Array(S * S);
  const zb = new Float32Array(S * S);
  const om = new Uint8Array(S * S);
  const pid = new Uint8Array(S * S);
  let ox0 = S * 0.5, oy0 = S * 0.5;
  let curPart = 1;
  let curOL = 1;

  function clear() {
    col.fill(0);
    zb.fill(-1e9);
    om.fill(0);
    pid.fill(0);
    curPart = 1;
    curOL = 1;
  }

  function proj(x, y, z) {
    return [ox0 + (x - y), oy0 + (x + y) * 0.5 - z];
  }

  function put(sx, sy, t, c, ol = curOL, pt = curPart) {
    const xi = sx | 0, yi = sy | 0;
    if (!c || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (t >= zb[i]) {
      zb[i] = t;
      col[i] = c;
      om[i] = ol;
      pid[i] = pt;
    }
  }

  function putRaw(sx, sy, c, ol = 0) {
    const xi = sx | 0, yi = sy | 0;
    if (!c || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (col[i] === 0) {
      col[i] = c;
      om[i] = ol;
    }
  }

  function putOver(sx, sy, c, ol = 0) {
    const xi = sx | 0, yi = sy | 0;
    if (!c || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    col[i] = c;
    if (ol) om[i] = ol;
  }

  function dot3(x, y, z, c, r = 0, ol = curOL) {
    const px = ox0 + (x - y);
    const py = oy0 + (x + y) * 0.5 - z;
    const t = (x + y + z) * 0.3333333;
    if (r <= 0.4) {
      put(Math.round(px), Math.round(py), t, c, ol);
      return;
    }
    const rr = r * r;
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= rr) put(Math.round(px + dx), Math.round(py + dy), t + 0.1, c, ol);
      }
    }
  }

  function line3(x0, y0, z0, x1, y1, z1, c, r = 0, ol = curOL) {
    const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const len = Math.max(Math.abs(dx - dy), Math.abs((dx + dy) * 0.5 - dz), 1);
    const steps = Math.ceil(len * 1.6);
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      dot3(x0 + dx * f, y0 + dy * f, z0 + dz * f, typeof c === "function" ? c(f) : c, r, ol);
    }
  }

  // Exact ray-AABB box in 2:1 iso: ray origin O(u,v) + t*(1,1,1), frontmost hit is tExit
  function box(x0, y0, z0, x1, y1, z1, fn, ol = curOL, pt = curPart) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const px = i & 1 ? x1 : x0;
      const py = i & 2 ? y1 : y0;
      const pz = i & 4 ? z1 : z0;
      const sx = ox0 + (px - py);
      const sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx;
      if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1);
    const sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1);
    const sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz = -v * 0.6666667;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3;
        const oy = -u * 0.5 + v3;
        const tEn = Math.max(x0 - ox, y0 - oy, z0 - oz);
        const tx1 = x1 - ox, ty1 = y1 - oy, tz1 = z1 - oz;
        const tEx = Math.min(tx1, ty1, tz1);
        if (tEn > tEx + 1e-4) continue;
        const i = sy * S + sx;
        if (tEx < zb[i]) continue;
        const hx = ox + tEx, hy = oy + tEx, hz = oz + tEx;
        let face = 0; // 0=top(+z), 1=left(+y), 2=right(+x)
        if (tz1 <= tx1 && tz1 <= ty1) face = 0;
        else if (ty1 <= tx1) face = 1;
        else face = 2;
        const c = typeof fn === "function" ? fn(face, hx, hy, hz) : fn[face];
        if (c) {
          zb[i] = tEx;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Convex half-space polyhedron: planes = [[nx,ny,nz,d,faceId], ...] keeping n.p <= d
  function poly(planes, bbox, fn, ol = curOL, pt = curPart) {
    const [bx0, by0, bz0, bx1, by1, bz1] = bbox;
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const px = i & 1 ? bx1 : bx0;
      const py = i & 2 ? by1 : by0;
      const pz = i & 4 ? bz1 : bz0;
      const sx = ox0 + (px - py);
      const sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx;
      if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1);
    const sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1);
    const sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    const np = planes.length;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz = -v * 0.6666667;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3;
        const oy = -u * 0.5 + v3;
        let tEn = -1e9, tEx = 1e9, hitFace = 0;
        for (let k = 0; k < np; k++) {
          const pl = planes[k];
          const nx = pl[0], ny = pl[1], nz = pl[2], d = pl[3];
          const denom = nx + ny + nz;
          const num = d - (nx * ox + ny * oy + nz * oz);
          if (Math.abs(denom) < 1e-6) {
            if (num < -1e-4) { tEn = 1e9; break; }
          } else {
            const t = num / denom;
            if (denom > 0) {
              if (t < tEx) { tEx = t; hitFace = pl[4] !== undefined ? pl[4] : k; }
            } else {
              if (t > tEn) tEn = t;
            }
          }
          if (tEn > tEx + 1e-4) break;
        }
        if (tEn > tEx + 1e-4) continue;
        const i = sy * S + sx;
        if (tEx < zb[i]) continue;
        const hx = ox + tEx, hy = oy + tEx, hz = oz + tEx;
        const hp = planes[hitFace] || planes[0];
        const c = fn(hitFace, hx, hy, hz, hp[0], hp[1], hp[2]);
        if (c) {
          zb[i] = tEx;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Exact ray-ellipsoid (also sphere & dome with zClip)
  function ellip(cx, cy, cz, rx, ry, rz, fn, ol = curOL, pt = curPart, opt = null) {
    const scx = ox0 + (cx - cy);
    const scy = oy0 + (cx + cy) * 0.5 - cz;
    const radX = rx + ry + 1;
    const radY = (rx + ry) * 0.5 + rz + 1;
    const sx0 = Math.max(2, Math.floor(scx - radX));
    const sx1 = Math.min(S - 3, Math.ceil(scx + radX));
    const sy0 = Math.max(2, Math.floor(scy - radY));
    const sy1 = Math.min(S - 3, Math.ceil(scy + radY));
    const irx2 = 1 / (rx * rx), iry2 = 1 / (ry * ry), irz2 = 1 / (rz * rz);
    const a = irx2 + iry2 + irz2;
    const zMin = opt && opt.zMin !== undefined ? opt.zMin : -1e9;
    const zMax = opt && opt.zMax !== undefined ? opt.zMax : 1e9;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz = -v * 0.6666667 - cz;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3 - cx;
        const oy = -u * 0.5 + v3 - cy;
        const b = ox * irx2 + oy * iry2 + oz * irz2;
        const cc = ox * ox * irx2 + oy * oy * iry2 + oz * oz * irz2 - 1;
        const disc = b * b - a * cc;
        if (disc < 0) continue;
        const sd = Math.sqrt(disc);
        let t = (-b + sd) / a;
        let hz = oz + t + cz;
        if (hz < zMin || hz > zMax) {
          t = (-b - sd) / a;
          hz = oz + t + cz;
          if (hz < zMin || hz > zMax) continue;
        }
        const i = sy * S + sx;
        if (t < zb[i]) continue;
        const px = ox + t, py = oy + t, pz = oz + t;
        const nx = px * irx2, ny = py * iry2, nz = pz * irz2;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        const c = fn(cx + px, cy + py, hz, nx / nLen, ny / nLen, nz / nLen, px / rx, py / ry, pz / rz);
        if (c) {
          zb[i] = t;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Axis-aligned tapered cylinder/cone along Z, X, or Y
  function cyl(axis, c0, c1, p0, p1, r0, r1, fn, ol = curOL, pt = curPart) {
    // axis: 2=Z (c0=cx,c1=cy,p=z), 0=X (c0=cy,c1=cz,p=x), 1=Y (c0=cx,c1=cz,p=y)
    const mr = Math.max(r0, r1);
    const b0 = [0, 0, 0], b1 = [0, 0, 0];
    if (axis === 2) { b0[0] = c0 - mr; b1[0] = c0 + mr; b0[1] = c1 - mr; b1[1] = c1 + mr; b0[2] = p0; b1[2] = p1; }
    else if (axis === 0) { b0[0] = p0; b1[0] = p1; b0[1] = c0 - mr; b1[1] = c0 + mr; b0[2] = c1 - mr; b1[2] = c1 + mr; }
    else { b0[0] = c0 - mr; b1[0] = c0 + mr; b0[1] = p0; b1[1] = p1; b0[2] = c1 - mr; b1[2] = c1 + mr; }
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const px = i & 1 ? b1[0] : b0[0];
      const py = i & 2 ? b1[1] : b0[1];
      const pz = i & 4 ? b1[2] : b0[2];
      const sx = ox0 + (px - py), sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx; if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy; if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1), sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1), sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    const len = p1 - p0 || 1e-4;
    const dr = (r1 - r0) / len;
    const a = 2 - dr * dr;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz0 = -v * 0.6666667;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3;
        const oy = -u * 0.5 + v3;
        const oz = oz0;
        let q0, q1, qp;
        if (axis === 2) { q0 = ox - c0; q1 = oy - c1; qp = oz; }
        else if (axis === 0) { q0 = oy - c0; q1 = oz - c1; qp = ox; }
        else { q0 = ox - c0; q1 = oz - c1; qp = oy; }
        // Cap at p1 (front cap)
        let bestT = -1e9, hitCap = 0;
        const tCap = p1 - qp;
        const capA = q0 + tCap, capB = q1 + tCap;
        if (capA * capA + capB * capB <= r1 * r1 + 1e-4) {
          bestT = tCap;
          hitCap = 1;
        }
        // Lateral tapered surface: (q0+t)^2 + (q1+t)^2 = (r0 + dr*(qp+t-p0))^2
        const rr0 = r0 + dr * (qp - p0);
        const b = (q0 + q1) - dr * rr0;
        const cc = q0 * q0 + q1 * q1 - rr0 * rr0;
        const disc = b * b - a * cc;
        if (a > 1e-4 && disc >= 0) {
          const tLat = (-b + Math.sqrt(disc)) / a;
          const pv = qp + tLat;
          if (pv >= p0 - 1e-4 && pv <= p1 + 1e-4 && tLat > bestT) {
            bestT = tLat;
            hitCap = 0;
          }
        }
        if (bestT <= -1e8) continue;
        const i = sy * S + sx;
        if (bestT < zb[i]) continue;
        const hx = ox + bestT, hy = oy + bestT, hz = oz + bestT;
        let nx, ny, nz, ang;
        if (hitCap) {
          nx = axis === 0 ? 1 : 0; ny = axis === 1 ? 1 : 0; nz = axis === 2 ? 1 : 0;
          ang = Math.atan2((axis === 2 ? hy : hz) - c1, (axis === 0 ? hy : hx) - c0);
        } else {
          const a0 = q0 + bestT, a1 = q1 + bestT;
          const rad = Math.hypot(a0, a1) || 1;
          const u0 = a0 / rad, u1 = a1 / rad, up = -dr;
          const nl = Math.hypot(u0, u1, up) || 1;
          if (axis === 2) { nx = u0 / nl; ny = u1 / nl; nz = up / nl; }
          else if (axis === 0) { nx = up / nl; ny = u0 / nl; nz = u1 / nl; }
          else { nx = u0 / nl; ny = up / nl; nz = u1 / nl; }
          ang = Math.atan2(a1, a0);
        }
        const pf = ((axis === 2 ? hz : axis === 0 ? hx : hy) - p0) / len;
        const c = fn(hitCap, hx, hy, hz, nx, ny, nz, pf, ang);
        if (c) {
          zb[i] = bestT;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Helper: regular n-gon prism along Z using poly()
  function ngonZ(cx, cy, z0, z1, r, n, rot, fn, ol = curOL, pt = curPart) {
    const planes = [
      [0, 0, 1, z1, 0],
      [0, 0, -1, -z0, 1]
    ];
    const rc = r * Math.cos(Math.PI / n);
    for (let k = 0; k < n; k++) {
      const a = rot + (k + 0.5) * (Math.PI * 2 / n);
      const nx = Math.cos(a), ny = Math.sin(a);
      planes.push([nx, ny, 0, nx * cx + ny * cy + rc, 2 + k]);
    }
    poly(planes, [cx - r, cy - r, z0, cx + r, cy + r, z1], fn, ol, pt);
  }

  // Helper: regular n-gon prism along X
  function ngonX(x0, x1, cy, cz, r, n, rot, fn, ol = curOL, pt = curPart) {
    const planes = [
      [1, 0, 0, x1, 0],
      [-1, 0, 0, -x0, 1]
    ];
    const rc = r * Math.cos(Math.PI / n);
    for (let k = 0; k < n; k++) {
      const a = rot + (k + 0.5) * (Math.PI * 2 / n);
      const ny = Math.cos(a), nz = Math.sin(a);
      planes.push([0, ny, nz, ny * cy + nz * cz + rc, 2 + k]);
    }
    poly(planes, [x0, cy - r, cz - r, x1, cy + r, cz + r], fn, ol, pt);
  }

  // Standard 3-direction upper-left iso light dot product
  function lit(nx, ny, nz) {
    return -0.52 * nx + 0.34 * ny + 0.78 * nz;
  }

  // Parametric dense torus/ring with arbitrary normal axis (nx,ny,nz)
  function ring3(cx, cy, cz, ux, uy, uz, vx, vy, vz, R, tubeR, fn, ol = curOL, pt = curPart) {
    const segs = Math.max(48, Math.ceil(R * 7));
    const nx0 = uy * vz - uz * vy, ny0 = uz * vx - ux * vz, nz0 = ux * vy - uy * vx;
    const prevP = curPart, prevO = curOL;
    curPart = pt; curOL = ol;
    for (let k = 0; k < segs; k++) {
      const a = (k / segs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const px = cx + (ux * ca + vx * sa) * R;
      const py = cy + (uy * ca + vy * sa) * R;
      const pz = cz + (uz * ca + vz * sa) * R;
      const rx = ux * ca + vx * sa, ry = uy * ca + vy * sa, rz = uz * ca + vz * sa;
      const c = fn(a, k, px, py, pz, rx, ry, rz, nx0, ny0, nz0);
      if (c) dot3(px, py, pz, c, tubeR, ol);
    }
    curPart = prevP; curOL = prevO;
  }

  // Exact rotated 3D box (local orthonormal axes U,V,W)
  function rbox(cx, cy, cz, hx, hy, hz, ux, uy, uz, vx, vy, vz, wx, wy, wz, fn, ol = curOL, pt = curPart) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const a = i & 1 ? hx : -hx, b = i & 2 ? hy : -hy, c = i & 4 ? hz : -hz;
      const px = cx + a * ux + b * vx + c * wx;
      const py = cy + a * uy + b * vy + c * wy;
      const pz = cz + a * uz + b * vz + c * wz;
      const sx = ox0 + (px - py), sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx; if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy; if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1), sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1), sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    const du = ux + uy + uz, dv = vx + vy + vz, dw = wx + wy + wz;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0, v3 = v * 0.3333333, oz = -v * 0.6666667 - cz;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0, ox = u * 0.5 + v3 - cx, oy = -u * 0.5 + v3 - cy;
        let tEn = -1e9, tEx = 1e9, fId = 0, fSgn = 1;
        const tests = [
          [ox * ux + oy * uy + oz * uz, du, hx, 0],
          [ox * vx + oy * vy + oz * vz, dv, hy, 1],
          [ox * wx + oy * wy + oz * wz, dw, hz, 2]
        ];
        for (let k = 0; k < 3; k++) {
          const [oL, dL, hL, id] = tests[k];
          if (Math.abs(dL) < 1e-6) {
            if (Math.abs(oL) > hL + 1e-4) { tEn = 1e9; break; }
          } else {
            let t0 = (-hL - oL) / dL, t1 = (hL - oL) / dL, sg = 1;
            if (t0 > t1) { const tmp = t0; t0 = t1; t1 = tmp; sg = -1; }
            if (t0 > tEn) tEn = t0;
            if (t1 < tEx) { tEx = t1; fId = id; fSgn = sg; }
          }
          if (tEn > tEx + 1e-4) break;
        }
        if (tEn > tEx + 1e-4) continue;
        const i = sy * S + sx;
        if (tEx < zb[i]) continue;
        const px = ox + tEx, py = oy + tEx, pz = oz + tEx;
        const lu = px * ux + py * uy + pz * uz;
        const lv = px * vx + py * vy + pz * vz;
        const lw = px * wx + py * wy + pz * wz;
        const nx = fId === 0 ? ux * fSgn : fId === 1 ? vx * fSgn : wx * fSgn;
        const ny = fId === 0 ? uy * fSgn : fId === 1 ? vy * fSgn : wy * fSgn;
        const nz = fId === 0 ? uz * fSgn : fId === 1 ? vz * fSgn : wz * fSgn;
        const colOut = fn(fId, lu, lv, lw, nx, ny, nz);
        if (colOut) { zb[i] = tEx; col[i] = colOut; om[i] = ol; pid[i] = pt; }
      }
    }
  }

  // Soft textured 3D parallelogram/quad (for solar sails, wings, fins, holo planes)
  function quad3(ax, ay, az, ux, uy, uz, vx, vy, vz, nu, nv, fn, ol = curOL, pt = curPart) {
    for (let j = 0; j <= nv; j++) {
      const fv = j / nv;
      for (let i = 0; i <= nu; i++) {
        const fu = i / nu;
        const x = ax + ux * fu + vx * fv;
        const y = ay + uy * fu + vy * fv;
        const z = az + uz * fu + vz * fv;
        const c = fn(fu, fv, x, y, z);
        if (c) {
          const sx = Math.round(ox0 + (x - y));
          const sy = Math.round(oy0 + (x + y) * 0.5 - z);
          put(sx, sy, (x + y + z) * 0.3333333, c, ol, pt);
        }
      }
    }
  }

  function finish(olColor = 1, creaseDelta = 0) {
    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        let c = col[i];
        if (!c) {
          if ((x > 0 && om[i - 1]) || (x < S - 1 && om[i + 1]) ||
              (y > 0 && om[i - S]) || (y < S - 1 && om[i + S])) {
            c = olColor;
          }
        } else if (creaseDelta > 0 && om[i] && pid[i]) {
          const p = pid[i], z = zb[i];
          if ((x > 0 && pid[i - 1] && pid[i - 1] !== p && zb[i - 1] - z > creaseDelta) ||
              (x < S - 1 && pid[i + 1] && pid[i + 1] !== p && zb[i + 1] - z > creaseDelta) ||
              (y > 0 && pid[i - S] && pid[i - S] !== p && zb[i - S] - z > creaseDelta) ||
              (y < S - 1 && pid[i + S] && pid[i + S] !== p && zb[i + S] - z > creaseDelta)) {
            c = olColor;
          }
        }
        px32[i] = c ? P[c] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }


  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 1.4;
    const look = Math.sin(ph) * 3.4;
    const fanSpin = (t / N) * Math.PI * 6;
    clear();
    ox0 = 40;
    oy0 = 42 - bob;

    // Hanging red optical sensor gimbal sphere beneath center — cleanly visible in front opening!
    curPart = 5;
    ellip(0, 0, -8.5, 8.0, 8.0, 7.8, (hx, hy, hz, nx, ny, nz) => {
      const ex = 5.0 + look * 0.48, ey = 5.0 - look * 0.48, ez = -9.2;
      const ed = Math.hypot(hx - ex, hy - ey, hz - ez);
      if (ed < 2.2) return 12;
      if (ed < 3.6) return 11;
      if (ed < 5.1) return 10;
      if (ed < 6.4) return 9;
      const l = lit(nx, ny, nz);
      return l > 0.35 ? 4 : l > -0.1 ? 3 : 2;
    });

    // 3 matte-black tri-lobed ducted fans arranged 120 deg apart leaving +x,+y front open for the red eye!
    const angles = [Math.PI * 1.25, Math.PI * 0.58, Math.PI * 1.92];
    for (let i = 0; i < 3; i++) {
      const a = angles[i];
      const lx = Math.cos(a) * 14.2;
      const ly = Math.sin(a) * 14.2;
      curPart = 2 + i;
      line3(0, 0, 5, lx, ly, 5, 3, 2.5);
      cyl(2, lx, ly, 1.8, 7.4, 9.2, 9.2, (cap, hx, hy, hz, nx, ny, nz) => {
        const d = Math.hypot(hx - lx, hy - ly);
        if (cap) {
          if (d > 6.4) return d > 8.2 ? 5 : 4;
          const fa = Math.atan2(hy - ly, hx - lx) - fanSpin;
          const blade = Math.sin(fa * 3) > 0.25;
          if (d < 2.0) return 8;
          return blade ? 8 : d > 4.4 ? 6 : 7;
        }
        const l = lit(nx, ny, nz);
        return l > 0.35 ? 4 : l > -0.1 ? 3 : 2;
      });
    }

    // Central sleek matte-black armored dome housing
    curPart = 1;
    ellip(0, 0, 6.2, 10.6, 10.6, 6.4, (hx, hy, hz, nx, ny, nz) => {
      if (hz > 10.8 && Math.hypot(hx, hy) < 3.6) return 5;
      const l = lit(nx, ny, nz);
      return l > 0.55 ? 5 : l > 0.1 ? 4 : l > -0.3 ? 3 : 2;
    });
    return finish(1, 0);
  };

})();
return recon_hover_drone_iso;
},
function(){
const hyperloop_capsule_iso = (() => {
  // 真空チューブ車両  12fps・24コマ

  const S = 82;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#16182a","#66748e","#9eaec6","#d6e0ee","#ffffff","#163056","#1890e0","#62e2ff","#e0fcff","#30384e"];
  const P = PAL_HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });
  const col = new Uint8Array(S * S);
  const zb = new Float32Array(S * S);
  const om = new Uint8Array(S * S);
  const pid = new Uint8Array(S * S);
  let ox0 = S * 0.5, oy0 = S * 0.5;
  let curPart = 1;
  let curOL = 1;

  function clear() {
    col.fill(0);
    zb.fill(-1e9);
    om.fill(0);
    pid.fill(0);
    curPart = 1;
    curOL = 1;
  }

  function proj(x, y, z) {
    return [ox0 + (x - y), oy0 + (x + y) * 0.5 - z];
  }

  function put(sx, sy, t, c, ol = curOL, pt = curPart) {
    const xi = sx | 0, yi = sy | 0;
    if (!c || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (t >= zb[i]) {
      zb[i] = t;
      col[i] = c;
      om[i] = ol;
      pid[i] = pt;
    }
  }

  function putRaw(sx, sy, c, ol = 0) {
    const xi = sx | 0, yi = sy | 0;
    if (!c || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (col[i] === 0) {
      col[i] = c;
      om[i] = ol;
    }
  }

  function putOver(sx, sy, c, ol = 0) {
    const xi = sx | 0, yi = sy | 0;
    if (!c || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    col[i] = c;
    if (ol) om[i] = ol;
  }

  function dot3(x, y, z, c, r = 0, ol = curOL) {
    const px = ox0 + (x - y);
    const py = oy0 + (x + y) * 0.5 - z;
    const t = (x + y + z) * 0.3333333;
    if (r <= 0.4) {
      put(Math.round(px), Math.round(py), t, c, ol);
      return;
    }
    const rr = r * r;
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= rr) put(Math.round(px + dx), Math.round(py + dy), t + 0.1, c, ol);
      }
    }
  }

  function line3(x0, y0, z0, x1, y1, z1, c, r = 0, ol = curOL) {
    const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const len = Math.max(Math.abs(dx - dy), Math.abs((dx + dy) * 0.5 - dz), 1);
    const steps = Math.ceil(len * 1.6);
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      dot3(x0 + dx * f, y0 + dy * f, z0 + dz * f, typeof c === "function" ? c(f) : c, r, ol);
    }
  }

  // Exact ray-AABB box in 2:1 iso: ray origin O(u,v) + t*(1,1,1), frontmost hit is tExit
  function box(x0, y0, z0, x1, y1, z1, fn, ol = curOL, pt = curPart) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const px = i & 1 ? x1 : x0;
      const py = i & 2 ? y1 : y0;
      const pz = i & 4 ? z1 : z0;
      const sx = ox0 + (px - py);
      const sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx;
      if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1);
    const sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1);
    const sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz = -v * 0.6666667;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3;
        const oy = -u * 0.5 + v3;
        const tEn = Math.max(x0 - ox, y0 - oy, z0 - oz);
        const tx1 = x1 - ox, ty1 = y1 - oy, tz1 = z1 - oz;
        const tEx = Math.min(tx1, ty1, tz1);
        if (tEn > tEx + 1e-4) continue;
        const i = sy * S + sx;
        if (tEx < zb[i]) continue;
        const hx = ox + tEx, hy = oy + tEx, hz = oz + tEx;
        let face = 0; // 0=top(+z), 1=left(+y), 2=right(+x)
        if (tz1 <= tx1 && tz1 <= ty1) face = 0;
        else if (ty1 <= tx1) face = 1;
        else face = 2;
        const c = typeof fn === "function" ? fn(face, hx, hy, hz) : fn[face];
        if (c) {
          zb[i] = tEx;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Convex half-space polyhedron: planes = [[nx,ny,nz,d,faceId], ...] keeping n.p <= d
  function poly(planes, bbox, fn, ol = curOL, pt = curPart) {
    const [bx0, by0, bz0, bx1, by1, bz1] = bbox;
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const px = i & 1 ? bx1 : bx0;
      const py = i & 2 ? by1 : by0;
      const pz = i & 4 ? bz1 : bz0;
      const sx = ox0 + (px - py);
      const sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx;
      if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1);
    const sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1);
    const sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    const np = planes.length;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz = -v * 0.6666667;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3;
        const oy = -u * 0.5 + v3;
        let tEn = -1e9, tEx = 1e9, hitFace = 0;
        for (let k = 0; k < np; k++) {
          const pl = planes[k];
          const nx = pl[0], ny = pl[1], nz = pl[2], d = pl[3];
          const denom = nx + ny + nz;
          const num = d - (nx * ox + ny * oy + nz * oz);
          if (Math.abs(denom) < 1e-6) {
            if (num < -1e-4) { tEn = 1e9; break; }
          } else {
            const t = num / denom;
            if (denom > 0) {
              if (t < tEx) { tEx = t; hitFace = pl[4] !== undefined ? pl[4] : k; }
            } else {
              if (t > tEn) tEn = t;
            }
          }
          if (tEn > tEx + 1e-4) break;
        }
        if (tEn > tEx + 1e-4) continue;
        const i = sy * S + sx;
        if (tEx < zb[i]) continue;
        const hx = ox + tEx, hy = oy + tEx, hz = oz + tEx;
        const hp = planes[hitFace] || planes[0];
        const c = fn(hitFace, hx, hy, hz, hp[0], hp[1], hp[2]);
        if (c) {
          zb[i] = tEx;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Exact ray-ellipsoid (also sphere & dome with zClip)
  function ellip(cx, cy, cz, rx, ry, rz, fn, ol = curOL, pt = curPart, opt = null) {
    const scx = ox0 + (cx - cy);
    const scy = oy0 + (cx + cy) * 0.5 - cz;
    const radX = rx + ry + 1;
    const radY = (rx + ry) * 0.5 + rz + 1;
    const sx0 = Math.max(2, Math.floor(scx - radX));
    const sx1 = Math.min(S - 3, Math.ceil(scx + radX));
    const sy0 = Math.max(2, Math.floor(scy - radY));
    const sy1 = Math.min(S - 3, Math.ceil(scy + radY));
    const irx2 = 1 / (rx * rx), iry2 = 1 / (ry * ry), irz2 = 1 / (rz * rz);
    const a = irx2 + iry2 + irz2;
    const zMin = opt && opt.zMin !== undefined ? opt.zMin : -1e9;
    const zMax = opt && opt.zMax !== undefined ? opt.zMax : 1e9;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz = -v * 0.6666667 - cz;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3 - cx;
        const oy = -u * 0.5 + v3 - cy;
        const b = ox * irx2 + oy * iry2 + oz * irz2;
        const cc = ox * ox * irx2 + oy * oy * iry2 + oz * oz * irz2 - 1;
        const disc = b * b - a * cc;
        if (disc < 0) continue;
        const sd = Math.sqrt(disc);
        let t = (-b + sd) / a;
        let hz = oz + t + cz;
        if (hz < zMin || hz > zMax) {
          t = (-b - sd) / a;
          hz = oz + t + cz;
          if (hz < zMin || hz > zMax) continue;
        }
        const i = sy * S + sx;
        if (t < zb[i]) continue;
        const px = ox + t, py = oy + t, pz = oz + t;
        const nx = px * irx2, ny = py * iry2, nz = pz * irz2;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        const c = fn(cx + px, cy + py, hz, nx / nLen, ny / nLen, nz / nLen, px / rx, py / ry, pz / rz);
        if (c) {
          zb[i] = t;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Axis-aligned tapered cylinder/cone along Z, X, or Y
  function cyl(axis, c0, c1, p0, p1, r0, r1, fn, ol = curOL, pt = curPart) {
    // axis: 2=Z (c0=cx,c1=cy,p=z), 0=X (c0=cy,c1=cz,p=x), 1=Y (c0=cx,c1=cz,p=y)
    const mr = Math.max(r0, r1);
    const b0 = [0, 0, 0], b1 = [0, 0, 0];
    if (axis === 2) { b0[0] = c0 - mr; b1[0] = c0 + mr; b0[1] = c1 - mr; b1[1] = c1 + mr; b0[2] = p0; b1[2] = p1; }
    else if (axis === 0) { b0[0] = p0; b1[0] = p1; b0[1] = c0 - mr; b1[1] = c0 + mr; b0[2] = c1 - mr; b1[2] = c1 + mr; }
    else { b0[0] = c0 - mr; b1[0] = c0 + mr; b0[1] = p0; b1[1] = p1; b0[2] = c1 - mr; b1[2] = c1 + mr; }
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const px = i & 1 ? b1[0] : b0[0];
      const py = i & 2 ? b1[1] : b0[1];
      const pz = i & 4 ? b1[2] : b0[2];
      const sx = ox0 + (px - py), sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx; if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy; if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1), sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1), sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    const len = p1 - p0 || 1e-4;
    const dr = (r1 - r0) / len;
    const a = 2 - dr * dr;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz0 = -v * 0.6666667;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3;
        const oy = -u * 0.5 + v3;
        const oz = oz0;
        let q0, q1, qp;
        if (axis === 2) { q0 = ox - c0; q1 = oy - c1; qp = oz; }
        else if (axis === 0) { q0 = oy - c0; q1 = oz - c1; qp = ox; }
        else { q0 = ox - c0; q1 = oz - c1; qp = oy; }
        // Cap at p1 (front cap)
        let bestT = -1e9, hitCap = 0;
        const tCap = p1 - qp;
        const capA = q0 + tCap, capB = q1 + tCap;
        if (capA * capA + capB * capB <= r1 * r1 + 1e-4) {
          bestT = tCap;
          hitCap = 1;
        }
        // Lateral tapered surface: (q0+t)^2 + (q1+t)^2 = (r0 + dr*(qp+t-p0))^2
        const rr0 = r0 + dr * (qp - p0);
        const b = (q0 + q1) - dr * rr0;
        const cc = q0 * q0 + q1 * q1 - rr0 * rr0;
        const disc = b * b - a * cc;
        if (a > 1e-4 && disc >= 0) {
          const tLat = (-b + Math.sqrt(disc)) / a;
          const pv = qp + tLat;
          if (pv >= p0 - 1e-4 && pv <= p1 + 1e-4 && tLat > bestT) {
            bestT = tLat;
            hitCap = 0;
          }
        }
        if (bestT <= -1e8) continue;
        const i = sy * S + sx;
        if (bestT < zb[i]) continue;
        const hx = ox + bestT, hy = oy + bestT, hz = oz + bestT;
        let nx, ny, nz, ang;
        if (hitCap) {
          nx = axis === 0 ? 1 : 0; ny = axis === 1 ? 1 : 0; nz = axis === 2 ? 1 : 0;
          ang = Math.atan2((axis === 2 ? hy : hz) - c1, (axis === 0 ? hy : hx) - c0);
        } else {
          const a0 = q0 + bestT, a1 = q1 + bestT;
          const rad = Math.hypot(a0, a1) || 1;
          const u0 = a0 / rad, u1 = a1 / rad, up = -dr;
          const nl = Math.hypot(u0, u1, up) || 1;
          if (axis === 2) { nx = u0 / nl; ny = u1 / nl; nz = up / nl; }
          else if (axis === 0) { nx = up / nl; ny = u0 / nl; nz = u1 / nl; }
          else { nx = u0 / nl; ny = up / nl; nz = u1 / nl; }
          ang = Math.atan2(a1, a0);
        }
        const pf = ((axis === 2 ? hz : axis === 0 ? hx : hy) - p0) / len;
        const c = fn(hitCap, hx, hy, hz, nx, ny, nz, pf, ang);
        if (c) {
          zb[i] = bestT;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Helper: regular n-gon prism along Z using poly()
  function ngonZ(cx, cy, z0, z1, r, n, rot, fn, ol = curOL, pt = curPart) {
    const planes = [
      [0, 0, 1, z1, 0],
      [0, 0, -1, -z0, 1]
    ];
    const rc = r * Math.cos(Math.PI / n);
    for (let k = 0; k < n; k++) {
      const a = rot + (k + 0.5) * (Math.PI * 2 / n);
      const nx = Math.cos(a), ny = Math.sin(a);
      planes.push([nx, ny, 0, nx * cx + ny * cy + rc, 2 + k]);
    }
    poly(planes, [cx - r, cy - r, z0, cx + r, cy + r, z1], fn, ol, pt);
  }

  // Helper: regular n-gon prism along X
  function ngonX(x0, x1, cy, cz, r, n, rot, fn, ol = curOL, pt = curPart) {
    const planes = [
      [1, 0, 0, x1, 0],
      [-1, 0, 0, -x0, 1]
    ];
    const rc = r * Math.cos(Math.PI / n);
    for (let k = 0; k < n; k++) {
      const a = rot + (k + 0.5) * (Math.PI * 2 / n);
      const ny = Math.cos(a), nz = Math.sin(a);
      planes.push([0, ny, nz, ny * cy + nz * cz + rc, 2 + k]);
    }
    poly(planes, [x0, cy - r, cz - r, x1, cy + r, cz + r], fn, ol, pt);
  }

  // Standard 3-direction upper-left iso light dot product
  function lit(nx, ny, nz) {
    return -0.52 * nx + 0.34 * ny + 0.78 * nz;
  }

  // Parametric dense torus/ring with arbitrary normal axis (nx,ny,nz)
  function ring3(cx, cy, cz, ux, uy, uz, vx, vy, vz, R, tubeR, fn, ol = curOL, pt = curPart) {
    const segs = Math.max(48, Math.ceil(R * 7));
    const nx0 = uy * vz - uz * vy, ny0 = uz * vx - ux * vz, nz0 = ux * vy - uy * vx;
    const prevP = curPart, prevO = curOL;
    curPart = pt; curOL = ol;
    for (let k = 0; k < segs; k++) {
      const a = (k / segs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const px = cx + (ux * ca + vx * sa) * R;
      const py = cy + (uy * ca + vy * sa) * R;
      const pz = cz + (uz * ca + vz * sa) * R;
      const rx = ux * ca + vx * sa, ry = uy * ca + vy * sa, rz = uz * ca + vz * sa;
      const c = fn(a, k, px, py, pz, rx, ry, rz, nx0, ny0, nz0);
      if (c) dot3(px, py, pz, c, tubeR, ol);
    }
    curPart = prevP; curOL = prevO;
  }

  // Exact rotated 3D box (local orthonormal axes U,V,W)
  function rbox(cx, cy, cz, hx, hy, hz, ux, uy, uz, vx, vy, vz, wx, wy, wz, fn, ol = curOL, pt = curPart) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const a = i & 1 ? hx : -hx, b = i & 2 ? hy : -hy, c = i & 4 ? hz : -hz;
      const px = cx + a * ux + b * vx + c * wx;
      const py = cy + a * uy + b * vy + c * wy;
      const pz = cz + a * uz + b * vz + c * wz;
      const sx = ox0 + (px - py), sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx; if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy; if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1), sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1), sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    const du = ux + uy + uz, dv = vx + vy + vz, dw = wx + wy + wz;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0, v3 = v * 0.3333333, oz = -v * 0.6666667 - cz;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0, ox = u * 0.5 + v3 - cx, oy = -u * 0.5 + v3 - cy;
        let tEn = -1e9, tEx = 1e9, fId = 0, fSgn = 1;
        const tests = [
          [ox * ux + oy * uy + oz * uz, du, hx, 0],
          [ox * vx + oy * vy + oz * vz, dv, hy, 1],
          [ox * wx + oy * wy + oz * wz, dw, hz, 2]
        ];
        for (let k = 0; k < 3; k++) {
          const [oL, dL, hL, id] = tests[k];
          if (Math.abs(dL) < 1e-6) {
            if (Math.abs(oL) > hL + 1e-4) { tEn = 1e9; break; }
          } else {
            let t0 = (-hL - oL) / dL, t1 = (hL - oL) / dL, sg = 1;
            if (t0 > t1) { const tmp = t0; t0 = t1; t1 = tmp; sg = -1; }
            if (t0 > tEn) tEn = t0;
            if (t1 < tEx) { tEx = t1; fId = id; fSgn = sg; }
          }
          if (tEn > tEx + 1e-4) break;
        }
        if (tEn > tEx + 1e-4) continue;
        const i = sy * S + sx;
        if (tEx < zb[i]) continue;
        const px = ox + tEx, py = oy + tEx, pz = oz + tEx;
        const lu = px * ux + py * uy + pz * uz;
        const lv = px * vx + py * vy + pz * vz;
        const lw = px * wx + py * wy + pz * wz;
        const nx = fId === 0 ? ux * fSgn : fId === 1 ? vx * fSgn : wx * fSgn;
        const ny = fId === 0 ? uy * fSgn : fId === 1 ? vy * fSgn : wy * fSgn;
        const nz = fId === 0 ? uz * fSgn : fId === 1 ? vz * fSgn : wz * fSgn;
        const colOut = fn(fId, lu, lv, lw, nx, ny, nz);
        if (colOut) { zb[i] = tEx; col[i] = colOut; om[i] = ol; pid[i] = pt; }
      }
    }
  }

  // Soft textured 3D parallelogram/quad (for solar sails, wings, fins, holo planes)
  function quad3(ax, ay, az, ux, uy, uz, vx, vy, vz, nu, nv, fn, ol = curOL, pt = curPart) {
    for (let j = 0; j <= nv; j++) {
      const fv = j / nv;
      for (let i = 0; i <= nu; i++) {
        const fu = i / nu;
        const x = ax + ux * fu + vx * fv;
        const y = ay + uy * fu + vy * fv;
        const z = az + uz * fu + vz * fv;
        const c = fn(fu, fv, x, y, z);
        if (c) {
          const sx = Math.round(ox0 + (x - y));
          const sy = Math.round(oy0 + (x + y) * 0.5 - z);
          put(sx, sy, (x + y + z) * 0.3333333, c, ol, pt);
        }
      }
    }
  }

  function finish(olColor = 1, creaseDelta = 0) {
    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        let c = col[i];
        if (!c) {
          if ((x > 0 && om[i - 1]) || (x < S - 1 && om[i + 1]) ||
              (y > 0 && om[i - S]) || (y < S - 1 && om[i + S])) {
            c = olColor;
          }
        } else if (creaseDelta > 0 && om[i] && pid[i]) {
          const p = pid[i], z = zb[i];
          if ((x > 0 && pid[i - 1] && pid[i - 1] !== p && zb[i - 1] - z > creaseDelta) ||
              (x < S - 1 && pid[i + 1] && pid[i + 1] !== p && zb[i + 1] - z > creaseDelta) ||
              (y > 0 && pid[i - S] && pid[i - S] !== p && zb[i - S] - z > creaseDelta) ||
              (y < S - 1 && pid[i + S] && pid[i + S] !== p && zb[i + S] - z > creaseDelta)) {
            c = olColor;
          }
        }
        px32[i] = c ? P[c] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }


  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const vx = (t % 3 === 0) ? 1.0 : 0;
    const vz = (t % 4 === 0) ? 0.8 : 0;
    const streak = (t * 4) % 24;
    clear();
    ox0 = 40 + vx;
    oy0 = 42 - vz;

    // Crisp cyan slipstream speed lines rushing past rear (no outline)
    for (let i = 0; i < 4; i++) {
      const xs = 18 - ((streak + i * 9) % 44);
      const sy = (i & 1 ? 8.5 : -8.5);
      const sz = (i < 2 ? 4.5 : -5.5);
      for (let k = 0; k < 7; k++) dot3(xs - k, sy, sz, k < 2 ? 9 : 8, 0.3, 0);
    }

    // Sleek silver-and-cyan bullet-shaped streamlined hyperloop pod along X!
    curPart = 1;
    ellip(0, 0, 0, 26.5, 9.2, 8.6, (hx, hy, hz, nx, ny, nz) => {
      // Dark rear exhaust ring
      if (hx < -22.5) return 10;
      // Sleek continuous cyan luminous pane strip along +y side & front nose!
      if (hz > 0.5 && hz < 3.6 && hx > -20 && hx < 20) {
        // Fast luminous pulse racing front (+x) -> back (-x)!
        const wavePos = 22 - ((t * 4.5) % 46);
        const dist = Math.abs(hx - wavePos);
        if (dist < 4.5) return 9;
        if (dist < 9.5) return 8;
        return hx > 10 ? 7 : 6;
      }
      // Subtle lower cyan magnetic skirt line
      if (hz > -5.6 && hz < -4.2 && hx > -18 && hx < 18) return 7;
      // Panel rings
      if (Math.abs(hx - 10) < 0.7 || Math.abs(hx + 8) < 0.7) return 2;
      const l = lit(nx, ny, nz);
      return l > 0.65 ? 5 : l > 0.2 ? 4 : l > -0.25 ? 3 : 2;
    });

    // Subtle dorsal aerodynamic stabilizer ridge
    curPart = 2;
    box(-18, -1.6, 7.6, 12, 1.6, 9.8, (f) => f === 0 ? 5 : f === 1 ? 8 : 3);
    // Bright nose glint
    dot3(25.2, 1.2, 1.8, 9, 1.1, 0);
    return finish(1, 0);
  };

})();
return hyperloop_capsule_iso;
},
function(){
const exo_sub_explorer_iso = (() => {
  // 氷海惑星探査艇  12fps・24コマ

  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#16162a","#98a6c0","#d4deec","#f8faff","#9c3e10","#e06618","#ff9e34","#184892","#3098e8","#88e0ff","#e0fcff","#fff4b2","#363e52"];
  const P = PAL_HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });
  const col = new Uint8Array(S * S);
  const zb = new Float32Array(S * S);
  const om = new Uint8Array(S * S);
  const pid = new Uint8Array(S * S);
  let ox0 = S * 0.5, oy0 = S * 0.5;
  let curPart = 1;
  let curOL = 1;

  function clear() {
    col.fill(0);
    zb.fill(-1e9);
    om.fill(0);
    pid.fill(0);
    curPart = 1;
    curOL = 1;
  }

  function proj(x, y, z) {
    return [ox0 + (x - y), oy0 + (x + y) * 0.5 - z];
  }

  function put(sx, sy, t, c, ol = curOL, pt = curPart) {
    const xi = sx | 0, yi = sy | 0;
    if (!c || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (t >= zb[i]) {
      zb[i] = t;
      col[i] = c;
      om[i] = ol;
      pid[i] = pt;
    }
  }

  function putRaw(sx, sy, c, ol = 0) {
    const xi = sx | 0, yi = sy | 0;
    if (!c || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (col[i] === 0) {
      col[i] = c;
      om[i] = ol;
    }
  }

  function putOver(sx, sy, c, ol = 0) {
    const xi = sx | 0, yi = sy | 0;
    if (!c || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    col[i] = c;
    if (ol) om[i] = ol;
  }

  function dot3(x, y, z, c, r = 0, ol = curOL) {
    const px = ox0 + (x - y);
    const py = oy0 + (x + y) * 0.5 - z;
    const t = (x + y + z) * 0.3333333;
    if (r <= 0.4) {
      put(Math.round(px), Math.round(py), t, c, ol);
      return;
    }
    const rr = r * r;
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= rr) put(Math.round(px + dx), Math.round(py + dy), t + 0.1, c, ol);
      }
    }
  }

  function line3(x0, y0, z0, x1, y1, z1, c, r = 0, ol = curOL) {
    const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const len = Math.max(Math.abs(dx - dy), Math.abs((dx + dy) * 0.5 - dz), 1);
    const steps = Math.ceil(len * 1.6);
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      dot3(x0 + dx * f, y0 + dy * f, z0 + dz * f, typeof c === "function" ? c(f) : c, r, ol);
    }
  }

  // Exact ray-AABB box in 2:1 iso: ray origin O(u,v) + t*(1,1,1), frontmost hit is tExit
  function box(x0, y0, z0, x1, y1, z1, fn, ol = curOL, pt = curPart) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const px = i & 1 ? x1 : x0;
      const py = i & 2 ? y1 : y0;
      const pz = i & 4 ? z1 : z0;
      const sx = ox0 + (px - py);
      const sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx;
      if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1);
    const sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1);
    const sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz = -v * 0.6666667;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3;
        const oy = -u * 0.5 + v3;
        const tEn = Math.max(x0 - ox, y0 - oy, z0 - oz);
        const tx1 = x1 - ox, ty1 = y1 - oy, tz1 = z1 - oz;
        const tEx = Math.min(tx1, ty1, tz1);
        if (tEn > tEx + 1e-4) continue;
        const i = sy * S + sx;
        if (tEx < zb[i]) continue;
        const hx = ox + tEx, hy = oy + tEx, hz = oz + tEx;
        let face = 0; // 0=top(+z), 1=left(+y), 2=right(+x)
        if (tz1 <= tx1 && tz1 <= ty1) face = 0;
        else if (ty1 <= tx1) face = 1;
        else face = 2;
        const c = typeof fn === "function" ? fn(face, hx, hy, hz) : fn[face];
        if (c) {
          zb[i] = tEx;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Convex half-space polyhedron: planes = [[nx,ny,nz,d,faceId], ...] keeping n.p <= d
  function poly(planes, bbox, fn, ol = curOL, pt = curPart) {
    const [bx0, by0, bz0, bx1, by1, bz1] = bbox;
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const px = i & 1 ? bx1 : bx0;
      const py = i & 2 ? by1 : by0;
      const pz = i & 4 ? bz1 : bz0;
      const sx = ox0 + (px - py);
      const sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx;
      if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1);
    const sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1);
    const sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    const np = planes.length;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz = -v * 0.6666667;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3;
        const oy = -u * 0.5 + v3;
        let tEn = -1e9, tEx = 1e9, hitFace = 0;
        for (let k = 0; k < np; k++) {
          const pl = planes[k];
          const nx = pl[0], ny = pl[1], nz = pl[2], d = pl[3];
          const denom = nx + ny + nz;
          const num = d - (nx * ox + ny * oy + nz * oz);
          if (Math.abs(denom) < 1e-6) {
            if (num < -1e-4) { tEn = 1e9; break; }
          } else {
            const t = num / denom;
            if (denom > 0) {
              if (t < tEx) { tEx = t; hitFace = pl[4] !== undefined ? pl[4] : k; }
            } else {
              if (t > tEn) tEn = t;
            }
          }
          if (tEn > tEx + 1e-4) break;
        }
        if (tEn > tEx + 1e-4) continue;
        const i = sy * S + sx;
        if (tEx < zb[i]) continue;
        const hx = ox + tEx, hy = oy + tEx, hz = oz + tEx;
        const hp = planes[hitFace] || planes[0];
        const c = fn(hitFace, hx, hy, hz, hp[0], hp[1], hp[2]);
        if (c) {
          zb[i] = tEx;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Exact ray-ellipsoid (also sphere & dome with zClip)
  function ellip(cx, cy, cz, rx, ry, rz, fn, ol = curOL, pt = curPart, opt = null) {
    const scx = ox0 + (cx - cy);
    const scy = oy0 + (cx + cy) * 0.5 - cz;
    const radX = rx + ry + 1;
    const radY = (rx + ry) * 0.5 + rz + 1;
    const sx0 = Math.max(2, Math.floor(scx - radX));
    const sx1 = Math.min(S - 3, Math.ceil(scx + radX));
    const sy0 = Math.max(2, Math.floor(scy - radY));
    const sy1 = Math.min(S - 3, Math.ceil(scy + radY));
    const irx2 = 1 / (rx * rx), iry2 = 1 / (ry * ry), irz2 = 1 / (rz * rz);
    const a = irx2 + iry2 + irz2;
    const zMin = opt && opt.zMin !== undefined ? opt.zMin : -1e9;
    const zMax = opt && opt.zMax !== undefined ? opt.zMax : 1e9;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz = -v * 0.6666667 - cz;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3 - cx;
        const oy = -u * 0.5 + v3 - cy;
        const b = ox * irx2 + oy * iry2 + oz * irz2;
        const cc = ox * ox * irx2 + oy * oy * iry2 + oz * oz * irz2 - 1;
        const disc = b * b - a * cc;
        if (disc < 0) continue;
        const sd = Math.sqrt(disc);
        let t = (-b + sd) / a;
        let hz = oz + t + cz;
        if (hz < zMin || hz > zMax) {
          t = (-b - sd) / a;
          hz = oz + t + cz;
          if (hz < zMin || hz > zMax) continue;
        }
        const i = sy * S + sx;
        if (t < zb[i]) continue;
        const px = ox + t, py = oy + t, pz = oz + t;
        const nx = px * irx2, ny = py * iry2, nz = pz * irz2;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        const c = fn(cx + px, cy + py, hz, nx / nLen, ny / nLen, nz / nLen, px / rx, py / ry, pz / rz);
        if (c) {
          zb[i] = t;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Axis-aligned tapered cylinder/cone along Z, X, or Y
  function cyl(axis, c0, c1, p0, p1, r0, r1, fn, ol = curOL, pt = curPart) {
    // axis: 2=Z (c0=cx,c1=cy,p=z), 0=X (c0=cy,c1=cz,p=x), 1=Y (c0=cx,c1=cz,p=y)
    const mr = Math.max(r0, r1);
    const b0 = [0, 0, 0], b1 = [0, 0, 0];
    if (axis === 2) { b0[0] = c0 - mr; b1[0] = c0 + mr; b0[1] = c1 - mr; b1[1] = c1 + mr; b0[2] = p0; b1[2] = p1; }
    else if (axis === 0) { b0[0] = p0; b1[0] = p1; b0[1] = c0 - mr; b1[1] = c0 + mr; b0[2] = c1 - mr; b1[2] = c1 + mr; }
    else { b0[0] = c0 - mr; b1[0] = c0 + mr; b0[1] = p0; b1[1] = p1; b0[2] = c1 - mr; b1[2] = c1 + mr; }
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const px = i & 1 ? b1[0] : b0[0];
      const py = i & 2 ? b1[1] : b0[1];
      const pz = i & 4 ? b1[2] : b0[2];
      const sx = ox0 + (px - py), sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx; if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy; if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1), sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1), sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    const len = p1 - p0 || 1e-4;
    const dr = (r1 - r0) / len;
    const a = 2 - dr * dr;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz0 = -v * 0.6666667;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3;
        const oy = -u * 0.5 + v3;
        const oz = oz0;
        let q0, q1, qp;
        if (axis === 2) { q0 = ox - c0; q1 = oy - c1; qp = oz; }
        else if (axis === 0) { q0 = oy - c0; q1 = oz - c1; qp = ox; }
        else { q0 = ox - c0; q1 = oz - c1; qp = oy; }
        // Cap at p1 (front cap)
        let bestT = -1e9, hitCap = 0;
        const tCap = p1 - qp;
        const capA = q0 + tCap, capB = q1 + tCap;
        if (capA * capA + capB * capB <= r1 * r1 + 1e-4) {
          bestT = tCap;
          hitCap = 1;
        }
        // Lateral tapered surface: (q0+t)^2 + (q1+t)^2 = (r0 + dr*(qp+t-p0))^2
        const rr0 = r0 + dr * (qp - p0);
        const b = (q0 + q1) - dr * rr0;
        const cc = q0 * q0 + q1 * q1 - rr0 * rr0;
        const disc = b * b - a * cc;
        if (a > 1e-4 && disc >= 0) {
          const tLat = (-b + Math.sqrt(disc)) / a;
          const pv = qp + tLat;
          if (pv >= p0 - 1e-4 && pv <= p1 + 1e-4 && tLat > bestT) {
            bestT = tLat;
            hitCap = 0;
          }
        }
        if (bestT <= -1e8) continue;
        const i = sy * S + sx;
        if (bestT < zb[i]) continue;
        const hx = ox + bestT, hy = oy + bestT, hz = oz + bestT;
        let nx, ny, nz, ang;
        if (hitCap) {
          nx = axis === 0 ? 1 : 0; ny = axis === 1 ? 1 : 0; nz = axis === 2 ? 1 : 0;
          ang = Math.atan2((axis === 2 ? hy : hz) - c1, (axis === 0 ? hy : hx) - c0);
        } else {
          const a0 = q0 + bestT, a1 = q1 + bestT;
          const rad = Math.hypot(a0, a1) || 1;
          const u0 = a0 / rad, u1 = a1 / rad, up = -dr;
          const nl = Math.hypot(u0, u1, up) || 1;
          if (axis === 2) { nx = u0 / nl; ny = u1 / nl; nz = up / nl; }
          else if (axis === 0) { nx = up / nl; ny = u0 / nl; nz = u1 / nl; }
          else { nx = u0 / nl; ny = up / nl; nz = u1 / nl; }
          ang = Math.atan2(a1, a0);
        }
        const pf = ((axis === 2 ? hz : axis === 0 ? hx : hy) - p0) / len;
        const c = fn(hitCap, hx, hy, hz, nx, ny, nz, pf, ang);
        if (c) {
          zb[i] = bestT;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Helper: regular n-gon prism along Z using poly()
  function ngonZ(cx, cy, z0, z1, r, n, rot, fn, ol = curOL, pt = curPart) {
    const planes = [
      [0, 0, 1, z1, 0],
      [0, 0, -1, -z0, 1]
    ];
    const rc = r * Math.cos(Math.PI / n);
    for (let k = 0; k < n; k++) {
      const a = rot + (k + 0.5) * (Math.PI * 2 / n);
      const nx = Math.cos(a), ny = Math.sin(a);
      planes.push([nx, ny, 0, nx * cx + ny * cy + rc, 2 + k]);
    }
    poly(planes, [cx - r, cy - r, z0, cx + r, cy + r, z1], fn, ol, pt);
  }

  // Helper: regular n-gon prism along X
  function ngonX(x0, x1, cy, cz, r, n, rot, fn, ol = curOL, pt = curPart) {
    const planes = [
      [1, 0, 0, x1, 0],
      [-1, 0, 0, -x0, 1]
    ];
    const rc = r * Math.cos(Math.PI / n);
    for (let k = 0; k < n; k++) {
      const a = rot + (k + 0.5) * (Math.PI * 2 / n);
      const ny = Math.cos(a), nz = Math.sin(a);
      planes.push([0, ny, nz, ny * cy + nz * cz + rc, 2 + k]);
    }
    poly(planes, [x0, cy - r, cz - r, x1, cy + r, cz + r], fn, ol, pt);
  }

  // Standard 3-direction upper-left iso light dot product
  function lit(nx, ny, nz) {
    return -0.52 * nx + 0.34 * ny + 0.78 * nz;
  }

  // Parametric dense torus/ring with arbitrary normal axis (nx,ny,nz)
  function ring3(cx, cy, cz, ux, uy, uz, vx, vy, vz, R, tubeR, fn, ol = curOL, pt = curPart) {
    const segs = Math.max(48, Math.ceil(R * 7));
    const nx0 = uy * vz - uz * vy, ny0 = uz * vx - ux * vz, nz0 = ux * vy - uy * vx;
    const prevP = curPart, prevO = curOL;
    curPart = pt; curOL = ol;
    for (let k = 0; k < segs; k++) {
      const a = (k / segs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const px = cx + (ux * ca + vx * sa) * R;
      const py = cy + (uy * ca + vy * sa) * R;
      const pz = cz + (uz * ca + vz * sa) * R;
      const rx = ux * ca + vx * sa, ry = uy * ca + vy * sa, rz = uz * ca + vz * sa;
      const c = fn(a, k, px, py, pz, rx, ry, rz, nx0, ny0, nz0);
      if (c) dot3(px, py, pz, c, tubeR, ol);
    }
    curPart = prevP; curOL = prevO;
  }

  // Exact rotated 3D box (local orthonormal axes U,V,W)
  function rbox(cx, cy, cz, hx, hy, hz, ux, uy, uz, vx, vy, vz, wx, wy, wz, fn, ol = curOL, pt = curPart) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const a = i & 1 ? hx : -hx, b = i & 2 ? hy : -hy, c = i & 4 ? hz : -hz;
      const px = cx + a * ux + b * vx + c * wx;
      const py = cy + a * uy + b * vy + c * wy;
      const pz = cz + a * uz + b * vz + c * wz;
      const sx = ox0 + (px - py), sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx; if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy; if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1), sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1), sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    const du = ux + uy + uz, dv = vx + vy + vz, dw = wx + wy + wz;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0, v3 = v * 0.3333333, oz = -v * 0.6666667 - cz;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0, ox = u * 0.5 + v3 - cx, oy = -u * 0.5 + v3 - cy;
        let tEn = -1e9, tEx = 1e9, fId = 0, fSgn = 1;
        const tests = [
          [ox * ux + oy * uy + oz * uz, du, hx, 0],
          [ox * vx + oy * vy + oz * vz, dv, hy, 1],
          [ox * wx + oy * wy + oz * wz, dw, hz, 2]
        ];
        for (let k = 0; k < 3; k++) {
          const [oL, dL, hL, id] = tests[k];
          if (Math.abs(dL) < 1e-6) {
            if (Math.abs(oL) > hL + 1e-4) { tEn = 1e9; break; }
          } else {
            let t0 = (-hL - oL) / dL, t1 = (hL - oL) / dL, sg = 1;
            if (t0 > t1) { const tmp = t0; t0 = t1; t1 = tmp; sg = -1; }
            if (t0 > tEn) tEn = t0;
            if (t1 < tEx) { tEx = t1; fId = id; fSgn = sg; }
          }
          if (tEn > tEx + 1e-4) break;
        }
        if (tEn > tEx + 1e-4) continue;
        const i = sy * S + sx;
        if (tEx < zb[i]) continue;
        const px = ox + tEx, py = oy + tEx, pz = oz + tEx;
        const lu = px * ux + py * uy + pz * uz;
        const lv = px * vx + py * vy + pz * vz;
        const lw = px * wx + py * wy + pz * wz;
        const nx = fId === 0 ? ux * fSgn : fId === 1 ? vx * fSgn : wx * fSgn;
        const ny = fId === 0 ? uy * fSgn : fId === 1 ? vy * fSgn : wy * fSgn;
        const nz = fId === 0 ? uz * fSgn : fId === 1 ? vz * fSgn : wz * fSgn;
        const colOut = fn(fId, lu, lv, lw, nx, ny, nz);
        if (colOut) { zb[i] = tEx; col[i] = colOut; om[i] = ol; pid[i] = pt; }
      }
    }
  }

  // Soft textured 3D parallelogram/quad (for solar sails, wings, fins, holo planes)
  function quad3(ax, ay, az, ux, uy, uz, vx, vy, vz, nu, nv, fn, ol = curOL, pt = curPart) {
    for (let j = 0; j <= nv; j++) {
      const fv = j / nv;
      for (let i = 0; i <= nu; i++) {
        const fu = i / nu;
        const x = ax + ux * fu + vx * fv;
        const y = ay + uy * fu + vy * fv;
        const z = az + uz * fu + vz * fv;
        const c = fn(fu, fv, x, y, z);
        if (c) {
          const sx = Math.round(ox0 + (x - y));
          const sy = Math.round(oy0 + (x + y) * 0.5 - z);
          put(sx, sy, (x + y + z) * 0.3333333, c, ol, pt);
        }
      }
    }
  }

  function finish(olColor = 1, creaseDelta = 0) {
    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        let c = col[i];
        if (!c) {
          if ((x > 0 && om[i - 1]) || (x < S - 1 && om[i + 1]) ||
              (y > 0 && om[i - S]) || (y < S - 1 && om[i + S])) {
            c = olColor;
          }
        } else if (creaseDelta > 0 && om[i] && pid[i]) {
          const p = pid[i], z = zb[i];
          if ((x > 0 && pid[i - 1] && pid[i - 1] !== p && zb[i - 1] - z > creaseDelta) ||
              (x < S - 1 && pid[i + 1] && pid[i + 1] !== p && zb[i + 1] - z > creaseDelta) ||
              (y > 0 && pid[i - S] && pid[i - S] !== p && zb[i - S] - z > creaseDelta) ||
              (y < S - 1 && pid[i + S] && pid[i + S] !== p && zb[i + S] - z > creaseDelta)) {
            c = olColor;
          }
        }
        px32[i] = c ? P[c] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }


  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 1.1;
    clear();
    ox0 = 38;
    oy0 = 42 - bob;

    // Soft checkerboard-dithered pale cyan searchlight cone projecting forward (+x) (no outline!)
    for (let j = 1; j <= 15; j++) {
      const r = 1.6 + j * 0.42;
      for (let dz = -8; dz <= 8; dz++) {
        for (let dy = -8; dy <= 8; dy++) {
          const d = Math.hypot(dy, dz);
          if (d > r) continue;
          if (((dy + dz + j + t) & 1) && j > 4) continue;
          dot3(20 + j, dy * 0.8, dz * 0.8, j < 5 ? 11 : 10, 0.3, 0);
        }
      }
    }

    // Triple rotating blue rear propulsion rings at -x!
    for (let ri = 0; ri < 3; ri++) {
      const rx = -21 + ri * 4.5;
      curPart = 4 + ri;
      const rad = 4.6 + ri * 1.4;
      ring3(rx, 0, 0, 0, 1, 0, 0, 0, 1, rad, 1.35, (a) => {
        const spin = Math.sin((a - ph * 2) * 3 + ri);
        return spin > 0.35 ? 11 : spin > -0.2 ? 10 : 9;
      }, 1, 4 + ri);
    }

    // Blue dorsal sensor fin & side hydroplane fins
    curPart = 2;
    poly([
      [0, 1, 0, 1.4, 0], [0, -1, 0, 1.4, 1],
      [0, 0, 1, 15.5, 2], [0, 0, -1, -5, 3],
      [-0.8, 0, 0.6, 5.5, 4], [0.7, 0, 0.7, 10, 5]
    ], [-6, -1.6, 5, 9, 1.6, 16], (f) => f === 0 ? 9 : 8);
    // Side wing fins
    box(-10, -15, -1.5, 1, 15, 1.0, (f, hx, hy) => Math.abs(hy) > 12 ? 10 : f === 0 ? 9 : 8);

    // Sharp white & orange torpedo hull!
    curPart = 1;
    ellip(0, 0, 0, 21.0, 8.8, 8.2, (hx, hy, hz, nx, ny, nz) => {
      // Dark collar ring separating nose & rear
      if (Math.abs(hx - 10) < 1.1 || Math.abs(hx + 7) < 1.0) return 13;
      // Vivid orange nose cone & mid-band
      if (hx > 10.5 || (hx > -7 && hx < -1)) {
        const l = lit(nx, ny, nz);
        return l > 0.35 ? 7 : l > -0.15 ? 6 : 5;
      }
      // Small cyan cockpit viewport
      if (hx > 4.5 && hx < 9.5 && hz > 1.2 && hz < 5.0 && hy > 4.0) return 11;
      const l = lit(nx, ny, nz);
      return l > 0.5 ? 4 : l > 0.05 ? 3 : 2;
    });

    // Warm searchlight lens at tip of nose
    dot3(20.6, 0, 0, 12, 1.8, 0);
    dot3(20.8, 0.6, 0.6, 11, 0.8, 0);
    return finish(1, 0);
  };

})();
return exo_sub_explorer_iso;
},
function(){
const space_elevator_car_iso = (() => {
  // 軌道昇降キャビン  12fps・36コマ

  const S = 82;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#16162a","#56627a","#8e9cb6","#c6d2e8","#f4f8ff","#b0bcd2","#e2eaf6","#1c2c48","#2086e2","#6cdeff","#e2fcff","#ffc656"];
  const P = PAL_HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });
  const col = new Uint8Array(S * S);
  const zb = new Float32Array(S * S);
  const om = new Uint8Array(S * S);
  const pid = new Uint8Array(S * S);
  let ox0 = S * 0.5, oy0 = S * 0.5;
  let curPart = 1;
  let curOL = 1;

  function clear() {
    col.fill(0);
    zb.fill(-1e9);
    om.fill(0);
    pid.fill(0);
    curPart = 1;
    curOL = 1;
  }

  function proj(x, y, z) {
    return [ox0 + (x - y), oy0 + (x + y) * 0.5 - z];
  }

  function put(sx, sy, t, c, ol = curOL, pt = curPart) {
    const xi = sx | 0, yi = sy | 0;
    if (!c || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (t >= zb[i]) {
      zb[i] = t;
      col[i] = c;
      om[i] = ol;
      pid[i] = pt;
    }
  }

  function putRaw(sx, sy, c, ol = 0) {
    const xi = sx | 0, yi = sy | 0;
    if (!c || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (col[i] === 0) {
      col[i] = c;
      om[i] = ol;
    }
  }

  function putOver(sx, sy, c, ol = 0) {
    const xi = sx | 0, yi = sy | 0;
    if (!c || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    col[i] = c;
    if (ol) om[i] = ol;
  }

  function dot3(x, y, z, c, r = 0, ol = curOL) {
    const px = ox0 + (x - y);
    const py = oy0 + (x + y) * 0.5 - z;
    const t = (x + y + z) * 0.3333333;
    if (r <= 0.4) {
      put(Math.round(px), Math.round(py), t, c, ol);
      return;
    }
    const rr = r * r;
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= rr) put(Math.round(px + dx), Math.round(py + dy), t + 0.1, c, ol);
      }
    }
  }

  function line3(x0, y0, z0, x1, y1, z1, c, r = 0, ol = curOL) {
    const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const len = Math.max(Math.abs(dx - dy), Math.abs((dx + dy) * 0.5 - dz), 1);
    const steps = Math.ceil(len * 1.6);
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      dot3(x0 + dx * f, y0 + dy * f, z0 + dz * f, typeof c === "function" ? c(f) : c, r, ol);
    }
  }

  // Exact ray-AABB box in 2:1 iso: ray origin O(u,v) + t*(1,1,1), frontmost hit is tExit
  function box(x0, y0, z0, x1, y1, z1, fn, ol = curOL, pt = curPart) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const px = i & 1 ? x1 : x0;
      const py = i & 2 ? y1 : y0;
      const pz = i & 4 ? z1 : z0;
      const sx = ox0 + (px - py);
      const sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx;
      if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1);
    const sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1);
    const sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz = -v * 0.6666667;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3;
        const oy = -u * 0.5 + v3;
        const tEn = Math.max(x0 - ox, y0 - oy, z0 - oz);
        const tx1 = x1 - ox, ty1 = y1 - oy, tz1 = z1 - oz;
        const tEx = Math.min(tx1, ty1, tz1);
        if (tEn > tEx + 1e-4) continue;
        const i = sy * S + sx;
        if (tEx < zb[i]) continue;
        const hx = ox + tEx, hy = oy + tEx, hz = oz + tEx;
        let face = 0; // 0=top(+z), 1=left(+y), 2=right(+x)
        if (tz1 <= tx1 && tz1 <= ty1) face = 0;
        else if (ty1 <= tx1) face = 1;
        else face = 2;
        const c = typeof fn === "function" ? fn(face, hx, hy, hz) : fn[face];
        if (c) {
          zb[i] = tEx;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Convex half-space polyhedron: planes = [[nx,ny,nz,d,faceId], ...] keeping n.p <= d
  function poly(planes, bbox, fn, ol = curOL, pt = curPart) {
    const [bx0, by0, bz0, bx1, by1, bz1] = bbox;
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const px = i & 1 ? bx1 : bx0;
      const py = i & 2 ? by1 : by0;
      const pz = i & 4 ? bz1 : bz0;
      const sx = ox0 + (px - py);
      const sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx;
      if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1);
    const sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1);
    const sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    const np = planes.length;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz = -v * 0.6666667;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3;
        const oy = -u * 0.5 + v3;
        let tEn = -1e9, tEx = 1e9, hitFace = 0;
        for (let k = 0; k < np; k++) {
          const pl = planes[k];
          const nx = pl[0], ny = pl[1], nz = pl[2], d = pl[3];
          const denom = nx + ny + nz;
          const num = d - (nx * ox + ny * oy + nz * oz);
          if (Math.abs(denom) < 1e-6) {
            if (num < -1e-4) { tEn = 1e9; break; }
          } else {
            const t = num / denom;
            if (denom > 0) {
              if (t < tEx) { tEx = t; hitFace = pl[4] !== undefined ? pl[4] : k; }
            } else {
              if (t > tEn) tEn = t;
            }
          }
          if (tEn > tEx + 1e-4) break;
        }
        if (tEn > tEx + 1e-4) continue;
        const i = sy * S + sx;
        if (tEx < zb[i]) continue;
        const hx = ox + tEx, hy = oy + tEx, hz = oz + tEx;
        const hp = planes[hitFace] || planes[0];
        const c = fn(hitFace, hx, hy, hz, hp[0], hp[1], hp[2]);
        if (c) {
          zb[i] = tEx;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Exact ray-ellipsoid (also sphere & dome with zClip)
  function ellip(cx, cy, cz, rx, ry, rz, fn, ol = curOL, pt = curPart, opt = null) {
    const scx = ox0 + (cx - cy);
    const scy = oy0 + (cx + cy) * 0.5 - cz;
    const radX = rx + ry + 1;
    const radY = (rx + ry) * 0.5 + rz + 1;
    const sx0 = Math.max(2, Math.floor(scx - radX));
    const sx1 = Math.min(S - 3, Math.ceil(scx + radX));
    const sy0 = Math.max(2, Math.floor(scy - radY));
    const sy1 = Math.min(S - 3, Math.ceil(scy + radY));
    const irx2 = 1 / (rx * rx), iry2 = 1 / (ry * ry), irz2 = 1 / (rz * rz);
    const a = irx2 + iry2 + irz2;
    const zMin = opt && opt.zMin !== undefined ? opt.zMin : -1e9;
    const zMax = opt && opt.zMax !== undefined ? opt.zMax : 1e9;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz = -v * 0.6666667 - cz;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3 - cx;
        const oy = -u * 0.5 + v3 - cy;
        const b = ox * irx2 + oy * iry2 + oz * irz2;
        const cc = ox * ox * irx2 + oy * oy * iry2 + oz * oz * irz2 - 1;
        const disc = b * b - a * cc;
        if (disc < 0) continue;
        const sd = Math.sqrt(disc);
        let t = (-b + sd) / a;
        let hz = oz + t + cz;
        if (hz < zMin || hz > zMax) {
          t = (-b - sd) / a;
          hz = oz + t + cz;
          if (hz < zMin || hz > zMax) continue;
        }
        const i = sy * S + sx;
        if (t < zb[i]) continue;
        const px = ox + t, py = oy + t, pz = oz + t;
        const nx = px * irx2, ny = py * iry2, nz = pz * irz2;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        const c = fn(cx + px, cy + py, hz, nx / nLen, ny / nLen, nz / nLen, px / rx, py / ry, pz / rz);
        if (c) {
          zb[i] = t;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Axis-aligned tapered cylinder/cone along Z, X, or Y
  function cyl(axis, c0, c1, p0, p1, r0, r1, fn, ol = curOL, pt = curPart) {
    // axis: 2=Z (c0=cx,c1=cy,p=z), 0=X (c0=cy,c1=cz,p=x), 1=Y (c0=cx,c1=cz,p=y)
    const mr = Math.max(r0, r1);
    const b0 = [0, 0, 0], b1 = [0, 0, 0];
    if (axis === 2) { b0[0] = c0 - mr; b1[0] = c0 + mr; b0[1] = c1 - mr; b1[1] = c1 + mr; b0[2] = p0; b1[2] = p1; }
    else if (axis === 0) { b0[0] = p0; b1[0] = p1; b0[1] = c0 - mr; b1[1] = c0 + mr; b0[2] = c1 - mr; b1[2] = c1 + mr; }
    else { b0[0] = c0 - mr; b1[0] = c0 + mr; b0[1] = p0; b1[1] = p1; b0[2] = c1 - mr; b1[2] = c1 + mr; }
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const px = i & 1 ? b1[0] : b0[0];
      const py = i & 2 ? b1[1] : b0[1];
      const pz = i & 4 ? b1[2] : b0[2];
      const sx = ox0 + (px - py), sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx; if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy; if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1), sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1), sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    const len = p1 - p0 || 1e-4;
    const dr = (r1 - r0) / len;
    const a = 2 - dr * dr;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz0 = -v * 0.6666667;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3;
        const oy = -u * 0.5 + v3;
        const oz = oz0;
        let q0, q1, qp;
        if (axis === 2) { q0 = ox - c0; q1 = oy - c1; qp = oz; }
        else if (axis === 0) { q0 = oy - c0; q1 = oz - c1; qp = ox; }
        else { q0 = ox - c0; q1 = oz - c1; qp = oy; }
        // Cap at p1 (front cap)
        let bestT = -1e9, hitCap = 0;
        const tCap = p1 - qp;
        const capA = q0 + tCap, capB = q1 + tCap;
        if (capA * capA + capB * capB <= r1 * r1 + 1e-4) {
          bestT = tCap;
          hitCap = 1;
        }
        // Lateral tapered surface: (q0+t)^2 + (q1+t)^2 = (r0 + dr*(qp+t-p0))^2
        const rr0 = r0 + dr * (qp - p0);
        const b = (q0 + q1) - dr * rr0;
        const cc = q0 * q0 + q1 * q1 - rr0 * rr0;
        const disc = b * b - a * cc;
        if (a > 1e-4 && disc >= 0) {
          const tLat = (-b + Math.sqrt(disc)) / a;
          const pv = qp + tLat;
          if (pv >= p0 - 1e-4 && pv <= p1 + 1e-4 && tLat > bestT) {
            bestT = tLat;
            hitCap = 0;
          }
        }
        if (bestT <= -1e8) continue;
        const i = sy * S + sx;
        if (bestT < zb[i]) continue;
        const hx = ox + bestT, hy = oy + bestT, hz = oz + bestT;
        let nx, ny, nz, ang;
        if (hitCap) {
          nx = axis === 0 ? 1 : 0; ny = axis === 1 ? 1 : 0; nz = axis === 2 ? 1 : 0;
          ang = Math.atan2((axis === 2 ? hy : hz) - c1, (axis === 0 ? hy : hx) - c0);
        } else {
          const a0 = q0 + bestT, a1 = q1 + bestT;
          const rad = Math.hypot(a0, a1) || 1;
          const u0 = a0 / rad, u1 = a1 / rad, up = -dr;
          const nl = Math.hypot(u0, u1, up) || 1;
          if (axis === 2) { nx = u0 / nl; ny = u1 / nl; nz = up / nl; }
          else if (axis === 0) { nx = up / nl; ny = u0 / nl; nz = u1 / nl; }
          else { nx = u0 / nl; ny = up / nl; nz = u1 / nl; }
          ang = Math.atan2(a1, a0);
        }
        const pf = ((axis === 2 ? hz : axis === 0 ? hx : hy) - p0) / len;
        const c = fn(hitCap, hx, hy, hz, nx, ny, nz, pf, ang);
        if (c) {
          zb[i] = bestT;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Helper: regular n-gon prism along Z using poly()
  function ngonZ(cx, cy, z0, z1, r, n, rot, fn, ol = curOL, pt = curPart) {
    const planes = [
      [0, 0, 1, z1, 0],
      [0, 0, -1, -z0, 1]
    ];
    const rc = r * Math.cos(Math.PI / n);
    for (let k = 0; k < n; k++) {
      const a = rot + (k + 0.5) * (Math.PI * 2 / n);
      const nx = Math.cos(a), ny = Math.sin(a);
      planes.push([nx, ny, 0, nx * cx + ny * cy + rc, 2 + k]);
    }
    poly(planes, [cx - r, cy - r, z0, cx + r, cy + r, z1], fn, ol, pt);
  }

  // Helper: regular n-gon prism along X
  function ngonX(x0, x1, cy, cz, r, n, rot, fn, ol = curOL, pt = curPart) {
    const planes = [
      [1, 0, 0, x1, 0],
      [-1, 0, 0, -x0, 1]
    ];
    const rc = r * Math.cos(Math.PI / n);
    for (let k = 0; k < n; k++) {
      const a = rot + (k + 0.5) * (Math.PI * 2 / n);
      const ny = Math.cos(a), nz = Math.sin(a);
      planes.push([0, ny, nz, ny * cy + nz * cz + rc, 2 + k]);
    }
    poly(planes, [x0, cy - r, cz - r, x1, cy + r, cz + r], fn, ol, pt);
  }

  // Standard 3-direction upper-left iso light dot product
  function lit(nx, ny, nz) {
    return -0.52 * nx + 0.34 * ny + 0.78 * nz;
  }

  // Parametric dense torus/ring with arbitrary normal axis (nx,ny,nz)
  function ring3(cx, cy, cz, ux, uy, uz, vx, vy, vz, R, tubeR, fn, ol = curOL, pt = curPart) {
    const segs = Math.max(48, Math.ceil(R * 7));
    const nx0 = uy * vz - uz * vy, ny0 = uz * vx - ux * vz, nz0 = ux * vy - uy * vx;
    const prevP = curPart, prevO = curOL;
    curPart = pt; curOL = ol;
    for (let k = 0; k < segs; k++) {
      const a = (k / segs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const px = cx + (ux * ca + vx * sa) * R;
      const py = cy + (uy * ca + vy * sa) * R;
      const pz = cz + (uz * ca + vz * sa) * R;
      const rx = ux * ca + vx * sa, ry = uy * ca + vy * sa, rz = uz * ca + vz * sa;
      const c = fn(a, k, px, py, pz, rx, ry, rz, nx0, ny0, nz0);
      if (c) dot3(px, py, pz, c, tubeR, ol);
    }
    curPart = prevP; curOL = prevO;
  }

  // Exact rotated 3D box (local orthonormal axes U,V,W)
  function rbox(cx, cy, cz, hx, hy, hz, ux, uy, uz, vx, vy, vz, wx, wy, wz, fn, ol = curOL, pt = curPart) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const a = i & 1 ? hx : -hx, b = i & 2 ? hy : -hy, c = i & 4 ? hz : -hz;
      const px = cx + a * ux + b * vx + c * wx;
      const py = cy + a * uy + b * vy + c * wy;
      const pz = cz + a * uz + b * vz + c * wz;
      const sx = ox0 + (px - py), sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx; if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy; if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1), sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1), sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    const du = ux + uy + uz, dv = vx + vy + vz, dw = wx + wy + wz;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0, v3 = v * 0.3333333, oz = -v * 0.6666667 - cz;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0, ox = u * 0.5 + v3 - cx, oy = -u * 0.5 + v3 - cy;
        let tEn = -1e9, tEx = 1e9, fId = 0, fSgn = 1;
        const tests = [
          [ox * ux + oy * uy + oz * uz, du, hx, 0],
          [ox * vx + oy * vy + oz * vz, dv, hy, 1],
          [ox * wx + oy * wy + oz * wz, dw, hz, 2]
        ];
        for (let k = 0; k < 3; k++) {
          const [oL, dL, hL, id] = tests[k];
          if (Math.abs(dL) < 1e-6) {
            if (Math.abs(oL) > hL + 1e-4) { tEn = 1e9; break; }
          } else {
            let t0 = (-hL - oL) / dL, t1 = (hL - oL) / dL, sg = 1;
            if (t0 > t1) { const tmp = t0; t0 = t1; t1 = tmp; sg = -1; }
            if (t0 > tEn) tEn = t0;
            if (t1 < tEx) { tEx = t1; fId = id; fSgn = sg; }
          }
          if (tEn > tEx + 1e-4) break;
        }
        if (tEn > tEx + 1e-4) continue;
        const i = sy * S + sx;
        if (tEx < zb[i]) continue;
        const px = ox + tEx, py = oy + tEx, pz = oz + tEx;
        const lu = px * ux + py * uy + pz * uz;
        const lv = px * vx + py * vy + pz * vz;
        const lw = px * wx + py * wy + pz * wz;
        const nx = fId === 0 ? ux * fSgn : fId === 1 ? vx * fSgn : wx * fSgn;
        const ny = fId === 0 ? uy * fSgn : fId === 1 ? vy * fSgn : wy * fSgn;
        const nz = fId === 0 ? uz * fSgn : fId === 1 ? vz * fSgn : wz * fSgn;
        const colOut = fn(fId, lu, lv, lw, nx, ny, nz);
        if (colOut) { zb[i] = tEx; col[i] = colOut; om[i] = ol; pid[i] = pt; }
      }
    }
  }

  // Soft textured 3D parallelogram/quad (for solar sails, wings, fins, holo planes)
  function quad3(ax, ay, az, ux, uy, uz, vx, vy, vz, nu, nv, fn, ol = curOL, pt = curPart) {
    for (let j = 0; j <= nv; j++) {
      const fv = j / nv;
      for (let i = 0; i <= nu; i++) {
        const fu = i / nu;
        const x = ax + ux * fu + vx * fv;
        const y = ay + uy * fu + vy * fv;
        const z = az + uz * fu + vz * fv;
        const c = fn(fu, fv, x, y, z);
        if (c) {
          const sx = Math.round(ox0 + (x - y));
          const sy = Math.round(oy0 + (x + y) * 0.5 - z);
          put(sx, sy, (x + y + z) * 0.3333333, c, ol, pt);
        }
      }
    }
  }

  function finish(olColor = 1, creaseDelta = 0) {
    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        let c = col[i];
        if (!c) {
          if ((x > 0 && om[i - 1]) || (x < S - 1 && om[i + 1]) ||
              (y > 0 && om[i - S]) || (y < S - 1 && om[i + S])) {
            c = olColor;
          }
        } else if (creaseDelta > 0 && om[i] && pid[i]) {
          const p = pid[i], z = zb[i];
          if ((x > 0 && pid[i - 1] && pid[i - 1] !== p && zb[i - 1] - z > creaseDelta) ||
              (x < S - 1 && pid[i + 1] && pid[i + 1] !== p && zb[i + 1] - z > creaseDelta) ||
              (y > 0 && pid[i - S] && pid[i - S] !== p && zb[i - S] - z > creaseDelta) ||
              (y < S - 1 && pid[i + S] && pid[i + S] !== p && zb[i + S] - z > creaseDelta)) {
            c = olColor;
          }
        }
        px32[i] = c ? P[c] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }


  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const cz = Math.sin(ph) * 8.0; // smooth vertical climb along guide rail!
    const magTop = (t % 12) < 6;
    clear();
    ox0 = 41;
    oy0 = 42;

    // Long vertical silver central guide shaft spanning full height!
    curPart = 2;
    cyl(2, 0, 0, -29, 29, 3.6, 3.6, (cap, hx, hy, hz, nx, ny, nz) => {
      const band = Math.abs((hz + 40) % 6) < 0.9;
      if (band) return 8;
      const l = lit(nx, ny, nz);
      return l > 0.45 ? 5 : l > 0.05 ? 4 : l > -0.35 ? 3 : 2;
    });

    // Top & bottom glowing cyan magnetic clamp rings riding on cabin!
    curPart = 3;
    cyl(2, 0, 0, cz + 11.5, cz + 15.2, 8.6, 6.2, (cap, hx, hy, hz, nx, ny, nz) => {
      if (cap) return 4;
      if (hz > cz + 12.2 && hz < cz + 14.2) return magTop ? 11 : 9;
      return lit(nx, ny, nz) > 0 ? 4 : 2;
    });
    curPart = 4;
    cyl(2, 0, 0, cz - 15.2, cz - 11.5, 6.2, 8.6, (cap, hx, hy, hz, nx, ny, nz) => {
      if (cap) return 3;
      if (hz > cz - 14.2 && hz < cz - 12.2) return magTop ? 9 : 11;
      return lit(nx, ny, nz) > 0 ? 4 : 2;
    });

    // Sleek hexagonal white pressurized passenger cabin encircling the guide shaft!
    curPart = 1;
    ngonZ(0, 0, cz - 11.5, cz + 11.5, 16.5, 6, Math.PI / 6, (f, hx, hy, hz, nx, ny, nz) => {
      if (f === 0) return Math.hypot(hx, hy) > 13.5 ? 5 : 4;
      const l = lit(nx, ny, nz);
      // Warm amber cabin porthole windows on every visible hex facet!
      if (Math.abs(hz - cz) < 4.2 && (Math.hypot(hx, hy) > 11.5)) {
        const ang = Math.atan2(hy, hx);
        const mod = Math.abs(((ang + Math.PI) % (Math.PI / 3)) - Math.PI / 6);
        if (mod < 0.24) return Math.abs(hz - cz) < 2.6 ? 12 : 8;
      }
      if (Math.abs(hz - cz - 8) < 0.9 || Math.abs(hz - cz + 8) < 0.9) return 3;
      return l > 0.4 ? 5 : l > -0.05 ? 7 : 6;
    });

    // Mag clamp glow ring halo dots (no outline)
    ring3(0, 0, cz + (magTop ? 13.5 : -13.5), 1, 0, 0, 0, 1, 0, 9.2, 0.7, () => 10, 0, 5);
    return finish(1, 0);
  };

})();
return space_elevator_car_iso;
},
function(){
const holo_projector_pad_iso = (() => {
  // ホログラム投影機  12fps・36コマ

  const S = 82;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#16162a","#4c566e","#8492ae","#c2cee4","#f4f8ff","#1a2842","#1666b2","#2eb2f2","#88e8ff","#e4feff","#34e09e"];
  const P = PAL_HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });
  const col = new Uint8Array(S * S);
  const zb = new Float32Array(S * S);
  const om = new Uint8Array(S * S);
  const pid = new Uint8Array(S * S);
  let ox0 = S * 0.5, oy0 = S * 0.5;
  let curPart = 1;
  let curOL = 1;

  function clear() {
    col.fill(0);
    zb.fill(-1e9);
    om.fill(0);
    pid.fill(0);
    curPart = 1;
    curOL = 1;
  }

  function proj(x, y, z) {
    return [ox0 + (x - y), oy0 + (x + y) * 0.5 - z];
  }

  function put(sx, sy, t, c, ol = curOL, pt = curPart) {
    const xi = sx | 0, yi = sy | 0;
    if (!c || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (t >= zb[i]) {
      zb[i] = t;
      col[i] = c;
      om[i] = ol;
      pid[i] = pt;
    }
  }

  function putRaw(sx, sy, c, ol = 0) {
    const xi = sx | 0, yi = sy | 0;
    if (!c || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (col[i] === 0) {
      col[i] = c;
      om[i] = ol;
    }
  }

  function putOver(sx, sy, c, ol = 0) {
    const xi = sx | 0, yi = sy | 0;
    if (!c || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    col[i] = c;
    if (ol) om[i] = ol;
  }

  function dot3(x, y, z, c, r = 0, ol = curOL) {
    const px = ox0 + (x - y);
    const py = oy0 + (x + y) * 0.5 - z;
    const t = (x + y + z) * 0.3333333;
    if (r <= 0.4) {
      put(Math.round(px), Math.round(py), t, c, ol);
      return;
    }
    const rr = r * r;
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= rr) put(Math.round(px + dx), Math.round(py + dy), t + 0.1, c, ol);
      }
    }
  }

  function line3(x0, y0, z0, x1, y1, z1, c, r = 0, ol = curOL) {
    const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const len = Math.max(Math.abs(dx - dy), Math.abs((dx + dy) * 0.5 - dz), 1);
    const steps = Math.ceil(len * 1.6);
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      dot3(x0 + dx * f, y0 + dy * f, z0 + dz * f, typeof c === "function" ? c(f) : c, r, ol);
    }
  }

  // Exact ray-AABB box in 2:1 iso: ray origin O(u,v) + t*(1,1,1), frontmost hit is tExit
  function box(x0, y0, z0, x1, y1, z1, fn, ol = curOL, pt = curPart) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const px = i & 1 ? x1 : x0;
      const py = i & 2 ? y1 : y0;
      const pz = i & 4 ? z1 : z0;
      const sx = ox0 + (px - py);
      const sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx;
      if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1);
    const sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1);
    const sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz = -v * 0.6666667;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3;
        const oy = -u * 0.5 + v3;
        const tEn = Math.max(x0 - ox, y0 - oy, z0 - oz);
        const tx1 = x1 - ox, ty1 = y1 - oy, tz1 = z1 - oz;
        const tEx = Math.min(tx1, ty1, tz1);
        if (tEn > tEx + 1e-4) continue;
        const i = sy * S + sx;
        if (tEx < zb[i]) continue;
        const hx = ox + tEx, hy = oy + tEx, hz = oz + tEx;
        let face = 0; // 0=top(+z), 1=left(+y), 2=right(+x)
        if (tz1 <= tx1 && tz1 <= ty1) face = 0;
        else if (ty1 <= tx1) face = 1;
        else face = 2;
        const c = typeof fn === "function" ? fn(face, hx, hy, hz) : fn[face];
        if (c) {
          zb[i] = tEx;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Convex half-space polyhedron: planes = [[nx,ny,nz,d,faceId], ...] keeping n.p <= d
  function poly(planes, bbox, fn, ol = curOL, pt = curPart) {
    const [bx0, by0, bz0, bx1, by1, bz1] = bbox;
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const px = i & 1 ? bx1 : bx0;
      const py = i & 2 ? by1 : by0;
      const pz = i & 4 ? bz1 : bz0;
      const sx = ox0 + (px - py);
      const sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx;
      if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1);
    const sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1);
    const sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    const np = planes.length;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz = -v * 0.6666667;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3;
        const oy = -u * 0.5 + v3;
        let tEn = -1e9, tEx = 1e9, hitFace = 0;
        for (let k = 0; k < np; k++) {
          const pl = planes[k];
          const nx = pl[0], ny = pl[1], nz = pl[2], d = pl[3];
          const denom = nx + ny + nz;
          const num = d - (nx * ox + ny * oy + nz * oz);
          if (Math.abs(denom) < 1e-6) {
            if (num < -1e-4) { tEn = 1e9; break; }
          } else {
            const t = num / denom;
            if (denom > 0) {
              if (t < tEx) { tEx = t; hitFace = pl[4] !== undefined ? pl[4] : k; }
            } else {
              if (t > tEn) tEn = t;
            }
          }
          if (tEn > tEx + 1e-4) break;
        }
        if (tEn > tEx + 1e-4) continue;
        const i = sy * S + sx;
        if (tEx < zb[i]) continue;
        const hx = ox + tEx, hy = oy + tEx, hz = oz + tEx;
        const hp = planes[hitFace] || planes[0];
        const c = fn(hitFace, hx, hy, hz, hp[0], hp[1], hp[2]);
        if (c) {
          zb[i] = tEx;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Exact ray-ellipsoid (also sphere & dome with zClip)
  function ellip(cx, cy, cz, rx, ry, rz, fn, ol = curOL, pt = curPart, opt = null) {
    const scx = ox0 + (cx - cy);
    const scy = oy0 + (cx + cy) * 0.5 - cz;
    const radX = rx + ry + 1;
    const radY = (rx + ry) * 0.5 + rz + 1;
    const sx0 = Math.max(2, Math.floor(scx - radX));
    const sx1 = Math.min(S - 3, Math.ceil(scx + radX));
    const sy0 = Math.max(2, Math.floor(scy - radY));
    const sy1 = Math.min(S - 3, Math.ceil(scy + radY));
    const irx2 = 1 / (rx * rx), iry2 = 1 / (ry * ry), irz2 = 1 / (rz * rz);
    const a = irx2 + iry2 + irz2;
    const zMin = opt && opt.zMin !== undefined ? opt.zMin : -1e9;
    const zMax = opt && opt.zMax !== undefined ? opt.zMax : 1e9;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz = -v * 0.6666667 - cz;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3 - cx;
        const oy = -u * 0.5 + v3 - cy;
        const b = ox * irx2 + oy * iry2 + oz * irz2;
        const cc = ox * ox * irx2 + oy * oy * iry2 + oz * oz * irz2 - 1;
        const disc = b * b - a * cc;
        if (disc < 0) continue;
        const sd = Math.sqrt(disc);
        let t = (-b + sd) / a;
        let hz = oz + t + cz;
        if (hz < zMin || hz > zMax) {
          t = (-b - sd) / a;
          hz = oz + t + cz;
          if (hz < zMin || hz > zMax) continue;
        }
        const i = sy * S + sx;
        if (t < zb[i]) continue;
        const px = ox + t, py = oy + t, pz = oz + t;
        const nx = px * irx2, ny = py * iry2, nz = pz * irz2;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        const c = fn(cx + px, cy + py, hz, nx / nLen, ny / nLen, nz / nLen, px / rx, py / ry, pz / rz);
        if (c) {
          zb[i] = t;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Axis-aligned tapered cylinder/cone along Z, X, or Y
  function cyl(axis, c0, c1, p0, p1, r0, r1, fn, ol = curOL, pt = curPart) {
    // axis: 2=Z (c0=cx,c1=cy,p=z), 0=X (c0=cy,c1=cz,p=x), 1=Y (c0=cx,c1=cz,p=y)
    const mr = Math.max(r0, r1);
    const b0 = [0, 0, 0], b1 = [0, 0, 0];
    if (axis === 2) { b0[0] = c0 - mr; b1[0] = c0 + mr; b0[1] = c1 - mr; b1[1] = c1 + mr; b0[2] = p0; b1[2] = p1; }
    else if (axis === 0) { b0[0] = p0; b1[0] = p1; b0[1] = c0 - mr; b1[1] = c0 + mr; b0[2] = c1 - mr; b1[2] = c1 + mr; }
    else { b0[0] = c0 - mr; b1[0] = c0 + mr; b0[1] = p0; b1[1] = p1; b0[2] = c1 - mr; b1[2] = c1 + mr; }
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const px = i & 1 ? b1[0] : b0[0];
      const py = i & 2 ? b1[1] : b0[1];
      const pz = i & 4 ? b1[2] : b0[2];
      const sx = ox0 + (px - py), sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx; if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy; if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1), sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1), sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    const len = p1 - p0 || 1e-4;
    const dr = (r1 - r0) / len;
    const a = 2 - dr * dr;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz0 = -v * 0.6666667;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3;
        const oy = -u * 0.5 + v3;
        const oz = oz0;
        let q0, q1, qp;
        if (axis === 2) { q0 = ox - c0; q1 = oy - c1; qp = oz; }
        else if (axis === 0) { q0 = oy - c0; q1 = oz - c1; qp = ox; }
        else { q0 = ox - c0; q1 = oz - c1; qp = oy; }
        // Cap at p1 (front cap)
        let bestT = -1e9, hitCap = 0;
        const tCap = p1 - qp;
        const capA = q0 + tCap, capB = q1 + tCap;
        if (capA * capA + capB * capB <= r1 * r1 + 1e-4) {
          bestT = tCap;
          hitCap = 1;
        }
        // Lateral tapered surface: (q0+t)^2 + (q1+t)^2 = (r0 + dr*(qp+t-p0))^2
        const rr0 = r0 + dr * (qp - p0);
        const b = (q0 + q1) - dr * rr0;
        const cc = q0 * q0 + q1 * q1 - rr0 * rr0;
        const disc = b * b - a * cc;
        if (a > 1e-4 && disc >= 0) {
          const tLat = (-b + Math.sqrt(disc)) / a;
          const pv = qp + tLat;
          if (pv >= p0 - 1e-4 && pv <= p1 + 1e-4 && tLat > bestT) {
            bestT = tLat;
            hitCap = 0;
          }
        }
        if (bestT <= -1e8) continue;
        const i = sy * S + sx;
        if (bestT < zb[i]) continue;
        const hx = ox + bestT, hy = oy + bestT, hz = oz + bestT;
        let nx, ny, nz, ang;
        if (hitCap) {
          nx = axis === 0 ? 1 : 0; ny = axis === 1 ? 1 : 0; nz = axis === 2 ? 1 : 0;
          ang = Math.atan2((axis === 2 ? hy : hz) - c1, (axis === 0 ? hy : hx) - c0);
        } else {
          const a0 = q0 + bestT, a1 = q1 + bestT;
          const rad = Math.hypot(a0, a1) || 1;
          const u0 = a0 / rad, u1 = a1 / rad, up = -dr;
          const nl = Math.hypot(u0, u1, up) || 1;
          if (axis === 2) { nx = u0 / nl; ny = u1 / nl; nz = up / nl; }
          else if (axis === 0) { nx = up / nl; ny = u0 / nl; nz = u1 / nl; }
          else { nx = u0 / nl; ny = up / nl; nz = u1 / nl; }
          ang = Math.atan2(a1, a0);
        }
        const pf = ((axis === 2 ? hz : axis === 0 ? hx : hy) - p0) / len;
        const c = fn(hitCap, hx, hy, hz, nx, ny, nz, pf, ang);
        if (c) {
          zb[i] = bestT;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Helper: regular n-gon prism along Z using poly()
  function ngonZ(cx, cy, z0, z1, r, n, rot, fn, ol = curOL, pt = curPart) {
    const planes = [
      [0, 0, 1, z1, 0],
      [0, 0, -1, -z0, 1]
    ];
    const rc = r * Math.cos(Math.PI / n);
    for (let k = 0; k < n; k++) {
      const a = rot + (k + 0.5) * (Math.PI * 2 / n);
      const nx = Math.cos(a), ny = Math.sin(a);
      planes.push([nx, ny, 0, nx * cx + ny * cy + rc, 2 + k]);
    }
    poly(planes, [cx - r, cy - r, z0, cx + r, cy + r, z1], fn, ol, pt);
  }

  // Helper: regular n-gon prism along X
  function ngonX(x0, x1, cy, cz, r, n, rot, fn, ol = curOL, pt = curPart) {
    const planes = [
      [1, 0, 0, x1, 0],
      [-1, 0, 0, -x0, 1]
    ];
    const rc = r * Math.cos(Math.PI / n);
    for (let k = 0; k < n; k++) {
      const a = rot + (k + 0.5) * (Math.PI * 2 / n);
      const ny = Math.cos(a), nz = Math.sin(a);
      planes.push([0, ny, nz, ny * cy + nz * cz + rc, 2 + k]);
    }
    poly(planes, [x0, cy - r, cz - r, x1, cy + r, cz + r], fn, ol, pt);
  }

  // Standard 3-direction upper-left iso light dot product
  function lit(nx, ny, nz) {
    return -0.52 * nx + 0.34 * ny + 0.78 * nz;
  }

  // Parametric dense torus/ring with arbitrary normal axis (nx,ny,nz)
  function ring3(cx, cy, cz, ux, uy, uz, vx, vy, vz, R, tubeR, fn, ol = curOL, pt = curPart) {
    const segs = Math.max(48, Math.ceil(R * 7));
    const nx0 = uy * vz - uz * vy, ny0 = uz * vx - ux * vz, nz0 = ux * vy - uy * vx;
    const prevP = curPart, prevO = curOL;
    curPart = pt; curOL = ol;
    for (let k = 0; k < segs; k++) {
      const a = (k / segs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const px = cx + (ux * ca + vx * sa) * R;
      const py = cy + (uy * ca + vy * sa) * R;
      const pz = cz + (uz * ca + vz * sa) * R;
      const rx = ux * ca + vx * sa, ry = uy * ca + vy * sa, rz = uz * ca + vz * sa;
      const c = fn(a, k, px, py, pz, rx, ry, rz, nx0, ny0, nz0);
      if (c) dot3(px, py, pz, c, tubeR, ol);
    }
    curPart = prevP; curOL = prevO;
  }

  // Exact rotated 3D box (local orthonormal axes U,V,W)
  function rbox(cx, cy, cz, hx, hy, hz, ux, uy, uz, vx, vy, vz, wx, wy, wz, fn, ol = curOL, pt = curPart) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const a = i & 1 ? hx : -hx, b = i & 2 ? hy : -hy, c = i & 4 ? hz : -hz;
      const px = cx + a * ux + b * vx + c * wx;
      const py = cy + a * uy + b * vy + c * wy;
      const pz = cz + a * uz + b * vz + c * wz;
      const sx = ox0 + (px - py), sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx; if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy; if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1), sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1), sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    const du = ux + uy + uz, dv = vx + vy + vz, dw = wx + wy + wz;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0, v3 = v * 0.3333333, oz = -v * 0.6666667 - cz;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0, ox = u * 0.5 + v3 - cx, oy = -u * 0.5 + v3 - cy;
        let tEn = -1e9, tEx = 1e9, fId = 0, fSgn = 1;
        const tests = [
          [ox * ux + oy * uy + oz * uz, du, hx, 0],
          [ox * vx + oy * vy + oz * vz, dv, hy, 1],
          [ox * wx + oy * wy + oz * wz, dw, hz, 2]
        ];
        for (let k = 0; k < 3; k++) {
          const [oL, dL, hL, id] = tests[k];
          if (Math.abs(dL) < 1e-6) {
            if (Math.abs(oL) > hL + 1e-4) { tEn = 1e9; break; }
          } else {
            let t0 = (-hL - oL) / dL, t1 = (hL - oL) / dL, sg = 1;
            if (t0 > t1) { const tmp = t0; t0 = t1; t1 = tmp; sg = -1; }
            if (t0 > tEn) tEn = t0;
            if (t1 < tEx) { tEx = t1; fId = id; fSgn = sg; }
          }
          if (tEn > tEx + 1e-4) break;
        }
        if (tEn > tEx + 1e-4) continue;
        const i = sy * S + sx;
        if (tEx < zb[i]) continue;
        const px = ox + tEx, py = oy + tEx, pz = oz + tEx;
        const lu = px * ux + py * uy + pz * uz;
        const lv = px * vx + py * vy + pz * vz;
        const lw = px * wx + py * wy + pz * wz;
        const nx = fId === 0 ? ux * fSgn : fId === 1 ? vx * fSgn : wx * fSgn;
        const ny = fId === 0 ? uy * fSgn : fId === 1 ? vy * fSgn : wy * fSgn;
        const nz = fId === 0 ? uz * fSgn : fId === 1 ? vz * fSgn : wz * fSgn;
        const colOut = fn(fId, lu, lv, lw, nx, ny, nz);
        if (colOut) { zb[i] = tEx; col[i] = colOut; om[i] = ol; pid[i] = pt; }
      }
    }
  }

  // Soft textured 3D parallelogram/quad (for solar sails, wings, fins, holo planes)
  function quad3(ax, ay, az, ux, uy, uz, vx, vy, vz, nu, nv, fn, ol = curOL, pt = curPart) {
    for (let j = 0; j <= nv; j++) {
      const fv = j / nv;
      for (let i = 0; i <= nu; i++) {
        const fu = i / nu;
        const x = ax + ux * fu + vx * fv;
        const y = ay + uy * fu + vy * fv;
        const z = az + uz * fu + vz * fv;
        const c = fn(fu, fv, x, y, z);
        if (c) {
          const sx = Math.round(ox0 + (x - y));
          const sy = Math.round(oy0 + (x + y) * 0.5 - z);
          put(sx, sy, (x + y + z) * 0.3333333, c, ol, pt);
        }
      }
    }
  }

  function finish(olColor = 1, creaseDelta = 0) {
    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        let c = col[i];
        if (!c) {
          if ((x > 0 && om[i - 1]) || (x < S - 1 && om[i + 1]) ||
              (y > 0 && om[i - S]) || (y < S - 1 && om[i + S])) {
            c = olColor;
          }
        } else if (creaseDelta > 0 && om[i] && pid[i]) {
          const p = pid[i], z = zb[i];
          if ((x > 0 && pid[i - 1] && pid[i - 1] !== p && zb[i - 1] - z > creaseDelta) ||
              (x < S - 1 && pid[i + 1] && pid[i + 1] !== p && zb[i + 1] - z > creaseDelta) ||
              (y > 0 && pid[i - S] && pid[i - S] !== p && zb[i - S] - z > creaseDelta) ||
              (y < S - 1 && pid[i + S] && pid[i + S] !== p && zb[i + S] - z > creaseDelta)) {
            c = olColor;
          }
        }
        px32[i] = c ? P[c] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }


  function isLand(lon, lat) {
    const l = ((lon % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    if (lat > 0.15 && lat < 0.85 && l > 0.4 && l < 1.9) return true;
    if (lat > -0.65 && lat < 0.25 && l > 0.8 && l < 1.55) return true;
    if (lat > 0.1 && lat < 0.78 && l > 3.5 && l < 4.7) return true;
    if (lat > -0.75 && lat < 0.05 && l > 4.2 && l < 4.9) return true;
    if (lat > -0.68 && lat < -0.22 && l > 2.3 && l < 3.0) return true;
    return false;
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const rot = (t / N) * Math.PI * 2;
    const scanZ = -3 + (t / N) * 36; // continuous bottom -> top scanline
    const bob = Math.sin(rot * 2) * 0.9;
    clear();
    ox0 = 41;
    oy0 = 52;

    // Octagonal silver metallic projector base pad
    curPart = 1;
    ngonZ(0, 0, -14, -7.5, 19.5, 8, Math.PI / 8, (f, hx, hy, hz, nx, ny, nz) => {
      if (f === 0) {
        const d = Math.hypot(hx, hy);
        if (d < 9.5) return d < 4.0 ? 10 : d < 7.2 ? 9 : 6;
        if (d > 16.5) return 3;
        return 4;
      }
      const l = lit(nx, ny, nz);
      if (Math.abs(hz + 10.6) < 1.0 && Math.abs((Math.atan2(hy, hx) + Math.PI) % 0.78 - 0.39) < 0.12) return 9;
      return hz < -12.5 ? 2 : l > 0.3 ? 4 : l > -0.15 ? 3 : 2;
    });
    // 4 subtle corner emitter fins
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI * 0.5 + Math.PI * 0.25;
      const fx = Math.cos(a) * 15.0, fy = Math.sin(a) * 15.0;
      dot3(fx, fy, -6.5, 4, 1.4);
      dot3(fx, fy, -4.5, 9, 0.9, 0);
    }

    // Translucent cyan projection light cone (no outline)
    for (let z = -7; z <= 5; z++) {
      const u = (z + 7) / 12;
      const r = 7.5 + u * 6.5;
      for (let k = 0; k < 36; k++) {
        const a = (k / 36) * Math.PI * 2;
        if ((k + z + t) & 1) continue;
        dot3(Math.cos(a) * r, Math.sin(a) * r, z, z < -3 ? 10 : 7, 0, 0);
      }
    }

    // Floating translucent rotating 3D holographic Earth globe (NO dark outline!)
    const gz = 14 + bob;
    const gr = 15.2;
    for (let z = Math.floor(gz - gr); z <= Math.ceil(gz + gr); z++) {
      for (let dy = -Math.ceil(gr); dy <= Math.ceil(gr); dy++) {
        for (let dx = -Math.ceil(gr); dx <= Math.ceil(gr); dx++) {
          const dz = z - gz;
          const d = Math.hypot(dx, dy, dz);
          if (d < gr - 1.1 || d > gr + 0.2) continue;
          const lon = Math.atan2(dy, dx) - rot;
          const lat = Math.asin(Math.max(-1, Math.min(1, dz / gr)));
          const onScan = Math.abs(z - scanZ) < 1.3;
          const rim = dx + dy + dz < -3;
          const grid = Math.abs(Math.sin(lat * 6)) < 0.1 || Math.abs(Math.sin(lon * 6)) < 0.1;
          const land = isLand(lon, lat);
          // Checkerboard translucency for non-land ocean areas
          if (!onScan && !land && !grid && ((dx + dy + z) & 1)) continue;
          let c = 8;
          if (onScan) c = 10;
          else if (land) c = 11;
          else if (rim) c = 9;
          else if (grid) c = 9;
          else c = 7;
          dot3(dx, dy, z, c, 0, 0);
        }
      }
    }
    return finish(1, 0);
  };

})();
return holo_projector_pad_iso;
},
function(){
const cryo_sleep_pod_iso = (() => {
  // コールドスリープ装置  12fps・24コマ

  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#16182a","#66728a","#9caac2","#ced8e8","#f0f6ff","#ffffff","#1a304e","#3080c6","#7ad6ff","#d6f8ff","#2aba8a","#62ffc4","#202434"];
  const P = PAL_HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });
  const col = new Uint8Array(S * S);
  const zb = new Float32Array(S * S);
  const om = new Uint8Array(S * S);
  const pid = new Uint8Array(S * S);
  let ox0 = S * 0.5, oy0 = S * 0.5;
  let curPart = 1;
  let curOL = 1;

  function clear() {
    col.fill(0);
    zb.fill(-1e9);
    om.fill(0);
    pid.fill(0);
    curPart = 1;
    curOL = 1;
  }

  function proj(x, y, z) {
    return [ox0 + (x - y), oy0 + (x + y) * 0.5 - z];
  }

  function put(sx, sy, t, c, ol = curOL, pt = curPart) {
    const xi = sx | 0, yi = sy | 0;
    if (!c || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (t >= zb[i]) {
      zb[i] = t;
      col[i] = c;
      om[i] = ol;
      pid[i] = pt;
    }
  }

  function putRaw(sx, sy, c, ol = 0) {
    const xi = sx | 0, yi = sy | 0;
    if (!c || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (col[i] === 0) {
      col[i] = c;
      om[i] = ol;
    }
  }

  function putOver(sx, sy, c, ol = 0) {
    const xi = sx | 0, yi = sy | 0;
    if (!c || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    col[i] = c;
    if (ol) om[i] = ol;
  }

  function dot3(x, y, z, c, r = 0, ol = curOL) {
    const px = ox0 + (x - y);
    const py = oy0 + (x + y) * 0.5 - z;
    const t = (x + y + z) * 0.3333333;
    if (r <= 0.4) {
      put(Math.round(px), Math.round(py), t, c, ol);
      return;
    }
    const rr = r * r;
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= rr) put(Math.round(px + dx), Math.round(py + dy), t + 0.1, c, ol);
      }
    }
  }

  function line3(x0, y0, z0, x1, y1, z1, c, r = 0, ol = curOL) {
    const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const len = Math.max(Math.abs(dx - dy), Math.abs((dx + dy) * 0.5 - dz), 1);
    const steps = Math.ceil(len * 1.6);
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      dot3(x0 + dx * f, y0 + dy * f, z0 + dz * f, typeof c === "function" ? c(f) : c, r, ol);
    }
  }

  // Exact ray-AABB box in 2:1 iso: ray origin O(u,v) + t*(1,1,1), frontmost hit is tExit
  function box(x0, y0, z0, x1, y1, z1, fn, ol = curOL, pt = curPart) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const px = i & 1 ? x1 : x0;
      const py = i & 2 ? y1 : y0;
      const pz = i & 4 ? z1 : z0;
      const sx = ox0 + (px - py);
      const sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx;
      if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1);
    const sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1);
    const sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz = -v * 0.6666667;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3;
        const oy = -u * 0.5 + v3;
        const tEn = Math.max(x0 - ox, y0 - oy, z0 - oz);
        const tx1 = x1 - ox, ty1 = y1 - oy, tz1 = z1 - oz;
        const tEx = Math.min(tx1, ty1, tz1);
        if (tEn > tEx + 1e-4) continue;
        const i = sy * S + sx;
        if (tEx < zb[i]) continue;
        const hx = ox + tEx, hy = oy + tEx, hz = oz + tEx;
        let face = 0; // 0=top(+z), 1=left(+y), 2=right(+x)
        if (tz1 <= tx1 && tz1 <= ty1) face = 0;
        else if (ty1 <= tx1) face = 1;
        else face = 2;
        const c = typeof fn === "function" ? fn(face, hx, hy, hz) : fn[face];
        if (c) {
          zb[i] = tEx;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Convex half-space polyhedron: planes = [[nx,ny,nz,d,faceId], ...] keeping n.p <= d
  function poly(planes, bbox, fn, ol = curOL, pt = curPart) {
    const [bx0, by0, bz0, bx1, by1, bz1] = bbox;
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const px = i & 1 ? bx1 : bx0;
      const py = i & 2 ? by1 : by0;
      const pz = i & 4 ? bz1 : bz0;
      const sx = ox0 + (px - py);
      const sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx;
      if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1);
    const sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1);
    const sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    const np = planes.length;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz = -v * 0.6666667;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3;
        const oy = -u * 0.5 + v3;
        let tEn = -1e9, tEx = 1e9, hitFace = 0;
        for (let k = 0; k < np; k++) {
          const pl = planes[k];
          const nx = pl[0], ny = pl[1], nz = pl[2], d = pl[3];
          const denom = nx + ny + nz;
          const num = d - (nx * ox + ny * oy + nz * oz);
          if (Math.abs(denom) < 1e-6) {
            if (num < -1e-4) { tEn = 1e9; break; }
          } else {
            const t = num / denom;
            if (denom > 0) {
              if (t < tEx) { tEx = t; hitFace = pl[4] !== undefined ? pl[4] : k; }
            } else {
              if (t > tEn) tEn = t;
            }
          }
          if (tEn > tEx + 1e-4) break;
        }
        if (tEn > tEx + 1e-4) continue;
        const i = sy * S + sx;
        if (tEx < zb[i]) continue;
        const hx = ox + tEx, hy = oy + tEx, hz = oz + tEx;
        const hp = planes[hitFace] || planes[0];
        const c = fn(hitFace, hx, hy, hz, hp[0], hp[1], hp[2]);
        if (c) {
          zb[i] = tEx;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Exact ray-ellipsoid (also sphere & dome with zClip)
  function ellip(cx, cy, cz, rx, ry, rz, fn, ol = curOL, pt = curPart, opt = null) {
    const scx = ox0 + (cx - cy);
    const scy = oy0 + (cx + cy) * 0.5 - cz;
    const radX = rx + ry + 1;
    const radY = (rx + ry) * 0.5 + rz + 1;
    const sx0 = Math.max(2, Math.floor(scx - radX));
    const sx1 = Math.min(S - 3, Math.ceil(scx + radX));
    const sy0 = Math.max(2, Math.floor(scy - radY));
    const sy1 = Math.min(S - 3, Math.ceil(scy + radY));
    const irx2 = 1 / (rx * rx), iry2 = 1 / (ry * ry), irz2 = 1 / (rz * rz);
    const a = irx2 + iry2 + irz2;
    const zMin = opt && opt.zMin !== undefined ? opt.zMin : -1e9;
    const zMax = opt && opt.zMax !== undefined ? opt.zMax : 1e9;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz = -v * 0.6666667 - cz;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3 - cx;
        const oy = -u * 0.5 + v3 - cy;
        const b = ox * irx2 + oy * iry2 + oz * irz2;
        const cc = ox * ox * irx2 + oy * oy * iry2 + oz * oz * irz2 - 1;
        const disc = b * b - a * cc;
        if (disc < 0) continue;
        const sd = Math.sqrt(disc);
        let t = (-b + sd) / a;
        let hz = oz + t + cz;
        if (hz < zMin || hz > zMax) {
          t = (-b - sd) / a;
          hz = oz + t + cz;
          if (hz < zMin || hz > zMax) continue;
        }
        const i = sy * S + sx;
        if (t < zb[i]) continue;
        const px = ox + t, py = oy + t, pz = oz + t;
        const nx = px * irx2, ny = py * iry2, nz = pz * irz2;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        const c = fn(cx + px, cy + py, hz, nx / nLen, ny / nLen, nz / nLen, px / rx, py / ry, pz / rz);
        if (c) {
          zb[i] = t;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Axis-aligned tapered cylinder/cone along Z, X, or Y
  function cyl(axis, c0, c1, p0, p1, r0, r1, fn, ol = curOL, pt = curPart) {
    // axis: 2=Z (c0=cx,c1=cy,p=z), 0=X (c0=cy,c1=cz,p=x), 1=Y (c0=cx,c1=cz,p=y)
    const mr = Math.max(r0, r1);
    const b0 = [0, 0, 0], b1 = [0, 0, 0];
    if (axis === 2) { b0[0] = c0 - mr; b1[0] = c0 + mr; b0[1] = c1 - mr; b1[1] = c1 + mr; b0[2] = p0; b1[2] = p1; }
    else if (axis === 0) { b0[0] = p0; b1[0] = p1; b0[1] = c0 - mr; b1[1] = c0 + mr; b0[2] = c1 - mr; b1[2] = c1 + mr; }
    else { b0[0] = c0 - mr; b1[0] = c0 + mr; b0[1] = p0; b1[1] = p1; b0[2] = c1 - mr; b1[2] = c1 + mr; }
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const px = i & 1 ? b1[0] : b0[0];
      const py = i & 2 ? b1[1] : b0[1];
      const pz = i & 4 ? b1[2] : b0[2];
      const sx = ox0 + (px - py), sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx; if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy; if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1), sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1), sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    const len = p1 - p0 || 1e-4;
    const dr = (r1 - r0) / len;
    const a = 2 - dr * dr;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0;
      const v3 = v * 0.3333333;
      const oz0 = -v * 0.6666667;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0;
        const ox = u * 0.5 + v3;
        const oy = -u * 0.5 + v3;
        const oz = oz0;
        let q0, q1, qp;
        if (axis === 2) { q0 = ox - c0; q1 = oy - c1; qp = oz; }
        else if (axis === 0) { q0 = oy - c0; q1 = oz - c1; qp = ox; }
        else { q0 = ox - c0; q1 = oz - c1; qp = oy; }
        // Cap at p1 (front cap)
        let bestT = -1e9, hitCap = 0;
        const tCap = p1 - qp;
        const capA = q0 + tCap, capB = q1 + tCap;
        if (capA * capA + capB * capB <= r1 * r1 + 1e-4) {
          bestT = tCap;
          hitCap = 1;
        }
        // Lateral tapered surface: (q0+t)^2 + (q1+t)^2 = (r0 + dr*(qp+t-p0))^2
        const rr0 = r0 + dr * (qp - p0);
        const b = (q0 + q1) - dr * rr0;
        const cc = q0 * q0 + q1 * q1 - rr0 * rr0;
        const disc = b * b - a * cc;
        if (a > 1e-4 && disc >= 0) {
          const tLat = (-b + Math.sqrt(disc)) / a;
          const pv = qp + tLat;
          if (pv >= p0 - 1e-4 && pv <= p1 + 1e-4 && tLat > bestT) {
            bestT = tLat;
            hitCap = 0;
          }
        }
        if (bestT <= -1e8) continue;
        const i = sy * S + sx;
        if (bestT < zb[i]) continue;
        const hx = ox + bestT, hy = oy + bestT, hz = oz + bestT;
        let nx, ny, nz, ang;
        if (hitCap) {
          nx = axis === 0 ? 1 : 0; ny = axis === 1 ? 1 : 0; nz = axis === 2 ? 1 : 0;
          ang = Math.atan2((axis === 2 ? hy : hz) - c1, (axis === 0 ? hy : hx) - c0);
        } else {
          const a0 = q0 + bestT, a1 = q1 + bestT;
          const rad = Math.hypot(a0, a1) || 1;
          const u0 = a0 / rad, u1 = a1 / rad, up = -dr;
          const nl = Math.hypot(u0, u1, up) || 1;
          if (axis === 2) { nx = u0 / nl; ny = u1 / nl; nz = up / nl; }
          else if (axis === 0) { nx = up / nl; ny = u0 / nl; nz = u1 / nl; }
          else { nx = u0 / nl; ny = up / nl; nz = u1 / nl; }
          ang = Math.atan2(a1, a0);
        }
        const pf = ((axis === 2 ? hz : axis === 0 ? hx : hy) - p0) / len;
        const c = fn(hitCap, hx, hy, hz, nx, ny, nz, pf, ang);
        if (c) {
          zb[i] = bestT;
          col[i] = c;
          om[i] = ol;
          pid[i] = pt;
        }
      }
    }
  }

  // Helper: regular n-gon prism along Z using poly()
  function ngonZ(cx, cy, z0, z1, r, n, rot, fn, ol = curOL, pt = curPart) {
    const planes = [
      [0, 0, 1, z1, 0],
      [0, 0, -1, -z0, 1]
    ];
    const rc = r * Math.cos(Math.PI / n);
    for (let k = 0; k < n; k++) {
      const a = rot + (k + 0.5) * (Math.PI * 2 / n);
      const nx = Math.cos(a), ny = Math.sin(a);
      planes.push([nx, ny, 0, nx * cx + ny * cy + rc, 2 + k]);
    }
    poly(planes, [cx - r, cy - r, z0, cx + r, cy + r, z1], fn, ol, pt);
  }

  // Helper: regular n-gon prism along X
  function ngonX(x0, x1, cy, cz, r, n, rot, fn, ol = curOL, pt = curPart) {
    const planes = [
      [1, 0, 0, x1, 0],
      [-1, 0, 0, -x0, 1]
    ];
    const rc = r * Math.cos(Math.PI / n);
    for (let k = 0; k < n; k++) {
      const a = rot + (k + 0.5) * (Math.PI * 2 / n);
      const ny = Math.cos(a), nz = Math.sin(a);
      planes.push([0, ny, nz, ny * cy + nz * cz + rc, 2 + k]);
    }
    poly(planes, [x0, cy - r, cz - r, x1, cy + r, cz + r], fn, ol, pt);
  }

  // Standard 3-direction upper-left iso light dot product
  function lit(nx, ny, nz) {
    return -0.52 * nx + 0.34 * ny + 0.78 * nz;
  }

  // Parametric dense torus/ring with arbitrary normal axis (nx,ny,nz)
  function ring3(cx, cy, cz, ux, uy, uz, vx, vy, vz, R, tubeR, fn, ol = curOL, pt = curPart) {
    const segs = Math.max(48, Math.ceil(R * 7));
    const nx0 = uy * vz - uz * vy, ny0 = uz * vx - ux * vz, nz0 = ux * vy - uy * vx;
    const prevP = curPart, prevO = curOL;
    curPart = pt; curOL = ol;
    for (let k = 0; k < segs; k++) {
      const a = (k / segs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const px = cx + (ux * ca + vx * sa) * R;
      const py = cy + (uy * ca + vy * sa) * R;
      const pz = cz + (uz * ca + vz * sa) * R;
      const rx = ux * ca + vx * sa, ry = uy * ca + vy * sa, rz = uz * ca + vz * sa;
      const c = fn(a, k, px, py, pz, rx, ry, rz, nx0, ny0, nz0);
      if (c) dot3(px, py, pz, c, tubeR, ol);
    }
    curPart = prevP; curOL = prevO;
  }

  // Exact rotated 3D box (local orthonormal axes U,V,W)
  function rbox(cx, cy, cz, hx, hy, hz, ux, uy, uz, vx, vy, vz, wx, wy, wz, fn, ol = curOL, pt = curPart) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < 8; i++) {
      const a = i & 1 ? hx : -hx, b = i & 2 ? hy : -hy, c = i & 4 ? hz : -hz;
      const px = cx + a * ux + b * vx + c * wx;
      const py = cy + a * uy + b * vy + c * wy;
      const pz = cz + a * uz + b * vz + c * wz;
      const sx = ox0 + (px - py), sy = oy0 + (px + py) * 0.5 - pz;
      if (sx < minX) minX = sx; if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy; if (sy > maxY) maxY = sy;
    }
    const sx0 = Math.max(2, Math.floor(minX) - 1), sx1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const sy0 = Math.max(2, Math.floor(minY) - 1), sy1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    const du = ux + uy + uz, dv = vx + vy + vz, dw = wx + wy + wz;
    for (let sy = sy0; sy <= sy1; sy++) {
      const v = sy - oy0, v3 = v * 0.3333333, oz = -v * 0.6666667 - cz;
      for (let sx = sx0; sx <= sx1; sx++) {
        const u = sx - ox0, ox = u * 0.5 + v3 - cx, oy = -u * 0.5 + v3 - cy;
        let tEn = -1e9, tEx = 1e9, fId = 0, fSgn = 1;
        const tests = [
          [ox * ux + oy * uy + oz * uz, du, hx, 0],
          [ox * vx + oy * vy + oz * vz, dv, hy, 1],
          [ox * wx + oy * wy + oz * wz, dw, hz, 2]
        ];
        for (let k = 0; k < 3; k++) {
          const [oL, dL, hL, id] = tests[k];
          if (Math.abs(dL) < 1e-6) {
            if (Math.abs(oL) > hL + 1e-4) { tEn = 1e9; break; }
          } else {
            let t0 = (-hL - oL) / dL, t1 = (hL - oL) / dL, sg = 1;
            if (t0 > t1) { const tmp = t0; t0 = t1; t1 = tmp; sg = -1; }
            if (t0 > tEn) tEn = t0;
            if (t1 < tEx) { tEx = t1; fId = id; fSgn = sg; }
          }
          if (tEn > tEx + 1e-4) break;
        }
        if (tEn > tEx + 1e-4) continue;
        const i = sy * S + sx;
        if (tEx < zb[i]) continue;
        const px = ox + tEx, py = oy + tEx, pz = oz + tEx;
        const lu = px * ux + py * uy + pz * uz;
        const lv = px * vx + py * vy + pz * vz;
        const lw = px * wx + py * wy + pz * wz;
        const nx = fId === 0 ? ux * fSgn : fId === 1 ? vx * fSgn : wx * fSgn;
        const ny = fId === 0 ? uy * fSgn : fId === 1 ? vy * fSgn : wy * fSgn;
        const nz = fId === 0 ? uz * fSgn : fId === 1 ? vz * fSgn : wz * fSgn;
        const colOut = fn(fId, lu, lv, lw, nx, ny, nz);
        if (colOut) { zb[i] = tEx; col[i] = colOut; om[i] = ol; pid[i] = pt; }
      }
    }
  }

  // Soft textured 3D parallelogram/quad (for solar sails, wings, fins, holo planes)
  function quad3(ax, ay, az, ux, uy, uz, vx, vy, vz, nu, nv, fn, ol = curOL, pt = curPart) {
    for (let j = 0; j <= nv; j++) {
      const fv = j / nv;
      for (let i = 0; i <= nu; i++) {
        const fu = i / nu;
        const x = ax + ux * fu + vx * fv;
        const y = ay + uy * fu + vy * fv;
        const z = az + uz * fu + vz * fv;
        const c = fn(fu, fv, x, y, z);
        if (c) {
          const sx = Math.round(ox0 + (x - y));
          const sy = Math.round(oy0 + (x + y) * 0.5 - z);
          put(sx, sy, (x + y + z) * 0.3333333, c, ol, pt);
        }
      }
    }
  }

  function finish(olColor = 1, creaseDelta = 0) {
    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        let c = col[i];
        if (!c) {
          if ((x > 0 && om[i - 1]) || (x < S - 1 && om[i + 1]) ||
              (y > 0 && om[i - S]) || (y < S - 1 && om[i + S])) {
            c = olColor;
          }
        } else if (creaseDelta > 0 && om[i] && pid[i]) {
          const p = pid[i], z = zb[i];
          if ((x > 0 && pid[i - 1] && pid[i - 1] !== p && zb[i - 1] - z > creaseDelta) ||
              (x < S - 1 && pid[i + 1] && pid[i + 1] !== p && zb[i + 1] - z > creaseDelta) ||
              (y > 0 && pid[i - S] && pid[i - S] !== p && zb[i - S] - z > creaseDelta) ||
              (y < S - 1 && pid[i + S] && pid[i + S] !== p && zb[i + S] - z > creaseDelta)) {
            c = olColor;
          }
        }
        px32[i] = c ? P[c] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }


  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pulse = (t % 12) < 4;
    clear();
    ox0 = 40;
    oy0 = 45;

    // Dark pedestal foot cradle supporting stasis pod
    curPart = 2;
    box(-19, -8.5, -13, 19, 8.5, -9, (f, hx) => {
      if (f === 1 && Math.abs(hx + 8) < 4) return 13;
      return f === 0 ? 3 : 2;
    });

    // Main streamlined white & silver horizontal stasis capsule lower shell
    curPart = 1;
    ellip(0, 0, -2.0, 22.5, 11.2, 8.8, (hx, hy, hz, nx, ny, nz) => {
      // Side dark bezel screen with blinking emerald heartbeat LED!
      if (hy > 8.5 && hx > 2 && hx < 11 && hz > -6 && hz < -1.5) {
        if (Math.abs(hx - 6.5) < 3.6 && hz > -4.8 && hz < -2.6) {
          return pulse ? 12 : 11;
        }
        return 13;
      }
      if (Math.abs(hx + 12) < 1.0 || Math.abs(hx - 12) < 1.0) return 2;
      const l = lit(nx, ny, nz);
      return l > 0.55 ? 6 : l > 0.15 ? 5 : l > -0.25 ? 4 : 3;
    }, 1, 1, { zMax: 2.0 });

    // Dark recessed interior stasis bay floor (NO person inside!)
    curPart = 3;
    ellip(0, 0, 1.5, 19.0, 8.4, 2.2, (hx, hy) => {
      const swirl = Math.sin(hx * 0.35 + ph * 2) * Math.cos(hy * 0.45 - ph);
      return swirl > 0.45 ? 9 : swirl > -0.1 ? 8 : 7;
    });

    // Swirling cold cryo mist clouds inside open bay (no outline)
    for (let i = 0; i < 6; i++) {
      const a = ph + i * 1.05;
      const mx = Math.cos(a) * 11.5;
      const my = Math.sin(a * 2) * 3.8;
      const mz = 3.2 + Math.sin(a + i) * 1.2;
      dot3(mx, my, mz, i & 1 ? 10 : 9, 1.8, 0);
    }

    // Angled hinged translucent cyan glass canopy dome (crisp rim + clean specular glare ribbons!)
    curPart = 4;
    ellip(-1.5, 0, 2.8, 19.8, 9.2, 8.6, (hx, hy, hz, nx, ny, nz) => {
      if (hx < -17.5 || hx > 14.5 || hz < 3.6) return lit(nx, ny, nz) > 0.2 ? 5 : 3;
      const g1 = Math.abs((hx * 0.55 + hy) - 2.5) < 1.3;
      const g2 = Math.abs((hx * 0.55 + hy) + 8.5) < 1.0;
      if (g1 && hz > 4.6) return 6;
      if (g2 && hz > 5.0) return 10;
      if (Math.abs(hz - 9.2) < 0.7 || Math.abs(hx + 4) < 0.7) return 9;
      return 0;
    }, 1, 4, { zMin: 2.2 });

    // Top mint-green heartbeat indicator lamp on head bezel
    dot3(-16.5, 5.5, 6.2, pulse ? 12 : 11, 1.1, 0);
    dot3(16.5, 5.5, -1.5, pulse ? 12 : 11, 0.9, 0);
    return finish(1, 0);
  };

})();
return cryo_sleep_pod_iso;
}
]);
