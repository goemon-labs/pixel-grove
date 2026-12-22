window.pixelBatch("3431-iso",[
function(){
const delivery_rover_bot_iso = (() => {
  // 自律配送ロボット  12fps・24コマ

  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#16162a","#98a6c0","#d8e0ee","#f8faff","#1c86ce","#58daff","#d6faff","#161a28","#363e52","#7a88a2","#f27238","#ffc262"];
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
    const bounce = (t % 6 === 0 || t % 6 === 3) ? 0.9 : 0;
    clear();
    ox0 = 40;
    oy0 = 48 - bounce;

    // 6 cute chunky dark wheels (3 each side!)
    const wxs = [-12.5, 0, 12.5];
    for (let s = 0; s < 2; s++) {
      const side = s === 0 ? -1 : 1;
      for (let i = 0; i < 3; i++) {
        curPart = 2 + s * 3 + i;
        const wx = wxs[i];
        const y0 = side > 0 ? 9.5 : -13.0;
        const y1 = side > 0 ? 13.0 : -9.5;
        cyl(1, wx, -8.5, y0, y1, 4.9, 4.9, (cap, hx, hy, hz, nx, ny, nz, pf, ang) => {
          const d = Math.hypot(hx - wx, hz + 8.5);
          if (cap) {
            if (d < 2.2) return Math.sin((ang - ph * 2) * 3) > 0 ? 10 : 9;
            return 8;
          }
          return Math.sin((ang - ph * 2) * 6) > 0.3 ? 9 : 8;
        });
      }
    }

    // Tall rear safety flag pole with fluttering little orange pennant!
    curPart = 8;
    line3(-14.5, -7.5, 7, -14.5, -7.5, 22.5, 10, 0.7);
    for (let k = 0; k <= 8; k++) {
      const f = k / 8;
      const wv = Math.sin(ph * 2 - f * 3.0) * 1.4;
      const h = (1 - f * 0.72) * 4.0;
      for (let z = -h; z <= h; z += 0.8) {
        dot3(-14.5 - k * 1.0, -7.5 + wv, 19.5 + z, z > 0.8 ? 12 : 11, 0.5);
      }
    }

    // Rounded cute white-and-cyan box delivery rover body facing +x!
    curPart = 1;
    poly([
      [1, 0, 0, 17.0, 0], [-1, 0, 0, 17.0, 1],
      [0, 1, 0, 10.6, 2], [0, -1, 0, 10.6, 3],
      [0, 0, 1, 8.2, 4], [0, 0, -1, 8.0, 5],
      [0.65, 0, 0.76, 15.6, 6]
    ], [-17.5, -11, -8.5, 17.5, 11, 8.5], (f, hx, hy, hz) => {
      if (f === 4) {
        if (Math.hypot(hx, hy) < 7.5 && (Math.abs(hx) > 6.5 || Math.abs(hy) > 6.5)) return 6;
        return hx < 2 ? 4 : 3;
      }
      if (f === 6) return 4;
      if (f === 2) {
        if (hz > -5.5 && hz < -3.0) return 6; // cyan belt stripe
        return hz > 5.0 ? 4 : 3;
      }
      // Front black visor screen with cute animated cyan wave!
      if (f === 0) {
        if (hz > -2.5 && hz < 4.5 && Math.abs(hy) < 7.8) {
          const wy = 1.0 + Math.sin(hy * 0.55 + ph * 2) * 1.4;
          if (Math.abs(hz - wy) < 0.9) return 7;
          return 8;
        }
        if (hz > -5.5 && hz < -3.0) return 5;
        return 2;
      }
      return 2;
    });
    return finish(1, 0);
  };

})();
return delivery_rover_bot_iso;
},
function(){
const medical_nanopod_iso = (() => {
  // 医療再生カプセル  12fps・36コマ

  const S = 82;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#161a26","#98a6bc","#d6e0ec","#f8faff","#529e7e","#8ee0b2","#cef8da","#223e44","#26c676","#6cfca4","#deffe4"];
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
    const scanX = Math.sin(ph) * 15.0; // smoothly glides back & forth along empty bed!
    clear();
    ox0 = 41;
    oy0 = 47;

    // Pedestal base under treatment bed
    curPart = 2;
    box(-14, -7.5, -12, 14, 7.5, -6.5, [6, 5, 2]);

    // Smooth white & pale mint-green horizontal curved treatment bed (NO person!)
    curPart = 1;
    box(-21.5, -9.2, -6.5, 21.5, 9.2, -1.8, (f, hx, hy, hz) => {
      if (f === 0) {
        if (Math.abs(hx) < 17.5 && Math.abs(hy) < 6.4) {
          return Math.abs(hx - scanX) < 3.5 ? 10 : 8;
        }
        return 4;
      }
      if (f === 1) return hz > -3.5 ? 6 : 3;
      return 2;
    });
    // Headrest pillow curve at -x
    box(-20.0, -5.8, -1.8, -14.0, 5.8, 0.4, [7, 6, 5]);

    // Soft glowing green nanotech scan motes rising inside curtain (no outline)
    for (let k = 0; k < 6; k++) {
      const mz = 0 + ((t * 1.4 + k * 4.5) % 16);
      const my = Math.sin(k * 2.1 + ph * 2) * 5.5;
      dot3(scanX + Math.cos(k + t) * 1.4, my, mz, k & 1 ? 11 : 10, 0.65, 0);
    }

    // Translucent emerald scanning light curtain hanging from sliding arch ring (no outline)
    for (let z = -1; z <= 13; z++) {
      for (let sy = -7.8; sy <= 7.8; sy += 1.0) {
        if (sy * sy / 64 + (z + 1) * (z + 1) / 210 > 1) continue;
        if (((Math.round(sy) + z + t) & 1)) continue;
        dot3(scanX, sy, z, Math.abs(sy) < 3.5 && z < 8 ? 10 : 9, 0, 0);
      }
    }

    // Sleek mint-and-white arch scanner ring gliding along bed!
    curPart = 3;
    ring3(scanX, 0, -1.2, 0, 1, 0, 0, 0, 1, 13.8, 2.5, (a) => {
      if (Math.sin(a) < -0.05) return 0; // upper half arch only!
      const l = lit(0, Math.cos(a), Math.sin(a));
      return Math.abs(a - Math.PI * 0.5) < 0.25 ? 10 : l > 0.35 ? 4 : l > -0.1 ? 6 : 5;
    }, 1, 3);
    // Sliding side rail trim caps
    dot3(scanX, 13.8, -1.2, 6, 2.2);
    dot3(scanX, -13.8, -1.2, 5, 2.2);
    return finish(1, 0);
  };

})();
return medical_nanopod_iso;
},
function(){
const teleport_pad_device_iso = (() => {
  // 転送ポータル装置  12fps・24コマ

  const S = 82;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#141628","#4c5872","#8898b2","#c4d2e8","#f4f8ff","#1a2844","#1686d8","#5ce0ff","#e0fcff"];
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
    const beamAmt = Math.sin(ph) * 0.5 + 0.5;
    const beamH = 12 + beamAmt * 26;
    clear();
    ox0 = 41;
    oy0 = 51;

    // Stepped circular silver emitter platform
    curPart = 1;
    cyl(2, 0, 0, -16, -11.5, 20.5, 19.0, (cap, hx, hy, hz, nx, ny, nz) => cap ? 4 : lit(nx, ny, nz) > 0.2 ? 3 : 2);
    cyl(2, 0, 0, -11.5, -7.8, 16.0, 14.8, (cap, hx, hy, hz, nx, ny, nz) => {
      if (cap) {
        const d = Math.hypot(hx, hy);
        if (d < 9.0) return d < 4.5 ? 9 : d < 7.2 ? 8 : 6;
        return d > 12.2 ? 5 : 4;
      }
      return lit(nx, ny, nz) > 0.2 ? 4 : 2;
    });

    // 3 curving silver-and-cyan emitter pylons arching upward around rim (120 deg apart!)
    for (let k = 0; k < 3; k++) {
      const a = k * (Math.PI * 2 / 3) + Math.PI * 0.92;
      curPart = 2 + k;
      for (let s = 0; s <= 18; s++) {
        const f = s / 18;
        const r = 16.2 + Math.sin(f * Math.PI) * 3.8 - f * 5.2;
        const z = -9 + f * 30.0;
        const c = (s % 4 === 2) ? 8 : f > 0.8 ? 5 : 4;
        dot3(Math.cos(a) * r, Math.sin(a) * r, z, c, 1.8 - f * 0.45);
      }
      dot3(Math.cos(a) * 11.0, Math.sin(a) * 11.0, 21.5, 9, 1.3, 0);
    }

    // Rising swirling cyan-white teleportation energy beam column (no outline!)
    for (let z = -7; z <= -7 + beamH; z++) {
      const f = (z + 7) / Math.max(1, beamH);
      const r = 7.4 * (1 - f * 0.22);
      for (let a = 0; a < 24; a++) {
        const ang = (a / 24) * Math.PI * 2;
        const sw = Math.sin(ang * 2 + z * 0.35 - ph * 2);
        if (sw < -0.15 && ((a + z) & 1)) continue;
        dot3(Math.cos(ang) * r, Math.sin(ang) * r, z, sw > 0.6 ? 9 : f > 0.5 ? 8 : 7, 0.3, 0);
      }
    }
    return finish(1, 0);
  };

})();
return teleport_pad_device_iso;
},
function(){
const gravity_stabilizer_iso = (() => {
  // 人工重力発生機  12fps・36コマ

  const S = 82;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#141020","#202234","#444862","#8a5610","#d09820","#face3e","#fff49e","#1656c6","#36b2ff","#92e8ff","#e8fcff"];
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


  function rotVec(v, ax, ay, az, ang) {
    const c = Math.cos(ang), s = Math.sin(ang), t = 1 - c;
    const [x, y, z] = v;
    return [
      (t * ax * ax + c) * x + (t * ax * ay - s * az) * y + (t * ax * az + s * ay) * z,
      (t * ax * ay + s * az) * x + (t * ay * ay + c) * y + (t * ay * az - s * ax) * z,
      (t * ax * az - s * ay) * x + (t * ay * az + s * ax) * y + (t * az * az + c) * z
    ];
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pulse = Math.sin(ph * 3) * 0.5 + 0.5;
    clear();
    ox0 = 41;
    oy0 = 41;

    // Central strongly pulsing vivid blue-cyan floating gravity core sphere (NO pedestal!)
    curPart = 1;
    const cr = 8.4 + pulse * 1.4;
    ellip(0, 0, 0, cr, cr, cr, (hx, hy, hz, nx, ny, nz) => {
      const d = Math.hypot(hx - 1.5, hy - 1.5, hz - 2.5);
      if (d < 3.4 + pulse * 0.8) return 11;
      if (d < 5.6 + pulse * 0.6) return 10;
      const l = lit(nx, ny, nz);
      return l > 0.1 ? 9 : 8;
    }, 0, 1);

    // 3 concentric obsidian-and-gold gyroscopic gimbal rings spinning on separate axes!
    const rings = [
      { R: 22.0, tr: 2.3, ax: [1, 0, 0], ay: [0, 1, 0], ang: ph, axis: [0.4, 0.9, 0.1] },
      { R: 17.5, tr: 2.1, ax: [0, 1, 0], ay: [0, 0, 1], ang: -ph * 2, axis: [0.9, -0.3, 0.2] },
      { R: 13.0, tr: 1.9, ax: [1, 0, 0], ay: [0, 0, 1], ang: ph * 3, axis: [0.2, 0.5, 0.8] }
    ];
    for (let i = 0; i < 3; i++) {
      const rg = rings[i];
      const len = Math.hypot(...rg.axis);
      const nx0 = rg.axis[0] / len, ny0 = rg.axis[1] / len, nz0 = rg.axis[2] / len;
      const u = rotVec(rg.ax, nx0, ny0, nz0, rg.ang);
      const v = rotVec(rg.ay, nx0, ny0, nz0, rg.ang);
      ring3(0, 0, 0, u[0], u[1], u[2], v[0], v[1], v[2], rg.R, rg.tr, (a, k, px, py, pz, rx, ry, rz) => {
        const l = lit(rx, ry, rz);
        // Alternating gold & obsidian precision segments
        const gold = (k % 12) < 5;
        if (gold) return l > 0.45 ? 7 : l > 0.05 ? 6 : l > -0.3 ? 5 : 4;
        return l > 0.2 ? 3 : 2;
      }, 1, 2 + i);
    }
    return finish(1, 0);
  };

})();
return gravity_stabilizer_iso;
},
function(){
const neural_link_chair_iso = (() => {
  // 電脳接続チェア  12fps・24コマ

  const S = 82;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#121220","#222634","#40485c","#68728a","#7a88a2","#bac6de","#f0f6ff","#1676c6","#58e0ff","#e0fcff","#1a202e"];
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
    const sigPos = (t * 1.8) % 24;
    clear();
    ox0 = 40;
    oy0 = 49;

    // Dark metal swivel pedestal base
    curPart = 2;
    cyl(2, -1, 0, -14, -10.5, 11.5, 10.5, (cap) => cap ? 4 : 11);
    cyl(2, -1, 0, -10.5, -5.0, 4.2, 4.2, () => 11);

    // Curved rear fiber-optic neural cables pulsing cyan signals upward!
    curPart = 3;
    for (const cyOff of [-3.5, 0, 3.5]) {
      for (let s = 0; s <= 24; s++) {
        const f = s / 24;
        const cx = -13.5 - Math.sin(f * Math.PI) * 5.0 + f * 6.0;
        const cz = -9 + f * 32.0;
        const litSig = Math.abs(s - sigPos) < 2.2;
        dot3(cx, cyOff, cz, litSig ? 10 : Math.abs(s - sigPos) < 4 ? 9 : 8, 0.9, 1);
      }
    }

    // Sleek dark-gray reclining cyber chair (NO person!)
    curPart = 1;
    // Reclined seat cushion & footrest
    poly([
      [1, 0, 0, 12.5, 0], [-1, 0, 0, 9.5, 1],
      [0, 1, 0, 8.2, 2], [0, -1, 0, 8.2, 3],
      [0, 0, 1, -0.5, 4], [0, 0, -1, 5.0, 5]
    ], [-10, -8.5, -5.5, 13, 8.5, 0], (f, hx, hy) => f === 4 ? (Math.abs(hy) < 5 ? 4 : 3) : f === 2 ? 3 : 2);
    // Angled footrest descending toward +x
    poly([
      [0.85, 0, 0.52, 14.5, 0], [-0.85, 0, -0.52, -7.2, 1],
      [0, 1, 0, 7.6, 2], [0, -1, 0, 7.6, 3],
      [0, 0, 1, -1.8, 4], [0, 0, -1, 11.2, 5]
    ], [7, -8, -11.5, 18, 8, -1.5], (f) => f === 4 ? 4 : f === 2 ? 3 : 2);
    // Tall angled cushioned backrest
    poly([
      [0.9, 0, -0.42, -5.8, 0], [-0.9, 0, 0.42, 13.8, 1],
      [0, 1, 0, 8.4, 2], [0, -1, 0, 8.4, 3],
      [0, 0, 1, 16.5, 4], [0, 0, -1, 1.5, 5]
    ], [-15, -8.5, -2, -3, 8.5, 17], (f, hx, hy, hz) => f === 0 ? (hz > 11 ? 4 : 3) : f === 4 ? 4 : f === 2 ? 3 : 2);
    // Twin armrests
    box(-7.5, 8.2, -1.0, 7.5, 11.0, 2.5, [4, 3, 2]);
    box(-7.5, -11.0, -1.0, 7.5, -8.2, 2.5, [4, 3, 2]);

    // Overhead curved silver boom arm lowering glowing cyan neural visor!
    curPart = 4;
    line3(-12.5, 0, 15.5, -12.5, 0, 27.5, 6, 1.6);
    line3(-12.5, 0, 27.5, 1.5, 0, 25.0, 7, 1.5);
    line3(1.5, 0, 25.0, 2.2, 0, 16.5, 6, 1.3);
    // Glowing curved neural visor lens above headrest
    box(-1.5, -6.2, 12.0, 3.8, 6.2, 16.8, (f, hx, hy, hz) => {
      if (f === 0 || f === 1) return pulse > 0.45 && Math.abs(hz - 14.2) < 1.2 ? 10 : 9;
      return 7;
    });
    return finish(1, 0);
  };

})();
return neural_link_chair_iso;
},
function(){
const orbital_relay_beacon_iso = (() => {
  // 宇宙通信ビーコン  12fps・36コマ

  const S = 82;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#181426","#98a6be","#d6e0ee","#f8faff","#9c3e10","#e26618","#ffa434","#1a2c58","#30569e","#629ae2","#a41626","#f2363e","#ffb8b2","#30b2f2","#92eaff"];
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
    const sway = Math.sin(ph) * 1.4;
    const bob = Math.cos(ph) * 1.0;
    const lampOn = (t % 12) < 6;
    clear();
    ox0 = 41 + sway;
    oy0 = 44 - bob;

    // Expanding soft cyan concentric radio waves off top red beacon (no outline!)
    for (let w = 0; w < 2; w++) {
      const u = ((t + w * 18) % N) / N;
      const wr = 5.0 + u * 18.0;
      for (let k = 0; k < 28; k++) {
        if (u > 0.65 && ((k + t) & 1)) continue;
        const a = (k / 28) * Math.PI * 2;
        dot3(Math.cos(a) * wr, Math.sin(a) * wr, 19.0 + u * 2.0, u < 0.45 ? 15 : 14, 0.3, 0);
      }
    }

    // 4 compact deep-navy solar wing paddles extending symmetrically around hub!
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (let i = 0; i < 4; i++) {
      const [dx, dy] = dirs[i];
      curPart = 2 + i;
      line3(dx * 5, dy * 5, -2, dx * 18, dy * 18, -2, 3, 0.9);
      const bx0 = dx === 0 ? -4.2 : dx > 0 ? 8.5 : -20.5;
      const bx1 = dx === 0 ? 4.2 : dx > 0 ? 20.5 : -8.5;
      const by0 = dy === 0 ? -4.2 : dy > 0 ? 8.5 : -20.5;
      const by1 = dy === 0 ? 4.2 : dy > 0 ? 20.5 : -8.5;
      box(bx0, by0, -3.0, bx1, by1, -1.0, (f, hx, hy) => {
        if (f === 0) return (Math.abs((hx + hy + 30) % 4) < 0.6) ? 10 : 9;
        return 8;
      });
    }

    // White & orange cross-mast antenna body!
    curPart = 1;
    cyl(2, 0, 0, -12, 17, 5.2, 5.2, (cap, hx, hy, hz, nx, ny, nz) => {
      if (hz > -5.5 && hz < 1.5) return lit(nx, ny, nz) > 0.2 ? 7 : lit(nx, ny, nz) > -0.15 ? 6 : 5;
      if (Math.abs(hz - 7) < 1.0) return 6;
      const l = lit(nx, ny, nz);
      return l > 0.35 ? 4 : l > -0.1 ? 3 : 2;
    });
    // Crossbar mini dish tips
    line3(-10, 0, 7, 10, 0, 7, 6, 1.1);
    line3(0, -10, 7, 0, 10, 7, 7, 1.1);
    cyl(2, 0, 0, -18, -12, 2.2, 5.2, () => 2);

    // Top blinking red beacon sphere
    curPart = 6;
    ellip(0, 0, 19.5, 4.4, 4.4, 4.4, (hx, hy, hz, nx, ny, nz) => {
      if (lampOn && hx + hy < 0 && hz > 20) return 13;
      return lampOn ? 12 : 11;
    });
    return finish(1, 0);
  };

})();
return orbital_relay_beacon_iso;
},
function(){
const lunar_habitat_dome_iso = (() => {
  // 月面居住ドーム  12fps・24コマ

  const S = 82;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#161626","#626c80","#929eb6","#c2cce0","#e8eef8","#ffffff","#182648","#2e5298","#6298e0","#d67626","#ffc24e","#fff2a8","#2a9c58","#62fc92"];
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
    const glow = (t % 16) < 8;
    const lampOn = (t % 12) < 6;
    clear();
    ox0 = 40;
    oy0 = 49;

    // Compact attached deep-navy solar wing extending rear-right (-y)
    curPart = 2;
    line3(3, -12, 0, 3, -22, 0, 3, 1.0);
    box(-7.5, -24.5, 0, 11.5, -14.5, 2.2, (f, hx, hy) => {
      if (f === 0) return (Math.abs((hx + 10) % 4) < 0.5 || Math.abs((hy + 25) % 3.5) < 0.45) ? 9 : (Math.abs(hx + 2) < 2.2 ? 9 : 8);
      return 7;
    });

    // Cylindrical silver-white front airlock entrance tunnel (+y broadside!)
    curPart = 3;
    cyl(1, 0, 2.5, 11.0, 22.0, 6.8, 6.8, (cap, hx, hy, hz, nx, ny, nz) => {
      if (cap) {
        if (Math.abs(hx) < 3.4 && hz > -2.5 && hz < 5.2) return 2; // recessed hatch door
        return 4;
      }
      if (hz < -3.0) return 2;
      const l = lit(nx, ny, nz);
      return l > 0.35 ? 5 : l > -0.1 ? 4 : 3;
    });
    // Blinking green status lamp above airlock doorway
    dot3(0, 22.6, 8.8, lampOn ? 14 : 13, 1.3, 0);

    // Lower circular base foundation skirt rim
    curPart = 4;
    cyl(2, 0, 0, -6.5, -2.5, 17.5, 17.2, (cap, hx, hy, hz, nx, ny, nz) => cap ? 4 : lit(nx, ny, nz) > 0.2 ? 3 : 2);

    // White polygonal hemisphere lunar habitat dome with silver-gray reinforcement ribs!
    curPart = 1;
    ellip(0, 0, -2.5, 16.5, 16.5, 16.5, (hx, hy, hz, nx, ny, nz) => {
      const a = Math.atan2(hy, hx);
      // Meridian silver-gray structural ribs
      if (Math.abs(Math.sin(a * 4)) > 0.965 && hz < 12.2) return 2;
      if (Math.abs(hz - 12.0) < 0.8) return 3;
      // Glowing warm amber circular portholes around dome waist!
      if (hz > 0.5 && hz < 6.5 && Math.hypot(hx, hy) > 10) {
        const mod = Math.abs(((a + Math.PI * 2) % (Math.PI / 2)) - Math.PI / 4);
        if (mod < 0.19 && Math.abs(hz - 3.5) < 2.2) {
          return Math.abs(hz - 3.5) < 1.1 ? (glow ? 12 : 11) : 10;
        }
      }
      const l = lit(nx, ny, nz);
      return l > 0.65 ? 6 : l > 0.2 ? 5 : l > -0.25 ? 4 : 3;
    }, 1, 1, { zMin: -2.8 });

    // Top dome cupola & tiny beacon mast
    curPart = 5;
    cyl(2, 0, 0, 12.8, 16.5, 5.2, 4.6, (cap) => cap ? 6 : 3);
    line3(-2, -1, 16.5, -2, -1, 21.5, 3, 0.7);
    dot3(-2, -1, 22.0, lampOn ? 14 : 11, 0.9, 0);
    return finish(1, 0);
  };

})();
return lunar_habitat_dome_iso;
},
function(){
const mars_greenhouse_hub_iso = (() => {
  // 火星植物ドーム拠点  12fps・24コマ

  const S = 82;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#1a1422","#8a482e","#ba6c48","#e09872","#8e9aae","#c6d0e0","#f4f8ff","#225834","#44b052","#8ef276","#d6489e","#ffa8e2","#1c263a","#ffe062"];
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
    const glowOn = (t % 16) < 8;
    const beaconOn = (t % 12) < 6;
    clear();
    ox0 = 41;
    oy0 = 49;

    // Warm orange-gray insulated base foundation platform
    curPart = 1;
    box(-19.5, -15.5, -11.5, 19.5, 15.5, -4.5, (f, hx, hy, hz) => {
      if (f === 0) return 4;
      if (f === 1) return Math.abs((hx + 20) % 9) < 0.8 ? 2 : hz < -9.5 ? 2 : 3;
      return 2;
    });

    // Two parallel translucent semi-cylindrical tunnel greenhouses flanking central hub!
    for (const ty of [-9.2, 9.2]) {
      curPart = ty < 0 ? 2 : 3;
      cyl(0, ty, -4.5, -16.5, 16.5, 6.4, 6.4, (cap, hx, hy, hz, nx, ny, nz) => {
        if (hz < -4.5) return 0;
        // Ribbed white tunnel arches every 6 units
        const rib = Math.abs((hx + 20) % 6.5) < 0.95;
        if (cap) {
          if (Math.hypot(hy - ty, hz + 4.5) > 5.1) return 6;
          return hz < -2.2 ? 9 : glowOn ? 12 : 11;
        }
        if (rib) return lit(nx, ny, nz) > 0 ? 7 : 5;
        // Inside: lush green plant beds bathed in pulsing pink grow lights!
        if (hz > -0.2) return glowOn ? 12 : 11;
        if (hz < -1.0) {
          const leaf = Math.sin(hx * 1.1 + hy) > 0;
          return leaf ? 10 : hz < -2.8 ? 8 : 9;
        }
        return 13;
      });
    }

    // Tall white-ribbed central communication hub tower peeking between twin greenhouses!
    curPart = 4;
    box(-7.5, -4.5, -4.5, 7.5, 4.5, 15.5, (f, hx, hy, hz) => {
      if (f === 0) return 7;
      if (f === 1) return hz > 8 && hz < 12 && Math.abs(hx) < 4.5 ? 13 : hz > 12 ? 7 : 6;
      return hz > 8 && hz < 12 && Math.abs(hy) < 2.8 ? 13 : 5;
    });
    line3(0, 0, 15.5, 0, 0, 23.0, 5, 0.85);
    dot3(0, 0, 23.8, beaconOn ? 14 : 6, 1.3, 0);
    return finish(1, 0);
  };

})();
return mars_greenhouse_hub_iso;
},
function(){
const orbital_dock_ring_iso = (() => {
  // 軌道ドックステーション  12fps・36コマ

  const S = 82;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#16162a","#525e76","#8a98b2","#c4d2e8","#f8faff","#202e4a","#228ae4","#6ce0ff","#e4fcff","#ffce6c"];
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
    const seq = Math.floor(t / 3) % 8;
    clear();
    ox0 = 41;
    oy0 = 41;

    // 4 radial silver docking arms stretching from central hub to rotating ring!
    for (let k = 0; k < 4; k++) {
      const a = rot + k * Math.PI * 0.5;
      curPart = 2 + k;
      line3(0, 0, 0, Math.cos(a) * 20.5, Math.sin(a) * 20.5, 0, k % 2 ? 4 : 3, 2.0);
    }

    // Huge tilted silver circular docking ring with 8 sequential cyan docking guide lamps!
    curPart = 1;
    ring3(0, 0, 0, 1, 0, 0, 0, 1, 0, 20.8, 3.8, (a) => {
      const ca = Math.cos(a), sa = Math.sin(a);
      const l = lit(ca, sa, 0.35);
      // 8 sequential glowing cyan guide bays rotating along rim
      const rel = ((a - rot + Math.PI * 4) % (Math.PI * 2));
      const bay = Math.floor((rel / (Math.PI * 2)) * 8);
      const bayPos = ((rel / (Math.PI * 2)) * 8) - bay;
      if (bayPos > 0.38 && bayPos < 0.62) {
        if (bay === seq) return 9;
        if (bay === (seq + 7) % 8) return 8;
        return 7;
      }
      return l > 0.45 ? 5 : l > 0.05 ? 4 : l > -0.35 ? 3 : 2;
    }, 1, 1);

    // Tall central vertical command tower with warm habitat portholes
    curPart = 6;
    cyl(2, 0, 0, -15.5, 16.5, 5.8, 5.2, (cap, hx, hy, hz, nx, ny, nz) => {
      if (cap) return Math.hypot(hx, hy) > 3.5 ? 5 : 4;
      if (Math.abs(hz - 8) < 1.2 || Math.abs(hz + 8) < 1.2) return 2;
      if (Math.abs(hz - 3) < 1.6 && ((Math.floor(Math.atan2(hy, hx) * 4)) & 1)) return 10;
      const l = lit(nx, ny, nz);
      return l > 0.4 ? 5 : l > 0 ? 4 : l > -0.35 ? 3 : 2;
    });
    // Wide saucer command cap
    cyl(2, 0, 0, 10.0, 13.5, 8.6, 7.6, (cap, hx, hy, hz, nx, ny, nz) => cap ? 5 : lit(nx, ny, nz) > 0 ? 4 : 2);
    line3(0, 0, 16.5, 0, 0, 22.0, 4, 0.7);
    dot3(0, 0, 22.6, 9, 1.0, 0);
    return finish(1, 0);
  };

})();
return orbital_dock_ring_iso;
},
function(){
const neon_cyber_kiosk_iso = (() => {
  // ネオン電脳売店  12fps・24コマ

  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const PAL_HEX = ["","#100e1c","#1c203a","#30385e","#525e8e","#8a98c6","#ce2686","#ff66c6","#ffe0f6","#168ad4","#58e2ff","#e0fcff","#16182a"];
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
    const flicker = (t === 7 || t === 19) ? 0 : 1;
    const bandShift = (t * 2) % 16;
    clear();
    ox0 = 40;
    oy0 = 46;

    // Main narrow dark-navy cyberpunk booth tower
    curPart = 1;
    box(-13.5, -10.5, -18, 13.5, 10.5, 14.5, (f, hx, hy, hz) => {
      if (f === 0) return 4;
      if (f === 1) {
        // Recessed glowing blue kiosk monitor bays (3 tiled screens, NO text/person!)
        if (hx > -10.5 && hx < 10.5 && hz > -6.5 && hz < 4.5) {
          const sx = hx + 10.5;
          const m = Math.floor(sx / 7);
          const lx = sx - m * 7;
          if (lx > 0.9 && lx < 6.1 && hz > -5.2 && hz < 3.4) {
            const dist = Math.abs((hz + 5.2) - ((bandShift + m * 4) % 9));
            return dist <= 1.2 ? 11 : dist <= 2.4 ? 10 : 9;
          }
          return 12;
        }
        // Lower corrugated metal seams + twin cyan vending strips
        if (hz < -8.5 && (Math.abs(hx + 10) < 1.1 || Math.abs(hx - 10) < 1.1)) {
          return ((Math.floor(hz + t + 30) % 6) < 3) ? 10 : 9;
        }
        if (hz < -8.5 && Math.abs((hx + 14) % 5) < 0.7) return 2;
        return hz < -15 ? 2 : 3;
      }
      // Side dark metal wall (+x) with neon strip
      if (hz > -5 && hz < 3 && Math.abs(hy) < 1.5) return flicker ? 8 : 6;
      return hz < -15 ? 2 : 3;
    });

    // Protruding metal serving counter shelf
    curPart = 2;
    box(-14.5, 10.0, -8.5, 14.5, 15.2, -5.8, [5, 3, 2]);

    // Prominent projecting double-layered pink & cyan glowing neon awning canopy!
    curPart = 3;
    box(-16.0, 9.5, 6.2, 16.0, 17.5, 12.2, (f, hx, hy, hz) => {
      if (f === 0) return 4;
      if (f === 1) {
        if (hz > 9.4 && hz < 11.2) return flicker && ((Math.floor(hx + t + 30) % 8) < 4) ? 8 : 7;
        if (hz > 6.8 && hz < 8.4) return ((Math.floor(hx - t + 30) % 9) < 4) ? 11 : 10;
        return 2;
      }
      return hz > 9.4 && hz < 11.2 ? 6 : 9;
    });

    // Rooftop AC unit & mini antenna stub
    curPart = 4;
    box(-9.0, -6.0, 14.5, 2.5, 3.5, 19.5, [5, 3, 2]);
    line3(8.5, -5.0, 14.5, 8.5, -5.0, 23.0, 5, 0.7);
    dot3(8.5, -5.0, 23.8, flicker ? 8 : 6, 1.1, 0);
    return finish(1, 0);
  };

})();
return neon_cyber_kiosk_iso;
}
]);
