window.pixelBatch("5911-iso",[
function(){
const candle_snuffer_iso = (() => {
  // ろうそくの火消し鐘　12fps・48コマ（2:1アイソメトリック立体）
  const build = {
  pal: {"brass":"#d99a20","gold":"#ffcb3d","wax":"#f3ead8","wick":"#4a2418","red":"#d02432","orange":"#ff8a1e","yellow":"#ffd23d","core":"#fff6b0","smoke":"#8e93ad","handle":"#9c5630"},
  draw: function draw(f, t) {
  const { C, S, ease, one } = t;
  const down = ease(f, 8, 18) - ease(f, 24, 32);
  const out = f >= 18 && f < 42;
  S.cyl(0, 0, -3, 2, 14, 17.5, C.brass, (x, y, z, nx, ny, nz) => {
    const r = Math.hypot(x, y);
    return nz > 0.5 ? (r > 15 ? C.gold : r > 8.5 && r < 10 ? C.gold : C.brass) : C.brass;
  });
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8;
    S.ell(-13 + Math.cos(a) * 1, 17 + Math.cos(a) * 5.4, 1 + Math.sin(a) * 4.4, 1.5, 1.5, 1.5, C.gold);
  }
  S.cyl(0, 0, 2, 6, 8.4, 8, C.gold);
  S.cyl(0, 0, 6, 26, 6.6, 6.6, C.wax);
  S.ell(3.5, 5.6, 22, 1.8, 1.8, 4.6, C.wax);
  S.ell(6.4, 0, 24, 1.5, 1.5, 3, C.wax);
  S.ell(-3, 6, 24, 1.4, 1.4, 2.2, C.wax);
  S.rod([0, 0, 26], [0, 0, 29], 0.8, 0.8, C.wick);
  S.dot(0, 0, 29.6, out ? (f < 30 ? C.orange[2] : C.wick[3]) : C.yellow[2], 6);
  if (!out) {
    const g = f >= 42 ? (f - 41) / 6 : 1, w = Math.sin(f * Math.PI / 4) * 1.1;
    const fl = c => one(c[2]);
    S.ell(0, 0, 29 + 4 * g, 4.4 * g, 4.4 * g, 5 * g, fl(C.orange));
    S.cyl(w * 0.4, -w * 0.4, 29 + 5 * g, 29 + 5 * g + 7 * g, 3.4 * g, 0.3, fl(C.orange));
    S.ell(1.6, 1.6, 29 + 3.6 * g, 2.8 * g, 2.8 * g, 4.4 * g, fl(C.yellow));
    S.ell(2.6, 2.6, 29 + 2.6 * g, 1.5 * g, 1.5 * g, 2.4 * g, fl(C.core));
    if (g === 1) {
      const k = f % 12;
      for (const [x, y, z] of k < 6 ? [[-9, 9, 36], [8, -8, 39], [0, 0, 47]] : [[-7, 7, 43], [7, -7, 33]]) S.fxAt(x, y, z, C.orange[2]);
    }
  }
  if (f >= 25 && f < 43) {
    const k = f - 25, len = Math.min(24, 4 + k * 2.2), p = S.P(0, 0, 30);
    for (let n = 0; n < len; n++) {
      const y = p[1] - n - k * 0.3;
      const x = p[0] - Math.sin(n / 3.4 - k / 4) * (n / 4.5) - n * 0.15;
      if (k > 12 && n % 4 < (k - 12) / 2) continue;
      S.fx(x, y, C.smoke[n < 8 ? 1 : n < 16 ? 2 : 3], n > 6 ? 2 : 1, 1);
    }
  }
  const off = 16 - down * 16, z = 45 - down * 13.5;
  const x = off, y = -off;
  S.cyl(x, y, z - 5, z + 5, 8.6, 3.4, C.gold);
  S.cyl(x, y, z - 6, z - 4, 9.4, 9.4, C.brass);
  S.ell(x, y, z + 6, 2.8, 2.8, 2.6, C.brass);
  S.rod([x + 2, y - 2, z + 6], [x + 12, y - 12, z + 13], 1.4, 1.4, C.brass);
  S.rod([x + 12, y - 12, z + 13], [x + 16, y - 16, z + 15.8], 2.4, 2.4, C.handle);
  if (f >= 18 && f < 22) {
    const d = f - 17;
    for (const [a, b, c] of [[-10 - d, 10 + d, 30], [10 + d, -10 - d, 31], [0, 0, 24 - d]]) S.fxAt(a, b, c, C.orange[2], 2, 1);
  }
}
  };
  function engine(build, size, OX, OY, K) {
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 暗から明へ5段階。影は紫寄り、光は暖色寄り
  function ramp(h) {
    const b = rgb(h), D = [44, 22, 58], L = [255, 247, 224];
    return [mix(b, D, 0.55), mix(b, D, 0.28), b, mix(b, L, 0.24), mix(b, L, 0.6)].map(pack);
  }
  const C = {};
  for (const key in build.pal) C[key] = ramp(build.pal[key]);
  const one = c => [c, c, c, c, c];
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };

  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], ghosts = [], dots = [], fxs = [], M = null, T = null, ghost = false;
  const app = (m, t, x, y, z) => m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  function add(o) {
    o.M = M; o.t = T; o.id = prims.length + ghosts.length + 1;
    o.bc = app(M, T, o.c[0], o.c[1], o.c[2]);
    (ghost ? ghosts : prims).push(o);
  }
  // 凸多角形を2軸に取り、指定した軸方向に押し出した角柱
  function prism(axis, a0, a1, pts, mat, pat, cl) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let cu = 0, cv = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n); cu += p[0] / pts.length; cv += p[1] / pts.length;
    }
    const hiP = [0, 0, 0, a1], loP = [0, 0, 0, -a0];
    hiP[axis] = 1; loP[axis] = -1;
    pl.push(...hiP, ...loP);
    let r = 0;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0] - cu, p[1] - cv, (a1 - a0) / 2));
    const c = [0, 0, 0];
    c[u] = cu; c[v] = cv; c[axis] = (a0 + a1) / 2;
    add({ k: 0, pl, c, r, mat, pat, cl });
  }
  const S = {
    xf(m, pivot, move) {
      if (!m) { M = null; T = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [p[0] + v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), p[1] + v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), p[2] + v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    ghost(on) { ghost = on; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    hull(planes, c, r, mat, pat) { // planes: [nx,ny,nz,d] で n・p <= d の側が中身
      add({ k: 0, pl: planes.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, cl) {
      add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, cl });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cl) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const om = M, ot = T;
      const A = app(om, ot, a[0], a[1], a[2]), B = app(om, ot, b[0], b[1], b[2]);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.2) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; T = A;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      M = om; T = ot;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.7))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    P(x, y, z) { // 画面上の位置と奥行き
      const p = app(M, T, x, y, z);
      return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    dot(x, y, z, c, bias) { const p = S.P(x, y, z); dots.push([Math.floor(p[0]), Math.floor(p[1]), p[2] + (bias === undefined ? 2 : bias), c]); },
    line(a, b, c, bias) {
      const p = S.P(a[0], a[1], a[2]), q = S.P(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        dots.push([Math.floor(p[0] + (q[0] - p[0]) * k), Math.floor(p[1] + (q[1] - p[1]) * k), p[2] + (q[2] - p[2]) * k + (bias === undefined ? 2 : bias), c]);
      }
    },
    // 以下は輪郭を付けない手前の効果（画面座標）
    fx(x, y, c, w, h) { for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) fxs.push([Math.round(x) + i, Math.round(y) + j, c]); },
    fxAt(x, y, z, c, w, h) { const p = S.P(x, y, z); S.fx(p[0], p[1], c, w, h); },
    fxLine(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    ring(x, y, z, r, c) {
      const p = S.P(x, y, z), n = Math.max(8, Math.round(r * 7));
      for (let i = 0; i < n; i++) S.fx(p[0] + Math.cos(i / n * 6.2832) * r, p[1] + Math.sin(i / n * 6.2832) * r, c);
    },
    spark(x, y, z, r, c, c2) {
      const p = S.P(x, y, z), X = Math.round(p[0]), Y = Math.round(p[1]);
      S.fx(X, Y, c2 || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : c2 || WHITE;
        S.fx(X - k, Y, q); S.fx(X + k, Y, q); S.fx(X, Y - k, q); S.fx(X, Y + k, q);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;
  const shade = l => l > 0.88 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.5 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hcut = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let lo = -1e9, hi = 1e9, face = 0, bi = -1;
    if (p.k === 0) {
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
      if (Math.abs(dz) > 1e-9) {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        if (za > lo) lo = za;
        if (zb < hi) { hi = zb; face = 1; }
      } else if (oz < q[2] || oz > q[3]) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
    }
    hcut = false;
    const cl = p.cl;
    if (cl) {
      for (let i = 0; i < cl.length; i += 4) {
        const den = cl[i] * dx + cl[i + 1] * dy + cl[i + 2] * dz, num = cl[i + 3] - (cl[i] * ox + cl[i + 1] * oy + cl[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; face = 2; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
    }
    if (hi < lo) return false;
    const s = hi;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    if (face === 2) { hnx = cl[bi]; hny = cl[bi + 1]; hnz = cl[bi + 2]; hcut = true; }
    else if (p.k === 0) { hnx = p.pl[bi]; hny = p.pl[bi + 1]; hnz = p.pl[bi + 2]; }
    else if (p.k === 1) {
      if (face === 1) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const q = p.q, x = hlx - q[0], y = hly - q[1], r = q[4] + q[5] * (hlz - q[2]), l = Math.hypot(x, y, q[5] * r) || 1;
        hnx = x / l; hny = y / l; hnz = -q[5] * r / l;
      }
    } else {
      const c = p.c, e = p.e, nx = (hlx - c[0]) / e[0] / e[0], ny = (hly - c[1]) / e[1] / e[1], nz = (hlz - c[2]) / e[2] / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    return true;
  }

  function cast(p, gh) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const m = p.M;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const i = y * size + x, dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i] && (!gh || col[i])) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
        let r = p.mat;
        if (p.pat) {
          r = p.pat(hlx, hly, hlz, hnx, hny, hnz, hcut, x, y);
          if (!r) continue;
        }
        const c = r[shade(nx * LX + ny * LY + nz * LZ)];
        if (gh) { px[i] = c; continue; }
        dep[i] = dv; oid[i] = p.id; col[i] = c; lin[i] = r[0];
      }
    }
  }

  const tools = { C, S, one, WHITE, ramp, clamp, ease, Rx, Ry, Rz, mul };

  const cache = [];
  function render(f) {
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); return; }
    prims = []; ghosts = []; dots = []; fxs = []; M = null; T = null; ghost = false;
    build.draw(f, tools);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) cast(p, false);
    for (const d of dots) {
      if (d[0] < 2 || d[1] < 2 || d[0] > size - 3 || d[1] > size - 3) continue;
      const i = d[1] * size + d[0];
      if (d[2] < dep[i]) continue;
      if (!col[i]) { lin[i] = d[3]; dep[i] = d[2]; }
      col[i] = d[3];
    }
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const p of ghosts) cast(p, true);
    for (const q of fxs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    cache[f] = px.slice();
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
}
  return engine(build, 80, 30, 59, 0.639);
})();
return candle_snuffer_iso;
},
function(){
const tractor_beam_iso = (() => {
  // 吸い上げる光線　12fps・48コマ（2:1アイソメトリック立体）
  const build = {
  pal: {"hull":"#8f97b8","rim":"#636b85","dome":"#35c0b4","glow":"#eaff7c","beam":"#b6dc2c","pale":"#d8f86a","box":"#c67c42","tape":"#ffcb3d","dark":"#733828"},
  draw: function draw(f, t) {
  const { C, S, Rz, Ry, mul, one } = t;
  const rad = z => 9 + (47 - z) * 0.3;
  S.ghost(true);
  S.cyl(0, 0, -1, 1, 23, 23, one(C.beam[2]), (x, y, z, nx, ny, nz, c, px, py) => (Math.hypot(x, y) > 20.6 ? one(C.beam[2]) : px % 3 === 0 && py % 3 === 0 ? one(C.pale[2]) : null));
  // 光の円すい（市松で透ける）
  S.cyl(0, 0, 1, 46, rad(1), rad(46), one(C.pale[3]), (x, y, z, nx, ny, nz, c, px, py) => {
    if (nz > 0.5) return null;
    if (Math.abs(x - y) > rad(z) * 1.3) return one(C.pale[2]);
    return px % 4 === 0 && py % 4 === 0 ? one(C.pale[2]) : null;
  });
  S.ghost(false);
  for (let n = 0; n < 3; n++) {
    const z = 3 + ((f + n * 16) % 48) * 0.82, r = rad(z) - 0.5;
    S.ghost(true);
    for (let i = 0; i < 56; i++) {
      const a = i * Math.PI / 28, x = Math.cos(a) * r, y = Math.sin(a) * r;
      S.ell(x, y, z, 0.9, 0.9, 0.9, one(C.beam[x + y > 0 ? 2 : 1]));
    }
    S.ghost(false);
  }
  const u = ((f + 20) % 48) / 48;
  const z = 9 + u * 27, size = u > 0.85 ? 8 * (1 - (u - 0.85) * 3) : u < 0.1 ? 5 + u * 30 : 8;
  S.xf(mul(Rz(u * Math.PI * 4), Ry(Math.sin(u * Math.PI * 4) * 0.25)), [0, 0, z]);
  S.box(0, 0, z, size, size, size, C.box, (x, y, zz, nx, ny, nz) => {
    if (Math.abs(x) < 1.4 && (nz > 0.5 || Math.abs(ny) > 0.5) && zz > z) return C.tape;
    const e = (Math.abs(x) > size - 1.1) + (Math.abs(y) > size - 1.1) + (Math.abs(zz - z) > size - 1.1);
    return e >= 2 ? C.dark : C.box;
  });
  S.xf(null);
  S.ell(0, 0, 53, 19, 19, 5, C.hull);
  S.ell(0, 0, 52, 20, 20, 1.8, C.rim);
  S.ell(0, 0, 56.5, 10.5, 10.5, 9, C.dome, null, [0, 0, -1, -57]);
  S.cyl(0, 0, 45.5, 49, 9, 10, C.glow);
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4 + 0.2;
    S.ell(Math.cos(a) * 19, Math.sin(a) * 19, 52.5, 1.8, 1.8, 1.8, one((Math.floor(f / 4) + k) % 3 === 0 ? C.glow[4] : C.beam[2]));
  }
  S.fxAt(-4, 2, 64, t.WHITE, 2, 1);
  for (let n = 0; n < 7; n++) {
    const h = 3 + ((f + n * 7) % 48) * 0.8, a = n * 2.4, r = rad(h) - 4;
    const p = S.P(Math.cos(a) * r, Math.sin(a) * r, h);
    S.fx(p[0], p[1], t.WHITE); S.fx(p[0], p[1] + 1, C.beam[3]); S.fx(p[0], p[1] + 2, C.beam[2]);
  }
}
  };
  function engine(build, size, OX, OY, K) {
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 暗から明へ5段階。影は紫寄り、光は暖色寄り
  function ramp(h) {
    const b = rgb(h), D = [44, 22, 58], L = [255, 247, 224];
    return [mix(b, D, 0.55), mix(b, D, 0.28), b, mix(b, L, 0.24), mix(b, L, 0.6)].map(pack);
  }
  const C = {};
  for (const key in build.pal) C[key] = ramp(build.pal[key]);
  const one = c => [c, c, c, c, c];
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };

  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], ghosts = [], dots = [], fxs = [], M = null, T = null, ghost = false;
  const app = (m, t, x, y, z) => m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  function add(o) {
    o.M = M; o.t = T; o.id = prims.length + ghosts.length + 1;
    o.bc = app(M, T, o.c[0], o.c[1], o.c[2]);
    (ghost ? ghosts : prims).push(o);
  }
  // 凸多角形を2軸に取り、指定した軸方向に押し出した角柱
  function prism(axis, a0, a1, pts, mat, pat, cl) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let cu = 0, cv = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n); cu += p[0] / pts.length; cv += p[1] / pts.length;
    }
    const hiP = [0, 0, 0, a1], loP = [0, 0, 0, -a0];
    hiP[axis] = 1; loP[axis] = -1;
    pl.push(...hiP, ...loP);
    let r = 0;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0] - cu, p[1] - cv, (a1 - a0) / 2));
    const c = [0, 0, 0];
    c[u] = cu; c[v] = cv; c[axis] = (a0 + a1) / 2;
    add({ k: 0, pl, c, r, mat, pat, cl });
  }
  const S = {
    xf(m, pivot, move) {
      if (!m) { M = null; T = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [p[0] + v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), p[1] + v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), p[2] + v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    ghost(on) { ghost = on; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    hull(planes, c, r, mat, pat) { // planes: [nx,ny,nz,d] で n・p <= d の側が中身
      add({ k: 0, pl: planes.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, cl) {
      add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, cl });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cl) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const om = M, ot = T;
      const A = app(om, ot, a[0], a[1], a[2]), B = app(om, ot, b[0], b[1], b[2]);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.2) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; T = A;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      M = om; T = ot;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.7))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    P(x, y, z) { // 画面上の位置と奥行き
      const p = app(M, T, x, y, z);
      return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    dot(x, y, z, c, bias) { const p = S.P(x, y, z); dots.push([Math.floor(p[0]), Math.floor(p[1]), p[2] + (bias === undefined ? 2 : bias), c]); },
    line(a, b, c, bias) {
      const p = S.P(a[0], a[1], a[2]), q = S.P(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        dots.push([Math.floor(p[0] + (q[0] - p[0]) * k), Math.floor(p[1] + (q[1] - p[1]) * k), p[2] + (q[2] - p[2]) * k + (bias === undefined ? 2 : bias), c]);
      }
    },
    // 以下は輪郭を付けない手前の効果（画面座標）
    fx(x, y, c, w, h) { for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) fxs.push([Math.round(x) + i, Math.round(y) + j, c]); },
    fxAt(x, y, z, c, w, h) { const p = S.P(x, y, z); S.fx(p[0], p[1], c, w, h); },
    fxLine(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    ring(x, y, z, r, c) {
      const p = S.P(x, y, z), n = Math.max(8, Math.round(r * 7));
      for (let i = 0; i < n; i++) S.fx(p[0] + Math.cos(i / n * 6.2832) * r, p[1] + Math.sin(i / n * 6.2832) * r, c);
    },
    spark(x, y, z, r, c, c2) {
      const p = S.P(x, y, z), X = Math.round(p[0]), Y = Math.round(p[1]);
      S.fx(X, Y, c2 || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : c2 || WHITE;
        S.fx(X - k, Y, q); S.fx(X + k, Y, q); S.fx(X, Y - k, q); S.fx(X, Y + k, q);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;
  const shade = l => l > 0.88 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.5 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hcut = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let lo = -1e9, hi = 1e9, face = 0, bi = -1;
    if (p.k === 0) {
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
      if (Math.abs(dz) > 1e-9) {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        if (za > lo) lo = za;
        if (zb < hi) { hi = zb; face = 1; }
      } else if (oz < q[2] || oz > q[3]) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
    }
    hcut = false;
    const cl = p.cl;
    if (cl) {
      for (let i = 0; i < cl.length; i += 4) {
        const den = cl[i] * dx + cl[i + 1] * dy + cl[i + 2] * dz, num = cl[i + 3] - (cl[i] * ox + cl[i + 1] * oy + cl[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; face = 2; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
    }
    if (hi < lo) return false;
    const s = hi;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    if (face === 2) { hnx = cl[bi]; hny = cl[bi + 1]; hnz = cl[bi + 2]; hcut = true; }
    else if (p.k === 0) { hnx = p.pl[bi]; hny = p.pl[bi + 1]; hnz = p.pl[bi + 2]; }
    else if (p.k === 1) {
      if (face === 1) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const q = p.q, x = hlx - q[0], y = hly - q[1], r = q[4] + q[5] * (hlz - q[2]), l = Math.hypot(x, y, q[5] * r) || 1;
        hnx = x / l; hny = y / l; hnz = -q[5] * r / l;
      }
    } else {
      const c = p.c, e = p.e, nx = (hlx - c[0]) / e[0] / e[0], ny = (hly - c[1]) / e[1] / e[1], nz = (hlz - c[2]) / e[2] / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    return true;
  }

  function cast(p, gh) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const m = p.M;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const i = y * size + x, dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i] && (!gh || col[i])) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
        let r = p.mat;
        if (p.pat) {
          r = p.pat(hlx, hly, hlz, hnx, hny, hnz, hcut, x, y);
          if (!r) continue;
        }
        const c = r[shade(nx * LX + ny * LY + nz * LZ)];
        if (gh) { px[i] = c; continue; }
        dep[i] = dv; oid[i] = p.id; col[i] = c; lin[i] = r[0];
      }
    }
  }

  const tools = { C, S, one, WHITE, ramp, clamp, ease, Rx, Ry, Rz, mul };

  const cache = [];
  function render(f) {
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); return; }
    prims = []; ghosts = []; dots = []; fxs = []; M = null; T = null; ghost = false;
    build.draw(f, tools);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) cast(p, false);
    for (const d of dots) {
      if (d[0] < 2 || d[1] < 2 || d[0] > size - 3 || d[1] > size - 3) continue;
      const i = d[1] * size + d[0];
      if (d[2] < dep[i]) continue;
      if (!col[i]) { lin[i] = d[3]; dep[i] = d[2]; }
      col[i] = d[3];
    }
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const p of ghosts) cast(p, true);
    for (const q of fxs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    cache[f] = px.slice();
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
}
  return engine(build, 80, 40, 61, 0.791);
})();
return tractor_beam_iso;
},
function(){
const fulgurite_iso = (() => {
  // 稲妻の化石フルグライト　12fps・48コマ（2:1アイソメトリック立体）
  const build = {
  pal: {"sand":"#e8bf74","grain":"#c67c42","glass":"#a98a6c","rough":"#733828","pale":"#d8cbc6","lit":"#bfe8ff","blue":"#3d86d6","hole":"#4a2418","white":"#ffffff"},
  draw: function draw(f, t) {
  const { C, S, one } = t;
  const p = (f % 24) / 18;
  S.ell(0, 0, 0, 27, 22, 7, C.sand, (x, y, z) => {
    const n = Math.abs(Math.floor(x * 1.7) * 7 + Math.floor(y * 1.7) * 13) % 17;
    return n === 0 ? C.grain : n === 5 ? C.pale : C.sand;
  }, [0, 0, -1, 0]);
  const branches = [
    [[33, 56, 0, 0], [30, 47, 0.14, 0], [35, 39, 0.28, 0], [31, 29, 0.45, 0], [35, 20, 0.62, 0], [32, 12, 0.8, 0], [36, 6, 0.95, 0]],
    [[35, 39, 0.28, 0], [44, 34, 0.45, 4], [47, 25, 0.62, 6], [56, 20, 0.8, 8], [58, 12, 0.95, 8]],
    [[31, 29, 0.45, 0], [22, 26, 0.62, -4], [17, 17, 0.8, -6], [9, 14, 0.95, -7]],
    [[30, 47, 0.14, 0], [21, 41, 0.35, 5], [15, 34, 0.55, 9]],
    [[47, 25, 0.62, 6], [56, 30, 0.8, 11]],
    [[22, 26, 0.62, -4], [24, 15, 0.85, -10]]
  ];
  const glow = d => { const q = p - d; return q > -0.04 && q < 0.09 ? 2 : q >= 0.09 && q < 0.22 ? 1 : 0; };
  const W = v => [(v[0] - 33) * 0.95, v[3], 59 - v[1]];
  const tips = [];
  branches.forEach((pts, b) => {
    for (let k = 0; k < pts.length - 1; k++) {
      const a = W(pts[k]), c = W(pts[k + 1]);
      const r0 = b === 0 ? 5 - k * 0.45 : 3.4 - k * 0.3, r1 = r0 - 0.45;
      const len = Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]), n = Math.ceil(len / 2.2);
      for (let i = 0; i <= n; i++) {
        const u = i / n, g = glow(pts[k][2] + (pts[k + 1][2] - pts[k][2]) * u);
        const r = r0 + (r1 - r0) * u + ((i + k) % 3 === 0 ? 0.8 : 0);
        const x = a[0] + (c[0] - a[0]) * u + ((i + k) % 2 ? 0.7 : -0.5), y = a[1] + (c[1] - a[1]) * u, z = a[2] + (c[2] - a[2]) * u;
        S.ell(x, y, z, r, r, r, g === 2 ? C.lit : g ? C.blue : C.glass, g ? null : (px, py, pz) => {
          const m = Math.abs(Math.floor(px * 1.3) * 7 + Math.floor(pz * 1.3) * 13 + Math.floor(py)) % 11;
          return m === 0 ? C.pale : m === 3 ? C.rough : C.glass;
        });
      }
    }
    const e = pts[pts.length - 1];
    if (b !== 0 || true) tips.push([W(e), e[2]]);
  });
  for (const [[x, y, z], d] of tips) {
    S.ell(x, y, z + 0.6, 2.4, 2.4, 2.2, C.pale);
    const g = glow(d);
    S.dot(x + 0.5, y + 0.5, z + 1.4, g ? t.WHITE : C.hole[1], 8);
    S.dot(x + 1.4, y + 0.5, z + 1.4, g ? t.WHITE : C.hole[1], 8);
    if (g === 2) S.spark(x, y, z + 2, 3, C.blue[3]);
    else if (g === 1) S.spark(x, y, z + 2, 2, C.blue[2], C.lit[3]);
  }
  S.ell(14, 10, 6, 4, 3.4, 2.6, C.grain);
  S.ell(-16, 9, 5, 3, 3, 2.2, C.grain);
  S.ell(-6, 16, 4, 2.2, 2.2, 1.8, C.pale);
  if (p < 0.2) {
    S.fxLine(...S.P(-7, 6, 8).slice(0, 2), ...S.P(-12, 10, 13).slice(0, 2), C.lit[2]);
    S.fxLine(...S.P(8, -2, 8).slice(0, 2), ...S.P(14, -7, 13).slice(0, 2), C.lit[2]);
  }
}
  };
  function engine(build, size, OX, OY, K) {
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 暗から明へ5段階。影は紫寄り、光は暖色寄り
  function ramp(h) {
    const b = rgb(h), D = [44, 22, 58], L = [255, 247, 224];
    return [mix(b, D, 0.55), mix(b, D, 0.28), b, mix(b, L, 0.24), mix(b, L, 0.6)].map(pack);
  }
  const C = {};
  for (const key in build.pal) C[key] = ramp(build.pal[key]);
  const one = c => [c, c, c, c, c];
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };

  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], ghosts = [], dots = [], fxs = [], M = null, T = null, ghost = false;
  const app = (m, t, x, y, z) => m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  function add(o) {
    o.M = M; o.t = T; o.id = prims.length + ghosts.length + 1;
    o.bc = app(M, T, o.c[0], o.c[1], o.c[2]);
    (ghost ? ghosts : prims).push(o);
  }
  // 凸多角形を2軸に取り、指定した軸方向に押し出した角柱
  function prism(axis, a0, a1, pts, mat, pat, cl) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let cu = 0, cv = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n); cu += p[0] / pts.length; cv += p[1] / pts.length;
    }
    const hiP = [0, 0, 0, a1], loP = [0, 0, 0, -a0];
    hiP[axis] = 1; loP[axis] = -1;
    pl.push(...hiP, ...loP);
    let r = 0;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0] - cu, p[1] - cv, (a1 - a0) / 2));
    const c = [0, 0, 0];
    c[u] = cu; c[v] = cv; c[axis] = (a0 + a1) / 2;
    add({ k: 0, pl, c, r, mat, pat, cl });
  }
  const S = {
    xf(m, pivot, move) {
      if (!m) { M = null; T = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [p[0] + v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), p[1] + v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), p[2] + v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    ghost(on) { ghost = on; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    hull(planes, c, r, mat, pat) { // planes: [nx,ny,nz,d] で n・p <= d の側が中身
      add({ k: 0, pl: planes.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, cl) {
      add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, cl });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cl) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const om = M, ot = T;
      const A = app(om, ot, a[0], a[1], a[2]), B = app(om, ot, b[0], b[1], b[2]);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.2) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; T = A;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      M = om; T = ot;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.7))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    P(x, y, z) { // 画面上の位置と奥行き
      const p = app(M, T, x, y, z);
      return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    dot(x, y, z, c, bias) { const p = S.P(x, y, z); dots.push([Math.floor(p[0]), Math.floor(p[1]), p[2] + (bias === undefined ? 2 : bias), c]); },
    line(a, b, c, bias) {
      const p = S.P(a[0], a[1], a[2]), q = S.P(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        dots.push([Math.floor(p[0] + (q[0] - p[0]) * k), Math.floor(p[1] + (q[1] - p[1]) * k), p[2] + (q[2] - p[2]) * k + (bias === undefined ? 2 : bias), c]);
      }
    },
    // 以下は輪郭を付けない手前の効果（画面座標）
    fx(x, y, c, w, h) { for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) fxs.push([Math.round(x) + i, Math.round(y) + j, c]); },
    fxAt(x, y, z, c, w, h) { const p = S.P(x, y, z); S.fx(p[0], p[1], c, w, h); },
    fxLine(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    ring(x, y, z, r, c) {
      const p = S.P(x, y, z), n = Math.max(8, Math.round(r * 7));
      for (let i = 0; i < n; i++) S.fx(p[0] + Math.cos(i / n * 6.2832) * r, p[1] + Math.sin(i / n * 6.2832) * r, c);
    },
    spark(x, y, z, r, c, c2) {
      const p = S.P(x, y, z), X = Math.round(p[0]), Y = Math.round(p[1]);
      S.fx(X, Y, c2 || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : c2 || WHITE;
        S.fx(X - k, Y, q); S.fx(X + k, Y, q); S.fx(X, Y - k, q); S.fx(X, Y + k, q);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;
  const shade = l => l > 0.88 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.5 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hcut = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let lo = -1e9, hi = 1e9, face = 0, bi = -1;
    if (p.k === 0) {
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
      if (Math.abs(dz) > 1e-9) {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        if (za > lo) lo = za;
        if (zb < hi) { hi = zb; face = 1; }
      } else if (oz < q[2] || oz > q[3]) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
    }
    hcut = false;
    const cl = p.cl;
    if (cl) {
      for (let i = 0; i < cl.length; i += 4) {
        const den = cl[i] * dx + cl[i + 1] * dy + cl[i + 2] * dz, num = cl[i + 3] - (cl[i] * ox + cl[i + 1] * oy + cl[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; face = 2; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
    }
    if (hi < lo) return false;
    const s = hi;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    if (face === 2) { hnx = cl[bi]; hny = cl[bi + 1]; hnz = cl[bi + 2]; hcut = true; }
    else if (p.k === 0) { hnx = p.pl[bi]; hny = p.pl[bi + 1]; hnz = p.pl[bi + 2]; }
    else if (p.k === 1) {
      if (face === 1) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const q = p.q, x = hlx - q[0], y = hly - q[1], r = q[4] + q[5] * (hlz - q[2]), l = Math.hypot(x, y, q[5] * r) || 1;
        hnx = x / l; hny = y / l; hnz = -q[5] * r / l;
      }
    } else {
      const c = p.c, e = p.e, nx = (hlx - c[0]) / e[0] / e[0], ny = (hly - c[1]) / e[1] / e[1], nz = (hlz - c[2]) / e[2] / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    return true;
  }

  function cast(p, gh) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const m = p.M;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const i = y * size + x, dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i] && (!gh || col[i])) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
        let r = p.mat;
        if (p.pat) {
          r = p.pat(hlx, hly, hlz, hnx, hny, hnz, hcut, x, y);
          if (!r) continue;
        }
        const c = r[shade(nx * LX + ny * LY + nz * LZ)];
        if (gh) { px[i] = c; continue; }
        dep[i] = dv; oid[i] = p.id; col[i] = c; lin[i] = r[0];
      }
    }
  }

  const tools = { C, S, one, WHITE, ramp, clamp, ease, Rx, Ry, Rz, mul };

  const cache = [];
  function render(f) {
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); return; }
    prims = []; ghosts = []; dots = []; fxs = []; M = null; T = null; ghost = false;
    build.draw(f, tools);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) cast(p, false);
    for (const d of dots) {
      if (d[0] < 2 || d[1] < 2 || d[0] > size - 3 || d[1] > size - 3) continue;
      const i = d[1] * size + d[0];
      if (d[2] < dep[i]) continue;
      if (!col[i]) { lin[i] = d[3]; dep[i] = d[2]; }
      col[i] = d[3];
    }
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const p of ghosts) cast(p, true);
    for (const q of fxs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    cache[f] = px.slice();
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
}
  return engine(build, 80, 40, 60, 0.831);
})();
return fulgurite_iso;
},
function(){
const vein_viewer_iso = (() => {
  // 血管を映す光の装置　12fps・48コマ（2:1アイソメトリック立体）
  const build = {
  pal: {"skin":"#ffc291","lit":"#8fd97a","vein":"#14583a","body":"#e6ebf6","trim":"#939db5","dark":"#3b3f55","green":"#4fdc5c","pale":"#d8ff8a","screen":"#1d2a5e"},
  draw: function draw(f, t) {
  const { C, S, one } = t;
  const lx = Math.round(1 + 12 * Math.sin(f * Math.PI * 2 / 48));
  const veins = [
    [-28, 0, -18, -1], [-18, -1, -9, 3], [-9, 3, 2, 0], [2, 0, 12, 2], [12, 2, 21, -2],
    [-18, -1, -12, -6], [-12, -6, -2, -5], [-9, 3, -4, 7], [2, 0, 8, -6], [12, 2, 20, 4], [-2, -5, 5, -8], [-22, 0, -16, 6]
  ];
  const near = (x, y) => veins.some(([ax, ay, bx, by]) => {
    const dx = bx - ax, dy = by - ay;
    let k = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy);
    k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy + Math.sin(x / 2.4) * 0.7 - y) < 0.95;
  });
  const skin = (x, y, z, nx, ny, nz) => {
    if (Math.abs(x - lx) >= 12) return C.skin;
    return z > 3 && near(x, y - (z > 9 ? 0 : 1)) ? one(C.vein[2]) : C.lit;
  };
  S.ell(-20, 0, 6, 15, 10.5, 8, C.skin, skin);
  S.ell(-6, 0, 6, 15, 9.6, 7.4, C.skin, skin);
  S.ell(8, 0, 5.4, 14, 8, 6.4, C.skin, skin);
  S.ell(20, 0, 5, 8, 8.6, 5, C.skin, skin);
  for (const [y, l] of [[-5.4, 31], [-1.8, 33], [1.8, 32.4], [5.4, 30]]) S.rod([23, y, 4.6], [l, y, 2.8], 2.1, 1.9, C.skin);
  S.rod([17, 7, 4], [24, 13, 2.6], 2.6, 2.1, C.skin);
  // 緑の光
  S.ghost(true);
  S.cyl(lx, 0, 13, 33, 12, 5.5, one(C.green[3]), (x, y, z, nx, ny, nz, c, px, py) => (px + py * 2) % 4 === 0 ? one(C.green[z < 22 ? 3 : 2]) : null);
  S.ghost(false);
  // 支柱と装置
  S.cyl(2, -16, -3, 0, 7, 6, C.trim);
  S.rod([2, -16, 0], [2, -16, 42], 1.5, 1.5, C.trim);
  S.rod([2, -16, 42], [lx, -3, 41], 1.7, 1.7, C.body);
  S.ell(2, -16, 42, 2.8, 2.8, 2.8, C.dark);
  S.box(lx, 0, 38.5, 10, 7, 4.6, C.body, (x, y, z, nx, ny, nz) => {
    if (ny > 0.5) {
      const u = x - lx;
      if (u > -8 && u < 3 && z > 36 && z < 41.5) return Math.abs(z - 38.6 - Math.sin(u * 1.1) * 1.2) < 0.7 ? one(C.green[2]) : one(C.screen[2]);
      if (u > 4.6 && u < 7.4 && z > 37 && z < 40) return one((f % 12 < 6 ? C.green[3] : C.green[1]));
    }
    return nz > 0.5 && Math.abs(x - lx) < 7 && Math.abs(y) < 4 ? C.trim : C.body;
  });
  S.box(lx, 0, 32.8, 7, 5, 1.4, C.dark);
  S.box(lx, 0, 31.4, 5.4, 3.6, 0.6, one(C.green[3]));
  S.line([lx - 9, -9, 14], [lx + 9, -9, 14], C.pale[2], 0);
  S.spark(lx, Math.sin(f / 3) * 6, 15, 1, C.pale[2]);
}
  };
  function engine(build, size, OX, OY, K) {
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 暗から明へ5段階。影は紫寄り、光は暖色寄り
  function ramp(h) {
    const b = rgb(h), D = [44, 22, 58], L = [255, 247, 224];
    return [mix(b, D, 0.55), mix(b, D, 0.28), b, mix(b, L, 0.24), mix(b, L, 0.6)].map(pack);
  }
  const C = {};
  for (const key in build.pal) C[key] = ramp(build.pal[key]);
  const one = c => [c, c, c, c, c];
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };

  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], ghosts = [], dots = [], fxs = [], M = null, T = null, ghost = false;
  const app = (m, t, x, y, z) => m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  function add(o) {
    o.M = M; o.t = T; o.id = prims.length + ghosts.length + 1;
    o.bc = app(M, T, o.c[0], o.c[1], o.c[2]);
    (ghost ? ghosts : prims).push(o);
  }
  // 凸多角形を2軸に取り、指定した軸方向に押し出した角柱
  function prism(axis, a0, a1, pts, mat, pat, cl) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let cu = 0, cv = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n); cu += p[0] / pts.length; cv += p[1] / pts.length;
    }
    const hiP = [0, 0, 0, a1], loP = [0, 0, 0, -a0];
    hiP[axis] = 1; loP[axis] = -1;
    pl.push(...hiP, ...loP);
    let r = 0;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0] - cu, p[1] - cv, (a1 - a0) / 2));
    const c = [0, 0, 0];
    c[u] = cu; c[v] = cv; c[axis] = (a0 + a1) / 2;
    add({ k: 0, pl, c, r, mat, pat, cl });
  }
  const S = {
    xf(m, pivot, move) {
      if (!m) { M = null; T = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [p[0] + v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), p[1] + v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), p[2] + v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    ghost(on) { ghost = on; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    hull(planes, c, r, mat, pat) { // planes: [nx,ny,nz,d] で n・p <= d の側が中身
      add({ k: 0, pl: planes.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, cl) {
      add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, cl });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cl) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const om = M, ot = T;
      const A = app(om, ot, a[0], a[1], a[2]), B = app(om, ot, b[0], b[1], b[2]);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.2) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; T = A;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      M = om; T = ot;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.7))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    P(x, y, z) { // 画面上の位置と奥行き
      const p = app(M, T, x, y, z);
      return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    dot(x, y, z, c, bias) { const p = S.P(x, y, z); dots.push([Math.floor(p[0]), Math.floor(p[1]), p[2] + (bias === undefined ? 2 : bias), c]); },
    line(a, b, c, bias) {
      const p = S.P(a[0], a[1], a[2]), q = S.P(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        dots.push([Math.floor(p[0] + (q[0] - p[0]) * k), Math.floor(p[1] + (q[1] - p[1]) * k), p[2] + (q[2] - p[2]) * k + (bias === undefined ? 2 : bias), c]);
      }
    },
    // 以下は輪郭を付けない手前の効果（画面座標）
    fx(x, y, c, w, h) { for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) fxs.push([Math.round(x) + i, Math.round(y) + j, c]); },
    fxAt(x, y, z, c, w, h) { const p = S.P(x, y, z); S.fx(p[0], p[1], c, w, h); },
    fxLine(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    ring(x, y, z, r, c) {
      const p = S.P(x, y, z), n = Math.max(8, Math.round(r * 7));
      for (let i = 0; i < n; i++) S.fx(p[0] + Math.cos(i / n * 6.2832) * r, p[1] + Math.sin(i / n * 6.2832) * r, c);
    },
    spark(x, y, z, r, c, c2) {
      const p = S.P(x, y, z), X = Math.round(p[0]), Y = Math.round(p[1]);
      S.fx(X, Y, c2 || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : c2 || WHITE;
        S.fx(X - k, Y, q); S.fx(X + k, Y, q); S.fx(X, Y - k, q); S.fx(X, Y + k, q);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;
  const shade = l => l > 0.88 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.5 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hcut = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let lo = -1e9, hi = 1e9, face = 0, bi = -1;
    if (p.k === 0) {
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
      if (Math.abs(dz) > 1e-9) {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        if (za > lo) lo = za;
        if (zb < hi) { hi = zb; face = 1; }
      } else if (oz < q[2] || oz > q[3]) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
    }
    hcut = false;
    const cl = p.cl;
    if (cl) {
      for (let i = 0; i < cl.length; i += 4) {
        const den = cl[i] * dx + cl[i + 1] * dy + cl[i + 2] * dz, num = cl[i + 3] - (cl[i] * ox + cl[i + 1] * oy + cl[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; face = 2; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
    }
    if (hi < lo) return false;
    const s = hi;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    if (face === 2) { hnx = cl[bi]; hny = cl[bi + 1]; hnz = cl[bi + 2]; hcut = true; }
    else if (p.k === 0) { hnx = p.pl[bi]; hny = p.pl[bi + 1]; hnz = p.pl[bi + 2]; }
    else if (p.k === 1) {
      if (face === 1) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const q = p.q, x = hlx - q[0], y = hly - q[1], r = q[4] + q[5] * (hlz - q[2]), l = Math.hypot(x, y, q[5] * r) || 1;
        hnx = x / l; hny = y / l; hnz = -q[5] * r / l;
      }
    } else {
      const c = p.c, e = p.e, nx = (hlx - c[0]) / e[0] / e[0], ny = (hly - c[1]) / e[1] / e[1], nz = (hlz - c[2]) / e[2] / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    return true;
  }

  function cast(p, gh) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const m = p.M;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const i = y * size + x, dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i] && (!gh || col[i])) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
        let r = p.mat;
        if (p.pat) {
          r = p.pat(hlx, hly, hlz, hnx, hny, hnz, hcut, x, y);
          if (!r) continue;
        }
        const c = r[shade(nx * LX + ny * LY + nz * LZ)];
        if (gh) { px[i] = c; continue; }
        dep[i] = dv; oid[i] = p.id; col[i] = c; lin[i] = r[0];
      }
    }
  }

  const tools = { C, S, one, WHITE, ramp, clamp, ease, Rx, Ry, Rz, mul };

  const cache = [];
  function render(f) {
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); return; }
    prims = []; ghosts = []; dots = []; fxs = []; M = null; T = null; ghost = false;
    build.draw(f, tools);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) cast(p, false);
    for (const d of dots) {
      if (d[0] < 2 || d[1] < 2 || d[0] > size - 3 || d[1] > size - 3) continue;
      const i = d[1] * size + d[0];
      if (d[2] < dep[i]) continue;
      if (!col[i]) { lin[i] = d[3]; dep[i] = d[2]; }
      col[i] = d[3];
    }
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const p of ghosts) cast(p, true);
    for (const q of fxs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    cache[f] = px.slice();
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
}
  return engine(build, 80, 40, 57, 0.873);
})();
return vein_viewer_iso;
},
function(){
const rosin_lump_iso = (() => {
  // 琥珀色の松やに塊　12fps・48コマ（2:1アイソメトリック立体）
  const build = {
  pal: {"amber":"#f4901c","gold":"#ffb82e","pale":"#ffd86a","deep":"#cf6a14","edge":"#fff09a","powder":"#f3ece0","chip":"#ffa62e","white":"#fffaf0"},
  draw: function draw(f, t) {
  const { C, S, one } = t;
  const raw = [[1, 0.15, 0.1, 17], [0.1, 1, 0.05, 15.5], [0, 0.1, 1, 22], [0.75, 0.7, 0.35, 18.5], [0.8, -0.2, 0.65, 20], [-0.15, 0.75, 0.7, 20], [0.5, 0.5, 0.75, 22.5], [-0.9, 0.3, 0.4, 16], [0.3, -0.85, 0.5, 15], [-0.6, -0.6, 0.6, 15], [-1, -0.1, -0.1, 18], [0, -1, -0.1, 14], [0, 0, -1, 0], [0.9, 0.5, -0.45, 17], [-0.5, 0.9, -0.1, 16], [-0.55, 0.3, 0.85, 20.5]];
  const planes = raw.map(([a, b, c, d]) => { const l = Math.hypot(a, b, c); return [a / l, b / l, c / l, d]; });
  const hues = [C.deep, C.amber, C.pale, C.gold, C.pale, C.amber, C.gold, C.deep, C.gold, C.amber, C.deep, C.deep, C.deep, C.deep, C.amber, C.pale];
  const sweep = (f % 24) * 4.6 - 52;
  S.hull(planes, [0, 0, 9], 28, C.amber, (x, y, z, nx, ny, nz) => {
    let face = 0, second = 9;
    for (let i = 0; i < planes.length; i++) {
      const P = planes[i];
      if (P[0] === nx && P[1] === ny && P[2] === nz) { face = i; continue; }
      const d = P[3] - (P[0] * x + P[1] * y + P[2] * z);
      if (d < second) second = d;
    }
    const s = x - y + z * 0.5 - sweep;
    if (s > 0 && s < 2.4) return one(C.white[2]);
    if (s >= 2.4 && s < 4.4) return C.edge;
    if (second < 0.75) return C.edge;
    return hues[face];
  });
  S.dot(8, 17, 9, t.WHITE, 8); S.dot(9, 17, 9, C.edge[2], 8); S.dot(2, 17, 6, C.edge[2], 8); S.dot(18, 3, 8, C.pale[2], 8);
  // 落ちる小片
  const fall = f >= 20 && f < 44, k = f - 20;
  const x = fall ? 15 + Math.min(7, k * 0.8) : 13;
  const y = fall ? -4 + Math.min(17, k * 1.6) : -4;
  const z = fall ? 31 - Math.min(27, k * k * 0.35) : 25;
  const z2 = f >= 44 ? (f - 43) / 5 : 1;
  const a = fall ? Math.min(3.1, k * 0.4) : 0;
  S.xf(t.mul(t.Ry(a), t.Rz(a * 0.6)), [x, y, z]);
  S.hull([[0.7, 0, 0.7, 0], [-0.7, 0.2, 0.68, 0], [0, 0.9, 0.44, 0], [0, -0.9, 0.44, 0], [0, 0, -1, 0]].map(([p, q, r]) => [p, q, r, p * x + q * y + r * z + 3.8 * z2]), [x, y, z], 9 * z2, C.gold, (px, py, pz, nx) => (nx > 0.3 ? C.amber : C.pale));
  S.xf(null);
  if (f >= 19 && f < 23) S.spark(13, -2, 28, 23 - f, C.gold[3]);
  // 白い粉
  S.ell(-4, 21, 0, 9, 8, 6, C.powder, null, [0, 0, -1, 0]);
  S.ell(5, 23, 0, 6, 5, 3.6, C.powder, null, [0, 0, -1, 0]);
  for (const [px, py] of [[-15, 20], [-11, 25], [12, 22], [16, 18], [1, 29]]) S.box(px, py, 0.8, 1.2, 1.2, 0.8, C.powder);
  if (f % 16 < 6) S.spark(-12, 0, 27, f % 16 < 3 ? 3 : 2, C.gold[3]);
}
  };
  function engine(build, size, OX, OY, K) {
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 暗から明へ5段階。影は紫寄り、光は暖色寄り
  function ramp(h) {
    const b = rgb(h), D = [44, 22, 58], L = [255, 247, 224];
    return [mix(b, D, 0.55), mix(b, D, 0.28), b, mix(b, L, 0.24), mix(b, L, 0.6)].map(pack);
  }
  const C = {};
  for (const key in build.pal) C[key] = ramp(build.pal[key]);
  const one = c => [c, c, c, c, c];
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };

  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], ghosts = [], dots = [], fxs = [], M = null, T = null, ghost = false;
  const app = (m, t, x, y, z) => m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  function add(o) {
    o.M = M; o.t = T; o.id = prims.length + ghosts.length + 1;
    o.bc = app(M, T, o.c[0], o.c[1], o.c[2]);
    (ghost ? ghosts : prims).push(o);
  }
  // 凸多角形を2軸に取り、指定した軸方向に押し出した角柱
  function prism(axis, a0, a1, pts, mat, pat, cl) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let cu = 0, cv = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n); cu += p[0] / pts.length; cv += p[1] / pts.length;
    }
    const hiP = [0, 0, 0, a1], loP = [0, 0, 0, -a0];
    hiP[axis] = 1; loP[axis] = -1;
    pl.push(...hiP, ...loP);
    let r = 0;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0] - cu, p[1] - cv, (a1 - a0) / 2));
    const c = [0, 0, 0];
    c[u] = cu; c[v] = cv; c[axis] = (a0 + a1) / 2;
    add({ k: 0, pl, c, r, mat, pat, cl });
  }
  const S = {
    xf(m, pivot, move) {
      if (!m) { M = null; T = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [p[0] + v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), p[1] + v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), p[2] + v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    ghost(on) { ghost = on; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    hull(planes, c, r, mat, pat) { // planes: [nx,ny,nz,d] で n・p <= d の側が中身
      add({ k: 0, pl: planes.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, cl) {
      add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, cl });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cl) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const om = M, ot = T;
      const A = app(om, ot, a[0], a[1], a[2]), B = app(om, ot, b[0], b[1], b[2]);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.2) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; T = A;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      M = om; T = ot;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.7))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    P(x, y, z) { // 画面上の位置と奥行き
      const p = app(M, T, x, y, z);
      return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    dot(x, y, z, c, bias) { const p = S.P(x, y, z); dots.push([Math.floor(p[0]), Math.floor(p[1]), p[2] + (bias === undefined ? 2 : bias), c]); },
    line(a, b, c, bias) {
      const p = S.P(a[0], a[1], a[2]), q = S.P(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        dots.push([Math.floor(p[0] + (q[0] - p[0]) * k), Math.floor(p[1] + (q[1] - p[1]) * k), p[2] + (q[2] - p[2]) * k + (bias === undefined ? 2 : bias), c]);
      }
    },
    // 以下は輪郭を付けない手前の効果（画面座標）
    fx(x, y, c, w, h) { for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) fxs.push([Math.round(x) + i, Math.round(y) + j, c]); },
    fxAt(x, y, z, c, w, h) { const p = S.P(x, y, z); S.fx(p[0], p[1], c, w, h); },
    fxLine(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    ring(x, y, z, r, c) {
      const p = S.P(x, y, z), n = Math.max(8, Math.round(r * 7));
      for (let i = 0; i < n; i++) S.fx(p[0] + Math.cos(i / n * 6.2832) * r, p[1] + Math.sin(i / n * 6.2832) * r, c);
    },
    spark(x, y, z, r, c, c2) {
      const p = S.P(x, y, z), X = Math.round(p[0]), Y = Math.round(p[1]);
      S.fx(X, Y, c2 || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : c2 || WHITE;
        S.fx(X - k, Y, q); S.fx(X + k, Y, q); S.fx(X, Y - k, q); S.fx(X, Y + k, q);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;
  const shade = l => l > 0.88 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.5 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hcut = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let lo = -1e9, hi = 1e9, face = 0, bi = -1;
    if (p.k === 0) {
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
      if (Math.abs(dz) > 1e-9) {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        if (za > lo) lo = za;
        if (zb < hi) { hi = zb; face = 1; }
      } else if (oz < q[2] || oz > q[3]) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
    }
    hcut = false;
    const cl = p.cl;
    if (cl) {
      for (let i = 0; i < cl.length; i += 4) {
        const den = cl[i] * dx + cl[i + 1] * dy + cl[i + 2] * dz, num = cl[i + 3] - (cl[i] * ox + cl[i + 1] * oy + cl[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; face = 2; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
    }
    if (hi < lo) return false;
    const s = hi;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    if (face === 2) { hnx = cl[bi]; hny = cl[bi + 1]; hnz = cl[bi + 2]; hcut = true; }
    else if (p.k === 0) { hnx = p.pl[bi]; hny = p.pl[bi + 1]; hnz = p.pl[bi + 2]; }
    else if (p.k === 1) {
      if (face === 1) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const q = p.q, x = hlx - q[0], y = hly - q[1], r = q[4] + q[5] * (hlz - q[2]), l = Math.hypot(x, y, q[5] * r) || 1;
        hnx = x / l; hny = y / l; hnz = -q[5] * r / l;
      }
    } else {
      const c = p.c, e = p.e, nx = (hlx - c[0]) / e[0] / e[0], ny = (hly - c[1]) / e[1] / e[1], nz = (hlz - c[2]) / e[2] / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    return true;
  }

  function cast(p, gh) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const m = p.M;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const i = y * size + x, dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i] && (!gh || col[i])) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
        let r = p.mat;
        if (p.pat) {
          r = p.pat(hlx, hly, hlz, hnx, hny, hnz, hcut, x, y);
          if (!r) continue;
        }
        const c = r[shade(nx * LX + ny * LY + nz * LZ)];
        if (gh) { px[i] = c; continue; }
        dep[i] = dv; oid[i] = p.id; col[i] = c; lin[i] = r[0];
      }
    }
  }

  const tools = { C, S, one, WHITE, ramp, clamp, ease, Rx, Ry, Rz, mul };

  const cache = [];
  function render(f) {
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); return; }
    prims = []; ghosts = []; dots = []; fxs = []; M = null; T = null; ghost = false;
    build.draw(f, tools);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) cast(p, false);
    for (const d of dots) {
      if (d[0] < 2 || d[1] < 2 || d[0] > size - 3 || d[1] > size - 3) continue;
      const i = d[1] * size + d[0];
      if (d[2] < dep[i]) continue;
      if (!col[i]) { lin[i] = d[3]; dep[i] = d[2]; }
      col[i] = d[3];
    }
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const p of ghosts) cast(p, true);
    for (const q of fxs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    cache[f] = px.slice();
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
}
  return engine(build, 80, 43, 48, 0.932);
})();
return rosin_lump_iso;
},
function(){
const glass_bottom_boat_iso = (() => {
  // 海中をのぞく遊覧船　12fps・48コマ（2:1アイソメトリック立体）
  const build = {
  pal: {"hull":"#2a52a0","white":"#f2f4fc","red":"#d02432","water":"#3d86d6","deep":"#2a68b8","foam":"#c4ecff","pole":"#aeb8d0","skin":"#ffc291","hair":"#733828","orange":"#ff8a1e","green":"#4cb45a","pink":"#ff7ab0","yellow":"#ffd23d","sand":"#e8c07c","ink":"#251728","glass":"#72bdf2"},
  draw: function draw(f, t) {
  const { C, S, one } = t;
  const ph = f * Math.PI * 2 / 48, b = Math.sin(ph) * 1.4;
  const tri = (u, v, cx, cy, dir) => {
    const du = (u - cx) * dir, dv = v - cy;
    if ((du / 4.6) * (du / 4.6) + (dv / 2.8) * (dv / 2.8) <= 1) {
      if (du > 1.6 && du < 3 && dv > 0 && dv < 1.4) return C.ink;
      return du > -1.4 && du < 0 ? C.white : 1;
    }
    return du < -3 && du > -7.4 && Math.abs(dv) < -du - 3.6 ? 1 : 0;
  };
  const fishes = [[18, 11, 1, C.orange, 56 / 48 * 0.82], [40, 6.4, -1, C.yellow, 56 / 48 * 0.82], [4, 12.5, -1, C.pink, 56 / 48 * 0.82]];
  const windowTex = (u, v) => {
    for (const [off, y, dir, col, sp] of fishes) {
      const x = dir > 0 ? -28 + ((f * sp + off) % 56) : 28 - ((f * sp + off) % 56);
      const m = tri(u, v, x, y, dir);
      if (m) return m === 1 ? col : m;
    }
    if (v < 4.2 + (Math.abs(u % 7) < 3 ? 1 : 0)) return C.sand;
    for (const [cx, col] of [[-15, C.pink], [13, C.orange]]) {
      const du = Math.abs(u - cx), dv = v - 4;
      if (du < 1 && dv < 9) return col;
      if (Math.abs(du - (dv - 2)) < 1 && du < 5 && dv > 2) return col;
    }
    for (const cx of [-6, 5, 19]) if (dv(v) && Math.abs(u - cx - Math.sin(v / 1.5 + ph * 2 + cx)) < 0.8) return C.green;
    return v > 13 ? C.glass : C.water;
  };
  function dv(v) { return v < 11; }
  S.ypr(-11, 11, [[-27, 20], [29, 20], [23, 0], [-21, 0]], C.hull, (x, y, z, nx, ny, nz) => {
    const zz = z - b;
    if (nz > 0.5) return C.sand;
    if (ny > 0.5 && x > -21 && x < 22 && zz > 2.5 && zz < 16) {
      if (x < -19.6 || x > 20.6 || zz < 3.6 || zz > 14.9 || Math.abs(x + 0.5) < 0.8) return one(C.white[1]);
      return one(windowTex(x, zz)[2]);
    }
    if (zz > 17.6) return C.white;
    if (zz > 16) return C.red;
    return C.hull;
  });
  S.zpr(0, 20, [[29, -11], [37, 0], [29, 11], [23, 0]], C.hull, (x, y, z) => (z > 17.6 ? C.white : z > 16 ? C.red : C.hull));
  // 乗客と屋根
  for (const [x, shirt, hair] of [[-15, C.orange, C.hair], [0, C.green, C.yellow], [14, C.pink, C.hair]]) {
    S.cyl(x, 4, 20 + b, 27 + b, 4.6, 3.8, shirt);
    S.ell(x, 4, 31 + b, 4.8, 4.8, 4.8, C.skin);
    S.ell(x - 0.6, 3.4, 32.8 + b, 5.2, 5.2, 3.8, hair, (px, py, pz) => px + py > x + 4 && pz < 34.4 + b ? null : hair);
    S.dot(x + 1, 9, 31 + b, C.ink[0], 6); S.dot(x + 4, 7, 31 + b, C.ink[0], 6);
  }
  for (const x of [-23, 24]) for (const y of [-9, 9]) S.rod([x, y, 19 + b], [x, y, 46 + b], 1, 1, C.pole);
  const stripe = (x) => (Math.floor((x + 100) / 6) % 2 ? C.red : C.white);
  S.box(0.5, 0, 47 + b, 27, 12, 1.4, C.white, x => stripe(x));
  S.ypr(-9, 9, [[-22, 48 + b], [23, 48 + b], [18, 52 + b], [-17, 52 + b]], C.white, x => stripe(x));
  // 波
  for (let i = 0; i < 24; i++) {
    const x = -30 + i * 3, y = 13 + Math.sin(i) * 0.6;
    const z = 1 + Math.sin(i / 1.6 - ph * 3) * 1.2;
    if (x > -20 && x < 20) { if ((i + Math.floor(f / 3)) % 4 < 2) S.ell(x, y, z, 2.4, 1.8, 1.4, C.foam); }
    else S.ell(x, y - 1, z + 1.4, 3.6, 3.2, 3, C.water, (px, py, pz) => (pz > z + 2.8 ? C.foam : C.water));
  }
  S.ell(35, 4, 2 + Math.sin(ph * 3), 4.6, 4.6, 3, C.water, (px, py, pz) => (pz > 3 ? C.foam : C.water));
  S.ell(-27, 8, 2 + Math.cos(ph * 3), 4.6, 4.6, 3, C.water, (px, py, pz) => (pz > 3 ? C.foam : C.water));
  if (f % 24 < 8) S.spark(30, -4, 32 + b, 2, C.yellow[2]);
}
  };
  function engine(build, size, OX, OY, K) {
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 暗から明へ5段階。影は紫寄り、光は暖色寄り
  function ramp(h) {
    const b = rgb(h), D = [44, 22, 58], L = [255, 247, 224];
    return [mix(b, D, 0.55), mix(b, D, 0.28), b, mix(b, L, 0.24), mix(b, L, 0.6)].map(pack);
  }
  const C = {};
  for (const key in build.pal) C[key] = ramp(build.pal[key]);
  const one = c => [c, c, c, c, c];
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };

  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], ghosts = [], dots = [], fxs = [], M = null, T = null, ghost = false;
  const app = (m, t, x, y, z) => m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  function add(o) {
    o.M = M; o.t = T; o.id = prims.length + ghosts.length + 1;
    o.bc = app(M, T, o.c[0], o.c[1], o.c[2]);
    (ghost ? ghosts : prims).push(o);
  }
  // 凸多角形を2軸に取り、指定した軸方向に押し出した角柱
  function prism(axis, a0, a1, pts, mat, pat, cl) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let cu = 0, cv = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n); cu += p[0] / pts.length; cv += p[1] / pts.length;
    }
    const hiP = [0, 0, 0, a1], loP = [0, 0, 0, -a0];
    hiP[axis] = 1; loP[axis] = -1;
    pl.push(...hiP, ...loP);
    let r = 0;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0] - cu, p[1] - cv, (a1 - a0) / 2));
    const c = [0, 0, 0];
    c[u] = cu; c[v] = cv; c[axis] = (a0 + a1) / 2;
    add({ k: 0, pl, c, r, mat, pat, cl });
  }
  const S = {
    xf(m, pivot, move) {
      if (!m) { M = null; T = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [p[0] + v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), p[1] + v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), p[2] + v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    ghost(on) { ghost = on; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    hull(planes, c, r, mat, pat) { // planes: [nx,ny,nz,d] で n・p <= d の側が中身
      add({ k: 0, pl: planes.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, cl) {
      add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, cl });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cl) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const om = M, ot = T;
      const A = app(om, ot, a[0], a[1], a[2]), B = app(om, ot, b[0], b[1], b[2]);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.2) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; T = A;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      M = om; T = ot;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.7))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    P(x, y, z) { // 画面上の位置と奥行き
      const p = app(M, T, x, y, z);
      return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    dot(x, y, z, c, bias) { const p = S.P(x, y, z); dots.push([Math.floor(p[0]), Math.floor(p[1]), p[2] + (bias === undefined ? 2 : bias), c]); },
    line(a, b, c, bias) {
      const p = S.P(a[0], a[1], a[2]), q = S.P(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        dots.push([Math.floor(p[0] + (q[0] - p[0]) * k), Math.floor(p[1] + (q[1] - p[1]) * k), p[2] + (q[2] - p[2]) * k + (bias === undefined ? 2 : bias), c]);
      }
    },
    // 以下は輪郭を付けない手前の効果（画面座標）
    fx(x, y, c, w, h) { for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) fxs.push([Math.round(x) + i, Math.round(y) + j, c]); },
    fxAt(x, y, z, c, w, h) { const p = S.P(x, y, z); S.fx(p[0], p[1], c, w, h); },
    fxLine(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    ring(x, y, z, r, c) {
      const p = S.P(x, y, z), n = Math.max(8, Math.round(r * 7));
      for (let i = 0; i < n; i++) S.fx(p[0] + Math.cos(i / n * 6.2832) * r, p[1] + Math.sin(i / n * 6.2832) * r, c);
    },
    spark(x, y, z, r, c, c2) {
      const p = S.P(x, y, z), X = Math.round(p[0]), Y = Math.round(p[1]);
      S.fx(X, Y, c2 || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : c2 || WHITE;
        S.fx(X - k, Y, q); S.fx(X + k, Y, q); S.fx(X, Y - k, q); S.fx(X, Y + k, q);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;
  const shade = l => l > 0.88 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.5 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hcut = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let lo = -1e9, hi = 1e9, face = 0, bi = -1;
    if (p.k === 0) {
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
      if (Math.abs(dz) > 1e-9) {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        if (za > lo) lo = za;
        if (zb < hi) { hi = zb; face = 1; }
      } else if (oz < q[2] || oz > q[3]) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
    }
    hcut = false;
    const cl = p.cl;
    if (cl) {
      for (let i = 0; i < cl.length; i += 4) {
        const den = cl[i] * dx + cl[i + 1] * dy + cl[i + 2] * dz, num = cl[i + 3] - (cl[i] * ox + cl[i + 1] * oy + cl[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; face = 2; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
    }
    if (hi < lo) return false;
    const s = hi;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    if (face === 2) { hnx = cl[bi]; hny = cl[bi + 1]; hnz = cl[bi + 2]; hcut = true; }
    else if (p.k === 0) { hnx = p.pl[bi]; hny = p.pl[bi + 1]; hnz = p.pl[bi + 2]; }
    else if (p.k === 1) {
      if (face === 1) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const q = p.q, x = hlx - q[0], y = hly - q[1], r = q[4] + q[5] * (hlz - q[2]), l = Math.hypot(x, y, q[5] * r) || 1;
        hnx = x / l; hny = y / l; hnz = -q[5] * r / l;
      }
    } else {
      const c = p.c, e = p.e, nx = (hlx - c[0]) / e[0] / e[0], ny = (hly - c[1]) / e[1] / e[1], nz = (hlz - c[2]) / e[2] / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    return true;
  }

  function cast(p, gh) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const m = p.M;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const i = y * size + x, dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i] && (!gh || col[i])) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
        let r = p.mat;
        if (p.pat) {
          r = p.pat(hlx, hly, hlz, hnx, hny, hnz, hcut, x, y);
          if (!r) continue;
        }
        const c = r[shade(nx * LX + ny * LY + nz * LZ)];
        if (gh) { px[i] = c; continue; }
        dep[i] = dv; oid[i] = p.id; col[i] = c; lin[i] = r[0];
      }
    }
  }

  const tools = { C, S, one, WHITE, ramp, clamp, ease, Rx, Ry, Rz, mul };

  const cache = [];
  function render(f) {
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); return; }
    prims = []; ghosts = []; dots = []; fxs = []; M = null; T = null; ghost = false;
    build.draw(f, tools);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) cast(p, false);
    for (const d of dots) {
      if (d[0] < 2 || d[1] < 2 || d[0] > size - 3 || d[1] > size - 3) continue;
      const i = d[1] * size + d[0];
      if (d[2] < dep[i]) continue;
      if (!col[i]) { lin[i] = d[3]; dep[i] = d[2]; }
      col[i] = d[3];
    }
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const p of ghosts) cast(p, true);
    for (const q of fxs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    cache[f] = px.slice();
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
}
  return engine(build, 80, 43, 55, 0.697);
})();
return glass_bottom_boat_iso;
},
function(){
const bowling_hall_iso = (() => {
  // 巨大ピンのボウリング場　12fps・48コマ（2:1アイソメトリック立体）
  const build = {
  pal: {"wall":"#f1e6d4","roof":"#3d86d6","trim":"#2a52a0","base":"#939db5","door":"#636b85","glass":"#8fd0f6","win":"#ffd86a","frame":"#733828","red":"#d02432","pin":"#f6f4fc","lamp":"#ffc22e","off":"#7d52b8","blue":"#2a68c8","ink":"#251728"},
  draw: function draw(f, t) {
  const { C, S, one } = t;
  S.box(1, 1, -1.5, 27, 19, 1.5, C.base);
  S.box(0, 0, 9, 23, 14, 9, C.wall, (x, y, z, nx, ny, nz) => {
    if (ny > 0.5) {
      if (Math.abs(x) < 7 && z < 13) {
        if (Math.abs(x) > 5.8 || z > 11.8 || Math.abs(x) < 0.7) return C.door;
        if (z > 5 && z < 6.4 && Math.abs(x) < 3) return C.lamp;
        return C.glass;
      }
      if (Math.abs(Math.abs(x) - 15) < 5 && z > 4 && z < 12) return Math.abs(Math.abs(x) - 15) < 0.7 ? C.frame : C.win;
      if (z > 14.6 && z < 17) return Math.floor((x + 40) / 3) % 2 ? C.red : C.wall;
    }
    if (nx > 0.5) {
      if (Math.abs(Math.abs(y) - 6) < 3.6 && z > 4 && z < 12) return Math.abs(Math.abs(y) - 6) < 0.7 ? C.frame : C.win;
      if (z > 14.6 && z < 17) return Math.floor((y + 40) / 3) % 2 ? C.red : C.wall;
    }
    return C.wall;
  });
  S.box(0, 0, 20.5, 25, 16, 2.6, C.roof, (x, y, z, nx, ny, nz) => nz > 0.5 && (Math.abs(x) > 22.5 || Math.abs(y) > 13.5) ? C.trim : C.roof);
  S.cyl(-3, -2, 23, 26, 10, 9, C.base);
  S.ell(-3, -2, 36, 10, 10, 12, C.pin);
  S.cyl(-3, -2, 44, 53, 5.2, 4.4, C.pin, (x, y, z) => (z > 46 && z < 48) || (z > 49.5 && z < 51.5) ? C.red : C.pin);
  S.ell(-3, -2, 56, 6, 6, 6, C.pin);
  S.dot(-4, 3, 59, t.WHITE, 8);
  // 玉の形の灯り
  const head = Math.floor(f / 4) % 12;
  const lamps = [[-21, 16.4], [-13, 16.4], [-5, 16.4], [3, 16.4], [11, 16.4], [19, 16.4], [25.4, 8], [25.4, -2]];
  lamps.forEach(([x, y], n) => {
    const d = (head - n + 12) % 12, on = d < 3;
    S.ell(x, y, 24.4, 2.4, 2.4, 2.4, on ? C.lamp : C.off);
    const hole = on ? C.frame[2] : C.off[0];
    S.dot(x, y + 1.8, 25.6, hole, 5);
    if (d === 0) S.spark(x, y, 30, 1, C.lamp[2], C.lamp[4]);
  });
  // 両脇の球の飾り
  for (const [x, y, c, off] of [[-25, 16, C.red, 0], [25, -15, C.blue, 24]]) {
    S.cyl(x, y, 0, 24, 1.3, 1.3, C.base);
    S.ell(x, y, 29, 5.6, 5.6, 5.6, c);
    const a = (f + off) * Math.PI / 12;
    for (const q of [0, 2.1, 4.2]) {
      const u = Math.cos(a + q) * 2.2, v = Math.sin(a + q) * 2.2;
      S.dot(x + 3.2 + u * 0.7, y + 3.2 - u * 0.7, 31.6 + v, C.ink[0], 6);
    }
  }
  const k = f % 24;
  if (k < 8) S.spark(8, -10, 54, k < 4 ? 3 : 2, C.lamp[2], C.lamp[4]);
  else if (k > 11 && k < 20) S.spark(-16, 4, 48, k < 16 ? 2 : 3, C.lamp[2], C.lamp[4]);
}
  };
  function engine(build, size, OX, OY, K) {
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 暗から明へ5段階。影は紫寄り、光は暖色寄り
  function ramp(h) {
    const b = rgb(h), D = [44, 22, 58], L = [255, 247, 224];
    return [mix(b, D, 0.55), mix(b, D, 0.28), b, mix(b, L, 0.24), mix(b, L, 0.6)].map(pack);
  }
  const C = {};
  for (const key in build.pal) C[key] = ramp(build.pal[key]);
  const one = c => [c, c, c, c, c];
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };

  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], ghosts = [], dots = [], fxs = [], M = null, T = null, ghost = false;
  const app = (m, t, x, y, z) => m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  function add(o) {
    o.M = M; o.t = T; o.id = prims.length + ghosts.length + 1;
    o.bc = app(M, T, o.c[0], o.c[1], o.c[2]);
    (ghost ? ghosts : prims).push(o);
  }
  // 凸多角形を2軸に取り、指定した軸方向に押し出した角柱
  function prism(axis, a0, a1, pts, mat, pat, cl) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let cu = 0, cv = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n); cu += p[0] / pts.length; cv += p[1] / pts.length;
    }
    const hiP = [0, 0, 0, a1], loP = [0, 0, 0, -a0];
    hiP[axis] = 1; loP[axis] = -1;
    pl.push(...hiP, ...loP);
    let r = 0;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0] - cu, p[1] - cv, (a1 - a0) / 2));
    const c = [0, 0, 0];
    c[u] = cu; c[v] = cv; c[axis] = (a0 + a1) / 2;
    add({ k: 0, pl, c, r, mat, pat, cl });
  }
  const S = {
    xf(m, pivot, move) {
      if (!m) { M = null; T = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [p[0] + v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), p[1] + v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), p[2] + v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    ghost(on) { ghost = on; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    hull(planes, c, r, mat, pat) { // planes: [nx,ny,nz,d] で n・p <= d の側が中身
      add({ k: 0, pl: planes.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, cl) {
      add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, cl });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cl) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const om = M, ot = T;
      const A = app(om, ot, a[0], a[1], a[2]), B = app(om, ot, b[0], b[1], b[2]);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.2) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; T = A;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      M = om; T = ot;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.7))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    P(x, y, z) { // 画面上の位置と奥行き
      const p = app(M, T, x, y, z);
      return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    dot(x, y, z, c, bias) { const p = S.P(x, y, z); dots.push([Math.floor(p[0]), Math.floor(p[1]), p[2] + (bias === undefined ? 2 : bias), c]); },
    line(a, b, c, bias) {
      const p = S.P(a[0], a[1], a[2]), q = S.P(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        dots.push([Math.floor(p[0] + (q[0] - p[0]) * k), Math.floor(p[1] + (q[1] - p[1]) * k), p[2] + (q[2] - p[2]) * k + (bias === undefined ? 2 : bias), c]);
      }
    },
    // 以下は輪郭を付けない手前の効果（画面座標）
    fx(x, y, c, w, h) { for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) fxs.push([Math.round(x) + i, Math.round(y) + j, c]); },
    fxAt(x, y, z, c, w, h) { const p = S.P(x, y, z); S.fx(p[0], p[1], c, w, h); },
    fxLine(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    ring(x, y, z, r, c) {
      const p = S.P(x, y, z), n = Math.max(8, Math.round(r * 7));
      for (let i = 0; i < n; i++) S.fx(p[0] + Math.cos(i / n * 6.2832) * r, p[1] + Math.sin(i / n * 6.2832) * r, c);
    },
    spark(x, y, z, r, c, c2) {
      const p = S.P(x, y, z), X = Math.round(p[0]), Y = Math.round(p[1]);
      S.fx(X, Y, c2 || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : c2 || WHITE;
        S.fx(X - k, Y, q); S.fx(X + k, Y, q); S.fx(X, Y - k, q); S.fx(X, Y + k, q);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;
  const shade = l => l > 0.88 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.5 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hcut = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let lo = -1e9, hi = 1e9, face = 0, bi = -1;
    if (p.k === 0) {
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
      if (Math.abs(dz) > 1e-9) {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        if (za > lo) lo = za;
        if (zb < hi) { hi = zb; face = 1; }
      } else if (oz < q[2] || oz > q[3]) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
    }
    hcut = false;
    const cl = p.cl;
    if (cl) {
      for (let i = 0; i < cl.length; i += 4) {
        const den = cl[i] * dx + cl[i + 1] * dy + cl[i + 2] * dz, num = cl[i + 3] - (cl[i] * ox + cl[i + 1] * oy + cl[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; face = 2; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
    }
    if (hi < lo) return false;
    const s = hi;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    if (face === 2) { hnx = cl[bi]; hny = cl[bi + 1]; hnz = cl[bi + 2]; hcut = true; }
    else if (p.k === 0) { hnx = p.pl[bi]; hny = p.pl[bi + 1]; hnz = p.pl[bi + 2]; }
    else if (p.k === 1) {
      if (face === 1) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const q = p.q, x = hlx - q[0], y = hly - q[1], r = q[4] + q[5] * (hlz - q[2]), l = Math.hypot(x, y, q[5] * r) || 1;
        hnx = x / l; hny = y / l; hnz = -q[5] * r / l;
      }
    } else {
      const c = p.c, e = p.e, nx = (hlx - c[0]) / e[0] / e[0], ny = (hly - c[1]) / e[1] / e[1], nz = (hlz - c[2]) / e[2] / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    return true;
  }

  function cast(p, gh) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const m = p.M;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const i = y * size + x, dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i] && (!gh || col[i])) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
        let r = p.mat;
        if (p.pat) {
          r = p.pat(hlx, hly, hlz, hnx, hny, hnz, hcut, x, y);
          if (!r) continue;
        }
        const c = r[shade(nx * LX + ny * LY + nz * LZ)];
        if (gh) { px[i] = c; continue; }
        dep[i] = dv; oid[i] = p.id; col[i] = c; lin[i] = r[0];
      }
    }
  }

  const tools = { C, S, one, WHITE, ramp, clamp, ease, Rx, Ry, Rz, mul };

  const cache = [];
  function render(f) {
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); return; }
    prims = []; ghosts = []; dots = []; fxs = []; M = null; T = null; ghost = false;
    build.draw(f, tools);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) cast(p, false);
    for (const d of dots) {
      if (d[0] < 2 || d[1] < 2 || d[0] > size - 3 || d[1] > size - 3) continue;
      const i = d[1] * size + d[0];
      if (d[2] < dep[i]) continue;
      if (!col[i]) { lin[i] = d[3]; dep[i] = d[2]; }
      col[i] = d[3];
    }
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const p of ghosts) cast(p, true);
    for (const q of fxs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    cache[f] = px.slice();
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
}
  return engine(build, 80, 41, 54, 0.697);
})();
return bowling_hall_iso;
},
function(){
const tuatara_iso = (() => {
  // 第三の目をもつムカシトカゲ　12fps・48コマ（2:1アイソメトリック立体）
  const build = {
  pal: {"skin":"#6f9468","dark":"#4a6a52","belly":"#cfc8a0","spot":"#a9c488","spine":"#f0d494","rock":"#8f93ac","claw":"#f3e9da","eye":"#ffc22e","third":"#35d0c4","ink":"#251728"},
  draw: function draw(f, t) {
  const { C, S, ease, Rz, one } = t;
  const lift = ease(f, 8, 22) - ease(f, 32, 46);
  const br = Math.sin(f * Math.PI / 12) * 0.6;
  S.zpr(-5, 0, [[-27, -10], [-8, -17], [20, -14], [30, 0], [22, 15], [-4, 18], [-24, 10]], C.rock);
  const skin = (x, y, z) => {
    if (z < 8) return C.belly;
    const n = Math.abs(Math.floor(x / 3) * 5 + Math.floor(y / 3) * 11 + Math.floor(z / 3) * 3) % 13;
    return n === 0 ? C.spot : n === 6 ? C.dark : C.skin;
  };
  const leg = (x, sg) => {
    S.rod([x, sg * 6, 9 + br], [x + 3, sg * 13, 7], 3.8, 2.9, C.skin);
    S.rod([x + 3, sg * 13, 7], [x + 5, sg * 13, 1.6], 2.7, 2.2, C.skin);
    S.ell(x + 7, sg * 13, 1.6, 4, 2.8, 1.6, C.skin);
    for (const d of [-2, 0, 2]) S.dot(x + 11, sg * 13 + d, 1.6, C.claw[2], 3);
  };
  leg(-10, -1); leg(9, -1);
  const wag = Math.sin(f * Math.PI / 24) * 3;
  S.chain([[-12, 0, 9], [-21, 2, 6], [-26, 9 + wag * 0.4, 4], [-22, 17 + wag, 3], [-13, 19 + wag * 1.4, 2.6]], 6.6, 1.2, C.skin, skin);
  S.ell(0, 0, 11 + br, 16, 9.6, 8.4, C.skin, skin);
  leg(-10, 1); leg(9, 1);
  const hx = 20 + lift, hz = 15 + lift * 14;
  S.rod([9, 0, 12 + br], [hx - 2, 0, hz], 7.6, 5.6, C.skin, null);
  const spine = [[-24, 7 + wag * 0.3, 7.5], [-19, 1.6, 12], [-13, 0, 15.5], [-7, 0, 18.4], [-1, 0, 19.4], [5, 0, 18.8]];
  spine.forEach(([x, y, z], n) => S.cyl(x, y, z + (n > 1 ? br : 0), z + 6 + (n > 1 ? br : 0), 2.3, 0.2, C.spine));
  for (let k = 1; k <= 2; k++) {
    const u = k / 3, x = 9 + (hx - 6 - 9) * u, z = 18 + br + (hz + 6 - 18) * u;
    S.cyl(x, 0, z, z + 5.4, 2.1, 0.2, C.spine);
  }
  S.xf(Rz(0.5), [hx, 0, hz]);
  S.ell(hx + 1, 0, hz + 1, 8.6, 7.4, 6.6, C.skin, (x, y, z) => (z < hz - 1.4 ? C.belly : C.skin));
  S.ell(hx + 7.4, 0, hz - 0.4, 6.4, 5.4, 4.2, C.skin, (x, y, z) => (z < hz - 1.6 ? C.belly : C.skin));
  S.line([hx + 3, 7, hz - 2], [hx + 9, 5, hz - 2], C.dark[0], 5);
  S.line([hx + 9, 5, hz - 2], [hx + 13.6, 0.6, hz - 1], C.dark[0], 5);
  S.ell(hx + 3, 6.6, hz + 2.6, 3, 1.8, 3, one(C.eye[2]));
  const blink = f % 48 === 40 || f % 48 === 41;
  if (blink) S.line([hx + 1, 8.6, hz + 2.6], [hx + 5, 8.6, hz + 2.6], C.dark[0], 6);
  else {
    for (let k = -2; k <= 2; k++) S.dot(hx + 3.6, 8.6, hz + 2.6 + k * 0.8, C.ink[0], 6);
    S.dot(hx + 2.2, 8.4, hz + 4, t.WHITE, 7);
  }
  S.dot(hx + 12.4, 2.8, hz + 1.6, C.ink[0], 4);
  const gl = f % 24 < 12;
  S.ell(hx - 0.5, 0.5, hz + 7.6, 2.4, 2.4, 1.8, gl ? one(C.third[3]) : one(C.third[1]));
  if (gl) S.spark(hx - 0.5, 0.5, hz + 9.4, f % 24 < 3 || f % 24 > 8 ? 3 : 5, C.third[2], C.third[4]);
  S.xf(null);
}
  };
  function engine(build, size, OX, OY, K) {
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 暗から明へ5段階。影は紫寄り、光は暖色寄り
  function ramp(h) {
    const b = rgb(h), D = [44, 22, 58], L = [255, 247, 224];
    return [mix(b, D, 0.55), mix(b, D, 0.28), b, mix(b, L, 0.24), mix(b, L, 0.6)].map(pack);
  }
  const C = {};
  for (const key in build.pal) C[key] = ramp(build.pal[key]);
  const one = c => [c, c, c, c, c];
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };

  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], ghosts = [], dots = [], fxs = [], M = null, T = null, ghost = false;
  const app = (m, t, x, y, z) => m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  function add(o) {
    o.M = M; o.t = T; o.id = prims.length + ghosts.length + 1;
    o.bc = app(M, T, o.c[0], o.c[1], o.c[2]);
    (ghost ? ghosts : prims).push(o);
  }
  // 凸多角形を2軸に取り、指定した軸方向に押し出した角柱
  function prism(axis, a0, a1, pts, mat, pat, cl) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let cu = 0, cv = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n); cu += p[0] / pts.length; cv += p[1] / pts.length;
    }
    const hiP = [0, 0, 0, a1], loP = [0, 0, 0, -a0];
    hiP[axis] = 1; loP[axis] = -1;
    pl.push(...hiP, ...loP);
    let r = 0;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0] - cu, p[1] - cv, (a1 - a0) / 2));
    const c = [0, 0, 0];
    c[u] = cu; c[v] = cv; c[axis] = (a0 + a1) / 2;
    add({ k: 0, pl, c, r, mat, pat, cl });
  }
  const S = {
    xf(m, pivot, move) {
      if (!m) { M = null; T = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [p[0] + v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), p[1] + v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), p[2] + v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    ghost(on) { ghost = on; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    hull(planes, c, r, mat, pat) { // planes: [nx,ny,nz,d] で n・p <= d の側が中身
      add({ k: 0, pl: planes.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, cl) {
      add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, cl });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cl) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const om = M, ot = T;
      const A = app(om, ot, a[0], a[1], a[2]), B = app(om, ot, b[0], b[1], b[2]);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.2) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; T = A;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      M = om; T = ot;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.7))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    P(x, y, z) { // 画面上の位置と奥行き
      const p = app(M, T, x, y, z);
      return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    dot(x, y, z, c, bias) { const p = S.P(x, y, z); dots.push([Math.floor(p[0]), Math.floor(p[1]), p[2] + (bias === undefined ? 2 : bias), c]); },
    line(a, b, c, bias) {
      const p = S.P(a[0], a[1], a[2]), q = S.P(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        dots.push([Math.floor(p[0] + (q[0] - p[0]) * k), Math.floor(p[1] + (q[1] - p[1]) * k), p[2] + (q[2] - p[2]) * k + (bias === undefined ? 2 : bias), c]);
      }
    },
    // 以下は輪郭を付けない手前の効果（画面座標）
    fx(x, y, c, w, h) { for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) fxs.push([Math.round(x) + i, Math.round(y) + j, c]); },
    fxAt(x, y, z, c, w, h) { const p = S.P(x, y, z); S.fx(p[0], p[1], c, w, h); },
    fxLine(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    ring(x, y, z, r, c) {
      const p = S.P(x, y, z), n = Math.max(8, Math.round(r * 7));
      for (let i = 0; i < n; i++) S.fx(p[0] + Math.cos(i / n * 6.2832) * r, p[1] + Math.sin(i / n * 6.2832) * r, c);
    },
    spark(x, y, z, r, c, c2) {
      const p = S.P(x, y, z), X = Math.round(p[0]), Y = Math.round(p[1]);
      S.fx(X, Y, c2 || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : c2 || WHITE;
        S.fx(X - k, Y, q); S.fx(X + k, Y, q); S.fx(X, Y - k, q); S.fx(X, Y + k, q);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;
  const shade = l => l > 0.88 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.5 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hcut = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let lo = -1e9, hi = 1e9, face = 0, bi = -1;
    if (p.k === 0) {
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
      if (Math.abs(dz) > 1e-9) {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        if (za > lo) lo = za;
        if (zb < hi) { hi = zb; face = 1; }
      } else if (oz < q[2] || oz > q[3]) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
    }
    hcut = false;
    const cl = p.cl;
    if (cl) {
      for (let i = 0; i < cl.length; i += 4) {
        const den = cl[i] * dx + cl[i + 1] * dy + cl[i + 2] * dz, num = cl[i + 3] - (cl[i] * ox + cl[i + 1] * oy + cl[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; face = 2; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
    }
    if (hi < lo) return false;
    const s = hi;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    if (face === 2) { hnx = cl[bi]; hny = cl[bi + 1]; hnz = cl[bi + 2]; hcut = true; }
    else if (p.k === 0) { hnx = p.pl[bi]; hny = p.pl[bi + 1]; hnz = p.pl[bi + 2]; }
    else if (p.k === 1) {
      if (face === 1) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const q = p.q, x = hlx - q[0], y = hly - q[1], r = q[4] + q[5] * (hlz - q[2]), l = Math.hypot(x, y, q[5] * r) || 1;
        hnx = x / l; hny = y / l; hnz = -q[5] * r / l;
      }
    } else {
      const c = p.c, e = p.e, nx = (hlx - c[0]) / e[0] / e[0], ny = (hly - c[1]) / e[1] / e[1], nz = (hlz - c[2]) / e[2] / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    return true;
  }

  function cast(p, gh) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const m = p.M;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const i = y * size + x, dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i] && (!gh || col[i])) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
        let r = p.mat;
        if (p.pat) {
          r = p.pat(hlx, hly, hlz, hnx, hny, hnz, hcut, x, y);
          if (!r) continue;
        }
        const c = r[shade(nx * LX + ny * LY + nz * LZ)];
        if (gh) { px[i] = c; continue; }
        dep[i] = dv; oid[i] = p.id; col[i] = c; lin[i] = r[0];
      }
    }
  }

  const tools = { C, S, one, WHITE, ramp, clamp, ease, Rx, Ry, Rz, mul };

  const cache = [];
  function render(f) {
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); return; }
    prims = []; ghosts = []; dots = []; fxs = []; M = null; T = null; ghost = false;
    build.draw(f, tools);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) cast(p, false);
    for (const d of dots) {
      if (d[0] < 2 || d[1] < 2 || d[0] > size - 3 || d[1] > size - 3) continue;
      const i = d[1] * size + d[0];
      if (d[2] < dep[i]) continue;
      if (!col[i]) { lin[i] = d[3]; dep[i] = d[2]; }
      col[i] = d[3];
    }
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const p of ghosts) cast(p, true);
    for (const q of fxs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    cache[f] = px.slice();
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
}
  return engine(build, 80, 44, 44, 0.831);
})();
return tuatara_iso;
},
function(){
const underwater_drone_iso = (() => {
  // 水中探査ドローン　12fps・48コマ（2:1アイソメトリック立体）
  const build = {
  pal: {"body":"#ffc22e","top":"#ffdf6a","dark":"#3b3f55","metal":"#939db5","light":"#c3ccdc","lens":"#1d3a7e","glint":"#72bdf2","lamp":"#fff09a","cable":"#636b85","bubble":"#4f9ede","beam":"#f0c94a"},
  draw: function draw(f, t) {
  const { C, S, one } = t;
  const ph = f * Math.PI * 2 / 48, b = Math.sin(ph) * 2.6;
  const cable = [];
  for (let i = 0; i <= 10; i++) {
    const u = i / 10;
    cable.push([-6 - u * 6, -3 - u * 15 + Math.sin(u * 6 - ph * 2) * 2.4 * u, 31 + b + u * 20]);
  }
  S.chain(cable, 1.1, 1.1, C.cable);
  // そり
  for (const y of [-9, 9]) {
    S.rod([-14, y, 6 + b], [15, y, 6 + b], 1.5, 1.5, C.dark);
    for (const x of [-9, 10]) S.rod([x, y * 0.8, 14 + b], [x, y, 6 + b], 1.2, 1.2, C.metal);
  }
  const thruster = (y, front) => {
    S.rod([-13, y, 20 + b], [1, y, 20 + b], 5, 5, C.metal);
    S.rod([1, y, 20 + b], [2.4, y, 20 + b], 5.6, 5.6, C.dark);
    if (!front) return;
    S.line([-8, y + 5, 20 + b], [-8, y + 5, 20 + b], C.light[3], 6);
    const a = f * Math.PI / 4;
    for (let k = 0; k < 3; k++) {
      const q = a + k * 2.094;
      S.line([8, y, 20 + b], [8, y + Math.cos(q) * 3.6, 20 + b + Math.sin(q) * 3.6], C.light[3], 8);
    }
  };
  thruster(-15, true);
  S.zpr(13 + b, 29 + b, [[-15, -7], [-11, -11], [11, -11], [15, -7], [15, 7], [11, 11], [-11, 11], [-15, 7]], C.body, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return Math.abs(x + 2) < 8 && Math.abs(y) < 6 ? C.top : C.body;
    if (ny > 0.5 && z < 24 + b && z > 17 + b && x > -2 && x < 10 && Math.floor((x + z) / 2.4) % 2) return C.dark;
    return Math.abs(z - 16 - b) < 0.8 ? C.dark : C.body;
  });
  S.ell(-4, 0, 30 + b, 8, 6, 2.6, C.top);
  thruster(15, true);
  // 前面のレンズと灯り
  S.xf(t.Ry(Math.PI / 2), [14, 0, 21 + b]);
  S.cyl(14, 0, 21 + b, 26 + b, 7.6, 7, C.light);
  S.xf(null);
  S.ell(19, 0, 21 + b, 3.4, 5.4, 5.4, C.lens);
  S.dot(22.4, 1.6, 23.4 + b, t.WHITE, 6); S.dot(22.4, 0.4, 23.4 + b, t.WHITE, 6); S.dot(22.2, -2, 18.6 + b, C.glint[2], 6);
  for (const y of [-7.4, 7.4]) {
    S.ell(15, y, 27.6 + b, 2.8, 2.8, 2.8, one(C.lamp[3]));
    S.ghost(true);
    S.rod([19, y * 1.1, 26 + b], [31, y * 2.1, 19 + b], 1.4, 4.6, one(C.beam[3]), (x, yy, z, nx, ny, nz, c, px, py) => (px + py * 2) % 4 === 0 ? one(C.beam[2]) : null);
    S.ghost(false);
  }
  if (f % 16 < 6) S.spark(20, 0, 24 + b, f % 16 < 3 ? 4 : 2, C.glint[2]);
  for (let n = 0; n < 9; n++) {
    const k = (f + n * 16 / 3) % 24;
    const x = -17 - k * 0.55, y = (n % 2 ? 16 : 6) + Math.sin(n * 3 + k / 3) * 1.6, z = 21 + b + k * 0.75 + (n % 3) * 2;
    const p = S.P(x, y, z), r = 1.4 + (n % 3) * 0.6;
    S.ring(x, y, z, r, C.bubble[2]);
    S.fx(p[0] - 1, p[1] - 1, t.WHITE);
  }
}
  };
  function engine(build, size, OX, OY, K) {
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 暗から明へ5段階。影は紫寄り、光は暖色寄り
  function ramp(h) {
    const b = rgb(h), D = [44, 22, 58], L = [255, 247, 224];
    return [mix(b, D, 0.55), mix(b, D, 0.28), b, mix(b, L, 0.24), mix(b, L, 0.6)].map(pack);
  }
  const C = {};
  for (const key in build.pal) C[key] = ramp(build.pal[key]);
  const one = c => [c, c, c, c, c];
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };

  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], ghosts = [], dots = [], fxs = [], M = null, T = null, ghost = false;
  const app = (m, t, x, y, z) => m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  function add(o) {
    o.M = M; o.t = T; o.id = prims.length + ghosts.length + 1;
    o.bc = app(M, T, o.c[0], o.c[1], o.c[2]);
    (ghost ? ghosts : prims).push(o);
  }
  // 凸多角形を2軸に取り、指定した軸方向に押し出した角柱
  function prism(axis, a0, a1, pts, mat, pat, cl) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let cu = 0, cv = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n); cu += p[0] / pts.length; cv += p[1] / pts.length;
    }
    const hiP = [0, 0, 0, a1], loP = [0, 0, 0, -a0];
    hiP[axis] = 1; loP[axis] = -1;
    pl.push(...hiP, ...loP);
    let r = 0;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0] - cu, p[1] - cv, (a1 - a0) / 2));
    const c = [0, 0, 0];
    c[u] = cu; c[v] = cv; c[axis] = (a0 + a1) / 2;
    add({ k: 0, pl, c, r, mat, pat, cl });
  }
  const S = {
    xf(m, pivot, move) {
      if (!m) { M = null; T = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [p[0] + v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), p[1] + v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), p[2] + v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    ghost(on) { ghost = on; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    hull(planes, c, r, mat, pat) { // planes: [nx,ny,nz,d] で n・p <= d の側が中身
      add({ k: 0, pl: planes.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, cl) {
      add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, cl });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cl) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const om = M, ot = T;
      const A = app(om, ot, a[0], a[1], a[2]), B = app(om, ot, b[0], b[1], b[2]);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.2) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; T = A;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      M = om; T = ot;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.7))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    P(x, y, z) { // 画面上の位置と奥行き
      const p = app(M, T, x, y, z);
      return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    dot(x, y, z, c, bias) { const p = S.P(x, y, z); dots.push([Math.floor(p[0]), Math.floor(p[1]), p[2] + (bias === undefined ? 2 : bias), c]); },
    line(a, b, c, bias) {
      const p = S.P(a[0], a[1], a[2]), q = S.P(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        dots.push([Math.floor(p[0] + (q[0] - p[0]) * k), Math.floor(p[1] + (q[1] - p[1]) * k), p[2] + (q[2] - p[2]) * k + (bias === undefined ? 2 : bias), c]);
      }
    },
    // 以下は輪郭を付けない手前の効果（画面座標）
    fx(x, y, c, w, h) { for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) fxs.push([Math.round(x) + i, Math.round(y) + j, c]); },
    fxAt(x, y, z, c, w, h) { const p = S.P(x, y, z); S.fx(p[0], p[1], c, w, h); },
    fxLine(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    ring(x, y, z, r, c) {
      const p = S.P(x, y, z), n = Math.max(8, Math.round(r * 7));
      for (let i = 0; i < n; i++) S.fx(p[0] + Math.cos(i / n * 6.2832) * r, p[1] + Math.sin(i / n * 6.2832) * r, c);
    },
    spark(x, y, z, r, c, c2) {
      const p = S.P(x, y, z), X = Math.round(p[0]), Y = Math.round(p[1]);
      S.fx(X, Y, c2 || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : c2 || WHITE;
        S.fx(X - k, Y, q); S.fx(X + k, Y, q); S.fx(X, Y - k, q); S.fx(X, Y + k, q);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;
  const shade = l => l > 0.88 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.5 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hcut = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let lo = -1e9, hi = 1e9, face = 0, bi = -1;
    if (p.k === 0) {
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
      if (Math.abs(dz) > 1e-9) {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        if (za > lo) lo = za;
        if (zb < hi) { hi = zb; face = 1; }
      } else if (oz < q[2] || oz > q[3]) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
    }
    hcut = false;
    const cl = p.cl;
    if (cl) {
      for (let i = 0; i < cl.length; i += 4) {
        const den = cl[i] * dx + cl[i + 1] * dy + cl[i + 2] * dz, num = cl[i + 3] - (cl[i] * ox + cl[i + 1] * oy + cl[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; face = 2; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
    }
    if (hi < lo) return false;
    const s = hi;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    if (face === 2) { hnx = cl[bi]; hny = cl[bi + 1]; hnz = cl[bi + 2]; hcut = true; }
    else if (p.k === 0) { hnx = p.pl[bi]; hny = p.pl[bi + 1]; hnz = p.pl[bi + 2]; }
    else if (p.k === 1) {
      if (face === 1) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const q = p.q, x = hlx - q[0], y = hly - q[1], r = q[4] + q[5] * (hlz - q[2]), l = Math.hypot(x, y, q[5] * r) || 1;
        hnx = x / l; hny = y / l; hnz = -q[5] * r / l;
      }
    } else {
      const c = p.c, e = p.e, nx = (hlx - c[0]) / e[0] / e[0], ny = (hly - c[1]) / e[1] / e[1], nz = (hlz - c[2]) / e[2] / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    return true;
  }

  function cast(p, gh) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const m = p.M;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const i = y * size + x, dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i] && (!gh || col[i])) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
        let r = p.mat;
        if (p.pat) {
          r = p.pat(hlx, hly, hlz, hnx, hny, hnz, hcut, x, y);
          if (!r) continue;
        }
        const c = r[shade(nx * LX + ny * LY + nz * LZ)];
        if (gh) { px[i] = c; continue; }
        dep[i] = dv; oid[i] = p.id; col[i] = c; lin[i] = r[0];
      }
    }
  }

  const tools = { C, S, one, WHITE, ramp, clamp, ease, Rx, Ry, Rz, mul };

  const cache = [];
  function render(f) {
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); return; }
    prims = []; ghosts = []; dots = []; fxs = []; M = null; T = null; ghost = false;
    build.draw(f, tools);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) cast(p, false);
    for (const d of dots) {
      if (d[0] < 2 || d[1] < 2 || d[0] > size - 3 || d[1] > size - 3) continue;
      const i = d[1] * size + d[0];
      if (d[2] < dep[i]) continue;
      if (!col[i]) { lin[i] = d[3]; dep[i] = d[2]; }
      col[i] = d[3];
    }
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const p of ghosts) cast(p, true);
    for (const q of fxs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    cache[f] = px.slice();
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
}
  return engine(build, 80, 38, 61, 0.69);
})();
return underwater_drone_iso;
},
function(){
const lantern_alley_iso = (() => {
  // 赤ちょうちんの横丁　12fps・48コマ（2:1アイソメトリック立体）
  const build = {
  pal: {"wall":"#9c5630","wood":"#733828","roof":"#453049","tile":"#6a5578","stone":"#8a86a6","gap":"#5a526e","paper":"#ffb84a","noren":"#c4202e","indigo":"#2a52a0","red":"#e0303c","dim":"#b81c30","glow":"#ffd86a","white":"#f3e9da","meat":"#a8513a","grill":"#636b85","coal":"#ff7a1e","smoke":"#d8cbc6"},
  draw: function draw(f, t) {
  const { C, S, one } = t;
  S.box(0, 0, -1.5, 29, 18, 1.5, C.stone, (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return C.gap;
    const row = Math.floor((y + 40) / 5);
    return (y + 40) % 5 < 0.8 || (x + 60 + row * 4) % 8 < 0.8 ? C.gap : C.stone;
  });
  // 奥の店
  S.box(0, -15, 17, 28, 3.6, 17, C.wall, (x, y, z, nx, ny) => {
    if (ny < 0.5) return C.wood;
    const u = (x + 28) % 19;
    if (u < 1.6 || z > 31) return C.wood;
    if (z < 20 && u > 3 && u < 17) return (u - 3) % 3.5 < 0.8 || Math.abs(z - 12) < 0.6 ? C.wood : C.paper;
    return (z % 4) < 0.7 ? C.wood : C.wall;
  });
  S.xpr(-29, 29, [[-21, 33], [-7, 33], [-12, 41], [-21, 43]], C.roof, (x, y, z, nx) => (Math.abs(nx) < 0.5 && (x + 60) % 5 < 1.2 ? C.tile : C.roof));
  const sw = x => Math.sin(f * Math.PI / 12 + x / 6) * 1.1;
  for (const [x0, col] of [[-25, C.noren], [-6, C.indigo], [13, C.noren]]) {
    S.rod([x0 - 1, -10.6, 26], [x0 + 14, -10.6, 26], 0.8, 0.8, C.wood);
    S.box(x0 + 6.5, -10.6 + sw(x0) * 0.4, 22, 6.8, 0.6, 4, col, (x, y, z) => {
      const u = x - x0;
      if ((Math.abs(u - 4.4) < 0.5 || Math.abs(u - 8.8) < 0.5) && z < 24) return C.roof;
      return Math.hypot(u - 6.6, (z - 23)) < 2 ? C.white : col;
    });
  }
  // 提灯
  const lamp = (x, y, z, r, off) => {
    const fl = [2, 2, 1, 2, 0, 1, 2, 2][Math.floor((f + off) / 3) % 8];
    const dx = Math.sin(f * Math.PI / 24 + off) * 0.9;
    S.rod([x, y, z + r + 3], [x + dx, y, z + r], 0.5, 0.5, C.wood);
    S.ell(x + dx, y, z, r, r, r * 1.2, fl ? C.red : C.dim, (px, py, pz) => {
      if (Math.abs(pz - z - r * 0.45) < 0.55 || Math.abs(pz - z + r * 0.45) < 0.55) return C.dim;
      return Math.hypot(px - x - dx - r * 0.5, py - y - r * 0.5, (pz - z) * 0.8) < r * 0.75 ? (fl === 2 ? one(C.glow[3]) : one(C.coal[2])) : fl ? C.red : C.dim;
    });
    S.cyl(x + dx, y, z + r * 1.05, z + r * 1.4, r * 0.55, r * 0.55, C.roof);
    S.cyl(x + dx, y, z - r * 1.4, z - r * 1.05, r * 0.55, r * 0.55, C.roof);
  };
  [-20, -7, 7, 21].forEach((x, i) => lamp(x, -6, 31, 3.6, i * 5));
  for (const x of [-27, -1]) S.rod([x, 15, 0], [x, 15, 23], 1.1, 1.1, C.wood);
  S.rod([-27, 15, 23], [-1, 15, 23], 0.7, 0.7, C.wood);
  lamp(-21, 15, 15, 4.4, 2); lamp(-8, 15, 15, 4.4, 9);
  // 串焼き台と煙
  S.box(15, 9, 3.6, 10, 5, 3.6, C.grill, (x, y, z, nx, ny, nz) => (nz > 0.5 ? C.roof : ny > 0.5 && z < 4 && Math.abs(x - 15) < 7 ? C.gap : C.grill));
  for (let i = 0; i < 4; i++) {
    const x = 8.5 + i * 4.4;
    S.rod([x, 3, 8], [x, 16, 8], 0.5, 0.5, C.paper);
    for (const y of [6, 9, 12]) S.ell(x, y, 8.6, 1.8, 1.5, 1.6, C.meat);
  }
  for (let x = 7; x < 24; x += 2.4) S.dot(x, 14.2, 7.4, C.coal[(Math.floor(x * 3) + f) % 6 < 3 ? 2 : 3], 4);
  for (let n = 0; n < 6; n++) {
    const k = (f + n * 8) % 48;
    const p = S.P(15, 9, 10);
    const x = p[0] - k * 0.12 + Math.sin(k / 5 + n) * 2.6, y = p[1] - 2 - k * 0.5, r = 1 + Math.floor(k / 18);
    if (k < 42) { S.fx(x - r + 1, y, C.smoke[k < 20 ? 3 : 2], r * 2 - 1, r); S.fx(x, y - 1, C.smoke[k < 20 ? 3 : 2], r > 1 ? r : 1, 1); }
  }
}
  };
  function engine(build, size, OX, OY, K) {
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 暗から明へ5段階。影は紫寄り、光は暖色寄り
  function ramp(h) {
    const b = rgb(h), D = [44, 22, 58], L = [255, 247, 224];
    return [mix(b, D, 0.55), mix(b, D, 0.28), b, mix(b, L, 0.24), mix(b, L, 0.6)].map(pack);
  }
  const C = {};
  for (const key in build.pal) C[key] = ramp(build.pal[key]);
  const one = c => [c, c, c, c, c];
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };

  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], ghosts = [], dots = [], fxs = [], M = null, T = null, ghost = false;
  const app = (m, t, x, y, z) => m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  function add(o) {
    o.M = M; o.t = T; o.id = prims.length + ghosts.length + 1;
    o.bc = app(M, T, o.c[0], o.c[1], o.c[2]);
    (ghost ? ghosts : prims).push(o);
  }
  // 凸多角形を2軸に取り、指定した軸方向に押し出した角柱
  function prism(axis, a0, a1, pts, mat, pat, cl) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let cu = 0, cv = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n); cu += p[0] / pts.length; cv += p[1] / pts.length;
    }
    const hiP = [0, 0, 0, a1], loP = [0, 0, 0, -a0];
    hiP[axis] = 1; loP[axis] = -1;
    pl.push(...hiP, ...loP);
    let r = 0;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0] - cu, p[1] - cv, (a1 - a0) / 2));
    const c = [0, 0, 0];
    c[u] = cu; c[v] = cv; c[axis] = (a0 + a1) / 2;
    add({ k: 0, pl, c, r, mat, pat, cl });
  }
  const S = {
    xf(m, pivot, move) {
      if (!m) { M = null; T = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [p[0] + v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), p[1] + v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), p[2] + v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    ghost(on) { ghost = on; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    hull(planes, c, r, mat, pat) { // planes: [nx,ny,nz,d] で n・p <= d の側が中身
      add({ k: 0, pl: planes.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, cl) {
      add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, cl });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cl) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const om = M, ot = T;
      const A = app(om, ot, a[0], a[1], a[2]), B = app(om, ot, b[0], b[1], b[2]);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.2) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; T = A;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      M = om; T = ot;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.7))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    P(x, y, z) { // 画面上の位置と奥行き
      const p = app(M, T, x, y, z);
      return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    dot(x, y, z, c, bias) { const p = S.P(x, y, z); dots.push([Math.floor(p[0]), Math.floor(p[1]), p[2] + (bias === undefined ? 2 : bias), c]); },
    line(a, b, c, bias) {
      const p = S.P(a[0], a[1], a[2]), q = S.P(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        dots.push([Math.floor(p[0] + (q[0] - p[0]) * k), Math.floor(p[1] + (q[1] - p[1]) * k), p[2] + (q[2] - p[2]) * k + (bias === undefined ? 2 : bias), c]);
      }
    },
    // 以下は輪郭を付けない手前の効果（画面座標）
    fx(x, y, c, w, h) { for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) fxs.push([Math.round(x) + i, Math.round(y) + j, c]); },
    fxAt(x, y, z, c, w, h) { const p = S.P(x, y, z); S.fx(p[0], p[1], c, w, h); },
    fxLine(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    ring(x, y, z, r, c) {
      const p = S.P(x, y, z), n = Math.max(8, Math.round(r * 7));
      for (let i = 0; i < n; i++) S.fx(p[0] + Math.cos(i / n * 6.2832) * r, p[1] + Math.sin(i / n * 6.2832) * r, c);
    },
    spark(x, y, z, r, c, c2) {
      const p = S.P(x, y, z), X = Math.round(p[0]), Y = Math.round(p[1]);
      S.fx(X, Y, c2 || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : c2 || WHITE;
        S.fx(X - k, Y, q); S.fx(X + k, Y, q); S.fx(X, Y - k, q); S.fx(X, Y + k, q);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;
  const shade = l => l > 0.88 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.5 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hcut = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let lo = -1e9, hi = 1e9, face = 0, bi = -1;
    if (p.k === 0) {
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
      if (Math.abs(dz) > 1e-9) {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        if (za > lo) lo = za;
        if (zb < hi) { hi = zb; face = 1; }
      } else if (oz < q[2] || oz > q[3]) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
    }
    hcut = false;
    const cl = p.cl;
    if (cl) {
      for (let i = 0; i < cl.length; i += 4) {
        const den = cl[i] * dx + cl[i + 1] * dy + cl[i + 2] * dz, num = cl[i + 3] - (cl[i] * ox + cl[i + 1] * oy + cl[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; face = 2; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
    }
    if (hi < lo) return false;
    const s = hi;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    if (face === 2) { hnx = cl[bi]; hny = cl[bi + 1]; hnz = cl[bi + 2]; hcut = true; }
    else if (p.k === 0) { hnx = p.pl[bi]; hny = p.pl[bi + 1]; hnz = p.pl[bi + 2]; }
    else if (p.k === 1) {
      if (face === 1) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const q = p.q, x = hlx - q[0], y = hly - q[1], r = q[4] + q[5] * (hlz - q[2]), l = Math.hypot(x, y, q[5] * r) || 1;
        hnx = x / l; hny = y / l; hnz = -q[5] * r / l;
      }
    } else {
      const c = p.c, e = p.e, nx = (hlx - c[0]) / e[0] / e[0], ny = (hly - c[1]) / e[1] / e[1], nz = (hlz - c[2]) / e[2] / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    return true;
  }

  function cast(p, gh) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const m = p.M;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const i = y * size + x, dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i] && (!gh || col[i])) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
        let r = p.mat;
        if (p.pat) {
          r = p.pat(hlx, hly, hlz, hnx, hny, hnz, hcut, x, y);
          if (!r) continue;
        }
        const c = r[shade(nx * LX + ny * LY + nz * LZ)];
        if (gh) { px[i] = c; continue; }
        dep[i] = dv; oid[i] = p.id; col[i] = c; lin[i] = r[0];
      }
    }
  }

  const tools = { C, S, one, WHITE, ramp, clamp, ease, Rx, Ry, Rz, mul };

  const cache = [];
  function render(f) {
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); return; }
    prims = []; ghosts = []; dots = []; fxs = []; M = null; T = null; ghost = false;
    build.draw(f, tools);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) cast(p, false);
    for (const d of dots) {
      if (d[0] < 2 || d[1] < 2 || d[0] > size - 3 || d[1] > size - 3) continue;
      const i = d[1] * size + d[0];
      if (d[2] < dep[i]) continue;
      if (!col[i]) { lin[i] = d[3]; dep[i] = d[2]; }
      col[i] = d[3];
    }
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const p of ghosts) cast(p, true);
    for (const q of fxs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    cache[f] = px.slice();
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
}
  return engine(build, 80, 39, 55, 0.697);
})();
return lantern_alley_iso;
}
]);
