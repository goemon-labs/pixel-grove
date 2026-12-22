window.pixelBatch("3401-iso",[
function(){
const lunar_lander_iso = (() => {
  // 月面着陸船  12fps・24コマ

  const S = 82;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#1c1426","#8a5612","#c68618","#f4c234","#ffee94","#667086","#9aa6bc","#ced8ea","#c6d2e2","#eaf0f8","#ffffff","#223856","#4ca8f2","#9ae2ff","#ecfcff","#d6483e","#302638"];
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
    const pulse = Math.sin(ph * 2) * 0.5 + 0.5;
    clear();
    ox0 = 41;
    oy0 = 45 - bob;

    // Pale blue descent exhaust plume beneath bell (no outline)
    const fl = 6 + Math.round(pulse * 4);
    for (let j = 0; j < fl; j++) {
      const f = j / Math.max(1, fl - 1);
      const r = Math.max(0.8, 4.2 * (1 - f * 0.78));
      const z = -8 - j;
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          if (f > 0.65 && ((dx + dy + j + t) & 1)) continue;
          const c = f < 0.35 && d < r * 0.48 ? 15 : f < 0.72 && d < r * 0.78 ? 14 : 13;
          dot3(dx * 0.65, dy * 0.65, z, c, 0, 0);
        }
      }
    }

    // 4 splayed landing legs with crisp footpads (compact span for balanced occupancy)
    const legs = [
      [-7.5, -7.5, -13.0, -13.0, 7],
      [7.5, -7.5, 13.0, -13.0, 8],
      [-7.5, 7.5, -13.0, 13.0, 8],
      [7.5, 7.5, 13.0, 13.0, 6]
    ];
    for (let li = 0; li < 4; li++) {
      const [ax, ay, fx, fy, lc] = legs[li];
      curPart = 2 + li;
      line3(ax * 0.85, ay * 0.85, 6.5, fx, fy, -11.0, lc, 1.3);
      line3(ax * 1.0, ay * 0.45, 0, fx * 0.8, fy * 0.8, -5.5, 6, 0.85);
      line3(ax * 0.45, ay * 1.0, 0, fx * 0.8, fy * 0.8, -5.5, 17, 0.75);
      cyl(2, fx, fy, -13.0, -10.8, 3.3, 2.8, (cap, hx, hy, hz, nx, ny, nz) => {
        if (cap) return hz > -11.5 ? 8 : 6;
        return lit(nx, ny, nz) > 0.2 ? 8 : lit(nx, ny, nz) > -0.15 ? 7 : 6;
      });
    }

    // Nozzle bell beneath octagonal stage
    curPart = 6;
    cyl(2, 0, 0, -8.2, -1, 4.2, 2.5, (cap, hx, hy, hz, nx, ny, nz) => {
      if (cap) return 12;
      return lit(nx, ny, nz) > 0.2 ? 8 : 6;
    });

    // Gold-foil octagonal descent stage
    curPart = 1;
    ngonZ(0, 0, -1, 9.2, 11.4, 8, Math.PI / 8, (f, hx, hy, hz, nx, ny, nz) => {
      if (f === 0) {
        if (Math.hypot(hx, hy) < 6.5) return 9;
        return ((Math.floor(hx) + Math.floor(hy)) & 3) === 0 ? 5 : 4;
      }
      const l = lit(nx, ny, nz);
      const crinkle = ((Math.round(hx * 1.3) + Math.round(hy * 1.3) + Math.round(hz * 1.5)) & 3) === 0;
      if (hz > 7.8) return l > 0 ? 5 : 4;
      if (hz < 0.8) return l > 0 ? 3 : 2;
      if (Math.abs(hz - 4.0) < 0.7) return l > 0 ? 2 : 17;
      if (l > 0.4) return crinkle ? 5 : 4;
      if (l > -0.08) return crinkle ? 4 : 3;
      return crinkle ? 3 : 2;
    });

    // Upper ascent white cabin module
    curPart = 7;
    ellip(0, 0, 14.8, 8.6, 8.6, 8.0, (hx, hy, hz, nx, ny, nz) => {
      if (hz > 14.4 && hz < 17.8 && hy > 4.6 && Math.abs(hx - 1.5) < 2.1) return 12;
      if (hz > 14.4 && hz < 17.8 && hx > 4.6 && Math.abs(hy - 1.5) < 2.1) return 12;
      if (hz > 10.0 && hz < 11.4 && Math.abs(hx - hy) < 7.5) return 16;
      if (Math.abs(hx + hy) > 9.0 && hz > 12 && hz < 18) return 8;
      if (Math.abs(hz - 19.2) < 0.6) return 8;
      const l = lit(nx, ny, nz);
      if (l > 0.68) return 11;
      if (l > 0.25) return 10;
      if (l > -0.2) return 9;
      return 7;
    }, 1, 7, { zMin: 9.0 });

    // Top hatch & compact dish antenna
    curPart = 8;
    cyl(2, 0, 0, 21.6, 24.2, 3.6, 3.3, (cap, hx, hy, hz, nx, ny, nz) => cap ? 11 : lit(nx, ny, nz) > 0.1 ? 10 : 9);
    line3(-3.0, -2.0, 22.0, -5.0, -4.0, 26.8, 6, 0.8);
    ellip(-5.0, -4.0, 27.0, 2.5, 1.4, 2.2, (hx, hy, hz, nx, ny, nz) => lit(nx, ny, nz) > 0.2 ? 11 : 8);
    box(-9.4, -1.8, 13, -7.2, 1.8, 16.5, [10, 8, 6]);
    box(-1.8, 7.2, 13, 1.8, 9.4, 16.5, [10, 9, 7]);
    dot3(3.0, 7.0, 10.0, (t % 12) < 6 ? 16 : 5, 0.6, 0);

    return finish(1, 0);
  };

})();
return lunar_lander_iso;
},
function(){
const orbital_shuttle_iso = (() => {
  // 軌道連絡船  12fps・24コマ

  const S = 82;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#16162a","#182e58","#2a4e8a","#4c7aba","#a4b2ca","#d6e0ee","#f4f8ff","#ffffff","#202638","#445676","#7688a4","#1898e0","#62deff","#e4fcff","#ffc644","#f25252","#62fcac"];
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
    ox0 = 40;
    oy0 = 45 - bob;

    // Flickering rear cyan thruster plumes (along -X)
    const fl = 9 + ((t % 4) < 2 ? 3 : 0) + (t % 2);
    for (const [py, pz] of [[-3.5, 1], [3.5, 1], [0, 4.5]]) {
      for (let j = 0; j < fl; j++) {
        const f = j / Math.max(1, fl - 1);
        const r = Math.max(0.7, 2.7 * (1 - f * 0.75));
        for (let a = -3; a <= 3; a++) {
          for (let b = -3; b <= 3; b++) {
            const d = Math.hypot(a, b);
            if (d > r) continue;
            if (f > 0.6 && ((a + b + j + t) & 1)) continue;
            const c = f < 0.35 && d < r * 0.5 ? 14 : f < 0.72 ? 13 : 12;
            dot3(-22 - j, py + a * 0.7, pz + b * 0.7, c, 0, 0);
          }
        }
      }
    }

    // Swept back delta wings (left +y and right -y)
    curPart = 2;
    const wingFn = (f, hx, hy, hz, nx, ny, nz) => {
      if (f === 0) {
        // Dark thermal leading edge & navy wing strip
        if (hx > 3 && hx < 9 && hy > -15 && hy < 15 && hx - Math.abs(hy) * -0.8 > 8) return 9;
        const absY = Math.abs(hy);
        if (absY > 17 && absY < 21) return 3;
        if (hx < -14) return 2;
        if (hx > 10 - absY * 0.8) return 9;
        return hz > -1 ? 7 : 5;
      }
      return nz < -0.2 ? 9 : lit(nx, ny, nz) > 0.1 ? 6 : 5;
    };
    // Back (-y) wing & front (+y) wing as convex prisms
    poly([
      [0, 0, 1, -0.5, 0], [0, 0, -1, 2.8, 1],
      [0, 1, 0, 23, 2], [0, -1, 0, -4, 3],
      [-1, 0, 0, 19, 4], [0.76, 0.65, 0, 10.5, 5]
    ], [-19, 4, -3, 12, 23, 0], wingFn);
    poly([
      [0, 0, 1, -0.5, 0], [0, 0, -1, 2.8, 1],
      [0, -1, 0, 23, 2], [0, 1, 0, -4, 3],
      [-1, 0, 0, 19, 4], [0.76, -0.65, 0, 10.5, 5]
    ], [-19, -23, -3, 12, -4, 0], wingFn);

    // Tall navy-trimmed vertical tail fin
    curPart = 3;
    poly([
      [0, 1, 0, 1.5, 0], [0, -1, 0, 1.5, 1],
      [0, 0, 1, 18.5, 2], [0, 0, -1, -4, 3],
      [-0.86, 0, 0.5, 18.5, 4], [0.82, 0, 0.57, -1.2, 5]
    ], [-22, -2, 4, -4, 2, 19], (f, hx, hy, hz, nx, ny, nz) => {
      if (hz > 14) return 4;
      if (hz < 7) return 3;
      return f === 0 ? 3 : 2;
    });

    // Main streamlined white & navy fuselage along X
    curPart = 1;
    ellip(2, 0, 2.5, 24.5, 8.2, 6.8, (hx, hy, hz, nx, ny, nz) => {
      // Dark thermal belly & nose cone tip
      if (hx > 21.5) return 9;
      if (hz < -1.8) return 9;
      // Cockpit canopy wrap-around dark glass
      if (hx > 11 && hx < 18.5 && hz > 3.2 && Math.abs(hy) < 5.0) return hx > 15 ? 13 : 9;
      // Dorsal cargo bay hatch outline
      if (hz > 5.8 && hx > -12 && hx < 8 && Math.abs(hy) < 4.5) {
        if (Math.abs(hx + 2) < 0.8 || Math.abs(hy) < 0.7) return 10;
        return 6;
      }
      // Navy trim stripe along fuselage flank
      if (hz > 0.2 && hz < 2.8 && hx < 14 && hx > -19) {
        return hy > 0 ? 3 : 2;
      }
      // Side nav LED strip (sequentially blinking)
      if (hz > 2.8 && hz < 4.2 && hy > 4 && hx > -12 && hx < 8) {
        const idx = Math.floor((hx + 12) / 5);
        if (Math.abs(((hx + 12) % 5) - 2) < 0.9) {
          return idx === Math.floor(t / 6) % 4 ? 15 : 10;
        }
      }
      const l = lit(nx, ny, nz);
      return l > 0.6 ? 8 : l > 0.2 ? 7 : l > -0.25 ? 6 : 5;
    });

    // Rear engine steel nozzles
    curPart = 4;
    for (const [py, pz] of [[-3.5, 1], [3.5, 1], [0, 4.5]]) {
      cyl(0, py, pz, -22.5, -17.5, 2.7, 2.1, (cap, hx, hy, hz, nx, ny, nz) => cap ? 9 : lit(nx, ny, nz) > 0.1 ? 11 : 10);
    }

    // Sequential wingtip & cargo bay nav lamps
    dot3(-13, 21.5, 0.5, (t % 12) < 6 ? 16 : 10, 1.0, 0);
    dot3(-13, -21.5, 0.5, (t % 12) >= 6 ? 16 : 10, 1.0, 0);
    dot3(-2, 0, 9.6, (t % 16) < 8 ? 17 : 10, 0.9, 0);
    return finish(1, 0);
  };

})();
return orbital_shuttle_iso;
},
function(){
const asteroid_miner_ship_iso = (() => {
  // 小惑星採掘船  12fps・24コマ

  const S = 82;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#1c1622","#8a560c","#ce9216","#f8ca30","#fff08e","#444a58","#727c8e","#a8b2c6","#e0e8f4","#1c2430","#f48020","#ffe06c","#34a8ee","#92e4ff","#e8faff"];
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
    const bob = Math.sin(ph) * 1.2;
    const armShift = Math.sin(ph * 2) * 1.6;
    clear();
    ox0 = 40;
    oy0 = 46 - bob;

    // Rear thruster blue glow (no outline)
    const fl = 6 + ((t % 4) < 2 ? 3 : 0);
    for (const py of [-4, 4]) {
      for (let j = 0; j < fl; j++) {
        const f = j / Math.max(1, fl - 1);
        const r = Math.max(0.7, 2.5 * (1 - f * 0.72));
        for (let a = -2; a <= 2; a++) {
          for (let b = -2; b <= 2; b++) {
            if (Math.hypot(a, b) > r) continue;
            if (f > 0.6 && ((a + b + j + t) & 1)) continue;
            dot3(-22 - j, py + a * 0.8, 1 + b * 0.8, f < 0.4 ? 15 : f < 0.75 ? 14 : 13, 0, 0);
          }
        }
      }
    }

    // Rear heavy steel thruster block
    curPart = 2;
    box(-22, -9, -5, -15, 9, 8, (f, hx, hy, hz) => {
      if (f === 0) return 8;
      if (f === 1) return Math.abs(hz - 1) < 1.2 ? 10 : 7;
      return 6;
    });

    // Industrial yellow boxy main chassis
    curPart = 1;
    box(-15, -10.5, -6, 8, 10.5, 9, (f, hx, hy, hz) => {
      if (f === 0) {
        if (hx > -4 && hx < 4 && Math.abs(hy) < 5) return 7; // roof grate
        if (hx < -11 && ((Math.floor(hy) + 20) & 2)) return 10;
        return hx < -2 ? 5 : 4;
      }
      if (f === 1) {
        // Hazard stripe band near bottom
        if (hz < -2.2) return ((Math.floor(hx * 0.7 + hz * 0.7) + 40) & 2) ? 10 : 4;
        if (hx > -7 && hx < 1 && hz > 1 && hz < 6) return 7; // gray side hatch
        if (hx > -5 && hx < -1 && hz > 2.5 && hz < 4.5) return 10;
        return hz > 6 ? 5 : 3;
      }
      return hz > 6 ? 3 : 2;
    });

    // Raised armored cockpit pod with glowing blue visor
    curPart = 3;
    box(-4, -7.5, 9, 8.5, 7.5, 16.5, (f, hx, hy, hz) => {
      if (f === 0) return 5;
      if (f === 1) return (hx > 1 && hz > 10.5 && hz < 14.5) ? 13 : 4;
      if (hz > 10.5 && hz < 14.8 && Math.abs(hy) < 5.5) return hy < -1 ? 14 : 13;
      return 2;
    });

    // Amber blinking work lights on roof corners
    const lampOn = (t % 6) < 3;
    dot3(6, 6, 17.5, lampOn ? 12 : 11, 1.3, 0);
    dot3(6, -6, 17.5, lampOn ? 11 : 12, 1.3, 0);

    // Front collar & HUGE spinning silver spiral drill cone!
    curPart = 4;
    cyl(0, 0, 1.5, 7.5, 11.5, 7.4, 6.8, (cap, hx, hy, hz, nx, ny, nz) => cap ? 6 : lit(nx, ny, nz) > 0.1 ? 8 : 6);
    cyl(0, 0, 1.5, 11.5, 29, 6.4, 0.7, (cap, hx, hy, hz, nx, ny, nz, pf, ang) => {
      // Spiral auger grooves rotating smoothly with phase!
      const spiral = Math.sin(ang * 2 + pf * 15 - ph * 4);
      const l = lit(nx, ny, nz);
      if (spiral < -0.35) return 6;
      if (spiral > 0.55 && l > -0.1) return 9;
      return l > 0.25 ? 9 : l > -0.15 ? 8 : 7;
    });

    // Twin articulated mining arms flanking the drill (opening & clamping slightly)
    for (const sgn of [-1, 1]) {
      curPart = sgn > 0 ? 5 : 6;
      const ay = sgn * (12.5 + armShift * 0.45);
      line3(3, sgn * 10.5, 2.5, 14, ay, 5.5, sgn > 0 ? 4 : 3, 2.0);
      line3(14, ay, 5.5, 22, sgn * (9.5 + armShift * 0.2), 2.5, sgn > 0 ? 8 : 7, 1.5);
      dot3(23, sgn * (8.5 + armShift * 0.2), 2.2, 9, 1.0);
      dot3(14, ay, 5.5, 10, 1.3);
    }

    // Small amber front headlamp glow dot
    dot3(9.5, 6.5, 6.5, lampOn ? 15 : 12, 0.9, 0);
    return finish(1, 0);
  };

})();
return asteroid_miner_ship_iso;
},
function(){
const solar_sail_craft_iso = (() => {
  // 太陽帆宇宙船  12fps・36コマ

  const S = 82;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#1c162a","#8a5610","#c28618","#eeb830","#ffe46c","#ffface","#525c72","#8a98b2","#c6d2e8","#f4f8ff","#2a94e2","#92e4ff","#a86a16"];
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
    const tilt = Math.sin(ph) * 0.14;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const wave = (t / N) * 2.0; // 2 light ripple waves per loop
    clear();
    ox0 = 41;
    oy0 = 42;

    function rot(x, y, z) {
      return [x, y * ct - z * st, y * st + z * ct];
    }

    // Giant wide diamond golden solar sail membrane (dense fill, zero dark gaps!)
    curPart = 1;
    const sailN = 46;
    const S_SPAN = 22.5;
    for (let j = -sailN; j <= sailN; j++) {
      const fv = j / sailN;
      const maxU = 1 - Math.abs(fv);
      const uSteps = Math.max(1, Math.ceil(maxU * sailN));
      for (let i = -uSteps; i <= uSteps; i++) {
        const fu = i / sailN;
        if (Math.abs(fu) + Math.abs(fv) > 1.01) continue;
        const billow = -(1 - Math.abs(fu) - Math.abs(fv)) * 3.0;
        const lx = billow - fu * 9.5;
        const ly = fu * S_SPAN;
        const lz = fv * S_SPAN * 0.94;
        const [rx, ry, rz] = rot(lx, ly, lz);
        const w = Math.sin(((fu * 0.7 + fv * 0.7) * 2.8 - wave * Math.PI * 2));
        const edge = Math.abs(fu) + Math.abs(fv) > 0.91;
        const rib = Math.abs(fu) < 0.045 || Math.abs(fv) < 0.045;
        let c = 3;
        if (rib) c = 13;
        else if (edge) c = 2;
        else if (w > 0.75) c = 6;
        else if (w > 0.30) c = 5;
        else if (w > -0.25) c = 4;
        else c = 3;
        dot3(rx, ry, rz, c, 0.95);
      }
    }

    // 4 crisp silver cross-spars framing the diamond sail
    curPart = 2;
    const tip = [
      rot(-9.5, S_SPAN, 0), rot(9.5, -S_SPAN, 0),
      rot(0, 0, S_SPAN * 0.94), rot(0, 0, -S_SPAN * 0.94)
    ];
    for (let k = 0; k < 4; k++) {
      const [tx, ty, tz] = tip[k];
      line3(0, 0, 0, tx, ty, tz, 9, 0.7);
      line3(tx, ty, tz, tip[(k < 2 ? 2 : 0)][0], tip[(k < 2 ? 2 : 0)][1], tip[(k < 2 ? 2 : 0)][2], 2, 0.5);
      line3(tx, ty, tz, tip[(k < 2 ? 3 : 1)][0], tip[(k < 2 ? 3 : 1)][1], tip[(k < 2 ? 3 : 1)][2], 2, 0.5);
      dot3(tx, ty, tz, 10, 0.95);
    }

    // Sleek long silver core probe boom along X (+x nose forward-right, -x tail back-left)
    curPart = 3;
    for (let x = -22; x <= 23; x += 0.55) {
      const r = x > 14 ? Math.max(1.0, 2.8 - (x - 14) * 0.18) : x < -12 ? Math.max(1.2, 2.5 - (-12 - x) * 0.12) : 2.5;
      dot3(x, 0, 0, x > 17 ? 10 : r > 2.2 ? 9 : 8, r * 0.82);
    }
    const [hx0, hy0, hz0] = rot(0, 0, 0);
    ellip(hx0, hy0, hz0, 3.6, 3.6, 3.6, (hx, hy, hz, nx, ny, nz) => {
      const l = lit(nx, ny, nz);
      return l > 0.45 ? 10 : l > 0 ? 9 : 7;
    });
    dot3(23.0, 0, 0.3, 11, 1.6);
    dot3(23.4, 0.5, 0.8, 12, 0.8, 0);
    return finish(1, 0);
  };

})();
return solar_sail_craft_iso;
},
function(){
const space_cargo_tug_iso = (() => {
  // 宇宙貨物タグ船  12fps・24コマ

  const S = 82;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#181426","#8a3410","#d45c16","#fa922a","#ffd680","#444e62","#707e96","#a4b2ca","#d8e2f0","#1c2638","#369ce8","#86deff","#e8fcff","#2a924e","#62fa8a","#ffffff"];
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
    const pulse = Math.sin(ph * 2) * 0.5 + 0.5;
    const litIdx = Math.floor(t / 4) % 3;
    clear();
    ox0 = 40;
    oy0 = 44 - bob;

    // Rear pulsing blue propulsion flame behind tail container (-x)
    const fl = 7 + Math.round(pulse * 4);
    for (let j = 0; j < fl; j++) {
      const f = j / Math.max(1, fl - 1);
      const r = Math.max(0.7, 3.6 * (1 - f * 0.72));
      for (let a = -3; a <= 3; a++) {
        for (let b = -3; b <= 3; b++) {
          if (Math.hypot(a, b) > r) continue;
          if (f > 0.6 && ((a + b + j + t) & 1)) continue;
          dot3(-24 - j, a * 0.8, b * 0.8, f < 0.35 && Math.hypot(a, b) < r * 0.5 ? 13 : f < 0.72 ? 12 : 11, 0, 0);
        }
      }
    }

    // 3 linked steel hexagonal cargo containers along X!
    const podXs = [-21, -8.5, 4];
    for (let i = 0; i < 3; i++) {
      const x0 = podXs[i];
      curPart = 2 + i;
      ngonX(x0, x0 + 9.2, 0, 0, 7.6, 6, 0, (f, hx, hy, hz, nx, ny, nz) => {
        if (f === 0) return 6;
        const l = lit(nx, ny, nz);
        const rib = Math.abs(hx - (x0 + 4.6)) > 3.6;
        // Sequential blinking green status lamp on front-left (+y) broadside
        if (hy > 5.0 && Math.abs(hz - 1.5) < 1.3 && Math.abs(hx - (x0 + 4.6)) < 1.6) {
          return i === litIdx ? 15 : 14;
        }
        if (rib) return l > 0 ? 9 : 6;
        return l > 0.4 ? 9 : l > 0.05 ? 8 : l > -0.35 ? 7 : 6;
      });
      // Connecting truss collar
      if (i < 2) {
        cyl(0, 0, 0, x0 + 9.0, x0 + 12.6, 4.2, 4.2, (cap, hx, hy, hz, nx, ny, nz) => lit(nx, ny, nz) > 0 ? 7 : 10);
      }
    }
    // Tail engine collar
    curPart = 5;
    cyl(0, 0, 0, -24.5, -20.8, 4.6, 3.6, (cap, hx, hy, hz, nx, ny, nz) => cap ? 10 : lit(nx, ny, nz) > 0 ? 8 : 6);

    // Orange forward cab tug unit (+x)!
    curPart = 1;
    cyl(0, 0, 0, 13.0, 16.5, 4.2, 5.2, (cap, hx, hy, hz, nx, ny, nz) => 10);
    poly([
      [1, 0, 0, 27.5, 0], [-1, 0, 0, -16.0, 1],
      [0, 1, 0, 8.2, 2], [0, -1, 0, 8.2, 3],
      [0, 0, 1, 8.0, 4], [0, 0, -1, 7.2, 5],
      [0.7, 0, 0.7, 21.0, 6]
    ], [16, -8.5, -7.5, 28, 8.5, 8.2], (f, hx, hy, hz, nx, ny, nz) => {
      // Bright cyan wrap-around cockpit visor
      if (f === 6 && Math.abs(hy) < 5.6) return hy < -1 ? 12 : 11;
      if (f === 0 && hz > 0.5 && Math.abs(hy) < 5.4) return hy < 0 ? 12 : 11;
      if (f === 4) return hx < 20 ? 5 : 4;
      if (f === 2) {
        if (hz < -3) return 2;
        if (Math.abs(hx - 21) < 1.2 && hz > 1) return 15;
        return hz > 4 ? 5 : 3;
      }
      return 2;
    });
    dot3(27.5, 4.5, -2.5, 16, 0.9, 0);
    dot3(27.5, -4.5, -2.5, 16, 0.9, 0);
    return finish(1, 0);
  };

})();
return space_cargo_tug_iso;
},
function(){
const cyber_delivery_van_iso = (() => {
  // サイバー配達車  12fps・24コマ

  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#121020","#222638","#363e56","#586280","#8894b2","#162034","#1a8ed0","#58e8ff","#defcff","#d6308a","#ff76cc","#ffd6f0","#185cba","#4cbaff","#ffe080"];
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
    const bob = Math.sin(ph * 2) * 1.3;
    const pulse = Math.sin(ph * 2 + 0.5) * 0.5 + 0.5;
    clear();
    ox0 = 40;
    oy0 = 45 - bob;

    // Blue pulsing hover jets under body (no outline)
    const jl = 5 + Math.round(pulse * 4);
    for (const [jx, jy] of [[-12, -5], [-12, 5], [11, -5], [11, 5]]) {
      for (let j = 0; j < jl; j++) {
        const f = j / Math.max(1, jl - 1);
        const r = Math.max(1.0, 3.6 * (1 - f * 0.65));
        for (let dy = -4; dy <= 4; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > r) continue;
            if (f > 0.65 && ((dx + dy + j + t) & 1)) continue;
            dot3(jx + dx * 0.8, jy + dy * 0.8, -11.5 - j, f < 0.35 && d < r * 0.5 ? 9 : f < 0.7 ? 14 : 13, 0, 0);
          }
        }
      }
    }

    // Angular wheelless hover van chassis (nose at +x, wide broadside at +y)
    curPart = 1;
    poly([
      [1, 0, 0, 21.5, 0], [-1, 0, 0, 20.5, 1],
      [0, 1, 0, 11.2, 2], [0, -1, 0, 11.2, 3],
      [0, 0, 1, 10.2, 4], [0, 0, -1, 10.8, 5],
      [0.72, 0, 0.69, 19.6, 6] // angled windshield slope
    ], [-21, -11.5, -11, 22, 11.5, 10.5], (f, hx, hy, hz, nx, ny, nz) => {
      if (f === 4) {
        if (Math.abs(hy) > 9.4) return 5;
        return hx < 2 ? 4 : 3;
      }
      if (f === 6) {
        // Sleek angled windshield
        if (Math.abs(hy) < 8.6 && hz > -1.0 && hz < 8.5) return hz > 5.0 && hy > -4 ? 8 : 6;
        return 4;
      }
      if (f === 2) {
        // Bright cyan & magenta-pink neon bands along visible broadside!
        if (hz < -7.5 && hz > -9.2) return ((Math.floor(hx + t) & 7) < 4) ? 9 : 8;
        if (hz < -5.2 && hz > -7.1) return ((Math.floor(hx - t + 40) & 9) < 5) ? 12 : 11;
        // Side animated monitor screen (equalizer bars, NO text!)
        if (hx > -14 && hx < 4 && hz > -2.5 && hz < 6.2) {
          if (Math.abs(hx + 5) > 8.2 || hz < -1.8 || hz > 5.5) return 6;
          const colIdx = Math.floor((hx + 13) / 3);
          const barH = 2 + ((colIdx * 3 + Math.floor(t / 2)) % 5);
          if (((Math.floor(hx + 13) % 3) < 2) && (hz + 1.5) < barH) {
            return (hz + 1.5) > 3.5 ? 11 : 8;
          }
          return 6;
        }
        // Door seam
        if (Math.abs(hx - 7.5) < 0.7) return 1;
        if (hz > 7.5) return 4;
        if (hz < -9.2) return 2;
        return 3;
      }
      // Front nose face (+x)
      if (f === 0) {
        if (hz < -7.5 && hz > -9.2) return 8;
        if (hz < -5.2 && hz > -7.1) return 10;
        if (hz > -4 && hz < -1.5 && Math.abs(hy) > 4.5 && Math.abs(hy) < 9.2) return 15; // warm headlights
        if (Math.abs(hy) < 4.5 && hz > -4 && hz < -1) return 6;
        return 2;
      }
      return 2;
    });

    // Roof cargo fairing pod with neon accent strip
    curPart = 2;
    box(-14, -7.5, 10.2, 8, 7.5, 13.8, (f, hx, hy, hz) => {
      if (f === 0) return hx < -2 ? 5 : 4;
      if (f === 1) return hz > 11.4 && hz < 12.6 ? 11 : 3;
      return hz > 11.4 && hz < 12.6 ? 7 : 2;
    });
    return finish(1, 0);
  };

})();
return cyber_delivery_van_iso;
},
function(){
const neon_cyber_bike_iso = (() => {
  // ネオン電脳バイク  12fps・24コマ

  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#100e1c","#1c1e30","#30344e","#545c80","#8e9cc6","#ce2686","#ff5cc0","#ffcef0","#1698e0","#4ce8ff","#defcff","#161a28","#ffffff"];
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
    const vib = (t & 1) ? 0 : 0.9;
    const spin = (t / N) * Math.PI * 4;
    clear();
    ox0 = 40;
    oy0 = 46 - vib;

    // Flowing neon streaks rushing backward under bike (no outline)
    const sShift = (t * 3.5) % 24;
    for (let i = 0; i < 3; i++) {
      const xStart = 18 - ((sShift + i * 9) % 38);
      for (let k = 0; k < 8; k++) {
        dot3(xStart - k, (i - 1) * 4.5, -12.5, i === 1 ? 10 : k < 3 ? 8 : 7, 0.35, 0);
      }
    }

    // Thick glowing rear magenta-pink wheel (-x) & front cyan wheel (+x)!
    const wheelFn = (isFront) => (cap, hx, hy, hz, nx, ny, nz, pf, ang) => {
      const d = Math.hypot(hx - (isFront ? 15.5 : -15.5), hz + 3.5);
      const spoke = Math.sin((ang - spin) * 4) > 0.55;
      const rim = d > 6.8;
      if (cap) {
        if (rim) return isFront ? (ny > 0 ? 11 : 10) : (ny > 0 ? 8 : 7);
        if (d > 5.0) return isFront ? 9 : 6;
        if (d < 2.2) return 12;
        return spoke ? (isFront ? 10 : 7) : 12;
      }
      if (d > 6.0) return isFront ? (nz > 0 ? 11 : 10) : (nz > 0 ? 8 : 7);
      return 2;
    };
    curPart = 2;
    cyl(1, -15.5, -3.5, -4.6, 4.6, 9.6, 9.6, wheelFn(false));
    curPart = 3;
    cyl(1, 15.5, -3.5, -4.2, 4.2, 9.2, 9.2, wheelFn(true));

    // Low sleek obsidian curved cyber-bike body bridging the wheels
    curPart = 1;
    poly([
      [1, 0, 0, 14, 0], [-1, 0, 0, 14, 1],
      [0, 1, 0, 4.4, 2], [0, -1, 0, 4.4, 3],
      [0, 0, 1, 4.2, 4], [0, 0, -1, 7.2, 5]
    ], [-14, -4.6, -7.4, 14, 4.6, 4.5], (f, hx, hy, hz) => {
      if (f === 4) return hx > 4 ? 5 : 4;
      if (f === 2) {
        if (hz < -4.2) return hx > 0 ? 10 : 7;
        if (Math.abs(hz + 1) < 1.0) return 5;
        return 3;
      }
      return 2;
    });

    // Sleek raised front fairing cowling & wind visor
    curPart = 4;
    poly([
      [1, 0, 0, 18.5, 0], [-1, 0, 0, -2.5, 1],
      [0, 1, 0, 5.2, 2], [0, -1, 0, 5.2, 3],
      [0, 0, 1, 10.5, 4], [0, 0, -1, -2.0, 5],
      [0.65, 0, 0.76, 15.0, 6]
    ], [2, -5.5, 1.5, 19, 5.5, 11], (f, hx, hy, hz) => {
      if (f === 6) return hz > 7.5 ? 11 : 10;
      if (f === 4) return 5;
      if (f === 2) return hz > 4.5 ? 4 : 10;
      return 2;
    });
    // Rear tail cowl
    box(-19.5, -4.2, 3.0, -7, 4.2, 6.8, (f, hx, hy, hz) => {
      if (f === 0) return 4;
      if (f === 1) return hz > 4.6 ? 7 : 3;
      return 2;
    });
    // Sleek handlebars + headlight core
    line3(6.5, -7.5, 10.2, 6.5, 7.5, 10.2, 5, 1.0);
    dot3(18.5, 0, 3.8, 13, 1.4, 0);
    dot3(-19.5, 0, 5.0, 8, 1.1, 0);
    return finish(1, 0);
  };

})();
return neon_cyber_bike_iso;
},
function(){
const hover_taxi_iso = (() => {
  // 空中ホバータクシー  12fps・24コマ

  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#181426","#9c620c","#e09e16","#ffd02a","#fff490","#1c202e","#f2f6ff","#2a3e5c","#6cb2e2","#d6f4ff","#485268","#8a98b2","#349ae8","#88deff","#ff7634","#ffee80"];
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
    clear();
    ox0 = 40;
    oy0 = 45 - bob;

    // Four corner hover thruster pods & pale-blue jet plumes
    const jl = 5 + Math.round(pulse * 4);
    const pods = [[-13, -10.5], [-13, 10.5], [12, -10.5], [12, 10.5]];
    for (let pi = 0; pi < 4; pi++) {
      const [px, py] = pods[pi];
      curPart = 3 + pi;
      for (let j = 0; j < jl; j++) {
        const f = j / Math.max(1, jl - 1);
        const r = Math.max(0.9, 3.2 * (1 - f * 0.68));
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > r) continue;
            if (f > 0.6 && ((dx + dy + j + t) & 1)) continue;
            dot3(px + dx * 0.85, py + dy * 0.85, -9.5 - j, f < 0.35 && d < r * 0.5 ? 10 : f < 0.72 ? 14 : 13, 0, 0);
          }
        }
      }
      cyl(2, px, py, -9.5, -4.5, 4.0, 3.2, (cap, hx, hy, hz, nx, ny, nz) => cap ? 12 : lit(nx, ny, nz) > 0 ? 12 : 11);
    }

    // Rounded vibrant yellow hover taxi lower body with crisp black-white checkerboard band!
    curPart = 1;
    ellip(0, 0, -2.5, 21.5, 11.8, 7.6, (hx, hy, hz, nx, ny, nz) => {
      // Classic bold taxi checker strip around middle belt
      if (hz > -4.8 && hz < -0.6 && Math.abs(hx) < 18.5 && (Math.abs(hy) > 7.5 || hx > 15)) {
        const chk = ((Math.floor((hx + 30) / 3.2) + (hz > -2.7 ? 1 : 0)) & 1);
        return chk ? 7 : 6;
      }
      if (hx > 18.5 && hz > -2.6 && hz < 0.8 && Math.abs(hy) > 3.2) return 10;
      const l = lit(nx, ny, nz);
      return l > 0.55 ? 5 : l > 0.15 ? 4 : l > -0.25 ? 3 : 2;
    });

    // Upper rounded passenger cabin bubble with bright cyan glass panes
    curPart = 2;
    ellip(-1.5, 0, 5.4, 14.0, 9.6, 8.2, (hx, hy, hz, nx, ny, nz) => {
      if (hz > 2.2 && hz < 9.4) {
        const pillar = Math.abs(hx + 1.5) < 1.1 || Math.abs(hx - 5.2) < 1.0;
        if (!pillar && (Math.abs(hy) > 4.2 || hx > 6.5 || hx < -9.5)) {
          return hz > 6.4 && ny > 0 ? 10 : ny > 0 || hx > 6.5 ? 9 : 8;
        }
      }
      const l = lit(nx, ny, nz);
      return l > 0.55 ? 5 : l > 0.1 ? 4 : l > -0.25 ? 3 : 2;
    }, 1, 2, { zMin: 1.5 });

    // Glowing roof taxi beacon sign lamp blinking amber-white!
    const blink = (t % 12) < 6;
    curPart = 7;
    box(-4.4, -3.8, 12.8, 1.4, 3.8, 16.5, (f, hx, hy, hz) => {
      if (f === 1 && (hx < -3.6 || hx > 0.6 || hz < 13.4 || hz > 15.8)) return 6;
      return blink ? 16 : 15;
    });
    return finish(1, 0);
  };

})();
return hover_taxi_iso;
},
function(){
const cyber_police_cruiser_iso = (() => {
  // 電脳パトロール車  12fps・24コマ

  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#121222","#1c2030","#343a52","#586284","#a6b2cc","#d8e2f0","#f8faff","#18263e","#62b2e8","#e22a3e","#ff7680","#ffe4e8","#207cf4","#74d4ff","#e8fcff"];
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
    const bob = Math.sin(ph) * 1.3;
    const pulse = Math.sin(ph * 2) * 0.5 + 0.5;
    const redOn = (t % 12) < 6;
    clear();
    ox0 = 40;
    oy0 = 45 - bob;

    // Blue under-thrusters (no outline)
    const jl = 5 + Math.round(pulse * 4);
    for (const [jx, jy] of [[-12, -5.5], [-12, 5.5], [11, -5.5], [11, 5.5]]) {
      for (let j = 0; j < jl; j++) {
        const f = j / Math.max(1, jl - 1);
        const r = Math.max(0.8, 3.3 * (1 - f * 0.65));
        for (let dy = -4; dy <= 4; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > r) continue;
            if (f > 0.6 && ((dx + dy + j + t) & 1)) continue;
            dot3(jx + dx * 0.85, jy + dy * 0.85, -9.8 - j, f < 0.35 && d < r * 0.5 ? 15 : f < 0.7 ? 14 : 13, 0, 0);
          }
        }
      }
    }

    // Sharp wedge armored black-and-white body (nose at +x)
    curPart = 1;
    poly([
      [1, 0, 0, 22.5, 0], [-1, 0, 0, 21.0, 1],
      [0, 1, 0, 11.2, 2], [0, -1, 0, 11.2, 3],
      [0, 0, 1, 4.0, 4], [0, 0, -1, 9.8, 5],
      [0.35, 0, 0.93, 9.4, 6]
    ], [-21.5, -11.5, -10, 23, 11.5, 6], (f, hx, hy, hz) => {
      const isDoor = hx > -9.5 && hx < 9.5;
      if (f === 4 || f === 6) {
        if (hx > 12) return 4;
        return isDoor ? 7 : 3;
      }
      if (f === 2) {
        if (hz < -7.0) return 13;
        if (isDoor) return hz > 0 ? 7 : 6;
        return hz > -2 ? 4 : 3;
      }
      if (f === 0) {
        if (hz > -5.5 && hz < -2.5 && Math.abs(hy) > 5) return redOn ? 14 : 11;
        return 2;
      }
      return 2;
    });

    // Sleek slanted cabin canopy
    curPart = 2;
    poly([
      [0.65, 0, 0.76, 13.0, 0], [-0.55, 0, 0.84, 13.5, 1],
      [0, 1, 0, 8.6, 2], [0, -1, 0, 8.6, 3],
      [0, 0, 1, 10.6, 4], [0, 0, -1, -2.5, 5]
    ], [-13, -9, 2, 13, 9, 11], (f, hx, hy, hz) => {
      if (f === 4) return hx > -1 ? 7 : 6;
      if (f === 0) return hz > 6 && hy > -4 ? 9 : 8;
      if (f === 2) return hz > 5 && hx > -7 && hx < 5 ? (hx > 0 ? 9 : 8) : 3;
      return 8;
    });

    // Rear angled interceptor fins
    curPart = 3;
    for (const sgn of [-1, 1]) {
      poly([
        [0, sgn, 0, 11.4, 0], [0, -sgn, 0, -8.8, 1],
        [0, 0, 1, 11.5, 2], [0, 0, -1, -3, 3],
        [-1, 0, 0, 21.5, 4], [0.6, 0, 0.8, -2.5, 5]
      ], [-22, sgn > 0 ? 8.8 : -11.4, 3, -9, sgn > 0 ? 11.4 : -8.8, 12], (f, hx, hy, hz) => f === 0 ? 6 : hz > 8 ? 4 : 3);
    }

    // Prominent roof alternating red & blue strobe bar!
    curPart = 4;
    box(-3.8, -7.2, 10.5, 0.8, 0.0, 13.8, () => redOn ? 12 : 10);
    box(-3.8, 0.0, 10.5, 0.8, 7.2, 13.8, () => redOn ? 13 : 15);
    // Crisp flash corona dots
    dot3(-1.5, redOn ? -4.5 : 4.5, 14.5, redOn ? 11 : 14, 1.5, 0);
    return finish(1, 0);
  };

})();
return cyber_police_cruiser_iso;
},
function(){
const mars_habitat_crawler_iso = (() => {
  // 惑星移動基地車  12fps・24コマ

  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#1a1424","#929cb2","#ced6e4","#f0f4fa","#ffffff","#303442","#586072","#8a94a8","#bac6da","#ce5624","#f88030","#203e62","#58baee","#d6f8ff","#ffe270"];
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
    const jolt = (t % 6 === 0 || t % 6 === 3) ? 1.0 : 0;
    const dishYaw = Math.sin(ph) * 0.55;
    clear();
    ox0 = 39;
    oy0 = 47 - jolt;

    // 6 chunky metallic mesh wheels (3 on +y broadside, 3 tucked on -y far side)
    const wxs = [-15, 0, 15];
    for (let s = 0; s < 2; s++) {
      const side = s === 0 ? -1 : 1;
      for (let i = 0; i < 3; i++) {
        curPart = 2 + s * 3 + i;
        const wx = wxs[i];
        const wy0 = side > 0 ? 9.0 : -13.5;
        const wy1 = side > 0 ? 13.8 : -8.5;
        cyl(1, wx, -8.5, wy0, wy1, 6.2, 6.2, (cap, hx, hy, hz, nx, ny, nz, pf, ang) => {
          const d = Math.hypot(hx - wx, hz + 8.5);
          const spoke = Math.sin((ang - ph * 2) * 5) > 0.35;
          if (cap) {
            if (d > 4.4) return spoke ? 8 : 6;
            if (d > 2.4) return spoke ? 9 : 7;
            return 6;
          }
          const tread = Math.sin((ang - ph * 2) * 9) > 0.2;
          return tread ? 7 : 6;
        });
      }
    }

    // Dark chassis suspension deck bridging the wheels
    curPart = 1;
    box(-19, -9.5, -9, 19, 9.5, -3.5, [7, 6, 6]);

    // Large white polygonal pressurized habitat module with mars-orange band
    curPart = 8;
    poly([
      [1, 0, 0, 20.5, 0], [-1, 0, 0, 19.5, 1],
      [0, 1, 0, 11.2, 2], [0, -1, 0, 11.2, 3],
      [0, 0, 1, 13.2, 4], [0, 0, -1, 3.8, 5],
      [0.65, 0, 0.76, 17.5, 6] // angled cockpit brow
    ], [-20, -11.5, -4, 21, 11.5, 13.5], (f, hx, hy, hz) => {
      if (f === 4) {
        if (Math.abs(hx + 8) < 4 && Math.abs(hy) < 5) return 3; // roof hatch
        return hx < 2 ? 5 : 4;
      }
      if (f === 6) {
        if (Math.abs(hy) < 8.2 && hz > 3 && hz < 10.5) return hy < 0 ? 13 : 12;
        return 4;
      }
      if (f === 2) {
        // Mars-orange accent stripe
        if (hz > -0.5 && hz < 2.6) return 11;
        // Side pressurized portholes
        if (hz > 5.0 && hz < 8.8 && (Math.abs(hx + 10) < 3 || Math.abs(hx) < 3 || Math.abs(hx - 10) < 2.5)) {
          return hz > 7.2 ? 13 : 12;
        }
        return hz > 10 ? 4 : 3;
      }
      if (f === 0) {
        if (hz > -0.5 && hz < 2.6) return 10;
        if (hz < -1 && Math.abs(hy) > 5) return 15; // warm headlights
        return 2;
      }
      return 2;
    });

    // Roof rotating parabolic communications dish
    curPart = 9;
    const baseZ = 13.2;
    line3(-6, 0, baseZ, -6, 0, baseZ + 5.8, 7, 1.1);
    const cd = Math.cos(dishYaw), sd = Math.sin(dishYaw);
    for (let u = -5.5; u <= 5.5; u += 0.85) {
      for (let v = -4.5; v <= 4.5; v += 0.85) {
        if (u * u / 30 + v * v / 20 > 1) continue;
        const rim = u * u / 30 + v * v / 20 > 0.72;
        const depth = (u * u + v * v) * 0.08;
        const px = -6 + depth * cd - u * sd;
        const py = depth * sd + u * cd;
        const pz = baseZ + 8.6 + v;
        dot3(px, py, pz, rim ? 7 : v > 1.0 ? 5 : 4, 0.7);
      }
    }
    dot3(-6 + 3.2 * cd, 3.2 * sd, baseZ + 8.6, 11, 0.95);
    return finish(1, 0);
  };

})();
return mars_habitat_crawler_iso;
}
]);
