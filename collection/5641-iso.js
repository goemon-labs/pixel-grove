window.pixelBatch("5641-iso",[
function(){
const moraine_lake_iso = (() => {
  // 堆石がせき止めた湖　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.74, OX = 40, OY = 50;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], posts = [], curM = null, curT = null, recolor = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, M, T) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = T === undefined ? curT : T; o.id = nextId++;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形を ax 方向へ押し出した柱（ax: 0=x 1=y 2=z）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const n = [0, 0, 0];
      n[u] = (q[1] - p[1]) / l; n[v] = -(q[0] - p[0]) / l;
      pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const hiN = [0, 0, 0], loN = [0, 0, 0];
    hiN[ax] = 1; loN[ax] = -1;
    pl.push(hiN[0], hiN[1], hiN[2], a1, loN[0], loN[1], loN[2], -a0);
    const b = bounds(all);
    add(0, { pl, c: b[0], r: b[1], mat, pat });
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 1;
      w = [w[0] / l, w[1] / l, w[2] / l];
      let u = [-w[1], w[0], 0];
      const ul = Math.hypot(u[0], u[1]);
      u = ul < 1e-6 ? [1, 0, 0] : [u[0] / ul, u[1] / ul, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T = a;
      if (curM) { T = world(a); M = mm(curM, M); }
      add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat }, M, T);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(1, r0 * 0.9)))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(pts, mat, o) { // 1px の線。o.top=最前面、o.w=太さ、o.b=手前寄せ
      const c = mat[2], q = o || {}, id = nextId++;
      let prev = screen(pts[0]);
      for (let i = 1; i < pts.length; i++) {
        const cur = screen(pts[i]);
        const n = Math.max(1, Math.abs(cur[0] - prev[0]), Math.abs(cur[1] - prev[1]));
        for (let j = 0; j <= n; j++) {
          const x = Math.round(prev[0] + (cur[0] - prev[0]) * j / n), y = Math.round(prev[1] + (cur[1] - prev[1]) * j / n);
          const d = prev[2] + (cur[2] - prev[2]) * j / n + (q.b === undefined ? 1 : q.b);
          for (let dx = 0; dx < (q.w || 1); dx++) for (let dy = 0; dy < (q.w || 1); dy++) {
            if (q.top) posts.push([x + dx, y + dy, c]);
            else lines.push([x + dx, y + dy, d, c, id]);
          }
        }
        prev = cur;
      }
    },
    dot(p, mat, w, h) { // 輪郭なしの光の点
      const s = screen(p);
      for (let dx = 0; dx < (w || 1); dx++) for (let dy = 0; dy < (h || w || 1); dy++) posts.push([s[0] + dx, s[1] + dy, mat[2]]);
    },
    spark(p, r, mat, core) {
      const s = screen(p);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) < r ? (core || [0, 0, 0xffffffff])[2] : mat[2];
        posts.push([s[0] + k, s[1], c], [s[0], s[1] + k, c]);
      }
    },
    recolor(fn) { recolor = fn; }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      if (dz > -1e-6 && dz < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; lines = []; posts = []; curM = null; curT = null; recolor = null; nextId = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const q of lines) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; oid[i] = q[4]; col[i] = q[3]; lin[i] = q[3];
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
          if (recolor) px[i] = recolor(px[i], x, y);
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of posts) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const build = (function () {
  const rock = ramp("#948e9a"), tan = ramp("#a88c6c"), ground = ramp("#6e6a78"), peak = ramp("#66749a"), peakD = ramp("#4c587c"), snow = ramp("#e4ecfc", 0.35), pine = ramp("#347450"), trunk = ramp("#5a3a20");
  const lake = ramp("#64d4d8", 0.35), lakeL = ramp("#8ce8e4", 0.25), lakeD = ramp("#2c94a8", 0.45), refl = ramp("#1f6c8c", 0.45), glint = ramp("#e0fcfc", 0.2), pebble = ramp("#dcac68"), splash = flat("#f0ffff");
  return function (t, S) {
    S.cyl(0, 0, -8, 0, 31, 33, ground);
    // 峰
    const mountain = (x, y, r, h, m) => S.cyl(x, y, 0, h, r, 0.6, m, (a, b, c) => (c > h * 0.64 + Math.sin(Math.atan2(b - y, a - x) * 5) * 2.4 ? snow : m));
    mountain(-20, -8, 11, 27, peakD);
    mountain(-10, -20, 14, 40, peak);
    mountain(8, -21, 13, 33, peakD);
    mountain(18, -9, 10, 21, peak);
    for (const [x, y, s] of [[-21, 5, 1], [-24, -1, 0.8], [23, 0, 1.05], [2, -15, 0.8]]) {
      S.cyl(x, y, 0, 2 * s, 1, 1, trunk);
      S.cyl(x, y, 1.6 * s, 7 * s, 3.6 * s, 1.2 * s, pine);
      S.cyl(x, y, 5.4 * s, 11 * s, 2.8 * s, 0.4, pine);
    }
    S.cyl(2, 5, 0, 1.6, 22, 22, lake, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return lakeD;
      const u = x - 2, v = y - 5;
      const sx = u - v + Math.sin(t / 24 * TAU + (u + v) * 0.45) * 2, depth = (u + v) * 0.5 + 15.6;
      for (const [p, h] of [[-13, 22], [11, 17]]) {
        const half = (h - depth) * 0.75;
        if (half > 0 && Math.abs(sx - p) <= half) return depth < h * 0.3 ? refl : lakeD;
      }
      const i = Math.floor((u - v + 60) / 7), j = Math.floor((u + v + 60) / 5);
      const off = Math.sin(t / 24 * TAU + i * 2 + j) * 2;
      if ((i * 5 + j * 3) % 7 === 0 && ((u + v + 60) % 5) < 1.2 && ((u - v + off + 60) % 7) < 4.6) return glint;
      return (u + v) > 10 ? lakeL : lake;
    });
    // 土手の岩
    for (let i = 0; i < 17; i++) {
      const a = -0.62 + i * (Math.PI + 1.24 - 0.001) / 16;
      const x = 2 + Math.cos(a) * 24.5, y = 5 + Math.sin(a) * 23.5;
      const r = 4 + ((i * 7) % 3) * 0.9;
      S.ell(x, y, 1.4 + (i % 2), r, r * 0.9, r * 0.72, i % 3 === 0 ? tan : rock);
      if (i % 2 === 0) S.ell(x + Math.cos(a) * 3, y + Math.sin(a) * 3, -2, 3.4, 3.4, 2.8, i % 4 === 0 ? rock : tan);
    }
    const p = t < 30 ? t / 30 : 1;
    if (t < 36) {
      const x = 28 - p * 15, y = 8 + p * 7;
      const z = 7 - p * 5 + Math.abs(Math.sin(p * Math.PI * 3)) * 6 * (1 - p * 0.5);
      S.ell(x, y, z, 2.6, 2.6, 2.4, pebble);
    } else {
      const r = 2 + (t - 36) * 0.85, pts = [];
      for (let i = 0; i <= 20; i++) { const a = i * TAU / 20; pts.push([13 + Math.cos(a) * r, 15 + Math.sin(a) * r, 2.2]); }
      S.line(pts, splash);
      if (t < 40) for (const d of [-2.4, 0, 2.4]) S.dot([13 + d, 15 - d, 5 + (t - 36) * 1.4 - Math.abs(d)], splash);
    }
  };
})();

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return moraine_lake_iso;
},
function(){
const prayer_flags_iso = (() => {
  // 五色の祈祷旗　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.732, OX = 40, OY = 54;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], posts = [], curM = null, curT = null, recolor = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, M, T) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = T === undefined ? curT : T; o.id = nextId++;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形を ax 方向へ押し出した柱（ax: 0=x 1=y 2=z）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const n = [0, 0, 0];
      n[u] = (q[1] - p[1]) / l; n[v] = -(q[0] - p[0]) / l;
      pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const hiN = [0, 0, 0], loN = [0, 0, 0];
    hiN[ax] = 1; loN[ax] = -1;
    pl.push(hiN[0], hiN[1], hiN[2], a1, loN[0], loN[1], loN[2], -a0);
    const b = bounds(all);
    add(0, { pl, c: b[0], r: b[1], mat, pat });
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 1;
      w = [w[0] / l, w[1] / l, w[2] / l];
      let u = [-w[1], w[0], 0];
      const ul = Math.hypot(u[0], u[1]);
      u = ul < 1e-6 ? [1, 0, 0] : [u[0] / ul, u[1] / ul, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T = a;
      if (curM) { T = world(a); M = mm(curM, M); }
      add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat }, M, T);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(1, r0 * 0.9)))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(pts, mat, o) { // 1px の線。o.top=最前面、o.w=太さ、o.b=手前寄せ
      const c = mat[2], q = o || {}, id = nextId++;
      let prev = screen(pts[0]);
      for (let i = 1; i < pts.length; i++) {
        const cur = screen(pts[i]);
        const n = Math.max(1, Math.abs(cur[0] - prev[0]), Math.abs(cur[1] - prev[1]));
        for (let j = 0; j <= n; j++) {
          const x = Math.round(prev[0] + (cur[0] - prev[0]) * j / n), y = Math.round(prev[1] + (cur[1] - prev[1]) * j / n);
          const d = prev[2] + (cur[2] - prev[2]) * j / n + (q.b === undefined ? 1 : q.b);
          for (let dx = 0; dx < (q.w || 1); dx++) for (let dy = 0; dy < (q.w || 1); dy++) {
            if (q.top) posts.push([x + dx, y + dy, c]);
            else lines.push([x + dx, y + dy, d, c, id]);
          }
        }
        prev = cur;
      }
    },
    dot(p, mat, w, h) { // 輪郭なしの光の点
      const s = screen(p);
      for (let dx = 0; dx < (w || 1); dx++) for (let dy = 0; dy < (h || w || 1); dy++) posts.push([s[0] + dx, s[1] + dy, mat[2]]);
    },
    spark(p, r, mat, core) {
      const s = screen(p);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) < r ? (core || [0, 0, 0xffffffff])[2] : mat[2];
        posts.push([s[0] + k, s[1], c], [s[0], s[1] + k, c]);
      }
    },
    recolor(fn) { recolor = fn; }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      if (dz > -1e-6 && dz < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; lines = []; posts = []; curM = null; curT = null; recolor = null; nextId = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const q of lines) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; oid[i] = q[4]; col[i] = q[3]; lin[i] = q[3];
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
          if (recolor) px[i] = recolor(px[i], x, y);
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of posts) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const build = (function () {
  const sets = ["#2c7ce8", "#eef0f8", "#e83c38", "#34bc64", "#ffc828"].map(c => ramp(c, 0.45));
  const marks = ["#123c90", "#7880a0", "#8c1420", "#14683c", "#a86c08"].map(c => flat(c));
  const pole = ramp("#9a622c"), gold = ramp("#ffcb3d"), rope = flat("#a88850"), stone = ramp("#948e9a"), grass = ramp("#549844"), grassH = ramp("#90cc68"), soil = ramp("#80644c"), wind = flat("#b8d0f0");
  return function (t, S) {
    S.box(-32, 32, -13, 13, -7, -3, soil);
    S.box(-32, 32, -13, 13, -3, 0, grass, (x, y, z, nx, ny, nz) => (nz > 0.5 && ((Math.floor(x) * 7 + Math.floor(y) * 13) % 19 + 19) % 19 === 0 ? grassH : grass));
    for (const x of [-28, 28]) {
      S.box(x - 1.8, x + 1.8, -1.8, 1.8, 0, 46, pole);
      S.ell(x, 0, 48, 3, 3, 3.2, gold);
      S.ell(x + 2, 3, 1.4, 4.4, 3.6, 3, stone);
      S.ell(x - 3, -2, 1, 3.4, 3.4, 2.4, stone);
      S.ell(x - 1, 5, 0.6, 2.8, 2.8, 2, stone);
    }
    function row(z0, sag, shift, y0) {
      const at = (x) => z0 - sag * (1 - (x / 28) * (x / 28));
      const pts = [];
      for (let x = -28; x <= 28; x += 4) pts.push([x, y0, at(x)]);
      S.line(pts, rope, { b: 2 });
      for (let i = 0; i < 5; i++) {
        const x0 = -26 + i * 10.7, c = (i + (shift ? 2 : 0)) % 5;
        for (let k = 0; k < 5; k++) {
          const x = x0 + k * 1.8, ph = t / 48 * TAU * 2 - (x + shift) * 0.2;
          const wave = Math.sin(ph), slope = Math.cos(ph);
          const yy = y0 + wave * 2.6, zz = at(x + 0.9) - 0.4;
          const base = sets[c];
          const m = slope > 0.45 ? [base[1], base[2], base[3], base[4], base[4]] : slope < -0.5 ? [base[0], base[0], base[1], base[2], base[3]] : base;
          S.box(x, x + 1.9, yy - 0.7, yy + 0.7, zz - 12.5 + wave * 1.2 + (k % 2) * 0.8, zz, m);
        }
        const x = x0 + 4.5, wave = Math.sin(t / 48 * TAU * 2 - (x + shift) * 0.2);
        const cz = at(x) - 6, cy = y0 + wave * 2.6 + 1.6;
        for (const [dx, dz] of [[0, 2.6], [-2.4, 0], [0, 0], [2.4, 0], [0, -2.6]]) S.line([[x + dx, cy, cz + dz], [x + dx + 0.6, cy, cz + dz]], marks[c], { b: 3 });
      }
    }
    row(45, 7, 0, 0);
    row(24, 7, 23, 0);
    for (let k = 0; k < 3; k++) {
      const x = ((t * 1.4 + k * 22) % 56) - 28;
      const z = 8 + k * 16 + Math.sin(x / 6) * 2;
      S.line([[x, 10, z], [x + 6, 10, z + 1]], wind, { top: true });
    }
  };
})();

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return prayer_flags_iso;
},
function(){
const ondes_martenot_iso = (() => {
  // 電子の波の鍵盤オンド　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.657, OX = 41, OY = 59;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], posts = [], curM = null, curT = null, recolor = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, M, T) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = T === undefined ? curT : T; o.id = nextId++;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形を ax 方向へ押し出した柱（ax: 0=x 1=y 2=z）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const n = [0, 0, 0];
      n[u] = (q[1] - p[1]) / l; n[v] = -(q[0] - p[0]) / l;
      pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const hiN = [0, 0, 0], loN = [0, 0, 0];
    hiN[ax] = 1; loN[ax] = -1;
    pl.push(hiN[0], hiN[1], hiN[2], a1, loN[0], loN[1], loN[2], -a0);
    const b = bounds(all);
    add(0, { pl, c: b[0], r: b[1], mat, pat });
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 1;
      w = [w[0] / l, w[1] / l, w[2] / l];
      let u = [-w[1], w[0], 0];
      const ul = Math.hypot(u[0], u[1]);
      u = ul < 1e-6 ? [1, 0, 0] : [u[0] / ul, u[1] / ul, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T = a;
      if (curM) { T = world(a); M = mm(curM, M); }
      add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat }, M, T);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(1, r0 * 0.9)))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(pts, mat, o) { // 1px の線。o.top=最前面、o.w=太さ、o.b=手前寄せ
      const c = mat[2], q = o || {}, id = nextId++;
      let prev = screen(pts[0]);
      for (let i = 1; i < pts.length; i++) {
        const cur = screen(pts[i]);
        const n = Math.max(1, Math.abs(cur[0] - prev[0]), Math.abs(cur[1] - prev[1]));
        for (let j = 0; j <= n; j++) {
          const x = Math.round(prev[0] + (cur[0] - prev[0]) * j / n), y = Math.round(prev[1] + (cur[1] - prev[1]) * j / n);
          const d = prev[2] + (cur[2] - prev[2]) * j / n + (q.b === undefined ? 1 : q.b);
          for (let dx = 0; dx < (q.w || 1); dx++) for (let dy = 0; dy < (q.w || 1); dy++) {
            if (q.top) posts.push([x + dx, y + dy, c]);
            else lines.push([x + dx, y + dy, d, c, id]);
          }
        }
        prev = cur;
      }
    },
    dot(p, mat, w, h) { // 輪郭なしの光の点
      const s = screen(p);
      for (let dx = 0; dx < (w || 1); dx++) for (let dy = 0; dy < (h || w || 1); dy++) posts.push([s[0] + dx, s[1] + dy, mat[2]]);
    },
    spark(p, r, mat, core) {
      const s = screen(p);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) < r ? (core || [0, 0, 0xffffffff])[2] : mat[2];
        posts.push([s[0] + k, s[1], c], [s[0], s[1] + k, c]);
      }
    },
    recolor(fn) { recolor = fn; }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      if (dz > -1e-6 && dz < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; lines = []; posts = []; curM = null; curT = null; recolor = null; nextId = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const q of lines) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; oid[i] = q[4]; col[i] = q[3]; lin[i] = q[3];
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
          if (recolor) px[i] = recolor(px[i], x, y);
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of posts) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const build = (function () {
  const wood = ramp("#8a4a24"), woodD = ramp("#62301a"), woodL = ramp("#c07c40"), lotus = ramp("#cc7c2c"), lotusL = ramp("#fcd888", 0.4), vein = flat("#8a4a1c");
  const gold = ramp("#ffcb3d"), ivory = ramp("#f8f4ec", 0.3), black = ramp("#3a3048"), press = ramp("#78d8ff", 0.3), wire = flat("#f4f4ff");
  const w1 = flat("#2898e0"), w2 = flat("#70d8ff"), w3 = flat("#b878f0"), ice = flat("#a8e8ff");
  return function (t, S) {
    const slide = Math.sin(t / 48 * TAU);
    const rx = slide * 17;
    for (const x of [-28, 24]) for (const y of [-11, 8]) S.box(x, x + 4, y, y + 4, -4, 15, woodD);
    S.box(-30, 30, -13, 14, 13, 24, wood, (x, y, z, nx, ny) => (ny > 0.5 && Math.abs(z - 16) < 0.7 ? woodL : wood));
    // 鍵盤
    S.box(-25, 25, -1, 12, 24, 25.6, ivory, (x, y, z, nx, ny, nz) => (nz > 0.5 && ((x + 25) % 4) < 0.9 ? black : ivory));
    for (let i = 0; i < 12; i++) {
      if (i % 7 === 2 || i % 7 === 6) continue;
      S.box(-22.4 + i * 4, -20.2 + i * 4, -1, 6, 25.6, 27.4, black);
    }
    const key = -25 + Math.floor((rx + 20) / 4) * 4;
    S.box(key + 0.8, key + 3.6, 7, 11.6, 25.6, 26.4, press);
    S.box(-29, 29, -13, -4, 24, 27, woodD);
    // つまみ
    for (let i = 0; i < 3; i++) {
      S.cyl(11 + i * 6.6, -8, 27, 30, 2.4, 2.2, gold);
    }
    // 輪を通す糸
    for (const x of [-27, 27]) S.box(x - 2, x + 2, 14, 18, 16, 22, gold);
    S.line([[-27, 17, 19], [27, 17, 19]], wire, { b: 2 });
    const pts = [];
    for (let i = 0; i <= 18; i++) { const a = i * TAU / 18; pts.push([rx + Math.cos(a) * 4.4, 17, 19 + Math.sin(a) * 4.4]); }
    S.line(pts, gold, { w: 2, b: 4 });
    // 蓮形の響き板（左奥）
    S.box(-20, -16, -11, -7, 27, 35, woodD);
    const L = [[-18, 31], [-27, 37], [-31, 48], [-28, 57], [-22, 53], [-21, 62], [-17, 68], [-13, 62], [-12, 53], [-6, 57], [-4, 48], [-8, 37]];
    S.ypr(-11, -7, [L[0], L[1], L[2], L[11]], lotus);
    S.ypr(-11, -7, [L[2], L[3], L[4], [-17, 44]], lotus);
    S.ypr(-11, -7, [L[4], L[5], L[6], L[7], L[8], [-17, 44]], lotus);
    S.ypr(-11, -7, [L[8], L[9], L[10], [-17, 44]], lotus);
    S.ypr(-11, -7, [[-17, 44], L[10], L[11], L[0], L[2]], lotus);
    S.ypr(-7.2, -6, [[-18, 35], [-25, 43], [-22, 49], [-17, 60], [-12, 49], [-9, 43], [-16, 35]], lotusL);
    for (let k = -2; k <= 2; k++) S.line([[-17 + k * 1.2, -5.6, 36], [-17 + k * 3, -5.6, 54 - Math.abs(k) * 4]], vein, { b: 3 });
    // 波形の光
    const amp = 3 + (slide + 1) * 1.2;
    const a = [], b = [];
    for (let i = 0; i <= 34; i++) {
      const env = Math.sin(i / 34 * Math.PI);
      const freq = 0.45 + (slide + 1) * 0.1;
      const x = -2 + i * 0.95;
      a.push([x, -12, 47 + Math.sin(i * freq - t / 48 * TAU * 4) * amp * env + i * 0.1]);
      b.push([x, -12, 38 - Math.sin(i * freq - t / 48 * TAU * 4 + 1.6) * amp * env * 0.7]);
    }
    S.line(a, w2, { w: 2, top: true });
    S.line(a.map(p => [p[0], p[1], p[2] - 2]), w1, { top: true });
    S.line(b, w3, { top: true });
    S.spark([-2 + ((t * 2) % 30), -12, 59], 2, ice);
  };
})();

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return ondes_martenot_iso;
},
function(){
const kipp_apparatus_iso = (() => {
  // キップの気体発生装置　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.676, OX = 37, OY = 58;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], posts = [], curM = null, curT = null, recolor = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, M, T) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = T === undefined ? curT : T; o.id = nextId++;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形を ax 方向へ押し出した柱（ax: 0=x 1=y 2=z）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const n = [0, 0, 0];
      n[u] = (q[1] - p[1]) / l; n[v] = -(q[0] - p[0]) / l;
      pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const hiN = [0, 0, 0], loN = [0, 0, 0];
    hiN[ax] = 1; loN[ax] = -1;
    pl.push(hiN[0], hiN[1], hiN[2], a1, loN[0], loN[1], loN[2], -a0);
    const b = bounds(all);
    add(0, { pl, c: b[0], r: b[1], mat, pat });
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 1;
      w = [w[0] / l, w[1] / l, w[2] / l];
      let u = [-w[1], w[0], 0];
      const ul = Math.hypot(u[0], u[1]);
      u = ul < 1e-6 ? [1, 0, 0] : [u[0] / ul, u[1] / ul, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T = a;
      if (curM) { T = world(a); M = mm(curM, M); }
      add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat }, M, T);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(1, r0 * 0.9)))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(pts, mat, o) { // 1px の線。o.top=最前面、o.w=太さ、o.b=手前寄せ
      const c = mat[2], q = o || {}, id = nextId++;
      let prev = screen(pts[0]);
      for (let i = 1; i < pts.length; i++) {
        const cur = screen(pts[i]);
        const n = Math.max(1, Math.abs(cur[0] - prev[0]), Math.abs(cur[1] - prev[1]));
        for (let j = 0; j <= n; j++) {
          const x = Math.round(prev[0] + (cur[0] - prev[0]) * j / n), y = Math.round(prev[1] + (cur[1] - prev[1]) * j / n);
          const d = prev[2] + (cur[2] - prev[2]) * j / n + (q.b === undefined ? 1 : q.b);
          for (let dx = 0; dx < (q.w || 1); dx++) for (let dy = 0; dy < (q.w || 1); dy++) {
            if (q.top) posts.push([x + dx, y + dy, c]);
            else lines.push([x + dx, y + dy, d, c, id]);
          }
        }
        prev = cur;
      }
    },
    dot(p, mat, w, h) { // 輪郭なしの光の点
      const s = screen(p);
      for (let dx = 0; dx < (w || 1); dx++) for (let dy = 0; dy < (h || w || 1); dy++) posts.push([s[0] + dx, s[1] + dy, mat[2]]);
    },
    spark(p, r, mat, core) {
      const s = screen(p);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) < r ? (core || [0, 0, 0xffffffff])[2] : mat[2];
        posts.push([s[0] + k, s[1], c], [s[0], s[1] + k, c]);
      }
    },
    recolor(fn) { recolor = fn; }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      if (dz > -1e-6 && dz < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; lines = []; posts = []; curM = null; curT = null; recolor = null; nextId = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const q of lines) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; oid[i] = q[4]; col[i] = q[3]; lin[i] = q[3];
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
          if (recolor) px[i] = recolor(px[i], x, y);
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of posts) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const build = (function () {
  const base = ramp("#7c849c"), glass = ramp("#c8e4f4", 0.35), glassD = ramp("#a4c8e0", 0.4), liq = ramp("#38b480", 0.45), liqL = ramp("#8cf0c0", 0.3);
  const shine = flat("#ffffff"), metal = flat("#687088"), metalL = flat("#e0e8f8"), stop = ramp("#b85828"), black = ramp("#505874"), red = ramp("#e83c38"), bub = flat("#ffffff"), bubR = flat("#2890a0"), gas = flat("#88c8e0"), mouth = flat("#3888a8");
  return function (t, S) {
    const k = (Math.sin(t / 48 * TAU) + 1) / 2;
    S.box(-17, 24, -15, 17, -5, 0, base);
    const bulb = (z, r, level) => {
      const h = level - z, rs = Math.sqrt(Math.max(1, r * r - h * h));
      S.ell(0, 0, z, r, r, r, glass, (x, y, zz, nx, ny) => {
        const up = zz - z - (x + y) / 2, sx = (x - y) / (1.3 * rs), sy = (up - h) / (0.6 * rs);
        if (Math.hypot(x - y, up * 1.6) > r * 2.3) return glassD;
        if (sx * sx + sy * sy < 1) return liqL;
        if (up < h) return liq;
        return nx > 0.55 && ny < 0.5 ? glassD : glass;
      });
      const a = [];
      for (let i = 0; i <= 8; i++) {
        const q = 0.25 + i * 0.09, ux = -0.35, uy = 0.75;
        a.push([ux * r * Math.cos(q) * 1.04, uy * r * Math.cos(q) * 1.04, z + r * Math.sin(q) * 0.9 + 1]);
      }
      S.line(a, shine, { b: 4 });
    };
    S.cyl(0, 0, 0, 3, 9, 9, glassD);
    bulb(14, 14, 17 - 7 * (1 - k));
    S.cyl(0, 0, 26, 33, 4.4, 4.4, glass);
    bulb(40, 11, 33 + k * 9);
    S.cyl(0, 0, 50, 55, 3.6, 3.6, glass);
    bulb(63, 9.4, 58 + k * 7);
    S.cyl(0, 0, 71.6, 74, 4.6, 5.2, glass);
    S.line([[-0.6, 9.8, 58 + k * 4], [-1.4, 15, 14]], liq, { w: 2, b: 2 });
    for (const [x, z] of [[-7, 37], [-2, 34], [3, 35], [7, 38]]) {
      S.dot([x, 9, z], metal, 3, 2);
      S.dot([x, 9, z + 1.4], metalL, 2, 1);
    }
    for (let i = 0; i < 9; i++) {
      const p = (t * 2 + i * 11) % 24;
      const x = -8 + (i * 7) % 15, z = 37 + p * 0.55;
      if (z < 48) {
        if (i % 3 === 0) S.dot([x, 10, z], bubR, 2, 2);
        else S.dot([x, 10, z], bub);
      }
    }
    // 栓と導管
    S.rod([8, -4, 44], [18, -9, 44], 2.2, 2.2, glass);
    S.rod([18, -9, 44], [23, -12, 50], 2.2, 2.2, glass);
    S.rod([23, -12, 50], [23, -12, 64], 2.2, 2.2, glass);
    S.rod([11, -5.4, 44], [15, -7.4, 44], 3.6, 3.6, stop);
    S.cyl(13, -6.4, 46, 52, 1.6, 1.6, black);
    S.rod([9, -4, 53], [17, -9, 53], 2, 2, red);
    for (let i = 0; i < 3; i++) {
      const p = (t + i * 8) % 24;
      if (p < 12) S.dot([8 + p * 0.9, -4 - p * 0.45, 45], mouth, 2, 2);
      const z = 68 + p * 0.45, x = 23 + Math.round(Math.sin(p / 3 + i)) * 3;
      const r = 1.2 + p / 12, pts = [];
      for (let j = 0; j <= 10; j++) { const a = j * TAU / 10; pts.push([x + Math.cos(a) * r, -12 - Math.cos(a) * r, z + Math.sin(a) * r]); }
      S.line(pts, gas, { top: true });
    }
  };
})();

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return kipp_apparatus_iso;
},
function(){
const ainu_attus_iso = (() => {
  // アイヌ文様の樹皮衣　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.612, OX = 37, OY = 60;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], posts = [], curM = null, curT = null, recolor = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, M, T) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = T === undefined ? curT : T; o.id = nextId++;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形を ax 方向へ押し出した柱（ax: 0=x 1=y 2=z）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const n = [0, 0, 0];
      n[u] = (q[1] - p[1]) / l; n[v] = -(q[0] - p[0]) / l;
      pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const hiN = [0, 0, 0], loN = [0, 0, 0];
    hiN[ax] = 1; loN[ax] = -1;
    pl.push(hiN[0], hiN[1], hiN[2], a1, loN[0], loN[1], loN[2], -a0);
    const b = bounds(all);
    add(0, { pl, c: b[0], r: b[1], mat, pat });
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 1;
      w = [w[0] / l, w[1] / l, w[2] / l];
      let u = [-w[1], w[0], 0];
      const ul = Math.hypot(u[0], u[1]);
      u = ul < 1e-6 ? [1, 0, 0] : [u[0] / ul, u[1] / ul, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T = a;
      if (curM) { T = world(a); M = mm(curM, M); }
      add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat }, M, T);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(1, r0 * 0.9)))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(pts, mat, o) { // 1px の線。o.top=最前面、o.w=太さ、o.b=手前寄せ
      const c = mat[2], q = o || {}, id = nextId++;
      let prev = screen(pts[0]);
      for (let i = 1; i < pts.length; i++) {
        const cur = screen(pts[i]);
        const n = Math.max(1, Math.abs(cur[0] - prev[0]), Math.abs(cur[1] - prev[1]));
        for (let j = 0; j <= n; j++) {
          const x = Math.round(prev[0] + (cur[0] - prev[0]) * j / n), y = Math.round(prev[1] + (cur[1] - prev[1]) * j / n);
          const d = prev[2] + (cur[2] - prev[2]) * j / n + (q.b === undefined ? 1 : q.b);
          for (let dx = 0; dx < (q.w || 1); dx++) for (let dy = 0; dy < (q.w || 1); dy++) {
            if (q.top) posts.push([x + dx, y + dy, c]);
            else lines.push([x + dx, y + dy, d, c, id]);
          }
        }
        prev = cur;
      }
    },
    dot(p, mat, w, h) { // 輪郭なしの光の点
      const s = screen(p);
      for (let dx = 0; dx < (w || 1); dx++) for (let dy = 0; dy < (h || w || 1); dy++) posts.push([s[0] + dx, s[1] + dy, mat[2]]);
    },
    spark(p, r, mat, core) {
      const s = screen(p);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) < r ? (core || [0, 0, 0xffffffff])[2] : mat[2];
        posts.push([s[0] + k, s[1], c], [s[0], s[1] + k, c]);
      }
    },
    recolor(fn) { recolor = fn; }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      if (dz > -1e-6 && dz < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; lines = []; posts = []; curM = null; curT = null; recolor = null; nextId = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const q of lines) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; oid[i] = q[4]; col[i] = q[3]; lin[i] = q[3];
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
          if (recolor) px[i] = recolor(px[i], x, y);
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of posts) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const build = (function () {
  const bark = ramp("#ac7844"), barkD = ramp("#8c5a30"), barkH = ramp("#c8945c"), navy = ramp("#283878", 0.45), white = ramp("#f4f0e0", 0.2);
  const wood = ramp("#6c442c"), gold = ramp("#ffcb3d"), base = ramp("#a87c54"), thread = ramp("#5a3418");
  return function (t, S) {
    const s1 = Math.sin(t / 48 * TAU);
    const sl = s1 * 2.2, sr = Math.sin(t / 48 * TAU - 1) * 2.2;
    const sw = (z) => s1 * Math.max(0, 32 - z) / 30 * 3;
    for (const x of [-36, 36]) S.box(x - 3, x + 3, -15, 3, -4, 0, base);
    for (const x of [-37, 35]) { S.box(x, x + 2, -8, -6, -1, 62, wood); S.box(x - 1, x + 3, -11, 3, -1, 1.6, wood); }
    S.rod([-39, -6, 62], [39, -6, 62], 1.8, 1.8, wood);
    for (const x of [-40, 40]) S.ell(x, -6, 62, 3, 3, 3, gold);
    // 白いとげ渦の線（面の少し手前に描く）
    const line = (pts, y) => S.line(pts.map(p => [p[0], y, p[1]]), white, { b: 2.6 });
    // 袖
    for (const [s, d] of [[-1, sl], [1, sr]]) {
      S.ypr(-2, 1.8, [[s * 10, 61], [s * 33, 59], [s * 34 + d, 37], [s * 17 + d, 35], [s * 12, 41]], bark, (x, y, z, nx, ny) => {
        if (ny > 0.5 && z > 37.4 && z < 46) return navy;
        return ny > 0.5 && ((Math.floor(z) % 4 === 0) && ((Math.floor(x) + Math.floor(z)) % 7 + 7) % 7 === 0) ? barkH : bark;
      });
      line([[s * 31.5 + d, 39], [s * 28 + d, 44], [s * 25 + d, 40.6], [s * 21.6 + d, 44.6], [s * 18 + d, 40]], 2.2);
      line([[s * 28 + d, 44], [s * 28 + d, 46]], 2.2);
    }
    // 身ごろ（高さごとに横へゆらす）
    const bands = 9, z0 = 3, z1 = 62;
    const half = (z) => 12.4 + (62 - z) / 59 * 3.6;
    for (let i = 0; i < bands; i++) {
      const a = z0 + (z1 - z0) * i / bands, b = z0 + (z1 - z0) * (i + 1) / bands;
      const o = sw((a + b) / 2);
      S.ypr(-2.4, 2.2, [[o - half(a), a], [o + half(a), a], [o + half(b), b + 0.3], [o - half(b), b + 0.3]], bark, (x, y, z, nx, ny) => {
        if (ny < 0.5) return barkD;
        const u = x - o, au = Math.abs(u);
        if (z > 45 && au < (z - 45) * 0.55 + 1.6) return au < (z - 45) * 0.55 - 1.4 ? thread : navy;
        if (z < 22) return au < 3 && z > 15 + (3 - au) * 1.6 ? bark : navy;
        if (z >= 25.6 && z < 29.6) return navy;
        if (z >= 32 && z < 46 && au < 10 && !(au < 3 && (z > 43 || z < 35))) return navy;
        return ((Math.floor(z) % 4 === 0) && ((Math.floor(u) + Math.floor(z)) % 7 + 7) % 7 === 0) ? barkH : bark;
      });
    }
    const curl = (x, z, dx, dz) => {
      const o = sw(z + dz * 2), P = (u, v) => [x + o + u * dx, z + v * dz];
      line([P(0, 0), P(4, 0), P(5.4, 1.4), P(5.4, 2.6), P(4, 5), P(2.6, 2.6), P(2.6, 2.4)], 2.6);
      line([P(0, 0), P(-1.4, -1.4)], 2.6);
    };
    curl(-12, 6, 1, 1); curl(12, 6, -1, 1); curl(-12, 19.6, 1, -1); curl(12, 19.6, -1, -1);
    const o1 = sw(12);
    line([[o1, 7], [o1 - 4, 11], [o1, 15], [o1 + 4, 11], [o1, 7]], 2.6);
    line([[o1, 5], [o1, 7]], 2.6);
    curl(-8, 34, 1, 1); curl(8, 34, -1, 1);
    line([[-4, 39], [0, 43], [4, 39]], 2.6);
    line([[sw(52) - 8, 62], [sw(52) - 1.6, 47], [sw(52) + 1.6, 47], [sw(52) + 8, 62]], 2.6);
    for (let x = -12; x <= 12; x += 4) line([[x + sw(27), 27.4], [x + sw(27) + 0.8, 27.4]], 2.6);
  };
})();

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return ainu_attus_iso;
},
function(){
const threshing_flail_iso = (() => {
  // 麦打ちの唐竿　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.703, OX = 38, OY = 49;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], posts = [], curM = null, curT = null, recolor = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, M, T) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = T === undefined ? curT : T; o.id = nextId++;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形を ax 方向へ押し出した柱（ax: 0=x 1=y 2=z）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const n = [0, 0, 0];
      n[u] = (q[1] - p[1]) / l; n[v] = -(q[0] - p[0]) / l;
      pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const hiN = [0, 0, 0], loN = [0, 0, 0];
    hiN[ax] = 1; loN[ax] = -1;
    pl.push(hiN[0], hiN[1], hiN[2], a1, loN[0], loN[1], loN[2], -a0);
    const b = bounds(all);
    add(0, { pl, c: b[0], r: b[1], mat, pat });
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 1;
      w = [w[0] / l, w[1] / l, w[2] / l];
      let u = [-w[1], w[0], 0];
      const ul = Math.hypot(u[0], u[1]);
      u = ul < 1e-6 ? [1, 0, 0] : [u[0] / ul, u[1] / ul, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T = a;
      if (curM) { T = world(a); M = mm(curM, M); }
      add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat }, M, T);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(1, r0 * 0.9)))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(pts, mat, o) { // 1px の線。o.top=最前面、o.w=太さ、o.b=手前寄せ
      const c = mat[2], q = o || {}, id = nextId++;
      let prev = screen(pts[0]);
      for (let i = 1; i < pts.length; i++) {
        const cur = screen(pts[i]);
        const n = Math.max(1, Math.abs(cur[0] - prev[0]), Math.abs(cur[1] - prev[1]));
        for (let j = 0; j <= n; j++) {
          const x = Math.round(prev[0] + (cur[0] - prev[0]) * j / n), y = Math.round(prev[1] + (cur[1] - prev[1]) * j / n);
          const d = prev[2] + (cur[2] - prev[2]) * j / n + (q.b === undefined ? 1 : q.b);
          for (let dx = 0; dx < (q.w || 1); dx++) for (let dy = 0; dy < (q.w || 1); dy++) {
            if (q.top) posts.push([x + dx, y + dy, c]);
            else lines.push([x + dx, y + dy, d, c, id]);
          }
        }
        prev = cur;
      }
    },
    dot(p, mat, w, h) { // 輪郭なしの光の点
      const s = screen(p);
      for (let dx = 0; dx < (w || 1); dx++) for (let dy = 0; dy < (h || w || 1); dy++) posts.push([s[0] + dx, s[1] + dy, mat[2]]);
    },
    spark(p, r, mat, core) {
      const s = screen(p);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) < r ? (core || [0, 0, 0xffffffff])[2] : mat[2];
        posts.push([s[0] + k, s[1], c], [s[0], s[1] + k, c]);
      }
    },
    recolor(fn) { recolor = fn; }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      if (dz > -1e-6 && dz < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; lines = []; posts = []; curM = null; curT = null; recolor = null; nextId = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const q of lines) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; oid[i] = q[4]; col[i] = q[3]; lin[i] = q[3];
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
          if (recolor) px[i] = recolor(px[i], x, y);
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of posts) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const build = (function () {
  const mat = ramp("#ccaa50"), matD = ramp("#a88030"), wheat = ramp("#e8b838", 0.45), wheatL = ramp("#fcd860", 0.4), tie = ramp("#8a4a18"), ear = ramp("#fcd048", 0.45);
  const wood = ramp("#b0742c"), grip = ramp("#6a3818"), beat = ramp("#86501e"), beatD = ramp("#4a2810"), leather = ramp("#d84830"), awn = flat("#fcd860"), grain = ramp("#ffe060", 0.4), spark = flat("#ff8838");
  return function (t, S) {
    let a, b;
    if (t < 18) { a = -0.55 - (t / 18) * 0.55; b = -1.9 + Math.sin(t / 18 * Math.PI) * 0.4 - (t / 18) * 1.6; }
    else if (t < 24) { const p = (t - 17) / 7; a = -1.1 + p * p * 1.15; b = -3.5 + p * p * 4.9; }
    else if (t < 34) { a = 0.05; b = 1.45 + (t < 28 ? Math.sin((t - 24) / 4 * Math.PI) * -0.25 : 0); }
    else { const p = (t - 34) / 14; a = 0.05 - p * 0.6; b = 1.45 - p * 3.35; }
    const hit = t >= 23 && t < 40;
    const sq = t >= 23 && t < 29 ? 1.6 : 0;
    S.xf(Rz(-Math.PI / 2));
    S.box(-30, 33, -17, 19, -3, 0, mat, (x, y, z, nx, ny, nz) => (nz > 0.5 && ((y + 40) % 5) < 1 && ((x + 40 + Math.floor((y + 40) / 5) * 4) % 8) < 4 ? matD : mat));
    for (let i = 0; i < 11; i++) {
      const y = -9 + i * 1.8;
      S.rod([-6, y * 0.45 + 2, 2.4 + (i % 3)], [22 + (i % 3) * 2, y * 1.25, 2.6 + ((i * 2) % 4) * 1.2 - sq * 0.6], 1.2, 1.2, i % 2 ? wheat : wheatL);
    }
    S.box(2, 5.6, -8, 10, 0, 7.4 - sq, tie);
    for (const [x, y, z] of [[24, -10, 3], [28, -3, 5], [25, 4, 3], [29, 10, 3], [22, 13, 2.6], [23, -2, 7]]) {
      S.ell(x, y, z - sq * 0.6, 4.4, 2.7, 2.5, ear);
      S.line([[x + 3, y, z + 1.6 - sq], [x + 7, y, z + 4 - sq]], awn);
    }
    const P0 = [-27, 2, 12], L = 33;
    const J = [P0[0] + Math.cos(a) * L, 2, P0[2] - Math.sin(a) * L];
    const dir = (r) => [J[0] + Math.cos(b) * r, 2, J[2] - Math.sin(b) * r];
    S.rod(P0, J, 1.9, 1.9, wood);
    S.rod(P0, [P0[0] + Math.cos(a) * 9, 2, P0[2] - Math.sin(a) * 9], 2.4, 2.4, grip);
    S.rod(dir(5), dir(20), 3.2, 3.4, beat);
    S.rod(dir(15.6), dir(17.4), 3.7, 3.7, beatD);
    S.rod(J, dir(5.4), 1.1, 1.1, leather);
    S.ell(J[0], J[1], J[2], 2.7, 2.7, 2.7, leather);
    if (hit) {
      const p = t - 23;
      [[-9, -3.4], [-4, -4.2], [1, -3], [6, -4.6], [10, -2.6], [-12, -2], [4, -2]].forEach(([vx, vz], i) => {
        const x = 10 + (i % 3) * 4 + vx * p * 0.13;
        const y = ((i * 5) % 7 - 3) * (1 + p * 0.35);
        const z = 8 - vz * p * 0.95 - 0.23 * p * p;
        if (z > 0.6) S.ell(x, y, z, 1.7, 1.7, 1.5, grain);
      });
      if (p < 5) for (const [dx, dz] of [[-1, 1], [1, 1], [0, 1.4]]) S.line([[14 + dx * 7, 10, 7 + dz * 7], [14 + dx * 13, 10, 7 + dz * 13]], spark, { top: true });
    }
  };
})();

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return threshing_flail_iso;
},
function(){
const graphene_layers_iso = (() => {
  // 黒鉛の六角薄層　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.763, OX = 40, OY = 59;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], posts = [], curM = null, curT = null, recolor = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, M, T) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = T === undefined ? curT : T; o.id = nextId++;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形を ax 方向へ押し出した柱（ax: 0=x 1=y 2=z）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const n = [0, 0, 0];
      n[u] = (q[1] - p[1]) / l; n[v] = -(q[0] - p[0]) / l;
      pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const hiN = [0, 0, 0], loN = [0, 0, 0];
    hiN[ax] = 1; loN[ax] = -1;
    pl.push(hiN[0], hiN[1], hiN[2], a1, loN[0], loN[1], loN[2], -a0);
    const b = bounds(all);
    add(0, { pl, c: b[0], r: b[1], mat, pat });
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 1;
      w = [w[0] / l, w[1] / l, w[2] / l];
      let u = [-w[1], w[0], 0];
      const ul = Math.hypot(u[0], u[1]);
      u = ul < 1e-6 ? [1, 0, 0] : [u[0] / ul, u[1] / ul, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T = a;
      if (curM) { T = world(a); M = mm(curM, M); }
      add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat }, M, T);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(1, r0 * 0.9)))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(pts, mat, o) { // 1px の線。o.top=最前面、o.w=太さ、o.b=手前寄せ
      const c = mat[2], q = o || {}, id = nextId++;
      let prev = screen(pts[0]);
      for (let i = 1; i < pts.length; i++) {
        const cur = screen(pts[i]);
        const n = Math.max(1, Math.abs(cur[0] - prev[0]), Math.abs(cur[1] - prev[1]));
        for (let j = 0; j <= n; j++) {
          const x = Math.round(prev[0] + (cur[0] - prev[0]) * j / n), y = Math.round(prev[1] + (cur[1] - prev[1]) * j / n);
          const d = prev[2] + (cur[2] - prev[2]) * j / n + (q.b === undefined ? 1 : q.b);
          for (let dx = 0; dx < (q.w || 1); dx++) for (let dy = 0; dy < (q.w || 1); dy++) {
            if (q.top) posts.push([x + dx, y + dy, c]);
            else lines.push([x + dx, y + dy, d, c, id]);
          }
        }
        prev = cur;
      }
    },
    dot(p, mat, w, h) { // 輪郭なしの光の点
      const s = screen(p);
      for (let dx = 0; dx < (w || 1); dx++) for (let dy = 0; dy < (h || w || 1); dy++) posts.push([s[0] + dx, s[1] + dy, mat[2]]);
    },
    spark(p, r, mat, core) {
      const s = screen(p);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) < r ? (core || [0, 0, 0xffffffff])[2] : mat[2];
        posts.push([s[0] + k, s[1], c], [s[0], s[1] + k, c]);
      }
    },
    recolor(fn) { recolor = fn; }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      if (dz > -1e-6 && dz < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; lines = []; posts = []; curM = null; curT = null; recolor = null; nextId = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const q of lines) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; oid[i] = q[4]; col[i] = q[3]; lin[i] = q[3];
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
          if (recolor) px[i] = recolor(px[i], x, y);
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of posts) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const build = (function () {
  const sheet = ramp("#2c2e46", 0.4), side = ramp("#464a68", 0.5), bond = ramp("#646a88", 0.4), bondT = ramp("#9ca4c4", 0.35);
  const white = flat("#ffffff"), cyan = flat("#58e8ff"), pale = flat("#70e8ff");
  return function (t, S) {
    const lift = (1 - Math.cos(t / 48 * TAU)) / 2;
    const R = 4.8, W = Math.sqrt(3) * R, H = 1.5 * R;
    const hexEdge = (u, v) => {
      let best = 1e9, next = 1e9;
      const r0 = Math.round(v / H);
      for (let r = r0 - 1; r <= r0 + 1; r++) {
        const off = (r & 1) ? W / 2 : 0;
        const c0 = Math.round((u - off) / W);
        for (let c = c0 - 1; c <= c0 + 1; c++) {
          const du = u - c * W - off, dv = v - r * H, d = du * du + dv * dv;
          if (d < best) { next = best; best = d; }
          else if (d < next) next = d;
        }
      }
      return Math.sqrt(next) - Math.sqrt(best) < 1.2;
    };
    const flatSheet = (z, ox, oy) => {
      S.box(-24 + ox, 24 + ox, -19 + oy, 19 + oy, z, z + 4, side, (x, y, zz, nx, ny, nz) => (nz > 0.5 ? (hexEdge(x - ox, y - oy) ? bond : sheet) : side));
    };
    flatSheet(0, 0, 0);
    flatSheet(7, 1.4, -1);
    flatSheet(14, -0.8, 0.6);
    const base = 22 + 2 + lift * 6, peel = 0.25 + lift * 0.75;
    const zAt = (x) => base + peel * Math.pow(Math.max(0, x + 2) / 26, 2) * 14;
    const N = 16;
    for (let i = 0; i < N; i++) {
      const a = -24 + i * 3, b = a + 3.05;
      const za = zAt(a), zb = zAt(b);
      S.ypr(-19, 19, [[a, za], [b, zb], [b, zb + 3], [a, za + 3]], side, (x, y, z, nx, ny, nz) => {
        if (nz < 0.5) return side;
        if (!hexEdge(x, y)) return sheet;
        const wave = ((x + y * 1.4 - t * 2) % 48 + 48) % 48;
        return wave < 5 ? white : wave < 12 ? cyan : bondT;
      });
    }
    for (const [x, y, z, i] of [[-28, 6, 40, 0], [28, -14, 40, 1], [-16, -20, 44, 2]]) {
      const p = (t + i * 16) % 48;
      if (p < 16) S.spark([x, y, z + lift * 6], p < 4 || p > 11 ? 1 : 3, pale);
    }
  };
})();

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return graphene_layers_iso;
},
function(){
const tiltrotor_iso = (() => {
  // 傾く翼端プロペラ機　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.568, OX = 36, OY = 53;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], posts = [], curM = null, curT = null, recolor = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, M, T) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = T === undefined ? curT : T; o.id = nextId++;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形を ax 方向へ押し出した柱（ax: 0=x 1=y 2=z）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const n = [0, 0, 0];
      n[u] = (q[1] - p[1]) / l; n[v] = -(q[0] - p[0]) / l;
      pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const hiN = [0, 0, 0], loN = [0, 0, 0];
    hiN[ax] = 1; loN[ax] = -1;
    pl.push(hiN[0], hiN[1], hiN[2], a1, loN[0], loN[1], loN[2], -a0);
    const b = bounds(all);
    add(0, { pl, c: b[0], r: b[1], mat, pat });
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 1;
      w = [w[0] / l, w[1] / l, w[2] / l];
      let u = [-w[1], w[0], 0];
      const ul = Math.hypot(u[0], u[1]);
      u = ul < 1e-6 ? [1, 0, 0] : [u[0] / ul, u[1] / ul, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T = a;
      if (curM) { T = world(a); M = mm(curM, M); }
      add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat }, M, T);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(1, r0 * 0.9)))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(pts, mat, o) { // 1px の線。o.top=最前面、o.w=太さ、o.b=手前寄せ
      const c = mat[2], q = o || {}, id = nextId++;
      let prev = screen(pts[0]);
      for (let i = 1; i < pts.length; i++) {
        const cur = screen(pts[i]);
        const n = Math.max(1, Math.abs(cur[0] - prev[0]), Math.abs(cur[1] - prev[1]));
        for (let j = 0; j <= n; j++) {
          const x = Math.round(prev[0] + (cur[0] - prev[0]) * j / n), y = Math.round(prev[1] + (cur[1] - prev[1]) * j / n);
          const d = prev[2] + (cur[2] - prev[2]) * j / n + (q.b === undefined ? 1 : q.b);
          for (let dx = 0; dx < (q.w || 1); dx++) for (let dy = 0; dy < (q.w || 1); dy++) {
            if (q.top) posts.push([x + dx, y + dy, c]);
            else lines.push([x + dx, y + dy, d, c, id]);
          }
        }
        prev = cur;
      }
    },
    dot(p, mat, w, h) { // 輪郭なしの光の点
      const s = screen(p);
      for (let dx = 0; dx < (w || 1); dx++) for (let dy = 0; dy < (h || w || 1); dy++) posts.push([s[0] + dx, s[1] + dy, mat[2]]);
    },
    spark(p, r, mat, core) {
      const s = screen(p);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) < r ? (core || [0, 0, 0xffffffff])[2] : mat[2];
        posts.push([s[0] + k, s[1], c], [s[0], s[1] + k, c]);
      }
    },
    recolor(fn) { recolor = fn; }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      if (dz > -1e-6 && dz < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; lines = []; posts = []; curM = null; curT = null; recolor = null; nextId = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const q of lines) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; oid[i] = q[4]; col[i] = q[3]; lin[i] = q[3];
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
          if (recolor) px[i] = recolor(px[i], x, y);
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of posts) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const build = (function () {
  const gray = ramp("#9ca8c0", 0.55), grayD = ramp("#727e9a", 0.55), dk = ramp("#647090"), glass = ramp("#3c90d0", 0.45), win = ramp("#285888");
  const tire = ramp("#484c60"), blade = ramp("#c4cce0", 0.45), tipc = ramp("#ffc828", 0.4), hub = ramp("#e83c38"), disc = flat("#88b0e8"), disc2 = flat("#b8d4f8"), air = flat("#a8c4e8"), speed = flat("#70a0e0");
  return function (t, S) {
    const f = t < 14 ? 0 : t < 26 ? (t - 14) / 12 : t < 38 ? 1 : 1 - (t - 38) / 10;
    const ang = (1 - f) * Math.PI / 2;
    const ox = f * 3 - 1;
    const oz = Math.sin(t / 48 * TAU) * 1.6 + f * 2.4;
    const P = (x, y, z) => [x + ox, y, z + oz];
    const ux = Math.cos(ang), uz = Math.sin(ang);
    function rotor(side) {
      const y = side * 28;
      const c = [7 + ox, y, 26 + oz];
      const A = (d) => [c[0] + ux * d, y, c[2] + uz * d];
      S.rod(A(-7), A(11), 4.8, 3.8, side < 0 ? dk : gray);
      S.rod(A(11), A(15), 1.8, 1.8, grayD);
      const h = A(15.6), R = 14.5;
      // 回転面の基底：n=横(y)、m=軸と直交する残りの向き
      const m = [-uz, 0, ux];
      const at = (r, th) => [h[0] + m[0] * Math.sin(th) * r, h[1] + Math.cos(th) * r, h[2] + m[2] * Math.sin(th) * r];
      for (let q = 0; q < 36; q++) {
        if (((q + t * 1.5) % 6) < 3.4) S.line([at(R, q / 36 * TAU), at(R, (q + 1) / 36 * TAU)], disc, { b: 0 });
      }
      const sp = t * TAU / 12 + (side > 0 ? 0.5 : 0);
      for (let k = 0; k < 3; k++) {
        const th = sp + k * TAU / 3;
        S.rod(h, at(R * 0.78, th), 1.3, 1.6, blade);
        S.rod(at(R * 0.78, th), at(R * 0.96, th), 1.6, 1.4, tipc);
        S.line([at(R * 0.7, th - 0.35), at(R * 0.7, th - 0.7)], disc2);
      }
      S.ell(h[0], h[1], h[2], 2.8, 2.8, 2.8, hub);
    }
    rotor(-1);
    // 主翼
    S.box(3 + ox, 11 + ox, -28, 28, 23.6 + oz, 26.6 + oz, grayD);
    // 胴体
    S.rod(P(-18, 0, 15), P(16, 0, 15), 9.6, 9.6, gray, (x, y, z) => (x * x + y * y > 0 && Math.abs(z - 9) < 0.7 ? dk : gray));
    S.ell(16 + ox, 0, 15 + oz, 15, 9.6, 9.6, gray, (x, y, z) => (x > 21 + ox && z > 15.4 + oz ? glass : gray));
    S.rod(P(-18, 0, 16), P(-37, 0, 19), 9.4, 2.8, gray);
    S.ypr(-1.2, 1.2, [[-39 + ox, 19 + oz], [-29 + ox, 19 + oz], [-35 + ox, 36 + oz], [-41 + ox, 36 + oz]], grayD);
    S.box(-40 + ox, -32 + ox, -12, 12, 19 + oz, 21 + oz, dk);
    for (let k = 0; k < 4; k++) {
      const x = -12 + k * 6;
      S.box(x + ox, x + 3 + ox, 8.6, 10, 15 + oz, 18.6 + oz, win);
    }
    // 脚
    for (const [x, y] of [[-10, 6], [-10, -6], [13, 0]]) {
      S.rod(P(x, y, 9), P(x, y, 5 + f * 2), 1.2, 1.2, grayD);
      S.ell(x + ox, y, 4 + oz + f * 2.4, 2.6, 2, 2.6, tire);
    }
    rotor(1);
    if (f < 0.5) {
      for (let k = 0; k < 5; k++) {
        const x = -20 + k * 9, z = -2 - ((t + k * 3) % 6);
        S.line([[x, 4 - (k % 2) * 8, z], [x, 4 - (k % 2) * 8, z - 2.4]], air, { top: true });
      }
    } else {
      for (let k = 0; k < 4; k++) {
        const x = -34 - ((t * 2 + k * 5) % 14);
        S.line([[x, -6 + k * 5, 18 - k * 4], [x + 9, -6 + k * 5, 18 - k * 4]], speed, { top: true });
      }
    }
  };
})();

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return tiltrotor_iso;
},
function(){
const ice_house_iso = (() => {
  // 茅葺きの氷室　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.587, OX = 41, OY = 46;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], posts = [], curM = null, curT = null, recolor = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, M, T) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = T === undefined ? curT : T; o.id = nextId++;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形を ax 方向へ押し出した柱（ax: 0=x 1=y 2=z）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const n = [0, 0, 0];
      n[u] = (q[1] - p[1]) / l; n[v] = -(q[0] - p[0]) / l;
      pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const hiN = [0, 0, 0], loN = [0, 0, 0];
    hiN[ax] = 1; loN[ax] = -1;
    pl.push(hiN[0], hiN[1], hiN[2], a1, loN[0], loN[1], loN[2], -a0);
    const b = bounds(all);
    add(0, { pl, c: b[0], r: b[1], mat, pat });
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 1;
      w = [w[0] / l, w[1] / l, w[2] / l];
      let u = [-w[1], w[0], 0];
      const ul = Math.hypot(u[0], u[1]);
      u = ul < 1e-6 ? [1, 0, 0] : [u[0] / ul, u[1] / ul, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T = a;
      if (curM) { T = world(a); M = mm(curM, M); }
      add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat }, M, T);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(1, r0 * 0.9)))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(pts, mat, o) { // 1px の線。o.top=最前面、o.w=太さ、o.b=手前寄せ
      const c = mat[2], q = o || {}, id = nextId++;
      let prev = screen(pts[0]);
      for (let i = 1; i < pts.length; i++) {
        const cur = screen(pts[i]);
        const n = Math.max(1, Math.abs(cur[0] - prev[0]), Math.abs(cur[1] - prev[1]));
        for (let j = 0; j <= n; j++) {
          const x = Math.round(prev[0] + (cur[0] - prev[0]) * j / n), y = Math.round(prev[1] + (cur[1] - prev[1]) * j / n);
          const d = prev[2] + (cur[2] - prev[2]) * j / n + (q.b === undefined ? 1 : q.b);
          for (let dx = 0; dx < (q.w || 1); dx++) for (let dy = 0; dy < (q.w || 1); dy++) {
            if (q.top) posts.push([x + dx, y + dy, c]);
            else lines.push([x + dx, y + dy, d, c, id]);
          }
        }
        prev = cur;
      }
    },
    dot(p, mat, w, h) { // 輪郭なしの光の点
      const s = screen(p);
      for (let dx = 0; dx < (w || 1); dx++) for (let dy = 0; dy < (h || w || 1); dy++) posts.push([s[0] + dx, s[1] + dy, mat[2]]);
    },
    spark(p, r, mat, core) {
      const s = screen(p);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) < r ? (core || [0, 0, 0xffffffff])[2] : mat[2];
        posts.push([s[0] + k, s[1], c], [s[0], s[1] + k, c]);
      }
    },
    recolor(fn) { recolor = fn; }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      if (dz > -1e-6 && dz < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; lines = []; posts = []; curM = null; curT = null; recolor = null; nextId = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const q of lines) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; oid[i] = q[4]; col[i] = q[3]; lin[i] = q[3];
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
          if (recolor) px[i] = recolor(px[i], x, y);
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of posts) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const build = (function () {
  const straw = ramp("#bc9444"), strawD = ramp("#846020"), strawL = ramp("#f4dc8c", 0.4), band = ramp("#6a4818"), ridge = ramp("#98682c"), wood = ramp("#8a4a24"), woodD = ramp("#62301a"), door = ramp("#9c5c2c"), iron = ramp("#3c3c48"), gold = ramp("#ffcb3d");
  const grass = ramp("#689c48"), soil = ramp("#80644c"), stone = ramp("#948e9a"), dark = flat("#3c1c10"), cold = ramp("#183c68", 0.3), ice = ramp("#a8e8f8", 0.35), mist = flat("#f0fcff"), mist2 = flat("#b8e0f4"), glint = flat("#a8f0ff");
  return function (t, S) {
    const open = t < 8 ? 0 : t < 18 ? (t - 8) / 10 : t < 36 ? 1 : t < 46 ? 1 - (t - 36) / 10 : 0;
    S.box(-31, 31, -27, 30, -7, -3, soil);
    S.box(-31, 31, -27, 30, -3, 0, grass);
    // 低く伏せた厚い茅屋根（棟は奥行き方向）
    const roof = [[-28, 0], [28, 0], [25, 9], [9, 32], [0, 37], [-9, 32], [-25, 9]];
    S.ypr(-22, 12, roof, straw, (x, y, z, nx, ny, nz) => {
      if (Math.abs(z - 11) < 1.2 || Math.abs(z - 24) < 1.2) return band;
      const k = Math.floor(x * 0.9 + y * 0.9), j = Math.floor((z + ((k % 3) + 3) % 3 * 2) / 5);
      const h = ((k * 7 + j * 13) % 11 + 11) % 11;
      return h < 3 ? strawD : h === 5 ? strawL : straw;
    });
    S.rod([0, -24, 37], [0, 14, 37], 3.2, 3.2, ridge);
    for (const y of [9, -18]) {
      S.rod([-7, y, 32], [8, y, 45], 1.6, 1.6, wood);
      S.rod([7, y, 32], [-8, y, 45], 1.6, 1.6, wood);
    }
    // 小さな木戸
    S.box(-13, -10, 12, 17, 0, 22, woodD);
    S.box(10, 13, 12, 17, 0, 22, woodD);
    S.zpr(21, 25, [[-15, 12], [15, 12], [15, 19], [-15, 19]], wood);
    S.box(-10, 10, 12, 13, 0, 21, dark, () => (open > 0 ? cold : dark));
    if (open > 0) {
      for (const [x, z, w, h] of [[-9, 0, 9, 9], [1, 0, 8, 8], [-4, 9, 8, 7]]) {
        S.box(x, x + w, 13, 15, z, z + h, ice);
        S.line([[x + 2, 15.4, z + h - 2], [x + 4, 15.4, z + h - 4]], mist, { b: 3 });
      }
    }
    S.xf(Rz(open * 1.9), [-10, 16, 0]);
    S.box(-10, 10, 15.4, 17.6, 0, 21, door, (x, y, z, nx, ny) => {
      if (ny > 0.5 && (Math.abs(z - 4) < 1.2 || Math.abs(z - 16) < 1.2)) return iron;
      return ny > 0.5 && ((x + 40) % 5) < 0.9 ? woodD : door;
    });
    S.ell(6, 18, 10, 1.8, 1.8, 1.8, gold);
    S.xf(null);
    for (const x of [-20, 20]) {
      S.ell(x, 17, 2, 6, 5, 4.4, stone);
      S.ell(x + (x < 0 ? -5 : 5), 13, 1, 3.6, 3.6, 3, stone);
    }
    S.box(-12, 12, 18, 24, 0, 2, stone);
    if (open > 0.3) {
      for (let i = 0; i < 6; i++) {
        const p = (t + i * 6) % 18, s = i % 2 ? 1 : -1;
        const x = s * (2 + p * 0.9), y = 19 + p * 0.55, z = 2 + (i % 3) + p * 0.15;
        const r = 1.6 + p * 0.14, pts = [];
        for (let j = 0; j <= 10; j++) { const a = j * TAU / 10; pts.push([x + Math.cos(a) * r, y - Math.cos(a) * r, z + Math.sin(a) * r * 0.8]); }
        S.line(pts, p < 10 ? mist : mist2, { top: true });
      }
      S.spark([4, 18, 17], t % 8 < 4 ? 3 : 1, glint);
      S.spark([17, 17, 26], t % 12 < 6 ? 2 : 1, glint);
      S.spark([-19, 17, 24], (t + 6) % 12 < 6 ? 2 : 1, glint);
    }
  };
})();

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return ice_house_iso;
},
function(){
const battery_saver_iso = (() => {
  // 省電力モード　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.816, OX = 46, OY = 61;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], posts = [], curM = null, curT = null, recolor = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, M, T) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = T === undefined ? curT : T; o.id = nextId++;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形を ax 方向へ押し出した柱（ax: 0=x 1=y 2=z）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const n = [0, 0, 0];
      n[u] = (q[1] - p[1]) / l; n[v] = -(q[0] - p[0]) / l;
      pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const hiN = [0, 0, 0], loN = [0, 0, 0];
    hiN[ax] = 1; loN[ax] = -1;
    pl.push(hiN[0], hiN[1], hiN[2], a1, loN[0], loN[1], loN[2], -a0);
    const b = bounds(all);
    add(0, { pl, c: b[0], r: b[1], mat, pat });
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 1;
      w = [w[0] / l, w[1] / l, w[2] / l];
      let u = [-w[1], w[0], 0];
      const ul = Math.hypot(u[0], u[1]);
      u = ul < 1e-6 ? [1, 0, 0] : [u[0] / ul, u[1] / ul, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T = a;
      if (curM) { T = world(a); M = mm(curM, M); }
      add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat }, M, T);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(1, r0 * 0.9)))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(pts, mat, o) { // 1px の線。o.top=最前面、o.w=太さ、o.b=手前寄せ
      const c = mat[2], q = o || {}, id = nextId++;
      let prev = screen(pts[0]);
      for (let i = 1; i < pts.length; i++) {
        const cur = screen(pts[i]);
        const n = Math.max(1, Math.abs(cur[0] - prev[0]), Math.abs(cur[1] - prev[1]));
        for (let j = 0; j <= n; j++) {
          const x = Math.round(prev[0] + (cur[0] - prev[0]) * j / n), y = Math.round(prev[1] + (cur[1] - prev[1]) * j / n);
          const d = prev[2] + (cur[2] - prev[2]) * j / n + (q.b === undefined ? 1 : q.b);
          for (let dx = 0; dx < (q.w || 1); dx++) for (let dy = 0; dy < (q.w || 1); dy++) {
            if (q.top) posts.push([x + dx, y + dy, c]);
            else lines.push([x + dx, y + dy, d, c, id]);
          }
        }
        prev = cur;
      }
    },
    dot(p, mat, w, h) { // 輪郭なしの光の点
      const s = screen(p);
      for (let dx = 0; dx < (w || 1); dx++) for (let dy = 0; dy < (h || w || 1); dy++) posts.push([s[0] + dx, s[1] + dy, mat[2]]);
    },
    spark(p, r, mat, core) {
      const s = screen(p);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) < r ? (core || [0, 0, 0xffffffff])[2] : mat[2];
        posts.push([s[0] + k, s[1], c], [s[0], s[1] + k, c]);
      }
    },
    recolor(fn) { recolor = fn; }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      if (dz > -1e-6 && dz < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; lines = []; posts = []; curM = null; curT = null; recolor = null; nextId = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const q of lines) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; oid[i] = q[4]; col[i] = q[3]; lin[i] = q[3];
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
          if (recolor) px[i] = recolor(px[i], x, y);
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of posts) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const build = (function () {
  const or = ramp("#fc8c1c", 0.45), orD = ramp("#d86810"), cap = ramp("#c8d0e0"), win = ramp("#342430", 0.3);
  const on = [ramp("#fff070", 0.35), ramp("#ffe048", 0.35), ramp("#ffc830", 0.35)], half = ramp("#ac6028"), off = ramp("#4c3844", 0.35);
  const vineC = ramp("#32a434", 0.5), leafC = ramp("#48c444", 0.5), leafV = flat("#b4f478"), gold = flat("#ffd048");
  return function (t, S) {
    const br = (1 - Math.cos(t / 24 * TAU)) / 2;
    const grow = (1 - Math.cos(t / 48 * TAU)) / 2;
    S.box(-13, 13, -10, 10, 0, 56, or, (x, y, z, nx, ny, nz) => (z < 3 || z > 53 ? orD : or));
    S.box(-6, 6, -5, 5, 56, 61, cap);
    S.box(-9.6, 9.6, 10, 10.6, 5, 51, win);
    for (let i = 0; i < 4; i++) {
      const lv = (1 - Math.cos(t / 24 * TAU - i * 0.7)) / 2;
      const m = i < 2 ? (lv > 0.66 ? on[0] : lv > 0.33 ? on[1] : on[2]) : i === 2 && br > 0.55 ? half : off;
      S.box(-7.8, 7.8, 10.4, 11.6, 7.4 + i * 10.8, 15.8 + i * 10.8, m);
    }
    const leaf = (p, a, l, tilt) => {
      if (l < 2) return;
      const d = [Math.cos(a), Math.sin(a) * tilt], n = [-d[1], d[0]];
      const Q = (u, v) => [p[0] + (d[0] * u + n[0] * v) * l, p[2] + (d[1] * u + n[1] * v) * l];
      S.ypr(p[1] - 1, p[1] + 1, [Q(0, 0), Q(0.3, -0.36), Q(0.7, -0.32), Q(1, 0), Q(0.7, 0.32), Q(0.3, 0.36)], leafC);
      const q = Q(0.75, 0);
      S.line([[p[0], p[1] + 1.4, p[2]], [q[0], p[1] + 1.4, q[1]]], leafV, { b: 2 });
    };
    // 本体に巻きつくつる
    S.chain([[-20, 16, 1], [-8, 14, 3], [6, 14, 7], [15, 12, 11], [15, -2, 17], [15, -12, 19], [0, -12, 20], [-15, -12, 22], [-15, 2, 22], [-15, 12, 22], [-4, 13, 25], [9, 13, 29], [15, 11, 33], [15, -4, 39], [13, -12, 42], [-10, -12, 45], [-15, -4, 48], [-15, 11, 50], [-8, 12, 55], [-2, 8, 58]], 1.6, 1.2, vineC, 1.3);
    const br2 = Math.sin(t / 24 * TAU) * 0.12;
    leaf([-19, 16, 2], 2.7 + br2, 11, 1);
    leaf([-13, 16, 2], 0.5 - br2, 9, 1);
    leaf([10, 14, 9], -0.4 + br2, 11, 1);
    leaf([16, 6, 13], 0.5 - br2, 10, 1);
    leaf([-16, 8, 22], 2.8 + br2, 11, 1);
    leaf([8, 13.6, 29], 0.9 - br2, 8, 1);
    leaf([16, 4, 36], 0.3 + br2, 9, 1);
    leaf([-16, 2, 46], 2.6 - br2, 10, 1);
    leaf([-3, 8, 58], 2.3 + br2, 5 + grow * 7, 1);
    leaf([-1, 8, 58], 0.5 - br2, 4 + grow * 6, 1);
    leaf([-12, 12, 54], 3.6 + br2, 4 + grow * 4, 1);
    for (const [x, y, z, i] of [[-22, 6, 54, 0], [20, -8, 40, 1], [16, 14, 2, 2]]) {
      const p = (t + i * 8) % 24;
      if (p < 12) S.spark([x, y, z], p < 3 || p > 8 ? 1 : 3, gold);
    }
  };
})();

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return battery_saver_iso;
}
]);
