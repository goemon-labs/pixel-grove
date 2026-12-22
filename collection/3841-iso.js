window.pixelBatch("3841-iso",[
function(){
const lyrebird_iso = (() => {
  // コトドリ 12fps・24コマ（2:1アイソメ立体）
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 41.82, OY = 45.95, K = 1.07;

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


  const brn = ramp5("#523626", "#7c543a", "#a4724e", "#cc986c", "#e4b88e");
  const cream = ramp5("#b8a088", "#d2baa0", "#e0c6ae", "#f0dcc8", "#fff0e0");
  const lace = ramp5("#aab4c2", "#ccd4e0", "#e4eaf2", "#f4f8fc", "#ffffff");
  const ruf = ramp5("#6e441e", "#8c5a2a", "#a4703a", "#c88e50", "#e4aa68");
  const dark = flat("#1c141a");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const sw = Math.sin(ph) * 2.2;
    const shim = Math.sin(ph * 3) * 1.1;
    // Front-slightly-right ("正面やや右向き")
    S.xf(Rz(0.55), [0, 0, 0], [0, 0, 0]);

    // Huge majestic lacy white filamentous tail fan arching overhead!
    for (let k = -5; k <= 5; k++) {
      const u = k / 5;
      const ty = u * 13.5 + sw * 0.8 + Math.sin(ph * 2 + k) * 0.8;
      S.seg([-5.0, u * 2.5, -2.5], [-6.8, ty, 24.5 - Math.abs(u) * 4.5 + shim * 0.5], 0.95, 0.72, lace);
    }
    // Two signature curved outer S-scroll LYRE frame feathers with warm rufous bars & curled black tips!
    for (const sd of [-1, 1]) {
      S.tube([
        [-4.5, sd * 3.5, -3.5],
        [-6.0, sd * 13.0 + sw * 0.4, 5.5],
        [-6.2, sd * 16.2 + sw * 0.8, 16.5],
        [-5.8, sd * 11.8 + sw, 23.8],
        [-5.5, sd * 18.2 + sw * 1.1, 26.8]
      ], u => 2.1 - u * 0.3, lace, (u) => u > 0.84 ? dark : (Math.floor(u * 12) % 2 === 0 ? ruf : lace));
    }

    // Slender dark standing legs & toes
    for (const sd of [-1, 1]) {
      S.seg([0.5, sd * 3.5, -10.0], [0.5, sd * 3.5, -19.5], 1.0, 0.85, brn);
      S.ell(2.6, sd * 3.5, -20.0, 2.8, 1.8, 0.8, brn);
    }

    // Warm brown lyrebird body standing proud in front of its lyre fan
    S.ell(0.5, 0, -4.5, 7.6, 8.2, 8.6, brn, (lx, ly, lz, nx) => nx > 0.25 ? cream : brn);
    for (const sd of [-1, 1]) S.ell(-0.5, sd * 7.8, -5.0, 4.6, 2.0, 5.8, brn);

    // Graceful neck & alert head + slender dark bill
    const hx = 2.0, hz = 8.0;
    S.tube([[1.2, 0, 1.5], [hx, 0, hz - 2.0]], u => 3.8 - u * 0.6, brn, (u, nx, ny, nz, wx, wy, wz, wnx) => wnx > 0.25 ? cream : brn);
    S.ell(hx, 0, hz, 4.8, 4.6, 4.2, brn);
    S.seg([hx + 4.0, 0, hz - 0.3], [hx + 9.2, 0, hz - 1.4], 1.3, 0.4, dark);
    for (const sd of [-1, 1]) S.ell(hx + 2.8, sd * 3.6, hz + 0.8, 1.15, 0.7, 1.2, dark);
    S.glint(hx + 3.5, 4.0, hz + 1.4, "#ffffff");
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return lyrebird_iso;
},
function(){
const kakapo_iso = (() => {
  // カカポ 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#181818"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 39.13, OY = 40.9, K = 1.22;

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


  const moss = ramp5("#30421a", "#4e6c26", "#769834", "#a4c24e", "#cee080");
  const barD = ramp5("#1c2610", "#263616", "#30421a", "#425822", "#4e6c26");
  const face = ramp5("#8fa058", "#b2c272", "#cee080", "#e2eaac", "#f2f4cc");
  const beak = ramp5("#968a6e", "#baae8e", "#d4c8a6", "#e8deba", "#f6eed4");
  const foot = ramp5("#5e5852", "#767068", "#8e867e", "#a8a098", "#c2bab2");
  const dark = flat("#181818");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const bounce = Math.sin(ph * 2) * 2.2;
    const flap = Math.sin(ph * 2) * 0.42;
    S.xf(Rz(-0.22), [0, 0, 0], [0, 0, bounce]);

    // Sturdy gray parrot feet
    for (const sd of [-1, 1]) {
      const g = S.newG();
      S.seg([0.5, sd * 5.0, -7.5], [1.0, sd * 5.0, -14.2 - bounce], 1.8, 1.5, foot, null, 3, g);
      S.ell(3.2, sd * 5.0, -14.8 - bounce, 4.2, 2.5, 1.3, foot, null, g);
    }

    // Thick barred mossy tail resting back-left
    S.tube([[-9, 0, -4.5], [-19, 0, -10.8]], u => 4.2 - u * 1.4, moss, (u) => Math.floor(u * 6) % 2 === 0 ? barD : moss);

    // Very plump pear-shaped moss-green fluffy body with dark mottled bars!
    S.ell(0, 0, 0, 12.6, 11.4, 12.0, moss, (lx, ly, lz, nx, ny, nz) => {
      if (nx > 0.25 && nz > -0.6 && nz < 0.35) return face;
      if (Math.floor((lz + 20) / 3.4) % 2 === 0 && (Math.floor(lx + 20) + Math.floor(lz + 20)) % 5 < 2) return barD;
      return moss;
    });

    // Cute stubby flightless flapping wings!
    for (const sd of [-1, 1]) {
      S.xf(mul(Rz(-0.22), Rx(sd * (0.2 + flap))), [-2, sd * 10.6, 3.5], [0, 0, bounce], Rz(-0.22));
      S.ell(-2.5, sd * 12.2, 0.2, 7.2, 2.4, 4.8, moss, (lx) => Math.floor(lx + 15) % 4 === 0 ? barD : moss);
      S.xf(Rz(-0.22), [0, 0, 0], [0, 0, bounce]);
    }

    // Round owl-like plush head with pale facial disc + big curved pale horn beak!
    const hx = 6.2, hz = 13.8;
    S.ell(hx, 0, hz, 8.8, 8.2, 8.0, moss, (lx, ly, lz, nx, ny, nz) =>
      nx > 0.22 && nz > -0.45 && nz < 0.55 ? face : moss);
    S.tube([[hx + 7.2, 0, hz - 0.5], [hx + 12.8, 0, hz - 2.0], [hx + 13.8, 0, hz - 5.2]],
      u => u < 0.55 ? 3.4 : 3.2 - (u - 0.55) * 4.2, beak);
    for (const sd of [-1, 1]) {
      S.ell(hx + 5.2, sd * 5.6, hz + 1.2, 1.5, 0.85, 1.5, dark);
      S.box(hx + 5.0, sd * 5.4, hz + 3.0, 1.8, 0.9, 0.55, barD);
    }
    S.glint(hx + 5.2, 6.45, hz + 1.9, "#ffffff");
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return kakapo_iso;
},
function(){
const bird_of_paradise_iso = (() => {
  // ゴクラクチョウ 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#14121c"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 47.16, OY = 43.33, K = 1.02;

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


  const em = ramp5("#104434", "#1a7656", "#28986c", "#34b27a", "#76e8a8");
  const blk = ramp5("#14121c", "#1e1a24", "#2a222c", "#3a303e", "#4c4052");
  const gold = ramp5("#9e6814", "#c2801a", "#f2b82a", "#ffd042", "#ffe25c");
  const wht = ramp5("#b2c0d0", "#cedae6", "#e4ecf4", "#f0f4f8", "#f8f8fa");
  const bill = ramp5("#7a9ab0", "#98b8cc", "#badae8", "#d6eaf4", "#edf6fa");
  const dark = flat("#14121c");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const bl = Math.sin(ph) * 4.2;
    const dance = Math.sin(ph * 2) * 2.0;
    S.xf(Rz(-0.22), [0, 0, 0], [0, 0, dance]);

    // Two long graceful curved black wire tail-streamers!
    for (const yo of [-1.8, 1.8]) {
      S.tube([
        [-2, yo, -2.5],
        [-14, yo * 2.2, -11.5 - bl * 0.4],
        [-25, yo * 3.0, -5.5 - bl * 0.6],
        [-21, yo * 2.0, 5.5]
      ], () => 0.72, blk);
    }

    // Overflowing fountain cascade of GOLDEN-YELLOW & PURE WHITE silky flank plumes!
    for (let k = 0; k < 12; k++) {
      const u = k / 11;
      const spreadZ = 14.5 - u * 26.0;
      const spreadY = (u - 0.5) * 9.0;
      const wave = Math.sin(ph - u * 3.2) * 2.8;
      const isW = u > 0.65 || k % 4 === 0;
      const m = isW ? wht : gold;
      S.tube([
        [-1, spreadY * 0.25, 1.5],
        [-12, spreadY * 0.65 + wave * 0.5, spreadZ * 0.6 + 3.2 + bl * 0.35],
        [-25 - Math.sin(u * Math.PI) * 5.0, spreadY + wave, spreadZ * 0.85 - 2.5 + bl * 0.6]
      ], r => r < 0.7 ? 1.8 : 0.85, m);
    }

    // Velvety black & emerald body + golden flank tuft rim
    S.ell(2.5, 0, -0.5, 9.2, 6.2, 6.6, blk, (lx, ly, lz, nx, ny, nz) => nz > 0.25 ? em : blk);
    S.ell(-2.2, 0, 1.0, 4.4, 5.2, 5.0, gold);

    // Dainty perched legs
    for (const sd of [-1, 1]) {
      S.seg([2.0, sd * 3.0, -6.0], [1.5, sd * 3.0, -14.2], 0.95, 0.85, blk);
      S.ell(3.2, sd * 3.0, -14.6, 2.2, 1.3, 0.7, blk);
    }

    // Sleek iridescent emerald-green arched neck & royal golden-capped head!
    const hx = 11.8, hz = 12.2;
    S.tube([[6.8, 0, 3.2], [9.8, 0, 7.8], [hx, 0, hz - 2.0]], u => 4.0 - u * 0.8, em);
    S.ell(hx + 0.8, 0, hz, 4.8, 4.0, 4.0, em, (lx, ly, lz, nx, ny, nz) => nz > 0.45 ? gold : em);
    S.seg([hx + 4.4, 0, hz - 0.2], [hx + 10.6, 0, hz - 1.8], 1.4, 0.45, bill);
    for (const sd of [-1, 1]) S.ell(hx + 2.5, sd * 3.4, hz + 0.8, 1.0, 0.5, 1.0, dark);
    S.glint(hx + 2.4, 3.9, hz + 1.3, "#f8f8fa");
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return bird_of_paradise_iso;
},
function(){
const hornbill_iso = (() => {
  // サイチョウ 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#121018"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 40, OY = 43, K = 0.92;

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


  const blk = ramp5("#16141e", "#20222c", "#3a3e4e", "#4c5264", "#5e6478");
  const wht = ramp5("#b4bac6", "#d6dae2", "#eaedf4", "#f4f6fa", "#fcfcff");
  const yel = ramp5("#8c5e10", "#ba8018", "#f4c22a", "#fcdc48", "#ffe862");
  const red = ramp5("#701612", "#a4221c", "#e03a26", "#f45c38", "#ff7648");
  const dark = flat("#121018");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const open = Math.max(0, Math.sin(ph)) * 0.28;
    const tw = Math.sin(ph) * 2.2;
    S.xf(Rz(-0.24), [0, 0, 0], [0, 0, 0]);

    // Long stark white tail with signature bold black central band!
    S.tube([[-11, 0, -4.5], [-19, tw * 0.5, -13.5], [-24, tw, -21.0]], u => 4.2 - u * 0.6, wht,
      (u) => (u > 0.36 && u < 0.66) ? blk : wht);

    // Gripping perched toes
    for (const sd of [-1, 1]) {
      S.seg([-5, sd * 3.8, -8.5], [-4, sd * 3.8, -14.8], 1.7, 1.3, blk);
      S.ell(-2.0, sd * 3.8, -15.4, 2.8, 1.9, 1.0, blk);
    }

    // Glossy jet-black plump body & folded wings with crisp white wing bar!
    S.ell(-5.0, 0, 0.5, 10.6, 8.6, 9.8, blk);
    for (const sd of [-1, 1]) {
      S.ell(-7.2, sd * 8.2, 0.5, 8.2, 2.0, 5.8, blk, (lx, ly, lz) => lz < -3.2 ? wht : blk);
    }

    // Crisp stark WHITE fluffy neck collar
    S.tube([[-3.2, 0, 7.2], [-0.5, 0, 14.5]], u => 6.0 - u * 0.8, wht);

    // Black face mask hood + piercing eye
    const hx = 1.5, hz = 15.8;
    S.ell(hx, 0, hz, 5.6, 5.0, 5.0, blk);
    for (const sd of [-1, 1]) {
      S.ell(hx + 2.2, sd * 4.4, hz + 1.0, 1.35, 0.6, 1.35, red);
      S.ell(hx + 2.6, sd * 4.7, hz + 1.0, 0.7, 0.35, 0.85, dark);
    }
    S.glint(hx + 2.3, 5.05, hz + 1.5, "#fcfcff");

    // MASSIVE ICONIC CURVED YELLOW & RED HELMETED CASQUE BEAK!
    // Hinged lower mandible
    S.xf(mul(Rz(-0.24), Ry(open)), [hx + 3.0, 0, hz - 1.5], [0, 0, 0], Rz(-0.24));
    S.tube([[hx + 3.0, 0, hz - 1.8], [hx + 14.5, 0, hz - 4.0], [hx + 24.5, 0, hz - 3.6]],
      u => 3.0 * (1 - u * 0.68) + 0.4, yel, (u) => u < 0.14 ? dark : yel);
    S.xf(Rz(-0.24), [0, 0, 0], [0, 0, 0]);

    // Huge sweeping upper mandible
    S.tube([[hx + 3.0, 0, hz + 0.8], [hx + 14.5, 0, hz + 2.2], [hx + 22.8, 0, hz + 0.2], [hx + 27.2, 0, hz - 3.8]],
      u => 3.8 * (1 - u * 0.62) + 0.4, yel, (u) => u < 0.12 ? dark : (u > 0.72 ? red : yel));

    // Huge sculpted VIVID RED & YELLOW curved helmet casque sitting atop upper bill!
    S.tube([[hx + 1.5, 0, hz + 4.4], [hx + 9.2, 0, hz + 8.0], [hx + 16.5, 0, hz + 6.4]],
      u => 3.2 - u * 0.7, yel, (u) => u > 0.52 ? red : yel);
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return hornbill_iso;
},
function(){
const hercules_beetle_iso = (() => {
  // ヘラクレスオオカブト 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#100e16"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 41.94, OY = 37.39, K = 0.8;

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


  const blk = ramp5("#16161e", "#20222a", "#3c404e", "#60667a", "#747a8e");
  const gold = ramp5("#6e5012", "#926c1c", "#c2982a", "#e8c03a", "#fce268");
  const dark = flat("#100e16");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const clamp = (0.5 - 0.5 * Math.cos(ph)) * 0.14;
    const brace = Math.sin(ph) * 0.65;
    S.xf(Rz(-0.22), [0, 0, 0], [0, 0, brace]);

    // 3 pairs of rugged spiky glossy-black beetle legs bracing firmly!
    for (const sd of [-1, 1]) {
      const legs = [
        [[-16, sd * 6.5, -2], [-22, sd * 12.2, -5.5], [-26, sd * 14.8, -11.5 - brace]],
        [[-6, sd * 8.2, -2], [-8, sd * 14.2, -5.5], [-9, sd * 16.5, -11.8 - brace]],
        [[4, sd * 6.8, -2], [9, sd * 13.0, -5.5], [13, sd * 15.6, -11.5 - brace]]
      ];
      for (const pts of legs) {
        S.tube(pts, u => 1.65 - u * 0.5, blk);
      }
    }

    // Iconic HUGE glossy golden-yellow spotted elytra (wing covers)!
    S.ell(-11, 0, 1.0, 13.8, 9.6, 8.6, gold, (lx, ly, lz, nx, ny, nz) => {
      if (Math.abs(ly) < 0.45 && nz > 0) return dark;
      if (nz > -0.2) {
        for (const [sx, sy, sz] of [[-18, 4, 5], [-13, 6.5, 4], [-7, 4.5, 5], [-14, -4, 5.5], [-6, -5.5, 4.5], [-20, -2.5, 3.5], [-10, 8, -0.5], [-15, 7.2, 0.5], [-3, 6.5, 1]]) {
          if (Math.hypot(lx - sx, ly - sy, lz - sz) < 1.85) return dark;
        }
      }
      return gold;
    });

    // Shiny jet-black armored dome pronotum (thorax)
    S.ell(4.5, 0, 1.2, 7.6, 8.0, 7.6, blk);

    // Gigantic upper THORACIC HORN sweeping way out right (with inner tooth nub)
    S.xf(mul(Rz(-0.22), Ry(clamp * 0.8)), [7, 0, 5.5], [0, 0, brace], Rz(-0.22));
    S.tube([[6.5, 0, 6.2], [20.5, 0, 11.2], [33.5, 0, 6.0]], u => 2.7 * (1 - u * 0.72) + 0.5, blk);
    S.ell(21.5, 0, 8.2, 1.5, 1.0, 1.5, blk);

    // Gigantic curved lower CEPHALIC HORN rising upward to clamp!
    S.xf(mul(Rz(-0.22), Ry(-clamp * 1.4)), [10, 0, -1.5], [0, 0, brace], Rz(-0.22));
    S.tube([[9.8, 0, -1.2], [21.0, 0, -1.2], [29.8, 0, 3.8]], u => 2.2 * (1 - u * 0.68) + 0.45, blk);
    S.ell(19.5, 0, 1.0, 1.2, 0.8, 1.2, blk);

    S.xf(Rz(-0.22), [0, 0, 0], [0, 0, brace]);
    S.glint(3.2, 4.2, 7.4, "#e2e8f4");
    S.glint(-12.5, 3.5, 8.8, "#e2e8f4");
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return hercules_beetle_iso;
},
function(){
const morpho_butterfly_iso = (() => {
  // モルフォチョウ 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#10101a"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 37.4, OY = 43.14, K = 0.94;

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


  const frm = ramp5("#10101a", "#1c1e2c", "#282b3c", "#34384e", "#444862");
  const c1 = flat("#103098"), c2 = flat("#1a62e0"), c3 = flat("#36a2ff"), c4 = flat("#7adeff"), wht = flat("#e0f8ff");
  const bodyM = ramp5("#181622", "#262332", "#302c3a", "#464256", "#5c566e");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const flap = 0.08 + 0.34 * (0.5 - 0.5 * Math.cos(ph));
    const sheen = Math.sin(ph) * 0.5 + 0.5;
    const lift = -Math.sin(ph) * 2.0;
    const yaw = Rz(0.18);
    S.xf(yaw, [0, 0, 0], [0, 0, lift]);

    // Slender velvet thorax & abdomen + delicate clubbed antennae
    S.tube([[-10, 0, 0], [0, 0, 0.6], [8, 0, 0.8]], u => u < 0.4 ? 1.4 : (u < 0.8 ? 2.2 : 1.8), bodyM);
    for (const sd of [-1, 1]) {
      S.seg([8, sd * 1.0, 1.2], [15.5, sd * 5.2, 3.6], 0.48, 0.35, frm);
      S.ell(15.8, sd * 5.4, 3.8, 0.9, 0.9, 0.9, wht);
    }

    // 4 broad scalloped butterfly wings open wide in 2:1 iso view!
    for (const sd of [-1, 1]) {
      const ang = sd * flap;
      S.xf(mul(yaw, Rx(ang)), [0, sd * 1.6, 0.4], [0, 0, lift], yaw);
      const fw = [[2, sd * 2], [17, sd * 17], [9, sd * 26], [-4, sd * 22], [-5, sd * 3]];
      const hw = [[-3, sd * 2], [-4, sd * 20], [-13, sd * 19], [-20, sd * 10], [-14, sd * 2]];
      const wingPat = (lx, ly) => {
        const ay = Math.abs(ly);
        const edge = ay > 21.0 || lx > 13.5 || lx < -17.5 || (lx > 4 && ay > 18.0 && (lx - 4) * 0.8 + (ay - 18) > 8.5);
        if (edge) {
          if (ay > 22.0 && Math.abs(Math.round(lx)) % 5 === 0) return wht;
          return frm;
        }
        const u = ay / 24.5;
        const sh = Math.exp(-Math.pow((u - (0.35 + sheen * 0.32)) * 3.8, 2));
        if (sh > 0.86 && sd < 0) return c4;
        if (sh > 0.62) return c3;
        if (sh > 0.30) return c2;
        return u < 0.2 || u > 0.72 ? c1 : c2;
      };
      S.vpr(-0.4, 0.4, sd > 0 ? fw : [...fw].reverse(), c2, wingPat);
      S.vpr(-0.4, 0.4, sd > 0 ? hw : [...hw].reverse(), c2, wingPat);
      S.xf(yaw, [0, 0, 0], [0, 0, lift]);
    }
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return morpho_butterfly_iso;
},
function(){
const luna_moth_iso = (() => {
  // オオミズアオ 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#1c221e"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 42.27, OY = 45.89, K = 0.77;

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


  const jade = ramp5("#528660", "#7aba84", "#a4e09e", "#cef6c0", "#e6ffe0");
  const wht = ramp5("#b8c8b6", "#d2e4ce", "#e4f4de", "#effae8", "#f4ffe8");
  const plum = ramp5("#5e2444", "#7a3258", "#923e6c", "#b45688", "#d472a4");
  const gold = flat("#f8d648"), ant = ramp5("#9e7838", "#c29852", "#e0b870", "#f2d294", "#ffeaac"), dark = flat("#1c221e");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const flap = 0.05 + 0.32 * (0.5 - 0.5 * Math.cos(ph));
    const ts = Math.sin(ph - 0.8) * 3.2;
    const lift = -Math.sin(ph) * 1.8;
    const baseM = Rz(0.28);
    S.xf(baseM, [0, 0, 0], [0, 0, lift]);

    // Plump fluffy snow-white silk moth body & feathery golden antennae!
    S.ell(0, 0, 0.5, 11.2, 3.8, 3.8, wht);
    for (const sd of [-1, 1]) {
      S.seg([9.5, sd * 1.4, 1.8], [16.5, sd * 6.8, 4.2], 0.85, 0.45, ant);
      S.ell(10.0, sd * 2.6, 1.8, 0.9, 0.9, 0.9, dark);
    }

    // Swept jade-green wings with plum leading margin, eyespots & long graceful swaying tails!
    for (const sd of [-1, 1]) {
      S.xf(mul(baseM, Rx(sd * flap)), [0, sd * 2.8, 0.6], [0, 0, lift], baseM);
      const fw = [[6, sd * 2.5], [14, sd * 25], [2, sd * 23], [-4, sd * 12], [-3, sd * 2.5]];
      const hw = [[-2, sd * 2.5], [-4, sd * 17], [-14, sd * 15], [-17, sd * 4.5], [-10, sd * 2.5]];
      const wp = (lx, ly) => {
        const ay = Math.abs(ly);
        if (lx > 9.5 && ay > 4) return plum;
        const d1 = Math.hypot(lx - 4.5, ay - 12.0);
        const d2 = Math.hypot(lx + 9.0, ay - 8.5);
        const d = Math.min(d1, d2);
        if (d < 3.1) return d > 2.0 ? plum : (d < 1.0 ? wht : gold);
        return jade;
      };
      S.vpr(-0.4, 0.4, sd > 0 ? fw : [...fw].reverse(), jade, wp);
      S.vpr(-0.4, 0.4, sd > 0 ? hw : [...hw].reverse(), jade, wp);
      // Iconic long twisted trailing TAILS sweeping distinctly back!
      S.tube([
        [-13, sd * 7.2, 0.2],
        [-23, sd * 10.2 + ts * 0.4, -0.4],
        [-34, sd * 13.5 + ts, -1.0]
      ], u => 2.1 - u * 0.7, jade);
      S.xf(baseM, [0, 0, 0], [0, 0, lift]);
    }
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return luna_moth_iso;
},
function(){
const jewel_beetle_iso = (() => {
  // タマムシ 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#101218"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 39.96, OY = 35.38, K = 0.88;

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


  const em = ramp5("#0e4836", "#168658", "#24c676", "#62f698", "#ceffe0");
  const cr = ramp5("#7a122a", "#a61a36", "#cc223e", "#ff6270", "#ffb4bc");
  const gold = flat("#baa430"), shineF = flat("#ceffe0"), dark = flat("#101218");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const shineX = 18 - (t / N) * 40;
    const aw = Math.sin(ph * 2) * 1.6;
    S.xf(Rz(-0.18), [0, 0, 0], [0, 0, 0]);

    // 6 sleek splayed metallic emerald legs
    for (const sd of [-1, 1]) {
      const legs = [
        [[11, sd * 5.2, -1], [16, sd * 10.5, -2.5], [21, sd * 14.2, -5.5]],
        [[1, sd * 6.5, -1], [-2, sd * 12.8, -2.5], [-6, sd * 16.5, -5.5]],
        [[-9, sd * 5.8, -1], [-15, sd * 11.8, -2.5], [-21, sd * 15.2, -5.5]]
      ];
      for (const pts of legs) S.tube(pts, u => 1.25 - u * 0.35, em);
    }
    // Short swaying antennae
    for (const sd of [-1, 1]) {
      S.seg([18.5, sd * 2.5, 0.2], [26.5, sd * 6.8 + aw * sd, -0.8], 0.55, 0.35, gold);
    }

    // Streamlined torpedo Tamamushi body: dazzling metallic emerald + twin crimson dorsal bands + sliding glint!
    S.ell(-2, 0, 0.5, 20.5, 8.6, 5.2, em, (lx, ly, lz, nx, ny, nz) => {
      const s = Math.exp(-Math.pow((lx - shineX) / 5.2, 2));
      if (Math.abs(ly) < 0.45 && lx < 9) return em;
      if (lx < 12 && Math.abs(ly) > 2.2 && Math.abs(ly) < 5.2) return s > 0.68 ? shineF : cr;
      if (Math.abs(ly) > 7.4) return gold;
      if (s > 0.72 && nz > 0.3) return shineF;
      return em;
    });
    // Head + glossy dark eyes
    S.ell(16.5, 0, 0.2, 4.2, 4.6, 3.6, em);
    for (const sd of [-1, 1]) S.ell(18.0, sd * 3.8, 0.8, 1.0, 0.7, 0.9, dark);
    S.glint(17.8, 4.3, 1.5, "#ceffe0");
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return jewel_beetle_iso;
},
function(){
const leaf_insect_iso = (() => {
  // コノハムシ 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#1a1c16"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 40, OY = 38.5, K = 0.94;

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


  const leaf = ramp5("#305c22", "#4c8a2e", "#74b83e", "#a4de5c", "#cef286");
  const vein = flat("#4c8a2e"), midVein = flat("#305c22"), spot = ramp5("#4c2e1c", "#76482a", "#925a32", "#a86a38", "#c88652"), dark = flat("#1a1c16");

  function leafLeg(S, a, b, c, r) {
    const g = S.newG();
    S.ell((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, -0.5, r, r * 0.78, 1.2, leaf, null, g);
    S.ell((b[0] + c[0]) * 0.5, (b[1] + c[1]) * 0.5, -1.5, r * 0.8, r * 0.62, 1.0, leaf, null, g);
    S.seg(b, c, 0.8, 0.45, leaf, null, 3, g);
  }

  function build(t, S) {
    const ph = (t / N) * TAU;
    const sw = Math.sin(ph) * 2.8;
    const swA = Math.sin(ph) * 0.08;
    S.xf(mul(Rz(-0.18 + swA), Rx(swA * 0.6)), [0, sw * 0.4, 0], [0, 0, 0]);

    // 6 wide leaf-camouflaged scalloped lobed legs!
    for (const sd of [-1, 1]) {
      leafLeg(S, [10, sd * 3, 0], [16, sd * 10, -0.5], [22, sd * 12, -2.5], 4.2);
      leafLeg(S, [0, sd * 11, 0], [-4, sd * 17, -0.5], [-11, sd * 18, -2.5], 3.8);
      leafLeg(S, [-11, sd * 9, 0], [-17, sd * 14, -0.5], [-21, sd * 11, -2.5], 3.4);
    }

    // Broad flat diamond-oval LEAF abdomen with pale midrib, diagonal veins & brown edge spots!
    const pts = [];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU;
      const sc = 1.0 + 0.05 * Math.sin(a * 7);
      pts.push([-3 + Math.cos(a) * 18.5 * sc, Math.sin(a) * 14.5 * sc]);
    }
    S.vpr(-1.2, 1.4, pts, leaf, (lx, ly) => {
      if ((Math.hypot(lx + 8, ly - 11.5) < 2.4) || (Math.hypot(lx - 4, ly + 11.8) < 2.3) || (Math.hypot(lx + 18, ly) < 2.1)) return spot;
      if (Math.abs(ly) < 0.75) return midVein;
      if (Math.abs(((lx + 24 + Math.abs(ly) * 1.25) % 6.0) - 3.0) < 0.55) return vein;
      return leaf;
    });

    // Narrow leaf-twig thorax & tiny head facing right
    S.seg([12, 0, 0.2], [22, 0, 0.4], 3.0, 2.2, leaf);
    for (const sd of [-1, 1]) {
      S.ell(21.2, sd * 1.8, 1.4, 0.75, 0.55, 0.75, dark);
      S.seg([22.5, sd * 1.4, 0.8], [26.5, sd * 3.8, 1.4], 0.45, 0.25, vein);
    }
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return leaf_insect_iso;
},
function(){
const dung_beetle_iso = (() => {
  // フンコロガシ 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#121018"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 42.64, OY = 37.86, K = 0.97;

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


  const btl = ramp5("#16161e", "#20222c", "#383e4e", "#525e78", "#66728e");
  const dung = ramp5("#442a1a", "#6c4428", "#946238", "#ba844e", "#d6a86c");
  const spk = flat("#d6a86c"), dDark = flat("#442a1a");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const pushBob = Math.sin(ph * 2) * 1.0;
    const kick = Math.sin(ph * 2) * 2.4;
    const walk = Math.sin(ph * 2) * 2.4;
    S.xf(Rz(-0.22), [0, 0, 0], [0, 0, 0]);

    // BIG ROUND ROLLING BROWN SPHERE genuinely rotating in 3D via Ry(ph)!
    S.xf(mul(Rz(-0.22), Ry(ph)), [10, 0, 0.5], [0, 0, 0], Rz(-0.22));
    S.ell(10, 0, 0.5, 14.5, 14.5, 14.5, dung, (lx, ly, lz) => {
      const rx = lx - 10, ry = ly, rz = lz - 0.5;
      const bump = Math.sin(rx * 0.55) * Math.cos(ry * 0.55) * Math.sin(rz * 0.55);
      if (Math.hypot(rx - 5, ry + 5, rz - 11) < 2.2 || Math.hypot(rx + 6, ry - 6, rz + 8) < 2.3 || Math.hypot(rx - 1, ry + 11, rz - 4) < 2.1) return spk;
      if (bump > 0.35) return spk;
      if (bump < -0.35) return dDark;
      return dung;
    });

    // Glossy black-metallic scarab beetle braced against ball pushing backward with hind legs!
    S.xf(Rz(-0.22), [0, 0, 0], [0, 0, pushBob]);
    for (const sd of [-1, 1]) {
      // Front walking legs reaching ground
      S.seg([-19, sd * 4.5, -6.5], [-23 + walk * sd, sd * 6.5, -13.5 - pushBob], 1.65, 1.0, btl);
      S.seg([-14, sd * 5.2, -5.0], [-16 - walk * sd, sd * 7.2, -13.5 - pushBob], 1.65, 1.0, btl);
      // Raised hind legs braced & pumping against rolling brown ball!
      S.seg([-9, sd * 4.8, 1.2], [-2.5, sd * 5.6, 5.2 + kick * 0.5 * sd], 1.85, 1.15, btl);
    }

    // Compact rounded beetle abdomen, thorax & flat shovel head shield
    S.tube([[-18, 0, -5.0], [-12.5, 0, -1.2], [-7.5, 0, 2.0]], u => u < 0.55 ? 6.4 + u * 2 : 7.4 - (u - 0.55) * 4, btl);
    S.ell(-21.5, 0, -7.8, 4.2, 4.6, 2.8, btl);
    S.glint(-15.5, 3.2, 2.2, "#cedef8");
    S.glint(-14.5, 2.8, 3.0, "#cedef8");
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return dung_beetle_iso;
}
]);
