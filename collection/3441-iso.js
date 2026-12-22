window.pixelBatch("3441-iso",[
function(){
const cyber_capsule_tower_iso = (() => {
  // 電脳カプセルホテル  12fps・24コマ

  const S = 82;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#121424","#303a52","#526080","#8494b6","#bacae4","#162034","#2286da","#6ce0ff","#e0fcff","#d67222","#ffc64e","#fff2a8"];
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
    const roofBlink = (t % 12) < 6;
    const flip = (t % 16) < 8;
    clear();
    ox0 = 41;
    oy0 = 45;

    // Tall slender blue-gray capsule hotel tower with chamfered edges
    curPart = 1;
    box(-12.5, -11.5, -24, 12.5, 11.5, 17.5, (f, hx, hy, hz) => {
      if (f === 0) return Math.abs(hx) < 7 && Math.abs(hy) < 6 ? 4 : 5;
      if (f === 1 || f === 2) {
        const horiz = f === 1 ? hx : hy;
        // Staggered honeycomb grid of glowing round sleeping-pod portholes!
        const row = Math.floor((hz + 21) / 5.4);
        const shift = (row & 1) ? 2.6 : 0;
        const colPos = (horiz + 12.0 + shift) % 5.2 - 2.6;
        const rowPos = (hz + 21) - row * 5.4 - 2.7;
        const d = Math.hypot(colPos, rowPos);
        if (hz > -21 && hz < 15.5 && Math.abs(horiz) < 10.2 && d < 1.95) {
          if (d > 1.45) return 6;
          const isBlue = ((row + Math.floor((horiz + 12) / 5.2)) & 1) === (flip ? 0 : 1);
          if (isBlue) return d < 0.8 ? 9 : 8;
          return d < 0.8 ? 12 : 11;
        }
        if (hz < -21.5) return 2;
        return f === 1 ? (hz > 14 ? 4 : 3) : 2;
      }
      return 2;
    });

    // Rooftop crown box & tall blinking antenna spire
    curPart = 2;
    box(-8.5, -7.5, 17.5, 8.5, 7.5, 22.0, [5, 4, 2]);
    line3(0, 0, 22.0, 0, 0, 31.0, 5, 0.85);
    line3(-4, 0, 25.0, 4, 0, 25.0, 4, 0.6);
    dot3(0, 0, 31.8, roofBlink ? 12 : 10, 1.3, 0);
    return finish(1, 0);
  };

})();
return cyber_capsule_tower_iso;
},
function(){
const neon_arcade_tower_iso = (() => {
  // ネオン遊戯ビル  12fps・24コマ

  const S = 82;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#100c1a","#1c1630","#362258","#5c368e","#8e5cc6","#1686d4","#58e4ff","#e0fcff","#ce8a18","#ffe044","#fff8b2","#ce2686","#ff6cce","#ffe4f8"];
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
    const sweep = (t * 2) % 24;
    const archFlip = (t % 8) < 4;
    clear();
    ox0 = 41;
    oy0 = 47;

    // Helper for neon chasing band color along vertical height
    function neonBand(z) {
      const m = Math.floor((z + 30 - sweep * 1.2) % 12 + 12) % 12;
      if (m < 2) return 8;
      if (m < 4) return 11;
      if (m < 6) return 14;
      return 0;
    }

    // Tier 1 (wide lower arcade hall with glowing neon arch entrance on +y!)
    curPart = 1;
    box(-16.5, -14.5, -19, 16.5, 14.5, 2.5, (f, hx, hy, hz) => {
      if (f === 0) return 5;
      if (f === 1) {
        // Prominent glowing neon arch entrance (NO text!)
        const ad = Math.hypot(hx, Math.max(0, hz + 11.5));
        if (hz < -3.5 && ad < 6.8) {
          if (ad > 4.6) return archFlip ? 14 : 8;
          return 2;
        }
        const nb = neonBand(hz);
        if (nb && (Math.abs(hx) > 13.0 || hz > -1.0)) return nb;
        if (Math.abs(hz - 1.2) < 1.1) return 10;
        return 3;
      }
      const nb = neonBand(hz);
      if (nb && Math.abs(hy) > 11.0) return nb;
      if (Math.abs(hz - 1.2) < 1.1) return 13;
      return 2;
    });

    // Tier 2 (middle stepped purple deck)
    curPart = 2;
    box(-12.5, -11.0, 2.5, 12.5, 11.0, 14.5, (f, hx, hy, hz) => {
      if (f === 0) return 5;
      if (f === 1) {
        if (Math.abs(hz - 12.5) < 1.2) return 7;
        if (Math.abs(hz - 7.5) < 1.2) return 13;
        return 3;
      }
      if (Math.abs(hz - 12.5) < 1.2) return 10;
      if (Math.abs(hz - 7.5) < 1.2) return 6;
      return 2;
    });

    // Tier 3 (crown penthouse block with geometric neon crest!)
    curPart = 3;
    box(-7.5, -7.0, 14.5, 7.5, 7.0, 23.0, (f, hx, hy, hz) => {
      if (f === 0) return archFlip ? 11 : 10;
      if (f === 1 && hz > 17 && hz < 20.5) return Math.abs(hx) < 4.5 ? 14 : 7;
      return f === 1 ? 4 : 3;
    });
    dot3(0, 0, 25.0, archFlip ? 8 : 11, 1.8, 0);
    return finish(1, 0);
  };

})();
return neon_arcade_tower_iso;
},
function(){
const android_repair_lab_iso = (() => {
  // アンドロイド工房  12fps・24コマ

  const S = 82;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#161828","#98a6c0","#d6e0ee","#f8faff","#1a80ce","#62e0ff","#e0fcff","#1c2a44","#4c566c","#8894ae"];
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
    const scanZ = Math.sin(ph) * 7.0 - 2.0; // vertical blue scan bar sweeping up & down!
    const fanRot = (t / N) * Math.PI * 4;
    clear();
    ox0 = 41;
    oy0 = 47;

    // Two cylindrical rooftop cooling exhaust towers with spinning metallic fan blades!
    for (const [fx, fy, pt] of [[-8.5, -4.5, 2], [4.5, -4.5, 3]]) {
      curPart = pt;
      cyl(2, fx, fy, 11.5, 19.5, 5.4, 5.2, (cap, hx, hy, hz, nx, ny, nz) => {
        if (cap) {
          const d = Math.hypot(hx - fx, hy - fy);
          if (d > 4.0) return 4;
          const a = Math.atan2(hy - fy, hx - fx) - fanRot;
          return Math.sin(a * 3) > 0.25 ? 10 : 9;
        }
        return lit(nx, ny, nz) > 0.2 ? 10 : 9;
      });
    }

    // Clean white & cyan modern angular lab建屋 with huge glass showroom bay on +y!
    curPart = 1;
    box(-18.5, -13.5, -13.5, 18.5, 13.5, 12.0, (f, hx, hy, hz) => {
      if (f === 0) {
        if (Math.abs(hx) > 15.5 || Math.abs(hy) > 10.5) return 6;
        return 4;
      }
      if (f === 1) {
        // Big showroom glass bay with sweeping cyan laser scan bar!
        if (hx > -13.5 && hx < 13.5 && hz > -10.5 && hz < 7.0) {
          const dScan = Math.abs(hz - scanZ);
          if (dScan < 1.3) return 7;
          if (dScan < 2.8) return 6;
          if (Math.abs(hx) < 0.8) return 5;
          return 8;
        }
        // Cyan corner trim accent bands
        if (Math.abs(hx) > 16.2 || hz > 9.5) return 5;
        return hz < -11.5 ? 2 : 3;
      }
      // Side wall (+x) clean cyan vent stripes
      if (hz > -6 && hz < 5 && Math.abs(hy) < 7.5 && Math.abs((hz + 10) % 3) < 0.9) return 5;
      if (Math.abs(hy) > 11.2 || hz > 9.5) return 5;
      return 2;
    });
    return finish(1, 0);
  };

})();
return android_repair_lab_iso;
},
function(){
const cyber_data_fortress_iso = (() => {
  // データセンター要塞  12fps・24コマ

  const S = 82;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#0c0c16","#181a28","#2c3044","#4c5472","#7c8aae","#125ca8","#44c6ff","#d6faff","#9c1626","#f83844","#ffcece"];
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
    const redOn = (t % 12) < 6;
    const pulseWave = (t * 2) % 30;
    clear();
    ox0 = 41;
    oy0 = 46;

    // Twin heavy obsidian rooftop cooling stacks
    for (const [cx, cy] of [[-6.5, -4.5], [6.5, -4.5]]) {
      curPart = cx < 0 ? 2 : 3;
      box(cx - 3.0, cy - 3.0, 11.5, cx + 3.0, cy + 3.0, 20.5, (f) => f === 0 ? 5 : f === 1 ? 3 : 2);
    }

    // Imposing windowless tapered obsidian trapezoid monolith fortress (compact crisp proportions!)
    curPart = 1;
    poly([
      [0, 0, 1, 14.5, 0], [0, 0, -1, 18.0, 1],
      [0.973, 0, 0.228, 11.9, 2], [-0.973, 0, 0.228, 11.9, 3],
      [0, 0.973, 0.228, 11.2, 4], [0, -0.973, 0.228, 11.2, 5]
    ], [-18, -18, -19, 18, 18, 15], (f, hx, hy, hz, nx, ny, nz) => {
      if (f === 0) return Math.hypot(hx, hy) < 3.6 ? 5 : 4;
      // Vertical pulsing electric blue data slits flowing top -> bottom!
      const isLeft = f === 4;
      const horiz = isLeft ? hx : hy;
      if (hz > -16 && hz < 11.5 && Math.abs(horiz) < 8.5 && Math.abs(((horiz + 20) % 4.4) - 2.2) < 0.8) {
        const dWave = Math.abs((11.5 - hz) - pulseWave);
        if (dWave < 2.4) return 8;
        if (dWave < 6.2) return 7;
        return 6;
      }
      if (hz < -15.5) return 2;
      return isLeft ? (hz > 8 ? 4 : 3) : 2;
    });

    // Blinking red summit warning beacon spire!
    curPart = 4;
    line3(0, 0, 14.5, 0, 0, 24.5, 5, 0.8);
    dot3(0, 0, 25.2, redOn ? 11 : 9, 1.7, 0);
    return finish(1, 0);
  };

})();
return cyber_data_fortress_iso;
},
function(){
const space_warp_gate_iso = (() => {
  // 宙域ワープゲート  12fps・36コマ

  const S = 82;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#121024","#1c2a52","#304880","#7686a4","#b0beda","#eef4ff","#2e1a76","#6234ce","#4c92f8","#92e0ff","#eafcff"];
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
    const rot = (t / N) * Math.PI * 2;
    const activeNode = Math.floor(t / 6) % 6;
    clear();
    ox0 = 41;
    oy0 = 42;

    // Swirling violet & electric-blue subspace warp vortex membrane inside gate!
    curPart = 2;
    const VR = 19.5;
    for (let u = -VR; u <= VR; u += 0.65) {
      for (let v = -VR; v <= VR; v += 0.65) {
        const d = Math.hypot(u, v);
        if (d > VR) continue;
        const ang = Math.atan2(v, u);
        const spiral = Math.sin(ang * 3 + d * 0.38 - rot * 2);
        let c = 7;
        if (d < 4.5) c = 11;
        else if (d < 7.8) c = 10;
        else if (spiral > 0.48) c = 9;
        else if (spiral > 0.05) c = 8;
        else c = 7;
        // Thin tilted circular gate membrane facing viewer!
        dot3(u * 0.42, u * -0.9, v, c, 0.85, 0);
      }
    }

    // Grand circular silver & navy metal warp gate frame ring!
    curPart = 1;
    ring3(0, 0, 0, 0.42, -0.9, 0, 0, 0, 1, 21.0, 3.8, (a, k, px, py, pz, rx, ry, rz) => {
      const l = lit(rx, ry, rz);
      const seg = Math.floor((a / (Math.PI * 2)) * 12) & 1;
      if (seg) return l > 0.35 ? 6 : l > -0.1 ? 5 : 4;
      return l > 0.2 ? 3 : 2;
    }, 1, 1);

    // 6 glowing cyan energy nodes around inner ring lighting sequentially!
    for (let i = 0; i < 6; i++) {
      const a = i * (Math.PI / 3);
      const u = Math.cos(a) * 18.2;
      const v = Math.sin(a) * 18.2;
      const isLit = i === activeNode;
      dot3(u * 0.42, u * -0.9, v, isLit ? 11 : 10, isLit ? 2.4 : 1.5, 0);
    }
    return finish(1, 0);
  };

})();
return space_warp_gate_iso;
},
function(){
const sky_landing_pad_iso = (() => {
  // 空中発着ポート  12fps・24コマ

  const S = 82;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#141626","#444c62","#768098","#acb8d0","#e0e8f6","#1686da","#62e0ff","#e0fcff","#d66c18","#ffc644","#fff4a8","#22304e"];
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
    const pulse = Math.sin(ph * 2) * 0.5 + 0.5;
    const seq = Math.floor(t / 3) % 8;
    clear();
    ox0 = 41;
    oy0 = 41 - bob;

    // 4 prominent pulsing blue hover-thruster plumes under floating landing deck (no outline!)
    const jl = 8 + Math.round(pulse * 5);
    for (const [jx, jy] of [[-9.5, 9.5], [9.5, 9.5], [9.5, -9.5], [-9.5, -9.5]]) {
      for (let j = 0; j < jl; j++) {
        const f = j / Math.max(1, jl - 1);
        const r = Math.max(1.0, 4.3 * (1 - f * 0.68));
        for (let dy = -4; dy <= 4; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > r) continue;
            if (f > 0.62 && ((dx + dy + j + t) & 1)) continue;
            dot3(jx + dx * 0.85, jy + dy * 0.85, -4.5 - j, f < 0.35 && d < r * 0.5 ? 8 : f < 0.72 ? 7 : 6, 0, 0);
          }
        }
      }
    }

    // Thick octagonal slate-gray floating landing pad deck (geometric target ring, NO letters!)
    curPart = 1;
    ngonZ(0, 0, -4.5, 6.5, 21.5, 8, Math.PI / 8, (f, hx, hy, hz, nx, ny, nz) => {
      if (f === 0) {
        const d = Math.hypot(hx, hy);
        if (d > 11.2 && d < 13.5) return 5; // white target circle
        if (d < 3.0) return 5;
        if (d > 18.2) return 4;
        return 3;
      }
      const l = lit(nx, ny, nz);
      return hz < -1.8 ? 2 : l > 0.3 ? 4 : l > -0.15 ? 3 : 2;
    });

    // 8 sequential amber-orange perimeter guide lamps around octagon rim!
    for (let k = 0; k < 8; k++) {
      const a = k * (Math.PI / 4) + Math.PI / 8;
      const isLit = k === seq || k === (seq + 1) % 8;
      dot3(Math.cos(a) * 19.0, Math.sin(a) * 19.0, 7.6, isLit ? 11 : 9, isLit ? 1.5 : 1.1, 0);
    }

    // Compact dark-glass air traffic control booth perched at back-left edge (-x, -y)
    curPart = 2;
    box(-14.0, -13.0, 6.5, -5.0, -5.0, 16.5, (f, hx, hy, hz) => {
      if (f === 0) return 4;
      if (hz > 10.2 && hz < 14.5) return 12;
      return f === 1 ? 3 : 2;
    });
    line3(-9.5, -9.0, 16.5, -9.5, -9.0, 23.0, 4, 0.7);
    dot3(-9.5, -9.0, 23.6, (t % 12) < 6 ? 11 : 10, 1.0, 0);
    return finish(1, 0);
  };

})();
return sky_landing_pad_iso;
},
function(){
const terra_weather_tower_iso = (() => {
  // 気象制御タワー  12fps・36コマ

  const S = 82;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#16182a","#8a96ae","#c6d2e4","#f4f8ff","#1c80ce","#60deff","#e0fcff","#9ce8fc","#4c5670"];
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
    oy0 = 48;

    // Drifting soft pale-cyan vapor cloud wisps expanding around apex core (no outline!)
    for (let k = 0; k < 6; k++) {
      const u = ((t + k * 6) % N) / N;
      const a = k * 1.05 + ph;
      const r = 6.0 + u * 16.0;
      const cz = 18.0 + u * 11.0;
      dot3(Math.cos(a) * r, Math.sin(a) * r, cz, u < 0.5 ? 7 : 8, 1.6 - u * 0.8, 0);
    }

    // Slender tapered white futuristic weather spire tower
    curPart = 1;
    cyl(2, 0, 0, -21, -14, 14.5, 11.2, (cap, hx, hy, hz, nx, ny, nz) => cap ? 4 : lit(nx, ny, nz) > 0.2 ? 4 : 2);
    cyl(2, 0, 0, -14, 12, 8.8, 4.2, (cap, hx, hy, hz, nx, ny, nz) => {
      if (Math.abs(hz + 2) < 1.1 || Math.abs(hz - 6) < 0.9) return 5;
      const l = lit(nx, ny, nz);
      return l > 0.45 ? 4 : l > 0 ? 3 : 2;
    });

    // Central glowing cyan weather control core orb hovering at spire summit!
    curPart = 2;
    ellip(0, 0, 17.5, 5.2 + pulse * 0.6, 5.2 + pulse * 0.6, 5.2 + pulse * 0.6, (hx, hy, hz, nx, ny, nz) => {
      return Math.hypot(hx - 1.5, hy - 1.5, hz - 19.5) < 2.6 ? 7 : lit(nx, ny, nz) > 0 ? 6 : 5;
    }, 0, 2);

    // 3 concentric slowly rotating steel-and-cyan weather rings crowning the apex!
    const ringSpecs = [
      { R: 15.5, tilt: 0.45, ang: ph },
      { R: 11.8, tilt: -0.65, ang: -ph * 2 },
      { R: 8.6, tilt: 0.15, ang: ph }
    ];
    for (let i = 0; i < 3; i++) {
      const rs = ringSpecs[i];
      const ca = Math.cos(rs.ang), sa = Math.sin(rs.ang);
      const ct = Math.cos(rs.tilt), st = Math.sin(rs.tilt);
      ring3(0, 0, 17.5, ca, sa * ct, sa * st, -sa, ca * ct, ca * st, rs.R, 1.35, (a) => {
        return Math.sin(a * 4) > 0.65 ? 6 : lit(Math.cos(a), Math.sin(a), 0.3) > 0 ? 4 : 9;
      }, 1, 3 + i);
    }
    return finish(1, 0);
  };

})();
return terra_weather_tower_iso;
},
function(){
const asteroid_mining_rig_iso = (() => {
  // 小惑星採掘プラント  12fps・24コマ

  const S = 82;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#1a1420","#363844","#5c6070","#8a8e9e","#8e5c10","#d69c1c","#fcd034","#20569c","#3a9ae8","#92e0ff","#bac6da","#f88020","#ffe46c"];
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
    const pump = Math.sin((t / N) * Math.PI * 4) * 3.0;
    const lampOn = (t % 8) < 4;
    clear();
    ox0 = 41;
    oy0 = 46;

    // Craggy lumpy gray floating asteroid boulder mass at bottom
    curPart = 1;
    const rocks = [
      [0, 0, -10.5, 19.5, 17.0, 9.8],
      [-10.5, 7.0, -11.5, 10.5, 9.0, 7.5],
      [10.0, -6.5, -12.0, 9.5, 9.5, 7.0],
      [6.5, 9.0, -14.0, 8.2, 7.8, 6.2]
    ];
    for (const [rx, ry, rz, sx, sy, sz] of rocks) {
      ellip(rx, ry, rz, sx, sy, sz, (hx, hy, hz, nx, ny, nz) => {
        const crag = ((Math.round(hx * 0.9) + Math.round(hy * 0.9) + Math.round(hz * 1.1)) & 3) === 0;
        const l = lit(nx, ny, nz);
        return l > 0.38 ? (crag ? 3 : 4) : l > -0.15 ? (crag ? 2 : 3) : 2;
      });
    }

    // Twin vivid blue cylindrical fuel tanks mounted beside rig
    curPart = 2;
    cyl(2, 11.5, 3.0, -4.5, 7.5, 4.6, 4.6, (cap, hx, hy, hz, nx, ny, nz) => {
      if (cap) return 10;
      const l = lit(nx, ny, nz);
      return l > 0.35 ? 10 : l > -0.1 ? 9 : 8;
    });
    cyl(2, 4.5, 11.5, -5.0, 4.5, 3.8, 3.8, (cap, hx, hy, hz, nx, ny, nz) => cap ? 10 : lit(nx, ny, nz) > 0 ? 9 : 8);

    // Bold yellow steel lattice derrick tower rising above boulder!
    curPart = 3;
    const basePts = [[-8.5, -8.5], [4.5, -8.5], [-8.5, 4.5], [4.5, 4.5]];
    const topPts = [[-4.2, -4.2], [0.2, -4.2], [-4.2, 0.2], [0.2, 0.2]];
    for (let i = 0; i < 4; i++) {
      line3(basePts[i][0], basePts[i][1], -4, topPts[i][0], topPts[i][1], 21.5, i === 2 ? 7 : 6, 1.35);
    }
    // Horizontal cross-braces
    for (const [z, f] of [[4, 0.35], [13, 0.72], [21.5, 1.0]]) {
      const a0 = -8.5 + 4.3 * f, a1 = 4.5 - 4.3 * f;
      line3(a0, a0, z, a1, a0, z, 6, 0.85);
      line3(a0, a1, z, a1, a1, z, 7, 0.85);
      line3(a0, a0, z, a0, a1, z, 7, 0.85);
      line3(a1, a0, z, a1, a1, z, 5, 0.85);
    }

    // Reciprocating vertical silver drill shaft pumping up & down!
    curPart = 4;
    cyl(2, -2.0, -2.0, -6.0 + pump, 16.5 + pump, 2.3, 2.3, (cap, hx, hy, hz, nx, ny, nz) => {
      if (Math.abs((hz - pump + 20) % 4) < 0.8) return 1;
      return lit(nx, ny, nz) > 0 ? 11 : 3;
    });
    // Blinking orange work lamp perched atop derrick
    dot3(-2.0, -2.0, 23.8, lampOn ? 13 : 12, 1.7, 0);
    return finish(1, 0);
  };

})();
return asteroid_mining_rig_iso;
},
function(){
const neon_cyber_diner_iso = (() => {
  // ネオン深夜ダイナー  12fps・24コマ

  const S = 82;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#100e1c","#1c203a","#30385e","#8a98b2","#c6d2e8","#f8faff","#ce2686","#ff6cce","#ffe0f6","#168ada","#62e2ff","#e0fcff","#d69238","#ffde80"];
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
    const bandShift = Math.floor(t / 3) % 8;
    clear();
    ox0 = 41;
    oy0 = 46;

    // Rising white steam wisps curling gently out of rooftop kitchen exhaust vent (no outline!)
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 6) % N) / N;
      const sx = -10.0 + Math.sin(u * 5 + i) * 2.4;
      const sy = -4.0 + Math.cos(u * 4) * 1.5;
      const sz = 11.5 + u * 16.0;
      dot3(sx, sy, sz, i & 1 ? 5 : 6, 2.2 - u * 0.9, 0);
    }

    // Rooftop chrome exhaust vent chimney
    curPart = 2;
    cyl(2, -10.0, -4.0, 6.5, 11.5, 2.8, 3.2, (cap) => cap ? 2 : 5);

    // Sleek streamlined chrome-silver & dark-navy retro-future diner building!
    curPart = 1;
    poly([
      [1, 0, 0, 20.0, 0], [-1, 0, 0, 20.0, 1],
      [0, 1, 0, 12.2, 2], [0, -1, 0, 12.2, 3],
      [0, 0, 1, 7.2, 4], [0, 0, -1, 10.5, 5],
      [0.6, 0, 0.8, 16.5, 6], [-0.6, 0, 0.8, 16.5, 7]
    ], [-21, -13, -11, 21, 13, 8], (f, hx, hy, hz) => {
      if (f === 4) return hx < 0 ? 6 : 5;
      if (f === 2) {
        // Double pink & cyan neon ribbon bands chasing in sequence!
        if (hz > 4.6 && hz < 6.2) return ((Math.floor((hx + 24) / 5) + bandShift) & 1) ? 9 : 8;
        if (hz > 2.8 && hz < 4.2) return ((Math.floor((hx + 24) / 5) + bandShift + 1) & 1) ? 12 : 11;
        // Wide glowing warm amber diner glass counter facade (NO text/people!)
        if (hx > -15.5 && hx < 10.5 && hz > -5.5 && hz < 1.2) {
          if (Math.abs((hx + 16) % 7) < 0.8) return 2;
          return hz < -2.2 ? 14 : 13;
        }
        // Sleek chrome door on front-right end
        if (hx >= 12.0 && hx < 17.5 && hz > -9.5 && hz < 1.2) return hz > -3 ? 14 : 5;
        return hz < -7.5 ? 4 : 3;
      }
      if (f === 0) {
        if (hz > 4.6 && hz < 6.2) return 7;
        if (hz > 2.8 && hz < 4.2) return 10;
        if (hz > -5.5 && hz < 1.0 && Math.abs(hy) < 8.5) return 13;
        return hz < -7.5 ? 4 : 2;
      }
      return 3;
    });
    return finish(1, 0);
  };

})();
return neon_cyber_diner_iso;
},
function(){
const hydro_dome_tower_iso = (() => {
  // 水耕高層ファーム  12fps・30コマ

  const S = 82;
  const N = 30;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#141224","#8a98b2","#c6d2e4","#f8faff","#1c2c4c","#4c94d0","#98e2ff","#1c6c30","#36b84e","#80f472","#9234da","#e086ff","#ffe076"];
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
    const litFloor = Math.floor(t / 6) % 5; // sequential grow-light activation bottom -> top!
    const elevZ = Math.sin(ph) * 14.5;
    clear();
    ox0 = 41;
    oy0 = 45;

    // Base metallic foundation ring
    curPart = 2;
    cyl(2, 0, 0, -23.5, -19.5, 16.0, 15.0, (cap, hx, hy, hz, nx, ny, nz) => cap ? 3 : lit(nx, ny, nz) > 0.2 ? 3 : 2);

    // Tall cylindrical full-glass vertical farm skyscraper with 5 stacked emerald farm discs!
    curPart = 1;
    cyl(2, 0, 0, -19.5, 16.5, 14.2, 14.2, (cap, hx, hy, hz, nx, ny, nz) => {
      const a = Math.atan2(hy, hx);
      // Crisp slender silver vertical ribs
      if (Math.abs(Math.sin(a * 3)) > 0.965) return lit(nx, ny, nz) > 0 ? 4 : 2;
      // Central warm elevator shaft running up front face!
      if (Math.abs(hx - hy) < 1.8 && hx > 7 && hy > 7) {
        if (Math.abs(hz - elevZ) < 2.2) return 13;
        return 5;
      }
      // 5 stacked circular farm discs + sequential purple/white grow lights!
      const idx = Math.floor((hz + 19.0) / 7.2);
      const localZ = (hz + 19.0) - idx * 7.2;
      if (idx >= 0 && idx < 5) {
        if (localZ < 1.3) return 3; // white floor disc
        if (localZ < 4.5) return localZ > 3.0 ? 10 : localZ > 2.0 ? 9 : 8; // emerald crop layers!
        if (localZ > 5.4 && localZ < 6.6) return idx === litFloor ? 4 : 12; // pulsing grow light!
      }
      // Cool cyan vertical glass reflection streaks
      if (a > 1.7 && a < 1.95) return 7;
      if (a > 0.1 && a < 0.35) return 6;
      return 5;
    });

    // Rounded glass dome roof crown!
    curPart = 3;
    ellip(0, 0, 16.5, 14.4, 14.4, 9.2, (hx, hy, hz, nx, ny, nz) => {
      const a = Math.atan2(hy, hx);
      if (Math.abs(Math.sin(a * 3)) > 0.96 || hz < 17.5) return lit(nx, ny, nz) > 0 ? 4 : 2;
      const l = lit(nx, ny, nz);
      return l > 0.55 ? 4 : l > 0.1 ? 7 : 6;
    }, 1, 3, { zMin: 16.2 });
    return finish(1, 0);
  };

})();
return hydro_dome_tower_iso;
}
]);
