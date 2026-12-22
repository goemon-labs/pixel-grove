window.pixelBatch("3421-iso",[
function(){
const quantum_core_unit_iso = (() => {
  // 量子コンピュータ炉  12fps・24コマ

  const S = 82;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#181222","#8a5610","#c68a1c","#f6c63e","#fff098","#222636","#444c64","#7a88a4","#c0cee4","#1a92d6","#62e4ff","#e4fcff"];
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
    const pulse = Math.sin(ph * 2) * 0.5 + 0.5;
    clear();
    ox0 = 41;
    oy0 = 40;

    // Compact steel ceiling mount flange plate (slim cap so chandelier tiers shine!)
    curPart = 1;
    cyl(2, 0, 0, 21.0, 24.5, 14.0, 14.8, (cap, hx, hy, hz, nx, ny, nz) => {
      if (cap) return Math.hypot(hx, hy) > 12.2 ? 9 : 8;
      const l = lit(nx, ny, nz);
      return l > 0.35 ? 8 : l > -0.1 ? 7 : 6;
    });

    // Dark central black control column cylinder descending inside gold chandelier!
    curPart = 2;
    cyl(2, 0, 0, -14.0, 21.0, 3.8, 5.2, (cap, hx, hy, hz, nx, ny, nz) => {
      if (Math.abs((hz + 20) % 6) < 0.8) return 8;
      const l = lit(nx, ny, nz);
      return l > 0.35 ? 8 : l > -0.1 ? 7 : 6;
    });

    // 6 vertical golden brass cooling pipe struts around core
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3 + 0.25;
      curPart = 3 + k;
      line3(Math.cos(a) * 12.2, Math.sin(a) * 12.2, 19, Math.cos(a) * 6.5, Math.sin(a) * 6.5, -13, k % 2 ? 4 : 3, 0.9);
    }

    // 4 stacked crisp golden brass chandelier cooling tier rings with clear vertical gaps!
    const tiers = [[14.5, 16.0], [5.5, 13.0], [-3.5, 10.2], [-12.0, 7.6]];
    for (let i = 0; i < tiers.length; i++) {
      const [tz, tr] = tiers[i];
      curPart = 9 + i;
      cyl(2, 0, 0, tz - 1.1, tz + 1.1, tr, tr, (cap, hx, hy, hz, nx, ny, nz) => {
        if (cap) return Math.hypot(hx, hy) > tr - 1.8 ? 5 : 4;
        const l = lit(nx, ny, nz);
        return l > 0.45 ? 5 : l > 0.05 ? 4 : l > -0.3 ? 3 : 2;
      });
    }

    // Quantum cyan energy particles zipping up & down between brass tubes (no outline)
    for (let p = 0; p < 8; p++) {
      const a = p * (Math.PI * 2 / 8) + ph * 0.5;
      const up = ((t * 1.4 + p * 3.5) % 24) / 24;
      const pz = -13 + up * 31;
      const pr = 6.2 + up * 7.8;
      dot3(Math.cos(a) * pr, Math.sin(a) * pr, pz, p & 1 ? 12 : 11, 1.0, 0);
    }

    // Bottom pulsing glowing cyan quantum core ring!
    ring3(0, 0, -17.5, 1, 0, 0, 0, 1, 0, 5.8 + pulse * 1.2, 1.3, () => pulse > 0.5 ? 12 : 11, 0, 14);
    dot3(0, 0, -17.5, 12, 2.2 + pulse * 0.8, 0);
    return finish(1, 0);
  };

})();
return quantum_core_unit_iso;
},
function(){
const factory_robot_arm_iso = (() => {
  // 産業用ロボットアーム  12fps・24コマ

  const S = 82;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#1c1422","#8e340e","#d66016","#fc982a","#ffde7a","#3a4252","#68748a","#a4b2ca","#e0e8f4","#1c202c","#208ae4","#76e0ff","#eefeff"];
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
    const bend = Math.sin(ph) * 0.5 + 0.5;
    clear();
    ox0 = 33;
    oy0 = 54;

    // Sturdy octagonal gray rotating pedestal base with hazard stripe
    curPart = 1;
    ngonZ(0, 0, -16, -7.5, 15.0, 8, Math.PI / 8, (f, hx, hy, hz, nx, ny, nz) => {
      if (f === 0) return Math.hypot(hx, hy) > 11.2 ? 8 : 7;
      if (hz > -14.2 && hz < -11.5) return ((Math.floor(hx + hy + 20) & 2) ? 10 : 4);
      const l = lit(nx, ny, nz);
      return l > 0.25 ? 8 : l > -0.15 ? 7 : 6;
    });
    cyl(2, 0, 0, -7.5, -1.0, 9.2, 8.6, (cap, hx, hy, hz, nx, ny, nz) => cap ? 8 : lit(nx, ny, nz) > 0 ? 7 : 6);

    // Bold orange articulated shoulder -> upper boom -> elbow -> forearm -> wrist!
    const sx = 0, sy = 0, sz = 1.5;
    const ex = -7.5 + bend * 5.0, ey = 0, ez = 27.5 - bend * 3.5;
    const wx = 15.0 + bend * 8.5, wy = 0, wz = 24.5 - bend * 13.5;
    const tx = wx + 8.0, ty = 0, tz = wz - 5.2;

    curPart = 2;
    dot3(sx, sy, sz, 10, 4.9);
    line3(sx, sy, sz, ex, ey, ez, 4, 3.5);
    line3(sx + 1, sy + 1.8, sz, ex + 1, ey + 1.8, ez, 5, 1.4);
    line3(sx - 1, sy - 1.8, sz, ex - 1, ey - 1.8, ez, 2, 1.4);

    curPart = 3;
    dot3(ex, ey, ez, 10, 4.2);
    dot3(ex + 1, ey + 1.8, ez + 1, 8, 1.7);
    line3(ex, ey, ez, wx, wy, wz, 4, 2.9);
    line3(ex, ey - 1.4, ez - 1.4, wx, wy - 1.4, wz - 1.4, 2, 1.2);

    // Chrome wrist & blue welding torch nozzle
    curPart = 4;
    dot3(wx, wy, wz, 8, 3.0);
    line3(wx, wy, wz, tx, ty, tz, 9, 1.8);
    dot3(tx, ty, tz, 11, 1.8);

    // Welding spark burst when dipping down near weld point!
    if (bend > 0.65) {
      const sf = (bend - 0.65) / 0.35;
      dot3(tx + 2.0, ty, tz - 1.2, 13, 2.0, 0);
      for (let k = 0; k < 6; k++) {
        const a = k * 1.1 + t * 0.4;
        const d = 2.4 + sf * 6.5;
        dot3(tx + 2.0 + Math.cos(a) * d, ty + Math.sin(a) * d * 0.8, tz - 1.2 - sf * 4.0 + Math.sin(a * 2) * 2.5, k & 1 ? 12 : 13, 0.8, 0);
      }
    }
    return finish(1, 0);
  };

})();
return factory_robot_arm_iso;
},
function(){
const ai_mainframe_core_iso = (() => {
  // AIコアユニット  12fps・24コマ

  const S = 82;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#0e0c18","#1c1e2e","#30344a","#525a7a","#8a96ba","#1676bc","#58e0ff","#e0fcff","#921626","#ea303e","#ff8680","#fff2ee"];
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
    const breathe = Math.sin(ph) * 0.5 + 0.5;
    const pulseIdx = Math.floor(t / 2) % 12;
    clear();
    ox0 = 41;
    oy0 = 43;

    // Tall obsidian hexagonal monolith chassis with beveled cap & metallic rims
    curPart = 1;
    ngonZ(0, 0, -23, 21, 17.5, 6, Math.PI / 6, (f, hx, hy, hz, nx, ny, nz) => {
      if (f === 0) {
        const d = Math.hypot(hx, hy);
        if (d < 8.5) return d < 4.5 ? 7 : 6;
        return d > 13.5 ? 5 : 4;
      }
      const l = lit(nx, ny, nz);
      // Glowing sequential cyan circuit lines racing up visible facets!
      const band = Math.abs((Math.floor(hz + 30) - pulseIdx * 3) % 12);
      const vLine = Math.abs(Math.sin(Math.atan2(hy, hx) * 6)) < 0.09;
      if (vLine && Math.abs(hz) < 17) {
        return band < 2 ? 8 : band < 4 ? 7 : 6;
      }
      if (Math.abs(hz) > 18) return l > 0 ? 5 : 3;
      if (Math.abs(hz + 10) < 0.8 || Math.abs(hz - 10) < 0.8) return 4;
      return l > 0.35 ? 4 : l > -0.1 ? 3 : 2;
    });

    // Recessed glowing concentric RED & CYAN optical AI core lens on front-left (+y) facet!
    curPart = 2;
    const lx = 0, ly = 15.2, lz = 1.0;
    cyl(1, lx, lz, 13.5, 16.6, 8.8, 8.8, (cap, hx, hy, hz, nx, ny, nz) => {
      if (cap) {
        const d = Math.hypot(hx - lx, hz - lz);
        if (d > 7.4) return 5;
        if (d > 5.8) return breathe > 0.4 ? 8 : 7;
        if (d > 4.4) return 6;
        if (d > 2.8) return breathe > 0.5 ? 11 : 10;
        if (d > 1.3) return 9;
        return breathe > 0.35 ? 12 : 11;
      }
      return 4;
    });
    // Specular glint on red lens
    dot3(lx - 1.5, ly + 1.8, lz + 2.0, 12, 0.9, 0);
    // Side cyan vent pulse dots on front-right (+x) dark face
    for (let k = -2; k <= 2; k++) {
      const litV = (k + 2) === (pulseIdx % 5);
      dot3(15.2, k * 2.4, k * 2.0, litV ? 8 : 6, 0.85, 0);
    }
    return finish(1, 0);
  };

})();
return ai_mainframe_core_iso;
},
function(){
const cyber_deck_terminal_iso = (() => {
  // 電脳デッキ端末  12fps・24コマ

  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#100c1c","#1e1a30","#362e54","#683e98","#9e62d6","#1676b6","#48daff","#d6fcff","#ce2e86","#ff76cc","#ffe0f6","#627092","#92a2c4"];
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
    const ledStep = Math.floor(t / 2) % 8;
    clear();
    ox0 = 40;
    oy0 = 50;

    // Tiny folding stub antenna rising off rear-left corner
    curPart = 2;
    line3(-15, -10, -2, -15, -10, 22, 13, 0.8);
    dot3(-15, -10, 23, (t % 8) < 4 ? 10 : 7, 1.0, 0);

    // Angular black & vivid-purple portable cyberdeck console slab
    curPart = 1;
    poly([
      [1, 0, 0, 15.5, 0], [-1, 0, 0, 17.5, 1],
      [0, 1, 0, 14.5, 2], [0, -1, 0, 14.5, 3],
      [0, 0, 1, -2.5, 4], [0, 0, -1, 10.5, 5],
      [0.35, 0, 0.93, 0.5, 6]
    ], [-18, -15, -11, 16, 15, 0], (f, hx, hy, hz) => {
      if (f === 4 || f === 6) {
        // Sequential pink LED key row at rear edge
        if (hx > -13 && hx < -9.5 && hy > -12 && hy < 12) {
          const ki = Math.floor((hy + 12) / 3);
          return ki === ledStep ? 11 : ki === (ledStep + 7) % 8 ? 10 : 9;
        }
        // Keycap matrix grid (NO text!)
        if (hx > -7 && hx < 11 && hy > -11.5 && hy < 11.5) {
          const gx = (hx + 7) % 3.2;
          const gy = (hy + 11.5) % 3.2;
          if (gx < 0.7 || gy < 0.7) return 2;
          return (hx > 6 && hy > 4) ? 5 : 12;
        }
        return hx < -14 ? 5 : 4;
      }
      if (f === 2) {
        if (hz > -5.5 && hz < -4.2) return 5;
        return hz < -8.5 ? 2 : 3;
      }
      return 2;
    });

    // Folded-open semi-translucent cyan holographic screen above rear deck (smooth dense fill, NO text/hands!)
    const sTop = 26, sBot = 0;
    for (let z = sBot; z <= sTop; z += 0.65) {
      for (let sy = -13.5; sy <= 13.5; sy += 0.55) {
        const sx = -11.5 - (z / sTop) * 3.5;
        const border = z <= sBot + 1.1 || z >= sTop - 1.1 || Math.abs(sy) > 12.1;
        const wy = 13 + Math.sin(sy * 0.48 - ph * 2) * 5.2 + Math.cos(sy * 0.9 + ph) * 2.2;
        const onWave = Math.abs(z - wy) < 1.35;
        const grid = (Math.abs(z % 6) < 0.65) || (Math.abs((sy + 15) % 6) < 0.5);
        if (!border && !onWave && !grid) continue;
        dot3(sx, sy, z, onWave ? 8 : border ? 7 : 6, 0.45, 0);
      }
    }
    // Screen hinge bar
    curPart = 3;
    line3(-12.5, -13.5, -2.5, -12.5, 13.5, -2.5, 13, 1.3);
    return finish(1, 0);
  };

})();
return cyber_deck_terminal_iso;
},
function(){
const deep_space_probe_iso = (() => {
  // 深宇宙探査機  12fps・36コマ

  const S = 82;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#181426","#8a5610","#c68a18","#f4c234","#fff092","#98a4bc","#ced8e8","#f2f6ff","#ffffff","#444c62","#76829c","#2094e8","#76e0ff","#e4fcff"];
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
    const yaw = Math.sin(ph) * 0.22;
    const bob = Math.cos(ph) * 1.1;
    const blink = (t % 12) < 4;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    clear();
    ox0 = 41;
    oy0 = 44 - bob;

    function rot(x, y, z) {
      return [x * cy - y * sy, x * sy + y * cy, z];
    }

    // 3 slender silver instrument booms fanning outward symmetrically!
    const booms = [
      [0.2, 1.0, -0.35, 22],
      [-0.85, -0.5, -0.35, 22],
      [0.85, -0.5, -0.25, 20]
    ];
    for (let i = 0; i < 3; i++) {
      const [dx, dy, dz, len] = booms[i];
      const [ex, ey, ez] = rot(dx * len, dy * len, dz * len - 3);
      curPart = 3 + i;
      line3(0, 0, -4, ex, ey, ez, 11, 0.85);
      dot3(ex, ey, ez, i === 0 ? (blink ? 14 : 12) : 10, i === 0 ? 1.8 : 1.3);
    }

    // Gold-foil octagonal probe bus hanging underneath white parabolic dish!
    curPart = 1;
    ngonZ(0, 0, -10.5, 1.0, 9.8, 8, yaw + Math.PI / 8, (f, hx, hy, hz, nx, ny, nz) => {
      if (f === 0) return 5;
      const l = lit(nx, ny, nz);
      const cr = ((Math.round(hx * 1.3) + Math.round(hz * 1.5)) & 3) === 0;
      if (Math.abs(hz + 4.5) < 0.8) return 2;
      return l > 0.35 ? (cr ? 5 : 4) : l > -0.1 ? (cr ? 4 : 3) : 2;
    });

    // Huge crisp white parabolic dish tilted upward-forward (dense hole-free fill!)
    curPart = 2;
    const dishR = 17.5;
    for (let u = -dishR; u <= dishR; u += 0.55) {
      for (let v = -dishR; v <= dishR; v += 0.55) {
        const rr = u * u + v * v;
        if (rr > dishR * dishR) continue;
        const depth = rr * 0.032;
        const lx = u;
        const ly = v * 0.92 + depth * 0.35;
        const lz = 6.5 + depth * 0.92 - v * 0.25;
        const [rx, ry, rz] = rot(lx, ly, lz);
        const rim = rr > (dishR - 1.5) * (dishR - 1.5);
        const c = rim ? 6 : rr < 18 ? 6 : (u < 0 && v < 0 ? 9 : u + v < 6 ? 8 : 7);
        dot3(rx, ry, rz, c, 0.9);
      }
    }
    // Feed horn tripod & central spire
    const [fx, fy, fz] = rot(0, 5.2, 20.8);
    for (const [bx, by] of [[-11, -4], [11, -4], [0, 11]]) {
      const [rx, ry, rz] = rot(bx, by, 12.2);
      line3(rx, ry, rz, fx, fy, fz, 10, 0.6);
    }
    dot3(fx, fy, fz, 11, 1.8);
    dot3(fx, fy, fz + 1.5, blink ? 14 : 12, 1.1, 0);
    return finish(1, 0);
  };

})();
return deep_space_probe_iso;
},
function(){
const space_telescope_sat_iso = (() => {
  // 宇宙望遠鏡衛星  12fps・36コマ

  const S = 82;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#16162a","#58647c","#92a0b8","#cedaec","#fafcff","#162248","#263e7c","#446cb8","#94ceff","#182030","#48a4e8","#a4e8ff","#e8fcff"];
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
    const sheenPos = -24 + (t / N) * 48; // smooth bright glint gliding across BOTH solar wings!
    clear();
    ox0 = 41;
    oy0 = 42 - bob;

    // Two large deep-navy solar array wings flanking barrel along Y axis!
    const wings = [[-25, -8.2, 2], [8.2, 25, 3]];
    for (const [wy0, wy1, pt] of wings) {
      curPart = pt;
      // Silver mounting boom
      line3(0, wy0 < 0 ? -6 : 6, 0, 0, wy0 < 0 ? wy0 + 1 : wy1 - 1, 0, 3, 1.1);
      box(-7.5, wy0, -1.0, 7.5, wy1, 0.9, (f, hx, hy) => {
        if (f === 0) {
          if (Math.abs(hx) > 6.5 || Math.abs(hy - wy0) < 1.0 || Math.abs(hy - wy1) < 1.0) return 4;
          // Crisp solar cell grid lines
          if (Math.abs((hx + 10) % 3.5) < 0.45 || Math.abs((hy + 30) % 4.0) < 0.45) return 6;
          // Moving diagonal glossy sheen!
          const d = Math.abs((hy + hx * 0.45) - sheenPos);
          if (d < 3.0) return 9;
          if (d < 5.5) return 8;
          return 7;
        }
        return f === 1 ? 6 : 2;
      });
    }

    // Main silver cylindrical telescope mirror barrel tilted along X!
    curPart = 1;
    cyl(0, 0, 0, -17, 17, 7.2, 7.2, (cap, hx, hy, hz, nx, ny, nz) => {
      if (cap) {
        const d = Math.hypot(hy, hz);
        if (d > 5.8) return 4;
        // Faint soft blue optical aperture mirror inside hood!
        return d < 3.0 ? 13 : d < 4.6 ? 12 : 11;
      }
      if (Math.abs(hx + 7) < 1.2 || Math.abs(hx - 7) < 1.2) return 2;
      const l = lit(nx, ny, nz);
      return l > 0.6 ? 5 : l > 0.2 ? 4 : l > -0.25 ? 3 : 2;
    });

    // Angled optical sun-shield baffle hood at front (+x)
    curPart = 4;
    poly([
      [1, 0, 0, 22.5, 0], [-1, 0, 0, -16.5, 1],
      [0, 1, 0, 7.5, 2], [0, -1, 0, 7.5, 3],
      [0, 0, 1, 7.8, 4], [0, 0, -1, 7.5, 5],
      [0.6, 0, -0.8, 12.2, 6]
    ], [16, -7.8, -7.8, 23, 7.8, 8.0], (f, hx, hy, hz) => {
      if (f === 0) return Math.hypot(hy, hz) < 5.4 ? 10 : 4;
      if (f === 4) return 5;
      if (f === 2) return 4;
      return 2;
    });
    // Soft blue aperture shimmer glow (no outline)
    dot3(21.2, 1.0, 1.0, 12, 1.6, 0);
    return finish(1, 0);
  };

})();
return space_telescope_sat_iso;
},
function(){
const terraforming_unit_iso = (() => {
  // テラフォーミング装置  12fps・36コマ

  const S = 82;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#161826","#929eb6","#d4deec","#f8faff","#1a6234","#30a856","#62ec84","#c6ffce","#305676","#52c6f4","#b0f2ff","#eafeff"];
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
    clear();
    ox0 = 41;
    oy0 = 48;

    // 2 floating soft pale-cyan atmosphere vapor rings rising off top exhaust nozzle (no outline!)
    for (let r = 0; r < 2; r++) {
      const u = ((t + r * 18) % N) / N;
      const vz = 16.5 + u * 16.0;
      const vr = 5.0 + u * 6.5;
      for (let k = 0; k < 28; k++) {
        if ((k + t) & 1 && u > 0.65) continue;
        const a = (k / 28) * Math.PI * 2;
        dot3(Math.cos(a) * vr, Math.sin(a) * vr, vz, u < 0.45 ? 11 : 10, 0.4, 0);
      }
    }

    // White & emerald sturdy tripod support legs (compact balanced stance)
    for (let k = 0; k < 3; k++) {
      const a = k * (Math.PI * 2 / 3) + Math.PI * 0.25;
      const fx = Math.cos(a) * 14.2, fy = Math.sin(a) * 14.2;
      curPart = 2 + k;
      line3(Math.cos(a) * 8.0, Math.sin(a) * 8.0, -1, fx, fy, -15, 3, 2.0);
      cyl(2, fx, fy, -17.5, -14.5, 3.8, 3.2, (cap) => cap ? 4 : 5);
    }
    curPart = 5;
    cyl(2, 0, 0, -8.5, -4.5, 10.2, 10.8, (cap, hx, hy, hz, nx, ny, nz) => cap ? 6 : lit(nx, ny, nz) > 0 ? 6 : 5);

    // Spherical glass atmospheric conversion tank with prominent bubbling emerald green liquid!
    curPart = 1;
    ellip(0, 0, 4.0, 12.6, 12.6, 11.8, (hx, hy, hz, nx, ny, nz) => {
      if (hz > 12.8) return 5;
      if (hx < -3 && hy > 2 && hz > 5 && Math.hypot(hx + 6.5, hz - 8.2) < 3.2) return 12;
      const waveZ = 4.5 + Math.sin(hx * 0.5 + ph * 2) * 1.1;
      if (hz < waveZ) {
        const bubble = Math.sin(hx * 1.4 - ph * 2) * Math.sin(hz * 1.2 - ph * 3) > 0.7;
        if (bubble) return 8;
        if (Math.abs(hz - waveZ) < 1.1) return 8;
        return hz < -1.0 ? 5 : hz < 2.2 ? 6 : 7;
      }
      const l = lit(nx, ny, nz);
      return l > 0.65 ? 12 : l > 0.15 ? 3 : 9;
    });

    curPart = 6;
    cyl(2, 0, 0, 13.0, 18.2, 5.2, 6.2, (cap, hx, hy, hz, nx, ny, nz) => {
      if (cap) return Math.hypot(hx, hy) > 4.2 ? 4 : 9;
      const l = lit(nx, ny, nz);
      return l > 0.35 ? 4 : l > -0.1 ? 3 : 2;
    });
    return finish(1, 0);
  };

})();
return terraforming_unit_iso;
},
function(){
const hydroponic_pod_iso = (() => {
  // 宇宙水耕栽培ユニット  12fps・24コマ

  const S = 82;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#181226","#98a6c0","#d6e0ee","#f8faff","#1a2642","#8830d4","#ce70ff","#f6d6ff","#1c6c30","#36b248","#7aee68","#2a98e4","#92e4ff","#e4fcff"];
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
    const glow = Math.sin(ph) * 0.5 + 0.5;
    clear();
    ox0 = 41;
    oy0 = 43;

    // External transparent vertical blue nutrient tube along front-left edge (+x)
    curPart = 2;
    cyl(2, 14.5, 2.0, -18, 17, 2.3, 2.3, (cap, hx, hy, hz) => {
      if (cap) return 3;
      const b1 = ((t * 1.8) % 34) - 17;
      const b2 = ((t * 1.8 + 17) % 34) - 17;
      if (Math.abs(hz - b1) < 1.6 || Math.abs(hz - b2) < 1.6) return 14;
      return Math.abs(hz % 6) < 2.2 ? 13 : 12;
    });

    // White cylindrical top & bottom end-caps with glass chamber housing 3 tiers of lush green veggies!
    curPart = 1;
    cyl(2, 0, 0, -21, -15.5, 14.5, 14.0, (cap, hx, hy, hz, nx, ny, nz) => cap ? 3 : lit(nx, ny, nz) > 0.25 ? 4 : lit(nx, ny, nz) > -0.15 ? 3 : 2);
    cyl(2, 0, 0, -15.5, 15.5, 12.6, 12.6, (cap, hx, hy, hz, nx, ny, nz) => {
      // Crisp structural vertical white frame ribs
      const a = Math.atan2(hy, hx);
      if (Math.abs(Math.sin(a * 2)) > 0.96) return lit(nx, ny, nz) > 0 ? 4 : 2;
      // 3 stacked circular farm tiers!
      for (const fz of [-9.5, 0.0, 9.5]) {
        if (hz > fz - 1.4 && hz < fz + 0.5) return 3; // white tray saucer
        if (hz >= fz + 0.5 && hz < fz + 5.2) {
          const leaf = Math.sin(a * 7 + fz) * 0.5 + 0.5;
          if (leaf > 0.25) return hz > fz + 3.2 ? 11 : hz > fz + 1.8 ? 10 : 9;
        }
        // Purple grow-light LED band under each shelf!
        if (hz > fz + 5.9 && hz < fz + 7.4) return glow > 0.5 ? 8 : 7;
      }
      // Subtle specular glass glare streak on left edge
      if (a > 1.7 && a < 2.05) return 13;
      return 5;
    });
    cyl(2, 0, 0, 15.5, 21.0, 14.0, 13.5, (cap, hx, hy, hz, nx, ny, nz) => {
      if (cap) return Math.hypot(hx, hy) > 10.5 ? 4 : 3;
      const l = lit(nx, ny, nz);
      return l > 0.25 ? 4 : l > -0.15 ? 3 : 2;
    });
    // Pulsing purple top accent beacon
    dot3(0, 0, 21.8, glow > 0.45 ? 8 : 6, 2.0, 0);
    return finish(1, 0);
  };

})();
return hydroponic_pod_iso;
},
function(){
const laser_turret_module_iso = (() => {
  // 自動防衛レーザー砲  12fps・24コマ

  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#121220","#2a2e3e","#4c546a","#7a86a0","#a4b2ca","#e0e8f6","#ffffff","#8e1222","#e82a38","#ff8680","#ffe8d4"];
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
    const yaw = Math.sin(ph) * 0.34;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const recoil = (t === 15 || t === 16) ? -2.6 : 0;
    const charge = t >= 10 && t <= 14 ? (t - 9) : 0;
    const flash = t === 15;
    clear();
    ox0 = 40;
    oy0 = 48;

    // Heavy dark-gray circular rotating armored base ring
    curPart = 1;
    cyl(2, 0, 0, -14, -7.0, 17.5, 16.0, (cap, hx, hy, hz, nx, ny, nz) => {
      if (cap) return Math.hypot(hx, hy) > 13.0 ? 4 : 3;
      if (Math.abs(hz + 10.5) < 0.9 && ((Math.floor(Math.atan2(hy, hx) * 6)) & 1)) return 8;
      const l = lit(nx, ny, nz);
      return l > 0.35 ? 4 : l > -0.15 ? 3 : 2;
    });
    cyl(2, 0, 0, -7.0, -2.5, 11.2, 11.2, (cap, hx, hy, hz, nx, ny, nz) => lit(nx, ny, nz) > 0 ? 3 : 2);

    // Rounded armored turret dome slowly panning left/right!
    curPart = 2;
    ellip(0, 0, 4.5, 12.2, 12.2, 10.2, (hx, hy, hz, nx, ny, nz) => {
      const lx = hx * cy + hy * sy;
      const ly = -hx * sy + hy * cy;
      // Glowing red optical targeting eye on front!
      if (lx > 6.5 && Math.hypot(ly, hz - 6.5) < 3.6) {
        return Math.hypot(ly, hz - 6.5) < 1.6 ? 11 : charge > 0 || flash ? 10 : 9;
      }
      if (hz > 12.5 && Math.hypot(hx, hy) < 4.5) return 4;
      const l = lit(nx, ny, nz);
      return l > 0.45 ? 4 : l > -0.1 ? 3 : 2;
    }, 1, 2, { zMin: -2.8 });

    // Twin silver parallel laser barrels extending along rotated forward X!
    for (const side of [-4.4, 4.4]) {
      curPart = side < 0 ? 3 : 4;
      const bx0 = 8.0 + recoil;
      const bx1 = 23.5 + recoil;
      const x0 = bx0 * cy - side * sy, y0 = bx0 * sy + side * cy;
      const x1 = bx1 * cy - side * sy, y1 = bx1 * sy + side * cy;
      line3(x0, y0, 4.0, x1, y1, 4.0, 6, 1.8);
      line3(x0, y0, 5.0, x1, y1, 5.0, 7, 0.9);
      dot3(x1, y1, 4.0, 8, 1.4);
      if (charge > 0) dot3(x1 + 1.8 * cy, y1 + 1.8 * sy, 4.0, charge > 3 ? 10 : 9, 0.9 + charge * 0.25, 0);
      if (flash) {
        dot3(x1 + 3.0 * cy, y1 + 3.0 * sy, 4.0, 11, 2.8, 0);
        for (let k = 0; k < 4; k++) {
          const a = k * 1.57 + 0.4;
          dot3(x1 + (4.5 + Math.cos(a) * 3) * cy, y1 + (4.5 + Math.cos(a) * 3) * sy, 4.0 + Math.sin(a) * 3.5, 10, 0.9, 0);
        }
      }
    }
    return finish(1, 0);
  };

})();
return laser_turret_module_iso;
},
function(){
const fusion_generator_pod_iso = (() => {
  // 小型核融合発電機  12fps・24コマ

  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#141424","#36445c","#5e7292","#94aaca","#d4e0f2","#163056","#2086e2","#68e0ff","#e0fcff","#922430","#f25248","#ffa880"];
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
    const pulse = Math.sin(ph * 2) * 0.5 + 0.5;
    clear();
    ox0 = 40;
    oy0 = 43;

    // Back-left & back-right red glowing radiator cooling fins flanking open cage!
    curPart = 2;
    for (let i = -1; i <= 1; i++) {
      const fz = i * 5.2;
      box(-18.5, -8.5, fz - 1.3, -12.5, 8.5, fz + 1.3, (f) => f === 0 ? 4 : pulse > 0.45 ? 11 : 10);
      box(-8.5, -18.5, fz - 1.3, 8.5, -12.5, fz + 1.3, (f) => f === 0 ? 4 : pulse > 0.45 ? 11 : 10);
    }

    // Bottom & top heavy blue-gray armored containment plates (open sides so plasma core shines!)
    curPart = 1;
    box(-13.5, -13.5, -15.5, 13.5, 13.5, -10.5, [4, 3, 2]);
    box(-13.5, -13.5, 10.5, 13.5, 13.5, 15.5, (f, hx, hy) => {
      if (f === 0 && Math.hypot(hx, hy) < 7.0) return pulse > 0.5 ? 9 : 8;
      return f === 0 ? 5 : f === 1 ? 3 : 2;
    });

    // 4 heavy blue-gray corner pillar struts framing the huge open plasma chamber!
    for (const [cx, cy] of [[-11.8, -11.8], [11.8, -11.8], [-11.8, 11.8], [11.8, 11.8]]) {
      box(cx - 2.3, cy - 2.3, -11.0, cx + 2.3, cy + 2.3, 11.0, [5, 4, 2]);
    }

    // Glowing swirling spherical cyan-white plasma fusion core clearly visible inside cage!
    curPart = 3;
    const coreR = 9.4 + pulse * 1.4;
    ellip(0, 0, 0, coreR, coreR, coreR, (hx, hy, hz, nx, ny, nz) => {
      const swirl = Math.sin(Math.atan2(hy, hx) * 3 + hz * 0.45 - ph * 2);
      const d = Math.hypot(hx - 1.5, hy - 1.5, hz - 2.0);
      if (d < 3.6 + pulse * 1.0) return 9;
      if (swirl > 0.25) return 8;
      return d < 7.8 ? 7 : 6;
    }, 0, 3);

    // Subtle narrow outer glowing red heat-sink fins attached to rear edge of the side pillars
    for (let i = -1; i <= 1; i++) {
      const fz = i * 5.2;
      box(12.2, -13.5, fz - 1.2, 17.5, -9.2, fz + 1.2, (f) => f === 0 ? 4 : pulse > 0.55 ? 12 : 11);
      box(-13.5, 12.2, fz - 1.2, -9.2, 17.5, fz + 1.2, (f) => f === 0 ? 4 : pulse > 0.55 ? 12 : 11);
    }
    return finish(1, 0);
  };

})();
return fusion_generator_pod_iso;
}
]);
