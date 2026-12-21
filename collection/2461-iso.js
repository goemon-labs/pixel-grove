window.pixelBatch("2461-iso",[
function(){
const demonlord_iso = (() => {
  // 魔王　12fps・48コマ
  const _S = 82, _N = 48, _NN = _S * _S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = new Uint32Array(img.data.buffer);
  const _PAL = new Uint32Array([0x0,0xff220f1a,0xfffdfeff,0xff332026,0xff52343d,0xff7a545f,0xffad808d,0xff2b147d,0xff391cbf,0xff523ef0,0xff808aff,0xff1e9ad9,0xff5edcff,0xffe6308f,0xffff99d6,0xffe8c8d9,0xffba94a8]);
  const K=1,W=2,B=3,D=4,M=5,A=6,R=7,E=8,C=9,P=10,G=11,Y=12,U=13,L=14,F=15,f=16;
  const zBuf = new Float32Array(_NN);
  const cBuf = new Uint8Array(_NN);
  const pBuf = new Uint8Array(_NN);
  const fBuf = new Uint8Array(_NN);
  const oBuf = new Uint8Array(_NN);
  const _INF = -1e9;
  const _GLOW = 0;
  const _CZ = 2.6;

  let _cx = 42, _cy = 47, _sc = 1.15;
  let Xf, Xr, Xu, Yf, Yr, Yu, Zf, Zr, Zu;
  // Light from upper-left-front in screen space (x right, y up, z toward camera)
  const _Llen = Math.hypot(-0.52, 0.62, 0.59);
  const Lx = -0.52 / _Llen, Ly = 0.62 / _Llen, Lz = 0.59 / _Llen;

  function setCam(yawD, pitchD, sc, ox, oy) {
    const ya = yawD * Math.PI / 180, pi = pitchD * Math.PI / 180;
    const sy = Math.sin(ya), cy = Math.cos(ya), sp = Math.sin(pi), cp = Math.cos(pi);
    Xf = sy; Xr = -cy; Xu = 0;
    Yf = -cy * sp; Yr = -sy * sp; Yu = cp;
    Zf = cy * cp; Zr = sy * cp; Zu = sp;
    if (sc !== undefined) _sc = sc;
    if (ox !== undefined) _cx = ox;
    if (oy !== undefined) _cy = oy;
  }
  setCam(35, 27, 1.15, 42, 47);

  function proj(f, r, u) {
    return [_cx + (f * Xf + r * Xr + u * Xu) * _sc, _cy - (f * Yf + r * Yr + u * Yu) * _sc, f * Zf + r * Zr + u * Zu];
  }
  function shade4(nl, d, m, l, h) {
    return nl > 0.78 ? h : nl > 0.40 ? l : nl > 0.06 ? m : d;
  }
  function shade3(nl, d, m, l) {
    return nl > 0.52 ? l : nl > 0.12 ? m : d;
  }
  function pick(rm, nl, a, b, c, d) {
    if (typeof rm === "function") return rm(nl, a, b, c, d);
    if (typeof rm === "number") return rm;
    const n = rm.length;
    if (n === 1) return rm[0];
    if (n === 2) return nl > 0.32 ? rm[1] : rm[0];
    if (n === 3) return nl > 0.52 ? rm[2] : nl > 0.12 ? rm[1] : rm[0];
    return nl > 0.78 ? rm[3] : nl > 0.40 ? rm[2] : nl > 0.06 ? rm[1] : rm[0];
  }
  function putZ(i, z, col, pid, fl) {
    if (!col || z <= zBuf[i]) return;
    zBuf[i] = z; cBuf[i] = col; pBuf[i] = pid; fBuf[i] = fl;
  }
  function putPix(sx, sy, z, col, pid, fl) {
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 1 || iy < 1 || ix >= _S - 1 || iy >= _S - 1) return;
    putZ(iy * _S + ix, z, col, pid, fl);
  }
  function makeRot(ry, rp, rr) {
    const cy = Math.cos(ry || 0), sy = Math.sin(ry || 0);
    const cp = Math.cos(rp || 0), sp = Math.sin(rp || 0);
    const cr = Math.cos(rr || 0), sr = Math.sin(rr || 0);
    // R = Rz(ry) * Ry(rp) * Rx(rr)
    return [
      cy * cp, cy * sp * sr - sy * cr, cy * sp * cr + sy * sr,
      sy * cp, sy * sp * sr + cy * cr, sy * sp * cr - cy * sr,
      -sp, cp * sr, cp * cr
    ];
  }
  function ell(cf, cr, cu, rf, rr, ru, rm, pid, fl = 0, ry = 0, rp = 0, rl = 0) {
    const hasR = ry || rp || rl;
    let m0 = 1, m1 = 0, m2 = 0, m3 = 0, m4 = 1, m5 = 0, m6 = 0, m7 = 0, m8 = 1;
    if (hasR) { const M = makeRot(ry, rp, rl); m0 = M[0]; m1 = M[1]; m2 = M[2]; m3 = M[3]; m4 = M[4]; m5 = M[5]; m6 = M[6]; m7 = M[7]; m8 = M[8]; }
    const cx0 = _cx + (cf * Xf + cr * Xr + cu * Xu) * _sc;
    const cy0 = _cy - (cf * Yf + cr * Yr + cu * Yu) * _sc;
    const cz0 = cf * Zf + cr * Zr + cu * Zu;
    const Rmax = Math.max(rf, rr, ru) * _sc + 1.5;
    const x0 = Math.max(1, Math.floor(cx0 - Rmax)), x1 = Math.min(_S - 2, Math.ceil(cx0 + Rmax));
    const y0 = Math.max(1, Math.floor(cy0 - Rmax)), y1 = Math.min(_S - 2, Math.ceil(cy0 + Rmax));
    const irf = 1 / rf, irr = 1 / rr, iru = 1 / ru;
    // Ray dir in local coords
    const df = Zf, dr = Zr, du = Zu;
    const ldf = (m0 * df + m3 * dr + m6 * du) * irf;
    const ldr = (m1 * df + m4 * dr + m7 * du) * irr;
    const ldu = (m2 * df + m5 * dr + m8 * du) * iru;
    const aq = ldf * ldf + ldr * ldr + ldu * ldu;
    const isc = 1 / _sc;
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf;
        const qr = sxv * Xr + syv * Yr;
        const qu = sxv * Xu + syv * Yu;
        const lqf = (m0 * qf + m3 * qr + m6 * qu) * irf;
        const lqr = (m1 * qf + m4 * qr + m7 * qu) * irr;
        const lqu = (m2 * qf + m5 * qr + m8 * qu) * iru;
        const bq = lqf * ldf + lqr * ldr + lqu * ldu;
        const cq = lqf * lqf + lqr * lqr + lqu * lqu - 1;
        const disc = bq * bq - aq * cq;
        if (disc < 0) continue;
        const t = (-bq + Math.sqrt(disc)) / aq;
        const z = cz0 + t;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const hf = lqf + ldf * t, hr = lqr + ldr * t, hu = lqu + ldu * t;
        const nlf = hf * irf, nlr = hr * irr, nlu = hu * iru;
        const wf = m0 * nlf + m1 * nlr + m2 * nlu;
        const wr = m3 * nlf + m4 * nlr + m5 * nlu;
        const wu = m6 * nlf + m7 * nlr + m8 * nlu;
        const invN = 1 / Math.hypot(wf, wr, wu);
        const nx = (wf * Xf + wr * Xr + wu * Xu) * invN;
        const ny = (wf * Yf + wr * Yr + wu * Yu) * invN;
        const nz = (wf * Zf + wr * Zr + wu * Zu) * invN;
        const nl = nx * Lx + ny * Ly + nz * Lz;
        const col = pick(rm, nl, hf, hr, hu, z);
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  function box(cf, cr, cu, hf, hr, hu, rm, pid, fl = 0, ry = 0, rp = 0, rl = 0) {
    const M = makeRot(ry, rp, rl);
    const m0 = M[0], m1 = M[1], m2 = M[2], m3 = M[3], m4 = M[4], m5 = M[5], m6 = M[6], m7 = M[7], m8 = M[8];
    const cx0 = _cx + (cf * Xf + cr * Xr + cu * Xu) * _sc;
    const cy0 = _cy - (cf * Yf + cr * Yr + cu * Yu) * _sc;
    const cz0 = cf * Zf + cr * Zr + cu * Zu;
    const Rmax = Math.hypot(hf, hr, hu) * _sc + 1.5;
    const x0 = Math.max(1, Math.floor(cx0 - Rmax)), x1 = Math.min(_S - 2, Math.ceil(cx0 + Rmax));
    const y0 = Math.max(1, Math.floor(cy0 - Rmax)), y1 = Math.min(_S - 2, Math.ceil(cy0 + Rmax));
    const df = Zf, dr = Zr, du = Zu;
    const ldf = m0 * df + m3 * dr + m6 * du;
    const ldr = m1 * df + m4 * dr + m7 * du;
    const ldu = m2 * df + m5 * dr + m8 * du;
    const isc = 1 / _sc;
    const he = [hf, hr, hu], ld = [ldf, ldr, ldu];
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf, qr = sxv * Xr + syv * Yr, qu = sxv * Xu + syv * Yu;
        const lq = [m0 * qf + m3 * qr + m6 * qu, m1 * qf + m4 * qr + m7 * qu, m2 * qf + m5 * qr + m8 * qu];
        let tMin = -1e9, tMax = 1e9, hitAx = 0, hitSg = 1;
        for (let k = 0; k < 3; k++) {
          const d = ld[k], q = lq[k], h = he[k];
          if (Math.abs(d) < 1e-6) {
            if (q < -h || q > h) { tMin = 1e9; break; }
          } else {
            let t1 = (-h - q) / d, t2 = (h - q) / d, sg = -1;
            if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; sg = 1; }
            if (t1 > tMin) { tMin = t1; hitAx = k; hitSg = sg; }
            if (t2 < tMax) tMax = t2;
            if (tMin > tMax) break;
          }
        }
        if (tMin > tMax) continue;
        // Front face is tMax (ray runs along +camZ toward viewer!)
        // Wait: tMin is far exit, tMax is near hit! Re-find near face:
        const z = cz0 + tMax;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const pf = lq[0] + ld[0] * tMax, pr = lq[1] + ld[1] * tMax, pu = lq[2] + ld[2] * tMax;
        let ax = 0, sg = 1, best = 1e9;
        const df0 = Math.abs(Math.abs(pf) - hf), dr0 = Math.abs(Math.abs(pr) - hr), du0 = Math.abs(Math.abs(pu) - hu);
        if (df0 <= dr0 && df0 <= du0) { ax = 0; sg = pf >= 0 ? 1 : -1; best = df0; }
        else if (dr0 <= du0) { ax = 1; sg = pr >= 0 ? 1 : -1; best = dr0; }
        else { ax = 2; sg = pu >= 0 ? 1 : -1; best = du0; }
        const nlf = ax === 0 ? sg : 0, nlr = ax === 1 ? sg : 0, nlu = ax === 2 ? sg : 0;
        const wf = m0 * nlf + m1 * nlr + m2 * nlu;
        const wr = m3 * nlf + m4 * nlr + m5 * nlu;
        const wu = m6 * nlf + m7 * nlr + m8 * nlu;
        const nl = (wf * Xf + wr * Xr + wu * Xu) * Lx + (wf * Yf + wr * Yr + wu * Yu) * Ly + (wf * Zf + wr * Zr + wu * Zu) * Lz;
        const fid = ax === 0 ? sg : ax === 1 ? 2 * sg : 3 * sg;
        const col = pick(rm, nl, fid, pf / Math.max(0.01, hf), pr / Math.max(0.01, hr), pu / Math.max(0.01, hu));
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  // Exact ray-frustum (tapered cylinder/cone) from A to B with radii r1, r2
  function cyl(f1, r1, u1, f2, r2, u2, rad1, rad2, rm, pid, fl = 0, cap1 = 1, cap2 = 1) {
    const af = f2 - f1, ar = r2 - r1, au = u2 - u1;
    const len = Math.hypot(af, ar, au);
    if (len < 1e-4) { ell(f1, r1, u1, rad1, rad1, rad1, rm, pid, fl); return; }
    const tf = af / len, tr = ar / len, tu = au / len;
    // Build orthonormal tangent frame (ef,er,eu) & (bf,br,bu)
    let uf = 0, ur = 0, uu = 1;
    if (Math.abs(tu) > 0.9) { uf = 1; ur = 0; uu = 0; }
    let ef = ur * tu - uu * tr, er = uu * tf - uf * tu, eu = uf * tr - ur * tf;
    const el = Math.hypot(ef, er, eu); ef /= el; er /= el; eu /= el;
    const bf = tr * eu - tu * er, br = tu * ef - tf * eu, bu = tf * er - tr * ef;
    const p1 = proj(f1, r1, u1), p2 = proj(f2, r2, u2);
    const pad = Math.max(rad1, rad2) * _sc + 2;
    const x0 = Math.max(1, Math.floor(Math.min(p1[0], p2[0]) - pad)), x1 = Math.min(_S - 2, Math.ceil(Math.max(p1[0], p2[0]) + pad));
    const y0 = Math.max(1, Math.floor(Math.min(p1[1], p2[1]) - pad)), y1 = Math.min(_S - 2, Math.ceil(Math.max(p1[1], p2[1]) + pad));
    const cf = (f1 + f2) * 0.5, cr = (r1 + r2) * 0.5, cu = (u1 + u2) * 0.5;
    const cx0 = _cx + (cf * Xf + cr * Xr + cu * Xu) * _sc;
    const cy0 = _cy - (cf * Yf + cr * Yr + cu * Yu) * _sc;
    const cz0 = cf * Zf + cr * Zr + cu * Zu;
    const hlen = len * 0.5, drad = (rad2 - rad1) / len, rmid = (rad1 + rad2) * 0.5;
    const isc = 1 / _sc;
    const dt = Zf * tf + Zr * tr + Zu * tu;
    const de = Zf * ef + Zr * er + Zu * eu;
    const db = Zf * bf + Zr * br + Zu * bu;
    const aq = de * de + db * db - drad * drad * dt * dt;
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf, qr = sxv * Xr + syv * Yr, qu = sxv * Xu + syv * Yu;
        const qt = qf * tf + qr * tr + qu * tu;
        const qe = qf * ef + qr * er + qu * eu;
        const qb = qf * bf + qr * br + qu * bu;
        let bestT = -1e9, hit = 0, nhf = 0, nhr = 0, nhu = 0, huFrac = 0, ang = 0;
        // Side cone/cylinder hit (largest valid t = closest to viewer)
        const r0q = rmid + drad * qt;
        const bq = qe * de + qb * db - r0q * drad * dt;
        const cq = qe * qe + qb * qb - r0q * r0q;
        if (Math.abs(aq) > 1e-6) {
          const disc = bq * bq - aq * cq;
          if (disc >= 0) {
            const sd = Math.sqrt(disc);
            for (let k = 0; k < 2; k++) {
              const tt = (-bq + (k === 0 ? sd : -sd)) / aq;
              const s = qt + dt * tt;
              if (s >= -hlen && s <= hlen && tt > bestT) {
                bestT = tt; hit = 1;
                const pe = qe + de * tt, pb = qb + db * tt;
                const pl = Math.hypot(pe, pb) || 1;
                const ne = pe / pl, nb = pb / pl, nt = -drad;
                const nl0 = Math.hypot(1, drad);
                nhf = (ne * ef + nb * bf + nt * tf) / nl0;
                nhr = (ne * er + nb * br + nt * tr) / nl0;
                nhu = (ne * eu + nb * bu + nt * tu) / nl0;
                huFrac = (s + hlen) / len;
                ang = Math.atan2(pb, pe);
                break;
              }
            }
          }
        }
        // End caps
        if (Math.abs(dt) > 1e-6) {
          if (cap1) {
            const tc = (-hlen - qt) / dt;
            if (tc > bestT) {
              const pe = qe + de * tc, pb = qb + db * tc;
              if (pe * pe + pb * pb <= rad1 * rad1) {
                bestT = tc; hit = 2; nhf = -tf; nhr = -tr; nhu = -tu; huFrac = 0; ang = Math.atan2(pb, pe);
              }
            }
          }
          if (cap2) {
            const tc = (hlen - qt) / dt;
            if (tc > bestT) {
              const pe = qe + de * tc, pb = qb + db * tc;
              if (pe * pe + pb * pb <= rad2 * rad2) {
                bestT = tc; hit = 3; nhf = tf; nhr = tr; nhu = tu; huFrac = 1; ang = Math.atan2(pb, pe);
              }
            }
          }
        }
        if (!hit) continue;
        const z = cz0 + bestT;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const nl = (nhf * Xf + nhr * Xr + nhu * Xu) * Lx + (nhf * Yf + nhr * Yr + nhu * Yu) * Ly + (nhf * Zf + nhr * Zr + nhu * Zu) * Lz;
        const col = pick(rm, nl, huFrac, hit, ang, z);
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  function cap(f1, r1, u1, f2, r2, u2, rad1, rad2, rm, pid, fl = 0) {
    cyl(f1, r1, u1, f2, r2, u2, rad1, rad2, rm, pid, fl, 0, 0);
    ell(f1, r1, u1, rad1, rad1, rad1, rm, pid, fl);
    if (f1 !== f2 || r1 !== r2 || u1 !== u2 || rad1 !== rad2) {
      ell(f2, r2, u2, rad2, rad2, rad2, rm, pid, fl);
    }
  }
  function tube(pts, rA, rB, rm, pid, fl = 0) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[i + 1];
      const r1 = rA + (rB - rA) * (i / n);
      const r2 = rA + (rB - rA) * ((i + 1) / n);
      cap(a[0], a[1], a[2], b[0], b[1], b[2], r1, r2, rm, pid, fl);
    }
  }
  // 3D thick polygon slab (wings, capes, scarves, horns, bangs, collars, ears)
  function plate(pts, halfT, rm, pid, fl = 0) {
    const n = pts.length;
    if (n < 3) return;
    const p0 = pts[0], p1 = pts[1], p2 = pts[2];
    let ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
    let ax = p2[0] - p0[0], ay = p2[1] - p0[1], az = p2[2] - p0[2];
    let nf = uy * az - uz * ay, nr = uz * ax - ux * az, nu = ux * ay - uy * ax;
    const nl0 = Math.hypot(nf, nr, nu) || 1; nf /= nl0; nr /= nl0; nu /= nl0;
    // Flip normal to face viewer
    const ndz = nf * Zf + nr * Zr + nu * Zu;
    if (ndz < 0) { nf = -nf; nr = -nr; nu = -nu; }
    const vf = nr * uz - nu * uy, vr = nu * ux - nf * uz, vu = nf * uy - nr * ux;
    // Project 2D bounds + store polygon 2D coords
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    let minU = 1e9, maxU = -1e9, minV = 1e9, maxV = -1e9;
    const pu2 = new Float32Array(n), pv2 = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const sp = proj(p[0], p[1], p[2]);
      if (sp[0] < minX) minX = sp[0]; if (sp[0] > maxX) maxX = sp[0];
      if (sp[1] < minY) minY = sp[1]; if (sp[1] > maxY) maxY = sp[1];
      const dx = p[0] - p0[0], dy = p[1] - p0[1], dz = p[2] - p0[2];
      const u = dx * ux + dy * uy + dz * uz;
      const v = dx * vf + dy * vr + dz * vu;
      pu2[i] = u; pv2[i] = v;
      if (u < minU) minU = u; if (u > maxU) maxU = u;
      if (v < minV) minV = v; if (v > maxV) maxV = v;
    }
    const pad = Math.max(1, halfT * _sc + 1);
    const x0 = Math.max(1, Math.floor(minX - pad)), x1 = Math.min(_S - 2, Math.ceil(maxX + pad));
    const y0 = Math.max(1, Math.floor(minY - pad)), y1 = Math.min(_S - 2, Math.ceil(maxY + pad));
    const cx0 = _cx + (p0[0] * Xf + p0[1] * Xr + p0[2] * Xu) * _sc;
    const cy0 = _cy - (p0[0] * Yf + p0[1] * Yr + p0[2] * Yu) * _sc;
    const cz0 = p0[0] * Zf + p0[1] * Zr + p0[2] * Zu;
    const denom = nf * Zf + nr * Zr + nu * Zu;
    if (Math.abs(denom) < 0.08) return;
    const nlBase = (nf * Xf + nr * Xr + nu * Xu) * Lx + (nf * Yf + nr * Yr + nu * Yu) * Ly + denom * Lz;
    const isc = 1 / _sc;
    const wu = Math.max(1, maxU - minU), wv = Math.max(1, maxV - minV);
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf, qr = sxv * Xr + syv * Yr, qu = sxv * Xu + syv * Yu;
        const t = (halfT - (qf * nf + qr * nr + qu * nu)) / denom;
        const z = cz0 + t;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const hf = qf + Zf * t, hr = qr + Zr * t, hu = qu + Zu * t;
        const u = hf * ux + hr * uy + hu * uz;
        const v = hf * vf + hr * vr + hu * vu;
        let inside = false;
        for (let a = 0, b = n - 1; a < n; b = a++) {
          const va = pv2[a], vb = pv2[b];
          if ((va > v) !== (vb > v) && u < (pu2[b] - pu2[a]) * (v - va) / (vb - va) + pu2[a]) inside = !inside;
        }
        if (!inside) continue;
        const col = pick(rm, nlBase, (u - minU) / wu, (v - minV) / wv, hf, hu);
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  function ring(cf, cr, cu, R, rTube, af, ar, au, rm, pid, fl = 0, steps = 28, skipFn = null, wobFn = null) {
    const al = Math.hypot(af, ar, au) || 1;
    const nf = af / al, nr = ar / al, nu = au / al;
    let tf = 0, tr = 0, tu = 1;
    if (Math.abs(nu) > 0.9) { tf = 1; tr = 0; tu = 0; }
    let ef = tr * nu - tu * nr, er = tu * nf - tf * nu, eu = tf * nr - tr * nf;
    const el = Math.hypot(ef, er, eu); ef /= el; er /= el; eu /= el;
    const bf = nr * eu - nu * er, br = nu * ef - nf * eu, bu = nf * er - nr * ef;
    for (let i = 0; i < steps; i++) {
      if (skipFn && skipFn(i, steps)) continue;
      const a = i * Math.PI * 2 / steps;
      const j = wobFn ? wobFn(a, i) : 0;
      const rr = R + j;
      const ca = Math.cos(a) * rr, sa = Math.sin(a) * rr;
      ell(cf + ef * ca + bf * sa, cr + er * ca + br * sa, cu + eu * ca + bu * sa, rTube, rTube, rTube, rm, pid, fl);
    }
  }
  // Projected pixel stamp on an existing part (or free-floating sparkle)
  function dot3(f, r, u, col, pid = 0, fl = 4, zBias = 0.6, rad = 0) {
    const p = proj(f, r, u);
    const ix = Math.round(p[0]), iy = Math.round(p[1]), zz = p[2] + zBias;
    for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) {
      if (rad > 0 && dx * dx + dy * dy > rad * rad + 0.35) continue;
      const px = ix + dx, py = iy + dy;
      if (px < 1 || py < 1 || px >= _S - 1 || py >= _S - 1) continue;
      const i = py * _S + px;
      if (zz > zBuf[i]) { zBuf[i] = zz; cBuf[i] = col; if (pid) pBuf[i] = pid; fBuf[i] = fl; }
    }
  }
  function spark3(f, r, u, rad, c1, c2, pid = 250) {
    const p = proj(f, r, u);
    const ix = Math.round(p[0]), iy = Math.round(p[1]), zz = p[2] + 2.5;
    for (let d = -rad; d <= rad; d++) {
      const col = Math.abs(d) <= 1 ? c1 : c2;
      if (ix + d >= 1 && ix + d < _S - 1 && iy >= 1 && iy < _S - 1) {
        const i = iy * _S + ix + d; if (zz > zBuf[i]) { zBuf[i] = zz; cBuf[i] = col; pBuf[i] = pid; fBuf[i] = 18; }
      }
      if (ix >= 1 && ix < _S - 1 && iy + d >= 1 && iy + d < _S - 1) {
        const i = (iy + d) * _S + ix; if (zz > zBuf[i]) { zBuf[i] = zz; cBuf[i] = col; pBuf[i] = pid; fBuf[i] = 18; }
      }
    }
  }
  // Crisp quarter-view chibi face stamped strictly onto visible pixels of headPid!
  function face3(hf, hr, hu, rF, blink, iris, irisHi, whiteC, blushC, mouth = 1, angry = 0, happy = 0, headPid = 10, yawOff = 0) {
    const paintIfHead = (px, py, ez, col, force = 0) => {
      if (px < 1 || px >= _S - 1 || py < 1 || py >= _S - 1) return;
      const i = py * _S + px;
      if (pBuf[i] === headPid || (force && ez > zBuf[i] - 0.8)) {
        cBuf[i] = col; zBuf[i] = Math.max(zBuf[i], ez); fBuf[i] = 4;
      }
    };
    const eyeAt = (rPos, isFar) => {
      // Shift eye anchor slightly inward on skull surface so eyes sit centered on visible face!
      const p = proj(hf + rF * 0.86, hr + rPos, hu);
      const ex = Math.round(p[0]), ey = Math.round(p[1]), ez = p[2] + 1.8;
      const ew = isFar ? 2 : 3;
      if (blink) {
        for (let dx = -1; dx < ew; dx++) paintIfHead(ex + dx, ey + 1, ez, K);
        return;
      }
      if (happy) {
        const pts = isFar ? [[-1, 1], [0, 0], [1, 1]] : [[-1, 1], [0, 0], [1, 0], [2, 1]];
        for (const [dx, dy] of pts) paintIfHead(ex + dx, ey + dy, ez, K);
        return;
      }
      for (let dy = -2; dy <= 1; dy++) {
        for (let dx = 0; dx < ew; dx++) {
          let c = K;
          if (dy === 1) c = (dx === 1 || (ew === 2 && dx === 0)) ? irisHi : iris;
          if (dy === 0) c = dx === 0 ? whiteC : iris;
          if (dy === -1 && dx === 0 && !isFar) c = whiteC;
          paintIfHead(ex + dx - 1, ey + dy, ez, c);
        }
      }
      if (angry) {
        const sgn = isFar ? -1 : 1;
        for (let k = 0; k <= ew; k++) {
          paintIfHead(ex - 1 + k, ey - 3 + (sgn > 0 ? Math.floor(k / 2) : Math.floor((ew - k) / 2)), ez, K);
        }
      }
    };
    eyeAt(3.6 + yawOff, 0);
    eyeAt(-3.1 + yawOff, 1);
    if (blushC) {
      for (const rp of [5.8 + yawOff, -4.8 + yawOff]) {
        const bp = proj(hf + rF * 0.80, hr + rp, hu - 2.6);
        const bx = Math.round(bp[0]), by = Math.round(bp[1]), bz = bp[2] + 1.5;
        paintIfHead(bx, by, bz, blushC);
        paintIfHead(bx + 1, by, bz, blushC);
      }
    }
    if (mouth) {
      const mp = proj(hf + rF * 0.90, hr + yawOff + 0.1, hu - 3.6);
      const mx = Math.round(mp[0]), my = Math.round(mp[1]), mz = mp[2] + 1.6;
      if (mouth === 1) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my, mz, K); paintIfHead(mx + 1, my - 1, mz, K);
      } else if (mouth === 2) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my, mz, K); paintIfHead(mx + 1, my, mz, K);
        paintIfHead(mx, my + 1, mz, blushC || K);
      } else if (mouth === 3) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my, mz, K);
      } else if (mouth === 4) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my - 1, mz, K);
      }
    }
  }
  // Curved scalloped bat / dragon wing extruded from rib segments (zero edge-on flatness!)
  function batWing(rf, rr, ru, side, span, hgt, flap, boneRm, webRm, pid) {
    // side = +1 (near/+r), -1 (far/-r). Spreads back-left (-f, side*+r) so silhouette reads big!
    const s = side;
    const fDir = s > 0 ? -0.62 : 0.18, rDir = s > 0 ? 0.78 : -0.98;
    const elbowF = rf + fDir * span * 0.42, elbowR = rr + rDir * span * 0.45, elbowU = ru + hgt * 0.68 + flap * 0.65;
    const tipF = rf + fDir * span, tipR = rr + rDir * span, tipU = ru + hgt * 0.85 + flap;
    const rib1F = rf + fDir * span * 0.82, rib1R = rr + rDir * span * 0.82, rib1U = ru + hgt * 0.14 + flap * 0.35;
    const rib2F = rf + fDir * span * 0.56, rib2R = rr + rDir * span * 0.58, rib2U = ru - hgt * 0.12 + flap * 0.1;
    const rib3F = rf + fDir * span * 0.28, rib3R = rr + rDir * span * 0.32, rib3U = ru - hgt * 0.26;
    const baseF = rf + fDir * 2.5, baseR = rr + rDir * 2.5, baseU = ru - hgt * 0.16;
    // Draw scalloped membrane in 3 triangular fan panels via curved quadratic dips!
    const panel = (af, ar, au, bf, br, bu, cf, cr, cu, dip) => {
      const steps = 10;
      for (let i = 0; i < steps; i++) {
        const u0 = i / steps, u1 = (i + 1) / steps;
        const arc = (t) => -Math.sin(t * Math.PI) * dip;
        const mf0 = bf + (cf - bf) * u0, mr0 = br + (cr - br) * u0, mu0 = bu + (cu - bu) * u0 - arc(u0);
        const mf1 = bf + (cf - bf) * u1, mr1 = br + (cr - br) * u1, mu1 = bu + (cu - bu) * u1 - arc(u1);
        plate([[af, ar, au], [mf0, mr0, mu0], [mf1, mr1, mu1]], 0.72, webRm, pid, 8);
      }
    };
    panel(elbowF, elbowR, elbowU, tipF, tipR, tipU, rib1F, rib1R, rib1U, hgt * 0.22);
    panel(elbowF, elbowR, elbowU, rib1F, rib1R, rib1U, rib2F, rib2R, rib2U, hgt * 0.20);
    panel(elbowF, elbowR, elbowU, rib2F, rib2R, rib2U, rib3F, rib3R, rib3U, hgt * 0.16);
    panel(elbowF, elbowR, elbowU, rib3F, rib3R, rib3U, baseF, baseR, baseU, hgt * 0.12);
    // Bone arm + fingers
    cap(rf, rr, ru, elbowF, elbowR, elbowU, 1.45, 1.15, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, tipF, tipR, tipU, 1.1, 0.7, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, rib1F, rib1R, rib1U, 0.85, 0.55, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, rib2F, rib2R, rib2U, 0.75, 0.5, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, rib3F, rib3R, rib3U, 0.7, 0.45, boneRm, pid, 0);
  }
  // Layered feathered angel / fallen-angel wing!
  function featherWing(rf, rr, ru, side, span, hgt, flap, rm, pid) {
    const s = side, fDir = s > 0 ? -0.60 : 0.18, rDir = s > 0 ? 0.80 : -0.98;
    const elbowF = rf + fDir * span * 0.46, elbowR = rr + rDir * span * 0.48, elbowU = ru + hgt * 0.56 + flap * 0.6;
    const tipF = rf + fDir * span, tipR = rr + rDir * span, tipU = ru + hgt * 0.62 + flap;
    cap(rf, rr, ru, elbowF, elbowR, elbowU, 2.2, 1.9, rm, pid, 0);
    cap(elbowF, elbowR, elbowU, tipF, tipR, tipU, 1.8, 1.0, rm, pid, 0);
    for (let k = 0; k < 5; k++) {
      const f = k / 4;
      const sx = rf + (tipF - rf) * (0.28 + f * 0.68);
      const sr = rr + (tipR - rr) * (0.28 + f * 0.68);
      const su = ru + hgt * (0.25 + Math.sin(f * Math.PI) * 0.35) + flap * (0.3 + f * 0.65);
      const len = hgt * (0.68 - f * 0.22);
      cap(sx, sr, su, sx + fDir * 2.5, sr + rDir * 2.2, su - len, 2.4 - f * 0.5, 1.3, rm, pid, 8);
    }
  }
  // Wide billowing cloth cape/scarf angled broadside to the iso camera!
  function cape3D(rf, rr, ru, wHalf, drop, backLen, wave, rm, pid) {
    const rows = 5;
    const pts = (i, j) => {
      const fy = i / rows, fx = j; // j: -1 far (-r) .. +1 near (+r)
      const wf = Math.sin(wave - fy * 2.4) * fy * 2.0;
      const wide = wHalf * (0.85 + fy * 0.72);
      // Keep cape broadside along (-f*0.35, +r) so both cloth drape AND emblem read big!
      return [rf - backLen * fy * 0.55 + wf * 0.4, rr + fx * wide + fy * 5.2 + wf * 0.4, ru - drop * fy];
    };
    for (let i = 0; i < rows; i++) {
      const a0 = pts(i, -1), a1 = pts(i, 1), b1 = pts(i + 1, 1), b0 = pts(i + 1, -1);
      const v0 = i / rows, v1 = (i + 1) / rows;
      plate([a0, a1, b1, b0], 0.9, (nl, u, v) => pick(rm, nl, u, v0 + v * (v1 - v0), a0[2], v0), pid, 8);
    }
  }
  function clearBuf() {
    zBuf.fill(_INF); cBuf.fill(0); pBuf.fill(0); fBuf.fill(0); oBuf.fill(0); data.fill(0);
  }
  function finish() {
    // 1px outer dark silhouette + crisp internal part creases on the *far* side of edges
    for (let y = 1; y < _S - 1; y++) {
      const row = y * _S;
      for (let x = 1; x < _S - 1; x++) {
        const i = row + x;
        const c = cBuf[i];
        if (!c) {
          const n1 = cBuf[i - 1], n2 = cBuf[i + 1], n3 = cBuf[i - _S], n4 = cBuf[i + _S];
          if (n1 || n2 || n3 || n4) {
            const ni = n1 ? i - 1 : n2 ? i + 1 : n3 ? i - _S : i + _S;
            const nf = fBuf[ni];
            if (!(nf & 16)) oBuf[i] = (nf & 2) && _GLOW ? _GLOW : K;
          }
          continue;
        }
        const f = fBuf[i], z = zBuf[i], pid = pBuf[i];
        if (f & 4) continue;
        // Mark *farther* neighbor with crisp K crease when depth jumps or strong crease flag!
        const thr = (f & 8) ? 0.9 : _CZ;
        const check = (ni) => {
          if (!cBuf[ni] || pBuf[ni] === pid || (fBuf[ni] & 4)) return;
          if (z > zBuf[ni] + thr) oBuf[ni] = K;
        };
        check(i - 1); check(i + 1); check(i - _S); check(i + _S);
      }
    }
    for (let i = 0; i < _NN; i++) {
      const col = oBuf[i] || cBuf[i];
      if (col) data[i] = _PAL[col];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function chibiHead(hf, hr, hu, rad, skinRm, hairRm, headPid, hairPid, blink, iris, irisHi, blush, mouth, angry, happy, opts = {}) {
    if (!opts.noEars) {
      ell(hf - 0.6, hr + rad * 0.96, hu - 1.0, 2.1, 1.7, 2.6, skinRm, headPid, 0);
      ell(hf - 0.6, hr - rad * 0.96, hu - 1.0, 1.9, 1.5, 2.4, skinRm, headPid, 0);
    }
    ell(hf, hr, hu, rad * 0.92, rad * 1.04, rad * 0.88, skinRm, headPid, 8);
    if (!opts.noFace) {
      face3(hf, hr, hu - 1.0, rad * 0.92, blink, iris, irisHi, W, blush, mouth, angry, happy, headPid, opts.yawOff || 0);
    }
    if (!opts.noHair) {
      const hRad = rad * 1.08;
      // Full rounded crown dome (clearly shows top of head in tactics RPG iso view!)
      ell(hf - 1.4, hr, hu + rad * 0.28, hRad * 0.95, hRad * 1.02, rad * 0.72, (nl, lf, lr, lu) => {
        if (lf > 0.16 && lu < 0.22) return 0;
        if (lf > 0.45 && lu < 0.46) return 0;
        return pick(hairRm, nl, lf, lr, lu);
      }, hairPid, 8);
      if (!opts.noBangs) {
        const bU = hu + rad * 0.54;
        const bF = hf + rad * 0.72;
        cap(bF - 1.2, hr + 4.8, bU + 1.1, bF + 0.6, hr + 5.7, bU - 1.6, 2.4, 1.3, hairRm, hairPid, 0);
        cap(bF - 0.6, hr + 1.6, bU + 1.6, bF + 0.8, hr + 1.9, bU - 1.2, 2.6, 1.25, hairRm, hairPid, 0);
        cap(bF - 0.6, hr - 1.8, bU + 1.6, bF + 0.7, hr - 2.0, bU - 1.2, 2.4, 1.2, hairRm, hairPid, 0);
        cap(bF - 1.4, hr - 4.9, bU + 1.1, bF + 0.2, hr - 5.3, bU - 1.2, 2.2, 1.1, hairRm, hairPid, 0);
        // Side locks framing face
        const sl = opts.longSide ? 0.86 : 0.34;
        cap(hf + 0.4, hr + rad * 0.96, hu + 2.4, hf + 1.6, hr + rad * 0.92, hu - rad * sl, 2.5, 1.6, hairRm, hairPid, 0);
        cap(hf + 0.1, hr - rad * 0.92, hu + 2.2, hf + 1.0, hr - rad * 0.92, hu - rad * sl * 0.9, 2.2, 1.4, hairRm, hairPid, 0);
      }
      if (opts.backHair) {
        const bw = opts.backWave || 0;
        const bd = opts.backLen || 14;
        plate([
          [hf - 6.0, hr - rad * 0.85, hu + 2], [hf - 6.0, hr + rad * 0.85, hu + 2],
          [hf - 10.5 + bw, hr + rad * 0.96, hu - bd], [hf - 11.5 + bw * 0.8, hr, hu - bd - 2],
          [hf - 10.5 + bw * 0.6, hr - rad * 0.82, hu - bd]
        ], 2.0, hairRm, hairPid, 8);
      }
      if (opts.shine) {
        for (let a = -0.65; a <= 0.65; a += 0.25) {
          dot3(hf + 0.4 + Math.cos(a) * 1.6, hr + Math.sin(a) * 5.2 + 0.8, hu + rad * 0.89 - a * a * 1.5, opts.shine, hairPid, 4, 1.1, 0);
        }
      }
    }
  }
  function chibiLegs(legRm, bootRm, pidL, pidR, lUp = 0, rUp = 0, tall = 0, waistU = -4) {
    const botL = -14.5 + lUp, botR = -15.5 + rUp;
    // Far leg (-r)
    cyl(-0.8, -3.7, botL + (tall ? 5 : 2), -0.4, -3.7, waistU, 3.3, 3.5, tall ? bootRm : legRm, pidL, 8);
    ell(1.4, -3.7, botL - 1.0, 4.1, 2.9, 2.3, bootRm, pidL, 8);
    // Near leg (+r)
    cyl(0.8, 3.9, botR + (tall ? 5 : 2), 0.5, 3.9, waistU, 3.5, 3.7, tall ? bootRm : legRm, pidR, 8);
    ell(2.6, 3.9, botR - 1.0, 4.5, 3.1, 2.4, bootRm, pidR, 8);
  }
  function chibiRobe(robeRm, shoeRm, pidRobe, pidShoe, waistU = 7, botU = -15, rBot = 10.6, rTop = 6.2, wave = 0) {
    // Peeking shoes
    box(2.2, -3.5, botU - 1.5, 3.8, 2.8, 2.0, shoeRm, pidShoe, 8);
    box(3.2, 3.6, botU - 2.0, 4.0, 3.0, 2.1, shoeRm, pidShoe + 1, 8);
    // Flared skirt / robe with gentle wave sway
    cyl(wave * 0.4, wave * 0.25, botU, 0, 0, waistU, rBot, rTop, robeRm, pidRobe, 8, 1, 1);
  }
  function chibiArms(armRm, handRm, pidL, pidR, shU = 5.5, lPose = null, rPose = null) {
    const lp = lPose || [2.2, -9.2, -4.5]; // far (-r)
    const rp = rPose || [2.6, 9.6, -5.0];  // near (+r)
    cap(0, -7.2, shU, lp[0], lp[1], lp[2], 2.7, 2.2, armRm, pidL, 8);
    ell(lp[0] + 0.5, lp[1], lp[2] - 0.5, 2.4, 2.3, 2.2, handRm, pidL, 0);
    cap(0, 7.4, shU, rp[0], rp[1], rp[2], 2.9, 2.3, armRm, pidR, 8);
    ell(rp[0] + 0.5, rp[1], rp[2] - 0.5, 2.5, 2.4, 2.3, handRm, pidR, 0);
  }
  function roundGlasses(hf, hr, hu, rF, frameC, shineC, pid, yOff = 0, shiftU = 0) {
    for (const rp of [3.5 + yOff, -3.1 + yOff]) {
      const p = proj(hf + rF * 0.88, hr + rp, hu - 1.2 + shiftU);
      const gx = Math.round(p[0]), gy = Math.round(p[1]), gz = p[2] + 2.4;
      const pts = [[-2,-2],[-1,-2],[0,-2],[1,-2],[-2,-1],[1,-1],[-2,0],[1,0],[-2,1],[1,1],[-2,2],[-1,2],[0,2],[1,2]];
      for (const [dx, dy] of pts) {
        const px = gx + dx, py = gy + dy;
        if (px > 0 && px < _S - 1 && py > 0 && py < _S - 1) {
          const i = py * _S + px; cBuf[i] = frameC; zBuf[i] = Math.max(zBuf[i], gz); pBuf[i] = pid; fBuf[i] = 4;
        }
      }
      if (shineC) {
        const px = gx - 1, py = gy - 1;
        if (px > 0 && px < _S - 1 && py > 0 && py < _S - 1) {
          const i = py * _S + px; cBuf[i] = shineC; zBuf[i] = Math.max(zBuf[i], gz); fBuf[i] = 4;
        }
      }
    }
    const bp = proj(hf + rF * 0.90, hr + 0.2 + yOff, hu - 0.8 + shiftU);
    const bx = Math.round(bp[0]), by = Math.round(bp[1]), bz = bp[2] + 2.4;
    if (bx > 1 && bx < _S - 2 && by > 0 && by < _S - 1) {
      const i = by * _S + bx; cBuf[i] = frameC; zBuf[i] = Math.max(zBuf[i], bz); fBuf[i] = 4;
    }
  }
  function peakedCap(hf, hr, hu, rad, crownRm, visorRm, badgeC, bandC, pid) {
    // Broad tilted crown visible from top-down iso!
    cyl(hf - 0.6, hr, hu + rad * 0.45, hf - 1.0, hr, hu + rad * 0.98, rad * 1.06, rad * 1.24, crownRm, pid, 8);
    if (bandC) cyl(hf - 0.5, hr, hu + rad * 0.36, hf - 0.6, hr, hu + rad * 0.54, rad * 1.09, rad * 1.09, bandC, pid, 0);
    // Crisp dark visor brim pointing front-right (+f)
    plate([
      [hf + rad * 0.2, hr - rad * 0.92, hu + rad * 0.36],
      [hf + rad * 0.2, hr + rad * 0.92, hu + rad * 0.36],
      [hf + rad * 1.38, hr + rad * 0.68, hu + rad * 0.16],
      [hf + rad * 1.44, hr, hu + rad * 0.12],
      [hf + rad * 1.38, hr - rad * 0.68, hu + rad * 0.16]
    ], 0.95, visorRm, pid + 1, 8);
    if (badgeC) dot3(hf + rad * 1.12, hr, hu + rad * 0.72, badgeC, pid, 4, 1.4, 1);
  }

  return function(frame = 0) {
    const t = ((frame % _N) + _N) % _N;
    const ph = t * Math.PI * 2 / _N;
    clearBuf();

    const breath = Math.sin(ph) * 1.1;

    // 1. Wide billowing crimson overlord cape!
    cape3D(-4.5, 0, 7.5 + breath, 9.5, 20.5, 16.0, ph, (nl, u, v) => {
      if (v > 0.86) return nl > 0.2 ? C : R;
      if (v < 0.16) return R;
      return nl > 0.45 ? C : nl > 0.08 ? E : R;
    }, 20);

    // 2. Heavy black armored legs & greaves
    chibiLegs([B, D, M], [B, D, M, A], 13, 14, 0, 0, 1, -4);

    // 3. Jet-black armor plate, crimson tabard, gold X harness & purple chest gem!
    cyl(0, 0, -5.5 + breath * 0.3, 0, 0, 7.5 + breath, 8.2, 7.4, (nl, hf) => {
      if (hf < 0.20) return nl > 0.2 ? Y : G;
      return nl > 0.55 ? M : nl > 0.15 ? D : B;
    }, 11, 8);
    // Crimson tabard flap & gold buckle
    box(7.2, 0, -7.2, 1.3, 3.0, 3.4, [R, E, C], 11, 4);
    dot3(8.0, 0, -3.5 + breath * 0.3, Y, 11, 4, 1.1, 1);
    dot3(8.2, 0, -3.5 + breath * 0.3, U, 11, 4, 1.2, 0);
    // Glowing chest gem
    dot3(7.6, 0.3, 2.8 + breath, L, 11, 4, 1.1, 1);
    dot3(7.7, 0.3, 2.5 + breath, U, 11, 4, 1.2, 0);

    // 4. Jagged overlord spiked shoulder pauldrons & gauntlets
    for (const [s, pid] of [[-1, 15], [1, 16]]) {
      box(0, s * 9.8, 6.2 + breath, 5.2, 4.4, 3.4, [B, D, M, A], pid, 8);
      cap(0, s * 11.2, 7.8 + breath, -0.8, s * 14.2, 11.2 + breath, 2.0, 0.5, [D, M, A], pid, 0);
      dot3(3.8, s * 11.5, 6.8 + breath, G, pid, 4, 0.9, 0);
    }
    chibiArms([B, D, M], [B, D, M], 15, 16, 3.0 + breath, [2.0, -10.8, -5.0 + breath], [2.4, 11.2, -5.4 + breath]);

    // 5. Huge sweeping curved black twin horns!
    tube([[-1, 6.6, 20 + breath], [-2, 12.8, 22 + breath], [-1.5, 16.5, 27 + breath], [0, 14.8, 32.5 + breath]], 2.7, 0.7, [B, D, M, A], 30, 8);
    tube([[-1, -6.6, 20 + breath], [-2, -12.8, 22 + breath], [-1.5, -16.5, 27 + breath], [0, -14.8, 32.5 + breath]], 2.6, 0.7, [B, D, M, A], 31, 8);

    // 6. Chibi fierce head + purple eyes + dark crown hair + gold circlet!
    chibiHead(0.5, 0, 15.8 + breath, 10.6, [f, F], [B, D, M], 10, 12, 0, U, L, 0, 4, 1, 0, { shine: A });
    cyl(0.2, 0, 21.8 + breath, 0.2, 0, 23.6 + breath, 10.8, 10.8, [G, Y], 12, 0);
    dot3(10.8, 0.5, 22.8 + breath, Y, 12, 4, 1.3, 1);

    // 7. Floating purple embers around shoulders!
    const embers = [[-4, 16, 12, 0], [4, -15, 13, 16], [-6, 18, 1, 30], [6, -17, 2, 8]];
    for (const [ef, er, eu, off] of embers) {
      const p = ((t + off) % 24) / 24;
      if (p < 0.8) {
        dot3(ef, er + Math.sin(p * Math.PI * 2) * 1.4, eu + p * 6.5, p < 0.35 ? L : U, 250, 18, 2.0, p < 0.4 ? 1 : 0);
      }
    }
  
    return finish();
  };
})();
return demonlord_iso;
},
function(){
const archdemon_iso = (() => {
  // 大悪魔　12fps・48コマ
  const _S = 84, _N = 48, _NN = _S * _S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = new Uint32Array(img.data.buffer);
  const _PAL = new Uint32Array([0x0,0xff160b1c,0xfffdfeff,0xff221270,0xff331fab,0xff433ae0,0xff6b7dff,0xff2b1c21,0xff4a3038,0xff704c57,0xff26d9ff,0xffa8f7ff,0xffa3b8c9,0xff5e6e7d]);
  const K=1,W=2,R=3,E=4,C=5,P=6,B=7,D=8,M=9,Y=10,y=11,H=12,h=13;
  const zBuf = new Float32Array(_NN);
  const cBuf = new Uint8Array(_NN);
  const pBuf = new Uint8Array(_NN);
  const fBuf = new Uint8Array(_NN);
  const oBuf = new Uint8Array(_NN);
  const _INF = -1e9;
  const _GLOW = 0;
  const _CZ = 2.6;

  let _cx = 42, _cy = 45, _sc = 1.12;
  let Xf, Xr, Xu, Yf, Yr, Yu, Zf, Zr, Zu;
  // Light from upper-left-front in screen space (x right, y up, z toward camera)
  const _Llen = Math.hypot(-0.52, 0.62, 0.59);
  const Lx = -0.52 / _Llen, Ly = 0.62 / _Llen, Lz = 0.59 / _Llen;

  function setCam(yawD, pitchD, sc, ox, oy) {
    const ya = yawD * Math.PI / 180, pi = pitchD * Math.PI / 180;
    const sy = Math.sin(ya), cy = Math.cos(ya), sp = Math.sin(pi), cp = Math.cos(pi);
    Xf = sy; Xr = -cy; Xu = 0;
    Yf = -cy * sp; Yr = -sy * sp; Yu = cp;
    Zf = cy * cp; Zr = sy * cp; Zu = sp;
    if (sc !== undefined) _sc = sc;
    if (ox !== undefined) _cx = ox;
    if (oy !== undefined) _cy = oy;
  }
  setCam(35, 27, 1.12, 42, 45);

  function proj(f, r, u) {
    return [_cx + (f * Xf + r * Xr + u * Xu) * _sc, _cy - (f * Yf + r * Yr + u * Yu) * _sc, f * Zf + r * Zr + u * Zu];
  }
  function shade4(nl, d, m, l, h) {
    return nl > 0.78 ? h : nl > 0.40 ? l : nl > 0.06 ? m : d;
  }
  function shade3(nl, d, m, l) {
    return nl > 0.52 ? l : nl > 0.12 ? m : d;
  }
  function pick(rm, nl, a, b, c, d) {
    if (typeof rm === "function") return rm(nl, a, b, c, d);
    if (typeof rm === "number") return rm;
    const n = rm.length;
    if (n === 1) return rm[0];
    if (n === 2) return nl > 0.32 ? rm[1] : rm[0];
    if (n === 3) return nl > 0.52 ? rm[2] : nl > 0.12 ? rm[1] : rm[0];
    return nl > 0.78 ? rm[3] : nl > 0.40 ? rm[2] : nl > 0.06 ? rm[1] : rm[0];
  }
  function putZ(i, z, col, pid, fl) {
    if (!col || z <= zBuf[i]) return;
    zBuf[i] = z; cBuf[i] = col; pBuf[i] = pid; fBuf[i] = fl;
  }
  function putPix(sx, sy, z, col, pid, fl) {
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 1 || iy < 1 || ix >= _S - 1 || iy >= _S - 1) return;
    putZ(iy * _S + ix, z, col, pid, fl);
  }
  function makeRot(ry, rp, rr) {
    const cy = Math.cos(ry || 0), sy = Math.sin(ry || 0);
    const cp = Math.cos(rp || 0), sp = Math.sin(rp || 0);
    const cr = Math.cos(rr || 0), sr = Math.sin(rr || 0);
    // R = Rz(ry) * Ry(rp) * Rx(rr)
    return [
      cy * cp, cy * sp * sr - sy * cr, cy * sp * cr + sy * sr,
      sy * cp, sy * sp * sr + cy * cr, sy * sp * cr - cy * sr,
      -sp, cp * sr, cp * cr
    ];
  }
  function ell(cf, cr, cu, rf, rr, ru, rm, pid, fl = 0, ry = 0, rp = 0, rl = 0) {
    const hasR = ry || rp || rl;
    let m0 = 1, m1 = 0, m2 = 0, m3 = 0, m4 = 1, m5 = 0, m6 = 0, m7 = 0, m8 = 1;
    if (hasR) { const M = makeRot(ry, rp, rl); m0 = M[0]; m1 = M[1]; m2 = M[2]; m3 = M[3]; m4 = M[4]; m5 = M[5]; m6 = M[6]; m7 = M[7]; m8 = M[8]; }
    const cx0 = _cx + (cf * Xf + cr * Xr + cu * Xu) * _sc;
    const cy0 = _cy - (cf * Yf + cr * Yr + cu * Yu) * _sc;
    const cz0 = cf * Zf + cr * Zr + cu * Zu;
    const Rmax = Math.max(rf, rr, ru) * _sc + 1.5;
    const x0 = Math.max(1, Math.floor(cx0 - Rmax)), x1 = Math.min(_S - 2, Math.ceil(cx0 + Rmax));
    const y0 = Math.max(1, Math.floor(cy0 - Rmax)), y1 = Math.min(_S - 2, Math.ceil(cy0 + Rmax));
    const irf = 1 / rf, irr = 1 / rr, iru = 1 / ru;
    // Ray dir in local coords
    const df = Zf, dr = Zr, du = Zu;
    const ldf = (m0 * df + m3 * dr + m6 * du) * irf;
    const ldr = (m1 * df + m4 * dr + m7 * du) * irr;
    const ldu = (m2 * df + m5 * dr + m8 * du) * iru;
    const aq = ldf * ldf + ldr * ldr + ldu * ldu;
    const isc = 1 / _sc;
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf;
        const qr = sxv * Xr + syv * Yr;
        const qu = sxv * Xu + syv * Yu;
        const lqf = (m0 * qf + m3 * qr + m6 * qu) * irf;
        const lqr = (m1 * qf + m4 * qr + m7 * qu) * irr;
        const lqu = (m2 * qf + m5 * qr + m8 * qu) * iru;
        const bq = lqf * ldf + lqr * ldr + lqu * ldu;
        const cq = lqf * lqf + lqr * lqr + lqu * lqu - 1;
        const disc = bq * bq - aq * cq;
        if (disc < 0) continue;
        const t = (-bq + Math.sqrt(disc)) / aq;
        const z = cz0 + t;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const hf = lqf + ldf * t, hr = lqr + ldr * t, hu = lqu + ldu * t;
        const nlf = hf * irf, nlr = hr * irr, nlu = hu * iru;
        const wf = m0 * nlf + m1 * nlr + m2 * nlu;
        const wr = m3 * nlf + m4 * nlr + m5 * nlu;
        const wu = m6 * nlf + m7 * nlr + m8 * nlu;
        const invN = 1 / Math.hypot(wf, wr, wu);
        const nx = (wf * Xf + wr * Xr + wu * Xu) * invN;
        const ny = (wf * Yf + wr * Yr + wu * Yu) * invN;
        const nz = (wf * Zf + wr * Zr + wu * Zu) * invN;
        const nl = nx * Lx + ny * Ly + nz * Lz;
        const col = pick(rm, nl, hf, hr, hu, z);
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  function box(cf, cr, cu, hf, hr, hu, rm, pid, fl = 0, ry = 0, rp = 0, rl = 0) {
    const M = makeRot(ry, rp, rl);
    const m0 = M[0], m1 = M[1], m2 = M[2], m3 = M[3], m4 = M[4], m5 = M[5], m6 = M[6], m7 = M[7], m8 = M[8];
    const cx0 = _cx + (cf * Xf + cr * Xr + cu * Xu) * _sc;
    const cy0 = _cy - (cf * Yf + cr * Yr + cu * Yu) * _sc;
    const cz0 = cf * Zf + cr * Zr + cu * Zu;
    const Rmax = Math.hypot(hf, hr, hu) * _sc + 1.5;
    const x0 = Math.max(1, Math.floor(cx0 - Rmax)), x1 = Math.min(_S - 2, Math.ceil(cx0 + Rmax));
    const y0 = Math.max(1, Math.floor(cy0 - Rmax)), y1 = Math.min(_S - 2, Math.ceil(cy0 + Rmax));
    const df = Zf, dr = Zr, du = Zu;
    const ldf = m0 * df + m3 * dr + m6 * du;
    const ldr = m1 * df + m4 * dr + m7 * du;
    const ldu = m2 * df + m5 * dr + m8 * du;
    const isc = 1 / _sc;
    const he = [hf, hr, hu], ld = [ldf, ldr, ldu];
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf, qr = sxv * Xr + syv * Yr, qu = sxv * Xu + syv * Yu;
        const lq = [m0 * qf + m3 * qr + m6 * qu, m1 * qf + m4 * qr + m7 * qu, m2 * qf + m5 * qr + m8 * qu];
        let tMin = -1e9, tMax = 1e9, hitAx = 0, hitSg = 1;
        for (let k = 0; k < 3; k++) {
          const d = ld[k], q = lq[k], h = he[k];
          if (Math.abs(d) < 1e-6) {
            if (q < -h || q > h) { tMin = 1e9; break; }
          } else {
            let t1 = (-h - q) / d, t2 = (h - q) / d, sg = -1;
            if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; sg = 1; }
            if (t1 > tMin) { tMin = t1; hitAx = k; hitSg = sg; }
            if (t2 < tMax) tMax = t2;
            if (tMin > tMax) break;
          }
        }
        if (tMin > tMax) continue;
        // Front face is tMax (ray runs along +camZ toward viewer!)
        // Wait: tMin is far exit, tMax is near hit! Re-find near face:
        const z = cz0 + tMax;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const pf = lq[0] + ld[0] * tMax, pr = lq[1] + ld[1] * tMax, pu = lq[2] + ld[2] * tMax;
        let ax = 0, sg = 1, best = 1e9;
        const df0 = Math.abs(Math.abs(pf) - hf), dr0 = Math.abs(Math.abs(pr) - hr), du0 = Math.abs(Math.abs(pu) - hu);
        if (df0 <= dr0 && df0 <= du0) { ax = 0; sg = pf >= 0 ? 1 : -1; best = df0; }
        else if (dr0 <= du0) { ax = 1; sg = pr >= 0 ? 1 : -1; best = dr0; }
        else { ax = 2; sg = pu >= 0 ? 1 : -1; best = du0; }
        const nlf = ax === 0 ? sg : 0, nlr = ax === 1 ? sg : 0, nlu = ax === 2 ? sg : 0;
        const wf = m0 * nlf + m1 * nlr + m2 * nlu;
        const wr = m3 * nlf + m4 * nlr + m5 * nlu;
        const wu = m6 * nlf + m7 * nlr + m8 * nlu;
        const nl = (wf * Xf + wr * Xr + wu * Xu) * Lx + (wf * Yf + wr * Yr + wu * Yu) * Ly + (wf * Zf + wr * Zr + wu * Zu) * Lz;
        const fid = ax === 0 ? sg : ax === 1 ? 2 * sg : 3 * sg;
        const col = pick(rm, nl, fid, pf / Math.max(0.01, hf), pr / Math.max(0.01, hr), pu / Math.max(0.01, hu));
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  // Exact ray-frustum (tapered cylinder/cone) from A to B with radii r1, r2
  function cyl(f1, r1, u1, f2, r2, u2, rad1, rad2, rm, pid, fl = 0, cap1 = 1, cap2 = 1) {
    const af = f2 - f1, ar = r2 - r1, au = u2 - u1;
    const len = Math.hypot(af, ar, au);
    if (len < 1e-4) { ell(f1, r1, u1, rad1, rad1, rad1, rm, pid, fl); return; }
    const tf = af / len, tr = ar / len, tu = au / len;
    // Build orthonormal tangent frame (ef,er,eu) & (bf,br,bu)
    let uf = 0, ur = 0, uu = 1;
    if (Math.abs(tu) > 0.9) { uf = 1; ur = 0; uu = 0; }
    let ef = ur * tu - uu * tr, er = uu * tf - uf * tu, eu = uf * tr - ur * tf;
    const el = Math.hypot(ef, er, eu); ef /= el; er /= el; eu /= el;
    const bf = tr * eu - tu * er, br = tu * ef - tf * eu, bu = tf * er - tr * ef;
    const p1 = proj(f1, r1, u1), p2 = proj(f2, r2, u2);
    const pad = Math.max(rad1, rad2) * _sc + 2;
    const x0 = Math.max(1, Math.floor(Math.min(p1[0], p2[0]) - pad)), x1 = Math.min(_S - 2, Math.ceil(Math.max(p1[0], p2[0]) + pad));
    const y0 = Math.max(1, Math.floor(Math.min(p1[1], p2[1]) - pad)), y1 = Math.min(_S - 2, Math.ceil(Math.max(p1[1], p2[1]) + pad));
    const cf = (f1 + f2) * 0.5, cr = (r1 + r2) * 0.5, cu = (u1 + u2) * 0.5;
    const cx0 = _cx + (cf * Xf + cr * Xr + cu * Xu) * _sc;
    const cy0 = _cy - (cf * Yf + cr * Yr + cu * Yu) * _sc;
    const cz0 = cf * Zf + cr * Zr + cu * Zu;
    const hlen = len * 0.5, drad = (rad2 - rad1) / len, rmid = (rad1 + rad2) * 0.5;
    const isc = 1 / _sc;
    const dt = Zf * tf + Zr * tr + Zu * tu;
    const de = Zf * ef + Zr * er + Zu * eu;
    const db = Zf * bf + Zr * br + Zu * bu;
    const aq = de * de + db * db - drad * drad * dt * dt;
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf, qr = sxv * Xr + syv * Yr, qu = sxv * Xu + syv * Yu;
        const qt = qf * tf + qr * tr + qu * tu;
        const qe = qf * ef + qr * er + qu * eu;
        const qb = qf * bf + qr * br + qu * bu;
        let bestT = -1e9, hit = 0, nhf = 0, nhr = 0, nhu = 0, huFrac = 0, ang = 0;
        // Side cone/cylinder hit (largest valid t = closest to viewer)
        const r0q = rmid + drad * qt;
        const bq = qe * de + qb * db - r0q * drad * dt;
        const cq = qe * qe + qb * qb - r0q * r0q;
        if (Math.abs(aq) > 1e-6) {
          const disc = bq * bq - aq * cq;
          if (disc >= 0) {
            const sd = Math.sqrt(disc);
            for (let k = 0; k < 2; k++) {
              const tt = (-bq + (k === 0 ? sd : -sd)) / aq;
              const s = qt + dt * tt;
              if (s >= -hlen && s <= hlen && tt > bestT) {
                bestT = tt; hit = 1;
                const pe = qe + de * tt, pb = qb + db * tt;
                const pl = Math.hypot(pe, pb) || 1;
                const ne = pe / pl, nb = pb / pl, nt = -drad;
                const nl0 = Math.hypot(1, drad);
                nhf = (ne * ef + nb * bf + nt * tf) / nl0;
                nhr = (ne * er + nb * br + nt * tr) / nl0;
                nhu = (ne * eu + nb * bu + nt * tu) / nl0;
                huFrac = (s + hlen) / len;
                ang = Math.atan2(pb, pe);
                break;
              }
            }
          }
        }
        // End caps
        if (Math.abs(dt) > 1e-6) {
          if (cap1) {
            const tc = (-hlen - qt) / dt;
            if (tc > bestT) {
              const pe = qe + de * tc, pb = qb + db * tc;
              if (pe * pe + pb * pb <= rad1 * rad1) {
                bestT = tc; hit = 2; nhf = -tf; nhr = -tr; nhu = -tu; huFrac = 0; ang = Math.atan2(pb, pe);
              }
            }
          }
          if (cap2) {
            const tc = (hlen - qt) / dt;
            if (tc > bestT) {
              const pe = qe + de * tc, pb = qb + db * tc;
              if (pe * pe + pb * pb <= rad2 * rad2) {
                bestT = tc; hit = 3; nhf = tf; nhr = tr; nhu = tu; huFrac = 1; ang = Math.atan2(pb, pe);
              }
            }
          }
        }
        if (!hit) continue;
        const z = cz0 + bestT;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const nl = (nhf * Xf + nhr * Xr + nhu * Xu) * Lx + (nhf * Yf + nhr * Yr + nhu * Yu) * Ly + (nhf * Zf + nhr * Zr + nhu * Zu) * Lz;
        const col = pick(rm, nl, huFrac, hit, ang, z);
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  function cap(f1, r1, u1, f2, r2, u2, rad1, rad2, rm, pid, fl = 0) {
    cyl(f1, r1, u1, f2, r2, u2, rad1, rad2, rm, pid, fl, 0, 0);
    ell(f1, r1, u1, rad1, rad1, rad1, rm, pid, fl);
    if (f1 !== f2 || r1 !== r2 || u1 !== u2 || rad1 !== rad2) {
      ell(f2, r2, u2, rad2, rad2, rad2, rm, pid, fl);
    }
  }
  function tube(pts, rA, rB, rm, pid, fl = 0) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[i + 1];
      const r1 = rA + (rB - rA) * (i / n);
      const r2 = rA + (rB - rA) * ((i + 1) / n);
      cap(a[0], a[1], a[2], b[0], b[1], b[2], r1, r2, rm, pid, fl);
    }
  }
  // 3D thick polygon slab (wings, capes, scarves, horns, bangs, collars, ears)
  function plate(pts, halfT, rm, pid, fl = 0) {
    const n = pts.length;
    if (n < 3) return;
    const p0 = pts[0], p1 = pts[1], p2 = pts[2];
    let ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
    let ax = p2[0] - p0[0], ay = p2[1] - p0[1], az = p2[2] - p0[2];
    let nf = uy * az - uz * ay, nr = uz * ax - ux * az, nu = ux * ay - uy * ax;
    const nl0 = Math.hypot(nf, nr, nu) || 1; nf /= nl0; nr /= nl0; nu /= nl0;
    // Flip normal to face viewer
    const ndz = nf * Zf + nr * Zr + nu * Zu;
    if (ndz < 0) { nf = -nf; nr = -nr; nu = -nu; }
    const vf = nr * uz - nu * uy, vr = nu * ux - nf * uz, vu = nf * uy - nr * ux;
    // Project 2D bounds + store polygon 2D coords
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    let minU = 1e9, maxU = -1e9, minV = 1e9, maxV = -1e9;
    const pu2 = new Float32Array(n), pv2 = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const sp = proj(p[0], p[1], p[2]);
      if (sp[0] < minX) minX = sp[0]; if (sp[0] > maxX) maxX = sp[0];
      if (sp[1] < minY) minY = sp[1]; if (sp[1] > maxY) maxY = sp[1];
      const dx = p[0] - p0[0], dy = p[1] - p0[1], dz = p[2] - p0[2];
      const u = dx * ux + dy * uy + dz * uz;
      const v = dx * vf + dy * vr + dz * vu;
      pu2[i] = u; pv2[i] = v;
      if (u < minU) minU = u; if (u > maxU) maxU = u;
      if (v < minV) minV = v; if (v > maxV) maxV = v;
    }
    const pad = Math.max(1, halfT * _sc + 1);
    const x0 = Math.max(1, Math.floor(minX - pad)), x1 = Math.min(_S - 2, Math.ceil(maxX + pad));
    const y0 = Math.max(1, Math.floor(minY - pad)), y1 = Math.min(_S - 2, Math.ceil(maxY + pad));
    const cx0 = _cx + (p0[0] * Xf + p0[1] * Xr + p0[2] * Xu) * _sc;
    const cy0 = _cy - (p0[0] * Yf + p0[1] * Yr + p0[2] * Yu) * _sc;
    const cz0 = p0[0] * Zf + p0[1] * Zr + p0[2] * Zu;
    const denom = nf * Zf + nr * Zr + nu * Zu;
    if (Math.abs(denom) < 0.08) return;
    const nlBase = (nf * Xf + nr * Xr + nu * Xu) * Lx + (nf * Yf + nr * Yr + nu * Yu) * Ly + denom * Lz;
    const isc = 1 / _sc;
    const wu = Math.max(1, maxU - minU), wv = Math.max(1, maxV - minV);
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf, qr = sxv * Xr + syv * Yr, qu = sxv * Xu + syv * Yu;
        const t = (halfT - (qf * nf + qr * nr + qu * nu)) / denom;
        const z = cz0 + t;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const hf = qf + Zf * t, hr = qr + Zr * t, hu = qu + Zu * t;
        const u = hf * ux + hr * uy + hu * uz;
        const v = hf * vf + hr * vr + hu * vu;
        let inside = false;
        for (let a = 0, b = n - 1; a < n; b = a++) {
          const va = pv2[a], vb = pv2[b];
          if ((va > v) !== (vb > v) && u < (pu2[b] - pu2[a]) * (v - va) / (vb - va) + pu2[a]) inside = !inside;
        }
        if (!inside) continue;
        const col = pick(rm, nlBase, (u - minU) / wu, (v - minV) / wv, hf, hu);
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  function ring(cf, cr, cu, R, rTube, af, ar, au, rm, pid, fl = 0, steps = 28, skipFn = null, wobFn = null) {
    const al = Math.hypot(af, ar, au) || 1;
    const nf = af / al, nr = ar / al, nu = au / al;
    let tf = 0, tr = 0, tu = 1;
    if (Math.abs(nu) > 0.9) { tf = 1; tr = 0; tu = 0; }
    let ef = tr * nu - tu * nr, er = tu * nf - tf * nu, eu = tf * nr - tr * nf;
    const el = Math.hypot(ef, er, eu); ef /= el; er /= el; eu /= el;
    const bf = nr * eu - nu * er, br = nu * ef - nf * eu, bu = nf * er - nr * ef;
    for (let i = 0; i < steps; i++) {
      if (skipFn && skipFn(i, steps)) continue;
      const a = i * Math.PI * 2 / steps;
      const j = wobFn ? wobFn(a, i) : 0;
      const rr = R + j;
      const ca = Math.cos(a) * rr, sa = Math.sin(a) * rr;
      ell(cf + ef * ca + bf * sa, cr + er * ca + br * sa, cu + eu * ca + bu * sa, rTube, rTube, rTube, rm, pid, fl);
    }
  }
  // Projected pixel stamp on an existing part (or free-floating sparkle)
  function dot3(f, r, u, col, pid = 0, fl = 4, zBias = 0.6, rad = 0) {
    const p = proj(f, r, u);
    const ix = Math.round(p[0]), iy = Math.round(p[1]), zz = p[2] + zBias;
    for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) {
      if (rad > 0 && dx * dx + dy * dy > rad * rad + 0.35) continue;
      const px = ix + dx, py = iy + dy;
      if (px < 1 || py < 1 || px >= _S - 1 || py >= _S - 1) continue;
      const i = py * _S + px;
      if (zz > zBuf[i]) { zBuf[i] = zz; cBuf[i] = col; if (pid) pBuf[i] = pid; fBuf[i] = fl; }
    }
  }
  function spark3(f, r, u, rad, c1, c2, pid = 250) {
    const p = proj(f, r, u);
    const ix = Math.round(p[0]), iy = Math.round(p[1]), zz = p[2] + 2.5;
    for (let d = -rad; d <= rad; d++) {
      const col = Math.abs(d) <= 1 ? c1 : c2;
      if (ix + d >= 1 && ix + d < _S - 1 && iy >= 1 && iy < _S - 1) {
        const i = iy * _S + ix + d; if (zz > zBuf[i]) { zBuf[i] = zz; cBuf[i] = col; pBuf[i] = pid; fBuf[i] = 18; }
      }
      if (ix >= 1 && ix < _S - 1 && iy + d >= 1 && iy + d < _S - 1) {
        const i = (iy + d) * _S + ix; if (zz > zBuf[i]) { zBuf[i] = zz; cBuf[i] = col; pBuf[i] = pid; fBuf[i] = 18; }
      }
    }
  }
  // Crisp quarter-view chibi face stamped strictly onto visible pixels of headPid!
  function face3(hf, hr, hu, rF, blink, iris, irisHi, whiteC, blushC, mouth = 1, angry = 0, happy = 0, headPid = 10, yawOff = 0) {
    const paintIfHead = (px, py, ez, col, force = 0) => {
      if (px < 1 || px >= _S - 1 || py < 1 || py >= _S - 1) return;
      const i = py * _S + px;
      if (pBuf[i] === headPid || (force && ez > zBuf[i] - 0.8)) {
        cBuf[i] = col; zBuf[i] = Math.max(zBuf[i], ez); fBuf[i] = 4;
      }
    };
    const eyeAt = (rPos, isFar) => {
      // Shift eye anchor slightly inward on skull surface so eyes sit centered on visible face!
      const p = proj(hf + rF * 0.86, hr + rPos, hu);
      const ex = Math.round(p[0]), ey = Math.round(p[1]), ez = p[2] + 1.8;
      const ew = isFar ? 2 : 3;
      if (blink) {
        for (let dx = -1; dx < ew; dx++) paintIfHead(ex + dx, ey + 1, ez, K);
        return;
      }
      if (happy) {
        const pts = isFar ? [[-1, 1], [0, 0], [1, 1]] : [[-1, 1], [0, 0], [1, 0], [2, 1]];
        for (const [dx, dy] of pts) paintIfHead(ex + dx, ey + dy, ez, K);
        return;
      }
      for (let dy = -2; dy <= 1; dy++) {
        for (let dx = 0; dx < ew; dx++) {
          let c = K;
          if (dy === 1) c = (dx === 1 || (ew === 2 && dx === 0)) ? irisHi : iris;
          if (dy === 0) c = dx === 0 ? whiteC : iris;
          if (dy === -1 && dx === 0 && !isFar) c = whiteC;
          paintIfHead(ex + dx - 1, ey + dy, ez, c);
        }
      }
      if (angry) {
        const sgn = isFar ? -1 : 1;
        for (let k = 0; k <= ew; k++) {
          paintIfHead(ex - 1 + k, ey - 3 + (sgn > 0 ? Math.floor(k / 2) : Math.floor((ew - k) / 2)), ez, K);
        }
      }
    };
    eyeAt(3.6 + yawOff, 0);
    eyeAt(-3.1 + yawOff, 1);
    if (blushC) {
      for (const rp of [5.8 + yawOff, -4.8 + yawOff]) {
        const bp = proj(hf + rF * 0.80, hr + rp, hu - 2.6);
        const bx = Math.round(bp[0]), by = Math.round(bp[1]), bz = bp[2] + 1.5;
        paintIfHead(bx, by, bz, blushC);
        paintIfHead(bx + 1, by, bz, blushC);
      }
    }
    if (mouth) {
      const mp = proj(hf + rF * 0.90, hr + yawOff + 0.1, hu - 3.6);
      const mx = Math.round(mp[0]), my = Math.round(mp[1]), mz = mp[2] + 1.6;
      if (mouth === 1) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my, mz, K); paintIfHead(mx + 1, my - 1, mz, K);
      } else if (mouth === 2) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my, mz, K); paintIfHead(mx + 1, my, mz, K);
        paintIfHead(mx, my + 1, mz, blushC || K);
      } else if (mouth === 3) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my, mz, K);
      } else if (mouth === 4) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my - 1, mz, K);
      }
    }
  }
  // Curved scalloped bat / dragon wing extruded from rib segments (zero edge-on flatness!)
  function batWing(rf, rr, ru, side, span, hgt, flap, boneRm, webRm, pid) {
    // side = +1 (near/+r), -1 (far/-r). Spreads back-left (-f, side*+r) so silhouette reads big!
    const s = side;
    const fDir = s > 0 ? -0.62 : 0.18, rDir = s > 0 ? 0.78 : -0.98;
    const elbowF = rf + fDir * span * 0.42, elbowR = rr + rDir * span * 0.45, elbowU = ru + hgt * 0.68 + flap * 0.65;
    const tipF = rf + fDir * span, tipR = rr + rDir * span, tipU = ru + hgt * 0.85 + flap;
    const rib1F = rf + fDir * span * 0.82, rib1R = rr + rDir * span * 0.82, rib1U = ru + hgt * 0.14 + flap * 0.35;
    const rib2F = rf + fDir * span * 0.56, rib2R = rr + rDir * span * 0.58, rib2U = ru - hgt * 0.12 + flap * 0.1;
    const rib3F = rf + fDir * span * 0.28, rib3R = rr + rDir * span * 0.32, rib3U = ru - hgt * 0.26;
    const baseF = rf + fDir * 2.5, baseR = rr + rDir * 2.5, baseU = ru - hgt * 0.16;
    // Draw scalloped membrane in 3 triangular fan panels via curved quadratic dips!
    const panel = (af, ar, au, bf, br, bu, cf, cr, cu, dip) => {
      const steps = 10;
      for (let i = 0; i < steps; i++) {
        const u0 = i / steps, u1 = (i + 1) / steps;
        const arc = (t) => -Math.sin(t * Math.PI) * dip;
        const mf0 = bf + (cf - bf) * u0, mr0 = br + (cr - br) * u0, mu0 = bu + (cu - bu) * u0 - arc(u0);
        const mf1 = bf + (cf - bf) * u1, mr1 = br + (cr - br) * u1, mu1 = bu + (cu - bu) * u1 - arc(u1);
        plate([[af, ar, au], [mf0, mr0, mu0], [mf1, mr1, mu1]], 0.72, webRm, pid, 8);
      }
    };
    panel(elbowF, elbowR, elbowU, tipF, tipR, tipU, rib1F, rib1R, rib1U, hgt * 0.22);
    panel(elbowF, elbowR, elbowU, rib1F, rib1R, rib1U, rib2F, rib2R, rib2U, hgt * 0.20);
    panel(elbowF, elbowR, elbowU, rib2F, rib2R, rib2U, rib3F, rib3R, rib3U, hgt * 0.16);
    panel(elbowF, elbowR, elbowU, rib3F, rib3R, rib3U, baseF, baseR, baseU, hgt * 0.12);
    // Bone arm + fingers
    cap(rf, rr, ru, elbowF, elbowR, elbowU, 1.45, 1.15, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, tipF, tipR, tipU, 1.1, 0.7, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, rib1F, rib1R, rib1U, 0.85, 0.55, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, rib2F, rib2R, rib2U, 0.75, 0.5, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, rib3F, rib3R, rib3U, 0.7, 0.45, boneRm, pid, 0);
  }
  // Layered feathered angel / fallen-angel wing!
  function featherWing(rf, rr, ru, side, span, hgt, flap, rm, pid) {
    const s = side, fDir = s > 0 ? -0.60 : 0.18, rDir = s > 0 ? 0.80 : -0.98;
    const elbowF = rf + fDir * span * 0.46, elbowR = rr + rDir * span * 0.48, elbowU = ru + hgt * 0.56 + flap * 0.6;
    const tipF = rf + fDir * span, tipR = rr + rDir * span, tipU = ru + hgt * 0.62 + flap;
    cap(rf, rr, ru, elbowF, elbowR, elbowU, 2.2, 1.9, rm, pid, 0);
    cap(elbowF, elbowR, elbowU, tipF, tipR, tipU, 1.8, 1.0, rm, pid, 0);
    for (let k = 0; k < 5; k++) {
      const f = k / 4;
      const sx = rf + (tipF - rf) * (0.28 + f * 0.68);
      const sr = rr + (tipR - rr) * (0.28 + f * 0.68);
      const su = ru + hgt * (0.25 + Math.sin(f * Math.PI) * 0.35) + flap * (0.3 + f * 0.65);
      const len = hgt * (0.68 - f * 0.22);
      cap(sx, sr, su, sx + fDir * 2.5, sr + rDir * 2.2, su - len, 2.4 - f * 0.5, 1.3, rm, pid, 8);
    }
  }
  // Wide billowing cloth cape/scarf angled broadside to the iso camera!
  function cape3D(rf, rr, ru, wHalf, drop, backLen, wave, rm, pid) {
    const rows = 5;
    const pts = (i, j) => {
      const fy = i / rows, fx = j; // j: -1 far (-r) .. +1 near (+r)
      const wf = Math.sin(wave - fy * 2.4) * fy * 2.0;
      const wide = wHalf * (0.85 + fy * 0.72);
      // Keep cape broadside along (-f*0.35, +r) so both cloth drape AND emblem read big!
      return [rf - backLen * fy * 0.55 + wf * 0.4, rr + fx * wide + fy * 5.2 + wf * 0.4, ru - drop * fy];
    };
    for (let i = 0; i < rows; i++) {
      const a0 = pts(i, -1), a1 = pts(i, 1), b1 = pts(i + 1, 1), b0 = pts(i + 1, -1);
      const v0 = i / rows, v1 = (i + 1) / rows;
      plate([a0, a1, b1, b0], 0.9, (nl, u, v) => pick(rm, nl, u, v0 + v * (v1 - v0), a0[2], v0), pid, 8);
    }
  }
  function clearBuf() {
    zBuf.fill(_INF); cBuf.fill(0); pBuf.fill(0); fBuf.fill(0); oBuf.fill(0); data.fill(0);
  }
  function finish() {
    // 1px outer dark silhouette + crisp internal part creases on the *far* side of edges
    for (let y = 1; y < _S - 1; y++) {
      const row = y * _S;
      for (let x = 1; x < _S - 1; x++) {
        const i = row + x;
        const c = cBuf[i];
        if (!c) {
          const n1 = cBuf[i - 1], n2 = cBuf[i + 1], n3 = cBuf[i - _S], n4 = cBuf[i + _S];
          if (n1 || n2 || n3 || n4) {
            const ni = n1 ? i - 1 : n2 ? i + 1 : n3 ? i - _S : i + _S;
            const nf = fBuf[ni];
            if (!(nf & 16)) oBuf[i] = (nf & 2) && _GLOW ? _GLOW : K;
          }
          continue;
        }
        const f = fBuf[i], z = zBuf[i], pid = pBuf[i];
        if (f & 4) continue;
        // Mark *farther* neighbor with crisp K crease when depth jumps or strong crease flag!
        const thr = (f & 8) ? 0.9 : _CZ;
        const check = (ni) => {
          if (!cBuf[ni] || pBuf[ni] === pid || (fBuf[ni] & 4)) return;
          if (z > zBuf[ni] + thr) oBuf[ni] = K;
        };
        check(i - 1); check(i + 1); check(i - _S); check(i + _S);
      }
    }
    for (let i = 0; i < _NN; i++) {
      const col = oBuf[i] || cBuf[i];
      if (col) data[i] = _PAL[col];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % _N) + _N) % _N;
    const ph = t * Math.PI * 2 / _N;
    clearBuf();

    const flap = Math.sin(ph) * 3.8;
    const breath = Math.sin(ph - 0.3) * 1.4;

    // 1. Giant jet-black bat wings on both sides!
    batWing(-5, -6, 6, -1, 21, 19, flap * 0.85, [B, D, M], (nl, u, v) => v < 0.25 ? M : v > 0.7 ? B : D, 20);
    batWing(-5, 6, 6, 1, 23, 21, flap, [B, D, M], (nl, u, v) => v < 0.22 ? M : v > 0.7 ? B : D, 21);

    // 2. Whip tail curling out behind
    tube([[-6, 2, -6], [-13, 8, -11], [-18, 15, -9 + flap * 0.3], [-19, 19, -3 + flap * 0.5]], 2.1, 1.0, [R, E, C], 22, 8);
    plate([[-19, 19, -3 + flap * 0.5], [-17, 23, 0 + flap * 0.5], [-21, 21, -5 + flap * 0.5]], 0.8, [R, E], 22, 0);

    // 3. Sturdy digitigrade demon legs & dark hooves
    for (const [rr, pid] of [[-5.6, 13], [5.8, 14]]) {
      const fOff = rr > 0 ? 1.5 : -0.8;
      cap(fOff - 1, rr, -5, fOff + 1, rr, -13, 4.2, 3.2, [R, E, C], pid, 8);
      box(fOff + 2.2, rr, -16.5, 4.4, 3.6, 2.5, [B, D, M], pid, 8);
    }

    // 4. Muscular crimson chest expanding with breath!
    ell(0, 0, 2.5, 9.6 + breath * 0.7, 12.2 + breath * 0.5, 11.4, (nl, hf, hr, hu) => {
      if (hf > 0.72 && Math.abs(hr) < 0.08 && hu > -0.4 && hu < 0.4) return R;
      if (hf > 0.72 && Math.abs(hu + 0.05) < 0.08 && Math.abs(hr) > 0.08 && Math.abs(hr) < 0.65) return R;
      return pick([R, E, C, P], nl);
    }, 10, 8);
    box(0, 0, -6.5, 8.2, 9.4, 2.2, [B, D], 11, 8);
    dot3(8.5, 0, -6.5, M, 11, 4, 1.0, 1);

    // 5. Powerful muscular arms & clawed fists (no weapons!)
    for (const [s, pid] of [[-1, 15], [1, 16]]) {
      cap(0, s * 10.5, 7.5, 3.5, s * 14.5, -2.5, 4.2, 3.5, [R, E, C, P], pid, 8);
      ell(4.2, s * 15.0, -4.5, 3.8, 3.6, 3.4, [R, E, C], pid, 8);
      dot3(7.4, s * 16.0, -5.8, H, pid, 4, 0.9, 0);
      dot3(7.4, s * 14.0, -6.0, H, pid, 4, 0.9, 0);
    }

    // 6. Fierce horned demon head with burning yellow eyes!
    const hu = 16.5 + breath * 0.4;
    ell(1.5, 0, hu, 8.4, 9.2, 8.4, [R, E, C, P], 17, 8);
    tube([[0, 6.2, hu + 4.5], [-2, 10.5, hu + 10.5], [1, 9.5, hu + 16.0]], 2.1, 0.7, [h, H], 18, 8);
    tube([[0, -6.2, hu + 4.5], [-2, -10.5, hu + 10.5], [1, -9.5, hu + 16.0]], 2.0, 0.7, [h, H], 19, 8);
    // Burning yellow eyes + angry brow + fangs
    for (const rp of [3.2, -3.0]) {
      dot3(9.4, rp, hu + 0.5, Y, 17, 4, 1.5, 1);
      dot3(9.7, rp, hu + 0.6, y, 17, 4, 1.7, 0);
    }
    dot3(9.4, 1.0, hu - 3.6, K, 17, 4, 1.6, 1);
    dot3(9.6, 2.0, hu - 3.2, W, 17, 4, 1.8, 0);
    dot3(9.6, -0.5, hu - 3.2, W, 17, 4, 1.8, 0);
  
    return finish();
  };
})();
return archdemon_iso;
},
function(){
const elderdragon_iso = (() => {
  // 古竜　12fps・48コマ
  const _S = 84, _N = 48, _NN = _S * _S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = new Uint32Array(img.data.buffer);
  const _PAL = new Uint32Array([0x0,0xff180f24,0xfffdfeff,0xff26145e,0xff34228f,0xff453ac4,0xff2088c9,0xff54d3ff,0xffa8f4ff,0xfff2e6dc,0xffc9b09f]);
  const K=1,W=2,R=3,E=4,C=5,G=6,Y=7,y=8,S=9,s=10;
  const zBuf = new Float32Array(_NN);
  const cBuf = new Uint8Array(_NN);
  const pBuf = new Uint8Array(_NN);
  const fBuf = new Uint8Array(_NN);
  const oBuf = new Uint8Array(_NN);
  const _INF = -1e9;
  const _GLOW = 0;
  const _CZ = 2.6;

  let _cx = 42, _cy = 47, _sc = 1.15;
  let Xf, Xr, Xu, Yf, Yr, Yu, Zf, Zr, Zu;
  // Light from upper-left-front in screen space (x right, y up, z toward camera)
  const _Llen = Math.hypot(-0.52, 0.62, 0.59);
  const Lx = -0.52 / _Llen, Ly = 0.62 / _Llen, Lz = 0.59 / _Llen;

  function setCam(yawD, pitchD, sc, ox, oy) {
    const ya = yawD * Math.PI / 180, pi = pitchD * Math.PI / 180;
    const sy = Math.sin(ya), cy = Math.cos(ya), sp = Math.sin(pi), cp = Math.cos(pi);
    Xf = sy; Xr = -cy; Xu = 0;
    Yf = -cy * sp; Yr = -sy * sp; Yu = cp;
    Zf = cy * cp; Zr = sy * cp; Zu = sp;
    if (sc !== undefined) _sc = sc;
    if (ox !== undefined) _cx = ox;
    if (oy !== undefined) _cy = oy;
  }
  setCam(38, 27, 1.15, 42, 47);

  function proj(f, r, u) {
    return [_cx + (f * Xf + r * Xr + u * Xu) * _sc, _cy - (f * Yf + r * Yr + u * Yu) * _sc, f * Zf + r * Zr + u * Zu];
  }
  function shade4(nl, d, m, l, h) {
    return nl > 0.78 ? h : nl > 0.40 ? l : nl > 0.06 ? m : d;
  }
  function shade3(nl, d, m, l) {
    return nl > 0.52 ? l : nl > 0.12 ? m : d;
  }
  function pick(rm, nl, a, b, c, d) {
    if (typeof rm === "function") return rm(nl, a, b, c, d);
    if (typeof rm === "number") return rm;
    const n = rm.length;
    if (n === 1) return rm[0];
    if (n === 2) return nl > 0.32 ? rm[1] : rm[0];
    if (n === 3) return nl > 0.52 ? rm[2] : nl > 0.12 ? rm[1] : rm[0];
    return nl > 0.78 ? rm[3] : nl > 0.40 ? rm[2] : nl > 0.06 ? rm[1] : rm[0];
  }
  function putZ(i, z, col, pid, fl) {
    if (!col || z <= zBuf[i]) return;
    zBuf[i] = z; cBuf[i] = col; pBuf[i] = pid; fBuf[i] = fl;
  }
  function putPix(sx, sy, z, col, pid, fl) {
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 1 || iy < 1 || ix >= _S - 1 || iy >= _S - 1) return;
    putZ(iy * _S + ix, z, col, pid, fl);
  }
  function makeRot(ry, rp, rr) {
    const cy = Math.cos(ry || 0), sy = Math.sin(ry || 0);
    const cp = Math.cos(rp || 0), sp = Math.sin(rp || 0);
    const cr = Math.cos(rr || 0), sr = Math.sin(rr || 0);
    // R = Rz(ry) * Ry(rp) * Rx(rr)
    return [
      cy * cp, cy * sp * sr - sy * cr, cy * sp * cr + sy * sr,
      sy * cp, sy * sp * sr + cy * cr, sy * sp * cr - cy * sr,
      -sp, cp * sr, cp * cr
    ];
  }
  function ell(cf, cr, cu, rf, rr, ru, rm, pid, fl = 0, ry = 0, rp = 0, rl = 0) {
    const hasR = ry || rp || rl;
    let m0 = 1, m1 = 0, m2 = 0, m3 = 0, m4 = 1, m5 = 0, m6 = 0, m7 = 0, m8 = 1;
    if (hasR) { const M = makeRot(ry, rp, rl); m0 = M[0]; m1 = M[1]; m2 = M[2]; m3 = M[3]; m4 = M[4]; m5 = M[5]; m6 = M[6]; m7 = M[7]; m8 = M[8]; }
    const cx0 = _cx + (cf * Xf + cr * Xr + cu * Xu) * _sc;
    const cy0 = _cy - (cf * Yf + cr * Yr + cu * Yu) * _sc;
    const cz0 = cf * Zf + cr * Zr + cu * Zu;
    const Rmax = Math.max(rf, rr, ru) * _sc + 1.5;
    const x0 = Math.max(1, Math.floor(cx0 - Rmax)), x1 = Math.min(_S - 2, Math.ceil(cx0 + Rmax));
    const y0 = Math.max(1, Math.floor(cy0 - Rmax)), y1 = Math.min(_S - 2, Math.ceil(cy0 + Rmax));
    const irf = 1 / rf, irr = 1 / rr, iru = 1 / ru;
    // Ray dir in local coords
    const df = Zf, dr = Zr, du = Zu;
    const ldf = (m0 * df + m3 * dr + m6 * du) * irf;
    const ldr = (m1 * df + m4 * dr + m7 * du) * irr;
    const ldu = (m2 * df + m5 * dr + m8 * du) * iru;
    const aq = ldf * ldf + ldr * ldr + ldu * ldu;
    const isc = 1 / _sc;
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf;
        const qr = sxv * Xr + syv * Yr;
        const qu = sxv * Xu + syv * Yu;
        const lqf = (m0 * qf + m3 * qr + m6 * qu) * irf;
        const lqr = (m1 * qf + m4 * qr + m7 * qu) * irr;
        const lqu = (m2 * qf + m5 * qr + m8 * qu) * iru;
        const bq = lqf * ldf + lqr * ldr + lqu * ldu;
        const cq = lqf * lqf + lqr * lqr + lqu * lqu - 1;
        const disc = bq * bq - aq * cq;
        if (disc < 0) continue;
        const t = (-bq + Math.sqrt(disc)) / aq;
        const z = cz0 + t;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const hf = lqf + ldf * t, hr = lqr + ldr * t, hu = lqu + ldu * t;
        const nlf = hf * irf, nlr = hr * irr, nlu = hu * iru;
        const wf = m0 * nlf + m1 * nlr + m2 * nlu;
        const wr = m3 * nlf + m4 * nlr + m5 * nlu;
        const wu = m6 * nlf + m7 * nlr + m8 * nlu;
        const invN = 1 / Math.hypot(wf, wr, wu);
        const nx = (wf * Xf + wr * Xr + wu * Xu) * invN;
        const ny = (wf * Yf + wr * Yr + wu * Yu) * invN;
        const nz = (wf * Zf + wr * Zr + wu * Zu) * invN;
        const nl = nx * Lx + ny * Ly + nz * Lz;
        const col = pick(rm, nl, hf, hr, hu, z);
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  function box(cf, cr, cu, hf, hr, hu, rm, pid, fl = 0, ry = 0, rp = 0, rl = 0) {
    const M = makeRot(ry, rp, rl);
    const m0 = M[0], m1 = M[1], m2 = M[2], m3 = M[3], m4 = M[4], m5 = M[5], m6 = M[6], m7 = M[7], m8 = M[8];
    const cx0 = _cx + (cf * Xf + cr * Xr + cu * Xu) * _sc;
    const cy0 = _cy - (cf * Yf + cr * Yr + cu * Yu) * _sc;
    const cz0 = cf * Zf + cr * Zr + cu * Zu;
    const Rmax = Math.hypot(hf, hr, hu) * _sc + 1.5;
    const x0 = Math.max(1, Math.floor(cx0 - Rmax)), x1 = Math.min(_S - 2, Math.ceil(cx0 + Rmax));
    const y0 = Math.max(1, Math.floor(cy0 - Rmax)), y1 = Math.min(_S - 2, Math.ceil(cy0 + Rmax));
    const df = Zf, dr = Zr, du = Zu;
    const ldf = m0 * df + m3 * dr + m6 * du;
    const ldr = m1 * df + m4 * dr + m7 * du;
    const ldu = m2 * df + m5 * dr + m8 * du;
    const isc = 1 / _sc;
    const he = [hf, hr, hu], ld = [ldf, ldr, ldu];
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf, qr = sxv * Xr + syv * Yr, qu = sxv * Xu + syv * Yu;
        const lq = [m0 * qf + m3 * qr + m6 * qu, m1 * qf + m4 * qr + m7 * qu, m2 * qf + m5 * qr + m8 * qu];
        let tMin = -1e9, tMax = 1e9, hitAx = 0, hitSg = 1;
        for (let k = 0; k < 3; k++) {
          const d = ld[k], q = lq[k], h = he[k];
          if (Math.abs(d) < 1e-6) {
            if (q < -h || q > h) { tMin = 1e9; break; }
          } else {
            let t1 = (-h - q) / d, t2 = (h - q) / d, sg = -1;
            if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; sg = 1; }
            if (t1 > tMin) { tMin = t1; hitAx = k; hitSg = sg; }
            if (t2 < tMax) tMax = t2;
            if (tMin > tMax) break;
          }
        }
        if (tMin > tMax) continue;
        // Front face is tMax (ray runs along +camZ toward viewer!)
        // Wait: tMin is far exit, tMax is near hit! Re-find near face:
        const z = cz0 + tMax;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const pf = lq[0] + ld[0] * tMax, pr = lq[1] + ld[1] * tMax, pu = lq[2] + ld[2] * tMax;
        let ax = 0, sg = 1, best = 1e9;
        const df0 = Math.abs(Math.abs(pf) - hf), dr0 = Math.abs(Math.abs(pr) - hr), du0 = Math.abs(Math.abs(pu) - hu);
        if (df0 <= dr0 && df0 <= du0) { ax = 0; sg = pf >= 0 ? 1 : -1; best = df0; }
        else if (dr0 <= du0) { ax = 1; sg = pr >= 0 ? 1 : -1; best = dr0; }
        else { ax = 2; sg = pu >= 0 ? 1 : -1; best = du0; }
        const nlf = ax === 0 ? sg : 0, nlr = ax === 1 ? sg : 0, nlu = ax === 2 ? sg : 0;
        const wf = m0 * nlf + m1 * nlr + m2 * nlu;
        const wr = m3 * nlf + m4 * nlr + m5 * nlu;
        const wu = m6 * nlf + m7 * nlr + m8 * nlu;
        const nl = (wf * Xf + wr * Xr + wu * Xu) * Lx + (wf * Yf + wr * Yr + wu * Yu) * Ly + (wf * Zf + wr * Zr + wu * Zu) * Lz;
        const fid = ax === 0 ? sg : ax === 1 ? 2 * sg : 3 * sg;
        const col = pick(rm, nl, fid, pf / Math.max(0.01, hf), pr / Math.max(0.01, hr), pu / Math.max(0.01, hu));
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  // Exact ray-frustum (tapered cylinder/cone) from A to B with radii r1, r2
  function cyl(f1, r1, u1, f2, r2, u2, rad1, rad2, rm, pid, fl = 0, cap1 = 1, cap2 = 1) {
    const af = f2 - f1, ar = r2 - r1, au = u2 - u1;
    const len = Math.hypot(af, ar, au);
    if (len < 1e-4) { ell(f1, r1, u1, rad1, rad1, rad1, rm, pid, fl); return; }
    const tf = af / len, tr = ar / len, tu = au / len;
    // Build orthonormal tangent frame (ef,er,eu) & (bf,br,bu)
    let uf = 0, ur = 0, uu = 1;
    if (Math.abs(tu) > 0.9) { uf = 1; ur = 0; uu = 0; }
    let ef = ur * tu - uu * tr, er = uu * tf - uf * tu, eu = uf * tr - ur * tf;
    const el = Math.hypot(ef, er, eu); ef /= el; er /= el; eu /= el;
    const bf = tr * eu - tu * er, br = tu * ef - tf * eu, bu = tf * er - tr * ef;
    const p1 = proj(f1, r1, u1), p2 = proj(f2, r2, u2);
    const pad = Math.max(rad1, rad2) * _sc + 2;
    const x0 = Math.max(1, Math.floor(Math.min(p1[0], p2[0]) - pad)), x1 = Math.min(_S - 2, Math.ceil(Math.max(p1[0], p2[0]) + pad));
    const y0 = Math.max(1, Math.floor(Math.min(p1[1], p2[1]) - pad)), y1 = Math.min(_S - 2, Math.ceil(Math.max(p1[1], p2[1]) + pad));
    const cf = (f1 + f2) * 0.5, cr = (r1 + r2) * 0.5, cu = (u1 + u2) * 0.5;
    const cx0 = _cx + (cf * Xf + cr * Xr + cu * Xu) * _sc;
    const cy0 = _cy - (cf * Yf + cr * Yr + cu * Yu) * _sc;
    const cz0 = cf * Zf + cr * Zr + cu * Zu;
    const hlen = len * 0.5, drad = (rad2 - rad1) / len, rmid = (rad1 + rad2) * 0.5;
    const isc = 1 / _sc;
    const dt = Zf * tf + Zr * tr + Zu * tu;
    const de = Zf * ef + Zr * er + Zu * eu;
    const db = Zf * bf + Zr * br + Zu * bu;
    const aq = de * de + db * db - drad * drad * dt * dt;
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf, qr = sxv * Xr + syv * Yr, qu = sxv * Xu + syv * Yu;
        const qt = qf * tf + qr * tr + qu * tu;
        const qe = qf * ef + qr * er + qu * eu;
        const qb = qf * bf + qr * br + qu * bu;
        let bestT = -1e9, hit = 0, nhf = 0, nhr = 0, nhu = 0, huFrac = 0, ang = 0;
        // Side cone/cylinder hit (largest valid t = closest to viewer)
        const r0q = rmid + drad * qt;
        const bq = qe * de + qb * db - r0q * drad * dt;
        const cq = qe * qe + qb * qb - r0q * r0q;
        if (Math.abs(aq) > 1e-6) {
          const disc = bq * bq - aq * cq;
          if (disc >= 0) {
            const sd = Math.sqrt(disc);
            for (let k = 0; k < 2; k++) {
              const tt = (-bq + (k === 0 ? sd : -sd)) / aq;
              const s = qt + dt * tt;
              if (s >= -hlen && s <= hlen && tt > bestT) {
                bestT = tt; hit = 1;
                const pe = qe + de * tt, pb = qb + db * tt;
                const pl = Math.hypot(pe, pb) || 1;
                const ne = pe / pl, nb = pb / pl, nt = -drad;
                const nl0 = Math.hypot(1, drad);
                nhf = (ne * ef + nb * bf + nt * tf) / nl0;
                nhr = (ne * er + nb * br + nt * tr) / nl0;
                nhu = (ne * eu + nb * bu + nt * tu) / nl0;
                huFrac = (s + hlen) / len;
                ang = Math.atan2(pb, pe);
                break;
              }
            }
          }
        }
        // End caps
        if (Math.abs(dt) > 1e-6) {
          if (cap1) {
            const tc = (-hlen - qt) / dt;
            if (tc > bestT) {
              const pe = qe + de * tc, pb = qb + db * tc;
              if (pe * pe + pb * pb <= rad1 * rad1) {
                bestT = tc; hit = 2; nhf = -tf; nhr = -tr; nhu = -tu; huFrac = 0; ang = Math.atan2(pb, pe);
              }
            }
          }
          if (cap2) {
            const tc = (hlen - qt) / dt;
            if (tc > bestT) {
              const pe = qe + de * tc, pb = qb + db * tc;
              if (pe * pe + pb * pb <= rad2 * rad2) {
                bestT = tc; hit = 3; nhf = tf; nhr = tr; nhu = tu; huFrac = 1; ang = Math.atan2(pb, pe);
              }
            }
          }
        }
        if (!hit) continue;
        const z = cz0 + bestT;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const nl = (nhf * Xf + nhr * Xr + nhu * Xu) * Lx + (nhf * Yf + nhr * Yr + nhu * Yu) * Ly + (nhf * Zf + nhr * Zr + nhu * Zu) * Lz;
        const col = pick(rm, nl, huFrac, hit, ang, z);
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  function cap(f1, r1, u1, f2, r2, u2, rad1, rad2, rm, pid, fl = 0) {
    cyl(f1, r1, u1, f2, r2, u2, rad1, rad2, rm, pid, fl, 0, 0);
    ell(f1, r1, u1, rad1, rad1, rad1, rm, pid, fl);
    if (f1 !== f2 || r1 !== r2 || u1 !== u2 || rad1 !== rad2) {
      ell(f2, r2, u2, rad2, rad2, rad2, rm, pid, fl);
    }
  }
  function tube(pts, rA, rB, rm, pid, fl = 0) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[i + 1];
      const r1 = rA + (rB - rA) * (i / n);
      const r2 = rA + (rB - rA) * ((i + 1) / n);
      cap(a[0], a[1], a[2], b[0], b[1], b[2], r1, r2, rm, pid, fl);
    }
  }
  // 3D thick polygon slab (wings, capes, scarves, horns, bangs, collars, ears)
  function plate(pts, halfT, rm, pid, fl = 0) {
    const n = pts.length;
    if (n < 3) return;
    const p0 = pts[0], p1 = pts[1], p2 = pts[2];
    let ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
    let ax = p2[0] - p0[0], ay = p2[1] - p0[1], az = p2[2] - p0[2];
    let nf = uy * az - uz * ay, nr = uz * ax - ux * az, nu = ux * ay - uy * ax;
    const nl0 = Math.hypot(nf, nr, nu) || 1; nf /= nl0; nr /= nl0; nu /= nl0;
    // Flip normal to face viewer
    const ndz = nf * Zf + nr * Zr + nu * Zu;
    if (ndz < 0) { nf = -nf; nr = -nr; nu = -nu; }
    const vf = nr * uz - nu * uy, vr = nu * ux - nf * uz, vu = nf * uy - nr * ux;
    // Project 2D bounds + store polygon 2D coords
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    let minU = 1e9, maxU = -1e9, minV = 1e9, maxV = -1e9;
    const pu2 = new Float32Array(n), pv2 = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const sp = proj(p[0], p[1], p[2]);
      if (sp[0] < minX) minX = sp[0]; if (sp[0] > maxX) maxX = sp[0];
      if (sp[1] < minY) minY = sp[1]; if (sp[1] > maxY) maxY = sp[1];
      const dx = p[0] - p0[0], dy = p[1] - p0[1], dz = p[2] - p0[2];
      const u = dx * ux + dy * uy + dz * uz;
      const v = dx * vf + dy * vr + dz * vu;
      pu2[i] = u; pv2[i] = v;
      if (u < minU) minU = u; if (u > maxU) maxU = u;
      if (v < minV) minV = v; if (v > maxV) maxV = v;
    }
    const pad = Math.max(1, halfT * _sc + 1);
    const x0 = Math.max(1, Math.floor(minX - pad)), x1 = Math.min(_S - 2, Math.ceil(maxX + pad));
    const y0 = Math.max(1, Math.floor(minY - pad)), y1 = Math.min(_S - 2, Math.ceil(maxY + pad));
    const cx0 = _cx + (p0[0] * Xf + p0[1] * Xr + p0[2] * Xu) * _sc;
    const cy0 = _cy - (p0[0] * Yf + p0[1] * Yr + p0[2] * Yu) * _sc;
    const cz0 = p0[0] * Zf + p0[1] * Zr + p0[2] * Zu;
    const denom = nf * Zf + nr * Zr + nu * Zu;
    if (Math.abs(denom) < 0.08) return;
    const nlBase = (nf * Xf + nr * Xr + nu * Xu) * Lx + (nf * Yf + nr * Yr + nu * Yu) * Ly + denom * Lz;
    const isc = 1 / _sc;
    const wu = Math.max(1, maxU - minU), wv = Math.max(1, maxV - minV);
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf, qr = sxv * Xr + syv * Yr, qu = sxv * Xu + syv * Yu;
        const t = (halfT - (qf * nf + qr * nr + qu * nu)) / denom;
        const z = cz0 + t;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const hf = qf + Zf * t, hr = qr + Zr * t, hu = qu + Zu * t;
        const u = hf * ux + hr * uy + hu * uz;
        const v = hf * vf + hr * vr + hu * vu;
        let inside = false;
        for (let a = 0, b = n - 1; a < n; b = a++) {
          const va = pv2[a], vb = pv2[b];
          if ((va > v) !== (vb > v) && u < (pu2[b] - pu2[a]) * (v - va) / (vb - va) + pu2[a]) inside = !inside;
        }
        if (!inside) continue;
        const col = pick(rm, nlBase, (u - minU) / wu, (v - minV) / wv, hf, hu);
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  function ring(cf, cr, cu, R, rTube, af, ar, au, rm, pid, fl = 0, steps = 28, skipFn = null, wobFn = null) {
    const al = Math.hypot(af, ar, au) || 1;
    const nf = af / al, nr = ar / al, nu = au / al;
    let tf = 0, tr = 0, tu = 1;
    if (Math.abs(nu) > 0.9) { tf = 1; tr = 0; tu = 0; }
    let ef = tr * nu - tu * nr, er = tu * nf - tf * nu, eu = tf * nr - tr * nf;
    const el = Math.hypot(ef, er, eu); ef /= el; er /= el; eu /= el;
    const bf = nr * eu - nu * er, br = nu * ef - nf * eu, bu = nf * er - nr * ef;
    for (let i = 0; i < steps; i++) {
      if (skipFn && skipFn(i, steps)) continue;
      const a = i * Math.PI * 2 / steps;
      const j = wobFn ? wobFn(a, i) : 0;
      const rr = R + j;
      const ca = Math.cos(a) * rr, sa = Math.sin(a) * rr;
      ell(cf + ef * ca + bf * sa, cr + er * ca + br * sa, cu + eu * ca + bu * sa, rTube, rTube, rTube, rm, pid, fl);
    }
  }
  // Projected pixel stamp on an existing part (or free-floating sparkle)
  function dot3(f, r, u, col, pid = 0, fl = 4, zBias = 0.6, rad = 0) {
    const p = proj(f, r, u);
    const ix = Math.round(p[0]), iy = Math.round(p[1]), zz = p[2] + zBias;
    for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) {
      if (rad > 0 && dx * dx + dy * dy > rad * rad + 0.35) continue;
      const px = ix + dx, py = iy + dy;
      if (px < 1 || py < 1 || px >= _S - 1 || py >= _S - 1) continue;
      const i = py * _S + px;
      if (zz > zBuf[i]) { zBuf[i] = zz; cBuf[i] = col; if (pid) pBuf[i] = pid; fBuf[i] = fl; }
    }
  }
  function spark3(f, r, u, rad, c1, c2, pid = 250) {
    const p = proj(f, r, u);
    const ix = Math.round(p[0]), iy = Math.round(p[1]), zz = p[2] + 2.5;
    for (let d = -rad; d <= rad; d++) {
      const col = Math.abs(d) <= 1 ? c1 : c2;
      if (ix + d >= 1 && ix + d < _S - 1 && iy >= 1 && iy < _S - 1) {
        const i = iy * _S + ix + d; if (zz > zBuf[i]) { zBuf[i] = zz; cBuf[i] = col; pBuf[i] = pid; fBuf[i] = 18; }
      }
      if (ix >= 1 && ix < _S - 1 && iy + d >= 1 && iy + d < _S - 1) {
        const i = (iy + d) * _S + ix; if (zz > zBuf[i]) { zBuf[i] = zz; cBuf[i] = col; pBuf[i] = pid; fBuf[i] = 18; }
      }
    }
  }
  // Crisp quarter-view chibi face stamped strictly onto visible pixels of headPid!
  function face3(hf, hr, hu, rF, blink, iris, irisHi, whiteC, blushC, mouth = 1, angry = 0, happy = 0, headPid = 10, yawOff = 0) {
    const paintIfHead = (px, py, ez, col, force = 0) => {
      if (px < 1 || px >= _S - 1 || py < 1 || py >= _S - 1) return;
      const i = py * _S + px;
      if (pBuf[i] === headPid || (force && ez > zBuf[i] - 0.8)) {
        cBuf[i] = col; zBuf[i] = Math.max(zBuf[i], ez); fBuf[i] = 4;
      }
    };
    const eyeAt = (rPos, isFar) => {
      // Shift eye anchor slightly inward on skull surface so eyes sit centered on visible face!
      const p = proj(hf + rF * 0.86, hr + rPos, hu);
      const ex = Math.round(p[0]), ey = Math.round(p[1]), ez = p[2] + 1.8;
      const ew = isFar ? 2 : 3;
      if (blink) {
        for (let dx = -1; dx < ew; dx++) paintIfHead(ex + dx, ey + 1, ez, K);
        return;
      }
      if (happy) {
        const pts = isFar ? [[-1, 1], [0, 0], [1, 1]] : [[-1, 1], [0, 0], [1, 0], [2, 1]];
        for (const [dx, dy] of pts) paintIfHead(ex + dx, ey + dy, ez, K);
        return;
      }
      for (let dy = -2; dy <= 1; dy++) {
        for (let dx = 0; dx < ew; dx++) {
          let c = K;
          if (dy === 1) c = (dx === 1 || (ew === 2 && dx === 0)) ? irisHi : iris;
          if (dy === 0) c = dx === 0 ? whiteC : iris;
          if (dy === -1 && dx === 0 && !isFar) c = whiteC;
          paintIfHead(ex + dx - 1, ey + dy, ez, c);
        }
      }
      if (angry) {
        const sgn = isFar ? -1 : 1;
        for (let k = 0; k <= ew; k++) {
          paintIfHead(ex - 1 + k, ey - 3 + (sgn > 0 ? Math.floor(k / 2) : Math.floor((ew - k) / 2)), ez, K);
        }
      }
    };
    eyeAt(3.6 + yawOff, 0);
    eyeAt(-3.1 + yawOff, 1);
    if (blushC) {
      for (const rp of [5.8 + yawOff, -4.8 + yawOff]) {
        const bp = proj(hf + rF * 0.80, hr + rp, hu - 2.6);
        const bx = Math.round(bp[0]), by = Math.round(bp[1]), bz = bp[2] + 1.5;
        paintIfHead(bx, by, bz, blushC);
        paintIfHead(bx + 1, by, bz, blushC);
      }
    }
    if (mouth) {
      const mp = proj(hf + rF * 0.90, hr + yawOff + 0.1, hu - 3.6);
      const mx = Math.round(mp[0]), my = Math.round(mp[1]), mz = mp[2] + 1.6;
      if (mouth === 1) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my, mz, K); paintIfHead(mx + 1, my - 1, mz, K);
      } else if (mouth === 2) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my, mz, K); paintIfHead(mx + 1, my, mz, K);
        paintIfHead(mx, my + 1, mz, blushC || K);
      } else if (mouth === 3) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my, mz, K);
      } else if (mouth === 4) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my - 1, mz, K);
      }
    }
  }
  // Curved scalloped bat / dragon wing extruded from rib segments (zero edge-on flatness!)
  function batWing(rf, rr, ru, side, span, hgt, flap, boneRm, webRm, pid) {
    // side = +1 (near/+r), -1 (far/-r). Spreads back-left (-f, side*+r) so silhouette reads big!
    const s = side;
    const fDir = s > 0 ? -0.62 : 0.18, rDir = s > 0 ? 0.78 : -0.98;
    const elbowF = rf + fDir * span * 0.42, elbowR = rr + rDir * span * 0.45, elbowU = ru + hgt * 0.68 + flap * 0.65;
    const tipF = rf + fDir * span, tipR = rr + rDir * span, tipU = ru + hgt * 0.85 + flap;
    const rib1F = rf + fDir * span * 0.82, rib1R = rr + rDir * span * 0.82, rib1U = ru + hgt * 0.14 + flap * 0.35;
    const rib2F = rf + fDir * span * 0.56, rib2R = rr + rDir * span * 0.58, rib2U = ru - hgt * 0.12 + flap * 0.1;
    const rib3F = rf + fDir * span * 0.28, rib3R = rr + rDir * span * 0.32, rib3U = ru - hgt * 0.26;
    const baseF = rf + fDir * 2.5, baseR = rr + rDir * 2.5, baseU = ru - hgt * 0.16;
    // Draw scalloped membrane in 3 triangular fan panels via curved quadratic dips!
    const panel = (af, ar, au, bf, br, bu, cf, cr, cu, dip) => {
      const steps = 10;
      for (let i = 0; i < steps; i++) {
        const u0 = i / steps, u1 = (i + 1) / steps;
        const arc = (t) => -Math.sin(t * Math.PI) * dip;
        const mf0 = bf + (cf - bf) * u0, mr0 = br + (cr - br) * u0, mu0 = bu + (cu - bu) * u0 - arc(u0);
        const mf1 = bf + (cf - bf) * u1, mr1 = br + (cr - br) * u1, mu1 = bu + (cu - bu) * u1 - arc(u1);
        plate([[af, ar, au], [mf0, mr0, mu0], [mf1, mr1, mu1]], 0.72, webRm, pid, 8);
      }
    };
    panel(elbowF, elbowR, elbowU, tipF, tipR, tipU, rib1F, rib1R, rib1U, hgt * 0.22);
    panel(elbowF, elbowR, elbowU, rib1F, rib1R, rib1U, rib2F, rib2R, rib2U, hgt * 0.20);
    panel(elbowF, elbowR, elbowU, rib2F, rib2R, rib2U, rib3F, rib3R, rib3U, hgt * 0.16);
    panel(elbowF, elbowR, elbowU, rib3F, rib3R, rib3U, baseF, baseR, baseU, hgt * 0.12);
    // Bone arm + fingers
    cap(rf, rr, ru, elbowF, elbowR, elbowU, 1.45, 1.15, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, tipF, tipR, tipU, 1.1, 0.7, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, rib1F, rib1R, rib1U, 0.85, 0.55, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, rib2F, rib2R, rib2U, 0.75, 0.5, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, rib3F, rib3R, rib3U, 0.7, 0.45, boneRm, pid, 0);
  }
  // Layered feathered angel / fallen-angel wing!
  function featherWing(rf, rr, ru, side, span, hgt, flap, rm, pid) {
    const s = side, fDir = s > 0 ? -0.60 : 0.18, rDir = s > 0 ? 0.80 : -0.98;
    const elbowF = rf + fDir * span * 0.46, elbowR = rr + rDir * span * 0.48, elbowU = ru + hgt * 0.56 + flap * 0.6;
    const tipF = rf + fDir * span, tipR = rr + rDir * span, tipU = ru + hgt * 0.62 + flap;
    cap(rf, rr, ru, elbowF, elbowR, elbowU, 2.2, 1.9, rm, pid, 0);
    cap(elbowF, elbowR, elbowU, tipF, tipR, tipU, 1.8, 1.0, rm, pid, 0);
    for (let k = 0; k < 5; k++) {
      const f = k / 4;
      const sx = rf + (tipF - rf) * (0.28 + f * 0.68);
      const sr = rr + (tipR - rr) * (0.28 + f * 0.68);
      const su = ru + hgt * (0.25 + Math.sin(f * Math.PI) * 0.35) + flap * (0.3 + f * 0.65);
      const len = hgt * (0.68 - f * 0.22);
      cap(sx, sr, su, sx + fDir * 2.5, sr + rDir * 2.2, su - len, 2.4 - f * 0.5, 1.3, rm, pid, 8);
    }
  }
  // Wide billowing cloth cape/scarf angled broadside to the iso camera!
  function cape3D(rf, rr, ru, wHalf, drop, backLen, wave, rm, pid) {
    const rows = 5;
    const pts = (i, j) => {
      const fy = i / rows, fx = j; // j: -1 far (-r) .. +1 near (+r)
      const wf = Math.sin(wave - fy * 2.4) * fy * 2.0;
      const wide = wHalf * (0.85 + fy * 0.72);
      // Keep cape broadside along (-f*0.35, +r) so both cloth drape AND emblem read big!
      return [rf - backLen * fy * 0.55 + wf * 0.4, rr + fx * wide + fy * 5.2 + wf * 0.4, ru - drop * fy];
    };
    for (let i = 0; i < rows; i++) {
      const a0 = pts(i, -1), a1 = pts(i, 1), b1 = pts(i + 1, 1), b0 = pts(i + 1, -1);
      const v0 = i / rows, v1 = (i + 1) / rows;
      plate([a0, a1, b1, b0], 0.9, (nl, u, v) => pick(rm, nl, u, v0 + v * (v1 - v0), a0[2], v0), pid, 8);
    }
  }
  function clearBuf() {
    zBuf.fill(_INF); cBuf.fill(0); pBuf.fill(0); fBuf.fill(0); oBuf.fill(0); data.fill(0);
  }
  function finish() {
    // 1px outer dark silhouette + crisp internal part creases on the *far* side of edges
    for (let y = 1; y < _S - 1; y++) {
      const row = y * _S;
      for (let x = 1; x < _S - 1; x++) {
        const i = row + x;
        const c = cBuf[i];
        if (!c) {
          const n1 = cBuf[i - 1], n2 = cBuf[i + 1], n3 = cBuf[i - _S], n4 = cBuf[i + _S];
          if (n1 || n2 || n3 || n4) {
            const ni = n1 ? i - 1 : n2 ? i + 1 : n3 ? i - _S : i + _S;
            const nf = fBuf[ni];
            if (!(nf & 16)) oBuf[i] = (nf & 2) && _GLOW ? _GLOW : K;
          }
          continue;
        }
        const f = fBuf[i], z = zBuf[i], pid = pBuf[i];
        if (f & 4) continue;
        // Mark *farther* neighbor with crisp K crease when depth jumps or strong crease flag!
        const thr = (f & 8) ? 0.9 : _CZ;
        const check = (ni) => {
          if (!cBuf[ni] || pBuf[ni] === pid || (fBuf[ni] & 4)) return;
          if (z > zBuf[ni] + thr) oBuf[ni] = K;
        };
        check(i - 1); check(i + 1); check(i - _S); check(i + _S);
      }
    }
    for (let i = 0; i < _NN; i++) {
      const col = oBuf[i] || cBuf[i];
      if (col) data[i] = _PAL[col];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % _N) + _N) % _N;
    const ph = t * Math.PI * 2 / _N;
    clearBuf();

    const flap = Math.sin(ph) * 4.2;
    const breath = Math.sin(ph - 0.5) * 1.4;
    const tWag = Math.sin(ph) * 2.8;

    tube([
      [-8, 0, -5], [-16, 4, -8], [-22, 10, -10 + tWag * 0.4],
      [-26, 16, -6 + tWag * 0.7], [-24, 21, 0 + tWag]
    ], 5.6, 1.8, [R, E, C], 20, 8);
    plate([[-23, 20, 0 + tWag], [-21, 25, 4 + tWag], [-19, 22, -3 + tWag]], 1.1, [G, Y, y], 21, 8);

    batWing(-2, -6, 6, -1, 18, 17, flap * 0.75, [R, E, C], (nl, u, v) => v < 0.25 ? Y : u > 0.65 ? G : E, 22);
    batWing(-2, 6, 7, 1, 23, 20, flap, [R, E, C], (nl, u, v) => v < 0.24 ? y : v < 0.52 ? Y : G, 23);

    cap(-5, -7, -6, -4, -9, -15, 4.4, 3.2, [R, E, C], 12, 0);
    ell(-2, -9.5, -16.5, 4.8, 3.2, 2.5, [R, E, C], 12, 8);
    cap(4, -6.5, -6, 6, -8, -14.5, 3.8, 2.9, [R, E, C], 13, 0);
    ell(8, -8, -15.5, 4.4, 3.0, 2.3, [R, E, C], 13, 8);
    cap(-5, 7, -6, -3, 9, -15, 4.8, 3.5, [R, E, C], 14, 0);
    ell(-1, 9.5, -16.5, 5.2, 3.4, 2.6, [R, E, C], 14, 8);
    dot3(3.5, 11, -17.5, Y, 14, 4, 0.9, 0); dot3(3.5, 8.5, -17.5, y, 14, 4, 0.9, 0);
    cap(5, 6.5, -6, 8, 7.5, -15, 4.2, 3.1, [R, E, C], 15, 0);
    ell(10.5, 7.5, -16.2, 4.6, 3.2, 2.4, [R, E, C], 15, 8);
    dot3(14.5, 9, -17, Y, 15, 4, 0.9, 0); dot3(14.5, 6.5, -17, y, 15, 4, 0.9, 0);

    ell(0, 0, -2 + breath * 0.4, 12.2, 10.6, 10.8, (nl, hf, hr, hu) => {
      if (hf > 0.35 && hu < 0.35) return hu < -0.5 ? G : (Math.floor((hu + 1) * 5) % 2 === 0 ? Y : y);
      return pick([R, E, C], nl);
    }, 10, 8);

    const hu = 16 + breath;
    tube([[5, 0, 2], [9, 0, 9 + breath * 0.5], [11.5, 0, hu - 2]], 6.8, 5.2, [R, E, C], 16, 8);
    for (let k = 0; k < 3; k++) dot3(12 + k * 0.8, 0, 3 + k * 4.2 + breath * 0.4, k === 1 ? y : Y, 16, 4, 1.0, 2);
    ell(13.5, 0, hu, 7.6, 6.6, 6.4, [R, E, C], 17, 8);
    ell(20.2, 0, hu - 1.2, 5.6, 4.2, 3.4, [R, E, C], 17, 0);
    dot3(24.2, 2.0, hu - 0.2, R, 17, 4, 1.0, 0);
    dot3(16.2, 5.4, hu + 1.2, K, 17, 4, 1.1, 1);
    dot3(16.4, 5.6, hu + 1.2, Y, 17, 4, 1.3, 1);
    dot3(16.9, 5.9, hu + 1.0, K, 17, 4, 1.5, 0);
    dot3(17.5, -5.0, hu + 1.5, Y, 17, 4, 1.2, 1);
    cap(13.5, 5.2, hu + 3.6, 18.5, 4.6, hu + 3.2, 1.5, 0.8, [s, S, W], 18, 0);
    cap(13.5, -4.6, hu + 3.7, 18.0, -4.2, hu + 3.3, 1.4, 0.8, [s, S, W], 18, 0);
    tube([[10, 4.2, hu + 4.4], [3.5, 6.2, hu + 10.0], [-2.5, 7.8, hu + 13.8]], 2.0, 0.7, [G, Y, y], 19, 8);
    tube([[10, -4.2, hu + 4.4], [3.5, -6.2, hu + 10.0], [-2.5, -7.8, hu + 13.8]], 1.9, 0.7, [G, Y, y], 19, 8);
    cap(17.5, 2.6, hu - 3.6, 19.8, 3.8, hu - 11.2, 2.2, 0.5, [s, S, W], 24, 0);
    cap(20.6, 0.0, hu - 3.8, 23.4, 0.0, hu - 12.6, 2.5, 0.5, [s, S, W], 24, 0);
    cap(17.5, -2.6, hu - 3.6, 19.8, -3.8, hu - 10.8, 2.0, 0.5, [s, S, W], 24, 0);
  
    return finish();
  };
})();
return elderdragon_iso;
},
function(){
const fallenangel_iso = (() => {
  // 堕天使　12fps・48コマ
  const _S = 82, _N = 48, _NN = _S * _S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = new Uint32Array(img.data.buffer);
  const _PAL = new Uint32Array([0x0,0xff1f0e14,0xfffdfeff,0xff2b191d,0xff472c33,0xff734a54,0xffa87884,0xffdec6bc,0xffa88b7e,0xffeee2f0,0xffc2aec2,0xfffff5e6,0xffe6c59e,0xffdb6888]);
  const K=1,W=2,B=3,D=4,M=5,A=6,S=7,s=8,F=9,f=10,H=11,h=12,V=13;
  const zBuf = new Float32Array(_NN);
  const cBuf = new Uint8Array(_NN);
  const pBuf = new Uint8Array(_NN);
  const fBuf = new Uint8Array(_NN);
  const oBuf = new Uint8Array(_NN);
  const _INF = -1e9;
  const _GLOW = 0;
  const _CZ = 2.6;

  let _cx = 42, _cy = 45, _sc = 1.12;
  let Xf, Xr, Xu, Yf, Yr, Yu, Zf, Zr, Zu;
  // Light from upper-left-front in screen space (x right, y up, z toward camera)
  const _Llen = Math.hypot(-0.52, 0.62, 0.59);
  const Lx = -0.52 / _Llen, Ly = 0.62 / _Llen, Lz = 0.59 / _Llen;

  function setCam(yawD, pitchD, sc, ox, oy) {
    const ya = yawD * Math.PI / 180, pi = pitchD * Math.PI / 180;
    const sy = Math.sin(ya), cy = Math.cos(ya), sp = Math.sin(pi), cp = Math.cos(pi);
    Xf = sy; Xr = -cy; Xu = 0;
    Yf = -cy * sp; Yr = -sy * sp; Yu = cp;
    Zf = cy * cp; Zr = sy * cp; Zu = sp;
    if (sc !== undefined) _sc = sc;
    if (ox !== undefined) _cx = ox;
    if (oy !== undefined) _cy = oy;
  }
  setCam(35, 27, 1.12, 42, 45);

  function proj(f, r, u) {
    return [_cx + (f * Xf + r * Xr + u * Xu) * _sc, _cy - (f * Yf + r * Yr + u * Yu) * _sc, f * Zf + r * Zr + u * Zu];
  }
  function shade4(nl, d, m, l, h) {
    return nl > 0.78 ? h : nl > 0.40 ? l : nl > 0.06 ? m : d;
  }
  function shade3(nl, d, m, l) {
    return nl > 0.52 ? l : nl > 0.12 ? m : d;
  }
  function pick(rm, nl, a, b, c, d) {
    if (typeof rm === "function") return rm(nl, a, b, c, d);
    if (typeof rm === "number") return rm;
    const n = rm.length;
    if (n === 1) return rm[0];
    if (n === 2) return nl > 0.32 ? rm[1] : rm[0];
    if (n === 3) return nl > 0.52 ? rm[2] : nl > 0.12 ? rm[1] : rm[0];
    return nl > 0.78 ? rm[3] : nl > 0.40 ? rm[2] : nl > 0.06 ? rm[1] : rm[0];
  }
  function putZ(i, z, col, pid, fl) {
    if (!col || z <= zBuf[i]) return;
    zBuf[i] = z; cBuf[i] = col; pBuf[i] = pid; fBuf[i] = fl;
  }
  function putPix(sx, sy, z, col, pid, fl) {
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 1 || iy < 1 || ix >= _S - 1 || iy >= _S - 1) return;
    putZ(iy * _S + ix, z, col, pid, fl);
  }
  function makeRot(ry, rp, rr) {
    const cy = Math.cos(ry || 0), sy = Math.sin(ry || 0);
    const cp = Math.cos(rp || 0), sp = Math.sin(rp || 0);
    const cr = Math.cos(rr || 0), sr = Math.sin(rr || 0);
    // R = Rz(ry) * Ry(rp) * Rx(rr)
    return [
      cy * cp, cy * sp * sr - sy * cr, cy * sp * cr + sy * sr,
      sy * cp, sy * sp * sr + cy * cr, sy * sp * cr - cy * sr,
      -sp, cp * sr, cp * cr
    ];
  }
  function ell(cf, cr, cu, rf, rr, ru, rm, pid, fl = 0, ry = 0, rp = 0, rl = 0) {
    const hasR = ry || rp || rl;
    let m0 = 1, m1 = 0, m2 = 0, m3 = 0, m4 = 1, m5 = 0, m6 = 0, m7 = 0, m8 = 1;
    if (hasR) { const M = makeRot(ry, rp, rl); m0 = M[0]; m1 = M[1]; m2 = M[2]; m3 = M[3]; m4 = M[4]; m5 = M[5]; m6 = M[6]; m7 = M[7]; m8 = M[8]; }
    const cx0 = _cx + (cf * Xf + cr * Xr + cu * Xu) * _sc;
    const cy0 = _cy - (cf * Yf + cr * Yr + cu * Yu) * _sc;
    const cz0 = cf * Zf + cr * Zr + cu * Zu;
    const Rmax = Math.max(rf, rr, ru) * _sc + 1.5;
    const x0 = Math.max(1, Math.floor(cx0 - Rmax)), x1 = Math.min(_S - 2, Math.ceil(cx0 + Rmax));
    const y0 = Math.max(1, Math.floor(cy0 - Rmax)), y1 = Math.min(_S - 2, Math.ceil(cy0 + Rmax));
    const irf = 1 / rf, irr = 1 / rr, iru = 1 / ru;
    // Ray dir in local coords
    const df = Zf, dr = Zr, du = Zu;
    const ldf = (m0 * df + m3 * dr + m6 * du) * irf;
    const ldr = (m1 * df + m4 * dr + m7 * du) * irr;
    const ldu = (m2 * df + m5 * dr + m8 * du) * iru;
    const aq = ldf * ldf + ldr * ldr + ldu * ldu;
    const isc = 1 / _sc;
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf;
        const qr = sxv * Xr + syv * Yr;
        const qu = sxv * Xu + syv * Yu;
        const lqf = (m0 * qf + m3 * qr + m6 * qu) * irf;
        const lqr = (m1 * qf + m4 * qr + m7 * qu) * irr;
        const lqu = (m2 * qf + m5 * qr + m8 * qu) * iru;
        const bq = lqf * ldf + lqr * ldr + lqu * ldu;
        const cq = lqf * lqf + lqr * lqr + lqu * lqu - 1;
        const disc = bq * bq - aq * cq;
        if (disc < 0) continue;
        const t = (-bq + Math.sqrt(disc)) / aq;
        const z = cz0 + t;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const hf = lqf + ldf * t, hr = lqr + ldr * t, hu = lqu + ldu * t;
        const nlf = hf * irf, nlr = hr * irr, nlu = hu * iru;
        const wf = m0 * nlf + m1 * nlr + m2 * nlu;
        const wr = m3 * nlf + m4 * nlr + m5 * nlu;
        const wu = m6 * nlf + m7 * nlr + m8 * nlu;
        const invN = 1 / Math.hypot(wf, wr, wu);
        const nx = (wf * Xf + wr * Xr + wu * Xu) * invN;
        const ny = (wf * Yf + wr * Yr + wu * Yu) * invN;
        const nz = (wf * Zf + wr * Zr + wu * Zu) * invN;
        const nl = nx * Lx + ny * Ly + nz * Lz;
        const col = pick(rm, nl, hf, hr, hu, z);
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  function box(cf, cr, cu, hf, hr, hu, rm, pid, fl = 0, ry = 0, rp = 0, rl = 0) {
    const M = makeRot(ry, rp, rl);
    const m0 = M[0], m1 = M[1], m2 = M[2], m3 = M[3], m4 = M[4], m5 = M[5], m6 = M[6], m7 = M[7], m8 = M[8];
    const cx0 = _cx + (cf * Xf + cr * Xr + cu * Xu) * _sc;
    const cy0 = _cy - (cf * Yf + cr * Yr + cu * Yu) * _sc;
    const cz0 = cf * Zf + cr * Zr + cu * Zu;
    const Rmax = Math.hypot(hf, hr, hu) * _sc + 1.5;
    const x0 = Math.max(1, Math.floor(cx0 - Rmax)), x1 = Math.min(_S - 2, Math.ceil(cx0 + Rmax));
    const y0 = Math.max(1, Math.floor(cy0 - Rmax)), y1 = Math.min(_S - 2, Math.ceil(cy0 + Rmax));
    const df = Zf, dr = Zr, du = Zu;
    const ldf = m0 * df + m3 * dr + m6 * du;
    const ldr = m1 * df + m4 * dr + m7 * du;
    const ldu = m2 * df + m5 * dr + m8 * du;
    const isc = 1 / _sc;
    const he = [hf, hr, hu], ld = [ldf, ldr, ldu];
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf, qr = sxv * Xr + syv * Yr, qu = sxv * Xu + syv * Yu;
        const lq = [m0 * qf + m3 * qr + m6 * qu, m1 * qf + m4 * qr + m7 * qu, m2 * qf + m5 * qr + m8 * qu];
        let tMin = -1e9, tMax = 1e9, hitAx = 0, hitSg = 1;
        for (let k = 0; k < 3; k++) {
          const d = ld[k], q = lq[k], h = he[k];
          if (Math.abs(d) < 1e-6) {
            if (q < -h || q > h) { tMin = 1e9; break; }
          } else {
            let t1 = (-h - q) / d, t2 = (h - q) / d, sg = -1;
            if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; sg = 1; }
            if (t1 > tMin) { tMin = t1; hitAx = k; hitSg = sg; }
            if (t2 < tMax) tMax = t2;
            if (tMin > tMax) break;
          }
        }
        if (tMin > tMax) continue;
        // Front face is tMax (ray runs along +camZ toward viewer!)
        // Wait: tMin is far exit, tMax is near hit! Re-find near face:
        const z = cz0 + tMax;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const pf = lq[0] + ld[0] * tMax, pr = lq[1] + ld[1] * tMax, pu = lq[2] + ld[2] * tMax;
        let ax = 0, sg = 1, best = 1e9;
        const df0 = Math.abs(Math.abs(pf) - hf), dr0 = Math.abs(Math.abs(pr) - hr), du0 = Math.abs(Math.abs(pu) - hu);
        if (df0 <= dr0 && df0 <= du0) { ax = 0; sg = pf >= 0 ? 1 : -1; best = df0; }
        else if (dr0 <= du0) { ax = 1; sg = pr >= 0 ? 1 : -1; best = dr0; }
        else { ax = 2; sg = pu >= 0 ? 1 : -1; best = du0; }
        const nlf = ax === 0 ? sg : 0, nlr = ax === 1 ? sg : 0, nlu = ax === 2 ? sg : 0;
        const wf = m0 * nlf + m1 * nlr + m2 * nlu;
        const wr = m3 * nlf + m4 * nlr + m5 * nlu;
        const wu = m6 * nlf + m7 * nlr + m8 * nlu;
        const nl = (wf * Xf + wr * Xr + wu * Xu) * Lx + (wf * Yf + wr * Yr + wu * Yu) * Ly + (wf * Zf + wr * Zr + wu * Zu) * Lz;
        const fid = ax === 0 ? sg : ax === 1 ? 2 * sg : 3 * sg;
        const col = pick(rm, nl, fid, pf / Math.max(0.01, hf), pr / Math.max(0.01, hr), pu / Math.max(0.01, hu));
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  // Exact ray-frustum (tapered cylinder/cone) from A to B with radii r1, r2
  function cyl(f1, r1, u1, f2, r2, u2, rad1, rad2, rm, pid, fl = 0, cap1 = 1, cap2 = 1) {
    const af = f2 - f1, ar = r2 - r1, au = u2 - u1;
    const len = Math.hypot(af, ar, au);
    if (len < 1e-4) { ell(f1, r1, u1, rad1, rad1, rad1, rm, pid, fl); return; }
    const tf = af / len, tr = ar / len, tu = au / len;
    // Build orthonormal tangent frame (ef,er,eu) & (bf,br,bu)
    let uf = 0, ur = 0, uu = 1;
    if (Math.abs(tu) > 0.9) { uf = 1; ur = 0; uu = 0; }
    let ef = ur * tu - uu * tr, er = uu * tf - uf * tu, eu = uf * tr - ur * tf;
    const el = Math.hypot(ef, er, eu); ef /= el; er /= el; eu /= el;
    const bf = tr * eu - tu * er, br = tu * ef - tf * eu, bu = tf * er - tr * ef;
    const p1 = proj(f1, r1, u1), p2 = proj(f2, r2, u2);
    const pad = Math.max(rad1, rad2) * _sc + 2;
    const x0 = Math.max(1, Math.floor(Math.min(p1[0], p2[0]) - pad)), x1 = Math.min(_S - 2, Math.ceil(Math.max(p1[0], p2[0]) + pad));
    const y0 = Math.max(1, Math.floor(Math.min(p1[1], p2[1]) - pad)), y1 = Math.min(_S - 2, Math.ceil(Math.max(p1[1], p2[1]) + pad));
    const cf = (f1 + f2) * 0.5, cr = (r1 + r2) * 0.5, cu = (u1 + u2) * 0.5;
    const cx0 = _cx + (cf * Xf + cr * Xr + cu * Xu) * _sc;
    const cy0 = _cy - (cf * Yf + cr * Yr + cu * Yu) * _sc;
    const cz0 = cf * Zf + cr * Zr + cu * Zu;
    const hlen = len * 0.5, drad = (rad2 - rad1) / len, rmid = (rad1 + rad2) * 0.5;
    const isc = 1 / _sc;
    const dt = Zf * tf + Zr * tr + Zu * tu;
    const de = Zf * ef + Zr * er + Zu * eu;
    const db = Zf * bf + Zr * br + Zu * bu;
    const aq = de * de + db * db - drad * drad * dt * dt;
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf, qr = sxv * Xr + syv * Yr, qu = sxv * Xu + syv * Yu;
        const qt = qf * tf + qr * tr + qu * tu;
        const qe = qf * ef + qr * er + qu * eu;
        const qb = qf * bf + qr * br + qu * bu;
        let bestT = -1e9, hit = 0, nhf = 0, nhr = 0, nhu = 0, huFrac = 0, ang = 0;
        // Side cone/cylinder hit (largest valid t = closest to viewer)
        const r0q = rmid + drad * qt;
        const bq = qe * de + qb * db - r0q * drad * dt;
        const cq = qe * qe + qb * qb - r0q * r0q;
        if (Math.abs(aq) > 1e-6) {
          const disc = bq * bq - aq * cq;
          if (disc >= 0) {
            const sd = Math.sqrt(disc);
            for (let k = 0; k < 2; k++) {
              const tt = (-bq + (k === 0 ? sd : -sd)) / aq;
              const s = qt + dt * tt;
              if (s >= -hlen && s <= hlen && tt > bestT) {
                bestT = tt; hit = 1;
                const pe = qe + de * tt, pb = qb + db * tt;
                const pl = Math.hypot(pe, pb) || 1;
                const ne = pe / pl, nb = pb / pl, nt = -drad;
                const nl0 = Math.hypot(1, drad);
                nhf = (ne * ef + nb * bf + nt * tf) / nl0;
                nhr = (ne * er + nb * br + nt * tr) / nl0;
                nhu = (ne * eu + nb * bu + nt * tu) / nl0;
                huFrac = (s + hlen) / len;
                ang = Math.atan2(pb, pe);
                break;
              }
            }
          }
        }
        // End caps
        if (Math.abs(dt) > 1e-6) {
          if (cap1) {
            const tc = (-hlen - qt) / dt;
            if (tc > bestT) {
              const pe = qe + de * tc, pb = qb + db * tc;
              if (pe * pe + pb * pb <= rad1 * rad1) {
                bestT = tc; hit = 2; nhf = -tf; nhr = -tr; nhu = -tu; huFrac = 0; ang = Math.atan2(pb, pe);
              }
            }
          }
          if (cap2) {
            const tc = (hlen - qt) / dt;
            if (tc > bestT) {
              const pe = qe + de * tc, pb = qb + db * tc;
              if (pe * pe + pb * pb <= rad2 * rad2) {
                bestT = tc; hit = 3; nhf = tf; nhr = tr; nhu = tu; huFrac = 1; ang = Math.atan2(pb, pe);
              }
            }
          }
        }
        if (!hit) continue;
        const z = cz0 + bestT;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const nl = (nhf * Xf + nhr * Xr + nhu * Xu) * Lx + (nhf * Yf + nhr * Yr + nhu * Yu) * Ly + (nhf * Zf + nhr * Zr + nhu * Zu) * Lz;
        const col = pick(rm, nl, huFrac, hit, ang, z);
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  function cap(f1, r1, u1, f2, r2, u2, rad1, rad2, rm, pid, fl = 0) {
    cyl(f1, r1, u1, f2, r2, u2, rad1, rad2, rm, pid, fl, 0, 0);
    ell(f1, r1, u1, rad1, rad1, rad1, rm, pid, fl);
    if (f1 !== f2 || r1 !== r2 || u1 !== u2 || rad1 !== rad2) {
      ell(f2, r2, u2, rad2, rad2, rad2, rm, pid, fl);
    }
  }
  function tube(pts, rA, rB, rm, pid, fl = 0) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[i + 1];
      const r1 = rA + (rB - rA) * (i / n);
      const r2 = rA + (rB - rA) * ((i + 1) / n);
      cap(a[0], a[1], a[2], b[0], b[1], b[2], r1, r2, rm, pid, fl);
    }
  }
  // 3D thick polygon slab (wings, capes, scarves, horns, bangs, collars, ears)
  function plate(pts, halfT, rm, pid, fl = 0) {
    const n = pts.length;
    if (n < 3) return;
    const p0 = pts[0], p1 = pts[1], p2 = pts[2];
    let ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
    let ax = p2[0] - p0[0], ay = p2[1] - p0[1], az = p2[2] - p0[2];
    let nf = uy * az - uz * ay, nr = uz * ax - ux * az, nu = ux * ay - uy * ax;
    const nl0 = Math.hypot(nf, nr, nu) || 1; nf /= nl0; nr /= nl0; nu /= nl0;
    // Flip normal to face viewer
    const ndz = nf * Zf + nr * Zr + nu * Zu;
    if (ndz < 0) { nf = -nf; nr = -nr; nu = -nu; }
    const vf = nr * uz - nu * uy, vr = nu * ux - nf * uz, vu = nf * uy - nr * ux;
    // Project 2D bounds + store polygon 2D coords
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    let minU = 1e9, maxU = -1e9, minV = 1e9, maxV = -1e9;
    const pu2 = new Float32Array(n), pv2 = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const sp = proj(p[0], p[1], p[2]);
      if (sp[0] < minX) minX = sp[0]; if (sp[0] > maxX) maxX = sp[0];
      if (sp[1] < minY) minY = sp[1]; if (sp[1] > maxY) maxY = sp[1];
      const dx = p[0] - p0[0], dy = p[1] - p0[1], dz = p[2] - p0[2];
      const u = dx * ux + dy * uy + dz * uz;
      const v = dx * vf + dy * vr + dz * vu;
      pu2[i] = u; pv2[i] = v;
      if (u < minU) minU = u; if (u > maxU) maxU = u;
      if (v < minV) minV = v; if (v > maxV) maxV = v;
    }
    const pad = Math.max(1, halfT * _sc + 1);
    const x0 = Math.max(1, Math.floor(minX - pad)), x1 = Math.min(_S - 2, Math.ceil(maxX + pad));
    const y0 = Math.max(1, Math.floor(minY - pad)), y1 = Math.min(_S - 2, Math.ceil(maxY + pad));
    const cx0 = _cx + (p0[0] * Xf + p0[1] * Xr + p0[2] * Xu) * _sc;
    const cy0 = _cy - (p0[0] * Yf + p0[1] * Yr + p0[2] * Yu) * _sc;
    const cz0 = p0[0] * Zf + p0[1] * Zr + p0[2] * Zu;
    const denom = nf * Zf + nr * Zr + nu * Zu;
    if (Math.abs(denom) < 0.08) return;
    const nlBase = (nf * Xf + nr * Xr + nu * Xu) * Lx + (nf * Yf + nr * Yr + nu * Yu) * Ly + denom * Lz;
    const isc = 1 / _sc;
    const wu = Math.max(1, maxU - minU), wv = Math.max(1, maxV - minV);
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf, qr = sxv * Xr + syv * Yr, qu = sxv * Xu + syv * Yu;
        const t = (halfT - (qf * nf + qr * nr + qu * nu)) / denom;
        const z = cz0 + t;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const hf = qf + Zf * t, hr = qr + Zr * t, hu = qu + Zu * t;
        const u = hf * ux + hr * uy + hu * uz;
        const v = hf * vf + hr * vr + hu * vu;
        let inside = false;
        for (let a = 0, b = n - 1; a < n; b = a++) {
          const va = pv2[a], vb = pv2[b];
          if ((va > v) !== (vb > v) && u < (pu2[b] - pu2[a]) * (v - va) / (vb - va) + pu2[a]) inside = !inside;
        }
        if (!inside) continue;
        const col = pick(rm, nlBase, (u - minU) / wu, (v - minV) / wv, hf, hu);
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  function ring(cf, cr, cu, R, rTube, af, ar, au, rm, pid, fl = 0, steps = 28, skipFn = null, wobFn = null) {
    const al = Math.hypot(af, ar, au) || 1;
    const nf = af / al, nr = ar / al, nu = au / al;
    let tf = 0, tr = 0, tu = 1;
    if (Math.abs(nu) > 0.9) { tf = 1; tr = 0; tu = 0; }
    let ef = tr * nu - tu * nr, er = tu * nf - tf * nu, eu = tf * nr - tr * nf;
    const el = Math.hypot(ef, er, eu); ef /= el; er /= el; eu /= el;
    const bf = nr * eu - nu * er, br = nu * ef - nf * eu, bu = nf * er - nr * ef;
    for (let i = 0; i < steps; i++) {
      if (skipFn && skipFn(i, steps)) continue;
      const a = i * Math.PI * 2 / steps;
      const j = wobFn ? wobFn(a, i) : 0;
      const rr = R + j;
      const ca = Math.cos(a) * rr, sa = Math.sin(a) * rr;
      ell(cf + ef * ca + bf * sa, cr + er * ca + br * sa, cu + eu * ca + bu * sa, rTube, rTube, rTube, rm, pid, fl);
    }
  }
  // Projected pixel stamp on an existing part (or free-floating sparkle)
  function dot3(f, r, u, col, pid = 0, fl = 4, zBias = 0.6, rad = 0) {
    const p = proj(f, r, u);
    const ix = Math.round(p[0]), iy = Math.round(p[1]), zz = p[2] + zBias;
    for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) {
      if (rad > 0 && dx * dx + dy * dy > rad * rad + 0.35) continue;
      const px = ix + dx, py = iy + dy;
      if (px < 1 || py < 1 || px >= _S - 1 || py >= _S - 1) continue;
      const i = py * _S + px;
      if (zz > zBuf[i]) { zBuf[i] = zz; cBuf[i] = col; if (pid) pBuf[i] = pid; fBuf[i] = fl; }
    }
  }
  function spark3(f, r, u, rad, c1, c2, pid = 250) {
    const p = proj(f, r, u);
    const ix = Math.round(p[0]), iy = Math.round(p[1]), zz = p[2] + 2.5;
    for (let d = -rad; d <= rad; d++) {
      const col = Math.abs(d) <= 1 ? c1 : c2;
      if (ix + d >= 1 && ix + d < _S - 1 && iy >= 1 && iy < _S - 1) {
        const i = iy * _S + ix + d; if (zz > zBuf[i]) { zBuf[i] = zz; cBuf[i] = col; pBuf[i] = pid; fBuf[i] = 18; }
      }
      if (ix >= 1 && ix < _S - 1 && iy + d >= 1 && iy + d < _S - 1) {
        const i = (iy + d) * _S + ix; if (zz > zBuf[i]) { zBuf[i] = zz; cBuf[i] = col; pBuf[i] = pid; fBuf[i] = 18; }
      }
    }
  }
  // Crisp quarter-view chibi face stamped strictly onto visible pixels of headPid!
  function face3(hf, hr, hu, rF, blink, iris, irisHi, whiteC, blushC, mouth = 1, angry = 0, happy = 0, headPid = 10, yawOff = 0) {
    const paintIfHead = (px, py, ez, col, force = 0) => {
      if (px < 1 || px >= _S - 1 || py < 1 || py >= _S - 1) return;
      const i = py * _S + px;
      if (pBuf[i] === headPid || (force && ez > zBuf[i] - 0.8)) {
        cBuf[i] = col; zBuf[i] = Math.max(zBuf[i], ez); fBuf[i] = 4;
      }
    };
    const eyeAt = (rPos, isFar) => {
      // Shift eye anchor slightly inward on skull surface so eyes sit centered on visible face!
      const p = proj(hf + rF * 0.86, hr + rPos, hu);
      const ex = Math.round(p[0]), ey = Math.round(p[1]), ez = p[2] + 1.8;
      const ew = isFar ? 2 : 3;
      if (blink) {
        for (let dx = -1; dx < ew; dx++) paintIfHead(ex + dx, ey + 1, ez, K);
        return;
      }
      if (happy) {
        const pts = isFar ? [[-1, 1], [0, 0], [1, 1]] : [[-1, 1], [0, 0], [1, 0], [2, 1]];
        for (const [dx, dy] of pts) paintIfHead(ex + dx, ey + dy, ez, K);
        return;
      }
      for (let dy = -2; dy <= 1; dy++) {
        for (let dx = 0; dx < ew; dx++) {
          let c = K;
          if (dy === 1) c = (dx === 1 || (ew === 2 && dx === 0)) ? irisHi : iris;
          if (dy === 0) c = dx === 0 ? whiteC : iris;
          if (dy === -1 && dx === 0 && !isFar) c = whiteC;
          paintIfHead(ex + dx - 1, ey + dy, ez, c);
        }
      }
      if (angry) {
        const sgn = isFar ? -1 : 1;
        for (let k = 0; k <= ew; k++) {
          paintIfHead(ex - 1 + k, ey - 3 + (sgn > 0 ? Math.floor(k / 2) : Math.floor((ew - k) / 2)), ez, K);
        }
      }
    };
    eyeAt(3.6 + yawOff, 0);
    eyeAt(-3.1 + yawOff, 1);
    if (blushC) {
      for (const rp of [5.8 + yawOff, -4.8 + yawOff]) {
        const bp = proj(hf + rF * 0.80, hr + rp, hu - 2.6);
        const bx = Math.round(bp[0]), by = Math.round(bp[1]), bz = bp[2] + 1.5;
        paintIfHead(bx, by, bz, blushC);
        paintIfHead(bx + 1, by, bz, blushC);
      }
    }
    if (mouth) {
      const mp = proj(hf + rF * 0.90, hr + yawOff + 0.1, hu - 3.6);
      const mx = Math.round(mp[0]), my = Math.round(mp[1]), mz = mp[2] + 1.6;
      if (mouth === 1) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my, mz, K); paintIfHead(mx + 1, my - 1, mz, K);
      } else if (mouth === 2) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my, mz, K); paintIfHead(mx + 1, my, mz, K);
        paintIfHead(mx, my + 1, mz, blushC || K);
      } else if (mouth === 3) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my, mz, K);
      } else if (mouth === 4) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my - 1, mz, K);
      }
    }
  }
  // Curved scalloped bat / dragon wing extruded from rib segments (zero edge-on flatness!)
  function batWing(rf, rr, ru, side, span, hgt, flap, boneRm, webRm, pid) {
    // side = +1 (near/+r), -1 (far/-r). Spreads back-left (-f, side*+r) so silhouette reads big!
    const s = side;
    const fDir = s > 0 ? -0.62 : 0.18, rDir = s > 0 ? 0.78 : -0.98;
    const elbowF = rf + fDir * span * 0.42, elbowR = rr + rDir * span * 0.45, elbowU = ru + hgt * 0.68 + flap * 0.65;
    const tipF = rf + fDir * span, tipR = rr + rDir * span, tipU = ru + hgt * 0.85 + flap;
    const rib1F = rf + fDir * span * 0.82, rib1R = rr + rDir * span * 0.82, rib1U = ru + hgt * 0.14 + flap * 0.35;
    const rib2F = rf + fDir * span * 0.56, rib2R = rr + rDir * span * 0.58, rib2U = ru - hgt * 0.12 + flap * 0.1;
    const rib3F = rf + fDir * span * 0.28, rib3R = rr + rDir * span * 0.32, rib3U = ru - hgt * 0.26;
    const baseF = rf + fDir * 2.5, baseR = rr + rDir * 2.5, baseU = ru - hgt * 0.16;
    // Draw scalloped membrane in 3 triangular fan panels via curved quadratic dips!
    const panel = (af, ar, au, bf, br, bu, cf, cr, cu, dip) => {
      const steps = 10;
      for (let i = 0; i < steps; i++) {
        const u0 = i / steps, u1 = (i + 1) / steps;
        const arc = (t) => -Math.sin(t * Math.PI) * dip;
        const mf0 = bf + (cf - bf) * u0, mr0 = br + (cr - br) * u0, mu0 = bu + (cu - bu) * u0 - arc(u0);
        const mf1 = bf + (cf - bf) * u1, mr1 = br + (cr - br) * u1, mu1 = bu + (cu - bu) * u1 - arc(u1);
        plate([[af, ar, au], [mf0, mr0, mu0], [mf1, mr1, mu1]], 0.72, webRm, pid, 8);
      }
    };
    panel(elbowF, elbowR, elbowU, tipF, tipR, tipU, rib1F, rib1R, rib1U, hgt * 0.22);
    panel(elbowF, elbowR, elbowU, rib1F, rib1R, rib1U, rib2F, rib2R, rib2U, hgt * 0.20);
    panel(elbowF, elbowR, elbowU, rib2F, rib2R, rib2U, rib3F, rib3R, rib3U, hgt * 0.16);
    panel(elbowF, elbowR, elbowU, rib3F, rib3R, rib3U, baseF, baseR, baseU, hgt * 0.12);
    // Bone arm + fingers
    cap(rf, rr, ru, elbowF, elbowR, elbowU, 1.45, 1.15, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, tipF, tipR, tipU, 1.1, 0.7, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, rib1F, rib1R, rib1U, 0.85, 0.55, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, rib2F, rib2R, rib2U, 0.75, 0.5, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, rib3F, rib3R, rib3U, 0.7, 0.45, boneRm, pid, 0);
  }
  // Layered feathered angel / fallen-angel wing!
  function featherWing(rf, rr, ru, side, span, hgt, flap, rm, pid) {
    const s = side, fDir = s > 0 ? -0.60 : 0.18, rDir = s > 0 ? 0.80 : -0.98;
    const elbowF = rf + fDir * span * 0.46, elbowR = rr + rDir * span * 0.48, elbowU = ru + hgt * 0.56 + flap * 0.6;
    const tipF = rf + fDir * span, tipR = rr + rDir * span, tipU = ru + hgt * 0.62 + flap;
    cap(rf, rr, ru, elbowF, elbowR, elbowU, 2.2, 1.9, rm, pid, 0);
    cap(elbowF, elbowR, elbowU, tipF, tipR, tipU, 1.8, 1.0, rm, pid, 0);
    for (let k = 0; k < 5; k++) {
      const f = k / 4;
      const sx = rf + (tipF - rf) * (0.28 + f * 0.68);
      const sr = rr + (tipR - rr) * (0.28 + f * 0.68);
      const su = ru + hgt * (0.25 + Math.sin(f * Math.PI) * 0.35) + flap * (0.3 + f * 0.65);
      const len = hgt * (0.68 - f * 0.22);
      cap(sx, sr, su, sx + fDir * 2.5, sr + rDir * 2.2, su - len, 2.4 - f * 0.5, 1.3, rm, pid, 8);
    }
  }
  // Wide billowing cloth cape/scarf angled broadside to the iso camera!
  function cape3D(rf, rr, ru, wHalf, drop, backLen, wave, rm, pid) {
    const rows = 5;
    const pts = (i, j) => {
      const fy = i / rows, fx = j; // j: -1 far (-r) .. +1 near (+r)
      const wf = Math.sin(wave - fy * 2.4) * fy * 2.0;
      const wide = wHalf * (0.85 + fy * 0.72);
      // Keep cape broadside along (-f*0.35, +r) so both cloth drape AND emblem read big!
      return [rf - backLen * fy * 0.55 + wf * 0.4, rr + fx * wide + fy * 5.2 + wf * 0.4, ru - drop * fy];
    };
    for (let i = 0; i < rows; i++) {
      const a0 = pts(i, -1), a1 = pts(i, 1), b1 = pts(i + 1, 1), b0 = pts(i + 1, -1);
      const v0 = i / rows, v1 = (i + 1) / rows;
      plate([a0, a1, b1, b0], 0.9, (nl, u, v) => pick(rm, nl, u, v0 + v * (v1 - v0), a0[2], v0), pid, 8);
    }
  }
  function clearBuf() {
    zBuf.fill(_INF); cBuf.fill(0); pBuf.fill(0); fBuf.fill(0); oBuf.fill(0); data.fill(0);
  }
  function finish() {
    // 1px outer dark silhouette + crisp internal part creases on the *far* side of edges
    for (let y = 1; y < _S - 1; y++) {
      const row = y * _S;
      for (let x = 1; x < _S - 1; x++) {
        const i = row + x;
        const c = cBuf[i];
        if (!c) {
          const n1 = cBuf[i - 1], n2 = cBuf[i + 1], n3 = cBuf[i - _S], n4 = cBuf[i + _S];
          if (n1 || n2 || n3 || n4) {
            const ni = n1 ? i - 1 : n2 ? i + 1 : n3 ? i - _S : i + _S;
            const nf = fBuf[ni];
            if (!(nf & 16)) oBuf[i] = (nf & 2) && _GLOW ? _GLOW : K;
          }
          continue;
        }
        const f = fBuf[i], z = zBuf[i], pid = pBuf[i];
        if (f & 4) continue;
        // Mark *farther* neighbor with crisp K crease when depth jumps or strong crease flag!
        const thr = (f & 8) ? 0.9 : _CZ;
        const check = (ni) => {
          if (!cBuf[ni] || pBuf[ni] === pid || (fBuf[ni] & 4)) return;
          if (z > zBuf[ni] + thr) oBuf[ni] = K;
        };
        check(i - 1); check(i + 1); check(i - _S); check(i + _S);
      }
    }
    for (let i = 0; i < _NN; i++) {
      const col = oBuf[i] || cBuf[i];
      if (col) data[i] = _PAL[col];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function chibiHead(hf, hr, hu, rad, skinRm, hairRm, headPid, hairPid, blink, iris, irisHi, blush, mouth, angry, happy, opts = {}) {
    if (!opts.noEars) {
      ell(hf - 0.6, hr + rad * 0.96, hu - 1.0, 2.1, 1.7, 2.6, skinRm, headPid, 0);
      ell(hf - 0.6, hr - rad * 0.96, hu - 1.0, 1.9, 1.5, 2.4, skinRm, headPid, 0);
    }
    ell(hf, hr, hu, rad * 0.92, rad * 1.04, rad * 0.88, skinRm, headPid, 8);
    if (!opts.noFace) {
      face3(hf, hr, hu - 1.0, rad * 0.92, blink, iris, irisHi, W, blush, mouth, angry, happy, headPid, opts.yawOff || 0);
    }
    if (!opts.noHair) {
      const hRad = rad * 1.08;
      // Full rounded crown dome (clearly shows top of head in tactics RPG iso view!)
      ell(hf - 1.4, hr, hu + rad * 0.28, hRad * 0.95, hRad * 1.02, rad * 0.72, (nl, lf, lr, lu) => {
        if (lf > 0.16 && lu < 0.22) return 0;
        if (lf > 0.45 && lu < 0.46) return 0;
        return pick(hairRm, nl, lf, lr, lu);
      }, hairPid, 8);
      if (!opts.noBangs) {
        const bU = hu + rad * 0.54;
        const bF = hf + rad * 0.72;
        cap(bF - 1.2, hr + 4.8, bU + 1.1, bF + 0.6, hr + 5.7, bU - 1.6, 2.4, 1.3, hairRm, hairPid, 0);
        cap(bF - 0.6, hr + 1.6, bU + 1.6, bF + 0.8, hr + 1.9, bU - 1.2, 2.6, 1.25, hairRm, hairPid, 0);
        cap(bF - 0.6, hr - 1.8, bU + 1.6, bF + 0.7, hr - 2.0, bU - 1.2, 2.4, 1.2, hairRm, hairPid, 0);
        cap(bF - 1.4, hr - 4.9, bU + 1.1, bF + 0.2, hr - 5.3, bU - 1.2, 2.2, 1.1, hairRm, hairPid, 0);
        // Side locks framing face
        const sl = opts.longSide ? 0.86 : 0.34;
        cap(hf + 0.4, hr + rad * 0.96, hu + 2.4, hf + 1.6, hr + rad * 0.92, hu - rad * sl, 2.5, 1.6, hairRm, hairPid, 0);
        cap(hf + 0.1, hr - rad * 0.92, hu + 2.2, hf + 1.0, hr - rad * 0.92, hu - rad * sl * 0.9, 2.2, 1.4, hairRm, hairPid, 0);
      }
      if (opts.backHair) {
        const bw = opts.backWave || 0;
        const bd = opts.backLen || 14;
        plate([
          [hf - 6.0, hr - rad * 0.85, hu + 2], [hf - 6.0, hr + rad * 0.85, hu + 2],
          [hf - 10.5 + bw, hr + rad * 0.96, hu - bd], [hf - 11.5 + bw * 0.8, hr, hu - bd - 2],
          [hf - 10.5 + bw * 0.6, hr - rad * 0.82, hu - bd]
        ], 2.0, hairRm, hairPid, 8);
      }
      if (opts.shine) {
        for (let a = -0.65; a <= 0.65; a += 0.25) {
          dot3(hf + 0.4 + Math.cos(a) * 1.6, hr + Math.sin(a) * 5.2 + 0.8, hu + rad * 0.89 - a * a * 1.5, opts.shine, hairPid, 4, 1.1, 0);
        }
      }
    }
  }
  function chibiLegs(legRm, bootRm, pidL, pidR, lUp = 0, rUp = 0, tall = 0, waistU = -4) {
    const botL = -14.5 + lUp, botR = -15.5 + rUp;
    // Far leg (-r)
    cyl(-0.8, -3.7, botL + (tall ? 5 : 2), -0.4, -3.7, waistU, 3.3, 3.5, tall ? bootRm : legRm, pidL, 8);
    ell(1.4, -3.7, botL - 1.0, 4.1, 2.9, 2.3, bootRm, pidL, 8);
    // Near leg (+r)
    cyl(0.8, 3.9, botR + (tall ? 5 : 2), 0.5, 3.9, waistU, 3.5, 3.7, tall ? bootRm : legRm, pidR, 8);
    ell(2.6, 3.9, botR - 1.0, 4.5, 3.1, 2.4, bootRm, pidR, 8);
  }
  function chibiRobe(robeRm, shoeRm, pidRobe, pidShoe, waistU = 7, botU = -15, rBot = 10.6, rTop = 6.2, wave = 0) {
    // Peeking shoes
    box(2.2, -3.5, botU - 1.5, 3.8, 2.8, 2.0, shoeRm, pidShoe, 8);
    box(3.2, 3.6, botU - 2.0, 4.0, 3.0, 2.1, shoeRm, pidShoe + 1, 8);
    // Flared skirt / robe with gentle wave sway
    cyl(wave * 0.4, wave * 0.25, botU, 0, 0, waistU, rBot, rTop, robeRm, pidRobe, 8, 1, 1);
  }
  function chibiArms(armRm, handRm, pidL, pidR, shU = 5.5, lPose = null, rPose = null) {
    const lp = lPose || [2.2, -9.2, -4.5]; // far (-r)
    const rp = rPose || [2.6, 9.6, -5.0];  // near (+r)
    cap(0, -7.2, shU, lp[0], lp[1], lp[2], 2.7, 2.2, armRm, pidL, 8);
    ell(lp[0] + 0.5, lp[1], lp[2] - 0.5, 2.4, 2.3, 2.2, handRm, pidL, 0);
    cap(0, 7.4, shU, rp[0], rp[1], rp[2], 2.9, 2.3, armRm, pidR, 8);
    ell(rp[0] + 0.5, rp[1], rp[2] - 0.5, 2.5, 2.4, 2.3, handRm, pidR, 0);
  }
  function roundGlasses(hf, hr, hu, rF, frameC, shineC, pid, yOff = 0, shiftU = 0) {
    for (const rp of [3.5 + yOff, -3.1 + yOff]) {
      const p = proj(hf + rF * 0.88, hr + rp, hu - 1.2 + shiftU);
      const gx = Math.round(p[0]), gy = Math.round(p[1]), gz = p[2] + 2.4;
      const pts = [[-2,-2],[-1,-2],[0,-2],[1,-2],[-2,-1],[1,-1],[-2,0],[1,0],[-2,1],[1,1],[-2,2],[-1,2],[0,2],[1,2]];
      for (const [dx, dy] of pts) {
        const px = gx + dx, py = gy + dy;
        if (px > 0 && px < _S - 1 && py > 0 && py < _S - 1) {
          const i = py * _S + px; cBuf[i] = frameC; zBuf[i] = Math.max(zBuf[i], gz); pBuf[i] = pid; fBuf[i] = 4;
        }
      }
      if (shineC) {
        const px = gx - 1, py = gy - 1;
        if (px > 0 && px < _S - 1 && py > 0 && py < _S - 1) {
          const i = py * _S + px; cBuf[i] = shineC; zBuf[i] = Math.max(zBuf[i], gz); fBuf[i] = 4;
        }
      }
    }
    const bp = proj(hf + rF * 0.90, hr + 0.2 + yOff, hu - 0.8 + shiftU);
    const bx = Math.round(bp[0]), by = Math.round(bp[1]), bz = bp[2] + 2.4;
    if (bx > 1 && bx < _S - 2 && by > 0 && by < _S - 1) {
      const i = by * _S + bx; cBuf[i] = frameC; zBuf[i] = Math.max(zBuf[i], bz); fBuf[i] = 4;
    }
  }
  function peakedCap(hf, hr, hu, rad, crownRm, visorRm, badgeC, bandC, pid) {
    // Broad tilted crown visible from top-down iso!
    cyl(hf - 0.6, hr, hu + rad * 0.45, hf - 1.0, hr, hu + rad * 0.98, rad * 1.06, rad * 1.24, crownRm, pid, 8);
    if (bandC) cyl(hf - 0.5, hr, hu + rad * 0.36, hf - 0.6, hr, hu + rad * 0.54, rad * 1.09, rad * 1.09, bandC, pid, 0);
    // Crisp dark visor brim pointing front-right (+f)
    plate([
      [hf + rad * 0.2, hr - rad * 0.92, hu + rad * 0.36],
      [hf + rad * 0.2, hr + rad * 0.92, hu + rad * 0.36],
      [hf + rad * 1.38, hr + rad * 0.68, hu + rad * 0.16],
      [hf + rad * 1.44, hr, hu + rad * 0.12],
      [hf + rad * 1.38, hr - rad * 0.68, hu + rad * 0.16]
    ], 0.95, visorRm, pid + 1, 8);
    if (badgeC) dot3(hf + rad * 1.12, hr, hu + rad * 0.72, badgeC, pid, 4, 1.4, 1);
  }

  return function(frame = 0) {
    const t = ((frame % _N) + _N) % _N;
    const ph = t * Math.PI * 2 / _N;
    clearBuf();

    const bob = Math.sin(ph) * 2.0;
    const flap = Math.sin(ph) * 3.0;
    const haloTilt = Math.sin(ph) * 0.16;
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    const blink = t >= 26 && t <= 29;
    const bu = bob;

    // 1. Large jet-black feathered wings!
    featherWing(-5, -5, 6 + bu, -1, 18, 17, flap * 0.8, [B, D, M, A], 20);
    featherWing(-5, 5, 6 + bu, 1, 21, 19, flap, [B, D, M, A], 21);

    // 2. Cracked pale glowing halo overhead (tilting smoothly!)
    ring(0, 0, 29.0 + bu, 9.2, 1.05, Math.sin(haloTilt), 0.18, Math.cos(haloTilt), glow > 0.5 ? [h, H, W] : [s, H], 25, 4, 24, (i) => (i === 3 || i === 4));
    ell(2.5, -5.5, 31.8 + bu + Math.sin(ph * 2) * 1.1, 1.3, 1.3, 1.0, glow > 0.4 ? W : H, 26, 4);

    // 3. Flowing black robe with silver center stole strip down the front!
    chibiRobe((nl, hf, hit, ang) => {
      if (hf < 0.1) return s;
      if (Math.abs(ang - 1.57) < 0.24 && hf > 0.1) return nl > 0.2 ? S : s;
      return nl > 0.45 ? M : nl > 0.1 ? D : B;
    }, [B, D], 11, 13, 7.0 + bu, -14.5 + bu, 10.6, 6.0, Math.sin(ph) * 1.4);

    // 4. Gently folded sleeves & pale hands
    chibiArms([B, D, M], [f, F], 15, 16, 4.8 + bu, [7.2, -2.5, 0.5 + bu], [7.2, 2.5, 0.0 + bu]);

    // 5. Chibi pale face + solemn violet eyes + dark bob hair
    chibiHead(0.5, 0, 15.6 + bu, 10.4, [f, F, W], [B, D, M], 10, 12, blink, V, A, 0, 3, 0, 0, { shine: A, longSide: true, backHair: true, backLen: 11 });
  
    return finish();
  };
})();
return fallenangel_iso;
},
function(){
const voidboss_iso = (() => {
  // 虚空の覇者　12fps・48コマ
  const _S = 82, _N = 48, _NN = _S * _S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = new Uint32Array(img.data.buffer);
  const _PAL = new Uint32Array([0x0,0xff1f0a12,0xfffdfeff,0xff30121c,0xff521e32,0xff8f3459,0xffe65c91,0xfff9eee8,0xffd4b09f,0xffffe84b,0xffe580ff,0xff1e98d9,0xff5edcff,0xffb0f5ff]);
  const K=1,W=2,B=3,D=4,M=5,U=6,A=7,a=8,C=9,P=10,G=11,Y=12,y=13;
  const zBuf = new Float32Array(_NN);
  const cBuf = new Uint8Array(_NN);
  const pBuf = new Uint8Array(_NN);
  const fBuf = new Uint8Array(_NN);
  const oBuf = new Uint8Array(_NN);
  const _INF = -1e9;
  const _GLOW = 0;
  const _CZ = 2.6;

  let _cx = 41, _cy = 45, _sc = 1.08;
  let Xf, Xr, Xu, Yf, Yr, Yu, Zf, Zr, Zu;
  // Light from upper-left-front in screen space (x right, y up, z toward camera)
  const _Llen = Math.hypot(-0.52, 0.62, 0.59);
  const Lx = -0.52 / _Llen, Ly = 0.62 / _Llen, Lz = 0.59 / _Llen;

  function setCam(yawD, pitchD, sc, ox, oy) {
    const ya = yawD * Math.PI / 180, pi = pitchD * Math.PI / 180;
    const sy = Math.sin(ya), cy = Math.cos(ya), sp = Math.sin(pi), cp = Math.cos(pi);
    Xf = sy; Xr = -cy; Xu = 0;
    Yf = -cy * sp; Yr = -sy * sp; Yu = cp;
    Zf = cy * cp; Zr = sy * cp; Zu = sp;
    if (sc !== undefined) _sc = sc;
    if (ox !== undefined) _cx = ox;
    if (oy !== undefined) _cy = oy;
  }
  setCam(36, 28, 1.08, 41, 45);

  function proj(f, r, u) {
    return [_cx + (f * Xf + r * Xr + u * Xu) * _sc, _cy - (f * Yf + r * Yr + u * Yu) * _sc, f * Zf + r * Zr + u * Zu];
  }
  function shade4(nl, d, m, l, h) {
    return nl > 0.78 ? h : nl > 0.40 ? l : nl > 0.06 ? m : d;
  }
  function shade3(nl, d, m, l) {
    return nl > 0.52 ? l : nl > 0.12 ? m : d;
  }
  function pick(rm, nl, a, b, c, d) {
    if (typeof rm === "function") return rm(nl, a, b, c, d);
    if (typeof rm === "number") return rm;
    const n = rm.length;
    if (n === 1) return rm[0];
    if (n === 2) return nl > 0.32 ? rm[1] : rm[0];
    if (n === 3) return nl > 0.52 ? rm[2] : nl > 0.12 ? rm[1] : rm[0];
    return nl > 0.78 ? rm[3] : nl > 0.40 ? rm[2] : nl > 0.06 ? rm[1] : rm[0];
  }
  function putZ(i, z, col, pid, fl) {
    if (!col || z <= zBuf[i]) return;
    zBuf[i] = z; cBuf[i] = col; pBuf[i] = pid; fBuf[i] = fl;
  }
  function putPix(sx, sy, z, col, pid, fl) {
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 1 || iy < 1 || ix >= _S - 1 || iy >= _S - 1) return;
    putZ(iy * _S + ix, z, col, pid, fl);
  }
  function makeRot(ry, rp, rr) {
    const cy = Math.cos(ry || 0), sy = Math.sin(ry || 0);
    const cp = Math.cos(rp || 0), sp = Math.sin(rp || 0);
    const cr = Math.cos(rr || 0), sr = Math.sin(rr || 0);
    // R = Rz(ry) * Ry(rp) * Rx(rr)
    return [
      cy * cp, cy * sp * sr - sy * cr, cy * sp * cr + sy * sr,
      sy * cp, sy * sp * sr + cy * cr, sy * sp * cr - cy * sr,
      -sp, cp * sr, cp * cr
    ];
  }
  function ell(cf, cr, cu, rf, rr, ru, rm, pid, fl = 0, ry = 0, rp = 0, rl = 0) {
    const hasR = ry || rp || rl;
    let m0 = 1, m1 = 0, m2 = 0, m3 = 0, m4 = 1, m5 = 0, m6 = 0, m7 = 0, m8 = 1;
    if (hasR) { const M = makeRot(ry, rp, rl); m0 = M[0]; m1 = M[1]; m2 = M[2]; m3 = M[3]; m4 = M[4]; m5 = M[5]; m6 = M[6]; m7 = M[7]; m8 = M[8]; }
    const cx0 = _cx + (cf * Xf + cr * Xr + cu * Xu) * _sc;
    const cy0 = _cy - (cf * Yf + cr * Yr + cu * Yu) * _sc;
    const cz0 = cf * Zf + cr * Zr + cu * Zu;
    const Rmax = Math.max(rf, rr, ru) * _sc + 1.5;
    const x0 = Math.max(1, Math.floor(cx0 - Rmax)), x1 = Math.min(_S - 2, Math.ceil(cx0 + Rmax));
    const y0 = Math.max(1, Math.floor(cy0 - Rmax)), y1 = Math.min(_S - 2, Math.ceil(cy0 + Rmax));
    const irf = 1 / rf, irr = 1 / rr, iru = 1 / ru;
    // Ray dir in local coords
    const df = Zf, dr = Zr, du = Zu;
    const ldf = (m0 * df + m3 * dr + m6 * du) * irf;
    const ldr = (m1 * df + m4 * dr + m7 * du) * irr;
    const ldu = (m2 * df + m5 * dr + m8 * du) * iru;
    const aq = ldf * ldf + ldr * ldr + ldu * ldu;
    const isc = 1 / _sc;
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf;
        const qr = sxv * Xr + syv * Yr;
        const qu = sxv * Xu + syv * Yu;
        const lqf = (m0 * qf + m3 * qr + m6 * qu) * irf;
        const lqr = (m1 * qf + m4 * qr + m7 * qu) * irr;
        const lqu = (m2 * qf + m5 * qr + m8 * qu) * iru;
        const bq = lqf * ldf + lqr * ldr + lqu * ldu;
        const cq = lqf * lqf + lqr * lqr + lqu * lqu - 1;
        const disc = bq * bq - aq * cq;
        if (disc < 0) continue;
        const t = (-bq + Math.sqrt(disc)) / aq;
        const z = cz0 + t;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const hf = lqf + ldf * t, hr = lqr + ldr * t, hu = lqu + ldu * t;
        const nlf = hf * irf, nlr = hr * irr, nlu = hu * iru;
        const wf = m0 * nlf + m1 * nlr + m2 * nlu;
        const wr = m3 * nlf + m4 * nlr + m5 * nlu;
        const wu = m6 * nlf + m7 * nlr + m8 * nlu;
        const invN = 1 / Math.hypot(wf, wr, wu);
        const nx = (wf * Xf + wr * Xr + wu * Xu) * invN;
        const ny = (wf * Yf + wr * Yr + wu * Yu) * invN;
        const nz = (wf * Zf + wr * Zr + wu * Zu) * invN;
        const nl = nx * Lx + ny * Ly + nz * Lz;
        const col = pick(rm, nl, hf, hr, hu, z);
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  function box(cf, cr, cu, hf, hr, hu, rm, pid, fl = 0, ry = 0, rp = 0, rl = 0) {
    const M = makeRot(ry, rp, rl);
    const m0 = M[0], m1 = M[1], m2 = M[2], m3 = M[3], m4 = M[4], m5 = M[5], m6 = M[6], m7 = M[7], m8 = M[8];
    const cx0 = _cx + (cf * Xf + cr * Xr + cu * Xu) * _sc;
    const cy0 = _cy - (cf * Yf + cr * Yr + cu * Yu) * _sc;
    const cz0 = cf * Zf + cr * Zr + cu * Zu;
    const Rmax = Math.hypot(hf, hr, hu) * _sc + 1.5;
    const x0 = Math.max(1, Math.floor(cx0 - Rmax)), x1 = Math.min(_S - 2, Math.ceil(cx0 + Rmax));
    const y0 = Math.max(1, Math.floor(cy0 - Rmax)), y1 = Math.min(_S - 2, Math.ceil(cy0 + Rmax));
    const df = Zf, dr = Zr, du = Zu;
    const ldf = m0 * df + m3 * dr + m6 * du;
    const ldr = m1 * df + m4 * dr + m7 * du;
    const ldu = m2 * df + m5 * dr + m8 * du;
    const isc = 1 / _sc;
    const he = [hf, hr, hu], ld = [ldf, ldr, ldu];
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf, qr = sxv * Xr + syv * Yr, qu = sxv * Xu + syv * Yu;
        const lq = [m0 * qf + m3 * qr + m6 * qu, m1 * qf + m4 * qr + m7 * qu, m2 * qf + m5 * qr + m8 * qu];
        let tMin = -1e9, tMax = 1e9, hitAx = 0, hitSg = 1;
        for (let k = 0; k < 3; k++) {
          const d = ld[k], q = lq[k], h = he[k];
          if (Math.abs(d) < 1e-6) {
            if (q < -h || q > h) { tMin = 1e9; break; }
          } else {
            let t1 = (-h - q) / d, t2 = (h - q) / d, sg = -1;
            if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; sg = 1; }
            if (t1 > tMin) { tMin = t1; hitAx = k; hitSg = sg; }
            if (t2 < tMax) tMax = t2;
            if (tMin > tMax) break;
          }
        }
        if (tMin > tMax) continue;
        // Front face is tMax (ray runs along +camZ toward viewer!)
        // Wait: tMin is far exit, tMax is near hit! Re-find near face:
        const z = cz0 + tMax;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const pf = lq[0] + ld[0] * tMax, pr = lq[1] + ld[1] * tMax, pu = lq[2] + ld[2] * tMax;
        let ax = 0, sg = 1, best = 1e9;
        const df0 = Math.abs(Math.abs(pf) - hf), dr0 = Math.abs(Math.abs(pr) - hr), du0 = Math.abs(Math.abs(pu) - hu);
        if (df0 <= dr0 && df0 <= du0) { ax = 0; sg = pf >= 0 ? 1 : -1; best = df0; }
        else if (dr0 <= du0) { ax = 1; sg = pr >= 0 ? 1 : -1; best = dr0; }
        else { ax = 2; sg = pu >= 0 ? 1 : -1; best = du0; }
        const nlf = ax === 0 ? sg : 0, nlr = ax === 1 ? sg : 0, nlu = ax === 2 ? sg : 0;
        const wf = m0 * nlf + m1 * nlr + m2 * nlu;
        const wr = m3 * nlf + m4 * nlr + m5 * nlu;
        const wu = m6 * nlf + m7 * nlr + m8 * nlu;
        const nl = (wf * Xf + wr * Xr + wu * Xu) * Lx + (wf * Yf + wr * Yr + wu * Yu) * Ly + (wf * Zf + wr * Zr + wu * Zu) * Lz;
        const fid = ax === 0 ? sg : ax === 1 ? 2 * sg : 3 * sg;
        const col = pick(rm, nl, fid, pf / Math.max(0.01, hf), pr / Math.max(0.01, hr), pu / Math.max(0.01, hu));
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  // Exact ray-frustum (tapered cylinder/cone) from A to B with radii r1, r2
  function cyl(f1, r1, u1, f2, r2, u2, rad1, rad2, rm, pid, fl = 0, cap1 = 1, cap2 = 1) {
    const af = f2 - f1, ar = r2 - r1, au = u2 - u1;
    const len = Math.hypot(af, ar, au);
    if (len < 1e-4) { ell(f1, r1, u1, rad1, rad1, rad1, rm, pid, fl); return; }
    const tf = af / len, tr = ar / len, tu = au / len;
    // Build orthonormal tangent frame (ef,er,eu) & (bf,br,bu)
    let uf = 0, ur = 0, uu = 1;
    if (Math.abs(tu) > 0.9) { uf = 1; ur = 0; uu = 0; }
    let ef = ur * tu - uu * tr, er = uu * tf - uf * tu, eu = uf * tr - ur * tf;
    const el = Math.hypot(ef, er, eu); ef /= el; er /= el; eu /= el;
    const bf = tr * eu - tu * er, br = tu * ef - tf * eu, bu = tf * er - tr * ef;
    const p1 = proj(f1, r1, u1), p2 = proj(f2, r2, u2);
    const pad = Math.max(rad1, rad2) * _sc + 2;
    const x0 = Math.max(1, Math.floor(Math.min(p1[0], p2[0]) - pad)), x1 = Math.min(_S - 2, Math.ceil(Math.max(p1[0], p2[0]) + pad));
    const y0 = Math.max(1, Math.floor(Math.min(p1[1], p2[1]) - pad)), y1 = Math.min(_S - 2, Math.ceil(Math.max(p1[1], p2[1]) + pad));
    const cf = (f1 + f2) * 0.5, cr = (r1 + r2) * 0.5, cu = (u1 + u2) * 0.5;
    const cx0 = _cx + (cf * Xf + cr * Xr + cu * Xu) * _sc;
    const cy0 = _cy - (cf * Yf + cr * Yr + cu * Yu) * _sc;
    const cz0 = cf * Zf + cr * Zr + cu * Zu;
    const hlen = len * 0.5, drad = (rad2 - rad1) / len, rmid = (rad1 + rad2) * 0.5;
    const isc = 1 / _sc;
    const dt = Zf * tf + Zr * tr + Zu * tu;
    const de = Zf * ef + Zr * er + Zu * eu;
    const db = Zf * bf + Zr * br + Zu * bu;
    const aq = de * de + db * db - drad * drad * dt * dt;
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf, qr = sxv * Xr + syv * Yr, qu = sxv * Xu + syv * Yu;
        const qt = qf * tf + qr * tr + qu * tu;
        const qe = qf * ef + qr * er + qu * eu;
        const qb = qf * bf + qr * br + qu * bu;
        let bestT = -1e9, hit = 0, nhf = 0, nhr = 0, nhu = 0, huFrac = 0, ang = 0;
        // Side cone/cylinder hit (largest valid t = closest to viewer)
        const r0q = rmid + drad * qt;
        const bq = qe * de + qb * db - r0q * drad * dt;
        const cq = qe * qe + qb * qb - r0q * r0q;
        if (Math.abs(aq) > 1e-6) {
          const disc = bq * bq - aq * cq;
          if (disc >= 0) {
            const sd = Math.sqrt(disc);
            for (let k = 0; k < 2; k++) {
              const tt = (-bq + (k === 0 ? sd : -sd)) / aq;
              const s = qt + dt * tt;
              if (s >= -hlen && s <= hlen && tt > bestT) {
                bestT = tt; hit = 1;
                const pe = qe + de * tt, pb = qb + db * tt;
                const pl = Math.hypot(pe, pb) || 1;
                const ne = pe / pl, nb = pb / pl, nt = -drad;
                const nl0 = Math.hypot(1, drad);
                nhf = (ne * ef + nb * bf + nt * tf) / nl0;
                nhr = (ne * er + nb * br + nt * tr) / nl0;
                nhu = (ne * eu + nb * bu + nt * tu) / nl0;
                huFrac = (s + hlen) / len;
                ang = Math.atan2(pb, pe);
                break;
              }
            }
          }
        }
        // End caps
        if (Math.abs(dt) > 1e-6) {
          if (cap1) {
            const tc = (-hlen - qt) / dt;
            if (tc > bestT) {
              const pe = qe + de * tc, pb = qb + db * tc;
              if (pe * pe + pb * pb <= rad1 * rad1) {
                bestT = tc; hit = 2; nhf = -tf; nhr = -tr; nhu = -tu; huFrac = 0; ang = Math.atan2(pb, pe);
              }
            }
          }
          if (cap2) {
            const tc = (hlen - qt) / dt;
            if (tc > bestT) {
              const pe = qe + de * tc, pb = qb + db * tc;
              if (pe * pe + pb * pb <= rad2 * rad2) {
                bestT = tc; hit = 3; nhf = tf; nhr = tr; nhu = tu; huFrac = 1; ang = Math.atan2(pb, pe);
              }
            }
          }
        }
        if (!hit) continue;
        const z = cz0 + bestT;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const nl = (nhf * Xf + nhr * Xr + nhu * Xu) * Lx + (nhf * Yf + nhr * Yr + nhu * Yu) * Ly + (nhf * Zf + nhr * Zr + nhu * Zu) * Lz;
        const col = pick(rm, nl, huFrac, hit, ang, z);
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  function cap(f1, r1, u1, f2, r2, u2, rad1, rad2, rm, pid, fl = 0) {
    cyl(f1, r1, u1, f2, r2, u2, rad1, rad2, rm, pid, fl, 0, 0);
    ell(f1, r1, u1, rad1, rad1, rad1, rm, pid, fl);
    if (f1 !== f2 || r1 !== r2 || u1 !== u2 || rad1 !== rad2) {
      ell(f2, r2, u2, rad2, rad2, rad2, rm, pid, fl);
    }
  }
  function tube(pts, rA, rB, rm, pid, fl = 0) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[i + 1];
      const r1 = rA + (rB - rA) * (i / n);
      const r2 = rA + (rB - rA) * ((i + 1) / n);
      cap(a[0], a[1], a[2], b[0], b[1], b[2], r1, r2, rm, pid, fl);
    }
  }
  // 3D thick polygon slab (wings, capes, scarves, horns, bangs, collars, ears)
  function plate(pts, halfT, rm, pid, fl = 0) {
    const n = pts.length;
    if (n < 3) return;
    const p0 = pts[0], p1 = pts[1], p2 = pts[2];
    let ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
    let ax = p2[0] - p0[0], ay = p2[1] - p0[1], az = p2[2] - p0[2];
    let nf = uy * az - uz * ay, nr = uz * ax - ux * az, nu = ux * ay - uy * ax;
    const nl0 = Math.hypot(nf, nr, nu) || 1; nf /= nl0; nr /= nl0; nu /= nl0;
    // Flip normal to face viewer
    const ndz = nf * Zf + nr * Zr + nu * Zu;
    if (ndz < 0) { nf = -nf; nr = -nr; nu = -nu; }
    const vf = nr * uz - nu * uy, vr = nu * ux - nf * uz, vu = nf * uy - nr * ux;
    // Project 2D bounds + store polygon 2D coords
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    let minU = 1e9, maxU = -1e9, minV = 1e9, maxV = -1e9;
    const pu2 = new Float32Array(n), pv2 = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const sp = proj(p[0], p[1], p[2]);
      if (sp[0] < minX) minX = sp[0]; if (sp[0] > maxX) maxX = sp[0];
      if (sp[1] < minY) minY = sp[1]; if (sp[1] > maxY) maxY = sp[1];
      const dx = p[0] - p0[0], dy = p[1] - p0[1], dz = p[2] - p0[2];
      const u = dx * ux + dy * uy + dz * uz;
      const v = dx * vf + dy * vr + dz * vu;
      pu2[i] = u; pv2[i] = v;
      if (u < minU) minU = u; if (u > maxU) maxU = u;
      if (v < minV) minV = v; if (v > maxV) maxV = v;
    }
    const pad = Math.max(1, halfT * _sc + 1);
    const x0 = Math.max(1, Math.floor(minX - pad)), x1 = Math.min(_S - 2, Math.ceil(maxX + pad));
    const y0 = Math.max(1, Math.floor(minY - pad)), y1 = Math.min(_S - 2, Math.ceil(maxY + pad));
    const cx0 = _cx + (p0[0] * Xf + p0[1] * Xr + p0[2] * Xu) * _sc;
    const cy0 = _cy - (p0[0] * Yf + p0[1] * Yr + p0[2] * Yu) * _sc;
    const cz0 = p0[0] * Zf + p0[1] * Zr + p0[2] * Zu;
    const denom = nf * Zf + nr * Zr + nu * Zu;
    if (Math.abs(denom) < 0.08) return;
    const nlBase = (nf * Xf + nr * Xr + nu * Xu) * Lx + (nf * Yf + nr * Yr + nu * Yu) * Ly + denom * Lz;
    const isc = 1 / _sc;
    const wu = Math.max(1, maxU - minU), wv = Math.max(1, maxV - minV);
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf, qr = sxv * Xr + syv * Yr, qu = sxv * Xu + syv * Yu;
        const t = (halfT - (qf * nf + qr * nr + qu * nu)) / denom;
        const z = cz0 + t;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const hf = qf + Zf * t, hr = qr + Zr * t, hu = qu + Zu * t;
        const u = hf * ux + hr * uy + hu * uz;
        const v = hf * vf + hr * vr + hu * vu;
        let inside = false;
        for (let a = 0, b = n - 1; a < n; b = a++) {
          const va = pv2[a], vb = pv2[b];
          if ((va > v) !== (vb > v) && u < (pu2[b] - pu2[a]) * (v - va) / (vb - va) + pu2[a]) inside = !inside;
        }
        if (!inside) continue;
        const col = pick(rm, nlBase, (u - minU) / wu, (v - minV) / wv, hf, hu);
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  function ring(cf, cr, cu, R, rTube, af, ar, au, rm, pid, fl = 0, steps = 28, skipFn = null, wobFn = null) {
    const al = Math.hypot(af, ar, au) || 1;
    const nf = af / al, nr = ar / al, nu = au / al;
    let tf = 0, tr = 0, tu = 1;
    if (Math.abs(nu) > 0.9) { tf = 1; tr = 0; tu = 0; }
    let ef = tr * nu - tu * nr, er = tu * nf - tf * nu, eu = tf * nr - tr * nf;
    const el = Math.hypot(ef, er, eu); ef /= el; er /= el; eu /= el;
    const bf = nr * eu - nu * er, br = nu * ef - nf * eu, bu = nf * er - nr * ef;
    for (let i = 0; i < steps; i++) {
      if (skipFn && skipFn(i, steps)) continue;
      const a = i * Math.PI * 2 / steps;
      const j = wobFn ? wobFn(a, i) : 0;
      const rr = R + j;
      const ca = Math.cos(a) * rr, sa = Math.sin(a) * rr;
      ell(cf + ef * ca + bf * sa, cr + er * ca + br * sa, cu + eu * ca + bu * sa, rTube, rTube, rTube, rm, pid, fl);
    }
  }
  // Projected pixel stamp on an existing part (or free-floating sparkle)
  function dot3(f, r, u, col, pid = 0, fl = 4, zBias = 0.6, rad = 0) {
    const p = proj(f, r, u);
    const ix = Math.round(p[0]), iy = Math.round(p[1]), zz = p[2] + zBias;
    for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) {
      if (rad > 0 && dx * dx + dy * dy > rad * rad + 0.35) continue;
      const px = ix + dx, py = iy + dy;
      if (px < 1 || py < 1 || px >= _S - 1 || py >= _S - 1) continue;
      const i = py * _S + px;
      if (zz > zBuf[i]) { zBuf[i] = zz; cBuf[i] = col; if (pid) pBuf[i] = pid; fBuf[i] = fl; }
    }
  }
  function spark3(f, r, u, rad, c1, c2, pid = 250) {
    const p = proj(f, r, u);
    const ix = Math.round(p[0]), iy = Math.round(p[1]), zz = p[2] + 2.5;
    for (let d = -rad; d <= rad; d++) {
      const col = Math.abs(d) <= 1 ? c1 : c2;
      if (ix + d >= 1 && ix + d < _S - 1 && iy >= 1 && iy < _S - 1) {
        const i = iy * _S + ix + d; if (zz > zBuf[i]) { zBuf[i] = zz; cBuf[i] = col; pBuf[i] = pid; fBuf[i] = 18; }
      }
      if (ix >= 1 && ix < _S - 1 && iy + d >= 1 && iy + d < _S - 1) {
        const i = (iy + d) * _S + ix; if (zz > zBuf[i]) { zBuf[i] = zz; cBuf[i] = col; pBuf[i] = pid; fBuf[i] = 18; }
      }
    }
  }
  // Crisp quarter-view chibi face stamped strictly onto visible pixels of headPid!
  function face3(hf, hr, hu, rF, blink, iris, irisHi, whiteC, blushC, mouth = 1, angry = 0, happy = 0, headPid = 10, yawOff = 0) {
    const paintIfHead = (px, py, ez, col, force = 0) => {
      if (px < 1 || px >= _S - 1 || py < 1 || py >= _S - 1) return;
      const i = py * _S + px;
      if (pBuf[i] === headPid || (force && ez > zBuf[i] - 0.8)) {
        cBuf[i] = col; zBuf[i] = Math.max(zBuf[i], ez); fBuf[i] = 4;
      }
    };
    const eyeAt = (rPos, isFar) => {
      // Shift eye anchor slightly inward on skull surface so eyes sit centered on visible face!
      const p = proj(hf + rF * 0.86, hr + rPos, hu);
      const ex = Math.round(p[0]), ey = Math.round(p[1]), ez = p[2] + 1.8;
      const ew = isFar ? 2 : 3;
      if (blink) {
        for (let dx = -1; dx < ew; dx++) paintIfHead(ex + dx, ey + 1, ez, K);
        return;
      }
      if (happy) {
        const pts = isFar ? [[-1, 1], [0, 0], [1, 1]] : [[-1, 1], [0, 0], [1, 0], [2, 1]];
        for (const [dx, dy] of pts) paintIfHead(ex + dx, ey + dy, ez, K);
        return;
      }
      for (let dy = -2; dy <= 1; dy++) {
        for (let dx = 0; dx < ew; dx++) {
          let c = K;
          if (dy === 1) c = (dx === 1 || (ew === 2 && dx === 0)) ? irisHi : iris;
          if (dy === 0) c = dx === 0 ? whiteC : iris;
          if (dy === -1 && dx === 0 && !isFar) c = whiteC;
          paintIfHead(ex + dx - 1, ey + dy, ez, c);
        }
      }
      if (angry) {
        const sgn = isFar ? -1 : 1;
        for (let k = 0; k <= ew; k++) {
          paintIfHead(ex - 1 + k, ey - 3 + (sgn > 0 ? Math.floor(k / 2) : Math.floor((ew - k) / 2)), ez, K);
        }
      }
    };
    eyeAt(3.6 + yawOff, 0);
    eyeAt(-3.1 + yawOff, 1);
    if (blushC) {
      for (const rp of [5.8 + yawOff, -4.8 + yawOff]) {
        const bp = proj(hf + rF * 0.80, hr + rp, hu - 2.6);
        const bx = Math.round(bp[0]), by = Math.round(bp[1]), bz = bp[2] + 1.5;
        paintIfHead(bx, by, bz, blushC);
        paintIfHead(bx + 1, by, bz, blushC);
      }
    }
    if (mouth) {
      const mp = proj(hf + rF * 0.90, hr + yawOff + 0.1, hu - 3.6);
      const mx = Math.round(mp[0]), my = Math.round(mp[1]), mz = mp[2] + 1.6;
      if (mouth === 1) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my, mz, K); paintIfHead(mx + 1, my - 1, mz, K);
      } else if (mouth === 2) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my, mz, K); paintIfHead(mx + 1, my, mz, K);
        paintIfHead(mx, my + 1, mz, blushC || K);
      } else if (mouth === 3) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my, mz, K);
      } else if (mouth === 4) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my - 1, mz, K);
      }
    }
  }
  // Curved scalloped bat / dragon wing extruded from rib segments (zero edge-on flatness!)
  function batWing(rf, rr, ru, side, span, hgt, flap, boneRm, webRm, pid) {
    // side = +1 (near/+r), -1 (far/-r). Spreads back-left (-f, side*+r) so silhouette reads big!
    const s = side;
    const fDir = s > 0 ? -0.62 : 0.18, rDir = s > 0 ? 0.78 : -0.98;
    const elbowF = rf + fDir * span * 0.42, elbowR = rr + rDir * span * 0.45, elbowU = ru + hgt * 0.68 + flap * 0.65;
    const tipF = rf + fDir * span, tipR = rr + rDir * span, tipU = ru + hgt * 0.85 + flap;
    const rib1F = rf + fDir * span * 0.82, rib1R = rr + rDir * span * 0.82, rib1U = ru + hgt * 0.14 + flap * 0.35;
    const rib2F = rf + fDir * span * 0.56, rib2R = rr + rDir * span * 0.58, rib2U = ru - hgt * 0.12 + flap * 0.1;
    const rib3F = rf + fDir * span * 0.28, rib3R = rr + rDir * span * 0.32, rib3U = ru - hgt * 0.26;
    const baseF = rf + fDir * 2.5, baseR = rr + rDir * 2.5, baseU = ru - hgt * 0.16;
    // Draw scalloped membrane in 3 triangular fan panels via curved quadratic dips!
    const panel = (af, ar, au, bf, br, bu, cf, cr, cu, dip) => {
      const steps = 10;
      for (let i = 0; i < steps; i++) {
        const u0 = i / steps, u1 = (i + 1) / steps;
        const arc = (t) => -Math.sin(t * Math.PI) * dip;
        const mf0 = bf + (cf - bf) * u0, mr0 = br + (cr - br) * u0, mu0 = bu + (cu - bu) * u0 - arc(u0);
        const mf1 = bf + (cf - bf) * u1, mr1 = br + (cr - br) * u1, mu1 = bu + (cu - bu) * u1 - arc(u1);
        plate([[af, ar, au], [mf0, mr0, mu0], [mf1, mr1, mu1]], 0.72, webRm, pid, 8);
      }
    };
    panel(elbowF, elbowR, elbowU, tipF, tipR, tipU, rib1F, rib1R, rib1U, hgt * 0.22);
    panel(elbowF, elbowR, elbowU, rib1F, rib1R, rib1U, rib2F, rib2R, rib2U, hgt * 0.20);
    panel(elbowF, elbowR, elbowU, rib2F, rib2R, rib2U, rib3F, rib3R, rib3U, hgt * 0.16);
    panel(elbowF, elbowR, elbowU, rib3F, rib3R, rib3U, baseF, baseR, baseU, hgt * 0.12);
    // Bone arm + fingers
    cap(rf, rr, ru, elbowF, elbowR, elbowU, 1.45, 1.15, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, tipF, tipR, tipU, 1.1, 0.7, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, rib1F, rib1R, rib1U, 0.85, 0.55, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, rib2F, rib2R, rib2U, 0.75, 0.5, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, rib3F, rib3R, rib3U, 0.7, 0.45, boneRm, pid, 0);
  }
  // Layered feathered angel / fallen-angel wing!
  function featherWing(rf, rr, ru, side, span, hgt, flap, rm, pid) {
    const s = side, fDir = s > 0 ? -0.60 : 0.18, rDir = s > 0 ? 0.80 : -0.98;
    const elbowF = rf + fDir * span * 0.46, elbowR = rr + rDir * span * 0.48, elbowU = ru + hgt * 0.56 + flap * 0.6;
    const tipF = rf + fDir * span, tipR = rr + rDir * span, tipU = ru + hgt * 0.62 + flap;
    cap(rf, rr, ru, elbowF, elbowR, elbowU, 2.2, 1.9, rm, pid, 0);
    cap(elbowF, elbowR, elbowU, tipF, tipR, tipU, 1.8, 1.0, rm, pid, 0);
    for (let k = 0; k < 5; k++) {
      const f = k / 4;
      const sx = rf + (tipF - rf) * (0.28 + f * 0.68);
      const sr = rr + (tipR - rr) * (0.28 + f * 0.68);
      const su = ru + hgt * (0.25 + Math.sin(f * Math.PI) * 0.35) + flap * (0.3 + f * 0.65);
      const len = hgt * (0.68 - f * 0.22);
      cap(sx, sr, su, sx + fDir * 2.5, sr + rDir * 2.2, su - len, 2.4 - f * 0.5, 1.3, rm, pid, 8);
    }
  }
  // Wide billowing cloth cape/scarf angled broadside to the iso camera!
  function cape3D(rf, rr, ru, wHalf, drop, backLen, wave, rm, pid) {
    const rows = 5;
    const pts = (i, j) => {
      const fy = i / rows, fx = j; // j: -1 far (-r) .. +1 near (+r)
      const wf = Math.sin(wave - fy * 2.4) * fy * 2.0;
      const wide = wHalf * (0.85 + fy * 0.72);
      // Keep cape broadside along (-f*0.35, +r) so both cloth drape AND emblem read big!
      return [rf - backLen * fy * 0.55 + wf * 0.4, rr + fx * wide + fy * 5.2 + wf * 0.4, ru - drop * fy];
    };
    for (let i = 0; i < rows; i++) {
      const a0 = pts(i, -1), a1 = pts(i, 1), b1 = pts(i + 1, 1), b0 = pts(i + 1, -1);
      const v0 = i / rows, v1 = (i + 1) / rows;
      plate([a0, a1, b1, b0], 0.9, (nl, u, v) => pick(rm, nl, u, v0 + v * (v1 - v0), a0[2], v0), pid, 8);
    }
  }
  function clearBuf() {
    zBuf.fill(_INF); cBuf.fill(0); pBuf.fill(0); fBuf.fill(0); oBuf.fill(0); data.fill(0);
  }
  function finish() {
    // 1px outer dark silhouette + crisp internal part creases on the *far* side of edges
    for (let y = 1; y < _S - 1; y++) {
      const row = y * _S;
      for (let x = 1; x < _S - 1; x++) {
        const i = row + x;
        const c = cBuf[i];
        if (!c) {
          const n1 = cBuf[i - 1], n2 = cBuf[i + 1], n3 = cBuf[i - _S], n4 = cBuf[i + _S];
          if (n1 || n2 || n3 || n4) {
            const ni = n1 ? i - 1 : n2 ? i + 1 : n3 ? i - _S : i + _S;
            const nf = fBuf[ni];
            if (!(nf & 16)) oBuf[i] = (nf & 2) && _GLOW ? _GLOW : K;
          }
          continue;
        }
        const f = fBuf[i], z = zBuf[i], pid = pBuf[i];
        if (f & 4) continue;
        // Mark *farther* neighbor with crisp K crease when depth jumps or strong crease flag!
        const thr = (f & 8) ? 0.9 : _CZ;
        const check = (ni) => {
          if (!cBuf[ni] || pBuf[ni] === pid || (fBuf[ni] & 4)) return;
          if (z > zBuf[ni] + thr) oBuf[ni] = K;
        };
        check(i - 1); check(i + 1); check(i - _S); check(i + _S);
      }
    }
    for (let i = 0; i < _NN; i++) {
      const col = oBuf[i] || cBuf[i];
      if (col) data[i] = _PAL[col];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % _N) + _N) % _N;
    const ph = t * Math.PI * 2 / _N;
    clearBuf();

    const bob = Math.sin(ph) * 2.2;
    const rPos = [[-10, 21, 16], [4, -20, 17], [-9, 23, -3], [5, -22, -2]];
    for (let k = 0; k < 4; k++) {
      const a = ph + k * Math.PI / 2;
      const b = rPos[k];
      ring(b[0] + Math.sin(a) * 2.0, b[1] + Math.cos(a) * 2.0, b[2] + bob + Math.sin(a) * 2.8, 4.4, 1.4, 0.65, -0.5, 0.5, [G, Y, y], 30 + k, 8, 20);
    }
    cyl(0, 0, -21 + bob, 0, 0, 4 + bob, 11.5, 6.8, (nl, hf, hit, ang) => {
      const wave = Math.sin(ph - hf * 3.0 + ang * 2.0);
      if (hf < 0.14 && wave > 0.3) return nl > 0 ? C : U;
      return nl > 0.55 ? M : nl > 0.18 ? D : B;
    }, 10, 8, 0, 1);
    for (let k = 0; k < 5; k++) {
      const ang = k * Math.PI * 2 / 5 + ph * 0.2;
      const sx = Math.cos(ang) * 10.5, sy = Math.sin(ang) * 10.5;
      cap(sx, sy, -17 + bob, sx * 1.15 + Math.sin(ph + k) * 1.5, sy * 1.15, -24 + bob, 2.8, 0.9, [B, D, M], 10, 0);
    }
    cyl(0, 0, 2 + bob, 0, 0, 7.5 + bob, 13.8, 8.2, (nl, hf) => hf < 0.18 ? (nl > 0.2 ? Y : G) : (nl > 0.45 ? U : D), 11, 8);
    cap(-1, -10, 4 + bob, 5, -16, -4 + bob, 3.2, 2.0, [B, D, M], 12, 8);
    dot3(6, -17, -5 + bob, P, 12, 18, 1.5, 1);
    cap(0, 10, 4 + bob, 6, 17, -5 + bob, 3.3, 2.1, [B, D, M], 13, 8);
    dot3(7, 18, -6 + bob, C, 13, 18, 1.5, 1);
    const mu = 16.5 + bob;
    ell(1.5, 0, mu, 8.2, 9.6, 10.2, [a, A, W], 15, 8);
    cap(0, 6.0, mu + 7.5, -1.5, 7.8, mu + 14.5, 2.8, 0.6, [D, M, U], 16, 8);
    cap(1.0, 0, mu + 8.8, 0.5, 0, mu + 16.2, 3.0, 0.6, [D, M, U], 16, 8);
    cap(0, -6.0, mu + 7.5, -1.5, -7.8, mu + 14.5, 2.7, 0.6, [D, M, U], 16, 8);
    ell(7.8, 0, mu, 2.8, 4.6, 4.8, (nl, hf, hr, hu) => {
      const d = hr * hr + hu * hu;
      if (d > 0.72) return K;
      const sw = Math.sin(ph * 2 + hr * 4 + hu * 4);
      return sw > 0.45 ? C : sw < -0.45 ? P : (d < 0.16 ? W : M);
    }, 15, 4);
    dot3(8.2, 5.4, mu + 1.5, K, 15, 4, 1.5, 0); dot3(8.2, 4.6, mu + 0.8, K, 15, 4, 1.5, 0);
    dot3(8.2, -5.2, mu + 1.5, K, 15, 4, 1.5, 0); dot3(8.2, -4.4, mu + 0.8, K, 15, 4, 1.5, 0);
    const sp = (t % 24) / 24;
    spark3(12, -16, -6 + bob + sp * 6, 1, W, C);
    spark3(-10, 18, 16 + bob - sp * 5, 1, W, P);
  
    return finish();
  };
})();
return voidboss_iso;
},
function(){
const paladin_iso = (() => {
  // 聖騎士　12fps・48コマ
  const _S = 80, _N = 48, _NN = _S * _S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = new Uint32Array(img.data.buffer);
  const _PAL = new Uint32Array([0x0,0xff281725,0xfffdfeff,0xfff9efe8,0xffdfc8b8,0xffb5937e,0xff7d5d4d,0xff1e98d9,0xff54d3ff,0xffa8f4ff,0xffd46828,0xffffa05e,0xff5cb8e6,0xff2e82b8,0xff9eeaff,0xffb3daff,0xff7ea5e6,0xff808aff]);
  const K=1,W=2,A=3,B=4,C=5,D=6,G=7,Y=8,y=9,U=10,u=11,H=12,h=13,L=14,F=15,f=16,P=17;
  const zBuf = new Float32Array(_NN);
  const cBuf = new Uint8Array(_NN);
  const pBuf = new Uint8Array(_NN);
  const fBuf = new Uint8Array(_NN);
  const oBuf = new Uint8Array(_NN);
  const _INF = -1e9;
  const _GLOW = 0;
  const _CZ = 2.6;

  let _cx = 42, _cy = 45, _sc = 1.24;
  let Xf, Xr, Xu, Yf, Yr, Yu, Zf, Zr, Zu;
  // Light from upper-left-front in screen space (x right, y up, z toward camera)
  const _Llen = Math.hypot(-0.52, 0.62, 0.59);
  const Lx = -0.52 / _Llen, Ly = 0.62 / _Llen, Lz = 0.59 / _Llen;

  function setCam(yawD, pitchD, sc, ox, oy) {
    const ya = yawD * Math.PI / 180, pi = pitchD * Math.PI / 180;
    const sy = Math.sin(ya), cy = Math.cos(ya), sp = Math.sin(pi), cp = Math.cos(pi);
    Xf = sy; Xr = -cy; Xu = 0;
    Yf = -cy * sp; Yr = -sy * sp; Yu = cp;
    Zf = cy * cp; Zr = sy * cp; Zu = sp;
    if (sc !== undefined) _sc = sc;
    if (ox !== undefined) _cx = ox;
    if (oy !== undefined) _cy = oy;
  }
  setCam(35, 27, 1.24, 42, 45);

  function proj(f, r, u) {
    return [_cx + (f * Xf + r * Xr + u * Xu) * _sc, _cy - (f * Yf + r * Yr + u * Yu) * _sc, f * Zf + r * Zr + u * Zu];
  }
  function shade4(nl, d, m, l, h) {
    return nl > 0.78 ? h : nl > 0.40 ? l : nl > 0.06 ? m : d;
  }
  function shade3(nl, d, m, l) {
    return nl > 0.52 ? l : nl > 0.12 ? m : d;
  }
  function pick(rm, nl, a, b, c, d) {
    if (typeof rm === "function") return rm(nl, a, b, c, d);
    if (typeof rm === "number") return rm;
    const n = rm.length;
    if (n === 1) return rm[0];
    if (n === 2) return nl > 0.32 ? rm[1] : rm[0];
    if (n === 3) return nl > 0.52 ? rm[2] : nl > 0.12 ? rm[1] : rm[0];
    return nl > 0.78 ? rm[3] : nl > 0.40 ? rm[2] : nl > 0.06 ? rm[1] : rm[0];
  }
  function putZ(i, z, col, pid, fl) {
    if (!col || z <= zBuf[i]) return;
    zBuf[i] = z; cBuf[i] = col; pBuf[i] = pid; fBuf[i] = fl;
  }
  function putPix(sx, sy, z, col, pid, fl) {
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 1 || iy < 1 || ix >= _S - 1 || iy >= _S - 1) return;
    putZ(iy * _S + ix, z, col, pid, fl);
  }
  function makeRot(ry, rp, rr) {
    const cy = Math.cos(ry || 0), sy = Math.sin(ry || 0);
    const cp = Math.cos(rp || 0), sp = Math.sin(rp || 0);
    const cr = Math.cos(rr || 0), sr = Math.sin(rr || 0);
    // R = Rz(ry) * Ry(rp) * Rx(rr)
    return [
      cy * cp, cy * sp * sr - sy * cr, cy * sp * cr + sy * sr,
      sy * cp, sy * sp * sr + cy * cr, sy * sp * cr - cy * sr,
      -sp, cp * sr, cp * cr
    ];
  }
  function ell(cf, cr, cu, rf, rr, ru, rm, pid, fl = 0, ry = 0, rp = 0, rl = 0) {
    const hasR = ry || rp || rl;
    let m0 = 1, m1 = 0, m2 = 0, m3 = 0, m4 = 1, m5 = 0, m6 = 0, m7 = 0, m8 = 1;
    if (hasR) { const M = makeRot(ry, rp, rl); m0 = M[0]; m1 = M[1]; m2 = M[2]; m3 = M[3]; m4 = M[4]; m5 = M[5]; m6 = M[6]; m7 = M[7]; m8 = M[8]; }
    const cx0 = _cx + (cf * Xf + cr * Xr + cu * Xu) * _sc;
    const cy0 = _cy - (cf * Yf + cr * Yr + cu * Yu) * _sc;
    const cz0 = cf * Zf + cr * Zr + cu * Zu;
    const Rmax = Math.max(rf, rr, ru) * _sc + 1.5;
    const x0 = Math.max(1, Math.floor(cx0 - Rmax)), x1 = Math.min(_S - 2, Math.ceil(cx0 + Rmax));
    const y0 = Math.max(1, Math.floor(cy0 - Rmax)), y1 = Math.min(_S - 2, Math.ceil(cy0 + Rmax));
    const irf = 1 / rf, irr = 1 / rr, iru = 1 / ru;
    // Ray dir in local coords
    const df = Zf, dr = Zr, du = Zu;
    const ldf = (m0 * df + m3 * dr + m6 * du) * irf;
    const ldr = (m1 * df + m4 * dr + m7 * du) * irr;
    const ldu = (m2 * df + m5 * dr + m8 * du) * iru;
    const aq = ldf * ldf + ldr * ldr + ldu * ldu;
    const isc = 1 / _sc;
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf;
        const qr = sxv * Xr + syv * Yr;
        const qu = sxv * Xu + syv * Yu;
        const lqf = (m0 * qf + m3 * qr + m6 * qu) * irf;
        const lqr = (m1 * qf + m4 * qr + m7 * qu) * irr;
        const lqu = (m2 * qf + m5 * qr + m8 * qu) * iru;
        const bq = lqf * ldf + lqr * ldr + lqu * ldu;
        const cq = lqf * lqf + lqr * lqr + lqu * lqu - 1;
        const disc = bq * bq - aq * cq;
        if (disc < 0) continue;
        const t = (-bq + Math.sqrt(disc)) / aq;
        const z = cz0 + t;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const hf = lqf + ldf * t, hr = lqr + ldr * t, hu = lqu + ldu * t;
        const nlf = hf * irf, nlr = hr * irr, nlu = hu * iru;
        const wf = m0 * nlf + m1 * nlr + m2 * nlu;
        const wr = m3 * nlf + m4 * nlr + m5 * nlu;
        const wu = m6 * nlf + m7 * nlr + m8 * nlu;
        const invN = 1 / Math.hypot(wf, wr, wu);
        const nx = (wf * Xf + wr * Xr + wu * Xu) * invN;
        const ny = (wf * Yf + wr * Yr + wu * Yu) * invN;
        const nz = (wf * Zf + wr * Zr + wu * Zu) * invN;
        const nl = nx * Lx + ny * Ly + nz * Lz;
        const col = pick(rm, nl, hf, hr, hu, z);
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  function box(cf, cr, cu, hf, hr, hu, rm, pid, fl = 0, ry = 0, rp = 0, rl = 0) {
    const M = makeRot(ry, rp, rl);
    const m0 = M[0], m1 = M[1], m2 = M[2], m3 = M[3], m4 = M[4], m5 = M[5], m6 = M[6], m7 = M[7], m8 = M[8];
    const cx0 = _cx + (cf * Xf + cr * Xr + cu * Xu) * _sc;
    const cy0 = _cy - (cf * Yf + cr * Yr + cu * Yu) * _sc;
    const cz0 = cf * Zf + cr * Zr + cu * Zu;
    const Rmax = Math.hypot(hf, hr, hu) * _sc + 1.5;
    const x0 = Math.max(1, Math.floor(cx0 - Rmax)), x1 = Math.min(_S - 2, Math.ceil(cx0 + Rmax));
    const y0 = Math.max(1, Math.floor(cy0 - Rmax)), y1 = Math.min(_S - 2, Math.ceil(cy0 + Rmax));
    const df = Zf, dr = Zr, du = Zu;
    const ldf = m0 * df + m3 * dr + m6 * du;
    const ldr = m1 * df + m4 * dr + m7 * du;
    const ldu = m2 * df + m5 * dr + m8 * du;
    const isc = 1 / _sc;
    const he = [hf, hr, hu], ld = [ldf, ldr, ldu];
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf, qr = sxv * Xr + syv * Yr, qu = sxv * Xu + syv * Yu;
        const lq = [m0 * qf + m3 * qr + m6 * qu, m1 * qf + m4 * qr + m7 * qu, m2 * qf + m5 * qr + m8 * qu];
        let tMin = -1e9, tMax = 1e9, hitAx = 0, hitSg = 1;
        for (let k = 0; k < 3; k++) {
          const d = ld[k], q = lq[k], h = he[k];
          if (Math.abs(d) < 1e-6) {
            if (q < -h || q > h) { tMin = 1e9; break; }
          } else {
            let t1 = (-h - q) / d, t2 = (h - q) / d, sg = -1;
            if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; sg = 1; }
            if (t1 > tMin) { tMin = t1; hitAx = k; hitSg = sg; }
            if (t2 < tMax) tMax = t2;
            if (tMin > tMax) break;
          }
        }
        if (tMin > tMax) continue;
        // Front face is tMax (ray runs along +camZ toward viewer!)
        // Wait: tMin is far exit, tMax is near hit! Re-find near face:
        const z = cz0 + tMax;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const pf = lq[0] + ld[0] * tMax, pr = lq[1] + ld[1] * tMax, pu = lq[2] + ld[2] * tMax;
        let ax = 0, sg = 1, best = 1e9;
        const df0 = Math.abs(Math.abs(pf) - hf), dr0 = Math.abs(Math.abs(pr) - hr), du0 = Math.abs(Math.abs(pu) - hu);
        if (df0 <= dr0 && df0 <= du0) { ax = 0; sg = pf >= 0 ? 1 : -1; best = df0; }
        else if (dr0 <= du0) { ax = 1; sg = pr >= 0 ? 1 : -1; best = dr0; }
        else { ax = 2; sg = pu >= 0 ? 1 : -1; best = du0; }
        const nlf = ax === 0 ? sg : 0, nlr = ax === 1 ? sg : 0, nlu = ax === 2 ? sg : 0;
        const wf = m0 * nlf + m1 * nlr + m2 * nlu;
        const wr = m3 * nlf + m4 * nlr + m5 * nlu;
        const wu = m6 * nlf + m7 * nlr + m8 * nlu;
        const nl = (wf * Xf + wr * Xr + wu * Xu) * Lx + (wf * Yf + wr * Yr + wu * Yu) * Ly + (wf * Zf + wr * Zr + wu * Zu) * Lz;
        const fid = ax === 0 ? sg : ax === 1 ? 2 * sg : 3 * sg;
        const col = pick(rm, nl, fid, pf / Math.max(0.01, hf), pr / Math.max(0.01, hr), pu / Math.max(0.01, hu));
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  // Exact ray-frustum (tapered cylinder/cone) from A to B with radii r1, r2
  function cyl(f1, r1, u1, f2, r2, u2, rad1, rad2, rm, pid, fl = 0, cap1 = 1, cap2 = 1) {
    const af = f2 - f1, ar = r2 - r1, au = u2 - u1;
    const len = Math.hypot(af, ar, au);
    if (len < 1e-4) { ell(f1, r1, u1, rad1, rad1, rad1, rm, pid, fl); return; }
    const tf = af / len, tr = ar / len, tu = au / len;
    // Build orthonormal tangent frame (ef,er,eu) & (bf,br,bu)
    let uf = 0, ur = 0, uu = 1;
    if (Math.abs(tu) > 0.9) { uf = 1; ur = 0; uu = 0; }
    let ef = ur * tu - uu * tr, er = uu * tf - uf * tu, eu = uf * tr - ur * tf;
    const el = Math.hypot(ef, er, eu); ef /= el; er /= el; eu /= el;
    const bf = tr * eu - tu * er, br = tu * ef - tf * eu, bu = tf * er - tr * ef;
    const p1 = proj(f1, r1, u1), p2 = proj(f2, r2, u2);
    const pad = Math.max(rad1, rad2) * _sc + 2;
    const x0 = Math.max(1, Math.floor(Math.min(p1[0], p2[0]) - pad)), x1 = Math.min(_S - 2, Math.ceil(Math.max(p1[0], p2[0]) + pad));
    const y0 = Math.max(1, Math.floor(Math.min(p1[1], p2[1]) - pad)), y1 = Math.min(_S - 2, Math.ceil(Math.max(p1[1], p2[1]) + pad));
    const cf = (f1 + f2) * 0.5, cr = (r1 + r2) * 0.5, cu = (u1 + u2) * 0.5;
    const cx0 = _cx + (cf * Xf + cr * Xr + cu * Xu) * _sc;
    const cy0 = _cy - (cf * Yf + cr * Yr + cu * Yu) * _sc;
    const cz0 = cf * Zf + cr * Zr + cu * Zu;
    const hlen = len * 0.5, drad = (rad2 - rad1) / len, rmid = (rad1 + rad2) * 0.5;
    const isc = 1 / _sc;
    const dt = Zf * tf + Zr * tr + Zu * tu;
    const de = Zf * ef + Zr * er + Zu * eu;
    const db = Zf * bf + Zr * br + Zu * bu;
    const aq = de * de + db * db - drad * drad * dt * dt;
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf, qr = sxv * Xr + syv * Yr, qu = sxv * Xu + syv * Yu;
        const qt = qf * tf + qr * tr + qu * tu;
        const qe = qf * ef + qr * er + qu * eu;
        const qb = qf * bf + qr * br + qu * bu;
        let bestT = -1e9, hit = 0, nhf = 0, nhr = 0, nhu = 0, huFrac = 0, ang = 0;
        // Side cone/cylinder hit (largest valid t = closest to viewer)
        const r0q = rmid + drad * qt;
        const bq = qe * de + qb * db - r0q * drad * dt;
        const cq = qe * qe + qb * qb - r0q * r0q;
        if (Math.abs(aq) > 1e-6) {
          const disc = bq * bq - aq * cq;
          if (disc >= 0) {
            const sd = Math.sqrt(disc);
            for (let k = 0; k < 2; k++) {
              const tt = (-bq + (k === 0 ? sd : -sd)) / aq;
              const s = qt + dt * tt;
              if (s >= -hlen && s <= hlen && tt > bestT) {
                bestT = tt; hit = 1;
                const pe = qe + de * tt, pb = qb + db * tt;
                const pl = Math.hypot(pe, pb) || 1;
                const ne = pe / pl, nb = pb / pl, nt = -drad;
                const nl0 = Math.hypot(1, drad);
                nhf = (ne * ef + nb * bf + nt * tf) / nl0;
                nhr = (ne * er + nb * br + nt * tr) / nl0;
                nhu = (ne * eu + nb * bu + nt * tu) / nl0;
                huFrac = (s + hlen) / len;
                ang = Math.atan2(pb, pe);
                break;
              }
            }
          }
        }
        // End caps
        if (Math.abs(dt) > 1e-6) {
          if (cap1) {
            const tc = (-hlen - qt) / dt;
            if (tc > bestT) {
              const pe = qe + de * tc, pb = qb + db * tc;
              if (pe * pe + pb * pb <= rad1 * rad1) {
                bestT = tc; hit = 2; nhf = -tf; nhr = -tr; nhu = -tu; huFrac = 0; ang = Math.atan2(pb, pe);
              }
            }
          }
          if (cap2) {
            const tc = (hlen - qt) / dt;
            if (tc > bestT) {
              const pe = qe + de * tc, pb = qb + db * tc;
              if (pe * pe + pb * pb <= rad2 * rad2) {
                bestT = tc; hit = 3; nhf = tf; nhr = tr; nhu = tu; huFrac = 1; ang = Math.atan2(pb, pe);
              }
            }
          }
        }
        if (!hit) continue;
        const z = cz0 + bestT;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const nl = (nhf * Xf + nhr * Xr + nhu * Xu) * Lx + (nhf * Yf + nhr * Yr + nhu * Yu) * Ly + (nhf * Zf + nhr * Zr + nhu * Zu) * Lz;
        const col = pick(rm, nl, huFrac, hit, ang, z);
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  function cap(f1, r1, u1, f2, r2, u2, rad1, rad2, rm, pid, fl = 0) {
    cyl(f1, r1, u1, f2, r2, u2, rad1, rad2, rm, pid, fl, 0, 0);
    ell(f1, r1, u1, rad1, rad1, rad1, rm, pid, fl);
    if (f1 !== f2 || r1 !== r2 || u1 !== u2 || rad1 !== rad2) {
      ell(f2, r2, u2, rad2, rad2, rad2, rm, pid, fl);
    }
  }
  function tube(pts, rA, rB, rm, pid, fl = 0) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[i + 1];
      const r1 = rA + (rB - rA) * (i / n);
      const r2 = rA + (rB - rA) * ((i + 1) / n);
      cap(a[0], a[1], a[2], b[0], b[1], b[2], r1, r2, rm, pid, fl);
    }
  }
  // 3D thick polygon slab (wings, capes, scarves, horns, bangs, collars, ears)
  function plate(pts, halfT, rm, pid, fl = 0) {
    const n = pts.length;
    if (n < 3) return;
    const p0 = pts[0], p1 = pts[1], p2 = pts[2];
    let ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
    let ax = p2[0] - p0[0], ay = p2[1] - p0[1], az = p2[2] - p0[2];
    let nf = uy * az - uz * ay, nr = uz * ax - ux * az, nu = ux * ay - uy * ax;
    const nl0 = Math.hypot(nf, nr, nu) || 1; nf /= nl0; nr /= nl0; nu /= nl0;
    // Flip normal to face viewer
    const ndz = nf * Zf + nr * Zr + nu * Zu;
    if (ndz < 0) { nf = -nf; nr = -nr; nu = -nu; }
    const vf = nr * uz - nu * uy, vr = nu * ux - nf * uz, vu = nf * uy - nr * ux;
    // Project 2D bounds + store polygon 2D coords
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    let minU = 1e9, maxU = -1e9, minV = 1e9, maxV = -1e9;
    const pu2 = new Float32Array(n), pv2 = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const sp = proj(p[0], p[1], p[2]);
      if (sp[0] < minX) minX = sp[0]; if (sp[0] > maxX) maxX = sp[0];
      if (sp[1] < minY) minY = sp[1]; if (sp[1] > maxY) maxY = sp[1];
      const dx = p[0] - p0[0], dy = p[1] - p0[1], dz = p[2] - p0[2];
      const u = dx * ux + dy * uy + dz * uz;
      const v = dx * vf + dy * vr + dz * vu;
      pu2[i] = u; pv2[i] = v;
      if (u < minU) minU = u; if (u > maxU) maxU = u;
      if (v < minV) minV = v; if (v > maxV) maxV = v;
    }
    const pad = Math.max(1, halfT * _sc + 1);
    const x0 = Math.max(1, Math.floor(minX - pad)), x1 = Math.min(_S - 2, Math.ceil(maxX + pad));
    const y0 = Math.max(1, Math.floor(minY - pad)), y1 = Math.min(_S - 2, Math.ceil(maxY + pad));
    const cx0 = _cx + (p0[0] * Xf + p0[1] * Xr + p0[2] * Xu) * _sc;
    const cy0 = _cy - (p0[0] * Yf + p0[1] * Yr + p0[2] * Yu) * _sc;
    const cz0 = p0[0] * Zf + p0[1] * Zr + p0[2] * Zu;
    const denom = nf * Zf + nr * Zr + nu * Zu;
    if (Math.abs(denom) < 0.08) return;
    const nlBase = (nf * Xf + nr * Xr + nu * Xu) * Lx + (nf * Yf + nr * Yr + nu * Yu) * Ly + denom * Lz;
    const isc = 1 / _sc;
    const wu = Math.max(1, maxU - minU), wv = Math.max(1, maxV - minV);
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf, qr = sxv * Xr + syv * Yr, qu = sxv * Xu + syv * Yu;
        const t = (halfT - (qf * nf + qr * nr + qu * nu)) / denom;
        const z = cz0 + t;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const hf = qf + Zf * t, hr = qr + Zr * t, hu = qu + Zu * t;
        const u = hf * ux + hr * uy + hu * uz;
        const v = hf * vf + hr * vr + hu * vu;
        let inside = false;
        for (let a = 0, b = n - 1; a < n; b = a++) {
          const va = pv2[a], vb = pv2[b];
          if ((va > v) !== (vb > v) && u < (pu2[b] - pu2[a]) * (v - va) / (vb - va) + pu2[a]) inside = !inside;
        }
        if (!inside) continue;
        const col = pick(rm, nlBase, (u - minU) / wu, (v - minV) / wv, hf, hu);
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  function ring(cf, cr, cu, R, rTube, af, ar, au, rm, pid, fl = 0, steps = 28, skipFn = null, wobFn = null) {
    const al = Math.hypot(af, ar, au) || 1;
    const nf = af / al, nr = ar / al, nu = au / al;
    let tf = 0, tr = 0, tu = 1;
    if (Math.abs(nu) > 0.9) { tf = 1; tr = 0; tu = 0; }
    let ef = tr * nu - tu * nr, er = tu * nf - tf * nu, eu = tf * nr - tr * nf;
    const el = Math.hypot(ef, er, eu); ef /= el; er /= el; eu /= el;
    const bf = nr * eu - nu * er, br = nu * ef - nf * eu, bu = nf * er - nr * ef;
    for (let i = 0; i < steps; i++) {
      if (skipFn && skipFn(i, steps)) continue;
      const a = i * Math.PI * 2 / steps;
      const j = wobFn ? wobFn(a, i) : 0;
      const rr = R + j;
      const ca = Math.cos(a) * rr, sa = Math.sin(a) * rr;
      ell(cf + ef * ca + bf * sa, cr + er * ca + br * sa, cu + eu * ca + bu * sa, rTube, rTube, rTube, rm, pid, fl);
    }
  }
  // Projected pixel stamp on an existing part (or free-floating sparkle)
  function dot3(f, r, u, col, pid = 0, fl = 4, zBias = 0.6, rad = 0) {
    const p = proj(f, r, u);
    const ix = Math.round(p[0]), iy = Math.round(p[1]), zz = p[2] + zBias;
    for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) {
      if (rad > 0 && dx * dx + dy * dy > rad * rad + 0.35) continue;
      const px = ix + dx, py = iy + dy;
      if (px < 1 || py < 1 || px >= _S - 1 || py >= _S - 1) continue;
      const i = py * _S + px;
      if (zz > zBuf[i]) { zBuf[i] = zz; cBuf[i] = col; if (pid) pBuf[i] = pid; fBuf[i] = fl; }
    }
  }
  function spark3(f, r, u, rad, c1, c2, pid = 250) {
    const p = proj(f, r, u);
    const ix = Math.round(p[0]), iy = Math.round(p[1]), zz = p[2] + 2.5;
    for (let d = -rad; d <= rad; d++) {
      const col = Math.abs(d) <= 1 ? c1 : c2;
      if (ix + d >= 1 && ix + d < _S - 1 && iy >= 1 && iy < _S - 1) {
        const i = iy * _S + ix + d; if (zz > zBuf[i]) { zBuf[i] = zz; cBuf[i] = col; pBuf[i] = pid; fBuf[i] = 18; }
      }
      if (ix >= 1 && ix < _S - 1 && iy + d >= 1 && iy + d < _S - 1) {
        const i = (iy + d) * _S + ix; if (zz > zBuf[i]) { zBuf[i] = zz; cBuf[i] = col; pBuf[i] = pid; fBuf[i] = 18; }
      }
    }
  }
  // Crisp quarter-view chibi face stamped strictly onto visible pixels of headPid!
  function face3(hf, hr, hu, rF, blink, iris, irisHi, whiteC, blushC, mouth = 1, angry = 0, happy = 0, headPid = 10, yawOff = 0) {
    const paintIfHead = (px, py, ez, col, force = 0) => {
      if (px < 1 || px >= _S - 1 || py < 1 || py >= _S - 1) return;
      const i = py * _S + px;
      if (pBuf[i] === headPid || (force && ez > zBuf[i] - 0.8)) {
        cBuf[i] = col; zBuf[i] = Math.max(zBuf[i], ez); fBuf[i] = 4;
      }
    };
    const eyeAt = (rPos, isFar) => {
      // Shift eye anchor slightly inward on skull surface so eyes sit centered on visible face!
      const p = proj(hf + rF * 0.86, hr + rPos, hu);
      const ex = Math.round(p[0]), ey = Math.round(p[1]), ez = p[2] + 1.8;
      const ew = isFar ? 2 : 3;
      if (blink) {
        for (let dx = -1; dx < ew; dx++) paintIfHead(ex + dx, ey + 1, ez, K);
        return;
      }
      if (happy) {
        const pts = isFar ? [[-1, 1], [0, 0], [1, 1]] : [[-1, 1], [0, 0], [1, 0], [2, 1]];
        for (const [dx, dy] of pts) paintIfHead(ex + dx, ey + dy, ez, K);
        return;
      }
      for (let dy = -2; dy <= 1; dy++) {
        for (let dx = 0; dx < ew; dx++) {
          let c = K;
          if (dy === 1) c = (dx === 1 || (ew === 2 && dx === 0)) ? irisHi : iris;
          if (dy === 0) c = dx === 0 ? whiteC : iris;
          if (dy === -1 && dx === 0 && !isFar) c = whiteC;
          paintIfHead(ex + dx - 1, ey + dy, ez, c);
        }
      }
      if (angry) {
        const sgn = isFar ? -1 : 1;
        for (let k = 0; k <= ew; k++) {
          paintIfHead(ex - 1 + k, ey - 3 + (sgn > 0 ? Math.floor(k / 2) : Math.floor((ew - k) / 2)), ez, K);
        }
      }
    };
    eyeAt(3.6 + yawOff, 0);
    eyeAt(-3.1 + yawOff, 1);
    if (blushC) {
      for (const rp of [5.8 + yawOff, -4.8 + yawOff]) {
        const bp = proj(hf + rF * 0.80, hr + rp, hu - 2.6);
        const bx = Math.round(bp[0]), by = Math.round(bp[1]), bz = bp[2] + 1.5;
        paintIfHead(bx, by, bz, blushC);
        paintIfHead(bx + 1, by, bz, blushC);
      }
    }
    if (mouth) {
      const mp = proj(hf + rF * 0.90, hr + yawOff + 0.1, hu - 3.6);
      const mx = Math.round(mp[0]), my = Math.round(mp[1]), mz = mp[2] + 1.6;
      if (mouth === 1) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my, mz, K); paintIfHead(mx + 1, my - 1, mz, K);
      } else if (mouth === 2) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my, mz, K); paintIfHead(mx + 1, my, mz, K);
        paintIfHead(mx, my + 1, mz, blushC || K);
      } else if (mouth === 3) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my, mz, K);
      } else if (mouth === 4) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my - 1, mz, K);
      }
    }
  }
  // Curved scalloped bat / dragon wing extruded from rib segments (zero edge-on flatness!)
  function batWing(rf, rr, ru, side, span, hgt, flap, boneRm, webRm, pid) {
    // side = +1 (near/+r), -1 (far/-r). Spreads back-left (-f, side*+r) so silhouette reads big!
    const s = side;
    const fDir = s > 0 ? -0.62 : 0.18, rDir = s > 0 ? 0.78 : -0.98;
    const elbowF = rf + fDir * span * 0.42, elbowR = rr + rDir * span * 0.45, elbowU = ru + hgt * 0.68 + flap * 0.65;
    const tipF = rf + fDir * span, tipR = rr + rDir * span, tipU = ru + hgt * 0.85 + flap;
    const rib1F = rf + fDir * span * 0.82, rib1R = rr + rDir * span * 0.82, rib1U = ru + hgt * 0.14 + flap * 0.35;
    const rib2F = rf + fDir * span * 0.56, rib2R = rr + rDir * span * 0.58, rib2U = ru - hgt * 0.12 + flap * 0.1;
    const rib3F = rf + fDir * span * 0.28, rib3R = rr + rDir * span * 0.32, rib3U = ru - hgt * 0.26;
    const baseF = rf + fDir * 2.5, baseR = rr + rDir * 2.5, baseU = ru - hgt * 0.16;
    // Draw scalloped membrane in 3 triangular fan panels via curved quadratic dips!
    const panel = (af, ar, au, bf, br, bu, cf, cr, cu, dip) => {
      const steps = 10;
      for (let i = 0; i < steps; i++) {
        const u0 = i / steps, u1 = (i + 1) / steps;
        const arc = (t) => -Math.sin(t * Math.PI) * dip;
        const mf0 = bf + (cf - bf) * u0, mr0 = br + (cr - br) * u0, mu0 = bu + (cu - bu) * u0 - arc(u0);
        const mf1 = bf + (cf - bf) * u1, mr1 = br + (cr - br) * u1, mu1 = bu + (cu - bu) * u1 - arc(u1);
        plate([[af, ar, au], [mf0, mr0, mu0], [mf1, mr1, mu1]], 0.72, webRm, pid, 8);
      }
    };
    panel(elbowF, elbowR, elbowU, tipF, tipR, tipU, rib1F, rib1R, rib1U, hgt * 0.22);
    panel(elbowF, elbowR, elbowU, rib1F, rib1R, rib1U, rib2F, rib2R, rib2U, hgt * 0.20);
    panel(elbowF, elbowR, elbowU, rib2F, rib2R, rib2U, rib3F, rib3R, rib3U, hgt * 0.16);
    panel(elbowF, elbowR, elbowU, rib3F, rib3R, rib3U, baseF, baseR, baseU, hgt * 0.12);
    // Bone arm + fingers
    cap(rf, rr, ru, elbowF, elbowR, elbowU, 1.45, 1.15, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, tipF, tipR, tipU, 1.1, 0.7, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, rib1F, rib1R, rib1U, 0.85, 0.55, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, rib2F, rib2R, rib2U, 0.75, 0.5, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, rib3F, rib3R, rib3U, 0.7, 0.45, boneRm, pid, 0);
  }
  // Layered feathered angel / fallen-angel wing!
  function featherWing(rf, rr, ru, side, span, hgt, flap, rm, pid) {
    const s = side, fDir = s > 0 ? -0.60 : 0.18, rDir = s > 0 ? 0.80 : -0.98;
    const elbowF = rf + fDir * span * 0.46, elbowR = rr + rDir * span * 0.48, elbowU = ru + hgt * 0.56 + flap * 0.6;
    const tipF = rf + fDir * span, tipR = rr + rDir * span, tipU = ru + hgt * 0.62 + flap;
    cap(rf, rr, ru, elbowF, elbowR, elbowU, 2.2, 1.9, rm, pid, 0);
    cap(elbowF, elbowR, elbowU, tipF, tipR, tipU, 1.8, 1.0, rm, pid, 0);
    for (let k = 0; k < 5; k++) {
      const f = k / 4;
      const sx = rf + (tipF - rf) * (0.28 + f * 0.68);
      const sr = rr + (tipR - rr) * (0.28 + f * 0.68);
      const su = ru + hgt * (0.25 + Math.sin(f * Math.PI) * 0.35) + flap * (0.3 + f * 0.65);
      const len = hgt * (0.68 - f * 0.22);
      cap(sx, sr, su, sx + fDir * 2.5, sr + rDir * 2.2, su - len, 2.4 - f * 0.5, 1.3, rm, pid, 8);
    }
  }
  // Wide billowing cloth cape/scarf angled broadside to the iso camera!
  function cape3D(rf, rr, ru, wHalf, drop, backLen, wave, rm, pid) {
    const rows = 5;
    const pts = (i, j) => {
      const fy = i / rows, fx = j; // j: -1 far (-r) .. +1 near (+r)
      const wf = Math.sin(wave - fy * 2.4) * fy * 2.0;
      const wide = wHalf * (0.85 + fy * 0.72);
      // Keep cape broadside along (-f*0.35, +r) so both cloth drape AND emblem read big!
      return [rf - backLen * fy * 0.55 + wf * 0.4, rr + fx * wide + fy * 5.2 + wf * 0.4, ru - drop * fy];
    };
    for (let i = 0; i < rows; i++) {
      const a0 = pts(i, -1), a1 = pts(i, 1), b1 = pts(i + 1, 1), b0 = pts(i + 1, -1);
      const v0 = i / rows, v1 = (i + 1) / rows;
      plate([a0, a1, b1, b0], 0.9, (nl, u, v) => pick(rm, nl, u, v0 + v * (v1 - v0), a0[2], v0), pid, 8);
    }
  }
  function clearBuf() {
    zBuf.fill(_INF); cBuf.fill(0); pBuf.fill(0); fBuf.fill(0); oBuf.fill(0); data.fill(0);
  }
  function finish() {
    // 1px outer dark silhouette + crisp internal part creases on the *far* side of edges
    for (let y = 1; y < _S - 1; y++) {
      const row = y * _S;
      for (let x = 1; x < _S - 1; x++) {
        const i = row + x;
        const c = cBuf[i];
        if (!c) {
          const n1 = cBuf[i - 1], n2 = cBuf[i + 1], n3 = cBuf[i - _S], n4 = cBuf[i + _S];
          if (n1 || n2 || n3 || n4) {
            const ni = n1 ? i - 1 : n2 ? i + 1 : n3 ? i - _S : i + _S;
            const nf = fBuf[ni];
            if (!(nf & 16)) oBuf[i] = (nf & 2) && _GLOW ? _GLOW : K;
          }
          continue;
        }
        const f = fBuf[i], z = zBuf[i], pid = pBuf[i];
        if (f & 4) continue;
        // Mark *farther* neighbor with crisp K crease when depth jumps or strong crease flag!
        const thr = (f & 8) ? 0.9 : _CZ;
        const check = (ni) => {
          if (!cBuf[ni] || pBuf[ni] === pid || (fBuf[ni] & 4)) return;
          if (z > zBuf[ni] + thr) oBuf[ni] = K;
        };
        check(i - 1); check(i + 1); check(i - _S); check(i + _S);
      }
    }
    for (let i = 0; i < _NN; i++) {
      const col = oBuf[i] || cBuf[i];
      if (col) data[i] = _PAL[col];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function chibiHead(hf, hr, hu, rad, skinRm, hairRm, headPid, hairPid, blink, iris, irisHi, blush, mouth, angry, happy, opts = {}) {
    if (!opts.noEars) {
      ell(hf - 0.6, hr + rad * 0.96, hu - 1.0, 2.1, 1.7, 2.6, skinRm, headPid, 0);
      ell(hf - 0.6, hr - rad * 0.96, hu - 1.0, 1.9, 1.5, 2.4, skinRm, headPid, 0);
    }
    ell(hf, hr, hu, rad * 0.92, rad * 1.04, rad * 0.88, skinRm, headPid, 8);
    if (!opts.noFace) {
      face3(hf, hr, hu - 1.0, rad * 0.92, blink, iris, irisHi, W, blush, mouth, angry, happy, headPid, opts.yawOff || 0);
    }
    if (!opts.noHair) {
      const hRad = rad * 1.08;
      // Full rounded crown dome (clearly shows top of head in tactics RPG iso view!)
      ell(hf - 1.4, hr, hu + rad * 0.28, hRad * 0.95, hRad * 1.02, rad * 0.72, (nl, lf, lr, lu) => {
        if (lf > 0.16 && lu < 0.22) return 0;
        if (lf > 0.45 && lu < 0.46) return 0;
        return pick(hairRm, nl, lf, lr, lu);
      }, hairPid, 8);
      if (!opts.noBangs) {
        const bU = hu + rad * 0.54;
        const bF = hf + rad * 0.72;
        cap(bF - 1.2, hr + 4.8, bU + 1.1, bF + 0.6, hr + 5.7, bU - 1.6, 2.4, 1.3, hairRm, hairPid, 0);
        cap(bF - 0.6, hr + 1.6, bU + 1.6, bF + 0.8, hr + 1.9, bU - 1.2, 2.6, 1.25, hairRm, hairPid, 0);
        cap(bF - 0.6, hr - 1.8, bU + 1.6, bF + 0.7, hr - 2.0, bU - 1.2, 2.4, 1.2, hairRm, hairPid, 0);
        cap(bF - 1.4, hr - 4.9, bU + 1.1, bF + 0.2, hr - 5.3, bU - 1.2, 2.2, 1.1, hairRm, hairPid, 0);
        // Side locks framing face
        const sl = opts.longSide ? 0.86 : 0.34;
        cap(hf + 0.4, hr + rad * 0.96, hu + 2.4, hf + 1.6, hr + rad * 0.92, hu - rad * sl, 2.5, 1.6, hairRm, hairPid, 0);
        cap(hf + 0.1, hr - rad * 0.92, hu + 2.2, hf + 1.0, hr - rad * 0.92, hu - rad * sl * 0.9, 2.2, 1.4, hairRm, hairPid, 0);
      }
      if (opts.backHair) {
        const bw = opts.backWave || 0;
        const bd = opts.backLen || 14;
        plate([
          [hf - 6.0, hr - rad * 0.85, hu + 2], [hf - 6.0, hr + rad * 0.85, hu + 2],
          [hf - 10.5 + bw, hr + rad * 0.96, hu - bd], [hf - 11.5 + bw * 0.8, hr, hu - bd - 2],
          [hf - 10.5 + bw * 0.6, hr - rad * 0.82, hu - bd]
        ], 2.0, hairRm, hairPid, 8);
      }
      if (opts.shine) {
        for (let a = -0.65; a <= 0.65; a += 0.25) {
          dot3(hf + 0.4 + Math.cos(a) * 1.6, hr + Math.sin(a) * 5.2 + 0.8, hu + rad * 0.89 - a * a * 1.5, opts.shine, hairPid, 4, 1.1, 0);
        }
      }
    }
  }
  function chibiLegs(legRm, bootRm, pidL, pidR, lUp = 0, rUp = 0, tall = 0, waistU = -4) {
    const botL = -14.5 + lUp, botR = -15.5 + rUp;
    // Far leg (-r)
    cyl(-0.8, -3.7, botL + (tall ? 5 : 2), -0.4, -3.7, waistU, 3.3, 3.5, tall ? bootRm : legRm, pidL, 8);
    ell(1.4, -3.7, botL - 1.0, 4.1, 2.9, 2.3, bootRm, pidL, 8);
    // Near leg (+r)
    cyl(0.8, 3.9, botR + (tall ? 5 : 2), 0.5, 3.9, waistU, 3.5, 3.7, tall ? bootRm : legRm, pidR, 8);
    ell(2.6, 3.9, botR - 1.0, 4.5, 3.1, 2.4, bootRm, pidR, 8);
  }
  function chibiRobe(robeRm, shoeRm, pidRobe, pidShoe, waistU = 7, botU = -15, rBot = 10.6, rTop = 6.2, wave = 0) {
    // Peeking shoes
    box(2.2, -3.5, botU - 1.5, 3.8, 2.8, 2.0, shoeRm, pidShoe, 8);
    box(3.2, 3.6, botU - 2.0, 4.0, 3.0, 2.1, shoeRm, pidShoe + 1, 8);
    // Flared skirt / robe with gentle wave sway
    cyl(wave * 0.4, wave * 0.25, botU, 0, 0, waistU, rBot, rTop, robeRm, pidRobe, 8, 1, 1);
  }
  function chibiArms(armRm, handRm, pidL, pidR, shU = 5.5, lPose = null, rPose = null) {
    const lp = lPose || [2.2, -9.2, -4.5]; // far (-r)
    const rp = rPose || [2.6, 9.6, -5.0];  // near (+r)
    cap(0, -7.2, shU, lp[0], lp[1], lp[2], 2.7, 2.2, armRm, pidL, 8);
    ell(lp[0] + 0.5, lp[1], lp[2] - 0.5, 2.4, 2.3, 2.2, handRm, pidL, 0);
    cap(0, 7.4, shU, rp[0], rp[1], rp[2], 2.9, 2.3, armRm, pidR, 8);
    ell(rp[0] + 0.5, rp[1], rp[2] - 0.5, 2.5, 2.4, 2.3, handRm, pidR, 0);
  }
  function roundGlasses(hf, hr, hu, rF, frameC, shineC, pid, yOff = 0, shiftU = 0) {
    for (const rp of [3.5 + yOff, -3.1 + yOff]) {
      const p = proj(hf + rF * 0.88, hr + rp, hu - 1.2 + shiftU);
      const gx = Math.round(p[0]), gy = Math.round(p[1]), gz = p[2] + 2.4;
      const pts = [[-2,-2],[-1,-2],[0,-2],[1,-2],[-2,-1],[1,-1],[-2,0],[1,0],[-2,1],[1,1],[-2,2],[-1,2],[0,2],[1,2]];
      for (const [dx, dy] of pts) {
        const px = gx + dx, py = gy + dy;
        if (px > 0 && px < _S - 1 && py > 0 && py < _S - 1) {
          const i = py * _S + px; cBuf[i] = frameC; zBuf[i] = Math.max(zBuf[i], gz); pBuf[i] = pid; fBuf[i] = 4;
        }
      }
      if (shineC) {
        const px = gx - 1, py = gy - 1;
        if (px > 0 && px < _S - 1 && py > 0 && py < _S - 1) {
          const i = py * _S + px; cBuf[i] = shineC; zBuf[i] = Math.max(zBuf[i], gz); fBuf[i] = 4;
        }
      }
    }
    const bp = proj(hf + rF * 0.90, hr + 0.2 + yOff, hu - 0.8 + shiftU);
    const bx = Math.round(bp[0]), by = Math.round(bp[1]), bz = bp[2] + 2.4;
    if (bx > 1 && bx < _S - 2 && by > 0 && by < _S - 1) {
      const i = by * _S + bx; cBuf[i] = frameC; zBuf[i] = Math.max(zBuf[i], bz); fBuf[i] = 4;
    }
  }
  function peakedCap(hf, hr, hu, rad, crownRm, visorRm, badgeC, bandC, pid) {
    // Broad tilted crown visible from top-down iso!
    cyl(hf - 0.6, hr, hu + rad * 0.45, hf - 1.0, hr, hu + rad * 0.98, rad * 1.06, rad * 1.24, crownRm, pid, 8);
    if (bandC) cyl(hf - 0.5, hr, hu + rad * 0.36, hf - 0.6, hr, hu + rad * 0.54, rad * 1.09, rad * 1.09, bandC, pid, 0);
    // Crisp dark visor brim pointing front-right (+f)
    plate([
      [hf + rad * 0.2, hr - rad * 0.92, hu + rad * 0.36],
      [hf + rad * 0.2, hr + rad * 0.92, hu + rad * 0.36],
      [hf + rad * 1.38, hr + rad * 0.68, hu + rad * 0.16],
      [hf + rad * 1.44, hr, hu + rad * 0.12],
      [hf + rad * 1.38, hr - rad * 0.68, hu + rad * 0.16]
    ], 0.95, visorRm, pid + 1, 8);
    if (badgeC) dot3(hf + rad * 1.12, hr, hu + rad * 0.72, badgeC, pid, 4, 1.4, 1);
  }

  return function(frame = 0) {
    const t = ((frame % _N) + _N) % _N;
    const ph = t * Math.PI * 2 / _N;
    clearBuf();

    const breath = Math.sin(ph) * 0.9;
    const blink = t >= 20 && t <= 22;
    const tsw = Math.sin(ph) * 1.4;

    cape3D(-4.5, 0.5, 7.0 + breath, 7.6, 18.0, 14.0, ph, (nl, u, v) => {
      if (v > 0.84) return nl > 0.2 ? Y : G;
      if ((Math.abs(u - 0.5) < 0.14 && v > 0.20 && v < 0.78) || (Math.abs(v - 0.44) < 0.12 && u > 0.22 && u < 0.78)) return Y;
      return nl > 0.45 ? W : nl > 0.1 ? A : B;
    }, 20);
    chibiLegs([C, B, A], [C, B, A, W], 13, 14, 0, 0, 1, -4);
    cyl(0, 0, -5 + breath * 0.3, 0, 0, 7.2 + breath, 7.5, 6.8, (nl, hf) => {
      if (hf < 0.22) return nl > 0.3 ? Y : G;
      return nl > 0.65 ? W : nl > 0.35 ? A : nl > 0.05 ? B : C;
    }, 11, 8);
    dot3(7.4, 0, -3.5 + breath * 0.3, y, 11, 4, 1.0, 1);
    for (let u = -1.2; u <= 4.6; u += 1.4) dot3(6.9, 0.2, u + breath, Y, 11, 4, 0.9, 0);
    for (let r = -2.6; r <= 3.0; r += 1.4) dot3(6.9, r, 2.5 + breath, Y, 11, 4, 0.9, 0);
    ell(0, -7.8, 5.2 + breath, 4.1, 4.1, 3.6, [C, B, A, W], 15, 8);
    ell(0, 8.2, 5.2 + breath, 4.5, 4.5, 3.8, [C, B, A, W], 16, 8);
    dot3(3.0, 10.6, 5.8 + breath, Y, 16, 4, 0.9, 0);
    chibiArms([C, B, A, W], [C, B, A, W], 15, 16, 3.2 + breath, [2.0, -9.2, -5.0 + breath], [2.4, 9.6, -5.4 + breath]);
    chibiHead(0.5, 0, 15.6 + breath, 10.8, [f, F], [h, H, L], 10, 12, blink, U, u, P, 1, 0, 0, { shine: L });
    ell(0.5, 10.9, 19.2 + breath, 2.2, 2.2, 2.0, [U, u], 18, 0);
    tube([[0.5, 11.5, 17.8 + breath], [-0.2, 12.8 + tsw * 0.5, 13.8 + breath], [-0.8, 13.5 + tsw, 10.2 + breath]], 1.25, 0.7, [U, u], 18, 0);
  
    return finish();
  };
})();
return paladin_iso;
},
function(){
const assassin_iso = (() => {
  // 暗殺者　12fps・48コマ
  const _S = 80, _N = 48, _NN = _S * _S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = new Uint32Array(img.data.buffer);
  const _PAL = new Uint32Array([0x0,0xff1a0d12,0xfffdfeff,0xff2b1b1f,0xff452d33,0xff6e4b53,0xffa1767f,0xff2e1a99,0xff3f2bd9,0xff7869ff,0xffb0ccf2,0xff7997c7]);
  const K=1,W=2,B=3,D=4,M=5,A=6,R=7,E=8,C=9,F=10,f=11;
  const zBuf = new Float32Array(_NN);
  const cBuf = new Uint8Array(_NN);
  const pBuf = new Uint8Array(_NN);
  const fBuf = new Uint8Array(_NN);
  const oBuf = new Uint8Array(_NN);
  const _INF = -1e9;
  const _GLOW = 0;
  const _CZ = 2.6;

  let _cx = 43, _cy = 45, _sc = 1.24;
  let Xf, Xr, Xu, Yf, Yr, Yu, Zf, Zr, Zu;
  // Light from upper-left-front in screen space (x right, y up, z toward camera)
  const _Llen = Math.hypot(-0.52, 0.62, 0.59);
  const Lx = -0.52 / _Llen, Ly = 0.62 / _Llen, Lz = 0.59 / _Llen;

  function setCam(yawD, pitchD, sc, ox, oy) {
    const ya = yawD * Math.PI / 180, pi = pitchD * Math.PI / 180;
    const sy = Math.sin(ya), cy = Math.cos(ya), sp = Math.sin(pi), cp = Math.cos(pi);
    Xf = sy; Xr = -cy; Xu = 0;
    Yf = -cy * sp; Yr = -sy * sp; Yu = cp;
    Zf = cy * cp; Zr = sy * cp; Zu = sp;
    if (sc !== undefined) _sc = sc;
    if (ox !== undefined) _cx = ox;
    if (oy !== undefined) _cy = oy;
  }
  setCam(35, 27, 1.24, 43, 45);

  function proj(f, r, u) {
    return [_cx + (f * Xf + r * Xr + u * Xu) * _sc, _cy - (f * Yf + r * Yr + u * Yu) * _sc, f * Zf + r * Zr + u * Zu];
  }
  function shade4(nl, d, m, l, h) {
    return nl > 0.78 ? h : nl > 0.40 ? l : nl > 0.06 ? m : d;
  }
  function shade3(nl, d, m, l) {
    return nl > 0.52 ? l : nl > 0.12 ? m : d;
  }
  function pick(rm, nl, a, b, c, d) {
    if (typeof rm === "function") return rm(nl, a, b, c, d);
    if (typeof rm === "number") return rm;
    const n = rm.length;
    if (n === 1) return rm[0];
    if (n === 2) return nl > 0.32 ? rm[1] : rm[0];
    if (n === 3) return nl > 0.52 ? rm[2] : nl > 0.12 ? rm[1] : rm[0];
    return nl > 0.78 ? rm[3] : nl > 0.40 ? rm[2] : nl > 0.06 ? rm[1] : rm[0];
  }
  function putZ(i, z, col, pid, fl) {
    if (!col || z <= zBuf[i]) return;
    zBuf[i] = z; cBuf[i] = col; pBuf[i] = pid; fBuf[i] = fl;
  }
  function putPix(sx, sy, z, col, pid, fl) {
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 1 || iy < 1 || ix >= _S - 1 || iy >= _S - 1) return;
    putZ(iy * _S + ix, z, col, pid, fl);
  }
  function makeRot(ry, rp, rr) {
    const cy = Math.cos(ry || 0), sy = Math.sin(ry || 0);
    const cp = Math.cos(rp || 0), sp = Math.sin(rp || 0);
    const cr = Math.cos(rr || 0), sr = Math.sin(rr || 0);
    // R = Rz(ry) * Ry(rp) * Rx(rr)
    return [
      cy * cp, cy * sp * sr - sy * cr, cy * sp * cr + sy * sr,
      sy * cp, sy * sp * sr + cy * cr, sy * sp * cr - cy * sr,
      -sp, cp * sr, cp * cr
    ];
  }
  function ell(cf, cr, cu, rf, rr, ru, rm, pid, fl = 0, ry = 0, rp = 0, rl = 0) {
    const hasR = ry || rp || rl;
    let m0 = 1, m1 = 0, m2 = 0, m3 = 0, m4 = 1, m5 = 0, m6 = 0, m7 = 0, m8 = 1;
    if (hasR) { const M = makeRot(ry, rp, rl); m0 = M[0]; m1 = M[1]; m2 = M[2]; m3 = M[3]; m4 = M[4]; m5 = M[5]; m6 = M[6]; m7 = M[7]; m8 = M[8]; }
    const cx0 = _cx + (cf * Xf + cr * Xr + cu * Xu) * _sc;
    const cy0 = _cy - (cf * Yf + cr * Yr + cu * Yu) * _sc;
    const cz0 = cf * Zf + cr * Zr + cu * Zu;
    const Rmax = Math.max(rf, rr, ru) * _sc + 1.5;
    const x0 = Math.max(1, Math.floor(cx0 - Rmax)), x1 = Math.min(_S - 2, Math.ceil(cx0 + Rmax));
    const y0 = Math.max(1, Math.floor(cy0 - Rmax)), y1 = Math.min(_S - 2, Math.ceil(cy0 + Rmax));
    const irf = 1 / rf, irr = 1 / rr, iru = 1 / ru;
    // Ray dir in local coords
    const df = Zf, dr = Zr, du = Zu;
    const ldf = (m0 * df + m3 * dr + m6 * du) * irf;
    const ldr = (m1 * df + m4 * dr + m7 * du) * irr;
    const ldu = (m2 * df + m5 * dr + m8 * du) * iru;
    const aq = ldf * ldf + ldr * ldr + ldu * ldu;
    const isc = 1 / _sc;
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf;
        const qr = sxv * Xr + syv * Yr;
        const qu = sxv * Xu + syv * Yu;
        const lqf = (m0 * qf + m3 * qr + m6 * qu) * irf;
        const lqr = (m1 * qf + m4 * qr + m7 * qu) * irr;
        const lqu = (m2 * qf + m5 * qr + m8 * qu) * iru;
        const bq = lqf * ldf + lqr * ldr + lqu * ldu;
        const cq = lqf * lqf + lqr * lqr + lqu * lqu - 1;
        const disc = bq * bq - aq * cq;
        if (disc < 0) continue;
        const t = (-bq + Math.sqrt(disc)) / aq;
        const z = cz0 + t;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const hf = lqf + ldf * t, hr = lqr + ldr * t, hu = lqu + ldu * t;
        const nlf = hf * irf, nlr = hr * irr, nlu = hu * iru;
        const wf = m0 * nlf + m1 * nlr + m2 * nlu;
        const wr = m3 * nlf + m4 * nlr + m5 * nlu;
        const wu = m6 * nlf + m7 * nlr + m8 * nlu;
        const invN = 1 / Math.hypot(wf, wr, wu);
        const nx = (wf * Xf + wr * Xr + wu * Xu) * invN;
        const ny = (wf * Yf + wr * Yr + wu * Yu) * invN;
        const nz = (wf * Zf + wr * Zr + wu * Zu) * invN;
        const nl = nx * Lx + ny * Ly + nz * Lz;
        const col = pick(rm, nl, hf, hr, hu, z);
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  function box(cf, cr, cu, hf, hr, hu, rm, pid, fl = 0, ry = 0, rp = 0, rl = 0) {
    const M = makeRot(ry, rp, rl);
    const m0 = M[0], m1 = M[1], m2 = M[2], m3 = M[3], m4 = M[4], m5 = M[5], m6 = M[6], m7 = M[7], m8 = M[8];
    const cx0 = _cx + (cf * Xf + cr * Xr + cu * Xu) * _sc;
    const cy0 = _cy - (cf * Yf + cr * Yr + cu * Yu) * _sc;
    const cz0 = cf * Zf + cr * Zr + cu * Zu;
    const Rmax = Math.hypot(hf, hr, hu) * _sc + 1.5;
    const x0 = Math.max(1, Math.floor(cx0 - Rmax)), x1 = Math.min(_S - 2, Math.ceil(cx0 + Rmax));
    const y0 = Math.max(1, Math.floor(cy0 - Rmax)), y1 = Math.min(_S - 2, Math.ceil(cy0 + Rmax));
    const df = Zf, dr = Zr, du = Zu;
    const ldf = m0 * df + m3 * dr + m6 * du;
    const ldr = m1 * df + m4 * dr + m7 * du;
    const ldu = m2 * df + m5 * dr + m8 * du;
    const isc = 1 / _sc;
    const he = [hf, hr, hu], ld = [ldf, ldr, ldu];
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf, qr = sxv * Xr + syv * Yr, qu = sxv * Xu + syv * Yu;
        const lq = [m0 * qf + m3 * qr + m6 * qu, m1 * qf + m4 * qr + m7 * qu, m2 * qf + m5 * qr + m8 * qu];
        let tMin = -1e9, tMax = 1e9, hitAx = 0, hitSg = 1;
        for (let k = 0; k < 3; k++) {
          const d = ld[k], q = lq[k], h = he[k];
          if (Math.abs(d) < 1e-6) {
            if (q < -h || q > h) { tMin = 1e9; break; }
          } else {
            let t1 = (-h - q) / d, t2 = (h - q) / d, sg = -1;
            if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; sg = 1; }
            if (t1 > tMin) { tMin = t1; hitAx = k; hitSg = sg; }
            if (t2 < tMax) tMax = t2;
            if (tMin > tMax) break;
          }
        }
        if (tMin > tMax) continue;
        // Front face is tMax (ray runs along +camZ toward viewer!)
        // Wait: tMin is far exit, tMax is near hit! Re-find near face:
        const z = cz0 + tMax;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const pf = lq[0] + ld[0] * tMax, pr = lq[1] + ld[1] * tMax, pu = lq[2] + ld[2] * tMax;
        let ax = 0, sg = 1, best = 1e9;
        const df0 = Math.abs(Math.abs(pf) - hf), dr0 = Math.abs(Math.abs(pr) - hr), du0 = Math.abs(Math.abs(pu) - hu);
        if (df0 <= dr0 && df0 <= du0) { ax = 0; sg = pf >= 0 ? 1 : -1; best = df0; }
        else if (dr0 <= du0) { ax = 1; sg = pr >= 0 ? 1 : -1; best = dr0; }
        else { ax = 2; sg = pu >= 0 ? 1 : -1; best = du0; }
        const nlf = ax === 0 ? sg : 0, nlr = ax === 1 ? sg : 0, nlu = ax === 2 ? sg : 0;
        const wf = m0 * nlf + m1 * nlr + m2 * nlu;
        const wr = m3 * nlf + m4 * nlr + m5 * nlu;
        const wu = m6 * nlf + m7 * nlr + m8 * nlu;
        const nl = (wf * Xf + wr * Xr + wu * Xu) * Lx + (wf * Yf + wr * Yr + wu * Yu) * Ly + (wf * Zf + wr * Zr + wu * Zu) * Lz;
        const fid = ax === 0 ? sg : ax === 1 ? 2 * sg : 3 * sg;
        const col = pick(rm, nl, fid, pf / Math.max(0.01, hf), pr / Math.max(0.01, hr), pu / Math.max(0.01, hu));
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  // Exact ray-frustum (tapered cylinder/cone) from A to B with radii r1, r2
  function cyl(f1, r1, u1, f2, r2, u2, rad1, rad2, rm, pid, fl = 0, cap1 = 1, cap2 = 1) {
    const af = f2 - f1, ar = r2 - r1, au = u2 - u1;
    const len = Math.hypot(af, ar, au);
    if (len < 1e-4) { ell(f1, r1, u1, rad1, rad1, rad1, rm, pid, fl); return; }
    const tf = af / len, tr = ar / len, tu = au / len;
    // Build orthonormal tangent frame (ef,er,eu) & (bf,br,bu)
    let uf = 0, ur = 0, uu = 1;
    if (Math.abs(tu) > 0.9) { uf = 1; ur = 0; uu = 0; }
    let ef = ur * tu - uu * tr, er = uu * tf - uf * tu, eu = uf * tr - ur * tf;
    const el = Math.hypot(ef, er, eu); ef /= el; er /= el; eu /= el;
    const bf = tr * eu - tu * er, br = tu * ef - tf * eu, bu = tf * er - tr * ef;
    const p1 = proj(f1, r1, u1), p2 = proj(f2, r2, u2);
    const pad = Math.max(rad1, rad2) * _sc + 2;
    const x0 = Math.max(1, Math.floor(Math.min(p1[0], p2[0]) - pad)), x1 = Math.min(_S - 2, Math.ceil(Math.max(p1[0], p2[0]) + pad));
    const y0 = Math.max(1, Math.floor(Math.min(p1[1], p2[1]) - pad)), y1 = Math.min(_S - 2, Math.ceil(Math.max(p1[1], p2[1]) + pad));
    const cf = (f1 + f2) * 0.5, cr = (r1 + r2) * 0.5, cu = (u1 + u2) * 0.5;
    const cx0 = _cx + (cf * Xf + cr * Xr + cu * Xu) * _sc;
    const cy0 = _cy - (cf * Yf + cr * Yr + cu * Yu) * _sc;
    const cz0 = cf * Zf + cr * Zr + cu * Zu;
    const hlen = len * 0.5, drad = (rad2 - rad1) / len, rmid = (rad1 + rad2) * 0.5;
    const isc = 1 / _sc;
    const dt = Zf * tf + Zr * tr + Zu * tu;
    const de = Zf * ef + Zr * er + Zu * eu;
    const db = Zf * bf + Zr * br + Zu * bu;
    const aq = de * de + db * db - drad * drad * dt * dt;
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf, qr = sxv * Xr + syv * Yr, qu = sxv * Xu + syv * Yu;
        const qt = qf * tf + qr * tr + qu * tu;
        const qe = qf * ef + qr * er + qu * eu;
        const qb = qf * bf + qr * br + qu * bu;
        let bestT = -1e9, hit = 0, nhf = 0, nhr = 0, nhu = 0, huFrac = 0, ang = 0;
        // Side cone/cylinder hit (largest valid t = closest to viewer)
        const r0q = rmid + drad * qt;
        const bq = qe * de + qb * db - r0q * drad * dt;
        const cq = qe * qe + qb * qb - r0q * r0q;
        if (Math.abs(aq) > 1e-6) {
          const disc = bq * bq - aq * cq;
          if (disc >= 0) {
            const sd = Math.sqrt(disc);
            for (let k = 0; k < 2; k++) {
              const tt = (-bq + (k === 0 ? sd : -sd)) / aq;
              const s = qt + dt * tt;
              if (s >= -hlen && s <= hlen && tt > bestT) {
                bestT = tt; hit = 1;
                const pe = qe + de * tt, pb = qb + db * tt;
                const pl = Math.hypot(pe, pb) || 1;
                const ne = pe / pl, nb = pb / pl, nt = -drad;
                const nl0 = Math.hypot(1, drad);
                nhf = (ne * ef + nb * bf + nt * tf) / nl0;
                nhr = (ne * er + nb * br + nt * tr) / nl0;
                nhu = (ne * eu + nb * bu + nt * tu) / nl0;
                huFrac = (s + hlen) / len;
                ang = Math.atan2(pb, pe);
                break;
              }
            }
          }
        }
        // End caps
        if (Math.abs(dt) > 1e-6) {
          if (cap1) {
            const tc = (-hlen - qt) / dt;
            if (tc > bestT) {
              const pe = qe + de * tc, pb = qb + db * tc;
              if (pe * pe + pb * pb <= rad1 * rad1) {
                bestT = tc; hit = 2; nhf = -tf; nhr = -tr; nhu = -tu; huFrac = 0; ang = Math.atan2(pb, pe);
              }
            }
          }
          if (cap2) {
            const tc = (hlen - qt) / dt;
            if (tc > bestT) {
              const pe = qe + de * tc, pb = qb + db * tc;
              if (pe * pe + pb * pb <= rad2 * rad2) {
                bestT = tc; hit = 3; nhf = tf; nhr = tr; nhu = tu; huFrac = 1; ang = Math.atan2(pb, pe);
              }
            }
          }
        }
        if (!hit) continue;
        const z = cz0 + bestT;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const nl = (nhf * Xf + nhr * Xr + nhu * Xu) * Lx + (nhf * Yf + nhr * Yr + nhu * Yu) * Ly + (nhf * Zf + nhr * Zr + nhu * Zu) * Lz;
        const col = pick(rm, nl, huFrac, hit, ang, z);
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  function cap(f1, r1, u1, f2, r2, u2, rad1, rad2, rm, pid, fl = 0) {
    cyl(f1, r1, u1, f2, r2, u2, rad1, rad2, rm, pid, fl, 0, 0);
    ell(f1, r1, u1, rad1, rad1, rad1, rm, pid, fl);
    if (f1 !== f2 || r1 !== r2 || u1 !== u2 || rad1 !== rad2) {
      ell(f2, r2, u2, rad2, rad2, rad2, rm, pid, fl);
    }
  }
  function tube(pts, rA, rB, rm, pid, fl = 0) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[i + 1];
      const r1 = rA + (rB - rA) * (i / n);
      const r2 = rA + (rB - rA) * ((i + 1) / n);
      cap(a[0], a[1], a[2], b[0], b[1], b[2], r1, r2, rm, pid, fl);
    }
  }
  // 3D thick polygon slab (wings, capes, scarves, horns, bangs, collars, ears)
  function plate(pts, halfT, rm, pid, fl = 0) {
    const n = pts.length;
    if (n < 3) return;
    const p0 = pts[0], p1 = pts[1], p2 = pts[2];
    let ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
    let ax = p2[0] - p0[0], ay = p2[1] - p0[1], az = p2[2] - p0[2];
    let nf = uy * az - uz * ay, nr = uz * ax - ux * az, nu = ux * ay - uy * ax;
    const nl0 = Math.hypot(nf, nr, nu) || 1; nf /= nl0; nr /= nl0; nu /= nl0;
    // Flip normal to face viewer
    const ndz = nf * Zf + nr * Zr + nu * Zu;
    if (ndz < 0) { nf = -nf; nr = -nr; nu = -nu; }
    const vf = nr * uz - nu * uy, vr = nu * ux - nf * uz, vu = nf * uy - nr * ux;
    // Project 2D bounds + store polygon 2D coords
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    let minU = 1e9, maxU = -1e9, minV = 1e9, maxV = -1e9;
    const pu2 = new Float32Array(n), pv2 = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const sp = proj(p[0], p[1], p[2]);
      if (sp[0] < minX) minX = sp[0]; if (sp[0] > maxX) maxX = sp[0];
      if (sp[1] < minY) minY = sp[1]; if (sp[1] > maxY) maxY = sp[1];
      const dx = p[0] - p0[0], dy = p[1] - p0[1], dz = p[2] - p0[2];
      const u = dx * ux + dy * uy + dz * uz;
      const v = dx * vf + dy * vr + dz * vu;
      pu2[i] = u; pv2[i] = v;
      if (u < minU) minU = u; if (u > maxU) maxU = u;
      if (v < minV) minV = v; if (v > maxV) maxV = v;
    }
    const pad = Math.max(1, halfT * _sc + 1);
    const x0 = Math.max(1, Math.floor(minX - pad)), x1 = Math.min(_S - 2, Math.ceil(maxX + pad));
    const y0 = Math.max(1, Math.floor(minY - pad)), y1 = Math.min(_S - 2, Math.ceil(maxY + pad));
    const cx0 = _cx + (p0[0] * Xf + p0[1] * Xr + p0[2] * Xu) * _sc;
    const cy0 = _cy - (p0[0] * Yf + p0[1] * Yr + p0[2] * Yu) * _sc;
    const cz0 = p0[0] * Zf + p0[1] * Zr + p0[2] * Zu;
    const denom = nf * Zf + nr * Zr + nu * Zu;
    if (Math.abs(denom) < 0.08) return;
    const nlBase = (nf * Xf + nr * Xr + nu * Xu) * Lx + (nf * Yf + nr * Yr + nu * Yu) * Ly + denom * Lz;
    const isc = 1 / _sc;
    const wu = Math.max(1, maxU - minU), wv = Math.max(1, maxV - minV);
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf, qr = sxv * Xr + syv * Yr, qu = sxv * Xu + syv * Yu;
        const t = (halfT - (qf * nf + qr * nr + qu * nu)) / denom;
        const z = cz0 + t;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const hf = qf + Zf * t, hr = qr + Zr * t, hu = qu + Zu * t;
        const u = hf * ux + hr * uy + hu * uz;
        const v = hf * vf + hr * vr + hu * vu;
        let inside = false;
        for (let a = 0, b = n - 1; a < n; b = a++) {
          const va = pv2[a], vb = pv2[b];
          if ((va > v) !== (vb > v) && u < (pu2[b] - pu2[a]) * (v - va) / (vb - va) + pu2[a]) inside = !inside;
        }
        if (!inside) continue;
        const col = pick(rm, nlBase, (u - minU) / wu, (v - minV) / wv, hf, hu);
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  function ring(cf, cr, cu, R, rTube, af, ar, au, rm, pid, fl = 0, steps = 28, skipFn = null, wobFn = null) {
    const al = Math.hypot(af, ar, au) || 1;
    const nf = af / al, nr = ar / al, nu = au / al;
    let tf = 0, tr = 0, tu = 1;
    if (Math.abs(nu) > 0.9) { tf = 1; tr = 0; tu = 0; }
    let ef = tr * nu - tu * nr, er = tu * nf - tf * nu, eu = tf * nr - tr * nf;
    const el = Math.hypot(ef, er, eu); ef /= el; er /= el; eu /= el;
    const bf = nr * eu - nu * er, br = nu * ef - nf * eu, bu = nf * er - nr * ef;
    for (let i = 0; i < steps; i++) {
      if (skipFn && skipFn(i, steps)) continue;
      const a = i * Math.PI * 2 / steps;
      const j = wobFn ? wobFn(a, i) : 0;
      const rr = R + j;
      const ca = Math.cos(a) * rr, sa = Math.sin(a) * rr;
      ell(cf + ef * ca + bf * sa, cr + er * ca + br * sa, cu + eu * ca + bu * sa, rTube, rTube, rTube, rm, pid, fl);
    }
  }
  // Projected pixel stamp on an existing part (or free-floating sparkle)
  function dot3(f, r, u, col, pid = 0, fl = 4, zBias = 0.6, rad = 0) {
    const p = proj(f, r, u);
    const ix = Math.round(p[0]), iy = Math.round(p[1]), zz = p[2] + zBias;
    for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) {
      if (rad > 0 && dx * dx + dy * dy > rad * rad + 0.35) continue;
      const px = ix + dx, py = iy + dy;
      if (px < 1 || py < 1 || px >= _S - 1 || py >= _S - 1) continue;
      const i = py * _S + px;
      if (zz > zBuf[i]) { zBuf[i] = zz; cBuf[i] = col; if (pid) pBuf[i] = pid; fBuf[i] = fl; }
    }
  }
  function spark3(f, r, u, rad, c1, c2, pid = 250) {
    const p = proj(f, r, u);
    const ix = Math.round(p[0]), iy = Math.round(p[1]), zz = p[2] + 2.5;
    for (let d = -rad; d <= rad; d++) {
      const col = Math.abs(d) <= 1 ? c1 : c2;
      if (ix + d >= 1 && ix + d < _S - 1 && iy >= 1 && iy < _S - 1) {
        const i = iy * _S + ix + d; if (zz > zBuf[i]) { zBuf[i] = zz; cBuf[i] = col; pBuf[i] = pid; fBuf[i] = 18; }
      }
      if (ix >= 1 && ix < _S - 1 && iy + d >= 1 && iy + d < _S - 1) {
        const i = (iy + d) * _S + ix; if (zz > zBuf[i]) { zBuf[i] = zz; cBuf[i] = col; pBuf[i] = pid; fBuf[i] = 18; }
      }
    }
  }
  // Crisp quarter-view chibi face stamped strictly onto visible pixels of headPid!
  function face3(hf, hr, hu, rF, blink, iris, irisHi, whiteC, blushC, mouth = 1, angry = 0, happy = 0, headPid = 10, yawOff = 0) {
    const paintIfHead = (px, py, ez, col, force = 0) => {
      if (px < 1 || px >= _S - 1 || py < 1 || py >= _S - 1) return;
      const i = py * _S + px;
      if (pBuf[i] === headPid || (force && ez > zBuf[i] - 0.8)) {
        cBuf[i] = col; zBuf[i] = Math.max(zBuf[i], ez); fBuf[i] = 4;
      }
    };
    const eyeAt = (rPos, isFar) => {
      // Shift eye anchor slightly inward on skull surface so eyes sit centered on visible face!
      const p = proj(hf + rF * 0.86, hr + rPos, hu);
      const ex = Math.round(p[0]), ey = Math.round(p[1]), ez = p[2] + 1.8;
      const ew = isFar ? 2 : 3;
      if (blink) {
        for (let dx = -1; dx < ew; dx++) paintIfHead(ex + dx, ey + 1, ez, K);
        return;
      }
      if (happy) {
        const pts = isFar ? [[-1, 1], [0, 0], [1, 1]] : [[-1, 1], [0, 0], [1, 0], [2, 1]];
        for (const [dx, dy] of pts) paintIfHead(ex + dx, ey + dy, ez, K);
        return;
      }
      for (let dy = -2; dy <= 1; dy++) {
        for (let dx = 0; dx < ew; dx++) {
          let c = K;
          if (dy === 1) c = (dx === 1 || (ew === 2 && dx === 0)) ? irisHi : iris;
          if (dy === 0) c = dx === 0 ? whiteC : iris;
          if (dy === -1 && dx === 0 && !isFar) c = whiteC;
          paintIfHead(ex + dx - 1, ey + dy, ez, c);
        }
      }
      if (angry) {
        const sgn = isFar ? -1 : 1;
        for (let k = 0; k <= ew; k++) {
          paintIfHead(ex - 1 + k, ey - 3 + (sgn > 0 ? Math.floor(k / 2) : Math.floor((ew - k) / 2)), ez, K);
        }
      }
    };
    eyeAt(3.6 + yawOff, 0);
    eyeAt(-3.1 + yawOff, 1);
    if (blushC) {
      for (const rp of [5.8 + yawOff, -4.8 + yawOff]) {
        const bp = proj(hf + rF * 0.80, hr + rp, hu - 2.6);
        const bx = Math.round(bp[0]), by = Math.round(bp[1]), bz = bp[2] + 1.5;
        paintIfHead(bx, by, bz, blushC);
        paintIfHead(bx + 1, by, bz, blushC);
      }
    }
    if (mouth) {
      const mp = proj(hf + rF * 0.90, hr + yawOff + 0.1, hu - 3.6);
      const mx = Math.round(mp[0]), my = Math.round(mp[1]), mz = mp[2] + 1.6;
      if (mouth === 1) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my, mz, K); paintIfHead(mx + 1, my - 1, mz, K);
      } else if (mouth === 2) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my, mz, K); paintIfHead(mx + 1, my, mz, K);
        paintIfHead(mx, my + 1, mz, blushC || K);
      } else if (mouth === 3) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my, mz, K);
      } else if (mouth === 4) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my - 1, mz, K);
      }
    }
  }
  // Curved scalloped bat / dragon wing extruded from rib segments (zero edge-on flatness!)
  function batWing(rf, rr, ru, side, span, hgt, flap, boneRm, webRm, pid) {
    // side = +1 (near/+r), -1 (far/-r). Spreads back-left (-f, side*+r) so silhouette reads big!
    const s = side;
    const fDir = s > 0 ? -0.62 : 0.18, rDir = s > 0 ? 0.78 : -0.98;
    const elbowF = rf + fDir * span * 0.42, elbowR = rr + rDir * span * 0.45, elbowU = ru + hgt * 0.68 + flap * 0.65;
    const tipF = rf + fDir * span, tipR = rr + rDir * span, tipU = ru + hgt * 0.85 + flap;
    const rib1F = rf + fDir * span * 0.82, rib1R = rr + rDir * span * 0.82, rib1U = ru + hgt * 0.14 + flap * 0.35;
    const rib2F = rf + fDir * span * 0.56, rib2R = rr + rDir * span * 0.58, rib2U = ru - hgt * 0.12 + flap * 0.1;
    const rib3F = rf + fDir * span * 0.28, rib3R = rr + rDir * span * 0.32, rib3U = ru - hgt * 0.26;
    const baseF = rf + fDir * 2.5, baseR = rr + rDir * 2.5, baseU = ru - hgt * 0.16;
    // Draw scalloped membrane in 3 triangular fan panels via curved quadratic dips!
    const panel = (af, ar, au, bf, br, bu, cf, cr, cu, dip) => {
      const steps = 10;
      for (let i = 0; i < steps; i++) {
        const u0 = i / steps, u1 = (i + 1) / steps;
        const arc = (t) => -Math.sin(t * Math.PI) * dip;
        const mf0 = bf + (cf - bf) * u0, mr0 = br + (cr - br) * u0, mu0 = bu + (cu - bu) * u0 - arc(u0);
        const mf1 = bf + (cf - bf) * u1, mr1 = br + (cr - br) * u1, mu1 = bu + (cu - bu) * u1 - arc(u1);
        plate([[af, ar, au], [mf0, mr0, mu0], [mf1, mr1, mu1]], 0.72, webRm, pid, 8);
      }
    };
    panel(elbowF, elbowR, elbowU, tipF, tipR, tipU, rib1F, rib1R, rib1U, hgt * 0.22);
    panel(elbowF, elbowR, elbowU, rib1F, rib1R, rib1U, rib2F, rib2R, rib2U, hgt * 0.20);
    panel(elbowF, elbowR, elbowU, rib2F, rib2R, rib2U, rib3F, rib3R, rib3U, hgt * 0.16);
    panel(elbowF, elbowR, elbowU, rib3F, rib3R, rib3U, baseF, baseR, baseU, hgt * 0.12);
    // Bone arm + fingers
    cap(rf, rr, ru, elbowF, elbowR, elbowU, 1.45, 1.15, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, tipF, tipR, tipU, 1.1, 0.7, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, rib1F, rib1R, rib1U, 0.85, 0.55, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, rib2F, rib2R, rib2U, 0.75, 0.5, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, rib3F, rib3R, rib3U, 0.7, 0.45, boneRm, pid, 0);
  }
  // Layered feathered angel / fallen-angel wing!
  function featherWing(rf, rr, ru, side, span, hgt, flap, rm, pid) {
    const s = side, fDir = s > 0 ? -0.60 : 0.18, rDir = s > 0 ? 0.80 : -0.98;
    const elbowF = rf + fDir * span * 0.46, elbowR = rr + rDir * span * 0.48, elbowU = ru + hgt * 0.56 + flap * 0.6;
    const tipF = rf + fDir * span, tipR = rr + rDir * span, tipU = ru + hgt * 0.62 + flap;
    cap(rf, rr, ru, elbowF, elbowR, elbowU, 2.2, 1.9, rm, pid, 0);
    cap(elbowF, elbowR, elbowU, tipF, tipR, tipU, 1.8, 1.0, rm, pid, 0);
    for (let k = 0; k < 5; k++) {
      const f = k / 4;
      const sx = rf + (tipF - rf) * (0.28 + f * 0.68);
      const sr = rr + (tipR - rr) * (0.28 + f * 0.68);
      const su = ru + hgt * (0.25 + Math.sin(f * Math.PI) * 0.35) + flap * (0.3 + f * 0.65);
      const len = hgt * (0.68 - f * 0.22);
      cap(sx, sr, su, sx + fDir * 2.5, sr + rDir * 2.2, su - len, 2.4 - f * 0.5, 1.3, rm, pid, 8);
    }
  }
  // Wide billowing cloth cape/scarf angled broadside to the iso camera!
  function cape3D(rf, rr, ru, wHalf, drop, backLen, wave, rm, pid) {
    const rows = 5;
    const pts = (i, j) => {
      const fy = i / rows, fx = j; // j: -1 far (-r) .. +1 near (+r)
      const wf = Math.sin(wave - fy * 2.4) * fy * 2.0;
      const wide = wHalf * (0.85 + fy * 0.72);
      // Keep cape broadside along (-f*0.35, +r) so both cloth drape AND emblem read big!
      return [rf - backLen * fy * 0.55 + wf * 0.4, rr + fx * wide + fy * 5.2 + wf * 0.4, ru - drop * fy];
    };
    for (let i = 0; i < rows; i++) {
      const a0 = pts(i, -1), a1 = pts(i, 1), b1 = pts(i + 1, 1), b0 = pts(i + 1, -1);
      const v0 = i / rows, v1 = (i + 1) / rows;
      plate([a0, a1, b1, b0], 0.9, (nl, u, v) => pick(rm, nl, u, v0 + v * (v1 - v0), a0[2], v0), pid, 8);
    }
  }
  function clearBuf() {
    zBuf.fill(_INF); cBuf.fill(0); pBuf.fill(0); fBuf.fill(0); oBuf.fill(0); data.fill(0);
  }
  function finish() {
    // 1px outer dark silhouette + crisp internal part creases on the *far* side of edges
    for (let y = 1; y < _S - 1; y++) {
      const row = y * _S;
      for (let x = 1; x < _S - 1; x++) {
        const i = row + x;
        const c = cBuf[i];
        if (!c) {
          const n1 = cBuf[i - 1], n2 = cBuf[i + 1], n3 = cBuf[i - _S], n4 = cBuf[i + _S];
          if (n1 || n2 || n3 || n4) {
            const ni = n1 ? i - 1 : n2 ? i + 1 : n3 ? i - _S : i + _S;
            const nf = fBuf[ni];
            if (!(nf & 16)) oBuf[i] = (nf & 2) && _GLOW ? _GLOW : K;
          }
          continue;
        }
        const f = fBuf[i], z = zBuf[i], pid = pBuf[i];
        if (f & 4) continue;
        // Mark *farther* neighbor with crisp K crease when depth jumps or strong crease flag!
        const thr = (f & 8) ? 0.9 : _CZ;
        const check = (ni) => {
          if (!cBuf[ni] || pBuf[ni] === pid || (fBuf[ni] & 4)) return;
          if (z > zBuf[ni] + thr) oBuf[ni] = K;
        };
        check(i - 1); check(i + 1); check(i - _S); check(i + _S);
      }
    }
    for (let i = 0; i < _NN; i++) {
      const col = oBuf[i] || cBuf[i];
      if (col) data[i] = _PAL[col];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function chibiHead(hf, hr, hu, rad, skinRm, hairRm, headPid, hairPid, blink, iris, irisHi, blush, mouth, angry, happy, opts = {}) {
    if (!opts.noEars) {
      ell(hf - 0.6, hr + rad * 0.96, hu - 1.0, 2.1, 1.7, 2.6, skinRm, headPid, 0);
      ell(hf - 0.6, hr - rad * 0.96, hu - 1.0, 1.9, 1.5, 2.4, skinRm, headPid, 0);
    }
    ell(hf, hr, hu, rad * 0.92, rad * 1.04, rad * 0.88, skinRm, headPid, 8);
    if (!opts.noFace) {
      face3(hf, hr, hu - 1.0, rad * 0.92, blink, iris, irisHi, W, blush, mouth, angry, happy, headPid, opts.yawOff || 0);
    }
    if (!opts.noHair) {
      const hRad = rad * 1.08;
      // Full rounded crown dome (clearly shows top of head in tactics RPG iso view!)
      ell(hf - 1.4, hr, hu + rad * 0.28, hRad * 0.95, hRad * 1.02, rad * 0.72, (nl, lf, lr, lu) => {
        if (lf > 0.16 && lu < 0.22) return 0;
        if (lf > 0.45 && lu < 0.46) return 0;
        return pick(hairRm, nl, lf, lr, lu);
      }, hairPid, 8);
      if (!opts.noBangs) {
        const bU = hu + rad * 0.54;
        const bF = hf + rad * 0.72;
        cap(bF - 1.2, hr + 4.8, bU + 1.1, bF + 0.6, hr + 5.7, bU - 1.6, 2.4, 1.3, hairRm, hairPid, 0);
        cap(bF - 0.6, hr + 1.6, bU + 1.6, bF + 0.8, hr + 1.9, bU - 1.2, 2.6, 1.25, hairRm, hairPid, 0);
        cap(bF - 0.6, hr - 1.8, bU + 1.6, bF + 0.7, hr - 2.0, bU - 1.2, 2.4, 1.2, hairRm, hairPid, 0);
        cap(bF - 1.4, hr - 4.9, bU + 1.1, bF + 0.2, hr - 5.3, bU - 1.2, 2.2, 1.1, hairRm, hairPid, 0);
        // Side locks framing face
        const sl = opts.longSide ? 0.86 : 0.34;
        cap(hf + 0.4, hr + rad * 0.96, hu + 2.4, hf + 1.6, hr + rad * 0.92, hu - rad * sl, 2.5, 1.6, hairRm, hairPid, 0);
        cap(hf + 0.1, hr - rad * 0.92, hu + 2.2, hf + 1.0, hr - rad * 0.92, hu - rad * sl * 0.9, 2.2, 1.4, hairRm, hairPid, 0);
      }
      if (opts.backHair) {
        const bw = opts.backWave || 0;
        const bd = opts.backLen || 14;
        plate([
          [hf - 6.0, hr - rad * 0.85, hu + 2], [hf - 6.0, hr + rad * 0.85, hu + 2],
          [hf - 10.5 + bw, hr + rad * 0.96, hu - bd], [hf - 11.5 + bw * 0.8, hr, hu - bd - 2],
          [hf - 10.5 + bw * 0.6, hr - rad * 0.82, hu - bd]
        ], 2.0, hairRm, hairPid, 8);
      }
      if (opts.shine) {
        for (let a = -0.65; a <= 0.65; a += 0.25) {
          dot3(hf + 0.4 + Math.cos(a) * 1.6, hr + Math.sin(a) * 5.2 + 0.8, hu + rad * 0.89 - a * a * 1.5, opts.shine, hairPid, 4, 1.1, 0);
        }
      }
    }
  }
  function chibiLegs(legRm, bootRm, pidL, pidR, lUp = 0, rUp = 0, tall = 0, waistU = -4) {
    const botL = -14.5 + lUp, botR = -15.5 + rUp;
    // Far leg (-r)
    cyl(-0.8, -3.7, botL + (tall ? 5 : 2), -0.4, -3.7, waistU, 3.3, 3.5, tall ? bootRm : legRm, pidL, 8);
    ell(1.4, -3.7, botL - 1.0, 4.1, 2.9, 2.3, bootRm, pidL, 8);
    // Near leg (+r)
    cyl(0.8, 3.9, botR + (tall ? 5 : 2), 0.5, 3.9, waistU, 3.5, 3.7, tall ? bootRm : legRm, pidR, 8);
    ell(2.6, 3.9, botR - 1.0, 4.5, 3.1, 2.4, bootRm, pidR, 8);
  }
  function chibiRobe(robeRm, shoeRm, pidRobe, pidShoe, waistU = 7, botU = -15, rBot = 10.6, rTop = 6.2, wave = 0) {
    // Peeking shoes
    box(2.2, -3.5, botU - 1.5, 3.8, 2.8, 2.0, shoeRm, pidShoe, 8);
    box(3.2, 3.6, botU - 2.0, 4.0, 3.0, 2.1, shoeRm, pidShoe + 1, 8);
    // Flared skirt / robe with gentle wave sway
    cyl(wave * 0.4, wave * 0.25, botU, 0, 0, waistU, rBot, rTop, robeRm, pidRobe, 8, 1, 1);
  }
  function chibiArms(armRm, handRm, pidL, pidR, shU = 5.5, lPose = null, rPose = null) {
    const lp = lPose || [2.2, -9.2, -4.5]; // far (-r)
    const rp = rPose || [2.6, 9.6, -5.0];  // near (+r)
    cap(0, -7.2, shU, lp[0], lp[1], lp[2], 2.7, 2.2, armRm, pidL, 8);
    ell(lp[0] + 0.5, lp[1], lp[2] - 0.5, 2.4, 2.3, 2.2, handRm, pidL, 0);
    cap(0, 7.4, shU, rp[0], rp[1], rp[2], 2.9, 2.3, armRm, pidR, 8);
    ell(rp[0] + 0.5, rp[1], rp[2] - 0.5, 2.5, 2.4, 2.3, handRm, pidR, 0);
  }
  function roundGlasses(hf, hr, hu, rF, frameC, shineC, pid, yOff = 0, shiftU = 0) {
    for (const rp of [3.5 + yOff, -3.1 + yOff]) {
      const p = proj(hf + rF * 0.88, hr + rp, hu - 1.2 + shiftU);
      const gx = Math.round(p[0]), gy = Math.round(p[1]), gz = p[2] + 2.4;
      const pts = [[-2,-2],[-1,-2],[0,-2],[1,-2],[-2,-1],[1,-1],[-2,0],[1,0],[-2,1],[1,1],[-2,2],[-1,2],[0,2],[1,2]];
      for (const [dx, dy] of pts) {
        const px = gx + dx, py = gy + dy;
        if (px > 0 && px < _S - 1 && py > 0 && py < _S - 1) {
          const i = py * _S + px; cBuf[i] = frameC; zBuf[i] = Math.max(zBuf[i], gz); pBuf[i] = pid; fBuf[i] = 4;
        }
      }
      if (shineC) {
        const px = gx - 1, py = gy - 1;
        if (px > 0 && px < _S - 1 && py > 0 && py < _S - 1) {
          const i = py * _S + px; cBuf[i] = shineC; zBuf[i] = Math.max(zBuf[i], gz); fBuf[i] = 4;
        }
      }
    }
    const bp = proj(hf + rF * 0.90, hr + 0.2 + yOff, hu - 0.8 + shiftU);
    const bx = Math.round(bp[0]), by = Math.round(bp[1]), bz = bp[2] + 2.4;
    if (bx > 1 && bx < _S - 2 && by > 0 && by < _S - 1) {
      const i = by * _S + bx; cBuf[i] = frameC; zBuf[i] = Math.max(zBuf[i], bz); fBuf[i] = 4;
    }
  }
  function peakedCap(hf, hr, hu, rad, crownRm, visorRm, badgeC, bandC, pid) {
    // Broad tilted crown visible from top-down iso!
    cyl(hf - 0.6, hr, hu + rad * 0.45, hf - 1.0, hr, hu + rad * 0.98, rad * 1.06, rad * 1.24, crownRm, pid, 8);
    if (bandC) cyl(hf - 0.5, hr, hu + rad * 0.36, hf - 0.6, hr, hu + rad * 0.54, rad * 1.09, rad * 1.09, bandC, pid, 0);
    // Crisp dark visor brim pointing front-right (+f)
    plate([
      [hf + rad * 0.2, hr - rad * 0.92, hu + rad * 0.36],
      [hf + rad * 0.2, hr + rad * 0.92, hu + rad * 0.36],
      [hf + rad * 1.38, hr + rad * 0.68, hu + rad * 0.16],
      [hf + rad * 1.44, hr, hu + rad * 0.12],
      [hf + rad * 1.38, hr - rad * 0.68, hu + rad * 0.16]
    ], 0.95, visorRm, pid + 1, 8);
    if (badgeC) dot3(hf + rad * 1.12, hr, hu + rad * 0.72, badgeC, pid, 4, 1.4, 1);
  }

  return function(frame = 0) {
    const t = ((frame % _N) + _N) % _N;
    const ph = t * Math.PI * 2 / _N;
    clearBuf();

    const dip = (0.5 - 0.5 * Math.cos(ph * 2)) * 2.2;
    const blink = t >= 30 && t <= 32;
    const bu = -dip;

    // 1. Trailing vivid red neck scarf waving behind left (thick 3D tubes, never edge-on!)
    const sw = Math.sin(ph) * 2.8;
    cyl(0, 0, 5.2 + bu, 0, 0, 8.2 + bu, 8.0, 7.6, [R, E, C], 20, 8);
    tube([[-3, 5, 6.5 + bu], [-10, 13, 4.5 + bu + sw * 0.3], [-16, 20, 2.0 + bu + sw * 0.8], [-20, 24, -1.0 + bu + sw]], 2.6, 1.5, [R, E, C], 20, 8);
    tube([[-3, 4, 4.2 + bu], [-9, 11, 1.8 + bu + sw * 0.3], [-14, 17, -1.0 + bu + sw * 0.7]], 2.0, 1.1, [R, E], 20, 0);

    // 2. Low crouched shinobi legs with red shin tie!
    chibiLegs([B, D, M], [B, D, M], 13, 14, 0, 0, 0, -4 + bu * 0.5);
    cyl(0.8, 3.9, -11.5, 0.8, 3.9, -9.8, 3.8, 3.8, [R, E], 14, 0);

    // 3. Sleek black torso with vivid red waist sash & diagonal strap
    cyl(0, 0, -5 + bu * 0.5, 0, 0, 6.8 + bu, 7.6, 6.6, (nl, hf) => {
      if (hf < 0.25) return nl > 0.2 ? C : E;
      return nl > 0.45 ? M : nl > 0.1 ? D : B;
    }, 11, 8);
    cap(-3, 5.5, 6.0 + bu, 6.5, -3.5, -2.5 + bu * 0.5, 1.3, 1.1, [R, E, C], 11, 4);

    // 4. Crouched ready arms (red wrist wrap, no weapons!)
    chibiArms([B, D, M], [B, D], 15, 16, 4.0 + bu, [5.5, -9.0, -1.5 + bu], [5.8, 9.6, -2.5 + bu]);
    ell(4.8, 8.8, -1.2 + bu, 2.7, 2.7, 1.5, [R, E], 16, 0);

    // 5. Deep black pointed hood + shadowed face + sharp eyes + black cloth mask below eyes!
    chibiHead(0.5, 0, 14.8 + bu, 10.2, [f, F], [B, D, M, A], 10, 12, blink, E, C, 0, 0, 1, 0, { noHair: true, noEars: true });
    ell(-1.8, 0, 15.6 + bu, 11.4, 11.8, 11.0, (nl, hf, hr, hu) => {
      if (hf > 0.16 && hu < 0.28 && hu > -0.68 && Math.abs(hr) < 0.72) return 0;
      return pick([B, D, M, A], nl);
    }, 12, 8);
    cap(-6, 0, 20.0 + bu, -13, 2, 22.0 + bu, 4.8, 1.0, [B, D, M], 12, 0);
    // Lower black cloth mask leaving sharp eyes cleanly visible!
    ell(2.6, 0, 8.8 + bu, 8.2, 8.4, 3.6, [B, D, M], 18, 8);
  
    return finish();
  };
})();
return assassin_iso;
},
function(){
const summoner_iso = (() => {
  // 召喚士　12fps・48コマ
  const _S = 80, _N = 48, _NN = _S * _S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = new Uint32Array(img.data.buffer);
  const _PAL = new Uint32Array([0x0,0xff281725,0xfffdfeff,0xfffcf0e8,0xffebccb8,0xffc9987a,0xffb85e28,0xffff9b5a,0xff783c1c,0xff1e98d9,0xff54d3ff,0xff4d304a,0xff7a4e75,0xffb3daff,0xff7ea5e6,0xff808aff,0xfffffbd9]);
  const K=1,W=2,A=3,B=4,C=5,U=6,u=7,d=8,G=9,Y=10,H=11,h=12,F=13,f=14,P=15,L=16;
  const zBuf = new Float32Array(_NN);
  const cBuf = new Uint8Array(_NN);
  const pBuf = new Uint8Array(_NN);
  const fBuf = new Uint8Array(_NN);
  const oBuf = new Uint8Array(_NN);
  const _INF = -1e9;
  const _GLOW = 0;
  const _CZ = 2.6;

  let _cx = 39, _cy = 45, _sc = 1.24;
  let Xf, Xr, Xu, Yf, Yr, Yu, Zf, Zr, Zu;
  // Light from upper-left-front in screen space (x right, y up, z toward camera)
  const _Llen = Math.hypot(-0.52, 0.62, 0.59);
  const Lx = -0.52 / _Llen, Ly = 0.62 / _Llen, Lz = 0.59 / _Llen;

  function setCam(yawD, pitchD, sc, ox, oy) {
    const ya = yawD * Math.PI / 180, pi = pitchD * Math.PI / 180;
    const sy = Math.sin(ya), cy = Math.cos(ya), sp = Math.sin(pi), cp = Math.cos(pi);
    Xf = sy; Xr = -cy; Xu = 0;
    Yf = -cy * sp; Yr = -sy * sp; Yu = cp;
    Zf = cy * cp; Zr = sy * cp; Zu = sp;
    if (sc !== undefined) _sc = sc;
    if (ox !== undefined) _cx = ox;
    if (oy !== undefined) _cy = oy;
  }
  setCam(35, 27, 1.24, 39, 45);

  function proj(f, r, u) {
    return [_cx + (f * Xf + r * Xr + u * Xu) * _sc, _cy - (f * Yf + r * Yr + u * Yu) * _sc, f * Zf + r * Zr + u * Zu];
  }
  function shade4(nl, d, m, l, h) {
    return nl > 0.78 ? h : nl > 0.40 ? l : nl > 0.06 ? m : d;
  }
  function shade3(nl, d, m, l) {
    return nl > 0.52 ? l : nl > 0.12 ? m : d;
  }
  function pick(rm, nl, a, b, c, d) {
    if (typeof rm === "function") return rm(nl, a, b, c, d);
    if (typeof rm === "number") return rm;
    const n = rm.length;
    if (n === 1) return rm[0];
    if (n === 2) return nl > 0.32 ? rm[1] : rm[0];
    if (n === 3) return nl > 0.52 ? rm[2] : nl > 0.12 ? rm[1] : rm[0];
    return nl > 0.78 ? rm[3] : nl > 0.40 ? rm[2] : nl > 0.06 ? rm[1] : rm[0];
  }
  function putZ(i, z, col, pid, fl) {
    if (!col || z <= zBuf[i]) return;
    zBuf[i] = z; cBuf[i] = col; pBuf[i] = pid; fBuf[i] = fl;
  }
  function putPix(sx, sy, z, col, pid, fl) {
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 1 || iy < 1 || ix >= _S - 1 || iy >= _S - 1) return;
    putZ(iy * _S + ix, z, col, pid, fl);
  }
  function makeRot(ry, rp, rr) {
    const cy = Math.cos(ry || 0), sy = Math.sin(ry || 0);
    const cp = Math.cos(rp || 0), sp = Math.sin(rp || 0);
    const cr = Math.cos(rr || 0), sr = Math.sin(rr || 0);
    // R = Rz(ry) * Ry(rp) * Rx(rr)
    return [
      cy * cp, cy * sp * sr - sy * cr, cy * sp * cr + sy * sr,
      sy * cp, sy * sp * sr + cy * cr, sy * sp * cr - cy * sr,
      -sp, cp * sr, cp * cr
    ];
  }
  function ell(cf, cr, cu, rf, rr, ru, rm, pid, fl = 0, ry = 0, rp = 0, rl = 0) {
    const hasR = ry || rp || rl;
    let m0 = 1, m1 = 0, m2 = 0, m3 = 0, m4 = 1, m5 = 0, m6 = 0, m7 = 0, m8 = 1;
    if (hasR) { const M = makeRot(ry, rp, rl); m0 = M[0]; m1 = M[1]; m2 = M[2]; m3 = M[3]; m4 = M[4]; m5 = M[5]; m6 = M[6]; m7 = M[7]; m8 = M[8]; }
    const cx0 = _cx + (cf * Xf + cr * Xr + cu * Xu) * _sc;
    const cy0 = _cy - (cf * Yf + cr * Yr + cu * Yu) * _sc;
    const cz0 = cf * Zf + cr * Zr + cu * Zu;
    const Rmax = Math.max(rf, rr, ru) * _sc + 1.5;
    const x0 = Math.max(1, Math.floor(cx0 - Rmax)), x1 = Math.min(_S - 2, Math.ceil(cx0 + Rmax));
    const y0 = Math.max(1, Math.floor(cy0 - Rmax)), y1 = Math.min(_S - 2, Math.ceil(cy0 + Rmax));
    const irf = 1 / rf, irr = 1 / rr, iru = 1 / ru;
    // Ray dir in local coords
    const df = Zf, dr = Zr, du = Zu;
    const ldf = (m0 * df + m3 * dr + m6 * du) * irf;
    const ldr = (m1 * df + m4 * dr + m7 * du) * irr;
    const ldu = (m2 * df + m5 * dr + m8 * du) * iru;
    const aq = ldf * ldf + ldr * ldr + ldu * ldu;
    const isc = 1 / _sc;
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf;
        const qr = sxv * Xr + syv * Yr;
        const qu = sxv * Xu + syv * Yu;
        const lqf = (m0 * qf + m3 * qr + m6 * qu) * irf;
        const lqr = (m1 * qf + m4 * qr + m7 * qu) * irr;
        const lqu = (m2 * qf + m5 * qr + m8 * qu) * iru;
        const bq = lqf * ldf + lqr * ldr + lqu * ldu;
        const cq = lqf * lqf + lqr * lqr + lqu * lqu - 1;
        const disc = bq * bq - aq * cq;
        if (disc < 0) continue;
        const t = (-bq + Math.sqrt(disc)) / aq;
        const z = cz0 + t;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const hf = lqf + ldf * t, hr = lqr + ldr * t, hu = lqu + ldu * t;
        const nlf = hf * irf, nlr = hr * irr, nlu = hu * iru;
        const wf = m0 * nlf + m1 * nlr + m2 * nlu;
        const wr = m3 * nlf + m4 * nlr + m5 * nlu;
        const wu = m6 * nlf + m7 * nlr + m8 * nlu;
        const invN = 1 / Math.hypot(wf, wr, wu);
        const nx = (wf * Xf + wr * Xr + wu * Xu) * invN;
        const ny = (wf * Yf + wr * Yr + wu * Yu) * invN;
        const nz = (wf * Zf + wr * Zr + wu * Zu) * invN;
        const nl = nx * Lx + ny * Ly + nz * Lz;
        const col = pick(rm, nl, hf, hr, hu, z);
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  function box(cf, cr, cu, hf, hr, hu, rm, pid, fl = 0, ry = 0, rp = 0, rl = 0) {
    const M = makeRot(ry, rp, rl);
    const m0 = M[0], m1 = M[1], m2 = M[2], m3 = M[3], m4 = M[4], m5 = M[5], m6 = M[6], m7 = M[7], m8 = M[8];
    const cx0 = _cx + (cf * Xf + cr * Xr + cu * Xu) * _sc;
    const cy0 = _cy - (cf * Yf + cr * Yr + cu * Yu) * _sc;
    const cz0 = cf * Zf + cr * Zr + cu * Zu;
    const Rmax = Math.hypot(hf, hr, hu) * _sc + 1.5;
    const x0 = Math.max(1, Math.floor(cx0 - Rmax)), x1 = Math.min(_S - 2, Math.ceil(cx0 + Rmax));
    const y0 = Math.max(1, Math.floor(cy0 - Rmax)), y1 = Math.min(_S - 2, Math.ceil(cy0 + Rmax));
    const df = Zf, dr = Zr, du = Zu;
    const ldf = m0 * df + m3 * dr + m6 * du;
    const ldr = m1 * df + m4 * dr + m7 * du;
    const ldu = m2 * df + m5 * dr + m8 * du;
    const isc = 1 / _sc;
    const he = [hf, hr, hu], ld = [ldf, ldr, ldu];
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf, qr = sxv * Xr + syv * Yr, qu = sxv * Xu + syv * Yu;
        const lq = [m0 * qf + m3 * qr + m6 * qu, m1 * qf + m4 * qr + m7 * qu, m2 * qf + m5 * qr + m8 * qu];
        let tMin = -1e9, tMax = 1e9, hitAx = 0, hitSg = 1;
        for (let k = 0; k < 3; k++) {
          const d = ld[k], q = lq[k], h = he[k];
          if (Math.abs(d) < 1e-6) {
            if (q < -h || q > h) { tMin = 1e9; break; }
          } else {
            let t1 = (-h - q) / d, t2 = (h - q) / d, sg = -1;
            if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; sg = 1; }
            if (t1 > tMin) { tMin = t1; hitAx = k; hitSg = sg; }
            if (t2 < tMax) tMax = t2;
            if (tMin > tMax) break;
          }
        }
        if (tMin > tMax) continue;
        // Front face is tMax (ray runs along +camZ toward viewer!)
        // Wait: tMin is far exit, tMax is near hit! Re-find near face:
        const z = cz0 + tMax;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const pf = lq[0] + ld[0] * tMax, pr = lq[1] + ld[1] * tMax, pu = lq[2] + ld[2] * tMax;
        let ax = 0, sg = 1, best = 1e9;
        const df0 = Math.abs(Math.abs(pf) - hf), dr0 = Math.abs(Math.abs(pr) - hr), du0 = Math.abs(Math.abs(pu) - hu);
        if (df0 <= dr0 && df0 <= du0) { ax = 0; sg = pf >= 0 ? 1 : -1; best = df0; }
        else if (dr0 <= du0) { ax = 1; sg = pr >= 0 ? 1 : -1; best = dr0; }
        else { ax = 2; sg = pu >= 0 ? 1 : -1; best = du0; }
        const nlf = ax === 0 ? sg : 0, nlr = ax === 1 ? sg : 0, nlu = ax === 2 ? sg : 0;
        const wf = m0 * nlf + m1 * nlr + m2 * nlu;
        const wr = m3 * nlf + m4 * nlr + m5 * nlu;
        const wu = m6 * nlf + m7 * nlr + m8 * nlu;
        const nl = (wf * Xf + wr * Xr + wu * Xu) * Lx + (wf * Yf + wr * Yr + wu * Yu) * Ly + (wf * Zf + wr * Zr + wu * Zu) * Lz;
        const fid = ax === 0 ? sg : ax === 1 ? 2 * sg : 3 * sg;
        const col = pick(rm, nl, fid, pf / Math.max(0.01, hf), pr / Math.max(0.01, hr), pu / Math.max(0.01, hu));
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  // Exact ray-frustum (tapered cylinder/cone) from A to B with radii r1, r2
  function cyl(f1, r1, u1, f2, r2, u2, rad1, rad2, rm, pid, fl = 0, cap1 = 1, cap2 = 1) {
    const af = f2 - f1, ar = r2 - r1, au = u2 - u1;
    const len = Math.hypot(af, ar, au);
    if (len < 1e-4) { ell(f1, r1, u1, rad1, rad1, rad1, rm, pid, fl); return; }
    const tf = af / len, tr = ar / len, tu = au / len;
    // Build orthonormal tangent frame (ef,er,eu) & (bf,br,bu)
    let uf = 0, ur = 0, uu = 1;
    if (Math.abs(tu) > 0.9) { uf = 1; ur = 0; uu = 0; }
    let ef = ur * tu - uu * tr, er = uu * tf - uf * tu, eu = uf * tr - ur * tf;
    const el = Math.hypot(ef, er, eu); ef /= el; er /= el; eu /= el;
    const bf = tr * eu - tu * er, br = tu * ef - tf * eu, bu = tf * er - tr * ef;
    const p1 = proj(f1, r1, u1), p2 = proj(f2, r2, u2);
    const pad = Math.max(rad1, rad2) * _sc + 2;
    const x0 = Math.max(1, Math.floor(Math.min(p1[0], p2[0]) - pad)), x1 = Math.min(_S - 2, Math.ceil(Math.max(p1[0], p2[0]) + pad));
    const y0 = Math.max(1, Math.floor(Math.min(p1[1], p2[1]) - pad)), y1 = Math.min(_S - 2, Math.ceil(Math.max(p1[1], p2[1]) + pad));
    const cf = (f1 + f2) * 0.5, cr = (r1 + r2) * 0.5, cu = (u1 + u2) * 0.5;
    const cx0 = _cx + (cf * Xf + cr * Xr + cu * Xu) * _sc;
    const cy0 = _cy - (cf * Yf + cr * Yr + cu * Yu) * _sc;
    const cz0 = cf * Zf + cr * Zr + cu * Zu;
    const hlen = len * 0.5, drad = (rad2 - rad1) / len, rmid = (rad1 + rad2) * 0.5;
    const isc = 1 / _sc;
    const dt = Zf * tf + Zr * tr + Zu * tu;
    const de = Zf * ef + Zr * er + Zu * eu;
    const db = Zf * bf + Zr * br + Zu * bu;
    const aq = de * de + db * db - drad * drad * dt * dt;
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf, qr = sxv * Xr + syv * Yr, qu = sxv * Xu + syv * Yu;
        const qt = qf * tf + qr * tr + qu * tu;
        const qe = qf * ef + qr * er + qu * eu;
        const qb = qf * bf + qr * br + qu * bu;
        let bestT = -1e9, hit = 0, nhf = 0, nhr = 0, nhu = 0, huFrac = 0, ang = 0;
        // Side cone/cylinder hit (largest valid t = closest to viewer)
        const r0q = rmid + drad * qt;
        const bq = qe * de + qb * db - r0q * drad * dt;
        const cq = qe * qe + qb * qb - r0q * r0q;
        if (Math.abs(aq) > 1e-6) {
          const disc = bq * bq - aq * cq;
          if (disc >= 0) {
            const sd = Math.sqrt(disc);
            for (let k = 0; k < 2; k++) {
              const tt = (-bq + (k === 0 ? sd : -sd)) / aq;
              const s = qt + dt * tt;
              if (s >= -hlen && s <= hlen && tt > bestT) {
                bestT = tt; hit = 1;
                const pe = qe + de * tt, pb = qb + db * tt;
                const pl = Math.hypot(pe, pb) || 1;
                const ne = pe / pl, nb = pb / pl, nt = -drad;
                const nl0 = Math.hypot(1, drad);
                nhf = (ne * ef + nb * bf + nt * tf) / nl0;
                nhr = (ne * er + nb * br + nt * tr) / nl0;
                nhu = (ne * eu + nb * bu + nt * tu) / nl0;
                huFrac = (s + hlen) / len;
                ang = Math.atan2(pb, pe);
                break;
              }
            }
          }
        }
        // End caps
        if (Math.abs(dt) > 1e-6) {
          if (cap1) {
            const tc = (-hlen - qt) / dt;
            if (tc > bestT) {
              const pe = qe + de * tc, pb = qb + db * tc;
              if (pe * pe + pb * pb <= rad1 * rad1) {
                bestT = tc; hit = 2; nhf = -tf; nhr = -tr; nhu = -tu; huFrac = 0; ang = Math.atan2(pb, pe);
              }
            }
          }
          if (cap2) {
            const tc = (hlen - qt) / dt;
            if (tc > bestT) {
              const pe = qe + de * tc, pb = qb + db * tc;
              if (pe * pe + pb * pb <= rad2 * rad2) {
                bestT = tc; hit = 3; nhf = tf; nhr = tr; nhu = tu; huFrac = 1; ang = Math.atan2(pb, pe);
              }
            }
          }
        }
        if (!hit) continue;
        const z = cz0 + bestT;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const nl = (nhf * Xf + nhr * Xr + nhu * Xu) * Lx + (nhf * Yf + nhr * Yr + nhu * Yu) * Ly + (nhf * Zf + nhr * Zr + nhu * Zu) * Lz;
        const col = pick(rm, nl, huFrac, hit, ang, z);
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  function cap(f1, r1, u1, f2, r2, u2, rad1, rad2, rm, pid, fl = 0) {
    cyl(f1, r1, u1, f2, r2, u2, rad1, rad2, rm, pid, fl, 0, 0);
    ell(f1, r1, u1, rad1, rad1, rad1, rm, pid, fl);
    if (f1 !== f2 || r1 !== r2 || u1 !== u2 || rad1 !== rad2) {
      ell(f2, r2, u2, rad2, rad2, rad2, rm, pid, fl);
    }
  }
  function tube(pts, rA, rB, rm, pid, fl = 0) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[i + 1];
      const r1 = rA + (rB - rA) * (i / n);
      const r2 = rA + (rB - rA) * ((i + 1) / n);
      cap(a[0], a[1], a[2], b[0], b[1], b[2], r1, r2, rm, pid, fl);
    }
  }
  // 3D thick polygon slab (wings, capes, scarves, horns, bangs, collars, ears)
  function plate(pts, halfT, rm, pid, fl = 0) {
    const n = pts.length;
    if (n < 3) return;
    const p0 = pts[0], p1 = pts[1], p2 = pts[2];
    let ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
    let ax = p2[0] - p0[0], ay = p2[1] - p0[1], az = p2[2] - p0[2];
    let nf = uy * az - uz * ay, nr = uz * ax - ux * az, nu = ux * ay - uy * ax;
    const nl0 = Math.hypot(nf, nr, nu) || 1; nf /= nl0; nr /= nl0; nu /= nl0;
    // Flip normal to face viewer
    const ndz = nf * Zf + nr * Zr + nu * Zu;
    if (ndz < 0) { nf = -nf; nr = -nr; nu = -nu; }
    const vf = nr * uz - nu * uy, vr = nu * ux - nf * uz, vu = nf * uy - nr * ux;
    // Project 2D bounds + store polygon 2D coords
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    let minU = 1e9, maxU = -1e9, minV = 1e9, maxV = -1e9;
    const pu2 = new Float32Array(n), pv2 = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const sp = proj(p[0], p[1], p[2]);
      if (sp[0] < minX) minX = sp[0]; if (sp[0] > maxX) maxX = sp[0];
      if (sp[1] < minY) minY = sp[1]; if (sp[1] > maxY) maxY = sp[1];
      const dx = p[0] - p0[0], dy = p[1] - p0[1], dz = p[2] - p0[2];
      const u = dx * ux + dy * uy + dz * uz;
      const v = dx * vf + dy * vr + dz * vu;
      pu2[i] = u; pv2[i] = v;
      if (u < minU) minU = u; if (u > maxU) maxU = u;
      if (v < minV) minV = v; if (v > maxV) maxV = v;
    }
    const pad = Math.max(1, halfT * _sc + 1);
    const x0 = Math.max(1, Math.floor(minX - pad)), x1 = Math.min(_S - 2, Math.ceil(maxX + pad));
    const y0 = Math.max(1, Math.floor(minY - pad)), y1 = Math.min(_S - 2, Math.ceil(maxY + pad));
    const cx0 = _cx + (p0[0] * Xf + p0[1] * Xr + p0[2] * Xu) * _sc;
    const cy0 = _cy - (p0[0] * Yf + p0[1] * Yr + p0[2] * Yu) * _sc;
    const cz0 = p0[0] * Zf + p0[1] * Zr + p0[2] * Zu;
    const denom = nf * Zf + nr * Zr + nu * Zu;
    if (Math.abs(denom) < 0.08) return;
    const nlBase = (nf * Xf + nr * Xr + nu * Xu) * Lx + (nf * Yf + nr * Yr + nu * Yu) * Ly + denom * Lz;
    const isc = 1 / _sc;
    const wu = Math.max(1, maxU - minU), wv = Math.max(1, maxV - minV);
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf, qr = sxv * Xr + syv * Yr, qu = sxv * Xu + syv * Yu;
        const t = (halfT - (qf * nf + qr * nr + qu * nu)) / denom;
        const z = cz0 + t;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const hf = qf + Zf * t, hr = qr + Zr * t, hu = qu + Zu * t;
        const u = hf * ux + hr * uy + hu * uz;
        const v = hf * vf + hr * vr + hu * vu;
        let inside = false;
        for (let a = 0, b = n - 1; a < n; b = a++) {
          const va = pv2[a], vb = pv2[b];
          if ((va > v) !== (vb > v) && u < (pu2[b] - pu2[a]) * (v - va) / (vb - va) + pu2[a]) inside = !inside;
        }
        if (!inside) continue;
        const col = pick(rm, nlBase, (u - minU) / wu, (v - minV) / wv, hf, hu);
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  function ring(cf, cr, cu, R, rTube, af, ar, au, rm, pid, fl = 0, steps = 28, skipFn = null, wobFn = null) {
    const al = Math.hypot(af, ar, au) || 1;
    const nf = af / al, nr = ar / al, nu = au / al;
    let tf = 0, tr = 0, tu = 1;
    if (Math.abs(nu) > 0.9) { tf = 1; tr = 0; tu = 0; }
    let ef = tr * nu - tu * nr, er = tu * nf - tf * nu, eu = tf * nr - tr * nf;
    const el = Math.hypot(ef, er, eu); ef /= el; er /= el; eu /= el;
    const bf = nr * eu - nu * er, br = nu * ef - nf * eu, bu = nf * er - nr * ef;
    for (let i = 0; i < steps; i++) {
      if (skipFn && skipFn(i, steps)) continue;
      const a = i * Math.PI * 2 / steps;
      const j = wobFn ? wobFn(a, i) : 0;
      const rr = R + j;
      const ca = Math.cos(a) * rr, sa = Math.sin(a) * rr;
      ell(cf + ef * ca + bf * sa, cr + er * ca + br * sa, cu + eu * ca + bu * sa, rTube, rTube, rTube, rm, pid, fl);
    }
  }
  // Projected pixel stamp on an existing part (or free-floating sparkle)
  function dot3(f, r, u, col, pid = 0, fl = 4, zBias = 0.6, rad = 0) {
    const p = proj(f, r, u);
    const ix = Math.round(p[0]), iy = Math.round(p[1]), zz = p[2] + zBias;
    for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) {
      if (rad > 0 && dx * dx + dy * dy > rad * rad + 0.35) continue;
      const px = ix + dx, py = iy + dy;
      if (px < 1 || py < 1 || px >= _S - 1 || py >= _S - 1) continue;
      const i = py * _S + px;
      if (zz > zBuf[i]) { zBuf[i] = zz; cBuf[i] = col; if (pid) pBuf[i] = pid; fBuf[i] = fl; }
    }
  }
  function spark3(f, r, u, rad, c1, c2, pid = 250) {
    const p = proj(f, r, u);
    const ix = Math.round(p[0]), iy = Math.round(p[1]), zz = p[2] + 2.5;
    for (let d = -rad; d <= rad; d++) {
      const col = Math.abs(d) <= 1 ? c1 : c2;
      if (ix + d >= 1 && ix + d < _S - 1 && iy >= 1 && iy < _S - 1) {
        const i = iy * _S + ix + d; if (zz > zBuf[i]) { zBuf[i] = zz; cBuf[i] = col; pBuf[i] = pid; fBuf[i] = 18; }
      }
      if (ix >= 1 && ix < _S - 1 && iy + d >= 1 && iy + d < _S - 1) {
        const i = (iy + d) * _S + ix; if (zz > zBuf[i]) { zBuf[i] = zz; cBuf[i] = col; pBuf[i] = pid; fBuf[i] = 18; }
      }
    }
  }
  // Crisp quarter-view chibi face stamped strictly onto visible pixels of headPid!
  function face3(hf, hr, hu, rF, blink, iris, irisHi, whiteC, blushC, mouth = 1, angry = 0, happy = 0, headPid = 10, yawOff = 0) {
    const paintIfHead = (px, py, ez, col, force = 0) => {
      if (px < 1 || px >= _S - 1 || py < 1 || py >= _S - 1) return;
      const i = py * _S + px;
      if (pBuf[i] === headPid || (force && ez > zBuf[i] - 0.8)) {
        cBuf[i] = col; zBuf[i] = Math.max(zBuf[i], ez); fBuf[i] = 4;
      }
    };
    const eyeAt = (rPos, isFar) => {
      // Shift eye anchor slightly inward on skull surface so eyes sit centered on visible face!
      const p = proj(hf + rF * 0.86, hr + rPos, hu);
      const ex = Math.round(p[0]), ey = Math.round(p[1]), ez = p[2] + 1.8;
      const ew = isFar ? 2 : 3;
      if (blink) {
        for (let dx = -1; dx < ew; dx++) paintIfHead(ex + dx, ey + 1, ez, K);
        return;
      }
      if (happy) {
        const pts = isFar ? [[-1, 1], [0, 0], [1, 1]] : [[-1, 1], [0, 0], [1, 0], [2, 1]];
        for (const [dx, dy] of pts) paintIfHead(ex + dx, ey + dy, ez, K);
        return;
      }
      for (let dy = -2; dy <= 1; dy++) {
        for (let dx = 0; dx < ew; dx++) {
          let c = K;
          if (dy === 1) c = (dx === 1 || (ew === 2 && dx === 0)) ? irisHi : iris;
          if (dy === 0) c = dx === 0 ? whiteC : iris;
          if (dy === -1 && dx === 0 && !isFar) c = whiteC;
          paintIfHead(ex + dx - 1, ey + dy, ez, c);
        }
      }
      if (angry) {
        const sgn = isFar ? -1 : 1;
        for (let k = 0; k <= ew; k++) {
          paintIfHead(ex - 1 + k, ey - 3 + (sgn > 0 ? Math.floor(k / 2) : Math.floor((ew - k) / 2)), ez, K);
        }
      }
    };
    eyeAt(3.6 + yawOff, 0);
    eyeAt(-3.1 + yawOff, 1);
    if (blushC) {
      for (const rp of [5.8 + yawOff, -4.8 + yawOff]) {
        const bp = proj(hf + rF * 0.80, hr + rp, hu - 2.6);
        const bx = Math.round(bp[0]), by = Math.round(bp[1]), bz = bp[2] + 1.5;
        paintIfHead(bx, by, bz, blushC);
        paintIfHead(bx + 1, by, bz, blushC);
      }
    }
    if (mouth) {
      const mp = proj(hf + rF * 0.90, hr + yawOff + 0.1, hu - 3.6);
      const mx = Math.round(mp[0]), my = Math.round(mp[1]), mz = mp[2] + 1.6;
      if (mouth === 1) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my, mz, K); paintIfHead(mx + 1, my - 1, mz, K);
      } else if (mouth === 2) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my, mz, K); paintIfHead(mx + 1, my, mz, K);
        paintIfHead(mx, my + 1, mz, blushC || K);
      } else if (mouth === 3) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my, mz, K);
      } else if (mouth === 4) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my - 1, mz, K);
      }
    }
  }
  // Curved scalloped bat / dragon wing extruded from rib segments (zero edge-on flatness!)
  function batWing(rf, rr, ru, side, span, hgt, flap, boneRm, webRm, pid) {
    // side = +1 (near/+r), -1 (far/-r). Spreads back-left (-f, side*+r) so silhouette reads big!
    const s = side;
    const fDir = s > 0 ? -0.62 : 0.18, rDir = s > 0 ? 0.78 : -0.98;
    const elbowF = rf + fDir * span * 0.42, elbowR = rr + rDir * span * 0.45, elbowU = ru + hgt * 0.68 + flap * 0.65;
    const tipF = rf + fDir * span, tipR = rr + rDir * span, tipU = ru + hgt * 0.85 + flap;
    const rib1F = rf + fDir * span * 0.82, rib1R = rr + rDir * span * 0.82, rib1U = ru + hgt * 0.14 + flap * 0.35;
    const rib2F = rf + fDir * span * 0.56, rib2R = rr + rDir * span * 0.58, rib2U = ru - hgt * 0.12 + flap * 0.1;
    const rib3F = rf + fDir * span * 0.28, rib3R = rr + rDir * span * 0.32, rib3U = ru - hgt * 0.26;
    const baseF = rf + fDir * 2.5, baseR = rr + rDir * 2.5, baseU = ru - hgt * 0.16;
    // Draw scalloped membrane in 3 triangular fan panels via curved quadratic dips!
    const panel = (af, ar, au, bf, br, bu, cf, cr, cu, dip) => {
      const steps = 10;
      for (let i = 0; i < steps; i++) {
        const u0 = i / steps, u1 = (i + 1) / steps;
        const arc = (t) => -Math.sin(t * Math.PI) * dip;
        const mf0 = bf + (cf - bf) * u0, mr0 = br + (cr - br) * u0, mu0 = bu + (cu - bu) * u0 - arc(u0);
        const mf1 = bf + (cf - bf) * u1, mr1 = br + (cr - br) * u1, mu1 = bu + (cu - bu) * u1 - arc(u1);
        plate([[af, ar, au], [mf0, mr0, mu0], [mf1, mr1, mu1]], 0.72, webRm, pid, 8);
      }
    };
    panel(elbowF, elbowR, elbowU, tipF, tipR, tipU, rib1F, rib1R, rib1U, hgt * 0.22);
    panel(elbowF, elbowR, elbowU, rib1F, rib1R, rib1U, rib2F, rib2R, rib2U, hgt * 0.20);
    panel(elbowF, elbowR, elbowU, rib2F, rib2R, rib2U, rib3F, rib3R, rib3U, hgt * 0.16);
    panel(elbowF, elbowR, elbowU, rib3F, rib3R, rib3U, baseF, baseR, baseU, hgt * 0.12);
    // Bone arm + fingers
    cap(rf, rr, ru, elbowF, elbowR, elbowU, 1.45, 1.15, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, tipF, tipR, tipU, 1.1, 0.7, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, rib1F, rib1R, rib1U, 0.85, 0.55, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, rib2F, rib2R, rib2U, 0.75, 0.5, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, rib3F, rib3R, rib3U, 0.7, 0.45, boneRm, pid, 0);
  }
  // Layered feathered angel / fallen-angel wing!
  function featherWing(rf, rr, ru, side, span, hgt, flap, rm, pid) {
    const s = side, fDir = s > 0 ? -0.60 : 0.18, rDir = s > 0 ? 0.80 : -0.98;
    const elbowF = rf + fDir * span * 0.46, elbowR = rr + rDir * span * 0.48, elbowU = ru + hgt * 0.56 + flap * 0.6;
    const tipF = rf + fDir * span, tipR = rr + rDir * span, tipU = ru + hgt * 0.62 + flap;
    cap(rf, rr, ru, elbowF, elbowR, elbowU, 2.2, 1.9, rm, pid, 0);
    cap(elbowF, elbowR, elbowU, tipF, tipR, tipU, 1.8, 1.0, rm, pid, 0);
    for (let k = 0; k < 5; k++) {
      const f = k / 4;
      const sx = rf + (tipF - rf) * (0.28 + f * 0.68);
      const sr = rr + (tipR - rr) * (0.28 + f * 0.68);
      const su = ru + hgt * (0.25 + Math.sin(f * Math.PI) * 0.35) + flap * (0.3 + f * 0.65);
      const len = hgt * (0.68 - f * 0.22);
      cap(sx, sr, su, sx + fDir * 2.5, sr + rDir * 2.2, su - len, 2.4 - f * 0.5, 1.3, rm, pid, 8);
    }
  }
  // Wide billowing cloth cape/scarf angled broadside to the iso camera!
  function cape3D(rf, rr, ru, wHalf, drop, backLen, wave, rm, pid) {
    const rows = 5;
    const pts = (i, j) => {
      const fy = i / rows, fx = j; // j: -1 far (-r) .. +1 near (+r)
      const wf = Math.sin(wave - fy * 2.4) * fy * 2.0;
      const wide = wHalf * (0.85 + fy * 0.72);
      // Keep cape broadside along (-f*0.35, +r) so both cloth drape AND emblem read big!
      return [rf - backLen * fy * 0.55 + wf * 0.4, rr + fx * wide + fy * 5.2 + wf * 0.4, ru - drop * fy];
    };
    for (let i = 0; i < rows; i++) {
      const a0 = pts(i, -1), a1 = pts(i, 1), b1 = pts(i + 1, 1), b0 = pts(i + 1, -1);
      const v0 = i / rows, v1 = (i + 1) / rows;
      plate([a0, a1, b1, b0], 0.9, (nl, u, v) => pick(rm, nl, u, v0 + v * (v1 - v0), a0[2], v0), pid, 8);
    }
  }
  function clearBuf() {
    zBuf.fill(_INF); cBuf.fill(0); pBuf.fill(0); fBuf.fill(0); oBuf.fill(0); data.fill(0);
  }
  function finish() {
    // 1px outer dark silhouette + crisp internal part creases on the *far* side of edges
    for (let y = 1; y < _S - 1; y++) {
      const row = y * _S;
      for (let x = 1; x < _S - 1; x++) {
        const i = row + x;
        const c = cBuf[i];
        if (!c) {
          const n1 = cBuf[i - 1], n2 = cBuf[i + 1], n3 = cBuf[i - _S], n4 = cBuf[i + _S];
          if (n1 || n2 || n3 || n4) {
            const ni = n1 ? i - 1 : n2 ? i + 1 : n3 ? i - _S : i + _S;
            const nf = fBuf[ni];
            if (!(nf & 16)) oBuf[i] = (nf & 2) && _GLOW ? _GLOW : K;
          }
          continue;
        }
        const f = fBuf[i], z = zBuf[i], pid = pBuf[i];
        if (f & 4) continue;
        // Mark *farther* neighbor with crisp K crease when depth jumps or strong crease flag!
        const thr = (f & 8) ? 0.9 : _CZ;
        const check = (ni) => {
          if (!cBuf[ni] || pBuf[ni] === pid || (fBuf[ni] & 4)) return;
          if (z > zBuf[ni] + thr) oBuf[ni] = K;
        };
        check(i - 1); check(i + 1); check(i - _S); check(i + _S);
      }
    }
    for (let i = 0; i < _NN; i++) {
      const col = oBuf[i] || cBuf[i];
      if (col) data[i] = _PAL[col];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function chibiHead(hf, hr, hu, rad, skinRm, hairRm, headPid, hairPid, blink, iris, irisHi, blush, mouth, angry, happy, opts = {}) {
    if (!opts.noEars) {
      ell(hf - 0.6, hr + rad * 0.96, hu - 1.0, 2.1, 1.7, 2.6, skinRm, headPid, 0);
      ell(hf - 0.6, hr - rad * 0.96, hu - 1.0, 1.9, 1.5, 2.4, skinRm, headPid, 0);
    }
    ell(hf, hr, hu, rad * 0.92, rad * 1.04, rad * 0.88, skinRm, headPid, 8);
    if (!opts.noFace) {
      face3(hf, hr, hu - 1.0, rad * 0.92, blink, iris, irisHi, W, blush, mouth, angry, happy, headPid, opts.yawOff || 0);
    }
    if (!opts.noHair) {
      const hRad = rad * 1.08;
      // Full rounded crown dome (clearly shows top of head in tactics RPG iso view!)
      ell(hf - 1.4, hr, hu + rad * 0.28, hRad * 0.95, hRad * 1.02, rad * 0.72, (nl, lf, lr, lu) => {
        if (lf > 0.16 && lu < 0.22) return 0;
        if (lf > 0.45 && lu < 0.46) return 0;
        return pick(hairRm, nl, lf, lr, lu);
      }, hairPid, 8);
      if (!opts.noBangs) {
        const bU = hu + rad * 0.54;
        const bF = hf + rad * 0.72;
        cap(bF - 1.2, hr + 4.8, bU + 1.1, bF + 0.6, hr + 5.7, bU - 1.6, 2.4, 1.3, hairRm, hairPid, 0);
        cap(bF - 0.6, hr + 1.6, bU + 1.6, bF + 0.8, hr + 1.9, bU - 1.2, 2.6, 1.25, hairRm, hairPid, 0);
        cap(bF - 0.6, hr - 1.8, bU + 1.6, bF + 0.7, hr - 2.0, bU - 1.2, 2.4, 1.2, hairRm, hairPid, 0);
        cap(bF - 1.4, hr - 4.9, bU + 1.1, bF + 0.2, hr - 5.3, bU - 1.2, 2.2, 1.1, hairRm, hairPid, 0);
        // Side locks framing face
        const sl = opts.longSide ? 0.86 : 0.34;
        cap(hf + 0.4, hr + rad * 0.96, hu + 2.4, hf + 1.6, hr + rad * 0.92, hu - rad * sl, 2.5, 1.6, hairRm, hairPid, 0);
        cap(hf + 0.1, hr - rad * 0.92, hu + 2.2, hf + 1.0, hr - rad * 0.92, hu - rad * sl * 0.9, 2.2, 1.4, hairRm, hairPid, 0);
      }
      if (opts.backHair) {
        const bw = opts.backWave || 0;
        const bd = opts.backLen || 14;
        plate([
          [hf - 6.0, hr - rad * 0.85, hu + 2], [hf - 6.0, hr + rad * 0.85, hu + 2],
          [hf - 10.5 + bw, hr + rad * 0.96, hu - bd], [hf - 11.5 + bw * 0.8, hr, hu - bd - 2],
          [hf - 10.5 + bw * 0.6, hr - rad * 0.82, hu - bd]
        ], 2.0, hairRm, hairPid, 8);
      }
      if (opts.shine) {
        for (let a = -0.65; a <= 0.65; a += 0.25) {
          dot3(hf + 0.4 + Math.cos(a) * 1.6, hr + Math.sin(a) * 5.2 + 0.8, hu + rad * 0.89 - a * a * 1.5, opts.shine, hairPid, 4, 1.1, 0);
        }
      }
    }
  }
  function chibiLegs(legRm, bootRm, pidL, pidR, lUp = 0, rUp = 0, tall = 0, waistU = -4) {
    const botL = -14.5 + lUp, botR = -15.5 + rUp;
    // Far leg (-r)
    cyl(-0.8, -3.7, botL + (tall ? 5 : 2), -0.4, -3.7, waistU, 3.3, 3.5, tall ? bootRm : legRm, pidL, 8);
    ell(1.4, -3.7, botL - 1.0, 4.1, 2.9, 2.3, bootRm, pidL, 8);
    // Near leg (+r)
    cyl(0.8, 3.9, botR + (tall ? 5 : 2), 0.5, 3.9, waistU, 3.5, 3.7, tall ? bootRm : legRm, pidR, 8);
    ell(2.6, 3.9, botR - 1.0, 4.5, 3.1, 2.4, bootRm, pidR, 8);
  }
  function chibiRobe(robeRm, shoeRm, pidRobe, pidShoe, waistU = 7, botU = -15, rBot = 10.6, rTop = 6.2, wave = 0) {
    // Peeking shoes
    box(2.2, -3.5, botU - 1.5, 3.8, 2.8, 2.0, shoeRm, pidShoe, 8);
    box(3.2, 3.6, botU - 2.0, 4.0, 3.0, 2.1, shoeRm, pidShoe + 1, 8);
    // Flared skirt / robe with gentle wave sway
    cyl(wave * 0.4, wave * 0.25, botU, 0, 0, waistU, rBot, rTop, robeRm, pidRobe, 8, 1, 1);
  }
  function chibiArms(armRm, handRm, pidL, pidR, shU = 5.5, lPose = null, rPose = null) {
    const lp = lPose || [2.2, -9.2, -4.5]; // far (-r)
    const rp = rPose || [2.6, 9.6, -5.0];  // near (+r)
    cap(0, -7.2, shU, lp[0], lp[1], lp[2], 2.7, 2.2, armRm, pidL, 8);
    ell(lp[0] + 0.5, lp[1], lp[2] - 0.5, 2.4, 2.3, 2.2, handRm, pidL, 0);
    cap(0, 7.4, shU, rp[0], rp[1], rp[2], 2.9, 2.3, armRm, pidR, 8);
    ell(rp[0] + 0.5, rp[1], rp[2] - 0.5, 2.5, 2.4, 2.3, handRm, pidR, 0);
  }
  function roundGlasses(hf, hr, hu, rF, frameC, shineC, pid, yOff = 0, shiftU = 0) {
    for (const rp of [3.5 + yOff, -3.1 + yOff]) {
      const p = proj(hf + rF * 0.88, hr + rp, hu - 1.2 + shiftU);
      const gx = Math.round(p[0]), gy = Math.round(p[1]), gz = p[2] + 2.4;
      const pts = [[-2,-2],[-1,-2],[0,-2],[1,-2],[-2,-1],[1,-1],[-2,0],[1,0],[-2,1],[1,1],[-2,2],[-1,2],[0,2],[1,2]];
      for (const [dx, dy] of pts) {
        const px = gx + dx, py = gy + dy;
        if (px > 0 && px < _S - 1 && py > 0 && py < _S - 1) {
          const i = py * _S + px; cBuf[i] = frameC; zBuf[i] = Math.max(zBuf[i], gz); pBuf[i] = pid; fBuf[i] = 4;
        }
      }
      if (shineC) {
        const px = gx - 1, py = gy - 1;
        if (px > 0 && px < _S - 1 && py > 0 && py < _S - 1) {
          const i = py * _S + px; cBuf[i] = shineC; zBuf[i] = Math.max(zBuf[i], gz); fBuf[i] = 4;
        }
      }
    }
    const bp = proj(hf + rF * 0.90, hr + 0.2 + yOff, hu - 0.8 + shiftU);
    const bx = Math.round(bp[0]), by = Math.round(bp[1]), bz = bp[2] + 2.4;
    if (bx > 1 && bx < _S - 2 && by > 0 && by < _S - 1) {
      const i = by * _S + bx; cBuf[i] = frameC; zBuf[i] = Math.max(zBuf[i], bz); fBuf[i] = 4;
    }
  }
  function peakedCap(hf, hr, hu, rad, crownRm, visorRm, badgeC, bandC, pid) {
    // Broad tilted crown visible from top-down iso!
    cyl(hf - 0.6, hr, hu + rad * 0.45, hf - 1.0, hr, hu + rad * 0.98, rad * 1.06, rad * 1.24, crownRm, pid, 8);
    if (bandC) cyl(hf - 0.5, hr, hu + rad * 0.36, hf - 0.6, hr, hu + rad * 0.54, rad * 1.09, rad * 1.09, bandC, pid, 0);
    // Crisp dark visor brim pointing front-right (+f)
    plate([
      [hf + rad * 0.2, hr - rad * 0.92, hu + rad * 0.36],
      [hf + rad * 0.2, hr + rad * 0.92, hu + rad * 0.36],
      [hf + rad * 1.38, hr + rad * 0.68, hu + rad * 0.16],
      [hf + rad * 1.44, hr, hu + rad * 0.12],
      [hf + rad * 1.38, hr - rad * 0.68, hu + rad * 0.16]
    ], 0.95, visorRm, pid + 1, 8);
    if (badgeC) dot3(hf + rad * 1.12, hr, hu + rad * 0.72, badgeC, pid, 4, 1.4, 1);
  }

  return function(frame = 0) {
    const t = ((frame % _N) + _N) % _N;
    const ph = t * Math.PI * 2 / _N;
    clearBuf();

    const bob = Math.sin(ph) * 2.0;
    const blink = t >= 22 && t <= 24;

    // 1. Long white & blue ceremonial robe with gold hem & front blue stole!
    chibiRobe((nl, hf, hit, ang) => {
      if (hf < 0.13) return nl > 0.2 ? Y : G;
      if (hf < 0.28) return nl > 0.2 ? u : U;
      if (hf > 0.50 && hf < 0.58) return Y;
      if (Math.abs(ang - 1.57) < 0.34 && hf > 0.12) return nl > 0.25 ? u : U;
      return nl > 0.5 ? W : nl > 0.15 ? A : B;
    }, [d, U], 11, 13, 7.2, -15.5, 10.6, 6.2, Math.sin(ph) * 1.4);

    // 2. Outstretched front-right arm summoning floating white light orb!
    chibiArms([B, A, W], [f, F], 15, 16, 4.8, [12.5, -5.5, 3.0], [1.5, 9.6, -4.5]);
    ell(10.0, -4.8, 3.3, 3.0, 3.0, 3.0, [U, u], 15, 0); // blue cuff

    // 3. Floating glowing white-blue light orb above outstretched hand!
    const ou = 13.0 + bob;
    ell(14.0, -6.5, ou, 4.6, 4.6, 4.6, (nl, hf, hr, hu) => nl > 0.45 ? W : nl > 0.08 ? L : u, 25, 8);
    if (t % 12 < 6) spark3(14.0, -6.5, ou, 4, W, L);
    else spark3(15.5, -7.5, ou + 2.5, 2, W, L);

    // 4. Serene chibi head + plum hair + gold forehead circlet!
    chibiHead(0.5, 0, 15.8, 10.6, [f, F], [H, h], 10, 12, blink, U, u, P, 1, 0, 0, { shine: L, longSide: true, backHair: true, backWave: Math.sin(ph) * 1.2, backLen: 15 });
    cyl(0.4, 0, 20.6, 0.4, 0, 22.0, 10.9, 10.9, [G, Y], 12, 0);
    dot3(11.0, 0.4, 21.4, u, 12, 4, 1.3, 1);
    dot3(11.1, 0.4, 21.8, W, 12, 4, 1.5, 0);
  
    return finish();
  };
})();
return summoner_iso;
},
function(){
const necromancer_iso = (() => {
  // ネクロマンサー　12fps・48コマ
  const _S = 80, _N = 48, _NN = _S * _S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = new Uint32Array(img.data.buffer);
  const _PAL = new Uint32Array([0x0,0xff1f0c14,0xfffdfeff,0xff331822,0xff57283a,0xff8f4262,0xffe0689d,0xffdae4e8,0xff9caab0,0xffebd4c9,0xffc29e8d,0xff9ef542,0xffdaffb8]);
  const K=1,W=2,B=3,D=4,M=5,U=6,A=7,a=8,F=9,f=10,C=11,c=12;
  const zBuf = new Float32Array(_NN);
  const cBuf = new Uint8Array(_NN);
  const pBuf = new Uint8Array(_NN);
  const fBuf = new Uint8Array(_NN);
  const oBuf = new Uint8Array(_NN);
  const _INF = -1e9;
  const _GLOW = 0;
  const _CZ = 2.6;

  let _cx = 40, _cy = 45, _sc = 1.22;
  let Xf, Xr, Xu, Yf, Yr, Yu, Zf, Zr, Zu;
  // Light from upper-left-front in screen space (x right, y up, z toward camera)
  const _Llen = Math.hypot(-0.52, 0.62, 0.59);
  const Lx = -0.52 / _Llen, Ly = 0.62 / _Llen, Lz = 0.59 / _Llen;

  function setCam(yawD, pitchD, sc, ox, oy) {
    const ya = yawD * Math.PI / 180, pi = pitchD * Math.PI / 180;
    const sy = Math.sin(ya), cy = Math.cos(ya), sp = Math.sin(pi), cp = Math.cos(pi);
    Xf = sy; Xr = -cy; Xu = 0;
    Yf = -cy * sp; Yr = -sy * sp; Yu = cp;
    Zf = cy * cp; Zr = sy * cp; Zu = sp;
    if (sc !== undefined) _sc = sc;
    if (ox !== undefined) _cx = ox;
    if (oy !== undefined) _cy = oy;
  }
  setCam(35, 27, 1.22, 40, 45);

  function proj(f, r, u) {
    return [_cx + (f * Xf + r * Xr + u * Xu) * _sc, _cy - (f * Yf + r * Yr + u * Yu) * _sc, f * Zf + r * Zr + u * Zu];
  }
  function shade4(nl, d, m, l, h) {
    return nl > 0.78 ? h : nl > 0.40 ? l : nl > 0.06 ? m : d;
  }
  function shade3(nl, d, m, l) {
    return nl > 0.52 ? l : nl > 0.12 ? m : d;
  }
  function pick(rm, nl, a, b, c, d) {
    if (typeof rm === "function") return rm(nl, a, b, c, d);
    if (typeof rm === "number") return rm;
    const n = rm.length;
    if (n === 1) return rm[0];
    if (n === 2) return nl > 0.32 ? rm[1] : rm[0];
    if (n === 3) return nl > 0.52 ? rm[2] : nl > 0.12 ? rm[1] : rm[0];
    return nl > 0.78 ? rm[3] : nl > 0.40 ? rm[2] : nl > 0.06 ? rm[1] : rm[0];
  }
  function putZ(i, z, col, pid, fl) {
    if (!col || z <= zBuf[i]) return;
    zBuf[i] = z; cBuf[i] = col; pBuf[i] = pid; fBuf[i] = fl;
  }
  function putPix(sx, sy, z, col, pid, fl) {
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 1 || iy < 1 || ix >= _S - 1 || iy >= _S - 1) return;
    putZ(iy * _S + ix, z, col, pid, fl);
  }
  function makeRot(ry, rp, rr) {
    const cy = Math.cos(ry || 0), sy = Math.sin(ry || 0);
    const cp = Math.cos(rp || 0), sp = Math.sin(rp || 0);
    const cr = Math.cos(rr || 0), sr = Math.sin(rr || 0);
    // R = Rz(ry) * Ry(rp) * Rx(rr)
    return [
      cy * cp, cy * sp * sr - sy * cr, cy * sp * cr + sy * sr,
      sy * cp, sy * sp * sr + cy * cr, sy * sp * cr - cy * sr,
      -sp, cp * sr, cp * cr
    ];
  }
  function ell(cf, cr, cu, rf, rr, ru, rm, pid, fl = 0, ry = 0, rp = 0, rl = 0) {
    const hasR = ry || rp || rl;
    let m0 = 1, m1 = 0, m2 = 0, m3 = 0, m4 = 1, m5 = 0, m6 = 0, m7 = 0, m8 = 1;
    if (hasR) { const M = makeRot(ry, rp, rl); m0 = M[0]; m1 = M[1]; m2 = M[2]; m3 = M[3]; m4 = M[4]; m5 = M[5]; m6 = M[6]; m7 = M[7]; m8 = M[8]; }
    const cx0 = _cx + (cf * Xf + cr * Xr + cu * Xu) * _sc;
    const cy0 = _cy - (cf * Yf + cr * Yr + cu * Yu) * _sc;
    const cz0 = cf * Zf + cr * Zr + cu * Zu;
    const Rmax = Math.max(rf, rr, ru) * _sc + 1.5;
    const x0 = Math.max(1, Math.floor(cx0 - Rmax)), x1 = Math.min(_S - 2, Math.ceil(cx0 + Rmax));
    const y0 = Math.max(1, Math.floor(cy0 - Rmax)), y1 = Math.min(_S - 2, Math.ceil(cy0 + Rmax));
    const irf = 1 / rf, irr = 1 / rr, iru = 1 / ru;
    // Ray dir in local coords
    const df = Zf, dr = Zr, du = Zu;
    const ldf = (m0 * df + m3 * dr + m6 * du) * irf;
    const ldr = (m1 * df + m4 * dr + m7 * du) * irr;
    const ldu = (m2 * df + m5 * dr + m8 * du) * iru;
    const aq = ldf * ldf + ldr * ldr + ldu * ldu;
    const isc = 1 / _sc;
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf;
        const qr = sxv * Xr + syv * Yr;
        const qu = sxv * Xu + syv * Yu;
        const lqf = (m0 * qf + m3 * qr + m6 * qu) * irf;
        const lqr = (m1 * qf + m4 * qr + m7 * qu) * irr;
        const lqu = (m2 * qf + m5 * qr + m8 * qu) * iru;
        const bq = lqf * ldf + lqr * ldr + lqu * ldu;
        const cq = lqf * lqf + lqr * lqr + lqu * lqu - 1;
        const disc = bq * bq - aq * cq;
        if (disc < 0) continue;
        const t = (-bq + Math.sqrt(disc)) / aq;
        const z = cz0 + t;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const hf = lqf + ldf * t, hr = lqr + ldr * t, hu = lqu + ldu * t;
        const nlf = hf * irf, nlr = hr * irr, nlu = hu * iru;
        const wf = m0 * nlf + m1 * nlr + m2 * nlu;
        const wr = m3 * nlf + m4 * nlr + m5 * nlu;
        const wu = m6 * nlf + m7 * nlr + m8 * nlu;
        const invN = 1 / Math.hypot(wf, wr, wu);
        const nx = (wf * Xf + wr * Xr + wu * Xu) * invN;
        const ny = (wf * Yf + wr * Yr + wu * Yu) * invN;
        const nz = (wf * Zf + wr * Zr + wu * Zu) * invN;
        const nl = nx * Lx + ny * Ly + nz * Lz;
        const col = pick(rm, nl, hf, hr, hu, z);
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  function box(cf, cr, cu, hf, hr, hu, rm, pid, fl = 0, ry = 0, rp = 0, rl = 0) {
    const M = makeRot(ry, rp, rl);
    const m0 = M[0], m1 = M[1], m2 = M[2], m3 = M[3], m4 = M[4], m5 = M[5], m6 = M[6], m7 = M[7], m8 = M[8];
    const cx0 = _cx + (cf * Xf + cr * Xr + cu * Xu) * _sc;
    const cy0 = _cy - (cf * Yf + cr * Yr + cu * Yu) * _sc;
    const cz0 = cf * Zf + cr * Zr + cu * Zu;
    const Rmax = Math.hypot(hf, hr, hu) * _sc + 1.5;
    const x0 = Math.max(1, Math.floor(cx0 - Rmax)), x1 = Math.min(_S - 2, Math.ceil(cx0 + Rmax));
    const y0 = Math.max(1, Math.floor(cy0 - Rmax)), y1 = Math.min(_S - 2, Math.ceil(cy0 + Rmax));
    const df = Zf, dr = Zr, du = Zu;
    const ldf = m0 * df + m3 * dr + m6 * du;
    const ldr = m1 * df + m4 * dr + m7 * du;
    const ldu = m2 * df + m5 * dr + m8 * du;
    const isc = 1 / _sc;
    const he = [hf, hr, hu], ld = [ldf, ldr, ldu];
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf, qr = sxv * Xr + syv * Yr, qu = sxv * Xu + syv * Yu;
        const lq = [m0 * qf + m3 * qr + m6 * qu, m1 * qf + m4 * qr + m7 * qu, m2 * qf + m5 * qr + m8 * qu];
        let tMin = -1e9, tMax = 1e9, hitAx = 0, hitSg = 1;
        for (let k = 0; k < 3; k++) {
          const d = ld[k], q = lq[k], h = he[k];
          if (Math.abs(d) < 1e-6) {
            if (q < -h || q > h) { tMin = 1e9; break; }
          } else {
            let t1 = (-h - q) / d, t2 = (h - q) / d, sg = -1;
            if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; sg = 1; }
            if (t1 > tMin) { tMin = t1; hitAx = k; hitSg = sg; }
            if (t2 < tMax) tMax = t2;
            if (tMin > tMax) break;
          }
        }
        if (tMin > tMax) continue;
        // Front face is tMax (ray runs along +camZ toward viewer!)
        // Wait: tMin is far exit, tMax is near hit! Re-find near face:
        const z = cz0 + tMax;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const pf = lq[0] + ld[0] * tMax, pr = lq[1] + ld[1] * tMax, pu = lq[2] + ld[2] * tMax;
        let ax = 0, sg = 1, best = 1e9;
        const df0 = Math.abs(Math.abs(pf) - hf), dr0 = Math.abs(Math.abs(pr) - hr), du0 = Math.abs(Math.abs(pu) - hu);
        if (df0 <= dr0 && df0 <= du0) { ax = 0; sg = pf >= 0 ? 1 : -1; best = df0; }
        else if (dr0 <= du0) { ax = 1; sg = pr >= 0 ? 1 : -1; best = dr0; }
        else { ax = 2; sg = pu >= 0 ? 1 : -1; best = du0; }
        const nlf = ax === 0 ? sg : 0, nlr = ax === 1 ? sg : 0, nlu = ax === 2 ? sg : 0;
        const wf = m0 * nlf + m1 * nlr + m2 * nlu;
        const wr = m3 * nlf + m4 * nlr + m5 * nlu;
        const wu = m6 * nlf + m7 * nlr + m8 * nlu;
        const nl = (wf * Xf + wr * Xr + wu * Xu) * Lx + (wf * Yf + wr * Yr + wu * Yu) * Ly + (wf * Zf + wr * Zr + wu * Zu) * Lz;
        const fid = ax === 0 ? sg : ax === 1 ? 2 * sg : 3 * sg;
        const col = pick(rm, nl, fid, pf / Math.max(0.01, hf), pr / Math.max(0.01, hr), pu / Math.max(0.01, hu));
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  // Exact ray-frustum (tapered cylinder/cone) from A to B with radii r1, r2
  function cyl(f1, r1, u1, f2, r2, u2, rad1, rad2, rm, pid, fl = 0, cap1 = 1, cap2 = 1) {
    const af = f2 - f1, ar = r2 - r1, au = u2 - u1;
    const len = Math.hypot(af, ar, au);
    if (len < 1e-4) { ell(f1, r1, u1, rad1, rad1, rad1, rm, pid, fl); return; }
    const tf = af / len, tr = ar / len, tu = au / len;
    // Build orthonormal tangent frame (ef,er,eu) & (bf,br,bu)
    let uf = 0, ur = 0, uu = 1;
    if (Math.abs(tu) > 0.9) { uf = 1; ur = 0; uu = 0; }
    let ef = ur * tu - uu * tr, er = uu * tf - uf * tu, eu = uf * tr - ur * tf;
    const el = Math.hypot(ef, er, eu); ef /= el; er /= el; eu /= el;
    const bf = tr * eu - tu * er, br = tu * ef - tf * eu, bu = tf * er - tr * ef;
    const p1 = proj(f1, r1, u1), p2 = proj(f2, r2, u2);
    const pad = Math.max(rad1, rad2) * _sc + 2;
    const x0 = Math.max(1, Math.floor(Math.min(p1[0], p2[0]) - pad)), x1 = Math.min(_S - 2, Math.ceil(Math.max(p1[0], p2[0]) + pad));
    const y0 = Math.max(1, Math.floor(Math.min(p1[1], p2[1]) - pad)), y1 = Math.min(_S - 2, Math.ceil(Math.max(p1[1], p2[1]) + pad));
    const cf = (f1 + f2) * 0.5, cr = (r1 + r2) * 0.5, cu = (u1 + u2) * 0.5;
    const cx0 = _cx + (cf * Xf + cr * Xr + cu * Xu) * _sc;
    const cy0 = _cy - (cf * Yf + cr * Yr + cu * Yu) * _sc;
    const cz0 = cf * Zf + cr * Zr + cu * Zu;
    const hlen = len * 0.5, drad = (rad2 - rad1) / len, rmid = (rad1 + rad2) * 0.5;
    const isc = 1 / _sc;
    const dt = Zf * tf + Zr * tr + Zu * tu;
    const de = Zf * ef + Zr * er + Zu * eu;
    const db = Zf * bf + Zr * br + Zu * bu;
    const aq = de * de + db * db - drad * drad * dt * dt;
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf, qr = sxv * Xr + syv * Yr, qu = sxv * Xu + syv * Yu;
        const qt = qf * tf + qr * tr + qu * tu;
        const qe = qf * ef + qr * er + qu * eu;
        const qb = qf * bf + qr * br + qu * bu;
        let bestT = -1e9, hit = 0, nhf = 0, nhr = 0, nhu = 0, huFrac = 0, ang = 0;
        // Side cone/cylinder hit (largest valid t = closest to viewer)
        const r0q = rmid + drad * qt;
        const bq = qe * de + qb * db - r0q * drad * dt;
        const cq = qe * qe + qb * qb - r0q * r0q;
        if (Math.abs(aq) > 1e-6) {
          const disc = bq * bq - aq * cq;
          if (disc >= 0) {
            const sd = Math.sqrt(disc);
            for (let k = 0; k < 2; k++) {
              const tt = (-bq + (k === 0 ? sd : -sd)) / aq;
              const s = qt + dt * tt;
              if (s >= -hlen && s <= hlen && tt > bestT) {
                bestT = tt; hit = 1;
                const pe = qe + de * tt, pb = qb + db * tt;
                const pl = Math.hypot(pe, pb) || 1;
                const ne = pe / pl, nb = pb / pl, nt = -drad;
                const nl0 = Math.hypot(1, drad);
                nhf = (ne * ef + nb * bf + nt * tf) / nl0;
                nhr = (ne * er + nb * br + nt * tr) / nl0;
                nhu = (ne * eu + nb * bu + nt * tu) / nl0;
                huFrac = (s + hlen) / len;
                ang = Math.atan2(pb, pe);
                break;
              }
            }
          }
        }
        // End caps
        if (Math.abs(dt) > 1e-6) {
          if (cap1) {
            const tc = (-hlen - qt) / dt;
            if (tc > bestT) {
              const pe = qe + de * tc, pb = qb + db * tc;
              if (pe * pe + pb * pb <= rad1 * rad1) {
                bestT = tc; hit = 2; nhf = -tf; nhr = -tr; nhu = -tu; huFrac = 0; ang = Math.atan2(pb, pe);
              }
            }
          }
          if (cap2) {
            const tc = (hlen - qt) / dt;
            if (tc > bestT) {
              const pe = qe + de * tc, pb = qb + db * tc;
              if (pe * pe + pb * pb <= rad2 * rad2) {
                bestT = tc; hit = 3; nhf = tf; nhr = tr; nhu = tu; huFrac = 1; ang = Math.atan2(pb, pe);
              }
            }
          }
        }
        if (!hit) continue;
        const z = cz0 + bestT;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const nl = (nhf * Xf + nhr * Xr + nhu * Xu) * Lx + (nhf * Yf + nhr * Yr + nhu * Yu) * Ly + (nhf * Zf + nhr * Zr + nhu * Zu) * Lz;
        const col = pick(rm, nl, huFrac, hit, ang, z);
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  function cap(f1, r1, u1, f2, r2, u2, rad1, rad2, rm, pid, fl = 0) {
    cyl(f1, r1, u1, f2, r2, u2, rad1, rad2, rm, pid, fl, 0, 0);
    ell(f1, r1, u1, rad1, rad1, rad1, rm, pid, fl);
    if (f1 !== f2 || r1 !== r2 || u1 !== u2 || rad1 !== rad2) {
      ell(f2, r2, u2, rad2, rad2, rad2, rm, pid, fl);
    }
  }
  function tube(pts, rA, rB, rm, pid, fl = 0) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[i + 1];
      const r1 = rA + (rB - rA) * (i / n);
      const r2 = rA + (rB - rA) * ((i + 1) / n);
      cap(a[0], a[1], a[2], b[0], b[1], b[2], r1, r2, rm, pid, fl);
    }
  }
  // 3D thick polygon slab (wings, capes, scarves, horns, bangs, collars, ears)
  function plate(pts, halfT, rm, pid, fl = 0) {
    const n = pts.length;
    if (n < 3) return;
    const p0 = pts[0], p1 = pts[1], p2 = pts[2];
    let ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
    let ax = p2[0] - p0[0], ay = p2[1] - p0[1], az = p2[2] - p0[2];
    let nf = uy * az - uz * ay, nr = uz * ax - ux * az, nu = ux * ay - uy * ax;
    const nl0 = Math.hypot(nf, nr, nu) || 1; nf /= nl0; nr /= nl0; nu /= nl0;
    // Flip normal to face viewer
    const ndz = nf * Zf + nr * Zr + nu * Zu;
    if (ndz < 0) { nf = -nf; nr = -nr; nu = -nu; }
    const vf = nr * uz - nu * uy, vr = nu * ux - nf * uz, vu = nf * uy - nr * ux;
    // Project 2D bounds + store polygon 2D coords
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    let minU = 1e9, maxU = -1e9, minV = 1e9, maxV = -1e9;
    const pu2 = new Float32Array(n), pv2 = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const sp = proj(p[0], p[1], p[2]);
      if (sp[0] < minX) minX = sp[0]; if (sp[0] > maxX) maxX = sp[0];
      if (sp[1] < minY) minY = sp[1]; if (sp[1] > maxY) maxY = sp[1];
      const dx = p[0] - p0[0], dy = p[1] - p0[1], dz = p[2] - p0[2];
      const u = dx * ux + dy * uy + dz * uz;
      const v = dx * vf + dy * vr + dz * vu;
      pu2[i] = u; pv2[i] = v;
      if (u < minU) minU = u; if (u > maxU) maxU = u;
      if (v < minV) minV = v; if (v > maxV) maxV = v;
    }
    const pad = Math.max(1, halfT * _sc + 1);
    const x0 = Math.max(1, Math.floor(minX - pad)), x1 = Math.min(_S - 2, Math.ceil(maxX + pad));
    const y0 = Math.max(1, Math.floor(minY - pad)), y1 = Math.min(_S - 2, Math.ceil(maxY + pad));
    const cx0 = _cx + (p0[0] * Xf + p0[1] * Xr + p0[2] * Xu) * _sc;
    const cy0 = _cy - (p0[0] * Yf + p0[1] * Yr + p0[2] * Yu) * _sc;
    const cz0 = p0[0] * Zf + p0[1] * Zr + p0[2] * Zu;
    const denom = nf * Zf + nr * Zr + nu * Zu;
    if (Math.abs(denom) < 0.08) return;
    const nlBase = (nf * Xf + nr * Xr + nu * Xu) * Lx + (nf * Yf + nr * Yr + nu * Yu) * Ly + denom * Lz;
    const isc = 1 / _sc;
    const wu = Math.max(1, maxU - minU), wv = Math.max(1, maxV - minV);
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf, qr = sxv * Xr + syv * Yr, qu = sxv * Xu + syv * Yu;
        const t = (halfT - (qf * nf + qr * nr + qu * nu)) / denom;
        const z = cz0 + t;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const hf = qf + Zf * t, hr = qr + Zr * t, hu = qu + Zu * t;
        const u = hf * ux + hr * uy + hu * uz;
        const v = hf * vf + hr * vr + hu * vu;
        let inside = false;
        for (let a = 0, b = n - 1; a < n; b = a++) {
          const va = pv2[a], vb = pv2[b];
          if ((va > v) !== (vb > v) && u < (pu2[b] - pu2[a]) * (v - va) / (vb - va) + pu2[a]) inside = !inside;
        }
        if (!inside) continue;
        const col = pick(rm, nlBase, (u - minU) / wu, (v - minV) / wv, hf, hu);
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  function ring(cf, cr, cu, R, rTube, af, ar, au, rm, pid, fl = 0, steps = 28, skipFn = null, wobFn = null) {
    const al = Math.hypot(af, ar, au) || 1;
    const nf = af / al, nr = ar / al, nu = au / al;
    let tf = 0, tr = 0, tu = 1;
    if (Math.abs(nu) > 0.9) { tf = 1; tr = 0; tu = 0; }
    let ef = tr * nu - tu * nr, er = tu * nf - tf * nu, eu = tf * nr - tr * nf;
    const el = Math.hypot(ef, er, eu); ef /= el; er /= el; eu /= el;
    const bf = nr * eu - nu * er, br = nu * ef - nf * eu, bu = nf * er - nr * ef;
    for (let i = 0; i < steps; i++) {
      if (skipFn && skipFn(i, steps)) continue;
      const a = i * Math.PI * 2 / steps;
      const j = wobFn ? wobFn(a, i) : 0;
      const rr = R + j;
      const ca = Math.cos(a) * rr, sa = Math.sin(a) * rr;
      ell(cf + ef * ca + bf * sa, cr + er * ca + br * sa, cu + eu * ca + bu * sa, rTube, rTube, rTube, rm, pid, fl);
    }
  }
  // Projected pixel stamp on an existing part (or free-floating sparkle)
  function dot3(f, r, u, col, pid = 0, fl = 4, zBias = 0.6, rad = 0) {
    const p = proj(f, r, u);
    const ix = Math.round(p[0]), iy = Math.round(p[1]), zz = p[2] + zBias;
    for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) {
      if (rad > 0 && dx * dx + dy * dy > rad * rad + 0.35) continue;
      const px = ix + dx, py = iy + dy;
      if (px < 1 || py < 1 || px >= _S - 1 || py >= _S - 1) continue;
      const i = py * _S + px;
      if (zz > zBuf[i]) { zBuf[i] = zz; cBuf[i] = col; if (pid) pBuf[i] = pid; fBuf[i] = fl; }
    }
  }
  function spark3(f, r, u, rad, c1, c2, pid = 250) {
    const p = proj(f, r, u);
    const ix = Math.round(p[0]), iy = Math.round(p[1]), zz = p[2] + 2.5;
    for (let d = -rad; d <= rad; d++) {
      const col = Math.abs(d) <= 1 ? c1 : c2;
      if (ix + d >= 1 && ix + d < _S - 1 && iy >= 1 && iy < _S - 1) {
        const i = iy * _S + ix + d; if (zz > zBuf[i]) { zBuf[i] = zz; cBuf[i] = col; pBuf[i] = pid; fBuf[i] = 18; }
      }
      if (ix >= 1 && ix < _S - 1 && iy + d >= 1 && iy + d < _S - 1) {
        const i = (iy + d) * _S + ix; if (zz > zBuf[i]) { zBuf[i] = zz; cBuf[i] = col; pBuf[i] = pid; fBuf[i] = 18; }
      }
    }
  }
  // Crisp quarter-view chibi face stamped strictly onto visible pixels of headPid!
  function face3(hf, hr, hu, rF, blink, iris, irisHi, whiteC, blushC, mouth = 1, angry = 0, happy = 0, headPid = 10, yawOff = 0) {
    const paintIfHead = (px, py, ez, col, force = 0) => {
      if (px < 1 || px >= _S - 1 || py < 1 || py >= _S - 1) return;
      const i = py * _S + px;
      if (pBuf[i] === headPid || (force && ez > zBuf[i] - 0.8)) {
        cBuf[i] = col; zBuf[i] = Math.max(zBuf[i], ez); fBuf[i] = 4;
      }
    };
    const eyeAt = (rPos, isFar) => {
      // Shift eye anchor slightly inward on skull surface so eyes sit centered on visible face!
      const p = proj(hf + rF * 0.86, hr + rPos, hu);
      const ex = Math.round(p[0]), ey = Math.round(p[1]), ez = p[2] + 1.8;
      const ew = isFar ? 2 : 3;
      if (blink) {
        for (let dx = -1; dx < ew; dx++) paintIfHead(ex + dx, ey + 1, ez, K);
        return;
      }
      if (happy) {
        const pts = isFar ? [[-1, 1], [0, 0], [1, 1]] : [[-1, 1], [0, 0], [1, 0], [2, 1]];
        for (const [dx, dy] of pts) paintIfHead(ex + dx, ey + dy, ez, K);
        return;
      }
      for (let dy = -2; dy <= 1; dy++) {
        for (let dx = 0; dx < ew; dx++) {
          let c = K;
          if (dy === 1) c = (dx === 1 || (ew === 2 && dx === 0)) ? irisHi : iris;
          if (dy === 0) c = dx === 0 ? whiteC : iris;
          if (dy === -1 && dx === 0 && !isFar) c = whiteC;
          paintIfHead(ex + dx - 1, ey + dy, ez, c);
        }
      }
      if (angry) {
        const sgn = isFar ? -1 : 1;
        for (let k = 0; k <= ew; k++) {
          paintIfHead(ex - 1 + k, ey - 3 + (sgn > 0 ? Math.floor(k / 2) : Math.floor((ew - k) / 2)), ez, K);
        }
      }
    };
    eyeAt(3.6 + yawOff, 0);
    eyeAt(-3.1 + yawOff, 1);
    if (blushC) {
      for (const rp of [5.8 + yawOff, -4.8 + yawOff]) {
        const bp = proj(hf + rF * 0.80, hr + rp, hu - 2.6);
        const bx = Math.round(bp[0]), by = Math.round(bp[1]), bz = bp[2] + 1.5;
        paintIfHead(bx, by, bz, blushC);
        paintIfHead(bx + 1, by, bz, blushC);
      }
    }
    if (mouth) {
      const mp = proj(hf + rF * 0.90, hr + yawOff + 0.1, hu - 3.6);
      const mx = Math.round(mp[0]), my = Math.round(mp[1]), mz = mp[2] + 1.6;
      if (mouth === 1) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my, mz, K); paintIfHead(mx + 1, my - 1, mz, K);
      } else if (mouth === 2) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my, mz, K); paintIfHead(mx + 1, my, mz, K);
        paintIfHead(mx, my + 1, mz, blushC || K);
      } else if (mouth === 3) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my, mz, K);
      } else if (mouth === 4) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my - 1, mz, K);
      }
    }
  }
  // Curved scalloped bat / dragon wing extruded from rib segments (zero edge-on flatness!)
  function batWing(rf, rr, ru, side, span, hgt, flap, boneRm, webRm, pid) {
    // side = +1 (near/+r), -1 (far/-r). Spreads back-left (-f, side*+r) so silhouette reads big!
    const s = side;
    const fDir = s > 0 ? -0.62 : 0.18, rDir = s > 0 ? 0.78 : -0.98;
    const elbowF = rf + fDir * span * 0.42, elbowR = rr + rDir * span * 0.45, elbowU = ru + hgt * 0.68 + flap * 0.65;
    const tipF = rf + fDir * span, tipR = rr + rDir * span, tipU = ru + hgt * 0.85 + flap;
    const rib1F = rf + fDir * span * 0.82, rib1R = rr + rDir * span * 0.82, rib1U = ru + hgt * 0.14 + flap * 0.35;
    const rib2F = rf + fDir * span * 0.56, rib2R = rr + rDir * span * 0.58, rib2U = ru - hgt * 0.12 + flap * 0.1;
    const rib3F = rf + fDir * span * 0.28, rib3R = rr + rDir * span * 0.32, rib3U = ru - hgt * 0.26;
    const baseF = rf + fDir * 2.5, baseR = rr + rDir * 2.5, baseU = ru - hgt * 0.16;
    // Draw scalloped membrane in 3 triangular fan panels via curved quadratic dips!
    const panel = (af, ar, au, bf, br, bu, cf, cr, cu, dip) => {
      const steps = 10;
      for (let i = 0; i < steps; i++) {
        const u0 = i / steps, u1 = (i + 1) / steps;
        const arc = (t) => -Math.sin(t * Math.PI) * dip;
        const mf0 = bf + (cf - bf) * u0, mr0 = br + (cr - br) * u0, mu0 = bu + (cu - bu) * u0 - arc(u0);
        const mf1 = bf + (cf - bf) * u1, mr1 = br + (cr - br) * u1, mu1 = bu + (cu - bu) * u1 - arc(u1);
        plate([[af, ar, au], [mf0, mr0, mu0], [mf1, mr1, mu1]], 0.72, webRm, pid, 8);
      }
    };
    panel(elbowF, elbowR, elbowU, tipF, tipR, tipU, rib1F, rib1R, rib1U, hgt * 0.22);
    panel(elbowF, elbowR, elbowU, rib1F, rib1R, rib1U, rib2F, rib2R, rib2U, hgt * 0.20);
    panel(elbowF, elbowR, elbowU, rib2F, rib2R, rib2U, rib3F, rib3R, rib3U, hgt * 0.16);
    panel(elbowF, elbowR, elbowU, rib3F, rib3R, rib3U, baseF, baseR, baseU, hgt * 0.12);
    // Bone arm + fingers
    cap(rf, rr, ru, elbowF, elbowR, elbowU, 1.45, 1.15, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, tipF, tipR, tipU, 1.1, 0.7, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, rib1F, rib1R, rib1U, 0.85, 0.55, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, rib2F, rib2R, rib2U, 0.75, 0.5, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, rib3F, rib3R, rib3U, 0.7, 0.45, boneRm, pid, 0);
  }
  // Layered feathered angel / fallen-angel wing!
  function featherWing(rf, rr, ru, side, span, hgt, flap, rm, pid) {
    const s = side, fDir = s > 0 ? -0.60 : 0.18, rDir = s > 0 ? 0.80 : -0.98;
    const elbowF = rf + fDir * span * 0.46, elbowR = rr + rDir * span * 0.48, elbowU = ru + hgt * 0.56 + flap * 0.6;
    const tipF = rf + fDir * span, tipR = rr + rDir * span, tipU = ru + hgt * 0.62 + flap;
    cap(rf, rr, ru, elbowF, elbowR, elbowU, 2.2, 1.9, rm, pid, 0);
    cap(elbowF, elbowR, elbowU, tipF, tipR, tipU, 1.8, 1.0, rm, pid, 0);
    for (let k = 0; k < 5; k++) {
      const f = k / 4;
      const sx = rf + (tipF - rf) * (0.28 + f * 0.68);
      const sr = rr + (tipR - rr) * (0.28 + f * 0.68);
      const su = ru + hgt * (0.25 + Math.sin(f * Math.PI) * 0.35) + flap * (0.3 + f * 0.65);
      const len = hgt * (0.68 - f * 0.22);
      cap(sx, sr, su, sx + fDir * 2.5, sr + rDir * 2.2, su - len, 2.4 - f * 0.5, 1.3, rm, pid, 8);
    }
  }
  // Wide billowing cloth cape/scarf angled broadside to the iso camera!
  function cape3D(rf, rr, ru, wHalf, drop, backLen, wave, rm, pid) {
    const rows = 5;
    const pts = (i, j) => {
      const fy = i / rows, fx = j; // j: -1 far (-r) .. +1 near (+r)
      const wf = Math.sin(wave - fy * 2.4) * fy * 2.0;
      const wide = wHalf * (0.85 + fy * 0.72);
      // Keep cape broadside along (-f*0.35, +r) so both cloth drape AND emblem read big!
      return [rf - backLen * fy * 0.55 + wf * 0.4, rr + fx * wide + fy * 5.2 + wf * 0.4, ru - drop * fy];
    };
    for (let i = 0; i < rows; i++) {
      const a0 = pts(i, -1), a1 = pts(i, 1), b1 = pts(i + 1, 1), b0 = pts(i + 1, -1);
      const v0 = i / rows, v1 = (i + 1) / rows;
      plate([a0, a1, b1, b0], 0.9, (nl, u, v) => pick(rm, nl, u, v0 + v * (v1 - v0), a0[2], v0), pid, 8);
    }
  }
  function clearBuf() {
    zBuf.fill(_INF); cBuf.fill(0); pBuf.fill(0); fBuf.fill(0); oBuf.fill(0); data.fill(0);
  }
  function finish() {
    // 1px outer dark silhouette + crisp internal part creases on the *far* side of edges
    for (let y = 1; y < _S - 1; y++) {
      const row = y * _S;
      for (let x = 1; x < _S - 1; x++) {
        const i = row + x;
        const c = cBuf[i];
        if (!c) {
          const n1 = cBuf[i - 1], n2 = cBuf[i + 1], n3 = cBuf[i - _S], n4 = cBuf[i + _S];
          if (n1 || n2 || n3 || n4) {
            const ni = n1 ? i - 1 : n2 ? i + 1 : n3 ? i - _S : i + _S;
            const nf = fBuf[ni];
            if (!(nf & 16)) oBuf[i] = (nf & 2) && _GLOW ? _GLOW : K;
          }
          continue;
        }
        const f = fBuf[i], z = zBuf[i], pid = pBuf[i];
        if (f & 4) continue;
        // Mark *farther* neighbor with crisp K crease when depth jumps or strong crease flag!
        const thr = (f & 8) ? 0.9 : _CZ;
        const check = (ni) => {
          if (!cBuf[ni] || pBuf[ni] === pid || (fBuf[ni] & 4)) return;
          if (z > zBuf[ni] + thr) oBuf[ni] = K;
        };
        check(i - 1); check(i + 1); check(i - _S); check(i + _S);
      }
    }
    for (let i = 0; i < _NN; i++) {
      const col = oBuf[i] || cBuf[i];
      if (col) data[i] = _PAL[col];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function chibiHead(hf, hr, hu, rad, skinRm, hairRm, headPid, hairPid, blink, iris, irisHi, blush, mouth, angry, happy, opts = {}) {
    if (!opts.noEars) {
      ell(hf - 0.6, hr + rad * 0.96, hu - 1.0, 2.1, 1.7, 2.6, skinRm, headPid, 0);
      ell(hf - 0.6, hr - rad * 0.96, hu - 1.0, 1.9, 1.5, 2.4, skinRm, headPid, 0);
    }
    ell(hf, hr, hu, rad * 0.92, rad * 1.04, rad * 0.88, skinRm, headPid, 8);
    if (!opts.noFace) {
      face3(hf, hr, hu - 1.0, rad * 0.92, blink, iris, irisHi, W, blush, mouth, angry, happy, headPid, opts.yawOff || 0);
    }
    if (!opts.noHair) {
      const hRad = rad * 1.08;
      // Full rounded crown dome (clearly shows top of head in tactics RPG iso view!)
      ell(hf - 1.4, hr, hu + rad * 0.28, hRad * 0.95, hRad * 1.02, rad * 0.72, (nl, lf, lr, lu) => {
        if (lf > 0.16 && lu < 0.22) return 0;
        if (lf > 0.45 && lu < 0.46) return 0;
        return pick(hairRm, nl, lf, lr, lu);
      }, hairPid, 8);
      if (!opts.noBangs) {
        const bU = hu + rad * 0.54;
        const bF = hf + rad * 0.72;
        cap(bF - 1.2, hr + 4.8, bU + 1.1, bF + 0.6, hr + 5.7, bU - 1.6, 2.4, 1.3, hairRm, hairPid, 0);
        cap(bF - 0.6, hr + 1.6, bU + 1.6, bF + 0.8, hr + 1.9, bU - 1.2, 2.6, 1.25, hairRm, hairPid, 0);
        cap(bF - 0.6, hr - 1.8, bU + 1.6, bF + 0.7, hr - 2.0, bU - 1.2, 2.4, 1.2, hairRm, hairPid, 0);
        cap(bF - 1.4, hr - 4.9, bU + 1.1, bF + 0.2, hr - 5.3, bU - 1.2, 2.2, 1.1, hairRm, hairPid, 0);
        // Side locks framing face
        const sl = opts.longSide ? 0.86 : 0.34;
        cap(hf + 0.4, hr + rad * 0.96, hu + 2.4, hf + 1.6, hr + rad * 0.92, hu - rad * sl, 2.5, 1.6, hairRm, hairPid, 0);
        cap(hf + 0.1, hr - rad * 0.92, hu + 2.2, hf + 1.0, hr - rad * 0.92, hu - rad * sl * 0.9, 2.2, 1.4, hairRm, hairPid, 0);
      }
      if (opts.backHair) {
        const bw = opts.backWave || 0;
        const bd = opts.backLen || 14;
        plate([
          [hf - 6.0, hr - rad * 0.85, hu + 2], [hf - 6.0, hr + rad * 0.85, hu + 2],
          [hf - 10.5 + bw, hr + rad * 0.96, hu - bd], [hf - 11.5 + bw * 0.8, hr, hu - bd - 2],
          [hf - 10.5 + bw * 0.6, hr - rad * 0.82, hu - bd]
        ], 2.0, hairRm, hairPid, 8);
      }
      if (opts.shine) {
        for (let a = -0.65; a <= 0.65; a += 0.25) {
          dot3(hf + 0.4 + Math.cos(a) * 1.6, hr + Math.sin(a) * 5.2 + 0.8, hu + rad * 0.89 - a * a * 1.5, opts.shine, hairPid, 4, 1.1, 0);
        }
      }
    }
  }
  function chibiLegs(legRm, bootRm, pidL, pidR, lUp = 0, rUp = 0, tall = 0, waistU = -4) {
    const botL = -14.5 + lUp, botR = -15.5 + rUp;
    // Far leg (-r)
    cyl(-0.8, -3.7, botL + (tall ? 5 : 2), -0.4, -3.7, waistU, 3.3, 3.5, tall ? bootRm : legRm, pidL, 8);
    ell(1.4, -3.7, botL - 1.0, 4.1, 2.9, 2.3, bootRm, pidL, 8);
    // Near leg (+r)
    cyl(0.8, 3.9, botR + (tall ? 5 : 2), 0.5, 3.9, waistU, 3.5, 3.7, tall ? bootRm : legRm, pidR, 8);
    ell(2.6, 3.9, botR - 1.0, 4.5, 3.1, 2.4, bootRm, pidR, 8);
  }
  function chibiRobe(robeRm, shoeRm, pidRobe, pidShoe, waistU = 7, botU = -15, rBot = 10.6, rTop = 6.2, wave = 0) {
    // Peeking shoes
    box(2.2, -3.5, botU - 1.5, 3.8, 2.8, 2.0, shoeRm, pidShoe, 8);
    box(3.2, 3.6, botU - 2.0, 4.0, 3.0, 2.1, shoeRm, pidShoe + 1, 8);
    // Flared skirt / robe with gentle wave sway
    cyl(wave * 0.4, wave * 0.25, botU, 0, 0, waistU, rBot, rTop, robeRm, pidRobe, 8, 1, 1);
  }
  function chibiArms(armRm, handRm, pidL, pidR, shU = 5.5, lPose = null, rPose = null) {
    const lp = lPose || [2.2, -9.2, -4.5]; // far (-r)
    const rp = rPose || [2.6, 9.6, -5.0];  // near (+r)
    cap(0, -7.2, shU, lp[0], lp[1], lp[2], 2.7, 2.2, armRm, pidL, 8);
    ell(lp[0] + 0.5, lp[1], lp[2] - 0.5, 2.4, 2.3, 2.2, handRm, pidL, 0);
    cap(0, 7.4, shU, rp[0], rp[1], rp[2], 2.9, 2.3, armRm, pidR, 8);
    ell(rp[0] + 0.5, rp[1], rp[2] - 0.5, 2.5, 2.4, 2.3, handRm, pidR, 0);
  }
  function roundGlasses(hf, hr, hu, rF, frameC, shineC, pid, yOff = 0, shiftU = 0) {
    for (const rp of [3.5 + yOff, -3.1 + yOff]) {
      const p = proj(hf + rF * 0.88, hr + rp, hu - 1.2 + shiftU);
      const gx = Math.round(p[0]), gy = Math.round(p[1]), gz = p[2] + 2.4;
      const pts = [[-2,-2],[-1,-2],[0,-2],[1,-2],[-2,-1],[1,-1],[-2,0],[1,0],[-2,1],[1,1],[-2,2],[-1,2],[0,2],[1,2]];
      for (const [dx, dy] of pts) {
        const px = gx + dx, py = gy + dy;
        if (px > 0 && px < _S - 1 && py > 0 && py < _S - 1) {
          const i = py * _S + px; cBuf[i] = frameC; zBuf[i] = Math.max(zBuf[i], gz); pBuf[i] = pid; fBuf[i] = 4;
        }
      }
      if (shineC) {
        const px = gx - 1, py = gy - 1;
        if (px > 0 && px < _S - 1 && py > 0 && py < _S - 1) {
          const i = py * _S + px; cBuf[i] = shineC; zBuf[i] = Math.max(zBuf[i], gz); fBuf[i] = 4;
        }
      }
    }
    const bp = proj(hf + rF * 0.90, hr + 0.2 + yOff, hu - 0.8 + shiftU);
    const bx = Math.round(bp[0]), by = Math.round(bp[1]), bz = bp[2] + 2.4;
    if (bx > 1 && bx < _S - 2 && by > 0 && by < _S - 1) {
      const i = by * _S + bx; cBuf[i] = frameC; zBuf[i] = Math.max(zBuf[i], bz); fBuf[i] = 4;
    }
  }
  function peakedCap(hf, hr, hu, rad, crownRm, visorRm, badgeC, bandC, pid) {
    // Broad tilted crown visible from top-down iso!
    cyl(hf - 0.6, hr, hu + rad * 0.45, hf - 1.0, hr, hu + rad * 0.98, rad * 1.06, rad * 1.24, crownRm, pid, 8);
    if (bandC) cyl(hf - 0.5, hr, hu + rad * 0.36, hf - 0.6, hr, hu + rad * 0.54, rad * 1.09, rad * 1.09, bandC, pid, 0);
    // Crisp dark visor brim pointing front-right (+f)
    plate([
      [hf + rad * 0.2, hr - rad * 0.92, hu + rad * 0.36],
      [hf + rad * 0.2, hr + rad * 0.92, hu + rad * 0.36],
      [hf + rad * 1.38, hr + rad * 0.68, hu + rad * 0.16],
      [hf + rad * 1.44, hr, hu + rad * 0.12],
      [hf + rad * 1.38, hr - rad * 0.68, hu + rad * 0.16]
    ], 0.95, visorRm, pid + 1, 8);
    if (badgeC) dot3(hf + rad * 1.12, hr, hu + rad * 0.72, badgeC, pid, 4, 1.4, 1);
  }

  return function(frame = 0) {
    const t = ((frame % _N) + _N) % _N;
    const ph = t * Math.PI * 2 / _N;
    clearBuf();

    const raise = Math.sin(ph) * 2.4;
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);

    // 1. Long tattered black-purple cloak swaying at hem
    chibiRobe((nl, hf, hit, ang) => {
      if (hf < 0.14) return B;
      return nl > 0.5 ? M : nl > 0.12 ? D : B;
    }, [B, D], 11, 13, 7.2, -15.5, 11.2, 6.4, Math.sin(ph) * 1.8);

    // 2. Bone ornament collar & tiny skull pendant across shoulders!
    for (let k = -2; k <= 2; k++) {
      const a = k * 0.48;
      ell(Math.cos(a) * 6.8, Math.sin(a) * 7.6, 5.2, 2.2, 2.2, 1.8, [a, A], 18, 0);
    }
    ell(7.5, 0.2, 2.8, 2.1, 2.4, 2.4, [a, A], 19, 0);
    dot3(9.6, 1.0, 2.8, K, 19, 4, 1.0, 0); dot3(9.6, -0.6, 2.8, K, 19, 4, 1.0, 0);

    // 3. Raised pale gesturing hand + eerie emerald soul wisp!
    chibiArms([B, D, M], [f, F], 15, 16, 4.4, [11.0, -5.8, 7.5 + raise], [2.2, 9.8, -5.0]);
    if (glow > 0.35) spark3(12.2, -6.4, 14.5 + raise, glow > 0.7 ? 3 : 2, c, C);

    // 4. Deep pointed black-purple hood enclosing pale bluish face + glowing emerald eyes!
    chibiHead(0.5, 0, 15.0, 10.2, [f, F], [B, D, M, U], 10, 12, 0, C, c, 0, 3, 0, 0, { noHair: true, noEars: true });
    ell(-1.8, 0, 15.8, 11.6, 11.8, 11.4, (nl, hf, hr, hu) => {
      if (hf > 0.24 && hu < 0.12 && hu > -0.62 && Math.abs(hr) < 0.62) return 0;
      return pick([B, D, M, U], nl);
    }, 12, 8);
    cap(-6, 0, 20.5, -13.5, 2.5, 22.5, 5.2, 1.0, [B, D, M], 12, 0);
    // Glowing emerald eyes
    for (const rp of [3.2, -2.8]) {
      dot3(9.8, rp, 13.8, K, 10, 4, 1.7, 1);
      dot3(10.0, rp, 13.8, glow > 0.5 ? c : C, 10, 4, 1.9, 1);
      dot3(10.2, rp + 0.3, 14.1, W, 10, 4, 2.1, 0);
    }
  
    return finish();
  };
})();
return necromancer_iso;
},
function(){
const dancer_iso = (() => {
  // 踊り子　12fps・48コマ
  const _S = 80, _N = 48, _NN = _S * _S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = new Uint32Array(img.data.buffer);
  const _PAL = new Uint32Array([0x0,0xff281725,0xfffdfeff,0xff2d1599,0xff422ce6,0xff7870ff,0xff1e98d9,0xff54d3ff,0xffa8f4ff,0xffaab220,0xffe6f075,0xff361b2b,0xff693452,0xff9fc5f7,0xff638ecf,0xff808aff]);
  const K=1,W=2,R=3,E=4,C=5,G=6,Y=7,y=8,T=9,q=10,H=11,h=12,F=13,f=14,P=15;
  const zBuf = new Float32Array(_NN);
  const cBuf = new Uint8Array(_NN);
  const pBuf = new Uint8Array(_NN);
  const fBuf = new Uint8Array(_NN);
  const oBuf = new Uint8Array(_NN);
  const _INF = -1e9;
  const _GLOW = 0;
  const _CZ = 2.6;

  let _cx = 41, _cy = 45, _sc = 1.24;
  let Xf, Xr, Xu, Yf, Yr, Yu, Zf, Zr, Zu;
  // Light from upper-left-front in screen space (x right, y up, z toward camera)
  const _Llen = Math.hypot(-0.52, 0.62, 0.59);
  const Lx = -0.52 / _Llen, Ly = 0.62 / _Llen, Lz = 0.59 / _Llen;

  function setCam(yawD, pitchD, sc, ox, oy) {
    const ya = yawD * Math.PI / 180, pi = pitchD * Math.PI / 180;
    const sy = Math.sin(ya), cy = Math.cos(ya), sp = Math.sin(pi), cp = Math.cos(pi);
    Xf = sy; Xr = -cy; Xu = 0;
    Yf = -cy * sp; Yr = -sy * sp; Yu = cp;
    Zf = cy * cp; Zr = sy * cp; Zu = sp;
    if (sc !== undefined) _sc = sc;
    if (ox !== undefined) _cx = ox;
    if (oy !== undefined) _cy = oy;
  }
  setCam(35, 27, 1.24, 41, 45);

  function proj(f, r, u) {
    return [_cx + (f * Xf + r * Xr + u * Xu) * _sc, _cy - (f * Yf + r * Yr + u * Yu) * _sc, f * Zf + r * Zr + u * Zu];
  }
  function shade4(nl, d, m, l, h) {
    return nl > 0.78 ? h : nl > 0.40 ? l : nl > 0.06 ? m : d;
  }
  function shade3(nl, d, m, l) {
    return nl > 0.52 ? l : nl > 0.12 ? m : d;
  }
  function pick(rm, nl, a, b, c, d) {
    if (typeof rm === "function") return rm(nl, a, b, c, d);
    if (typeof rm === "number") return rm;
    const n = rm.length;
    if (n === 1) return rm[0];
    if (n === 2) return nl > 0.32 ? rm[1] : rm[0];
    if (n === 3) return nl > 0.52 ? rm[2] : nl > 0.12 ? rm[1] : rm[0];
    return nl > 0.78 ? rm[3] : nl > 0.40 ? rm[2] : nl > 0.06 ? rm[1] : rm[0];
  }
  function putZ(i, z, col, pid, fl) {
    if (!col || z <= zBuf[i]) return;
    zBuf[i] = z; cBuf[i] = col; pBuf[i] = pid; fBuf[i] = fl;
  }
  function putPix(sx, sy, z, col, pid, fl) {
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 1 || iy < 1 || ix >= _S - 1 || iy >= _S - 1) return;
    putZ(iy * _S + ix, z, col, pid, fl);
  }
  function makeRot(ry, rp, rr) {
    const cy = Math.cos(ry || 0), sy = Math.sin(ry || 0);
    const cp = Math.cos(rp || 0), sp = Math.sin(rp || 0);
    const cr = Math.cos(rr || 0), sr = Math.sin(rr || 0);
    // R = Rz(ry) * Ry(rp) * Rx(rr)
    return [
      cy * cp, cy * sp * sr - sy * cr, cy * sp * cr + sy * sr,
      sy * cp, sy * sp * sr + cy * cr, sy * sp * cr - cy * sr,
      -sp, cp * sr, cp * cr
    ];
  }
  function ell(cf, cr, cu, rf, rr, ru, rm, pid, fl = 0, ry = 0, rp = 0, rl = 0) {
    const hasR = ry || rp || rl;
    let m0 = 1, m1 = 0, m2 = 0, m3 = 0, m4 = 1, m5 = 0, m6 = 0, m7 = 0, m8 = 1;
    if (hasR) { const M = makeRot(ry, rp, rl); m0 = M[0]; m1 = M[1]; m2 = M[2]; m3 = M[3]; m4 = M[4]; m5 = M[5]; m6 = M[6]; m7 = M[7]; m8 = M[8]; }
    const cx0 = _cx + (cf * Xf + cr * Xr + cu * Xu) * _sc;
    const cy0 = _cy - (cf * Yf + cr * Yr + cu * Yu) * _sc;
    const cz0 = cf * Zf + cr * Zr + cu * Zu;
    const Rmax = Math.max(rf, rr, ru) * _sc + 1.5;
    const x0 = Math.max(1, Math.floor(cx0 - Rmax)), x1 = Math.min(_S - 2, Math.ceil(cx0 + Rmax));
    const y0 = Math.max(1, Math.floor(cy0 - Rmax)), y1 = Math.min(_S - 2, Math.ceil(cy0 + Rmax));
    const irf = 1 / rf, irr = 1 / rr, iru = 1 / ru;
    // Ray dir in local coords
    const df = Zf, dr = Zr, du = Zu;
    const ldf = (m0 * df + m3 * dr + m6 * du) * irf;
    const ldr = (m1 * df + m4 * dr + m7 * du) * irr;
    const ldu = (m2 * df + m5 * dr + m8 * du) * iru;
    const aq = ldf * ldf + ldr * ldr + ldu * ldu;
    const isc = 1 / _sc;
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf;
        const qr = sxv * Xr + syv * Yr;
        const qu = sxv * Xu + syv * Yu;
        const lqf = (m0 * qf + m3 * qr + m6 * qu) * irf;
        const lqr = (m1 * qf + m4 * qr + m7 * qu) * irr;
        const lqu = (m2 * qf + m5 * qr + m8 * qu) * iru;
        const bq = lqf * ldf + lqr * ldr + lqu * ldu;
        const cq = lqf * lqf + lqr * lqr + lqu * lqu - 1;
        const disc = bq * bq - aq * cq;
        if (disc < 0) continue;
        const t = (-bq + Math.sqrt(disc)) / aq;
        const z = cz0 + t;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const hf = lqf + ldf * t, hr = lqr + ldr * t, hu = lqu + ldu * t;
        const nlf = hf * irf, nlr = hr * irr, nlu = hu * iru;
        const wf = m0 * nlf + m1 * nlr + m2 * nlu;
        const wr = m3 * nlf + m4 * nlr + m5 * nlu;
        const wu = m6 * nlf + m7 * nlr + m8 * nlu;
        const invN = 1 / Math.hypot(wf, wr, wu);
        const nx = (wf * Xf + wr * Xr + wu * Xu) * invN;
        const ny = (wf * Yf + wr * Yr + wu * Yu) * invN;
        const nz = (wf * Zf + wr * Zr + wu * Zu) * invN;
        const nl = nx * Lx + ny * Ly + nz * Lz;
        const col = pick(rm, nl, hf, hr, hu, z);
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  function box(cf, cr, cu, hf, hr, hu, rm, pid, fl = 0, ry = 0, rp = 0, rl = 0) {
    const M = makeRot(ry, rp, rl);
    const m0 = M[0], m1 = M[1], m2 = M[2], m3 = M[3], m4 = M[4], m5 = M[5], m6 = M[6], m7 = M[7], m8 = M[8];
    const cx0 = _cx + (cf * Xf + cr * Xr + cu * Xu) * _sc;
    const cy0 = _cy - (cf * Yf + cr * Yr + cu * Yu) * _sc;
    const cz0 = cf * Zf + cr * Zr + cu * Zu;
    const Rmax = Math.hypot(hf, hr, hu) * _sc + 1.5;
    const x0 = Math.max(1, Math.floor(cx0 - Rmax)), x1 = Math.min(_S - 2, Math.ceil(cx0 + Rmax));
    const y0 = Math.max(1, Math.floor(cy0 - Rmax)), y1 = Math.min(_S - 2, Math.ceil(cy0 + Rmax));
    const df = Zf, dr = Zr, du = Zu;
    const ldf = m0 * df + m3 * dr + m6 * du;
    const ldr = m1 * df + m4 * dr + m7 * du;
    const ldu = m2 * df + m5 * dr + m8 * du;
    const isc = 1 / _sc;
    const he = [hf, hr, hu], ld = [ldf, ldr, ldu];
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf, qr = sxv * Xr + syv * Yr, qu = sxv * Xu + syv * Yu;
        const lq = [m0 * qf + m3 * qr + m6 * qu, m1 * qf + m4 * qr + m7 * qu, m2 * qf + m5 * qr + m8 * qu];
        let tMin = -1e9, tMax = 1e9, hitAx = 0, hitSg = 1;
        for (let k = 0; k < 3; k++) {
          const d = ld[k], q = lq[k], h = he[k];
          if (Math.abs(d) < 1e-6) {
            if (q < -h || q > h) { tMin = 1e9; break; }
          } else {
            let t1 = (-h - q) / d, t2 = (h - q) / d, sg = -1;
            if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; sg = 1; }
            if (t1 > tMin) { tMin = t1; hitAx = k; hitSg = sg; }
            if (t2 < tMax) tMax = t2;
            if (tMin > tMax) break;
          }
        }
        if (tMin > tMax) continue;
        // Front face is tMax (ray runs along +camZ toward viewer!)
        // Wait: tMin is far exit, tMax is near hit! Re-find near face:
        const z = cz0 + tMax;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const pf = lq[0] + ld[0] * tMax, pr = lq[1] + ld[1] * tMax, pu = lq[2] + ld[2] * tMax;
        let ax = 0, sg = 1, best = 1e9;
        const df0 = Math.abs(Math.abs(pf) - hf), dr0 = Math.abs(Math.abs(pr) - hr), du0 = Math.abs(Math.abs(pu) - hu);
        if (df0 <= dr0 && df0 <= du0) { ax = 0; sg = pf >= 0 ? 1 : -1; best = df0; }
        else if (dr0 <= du0) { ax = 1; sg = pr >= 0 ? 1 : -1; best = dr0; }
        else { ax = 2; sg = pu >= 0 ? 1 : -1; best = du0; }
        const nlf = ax === 0 ? sg : 0, nlr = ax === 1 ? sg : 0, nlu = ax === 2 ? sg : 0;
        const wf = m0 * nlf + m1 * nlr + m2 * nlu;
        const wr = m3 * nlf + m4 * nlr + m5 * nlu;
        const wu = m6 * nlf + m7 * nlr + m8 * nlu;
        const nl = (wf * Xf + wr * Xr + wu * Xu) * Lx + (wf * Yf + wr * Yr + wu * Yu) * Ly + (wf * Zf + wr * Zr + wu * Zu) * Lz;
        const fid = ax === 0 ? sg : ax === 1 ? 2 * sg : 3 * sg;
        const col = pick(rm, nl, fid, pf / Math.max(0.01, hf), pr / Math.max(0.01, hr), pu / Math.max(0.01, hu));
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  // Exact ray-frustum (tapered cylinder/cone) from A to B with radii r1, r2
  function cyl(f1, r1, u1, f2, r2, u2, rad1, rad2, rm, pid, fl = 0, cap1 = 1, cap2 = 1) {
    const af = f2 - f1, ar = r2 - r1, au = u2 - u1;
    const len = Math.hypot(af, ar, au);
    if (len < 1e-4) { ell(f1, r1, u1, rad1, rad1, rad1, rm, pid, fl); return; }
    const tf = af / len, tr = ar / len, tu = au / len;
    // Build orthonormal tangent frame (ef,er,eu) & (bf,br,bu)
    let uf = 0, ur = 0, uu = 1;
    if (Math.abs(tu) > 0.9) { uf = 1; ur = 0; uu = 0; }
    let ef = ur * tu - uu * tr, er = uu * tf - uf * tu, eu = uf * tr - ur * tf;
    const el = Math.hypot(ef, er, eu); ef /= el; er /= el; eu /= el;
    const bf = tr * eu - tu * er, br = tu * ef - tf * eu, bu = tf * er - tr * ef;
    const p1 = proj(f1, r1, u1), p2 = proj(f2, r2, u2);
    const pad = Math.max(rad1, rad2) * _sc + 2;
    const x0 = Math.max(1, Math.floor(Math.min(p1[0], p2[0]) - pad)), x1 = Math.min(_S - 2, Math.ceil(Math.max(p1[0], p2[0]) + pad));
    const y0 = Math.max(1, Math.floor(Math.min(p1[1], p2[1]) - pad)), y1 = Math.min(_S - 2, Math.ceil(Math.max(p1[1], p2[1]) + pad));
    const cf = (f1 + f2) * 0.5, cr = (r1 + r2) * 0.5, cu = (u1 + u2) * 0.5;
    const cx0 = _cx + (cf * Xf + cr * Xr + cu * Xu) * _sc;
    const cy0 = _cy - (cf * Yf + cr * Yr + cu * Yu) * _sc;
    const cz0 = cf * Zf + cr * Zr + cu * Zu;
    const hlen = len * 0.5, drad = (rad2 - rad1) / len, rmid = (rad1 + rad2) * 0.5;
    const isc = 1 / _sc;
    const dt = Zf * tf + Zr * tr + Zu * tu;
    const de = Zf * ef + Zr * er + Zu * eu;
    const db = Zf * bf + Zr * br + Zu * bu;
    const aq = de * de + db * db - drad * drad * dt * dt;
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf, qr = sxv * Xr + syv * Yr, qu = sxv * Xu + syv * Yu;
        const qt = qf * tf + qr * tr + qu * tu;
        const qe = qf * ef + qr * er + qu * eu;
        const qb = qf * bf + qr * br + qu * bu;
        let bestT = -1e9, hit = 0, nhf = 0, nhr = 0, nhu = 0, huFrac = 0, ang = 0;
        // Side cone/cylinder hit (largest valid t = closest to viewer)
        const r0q = rmid + drad * qt;
        const bq = qe * de + qb * db - r0q * drad * dt;
        const cq = qe * qe + qb * qb - r0q * r0q;
        if (Math.abs(aq) > 1e-6) {
          const disc = bq * bq - aq * cq;
          if (disc >= 0) {
            const sd = Math.sqrt(disc);
            for (let k = 0; k < 2; k++) {
              const tt = (-bq + (k === 0 ? sd : -sd)) / aq;
              const s = qt + dt * tt;
              if (s >= -hlen && s <= hlen && tt > bestT) {
                bestT = tt; hit = 1;
                const pe = qe + de * tt, pb = qb + db * tt;
                const pl = Math.hypot(pe, pb) || 1;
                const ne = pe / pl, nb = pb / pl, nt = -drad;
                const nl0 = Math.hypot(1, drad);
                nhf = (ne * ef + nb * bf + nt * tf) / nl0;
                nhr = (ne * er + nb * br + nt * tr) / nl0;
                nhu = (ne * eu + nb * bu + nt * tu) / nl0;
                huFrac = (s + hlen) / len;
                ang = Math.atan2(pb, pe);
                break;
              }
            }
          }
        }
        // End caps
        if (Math.abs(dt) > 1e-6) {
          if (cap1) {
            const tc = (-hlen - qt) / dt;
            if (tc > bestT) {
              const pe = qe + de * tc, pb = qb + db * tc;
              if (pe * pe + pb * pb <= rad1 * rad1) {
                bestT = tc; hit = 2; nhf = -tf; nhr = -tr; nhu = -tu; huFrac = 0; ang = Math.atan2(pb, pe);
              }
            }
          }
          if (cap2) {
            const tc = (hlen - qt) / dt;
            if (tc > bestT) {
              const pe = qe + de * tc, pb = qb + db * tc;
              if (pe * pe + pb * pb <= rad2 * rad2) {
                bestT = tc; hit = 3; nhf = tf; nhr = tr; nhu = tu; huFrac = 1; ang = Math.atan2(pb, pe);
              }
            }
          }
        }
        if (!hit) continue;
        const z = cz0 + bestT;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const nl = (nhf * Xf + nhr * Xr + nhu * Xu) * Lx + (nhf * Yf + nhr * Yr + nhu * Yu) * Ly + (nhf * Zf + nhr * Zr + nhu * Zu) * Lz;
        const col = pick(rm, nl, huFrac, hit, ang, z);
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  function cap(f1, r1, u1, f2, r2, u2, rad1, rad2, rm, pid, fl = 0) {
    cyl(f1, r1, u1, f2, r2, u2, rad1, rad2, rm, pid, fl, 0, 0);
    ell(f1, r1, u1, rad1, rad1, rad1, rm, pid, fl);
    if (f1 !== f2 || r1 !== r2 || u1 !== u2 || rad1 !== rad2) {
      ell(f2, r2, u2, rad2, rad2, rad2, rm, pid, fl);
    }
  }
  function tube(pts, rA, rB, rm, pid, fl = 0) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[i + 1];
      const r1 = rA + (rB - rA) * (i / n);
      const r2 = rA + (rB - rA) * ((i + 1) / n);
      cap(a[0], a[1], a[2], b[0], b[1], b[2], r1, r2, rm, pid, fl);
    }
  }
  // 3D thick polygon slab (wings, capes, scarves, horns, bangs, collars, ears)
  function plate(pts, halfT, rm, pid, fl = 0) {
    const n = pts.length;
    if (n < 3) return;
    const p0 = pts[0], p1 = pts[1], p2 = pts[2];
    let ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
    let ax = p2[0] - p0[0], ay = p2[1] - p0[1], az = p2[2] - p0[2];
    let nf = uy * az - uz * ay, nr = uz * ax - ux * az, nu = ux * ay - uy * ax;
    const nl0 = Math.hypot(nf, nr, nu) || 1; nf /= nl0; nr /= nl0; nu /= nl0;
    // Flip normal to face viewer
    const ndz = nf * Zf + nr * Zr + nu * Zu;
    if (ndz < 0) { nf = -nf; nr = -nr; nu = -nu; }
    const vf = nr * uz - nu * uy, vr = nu * ux - nf * uz, vu = nf * uy - nr * ux;
    // Project 2D bounds + store polygon 2D coords
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    let minU = 1e9, maxU = -1e9, minV = 1e9, maxV = -1e9;
    const pu2 = new Float32Array(n), pv2 = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const sp = proj(p[0], p[1], p[2]);
      if (sp[0] < minX) minX = sp[0]; if (sp[0] > maxX) maxX = sp[0];
      if (sp[1] < minY) minY = sp[1]; if (sp[1] > maxY) maxY = sp[1];
      const dx = p[0] - p0[0], dy = p[1] - p0[1], dz = p[2] - p0[2];
      const u = dx * ux + dy * uy + dz * uz;
      const v = dx * vf + dy * vr + dz * vu;
      pu2[i] = u; pv2[i] = v;
      if (u < minU) minU = u; if (u > maxU) maxU = u;
      if (v < minV) minV = v; if (v > maxV) maxV = v;
    }
    const pad = Math.max(1, halfT * _sc + 1);
    const x0 = Math.max(1, Math.floor(minX - pad)), x1 = Math.min(_S - 2, Math.ceil(maxX + pad));
    const y0 = Math.max(1, Math.floor(minY - pad)), y1 = Math.min(_S - 2, Math.ceil(maxY + pad));
    const cx0 = _cx + (p0[0] * Xf + p0[1] * Xr + p0[2] * Xu) * _sc;
    const cy0 = _cy - (p0[0] * Yf + p0[1] * Yr + p0[2] * Yu) * _sc;
    const cz0 = p0[0] * Zf + p0[1] * Zr + p0[2] * Zu;
    const denom = nf * Zf + nr * Zr + nu * Zu;
    if (Math.abs(denom) < 0.08) return;
    const nlBase = (nf * Xf + nr * Xr + nu * Xu) * Lx + (nf * Yf + nr * Yr + nu * Yu) * Ly + denom * Lz;
    const isc = 1 / _sc;
    const wu = Math.max(1, maxU - minU), wv = Math.max(1, maxV - minV);
    for (let py = y0; py <= y1; py++) {
      const syv = (cy0 - py) * isc;
      const row = py * _S;
      for (let px = x0; px <= x1; px++) {
        const sxv = (px - cx0) * isc;
        const qf = sxv * Xf + syv * Yf, qr = sxv * Xr + syv * Yr, qu = sxv * Xu + syv * Yu;
        const t = (halfT - (qf * nf + qr * nr + qu * nu)) / denom;
        const z = cz0 + t;
        const idx = row + px;
        if (z <= zBuf[idx]) continue;
        const hf = qf + Zf * t, hr = qr + Zr * t, hu = qu + Zu * t;
        const u = hf * ux + hr * uy + hu * uz;
        const v = hf * vf + hr * vr + hu * vu;
        let inside = false;
        for (let a = 0, b = n - 1; a < n; b = a++) {
          const va = pv2[a], vb = pv2[b];
          if ((va > v) !== (vb > v) && u < (pu2[b] - pu2[a]) * (v - va) / (vb - va) + pu2[a]) inside = !inside;
        }
        if (!inside) continue;
        const col = pick(rm, nlBase, (u - minU) / wu, (v - minV) / wv, hf, hu);
        if (col) { zBuf[idx] = z; cBuf[idx] = col; pBuf[idx] = pid; fBuf[idx] = fl; }
      }
    }
  }
  function ring(cf, cr, cu, R, rTube, af, ar, au, rm, pid, fl = 0, steps = 28, skipFn = null, wobFn = null) {
    const al = Math.hypot(af, ar, au) || 1;
    const nf = af / al, nr = ar / al, nu = au / al;
    let tf = 0, tr = 0, tu = 1;
    if (Math.abs(nu) > 0.9) { tf = 1; tr = 0; tu = 0; }
    let ef = tr * nu - tu * nr, er = tu * nf - tf * nu, eu = tf * nr - tr * nf;
    const el = Math.hypot(ef, er, eu); ef /= el; er /= el; eu /= el;
    const bf = nr * eu - nu * er, br = nu * ef - nf * eu, bu = nf * er - nr * ef;
    for (let i = 0; i < steps; i++) {
      if (skipFn && skipFn(i, steps)) continue;
      const a = i * Math.PI * 2 / steps;
      const j = wobFn ? wobFn(a, i) : 0;
      const rr = R + j;
      const ca = Math.cos(a) * rr, sa = Math.sin(a) * rr;
      ell(cf + ef * ca + bf * sa, cr + er * ca + br * sa, cu + eu * ca + bu * sa, rTube, rTube, rTube, rm, pid, fl);
    }
  }
  // Projected pixel stamp on an existing part (or free-floating sparkle)
  function dot3(f, r, u, col, pid = 0, fl = 4, zBias = 0.6, rad = 0) {
    const p = proj(f, r, u);
    const ix = Math.round(p[0]), iy = Math.round(p[1]), zz = p[2] + zBias;
    for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) {
      if (rad > 0 && dx * dx + dy * dy > rad * rad + 0.35) continue;
      const px = ix + dx, py = iy + dy;
      if (px < 1 || py < 1 || px >= _S - 1 || py >= _S - 1) continue;
      const i = py * _S + px;
      if (zz > zBuf[i]) { zBuf[i] = zz; cBuf[i] = col; if (pid) pBuf[i] = pid; fBuf[i] = fl; }
    }
  }
  function spark3(f, r, u, rad, c1, c2, pid = 250) {
    const p = proj(f, r, u);
    const ix = Math.round(p[0]), iy = Math.round(p[1]), zz = p[2] + 2.5;
    for (let d = -rad; d <= rad; d++) {
      const col = Math.abs(d) <= 1 ? c1 : c2;
      if (ix + d >= 1 && ix + d < _S - 1 && iy >= 1 && iy < _S - 1) {
        const i = iy * _S + ix + d; if (zz > zBuf[i]) { zBuf[i] = zz; cBuf[i] = col; pBuf[i] = pid; fBuf[i] = 18; }
      }
      if (ix >= 1 && ix < _S - 1 && iy + d >= 1 && iy + d < _S - 1) {
        const i = (iy + d) * _S + ix; if (zz > zBuf[i]) { zBuf[i] = zz; cBuf[i] = col; pBuf[i] = pid; fBuf[i] = 18; }
      }
    }
  }
  // Crisp quarter-view chibi face stamped strictly onto visible pixels of headPid!
  function face3(hf, hr, hu, rF, blink, iris, irisHi, whiteC, blushC, mouth = 1, angry = 0, happy = 0, headPid = 10, yawOff = 0) {
    const paintIfHead = (px, py, ez, col, force = 0) => {
      if (px < 1 || px >= _S - 1 || py < 1 || py >= _S - 1) return;
      const i = py * _S + px;
      if (pBuf[i] === headPid || (force && ez > zBuf[i] - 0.8)) {
        cBuf[i] = col; zBuf[i] = Math.max(zBuf[i], ez); fBuf[i] = 4;
      }
    };
    const eyeAt = (rPos, isFar) => {
      // Shift eye anchor slightly inward on skull surface so eyes sit centered on visible face!
      const p = proj(hf + rF * 0.86, hr + rPos, hu);
      const ex = Math.round(p[0]), ey = Math.round(p[1]), ez = p[2] + 1.8;
      const ew = isFar ? 2 : 3;
      if (blink) {
        for (let dx = -1; dx < ew; dx++) paintIfHead(ex + dx, ey + 1, ez, K);
        return;
      }
      if (happy) {
        const pts = isFar ? [[-1, 1], [0, 0], [1, 1]] : [[-1, 1], [0, 0], [1, 0], [2, 1]];
        for (const [dx, dy] of pts) paintIfHead(ex + dx, ey + dy, ez, K);
        return;
      }
      for (let dy = -2; dy <= 1; dy++) {
        for (let dx = 0; dx < ew; dx++) {
          let c = K;
          if (dy === 1) c = (dx === 1 || (ew === 2 && dx === 0)) ? irisHi : iris;
          if (dy === 0) c = dx === 0 ? whiteC : iris;
          if (dy === -1 && dx === 0 && !isFar) c = whiteC;
          paintIfHead(ex + dx - 1, ey + dy, ez, c);
        }
      }
      if (angry) {
        const sgn = isFar ? -1 : 1;
        for (let k = 0; k <= ew; k++) {
          paintIfHead(ex - 1 + k, ey - 3 + (sgn > 0 ? Math.floor(k / 2) : Math.floor((ew - k) / 2)), ez, K);
        }
      }
    };
    eyeAt(3.6 + yawOff, 0);
    eyeAt(-3.1 + yawOff, 1);
    if (blushC) {
      for (const rp of [5.8 + yawOff, -4.8 + yawOff]) {
        const bp = proj(hf + rF * 0.80, hr + rp, hu - 2.6);
        const bx = Math.round(bp[0]), by = Math.round(bp[1]), bz = bp[2] + 1.5;
        paintIfHead(bx, by, bz, blushC);
        paintIfHead(bx + 1, by, bz, blushC);
      }
    }
    if (mouth) {
      const mp = proj(hf + rF * 0.90, hr + yawOff + 0.1, hu - 3.6);
      const mx = Math.round(mp[0]), my = Math.round(mp[1]), mz = mp[2] + 1.6;
      if (mouth === 1) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my, mz, K); paintIfHead(mx + 1, my - 1, mz, K);
      } else if (mouth === 2) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my, mz, K); paintIfHead(mx + 1, my, mz, K);
        paintIfHead(mx, my + 1, mz, blushC || K);
      } else if (mouth === 3) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my, mz, K);
      } else if (mouth === 4) {
        paintIfHead(mx - 1, my, mz, K); paintIfHead(mx, my - 1, mz, K);
      }
    }
  }
  // Curved scalloped bat / dragon wing extruded from rib segments (zero edge-on flatness!)
  function batWing(rf, rr, ru, side, span, hgt, flap, boneRm, webRm, pid) {
    // side = +1 (near/+r), -1 (far/-r). Spreads back-left (-f, side*+r) so silhouette reads big!
    const s = side;
    const fDir = s > 0 ? -0.62 : 0.18, rDir = s > 0 ? 0.78 : -0.98;
    const elbowF = rf + fDir * span * 0.42, elbowR = rr + rDir * span * 0.45, elbowU = ru + hgt * 0.68 + flap * 0.65;
    const tipF = rf + fDir * span, tipR = rr + rDir * span, tipU = ru + hgt * 0.85 + flap;
    const rib1F = rf + fDir * span * 0.82, rib1R = rr + rDir * span * 0.82, rib1U = ru + hgt * 0.14 + flap * 0.35;
    const rib2F = rf + fDir * span * 0.56, rib2R = rr + rDir * span * 0.58, rib2U = ru - hgt * 0.12 + flap * 0.1;
    const rib3F = rf + fDir * span * 0.28, rib3R = rr + rDir * span * 0.32, rib3U = ru - hgt * 0.26;
    const baseF = rf + fDir * 2.5, baseR = rr + rDir * 2.5, baseU = ru - hgt * 0.16;
    // Draw scalloped membrane in 3 triangular fan panels via curved quadratic dips!
    const panel = (af, ar, au, bf, br, bu, cf, cr, cu, dip) => {
      const steps = 10;
      for (let i = 0; i < steps; i++) {
        const u0 = i / steps, u1 = (i + 1) / steps;
        const arc = (t) => -Math.sin(t * Math.PI) * dip;
        const mf0 = bf + (cf - bf) * u0, mr0 = br + (cr - br) * u0, mu0 = bu + (cu - bu) * u0 - arc(u0);
        const mf1 = bf + (cf - bf) * u1, mr1 = br + (cr - br) * u1, mu1 = bu + (cu - bu) * u1 - arc(u1);
        plate([[af, ar, au], [mf0, mr0, mu0], [mf1, mr1, mu1]], 0.72, webRm, pid, 8);
      }
    };
    panel(elbowF, elbowR, elbowU, tipF, tipR, tipU, rib1F, rib1R, rib1U, hgt * 0.22);
    panel(elbowF, elbowR, elbowU, rib1F, rib1R, rib1U, rib2F, rib2R, rib2U, hgt * 0.20);
    panel(elbowF, elbowR, elbowU, rib2F, rib2R, rib2U, rib3F, rib3R, rib3U, hgt * 0.16);
    panel(elbowF, elbowR, elbowU, rib3F, rib3R, rib3U, baseF, baseR, baseU, hgt * 0.12);
    // Bone arm + fingers
    cap(rf, rr, ru, elbowF, elbowR, elbowU, 1.45, 1.15, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, tipF, tipR, tipU, 1.1, 0.7, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, rib1F, rib1R, rib1U, 0.85, 0.55, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, rib2F, rib2R, rib2U, 0.75, 0.5, boneRm, pid, 0);
    cap(elbowF, elbowR, elbowU, rib3F, rib3R, rib3U, 0.7, 0.45, boneRm, pid, 0);
  }
  // Layered feathered angel / fallen-angel wing!
  function featherWing(rf, rr, ru, side, span, hgt, flap, rm, pid) {
    const s = side, fDir = s > 0 ? -0.60 : 0.18, rDir = s > 0 ? 0.80 : -0.98;
    const elbowF = rf + fDir * span * 0.46, elbowR = rr + rDir * span * 0.48, elbowU = ru + hgt * 0.56 + flap * 0.6;
    const tipF = rf + fDir * span, tipR = rr + rDir * span, tipU = ru + hgt * 0.62 + flap;
    cap(rf, rr, ru, elbowF, elbowR, elbowU, 2.2, 1.9, rm, pid, 0);
    cap(elbowF, elbowR, elbowU, tipF, tipR, tipU, 1.8, 1.0, rm, pid, 0);
    for (let k = 0; k < 5; k++) {
      const f = k / 4;
      const sx = rf + (tipF - rf) * (0.28 + f * 0.68);
      const sr = rr + (tipR - rr) * (0.28 + f * 0.68);
      const su = ru + hgt * (0.25 + Math.sin(f * Math.PI) * 0.35) + flap * (0.3 + f * 0.65);
      const len = hgt * (0.68 - f * 0.22);
      cap(sx, sr, su, sx + fDir * 2.5, sr + rDir * 2.2, su - len, 2.4 - f * 0.5, 1.3, rm, pid, 8);
    }
  }
  // Wide billowing cloth cape/scarf angled broadside to the iso camera!
  function cape3D(rf, rr, ru, wHalf, drop, backLen, wave, rm, pid) {
    const rows = 5;
    const pts = (i, j) => {
      const fy = i / rows, fx = j; // j: -1 far (-r) .. +1 near (+r)
      const wf = Math.sin(wave - fy * 2.4) * fy * 2.0;
      const wide = wHalf * (0.85 + fy * 0.72);
      // Keep cape broadside along (-f*0.35, +r) so both cloth drape AND emblem read big!
      return [rf - backLen * fy * 0.55 + wf * 0.4, rr + fx * wide + fy * 5.2 + wf * 0.4, ru - drop * fy];
    };
    for (let i = 0; i < rows; i++) {
      const a0 = pts(i, -1), a1 = pts(i, 1), b1 = pts(i + 1, 1), b0 = pts(i + 1, -1);
      const v0 = i / rows, v1 = (i + 1) / rows;
      plate([a0, a1, b1, b0], 0.9, (nl, u, v) => pick(rm, nl, u, v0 + v * (v1 - v0), a0[2], v0), pid, 8);
    }
  }
  function clearBuf() {
    zBuf.fill(_INF); cBuf.fill(0); pBuf.fill(0); fBuf.fill(0); oBuf.fill(0); data.fill(0);
  }
  function finish() {
    // 1px outer dark silhouette + crisp internal part creases on the *far* side of edges
    for (let y = 1; y < _S - 1; y++) {
      const row = y * _S;
      for (let x = 1; x < _S - 1; x++) {
        const i = row + x;
        const c = cBuf[i];
        if (!c) {
          const n1 = cBuf[i - 1], n2 = cBuf[i + 1], n3 = cBuf[i - _S], n4 = cBuf[i + _S];
          if (n1 || n2 || n3 || n4) {
            const ni = n1 ? i - 1 : n2 ? i + 1 : n3 ? i - _S : i + _S;
            const nf = fBuf[ni];
            if (!(nf & 16)) oBuf[i] = (nf & 2) && _GLOW ? _GLOW : K;
          }
          continue;
        }
        const f = fBuf[i], z = zBuf[i], pid = pBuf[i];
        if (f & 4) continue;
        // Mark *farther* neighbor with crisp K crease when depth jumps or strong crease flag!
        const thr = (f & 8) ? 0.9 : _CZ;
        const check = (ni) => {
          if (!cBuf[ni] || pBuf[ni] === pid || (fBuf[ni] & 4)) return;
          if (z > zBuf[ni] + thr) oBuf[ni] = K;
        };
        check(i - 1); check(i + 1); check(i - _S); check(i + _S);
      }
    }
    for (let i = 0; i < _NN; i++) {
      const col = oBuf[i] || cBuf[i];
      if (col) data[i] = _PAL[col];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function chibiHead(hf, hr, hu, rad, skinRm, hairRm, headPid, hairPid, blink, iris, irisHi, blush, mouth, angry, happy, opts = {}) {
    if (!opts.noEars) {
      ell(hf - 0.6, hr + rad * 0.96, hu - 1.0, 2.1, 1.7, 2.6, skinRm, headPid, 0);
      ell(hf - 0.6, hr - rad * 0.96, hu - 1.0, 1.9, 1.5, 2.4, skinRm, headPid, 0);
    }
    ell(hf, hr, hu, rad * 0.92, rad * 1.04, rad * 0.88, skinRm, headPid, 8);
    if (!opts.noFace) {
      face3(hf, hr, hu - 1.0, rad * 0.92, blink, iris, irisHi, W, blush, mouth, angry, happy, headPid, opts.yawOff || 0);
    }
    if (!opts.noHair) {
      const hRad = rad * 1.08;
      // Full rounded crown dome (clearly shows top of head in tactics RPG iso view!)
      ell(hf - 1.4, hr, hu + rad * 0.28, hRad * 0.95, hRad * 1.02, rad * 0.72, (nl, lf, lr, lu) => {
        if (lf > 0.16 && lu < 0.22) return 0;
        if (lf > 0.45 && lu < 0.46) return 0;
        return pick(hairRm, nl, lf, lr, lu);
      }, hairPid, 8);
      if (!opts.noBangs) {
        const bU = hu + rad * 0.54;
        const bF = hf + rad * 0.72;
        cap(bF - 1.2, hr + 4.8, bU + 1.1, bF + 0.6, hr + 5.7, bU - 1.6, 2.4, 1.3, hairRm, hairPid, 0);
        cap(bF - 0.6, hr + 1.6, bU + 1.6, bF + 0.8, hr + 1.9, bU - 1.2, 2.6, 1.25, hairRm, hairPid, 0);
        cap(bF - 0.6, hr - 1.8, bU + 1.6, bF + 0.7, hr - 2.0, bU - 1.2, 2.4, 1.2, hairRm, hairPid, 0);
        cap(bF - 1.4, hr - 4.9, bU + 1.1, bF + 0.2, hr - 5.3, bU - 1.2, 2.2, 1.1, hairRm, hairPid, 0);
        // Side locks framing face
        const sl = opts.longSide ? 0.86 : 0.34;
        cap(hf + 0.4, hr + rad * 0.96, hu + 2.4, hf + 1.6, hr + rad * 0.92, hu - rad * sl, 2.5, 1.6, hairRm, hairPid, 0);
        cap(hf + 0.1, hr - rad * 0.92, hu + 2.2, hf + 1.0, hr - rad * 0.92, hu - rad * sl * 0.9, 2.2, 1.4, hairRm, hairPid, 0);
      }
      if (opts.backHair) {
        const bw = opts.backWave || 0;
        const bd = opts.backLen || 14;
        plate([
          [hf - 6.0, hr - rad * 0.85, hu + 2], [hf - 6.0, hr + rad * 0.85, hu + 2],
          [hf - 10.5 + bw, hr + rad * 0.96, hu - bd], [hf - 11.5 + bw * 0.8, hr, hu - bd - 2],
          [hf - 10.5 + bw * 0.6, hr - rad * 0.82, hu - bd]
        ], 2.0, hairRm, hairPid, 8);
      }
      if (opts.shine) {
        for (let a = -0.65; a <= 0.65; a += 0.25) {
          dot3(hf + 0.4 + Math.cos(a) * 1.6, hr + Math.sin(a) * 5.2 + 0.8, hu + rad * 0.89 - a * a * 1.5, opts.shine, hairPid, 4, 1.1, 0);
        }
      }
    }
  }
  function chibiLegs(legRm, bootRm, pidL, pidR, lUp = 0, rUp = 0, tall = 0, waistU = -4) {
    const botL = -14.5 + lUp, botR = -15.5 + rUp;
    // Far leg (-r)
    cyl(-0.8, -3.7, botL + (tall ? 5 : 2), -0.4, -3.7, waistU, 3.3, 3.5, tall ? bootRm : legRm, pidL, 8);
    ell(1.4, -3.7, botL - 1.0, 4.1, 2.9, 2.3, bootRm, pidL, 8);
    // Near leg (+r)
    cyl(0.8, 3.9, botR + (tall ? 5 : 2), 0.5, 3.9, waistU, 3.5, 3.7, tall ? bootRm : legRm, pidR, 8);
    ell(2.6, 3.9, botR - 1.0, 4.5, 3.1, 2.4, bootRm, pidR, 8);
  }
  function chibiRobe(robeRm, shoeRm, pidRobe, pidShoe, waistU = 7, botU = -15, rBot = 10.6, rTop = 6.2, wave = 0) {
    // Peeking shoes
    box(2.2, -3.5, botU - 1.5, 3.8, 2.8, 2.0, shoeRm, pidShoe, 8);
    box(3.2, 3.6, botU - 2.0, 4.0, 3.0, 2.1, shoeRm, pidShoe + 1, 8);
    // Flared skirt / robe with gentle wave sway
    cyl(wave * 0.4, wave * 0.25, botU, 0, 0, waistU, rBot, rTop, robeRm, pidRobe, 8, 1, 1);
  }
  function chibiArms(armRm, handRm, pidL, pidR, shU = 5.5, lPose = null, rPose = null) {
    const lp = lPose || [2.2, -9.2, -4.5]; // far (-r)
    const rp = rPose || [2.6, 9.6, -5.0];  // near (+r)
    cap(0, -7.2, shU, lp[0], lp[1], lp[2], 2.7, 2.2, armRm, pidL, 8);
    ell(lp[0] + 0.5, lp[1], lp[2] - 0.5, 2.4, 2.3, 2.2, handRm, pidL, 0);
    cap(0, 7.4, shU, rp[0], rp[1], rp[2], 2.9, 2.3, armRm, pidR, 8);
    ell(rp[0] + 0.5, rp[1], rp[2] - 0.5, 2.5, 2.4, 2.3, handRm, pidR, 0);
  }
  function roundGlasses(hf, hr, hu, rF, frameC, shineC, pid, yOff = 0, shiftU = 0) {
    for (const rp of [3.5 + yOff, -3.1 + yOff]) {
      const p = proj(hf + rF * 0.88, hr + rp, hu - 1.2 + shiftU);
      const gx = Math.round(p[0]), gy = Math.round(p[1]), gz = p[2] + 2.4;
      const pts = [[-2,-2],[-1,-2],[0,-2],[1,-2],[-2,-1],[1,-1],[-2,0],[1,0],[-2,1],[1,1],[-2,2],[-1,2],[0,2],[1,2]];
      for (const [dx, dy] of pts) {
        const px = gx + dx, py = gy + dy;
        if (px > 0 && px < _S - 1 && py > 0 && py < _S - 1) {
          const i = py * _S + px; cBuf[i] = frameC; zBuf[i] = Math.max(zBuf[i], gz); pBuf[i] = pid; fBuf[i] = 4;
        }
      }
      if (shineC) {
        const px = gx - 1, py = gy - 1;
        if (px > 0 && px < _S - 1 && py > 0 && py < _S - 1) {
          const i = py * _S + px; cBuf[i] = shineC; zBuf[i] = Math.max(zBuf[i], gz); fBuf[i] = 4;
        }
      }
    }
    const bp = proj(hf + rF * 0.90, hr + 0.2 + yOff, hu - 0.8 + shiftU);
    const bx = Math.round(bp[0]), by = Math.round(bp[1]), bz = bp[2] + 2.4;
    if (bx > 1 && bx < _S - 2 && by > 0 && by < _S - 1) {
      const i = by * _S + bx; cBuf[i] = frameC; zBuf[i] = Math.max(zBuf[i], bz); fBuf[i] = 4;
    }
  }
  function peakedCap(hf, hr, hu, rad, crownRm, visorRm, badgeC, bandC, pid) {
    // Broad tilted crown visible from top-down iso!
    cyl(hf - 0.6, hr, hu + rad * 0.45, hf - 1.0, hr, hu + rad * 0.98, rad * 1.06, rad * 1.24, crownRm, pid, 8);
    if (bandC) cyl(hf - 0.5, hr, hu + rad * 0.36, hf - 0.6, hr, hu + rad * 0.54, rad * 1.09, rad * 1.09, bandC, pid, 0);
    // Crisp dark visor brim pointing front-right (+f)
    plate([
      [hf + rad * 0.2, hr - rad * 0.92, hu + rad * 0.36],
      [hf + rad * 0.2, hr + rad * 0.92, hu + rad * 0.36],
      [hf + rad * 1.38, hr + rad * 0.68, hu + rad * 0.16],
      [hf + rad * 1.44, hr, hu + rad * 0.12],
      [hf + rad * 1.38, hr - rad * 0.68, hu + rad * 0.16]
    ], 0.95, visorRm, pid + 1, 8);
    if (badgeC) dot3(hf + rad * 1.12, hr, hu + rad * 0.72, badgeC, pid, 4, 1.4, 1);
  }

  return function(frame = 0) {
    const t = ((frame % _N) + _N) % _N;
    const ph = t * Math.PI * 2 / _N;
    clearBuf();

    const sway = Math.sin(ph) * 1.6;
    const armLift = Math.sin(ph) * 3.0;
    const blink = t >= 18 && t <= 20;

    // 1. Trailing turquoise & gold waist scarf fluttering back-left!
    const fw = Math.sin(ph - 0.8) * 2.5;
    plate([
      [-3, 4, -2], [-12, 13, -3 + fw * 0.4], [-18, 19, -9 + fw],
      [-15, 16, -15 + fw], [-8, 10, -10 + fw * 0.3], [-3, 4, -7]
    ], 0.9, (nl, u, v) => v > 0.82 ? Y : u < 0.4 ? q : T, 22, 8);

    // 2. Cute dancer legs & gold anklets
    chibiLegs([f, F], [R, E, C], 13, 14, 0, 0, 0, -5);
    cyl(-0.5, -3.7, -12.5, -0.5, -3.7, -11.4, 3.6, 3.6, Y, 13, 0);
    cyl(0.6, 3.9, -13.5, 0.6, 3.9, -12.4, 3.8, 3.8, Y, 14, 0);

    // 3. Vivid red & gold harem skirt, coin belt, midriff & red bodice!
    cyl(sway * 0.3, 0, -10.5, 0, 0, -2.5, 10.6, 6.2, (nl, hf) => hf < 0.18 ? Y : (nl > 0.5 ? C : nl > 0.1 ? E : R), 11, 8);
    cyl(0, 0, -2.8, 0, 0, -0.5, 6.5, 6.5, [G, Y, y], 11, 0);
    cyl(0, 0, -0.5, 0, 0, 2.5, 5.2, 5.4, [f, F], 11, 0);
    cyl(0, 0, 2.5, 0, 0, 6.8, 5.8, 5.6, (nl, hf) => hf < 0.2 ? Y : (nl > 0.45 ? C : nl > 0.1 ? E : R), 11, 8);

    // 4. Gracefully raised far arm & near lifted arm with gold bangles!
    chibiArms([f, F], [f, F], 15, 16, 4.8, [4.5, -13.0, 14.5 + armLift], [2.5, 11.8, 4.0 - armLift * 0.5]);
    ell(3.5, -11.2, 11.8 + armLift * 0.7, 2.3, 2.3, 1.3, [G, Y], 15, 0);
    ell(1.8, 10.2, 4.2 - armLift * 0.4, 2.3, 2.3, 1.3, [G, Y], 16, 0);

    // 5. Cute chibi head + flowing dark hair + gold dancer headband & gem!
    chibiHead(0.5 + sway * 0.25, 0, 15.6, 10.4, [f, F], [H, h], 10, 12, blink, T, q, P, 2, 0, 0, { shine: h, longSide: true, backHair: true, backWave: Math.sin(ph - 0.6) * 2.2, backLen: 18 });
    cyl(0.4 + sway * 0.25, 0, 20.4, 0.4 + sway * 0.25, 0, 21.8, 10.8, 10.8, [G, Y], 12, 0);
    dot3(11.0 + sway * 0.25, 0.4, 21.2, q, 12, 4, 1.4, 1);
    dot3(0.5 + sway * 0.25, 10.6, 13.0, Y, 10, 4, 1.2, 0);
  
    return finish();
  };
})();
return dancer_iso;
}
]);
