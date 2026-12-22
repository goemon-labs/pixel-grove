window.pixelBatch("3821-iso",[
function(){
const boxfish_iso = (() => {
  // ハコフグ 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#20161c"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 43.78, OY = 39.61, K = 1.22;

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


  const yel = ramp5("#9c6c16", "#ce981a", "#f4c426", "#ffe252", "#fff8a8");
  const fin = ramp5("#b88628", "#d6a43c", "#e8be56", "#fada80", "#fff0a8");
  const dot = flat("#20161c"), white = flat("#ffffff");

  const spots = [
    [-7, 4], [0, 6], [7, 2], [-5, -3], [2, -2], [8, -4],
    [-9, 10], [-2, 10], [5, 10], [10, 8], [-11, -5]
  ];
  function build(t, S) {
    const ph = (t / N) * TAU;
    const bob = Math.sin(ph) * 2.4;
    const flut = Math.sin(ph * 4) * 0.48;
    // Classic 2:1 iso cube orientation showing bright top, vivid near flank, shaded front!
    S.xf(Rz(-0.08), [0, 0, 0], [0, 0, bob]);

    // Fluttering fan tail on back-left
    S.xf(mul(Rz(-0.08), Rz(flut * 0.7)), [-16.5, 0, 0], [0, 0, bob], Rz(-0.08));
    S.fpr(-0.65, 0.65, [[-15, 3.2], [-24, 7.6], [-26, 0], [-24, -7.6], [-15, -3.2]], fin);
    S.xf(Rz(-0.08), [0, 0, 0], [0, 0, bob]);

    // Tiny top dorsal & bottom anal stub fins
    S.fpr(-0.55, 0.55, [[-12, 9.5], [-9, 14.5], [-5, 12.2], [-4, 9.5]], fin);
    S.fpr(-0.55, 0.55, [[-12, -9.5], [-9, -14.2], [-5, -12.0], [-4, -9.5]], fin);

    // Tapered tail peduncle
    S.box(-14.5, 0, 0, 3.6, 4.2, 4.2, yel);

    // Iconic angular bright yellow CUBE body with crisp black polka dots!
    S.box(0, 0, 0, 12.8, 10.6, 10.2, yel, (lx, ly, lz) => {
      // Top spots
      if (lz > 9.4) {
        for (const [sx, sy] of [[-6, -4], [0, 2], [6, -3], [-2, -6], [5, 5], [-7, 4]]) {
          if (Math.hypot(lx - sx, ly - sy) < 1.55) return dot;
        }
      }
      // Side polka dots (near + far)
      if (Math.abs(ly) > 9.8) {
        for (const [sx, sz] of spots) {
          if (Math.hypot(lx - sx, lz - sz * 0.65) < 1.55) return dot;
        }
      }
      // Front face cheek dots
      if (lx > 12.0 && lz < 0) {
        if (Math.hypot(ly + 6, lz + 4) < 1.3 || Math.hypot(ly - 6, lz + 4) < 1.3) return dot;
      }
      return yel;
    });

    // Cute puckered O-lips jutting out front
    S.ell(14.0, 0, -2.8, 2.8, 3.1, 2.5, yel);
    S.ell(16.2, 0, -2.8, 1.0, 1.3, 1.1, dot);

    // Big expressive round eyes on front-sides with crisp catchlight
    for (const sd of [-1, 1]) {
      S.ell(10.8, sd * 9.8, 3.2, 2.8, 1.6, 2.8, white);
      S.ell(11.6, sd * 10.6, 3.2, 1.6, 0.9, 1.7, dot);
    }
    S.glint(11.1, 11.4, 4.1, "#ffffff");

    // Tiny fluttering side pectoral fins
    for (const sd of [-1, 1]) {
      S.xf(mul(Rz(-0.08), Rz(sd * flut)), [2.5, sd * 10.6, -2.8], [0, 0, bob], Rz(-0.08));
      S.ell(-1.0, sd * 12.8, -2.8, 4.2, 1.6, 2.8, fin);
      S.xf(Rz(-0.08), [0, 0, 0], [0, 0, bob]);
    }
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return boxfish_iso;
},
function(){
const discus_fish_iso = (() => {
  // ディスカス 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#161424"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 46.22, OY = 37.28, K = 1.16;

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


  const turq = ramp5("#166680", "#249eba", "#4cd6e8", "#7eeaf8", "#a6f6ff");
  const org = ramp5("#882e12", "#ac3e1c", "#e86c26", "#f88e36", "#ffa448");
  const tailM = ramp5("#769eb2", "#9ec4d6", "#badaea", "#d8eef8", "#e8f8ff");
  const redEye = flat("#e22430"), dark = flat("#161424");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const bob = Math.sin(ph) * 2.2;
    const wave = Math.sin(ph * 2) * 0.16;
    S.xf(Rz(-0.22), [0, 0, 0], [0, 0, bob]);

    // Clear-aqua fan tail
    S.xf(mul(Rz(-0.22), Rz(Math.sin(ph) * 0.25)), [-17, 0, 0], [0, 0, bob], Rz(-0.22));
    S.fpr(-0.6, 0.6, [[-15, 3.8], [-26, 9.8], [-27, -9.8], [-15, -3.8]], tailM,
      (lx, ly, lz) => (Math.abs(Math.round(lz)) % 3 === 0) ? turq : tailM);
    S.xf(Rz(-0.22), [0, 0, 0], [0, 0, bob]);

    // Flowing ventral feeler ribbons
    for (const sd of [-1, 1]) {
      S.tube([
        [4, sd * 1.4, -14.5],
        [0, sd * 2.0 + Math.sin(ph) * 1.2, -20.5],
        [-5, sd * 2.5 + Math.sin(ph - 1.2) * 2.2, -25.5]
      ], u => 1.0 - u * 0.45, sd > 0 ? turq : org);
    }

    // Outer rippling dorsal & anal rim fins
    const dPts = [];
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI * 0.18 + (i / 10) * Math.PI * 0.72;
      const r = 18.8 + Math.sin(ph * 2 - i * 0.9) * 1.4;
      dPts.push([Math.cos(a) * r, Math.sin(a) * r * 1.04]);
    }
    dPts.push([-14, 4], [12, 4]);
    S.fpr(-0.6, 0.6, dPts, turq, (lx, ly, lz) => Math.sin(lx * 0.55 + Math.sin(lz * 0.25) * 1.4) > 0.1 ? turq : org);
    const vPts = dPts.map(([x, z]) => [x, -z]);
    S.fpr(-0.6, 0.6, vPts, turq, (lx, ly, lz) => Math.sin(lx * 0.55 + Math.sin(lz * 0.25) * 1.4) > 0.1 ? turq : org);

    // Regal flat disc body with vivid turquoise & fiery orange wavy stripes!
    S.ell(0, 0, 0, 15.8, 5.2, 16.4, turq, (lx, ly, lz) => {
      const w = Math.sin(lz * 0.42 + Math.sin(lx * 0.22) * 1.6);
      return w > 0.12 ? turq : org;
    });

    // Little pouted snout lips
    S.ell(16.0, 0, -1.0, 2.6, 2.2, 2.4, org);
    S.box(17.8, 0, -1.4, 0.6, 1.4, 0.5, dark);

    // Vivid ruby red discus eyes!
    for (const sd of [-1, 1]) {
      S.ell(10.0, sd * 3.8, 3.0, 2.4, 0.85, 2.4, redEye);
      S.ell(10.6, sd * 4.25, 3.0, 1.2, 0.5, 1.2, dark);
    }
    S.glint(9.8, 4.65, 3.8, "#ffffff");

    // Tiny fluttering side pectoral fins
    for (const sd of [-1, 1]) {
      S.ell(3.2, sd * 5.6, -2.5, 4.2, 1.2, 2.8, tailM);
    }
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return discus_fish_iso;
},
function(){
const mantis_shrimp_iso = (() => {
  // モンハナシャコ 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#16101e"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 38.59, OY = 37.75, K = 0.85;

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


  const teal = ramp5("#104e56", "#188a8a", "#26afa8", "#36ceba", "#90f8e0");
  const red = ramp5("#5a1214", "#801a1c", "#ce3422", "#fc7630", "#ffa85c");
  const gold = ramp5("#9e7214", "#ca9a24", "#e8b634", "#ffd048", "#ffea88");
  const cobalt = ramp5("#1c3880", "#264aa4", "#305cc6", "#5882e4", "#8aaef8");
  const eyeP = ramp5("#9a3868", "#cc528e", "#ff70b2", "#ff9ac8", "#ffcce2");
  const dark = flat("#16101e");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const snap = (t >= 10 && t <= 13) ? Math.sin((t - 9.5) / 4 * Math.PI) : 0;
    const eyeSw = Math.sin(ph * 2) * 1.4;
    S.xf(Rz(-0.22), [0, 0, 0], [0, 0, 0]);

    // Fan-like cobalt/red/teal peacock tail uropods
    for (let k = -2; k <= 2; k++) {
      const a = k * 0.34;
      S.seg([-15, 0, 0], [-25, Math.sin(a) * 10.5, -1.5], 2.2, 1.5, cobalt,
        (lx, ly, lz) => lz > 7.5 ? cobalt : (lz > 4.2 ? red : teal));
    }

    // Little red-orange pleated walking legs under abdomen
    for (let k = 0; k < 5; k++) {
      const lx = -12 + k * 5.2;
      const sw = Math.sin(ph * 2 - k * 0.9) * 1.6;
      for (const sd of [-1, 1]) {
        S.seg([lx, sd * 4.5, -2.5], [lx + sw, sd * 8.2, -9.2], 1.15, 0.7, k % 2 ? red : gold);
      }
    }

    // Segmented rainbow peacock carapace (emerald-teal + orange ventral trim + golden edge!)
    for (let i = 0; i < 8; i++) {
      const u = i / 7;
      const x = -14 + u * 27;
      const hh = 5.4 + Math.sin(u * Math.PI) * 1.6;
      const hw = 5.8 + Math.sin(u * Math.PI) * 1.8;
      S.ell(x, 0, 0.5, 2.9, hw, hh, teal, (lx, ly, lz, nx, ny, nz) => {
        if (nz < -0.3) return red;
        if (nz > 0.7 && Math.abs(lx) < 0.7) return gold;
        if (i >= 5 && Math.abs(ly) > hw * 0.65 && Math.abs(lz) < 2.2) return dark;
        return teal;
      });
    }

    // Sweeping sensory front antennae
    for (const sd of [-1, 1]) {
      const w = Math.sin(ph + sd * 0.5) * 2.4;
      S.tube([[16, sd * 2.6, 1.2], [23, sd * 5.2 + w * 0.5, 0.8], [29, sd * 7.8 + w, 0.2]], u => 0.85 - u * 0.45, red);
    }

    // Snapping scarlet-red raptorial smasher clubs!
    const reach = snap * 12.5;
    for (const sd of [-1, 1]) {
      const g = S.newG();
      S.seg([12, sd * 4.5, -1.8], [18 + reach * 0.65, sd * 5.2, -4.5 + snap * 2.5], 2.0, 2.2, red, null, 3, g);
      S.seg([18 + reach * 0.65, sd * 5.2, -4.5 + snap * 2.5], [14 + reach, sd * 5.0, -9.8 + snap * 7.5], 2.2, 2.6, gold, null, 3, g);
    }
    if (snap > 0.4) {
      S.glint(29 + reach * 0.3, 6.2, -1.5, "#ffffff");
      S.glint(31 + reach * 0.3, 4.5, -3.5, "#ffd048");
    }

    // Stalked pink compound eyes with black horizontal trinocular band!
    for (const sd of [-1, 1]) {
      const ex = 16.5 + eyeSw * sd * 0.5;
      const ey = sd * 3.8;
      const ez = 8.2 + Math.abs(eyeSw) * 0.3;
      const g = S.newG();
      S.seg([13.5, sd * 2.2, 3.2], [ex, ey, ez], 1.15, 0.9, teal, null, 3, g);
      S.ell(ex, ey, ez, 2.2, 2.1, 2.2, eyeP, (lx, ly, lz) => Math.abs(lz) < 0.45 ? dark : eyeP, g);
    }
    S.glint(16.2, 4.8, 9.6, "#ffffff");
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return mantis_shrimp_iso;
},
function(){
const coelacanth_iso = (() => {
  // シーラカンス 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#101222"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 45.98, OY = 40.77, K = 1.14;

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


  const ind = ramp5("#162444", "#243c6c", "#365894", "#5880bc", "#88aee0");
  const indDk = ramp5("#101a32", "#162444", "#20345c", "#243c6c", "#365894");
  const spot = flat("#f8fcff"), eye = flat("#bacede"), dark = flat("#101222");
  const lobe = ramp5("#1a2b4c", "#2c4674", "#446086", "#6484ad", "#88aee0");

  function lobedFin(S, bx, by, bz, dx, dy, dz, len) {
    const mx = bx + dx * len * 0.48, my = by + dy * len * 0.48, mz = bz + dz * len * 0.48;
    const ex = bx + dx * len, ey = by + dy * len, ez = bz + dz * len;
    const g = S.newG();
    S.seg([bx, by, bz], [mx, my, mz], 2.5, 2.0, lobe, null, 3, g);
    S.ell(ex, ey, ez, 3.6, 1.4, 3.0, ind, (lx, ly, lz) => Math.abs(Math.round(lx)) % 2 === 0 ? lobe : ind, g);
  }

  function build(t, S) {
    const ph = (t / N) * TAU;
    const bob = Math.sin(ph) * 1.4;
    const p1 = Math.sin(ph) * 0.35;
    const p2 = Math.sin(ph + Math.PI) * 0.35;
    const tw = Math.sin(ph - 0.8) * 3.0;
    S.xf(Rz(-0.24), [0, 0, 0], [0, 0, bob]);

    // Iconic THREE-LOBED coelacanth tail fin with tiny central epicaudal lobe!
    S.xf(mul(Rz(-0.24), Rz(tw * 0.05)), [-18, tw * 0.65, 0], [0, 0, bob], Rz(-0.24));
    S.fpr(-0.7, 0.7, [[-17, 4.5], [-26, 11.2], [-27, 2.8], [-32, 2.2], [-32, -2.2], [-27, -2.8], [-26, -11.2], [-17, -4.5]], ind,
      (lx, ly, lz) => lx < -28 ? spot : (Math.abs(Math.round(lz)) % 3 === 0 ? lobe : ind));
    S.xf(Rz(-0.24), [0, 0, 0], [0, 0, bob]);

    // Spiny anterior dorsal fin & rear fleshy lobed dorsal/anal fins
    for (let k = 0; k < 5; k++) S.seg([-2 + k * 2.2, 0, 8.2], [-5.5 + k * 2.6, 0, 15.6], 0.9, 0.35, lobe);
    lobedFin(S, -10.5, 0, 6.2, -0.5, 0, 0.85, 8.5);
    lobedFin(S, -10.5, 0, -6.2, -0.5, 0, -0.85, 8.5);

    // Massive prehistoric thick-scaled indigo body with crisp chalky white spots!
    S.ell(0, 0, 0, 18.8, 8.4, 10.6, ind, (lx, ly, lz) => {
      if (Math.abs(lx - 8.2) < 0.65 && Math.abs(lz) < 7.2) return indDk;
      const sx = Math.round(lx), sz = Math.round(lz);
      if (Math.abs(ly) > 5.0 || sz > 6) {
        if (((sx + 20) % 6 === 0 && (sz + 14) % 5 === 0) || ((sx + 23) % 7 === 0 && (sz + 11) % 6 === 0)) return spot;
      }
      if ((sx + (sz >> 1) * 2) % 4 === 0 && sz % 3 === 0) return indDk;
      return ind;
    });

    // Fleshy paddling limb-like pectoral & pelvic lobed fins!
    for (const sd of [-1, 1]) {
      lobedFin(S, 5.5, sd * 7.2, -2.5, -0.35 + p1, sd * 0.65, -0.65, 11.0);
      lobedFin(S, -4.5, sd * 6.4, -4.2, -0.35 + p2, sd * 0.55, -0.72, 9.0);
    }

    // Luminous pale coelacanth eyes & jaw seam
    for (const sd of [-1, 1]) {
      S.ell(13.2, sd * 5.6, 2.2, 2.0, 0.8, 2.0, dark);
      S.ell(13.4, sd * 6.0, 2.2, 1.35, 0.6, 1.35, eye);
      S.ell(13.8, sd * 6.3, 2.2, 0.6, 0.35, 0.7, dark);
    }
    S.glint(13.2, 6.6, 2.9, "#f8fcff");
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return coelacanth_iso;
},
function(){
const narwhal_iso = (() => {
  // イッカク 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#181828"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 36.21, OY = 40.04, K = 0.85;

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


  const whale = ramp5("#58667a", "#8a98ac", "#bac6d6", "#e0e8f2", "#fcfeff");
  const spotD = ramp5("#3a4658", "#58667a", "#6e7d92", "#8a98ac", "#a2b0c2");
  const belly = ramp5("#aeb9c8", "#cdd6e2", "#e0e8f2", "#f0f5fa", "#fcfeff");
  const tusk = ramp5("#90805e", "#b09e7a", "#d8c69c", "#ece0bd", "#f6eac8");
  const gleam = flat("#fcfeff"), dark = flat("#181828");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const bob = Math.sin(ph) * 2.0;
    const fluke = Math.sin(ph - 0.9) * 5.0;
    const gleamU = t / N;
    S.xf(Rz(-0.24), [0, 0, 0], [0, 0, bob]);

    // Horizontal sweeping whale tail flukes flapping up & down!
    S.xf(mul(Rz(-0.24), Ry(fluke * 0.05)), [-22, 0, fluke * 0.72], [0, 0, bob], Rz(-0.24));
    S.vpr(-0.9, 0.9, [[-19, 2.4], [-25, 11.2], [-28, 9.8], [-25, 0], [-28, -9.8], [-25, -11.2], [-19, -2.4]], whale);
    S.xf(Rz(-0.24), [0, 0, 0], [0, 0, bob]);

    // Chubby pear-like dappled gray-white narwhal body
    S.tube([
      [-21, 0, fluke * 0.65],
      [-11, 0, fluke * 0.15],
      [0, 0, 0.5],
      [9, 0, 0.2]
    ], u => u < 0.28 ? 2.8 + u * 18 : u < 0.75 ? 7.8 + Math.sin((u - 0.28) / 0.47 * Math.PI * 0.85) * 3.8 : 10.6 - (u - 0.75) * 12,
      whale, (u, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => {
        if (wnz < -0.25) return belly;
        if (wnz > 0.05 && Math.sin(wx * 0.7 + wy * 0.5) * Math.cos(wy * 0.8 - wz * 0.4) > 0.56) return spotD;
        return whale;
      });

    // Long straight iconic spiraled IVORY TUSK with gliding bright specular gleam!
    S.seg([12.5, 0, 1.0], [36.5, 0, 4.2], 2.0, 0.55, tusk, (lx, ly, lz) => {
      const u = clamp(lz / 24.5, 0, 1);
      if (Math.abs(u - gleamU) < 0.13) return gleam;
      const ang = Math.atan2(ly, lx);
      return Math.sin(lz * 1.4 + ang * 2.0) > 0.35 ? spotD : tusk;
    });
    if (gleamU > 0.1 && gleamU < 0.9) {
      S.glint(12.5 + gleamU * 24.0, 0.5, 1.0 + gleamU * 3.2 + 2.6, "#fcfeff");
    }

    // Cute rounded side pectoral flippers
    for (const sd of [-1, 1]) {
      S.seg([5.2, sd * 8.2, -3.5], [1.0, sd * 12.8, -8.2], 2.8, 1.3, whale);
    }

    // Friendly dark bead eyes + soft glint
    for (const sd of [-1, 1]) {
      S.ell(10.2, sd * 7.6, -1.0, 1.35, 0.85, 1.4, dark);
    }
    S.glint(10.0, 8.4, -0.3, "#fcfeff");
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return narwhal_iso;
},
function(){
const sawfish_iso = (() => {
  // ノコギリエイ 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#1c141a"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 36.8, OY = 41.03, K = 0.97;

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


  const sand = ramp5("#58422c", "#7e6240", "#a88658", "#ceae7a", "#eed6a6");
  const teeth = ramp5("#a8a08a", "#c8c2ac", "#e0dac6", "#f0ecda", "#fcf8ea");
  const dark = flat("#1c141a");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const sway = Math.sin(ph) * 0.12;
    const tw = Math.sin(ph - 1.1) * 3.2;
    const ww = Math.sin(ph * 2) * 1.4;
    S.xf(Rz(-0.18), [0, 0, 0], [0, 0, 0]);

    // Asymmetric tail fin
    S.xf(mul(Rz(-0.18), Rz(tw * 0.05)), [-22, tw * 0.8, 0], [0, 0, 0], Rz(-0.18));
    S.fpr(-0.7, 0.7, [[-21, 1.8], [-27, 9.2], [-30, 8.0], [-26, 0], [-28, -5.8], [-21, -1.8]], sand);
    S.xf(Rz(-0.18), [0, 0, 0], [0, 0, 0]);

    // Flat diamond pectoral wings & pelvic wings rippling smoothly!
    for (const sd of [-1, 1]) {
      const pPts = [[8, sd * 3], [-2, sd * (15.5 + ww)], [-9, sd * (11.5 - ww * 0.5)], [-7, sd * 3]];
      S.vpr(-1.3, 1.3, sd > 0 ? pPts : [...pPts].reverse(), sand);
      const qPts = [[-8, sd * 2.5], [-14, sd * 8.2], [-18, sd * 6.5], [-16, sd * 2.5]];
      S.vpr(-1.0, 1.0, sd > 0 ? qPts : [...qPts].reverse(), sand);
    }

    // Central flattened tapered trunk spine
    S.tube([[-22, tw * 0.8, 0], [-10, tw * 0.25, 0.5], [1, 0, 0.8], [10, 0, 0.4]],
      u => 2.2 + Math.sin(Math.pow(u, 0.65) * Math.PI * 0.85) * 4.5, sand);

    // Raised dorsal ridge fins
    S.fpr(-0.65, 0.65, [[-12, 3.2], [-9, 7.2], [-6, 3.2]], sand);
    S.fpr(-0.65, 0.65, [[-2, 3.6], [1, 7.8], [4, 3.6]], sand);

    // Dorsal eyes on flat head
    for (const sd of [-1, 1]) {
      S.ell(8.2, sd * 3.8, 3.4, 1.25, 1.1, 1.1, dark);
    }
    S.glint(8.0, 4.1, 4.4, "#fcf8ea");
    S.glint(8.0, -3.5, 4.4, "#fcf8ea");

    // Huge toothed SAW-BLADE rostrum swaying side-to-side!
    S.xf(mul(Rz(-0.18), Rz(sway)), [10, 0, 0.2], [0, 0, 0], Rz(-0.18));
    S.vpr(-1.0, 0.8, [[9, -2.5], [31, -1.6], [31, 1.6], [9, 2.5]], sand);
    for (let i = 0; i < 6; i++) {
      const x = 13.0 + i * 3.0;
      const hw = 2.35 - i * 0.14;
      for (const sd of [-1, 1]) {
        S.seg([x, sd * hw, -0.1], [x + 0.3, sd * (hw + 3.2), -0.2], 0.55, 0.18, teeth);
      }
    }
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return sawfish_iso;
},
function(){
const cheetah_iso = (() => {
  // チーター 12fps・20コマ（2:1アイソメ立体）
  const size = 82, N = 20;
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
  const OUT = pack(rgb("#1c141a"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 42.76, OY = 40.61, K = 0.83;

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


  const och = ramp5("#885c22", "#ba8430", "#e4ae44", "#face6c", "#ffe8a6");
  const cream = ramp5("#ab946c", "#c8b288", "#d6c29e", "#e8d6b8", "#f4e8ce");
  const dark = flat("#1c141a");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const stride = Math.sin(ph);
    const arch = -stride * 3.2;
    const lift = Math.abs(stride) * 2.2;
    S.xf(Rz(-0.26), [0, 0, 0], [0, 0, lift]);

    // Long slender ringed balancing tail streaming behind with white tip!
    const tw = Math.sin(ph - 0.8) * 3.8;
    S.tube([[-12, 0, 3.0], [-21, tw * 0.45, 4.2], [-31, tw, 5.5]], u => 2.1 - u * 0.55, och, (u) => {
      if (u > 0.82) return cream;
      if (u > 0.5 && Math.floor(u * 14) % 2 === 0) return dark;
      return och;
    });

    // Sleek flexible spine & deep-chested torso with round black spots!
    S.tube([
      [-11, 0, 2.2],
      [-2, 0, 3.2 - arch * 0.65],
      [7, 0, 2.6],
      [13, 0, 5.2]
    ], u => u < 0.35 ? 4.6 + u * 2 : u < 0.72 ? 4.2 + (u - 0.35) * 4.0 : 5.4 - (u - 0.72) * 7.5,
      och, (u, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => {
        if (wnz < -0.35 && u > 0.12 && u < 0.88) return cream;
        if (wnz > -0.25) {
          for (const [sx, sy, sz] of [[-9, 3.5, 4], [-5, 4.2, 5.5], [-1, 3.8, 3.5], [3, 4.4, 5.5], [6.5, 4.2, 3.5], [-7, 0, 7.2], [0, 0, 7.6], [6, 0, 7.0], [10, 3.4, 6.2], [-3, -3.8, 5.0], [4, -4.0, 5.2]]) {
            if (Math.hypot(wx - sx, wy - sy, wz - sz) < 1.25) return dark;
          }
        }
        return och;
      });

    // 4 long sprinting bounding legs!
    for (const sd of [-1, 1]) {
      const sy = sd * 3.8;
      // Hind leg
      S.seg([-8.5, sy, 1.0], [-13.5 - stride * 7.0, sy * 1.1, -5.5], 2.7, 1.6, och);
      S.seg([-13.5 - stride * 7.0, sy * 1.1, -5.5], [-17.5 - stride * 9.5, sy * 1.1, -11.5 - stride * 2.0], 1.6, 1.1, och);
      // Foreleg
      S.seg([8.0, sy, 1.2], [13.0 + stride * 7.0, sy * 1.1, -5.0], 2.4, 1.4, och);
      S.seg([13.0 + stride * 7.0, sy * 1.1, -5.0], [18.0 + stride * 9.5, sy * 1.1, -11.2 - stride * 2.0], 1.4, 1.0, och);
    }

    // Small sleek aerodynamic head with iconic BLACK TEAR STREAKS!
    const hx = 16.5, hz = 8.4;
    S.ell(hx, 0, hz, 4.6, 3.8, 3.8, och, (lx, ly, lz, nx, ny, nz) => nz < -0.32 ? cream : och);
    S.ell(hx + 3.8, 0, hz - 1.2, 2.6, 2.2, 2.0, cream);
    S.ell(hx + 5.8, 0, hz - 0.5, 0.9, 0.9, 0.75, dark);
    for (const sd of [-1, 1]) {
      S.ell(hx - 2.2, sd * 2.8, hz + 3.2, 1.5, 1.1, 1.5, och);
      S.ell(hx + 2.2, sd * 3.1, hz + 0.8, 1.1, 0.5, 1.0, dark);
      // Iconic black tear line curving down from eye to muzzle corner
      S.seg([hx + 2.4, sd * 3.2, hz + 0.2], [hx + 4.4, sd * 2.1, hz - 1.8], 0.48, 0.42, dark);
    }
    S.glint(hx + 2.0, 3.6, hz + 1.3, "#f4e8ce");
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return cheetah_iso;
},
function(){
const snow_leopard_iso = (() => {
  // ユキヒョウ 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#1c1a26"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 48.76, OY = 45.95, K = 1.07;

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


  const fur = ramp5("#606672", "#8e94a0", "#bac0cc", "#e0e4ec", "#f8fafe");
  const snow = ramp5("#b8c0cc", "#d4dae4", "#e6eaf2", "#f2f5fa", "#f8fafe");
  const ros = flat("#424452"), eye = flat("#7eb2c4"), pink = flat("#d6989c"), dark = flat("#1c1a26");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const tw = Math.sin(ph) * 4.2;
    const earT = (t === 15 || t === 16) ? 1.4 : 0;
    const br = Math.sin(ph) * 0.55;
    S.xf(Rz(-0.22), [0, 0, 0], [0, 0, 0]);

    // Astonishingly thick long fluffy tail curving upward and swaying!
    S.tube([
      [-9, 0, -9.5],
      [-17, 1.5, -8.5],
      [-22, 2.5 + tw * 0.4, -0.5],
      [-21, 3.2 + tw, 11.2],
      [-16, 2.8 + tw * 1.2, 19.5]
    ], u => 4.2 + Math.sin(u * Math.PI * 0.78) * 1.8, fur, (u) => {
      if (u > 0.88) return ros;
      if (Math.sin(u * 26) > 0.55) return ros;
      return fur;
    });

    // Seated plush haunches + chest column with charcoal rosette rings!
    S.ell(-4, 0, -4.2, 10.6, 9.6, 10.0, fur, (lx, ly, lz, nx, ny, nz) => {
      if (nx > 0.42 && nz > -0.3) return snow;
      const gx = Math.floor((lx + 20) / 5.2), gz = Math.floor((lz + 20) / 4.8);
      if (((gx * 5 + gz * 11) & 3) === 0 && (Math.abs((lx + 20) % 5.2 - 2.6) > 0.9 || Math.abs((lz + 20) % 4.8 - 2.4) > 0.9)) return ros;
      return fur;
    });
    S.tube([[-2, 0, -3.5], [3.5, 0, 5.2 + br], [6.5, 0, 12.2 + br]], u => 8.8 - u * 2.0, fur,
      (u, nx, ny, nz, wx, wy, wz, wnx) => wnx > 0.35 ? snow : fur);

    // Big fluffy grounded paws & thick forelegs
    for (const sd of [-1, 1]) {
      const g = S.newG();
      S.seg([4.8, sd * 4.8, 3.2], [5.8, sd * 5.0, -11.5], 3.2, 2.8, fur, null, 3, g);
      S.ell(7.8, sd * 5.0, -12.6, 4.4, 3.1, 2.1, snow, null, g);
    }

    // Broad round plush Snow Leopard head + twitching ears + icy blue-green eyes!
    const hx = 8.2, hz = 17.5 + br;
    S.ell(hx, 0, hz, 7.6, 7.8, 6.8, fur, (lx, ly, lz, nx, ny, nz) => nz < -0.25 && nx > -0.1 ? snow : fur);
    for (const sd of [-1, 1]) {
      const dy = sd > 0 ? earT : -earT * 0.5;
      S.ell(hx - 1.5, sd * 6.0, hz + 6.4 - Math.abs(dy), 2.5, 2.8, 2.6, fur);
      S.ell(hx - 0.5, sd * 6.0, hz + 6.2 - Math.abs(dy), 1.3, 1.5, 1.5, pink);
      S.ell(hx + 5.8, sd * 3.8, hz + 1.2, 1.5, 1.2, 1.4, eye);
      S.ell(hx + 6.5, sd * 3.8, hz + 1.2, 0.7, 0.65, 0.85, dark);
    }
    S.ell(hx + 6.4, 0, hz - 2.0, 3.4, 3.8, 2.6, snow);
    S.ell(hx + 9.2, 0, hz - 0.8, 1.2, 1.5, 1.0, pink);
    S.glint(hx + 6.7, 4.2, hz + 1.8, "#f8fafe");
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return snow_leopard_iso;
},
function(){
const quokka_iso = (() => {
  // クオッカ 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#22161a"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 38.07, OY = 44.52, K = 1.38;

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


  const fur = ramp5("#584234", "#80624c", "#a8866a", "#ceae8e", "#e2c8a8");
  const cream = ramp5("#ba9f82", "#d4bca0", "#e6d2b8", "#eedac0", "#fff8ee");
  const pink = flat("#d6888c"), nose = flat("#342424"), dark = flat("#22161a");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const hop = Math.sin(ph * 2) * 1.1;
    const paw = Math.sin(ph) * 2.2;
    const chB = Math.sin(ph * 2) * 0.8;
    // Front-slightly-right ("正面やや右向き")!
    S.xf(Rz(0.48), [0, 0, 0], [0, 0, hop]);

    // Short thick tapered tail behind
    S.tube([[-9, 0, -9.5], [-16, 0, -10.8], [-22, 0, -11.5]], u => 3.2 - u * 1.6, fur);

    // Sturdy grounded kangaroo-like feet
    for (const sd of [-1, 1]) {
      S.ell(2.5, sd * 6.5, -13.5 - hop, 5.4, 3.2, 2.1, fur);
    }

    // Chubby upright pear-shaped body with plush cream belly
    S.ell(0, 0, -3.0, 10.6, 11.4, 11.6, fur, (lx, ly, lz, nx, ny, nz) =>
      nx > 0.2 && Math.abs(ny) < 0.72 && nz > -0.7 ? cream : fur);

    // Cute tiny wiggling forepaws resting on chest
    for (const sd of [-1, 1]) {
      S.ell(8.6, sd * 5.2, 0.2 + paw * sd, 3.0, 2.8, 3.6, fur);
      S.glint(10.6, sd * 5.2, -1.8 + paw * sd, "#eedac0");
    }

    // Big adorable round head with round teddy ears, bouncing cheeks & happy quokka smile!
    const hx = 2.0, hz = 13.0;
    for (const sd of [-1, 1]) {
      S.ell(hx - 1.2, sd * 7.8, hz + 8.0, 2.4, 3.8, 3.8, fur);
      S.ell(hx + 0.4, sd * 7.8, hz + 7.8, 1.4, 2.2, 2.2, pink);
    }
    S.ell(hx, 0, hz, 9.6, 10.8 + chB * 0.6, 9.0, fur, (lx, ly, lz, nx, ny, nz) =>
      nx > 0.2 && nz < -0.15 && Math.abs(ny) < 0.78 ? cream : fur);
    // Chubby cheeks & rosy blush!
    for (const sd of [-1, 1]) {
      S.ell(hx + 4.8, sd * 7.6, hz - 2.2 + chB, 3.8, 3.8, 3.4, cream);
      S.ell(hx + 7.4, sd * 6.0, hz - 1.8 + chB, 1.4, 1.7, 1.2, pink);
    }
    // Cute round button nose & signature happy smile curve!
    S.ell(hx + 9.4, 0, hz - 0.8, 2.0, 2.2, 1.7, nose);
    for (let i = -4; i <= 4; i++) {
      const u = i / 4;
      S.ell(hx + 8.8 - u * u * 1.4, i * 1.35, hz - 4.0 + u * u * 1.2, 0.9, 0.9, 0.7, dark);
    }
    S.ell(hx + 8.6, 0, hz - 4.9, 1.1, 1.6, 0.7, pink);
    // Sparkling friendly dark eyes
    for (const sd of [-1, 1]) {
      S.ell(hx + 7.8, sd * 4.8, hz + 2.2, 1.7, 1.6, 1.8, dark);
    }
    S.glint(hx + 9.2, 5.1, hz + 3.0, "#fff8ee");
    S.glint(hx + 9.2, -4.5, hz + 3.0, "#fff8ee");
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return quokka_iso;
},
function(){
const caracal_iso = (() => {
  // カラカル 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#1c121a"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 43, OY = 41, K = 0.92;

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


  const tawny = ramp5("#763822", "#a4522e", "#ce723e", "#ee9858", "#ffc686");
  const cream = ramp5("#baa284", "#d6be9c", "#e6d0b0", "#f4e0c2", "#fff2dc");
  const tuft = flat("#1c121a"), eye = flat("#f6c042");

  function ear(S, hx, hz, sd, sw) {
    const g = S.newG();
    S.seg([hx - 0.5, sd * 4.0, hz + 3.8], [hx - 1.2 + sw, sd * 6.8, hz + 13.8], 2.8, 0.65, tawny,
      (lx, ly, lz, nx, ny, nz, wx, wy, wz, wnx) => wnx > 0.25 ? cream : (wnx < -0.2 ? tuft : tawny), 3, g);
    // Iconic long curving black ear tassel plume!
    S.tube([
      [hx - 1.2 + sw, sd * 6.8, hz + 13.8],
      [hx - 2.8 + sw * 1.4, sd * 8.6, hz + 17.5],
      [hx - 4.8 + sw * 1.8, sd * 10.2, hz + 19.2]
    ], u => 0.8 - u * 0.35, tuft, null, g);
  }

  function build(t, S) {
    const ph = (t / N) * TAU;
    const tw = Math.sin(ph) * 4.0;
    const earSw = Math.sin(ph * 2) * 1.6;
    const br = Math.sin(ph) * 0.55;
    S.xf(Rz(-0.24), [0, 0, 0], [0, 0, br]);

    // Slender dark-tipped tail twitching behind
    S.tube([[-13, 0, -4.5], [-22, tw * 0.4, -7.2], [-29, tw, -4.2]], u => 2.3 - u * 0.5, tawny,
      (u) => u > 0.78 ? tuft : tawny);

    // Low crouched stalking feline body
    S.tube([[-12, 0, -4.2], [0, 0, -4.8], [10, 0, -3.2], [14.5, 0, 2.2]],
      u => u < 0.35 ? 6.0 + u * 2 : u < 0.75 ? 6.6 : 6.0 - (u - 0.75) * 4,
      tawny, (u, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => wnz < -0.35 ? cream : tawny);

    // Coiled hind haunches & outstretched crouched front legs
    for (const sd of [-1, 1]) {
      const g1 = S.newG();
      S.ell(-9.5, sd * 5.8, -6.2, 6.8, 3.2, 5.2, tawny, null, g1);
      S.seg([-8.5, sd * 6.0, -9.8], [0.5, sd * 6.2, -10.8], 2.5, 2.0, tawny, null, 3, g1);
      const g2 = S.newG();
      S.seg([9.5, sd * 5.2, -5.2], [14.0, sd * 5.4, -10.2], 2.8, 2.2, tawny, null, 3, g2);
      S.seg([14.0, sd * 5.4, -10.2], [22.0, sd * 5.4, -10.8], 2.2, 1.9, tawny, null, 3, g2);
    }

    // Poised fierce Caracal head + HUGE tasseled triangular ears!
    const hx = 17.5, hz = 4.6;
    S.ell(hx, 0, hz, 6.2, 5.4, 5.0, tawny, (lx, ly, lz, nx, ny, nz) => nz < -0.25 ? cream : tawny);
    ear(S, hx, hz, -1, earSw * 0.6);
    ear(S, hx, hz, 1, earSw);
    S.ell(hx + 4.8, 0, hz - 1.4, 3.0, 2.8, 2.1, cream);
    S.ell(hx + 7.2, 0, hz - 0.5, 1.0, 1.1, 0.8, tuft);
    for (const sd of [-1, 1]) {
      S.ell(hx + 3.2, sd * 4.4, hz + 0.8, 1.35, 0.65, 1.15, eye);
      S.ell(hx + 3.8, sd * 4.75, hz + 0.8, 0.55, 0.35, 0.85, tuft);
    }
    S.glint(hx + 3.1, 5.05, hz + 1.3, "#f4e0c2");
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return caracal_iso;
}
]);
