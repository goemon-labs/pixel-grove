window.pixelBatch("2451-iso",[
function(){
const succubus_iso = (() => {
  // サキュバス　12fps・48コマ
  const _S = 82, _N = 48, _NN = _S * _S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = new Uint32Array(img.data.buffer);
  const _PAL = new Uint32Array([0x0,0xff281725,0xfffdfeff,0xfff0d9ff,0xffd8baf3,0xffaa82cf,0xff3a1b2e,0xff61294a,0xff963e74,0xffd464a5,0xffffa4d7,0xff301424,0xff54223d,0xff8a3563,0xff622dc8,0xff9966ff,0xff2fbfff,0xff8af2ff,0xff9e5982]);
  const K=1,W=2,P=3,F=4,f=5,B=6,D=7,M=8,U=9,L=10,H=11,h=12,v=13,R=14,r=15,G=16,Y=17,C=18;
  const zBuf = new Float32Array(_NN);
  const cBuf = new Uint8Array(_NN);
  const pBuf = new Uint8Array(_NN);
  const fBuf = new Uint8Array(_NN);
  const oBuf = new Uint8Array(_NN);
  const _INF = -1e9;
  const _GLOW = 0;
  const _CZ = 2.6;

  let _cx = 43, _cy = 45, _sc = 1.22;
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
  setCam(35, 27, 1.22, 43, 45);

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
    const flap = Math.sin(ph * 2) * 3.5;
    const wag = Math.sin(ph) * 3.2;
    const blink = (t >= 20 && t <= 22) || (t >= 44 && t <= 45);
    const bu = bob;

    batWing(-4, -5, 5 + bu, -1, 17, 15, flap * 0.75, [D, M, U], (nl, u, v) => v < 0.2 ? L : u > 0.6 ? M : D, 20);
    batWing(-4, 5, 5 + bu, 1, 20, 17, flap, [M, U, L], (nl, u, v) => v < 0.2 ? L : u > 0.6 ? U : M, 21);

    tube([
      [-3, 1, -6 + bu], [-10, 6, -11 + bu], [-14, 13, -13 + bu + wag * 0.3],
      [-14, 19, -9 + bu + wag * 0.6], [-11, 22, -2 + bu + wag]
    ], 1.6, 0.95, [B, D, M, U], 22, 8);
    const htf = -11, htr = 22.5, htu = 0 + bu + wag;
    ell(htf, htr - 1.7, htu + 1.2, 1.5, 2.0, 2.0, [R, r], 23, 0);
    ell(htf, htr + 1.7, htu + 1.2, 1.5, 2.0, 2.0, [R, r], 23, 0);
    cyl(htf, htr, htu + 0.5, htf, htr, htu - 3.6, 2.9, 0.4, [R, r], 23, 0);
    dot3(htf + 1.6, htr + 1.5, htu + 1.8, W, 23, 4, 0.9, 0);

    chibiLegs([f, F, P], [B, D, M, U], 15, 17, 1.5, 0.5, 0, -4 + bu);

    cyl(0, 0, -6.5 + bu, 0, 0, 6.8 + bu, 8.8, 5.4, (nl, hf) => {
      if (hf < 0.14) return nl > 0.3 ? Y : G;
      return nl > 0.55 ? U : nl > 0.2 ? M : nl > -0.1 ? D : B;
    }, 11, 8);
    dot3(5.8, 0.5, 2.5 + bu, r, 11, 4, 0.9, 1);
    dot3(5.9, 0.5, 1.8 + bu, R, 11, 4, 0.9, 0);

    chibiArms([f, F, P], [f, F, P], 13, 14, 5.0 + bu, [2.8, -8.5, -1.0 + bu], [3.2, 9.2, -1.8 + bu]);
    tube([[-1, 6.8, 21.5 + bu], [-2, 10.2, 25.5 + bu], [0, 11.4, 29.5 + bu]], 2.1, 0.65, [B, D, C], 30, 8);
    tube([[-1, -6.8, 21.5 + bu], [-2, -10.2, 25.5 + bu], [0, -11.4, 29.5 + bu]], 2.0, 0.6, [B, D, C], 31, 8);

    chibiHead(0.5, 0, 15.2 + bu, 10.6, [f, F, P], [H, h, v, L], 10, 12, blink, R, r, r, 1, 0, 0, { shine: L, longSide: true, backHair: true, backWave: Math.sin(ph) * 1.4, backLen: 14 });

    const sp = (t % 24) / 24;
    if (sp < 0.8) {
      const su = 19 + bu + sp * 4.0;
      dot3(8, -12, su, r, 250, 18, 2.0, 0);
      if (sp < 0.5) { dot3(8, -13, su + 1, r, 250, 18, 2.0, 0); dot3(8, -11, su + 1, r, 250, 18, 2.0, 0); dot3(8, -12, su - 1, R, 250, 18, 2.0, 0); }
    }
  
    return finish();
  };
})();
return succubus_iso;
},
function(){
const mechdrone_iso = (() => {
  // メカドローン　12fps・48コマ
  const _S = 80, _N = 48, _NN = _S * _S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = new Uint32Array(img.data.buffer);
  const _PAL = new Uint32Array([0x0,0xff281725,0xfffdfeff,0xfff4e6dc,0xffd9c2b2,0xffae8f7c,0xff785c4d,0xff564239,0xff3d2ee6,0xff756eff,0xff28198f,0xfff0881f,0xffffd269,0xfffff8d6,0xff2fbfff]);
  const K=1,W=2,A=3,B=4,C=5,D=6,M=7,R=8,r=9,d=10,U=11,u=12,L=13,G=14;
  const zBuf = new Float32Array(_NN);
  const cBuf = new Uint8Array(_NN);
  const pBuf = new Uint8Array(_NN);
  const fBuf = new Uint8Array(_NN);
  const oBuf = new Uint8Array(_NN);
  const _INF = -1e9;
  const _GLOW = 0;
  const _CZ = 2.6;

  let _cx = 42, _cy = 39, _sc = 1.22;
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
  setCam(36, 27, 1.22, 42, 39);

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
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const thr = 8 + Math.sin(ph * 4) * 3.0;
    const bu = bob;

    // 1. Blue thruster flame underneath (no black outline via fl=2? keep crisp U rim by drawing outer cone in U!)
    cyl(0, 0, -14 + bu - thr, 0, 0, -12 + bu, 0.8, 5.2, (nl, hf) => hf > 0.65 ? L : hf > 0.32 ? u : U, 20, 4);
    cyl(0, 0, -12 + bu, 0, 0, -9 + bu, 6.2, 5.0, [M, D, C, B], 21, 8);

    // 2. Far mini-wing (-r)
    plate([
      [-2, -11, 2 + bu], [-10, -21, 7 + bu], [-13, -22, 4 + bu], [-8, -14, -3 + bu]
    ], 1.1, (nl, u, v) => v < 0.3 ? A : v < 0.5 ? B : C, 22, 8);
    cap(-3, -12, 1 + bu, -10, -20, 4 + bu, 0.9, 0.6, [U, u], 22, 4);

    // 3. Spherical white-grey recon hull
    ell(0, 0, 2 + bu, 13.5, 13.5, 12.8, (nl, hf, hr, hu) => {
      if (Math.abs(hu + 0.14) < 0.10) return D; // equatorial seam
      if (hu < -0.58 && Math.abs(hr) < 0.72) return C;
      return pick([C, B, A, W], nl);
    }, 10, 8);

    // 4. Top antenna nub with pulsing red beacon
    cap(-3, 2, 14 + bu, -5, 4, 21 + bu, 1.3, 0.9, [D, C], 15, 0);
    ell(-5, 4, 21.5 + bu, 2.2, 2.2, 2.2, pulse > 0.5 ? [R, r, W] : [d, R], 15, 4);

    // 5. Recessed front red cyclops lens (facing front-right!)
    ell(11.6, 0, 2.6 + bu, 3.0, 6.4, 6.4, [M, D, C], 12, 8);
    ell(13.0, 0, 2.6 + bu, 2.2, 4.4, 4.4, (nl, hf, hr, hu) => {
      const dd = hr * hr + hu * hu;
      if (dd < 0.20) return pulse > 0.45 ? W : r;
      if (dd < 0.56) return r;
      return hr > 0.2 || hu < -0.2 ? d : R;
    }, 12, 4);
    dot3(15.2, 1.4, 4.2 + bu, W, 12, 4, 1.0, 0);
    if (pulse > 0.65) spark3(15.8, -1.0, 3.2 + bu, 1, W, r);

    // 6. Near sleek angled mini-wing (+r) with blue accent stripe & hinge turbine
    plate([
      [-1, 11.5, 2.5 + bu], [-11, 24.5, 8.5 + bu], [-14.5, 25.5, 5.0 + bu],
      [-9, 17, -3.5 + bu], [-2, 12, -2 + bu]
    ], 1.2, (nl, u, v) => v < 0.25 ? W : v < 0.55 ? A : B, 23, 8);
    cap(-2, 12.5, 1.5 + bu, -11, 23.5, 5.0 + bu, 1.0, 0.7, [U, u], 23, 4);
    ell(-1, 13.0, 1.5 + bu, 3.4, 2.4, 3.4, [D, C, A], 24, 8);
    dot3(-1, 15.6, 1.5 + bu, G, 24, 4, 0.8, 0);

    // Small thruster exhaust sparkle
    if (t % 12 < 6) dot3(-3, 5, -14 + bu - thr * 0.5, u, 250, 18, 2.0, 0);
    else dot3(3, -5, -14 + bu - thr * 0.6, L, 250, 18, 2.0, 0);
  
    return finish();
  };
})();
return mechdrone_iso;
},
function(){
const autoturret_iso = (() => {
  // 砲台タレット　12fps・48コマ
  const _S = 80, _N = 48, _NN = _S * _S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = new Uint32Array(img.data.buffer);
  const _PAL = new Uint32Array([0x0,0xff281725,0xfffdfeff,0xffe0d1c6,0xffb8a394,0xff8b7464,0xff5e4b40,0xff40332d,0xff68554c,0xff3826d9,0xff7066ff,0xff201380,0xff30b8f2]);
  const K=1,W=2,A=3,B=4,C=5,D=6,M=7,m=8,R=9,r=10,d=11,G=12;
  const zBuf = new Float32Array(_NN);
  const cBuf = new Uint8Array(_NN);
  const pBuf = new Uint8Array(_NN);
  const fBuf = new Uint8Array(_NN);
  const oBuf = new Uint8Array(_NN);
  const _INF = -1e9;
  const _GLOW = 0;
  const _CZ = 2.6;

  let _cx = 38, _cy = 45, _sc = 1.15;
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
  setCam(38, 28, 1.15, 38, 45);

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

    const tilt = Math.sin(ph) * 0.14;
    const blinkOn = (t % 24) < 10;

    for (let k = 0; k < 3; k++) {
      const ang = (k === 0 ? 0.25 : k === 1 ? 2.40 : -1.85);
      const lf = Math.cos(ang) * 17.5, lr = Math.sin(ang) * 17.5;
      cap(Math.cos(ang) * 3, Math.sin(ang) * 3, -2, lf, lr, -18.5, 2.7, 2.2, [D, C, B, A], 1 + k, 8);
      box(lf, lr, -20.0, 4.1, 4.1, 1.9, [D, C, B, A], 1 + k, 0, -ang, 0, 0);
      ell(Math.cos(ang) * 5.8, Math.sin(ang) * 5.8, -4.5, 2.7, 2.7, 2.3, [M, D, C], 1 + k, 0);
    }
    cyl(0, 0, -6, 0, 0, 2, 7.6, 6.2, [D, C, B, A], 5, 8);
    dot3(6.6, 3.0, -2, G, 5, 4, 0.8, 0);
    dot3(6.6, -3.0, -2, G, 5, 4, 0.8, 0);

    const dy = Math.sin(tilt) * 19.5;
    const dx = Math.cos(tilt) * 19.5;
    for (const rOff of [-3.6, 3.6]) {
      cyl(6, rOff, 9, 6 + dx, rOff, 9 + dy, 2.6, 2.3, [M, m, C], 8 + (rOff > 0 ? 1 : 0), 8);
      cyl(6 + dx * 0.86, rOff, 9 + dy * 0.86, 6 + dx * 1.04, rOff, 9 + dy * 1.04, 3.3, 3.3, [M, D, B], 8 + (rOff > 0 ? 1 : 0), 0);
      ell(6 + dx * 1.05, rOff, 9 + dy * 1.05, 0.8, 1.5, 1.5, K, 8 + (rOff > 0 ? 1 : 0), 4);
    }
    box(-1.5, 0, 10, 10.5, 9.5, 7.8, (nl, fid) => fid === 3 ? A : fid === 2 ? B : fid === 1 ? (nl > 0.4 ? B : C) : D, 10, 8);
    box(-2.5, 11.2, 9.5, 6.2, 2.4, 5.2, (nl, fid) => fid === 3 ? B : fid === 2 ? C : D, 11, 8);
    dot3(-6.0, 13.8, 12.2, A, 11, 4, 0.8, 0); dot3(1.0, 13.8, 12.2, A, 11, 4, 0.8, 0);
    dot3(-6.0, 13.8, 7.2, D, 11, 4, 0.8, 0); dot3(1.0, 13.8, 7.2, D, 11, 4, 0.8, 0);
    box(9.2, 0, 10, 1.8, 7.6, 6.8, (nl, fid) => fid === 3 ? A : B, 12, 8);

    box(-2.0, 0, 20.0, 5.8, 5.6, 3.0, (nl, fid) => fid === 3 ? B : fid === 2 ? C : D, 14, 8);
    ell(4.0, 0, 20.0, 3.5, 3.5, 3.3, blinkOn ? [R, r, W] : [d, R, r], 15, 0);
    dot3(6.8, 1.8, 21.5, W, 15, 4, 1.2, 0);
    if (blinkOn && (t % 12) < 6) spark3(9.5, -5.0, 23.0, 1, W, r);
  
    return finish();
  };
})();
return autoturret_iso;
},
function(){
const cyberhound_iso = (() => {
  // サイバー番犬　12fps・48コマ
  const _S = 82, _N = 48, _NN = _S * _S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = new Uint32Array(img.data.buffer);
  const _PAL = new Uint32Array([0x0,0xff281725,0xfffdfeff,0xff382b26,0xff59443c,0xff7d6359,0xffbda595,0xffebd8cc,0xffe8a800,0xffffe548,0xfffffcd4,0xff5942ff]);
  const K=1,W=2,B=3,D=4,M=5,S=6,A=7,C=8,c=9,L=10,R=11;
  const zBuf = new Float32Array(_NN);
  const cBuf = new Uint8Array(_NN);
  const pBuf = new Uint8Array(_NN);
  const fBuf = new Uint8Array(_NN);
  const oBuf = new Uint8Array(_NN);
  const _INF = -1e9;
  const _GLOW = 0;
  const _CZ = 2.6;

  let _cx = 42, _cy = 45, _sc = 1.22;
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
  setCam(40, 27, 1.22, 42, 45);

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

    const bob = Math.sin(ph) * 1.6;
    const scan = Math.sin(ph * 2);
    const bu = bob;

    // 1. Angular silver whip tail
    const tw = Math.sin(ph) * 2.2;
    tube([[-15, 0, 3 + bu], [-22, 3, 10 + bu + tw * 0.5], [-26, 5, 16 + bu + tw]], 1.8, 0.9, [M, S, A], 20, 8);

    // 2. Four articulated angular mechanical legs (paws staggered in iso!)
    const drawLeg = (f0, r0, pid, near) => {
      const kneeF = f0 + (f0 < 0 ? -3.5 : 2.5);
      const pawF = f0 + (f0 < 0 ? 0.5 : 1.5);
      cap(f0, r0, -1 + bu, kneeF, r0, -9 + bu * 0.4, near ? 2.8 : 2.5, 2.3, [B, D, M, S], pid, 8);
      ell(kneeF, r0, -9 + bu * 0.4, 2.6, 2.4, 2.5, [D, S, A], pid, 0);
      cap(kneeF, r0, -9 + bu * 0.4, pawF, r0, -17, 2.2, 1.9, [B, D, M], pid, 0);
      box(pawF + 1.4, r0, -17.5, 3.6, 2.4, 1.6, [B, D, S], pid, 8);
      if (near) dot3(kneeF, r0 + 2.4, -9 + bu * 0.4, C, pid, 4, 0.8, 0);
    };
    drawLeg(-10, -5.8, 12, 0);
    drawLeg(9, -5.6, 13, 0);
    drawLeg(-10, 5.8, 14, 1);
    drawLeg(9, 5.6, 15, 1);

    // 3. Sleek mechanical torso (low crouched hound chest!)
    box(-1.5, 0, 1.5 + bu, 14.5, 6.2, 5.4, (nl, fid, pf) => {
      if (fid === 3) return A;
      if (fid === 2) return (Math.abs(pf + 0.15) < 0.12 || Math.abs(pf - 0.3) < 0.12) ? B : (Math.abs(pf + 0.05) < 0.08 ? S : D);
      if (fid === 1) return M;
      return B;
    }, 10, 8);
    // Glowing cyan power core dot on near flank
    dot3(-1, 6.5, 1.5 + bu, C, 10, 4, 0.9, 1);
    dot3(-1, 6.6, 1.5 + bu, c, 10, 4, 1.1, 0);

    // 4. Neck collar + angular armored head + pointed mechanical ears
    box(11.5, 0, 5.5 + bu, 4.2, 4.4, 4.2, (nl, fid) => fid === 3 ? S : D, 11, 8);
    const hf = 17.5, hu = 9.0 + bu;
    box(hf, 0, hu, 6.2, 5.2, 4.4, (nl, fid) => fid === 3 ? A : fid === 2 ? M : fid === 1 ? D : B, 16, 8);
    box(hf + 6.5, 0, hu - 1.5, 4.2, 3.6, 2.5, (nl, fid) => fid === 3 ? S : fid === 2 ? D : B, 16, 8);
    // Jaw seam
    for (let rr = -3; rr <= 3; rr += 1.5) dot3(hf + 10.6, rr, hu - 2.2, K, 16, 4, 0.9, 0);
    // Pointed cyber hound ears!
    cap(hf - 2.2, -3.8, hu + 4.0, hf - 4.5, -5.2, hu + 11.2, 2.2, 0.6, [B, D, S], 17, 8);
    cap(hf - 2.2, 3.8, hu + 4.0, hf - 4.5, 5.2, hu + 11.2, 2.3, 0.6, [D, M, S, A], 18, 8);

    // 5. Glowing cyan visor covering face front + horizontal scanning light!
    box(hf + 5.8, 0, hu + 1.0, 1.2, 5.0, 1.7, (nl, fid, pf, pr) => {
      const dist = Math.abs(pr - scan * 0.75);
      return dist < 0.22 ? L : dist < 0.48 ? c : C;
    }, 16, 4);
  
    return finish();
  };
})();
return cyberhound_iso;
},
function(){
const combatmech_iso = (() => {
  // 戦闘メカ　12fps・48コマ
  const _S = 82, _N = 48, _NN = _S * _S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = new Uint32Array(img.data.buffer);
  const _PAL = new Uint32Array([0x0,0xff281725,0xfffdfeff,0xffd6bda8,0xffa68972,0xff7a5f4c,0xff523d30,0xff362926,0xff6e5953,0xff3c28e0,0xff786eff,0xff2fbfff]);
  const K=1,W=2,A=3,B=4,C=5,D=6,M=7,m=8,R=9,r=10,Y=11;
  const zBuf = new Float32Array(_NN);
  const cBuf = new Uint8Array(_NN);
  const pBuf = new Uint8Array(_NN);
  const fBuf = new Uint8Array(_NN);
  const oBuf = new Uint8Array(_NN);
  const _INF = -1e9;
  const _GLOW = 0;
  const _CZ = 2.6;

  let _cx = 40, _cy = 46, _sc = 1.24;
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
  setCam(37, 27, 1.24, 40, 46);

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

    const dip = (0.5 - 0.5 * Math.cos(ph * 2)) * 2.5;
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    const bu = -dip;

    // 1. Chunky bipedal armored legs & broad mech feet (anchored!)
    for (const [rr, pid] of [[-5.6, 12], [5.8, 13]]) {
      const fOff = rr > 0 ? 1.5 : -0.8;
      cap(fOff - 1, rr, -5 + bu, fOff - 2, rr, -13, 3.8, 3.4, [D, C, B, A], pid, 8);
      box(fOff + 0.8, rr, -9.5 + bu * 0.4, 3.6, 3.6, 2.6, [C, B, A], pid, 8); // knee guard
      box(fOff + 2.0, rr, -16.5, 5.8, 4.4, 2.8, (nl, fid) => fid === 3 ? A : fid === 2 ? B : C, pid, 8);
    }

    // 2. Pelvis block
    box(0, 0, -4.5 + bu, 5.8, 8.2, 3.2, (nl, fid) => fid === 3 ? B : C, 11, 8);
    dot3(6.0, 2.4, -4.5 + bu, Y, 11, 4, 0.9, 0);
    dot3(6.0, -2.4, -4.5 + bu, Y, 11, 4, 0.9, 0);

    // 3. Bulky sloped grey-blue armored torso
    box(0, 0, 5.0 + bu, 8.2, 10.6, 7.6, (nl, fid, pf, pr, pu) => {
      if (fid === 3) return A;
      if (fid === 1 && pu < -0.25) return (Math.floor((pr + 1.5) * 3.5) % 2 === 0 ? Y : D);
      if (fid === 2) return B;
      return fid === 1 ? (nl > 0.35 ? B : C) : D;
    }, 10, 8);
    // Chest grille
    box(8.3, 0, 6.2 + bu, 0.9, 4.4, 2.4, D, 10, 4);
    dot3(9.4, 1.5, 6.2 + bu, B, 10, 4, 0.8, 0);
    dot3(9.4, -1.5, 6.2 + bu, B, 10, 4, 0.8, 0);

    // 4. Raised sensor dome head + glowing red visor eye + antenna
    box(0.8, 0, 15.8 + bu, 6.2, 7.8, 4.4, (nl, fid) => fid === 3 ? A : fid === 2 ? B : C, 15, 8);
    box(7.1, 0, 16.0 + bu, 1.0, 5.4, 1.8, (nl, fid, pf, pr) => {
      if (Math.abs(pr) < 0.25) return glow > 0.55 ? W : r;
      return glow > 0.45 ? r : R;
    }, 15, 4);
    cap(-2.5, 5.8, 19.5 + bu, -3.5, 7.0, 26.5 + bu, 1.0, 0.7, [M, m], 16, 0);
    ell(-3.5, 7.0, 27.0 + bu, 1.5, 1.5, 1.5, glow > 0.5 ? r : R, 16, 4);

    // 5. Heavy arm twin cannons on BOTH arms (no firing flash!)
    for (const [s, pid] of [[-1, 18], [1, 19]]) {
      box(0.5, s * 13.5, 6.0 + bu, 5.2, 4.2, 5.2, (nl, fid) => fid === 3 ? A : fid === 2 ? B : C, pid, 8);
      for (const uo of [-2.2, 2.2]) {
        cyl(5.2, s * 13.5, 5.8 + bu + uo, 15.2, s * 13.5, 5.8 + bu + uo, 1.7, 1.6, [M, m], pid, 8);
        dot3(14.5, s * 13.5 + s * 0.8, 5.8 + bu + uo, glow > 0.5 ? r : R, pid, 4, 1.1, 0);
        ell(15.6, s * 13.5, 5.8 + bu + uo, 0.6, 1.1, 1.1, K, pid, 4);
      }
    }
  
    return finish();
  };
})();
return combatmech_iso;
},
function(){
const securitybot_iso = (() => {
  // 警備ロボット　12fps・48コマ
  const _S = 80, _N = 48, _NN = _S * _S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = new Uint32Array(img.data.buffer);
  const _PAL = new Uint32Array([0x0,0xff281725,0xfffdfeff,0xfff9efe8,0xffdfc8b8,0xffb59682,0xff403028,0xff695146,0xffffd040,0xff3824e6,0xff7a70ff,0xff221494]);
  const K=1,W=2,A=3,B=4,C=5,M=6,m=7,U=8,R=9,r=10,d=11;
  const zBuf = new Float32Array(_NN);
  const cBuf = new Uint8Array(_NN);
  const pBuf = new Uint8Array(_NN);
  const fBuf = new Uint8Array(_NN);
  const oBuf = new Uint8Array(_NN);
  const _INF = -1e9;
  const _GLOW = 0;
  const _CZ = 2.6;

  let _cx = 40, _cy = 46, _sc = 1.32;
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
  setCam(36, 27, 1.32, 40, 46);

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

    const bounce = Math.abs(Math.sin(ph * 2)) * 2.2;
    const spin = ph * 4;
    const beacon = 0.5 + 0.5 * Math.sin(ph * 4);
    const bu = bounce;

    // 1. Thick rolling wheel at bottom (fixed height, spokes spin!)
    cyl(0, -3.6, -11.5, 0, 3.6, -11.5, 8.6, 8.6, (nl, hf, hit, ang) => {
      if (hit === 2 || hit === 3) {
        const spoke = Math.abs(Math.sin(ang * 2 - spin * 2));
        return spoke > 0.90 ? M : (nl > 0.35 ? A : B);
      }
      return nl > 0.4 ? m : M;
    }, 12, 8);
    ell(0, 4.0, -11.5, 2.5, 1.2, 2.5, [M, C, A], 12, 0);

    // 2. Round glossy white body dome (with neck collar trim!)
    ell(0, 0, 4.5 + bu, 12.8, 12.8, 12.4, (nl, hf, hr, hu) => {
      if (Math.abs(hu + 0.56) < 0.08) return C;
      return pick([C, B, A, W], nl);
    }, 10, 8);

    // 3. Curved black monitor face screen with cute cyan eyes & smile
    box(9.8, 0, 5.5 + bu, 3.6, 8.2, 5.8, (nl, fid) => fid === 3 ? m : M, 11, 8);
    for (const rp of [-3.4, 3.4]) {
      for (let du = -1; du <= 2; du++) dot3(13.6, rp, 5.4 + bu + du * 0.9, du === 2 ? W : U, 11, 4, 1.0, 0);
      dot3(13.6, rp + 0.8, 5.4 + bu, U, 11, 4, 1.0, 0);
    }
    dot3(13.6, 0.4, 2.8 + bu, U, 11, 4, 1.0, 0);
    dot3(13.6, -0.4, 2.8 + bu, U, 11, 4, 1.0, 0);
    // Chest badge light
    dot3(12.2, 0, -2.5 + bu, beacon > 0.5 ? r : R, 10, 4, 1.0, 1);

    // 4. Red rotating siren beacon on top!
    cyl(0, 0, 16.0 + bu, 0, 0, 18.2 + bu, 4.6, 4.2, [C, B, A], 14, 8);
    ell(0, 0, 21.0 + bu, 3.8, 3.8, 4.0, beacon > 0.55 ? [R, r, W] : [d, R, r], 15, 0);
    if (beacon > 0.65) spark3(beacon > 0.85 ? 5.5 : -5.5, 4.5, 22.8 + bu, 2, W, r);

    // 5. Small cute stubby white arms
    chibiArms([C, B, A, W], [C, B, A], 16, 17, 2.8 + bu, [5.5, -13.5, -1.5 + bu], [5.8, 13.8, -2.0 + bu]);
  
    return finish();
  };
})();
return securitybot_iso;
},
function(){
const spacejelly_iso = (() => {
  // 宇宙クラゲ　12fps・48コマ
  const _S = 82, _N = 48, _NN = _S * _S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = new Uint32Array(img.data.buffer);
  const _PAL = new Uint32Array([0x0,0xff33141b,0xfffdfeff,0xff6b1d2e,0xffa6354f,0xffe65c7b,0xffff9eb8,0xffe6b82a,0xffffe874,0xffe696ff]);
  const K=1,W=2,V=3,N=4,U=5,L=6,C=7,c=8,P=9;
  const zBuf = new Float32Array(_NN);
  const cBuf = new Uint8Array(_NN);
  const pBuf = new Uint8Array(_NN);
  const fBuf = new Uint8Array(_NN);
  const oBuf = new Uint8Array(_NN);
  const _INF = -1e9;
  const _GLOW = 0;
  const _CZ = 2.6;

  let _cx = 41, _cy = 37, _sc = 1.32;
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
  setCam(35, 27, 1.32, 41, 37);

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

    const pulse = Math.sin(ph);
    const bob = Math.sin(ph - 0.5) * 1.8;
    const bu = bob;
    const rx = 14.0 + pulse * 1.6;
    const ry = 10.2 - pulse * 0.9;

    // 1. Five well-separated undulating glowing cosmic tentacles with flowing light beads!
    const anchors = [[0, 12.2], [5.2, 6.2], [0, 0], [-5.2, -6.2], [0, -12.2]];
    const lens = [21, 26, 29, 25, 20];
    for (let k = 0; k < 5; k++) {
      const [af, ar] = anchors[k];
      const len = lens[k];
      const bead = ((t * 1.2 + k * 9) % len) / len;
      const pts = [];
      for (let s = 0; s <= 7; s++) {
        const f = s / 7;
        pts.push([
          af - f * 2.0 + Math.sin(ph + f * 3.8 + k * 0.9) * (1.8 + f * 1.5),
          ar + Math.cos(ph + f * 3.4 + k * 1.1) * (1.2 + f * 1.0),
          6 + bu - f * len
        ]);
      }
      for (let s = 0; s < 7; s++) {
        const f = s / 7;
        const isB = Math.abs(f - bead) < 0.14;
        const a = pts[s], b = pts[s + 1];
        cap(a[0], a[1], a[2], b[0], b[1], b[2], f < 0.55 ? 1.25 : 0.85, f < 0.55 ? 1.05 : 0.7,
          isB ? W : (f < 0.35 ? L : (k % 2 === 0 ? c : U)), 20 + k, 8);
      }
    }

    // 2. Round starry cosmic bell dome (translucent cyan rim + frills!)
    ell(0, 0, 12.0 + bu, rx, rx, ry, (nl, hf, hr, hu) => {
      if (hu < -0.22) return 0;
      const dd = hf * hf + hr * hr;
      if (hu < 0.04 || dd > 0.78) return nl > 0.25 ? c : C;
      if (hu > 0.55 && nl > 0.35) return L;
      if (dd < 0.22 && hu < 0.45) return V;
      return nl > 0.35 ? U : N;
    }, 10, 8);
    // Scalloped frilly bottom rim
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI * 2 / 8;
      ell(Math.cos(a) * (rx * 0.78), Math.sin(a) * (rx * 0.78), 9.0 + bu, 3.2, 3.2, 2.3, k % 2 === 0 ? [C, c, L] : [N, U, c], 11, 0);
    }
    // Twinkling stars & sheen inside dome
    const stars = [[-4, 5, 16, W], [4, -4, 17, P], [8, 2, 13, W], [-2, 1, 14, c], [2, 6, 12, L], [-7, -2, 14, P]];
    for (let k = 0; k < stars.length; k++) {
      const [sf, sr, su, sc] = stars[k];
      dot3(sf, sr, su + bu, (t + k * 7) % 24 < 12 ? W : sc, 10, 4, 2.0, 0);
    }
    // Floating cosmic dust
    const dp = (t % 24) / 24;
    if (dp < 0.7) {
      dot3(10, -14, 17 + bu - dp * 5, P, 250, 18, 2.0, 0);
      dot3(-10, 15, 4 + bu - dp * 5, c, 250, 18, 2.0, 0);
    }
  
    return finish();
  };
})();
return spacejelly_iso;
},
function(){
const voidparasite_iso = (() => {
  // 宇宙寄生体　12fps・48コマ
  const _S = 80, _N = 48, _NN = _S * _S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = new Uint32Array(img.data.buffer);
  const _PAL = new Uint32Array([0x0,0xff281725,0xfffdfeff,0xff40162e,0xff752754,0xffb53e84,0xffe86eb8,0xffffb8e5,0xff4a24e0,0xff8a6eff,0xffffe580]);
  const K=1,W=2,P=3,D=4,M=5,U=6,L=7,R=8,r=9,C=10;
  const zBuf = new Float32Array(_NN);
  const cBuf = new Uint8Array(_NN);
  const pBuf = new Uint8Array(_NN);
  const fBuf = new Uint8Array(_NN);
  const oBuf = new Uint8Array(_NN);
  const _INF = -1e9;
  const _GLOW = 0;
  const _CZ = 2.6;

  let _cx = 40, _cy = 45, _sc = 1.36;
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
  setCam(38, 28, 1.36, 40, 45);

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

    const sq = Math.sin(ph);
    const arch = 3.2 + sq * 3.0;
    const span = 17.5 - sq * 2.5;
    const sw = Math.sin(ph) * 2.6;

    // 1. Segmented crawling alien legs (4 pairs!)
    for (let k = 0; k < 4; k++) {
      const pu = k / 3;
      const lf = -span * 0.72 + pu * span * 1.44;
      const lu = -3 + Math.sin(pu * Math.PI) * arch * 0.4;
      const st = Math.sin(ph + k * 1.4) * 1.8;
      for (const s of [-1, 1]) {
        cap(lf, s * 4.5, lu, lf + st, s * 9.5, -10.5, 1.35, 0.9, [P, D, M], 20 + k * 2 + (s > 0 ? 1 : 0), 0);
      }
    }

    // 2. Five rounded glossy carapace segments arching like an inchworm!
    const segs = [[0.0, 5.4], [0.25, 6.8], [0.50, 7.6], [0.75, 7.0], [1.0, 6.6]];
    for (let k = 0; k < segs.length; k++) {
      const [pu, rad] = segs[k];
      const sf = -span * 0.8 + pu * span * 1.6;
      const su = -1 + Math.sin(pu * Math.PI) * arch;
      ell(sf, 0, su, rad * 0.92, rad, rad * 0.88, [P, D, M, U], 10 + k, 8);
      if (k < 4) dot3(sf - 1.5, 2.5, su + rad * 0.72, L, 10 + k, 4, 1.0, 0);
    }

    // 3. Red compound eyes on right-most head segment
    const hf = span * 0.8, hu = -1;
    ell(hf + 4.8, 3.0, hu + 0.8, 2.0, 2.4, 2.6, [R, r], 14, 4);
    dot3(hf + 6.6, 3.4, hu + 2.0, W, 14, 4, 1.1, 0);
    ell(hf + 4.8, -3.0, hu + 1.0, 1.8, 2.2, 2.4, [R, r], 14, 4);
    dot3(hf + 6.4, -2.6, hu + 2.0, W, 14, 4, 1.1, 0);

    // 4. Four thin swaying antennae with bright pink tips
    const ants = [
      [hf + 3, 2.5, hu + 4.5, hf + 7, 6 + sw * 0.4, hu + 15.5],
      [hf + 5, 1.0, hu + 3.0, hf + 14, 4 - sw * 0.5, hu + 11.5],
      [hf + 5, -1.5, hu + 2.5, hf + 16, -2 + sw * 0.6, hu + 6.5],
      [hf + 4, -3.0, hu + 1.0, hf + 14, -6 - sw * 0.4, hu + 2.0]
    ];
    for (let k = 0; k < ants.length; k++) {
      const a = ants[k];
      cap(a[0], a[1], a[2], a[3], a[4], a[5], 0.9, 0.7, [D, M, U], 30 + k, 0);
      ell(a[3], a[4], a[5], 1.25, 1.25, 1.25, [R, r], 30 + k, 4);
    }
  
    return finish();
  };
})();
return voidparasite_iso;
},
function(){
const plasmawisp_iso = (() => {
  // プラズマ球体　12fps・48コマ
  const _S = 80, _N = 48, _NN = _S * _S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = new Uint32Array(img.data.buffer);
  const _PAL = new Uint32Array([0x0,0xff422414,0xfffdfeff,0xfffff9d9,0xffffe26c,0xffffa21f,0xffc95918,0xffff8880]);
  const K=1,W=2,L=3,C=4,B=5,D=6,V=7;
  const zBuf = new Float32Array(_NN);
  const cBuf = new Uint8Array(_NN);
  const pBuf = new Uint8Array(_NN);
  const fBuf = new Uint8Array(_NN);
  const oBuf = new Uint8Array(_NN);
  const _INF = -1e9;
  const _GLOW = 6;
  const _CZ = 2.6;

  let _cx = 40, _cy = 40, _sc = 1.24;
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
  setCam(35, 27, 1.24, 40, 40);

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

    const pulse = Math.sin(ph * 2);
    const rCore = 10.6 + pulse * 1.4;

    // 1. Two continuous crackling 3D diagonal lightning rings rotating opposite directions!
    const drawBoltRing = (af, ar, au, rot, cMain, cHi, pid) => {
      const al = Math.hypot(af, ar, au);
      const nf = af / al, nr = ar / al, nu = au / al;
      let ef = 0 * nu - 1 * nr, er = 1 * nf - 0 * nu, eu = 0 * nr - 0 * nf;
      const el = Math.hypot(ef, er, eu); ef /= el; er /= el; eu /= el;
      const bf = nr * eu - nu * er, br = nu * ef - nf * eu, bu = nf * er - nr * ef;
      const steps = 28, pts = [];
      for (let i = 0; i <= steps; i++) {
        const a = i * Math.PI * 2 / steps + rot;
        const j = Math.sin(a * 6 + rot * 4) * 1.5;
        const rr = 21.0 + j;
        const ca = Math.cos(a) * rr, sa = Math.sin(a) * rr;
        pts.push([ef * ca + bf * sa, er * ca + br * sa, eu * ca + bu * sa]);
      }
      for (let i = 0; i < steps; i++) {
        const p = pts[i], q = pts[i + 1];
        cap(p[0], p[1], p[2], q[0], q[1], q[2], 1.25, 1.25, i % 3 === 0 ? cHi : cMain, pid, 8);
      }
    };
    drawBoltRing(0.55, 0.55, 0.62, ph, B, W, 20);
    drawBoltRing(-0.55, 0.55, 0.62, -ph, C, W, 21);

    // 2. Central glowing white-blue plasma core (true 3D occluded by rings!)
    ell(0, 0, 0, rCore, rCore, rCore, (nl, hf, hr, hu) => {
      const dd = hf * hf + hr * hr + hu * hu;
      if (nl > 0.62 || dd < 0.35) return W;
      if (nl > 0.25) return L;
      if (nl > -0.15) return C;
      return B;
    }, 10, 2);

    // 3. Orbiting crisp spark beads
    for (let k = 0; k < 2; k++) {
      const a = (k === 0 ? ph : -ph) * 2 + k * 2.1;
      const r0 = 21.0;
      if (k === 0) spark3(Math.cos(a) * r0 * 0.72, -Math.cos(a) * r0 * 0.68, Math.sin(a) * r0 * 0.62, 2, W, C);
      else spark3(Math.cos(a) * r0 * 0.72, Math.cos(a) * r0 * 0.68, -Math.sin(a) * r0 * 0.62, 2, W, V);
    }
  
    return finish();
  };
})();
return plasmawisp_iso;
},
function(){
const mutantblob_iso = (() => {
  // 変異アメーバ　12fps・48コマ
  const _S = 80, _N = 48, _NN = _S * _S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = new Uint32Array(img.data.buffer);
  const _PAL = new Uint32Array([0x0,0xff1a2e1a,0xfffdfeff,0xff2f7a1d,0xff39ba39,0xff42f580,0xff82ffd7,0xff26d9ff,0xff99f6ff,0xff188ad9]);
  const K=1,W=2,D=3,M=4,B=5,L=6,Y=7,y=8,O=9;
  const zBuf = new Float32Array(_NN);
  const cBuf = new Uint8Array(_NN);
  const pBuf = new Uint8Array(_NN);
  const fBuf = new Uint8Array(_NN);
  const oBuf = new Uint8Array(_NN);
  const _INF = -1e9;
  const _GLOW = 0;
  const _CZ = 2.6;

  let _cx = 40, _cy = 46, _sc = 1.52;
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
  setCam(36, 28, 1.52, 40, 46);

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

    const w1 = Math.sin(ph), w2 = Math.cos(ph * 2);
    const b1 = t >= 6 && t <= 9;
    const b2 = t >= 22 && t <= 25;
    const b3 = t >= 36 && t <= 39;

    // 1. Squishy low irregular mutant slime mound!
    ell(0, 0, -3, 17.5 + w1 * 1.6, 18.2 - w1 * 1.2, 9.2 - w1 * 0.8, [D, M, B, L], 10, 8);
    ell(-5, 9, 2 + w2 * 1.6, 8.8, 9.4, 7.6 - w1 * 0.8, [D, M, B, L], 10, 0);
    ell(4, -6, 3.5 - w2 * 1.5, 9.4, 9.2, 8.4 + w1 * 1.0, [D, M, B, L], 10, 0);
    ell(13 + w1 * 1.2, 8, -7.5, 7.2, 7.0, 4.4, [D, M, B], 10, 0);
    ell(-13 - w1 * 1.0, -9, -7.5, 6.4, 6.0, 4.2, [D, M, B], 10, 0);

    // Rising glossy slime bubbles on top
    const bubs = [
      [-6, 10, 11.2 + ((t % 24) / 24) * 3.0, 2.8],
      [1, -2, 13.0 + (((t + 8) % 24) / 24) * 3.2, 3.2],
      [8, -10, 10.2 + (((t + 16) % 24) / 24) * 2.8, 2.4]
    ];
    for (let k = 0; k < bubs.length; k++) {
      const [bf, br, bu, rad] = bubs[k];
      ell(bf, br, bu, rad, rad, rad, [M, B, L, W], 15 + k, 0);
    }

    dot3(-6, 11, 7.5, W, 10, 4, 1.8, 1);
    dot3(6, -3, 9.5, W, 10, 4, 1.8, 0);

    // 2. Three clearly visible different-sized yellow eyeballs on the front surface!
    const drawEye = (ef, er, eu, rad, closed, pid) => {
      if (closed) {
        ell(ef + 1.2, er, eu, 1.2, rad, 0.9, K, pid, 4);
        return;
      }
      ell(ef, er, eu, rad * 0.85, rad, rad, [O, Y, y], pid, 8);
      dot3(ef + rad * 0.92, er + 0.5, eu, K, pid, 4, 1.6, rad >= 3.2 ? 1 : 0);
      dot3(ef + rad * 0.80, er + rad * 0.32, eu + rad * 0.36, W, pid, 4, 1.8, 0);
    };
    drawEye(13.2, -3.5, 4.5 - w2 * 0.8, 3.6, b1, 20);
    drawEye(9.2, 11.2, 2.2 + w2 * 0.7, 3.0, b2, 21);
    drawEye(15.8, 4.8, -3.0, 2.3, b3, 22);

    // Cute wavy mouth clearly visible front-right
    dot3(17.5, 2.4, -5.8, K, 10, 4, 2.2, 0);
    dot3(17.8, 0.8, -6.5, K, 10, 4, 2.2, 0);
    dot3(17.5, -0.8, -5.8, K, 10, 4, 2.2, 0);
  
    return finish();
  };
})();
return mutantblob_iso;
}
]);
