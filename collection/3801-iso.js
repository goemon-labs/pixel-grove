window.pixelBatch("3801-iso",[
function(){
const spinosaurus_iso = (() => {
  // スピノサウルス 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#1c121e"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 45.85, OY = 49.04, K = 0.73;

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


  const olive = ramp5("#283422", "#3a4c30", "#52663e", "#74864e", "#98a666");
  const oliveBand = ramp5("#1e2919", "#283422", "#3a4c30", "#52663e", "#74864e");
  const belly = ramp5("#5a4832", "#766044", "#ac926a", "#c4a87e", "#d6be90");
  const sailO = ramp5("#682a18", "#a43e18", "#e06220", "#fc9836", "#ffce6c");
  const sailR = ramp5("#4c1c12", "#682a18", "#a43e18", "#c85220", "#e06220");
  const white = flat("#f4f0e0"), eye = flat("#fac638"), dark = flat("#1c121e"), mouth = ramp5("#621c24", "#8a2834", "#b23a42", "#c84c52", "#dc6468");

  function bodyPat(lx, ly, lz, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) {
    if (wnz < -0.35) return belly;
    if (Math.floor(wx * 0.45) % 3 === 0 && wnz > 0.05) return oliveBand;
    return olive;
  }
  function build(t, S) {
    const ph = (t / N) * TAU;
    const tailW = Math.sin(ph) * 4.2;
    const jaw = Math.max(0, Math.sin(ph - 0.6)) * 0.28;
    const bob = Math.sin(ph * 2) * 0.7;
    S.xf(Rz(-0.28), [0, 0, 0], [0, 0, bob]);

    // Huge dorsal sail (crisp thin plate along spine with orange/brown ribs)
    const sPts = [];
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      const x = -15 + u * 25;
      const h = Math.sin(Math.pow(u, 0.86) * Math.PI) * 23.5;
      sPts.push([x, 9.2 + h]);
    }
    sPts.push([10, 8.2], [-15, 8.2]);
    S.fpr(-1.15, 1.15, sPts, sailO, (lx, ly, lz) => {
      const rib = Math.abs(((lx + 15) % 3.2) - 1.6) < 0.55;
      if (rib && lz < 30.5) return sailR;
      if (lz > 27.5) return sailO;
      if (((Math.floor(lx * 0.5 + lz * 0.25)) % 3 === 0) && lz > 12 && lz < 25) return sailR;
      return sailO;
    });

    // Long undulating tail
    S.tube([
      [-11, 0, 9.5],
      [-19, tailW * 0.35, 9.2],
      [-28, tailW * 0.75, 8.6],
      [-37, tailW * 1.15, 8.0]
    ], u => 5.0 * (1 - u * 0.72) + 0.7, olive, (u, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => {
      if (wnz < -0.45) return belly;
      if (Math.floor(u * 10) % 2 === 0 && wnz > 0.1) return oliveBand;
      return olive;
    });

    // Muscular torso & neck
    S.tube([
      [-11, 0, 9.5],
      [-3, 0, 10.2],
      [5, 0, 11.4],
      [11, 0, 15.2],
      [16, 0, 19.2]
    ], u => u < 0.3 ? 6.2 + u * 2 : u < 0.65 ? 6.8 - (u - 0.3) * 3.5 : 4.8 - (u - 0.65) * 2.5, olive,
      (u, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => bodyPat(0,0,0,0,0,0,wx,wy,wz,wnx,wny,wnz));

    // Belly underside bulge
    S.ell(-2, 0, 6.2, 10.5, 4.8, 3.2, belly);

    // Bipedal sturdy legs (near + far)
    for (const side of [-1, 1]) {
      const sy = side * 4.8;
      const g = S.newG();
      S.seg([-5, sy, 8.8], [-7.5, sy * 1.05, 1.5], 3.8, 2.2, olive, null, 3, g);
      S.seg([-7.5, sy * 1.05, 1.5], [-4.5, sy * 1.08, -6.2], 2.3, 1.7, olive, null, 3, g);
      S.box(-2.2, sy * 1.08, -7.2, 3.8, 2.1, 1.2, olive, null, g);
      for (const dy of [-1.2, 0, 1.2]) S.seg([1.2, sy * 1.08 + dy, -7.4], [2.8, sy * 1.08 + dy, -7.8], 0.55, 0.25, white, null, 2, g);
    }

    // Small clawed forelimbs
    for (const side of [-1, 1]) {
      const sy = side * 4.2;
      const g = S.newG();
      S.seg([6.5, sy, 9.8], [9.5, sy * 1.1, 6.0], 1.7, 1.2, olive, null, 3, g);
      S.seg([9.5, sy * 1.1, 6.0], [11.5, sy * 1.1, 4.2], 1.2, 0.9, olive, null, 3, g);
      for (const dy of [-0.6, 0.6]) S.seg([11.8, sy * 1.1 + dy, 4.0], [13.2, sy * 1.1 + dy, 3.2], 0.4, 0.15, white, null, 2, g);
    }

    // Head: long narrow crocodile snout + crest bump + teeth + hinged jaw
    const hx = 16.5, hy = 0, hz = 19.8;
    S.grp(S.newG());
    // Lower jaw hinged
    S.xf(mul(Rz(-0.28), Ry(jaw)), [hx, 0, hz - 1.5], [0, 0, bob], Rz(-0.28));
    S.seg([hx, 0, hz - 2.0], [hx + 12.2, 0, hz - 2.8], 2.0, 1.0, belly, (lx, ly, lz, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => wnz > 0.35 ? mouth : belly);
    if (jaw > 0.08) {
      for (let k = 0; k < 4; k++) {
        const tx = hx + 3.5 + k * 2.2;
        S.seg([tx, 1.1, hz - 1.4], [tx, 1.1, hz - 0.1], 0.42, 0.15, white);
        S.seg([tx, -1.1, hz - 1.4], [tx, -1.1, hz - 0.1], 0.42, 0.15, white);
      }
    }
    // Upper skull & long snout
    S.xf(Rz(-0.28), [0, 0, 0], [0, 0, bob]);
    S.ell(hx + 1.5, 0, hz + 0.6, 4.4, 3.1, 3.0, olive);
    S.seg([hx + 3.5, 0, hz + 0.3], [hx + 13.5, 0, hz - 0.6], 2.5, 1.35, olive);
    // Snout crest bump
    S.ell(hx + 2.8, 0, hz + 3.4, 2.2, 1.0, 1.4, sailO);
    // Upper teeth
    for (let k = 0; k < 5; k++) {
      const tx = hx + 4.0 + k * 2.0;
      S.seg([tx, 1.3, hz - 1.1], [tx, 1.3, hz - 2.4], 0.42, 0.15, white);
    }
    // Amber eyes + white catchlight
    for (const side of [-1, 1]) {
      S.ell(hx + 2.2, side * 2.55, hz + 1.3, 1.15, 0.65, 1.15, eye);
      S.ell(hx + 2.6, side * 2.85, hz + 1.3, 0.55, 0.35, 0.75, dark);
    }
    S.glint(hx + 2.0, 3.1, hz + 1.8, "#ffffff");
    // Dorsal neck ridge spines
    S.ell(10.5, 0, 18.2, 1.6, 0.8, 1.6, sailR);
    S.ell(13.0, 0, 20.6, 1.4, 0.8, 1.5, sailR);
    S.grp(0);
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return spinosaurus_iso;
},
function(){
const parasaurolophus_iso = (() => {
  // パラサウロロフス 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#1c1420"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 45.1, OY = 49.5, K = 0.77;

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


  const olive = ramp5("#344420", "#4e662e", "#76943e", "#9eba56", "#c6da80");
  const oliveDk = ramp5("#243016", "#344420", "#4e662e", "#76943e", "#9eba56");
  const belly = ramp5("#6e6240", "#908056", "#cec08a", "#dfd3a2", "#eee4ba");
  const crest = ramp5("#4e1a16", "#882e20", "#ba482a", "#e0723e", "#f8a86a");
  const hoof = ramp5("#2a221c", "#42382c", "#584c3e", "#706250", "#887866");
  const beak = ramp5("#8a7446", "#b69c64", "#e4c680", "#f4dc9e", "#fff0c4");
  const dark = flat("#1c1420");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const headBob = Math.sin(ph) * 0.14;
    const tailW = Math.sin(ph - 1.1) * 3.4;
    const bob = Math.sin(ph) * 0.65;
    S.xf(Rz(-0.26), [0, 0, 0], [0, 0, bob]);

    // Graceful long tail
    S.tube([
      [-10, 0, 9.5],
      [-18, tailW * 0.35, 9.0],
      [-27, tailW * 0.72, 8.2],
      [-35, tailW * 1.1, 7.6]
    ], u => 5.2 * (1 - u * 0.74) + 0.6, olive, (u, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => {
      if (wnz < -0.45) return belly;
      if (wnz > 0.5 && Math.floor(u * 12) % 3 === 0) return crest;
      return olive;
    });

    // Pear-shaped torso
    S.tube([
      [-10, 0, 9.5],
      [-1, 0, 10.6],
      [7, 0, 11.4]
    ], u => 6.4 + Math.sin(u * Math.PI) * 1.8, olive, (u, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => {
      if (wnz < -0.35) return belly;
      if (wnz > 0.52 && Math.floor(wx * 0.5) % 2 === 0) return oliveDk;
      return olive;
    });
    S.ell(-2, 0, 6.2, 9.5, 5.2, 3.6, belly);

    // Dorsal accent spine dots
    for (let i = 0; i < 6; i++) S.ell(-11 + i * 3.2, 0, 16.5 + i * 0.25, 1.1, 0.85, 0.9, crest);

    // Sturdy bipedal hind legs & smaller forelegs
    for (const side of [-1, 1]) {
      const sy = side * 5.0;
      const g = S.newG();
      S.seg([-4.5, sy, 9.2], [-6.8, sy * 1.04, 1.2], 4.2, 2.5, olive, null, 3, g);
      S.seg([-6.8, sy * 1.04, 1.2], [-3.8, sy * 1.06, -6.8], 2.5, 1.9, olive, null, 3, g);
      S.ell(-1.6, sy * 1.06, -7.8, 3.8, 2.3, 1.5, hoof, null, g);

      const g2 = S.newG();
      S.seg([6.5, side * 4.4, 10.0], [9.8, side * 4.6, 4.0], 2.0, 1.4, olive, null, 3, g2);
      S.seg([9.8, side * 4.6, 4.0], [11.2, side * 4.6, -1.6], 1.4, 1.1, hoof, null, 3, g2);
    }

    // Neck + Head + iconic long curved reddish-brown tubular crest!
    const pivot = [7, 0, 12];
    const HM = mul(Rz(-0.26), Ry(headBob));
    S.xf(HM, pivot, [0, 0, bob], Rz(-0.26));
    S.grp(S.newG());
    S.tube([
      [6.5, 0, 11.8],
      [11.0, 0, 17.5],
      [15.2, 0, 23.0]
    ], u => 4.6 - u * 1.6, olive, (u, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => wnz < -0.35 ? belly : olive);

    const hx = 16.0, hz = 23.8;
    // Head & duckbill snout
    S.ell(hx + 0.5, 0, hz, 4.6, 3.3, 3.4, olive);
    S.seg([hx + 3.2, 0, hz - 0.6], [hx + 9.2, 0, hz - 2.4], 2.7, 1.8, olive, (lx, ly, lz) => lz > 3.6 ? beak : olive);
    // Signature long sweeping tubular crest
    S.tube([
      [hx + 1.8, 0, hz + 1.8],
      [hx - 4.5, 0, hz + 6.4],
      [hx - 12.2, 0, hz + 10.0],
      [hx - 19.5, 0, hz + 10.8]
    ], u => 2.7 - u * 0.9, crest, (u) => u > 0.88 ? crest : crest);
    // Gentle eyes + glint
    for (const side of [-1, 1]) {
      S.ell(hx + 1.8, side * 2.8, hz + 0.5, 1.15, 0.55, 1.15, dark);
    }
    S.glint(hx + 1.6, 3.35, hz + 1.0, "#fffaf0");
    S.ell(hx + 3.5, 2.8, hz - 1.0, 0.85, 0.4, 0.65, crest);
    S.grp(0);
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return parasaurolophus_iso;
},
function(){
const mosasaurus_iso = (() => {
  // モササウルス 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#121626"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 42.62, OY = 41.77, K = 0.87;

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


  const sea = ramp5("#1c2c48", "#2e486c", "#466a94", "#6e96c0", "#a4c8e8");
  const band = ramp5("#121626", "#1c2c48", "#223452", "#2e486c", "#466a94");
  const belly = ramp5("#849ab4", "#a8bace", "#d8e4f0", "#ebf2f8", "#f8fcff");
  const mouth = ramp5("#541822", "#782230", "#982e3e", "#bc4254", "#da5c6e");
  const eye = flat("#f4c044"), white = flat("#f8fcff"), dark = flat("#121626");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const w1 = Math.sin(ph) * 2.8;
    const w2 = Math.sin(ph - 1.1) * 5.2;
    const jaw = Math.max(0, Math.sin(ph - 0.5)) * 0.25;
    const bob = Math.sin(ph) * 1.4;
    S.xf(Rz(-0.26), [0, 0, 0], [0, 0, bob]);

    // Crescent vertical shark-like tail fluke waving smoothly
    S.xf(mul(Rz(-0.26), Rz(w2 * 0.05)), [-28, w2 * 0.85, 0], [0, 0, bob], Rz(-0.26));
    S.fpr(-0.85, 0.85, [
      [-26, 2.2], [-31, 9.8], [-35, 11.4], [-32, 2.5], [-34.5, -9.2], [-30, -8.5], [-26, -2.0]
    ], sea);
    S.xf(Rz(-0.26), [0, 0, 0], [0, 0, bob]);

    // Powerful sinuous streamlined sea reptile spine
    S.tube([
      [-28, w2 * 0.85, 0.2],
      [-20, w1 * 0.85, 0.5],
      [-10, w1 * 0.25, 0.8],
      [0, 0, 1.0],
      [9, 0, 1.2],
      [15, 0, 1.0]
    ], u => u < 0.2 ? 2.1 + u * 8 : u < 0.65 ? 3.7 + Math.sin((u - 0.2) / 0.45 * Math.PI * 0.82) * 4.2 : 7.0 - (u - 0.65) * 6.5,
      sea, (u, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => {
        if (wnz < -0.25 && u > 0.14) return belly;
        if (wnz > 0.15 && Math.floor(u * 14) % 2 === 0 && u > 0.22 && u < 0.84) return band;
        return sea;
      });

    // Subtle dorsal ridge crest
    for (let i = 0; i < 9; i++) S.ell(-16 + i * 3.4, w1 * 0.15 * (1 - i / 9), 5.6 + Math.sin(i / 8 * Math.PI) * 2.6, 1.4, 0.65, 1.1, sea);

    // 4 sweeping paddle flippers (front larger, rear smaller)
    for (const side of [-1, 1]) {
      const fSw = Math.sin(ph + side * 0.5) * 0.16;
      const g1 = S.newG();
      S.seg([6.5, side * 5.2, -1.6], [1.2, side * 12.6, -5.8 + fSw * 6], 3.3, 1.8, sea, null, 3, g1);
      S.seg([1.2, side * 12.6, -5.8 + fSw * 6], [-4.2, side * 15.8, -8.2 + fSw * 8], 1.8, 0.8, sea, null, 3, g1);
      const g2 = S.newG();
      S.seg([-9.0, side * 4.0, -1.4], [-13.5, side * 9.8, -4.8 - fSw * 5], 2.5, 1.3, sea, null, 3, g2);
      S.seg([-13.5, side * 9.8, -4.8 - fSw * 5], [-17.5, side * 12.0, -6.4 - fSw * 6], 1.3, 0.6, sea, null, 3, g2);
    }

    // Long predator head & gaping toothed jaws
    const hx = 14.5, hz = 1.4;
    S.xf(mul(Rz(-0.26), Ry(jaw)), [hx, 0, hz - 1.2], [0, 0, bob], Rz(-0.26));
    S.seg([hx + 1, 0, hz - 1.8], [hx + 12.5, 0, hz - 2.4], 2.4, 1.15, belly, (lx, ly, lz, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => wnz > 0.3 ? mouth : belly);
    if (jaw > 0.08) {
      for (let k = 0; k < 4; k++) {
        const tx = hx + 4 + k * 2.1;
        S.seg([tx, 1.2, hz - 1.0], [tx, 1.2, hz + 0.3], 0.42, 0.14, white);
      }
    }
    S.xf(Rz(-0.26), [0, 0, 0], [0, 0, bob]);
    S.ell(hx + 2.0, 0, hz + 0.6, 4.6, 3.6, 3.2, sea);
    S.seg([hx + 4.0, 0, hz + 0.2], [hx + 13.8, 0, hz - 0.5], 2.8, 1.4, sea);
    for (let k = 0; k < 5; k++) {
      const tx = hx + 4.2 + k * 1.9;
      S.seg([tx, 1.4, hz - 1.0], [tx, 1.4, hz - 2.3], 0.42, 0.14, white);
    }
    for (const side of [-1, 1]) {
      S.ell(hx + 3.2, side * 3.0, hz + 1.0, 1.15, 0.55, 1.05, eye);
      S.ell(hx + 3.6, side * 3.25, hz + 1.0, 0.45, 0.3, 0.7, dark);
    }
    S.glint(hx + 3.0, 3.45, hz + 1.4, "#f8fcff");
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return mosasaurus_iso;
},
function(){
const archaeopteryx_iso = (() => {
  // シソチョウ 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#1c121c"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 45.86, OY = 41.32, K = 0.98;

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


  const rust = ramp5("#4c1e16", "#80301e", "#ba4e28", "#e4763e", "#f8ae68");
  const cream = ramp5("#7a6a54", "#9c8a70", "#dacaaa", "#ecdfc2", "#faf0da");
  const teal = ramp5("#20322b", "#30483e", "#4e705c", "#7ea286", "#a8c8ad");
  const tipDk = ramp5("#1c121c", "#282024", "#382c32", "#4e4046", "#64545a");
  const claw = ramp5("#8a6e3e", "#b8965c", "#dcb672", "#f4d28e", "#fff0be");
  const amber = flat("#facc42"), dark = flat("#1c121c"), white = flat("#faf0da");

  function drawWing(S, side, flap, bodyZ) {
    const piv = [2, side * 3.8, 2.5];
    const ang = side > 0 ? (-0.25 - flap * 0.55) : (-0.35 + flap * 0.45);
    S.xf(mul(Rz(-0.22), Rx(ang)), piv, [0, 0, bodyZ], Rz(-0.22));
    const g = S.newG();
    // Arm bone & wingtip claws
    S.seg([2, side * 3.8, 2.5], [4.5, side * 14.5, side > 0 ? -0.5 : 5.5], 2.2, 1.4, rust, null, 3, g);
    S.seg([4.5, side * 14.5, side > 0 ? -0.5 : 5.5], [7.5, side * 16.5, side > 0 ? -0.2 : 6.0], 0.7, 0.25, claw, null, 2, g);
    S.seg([5.0, side * 15.0, side > 0 ? -1.0 : 5.0], [7.8, side * 16.0, side > 0 ? -1.6 : 4.2], 0.7, 0.25, claw, null, 2, g);
    // Layered fan feathers radiating back-outward
    for (let k = 0; k < 5; k++) {
      const u = k / 4;
      const sx = 3.8 - u * 4.5;
      const sy = side * (13.8 - u * 2.2);
      const ex = -4.8 - u * 6.8;
      const ey = side * (22.5 - u * 6.0);
      S.seg([sx, sy, side > 0 ? -0.8 - u * 0.5 : 5.0 - u * 0.5], [ex, ey, side > 0 ? -2.2 - u * 0.6 : 3.5 - u * 0.6],
        2.3, 1.75, k % 2 === 0 ? rust : cream,
        (lx, ly, lz) => lz > 10.2 ? tipDk : (lz > 4.2 ? cream : rust), 3, g);
    }
    S.xf(Rz(-0.22), [0, 0, 0], [0, 0, bodyZ]);
  }

  function build(t, S) {
    const ph = (t / N) * TAU;
    const flap = Math.sin(ph);
    const lift = -Math.sin(ph) * 2.4;
    const tw = Math.sin(ph - 0.9) * 2.8;
    S.xf(Rz(-0.22), [0, 0, 0], [0, 0, lift]);

    // Far wing raised up-left cleanly behind body
    drawWing(S, -1, -flap * 0.85, lift);

    // Long feathered frond tail sweeping back-left
    const tg = S.newG();
    S.tube([[-5, 0, 1.0], [-15, tw * 0.4, -2.5], [-26, tw, -6.5]], u => 1.8 - u * 0.7, rust, null, tg);
    for (let k = 0; k < 5; k++) {
      const u = (k + 1) / 6;
      const bx = -5 - u * 20;
      const by = tw * u;
      const bz = 1.0 - u * 7.2;
      for (const sd of [-1, 1]) {
        S.seg([bx, by, bz], [bx - 4.2, by + sd * 6.8, bz - 1.2], 1.75, 1.2, cream,
          (lx, ly, lz) => lz > 5.8 ? tipDk : (lz > 2.2 ? cream : rust), 3, tg);
      }
    }

    // Tucked legs & talons
    for (const side of [-1, 1]) {
      const g = S.newG();
      S.seg([-3, side * 3.0, -2.5], [-5, side * 3.2, -9.0], 1.6, 1.1, claw, null, 3, g);
      S.seg([-5, side * 3.2, -9.0], [-1.8, side * 3.2, -12.0], 1.1, 0.75, claw, null, 3, g);
    }

    // Torso (rust & cream) + teal-slate rising neck
    S.ell(0, 0, 1.2, 7.6, 4.9, 4.6, rust, (lx, ly, lz, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => wnz < -0.25 ? cream : rust);
    S.tube([[5, 0, 2.2], [9.5, 0, 7.0], [12.5, 0, 11.2]], u => 3.9 - u * 1.1, teal);

    // Archaeopteryx head + spiky feather crest + toothed beak
    const hx = 13.5, hz = 12.2;
    S.ell(hx, 0, hz, 4.2, 3.2, 3.2, teal);
    S.seg([hx - 2.5, 0, hz + 2.2], [hx - 6.2, 0, hz + 4.8], 1.2, 0.45, rust);
    S.seg([hx - 1.0, 0, hz + 2.8], [hx - 4.0, 0, hz + 5.8], 1.0, 0.4, rust);
    S.seg([hx + 3.2, 0, hz - 0.3], [hx + 9.2, 0, hz - 1.5], 1.9, 0.75, teal);
    S.ell(hx + 6.2, 1.0, hz - 1.5, 0.4, 0.3, 0.55, white);
    S.ell(hx + 7.6, 0.8, hz - 1.8, 0.35, 0.3, 0.5, white);
    for (const side of [-1, 1]) {
      S.ell(hx + 1.5, side * 2.6, hz + 0.8, 1.2, 0.55, 1.2, amber);
      S.ell(hx + 2.0, side * 2.9, hz + 0.8, 0.55, 0.3, 0.65, dark);
    }
    S.glint(hx + 1.4, 3.15, hz + 1.3, "#faf0da");

    // Near wing
    drawWing(S, 1, flap, lift);
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return archaeopteryx_iso;
},
function(){
const trilobite_iso = (() => {
  // 三葉虫 12fps・24コマ（2:1アイソメ立体）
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 30.8, OY = 37.4, K = 0.9;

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


  const shell = ramp5("#3a1e16", "#603420", "#8a4e2c", "#b6723e", "#e0a460");
  const groove = ramp5("#24120c", "#3a1e16", "#4e281a", "#603420", "#8a4e2c");
  const leg = ramp5("#2a1814", "#4c2e24", "#744a36", "#926044", "#a46c48");
  const ant = ramp5("#603420", "#8a4e2c", "#a46c48", "#c88a58", "#e0a460");
  const eye = flat("#281c1c");

  function build(t, S) {
    const ph = (t / N) * TAU;
    S.xf(Rz(-0.18), [0, 0, 0], [0, 0, 0]);

    // Rippling tiny legs underneath shell
    for (let i = 0; i < 8; i++) {
      const u = i / 7;
      const x = -16 + u * 26;
      const wScale = Math.sin(Math.pow(u, 0.78) * Math.PI * 0.86 + 0.14);
      const sw = Math.sin(ph * 2 - i * 0.85) * 1.8;
      for (const sd of [-1, 1]) {
        const y0 = sd * (wScale * 10.5);
        const y1 = sd * (wScale * 14.5 + 2.2);
        S.seg([x, y0, -2.5], [x + sw, y1, -6.2], 0.95, 0.55, leg);
      }
    }

    // 8 curved 3-lobed armored thoracic segments + tail pygidium
    for (let i = 0; i < 9; i++) {
      const u = i / 8;
      const x = -18 + u * 27;
      const hw = 11.8 * Math.sin(Math.pow(u, 0.72) * Math.PI * 0.76 + 0.28);
      const g = S.newG();
      // Broad outer pleural shell arch (cx, cy, cz, rx, ry, rz)
      S.ell(x, 0, 0.4, 2.9, hw, 4.6, shell, (lx, ly, lz, nx, ny, nz, wx, wy, wz) => {
        if (Math.abs(Math.abs(wy) - hw * 0.34) < 0.9) return groove;
        return shell;
      }, g);
      // Raised central axial lobe bump
      S.ell(x + 0.3, 0, 2.4, 2.7, hw * 0.34, 4.8, shell, null, g);
    }

    // Crescent armored head shield (cephalon) with cheek spines
    const hx = 12;
    S.ell(hx, 0, 0.8, 8.2, 13.8, 5.4, shell, (lx, ly, lz, nx, ny, nz) => {
      if (Math.abs(Math.abs(ly) - 4.8) < 0.75 && lx > -4 && lx < 5) return groove;
      return shell;
    });
    // Raised central glabella dome
    S.ell(hx + 0.8, 0, 2.9, 5.8, 4.2, 4.8, shell);
    // Genal spines sweeping back from corners
    for (const sd of [-1, 1]) {
      S.seg([hx - 1.5, sd * 12.6, 0.0], [hx - 10.2, sd * 14.8, -1.2], 1.6, 0.45, shell);
    }
    // Crescent dark compound eyes + glint
    for (const sd of [-1, 1]) {
      S.ell(hx + 2.4, sd * 6.2, 4.2, 1.9, 1.1, 1.6, eye);
    }
    S.glint(hx + 2.6, 6.8, 5.3, "#fcdca2");
    S.glint(hx + 2.6, -5.6, 5.3, "#fcdca2");

    // Two long slender waving antennae extending forward
    for (const sd of [-1, 1]) {
      const sway = Math.sin(ph + (sd > 0 ? 0.9 : 0)) * 3.2;
      S.tube([
        [hx + 6.5, sd * 3.2, 0.8],
        [hx + 13.0, sd * 5.8 + sway * 0.4, 0.4],
        [hx + 19.5, sd * 9.5 + sway, 0.2]
      ], u => 0.95 - u * 0.55, ant);
    }
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return trilobite_iso;
},
function(){
const anomalocaris_iso = (() => {
  // アノマロカリス 12fps・24コマ（2:1アイソメ立体）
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 41, OY = 39.5, K = 0.8;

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


  const bodyM = ramp5("#621c14", "#9a301a", "#d64e22", "#f47e34", "#ffba62");
  const seam = ramp5("#3a100c", "#621c14", "#822618", "#9a301a", "#d64e22");
  const flapM = ramp5("#5e1e22", "#782c30", "#ba5648", "#ee9870", "#ffcca4");
  const eyeD = flat("#24243a"), eyeG = flat("#6086ac");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const bob = Math.sin(ph) * 1.4;
    S.xf(Rz(-0.18), [0, 0, 0], [0, 0, bob]);

    // 3-pair fan tail fluke
    const tg = S.newG();
    for (let k = -1; k <= 1; k++) {
      const a = k * 0.56 + Math.sin(ph - 2.0) * 0.14;
      S.seg([-17, 0, 0], [-29, Math.sin(a) * 13.5, Math.abs(k) * 1.8], 2.2, 1.3, flapM, null, 3, tg);
    }

    // 9 pairs of undulating lateral swimming flaps (wave front-to-back)
    for (let i = 0; i < 9; i++) {
      const u = i / 8;
      const x = -15 + u * 27;
      const wave = Math.sin(ph * 2 - (1 - u) * 5.2);
      const len = 8.5 + Math.sin(u * Math.PI * 0.85) * 6.8;
      for (const sd of [-1, 1]) {
        const zTip = wave * 3.8;
        S.seg([x, sd * 3.5, 0], [x - 1.5, sd * (3.5 + len), zTip], 2.7, 1.6, flapM,
          () => wave > 0.3 ? bodyM : flapM);
      }
    }

    // Flattened segmented red-orange central body
    S.ell(-1, 0, 0.8, 18.5, 6.2, 4.4, bodyM, (lx) => {
      return Math.abs(((lx + 20) % 4.0) - 2.0) < 0.45 && lx > -15 && lx < 13 ? seam : bodyM;
    });

    // Stalked compound eyes
    for (const sd of [-1, 1]) {
      const g = S.newG();
      S.seg([14.5, sd * 3.2, 1.2], [17.5, sd * 7.8, 2.8], 1.25, 1.0, seam, null, 3, g);
      S.ell(18.0, sd * 8.4, 3.0, 2.4, 2.4, 2.3, eyeD, (lx, ly, lz, nx, ny, nz) => (nz > 0.35 && ny * sd > 0) ? eyeG : eyeD, g);
      S.glint(17.8, sd * 9.0, 4.8, "#ffe8b2");
    }

    // Two curled segmented frontal grasping appendages
    for (const sd of [-1, 1]) {
      const flex = Math.sin(ph + sd * 0.4) * 1.6;
      S.tube([
        [16.5, sd * 2.2, 0.5],
        [22.5, sd * 3.8 + flex * 0.4, -0.5],
        [27.2, sd * 2.4 + flex * 0.8, -2.5],
        [28.5, sd * 5.2 + flex * 1.1, -5.2]
      ], u => 1.85 - u * 0.65, bodyM, (u) => (Math.floor(u * 9) % 2 === 0 && u > 0.15) ? seam : bodyM);
    }
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return anomalocaris_iso;
},
function(){
const dimetrodon_iso = (() => {
  // ディメトロドン 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#1e121c"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 44.09, OY = 47.11, K = 0.89;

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


  const sand = ramp5("#422a1a", "#6c4828", "#9c6d3e", "#c49254", "#e4ba78");
  const belly = ramp5("#8c744c", "#ab9062", "#ceb686", "#e4cfa4", "#f4e4c2");
  const sailR = ramp5("#581416", "#94221e", "#cc3e22", "#e86832", "#f8984c");
  const sailY = ramp5("#8a5818", "#b47824", "#da9838", "#f0b84e", "#f8cc62");
  const rib = ramp5("#3a0e10", "#581416", "#7a1c1a", "#94221e", "#b43222");
  const white = flat("#fcf6e2"), eye = flat("#f4bc30"), dark = flat("#1e121c");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const walk = Math.sin(ph);
    const tilt = Math.sin(ph) * 0.08;
    const bob = Math.abs(Math.sin(ph)) * 0.9;
    S.xf(Rz(-0.26), [0, 0, 0], [0, 0, bob]);

    // Huge red & ochre striped dorsal sail tilting slightly
    S.xf(mul(Rz(-0.26), Rx(tilt)), [0, 0, 4], [0, 0, bob], Rz(-0.26));
    const sPts = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const x = -14 + u * 26;
      const h = Math.sin(Math.pow(u, 0.92) * Math.PI) * 24.5;
      sPts.push([x, 5.5 + h]);
    }
    sPts.push([12, 4.2], [-14, 4.2]);
    S.fpr(-1.1, 1.1, sPts, sailR, (lx, ly, lz) => {
      const isRib = Math.abs(((lx + 14) % 3.2) - 1.6) < 0.45;
      if (isRib && lz < 28) return rib;
      if (lz > 21) return sailY;
      if (lz > 13 && (Math.floor((lx + 14) / 3.2) % 2 === 0)) return sailY;
      return sailR;
    });
    S.xf(Rz(-0.26), [0, 0, 0], [0, 0, bob]);

    // Long tapering tail
    S.tube([
      [-11, 0, 2.8],
      [-20, Math.sin(ph - 0.8) * 2.2, 1.0],
      [-30, Math.sin(ph - 1.5) * 3.8, -0.5]
    ], u => 4.2 * (1 - u * 0.74) + 0.5, sand, (u, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => wnz < -0.45 ? belly : sand);

    // Squat powerful quadruped torso
    S.tube([[-11, 0, 3.0], [0, 0, 3.4], [11, 0, 3.2]], u => u < 0.25 ? 5.0 + u * 4 : u < 0.75 ? 6.0 : 6.0 - (u - 0.75) * 4,
      sand, (u, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => wnz < -0.35 ? belly : sand);

    // 4 alternating sprawling quadruped legs
    const legs = [
      [-8, 4.8, walk],
      [9, 4.8, -walk],
      [-8, -4.8, -walk],
      [9, -4.8, walk]
    ];
    for (const [lx, ly, w] of legs) {
      const sd = Math.sign(ly);
      const lift = Math.max(0, w) * 2.2;
      const g = S.newG();
      S.seg([lx, ly * 0.85, 1.8], [lx + w * 2.6, ly * 1.45, -1.8 + lift * 0.4], 2.9, 2.2, sand, null, 3, g);
      S.seg([lx + w * 2.6, ly * 1.45, -1.8 + lift * 0.4], [lx + w * 3.8, ly * 1.5, -6.2 + lift], 2.1, 1.6, sand, null, 3, g);
      S.ell(lx + w * 3.8 + 1.6, ly * 1.5, -6.8 + lift, 2.8, 2.0, 1.1, sand, null, g);
      for (const dy of [-0.9, 0.9]) S.seg([lx + w * 3.8 + 3.5, ly * 1.5 + sd * dy, -7.0 + lift], [lx + w * 3.8 + 4.8, ly * 1.5 + sd * dy, -7.3 + lift], 0.42, 0.2, white, null, 2, g);
    }

    // Heavy iconic snouted head & protruding fangs
    const hx = 13.0, hz = 3.8;
    S.ell(hx + 1.8, 0, hz, 5.2, 3.8, 3.8, sand);
    S.seg([hx + 4.5, 0, hz - 0.5], [hx + 11.2, 0, hz - 1.6], 3.4, 2.2, sand);
    for (let k = 0; k < 3; k++) {
      S.seg([hx + 6 + k * 2.0, 1.8, hz - 2.3], [hx + 6 + k * 2.0, 1.8, hz - 3.9], 0.48, 0.14, white);
    }
    for (const sd of [-1, 1]) {
      S.ell(hx + 3.0, sd * 3.3, hz + 1.0, 1.1, 0.55, 1.05, eye);
      S.ell(hx + 3.4, sd * 3.6, hz + 1.0, 0.5, 0.3, 0.65, dark);
    }
    S.glint(hx + 2.8, 3.85, hz + 1.5, "#fcf6e2");
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return dimetrodon_iso;
},
function(){
const dodo_bird_iso = (() => {
  // ドードー 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#1c1624"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 34.71, OY = 42.73, K = 1.09;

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


  const gray = ramp5("#343e52", "#54627c", "#7e8ea8", "#a8b8ce", "#cedae8");
  const whiteF = ramp5("#aeb6c0", "#d8dce0", "#eef0f2", "#f4f5f6", "#f8f8f6");
  const beakY = ramp5("#7c5012", "#b0761c", "#eaae2a", "#f8ca42", "#ffde56");
  const beakTip = ramp5("#241e1e", "#383030", "#48403e", "#605654", "#786c6a");
  const foot = ramp5("#7e5628", "#ba8444", "#e4ae58", "#f4c876", "#ffe09a");
  const face = ramp5("#8a624e", "#aa7c64", "#cc987c", "#e0ae92", "#f0c8b2");
  const dark = flat("#1c1624");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const hShift = Math.sin(ph) * 2.2;
    const flap = Math.sin(ph * 2) * 0.42;
    const bob = Math.sin(ph * 2) * 0.7;
    S.xf(Rz(-0.22), [0, 0, 0], [0, 0, bob]);

    // Sturdy golden legs & webbed feet
    for (const sd of [-1, 1]) {
      const g = S.newG();
      S.seg([0, sd * 4.6, -2.5], [0.5, sd * 4.6, -12.0], 2.0, 1.5, foot, null, 3, g);
      S.ell(2.6, sd * 4.6, -12.8, 4.4, 2.5, 1.3, foot, null, g);
    }

    // Fluffy curly white tail tuft
    const tg = S.newG();
    const tSw = Math.sin(ph) * 1.4;
    S.ell(-13.5, tSw * 0.5, 8.8, 5.2, 4.8, 4.5, whiteF, null, tg);
    S.ell(-16.2, tSw, 12.2, 3.8, 3.6, 3.4, whiteF, null, tg);
    S.ell(-12.5, tSw * 0.8, 13.0, 3.2, 3.2, 2.8, whiteF, null, tg);

    // Plump round blue-gray body
    S.ell(-1, 0, 2.2, 13.8, 10.6, 11.4, gray, (lx, ly, lz, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) =>
      wnz < -0.35 && lx > -4 ? whiteF : gray);

    // Short flapping wings on both sides
    for (const sd of [-1, 1]) {
      S.xf(mul(Rz(-0.22), Rx(sd * (0.2 + flap))), [-2, sd * 9.5, 4.8], [0, 0, bob], Rz(-0.22));
      S.ell(-3.2, sd * 11.6, 2.0, 6.8, 2.4, 4.6, gray);
      S.xf(Rz(-0.22), [0, 0, 0], [0, 0, bob]);
    }

    // Curved neck & round head bobbing forward/back
    const hx = 9.5 + hShift, hz = 18.8 + Math.abs(hShift) * 0.35;
    S.tube([[4.5, 0, 7.5], [7.2 + hShift * 0.5, 0, 13.0], [hx, 0, hz - 2.0]], u => 6.0 - u * 1.2, gray);
    S.ell(hx, 0, hz, 7.2, 6.4, 6.6, gray, (lx, ly, lz, nx, ny, nz) =>
      nx > 0.3 && Math.abs(ny) < 0.72 && nz > -0.35 && nz < 0.45 ? face : gray);

    // Huge golden-yellow hooked beak with dark tip
    S.tube([
      [hx + 5.2, 0, hz - 0.8],
      [hx + 12.2, 0, hz - 1.4],
      [hx + 15.6, 0, hz - 4.6]
    ], u => u < 0.55 ? 3.5 + Math.sin(u * Math.PI) * 1.2 : 3.2 - (u - 0.55) * 4.2, beakY,
      (u) => u > 0.72 ? beakTip : beakY);

    // Friendly round eyes + catchlight
    for (const sd of [-1, 1]) {
      S.ell(hx + 3.2, sd * 5.2, hz + 1.4, 1.35, 0.7, 1.45, dark);
    }
    S.glint(hx + 3.1, 5.9, hz + 2.0, "#f8f8f6");
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return dodo_bird_iso;
},
function(){
const pachycephalosaurus_iso = (() => {
  // パキケファロサウルス 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#1e121c"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 41.2, OY = 43.76, K = 0.83;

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


  const brn = ramp5("#42281c", "#684028", "#925e38", "#ba804e", "#e0ae72");
  const stripe = ramp5("#3a1610", "#582218", "#682c1e", "#883a28", "#a44a34");
  const belly = ramp5("#7a6850", "#a89272", "#d6c29a", "#e8d6b2", "#f6e8cc");
  const dome = ramp5("#6c5e4a", "#98866c", "#d6c6a6", "#f4e8cc", "#fffcf0");
  const white = flat("#fffcf0"), eye = flat("#f8c036"), dark = flat("#1e121c");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const lunge = Math.max(0, Math.sin(ph)) * 3.8;
    const lean = Math.sin(ph) * 0.08;
    S.xf(Rz(-0.26), [0, 0, 0], [0, 0, 0]);

    // Stiff counterbalancing tail
    S.tube([
      [-8, 0, 7.2],
      [-19, 0, 8.0 + lean * 12],
      [-31, 0, 8.8 + lean * 24]
    ], u => 4.8 * (1 - u * 0.72) + 0.6, brn, (u, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => {
      if (wnz < -0.45) return belly;
      if (wnz > 0.45 && Math.floor(u * 10) % 2 === 0) return stripe;
      return brn;
    });

    // Legs
    for (const sd of [-1, 1]) {
      const sy = sd * 5.0;
      const g = S.newG();
      S.seg([-3.5, sy, 7.0], [-6.5, sy * 1.05, -0.5], 4.2, 2.4, brn, null, 3, g);
      S.seg([-6.5, sy * 1.05, -0.5], [-2.5, sy * 1.08, -8.2], 2.4, 1.7, brn, null, 3, g);
      S.ell(0.0, sy * 1.08, -9.2, 3.8, 2.3, 1.4, brn, null, g);
      S.seg([3.2, sy * 1.08, -9.4], [4.6, sy * 1.08, -9.7], 0.55, 0.25, white, null, 2, g);
    }

    // Ramming horizontal torso & leaning forward neck
    S.xf(mul(Rz(-0.26), Ry(lean)), [0, 0, 7], [lunge * 0.2, 0, 0], Rz(-0.26));
    S.tube([
      [-8, 0, 7.2],
      [0, 0, 8.4],
      [9 + lunge * 0.5, 0, 10.6],
      [14.5 + lunge * 0.85, 0, 13.0]
    ], u => u < 0.35 ? 6.2 + u * 2 : u < 0.7 ? 6.8 - (u - 0.35) * 4 : 4.8 - (u - 0.7) * 2.5,
      brn, (u, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => {
        if (wnz < -0.35) return belly;
        if (wnz > 0.45 && Math.floor(u * 12) % 2 === 0) return stripe;
        return brn;
      });
    // Tucked arms
    for (const sd of [-1, 1]) {
      const g = S.newG();
      S.seg([8, sd * 4.5, 7.2], [11.5, sd * 4.8, 3.2], 1.7, 1.1, brn, null, 3, g);
      S.seg([11.5, sd * 4.8, 3.2], [13.2, sd * 4.8, 2.0], 0.45, 0.18, white, null, 2, g);
    }

    // Sculpted head + thick glossy ivory skull dome + bony knobs!
    const hx = 15.5 + lunge, hz = 13.5;
    S.ell(hx + 1.0, 0, hz - 1.2, 4.4, 3.4, 3.2, brn);
    S.seg([hx + 3.2, 0, hz - 2.0], [hx + 9.2, 0, hz - 3.6], 2.7, 1.4, brn);
    // Thick rounded ivory dome
    S.ell(hx + 0.8, 0, hz + 3.8, 6.6, 5.5, 5.4, dome);
    // Bony rim knobs ringing the back/side of the dome
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * 0.58 + (i / 6) * Math.PI * 0.84;
      S.ell(hx + 0.8 + Math.cos(a) * 6.3, Math.sin(a) * 5.2, hz + 1.4, 1.35, 1.15, 1.15, dome);
    }
    for (const sd of [-1, 1]) {
      S.ell(hx + 2.6, sd * 3.1, hz - 0.8, 1.1, 0.5, 1.05, eye);
      S.ell(hx + 3.0, sd * 3.35, hz - 0.8, 0.45, 0.3, 0.65, dark);
    }
    S.glint(hx + 2.5, 3.55, hz - 0.3, "#fffcf0");
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return pachycephalosaurus_iso;
},
function(){
const therizinosaurus_iso = (() => {
  // テリジノサウルス 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#1e121c"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 35.06, OY = 47.3, K = 0.92;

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


  const rust = ramp5("#4e1e16", "#803020", "#b64a2a", "#e07640", "#f8ae6a");
  const cream = ramp5("#7c6e58", "#a49276", "#dcccac", "#ece0c4", "#faf2dc");
  const claw = ramp5("#8c9aa8", "#c2ccd6", "#e8f0f6", "#f4f8fc", "#ffffff");
  const legM = ramp5("#544028", "#745a3a", "#92744e", "#b29064", "#cca87a");
  const beak = ramp5("#9e721a", "#c8962c", "#f2bc3a", "#fbd462", "#ffeaa0");
  const dark = flat("#1e121c");

  function drawClawArm(S, sd, lift) {
    const sh = [2.5, sd * 7.4, 8.2];
    const el = [7.5, sd * 9.5, 6.2 + lift * 2.2];
    const wr = [11.5, sd * 9.2, 6.8 + lift * 4.5];
    const g = S.newG();
    S.seg(sh, el, 2.7, 2.1, rust, null, 3, g);
    S.seg(el, wr, 2.1, 1.8, rust, null, 3, g);
    // 3 gigantic curved stark-white scythe claws!
    for (let k = -1; k <= 1; k++) {
      const spread = k * 0.34;
      const mid = [wr[0] + 6.5, wr[1] + sd * 1.4 + k * 2.2, wr[2] + 3.0 - Math.abs(k) * 1.5 + lift * 2.0];
      const tip = [wr[0] + 13.0, wr[1] + sd * 2.2 + k * 3.8, wr[2] - 2.2 - k * 2.5 + lift * 3.2];
      const cg = S.newG();
      S.seg([wr[0], wr[1] + k * 1.2, wr[2] - k * 0.6], mid, 1.35, 0.95, claw, null, 3, cg);
      S.seg(mid, tip, 0.95, 0.25, claw, null, 3, cg);
    }
  }

  function build(t, S) {
    const ph = (t / N) * TAU;
    const neckSw = Math.sin(ph) * 2.6;
    const armL = Math.max(0, Math.sin(ph)) * 1.4;
    const armR = Math.max(0, Math.sin(ph + Math.PI)) * 1.4;
    S.xf(Rz(-0.22), [0, 0, 0], [0, 0, 0]);

    // Sturdy feathered legs
    for (const sd of [-1, 1]) {
      const g = S.newG();
      S.seg([-1.5, sd * 5.2, 2.5], [-1.0, sd * 5.4, -5.0], 3.8, 2.3, rust, null, 3, g);
      S.seg([-1.0, sd * 5.4, -5.0], [0.5, sd * 5.4, -12.0], 2.2, 1.7, legM, null, 3, g);
      S.ell(2.6, sd * 5.4, -12.8, 3.8, 2.2, 1.3, legM, null, g);
    }

    // Fluffy feathered tail fan
    S.tube([[-7, 0, 2.5], [-16, 0, -0.8], [-22, 0, -2.5]], u => 4.8 * (1 - u * 0.5) + 0.8, rust,
      (u) => u > 0.52 ? cream : rust);

    // Fluffy rotund upright belly torso
    S.ell(-1, 0, 5.2, 9.6, 8.8, 10.6, rust, (lx, ly, lz, nx, ny, nz) =>
      nx > 0.15 && nz > -0.65 && nz < 0.55 ? cream : rust);

    // Long graceful upright feathered neck & crested head
    const hx = 6.5 + neckSw, hz = 29.0;
    S.tube([[2.5, 0, 12.2], [4.2 + neckSw * 0.45, 0, 20.5], [hx, 0, hz - 2.2]], u => 4.2 - u * 1.2, rust,
      (u, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => wnx > 0.25 ? cream : rust);
    S.ell(hx + 0.8, 0, hz, 4.2, 3.2, 3.4, rust);
    S.seg([hx - 2.5, 0, hz + 2.2], [hx - 5.2, 0, hz + 4.8], 1.2, 0.45, rust);
    S.seg([hx + 3.8, 0, hz - 0.5], [hx + 8.0, 0, hz - 1.5], 1.8, 0.65, beak);
    for (const sd of [-1, 1]) S.ell(hx + 2.2, sd * 2.7, hz + 0.6, 1.0, 0.5, 1.0, dark);
    S.glint(hx + 2.1, 3.2, hz + 1.1, "#ffffff");

    // Left & right arms with huge white scythe claws!
    drawClawArm(S, -1, armR);
    drawClawArm(S, 1, armL);
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return therizinosaurus_iso;
}
]);
