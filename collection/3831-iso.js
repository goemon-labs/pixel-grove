window.pixelBatch("3831-iso",[
function(){
const aye_aye_iso = (() => {
  // アイアイ 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#120e16"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 47.11, OY = 47.03, K = 1.07;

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


  const fur = ramp5("#282022", "#423634", "#62504a", "#7e6860", "#907a70");
  const pale = ramp5("#7e6c64", "#a49086", "#c2aea2", "#dccac0", "#eee2da");
  const pink = flat("#9c706c"), amber = flat("#ffce44"), amberD = flat("#e0942a"), dark = flat("#120e16");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const tap = Math.sin(ph * 3) * 3.0;
    const earW = Math.sin(ph) * 1.4;
    const tailSw = Math.sin(ph) * 2.0;
    S.xf(Rz(-0.22), [0, 0, 0], [0, 0, 0]);

    // Huge fluffy arching bushy tail behind
    S.tube([
      [-8, 0, -4.5],
      [-17, 1.0, -0.5],
      [-22, 1.5 + tailSw * 0.6, 9.5],
      [-18, 2.0 + tailSw, 19.5]
    ], u => 4.4 + Math.sin(u * Math.PI * 0.85) * 2.6, fur);

    // Leaning shaggy body & grounded legs
    S.tube([[-7, 0, -3.5], [0, 0, 1.5], [6.5, 0, 7.2]], u => 7.6 - u * 1.6, fur);
    for (const sd of [-1, 1]) {
      const g = S.newG();
      S.seg([-4.5, sd * 4.5, -4.5], [-0.5, sd * 4.8, -13.0], 3.1, 2.0, fur, null, 3, g);
      S.ell(2.0, sd * 4.8, -13.8, 3.8, 2.3, 1.6, fur, null, g);
    }

    // Round shaggy head + huge bat-like round dark ears!
    const hx = 8.5, hz = 12.2;
    S.ell(hx, 0, hz, 6.8, 6.6, 6.4, fur, (lx, ly, lz, nx) => nx > 0.35 ? pale : fur);
    for (const sd of [-1, 1]) {
      const g = S.newG();
      S.ell(hx - 2.6, sd * 6.8, hz + 6.8 + earW * sd * 0.4, 2.2, 4.4, 5.8, fur, null, g);
      S.ell(hx - 1.2, sd * 6.8, hz + 6.6 + earW * sd * 0.4, 1.3, 2.7, 3.8, pink, null, g);
    }
    S.ell(hx + 5.2, 0, hz - 2.0, 3.4, 3.2, 2.4, pale);
    S.ell(hx + 8.0, 0, hz - 1.0, 1.2, 1.2, 0.9, pink);

    // Huge glowing amber aye-aye eyes!
    for (const sd of [-1, 1]) {
      S.ell(hx + 4.4, sd * 3.6, hz + 1.0, 1.8, 2.4, 2.5, dark);
      S.ell(hx + 5.2, sd * 3.6, hz + 1.0, 1.3, 1.9, 2.0, amberD);
      S.ell(hx + 5.6, sd * 3.6, hz + 1.3, 1.0, 1.3, 1.3, amber);
      S.ell(hx + 6.2, sd * 3.6, hz + 1.0, 0.65, 0.85, 0.85, dark);
    }
    S.glint(hx + 6.1, 4.2, hz + 2.2, "#fffcf0");
    S.glint(hx + 6.1, -3.0, hz + 2.2, "#fffcf0");

    // Forelimbs + ICONIC ultra-long skinny bony tapping middle finger!
    S.seg([4.5, 4.8, 4.0], [11.5, 5.4, -0.5], 2.4, 1.6, fur);
    S.seg([11.5, 5.4, -0.5], [14.2, 5.4, -2.0], 1.6, 1.2, pale);
    S.seg([14.2, 5.4, -2.0], [22.8, 5.6, -2.0 + tap], 0.85, 0.45, pale);
    if (tap > 1.8) S.glint(24.0, 5.6, -2.0 + tap, "#fffcf0");
    S.seg([4.5, -4.8, 4.0], [11.0, -5.0, -1.5], 2.2, 1.4, fur);
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return aye_aye_iso;
},
function(){
const tarsier_iso = (() => {
  // メガネザル 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#1a141a"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 40.16, OY = 44.28, K = 1.24;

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


  const fur = ramp5("#4c3e36", "#725e50", "#9a8270", "#c2aa94", "#dcc6ae");
  const cream = ramp5("#aa9680", "#c8b49c", "#e8d6c0", "#f4e6d2", "#fff6e8");
  const amber = ramp5("#7a4412", "#a8621c", "#ea9e26", "#ffd652", "#ffea88");
  const pink = flat("#ba8880"), dark = flat("#1a141a");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const br = Math.sin(ph) * 0.8;
    const earB = Math.sin(ph * 2) * 1.1;
    const blink = (t === 11 || t === 13) ? 0.42 : (t === 12 ? 0.14 : 1.0);
    // Front-facing ("正面向き")
    S.xf(Rz(0.785), [0, 0, 0], [0, 0, br]);

    // Long slender tail curling around back-right
    S.tube([[-6, -4, -11], [-14, -10, -11], [-18, -12, -4], [-15, -13, 3]], u => 1.1 - u * 0.25,
      (u) => u > 0.78 ? fur : pink);

    // Small crouching fluffy body + tucked knees + clinging padded fingers & toes
    S.ell(0, 0, -5.5, 9.2, 9.6, 8.8, fur, (lx, ly, lz, nx) => nx > 0.25 ? cream : fur);
    for (const sd of [-1, 1]) {
      S.ell(2.0, sd * 8.4, -8.8, 4.6, 3.8, 4.8, fur);
      for (const dy of [-1.8, 0, 1.8]) {
        S.seg([4.2, sd * 8.2 + dy, -12.6], [7.2, sd * 8.2 + dy, -13.2], 0.9, 0.7, cream);
      }
      S.ell(6.2, sd * 3.8, -5.8, 2.4, 2.4, 3.0, cream);
    }

    // Wide adorable fluffy head + huge bat-like ears twitching slightly!
    const hz = 10.5;
    S.ell(0.5, 0, hz, 11.4, 13.6, 11.2, fur);
    for (const sd of [-1, 1]) {
      const eb = sd < 0 ? earB : -earB * 0.7;
      S.ell(-2.2, sd * 13.2, hz + 6.5 + eb, 2.4, 5.8, 6.8, fur);
      S.ell(-0.6, sd * 13.2, hz + 6.2 + eb, 1.4, 4.0, 4.8, pink);
    }

    // GIGANTIC iconic amber ROUND TARSIER EYES dominating nearly the whole face!
    for (const sd of [-1, 1]) {
      const ey = sd * 5.8;
      if (blink < 0.25) {
        S.ell(9.2, ey, hz + 0.5, 2.8, 5.6, 5.2, fur);
        S.box(11.6, ey, hz - 0.2, 0.9, 4.6, 0.65, dark);
      } else {
        S.ell(8.6, ey, hz + 0.4, 2.8, 6.2, 6.2 * blink, dark);
        S.ell(9.8, ey, hz + 0.4, 2.4, 5.4, 5.4 * blink, amber);
        S.ell(11.2, ey, hz + 0.4, 1.5, 2.5, 2.5 * blink, dark);
        S.glint(12.2, ey + 1.4, hz + 2.2 * blink, "#ffffff");
        S.glint(12.1, ey + 2.2, hz + 1.6 * blink, "#ffffff");
      }
    }
    // Cute tiny pink nose & calm mouth
    S.ell(11.6, 0, hz - 4.2, 1.2, 1.4, 0.9, pink);
    S.box(11.4, 0, hz - 6.0, 0.7, 2.0, 0.45, dark);
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tarsier_iso;
},
function(){
const honey_badger_iso = (() => {
  // ラーテル 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#0e0e14"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 38.5, OY = 40, K = 0.94;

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


  const blk = ramp5("#14161e", "#1c1e26", "#303440", "#424858", "#4c5262");
  const wht = ramp5("#8d94a4", "#a8aeba", "#dadee6", "#eef1f6", "#fafcff");
  const claw = ramp5("#827c70", "#a8a294", "#c2bcae", "#dad4c8", "#ece8dc");
  const dark = flat("#0e0e14");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const w = Math.sin(ph);
    const hBob = Math.sin(ph * 2) * 1.6;
    S.xf(Rz(-0.24), [0, 0, 0], [0, 0, Math.abs(w) * 0.9]);

    // Short proud tufted tail
    S.tube([[-15, 0, 1.5], [-21, w * 1.2, 6.2], [-24, w * 1.8, 9.8]], u => 3.0 - u * 0.6, blk,
      (u, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => wnz > 0.15 ? wht : blk);

    // Heavy low-slung two-tone muscular body: crisp stark WHITE dorsal cape vs jet-BLACK belly!
    S.tube([[-14, 0, 1.0], [-2, 0, 1.5], [10, 0, 0.5], [16, 0, -0.5 + hBob * 0.4]],
      u => u < 0.25 ? 7.2 + u * 8 : u < 0.72 ? 9.2 : 8.8 - (u - 0.72) * 6,
      blk, (u, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => wnz > 0.22 ? wht : blk);

    // Sturdy swaggering marching legs + fierce long pale digging claws!
    const legs = [[-11, 6.4, w], [8, 6.4, -w], [-11, -6.4, -w], [8, -6.4, w]];
    for (const [lx, ly, sw] of legs) {
      const lift = Math.max(0, sw) * 2.6;
      const g = S.newG();
      S.seg([lx, ly, -3.5], [lx + sw * 3.8, ly, -12.0 + lift], 3.4, 2.8, blk, null, 3, g);
      S.ell(lx + sw * 3.8 + 1.8, ly, -12.6 + lift, 3.6, 2.6, 1.6, blk, null, g);
      for (const dy of [-1.2, 0, 1.2]) {
        S.seg([lx + sw * 3.8 + 4.4, ly + dy, -12.8 + lift], [lx + sw * 3.8 + 6.4, ly + dy, -13.2 + lift], 0.55, 0.2, claw, null, 2, g);
      }
    }

    // Low broad stubborn head with stark white forehead stripe & fierce black mask
    const hx = 19.0, hz = -0.2 + hBob;
    S.ell(hx, 0, hz, 7.6, 6.2, 5.8, blk, (lx, ly, lz, nx, ny, nz) => nz > 0.28 && nx < 0.65 ? wht : blk);
    S.ell(hx + 6.8, 0, hz - 1.2, 3.8, 3.2, 2.6, blk);
    S.ell(hx + 10.0, 0, hz - 0.6, 1.2, 1.4, 1.0, dark);
    for (const sd of [-1, 1]) {
      S.ell(hx - 2.8, sd * 5.2, hz + 3.2, 1.6, 1.3, 1.6, blk);
      S.ell(hx + 3.2, sd * 4.8, hz + 0.8, 1.0, 0.55, 0.95, dark);
    }
    S.glint(hx + 3.0, 5.3, hz + 1.3, "#ffffff");
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return honey_badger_iso;
},
function(){
const komodo_dragon_iso = (() => {
  // コモドドラゴン 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#161218"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 39.9, OY = 38.9, K = 0.72;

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


  const scl = ramp5("#342e2a", "#524a42", "#766c5e", "#9c9280", "#c2b8a2");
  const sclDk = ramp5("#24201c", "#342e2a", "#443c36", "#524a42", "#766c5e");
  const tongue = flat("#f8d02a"), tHi = flat("#ffee7e"), claw = flat("#e8e0ca"), dark = flat("#161218");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const walk = Math.sin(ph);
    const tw = Math.sin(ph - 0.9) * 3.8;
    const tg = Math.max(0, Math.sin(ph * 2 + 0.55)) * 7.8;
    S.xf(Rz(-0.26), [0, 0, 0], [0, 0, Math.sin(ph * 2) * 0.5]);

    // Heavy muscular tail swaying behind
    S.tube([[-12, 0, 0], [-22, tw * 0.45, -1.0], [-33, tw, -2.0]], u => 4.8 * (1 - u * 0.72) + 0.7, scl,
      (u, nx, ny, nz, wx, wy, wz) => (Math.floor(wx + 40) % 3 === 0 && Math.floor(wz + 10) % 3 === 0) ? sclDk : scl);

    // Heavy scaly Komodo torso & neck
    S.tube([[-11, 0, 0.2], [0, 0, 0.8], [10, 0, 1.0], [16, 0, 2.2]],
      u => u < 0.35 ? 5.6 + u * 3.6 : u < 0.72 ? 6.8 : 6.4 - (u - 0.72) * 5, scl,
      (u, nx, ny, nz, wx, wy, wz) => (Math.floor(wx + 30) % 3 === 0 && Math.floor(wz + 10) % 3 === 0) ? sclDk : scl);

    // 4 sprawling muscular clawed legs
    const legs = [[-8, 5.4, walk], [8, 5.4, -walk], [-8, -5.4, -walk], [8, -5.4, walk]];
    for (const [lx, ly, sw] of legs) {
      const sd = Math.sign(ly);
      const lift = Math.max(0, sw) * 1.8;
      const g = S.newG();
      S.seg([lx, ly * 0.85, -1.0], [lx + sw * 2.5, ly * 1.45, -4.0], 3.1, 2.2, scl, null, 3, g);
      S.seg([lx + sw * 2.5, ly * 1.45, -4.0], [lx + sw * 3.5, ly * 1.5, -8.5 + lift], 2.2, 1.7, scl, null, 3, g);
      S.ell(lx + sw * 3.5 + 1.8, ly * 1.5, -9.2 + lift, 3.0, 2.1, 1.2, scl, null, g);
      for (const dy of [-0.9, 0.9]) S.seg([lx + sw * 3.5 + 3.8, ly * 1.5 + sd * dy, -9.4 + lift], [lx + sw * 3.5 + 5.2, ly * 1.5 + sd * dy, -9.7 + lift], 0.42, 0.18, claw, null, 2, g);
    }

    // Broad flat rectangular Komodo head clearly distinct from thick neck
    const hx = 17.0, hz = 3.2;
    S.ell(hx + 1.2, 0, hz + 0.6, 5.8, 4.8, 4.2, scl);
    S.seg([hx + 4.2, 0, hz - 0.3], [hx + 11.4, 0, hz - 1.2], 3.5, 2.2, scl);
    for (const sd of [-1, 1]) {
      S.ell(hx + 3.6, sd * 4.0, hz + 1.2, 1.3, 0.7, 1.2, dark);
    }
    S.glint(hx + 3.4, 4.6, hz + 1.7, "#e8e0ca");

    // Flicking bright-YELLOW forked monitor-lizard tongue!
    const tgDraw = Math.max(2.6, tg);
    if (tg > 0.2 || t < 16) {
      const tx0 = hx + 11.6, tz0 = hz - 1.4;
      const wig = Math.sin(ph * 6) * 1.4;
      S.seg([tx0, 0, tz0], [tx0 + tgDraw, wig, tz0 - 0.8], 0.7, 0.55, tongue);
      S.seg([tx0 + tgDraw, wig, tz0 - 0.8], [tx0 + tgDraw + 3.2, wig + 2.4, tz0 - 1.2], 0.52, 0.25, tHi);
      S.seg([tx0 + tgDraw, wig, tz0 - 0.8], [tx0 + tgDraw + 3.2, wig - 2.4, tz0 - 1.2], 0.52, 0.25, tHi);
    }
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return komodo_dragon_iso;
},
function(){
const frilled_lizard_iso = (() => {
  // エリマキトカゲ 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#1c1018"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 40.19, OY = 39.69, K = 1.24;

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


  const brn = ramp5("#622c1c", "#924428", "#bc6038", "#e08652", "#f4b078");
  const cream = ramp5("#bfa078", "#dec096", "#ecd0a6", "#f4c692", "#ffe8c6");
  const frillO = ramp5("#9c241c", "#d64820", "#f88a2c", "#ffb23e", "#ffce4e");
  const frillR = ramp5("#6a1612", "#9c241c", "#c63222", "#d64820", "#f06828");
  const mouth = flat("#b0303e"), dark = flat("#1c1018");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const flare = 1.0 + Math.sin(ph) * 0.14;
    const open = Math.max(0, Math.sin(ph - 0.3));
    // Front-slightly-right ("正面やや右向き")
    S.xf(Rz(0.52), [0, 0, 0], [0, 0, 0]);

    // Whip tail curving behind left
    S.tube([[-5, -4, -10], [-14, -10, -12], [-22, -12, -5], [-24, -10, 2]], u => 2.4 - u * 1.4, brn);

    // Tall upright hind legs & outstretched threatening front arms
    for (const sd of [-1, 1]) {
      const g = S.newG();
      S.seg([0, sd * 4.2, -7.5], [1.5, sd * 8.2, -14.0], 2.1, 1.5, brn, null, 3, g);
      S.seg([1.5, sd * 8.2, -14.0], [4.5, sd * 8.2, -18.5], 1.6, 1.2, brn, null, 3, g);
      S.ell(6.2, sd * 8.2, -19.2, 2.5, 1.9, 1.0, cream, null, g);
      // Outstretched arms
      const g2 = S.newG();
      S.seg([1.5, sd * 5.2, -1.5], [3.5, sd * 11.2, -4.5], 1.5, 1.1, brn, null, 3, g2);
      S.seg([3.5, sd * 11.2, -4.5], [5.8, sd * 13.8, -6.2], 1.1, 0.8, cream, null, 3, g2);
    }

    // Slender upright lizard torso
    S.ell(0, 0, -4.0, 5.8, 6.2, 9.2, brn, (lx, ly, lz, nx) => nx > 0.25 ? cream : brn);

    // HUGE iconic scalloped orange & crimson-spotted NECK FRILL flaring open!
    const r = 17.5 * flare;
    const pts = [];
    const n = 16;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      const sc = 1.0 + 0.08 * Math.cos(a * 8);
      pts.push([Math.cos(a) * r * sc, 9.2 + Math.sin(a) * r * 0.9 * sc]);
    }
    S.spr(-1.4, 2.2, pts, frillO, (lx, ly, lz) => {
      const a = Math.atan2(lz - 9.2, ly);
      const d = Math.hypot(ly, (lz - 9.2) / 0.9) / r;
      if (d > 0.48 && d < 0.84 && Math.abs(Math.sin(a * 4.5 + d * 3)) > 0.82) return frillR;
      if (d > 0.82 || Math.sin(a * 8) < -0.5) return frillR;
      return frillO;
    });

    // Fierce lizard head popping proudly out center of giant frill!
    const hx = 4.2, hz = 8.8;
    S.ell(hx, 0, hz + 0.8, 6.2, 4.8, 4.2, brn);
    if (open > 0.15) {
      S.ell(hx + 4.8, 0, hz - 1.6 - open * 1.4, 3.6, 3.2, 1.8 + open * 1.2, mouth);
    }
    S.seg([hx + 3.2, 0, hz - 2.6 - open * 2.2], [hx + 8.8, 0, hz - 3.2 - open * 2.8], 2.1, 1.1, cream);
    S.seg([hx + 3.0, 0, hz + 0.2], [hx + 9.2, 0, hz - 0.6], 2.6, 1.4, brn);
    for (const sd of [-1, 1]) {
      S.ell(hx + 2.8, sd * 3.8, hz + 1.4, 1.2, 0.7, 1.2, dark);
    }
    S.glint(hx + 2.8, 4.4, hz + 2.0, "#fffae8");
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return frilled_lizard_iso;
},
function(){
const green_iguana_iso = (() => {
  // イグアナ 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#14161c"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 45.2, OY = 39.12, K = 0.83;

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


  const em = ramp5("#184e30", "#227e44", "#34b256", "#66de6c", "#b0f898");
  const dew = ramp5("#8ca87a", "#a8c694", "#c6e2b0", "#dae8bc", "#e8f2c6");
  const band = flat("#223430"), gold = flat("#f8ce44"), dark = flat("#14161c");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const walk = Math.sin(ph);
    const wave = Math.sin(ph - 0.8) * 3.8;
    const dw = Math.max(0, Math.sin(ph)) * 3.6;
    S.xf(Rz(-0.26), [0, 0, 0], [0, 0, Math.sin(ph * 2) * 0.5]);

    // Long tiger-banded rippling emerald tail
    S.tube([[-12, 0, 0.5], [-22, wave * 0.5, -0.5], [-34, wave, -1.5]], u => 4.2 * (1 - u * 0.78) + 0.5, em,
      (u) => (Math.floor(u * 12) % 2 === 0 && u > 0.18) ? band : em);

    // Tall comb-like dorsal crest spines running from neck down onto tail!
    for (let i = 0; i < 12; i++) {
      const u = i / 11;
      const x = -18 + u * 31;
      const h = 3.2 + Math.sin(u * Math.PI) * 3.6;
      const z0 = 3.5 + (u > 0.7 ? (u - 0.7) * 14 : 0);
      const y0 = u < 0.25 ? wave * (0.25 - u) * 1.2 : 0;
      S.seg([x, y0, z0], [x - 0.8, y0, z0 + h], 0.85, 0.25, em);
    }

    // Emerald scaly torso & rising neck
    S.tube([[-11, 0, 0.5], [0, 0, 1.0], [10, 0, 1.5], [16, 0, 4.8]],
      u => u < 0.35 ? 5.0 + u * 3.5 : u < 0.75 ? 6.0 : 5.2 - (u - 0.75) * 3.5, em,
      (u, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => wnz < -0.35 ? dew : em);

    // Puffing throat DEWLAP hanging under chin!
    S.ell(16.5, 0, 0.2 - dw * 0.5, 3.8 + dw * 0.3, 1.4, 4.4 + dw * 0.8, dew);

    // Walking emerald legs
    const legs = [[-8, 4.8, walk], [8, 4.8, -walk], [-8, -4.8, -walk], [8, -4.8, walk]];
    for (const [lx, ly, sw] of legs) {
      const sd = Math.sign(ly);
      const lift = Math.max(0, sw) * 1.6;
      const g = S.newG();
      S.seg([lx, ly * 0.85, -1.0], [lx + sw * 2.4, ly * 1.4, -4.5], 2.5, 1.8, em, null, 3, g);
      S.seg([lx + sw * 2.4, ly * 1.4, -4.5], [lx + sw * 3.4, ly * 1.45, -8.8 + lift], 1.8, 1.3, em, null, 3, g);
      S.ell(lx + sw * 3.4 + 1.5, ly * 1.45, -9.2 + lift, 2.5, 1.8, 0.9, dew, null, g);
    }

    // Proud rounded Iguana head + iconic yellow round cheek scale shield!
    const hx = 18.0, hz = 5.8;
    S.ell(hx + 1.0, 0, hz, 5.2, 3.9, 3.6, em);
    S.seg([hx + 3.5, 0, hz - 0.5], [hx + 9.2, 0, hz - 1.5], 2.9, 1.5, em);
    for (const sd of [-1, 1]) {
      S.ell(hx + 1.0, sd * 3.7, hz - 1.4, 1.45, 0.5, 1.45, gold);
      S.ell(hx + 3.4, sd * 3.2, hz + 0.8, 1.2, 0.55, 1.15, gold);
      S.ell(hx + 3.8, sd * 3.5, hz + 0.8, 0.55, 0.35, 0.75, dark);
    }
    S.glint(hx + 3.3, 3.85, hz + 1.3, "#ffffff");
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return green_iguana_iso;
},
function(){
const jerboa_iso = (() => {
  // トビネズミ 12fps・20コマ（2:1アイソメ立体）
  const size = 80, N = 20;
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
  const OUT = pack(rgb("#1e141a"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 48.9, OY = 43.05, K = 0.95;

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


  const sand = ramp5("#8a623a", "#b88a56", "#e0b274", "#f8d498", "#ffe8be");
  const wht = ramp5("#c4bfb6", "#dad5cc", "#eae6df", "#f4f0e8", "#fcf6e8");
  const pink = flat("#d89892"), blk = flat("#18141c"), dark = flat("#1e141a");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const hop = 0.5 - 0.5 * Math.cos(ph);
    const lift = hop * 9.0;
    const tDrop = -hop * 4.5 + Math.sin(ph * 2) * 1.4;
    S.xf(Rz(-0.22), [0, 0, 0], [0, 0, lift]);

    // Super long thin tail ending in iconic BLACK & WHITE fluffy flag tuft!
    S.tube([
      [-6, 0, -2.5],
      [-15, 0, -3.5 + tDrop * 0.4],
      [-24, 0, 1.5 + tDrop * 0.8],
      [-29, 0, 6.2 + tDrop]
    ], u => 1.0, sand);
    S.ell(-29.5, 0, 7.0 + tDrop, 2.8, 2.2, 2.1, blk);
    S.ell(-33.5, 0, 8.2 + tDrop, 2.8, 2.2, 2.1, wht);

    // Cute tiny fluffy round cotton-ball body!
    S.ell(2, 0, 0, 8.6, 7.6, 7.4, sand, (lx, ly, lz, nx, ny, nz) => nz < -0.25 && nx > -0.2 ? wht : sand);

    // Giant kangaroo-like springy hind legs kicking cleanly on leap!
    const kick = hop * 6.0;
    for (const sd of [-1, 1]) {
      const g = S.newG();
      S.seg([0.5, sd * 5.8, -3.8], [-5.2, sd * 6.2, -10.5 - kick * 0.4], 2.2, 1.5, sand, null, 3, g);
      S.seg([-5.2, sd * 6.2, -10.5 - kick * 0.4], [5.8 + kick * 0.4, sd * 6.2, -16.8 - kick * 0.5], 1.5, 1.2, sand, null, 3, g);
      S.seg([5.8 + kick * 0.4, sd * 6.2, -16.8 - kick * 0.5], [13.0 + kick * 0.4, sd * 6.2, -16.8 - kick * 0.5], 1.35, 1.1, wht, null, 3, g);
    }
    // Tiny tucked T-rex front paws!
    for (const sd of [-1, 1]) S.ell(9.5, sd * 3.6, -2.5, 1.6, 1.2, 1.3, wht);

    // Big round head + HUGE bunny-long ears tilting back on jump!
    const hx = 9.0, hz = 4.6;
    S.ell(hx, 0, hz, 6.2, 5.8, 5.4, sand, (lx, ly, lz, nx, ny, nz) => nz < -0.25 ? wht : sand);
    const eTilt = hop * 3.2;
    for (const sd of [-1, 1]) {
      const g = S.newG();
      S.seg([hx - 1.5, sd * 3.2, hz + 3.2], [hx - 4.2 - eTilt, sd * 4.8, hz + 14.5], 2.5, 1.8, sand, null, 3, g);
      S.ell(hx - 2.6 - eTilt * 0.5, sd * 4.8, hz + 9.2, 0.9, 1.1, 3.8, pink, null, g);
      // Big shiny dark jerboa eye!
      S.ell(hx + 3.8, sd * 4.2, hz + 0.8, 1.5, 1.0, 1.6, dark);
    }
    S.ell(hx + 6.0, 0, hz - 0.5, 1.0, 1.1, 0.8, pink);
    S.glint(hx + 4.4, 4.7, hz + 1.5, "#fcf6e8");
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return jerboa_iso;
},
function(){
const tasmanian_devil_iso = (() => {
  // タスマニアデビル 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#0e0c12"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 40.43, OY = 36.25, K = 0.87;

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


  const blk = ramp5("#14141c", "#1c1c24", "#343642", "#464a58", "#525666");
  const wht = ramp5("#b4bac6", "#d6dae2", "#eaedf4", "#f4f6fa", "#fcfeff");
  const red = ramp5("#7e242c", "#b03a42", "#e45c62", "#f4787c", "#fc9898");
  const redHot = flat("#fc9898"), dark = flat("#0e0c12");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const bark = (0.5 + 0.5 * Math.sin(ph)) * 0.42;
    const earT = (t >= 10 && t <= 14) ? 1.5 : 0;
    const tw = Math.sin(ph) * 2.6;
    S.xf(Rz(-0.24), [0, 0, 0], [0, 0, bark > 0.16 ? 0.8 : 0]);

    // Thick short tapering tail
    S.tube([[-14, 0, -1.0], [-22, tw * 0.5, -2.5], [-28, tw, -4.0]], u => 3.0 - u * 1.4, blk);

    // Stocky muscular barrel-shaped jet-black body + crisp WHITE chest chevron & rump patch!
    S.tube([[-13, 0, 0], [-2, 0, 1.2], [10, 0, 0.8], [15, 0, 0.2]],
      u => u < 0.3 ? 6.8 + u * 8 : u < 0.72 ? 8.8 : 8.4 - (u - 0.72) * 7,
      blk, (u, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => {
        if (u > 0.78 && wnz < 0.2 && wnx > 0.15) return wht;
        if (wx < -8.5 && wx > -11.5 && Math.abs(wy) < 2.2 && wnz > 0.75) return wht;
        return blk;
      });
    // White chest band
    S.ell(12.2, 0, -2.6, 3.2, 6.4, 3.8, wht);

    // Sturdy legs
    for (const [lx, sd] of [[-10, 1], [-10, -1], [8, 1], [8, -1]]) {
      const g = S.newG();
      S.seg([lx, sd * 5.8, -3.5], [lx + 0.5, sd * 6.0, -11.8], 3.1, 2.4, blk, null, 3, g);
      S.ell(lx + 2.2, sd * 6.0, -12.6, 3.2, 2.3, 1.4, blk, null, g);
    }

    // Broad sturdy jawed head + rosy flushed round ears twitching!
    const hx = 17.5, hz = 0.8;
    // Lower jaw hinging open to snarl/bark
    S.xf(mul(Rz(-0.24), Ry(bark)), [hx, 0, hz - 2.2], [0, 0, bark > 0.16 ? 0.8 : 0], Rz(-0.24));
    S.seg([hx + 1, 0, hz - 2.8], [hx + 10.5, 0, hz - 3.6], 2.8, 1.7, blk, (lx, ly, lz, nx, ny, nz, wx, wy, wz, wnx, wny, wnz) => wnz > 0.4 ? red : blk);
    if (bark > 0.1) {
      for (const sd of [-1, 1]) S.seg([hx + 8.5, sd * 1.4, hz - 2.4], [hx + 8.5, sd * 1.4, hz - 0.6], 0.45, 0.18, wht);
    }
    S.xf(Rz(-0.24), [0, 0, 0], [0, 0, bark > 0.16 ? 0.8 : 0]);
    S.ell(hx, 0, hz, 7.2, 6.2, 5.6, blk);
    S.seg([hx + 3.0, 0, hz - 0.2], [hx + 10.8, 0, hz - 1.2], 3.6, 2.1, blk);
    if (bark > 0.1) {
      for (const sd of [-1, 1]) S.seg([hx + 8.8, sd * 1.6, hz - 2.0], [hx + 8.8, sd * 1.6, hz - 3.8], 0.45, 0.18, wht);
    }
    S.ell(hx + 11.4, 0, hz - 0.6, 1.1, 1.2, 0.9, red);

    // Flushed glowing rosy-red round ears!
    for (const sd of [-1, 1]) {
      const et = sd > 0 ? earT : earT * 0.5;
      S.ell(hx - 2.8, sd * 5.2, hz + 5.6 + et, 2.4, 3.0, 3.2, blk);
      S.ell(hx - 1.4, sd * 5.2, hz + 5.4 + et, 1.5, 2.0, 2.2, bark > 0.12 ? redHot : red);
      S.ell(hx + 3.5, sd * 4.8, hz + 1.4, 1.0, 0.55, 1.0, dark);
    }
    S.glint(hx + 3.3, 5.3, hz + 1.9, "#fcfeff");
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tasmanian_devil_iso;
},
function(){
const secretary_bird_iso = (() => {
  // ヘビクイワシ 12fps・24コマ（2:1アイソメ立体）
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
  const OUT = pack(rgb("#16121c"));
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 47.5, OY = 43.42, K = 1.05;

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


  const wht = ramp5("#b0bac8", "#d6dee8", "#e8eef5", "#f2f6fb", "#f8faff");
  const blk = ramp5("#16141e", "#20222c", "#3e4250", "#52586a", "#666e82");
  const face = ramp5("#b23a18", "#ea5c2c", "#f4783a", "#fc9448", "#ffb66a");
  const leg = ramp5("#7a5a44", "#a48066", "#c69e80", "#dab292", "#ecd0b6");
  const beak = ramp5("#9e9884", "#c0baa4", "#e0dac6", "#eeeadc", "#f8f6ee");
  const dark = flat("#16121c");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const sw = Math.sin(ph) * 2.8;
    const stomp = Math.max(0, Math.sin(ph - 0.3)) * 6.0;
    const bob = Math.sin(ph * 2) * 0.6;
    S.xf(Rz(-0.22), [0, 0, 0], [0, 0, bob]);

    // Ultra-long slender pinkish-tan legs (near leg stomping!)
    S.seg([-1, -3.6, -2.5], [-1, -3.6, -23.0], 1.2, 1.0, leg);
    S.ell(1.4, -3.6, -23.6, 3.4, 1.8, 0.9, leg);

    const g2 = S.newG();
    S.seg([2.5, 3.6, -2.5], [3.5 + stomp * 0.6, 3.8, -12.5 + stomp * 0.4], 1.25, 1.1, leg, null, 3, g2);
    S.seg([3.5 + stomp * 0.6, 3.8, -12.5 + stomp * 0.4], [2.5 + stomp * 0.9, 3.8, -23.0 + stomp], 1.1, 1.0, leg, null, 3, g2);
    S.ell(5.0 + stomp * 0.9, 3.8, -23.6 + stomp, 3.4, 1.8, 0.9, leg, null, g2);

    // Iconic jet-black feathered "cycling shorts" thighs
    for (const sd of [-1, 1]) S.ell(sd > 0 ? 2.0 : -1.0, sd * 3.8, -1.8, 3.4, 3.1, 4.8, blk);

    // Long elegant black & white sweeping tail feathers
    S.tube([[-7, 0, 2.5], [-19, 0, -4.5], [-28, 0, -10.5]], u => 2.5 - u * 1.1, wht, (u) => u > 0.68 ? blk : wht);

    // Sleek noble white torso + folded silver-gray & black primary wings
    S.ell(1, 0, 4.8, 9.2, 6.2, 6.0, wht);
    for (const sd of [-1, 1]) S.ell(-1.5, sd * 5.8, 4.8, 7.6, 1.8, 4.2, wht, (lx, ly, lz) => lx < -2 || lz < -1 ? blk : wht);

    // Long slender proud white neck + red-orange face mask + hooked eagle beak!
    const hx = 9.5, hz = 21.5;
    S.tube([[6.2, 0, 8.2], [8.0, 0, 15.0], [hx, 0, hz - 2.0]], u => 3.5 - u * 0.8, wht);
    S.ell(hx + 0.8, 0, hz, 4.4, 3.6, 3.8, wht);
    // Vivid red-orange bare face mask on both sides around eye!
    for (const sd of [-1, 1]) {
      S.ell(hx + 2.4, sd * 2.4, hz + 0.5, 2.2, 1.5, 1.9, face);
      S.ell(hx + 3.0, sd * 3.4, hz + 0.8, 0.95, 0.5, 0.95, dark);
    }
    S.tube([[hx + 4.4, 0, hz - 0.2], [hx + 8.4, 0, hz - 1.2], [hx + 9.0, 0, hz - 2.8]], u => 1.6 - u * 0.8, beak);
    S.glint(hx + 2.9, 3.9, hz + 1.3, "#f8faff");

    // Radiating fan of 6 black quill feathers ("secretary pens") swaying behind head!
    for (let k = 0; k < 6; k++) {
      const u = k / 5;
      const a = 0.25 + u * 1.15;
      const len = 13.0 + (k % 2) * 3.5;
      S.seg([hx - 2.6, (u - 0.5) * 3.0, hz + 1.2],
        [hx - 2.6 - Math.cos(a) * len, (u - 0.5) * 5.0 + sw * 0.8, hz + 1.2 + Math.sin(a) * len * 0.65],
        0.85, 0.5, blk);
    }
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return secretary_bird_iso;
},
function(){
const hoopoe_iso = (() => {
  // ヤツガシラ 12fps・24コマ（2:1アイソメ立体）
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

  let prims = [], dots = [], curM = null, curT = null, curG = 0, gid = 1, OX = 36.75, OY = 46.05, K = 1.03;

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


  const peach = ramp5("#a45638", "#d48056", "#e69a6c", "#f4ae7e", "#ffd6b0");
  const wht = ramp5("#c2beb8", "#dbd7d0", "#ebe8e2", "#f4f2ec", "#f8f6f0");
  const blk = ramp5("#1c121a", "#28242e", "#383240", "#4a4252", "#5e5668");
  const crest = ramp5("#a44618", "#d26024", "#f27a30", "#fa9c52", "#ffbe7a");
  const bill = ramp5("#423632", "#66564e", "#827068", "#9e8c82", "#b8a89e");
  const dark = flat("#1c121a");

  function build(t, S) {
    const ph = (t / N) * TAU;
    const open = 0.5 + 0.5 * Math.sin(ph);
    const bob = Math.sin(ph * 2) * 0.6;
    S.xf(Rz(-0.22), [0, 0, 0], [0, 0, bob]);

    // Slender gray legs & toes
    for (const sd of [-1, 1]) {
      S.seg([0, sd * 3.8, -5.0], [1.0, sd * 3.8, -14.2], 1.1, 0.9, bill);
      S.ell(2.6, sd * 3.8, -14.6, 2.8, 1.8, 0.8, bill);
    }

    // Bold black-and-white banded tail extending back-left
    S.tube([[-8, 0, -1.5], [-21, 0, -8.8]], u => 3.5 - u * 0.8, blk, (u) => (u > 0.35 && u < 0.65) ? wht : blk);

    // Plump salmon-peach breast & body
    S.ell(0, 0, 1.2, 10.6, 7.6, 8.2, peach);

    // Iconic bold black-and-white ZEBRA-STRIPED folded wings!
    for (const sd of [-1, 1]) {
      S.ell(-2.0, sd * 7.2, 1.4, 9.8, 2.0, 5.4, blk, (lx) => (Math.floor((lx + 20) / 2.6) % 2 === 0) ? blk : wht);
    }

    // Neck & head
    const hx = 8.2, hz = 13.8;
    S.tube([[4.5, 0, 5.8], [hx, 0, hz - 2.0]], u => 5.0 - u * 0.8, peach);
    S.ell(hx, 0, hz, 5.6, 4.8, 4.8, peach);

    // ICONIC FANNING BLACK-TIPPED & WHITE-RINGED ORANGE CROWN CREST!
    for (let k = 0; k < 7; k++) {
      const u = k / 6;
      const closedA = -0.2 + u * 0.35;
      const openA = -0.4 + u * 2.05;
      const a = closedA + (openA - closedA) * open;
      const len = 11.5 + Math.sin(u * Math.PI) * 5.2;
      S.seg([hx + (u - 0.5) * 3.0, 0, hz + 2.5],
        [hx - Math.cos(a) * len, 0, hz + 2.5 + Math.sin(a) * len],
        1.55, 1.0, crest, (lx, ly, lz) => {
          const r = lz / len;
          if (r > 0.78) return blk;
          if (r > 0.62) return wht;
          return crest;
        });
    }

    // Long slender gracefully downward-curved bill!
    S.tube([[hx + 4.4, 0, hz - 0.2], [hx + 13.5, 0, hz - 2.2], [hx + 20.0, 0, hz - 6.0]], u => 1.75 * (1 - u * 0.72) + 0.25, bill);

    // Cute bright round eye with white catchlight
    for (const sd of [-1, 1]) S.ell(hx + 2.5, sd * 4.1, hz + 0.8, 1.15, 0.55, 1.15, dark);
    S.glint(hx + 2.4, 4.65, hz + 1.3, "#ffffff");
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return hoopoe_iso;
}
]);
