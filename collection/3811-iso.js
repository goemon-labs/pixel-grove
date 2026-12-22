window.pixelBatch("3811-iso",[
function(){
const ichthyosaurus_iso = (() => {
  // イクチオサウルス 12fps・24コマ（2:1アイソメ立体）
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = (c) => (0xff000000 | (Math.round(clamp(c[2], 0, 255)) << 16) | (Math.round(clamp(c[1], 0, 255)) << 8) | Math.round(clamp(c[0], 0, 255))) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const DARK = [32, 20, 44], LIGHT = [255, 246, 222];
  const OUT = pack(rgb("#121628"));
  const ramp = (h, dk, lt) => {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, l = lt === undefined ? 0.58 : lt;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.48), b, mix(b, LIGHT, l * 0.48), mix(b, LIGHT, l)].map(pack);
  };
  const ramp5 = (a, b, c, d, e) => [a, b, c, d, e].map(h => pack(rgb(h)));
  const flat = (h) => { const c = pack(rgb(h)); return [c, c, c, c, c]; };
  const solid = (c) => [c, c, c, c, c];

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const mul = (A, B) => [
    A[0]*B[0]+A[1]*B[3]+A[2]*B[6], A[0]*B[1]+A[1]*B[4]+A[2]*B[7], A[0]*B[2]+A[1]*B[5]+A[2]*B[8],
    A[3]*B[0]+A[4]*B[3]+A[5]*B[6], A[3]*B[1]+A[4]*B[4]+A[5]*B[7], A[3]*B[2]+A[4]*B[5]+A[5]*B[8],
    A[6]*B[0]+A[7]*B[3]+A[8]*B[6], A[6]*B[1]+A[7]*B[4]+A[8]*B[7], A[6]*B[2]+A[7]*B[5]+A[8]*B[8]
  ];
  const mv = (M, x, y, z) => [M[0]*x+M[1]*y+M[2]*z, M[3]*x+M[4]*y+M[5]*z, M[6]*x+M[7]*y+M[8]*z];
  const basisZ = (dx, dy, dz) => {
    const l = Math.hypot(dx, dy, dz) || 1;
    const zx = dx / l, zy = dy / l, zz = dz / l;
    let ux = 0, uy = 0, uz = 1;
    if (Math.abs(zz) > 0.92) { ux = 0; uy = 1; uz = 0; }
    let xx = uy * zz - uz * zy, xy = uz * zx - ux * zz, xz = ux * zy - uy * zx;
    const xl = Math.hypot(xx, xy, xz) || 1;
    xx /= xl; xy /= xl; xz /= xl;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return [xx, yx, zx, xy, yy, zy, xz, yz, zz];
  };

  // 光源：左上手前から（上面=明、左面=中、右面=暗）
  const LX = -0.32, LY = 0.56, LZ = 0.76;
  const LL = Math.hypot(LX, LY, LZ);
  const LNX = LX / LL, LNY = LY / LL, LNZ = LZ / LL;
  const shade = (l) => l > 0.70 ? 4 : l > 0.36 ? 3 : l > 0.02 ? 2 : l > -0.38 ? 1 : 0;

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 38.95, OY = 40.05, K = 0.99;

  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    // Ensure CCW winding for consistent outward normals
    let area = 0;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      area += p[0] * q[1] - q[0] * p[1];
    }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = (q[0] - p[0]) * sg, ey = (q[1] - p[1]) * sg;
      const l = Math.hypot(ex, ey) || 1;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) out.push([a, b, 0, d]);
      else if (ax === 1) out.push([a, 0, b, d]);
      else out.push([0, a, b, d]);
    }
    return out;
  }
  function bnd(pts) {
    let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
      if (p[2] < z0) z0 = p[2]; if (p[2] > z1) z1 = p[2];
    }
    return [[(x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5], Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 0.5];
  }
  function pushP(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = o.g || curG || prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0]*c[0]+m[1]*c[1]+m[2]*c[2]+t[0], m[3]*c[0]+m[4]*c[1]+m[5]*c[2]+t[1], m[6]*c[0]+m[7]*c[1]+m[8]*c[2]+t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  const S = {
    view(ox, oy, k) { OX = ox; OY = oy; K = k; },
    grp(v) { curG = v || 0; },
    newG() { return ++gid; },
    xf(M, pivot, T, rest) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || I3;
      curM = M;
      curT = [
        R[0]*p[0]+R[1]*p[1]+R[2]*p[2]-(M[0]*p[0]+M[1]*p[1]+M[2]*p[2])+v[0],
        R[3]*p[0]+R[4]*p[1]+R[5]*p[2]-(M[3]*p[0]+M[4]*p[1]+M[5]*p[2])+v[1],
        R[6]*p[0]+R[7]*p[1]+R[8]*p[2]-(M[6]*p[0]+M[7]*p[1]+M[8]*p[2])+v[2]
      ];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat, g) {
      const pl = [1,0,0,cx+hx, -1,0,0,-(cx-hx), 0,1,0,cy+hy, 0,-1,0,-(cy-hy), 0,0,1,cz+hz, 0,0,-1,-(cz-hz)];
      pushP(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat, g });
    },
    vpr(z0, z1, pts, mat, pat, g) {
      const pl = polyPlanes(pts, 0).concat([[0,0,1,z1],[0,0,-1,-z0]]);
      const all = []; for (const p of pts) { all.push([p[0],p[1],z0],[p[0],p[1],z1]); }
      const [c, r] = bnd(all);
      pushP(0, { pl: pl.flat(), c, r, mat, pat, g });
    },
    fpr(y0, y1, pts, mat, pat, g) {
      const pl = polyPlanes(pts, 1).concat([[0,1,0,y1],[0,-1,0,-y0]]);
      const all = []; for (const p of pts) { all.push([p[0],y0,p[1]],[p[0],y1,p[1]]); }
      const [c, r] = bnd(all);
      pushP(0, { pl: pl.flat(), c, r, mat, pat, g });
    },
    spr(x0, x1, pts, mat, pat, g) {
      const pl = polyPlanes(pts, 2).concat([[1,0,0,x1],[-1,0,0,-x0]]);
      const all = []; for (const p of pts) { all.push([x0,p[0],p[1]],[x1,p[0],p[1]]); }
      const [c, r] = bnd(all);
      pushP(0, { pl: pl.flat(), c, r, mat, pat, g });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, g) {
      const rm = Math.max(r0, r1);
      pushP(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / ((z1 - z0) || 1)], r: Math.hypot(rm, (z1 - z0) * 0.5), mat, pat, g });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, g) {
      pushP(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, g });
    },
    // 任意2点間の丸み付きテーパー円柱（脚・尾・首・角・ひれ）
    seg(a, b, r0, r1, mat, pat, cap = 3, g) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const L = Math.hypot(dx, dy, dz);
      const gg = g || curG || (++gid);
      if (L < 0.05) { S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat, gg); return gg; }
      const pm = curM, pt = curT;
      const B = basisZ(dx, dy, dz);
      const lm = pm ? mul(pm, B) : B;
      const lt = pm ? [pm[0]*a[0]+pm[1]*a[1]+pm[2]*a[2]+pt[0], pm[3]*a[0]+pm[4]*a[1]+pm[5]*a[2]+pt[1], pm[6]*a[0]+pm[7]*a[1]+pm[8]*a[2]+pt[2]] : [a[0], a[1], a[2]];
      curM = lm; curT = lt;
      pushP(1, { c: [0, 0, L * 0.5], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L * 0.5), mat, pat, g: gg });
      if (cap & 1) pushP(2, { c: [0, 0, 0], e: [r0, r0, r0], r: r0, mat, pat, g: gg });
      if (cap & 2) pushP(2, { c: [0, 0, L], e: [r1, r1, r1], r: r1, mat, pat, g: gg });
      curM = pm; curT = pt;
      return gg;
    },
    tube(pts, rFn, mat, pat, g) {
      const gg = g || curG || (++gid);
      for (let i = 0; i < pts.length - 1; i++) {
        const u0 = i / (pts.length - 1), u1 = (i + 1) / (pts.length - 1);
        const r0 = rFn(u0), r1 = rFn(u1);
        const pt = pat ? (lx, ly, lz, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => {
          const L = Math.hypot(pts[i+1][0]-pts[i][0], pts[i+1][1]-pts[i][1], pts[i+1][2]-pts[i][2]) || 1;
          const u = u0 + clamp(lz / L, 0, 1) * (u1 - u0);
          return pat(u, nx, ny, nz, wx, wy, wz, wnx, wny, wnz);
        } : null;
        S.seg(pts[i], pts[i + 1], r0, r1, mat, pt, i === pts.length - 2 ? 3 : 1, gg);
      }
      return gg;
    },
    // 任意3D座標に小さなハイライト点（目の白光・きらめき用）
    glint(x, y, z, cHex) {
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0]*x+m[1]*y+m[2]*z+t[0]; Y = m[3]*x+m[4]*y+m[5]*z+t[1]; Z = m[6]*x+m[7]*y+m[8]*z+t[2]; }
      dots.push([Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z)), pack(rgb(cHex))]);
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx + P[i+1]*dy + P[i+2]*dz;
        const num = P[i+3] - (P[i]*ox + P[i+1]*oy + P[i+2]*oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi+1]; hnz = P[bi+2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx*dx + dy*dy - kk*kk*dz*dz;
      const B = ux*dx + uy*dy - kk*dz*w0;
      const C = ux*ux + uy*uy - w0*w0;
      const D = B*B - A*C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let s0 = sa < sb ? sa : sb, s1 = sa < sb ? sb : sa;
      let cap = false;
      if (A < 0) {
        // Hyperbola branch handling for steep cones
        if (Math.abs(dz) < 1e-9) return false;
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const tmp = za; za = zb; zb = tmp; }
        const zmid = oz + zb * dz;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (Math.hypot(ox + s * dx - q[0], oy + s * dy - q[1]) > q[4] + kk * (zmid - q[2]) + 1e-4) return false;
      } else {
        if (Math.abs(dz) < 1e-9) {
          if (oz < q[2] || oz > q[3]) return false;
          s = s1;
        } else {
          let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
          if (za > zb) { const tmp = za; za = zb; zb = tmp; }
          const lo = s0 > za ? s0 : za;
          if (s1 >= zb) {
            if (zb < lo) return false;
            s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; cap = true;
          } else {
            if (s1 < lo) return false;
            s = s1;
          }
        }
        if (!cap) {
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = Math.hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1;
      const D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex) / rx, ny = (y + s*ey) / ry, nz = (z + s*ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  function render(t) {
    prims = []; dots = []; curM = null; curT = null; curG = 0; gid = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const bx = OX + K * (p.bc[0] - p.bc[1]);
      const by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1.5, ry = K * p.r * 1.2248 + 1.5;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0]*hnx + M[1]*hny + M[2]*hnz;
            ny = M[3]*hnx + M[4]*hny + M[5]*hnz;
            nz = M[6]*hnx + M[7]*hny + M[8]*hnz;
          }
          let r = p.mat;
          if (p.pat) {
            const wx = X0 + hs, wy = Y0 + hs, wz = hs;
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, wx, wy, wz, nx, ny, nz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LNX + ny * LNY + nz * LNZ)];
          lin[i] = r[0];
        }
      }
    }
    const gap = 6.2 / K;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i], id0 = oid[i];
        if ((col[i - 1] && oid[i - 1] !== id0 && dep[i - 1] > d + gap) ||
            (col[i + 1] && oid[i + 1] !== id0 && dep[i + 1] > d + gap) ||
            (col[i - size] && oid[i - size] !== id0 && dep[i - size] > d + gap) ||
            (col[i + size] && oid[i + size] !== id0 && dep[i + size] > d + gap)) {
          px[i] = lin[i];
        } else {
          px[i] = col[i];
        }
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) ||
                 (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (let k = 0; k < dots.length; k++) {
      const q = dots[k];
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }


  const blue = ramp5("#284262", "#446c94", "#6c98c0", "#9ac2e0", "#cee8f8");
  const belly = ramp5("#8fa6be", "#aec2d6", "#d2e2f0", "#e0ecf6", "#fcfeff");
  const eyeRing = flat("#f4c648"), dark = flat("#121628");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const bob = Math.sin(ph) * 2.2;
    const wag = Math.sin(ph - 0.8) * 4.5;
    S.xf(Rz(-0.26), [0, 0, 0], [0, 0, bob]);

    // Crescent vertical tail fluke wagging briskly
    S.xf(mul(Rz(-0.26), Rz(wag * 0.05)), [-22, wag * 0.85, 0], [0, 0, bob], Rz(-0.26));
    S.fpr(-0.85, 0.85, [
      [-20, 2.2], [-25, 11.2], [-29, 12.6], [-25.5, 2.2], [-28.5, -10.4], [-24, -9.8], [-20, -2.0]
    ], blue);
    S.xf(Rz(-0.26), [0, 0, 0], [0, 0, bob]);

    // Sleek curved dorsal fin
    S.fpr(-0.9, 0.9, [[-6, 5.2], [-2, 16.5], [1.5, 14.5], [4.5, 5.2]], blue);

    // Streamlined dolphin-like body
    S.tube([
      [-21, wag * 0.72, 0],
      [-12, wag * 0.25, 0.4],
      [-1, 0, 0.8],
      [9, 0, 0.6],
      [16, 0, -0.4]
    ], u => u < 0.22 ? 2.2 + u * 13 : u < 0.65 ? 5.0 + Math.sin((u - 0.22) / 0.43 * Math.PI * 0.85) * 4.2 : 7.8 - (u - 0.65) * 10.5,
      blue, (u, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => wnz < -0.22 ? belly : blue);

    // Slender pointed beak snout
    S.seg([15, 0, -0.5], [27, 0, -2.2], 3.1, 1.0, blue, (lx, ly, lz, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => wnz < -0.25 ? belly : blue);

    // Sweeping pectoral flippers & small pelvic fins
    for (const sd of [-1, 1]) {
      const g = S.newG();
      S.seg([5.5, sd * 5.2, -2.0], [0.5, sd * 11.4, -7.2], 2.8, 1.4, blue, null, 3, g);
      S.seg([0.5, sd * 11.4, -7.2], [-3.2, sd * 13.8, -9.8], 1.4, 0.6, blue, null, 3, g);
      S.seg([-8.5, sd * 3.8, -2.2], [-11.5, sd * 7.2, -6.2], 1.8, 0.8, blue);
    }

    // Iconic big warm golden-ringed dark round eyes
    for (const sd of [-1, 1]) {
      S.ell(12.2, sd * 5.4, 1.6, 2.7, 0.9, 2.7, eyeRing);
      S.ell(12.4, sd * 5.85, 1.6, 1.75, 0.65, 1.75, dark);
    }
    S.glint(11.9, 6.45, 2.4, "#fcfeff");
    S.glint(12.5, 6.45, 2.4, "#fcfeff");
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return ichthyosaurus_iso;
},
function(){
const dunkleosteus_iso = (() => {
  // ダンクルオステウス 12fps・24コマ（2:1アイソメ立体）
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = (c) => (0xff000000 | (Math.round(clamp(c[2], 0, 255)) << 16) | (Math.round(clamp(c[1], 0, 255)) << 8) | Math.round(clamp(c[0], 0, 255))) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const DARK = [32, 20, 44], LIGHT = [255, 246, 222];
  const OUT = pack(rgb("#18101a"));
  const ramp = (h, dk, lt) => {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, l = lt === undefined ? 0.58 : lt;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.48), b, mix(b, LIGHT, l * 0.48), mix(b, LIGHT, l)].map(pack);
  };
  const ramp5 = (a, b, c, d, e) => [a, b, c, d, e].map(h => pack(rgb(h)));
  const flat = (h) => { const c = pack(rgb(h)); return [c, c, c, c, c]; };
  const solid = (c) => [c, c, c, c, c];

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const mul = (A, B) => [
    A[0]*B[0]+A[1]*B[3]+A[2]*B[6], A[0]*B[1]+A[1]*B[4]+A[2]*B[7], A[0]*B[2]+A[1]*B[5]+A[2]*B[8],
    A[3]*B[0]+A[4]*B[3]+A[5]*B[6], A[3]*B[1]+A[4]*B[4]+A[5]*B[7], A[3]*B[2]+A[4]*B[5]+A[5]*B[8],
    A[6]*B[0]+A[7]*B[3]+A[8]*B[6], A[6]*B[1]+A[7]*B[4]+A[8]*B[7], A[6]*B[2]+A[7]*B[5]+A[8]*B[8]
  ];
  const mv = (M, x, y, z) => [M[0]*x+M[1]*y+M[2]*z, M[3]*x+M[4]*y+M[5]*z, M[6]*x+M[7]*y+M[8]*z];
  const basisZ = (dx, dy, dz) => {
    const l = Math.hypot(dx, dy, dz) || 1;
    const zx = dx / l, zy = dy / l, zz = dz / l;
    let ux = 0, uy = 0, uz = 1;
    if (Math.abs(zz) > 0.92) { ux = 0; uy = 1; uz = 0; }
    let xx = uy * zz - uz * zy, xy = uz * zx - ux * zz, xz = ux * zy - uy * zx;
    const xl = Math.hypot(xx, xy, xz) || 1;
    xx /= xl; xy /= xl; xz /= xl;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return [xx, yx, zx, xy, yy, zy, xz, yz, zz];
  };

  // 光源：左上手前から（上面=明、左面=中、右面=暗）
  const LX = -0.32, LY = 0.56, LZ = 0.76;
  const LL = Math.hypot(LX, LY, LZ);
  const LNX = LX / LL, LNY = LY / LL, LNZ = LZ / LL;
  const shade = (l) => l > 0.70 ? 4 : l > 0.36 ? 3 : l > 0.02 ? 2 : l > -0.38 ? 1 : 0;

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 41.08, OY = 37.34, K = 0.97;

  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    // Ensure CCW winding for consistent outward normals
    let area = 0;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      area += p[0] * q[1] - q[0] * p[1];
    }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = (q[0] - p[0]) * sg, ey = (q[1] - p[1]) * sg;
      const l = Math.hypot(ex, ey) || 1;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) out.push([a, b, 0, d]);
      else if (ax === 1) out.push([a, 0, b, d]);
      else out.push([0, a, b, d]);
    }
    return out;
  }
  function bnd(pts) {
    let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
      if (p[2] < z0) z0 = p[2]; if (p[2] > z1) z1 = p[2];
    }
    return [[(x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5], Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 0.5];
  }
  function pushP(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = o.g || curG || prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0]*c[0]+m[1]*c[1]+m[2]*c[2]+t[0], m[3]*c[0]+m[4]*c[1]+m[5]*c[2]+t[1], m[6]*c[0]+m[7]*c[1]+m[8]*c[2]+t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  const S = {
    view(ox, oy, k) { OX = ox; OY = oy; K = k; },
    grp(v) { curG = v || 0; },
    newG() { return ++gid; },
    xf(M, pivot, T, rest) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || I3;
      curM = M;
      curT = [
        R[0]*p[0]+R[1]*p[1]+R[2]*p[2]-(M[0]*p[0]+M[1]*p[1]+M[2]*p[2])+v[0],
        R[3]*p[0]+R[4]*p[1]+R[5]*p[2]-(M[3]*p[0]+M[4]*p[1]+M[5]*p[2])+v[1],
        R[6]*p[0]+R[7]*p[1]+R[8]*p[2]-(M[6]*p[0]+M[7]*p[1]+M[8]*p[2])+v[2]
      ];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat, g) {
      const pl = [1,0,0,cx+hx, -1,0,0,-(cx-hx), 0,1,0,cy+hy, 0,-1,0,-(cy-hy), 0,0,1,cz+hz, 0,0,-1,-(cz-hz)];
      pushP(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat, g });
    },
    vpr(z0, z1, pts, mat, pat, g) {
      const pl = polyPlanes(pts, 0).concat([[0,0,1,z1],[0,0,-1,-z0]]);
      const all = []; for (const p of pts) { all.push([p[0],p[1],z0],[p[0],p[1],z1]); }
      const [c, r] = bnd(all);
      pushP(0, { pl: pl.flat(), c, r, mat, pat, g });
    },
    fpr(y0, y1, pts, mat, pat, g) {
      const pl = polyPlanes(pts, 1).concat([[0,1,0,y1],[0,-1,0,-y0]]);
      const all = []; for (const p of pts) { all.push([p[0],y0,p[1]],[p[0],y1,p[1]]); }
      const [c, r] = bnd(all);
      pushP(0, { pl: pl.flat(), c, r, mat, pat, g });
    },
    spr(x0, x1, pts, mat, pat, g) {
      const pl = polyPlanes(pts, 2).concat([[1,0,0,x1],[-1,0,0,-x0]]);
      const all = []; for (const p of pts) { all.push([x0,p[0],p[1]],[x1,p[0],p[1]]); }
      const [c, r] = bnd(all);
      pushP(0, { pl: pl.flat(), c, r, mat, pat, g });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, g) {
      const rm = Math.max(r0, r1);
      pushP(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / ((z1 - z0) || 1)], r: Math.hypot(rm, (z1 - z0) * 0.5), mat, pat, g });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, g) {
      pushP(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, g });
    },
    // 任意2点間の丸み付きテーパー円柱（脚・尾・首・角・ひれ）
    seg(a, b, r0, r1, mat, pat, cap = 3, g) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const L = Math.hypot(dx, dy, dz);
      const gg = g || curG || (++gid);
      if (L < 0.05) { S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat, gg); return gg; }
      const pm = curM, pt = curT;
      const B = basisZ(dx, dy, dz);
      const lm = pm ? mul(pm, B) : B;
      const lt = pm ? [pm[0]*a[0]+pm[1]*a[1]+pm[2]*a[2]+pt[0], pm[3]*a[0]+pm[4]*a[1]+pm[5]*a[2]+pt[1], pm[6]*a[0]+pm[7]*a[1]+pm[8]*a[2]+pt[2]] : [a[0], a[1], a[2]];
      curM = lm; curT = lt;
      pushP(1, { c: [0, 0, L * 0.5], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L * 0.5), mat, pat, g: gg });
      if (cap & 1) pushP(2, { c: [0, 0, 0], e: [r0, r0, r0], r: r0, mat, pat, g: gg });
      if (cap & 2) pushP(2, { c: [0, 0, L], e: [r1, r1, r1], r: r1, mat, pat, g: gg });
      curM = pm; curT = pt;
      return gg;
    },
    tube(pts, rFn, mat, pat, g) {
      const gg = g || curG || (++gid);
      for (let i = 0; i < pts.length - 1; i++) {
        const u0 = i / (pts.length - 1), u1 = (i + 1) / (pts.length - 1);
        const r0 = rFn(u0), r1 = rFn(u1);
        const pt = pat ? (lx, ly, lz, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => {
          const L = Math.hypot(pts[i+1][0]-pts[i][0], pts[i+1][1]-pts[i][1], pts[i+1][2]-pts[i][2]) || 1;
          const u = u0 + clamp(lz / L, 0, 1) * (u1 - u0);
          return pat(u, nx, ny, nz, wx, wy, wz, wnx, wny, wnz);
        } : null;
        S.seg(pts[i], pts[i + 1], r0, r1, mat, pt, i === pts.length - 2 ? 3 : 1, gg);
      }
      return gg;
    },
    // 任意3D座標に小さなハイライト点（目の白光・きらめき用）
    glint(x, y, z, cHex) {
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0]*x+m[1]*y+m[2]*z+t[0]; Y = m[3]*x+m[4]*y+m[5]*z+t[1]; Z = m[6]*x+m[7]*y+m[8]*z+t[2]; }
      dots.push([Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z)), pack(rgb(cHex))]);
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx + P[i+1]*dy + P[i+2]*dz;
        const num = P[i+3] - (P[i]*ox + P[i+1]*oy + P[i+2]*oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi+1]; hnz = P[bi+2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx*dx + dy*dy - kk*kk*dz*dz;
      const B = ux*dx + uy*dy - kk*dz*w0;
      const C = ux*ux + uy*uy - w0*w0;
      const D = B*B - A*C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let s0 = sa < sb ? sa : sb, s1 = sa < sb ? sb : sa;
      let cap = false;
      if (A < 0) {
        // Hyperbola branch handling for steep cones
        if (Math.abs(dz) < 1e-9) return false;
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const tmp = za; za = zb; zb = tmp; }
        const zmid = oz + zb * dz;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (Math.hypot(ox + s * dx - q[0], oy + s * dy - q[1]) > q[4] + kk * (zmid - q[2]) + 1e-4) return false;
      } else {
        if (Math.abs(dz) < 1e-9) {
          if (oz < q[2] || oz > q[3]) return false;
          s = s1;
        } else {
          let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
          if (za > zb) { const tmp = za; za = zb; zb = tmp; }
          const lo = s0 > za ? s0 : za;
          if (s1 >= zb) {
            if (zb < lo) return false;
            s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; cap = true;
          } else {
            if (s1 < lo) return false;
            s = s1;
          }
        }
        if (!cap) {
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = Math.hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1;
      const D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex) / rx, ny = (y + s*ey) / ry, nz = (z + s*ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  function render(t) {
    prims = []; dots = []; curM = null; curT = null; curG = 0; gid = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const bx = OX + K * (p.bc[0] - p.bc[1]);
      const by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1.5, ry = K * p.r * 1.2248 + 1.5;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0]*hnx + M[1]*hny + M[2]*hnz;
            ny = M[3]*hnx + M[4]*hny + M[5]*hnz;
            nz = M[6]*hnx + M[7]*hny + M[8]*hnz;
          }
          let r = p.mat;
          if (p.pat) {
            const wx = X0 + hs, wy = Y0 + hs, wz = hs;
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, wx, wy, wz, nx, ny, nz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LNX + ny * LNY + nz * LNZ)];
          lin[i] = r[0];
        }
      }
    }
    const gap = 6.2 / K;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i], id0 = oid[i];
        if ((col[i - 1] && oid[i - 1] !== id0 && dep[i - 1] > d + gap) ||
            (col[i + 1] && oid[i + 1] !== id0 && dep[i + 1] > d + gap) ||
            (col[i - size] && oid[i - size] !== id0 && dep[i - size] > d + gap) ||
            (col[i + size] && oid[i + size] !== id0 && dep[i + size] > d + gap)) {
          px[i] = lin[i];
        } else {
          px[i] = col[i];
        }
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) ||
                 (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (let k = 0; k < dots.length; k++) {
      const q = dots[k];
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }


  const armor = ramp5("#301e18", "#4e3226", "#704a34", "#986c4c", "#c29670");
  const seam = ramp5("#18101a", "#261816", "#301e18", "#462c22", "#5e3e30");
  const slate = ramp5("#242a34", "#363e48", "#586270", "#727e8e", "#8692a2");
  const bone = ramp5("#9e9478", "#c0b69a", "#dad0b2", "#e8e0c6", "#fffaec");
  const mouth = ramp5("#4c141c", "#6e1f2a", "#8e2a34", "#ae3c46", "#c8525c");
  const eye = flat("#f4b838"), dark = flat("#18101a");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const bite = Math.max(0, Math.sin(ph)) * 0.42;
    const tailW = Math.sin(ph - 0.8) * 3.8;
    const bob = Math.sin(ph) * 0.9;
    S.xf(Rz(-0.26), [0, 0, 0], [0, 0, bob]);

    // Tail fin
    S.xf(mul(Rz(-0.26), Rz(tailW * 0.05)), [-25, tailW * 0.8, 0], [0, 0, bob], Rz(-0.26));
    S.fpr(-0.8, 0.8, [[-23, 2.0], [-28, 10.6], [-32, 11.4], [-28, 0.5], [-30, -6.4], [-26, -6.2], [-23, -2.0]], slate);
    S.xf(Rz(-0.26), [0, 0, 0], [0, 0, bob]);

    // Small dorsal fin on rear half
    S.fpr(-0.75, 0.75, [[-12, 4.5], [-9, 10.8], [-5, 9.2], [-3, 5.0]], slate);

    // Unarmored slate-gray rear torso
    S.tube([[-24, tailW * 0.8, 0], [-14, tailW * 0.25, 0.2], [-2, 0, 0.5]], u => 2.2 + u * 6.8, slate);

    // Armored pectoral fins
    for (const sd of [-1, 1]) {
      const g = S.newG();
      S.seg([3, sd * 7.8, -6.2], [-2, sd * 12.8, -11.8], 2.8, 1.4, armor, null, 3, g);
      S.seg([-2, sd * 12.8, -11.8], [-6, sd * 14.5, -13.5], 1.4, 0.7, armor, null, 3, g);
    }

    // Lower armored jaw swinging open/shut with razor bone blade fang!
    const piv = [5, 0, -4.5];
    S.xf(mul(Rz(-0.26), Ry(bite)), piv, [0, 0, bob], Rz(-0.26));
    S.grp(S.newG());
    S.box(13.5, 0, -5.6, 8.8, 6.2, 2.8, armor, (lx, ly, lz, nx, ny, nz) => nz > 0.4 ? mouth : armor);
    // Razor lower bone blade peak sticking visibly forward
    S.spr(21.2, 24.4, [[-5.6, -2.8], [-5.2, 0.2], [-3.2, 2.2], [0, -0.6], [3.2, 2.2], [5.2, 0.2], [5.6, -2.8]], bone);
    S.xf(Rz(-0.26), [0, 0, 0], [0, 0, bob]);
    S.grp(0);

    // Heavy interlocking armored thoracic & cranial skull plates
    const hg = S.newG();
    S.box(3.5, 0, 1.2, 8.2, 8.6, 9.6, armor, (lx, ly, lz) => {
      if (Math.abs(lx - 4.0) < 0.7 || Math.abs(lz + 2.0) < 0.6) return seam;
      return armor;
    }, hg);
    S.box(15.0, 0, 3.0, 7.4, 7.6, 6.2, armor, (lx, ly, lz) => {
      if (Math.abs(lx - 13.0) < 0.65 || Math.abs(lz - 1.5) < 0.65) return seam;
      return armor;
    }, hg);
    // Razor-sharp white-bone upper & lower scissor fangs gleaming along front jaw
    const boneBright = flat("#f4eed8");
    for (const dy of [-5.8, -3.2, 0, 3.2, 5.8]) {
      const len = Math.abs(dy) > 2 && Math.abs(dy) < 4.5 ? 3.2 : 1.9;
      S.seg([22.0, dy, -2.5], [22.8, dy, -2.5 - len], 0.95, 0.3, boneBright, null, 2, hg);
    }
    // Cheek plates beveling down
    for (const sd of [-1, 1]) {
      S.ell(14.5, sd * 7.6, 3.6, 2.1, 0.85, 2.0, seam);
      S.ell(14.8, sd * 8.15, 3.6, 1.4, 0.65, 1.4, eye);
      S.ell(15.2, sd * 8.5, 3.6, 0.6, 0.35, 0.7, dark);
    }
    S.glint(14.5, 8.85, 4.1, "#fffaec");
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return dunkleosteus_iso;
},
function(){
const oarfish_iso = (() => {
  // リュウグウノツカイ 12fps・24コマ（2:1アイソメ立体）
  const size = 82, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = (c) => (0xff000000 | (Math.round(clamp(c[2], 0, 255)) << 16) | (Math.round(clamp(c[1], 0, 255)) << 8) | Math.round(clamp(c[0], 0, 255))) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const DARK = [32, 20, 44], LIGHT = [255, 246, 222];
  const OUT = pack(rgb("#141424"));
  const ramp = (h, dk, lt) => {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, l = lt === undefined ? 0.58 : lt;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.48), b, mix(b, LIGHT, l * 0.48), mix(b, LIGHT, l)].map(pack);
  };
  const ramp5 = (a, b, c, d, e) => [a, b, c, d, e].map(h => pack(rgb(h)));
  const flat = (h) => { const c = pack(rgb(h)); return [c, c, c, c, c]; };
  const solid = (c) => [c, c, c, c, c];

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const mul = (A, B) => [
    A[0]*B[0]+A[1]*B[3]+A[2]*B[6], A[0]*B[1]+A[1]*B[4]+A[2]*B[7], A[0]*B[2]+A[1]*B[5]+A[2]*B[8],
    A[3]*B[0]+A[4]*B[3]+A[5]*B[6], A[3]*B[1]+A[4]*B[4]+A[5]*B[7], A[3]*B[2]+A[4]*B[5]+A[5]*B[8],
    A[6]*B[0]+A[7]*B[3]+A[8]*B[6], A[6]*B[1]+A[7]*B[4]+A[8]*B[7], A[6]*B[2]+A[7]*B[5]+A[8]*B[8]
  ];
  const mv = (M, x, y, z) => [M[0]*x+M[1]*y+M[2]*z, M[3]*x+M[4]*y+M[5]*z, M[6]*x+M[7]*y+M[8]*z];
  const basisZ = (dx, dy, dz) => {
    const l = Math.hypot(dx, dy, dz) || 1;
    const zx = dx / l, zy = dy / l, zz = dz / l;
    let ux = 0, uy = 0, uz = 1;
    if (Math.abs(zz) > 0.92) { ux = 0; uy = 1; uz = 0; }
    let xx = uy * zz - uz * zy, xy = uz * zx - ux * zz, xz = ux * zy - uy * zx;
    const xl = Math.hypot(xx, xy, xz) || 1;
    xx /= xl; xy /= xl; xz /= xl;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return [xx, yx, zx, xy, yy, zy, xz, yz, zz];
  };

  // 光源：左上手前から（上面=明、左面=中、右面=暗）
  const LX = -0.32, LY = 0.56, LZ = 0.76;
  const LL = Math.hypot(LX, LY, LZ);
  const LNX = LX / LL, LNY = LY / LL, LNZ = LZ / LL;
  const shade = (l) => l > 0.70 ? 4 : l > 0.36 ? 3 : l > 0.02 ? 2 : l > -0.38 ? 1 : 0;

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 42.31, OY = 37.79, K = 0.86;

  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    // Ensure CCW winding for consistent outward normals
    let area = 0;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      area += p[0] * q[1] - q[0] * p[1];
    }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = (q[0] - p[0]) * sg, ey = (q[1] - p[1]) * sg;
      const l = Math.hypot(ex, ey) || 1;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) out.push([a, b, 0, d]);
      else if (ax === 1) out.push([a, 0, b, d]);
      else out.push([0, a, b, d]);
    }
    return out;
  }
  function bnd(pts) {
    let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
      if (p[2] < z0) z0 = p[2]; if (p[2] > z1) z1 = p[2];
    }
    return [[(x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5], Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 0.5];
  }
  function pushP(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = o.g || curG || prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0]*c[0]+m[1]*c[1]+m[2]*c[2]+t[0], m[3]*c[0]+m[4]*c[1]+m[5]*c[2]+t[1], m[6]*c[0]+m[7]*c[1]+m[8]*c[2]+t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  const S = {
    view(ox, oy, k) { OX = ox; OY = oy; K = k; },
    grp(v) { curG = v || 0; },
    newG() { return ++gid; },
    xf(M, pivot, T, rest) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || I3;
      curM = M;
      curT = [
        R[0]*p[0]+R[1]*p[1]+R[2]*p[2]-(M[0]*p[0]+M[1]*p[1]+M[2]*p[2])+v[0],
        R[3]*p[0]+R[4]*p[1]+R[5]*p[2]-(M[3]*p[0]+M[4]*p[1]+M[5]*p[2])+v[1],
        R[6]*p[0]+R[7]*p[1]+R[8]*p[2]-(M[6]*p[0]+M[7]*p[1]+M[8]*p[2])+v[2]
      ];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat, g) {
      const pl = [1,0,0,cx+hx, -1,0,0,-(cx-hx), 0,1,0,cy+hy, 0,-1,0,-(cy-hy), 0,0,1,cz+hz, 0,0,-1,-(cz-hz)];
      pushP(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat, g });
    },
    vpr(z0, z1, pts, mat, pat, g) {
      const pl = polyPlanes(pts, 0).concat([[0,0,1,z1],[0,0,-1,-z0]]);
      const all = []; for (const p of pts) { all.push([p[0],p[1],z0],[p[0],p[1],z1]); }
      const [c, r] = bnd(all);
      pushP(0, { pl: pl.flat(), c, r, mat, pat, g });
    },
    fpr(y0, y1, pts, mat, pat, g) {
      const pl = polyPlanes(pts, 1).concat([[0,1,0,y1],[0,-1,0,-y0]]);
      const all = []; for (const p of pts) { all.push([p[0],y0,p[1]],[p[0],y1,p[1]]); }
      const [c, r] = bnd(all);
      pushP(0, { pl: pl.flat(), c, r, mat, pat, g });
    },
    spr(x0, x1, pts, mat, pat, g) {
      const pl = polyPlanes(pts, 2).concat([[1,0,0,x1],[-1,0,0,-x0]]);
      const all = []; for (const p of pts) { all.push([x0,p[0],p[1]],[x1,p[0],p[1]]); }
      const [c, r] = bnd(all);
      pushP(0, { pl: pl.flat(), c, r, mat, pat, g });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, g) {
      const rm = Math.max(r0, r1);
      pushP(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / ((z1 - z0) || 1)], r: Math.hypot(rm, (z1 - z0) * 0.5), mat, pat, g });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, g) {
      pushP(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, g });
    },
    // 任意2点間の丸み付きテーパー円柱（脚・尾・首・角・ひれ）
    seg(a, b, r0, r1, mat, pat, cap = 3, g) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const L = Math.hypot(dx, dy, dz);
      const gg = g || curG || (++gid);
      if (L < 0.05) { S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat, gg); return gg; }
      const pm = curM, pt = curT;
      const B = basisZ(dx, dy, dz);
      const lm = pm ? mul(pm, B) : B;
      const lt = pm ? [pm[0]*a[0]+pm[1]*a[1]+pm[2]*a[2]+pt[0], pm[3]*a[0]+pm[4]*a[1]+pm[5]*a[2]+pt[1], pm[6]*a[0]+pm[7]*a[1]+pm[8]*a[2]+pt[2]] : [a[0], a[1], a[2]];
      curM = lm; curT = lt;
      pushP(1, { c: [0, 0, L * 0.5], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L * 0.5), mat, pat, g: gg });
      if (cap & 1) pushP(2, { c: [0, 0, 0], e: [r0, r0, r0], r: r0, mat, pat, g: gg });
      if (cap & 2) pushP(2, { c: [0, 0, L], e: [r1, r1, r1], r: r1, mat, pat, g: gg });
      curM = pm; curT = pt;
      return gg;
    },
    tube(pts, rFn, mat, pat, g) {
      const gg = g || curG || (++gid);
      for (let i = 0; i < pts.length - 1; i++) {
        const u0 = i / (pts.length - 1), u1 = (i + 1) / (pts.length - 1);
        const r0 = rFn(u0), r1 = rFn(u1);
        const pt = pat ? (lx, ly, lz, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => {
          const L = Math.hypot(pts[i+1][0]-pts[i][0], pts[i+1][1]-pts[i][1], pts[i+1][2]-pts[i][2]) || 1;
          const u = u0 + clamp(lz / L, 0, 1) * (u1 - u0);
          return pat(u, nx, ny, nz, wx, wy, wz, wnx, wny, wnz);
        } : null;
        S.seg(pts[i], pts[i + 1], r0, r1, mat, pt, i === pts.length - 2 ? 3 : 1, gg);
      }
      return gg;
    },
    // 任意3D座標に小さなハイライト点（目の白光・きらめき用）
    glint(x, y, z, cHex) {
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0]*x+m[1]*y+m[2]*z+t[0]; Y = m[3]*x+m[4]*y+m[5]*z+t[1]; Z = m[6]*x+m[7]*y+m[8]*z+t[2]; }
      dots.push([Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z)), pack(rgb(cHex))]);
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx + P[i+1]*dy + P[i+2]*dz;
        const num = P[i+3] - (P[i]*ox + P[i+1]*oy + P[i+2]*oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi+1]; hnz = P[bi+2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx*dx + dy*dy - kk*kk*dz*dz;
      const B = ux*dx + uy*dy - kk*dz*w0;
      const C = ux*ux + uy*uy - w0*w0;
      const D = B*B - A*C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let s0 = sa < sb ? sa : sb, s1 = sa < sb ? sb : sa;
      let cap = false;
      if (A < 0) {
        // Hyperbola branch handling for steep cones
        if (Math.abs(dz) < 1e-9) return false;
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const tmp = za; za = zb; zb = tmp; }
        const zmid = oz + zb * dz;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (Math.hypot(ox + s * dx - q[0], oy + s * dy - q[1]) > q[4] + kk * (zmid - q[2]) + 1e-4) return false;
      } else {
        if (Math.abs(dz) < 1e-9) {
          if (oz < q[2] || oz > q[3]) return false;
          s = s1;
        } else {
          let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
          if (za > zb) { const tmp = za; za = zb; zb = tmp; }
          const lo = s0 > za ? s0 : za;
          if (s1 >= zb) {
            if (zb < lo) return false;
            s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; cap = true;
          } else {
            if (s1 < lo) return false;
            s = s1;
          }
        }
        if (!cap) {
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = Math.hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1;
      const D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex) / rx, ny = (y + s*ey) / ry, nz = (z + s*ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  function render(t) {
    prims = []; dots = []; curM = null; curT = null; curG = 0; gid = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const bx = OX + K * (p.bc[0] - p.bc[1]);
      const by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1.5, ry = K * p.r * 1.2248 + 1.5;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0]*hnx + M[1]*hny + M[2]*hnz;
            ny = M[3]*hnx + M[4]*hny + M[5]*hnz;
            nz = M[6]*hnx + M[7]*hny + M[8]*hnz;
          }
          let r = p.mat;
          if (p.pat) {
            const wx = X0 + hs, wy = Y0 + hs, wz = hs;
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, wx, wy, wz, nx, ny, nz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LNX + ny * LNY + nz * LNZ)];
          lin[i] = r[0];
        }
      }
    }
    const gap = 6.2 / K;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i], id0 = oid[i];
        if ((col[i - 1] && oid[i - 1] !== id0 && dep[i - 1] > d + gap) ||
            (col[i + 1] && oid[i + 1] !== id0 && dep[i + 1] > d + gap) ||
            (col[i - size] && oid[i - size] !== id0 && dep[i - size] > d + gap) ||
            (col[i + size] && oid[i + size] !== id0 && dep[i + size] > d + gap)) {
          px[i] = lin[i];
        } else {
          px[i] = col[i];
        }
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) ||
                 (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (let k = 0; k < dots.length; k++) {
      const q = dots[k];
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }


  const silver = ramp5("#52627e", "#8294b2", "#b6c6de", "#e0ecf8", "#fcfeff");
  const stripe = ramp5("#3a4860", "#52627e", "#627896", "#8294b2", "#a2b4ce");
  const crest = ramp5("#7a121c", "#ba1c26", "#ee3034", "#ff6c4e", "#ffb080");
  const eye = flat("#f8cc48"), dark = flat("#141424");

  function build(t, S) {
    const ph = (t / N) * TAU;
    S.xf(Rz(-0.22), [0, 0, 0], [0, 0, 0]);

    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const x = -28 + u * 50;
      const env = 0.4 + 0.6 * (1 - u * 0.5);
      const y = Math.sin(u * Math.PI * 2.1 - ph) * 6.5 * env;
      const z = Math.cos(u * Math.PI * 2.1 - ph) * 5.2 * env;
      pts.push([x, y, z, u]);
    }

    // Blazing crimson dorsal fin ridge waving along the entire S-ribbon
    for (let i = 0; i < pts.length - 1; i++) {
      const [x, y, z, u] = pts[i];
      const h = 4.6 + Math.sin(u * Math.PI * 0.9) * 3.4;
      S.seg([x, y, z + 1.8], [x - 0.8, y, z + 2.2 + h], 1.75, 0.95, crest);
    }

    // Glossy metallic silver ribbon body (vertically tall, laterally slim!)
    const bg = S.newG();
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const mx = (a[0] + b[0]) * 0.5, my = (a[1] + b[1]) * 0.5, mz = (a[2] + b[2]) * 0.5;
      const u = (a[3] + b[3]) * 0.5;
      const hh = 1.6 + Math.pow(u, 0.58) * 4.4;
      S.ell(mx, my, mz, 3.0, 2.0, hh, (i % 3 === 0 && u > 0.12 && u < 0.88) ? stripe : silver, null, bg);
    }

    // Sculpted silvery regal head
    const hp = pts[pts.length - 1];
    const hx = hp[0] + 1.5, hy = hp[1], hz = hp[2];
    S.ell(hx, hy, hz, 4.8, 2.9, 5.2, silver);
    for (const sd of [-1, 1]) {
      S.ell(hx + 1.5, hy + sd * 2.55, hz + 0.8, 1.45, 0.55, 1.45, eye);
      S.ell(hx + 1.9, hy + sd * 2.85, hz + 0.8, 0.6, 0.35, 0.75, dark);
    }
    S.glint(hx + 1.3, hy + 3.05, hz + 1.4, "#fcfeff");

    // Dramatic fiery crimson royal crown plumes sweeping upward!
    for (let k = 0; k < 5; k++) {
      const sp = (k - 2) * 0.25;
      const sway = Math.sin(ph - k * 0.4) * 3.0;
      const len = 12 + (k === 2 ? 5.5 : (Math.abs(k - 2) === 1 ? 3 : 0));
      S.tube([
        [hx - 1.5, hy, hz + 4.0],
        [hx - 3.5 + sp * 4, hy + sway * 0.4, hz + 4.0 + len * 0.55],
        [hx - 7.5 + sp * 7, hy + sway, hz + 4.0 + len]
      ], u => 1.35 - u * 0.85, crest);
    }

    // Two long wispy red oar-like pelvic filaments streaming beneath head
    for (const sd of [-1, 1]) {
      S.tube([
        [hx - 2.0, hy + sd * 2.2, hz - 4.2],
        [hx - 5.5, hy + sd * 4.5 + Math.sin(ph - 1.0) * 2.0, hz - 10.5],
        [hx - 10.5, hy + sd * 5.8 + Math.sin(ph - 2.0) * 3.2, hz - 16.0]
      ], u => 0.8 + (u > 0.82 ? 1.1 : 0), crest);
    }
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return oarfish_iso;
},
function(){
const vampiresquid_iso = (() => {
  // コウモリダコ 12fps・24コマ（2:1アイソメ立体）
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = (c) => (0xff000000 | (Math.round(clamp(c[2], 0, 255)) << 16) | (Math.round(clamp(c[1], 0, 255)) << 8) | Math.round(clamp(c[0], 0, 255))) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const DARK = [32, 20, 44], LIGHT = [255, 246, 222];
  const OUT = pack(rgb("#160c1c"));
  const ramp = (h, dk, lt) => {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, l = lt === undefined ? 0.58 : lt;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.48), b, mix(b, LIGHT, l * 0.48), mix(b, LIGHT, l)].map(pack);
  };
  const ramp5 = (a, b, c, d, e) => [a, b, c, d, e].map(h => pack(rgb(h)));
  const flat = (h) => { const c = pack(rgb(h)); return [c, c, c, c, c]; };
  const solid = (c) => [c, c, c, c, c];

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const mul = (A, B) => [
    A[0]*B[0]+A[1]*B[3]+A[2]*B[6], A[0]*B[1]+A[1]*B[4]+A[2]*B[7], A[0]*B[2]+A[1]*B[5]+A[2]*B[8],
    A[3]*B[0]+A[4]*B[3]+A[5]*B[6], A[3]*B[1]+A[4]*B[4]+A[5]*B[7], A[3]*B[2]+A[4]*B[5]+A[5]*B[8],
    A[6]*B[0]+A[7]*B[3]+A[8]*B[6], A[6]*B[1]+A[7]*B[4]+A[8]*B[7], A[6]*B[2]+A[7]*B[5]+A[8]*B[8]
  ];
  const mv = (M, x, y, z) => [M[0]*x+M[1]*y+M[2]*z, M[3]*x+M[4]*y+M[5]*z, M[6]*x+M[7]*y+M[8]*z];
  const basisZ = (dx, dy, dz) => {
    const l = Math.hypot(dx, dy, dz) || 1;
    const zx = dx / l, zy = dy / l, zz = dz / l;
    let ux = 0, uy = 0, uz = 1;
    if (Math.abs(zz) > 0.92) { ux = 0; uy = 1; uz = 0; }
    let xx = uy * zz - uz * zy, xy = uz * zx - ux * zz, xz = ux * zy - uy * zx;
    const xl = Math.hypot(xx, xy, xz) || 1;
    xx /= xl; xy /= xl; xz /= xl;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return [xx, yx, zx, xy, yy, zy, xz, yz, zz];
  };

  // 光源：左上手前から（上面=明、左面=中、右面=暗）
  const LX = -0.32, LY = 0.56, LZ = 0.76;
  const LL = Math.hypot(LX, LY, LZ);
  const LNX = LX / LL, LNY = LY / LL, LNZ = LZ / LL;
  const shade = (l) => l > 0.70 ? 4 : l > 0.36 ? 3 : l > 0.02 ? 2 : l > -0.38 ? 1 : 0;

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 40.07, OY = 36.09, K = 1.02;

  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    // Ensure CCW winding for consistent outward normals
    let area = 0;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      area += p[0] * q[1] - q[0] * p[1];
    }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = (q[0] - p[0]) * sg, ey = (q[1] - p[1]) * sg;
      const l = Math.hypot(ex, ey) || 1;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) out.push([a, b, 0, d]);
      else if (ax === 1) out.push([a, 0, b, d]);
      else out.push([0, a, b, d]);
    }
    return out;
  }
  function bnd(pts) {
    let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
      if (p[2] < z0) z0 = p[2]; if (p[2] > z1) z1 = p[2];
    }
    return [[(x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5], Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 0.5];
  }
  function pushP(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = o.g || curG || prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0]*c[0]+m[1]*c[1]+m[2]*c[2]+t[0], m[3]*c[0]+m[4]*c[1]+m[5]*c[2]+t[1], m[6]*c[0]+m[7]*c[1]+m[8]*c[2]+t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  const S = {
    view(ox, oy, k) { OX = ox; OY = oy; K = k; },
    grp(v) { curG = v || 0; },
    newG() { return ++gid; },
    xf(M, pivot, T, rest) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || I3;
      curM = M;
      curT = [
        R[0]*p[0]+R[1]*p[1]+R[2]*p[2]-(M[0]*p[0]+M[1]*p[1]+M[2]*p[2])+v[0],
        R[3]*p[0]+R[4]*p[1]+R[5]*p[2]-(M[3]*p[0]+M[4]*p[1]+M[5]*p[2])+v[1],
        R[6]*p[0]+R[7]*p[1]+R[8]*p[2]-(M[6]*p[0]+M[7]*p[1]+M[8]*p[2])+v[2]
      ];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat, g) {
      const pl = [1,0,0,cx+hx, -1,0,0,-(cx-hx), 0,1,0,cy+hy, 0,-1,0,-(cy-hy), 0,0,1,cz+hz, 0,0,-1,-(cz-hz)];
      pushP(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat, g });
    },
    vpr(z0, z1, pts, mat, pat, g) {
      const pl = polyPlanes(pts, 0).concat([[0,0,1,z1],[0,0,-1,-z0]]);
      const all = []; for (const p of pts) { all.push([p[0],p[1],z0],[p[0],p[1],z1]); }
      const [c, r] = bnd(all);
      pushP(0, { pl: pl.flat(), c, r, mat, pat, g });
    },
    fpr(y0, y1, pts, mat, pat, g) {
      const pl = polyPlanes(pts, 1).concat([[0,1,0,y1],[0,-1,0,-y0]]);
      const all = []; for (const p of pts) { all.push([p[0],y0,p[1]],[p[0],y1,p[1]]); }
      const [c, r] = bnd(all);
      pushP(0, { pl: pl.flat(), c, r, mat, pat, g });
    },
    spr(x0, x1, pts, mat, pat, g) {
      const pl = polyPlanes(pts, 2).concat([[1,0,0,x1],[-1,0,0,-x0]]);
      const all = []; for (const p of pts) { all.push([x0,p[0],p[1]],[x1,p[0],p[1]]); }
      const [c, r] = bnd(all);
      pushP(0, { pl: pl.flat(), c, r, mat, pat, g });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, g) {
      const rm = Math.max(r0, r1);
      pushP(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / ((z1 - z0) || 1)], r: Math.hypot(rm, (z1 - z0) * 0.5), mat, pat, g });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, g) {
      pushP(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, g });
    },
    // 任意2点間の丸み付きテーパー円柱（脚・尾・首・角・ひれ）
    seg(a, b, r0, r1, mat, pat, cap = 3, g) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const L = Math.hypot(dx, dy, dz);
      const gg = g || curG || (++gid);
      if (L < 0.05) { S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat, gg); return gg; }
      const pm = curM, pt = curT;
      const B = basisZ(dx, dy, dz);
      const lm = pm ? mul(pm, B) : B;
      const lt = pm ? [pm[0]*a[0]+pm[1]*a[1]+pm[2]*a[2]+pt[0], pm[3]*a[0]+pm[4]*a[1]+pm[5]*a[2]+pt[1], pm[6]*a[0]+pm[7]*a[1]+pm[8]*a[2]+pt[2]] : [a[0], a[1], a[2]];
      curM = lm; curT = lt;
      pushP(1, { c: [0, 0, L * 0.5], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L * 0.5), mat, pat, g: gg });
      if (cap & 1) pushP(2, { c: [0, 0, 0], e: [r0, r0, r0], r: r0, mat, pat, g: gg });
      if (cap & 2) pushP(2, { c: [0, 0, L], e: [r1, r1, r1], r: r1, mat, pat, g: gg });
      curM = pm; curT = pt;
      return gg;
    },
    tube(pts, rFn, mat, pat, g) {
      const gg = g || curG || (++gid);
      for (let i = 0; i < pts.length - 1; i++) {
        const u0 = i / (pts.length - 1), u1 = (i + 1) / (pts.length - 1);
        const r0 = rFn(u0), r1 = rFn(u1);
        const pt = pat ? (lx, ly, lz, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => {
          const L = Math.hypot(pts[i+1][0]-pts[i][0], pts[i+1][1]-pts[i][1], pts[i+1][2]-pts[i][2]) || 1;
          const u = u0 + clamp(lz / L, 0, 1) * (u1 - u0);
          return pat(u, nx, ny, nz, wx, wy, wz, wnx, wny, wnz);
        } : null;
        S.seg(pts[i], pts[i + 1], r0, r1, mat, pt, i === pts.length - 2 ? 3 : 1, gg);
      }
      return gg;
    },
    // 任意3D座標に小さなハイライト点（目の白光・きらめき用）
    glint(x, y, z, cHex) {
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0]*x+m[1]*y+m[2]*z+t[0]; Y = m[3]*x+m[4]*y+m[5]*z+t[1]; Z = m[6]*x+m[7]*y+m[8]*z+t[2]; }
      dots.push([Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z)), pack(rgb(cHex))]);
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx + P[i+1]*dy + P[i+2]*dz;
        const num = P[i+3] - (P[i]*ox + P[i+1]*oy + P[i+2]*oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi+1]; hnz = P[bi+2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx*dx + dy*dy - kk*kk*dz*dz;
      const B = ux*dx + uy*dy - kk*dz*w0;
      const C = ux*ux + uy*uy - w0*w0;
      const D = B*B - A*C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let s0 = sa < sb ? sa : sb, s1 = sa < sb ? sb : sa;
      let cap = false;
      if (A < 0) {
        // Hyperbola branch handling for steep cones
        if (Math.abs(dz) < 1e-9) return false;
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const tmp = za; za = zb; zb = tmp; }
        const zmid = oz + zb * dz;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (Math.hypot(ox + s * dx - q[0], oy + s * dy - q[1]) > q[4] + kk * (zmid - q[2]) + 1e-4) return false;
      } else {
        if (Math.abs(dz) < 1e-9) {
          if (oz < q[2] || oz > q[3]) return false;
          s = s1;
        } else {
          let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
          if (za > zb) { const tmp = za; za = zb; zb = tmp; }
          const lo = s0 > za ? s0 : za;
          if (s1 >= zb) {
            if (zb < lo) return false;
            s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; cap = true;
          } else {
            if (s1 < lo) return false;
            s = s1;
          }
        }
        if (!cap) {
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = Math.hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1;
      const D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex) / rx, ny = (y + s*ey) / ry, nz = (z + s*ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  function render(t) {
    prims = []; dots = []; curM = null; curT = null; curG = 0; gid = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const bx = OX + K * (p.bc[0] - p.bc[1]);
      const by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1.5, ry = K * p.r * 1.2248 + 1.5;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0]*hnx + M[1]*hny + M[2]*hnz;
            ny = M[3]*hnx + M[4]*hny + M[5]*hnz;
            nz = M[6]*hnx + M[7]*hny + M[8]*hnz;
          }
          let r = p.mat;
          if (p.pat) {
            const wx = X0 + hs, wy = Y0 + hs, wz = hs;
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, wx, wy, wz, nx, ny, nz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LNX + ny * LNY + nz * LNZ)];
          lin[i] = r[0];
        }
      }
    }
    const gap = 6.2 / K;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i], id0 = oid[i];
        if ((col[i - 1] && oid[i - 1] !== id0 && dep[i - 1] > d + gap) ||
            (col[i + 1] && oid[i + 1] !== id0 && dep[i + 1] > d + gap) ||
            (col[i - size] && oid[i - size] !== id0 && dep[i - size] > d + gap) ||
            (col[i + size] && oid[i + size] !== id0 && dep[i + size] > d + gap)) {
          px[i] = lin[i];
        } else {
          px[i] = col[i];
        }
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) ||
                 (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (let k = 0; k < dots.length; k++) {
      const q = dots[k];
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }


  const vel = ramp5("#36122a", "#581c38", "#7e2a4a", "#a84262", "#d46c88");
  const web = ramp5("#240c1e", "#3a122a", "#481830", "#68223e", "#8c3254");
  const glowB = flat("#44a8f8"), glowD = flat("#2056b2"), glowC = flat("#a8e8ff"), white = flat("#ffffff"), dark = flat("#160c1c");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const flap = Math.sin(ph * 2) * 0.45;
    const pulse = Math.sin(ph) * 2.2;
    const bob = Math.sin(ph) * 1.8;
    // Front-diagonal 3/4 view toward camera (+X,+Y)
    S.xf(Rz(0.785), [0, 0, 0], [0, 0, bob]);

    // Flaring scalloped velvet umbrella bell
    const domeG = S.newG();
    S.cyl(0, 0, -17, 2, 18.5 + pulse, 8.8, vel, (lx, ly, lz) => {
      const a = Math.atan2(ly, lx);
      return Math.abs(Math.sin(a * 4)) > 0.86 ? vel : web;
    }, domeG);

    // 8 curved arms framing the umbrella rim + blinking blue photophore tips!
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU + Math.PI / 8;
      const r0 = 7.8, r1 = 15.2 + pulse * 0.6, r2 = 20.5 + pulse;
      const g = S.newG();
      S.tube([
        [Math.cos(a) * r0, Math.sin(a) * r0, 1.0],
        [Math.cos(a) * r1, Math.sin(a) * r1, -8.5],
        [Math.cos(a) * r2, Math.sin(a) * r2, -18.5]
      ], u => 2.6 - u * 1.1, vel, null, g);
      const gw = Math.sin(ph * 2 + k * 0.9);
      const pMat = gw > 0.45 ? white : gw > -0.1 ? glowC : gw > -0.6 ? glowB : glowD;
      S.ell(Math.cos(a) * (r2 + 0.5), Math.sin(a) * (r2 + 0.5), -18.2, 1.5, 1.5, 1.5, pMat, null, g);
    }

    // Plump velvet dome mantle head
    S.ell(0, 0, 10.2, 10.8, 10.8, 11.4, vel);

    // Top bioluminescent blue spots
    const tg = Math.sin(ph * 2 + 1.2) > 0.1 ? glowC : glowB;
    S.ell(-5.5, 5.5, 17.5, 1.4, 1.4, 1.2, tg);
    S.ell(5.5, -5.5, 17.5, 1.4, 1.4, 1.2, tg);

    // Flapping ear-fins spreading cleanly left & right on upper mantle!
    for (const sd of [-1, 1]) {
      const ea = sd * (0.28 + flap);
      S.xf(mul(Rz(0.785), Rx(ea)), [0, sd * 8.4, 14.5], [0, 0, bob], Rz(0.785));
      S.ell(0, sd * 14.8, 15.6, 2.4, 6.8, 3.8, vel);
      S.xf(Rz(0.785), [0, 0, 0], [0, 0, bob]);
    }

    // Huge mesmerizing glowing bright-BLUE eyes sticking cleanly in front of mantle
    for (const sd of [-1, 1]) {
      const ey = sd * 5.2;
      S.ell(8.6, ey, 8.8, 2.2, 3.7, 3.7, dark);
      S.ell(9.8, ey, 8.8, 1.8, 2.9, 2.9, glowD);
      S.ell(10.6, ey, 8.9, 1.4, 2.0, 2.0, glowB);
      S.glint(11.8, ey + sd * 0.6, 10.0, "#ffffff");
      S.glint(11.6, ey - sd * 0.4, 10.0, "#a8e8ff");
    }
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return vampiresquid_iso;
},
function(){
const giant_isopod_iso = (() => {
  // ダイオウグソクムシ 12fps・24コマ（2:1アイソメ立体）
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = (c) => (0xff000000 | (Math.round(clamp(c[2], 0, 255)) << 16) | (Math.round(clamp(c[1], 0, 255)) << 8) | Math.round(clamp(c[0], 0, 255))) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const DARK = [32, 20, 44], LIGHT = [255, 246, 222];
  const OUT = pack(rgb("#181622"));
  const ramp = (h, dk, lt) => {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, l = lt === undefined ? 0.58 : lt;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.48), b, mix(b, LIGHT, l * 0.48), mix(b, LIGHT, l)].map(pack);
  };
  const ramp5 = (a, b, c, d, e) => [a, b, c, d, e].map(h => pack(rgb(h)));
  const flat = (h) => { const c = pack(rgb(h)); return [c, c, c, c, c]; };
  const solid = (c) => [c, c, c, c, c];

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const mul = (A, B) => [
    A[0]*B[0]+A[1]*B[3]+A[2]*B[6], A[0]*B[1]+A[1]*B[4]+A[2]*B[7], A[0]*B[2]+A[1]*B[5]+A[2]*B[8],
    A[3]*B[0]+A[4]*B[3]+A[5]*B[6], A[3]*B[1]+A[4]*B[4]+A[5]*B[7], A[3]*B[2]+A[4]*B[5]+A[5]*B[8],
    A[6]*B[0]+A[7]*B[3]+A[8]*B[6], A[6]*B[1]+A[7]*B[4]+A[8]*B[7], A[6]*B[2]+A[7]*B[5]+A[8]*B[8]
  ];
  const mv = (M, x, y, z) => [M[0]*x+M[1]*y+M[2]*z, M[3]*x+M[4]*y+M[5]*z, M[6]*x+M[7]*y+M[8]*z];
  const basisZ = (dx, dy, dz) => {
    const l = Math.hypot(dx, dy, dz) || 1;
    const zx = dx / l, zy = dy / l, zz = dz / l;
    let ux = 0, uy = 0, uz = 1;
    if (Math.abs(zz) > 0.92) { ux = 0; uy = 1; uz = 0; }
    let xx = uy * zz - uz * zy, xy = uz * zx - ux * zz, xz = ux * zy - uy * zx;
    const xl = Math.hypot(xx, xy, xz) || 1;
    xx /= xl; xy /= xl; xz /= xl;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return [xx, yx, zx, xy, yy, zy, xz, yz, zz];
  };

  // 光源：左上手前から（上面=明、左面=中、右面=暗）
  const LX = -0.32, LY = 0.56, LZ = 0.76;
  const LL = Math.hypot(LX, LY, LZ);
  const LNX = LX / LL, LNY = LY / LL, LNZ = LZ / LL;
  const shade = (l) => l > 0.70 ? 4 : l > 0.36 ? 3 : l > 0.02 ? 2 : l > -0.38 ? 1 : 0;

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 34.12, OY = 37.77, K = 0.78;

  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    // Ensure CCW winding for consistent outward normals
    let area = 0;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      area += p[0] * q[1] - q[0] * p[1];
    }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = (q[0] - p[0]) * sg, ey = (q[1] - p[1]) * sg;
      const l = Math.hypot(ex, ey) || 1;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) out.push([a, b, 0, d]);
      else if (ax === 1) out.push([a, 0, b, d]);
      else out.push([0, a, b, d]);
    }
    return out;
  }
  function bnd(pts) {
    let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
      if (p[2] < z0) z0 = p[2]; if (p[2] > z1) z1 = p[2];
    }
    return [[(x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5], Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 0.5];
  }
  function pushP(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = o.g || curG || prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0]*c[0]+m[1]*c[1]+m[2]*c[2]+t[0], m[3]*c[0]+m[4]*c[1]+m[5]*c[2]+t[1], m[6]*c[0]+m[7]*c[1]+m[8]*c[2]+t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  const S = {
    view(ox, oy, k) { OX = ox; OY = oy; K = k; },
    grp(v) { curG = v || 0; },
    newG() { return ++gid; },
    xf(M, pivot, T, rest) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || I3;
      curM = M;
      curT = [
        R[0]*p[0]+R[1]*p[1]+R[2]*p[2]-(M[0]*p[0]+M[1]*p[1]+M[2]*p[2])+v[0],
        R[3]*p[0]+R[4]*p[1]+R[5]*p[2]-(M[3]*p[0]+M[4]*p[1]+M[5]*p[2])+v[1],
        R[6]*p[0]+R[7]*p[1]+R[8]*p[2]-(M[6]*p[0]+M[7]*p[1]+M[8]*p[2])+v[2]
      ];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat, g) {
      const pl = [1,0,0,cx+hx, -1,0,0,-(cx-hx), 0,1,0,cy+hy, 0,-1,0,-(cy-hy), 0,0,1,cz+hz, 0,0,-1,-(cz-hz)];
      pushP(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat, g });
    },
    vpr(z0, z1, pts, mat, pat, g) {
      const pl = polyPlanes(pts, 0).concat([[0,0,1,z1],[0,0,-1,-z0]]);
      const all = []; for (const p of pts) { all.push([p[0],p[1],z0],[p[0],p[1],z1]); }
      const [c, r] = bnd(all);
      pushP(0, { pl: pl.flat(), c, r, mat, pat, g });
    },
    fpr(y0, y1, pts, mat, pat, g) {
      const pl = polyPlanes(pts, 1).concat([[0,1,0,y1],[0,-1,0,-y0]]);
      const all = []; for (const p of pts) { all.push([p[0],y0,p[1]],[p[0],y1,p[1]]); }
      const [c, r] = bnd(all);
      pushP(0, { pl: pl.flat(), c, r, mat, pat, g });
    },
    spr(x0, x1, pts, mat, pat, g) {
      const pl = polyPlanes(pts, 2).concat([[1,0,0,x1],[-1,0,0,-x0]]);
      const all = []; for (const p of pts) { all.push([x0,p[0],p[1]],[x1,p[0],p[1]]); }
      const [c, r] = bnd(all);
      pushP(0, { pl: pl.flat(), c, r, mat, pat, g });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, g) {
      const rm = Math.max(r0, r1);
      pushP(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / ((z1 - z0) || 1)], r: Math.hypot(rm, (z1 - z0) * 0.5), mat, pat, g });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, g) {
      pushP(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, g });
    },
    // 任意2点間の丸み付きテーパー円柱（脚・尾・首・角・ひれ）
    seg(a, b, r0, r1, mat, pat, cap = 3, g) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const L = Math.hypot(dx, dy, dz);
      const gg = g || curG || (++gid);
      if (L < 0.05) { S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat, gg); return gg; }
      const pm = curM, pt = curT;
      const B = basisZ(dx, dy, dz);
      const lm = pm ? mul(pm, B) : B;
      const lt = pm ? [pm[0]*a[0]+pm[1]*a[1]+pm[2]*a[2]+pt[0], pm[3]*a[0]+pm[4]*a[1]+pm[5]*a[2]+pt[1], pm[6]*a[0]+pm[7]*a[1]+pm[8]*a[2]+pt[2]] : [a[0], a[1], a[2]];
      curM = lm; curT = lt;
      pushP(1, { c: [0, 0, L * 0.5], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L * 0.5), mat, pat, g: gg });
      if (cap & 1) pushP(2, { c: [0, 0, 0], e: [r0, r0, r0], r: r0, mat, pat, g: gg });
      if (cap & 2) pushP(2, { c: [0, 0, L], e: [r1, r1, r1], r: r1, mat, pat, g: gg });
      curM = pm; curT = pt;
      return gg;
    },
    tube(pts, rFn, mat, pat, g) {
      const gg = g || curG || (++gid);
      for (let i = 0; i < pts.length - 1; i++) {
        const u0 = i / (pts.length - 1), u1 = (i + 1) / (pts.length - 1);
        const r0 = rFn(u0), r1 = rFn(u1);
        const pt = pat ? (lx, ly, lz, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => {
          const L = Math.hypot(pts[i+1][0]-pts[i][0], pts[i+1][1]-pts[i][1], pts[i+1][2]-pts[i][2]) || 1;
          const u = u0 + clamp(lz / L, 0, 1) * (u1 - u0);
          return pat(u, nx, ny, nz, wx, wy, wz, wnx, wny, wnz);
        } : null;
        S.seg(pts[i], pts[i + 1], r0, r1, mat, pt, i === pts.length - 2 ? 3 : 1, gg);
      }
      return gg;
    },
    // 任意3D座標に小さなハイライト点（目の白光・きらめき用）
    glint(x, y, z, cHex) {
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0]*x+m[1]*y+m[2]*z+t[0]; Y = m[3]*x+m[4]*y+m[5]*z+t[1]; Z = m[6]*x+m[7]*y+m[8]*z+t[2]; }
      dots.push([Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z)), pack(rgb(cHex))]);
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx + P[i+1]*dy + P[i+2]*dz;
        const num = P[i+3] - (P[i]*ox + P[i+1]*oy + P[i+2]*oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi+1]; hnz = P[bi+2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx*dx + dy*dy - kk*kk*dz*dz;
      const B = ux*dx + uy*dy - kk*dz*w0;
      const C = ux*ux + uy*uy - w0*w0;
      const D = B*B - A*C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let s0 = sa < sb ? sa : sb, s1 = sa < sb ? sb : sa;
      let cap = false;
      if (A < 0) {
        // Hyperbola branch handling for steep cones
        if (Math.abs(dz) < 1e-9) return false;
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const tmp = za; za = zb; zb = tmp; }
        const zmid = oz + zb * dz;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (Math.hypot(ox + s * dx - q[0], oy + s * dy - q[1]) > q[4] + kk * (zmid - q[2]) + 1e-4) return false;
      } else {
        if (Math.abs(dz) < 1e-9) {
          if (oz < q[2] || oz > q[3]) return false;
          s = s1;
        } else {
          let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
          if (za > zb) { const tmp = za; za = zb; zb = tmp; }
          const lo = s0 > za ? s0 : za;
          if (s1 >= zb) {
            if (zb < lo) return false;
            s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; cap = true;
          } else {
            if (s1 < lo) return false;
            s = s1;
          }
        }
        if (!cap) {
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = Math.hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1;
      const D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex) / rx, ny = (y + s*ey) / ry, nz = (z + s*ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  function render(t) {
    prims = []; dots = []; curM = null; curT = null; curG = 0; gid = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const bx = OX + K * (p.bc[0] - p.bc[1]);
      const by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1.5, ry = K * p.r * 1.2248 + 1.5;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0]*hnx + M[1]*hny + M[2]*hnz;
            ny = M[3]*hnx + M[4]*hny + M[5]*hnz;
            nz = M[6]*hnx + M[7]*hny + M[8]*hnz;
          }
          let r = p.mat;
          if (p.pat) {
            const wx = X0 + hs, wy = Y0 + hs, wz = hs;
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, wx, wy, wz, nx, ny, nz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LNX + ny * LNY + nz * LNZ)];
          lin[i] = r[0];
        }
      }
    }
    const gap = 6.2 / K;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i], id0 = oid[i];
        if ((col[i - 1] && oid[i - 1] !== id0 && dep[i - 1] > d + gap) ||
            (col[i + 1] && oid[i + 1] !== id0 && dep[i + 1] > d + gap) ||
            (col[i - size] && oid[i - size] !== id0 && dep[i - size] > d + gap) ||
            (col[i + size] && oid[i + size] !== id0 && dep[i + size] > d + gap)) {
          px[i] = lin[i];
        } else {
          px[i] = col[i];
        }
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) ||
                 (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (let k = 0; k < dots.length; k++) {
      const q = dots[k];
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }


  const arm = ramp5("#525460", "#7a7e8a", "#a8acb8", "#d2d6e0", "#f2f4fa");
  const seam = ramp5("#242430", "#3a3c48", "#525460", "#686c7a", "#7a7e8a");
  const legM = ramp5("#5c524c", "#8a7c76", "#a89890", "#baaca2", "#d4c8be");
  const eye = flat("#201e2a"), eyeG = flat("#687488");

  function build(t, S) {
    const ph = (t / N) * TAU;
    S.xf(Rz(-0.22), [0, 0, 0], [0, 0, 0]);

    // 7 pairs of armored underside walking legs moving gently
    for (let k = 0; k < 7; k++) {
      const lx = -14 + k * 4.2;
      const step = Math.sin(ph * 2 - k * 1.0) * 1.8;
      for (const sd of [-1, 1]) {
        S.seg([lx, sd * 8.5, -2.5], [lx + step, sd * 13.5, -8.2], 1.15, 0.7, legM);
      }
    }

    // Rounded tail pleotelson shield
    S.ell(-16.5, 0, 0.5, 7.6, 10.2, 6.2, arm);
    S.seg([-22, 3.2, -1.5], [-26, 5.2, -2.8], 1.0, 0.35, arm);
    S.seg([-22, -3.2, -1.5], [-26, -5.2, -2.8], 1.0, 0.35, arm);

    // 7 interlocking domed overlapping gray-white chitin armor segments!
    for (let i = 0; i < 7; i++) {
      const u = i / 6;
      const x = -12.5 + u * 23.0;
      const hw = 10.8 + Math.sin(u * Math.PI) * 3.8;
      const hh = 7.4 + Math.sin(u * Math.PI) * 3.0;
      const g = S.newG();
      S.ell(x, 0, 1.2 + Math.sin(u * Math.PI) * 1.4, 3.4, hw, hh, arm, (lx) => lx < -2.0 ? seam : arm, g);
    }

    // Domed rounded cephalon (head shield)
    const hx = 14.5;
    S.ell(hx, 0, 0.8, 7.4, 9.8, 6.8, arm);
    // Big iconic triangular black compound eyes
    for (const sd of [-1, 1]) {
      S.ell(hx + 3.8, sd * 7.2, 1.4, 2.8, 1.8, 2.4, eye, (lx, ly, lz, nx, ny, nz) => nz > 0.35 && lx < 0 ? eyeG : eye);
    }
    S.glint(hx + 3.5, 8.8, 2.6, "#ffffff");

    // Two pairs of long slender waving antennae sweeping forward
    for (const sd of [-1, 1]) {
      const w = Math.sin(ph + (sd > 0 ? 0.8 : 0)) * 3.2;
      S.tube([
        [hx + 5.6, sd * 3.6, -0.5],
        [hx + 12.0, sd * 6.5 + w * 0.45, -1.5],
        [hx + 19.5, sd * 9.5 + w, -2.8]
      ], u => 0.95 - u * 0.5, arm);
      S.seg([hx + 5.4, sd * 2.2, -3.2], [hx + 10.5, sd * 4.2 + w * 0.3, -5.8], 0.75, 0.4, legM);
    }
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return giant_isopod_iso;
},
function(){
const goblin_shark_iso = (() => {
  // ミツクリザメ 12fps・24コマ（2:1アイソメ立体）
  const size = 82, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = (c) => (0xff000000 | (Math.round(clamp(c[2], 0, 255)) << 16) | (Math.round(clamp(c[1], 0, 255)) << 8) | Math.round(clamp(c[0], 0, 255))) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const DARK = [32, 20, 44], LIGHT = [255, 246, 222];
  const OUT = pack(rgb("#20121e"));
  const ramp = (h, dk, lt) => {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, l = lt === undefined ? 0.58 : lt;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.48), b, mix(b, LIGHT, l * 0.48), mix(b, LIGHT, l)].map(pack);
  };
  const ramp5 = (a, b, c, d, e) => [a, b, c, d, e].map(h => pack(rgb(h)));
  const flat = (h) => { const c = pack(rgb(h)); return [c, c, c, c, c]; };
  const solid = (c) => [c, c, c, c, c];

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const mul = (A, B) => [
    A[0]*B[0]+A[1]*B[3]+A[2]*B[6], A[0]*B[1]+A[1]*B[4]+A[2]*B[7], A[0]*B[2]+A[1]*B[5]+A[2]*B[8],
    A[3]*B[0]+A[4]*B[3]+A[5]*B[6], A[3]*B[1]+A[4]*B[4]+A[5]*B[7], A[3]*B[2]+A[4]*B[5]+A[5]*B[8],
    A[6]*B[0]+A[7]*B[3]+A[8]*B[6], A[6]*B[1]+A[7]*B[4]+A[8]*B[7], A[6]*B[2]+A[7]*B[5]+A[8]*B[8]
  ];
  const mv = (M, x, y, z) => [M[0]*x+M[1]*y+M[2]*z, M[3]*x+M[4]*y+M[5]*z, M[6]*x+M[7]*y+M[8]*z];
  const basisZ = (dx, dy, dz) => {
    const l = Math.hypot(dx, dy, dz) || 1;
    const zx = dx / l, zy = dy / l, zz = dz / l;
    let ux = 0, uy = 0, uz = 1;
    if (Math.abs(zz) > 0.92) { ux = 0; uy = 1; uz = 0; }
    let xx = uy * zz - uz * zy, xy = uz * zx - ux * zz, xz = ux * zy - uy * zx;
    const xl = Math.hypot(xx, xy, xz) || 1;
    xx /= xl; xy /= xl; xz /= xl;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return [xx, yx, zx, xy, yy, zy, xz, yz, zz];
  };

  // 光源：左上手前から（上面=明、左面=中、右面=暗）
  const LX = -0.32, LY = 0.56, LZ = 0.76;
  const LL = Math.hypot(LX, LY, LZ);
  const LNX = LX / LL, LNY = LY / LL, LNZ = LZ / LL;
  const shade = (l) => l > 0.70 ? 4 : l > 0.36 ? 3 : l > 0.02 ? 2 : l > -0.38 ? 1 : 0;

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 40.95, OY = 44.51, K = 0.8;

  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    // Ensure CCW winding for consistent outward normals
    let area = 0;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      area += p[0] * q[1] - q[0] * p[1];
    }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = (q[0] - p[0]) * sg, ey = (q[1] - p[1]) * sg;
      const l = Math.hypot(ex, ey) || 1;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) out.push([a, b, 0, d]);
      else if (ax === 1) out.push([a, 0, b, d]);
      else out.push([0, a, b, d]);
    }
    return out;
  }
  function bnd(pts) {
    let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
      if (p[2] < z0) z0 = p[2]; if (p[2] > z1) z1 = p[2];
    }
    return [[(x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5], Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 0.5];
  }
  function pushP(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = o.g || curG || prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0]*c[0]+m[1]*c[1]+m[2]*c[2]+t[0], m[3]*c[0]+m[4]*c[1]+m[5]*c[2]+t[1], m[6]*c[0]+m[7]*c[1]+m[8]*c[2]+t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  const S = {
    view(ox, oy, k) { OX = ox; OY = oy; K = k; },
    grp(v) { curG = v || 0; },
    newG() { return ++gid; },
    xf(M, pivot, T, rest) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || I3;
      curM = M;
      curT = [
        R[0]*p[0]+R[1]*p[1]+R[2]*p[2]-(M[0]*p[0]+M[1]*p[1]+M[2]*p[2])+v[0],
        R[3]*p[0]+R[4]*p[1]+R[5]*p[2]-(M[3]*p[0]+M[4]*p[1]+M[5]*p[2])+v[1],
        R[6]*p[0]+R[7]*p[1]+R[8]*p[2]-(M[6]*p[0]+M[7]*p[1]+M[8]*p[2])+v[2]
      ];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat, g) {
      const pl = [1,0,0,cx+hx, -1,0,0,-(cx-hx), 0,1,0,cy+hy, 0,-1,0,-(cy-hy), 0,0,1,cz+hz, 0,0,-1,-(cz-hz)];
      pushP(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat, g });
    },
    vpr(z0, z1, pts, mat, pat, g) {
      const pl = polyPlanes(pts, 0).concat([[0,0,1,z1],[0,0,-1,-z0]]);
      const all = []; for (const p of pts) { all.push([p[0],p[1],z0],[p[0],p[1],z1]); }
      const [c, r] = bnd(all);
      pushP(0, { pl: pl.flat(), c, r, mat, pat, g });
    },
    fpr(y0, y1, pts, mat, pat, g) {
      const pl = polyPlanes(pts, 1).concat([[0,1,0,y1],[0,-1,0,-y0]]);
      const all = []; for (const p of pts) { all.push([p[0],y0,p[1]],[p[0],y1,p[1]]); }
      const [c, r] = bnd(all);
      pushP(0, { pl: pl.flat(), c, r, mat, pat, g });
    },
    spr(x0, x1, pts, mat, pat, g) {
      const pl = polyPlanes(pts, 2).concat([[1,0,0,x1],[-1,0,0,-x0]]);
      const all = []; for (const p of pts) { all.push([x0,p[0],p[1]],[x1,p[0],p[1]]); }
      const [c, r] = bnd(all);
      pushP(0, { pl: pl.flat(), c, r, mat, pat, g });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, g) {
      const rm = Math.max(r0, r1);
      pushP(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / ((z1 - z0) || 1)], r: Math.hypot(rm, (z1 - z0) * 0.5), mat, pat, g });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, g) {
      pushP(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, g });
    },
    // 任意2点間の丸み付きテーパー円柱（脚・尾・首・角・ひれ）
    seg(a, b, r0, r1, mat, pat, cap = 3, g) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const L = Math.hypot(dx, dy, dz);
      const gg = g || curG || (++gid);
      if (L < 0.05) { S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat, gg); return gg; }
      const pm = curM, pt = curT;
      const B = basisZ(dx, dy, dz);
      const lm = pm ? mul(pm, B) : B;
      const lt = pm ? [pm[0]*a[0]+pm[1]*a[1]+pm[2]*a[2]+pt[0], pm[3]*a[0]+pm[4]*a[1]+pm[5]*a[2]+pt[1], pm[6]*a[0]+pm[7]*a[1]+pm[8]*a[2]+pt[2]] : [a[0], a[1], a[2]];
      curM = lm; curT = lt;
      pushP(1, { c: [0, 0, L * 0.5], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L * 0.5), mat, pat, g: gg });
      if (cap & 1) pushP(2, { c: [0, 0, 0], e: [r0, r0, r0], r: r0, mat, pat, g: gg });
      if (cap & 2) pushP(2, { c: [0, 0, L], e: [r1, r1, r1], r: r1, mat, pat, g: gg });
      curM = pm; curT = pt;
      return gg;
    },
    tube(pts, rFn, mat, pat, g) {
      const gg = g || curG || (++gid);
      for (let i = 0; i < pts.length - 1; i++) {
        const u0 = i / (pts.length - 1), u1 = (i + 1) / (pts.length - 1);
        const r0 = rFn(u0), r1 = rFn(u1);
        const pt = pat ? (lx, ly, lz, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => {
          const L = Math.hypot(pts[i+1][0]-pts[i][0], pts[i+1][1]-pts[i][1], pts[i+1][2]-pts[i][2]) || 1;
          const u = u0 + clamp(lz / L, 0, 1) * (u1 - u0);
          return pat(u, nx, ny, nz, wx, wy, wz, wnx, wny, wnz);
        } : null;
        S.seg(pts[i], pts[i + 1], r0, r1, mat, pt, i === pts.length - 2 ? 3 : 1, gg);
      }
      return gg;
    },
    // 任意3D座標に小さなハイライト点（目の白光・きらめき用）
    glint(x, y, z, cHex) {
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0]*x+m[1]*y+m[2]*z+t[0]; Y = m[3]*x+m[4]*y+m[5]*z+t[1]; Z = m[6]*x+m[7]*y+m[8]*z+t[2]; }
      dots.push([Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z)), pack(rgb(cHex))]);
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx + P[i+1]*dy + P[i+2]*dz;
        const num = P[i+3] - (P[i]*ox + P[i+1]*oy + P[i+2]*oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi+1]; hnz = P[bi+2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx*dx + dy*dy - kk*kk*dz*dz;
      const B = ux*dx + uy*dy - kk*dz*w0;
      const C = ux*ux + uy*uy - w0*w0;
      const D = B*B - A*C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let s0 = sa < sb ? sa : sb, s1 = sa < sb ? sb : sa;
      let cap = false;
      if (A < 0) {
        // Hyperbola branch handling for steep cones
        if (Math.abs(dz) < 1e-9) return false;
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const tmp = za; za = zb; zb = tmp; }
        const zmid = oz + zb * dz;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (Math.hypot(ox + s * dx - q[0], oy + s * dy - q[1]) > q[4] + kk * (zmid - q[2]) + 1e-4) return false;
      } else {
        if (Math.abs(dz) < 1e-9) {
          if (oz < q[2] || oz > q[3]) return false;
          s = s1;
        } else {
          let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
          if (za > zb) { const tmp = za; za = zb; zb = tmp; }
          const lo = s0 > za ? s0 : za;
          if (s1 >= zb) {
            if (zb < lo) return false;
            s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; cap = true;
          } else {
            if (s1 < lo) return false;
            s = s1;
          }
        }
        if (!cap) {
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = Math.hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1;
      const D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex) / rx, ny = (y + s*ey) / ry, nz = (z + s*ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  function render(t) {
    prims = []; dots = []; curM = null; curT = null; curG = 0; gid = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const bx = OX + K * (p.bc[0] - p.bc[1]);
      const by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1.5, ry = K * p.r * 1.2248 + 1.5;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0]*hnx + M[1]*hny + M[2]*hnz;
            ny = M[3]*hnx + M[4]*hny + M[5]*hnz;
            nz = M[6]*hnx + M[7]*hny + M[8]*hnz;
          }
          let r = p.mat;
          if (p.pat) {
            const wx = X0 + hs, wy = Y0 + hs, wz = hs;
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, wx, wy, wz, nx, ny, nz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LNX + ny * LNY + nz * LNZ)];
          lin[i] = r[0];
        }
      }
    }
    const gap = 6.2 / K;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i], id0 = oid[i];
        if ((col[i - 1] && oid[i - 1] !== id0 && dep[i - 1] > d + gap) ||
            (col[i + 1] && oid[i + 1] !== id0 && dep[i + 1] > d + gap) ||
            (col[i - size] && oid[i - size] !== id0 && dep[i - size] > d + gap) ||
            (col[i + size] && oid[i + size] !== id0 && dep[i + size] > d + gap)) {
          px[i] = lin[i];
        } else {
          px[i] = col[i];
        }
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) ||
                 (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (let k = 0; k < dots.length; k++) {
      const q = dots[k];
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }


  const pink = ramp5("#884e56", "#b8727a", "#e0989e", "#f4babc", "#ffdede");
  const belly = ramp5("#b89ca0", "#d4b8ba", "#e8d4d6", "#f4e6e8", "#fff4f4");
  const finTip = ramp5("#767c8a", "#9ca2b0", "#c0c6d2", "#d8dce6", "#eef0f6");
  const mouth = ramp5("#5a1a28", "#7c2434", "#9a3042", "#bc4458", "#d66074");
  const white = flat("#fffcf8"), dark = flat("#20121e");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const wag = Math.sin(ph) * 3.8;
    const thrust = Math.pow(Math.max(0, Math.sin(ph - 0.5)), 1.5) * 6.2;
    const bob = Math.sin(ph) * 1.2;
    S.xf(Rz(-0.26), [0, 0, 0], [0, 0, bob]);

    // Asymmetric long upper-lobe caudal fin
    S.xf(mul(Rz(-0.26), Rz(wag * 0.05)), [-22, wag * 0.85, 0], [0, 0, bob], Rz(-0.26));
    S.fpr(-0.75, 0.75, [[-18, 2.0], [-28, 10.5], [-34, 11.2], [-29, 2.5], [-24, -6.5], [-19, -2.0]], pink,
      (lx, ly, lz) => lx < -29 ? finTip : pink);
    S.xf(Rz(-0.26), [0, 0, 0], [0, 0, bob]);

    // 2 small rounded dorsal fins
    S.fpr(-0.7, 0.7, [[-12, 4.2], [-10, 8.8], [-5, 7.6], [-4, 4.2]], pink);
    S.fpr(-0.7, 0.7, [[-2, 5.2], [0.5, 10.8], [5.5, 9.2], [6.5, 5.2]], pink);

    // Pale-pink body
    S.tube([
      [-21, wag * 0.75, 0],
      [-10, wag * 0.2, 0.3],
      [2, 0, 0.5],
      [12, 0, 0.2]
    ], u => u < 0.25 ? 2.2 + u * 11 : u < 0.7 ? 5.0 + Math.sin((u - 0.25) / 0.45 * Math.PI * 0.85) * 2.8 : 7.0 - (u - 0.7) * 4.5,
      pink, (u, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => {
        if (wnz < -0.3) return belly;
        if (u > 0.65 && u < 0.88 && wnz > -0.2 && wnz < 0.35 && Math.floor(u * 42) % 2 === 0) return mouth;
        return pink;
      });

    // Broad low pectoral & pelvic fins
    for (const sd of [-1, 1]) {
      S.seg([4, sd * 5.2, -3.2], [-2, sd * 11.2, -7.8], 2.7, 1.3, pink);
      S.seg([-8, sd * 4.2, -3.0], [-11.5, sd * 8.2, -6.2], 2.0, 0.9, pink);
    }

    // Long flat blade-like pointed rostrum snout
    S.box(22.0, 0, 3.6, 10.2, 2.2, 1.4, pink);
    S.seg([28, 0, 3.6], [34.5, 0, 3.2], 1.7, 0.4, pink);

    // Extending crimson-lined goblin jaw & sharp white needle teeth!
    const jx = 12.5 + thrust;
    if (thrust > 0.8) {
      S.ell(10.5 + thrust * 0.5, 0, -1.2, 3.5 + thrust * 0.5, 2.8, 3.4, mouth);
    }
    S.seg([11 + thrust * 0.6, 0, -0.5], [jx + 7.2, 0, -1.2], 2.2, 1.0, pink);
    S.seg([11 + thrust * 0.5, 0, -4.6], [jx + 6.8, 0, -5.0], 1.9, 0.9, pink);
    for (let k = 0; k < 4; k++) {
      const tx = jx + 1.0 + k * 1.7;
      S.seg([tx, 1.1, -1.4], [tx, 1.1, -2.7], 0.38, 0.12, white);
      S.seg([tx, 1.0, -4.2], [tx, 1.0, -2.9], 0.38, 0.12, white);
    }

    // Tiny eerie dark bead eyes
    for (const sd of [-1, 1]) {
      S.ell(13.5, sd * 4.5, 2.6, 1.0, 0.6, 1.0, dark);
    }
    S.glint(13.3, 5.05, 3.1, "#fffcf8");
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return goblin_shark_iso;
},
function(){
const barreleye_fish_iso = (() => {
  // デメニギス 12fps・24コマ（2:1アイソメ立体）
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = (c) => (0xff000000 | (Math.round(clamp(c[2], 0, 255)) << 16) | (Math.round(clamp(c[1], 0, 255)) << 8) | Math.round(clamp(c[0], 0, 255))) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const DARK = [32, 20, 44], LIGHT = [255, 246, 222];
  const OUT = pack(rgb("#140e18"));
  const ramp = (h, dk, lt) => {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, l = lt === undefined ? 0.58 : lt;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.48), b, mix(b, LIGHT, l * 0.48), mix(b, LIGHT, l)].map(pack);
  };
  const ramp5 = (a, b, c, d, e) => [a, b, c, d, e].map(h => pack(rgb(h)));
  const flat = (h) => { const c = pack(rgb(h)); return [c, c, c, c, c]; };
  const solid = (c) => [c, c, c, c, c];

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const mul = (A, B) => [
    A[0]*B[0]+A[1]*B[3]+A[2]*B[6], A[0]*B[1]+A[1]*B[4]+A[2]*B[7], A[0]*B[2]+A[1]*B[5]+A[2]*B[8],
    A[3]*B[0]+A[4]*B[3]+A[5]*B[6], A[3]*B[1]+A[4]*B[4]+A[5]*B[7], A[3]*B[2]+A[4]*B[5]+A[5]*B[8],
    A[6]*B[0]+A[7]*B[3]+A[8]*B[6], A[6]*B[1]+A[7]*B[4]+A[8]*B[7], A[6]*B[2]+A[7]*B[5]+A[8]*B[8]
  ];
  const mv = (M, x, y, z) => [M[0]*x+M[1]*y+M[2]*z, M[3]*x+M[4]*y+M[5]*z, M[6]*x+M[7]*y+M[8]*z];
  const basisZ = (dx, dy, dz) => {
    const l = Math.hypot(dx, dy, dz) || 1;
    const zx = dx / l, zy = dy / l, zz = dz / l;
    let ux = 0, uy = 0, uz = 1;
    if (Math.abs(zz) > 0.92) { ux = 0; uy = 1; uz = 0; }
    let xx = uy * zz - uz * zy, xy = uz * zx - ux * zz, xz = ux * zy - uy * zx;
    const xl = Math.hypot(xx, xy, xz) || 1;
    xx /= xl; xy /= xl; xz /= xl;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return [xx, yx, zx, xy, yy, zy, xz, yz, zz];
  };

  // 光源：左上手前から（上面=明、左面=中、右面=暗）
  const LX = -0.32, LY = 0.56, LZ = 0.76;
  const LL = Math.hypot(LX, LY, LZ);
  const LNX = LX / LL, LNY = LY / LL, LNZ = LZ / LL;
  const shade = (l) => l > 0.70 ? 4 : l > 0.36 ? 3 : l > 0.02 ? 2 : l > -0.38 ? 1 : 0;

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 44.13, OY = 42.39, K = 1.04;

  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    // Ensure CCW winding for consistent outward normals
    let area = 0;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      area += p[0] * q[1] - q[0] * p[1];
    }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = (q[0] - p[0]) * sg, ey = (q[1] - p[1]) * sg;
      const l = Math.hypot(ex, ey) || 1;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) out.push([a, b, 0, d]);
      else if (ax === 1) out.push([a, 0, b, d]);
      else out.push([0, a, b, d]);
    }
    return out;
  }
  function bnd(pts) {
    let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
      if (p[2] < z0) z0 = p[2]; if (p[2] > z1) z1 = p[2];
    }
    return [[(x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5], Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 0.5];
  }
  function pushP(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = o.g || curG || prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0]*c[0]+m[1]*c[1]+m[2]*c[2]+t[0], m[3]*c[0]+m[4]*c[1]+m[5]*c[2]+t[1], m[6]*c[0]+m[7]*c[1]+m[8]*c[2]+t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  const S = {
    view(ox, oy, k) { OX = ox; OY = oy; K = k; },
    grp(v) { curG = v || 0; },
    newG() { return ++gid; },
    xf(M, pivot, T, rest) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || I3;
      curM = M;
      curT = [
        R[0]*p[0]+R[1]*p[1]+R[2]*p[2]-(M[0]*p[0]+M[1]*p[1]+M[2]*p[2])+v[0],
        R[3]*p[0]+R[4]*p[1]+R[5]*p[2]-(M[3]*p[0]+M[4]*p[1]+M[5]*p[2])+v[1],
        R[6]*p[0]+R[7]*p[1]+R[8]*p[2]-(M[6]*p[0]+M[7]*p[1]+M[8]*p[2])+v[2]
      ];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat, g) {
      const pl = [1,0,0,cx+hx, -1,0,0,-(cx-hx), 0,1,0,cy+hy, 0,-1,0,-(cy-hy), 0,0,1,cz+hz, 0,0,-1,-(cz-hz)];
      pushP(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat, g });
    },
    vpr(z0, z1, pts, mat, pat, g) {
      const pl = polyPlanes(pts, 0).concat([[0,0,1,z1],[0,0,-1,-z0]]);
      const all = []; for (const p of pts) { all.push([p[0],p[1],z0],[p[0],p[1],z1]); }
      const [c, r] = bnd(all);
      pushP(0, { pl: pl.flat(), c, r, mat, pat, g });
    },
    fpr(y0, y1, pts, mat, pat, g) {
      const pl = polyPlanes(pts, 1).concat([[0,1,0,y1],[0,-1,0,-y0]]);
      const all = []; for (const p of pts) { all.push([p[0],y0,p[1]],[p[0],y1,p[1]]); }
      const [c, r] = bnd(all);
      pushP(0, { pl: pl.flat(), c, r, mat, pat, g });
    },
    spr(x0, x1, pts, mat, pat, g) {
      const pl = polyPlanes(pts, 2).concat([[1,0,0,x1],[-1,0,0,-x0]]);
      const all = []; for (const p of pts) { all.push([x0,p[0],p[1]],[x1,p[0],p[1]]); }
      const [c, r] = bnd(all);
      pushP(0, { pl: pl.flat(), c, r, mat, pat, g });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, g) {
      const rm = Math.max(r0, r1);
      pushP(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / ((z1 - z0) || 1)], r: Math.hypot(rm, (z1 - z0) * 0.5), mat, pat, g });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, g) {
      pushP(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, g });
    },
    // 任意2点間の丸み付きテーパー円柱（脚・尾・首・角・ひれ）
    seg(a, b, r0, r1, mat, pat, cap = 3, g) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const L = Math.hypot(dx, dy, dz);
      const gg = g || curG || (++gid);
      if (L < 0.05) { S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat, gg); return gg; }
      const pm = curM, pt = curT;
      const B = basisZ(dx, dy, dz);
      const lm = pm ? mul(pm, B) : B;
      const lt = pm ? [pm[0]*a[0]+pm[1]*a[1]+pm[2]*a[2]+pt[0], pm[3]*a[0]+pm[4]*a[1]+pm[5]*a[2]+pt[1], pm[6]*a[0]+pm[7]*a[1]+pm[8]*a[2]+pt[2]] : [a[0], a[1], a[2]];
      curM = lm; curT = lt;
      pushP(1, { c: [0, 0, L * 0.5], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L * 0.5), mat, pat, g: gg });
      if (cap & 1) pushP(2, { c: [0, 0, 0], e: [r0, r0, r0], r: r0, mat, pat, g: gg });
      if (cap & 2) pushP(2, { c: [0, 0, L], e: [r1, r1, r1], r: r1, mat, pat, g: gg });
      curM = pm; curT = pt;
      return gg;
    },
    tube(pts, rFn, mat, pat, g) {
      const gg = g || curG || (++gid);
      for (let i = 0; i < pts.length - 1; i++) {
        const u0 = i / (pts.length - 1), u1 = (i + 1) / (pts.length - 1);
        const r0 = rFn(u0), r1 = rFn(u1);
        const pt = pat ? (lx, ly, lz, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => {
          const L = Math.hypot(pts[i+1][0]-pts[i][0], pts[i+1][1]-pts[i][1], pts[i+1][2]-pts[i][2]) || 1;
          const u = u0 + clamp(lz / L, 0, 1) * (u1 - u0);
          return pat(u, nx, ny, nz, wx, wy, wz, wnx, wny, wnz);
        } : null;
        S.seg(pts[i], pts[i + 1], r0, r1, mat, pt, i === pts.length - 2 ? 3 : 1, gg);
      }
      return gg;
    },
    // 任意3D座標に小さなハイライト点（目の白光・きらめき用）
    glint(x, y, z, cHex) {
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0]*x+m[1]*y+m[2]*z+t[0]; Y = m[3]*x+m[4]*y+m[5]*z+t[1]; Z = m[6]*x+m[7]*y+m[8]*z+t[2]; }
      dots.push([Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z)), pack(rgb(cHex))]);
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx + P[i+1]*dy + P[i+2]*dz;
        const num = P[i+3] - (P[i]*ox + P[i+1]*oy + P[i+2]*oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi+1]; hnz = P[bi+2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx*dx + dy*dy - kk*kk*dz*dz;
      const B = ux*dx + uy*dy - kk*dz*w0;
      const C = ux*ux + uy*uy - w0*w0;
      const D = B*B - A*C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let s0 = sa < sb ? sa : sb, s1 = sa < sb ? sb : sa;
      let cap = false;
      if (A < 0) {
        // Hyperbola branch handling for steep cones
        if (Math.abs(dz) < 1e-9) return false;
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const tmp = za; za = zb; zb = tmp; }
        const zmid = oz + zb * dz;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (Math.hypot(ox + s * dx - q[0], oy + s * dy - q[1]) > q[4] + kk * (zmid - q[2]) + 1e-4) return false;
      } else {
        if (Math.abs(dz) < 1e-9) {
          if (oz < q[2] || oz > q[3]) return false;
          s = s1;
        } else {
          let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
          if (za > zb) { const tmp = za; za = zb; zb = tmp; }
          const lo = s0 > za ? s0 : za;
          if (s1 >= zb) {
            if (zb < lo) return false;
            s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; cap = true;
          } else {
            if (s1 < lo) return false;
            s = s1;
          }
        }
        if (!cap) {
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = Math.hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1;
      const D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex) / rx, ny = (y + s*ey) / ry, nz = (z + s*ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  function render(t) {
    prims = []; dots = []; curM = null; curT = null; curG = 0; gid = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const bx = OX + K * (p.bc[0] - p.bc[1]);
      const by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1.5, ry = K * p.r * 1.2248 + 1.5;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0]*hnx + M[1]*hny + M[2]*hnz;
            ny = M[3]*hnx + M[4]*hny + M[5]*hnz;
            nz = M[6]*hnx + M[7]*hny + M[8]*hnz;
          }
          let r = p.mat;
          if (p.pat) {
            const wx = X0 + hs, wy = Y0 + hs, wz = hs;
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, wx, wy, wz, nx, ny, nz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LNX + ny * LNY + nz * LNZ)];
          lin[i] = r[0];
        }
      }
    }
    const gap = 6.2 / K;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i], id0 = oid[i];
        if ((col[i - 1] && oid[i - 1] !== id0 && dep[i - 1] > d + gap) ||
            (col[i + 1] && oid[i + 1] !== id0 && dep[i + 1] > d + gap) ||
            (col[i - size] && oid[i - size] !== id0 && dep[i - size] > d + gap) ||
            (col[i + size] && oid[i + size] !== id0 && dep[i + size] > d + gap)) {
          px[i] = lin[i];
        } else {
          px[i] = col[i];
        }
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) ||
                 (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (let k = 0; k < dots.length; k++) {
      const q = dots[k];
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }


  const brn = ramp5("#2a2022", "#423230", "#5e4842", "#866c60", "#a68c7e");
  const brnDk = ramp5("#1c1416", "#2a2022", "#382a28", "#423230", "#5e4842");
  const finM = ramp5("#423c48", "#524a56", "#8a8492", "#c2c0d0", "#e2e0ec");
  const domeRim = ramp5("#204456", "#48869e", "#86cee0", "#b8e6f2", "#e2faff");
  const domeBack = ramp5("#122634", "#1a3848", "#204456", "#306076", "#48869e");
  const eyeCyl = ramp5("#165828", "#248440", "#34aa50", "#40ce5c", "#64e878");
  const eyeLens = ramp5("#2a9c46", "#40ce5c", "#6eff7a", "#92ff84", "#e8ffe0");
  const dark = flat("#140e18");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const bob = Math.sin(ph) * 2.0;
    const eTilt = Math.sin(ph) * 0.14;
    const fw = Math.sin(ph * 2) * 0.36;
    S.xf(Rz(-0.26), [0, 0, 0], [0, 0, bob]);

    // Translucent tail fin & rear dorsal/anal fins
    S.xf(mul(Rz(-0.26), Rz(fw * 0.5)), [-18, 0, 0], [0, 0, bob], Rz(-0.26));
    S.fpr(-0.6, 0.6, [[-17, 3.0], [-27, 10.5], [-28, -10.5], [-17, -3.0]], finM);
    S.xf(Rz(-0.26), [0, 0, 0], [0, 0, bob]);
    S.fpr(-0.5, 0.5, [[-14, 7.2], [-10, 13.8], [-5, 11.2], [-4, 7.2]], finM);
    S.fpr(-0.5, 0.5, [[-14, -7.2], [-10, -13.2], [-5, -10.8], [-4, -7.2]], finM);

    // Dark brown deep-sea cylindrical body (rear & lower jaw)
    S.ell(-5.0, 0, -0.5, 16.5, 9.2, 10.0, brn, (lx, ly, lz) =>
      Math.floor(lx + 20) % 4 === 0 && Math.floor(lz + 12) % 4 === 0 ? brnDk : brn);
    S.ell(9.5, 0, -4.6, 10.5, 8.2, 5.2, brn);

    // Recessed dark-teal backing inside the transparent glass head dome
    S.ell(10.0, 0, 2.2, 8.6, 7.6, 7.2, domeBack);

    // Two glowing bright-GREEN upward-facing barrel eyes clearly visible inside!
    const eyeGlow = flat("#76ff7c"), eyeCore = flat("#e8ffe0");
    for (const sd of [-1, 1]) {
      const ey = sd * 3.4;
      S.xf(mul(Rz(-0.26), Ry(eTilt)), [11.2, ey, 0.5], [0, 0, bob], Rz(-0.26));
      const g = S.newG();
      S.cyl(11.2, ey, -0.5, 6.6, 3.0, 3.4, eyeCyl, null, g);
      S.ell(11.2, ey, 6.8, 3.4, 3.4, 2.2, eyeGlow, null, g);
      S.ell(11.6, ey + sd * 0.4, 8.2, 1.5, 1.5, 0.9, eyeCore, null, g);
      S.xf(Rz(-0.26), [0, 0, 0], [0, 0, bob]);
    }

    // Translucent glass dome rim shell (leaves wide opening over the glowing emerald eyes!)
    S.ell(11.0, 0, 2.6, 10.6, 9.4, 9.2, domeRim, (lx, ly, lz, nx, ny, nz) => {
      if (nz > -0.15 && (nx > -0.25 || ny > -0.25) && Math.hypot(nx - 0.3, ny - 0.3, nz - 0.55) < 1.12) {
        return null;
      }
      return domeRim;
    });
    // Crisp curved glass specular dots on dome
    S.glint(6.2, 8.2, 8.8, "#e2faff");
    S.glint(7.2, 7.8, 9.8, "#e2faff");
    S.glint(17.5, 3.8, 8.6, "#e2faff");

    // Tiny snout nostrils & frown mouth
    for (const sd of [-1, 1]) S.ell(18.5, sd * 3.0, -3.5, 0.9, 0.65, 0.9, dark);
    S.box(19.2, 0, -6.2, 0.8, 3.4, 0.55, dark);

    // Broad fluttering translucent pectoral fins
    for (const sd of [-1, 1]) {
      S.xf(mul(Rz(-0.26), Rx(sd * fw)), [-1.5, sd * 8.6, -4.2], [0, 0, bob], Rz(-0.26));
      S.ell(-6.8, sd * 11.4, -4.8, 6.5, 3.8, 1.3, finM);
      S.xf(Rz(-0.26), [0, 0, 0], [0, 0, bob]);
    }
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return barreleye_fish_iso;
},
function(){
const blobfish_iso = (() => {
  // ブロブフィッシュ 12fps・24コマ（2:1アイソメ立体）
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = (c) => (0xff000000 | (Math.round(clamp(c[2], 0, 255)) << 16) | (Math.round(clamp(c[1], 0, 255)) << 8) | Math.round(clamp(c[0], 0, 255))) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const DARK = [32, 20, 44], LIGHT = [255, 246, 222];
  const OUT = pack(rgb("#241420"));
  const ramp = (h, dk, lt) => {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, l = lt === undefined ? 0.58 : lt;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.48), b, mix(b, LIGHT, l * 0.48), mix(b, LIGHT, l)].map(pack);
  };
  const ramp5 = (a, b, c, d, e) => [a, b, c, d, e].map(h => pack(rgb(h)));
  const flat = (h) => { const c = pack(rgb(h)); return [c, c, c, c, c]; };
  const solid = (c) => [c, c, c, c, c];

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const mul = (A, B) => [
    A[0]*B[0]+A[1]*B[3]+A[2]*B[6], A[0]*B[1]+A[1]*B[4]+A[2]*B[7], A[0]*B[2]+A[1]*B[5]+A[2]*B[8],
    A[3]*B[0]+A[4]*B[3]+A[5]*B[6], A[3]*B[1]+A[4]*B[4]+A[5]*B[7], A[3]*B[2]+A[4]*B[5]+A[5]*B[8],
    A[6]*B[0]+A[7]*B[3]+A[8]*B[6], A[6]*B[1]+A[7]*B[4]+A[8]*B[7], A[6]*B[2]+A[7]*B[5]+A[8]*B[8]
  ];
  const mv = (M, x, y, z) => [M[0]*x+M[1]*y+M[2]*z, M[3]*x+M[4]*y+M[5]*z, M[6]*x+M[7]*y+M[8]*z];
  const basisZ = (dx, dy, dz) => {
    const l = Math.hypot(dx, dy, dz) || 1;
    const zx = dx / l, zy = dy / l, zz = dz / l;
    let ux = 0, uy = 0, uz = 1;
    if (Math.abs(zz) > 0.92) { ux = 0; uy = 1; uz = 0; }
    let xx = uy * zz - uz * zy, xy = uz * zx - ux * zz, xz = ux * zy - uy * zx;
    const xl = Math.hypot(xx, xy, xz) || 1;
    xx /= xl; xy /= xl; xz /= xl;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return [xx, yx, zx, xy, yy, zy, xz, yz, zz];
  };

  // 光源：左上手前から（上面=明、左面=中、右面=暗）
  const LX = -0.32, LY = 0.56, LZ = 0.76;
  const LL = Math.hypot(LX, LY, LZ);
  const LNX = LX / LL, LNY = LY / LL, LNZ = LZ / LL;
  const shade = (l) => l > 0.70 ? 4 : l > 0.36 ? 3 : l > 0.02 ? 2 : l > -0.38 ? 1 : 0;

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 42.45, OY = 39.59, K = 1.06;

  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    // Ensure CCW winding for consistent outward normals
    let area = 0;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      area += p[0] * q[1] - q[0] * p[1];
    }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = (q[0] - p[0]) * sg, ey = (q[1] - p[1]) * sg;
      const l = Math.hypot(ex, ey) || 1;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) out.push([a, b, 0, d]);
      else if (ax === 1) out.push([a, 0, b, d]);
      else out.push([0, a, b, d]);
    }
    return out;
  }
  function bnd(pts) {
    let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
      if (p[2] < z0) z0 = p[2]; if (p[2] > z1) z1 = p[2];
    }
    return [[(x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5], Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 0.5];
  }
  function pushP(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = o.g || curG || prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0]*c[0]+m[1]*c[1]+m[2]*c[2]+t[0], m[3]*c[0]+m[4]*c[1]+m[5]*c[2]+t[1], m[6]*c[0]+m[7]*c[1]+m[8]*c[2]+t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  const S = {
    view(ox, oy, k) { OX = ox; OY = oy; K = k; },
    grp(v) { curG = v || 0; },
    newG() { return ++gid; },
    xf(M, pivot, T, rest) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || I3;
      curM = M;
      curT = [
        R[0]*p[0]+R[1]*p[1]+R[2]*p[2]-(M[0]*p[0]+M[1]*p[1]+M[2]*p[2])+v[0],
        R[3]*p[0]+R[4]*p[1]+R[5]*p[2]-(M[3]*p[0]+M[4]*p[1]+M[5]*p[2])+v[1],
        R[6]*p[0]+R[7]*p[1]+R[8]*p[2]-(M[6]*p[0]+M[7]*p[1]+M[8]*p[2])+v[2]
      ];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat, g) {
      const pl = [1,0,0,cx+hx, -1,0,0,-(cx-hx), 0,1,0,cy+hy, 0,-1,0,-(cy-hy), 0,0,1,cz+hz, 0,0,-1,-(cz-hz)];
      pushP(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat, g });
    },
    vpr(z0, z1, pts, mat, pat, g) {
      const pl = polyPlanes(pts, 0).concat([[0,0,1,z1],[0,0,-1,-z0]]);
      const all = []; for (const p of pts) { all.push([p[0],p[1],z0],[p[0],p[1],z1]); }
      const [c, r] = bnd(all);
      pushP(0, { pl: pl.flat(), c, r, mat, pat, g });
    },
    fpr(y0, y1, pts, mat, pat, g) {
      const pl = polyPlanes(pts, 1).concat([[0,1,0,y1],[0,-1,0,-y0]]);
      const all = []; for (const p of pts) { all.push([p[0],y0,p[1]],[p[0],y1,p[1]]); }
      const [c, r] = bnd(all);
      pushP(0, { pl: pl.flat(), c, r, mat, pat, g });
    },
    spr(x0, x1, pts, mat, pat, g) {
      const pl = polyPlanes(pts, 2).concat([[1,0,0,x1],[-1,0,0,-x0]]);
      const all = []; for (const p of pts) { all.push([x0,p[0],p[1]],[x1,p[0],p[1]]); }
      const [c, r] = bnd(all);
      pushP(0, { pl: pl.flat(), c, r, mat, pat, g });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, g) {
      const rm = Math.max(r0, r1);
      pushP(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / ((z1 - z0) || 1)], r: Math.hypot(rm, (z1 - z0) * 0.5), mat, pat, g });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, g) {
      pushP(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, g });
    },
    // 任意2点間の丸み付きテーパー円柱（脚・尾・首・角・ひれ）
    seg(a, b, r0, r1, mat, pat, cap = 3, g) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const L = Math.hypot(dx, dy, dz);
      const gg = g || curG || (++gid);
      if (L < 0.05) { S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat, gg); return gg; }
      const pm = curM, pt = curT;
      const B = basisZ(dx, dy, dz);
      const lm = pm ? mul(pm, B) : B;
      const lt = pm ? [pm[0]*a[0]+pm[1]*a[1]+pm[2]*a[2]+pt[0], pm[3]*a[0]+pm[4]*a[1]+pm[5]*a[2]+pt[1], pm[6]*a[0]+pm[7]*a[1]+pm[8]*a[2]+pt[2]] : [a[0], a[1], a[2]];
      curM = lm; curT = lt;
      pushP(1, { c: [0, 0, L * 0.5], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L * 0.5), mat, pat, g: gg });
      if (cap & 1) pushP(2, { c: [0, 0, 0], e: [r0, r0, r0], r: r0, mat, pat, g: gg });
      if (cap & 2) pushP(2, { c: [0, 0, L], e: [r1, r1, r1], r: r1, mat, pat, g: gg });
      curM = pm; curT = pt;
      return gg;
    },
    tube(pts, rFn, mat, pat, g) {
      const gg = g || curG || (++gid);
      for (let i = 0; i < pts.length - 1; i++) {
        const u0 = i / (pts.length - 1), u1 = (i + 1) / (pts.length - 1);
        const r0 = rFn(u0), r1 = rFn(u1);
        const pt = pat ? (lx, ly, lz, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => {
          const L = Math.hypot(pts[i+1][0]-pts[i][0], pts[i+1][1]-pts[i][1], pts[i+1][2]-pts[i][2]) || 1;
          const u = u0 + clamp(lz / L, 0, 1) * (u1 - u0);
          return pat(u, nx, ny, nz, wx, wy, wz, wnx, wny, wnz);
        } : null;
        S.seg(pts[i], pts[i + 1], r0, r1, mat, pt, i === pts.length - 2 ? 3 : 1, gg);
      }
      return gg;
    },
    // 任意3D座標に小さなハイライト点（目の白光・きらめき用）
    glint(x, y, z, cHex) {
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0]*x+m[1]*y+m[2]*z+t[0]; Y = m[3]*x+m[4]*y+m[5]*z+t[1]; Z = m[6]*x+m[7]*y+m[8]*z+t[2]; }
      dots.push([Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z)), pack(rgb(cHex))]);
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx + P[i+1]*dy + P[i+2]*dz;
        const num = P[i+3] - (P[i]*ox + P[i+1]*oy + P[i+2]*oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi+1]; hnz = P[bi+2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx*dx + dy*dy - kk*kk*dz*dz;
      const B = ux*dx + uy*dy - kk*dz*w0;
      const C = ux*ux + uy*uy - w0*w0;
      const D = B*B - A*C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let s0 = sa < sb ? sa : sb, s1 = sa < sb ? sb : sa;
      let cap = false;
      if (A < 0) {
        // Hyperbola branch handling for steep cones
        if (Math.abs(dz) < 1e-9) return false;
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const tmp = za; za = zb; zb = tmp; }
        const zmid = oz + zb * dz;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (Math.hypot(ox + s * dx - q[0], oy + s * dy - q[1]) > q[4] + kk * (zmid - q[2]) + 1e-4) return false;
      } else {
        if (Math.abs(dz) < 1e-9) {
          if (oz < q[2] || oz > q[3]) return false;
          s = s1;
        } else {
          let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
          if (za > zb) { const tmp = za; za = zb; zb = tmp; }
          const lo = s0 > za ? s0 : za;
          if (s1 >= zb) {
            if (zb < lo) return false;
            s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; cap = true;
          } else {
            if (s1 < lo) return false;
            s = s1;
          }
        }
        if (!cap) {
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = Math.hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1;
      const D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex) / rx, ny = (y + s*ey) / ry, nz = (z + s*ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  function render(t) {
    prims = []; dots = []; curM = null; curT = null; curG = 0; gid = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const bx = OX + K * (p.bc[0] - p.bc[1]);
      const by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1.5, ry = K * p.r * 1.2248 + 1.5;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0]*hnx + M[1]*hny + M[2]*hnz;
            ny = M[3]*hnx + M[4]*hny + M[5]*hnz;
            nz = M[6]*hnx + M[7]*hny + M[8]*hnz;
          }
          let r = p.mat;
          if (p.pat) {
            const wx = X0 + hs, wy = Y0 + hs, wz = hs;
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, wx, wy, wz, nx, ny, nz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LNX + ny * LNY + nz * LNZ)];
          lin[i] = r[0];
        }
      }
    }
    const gap = 6.2 / K;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i], id0 = oid[i];
        if ((col[i - 1] && oid[i - 1] !== id0 && dep[i - 1] > d + gap) ||
            (col[i + 1] && oid[i + 1] !== id0 && dep[i + 1] > d + gap) ||
            (col[i - size] && oid[i - size] !== id0 && dep[i - size] > d + gap) ||
            (col[i + size] && oid[i + size] !== id0 && dep[i + size] > d + gap)) {
          px[i] = lin[i];
        } else {
          px[i] = col[i];
        }
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) ||
                 (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (let k = 0; k < dots.length; k++) {
      const q = dots[k];
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }


  const jelly = ramp5("#985c66", "#c28088", "#e4a6ac", "#f6cace", "#ffeaea");
  const crease = ramp5("#582e38", "#7a4452", "#985c66", "#b87680", "#d6929a");
  const dark = flat("#241420");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const jx = Math.sin(ph) * 1.4;
    const jz = -Math.sin(ph) * 1.1;
    const fw = Math.sin(ph * 2) * 0.35;
    S.xf(Rz(0.45), [0, 0, 0], [0, 0, jz * 0.6]);

    // Small rear tadpole tail peeking out back-left
    S.tube([[-12, 0, -2.5], [-20, Math.sin(ph - 1.0) * 2.2, -3.5], [-26, Math.sin(ph - 1.6) * 3.0, -4.0]], u => 6.0 - u * 3.2, jelly);

    // Squishy dome head + melting floppy cheeks/jowls!
    S.ell(0, 0, 2.5, 14.2 + jx * 0.4, 15.2 + jx, 12.6 + jz, jelly);
    for (const sd of [-1, 1]) {
      S.ell(2.5, sd * 10.6, -4.8, 10.2, 8.6 + jx * 0.5, 7.6 - jz * 0.4, jelly);
    }
    S.ell(1.5, 0, -6.2, 11.2, 12.6, 6.2, jelly);

    // Tiny jiggly side pectoral fins
    for (const sd of [-1, 1]) {
      S.xf(mul(Rz(0.45), Rz(sd * fw * 0.4)), [-4, sd * 15.5, -5.8], [0, 0, jz * 0.6], Rz(0.45));
      S.ell(-5.5, sd * 18.8, -5.8, 4.4, 3.6, 2.0, jelly);
      S.xf(Rz(0.45), [0, 0, 0], [0, 0, jz * 0.6]);
    }

    // Wide grumpy downturned frown mouth visibly carved along lower face
    for (let i = -5; i <= 5; i++) {
      const u = i / 5;
      S.ell(13.6 - u * u * 3.8, i * 2.2, -4.6 - u * u * 3.2, 1.8, 1.7, 1.15, crease);
    }

    // Huge iconic droopy bulbous jelly nose resting over center of frown!
    S.ell(14.5, 0, -0.5 + jz * 0.6, 5.2, 5.6, 4.9, jelly);

    // Cute blank dark bead eyes clearly visible on front of forehead flanking nose!
    for (const sd of [-1, 1]) {
      S.ell(12.8, sd * 6.8, 4.2 + jz * 0.4, 1.9, 1.7, 1.8, dark);
    }
    S.glint(14.2, 7.2, 5.0, "#fffcfc");
    S.glint(14.2, -6.2, 5.0, "#fffcfc");
    S.glint(14.8, 2.2, 2.6, "#fffcfc");
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return blobfish_iso;
},
function(){
const leafy_seadragon_iso = (() => {
  // リーフィーシードラゴン 12fps・24コマ（2:1アイソメ立体）
  const size = 82, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = (c) => (0xff000000 | (Math.round(clamp(c[2], 0, 255)) << 16) | (Math.round(clamp(c[1], 0, 255)) << 8) | Math.round(clamp(c[0], 0, 255))) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const DARK = [32, 20, 44], LIGHT = [255, 246, 222];
  const OUT = pack(rgb("#181618"));
  const ramp = (h, dk, lt) => {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, l = lt === undefined ? 0.58 : lt;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.48), b, mix(b, LIGHT, l * 0.48), mix(b, LIGHT, l)].map(pack);
  };
  const ramp5 = (a, b, c, d, e) => [a, b, c, d, e].map(h => pack(rgb(h)));
  const flat = (h) => { const c = pack(rgb(h)); return [c, c, c, c, c]; };
  const solid = (c) => [c, c, c, c, c];

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const mul = (A, B) => [
    A[0]*B[0]+A[1]*B[3]+A[2]*B[6], A[0]*B[1]+A[1]*B[4]+A[2]*B[7], A[0]*B[2]+A[1]*B[5]+A[2]*B[8],
    A[3]*B[0]+A[4]*B[3]+A[5]*B[6], A[3]*B[1]+A[4]*B[4]+A[5]*B[7], A[3]*B[2]+A[4]*B[5]+A[5]*B[8],
    A[6]*B[0]+A[7]*B[3]+A[8]*B[6], A[6]*B[1]+A[7]*B[4]+A[8]*B[7], A[6]*B[2]+A[7]*B[5]+A[8]*B[8]
  ];
  const mv = (M, x, y, z) => [M[0]*x+M[1]*y+M[2]*z, M[3]*x+M[4]*y+M[5]*z, M[6]*x+M[7]*y+M[8]*z];
  const basisZ = (dx, dy, dz) => {
    const l = Math.hypot(dx, dy, dz) || 1;
    const zx = dx / l, zy = dy / l, zz = dz / l;
    let ux = 0, uy = 0, uz = 1;
    if (Math.abs(zz) > 0.92) { ux = 0; uy = 1; uz = 0; }
    let xx = uy * zz - uz * zy, xy = uz * zx - ux * zz, xz = ux * zy - uy * zx;
    const xl = Math.hypot(xx, xy, xz) || 1;
    xx /= xl; xy /= xl; xz /= xl;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return [xx, yx, zx, xy, yy, zy, xz, yz, zz];
  };

  // 光源：左上手前から（上面=明、左面=中、右面=暗）
  const LX = -0.32, LY = 0.56, LZ = 0.76;
  const LL = Math.hypot(LX, LY, LZ);
  const LNX = LX / LL, LNY = LY / LL, LNZ = LZ / LL;
  const shade = (l) => l > 0.70 ? 4 : l > 0.36 ? 3 : l > 0.02 ? 2 : l > -0.38 ? 1 : 0;

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 38.86, OY = 41.64, K = 0.98;

  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    // Ensure CCW winding for consistent outward normals
    let area = 0;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      area += p[0] * q[1] - q[0] * p[1];
    }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = (q[0] - p[0]) * sg, ey = (q[1] - p[1]) * sg;
      const l = Math.hypot(ex, ey) || 1;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) out.push([a, b, 0, d]);
      else if (ax === 1) out.push([a, 0, b, d]);
      else out.push([0, a, b, d]);
    }
    return out;
  }
  function bnd(pts) {
    let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
      if (p[2] < z0) z0 = p[2]; if (p[2] > z1) z1 = p[2];
    }
    return [[(x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5], Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 0.5];
  }
  function pushP(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = o.g || curG || prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0]*c[0]+m[1]*c[1]+m[2]*c[2]+t[0], m[3]*c[0]+m[4]*c[1]+m[5]*c[2]+t[1], m[6]*c[0]+m[7]*c[1]+m[8]*c[2]+t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  const S = {
    view(ox, oy, k) { OX = ox; OY = oy; K = k; },
    grp(v) { curG = v || 0; },
    newG() { return ++gid; },
    xf(M, pivot, T, rest) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || I3;
      curM = M;
      curT = [
        R[0]*p[0]+R[1]*p[1]+R[2]*p[2]-(M[0]*p[0]+M[1]*p[1]+M[2]*p[2])+v[0],
        R[3]*p[0]+R[4]*p[1]+R[5]*p[2]-(M[3]*p[0]+M[4]*p[1]+M[5]*p[2])+v[1],
        R[6]*p[0]+R[7]*p[1]+R[8]*p[2]-(M[6]*p[0]+M[7]*p[1]+M[8]*p[2])+v[2]
      ];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat, g) {
      const pl = [1,0,0,cx+hx, -1,0,0,-(cx-hx), 0,1,0,cy+hy, 0,-1,0,-(cy-hy), 0,0,1,cz+hz, 0,0,-1,-(cz-hz)];
      pushP(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat, g });
    },
    vpr(z0, z1, pts, mat, pat, g) {
      const pl = polyPlanes(pts, 0).concat([[0,0,1,z1],[0,0,-1,-z0]]);
      const all = []; for (const p of pts) { all.push([p[0],p[1],z0],[p[0],p[1],z1]); }
      const [c, r] = bnd(all);
      pushP(0, { pl: pl.flat(), c, r, mat, pat, g });
    },
    fpr(y0, y1, pts, mat, pat, g) {
      const pl = polyPlanes(pts, 1).concat([[0,1,0,y1],[0,-1,0,-y0]]);
      const all = []; for (const p of pts) { all.push([p[0],y0,p[1]],[p[0],y1,p[1]]); }
      const [c, r] = bnd(all);
      pushP(0, { pl: pl.flat(), c, r, mat, pat, g });
    },
    spr(x0, x1, pts, mat, pat, g) {
      const pl = polyPlanes(pts, 2).concat([[1,0,0,x1],[-1,0,0,-x0]]);
      const all = []; for (const p of pts) { all.push([x0,p[0],p[1]],[x1,p[0],p[1]]); }
      const [c, r] = bnd(all);
      pushP(0, { pl: pl.flat(), c, r, mat, pat, g });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, g) {
      const rm = Math.max(r0, r1);
      pushP(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / ((z1 - z0) || 1)], r: Math.hypot(rm, (z1 - z0) * 0.5), mat, pat, g });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, g) {
      pushP(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, g });
    },
    // 任意2点間の丸み付きテーパー円柱（脚・尾・首・角・ひれ）
    seg(a, b, r0, r1, mat, pat, cap = 3, g) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const L = Math.hypot(dx, dy, dz);
      const gg = g || curG || (++gid);
      if (L < 0.05) { S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat, gg); return gg; }
      const pm = curM, pt = curT;
      const B = basisZ(dx, dy, dz);
      const lm = pm ? mul(pm, B) : B;
      const lt = pm ? [pm[0]*a[0]+pm[1]*a[1]+pm[2]*a[2]+pt[0], pm[3]*a[0]+pm[4]*a[1]+pm[5]*a[2]+pt[1], pm[6]*a[0]+pm[7]*a[1]+pm[8]*a[2]+pt[2]] : [a[0], a[1], a[2]];
      curM = lm; curT = lt;
      pushP(1, { c: [0, 0, L * 0.5], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L * 0.5), mat, pat, g: gg });
      if (cap & 1) pushP(2, { c: [0, 0, 0], e: [r0, r0, r0], r: r0, mat, pat, g: gg });
      if (cap & 2) pushP(2, { c: [0, 0, L], e: [r1, r1, r1], r: r1, mat, pat, g: gg });
      curM = pm; curT = pt;
      return gg;
    },
    tube(pts, rFn, mat, pat, g) {
      const gg = g || curG || (++gid);
      for (let i = 0; i < pts.length - 1; i++) {
        const u0 = i / (pts.length - 1), u1 = (i + 1) / (pts.length - 1);
        const r0 = rFn(u0), r1 = rFn(u1);
        const pt = pat ? (lx, ly, lz, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => {
          const L = Math.hypot(pts[i+1][0]-pts[i][0], pts[i+1][1]-pts[i][1], pts[i+1][2]-pts[i][2]) || 1;
          const u = u0 + clamp(lz / L, 0, 1) * (u1 - u0);
          return pat(u, nx, ny, nz, wx, wy, wz, wnx, wny, wnz);
        } : null;
        S.seg(pts[i], pts[i + 1], r0, r1, mat, pt, i === pts.length - 2 ? 3 : 1, gg);
      }
      return gg;
    },
    // 任意3D座標に小さなハイライト点（目の白光・きらめき用）
    glint(x, y, z, cHex) {
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0]*x+m[1]*y+m[2]*z+t[0]; Y = m[3]*x+m[4]*y+m[5]*z+t[1]; Z = m[6]*x+m[7]*y+m[8]*z+t[2]; }
      dots.push([Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z)), pack(rgb(cHex))]);
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx + P[i+1]*dy + P[i+2]*dz;
        const num = P[i+3] - (P[i]*ox + P[i+1]*oy + P[i+2]*oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi+1]; hnz = P[bi+2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx*dx + dy*dy - kk*kk*dz*dz;
      const B = ux*dx + uy*dy - kk*dz*w0;
      const C = ux*ux + uy*uy - w0*w0;
      const D = B*B - A*C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let s0 = sa < sb ? sa : sb, s1 = sa < sb ? sb : sa;
      let cap = false;
      if (A < 0) {
        // Hyperbola branch handling for steep cones
        if (Math.abs(dz) < 1e-9) return false;
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const tmp = za; za = zb; zb = tmp; }
        const zmid = oz + zb * dz;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (Math.hypot(ox + s * dx - q[0], oy + s * dy - q[1]) > q[4] + kk * (zmid - q[2]) + 1e-4) return false;
      } else {
        if (Math.abs(dz) < 1e-9) {
          if (oz < q[2] || oz > q[3]) return false;
          s = s1;
        } else {
          let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
          if (za > zb) { const tmp = za; za = zb; zb = tmp; }
          const lo = s0 > za ? s0 : za;
          if (s1 >= zb) {
            if (zb < lo) return false;
            s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; cap = true;
          } else {
            if (s1 < lo) return false;
            s = s1;
          }
        }
        if (!cap) {
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = Math.hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1;
      const D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex) / rx, ny = (y + s*ey) / ry, nz = (z + s*ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  function render(t) {
    prims = []; dots = []; curM = null; curT = null; curG = 0; gid = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const bx = OX + K * (p.bc[0] - p.bc[1]);
      const by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1.5, ry = K * p.r * 1.2248 + 1.5;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0]*hnx + M[1]*hny + M[2]*hnz;
            ny = M[3]*hnx + M[4]*hny + M[5]*hnz;
            nz = M[6]*hnx + M[7]*hny + M[8]*hnz;
          }
          let r = p.mat;
          if (p.pat) {
            const wx = X0 + hs, wy = Y0 + hs, wz = hs;
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, wx, wy, wz, nx, ny, nz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LNX + ny * LNY + nz * LNZ)];
          lin[i] = r[0];
        }
      }
    }
    const gap = 6.2 / K;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i], id0 = oid[i];
        if ((col[i - 1] && oid[i - 1] !== id0 && dep[i - 1] > d + gap) ||
            (col[i + 1] && oid[i + 1] !== id0 && dep[i + 1] > d + gap) ||
            (col[i - size] && oid[i - size] !== id0 && dep[i - size] > d + gap) ||
            (col[i + size] && oid[i + size] !== id0 && dep[i + size] > d + gap)) {
          px[i] = lin[i];
        } else {
          px[i] = col[i];
        }
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) ||
                 (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (let k = 0; k < dots.length; k++) {
      const q = dots[k];
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }


  const leafG = ramp5("#44561e", "#6c862a", "#9cb83e", "#cee062", "#f2f8a4");
  const gold = ramp5("#6a441c", "#9c6a2a", "#d09a42", "#e8be5e", "#f4ce72");
  const dark = flat("#181618");

  function drawLeaf(S, bx, by, bz, dx, dy, dz, len, sway, warm) {
    const mx = bx + dx * len * 0.42 + sway * 0.4;
    const my = by + dy * len * 0.42 + sway * 0.35;
    const mz = bz + dz * len * 0.42;
    const ex = bx + dx * len + sway;
    const ey = by + dy * len + sway * 0.8;
    const ez = bz + dz * len;
    const g = S.newG();
    const m = warm ? gold : leafG;
    S.seg([bx, by, bz], [mx, my, mz], 0.65, 0.8, leafG, null, 3, g);
    S.seg([mx, my, mz], [ex, ey, ez], 2.5, 0.8, m, null, 3, g);
    S.ell((mx + ex) * 0.5, (my + ey) * 0.5, (mz + ez) * 0.5, 2.8, 1.4, 2.6, m, null, g);
  }

  function build(t, S) {
    const ph = (t / N) * TAU;
    const bob = Math.sin(ph) * 1.5;
    S.xf(Rz(-0.22), [0, 0, 0], [0, 0, bob]);

    // Lush swaying kelp-like leafy fronds blooming off back and belly!
    const defs = [
      [-18, 0, 1.5, -0.5, 0.15, 0.85, 11, 0.2, false],
      [-11, 0, 3.0, -0.25, -0.2, 0.95, 14, 0.8, true],
      [-3, 0, 3.5, -0.1, 0.25, 0.96, 15, 1.4, false],
      [5, 0, 2.8, 0.15, -0.25, 0.95, 14, 2.0, false],
      [13, 0, 5.8, 0.25, 0.15, 0.95, 11, 2.5, true],
      [-14, 0, -2.5, -0.45, -0.2, -0.86, 12, 0.5, false],
      [-6, 0, -3.5, -0.2, 0.22, -0.95, 15, 1.2, true],
      [3, 0, -3.2, 0.1, -0.22, -0.95, 14, 1.8, false],
      [10, 0, -2.0, 0.3, 0.2, -0.92, 12, 2.4, false],
      [17, 0, 1.8, 0.5, -0.15, -0.85, 8.5, 2.9, true]
    ];
    for (const [bx, by, bz, dx, dy, dz, len, po, warm] of defs) {
      drawLeaf(S, bx, by, bz, dx, dy, dz, len, Math.sin(ph + po) * 2.8, warm);
    }

    // S-arched golden-brown & chartreuse ringed body
    S.tube([
      [-23, 0, -1.5],
      [-14, 0, 2.0],
      [-4, 0, 3.6],
      [5, 0, -0.5],
      [13, 0, 4.2],
      [18.5, 0, 8.0]
    ], u => u < 0.35 ? 1.5 + u * 4.5 : u < 0.65 ? 3.8 + Math.sin((u - 0.35) / 0.3 * Math.PI) * 1.4 : 3.6 - (u - 0.65) * 3.0,
      gold, (u) => Math.floor(u * 14) % 2 === 0 ? gold : leafG);

    // Long slender tubular seahorse snout + leafy crest + bright eye
    S.seg([19.2, 0, 8.8], [29.0, 0, 7.2], 2.0, 0.9, gold);
    S.ell(29.4, 0, 7.2, 1.1, 1.2, 1.3, gold);
    S.seg([18.5, 0, 10.6], [17.2, 0, 14.2], 1.1, 0.45, leafG);
    for (const sd of [-1, 1]) {
      S.ell(20.2, sd * 1.85, 9.2, 1.0, 0.5, 1.0, dark);
    }
    S.glint(20.0, 2.35, 9.7, "#fffae2");
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return leafy_seadragon_iso;
},
function(){
const lionfish_iso = (() => {
  // ミノカサゴ 12fps・24コマ（2:1アイソメ立体）
  const size = 82, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = (c) => (0xff000000 | (Math.round(clamp(c[2], 0, 255)) << 16) | (Math.round(clamp(c[1], 0, 255)) << 8) | Math.round(clamp(c[0], 0, 255))) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const DARK = [32, 20, 44], LIGHT = [255, 246, 222];
  const OUT = pack(rgb("#1c101a"));
  const ramp = (h, dk, lt) => {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, l = lt === undefined ? 0.58 : lt;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.48), b, mix(b, LIGHT, l * 0.48), mix(b, LIGHT, l)].map(pack);
  };
  const ramp5 = (a, b, c, d, e) => [a, b, c, d, e].map(h => pack(rgb(h)));
  const flat = (h) => { const c = pack(rgb(h)); return [c, c, c, c, c]; };
  const solid = (c) => [c, c, c, c, c];

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const mul = (A, B) => [
    A[0]*B[0]+A[1]*B[3]+A[2]*B[6], A[0]*B[1]+A[1]*B[4]+A[2]*B[7], A[0]*B[2]+A[1]*B[5]+A[2]*B[8],
    A[3]*B[0]+A[4]*B[3]+A[5]*B[6], A[3]*B[1]+A[4]*B[4]+A[5]*B[7], A[3]*B[2]+A[4]*B[5]+A[5]*B[8],
    A[6]*B[0]+A[7]*B[3]+A[8]*B[6], A[6]*B[1]+A[7]*B[4]+A[8]*B[7], A[6]*B[2]+A[7]*B[5]+A[8]*B[8]
  ];
  const mv = (M, x, y, z) => [M[0]*x+M[1]*y+M[2]*z, M[3]*x+M[4]*y+M[5]*z, M[6]*x+M[7]*y+M[8]*z];
  const basisZ = (dx, dy, dz) => {
    const l = Math.hypot(dx, dy, dz) || 1;
    const zx = dx / l, zy = dy / l, zz = dz / l;
    let ux = 0, uy = 0, uz = 1;
    if (Math.abs(zz) > 0.92) { ux = 0; uy = 1; uz = 0; }
    let xx = uy * zz - uz * zy, xy = uz * zx - ux * zz, xz = ux * zy - uy * zx;
    const xl = Math.hypot(xx, xy, xz) || 1;
    xx /= xl; xy /= xl; xz /= xl;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return [xx, yx, zx, xy, yy, zy, xz, yz, zz];
  };

  // 光源：左上手前から（上面=明、左面=中、右面=暗）
  const LX = -0.32, LY = 0.56, LZ = 0.76;
  const LL = Math.hypot(LX, LY, LZ);
  const LNX = LX / LL, LNY = LY / LL, LNZ = LZ / LL;
  const shade = (l) => l > 0.70 ? 4 : l > 0.36 ? 3 : l > 0.02 ? 2 : l > -0.38 ? 1 : 0;

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 40.63, OY = 44.89, K = 1.13;

  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    // Ensure CCW winding for consistent outward normals
    let area = 0;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      area += p[0] * q[1] - q[0] * p[1];
    }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = (q[0] - p[0]) * sg, ey = (q[1] - p[1]) * sg;
      const l = Math.hypot(ex, ey) || 1;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) out.push([a, b, 0, d]);
      else if (ax === 1) out.push([a, 0, b, d]);
      else out.push([0, a, b, d]);
    }
    return out;
  }
  function bnd(pts) {
    let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
      if (p[2] < z0) z0 = p[2]; if (p[2] > z1) z1 = p[2];
    }
    return [[(x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5], Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 0.5];
  }
  function pushP(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = o.g || curG || prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0]*c[0]+m[1]*c[1]+m[2]*c[2]+t[0], m[3]*c[0]+m[4]*c[1]+m[5]*c[2]+t[1], m[6]*c[0]+m[7]*c[1]+m[8]*c[2]+t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  const S = {
    view(ox, oy, k) { OX = ox; OY = oy; K = k; },
    grp(v) { curG = v || 0; },
    newG() { return ++gid; },
    xf(M, pivot, T, rest) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || I3;
      curM = M;
      curT = [
        R[0]*p[0]+R[1]*p[1]+R[2]*p[2]-(M[0]*p[0]+M[1]*p[1]+M[2]*p[2])+v[0],
        R[3]*p[0]+R[4]*p[1]+R[5]*p[2]-(M[3]*p[0]+M[4]*p[1]+M[5]*p[2])+v[1],
        R[6]*p[0]+R[7]*p[1]+R[8]*p[2]-(M[6]*p[0]+M[7]*p[1]+M[8]*p[2])+v[2]
      ];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat, g) {
      const pl = [1,0,0,cx+hx, -1,0,0,-(cx-hx), 0,1,0,cy+hy, 0,-1,0,-(cy-hy), 0,0,1,cz+hz, 0,0,-1,-(cz-hz)];
      pushP(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat, g });
    },
    vpr(z0, z1, pts, mat, pat, g) {
      const pl = polyPlanes(pts, 0).concat([[0,0,1,z1],[0,0,-1,-z0]]);
      const all = []; for (const p of pts) { all.push([p[0],p[1],z0],[p[0],p[1],z1]); }
      const [c, r] = bnd(all);
      pushP(0, { pl: pl.flat(), c, r, mat, pat, g });
    },
    fpr(y0, y1, pts, mat, pat, g) {
      const pl = polyPlanes(pts, 1).concat([[0,1,0,y1],[0,-1,0,-y0]]);
      const all = []; for (const p of pts) { all.push([p[0],y0,p[1]],[p[0],y1,p[1]]); }
      const [c, r] = bnd(all);
      pushP(0, { pl: pl.flat(), c, r, mat, pat, g });
    },
    spr(x0, x1, pts, mat, pat, g) {
      const pl = polyPlanes(pts, 2).concat([[1,0,0,x1],[-1,0,0,-x0]]);
      const all = []; for (const p of pts) { all.push([x0,p[0],p[1]],[x1,p[0],p[1]]); }
      const [c, r] = bnd(all);
      pushP(0, { pl: pl.flat(), c, r, mat, pat, g });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, g) {
      const rm = Math.max(r0, r1);
      pushP(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / ((z1 - z0) || 1)], r: Math.hypot(rm, (z1 - z0) * 0.5), mat, pat, g });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, g) {
      pushP(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, g });
    },
    // 任意2点間の丸み付きテーパー円柱（脚・尾・首・角・ひれ）
    seg(a, b, r0, r1, mat, pat, cap = 3, g) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const L = Math.hypot(dx, dy, dz);
      const gg = g || curG || (++gid);
      if (L < 0.05) { S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat, gg); return gg; }
      const pm = curM, pt = curT;
      const B = basisZ(dx, dy, dz);
      const lm = pm ? mul(pm, B) : B;
      const lt = pm ? [pm[0]*a[0]+pm[1]*a[1]+pm[2]*a[2]+pt[0], pm[3]*a[0]+pm[4]*a[1]+pm[5]*a[2]+pt[1], pm[6]*a[0]+pm[7]*a[1]+pm[8]*a[2]+pt[2]] : [a[0], a[1], a[2]];
      curM = lm; curT = lt;
      pushP(1, { c: [0, 0, L * 0.5], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L * 0.5), mat, pat, g: gg });
      if (cap & 1) pushP(2, { c: [0, 0, 0], e: [r0, r0, r0], r: r0, mat, pat, g: gg });
      if (cap & 2) pushP(2, { c: [0, 0, L], e: [r1, r1, r1], r: r1, mat, pat, g: gg });
      curM = pm; curT = pt;
      return gg;
    },
    tube(pts, rFn, mat, pat, g) {
      const gg = g || curG || (++gid);
      for (let i = 0; i < pts.length - 1; i++) {
        const u0 = i / (pts.length - 1), u1 = (i + 1) / (pts.length - 1);
        const r0 = rFn(u0), r1 = rFn(u1);
        const pt = pat ? (lx, ly, lz, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => {
          const L = Math.hypot(pts[i+1][0]-pts[i][0], pts[i+1][1]-pts[i][1], pts[i+1][2]-pts[i][2]) || 1;
          const u = u0 + clamp(lz / L, 0, 1) * (u1 - u0);
          return pat(u, nx, ny, nz, wx, wy, wz, wnx, wny, wnz);
        } : null;
        S.seg(pts[i], pts[i + 1], r0, r1, mat, pt, i === pts.length - 2 ? 3 : 1, gg);
      }
      return gg;
    },
    // 任意3D座標に小さなハイライト点（目の白光・きらめき用）
    glint(x, y, z, cHex) {
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0]*x+m[1]*y+m[2]*z+t[0]; Y = m[3]*x+m[4]*y+m[5]*z+t[1]; Z = m[6]*x+m[7]*y+m[8]*z+t[2]; }
      dots.push([Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z)), pack(rgb(cHex))]);
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx + P[i+1]*dy + P[i+2]*dz;
        const num = P[i+3] - (P[i]*ox + P[i+1]*oy + P[i+2]*oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi+1]; hnz = P[bi+2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx*dx + dy*dy - kk*kk*dz*dz;
      const B = ux*dx + uy*dy - kk*dz*w0;
      const C = ux*ux + uy*uy - w0*w0;
      const D = B*B - A*C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let s0 = sa < sb ? sa : sb, s1 = sa < sb ? sb : sa;
      let cap = false;
      if (A < 0) {
        // Hyperbola branch handling for steep cones
        if (Math.abs(dz) < 1e-9) return false;
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const tmp = za; za = zb; zb = tmp; }
        const zmid = oz + zb * dz;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (Math.hypot(ox + s * dx - q[0], oy + s * dy - q[1]) > q[4] + kk * (zmid - q[2]) + 1e-4) return false;
      } else {
        if (Math.abs(dz) < 1e-9) {
          if (oz < q[2] || oz > q[3]) return false;
          s = s1;
        } else {
          let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
          if (za > zb) { const tmp = za; za = zb; zb = tmp; }
          const lo = s0 > za ? s0 : za;
          if (s1 >= zb) {
            if (zb < lo) return false;
            s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; cap = true;
          } else {
            if (s1 < lo) return false;
            s = s1;
          }
        }
        if (!cap) {
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = Math.hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1;
      const D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex) / rx, ny = (y + s*ey) / ry, nz = (z + s*ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  function render(t) {
    prims = []; dots = []; curM = null; curT = null; curG = 0; gid = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const bx = OX + K * (p.bc[0] - p.bc[1]);
      const by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1.5, ry = K * p.r * 1.2248 + 1.5;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0]*hnx + M[1]*hny + M[2]*hnz;
            ny = M[3]*hnx + M[4]*hny + M[5]*hnz;
            nz = M[6]*hnx + M[7]*hny + M[8]*hnz;
          }
          let r = p.mat;
          if (p.pat) {
            const wx = X0 + hs, wy = Y0 + hs, wz = hs;
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, wx, wy, wz, nx, ny, nz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LNX + ny * LNY + nz * LNZ)];
          lin[i] = r[0];
        }
      }
    }
    const gap = 6.2 / K;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i], id0 = oid[i];
        if ((col[i - 1] && oid[i - 1] !== id0 && dep[i - 1] > d + gap) ||
            (col[i + 1] && oid[i + 1] !== id0 && dep[i + 1] > d + gap) ||
            (col[i - size] && oid[i - size] !== id0 && dep[i - size] > d + gap) ||
            (col[i + size] && oid[i + size] !== id0 && dep[i + size] > d + gap)) {
          px[i] = lin[i];
        } else {
          px[i] = col[i];
        }
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) ||
                 (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (let k = 0; k < dots.length; k++) {
      const q = dots[k];
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }


  const red = ramp5("#52161a", "#8a2622", "#c24030", "#ea7054", "#f8987c");
  const wht = ramp5("#aea69e", "#d4cec6", "#ece8e0", "#f8f6f0", "#ffffff");
  const eye = flat("#f6c642"), dark = flat("#1c101a");

  function spine(S, x0, y0, z0, dx, dy, dz, len, r0) {
    S.seg([x0, y0, z0], [x0 + dx * len, y0 + dy * len, z0 + dz * len], r0, 0.35, red,
      (lx, ly, lz) => (Math.floor((lz / (len || 1)) * 7) % 2 === 1) ? wht : red);
  }

  function build(t, S) {
    const ph = (t / N) * TAU;
    const bloom = Math.sin(ph) * 0.16;
    const bob = Math.sin(ph) * 1.4;
    S.xf(Rz(-0.22), [0, 0, 0], [0, 0, bob]);

    // Speckled rounded translucent tail fin
    S.fpr(-0.65, 0.65, [[-13, 6.2], [-22, 8.8], [-25, 0], [-22, -8.8], [-13, -6.2]], wht,
      (lx, ly, lz) => (Math.abs(Math.round(lx)) % 3 === 0 && Math.abs(Math.round(lz)) % 3 === 0) ? red : wht);

    // Tall radiating venomous dorsal spines fanned widely apart
    for (let k = 0; k < 7; k++) {
      const u = k / 6;
      const a = -0.95 + u * 1.95 - bloom * (u - 0.5);
      const len = 18.0 + Math.sin(u * Math.PI) * 5.0;
      spine(S, -8 + u * 15, 0, 6.2, -Math.sin(a), 0, Math.cos(a), len, 0.92);
    }

    // Ventral spines fanned cleanly underneath
    for (let k = 0; k < 5; k++) {
      const u = k / 4;
      const a = -0.65 + u * 1.35 + bloom * 0.4;
      spine(S, -7 + u * 12, 0, -6.2, -Math.sin(a), 0, -Math.cos(a), 14.0 + Math.sin(u * Math.PI) * 3.0, 0.85);
    }

    // Bold zebra-striped oval lionfish torso
    S.ell(0, 0, 0, 14.5, 6.8, 9.2, red, (lx) => (Math.floor((lx + 20) / 2.8) % 2 === 0) ? red : wht);

    // Wide peacock-like fanning striped pectoral wing-fins!
    for (const sd of [-1, 1]) {
      for (let k = 0; k < 6; k++) {
        const u = k / 5;
        const a = -0.95 + u * 1.9 - bloom * 0.5;
        const len = 16.5 + Math.sin(u * Math.PI) * 5.5;
        spine(S, 3.5, sd * 6.0, -0.5, -Math.sin(a) * 0.78, sd * 0.65, Math.cos(a) * 0.7 - 0.25, len, 0.88);
      }
    }

    // Brow horn plumes & proud golden eyes
    for (const sd of [-1, 1]) {
      spine(S, 10.2, sd * 2.4, 4.8, 0.25, sd * 0.2, 0.95, 5.5, 0.85);
      S.ell(10.0, sd * 4.2, 2.2, 2.1, 0.7, 2.1, dark);
      S.ell(10.2, sd * 4.55, 2.2, 1.45, 0.55, 1.45, eye);
      S.ell(10.5, sd * 4.85, 2.2, 0.6, 0.35, 0.75, dark);
    }
    S.glint(9.9, 5.15, 2.9, "#ffffff");
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return lionfish_iso;
}
]);
