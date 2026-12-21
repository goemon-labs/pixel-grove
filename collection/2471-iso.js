window.pixelBatch("2471-iso",[
function(){
const samuraigeneral_iso = (() => {
  // 侍大将　12fps・48コマ
  const _S = 82, _N = 48, _NN = _S * _S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = new Uint32Array(img.data.buffer);
  const _PAL = new Uint32Array([0x0,0xff20121f,0xfffdfeff,0xff20116e,0xff2e1dab,0xff4b3ee0,0xff522c1e,0xff80462f,0xffb56d4d,0xff1c88c9,0xff54d3ff,0xffa8f4ff,0xff9fc5f7,0xff638ecf,0xff808aff]);
  const K=1,W=2,R=3,E=4,C=5,N=6,U=7,u=8,G=9,Y=10,y=11,F=12,f=13,P=14;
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

    const breath = Math.sin(ph) * 0.9;
    const blink = t >= 24 && t <= 26;

    // 1. Navy jimbaori surcoat billowing behind left with gold trim & kamon!
    cape3D(-4.5, 0, 7.2 + breath, 8.2, 18.5, 13.0, ph, (nl, u, v) => {
      if (v > 0.85) return nl > 0.2 ? Y : G;
      return nl > 0.45 ? u : nl > 0.08 ? U : N;
    }, 20);
    // 2. Crimson armored legs & navy sandals
    chibiLegs([R, E, C], [N, U], 13, 14, 0, 0, 1, -4);

    // 3. Crimson tosei-gusoku armor with gold lacing + clean open navy jimbaori vest flaps!
    cyl(0, 0, -5.5 + breath * 0.3, 0, 0, 7.2 + breath, 8.2, 7.2, (nl, hf, hit, ang) => {
      if (Math.abs(ang - 1.57) > 0.45 && Math.abs(ang - 1.57) < 1.35) return nl > 0.35 ? u : nl > 0.05 ? U : N;
      if (hf > 0.20 && hf < 0.30 || hf > 0.48 && hf < 0.56 || hf > 0.72 && hf < 0.80) return nl > 0.15 ? Y : G;
      return nl > 0.5 ? C : nl > 0.1 ? E : R;
    }, 11, 8);

    // 4. Layered sode shoulder plates & arms (no sword!)
    for (const [s, pid] of [[-1, 15], [1, 16]]) {
      box(0, s * 9.8, 5.4 + breath, 4.4, 3.4, 4.2, (nl, fid, pf, pr, pu) => (Math.abs(pu) < 0.18 || pu < -0.58) ? Y : pick([R, E, C], nl), pid, 8);
    }
    chibiArms([R, E, C], [f, F], 15, 16, 2.2 + breath, [2.0, -10.2, -5.5 + breath], [2.4, 10.6, -5.8 + breath]);

    // 5. Determined chibi face inside crimson kabuto helmet + navy shikoro neck guard!
    chibiHead(0.5, 0, 15.0 + breath, 10.2, [f, F], [R, E, C], 10, 12, blink, R, C, 0, 3, 1, 0, { noHair: true, noEars: true });
    // Flared shikoro neck guard plates behind & sides
    cyl(-1.0, 0, 11.5 + breath, -0.5, 0, 17.5 + breath, 13.8, 11.2, (nl, hf) => {
      if (hf < 0.18) return G;
      return nl > 0.4 ? C : nl > 0.05 ? E : R;
    }, 12, 8);
    // Kabuto dome bowl
    ell(-0.4, 0, 19.8 + breath, 11.6, 11.8, 8.2, (nl, hf, hr, hu) => hu < -0.2 ? 0 : pick([R, E, C], nl), 12, 8);
    cyl(0, 0, 19.5 + breath, 0, 0, 21.2 + breath, 11.6, 11.6, [G, Y], 12, 0);

    // 6. HUGE iconic gold kuwagata crescent horns!
    tube([[6.5, 1.5, 22.8 + breath], [4.0, 9.2, 27.5 + breath], [1.5, 13.5, 34.0 + breath]], 2.1, 0.8, [G, Y, y], 30, 8);
    tube([[6.5, -1.5, 22.8 + breath], [4.0, -9.2, 27.5 + breath], [1.5, -13.5, 34.0 + breath]], 2.0, 0.8, [G, Y, y], 31, 8);
    ell(7.5, 0, 22.2 + breath, 2.2, 2.8, 2.8, [G, Y, y], 32, 0);
    dot3(9.6, 0, 22.2 + breath, E, 32, 4, 1.0, 0);
  
    return finish();
  };
})();
return samuraigeneral_iso;
},
function(){
const martialartist_iso = (() => {
  // 格闘家　12fps・48コマ
  const _S = 80, _N = 48, _NN = _S * _S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = new Uint32Array(img.data.buffer);
  const _PAL = new Uint32Array([0x0,0xff281725,0xfffdfeff,0xfff9efe8,0xffdfc8b8,0xffae8f7c,0xff362926,0xff66504a,0xff3826d9,0xff7569ff,0xff24178f,0xff261d2e,0xff473657,0xff9fc5f7,0xff638ecf,0xff808aff]);
  const K=1,W=2,A=3,B=4,C=5,M=6,m=7,R=8,r=9,d=10,H=11,h=12,F=13,f=14,P=15;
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

    const bounce = Math.abs(Math.sin(ph * 2)) * 2.0;
    const punch = Math.sin(ph * 2) * 2.2;
    const blink = t >= 34 && t <= 36;
    const bu = -bounce;

    // 1. Trailing red headband tails fluttering left (3D thick tubes!)
    const hw = Math.sin(ph * 2) * 2.6;
    tube([[-6, 6, 20.5 + bu], [-13, 13, 19.5 + bu + hw * 0.4], [-18, 20, 17.5 + bu + hw]], 2.1, 1.2, [R, r], 20, 8);
    tube([[-6, 5, 18.2 + bu], [-11, 12, 16.5 + bu + hw * 0.3], [-15, 17, 14.0 + bu + hw * 0.8]], 1.7, 0.9, [d, R], 20, 0);

    // 2. Wide barefoot martial arts stance!
    chibiLegs([B, A, W], [f, F], 13, 14, 0, 0, 0, -4 + bu * 0.5);

    // 3. White karate gi torso + crisp black belt & dangling ties!
    cyl(0, 0, -5 + bu * 0.5, 0, 0, 6.8 + bu, 7.6, 6.6, (nl, hf) => {
      if (hf > 0.25 && hf < 0.42) return nl > 0.2 ? m : M;
      return nl > 0.55 ? W : nl > 0.15 ? A : B;
    }, 11, 8);
    // Skin V-collar peek
    dot3(6.8, 0.2, 5.2 + bu, F, 11, 4, 0.9, 1);
    dot3(6.9, 0.2, 3.6 + bu, F, 11, 4, 0.9, 0);
    // Black belt tie ends dangling front
    cap(7.4, 1.2, -1.8 + bu * 0.5, 8.2, 2.4, -7.2 + bu * 0.5, 1.2, 1.0, [M, m], 11, 4);
    cap(7.4, -1.2, -1.8 + bu * 0.5, 8.2, -2.4, -6.5 + bu * 0.5, 1.2, 1.0, [M, m], 11, 4);

    // 4. Fighting guard & punching fists!
    cap(0, -7.4, 4.5 + bu, 11.2 + punch, -6.2, 2.5 + bu, 2.6, 2.4, [f, F], 15, 8);
    ell(12.2 + punch, -6.2, 2.6 + bu, 3.0, 2.9, 2.8, [f, F], 15, 8);
    cap(0, 7.6, 4.5 + bu, 8.2 - punch * 0.6, 5.8, 1.2 + bu, 2.8, 2.4, [B, A, W], 16, 8);
    ell(9.5 - punch * 0.6, 5.5, 1.0 + bu, 3.1, 3.0, 2.8, [f, F], 16, 8);

    // 5. Determined chibi head + spiky dark hair + red headband!
    chibiHead(0.5, 0, 15.2 + bu, 10.6, [f, F], [H, h], 10, 12, blink, R, r, P, 3, 1, 0, { shine: h });
    cap(-3, 7, 23 + bu, -5, 10, 28 + bu, 2.5, 0.7, [H, h], 12, 0);
    cap(-2, 0, 24.5 + bu, -3, 0, 30.0 + bu, 2.8, 0.8, [H, h], 12, 0);
    cap(-3, -7, 23 + bu, -4, -9, 27.5 + bu, 2.3, 0.7, [H, h], 12, 0);
    cyl(0.4, 0, 19.6 + bu, 0.4, 0, 21.8 + bu, 11.2, 11.2, [R, r], 12, 0);
  
    return finish();
  };
})();
return martialartist_iso;
},
function(){
const musketeer_iso = (() => {
  // 銃士　12fps・48コマ
  const _S = 82, _N = 48, _NN = _S * _S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = new Uint32Array(img.data.buffer);
  const _PAL = new Uint32Array([0x0,0xff281725,0xfffdfeff,0xfff9efe8,0xffdfc8b8,0xffae8f7c,0xff4d2b1f,0xff7d4935,0xffc46428,0xffff9e5a,0xff7a3e1b,0xff1e98d9,0xff54d3ff,0xff223359,0xff35528a,0xff26457a,0xff3e6bb3,0xffb3daff,0xff7ea5e6,0xff808aff]);
  const K=1,W=2,A=3,B=4,C=5,N=6,n=7,U=8,u=9,d=10,G=11,Y=12,J=13,j=14,H=15,h=16,F=17,f=18,P=19;
  const zBuf = new Float32Array(_NN);
  const cBuf = new Uint8Array(_NN);
  const pBuf = new Uint8Array(_NN);
  const fBuf = new Uint8Array(_NN);
  const oBuf = new Uint8Array(_NN);
  const _INF = -1e9;
  const _GLOW = 0;
  const _CZ = 2.6;

  let _cx = 42, _cy = 47, _sc = 1.18;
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
  setCam(35, 27, 1.18, 42, 47);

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

    const breath = Math.sin(ph) * 0.8;
    const blink = t >= 22 && t <= 24;
    const pw = Math.sin(ph) * 2.4;

    // 1. Tall brown leather boots with cuffs!
    chibiLegs([J, j], [J, j, h], 13, 14, 0, 0, 1, -4);
    cyl(-0.4, -3.7, -7.2, -0.4, -3.7, -5.2, 4.1, 4.3, [J, j, h], 13, 0);
    cyl(0.6, 3.9, -8.2, 0.6, 3.9, -6.2, 4.3, 4.5, [J, j, h], 14, 0);

    // 2. Blue musketeer tabard coat + white lace collar + gold cross!
    cyl(0, 0, -5.5 + breath * 0.2, 0, 0, 6.8 + breath, 8.6, 6.6, (nl, hf) => {
      if (hf < 0.14) return Y;
      if (hf > 0.22 && hf < 0.34) return J;
      return nl > 0.5 ? u : nl > 0.12 ? U : d;
    }, 11, 8);
    // White lace collar & gold chest cross
    cyl(0, 0, 5.2 + breath, 0, 0, 7.6 + breath, 7.6, 5.8, [B, A, W], 11, 0);
    dot3(7.6, 0, -2.0 + breath * 0.2, Y, 11, 4, 1.0, 1);
    for (let u = -0.5; u <= 4.0; u += 1.3) dot3(7.0, 0, u + breath, Y, 11, 4, 0.9, 0);
    for (let r = -2.4; r <= 2.4; r += 1.2) dot3(7.0, r, 2.0 + breath, Y, 11, 4, 0.9, 0);

    // 3. Arms with white lace cuffs (no weapon!)
    chibiArms([d, U, u], [f, F], 15, 16, 4.2 + breath, [2.2, -9.2, -4.8 + breath], [2.6, 9.6, -5.2 + breath]);
    ell(2.0, 9.2, -4.0 + breath, 2.9, 2.9, 1.4, [B, A, W], 16, 0);

    // 4. Gallant chibi face + chestnut hair
    chibiHead(0.5, 0, 15.0 + breath, 10.2, [f, F], [H, h], 10, 12, blink, U, u, P, 1, 0, 0, { longSide: true });

    // 5. Large sweeping white plume feather waving left!
    tube([[-3, 8, 22.8 + breath], [-8, 16, 26.2 + breath + pw * 0.5], [-13, 22, 23.0 + breath + pw]], 3.2, 1.6, [B, A, W], 25, 8);

    // 6. Wide-brimmed navy musketeer hat with gold band!
    cyl(-0.2, 0, 20.6 + breath, -0.2, 0, 21.8 + breath, 16.5, 16.5, [N, n], 22, 8); // wide brim
    cyl(-0.4, 0, 21.6 + breath, -0.8, 0, 28.5 + breath, 10.4, 7.6, [N, n], 23, 8);
    cyl(-0.4, 0, 21.6 + breath, -0.4, 0, 23.4 + breath, 10.7, 10.7, [G, Y], 23, 0);
  
    return finish();
  };
})();
return musketeer_iso;
},
function(){
const pirateapprentice_iso = (() => {
  // 海賊見習い　12fps・48コマ
  const _S = 80, _N = 48, _NN = _S * _S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = new Uint32Array(img.data.buffer);
  const _PAL = new Uint32Array([0x0,0xff281725,0xfffdfeff,0xfff9efe8,0xffdfc8b8,0xff59301e,0xff945234,0xff3420c9,0xff6c5cff,0xff223c6b,0xff385d9e,0xff2fbfff,0xff1d2b4a,0xffb3daff,0xff7ea5e6,0xff808aff]);
  const K=1,W=2,A=3,B=4,N=5,n=6,R=7,r=8,J=9,j=10,G=11,H=12,F=13,f=14,P=15;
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

    const hop = Math.abs(Math.sin(ph * 2)) * 2.2;
    const blink = t >= 20 && t <= 22;
    const bu = -hop;

    // 1. Red bandana knot tails fluttering left (thick 3D tubes!)
    const bw = Math.sin(ph * 2) * 2.6;
    tube([[-5, 8, 20.0 + bu], [-12, 16, 18.8 + bu + bw * 0.4], [-17, 22, 16.5 + bu + bw]], 2.2, 1.3, [R, r], 20, 8);
    tube([[-5, 7, 17.6 + bu], [-10, 14, 15.8 + bu + bw * 0.3], [-14, 19, 13.0 + bu + bw * 0.8]], 1.7, 0.9, [R, r], 20, 0);

    // 2. Navy cropped pants & chunky brown boots
    chibiLegs([N, n], [J, j], 13, 14, 0, 0, 0, -4 + bu * 0.4);

    // 3. White & navy striped shirt + clean open brown leather vest + gold buckle!
    cyl(0, 0, -5 + bu * 0.4, 0, 0, 6.8 + bu, 7.4, 6.5, (nl, hf, hit, ang) => {
      if (hf < 0.22) return J;
      if (Math.abs(ang - 1.57) > 0.42 && Math.abs(ang - 1.57) < 2.2) return nl > 0.28 ? j : J;
      return Math.floor(hf * 8) % 2 === 0 ? (nl > 0.2 ? A : B) : (nl > 0.2 ? n : N);
    }, 11, 8);
    dot3(7.4, 0.2, -3.5 + bu * 0.4, G, 11, 4, 1.0, 1);

    // 4. Cheerful arms (no weapons!)
    chibiArms((nl, hf) => Math.floor(hf * 5) % 2 === 0 ? A : N, [f, F], 15, 16, 4.4 + bu, [3.0, -9.5, -3.5 + bu], [3.2, 10.0, -4.0 + bu]);

    // 5. Energetic chibi head + peeking hair + gold earring + red bandana!
    chibiHead(0.5, 0, 15.2 + bu, 10.6, [f, F], [H, J], 10, 12, blink, J, j, P, 2, 0, 0, {});
    dot3(0.5, 10.8, 12.2 + bu, G, 10, 4, 1.2, 0);
    ell(-0.8, 0, 19.6 + bu, 11.4, 11.6, 7.8, (nl, hf, hr, hu) => hu < -0.18 ? 0 : pick([R, r], nl), 12, 8);
    cyl(0.2, 0, 19.2 + bu, 0.2, 0, 21.0 + bu, 11.3, 11.3, [R, r], 12, 0);
    dot3(6.5, 5.5, 22.8 + bu, W, 12, 4, 1.2, 0);
    dot3(5.0, -4.5, 23.2 + bu, W, 12, 4, 1.2, 0);
  
    return finish();
  };
})();
return pirateapprentice_iso;
},
function(){
const travelsage_iso = (() => {
  // 旅の賢者　12fps・48コマ
  const _S = 80, _N = 48, _NN = _S * _S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = new Uint32Array(img.data.buffer);
  const _PAL = new Uint32Array([0x0,0xff281725,0xfffdfeff,0xfff9efe8,0xffdfc8b8,0xffae8f7c,0xff522c1e,0xff80462f,0xffb56d4d,0xff1e98d9,0xff54d3ff,0xff244a7a,0xff3b72b0,0xffa4d4eb,0xffa6ccf7,0xff6b95cf,0xff808aff]);
  const K=1,W=2,A=3,B=4,C=5,N=6,U=7,u=8,G=9,Y=10,J=11,j=12,S=13,F=14,f=15,P=16;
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

    const blink = t >= 26 && t <= 29;
    const sw = Math.sin(ph) * 1.4;

    // 1. Deep navy travel cloak with gold hem & draped shoulder mantle!
    chibiRobe((nl, hf) => hf < 0.12 ? (nl > 0.2 ? Y : G) : (nl > 0.5 ? u : nl > 0.12 ? U : N), [J, j], 11, 13, 7.2, -15.5, 10.6, 6.4, sw);
    cyl(0, 0, 2.5, 0, 0, 7.6, 10.2, 6.4, [N, U, u], 17, 8);
    ell(7.0, 0.4, 4.5, 1.8, 2.0, 2.0, [G, Y], 17, 0);

    // 2. Ancient brown scroll tied with gold ribbon tucked under arm!
    cyl(4.5, 10.5, -1.5, 10.5, 2.0, 2.5, 2.6, 2.6, [J, j], 20, 8);
    ell(10.8, 1.8, 2.6, 1.4, 2.4, 2.4, [S, W], 20, 0);
    dot3(11.6, 1.8, 2.6, J, 20, 4, 1.0, 0);
    cyl(7.2, 6.4, 0.3, 8.2, 5.0, 1.0, 2.75, 2.75, [G, Y], 20, 0);

    // Arm hugging scroll
    chibiArms([N, U, u], [f, F], 15, 16, 4.4, [3.2, -8.8, -3.5], [7.8, 5.8, -1.0]);

    // 3. Wise elderly chibi head + fluffy white hair + bushy brows + long swaying white beard!
    chibiHead(0.5, 0, 15.6, 10.4, [f, F], [B, A, W], 10, 12, blink, N, C, P, 0, 0, 0, { shine: W, longSide: true, backHair: true, backLen: 10 });
    // Long flowing white beard & mustache (swaying gently!)
    cap(7.8, 0.2, 10.6, 8.5 + sw * 0.4, sw * 0.5, -2.5, 5.6, 1.8, [B, A, W], 19, 8);
    ell(8.6, 0.2, 10.6, 2.6, 5.6, 2.0, [A, W], 19, 0);
  
    return finish();
  };
})();
return travelsage_iso;
},
function(){
const innkeeper_iso = (() => {
  // 宿屋の主人　12fps・48コマ
  const _S = 80, _N = 48, _NN = _S * _S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = new Uint32Array(img.data.buffer);
  const _PAL = new Uint32Array([0x0,0xff281725,0xfffdfeff,0xfffaf3ee,0xffdfc8b8,0xffae8f7c,0xff1e335c,0xff30528f,0xff4773ba,0xff1f304f,0xff324d7d,0xffb3daff,0xff7ea5e6,0xff808aff]);
  const K=1,W=2,A=3,B=4,C=5,J=6,j=7,L=8,H=9,h=10,F=11,f=12,P=13;
  const zBuf = new Float32Array(_NN);
  const cBuf = new Uint8Array(_NN);
  const pBuf = new Uint8Array(_NN);
  const fBuf = new Uint8Array(_NN);
  const oBuf = new Uint8Array(_NN);
  const _INF = -1e9;
  const _GLOW = 0;
  const _CZ = 2.6;

  let _cx = 40, _cy = 45, _sc = 1.24;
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
  setCam(35, 27, 1.24, 40, 45);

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

    const wave = Math.sin(ph * 2) * 3.2;
    const blink = t >= 18 && t <= 20;

    // 1. Sturdy trousers & brown shoes
    chibiLegs([J, j], [H, J], 13, 14, 0, 0, 0, -4);

    // 2. White shirt + clean open brown vest + swaying white waist apron!
    cyl(0, 0, -4.8, 0, 0, 6.8, 7.6, 6.8, (nl, hf, hit, ang) => {
      if (Math.abs(ang - 1.57) > 0.40 && Math.abs(ang - 1.57) < 2.4 && hf > 0.14) return nl > 0.45 ? L : nl > 0.1 ? j : J;
      return nl > 0.45 ? W : nl > 0.1 ? A : B;
    }, 11, 8);
    dot3(6.9, 2.8, 1.5, L, 11, 4, 0.9, 0); dot3(6.9, 2.8, -0.8, L, 11, 4, 0.9, 0);
    // White waist apron
    cyl(Math.sin(ph) * 0.6, 0, -10.5, 0, 0, -2.5, 8.2, 7.4, (nl, hf) => hf > 0.85 ? B : (nl > 0.45 ? W : nl > 0.1 ? A : B), 17, 8);
    box(7.2, 1.8, -6.2, 1.0, 2.2, 2.0, B, 17, 4);

    // 3. Waving welcoming far arm & relaxed near arm!
    chibiArms([B, A, W], [f, F], 15, 16, 4.6, [5.5, -13.2, 13.0 + wave], [2.4, 9.6, -4.8]);

    // 4. Warm cheerful chibi head!
    chibiHead(0.5, 0, 15.6, 10.6, [f, F], [H, h, L], 10, 12, blink, J, j, P, 2, 0, 0, { shine: L });
  
    return finish();
  };
})();
return innkeeper_iso;
},
function(){
const weaponshopkeeper_iso = (() => {
  // 武器屋の店主　12fps・48コマ
  const _S = 80, _N = 48, _NN = _S * _S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = new Uint32Array(img.data.buffer);
  const _PAL = new Uint32Array([0x0,0xff281725,0xfffdfeff,0xfffaf3ee,0xffdfc8b8,0xff183059,0xff2a4e8c,0xff4675c2,0xff52423b,0xff7d665d,0xff182238,0xff2c3c5e,0xff8fb8f2,0xff5883c7,0xff808aff]);
  const K=1,W=2,A=3,B=4,J=5,j=6,L=7,M=8,m=9,H=10,h=11,F=12,f=13,P=14;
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

    const nod = Math.max(0, Math.sin(ph * 2)) * 2.0;
    const blink = t >= 30 && t <= 32;
    const hu = 15.8 - nod;

    // 1. White twisted hachimaki headband tails hopping behind!
    const tw = Math.sin(ph) * 2.0;
    tube([[-6, 7, 20.5 - nod], [-12, 14, 21.8 - nod + tw * 0.4], [-17, 19, 19.5 - nod + tw]], 2.1, 1.1, [B, A, W], 20, 8);
    tube([[-6, 6, 18.2 - nod], [-10, 12, 17.5 - nod], [-14, 16, 15.2 - nod + tw * 0.6]], 1.7, 0.9, [B, A], 20, 0);

    // 2. Sturdy boots
    chibiLegs([M, m], [H, J], 13, 14, 0, 0, 0, -4);

    // 3. Broad torso & thick brown leather apron!
    cyl(0, 0, -6.5, 0, 0, 7.2 - nod * 0.3, 9.2, 8.6, [M, m], 11, 8);
    box(6.0, 0, -2.5 - nod * 0.15, 3.2, 7.2, 8.2, (nl, fid) => fid === 3 ? L : fid === 2 ? j : J, 17, 8);
    for (const rp of [-4.6, 4.6]) {
      cap(4.8, rp, 5.2 - nod * 0.3, 1.5, rp, 7.5 - nod * 0.3, 1.1, 1.1, [J, j], 17, 0);
      dot3(8.5, rp, 4.8 - nod * 0.3, A, 17, 4, 1.0, 0);
    }

    // 4. Muscular crossed arms right over chest!
    cap(0, -10.5, 3.5 - nod * 0.3, 9.6, 5.8, 0.5 - nod * 0.3, 3.4, 3.1, [f, F], 15, 8);
    cap(0, 10.5, 3.0 - nod * 0.3, 10.2, -5.2, -0.5 - nod * 0.3, 3.5, 3.1, [f, F], 16, 8);
    ell(9.8, 6.2, 0.5 - nod * 0.3, 2.5, 2.5, 2.3, [f, F], 15, 0);

    // 5. Hearty grinning chibi head + twisted white hachimaki!
    chibiHead(0.5, 0, hu, 11.0, [f, F], [H, h], 10, 12, blink, H, h, P, 2, 0, 0, {});
    cyl(0.4, 0, hu + 4.4, 0.4, 0, hu + 6.8, 11.6, 11.6, (nl, hf, hit, ang) => Math.floor((ang + 4) * 3.5) % 2 === 0 ? W : B, 12, 0);
  
    return finish();
  };
})();
return weaponshopkeeper_iso;
},
function(){
const princess_iso = (() => {
  // お姫様　12fps・48コマ
  const _S = 80, _N = 48, _NN = _S * _S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = new Uint32Array(img.data.buffer);
  const _PAL = new Uint32Array([0x0,0xff281725,0xfffdfeff,0xff6a32b8,0xff9962f0,0xffc29eff,0xffe8d9ff,0xff1e98d9,0xff54d3ff,0xffa8f4ff,0xff2088c9,0xff49bef5,0xffa6f2ff,0xffc4e0ff,0xff87aee6,0xff808aff,0xffe0853d,0xffffc082]);
  const K=1,W=2,P=3,E=4,C=5,L=6,G=7,Y=8,y=9,H=10,h=11,l=12,F=13,f=14,R=15,U=16,u=17;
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

    const curtsy = Math.max(0, Math.sin(ph));
    const dip = curtsy * 2.0;
    const spread = curtsy * 2.4;
    const blink = t >= 12 && t <= 14;

    // 1. Fluffy wide pink royal dress expanding on curtsy!
    chibiRobe((nl, hf) => {
      if (hf < 0.14) return L;
      if (hf > 0.65 && hf < 0.76) return Y;
      return nl > 0.5 ? C : nl > 0.12 ? E : P;
    }, [P, E], 11, 13, 7.0 - dip, -15.2, 12.2 + spread, 5.8, Math.sin(ph) * 0.8);
    // Scalloped hem ruffles
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI * 2 / 8;
      ell(Math.cos(a) * (11.2 + spread), Math.sin(a) * (11.2 + spread), -13.5, 3.2, 3.2, 2.0, [C, L], 11, 0);
    }
    // White heart neckline accent
    dot3(5.8, 0.2, 4.8 - dip, L, 11, 4, 1.0, 1);

    // 2. Both cute arms holding & lifting skirt edges in curtsy!
    chibiArms([C, L, W], [f, F], 15, 16, 4.6 - dip, [4.5, -11.8 - spread * 0.5, -4.5], [4.8, 12.2 + spread * 0.5, -5.0]);

    // 3. Adorable chibi head + long golden hair + sparkling gold tiara!
    chibiHead(0.5, 0, 15.6 - dip, 10.6, [f, F, W], [H, h, l], 10, 12, blink, U, u, R, 1, 0, 0, { shine: W, longSide: true, backHair: true, backWave: Math.sin(ph) * 1.4, backLen: 16 });
    // Sparkling gold tiara cleanly visible at front crown
    cyl(2.0, 0, 23.0 - dip, 2.0, 0, 24.8 - dip, 6.2, 6.8, [G, Y, y], 18, 8);
    cap(6.0, 0, 24.5 - dip, 6.6, 0, 29.8 - dip, 1.8, 0.4, [G, Y, y], 18, 0);
    cap(4.6, 4.2, 24.5 - dip, 5.0, 5.0, 28.2 - dip, 1.5, 0.4, [G, Y], 18, 0);
    cap(4.6, -4.2, 24.5 - dip, 5.0, -5.0, 28.2 - dip, 1.5, 0.4, [G, Y], 18, 0);
    dot3(8.0, 0, 25.5 - dip, E, 18, 4, 1.0, 0);
  
    return finish();
  };
})();
return princess_iso;
},
function(){
const prince_iso = (() => {
  // 王子　12fps・48コマ
  const _S = 80, _N = 48, _NN = _S * _S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = new Uint32Array(img.data.buffer);
  const _PAL = new Uint32Array([0x0,0xff281725,0xfffdfeff,0xfff9efe8,0xffdfc8b8,0xffae8f7c,0xff522c1e,0xff8a492f,0xffc77855,0xff2e1a99,0xff422ce6,0xff7870ff,0xff1e98d9,0xff54d3ff,0xffa8f4ff,0xff1f2c42,0xff385078,0xffb3daff,0xff7ea5e6,0xff808aff]);
  const K=1,W=2,A=3,B=4,C=5,N=6,U=7,u=8,R=9,E=10,r=11,G=12,Y=13,y=14,H=15,h=16,F=17,f=18,P=19;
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

    const breath = Math.sin(ph) * 0.8;
    const blink = t >= 26 && t <= 28;

    // 1. Red single-shoulder cape billowing left!
    cape3D(-4.0, 3.5, 6.8 + breath, 5.8, 17.5, 13.0, ph, (nl, u, v) => v > 0.85 ? Y : (nl > 0.45 ? r : nl > 0.08 ? E : R), 20);

    // 2. White tall royal boots with gold cuffs!
    chibiLegs([C, B, A], [C, B, A, W], 13, 14, 0, 0, 1, -4);
    cyl(-0.4, -3.7, -6.5, -0.4, -3.7, -4.8, 4.0, 4.0, [G, Y], 13, 0);
    cyl(0.6, 3.9, -7.5, 0.6, 3.9, -5.8, 4.2, 4.2, [G, Y], 14, 0);

    // 3. Navy & gold royal tunic with diagonal sash & high collar!
    cyl(0, 0, -5.0 + breath * 0.2, 0, 0, 6.8 + breath, 7.6, 6.6, (nl, hf) => {
      if (hf < 0.14 || hf > 0.85) return nl > 0.2 ? Y : G;
      return nl > 0.5 ? u : nl > 0.12 ? U : N;
    }, 11, 8);
    cap(-1, 5.5, 5.8 + breath, 6.5, -3.8, -1.5 + breath * 0.2, 1.3, 1.1, [G, Y, y], 11, 4);
    // Red shoulder cape clasp
    ell(0, 7.6, 6.2 + breath, 3.4, 3.2, 2.2, [R, E, r], 16, 0);
    dot3(2.8, 9.2, 6.6 + breath, Y, 16, 4, 1.0, 0);

    // 4. Arms (no sword!)
    chibiArms([N, U, u], [f, F], 15, 16, 3.8 + breath, [2.0, -9.2, -4.8 + breath], [2.4, 9.5, -5.2 + breath]);

    // 5. Gallant chibi head + thin gold circlet crown!
    chibiHead(0.5, 0, 15.6 + breath, 10.6, [f, F], [H, h], 10, 12, blink, U, u, P, 1, 0, 0, { shine: h });
    cyl(0.6, 0, 23.0 + breath, 0.6, 0, 25.0 + breath, 6.2, 6.8, [G, Y, y], 18, 8);
    cap(4.8, 0, 24.8 + breath, 5.2, 0, 28.0 + breath, 1.6, 0.4, [G, Y, y], 18, 0);
    dot3(6.8, 0, 24.4 + breath, E, 18, 4, 1.0, 0);
  
    return finish();
  };
})();
return prince_iso;
},
function(){
const cleric_iso = (() => {
  // 僧侶　12fps・48コマ
  const _S = 80, _N = 48, _NN = _S * _S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = new Uint32Array(img.data.buffer);
  const _PAL = new Uint32Array([0x0,0xff281725,0xfffdfeff,0xfffaf3ee,0xffdfc8b8,0xffae8f7c,0xff1e98d9,0xff54d3ff,0xffa8f4ff,0xff30527a,0xff4c7eb3,0xffb3daff,0xff7ea5e6,0xff808aff,0xffdb8840,0xffffc482]);
  const K=1,W=2,A=3,B=4,C=5,G=6,Y=7,y=8,H=9,h=10,F=11,f=12,P=13,U=14,u=15;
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

    const pray = Math.sin(ph);
    const sh = pray * 1.1;
    const closed = t >= 10 && t <= 26;

    // 1. White hood draped down back
    ell(-5.5, 0, 8.8 + sh, 6.0, 7.6, 5.2, [B, A, W], 20, 8);

    // 2. Long white & gold vestments with gold stole & cross straight down the front!
    chibiRobe((nl, hf, hit, ang) => {
      if (hf < 0.12) return nl > 0.2 ? Y : G;
      if (hf < 0.20) return Y;
      if (Math.abs(ang - 1.57) < 0.28 && hf > 0.12) return nl > 0.2 ? y : Y;
      return nl > 0.5 ? W : nl > 0.12 ? A : B;
    }, [H, h], 11, 13, 7.2 + sh, -15.5, 10.6, 6.2, 0);
    for (let u = -7.2; u <= -2.2; u += 1.4) dot3(9.4, 0, u, G, 11, 4, 1.2, 0);
    for (let r = -2.2; r <= 2.2; r += 1.1) dot3(9.4, r, -4.4, G, 11, 4, 1.2, 0);

    // 3. Sleeves meeting calmly in prayer at chest!
    chibiArms([B, A, W], [f, F], 15, 16, 4.6 + sh, [8.2, -2.0, 1.0 + sh], [8.2, 2.0, 0.8 + sh]);
    dot3(10.6, 0, 1.0 + sh, K, 16, 4, 1.2, 0);

    // 4. Serene chibi head closing & opening eyes!
    chibiHead(0.5, 0, 15.8 + pray * 0.6, 10.5, [f, F, W], [H, h], 10, 12, closed, U, u, P, 1, 0, 0, { shine: h, longSide: true });
    dot3(6.2, 7.2, 18.8 + pray * 0.6, Y, 12, 4, 1.2, 1);
  
    return finish();
  };
})();
return cleric_iso;
}
]);
