window.pixelBatch("4541-iso",[
function(){
const bei_goma_iso = (() => {
  // ベーゴマの対戦桶　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 2次元の凸多角形の辺から平面を作る。ax: 0=xy 1=xz 2=yz
  function planes2(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function solid(pl, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function circle(cx, cy, r, n) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に回してから move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const b = [];
      for (const p of pts) b.push([p[0], p[1], z0], [p[0], p[1], z1]);
      solid(planes2(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), b, mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の厚みを持つ板（pts は xz）
      const b = [];
      for (const p of pts) b.push([p[0], y0, p[1]], [p[0], y1, p[1]]);
      solid(planes2(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), b, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // 横(x)方向の厚みを持つ板（pts は yz）
      const b = [];
      for (const p of pts) b.push([x0, p[0], p[1]], [x1, p[0], p[1]]);
      solid(planes2(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), b, mat, pat);
    },
    hull(side, sec, mat, pat) { // 側面形(yz)と断面形(xz)の重なり＝角を落とした塊
      const b = [];
      for (const p of side) for (const q of sec) b.push([q[0], p[0], p[1]]);
      solid(planes2(side, 2).concat(planes2(sec, 1)), b, mat, pat);
    },
    pyr(cx, cy, z0, hx, hy, h, mat, pat) { // 四角すい（屋根）
      const a = Math.hypot(h, hx), b = Math.hypot(h, hy);
      const pl = [h / a, 0, hx / a, (h * cx + hx * (z0 + h)) / a, -h / a, 0, hx / a, (-h * cx + hx * (z0 + h)) / a,
        0, h / b, hy / b, (h * cy + hy * (z0 + h)) / b, 0, -h / b, hy / b, (-h * cy + hy * (z0 + h)) / b, 0, 0, -1, -z0];
      solid(pl, [[cx - hx, cy - hy, z0], [cx + hx, cy + hy, z0 + h]], mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒。模様関数の lz は a からの距離
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      let d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
      const L = Math.hypot(d[0], d[1], d[2]) || 1;
      d = d.map(v => v / L);
      let u = Math.abs(d[2]) > 0.95 ? [d[2], 0, -d[0]] : [-d[1], d[0], 0];
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = u.map(v => v / ul);
      const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
      const M0 = curM, T0 = curT;
      curM = [u[0], w[0], d[0], u[1], w[1], d[1], u[2], w[2], d[2]]; curT = A;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = M0; curT = T0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（枝・しっぽ・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(1, r0 * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    ring(cx, cy, z0, z1, r0, r1, n, mat, pat) { // 輪の壁
      const p = circle(cx, cy, r0, n), q = circle(cx, cy, r1, n);
      for (let i = 0; i < n; i++) S.vpr(z0, z1, [p[i], q[i], q[(i + 1) % n], p[(i + 1) % n]], mat, pat);
    },
    circle,
    dot(x, y, z, c, bias) { // 立体の手前にあるときだけ1点を描く
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[2], bias === undefined ? 1.5 : bias, 0]);
    },
    ln(a, b, c, bias) {
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * 1.5 * Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2])));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        post.push([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k, c[2], bias === undefined ? 1.5 : bias, 0]);
      }
    },
    star(x, y, z, r, c) { // きらめき（常に手前に描く）
      if (r < 0) return;
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[3], 1e9, r]);
    }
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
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
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = Math.floor(OX + K * (q[0] - q[1])), y = Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2]));
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const r = q[5];
      if (!r) {
        if (q[0] + q[1] + q[2] + q[4] >= dep[y * size + x]) put(x, y, q[3]);
        continue;
      }
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? q[3] : 0xffffffff;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = 0.704, OX = 40, OY = 54.786;

  const wood = ramp("#a55a30"), woodD = ramp("#733828"), rimW = ramp("#d0884a"), band = ramp("#858ca6"), cloth = ramp("#ecd6b8", 0.3), clothD = ramp("#c9a98f", 0.35);
  const iron = ramp("#8c93b0"), ironD = ramp("#3d3858"), brass = ramp("#e8a82c"), brassD = ramp("#8a5412"), white = flat("#ffffff"), pale = flat("#ffe878"), fire = flat("#ff7a1e"), trail = flat("#b9bfd2"), trail2 = flat("#c9a98f");
  function top(x, y, main, dk, spin) {
    S.cyl(x, y, 19, 27, 0.6, 8.5, dk);
    S.cyl(x, y, 27, 31, 9, 8, main, (lx, ly, lz, nx, ny, nz) => {
      const a = Math.atan2(ly - y, lx - x) + spin, r = Math.hypot(lx - x, ly - y);
      if (nz > 0.5) return r > 6 ? main : r > 2.5 ? (((a / TAU * 6 + 60) % 2) < 1 ? dk : main) : white;
      return ((a / TAU * 8 + 80) % 2) < 1 ? main : dk;
    });
    S.cyl(x, y, 31, 35, 2, 1.2, main);
  }
  function build(t) {
    const ph = t * TAU / N;
    S.cyl(0, 0, 0, 18, 30, 33, wood, (x, y, z) => {
      if ((z > 2 && z < 5) || (z > 11 && z < 14)) return band;
      return ((Math.atan2(y, x) / TAU * 30 + 60) % 1) < 0.12 ? woodD : wood;
    });
    S.cyl(0, 0, 17, 19, 31, 31, cloth, (x, y, z) => {
      const r = Math.hypot(x, y);
      return r > 29 ? woodD : r > 19 ? cloth : r > 8 ? clothD : cloth;
    });
    S.ring(0, 0, 18, 22, 29, 34, 28, rimW);
    const u = (t % 24) / 24, d = 10 + 10 * Math.sin(u * Math.PI), a = Math.sin(ph) * 0.45 - TAU / 8;
    const x1 = -Math.cos(a) * d, y1 = -Math.sin(a) * d, x2 = Math.cos(a) * d, y2 = Math.sin(a) * d;
    top(x1, y1, iron, ironD, ph * 6);
    top(x2, y2, brass, brassD, -ph * 6 + 1);
    for (const [x, y] of [[x1, y1], [x2, y2]]) {
      for (let i = 0; i < 18; i++) {
        const b = ph * 4 + i / 18 * TAU;
        if (i % 6 < 3) S.dot(x + Math.cos(b) * 12, y + Math.sin(b) * 12, 19.5, i % 6 ? trail2 : trail, 1);
      }
    }
    if (u < 0.3 || u > 0.95) {
      const k = u > 0.95 ? 0 : u / 0.3;
      S.star(0, 0, 31, Math.round(5 - k * 4), fire);
      for (let i = 0; i < 9; i++) {
        const b = i / 9 * TAU + 0.3, r = 5 + k * 16 + (i % 3) * 2, z = 31 + (i % 3) * 3 + k * 10 - k * k * 16;
        S.dot(Math.cos(b) * r, Math.sin(b) * r, z, pale, 99);
        S.dot(Math.cos(b) * (r - 1.6), Math.sin(b) * (r - 1.6), z, fire, 99);
      }
    }
    S.star(-25, -6, 46, (t + 6) % 24 < 8 ? 2 : -1, pale);
    S.star(8, -26, 48, (t + 18) % 24 < 8 ? 2 : -1, pale);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return bei_goma_iso;
},
function(){
const auto_cat_litter_iso = (() => {
  // 自動ねこトイレ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 2次元の凸多角形の辺から平面を作る。ax: 0=xy 1=xz 2=yz
  function planes2(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function solid(pl, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function circle(cx, cy, r, n) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に回してから move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const b = [];
      for (const p of pts) b.push([p[0], p[1], z0], [p[0], p[1], z1]);
      solid(planes2(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), b, mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の厚みを持つ板（pts は xz）
      const b = [];
      for (const p of pts) b.push([p[0], y0, p[1]], [p[0], y1, p[1]]);
      solid(planes2(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), b, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // 横(x)方向の厚みを持つ板（pts は yz）
      const b = [];
      for (const p of pts) b.push([x0, p[0], p[1]], [x1, p[0], p[1]]);
      solid(planes2(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), b, mat, pat);
    },
    hull(side, sec, mat, pat) { // 側面形(yz)と断面形(xz)の重なり＝角を落とした塊
      const b = [];
      for (const p of side) for (const q of sec) b.push([q[0], p[0], p[1]]);
      solid(planes2(side, 2).concat(planes2(sec, 1)), b, mat, pat);
    },
    pyr(cx, cy, z0, hx, hy, h, mat, pat) { // 四角すい（屋根）
      const a = Math.hypot(h, hx), b = Math.hypot(h, hy);
      const pl = [h / a, 0, hx / a, (h * cx + hx * (z0 + h)) / a, -h / a, 0, hx / a, (-h * cx + hx * (z0 + h)) / a,
        0, h / b, hy / b, (h * cy + hy * (z0 + h)) / b, 0, -h / b, hy / b, (-h * cy + hy * (z0 + h)) / b, 0, 0, -1, -z0];
      solid(pl, [[cx - hx, cy - hy, z0], [cx + hx, cy + hy, z0 + h]], mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒。模様関数の lz は a からの距離
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      let d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
      const L = Math.hypot(d[0], d[1], d[2]) || 1;
      d = d.map(v => v / L);
      let u = Math.abs(d[2]) > 0.95 ? [d[2], 0, -d[0]] : [-d[1], d[0], 0];
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = u.map(v => v / ul);
      const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
      const M0 = curM, T0 = curT;
      curM = [u[0], w[0], d[0], u[1], w[1], d[1], u[2], w[2], d[2]]; curT = A;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = M0; curT = T0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（枝・しっぽ・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(1, r0 * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    ring(cx, cy, z0, z1, r0, r1, n, mat, pat) { // 輪の壁
      const p = circle(cx, cy, r0, n), q = circle(cx, cy, r1, n);
      for (let i = 0; i < n; i++) S.vpr(z0, z1, [p[i], q[i], q[(i + 1) % n], p[(i + 1) % n]], mat, pat);
    },
    circle,
    dot(x, y, z, c, bias) { // 立体の手前にあるときだけ1点を描く
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[2], bias === undefined ? 1.5 : bias, 0]);
    },
    ln(a, b, c, bias) {
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * 1.5 * Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2])));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        post.push([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k, c[2], bias === undefined ? 1.5 : bias, 0]);
      }
    },
    star(x, y, z, r, c) { // きらめき（常に手前に描く）
      if (r < 0) return;
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[3], 1e9, r]);
    }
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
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
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = Math.floor(OX + K * (q[0] - q[1])), y = Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2]));
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const r = q[5];
      if (!r) {
        if (q[0] + q[1] + q[2] + q[4] >= dep[y * size + x]) put(x, y, q[3]);
        continue;
      }
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? q[3] : 0xffffffff;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = 0.651, OX = 40, OY = 54.321;

  const shell = ramp("#e6e9f2", 0.42), base = ramp("#9aa0bc"), baseD = ramp("#565b78"), teal = ramp("#2fc0b4"), dark = ramp("#2a2238"), sand = ramp("#ecd6b8", 0.35), rim = ramp("#8c93b0");
  const green = ramp("#74e850", 0.3), greenOff = ramp("#1f7040"), white = flat("#ffffff"), grain = flat("#c9a98f"), blue = flat("#63bdf0"), spk = flat("#c2ee78");
  function build(t) {
    const ph = t * TAU / N, rot = t / N * TAU / 4;
    S.box(0, 0, 7, 26, 24, 7, base, (x, y, z, nx, ny) => {
      if (ny > 0.5 && Math.abs(x) < 13 && z > 3 && z < 11) return dark;
      return z > 12.5 ? ramp("#b9bfd2") : base;
    });
    S.box(0, 0, 1.5, 27, 25, 1.5, baseD);
    const cz = 37;
    const f = [0.45, 0.89, 0.08], l = Math.hypot(f[0], f[1], f[2]);
    S.ell(0, 0, cz, 25, 25, 25, shell, (x, y, z) => {
      const dz = z - cz, c = (x * f[0] + y * f[1] + dz * f[2]) / l / 25;
      if (c > 0.85) {
        if (dz < -6 + Math.sin(x * 0.4 + ph) * 1.2) return (Math.floor(x) * 5 + Math.floor(z) * 3 + Math.floor(t / 4) + 700) % 7 === 0 ? ramp("#c9a98f") : sand;
        return dark;
      }
      if (c > 0.79) return rim;
      if (c > 0.74) return base;
      const a = Math.atan2(dz, x * 0.89 - y * 0.45) + rot;
      if (c > 0.6 && c < 0.68) return ((a / TAU * 8 + 80) % 2) < 1 ? teal : rim;
      if (c < 0.6 && ((a / TAU * 4 + 40) % 1) < 0.035) return rim;
      return shell;
    });
    S.cyl(0, 0, 60, 64, 10, 9, base);
    S.cyl(0, 0, 64, 65.5, 5, 5, baseD);
    const on = t % 16 < 11;
    S.ell(-7, 24.5, 7, 2.6, 1.4, 2.6, on ? green : greenOff);
    if (on) S.star(-7, 27, 7, t % 16 < 6 ? 2 : 1, spk);
    S.ell(2, 24.3, 7, 1.6, 1, 1.6, ramp("#63bdf0"));
    S.ell(8, 24.3, 7, 1.6, 1, 1.6, ramp("#63bdf0"));
    for (let i = 0; i < 14; i++) S.dot(-8 + (i * 7) % 19, 27 + (i * 3) % 6, 0.5, grain, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return auto_cat_litter_iso;
},
function(){
const coffee_float_iso = (() => {
  // コーヒーフロート　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 2次元の凸多角形の辺から平面を作る。ax: 0=xy 1=xz 2=yz
  function planes2(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function solid(pl, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function circle(cx, cy, r, n) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に回してから move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const b = [];
      for (const p of pts) b.push([p[0], p[1], z0], [p[0], p[1], z1]);
      solid(planes2(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), b, mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の厚みを持つ板（pts は xz）
      const b = [];
      for (const p of pts) b.push([p[0], y0, p[1]], [p[0], y1, p[1]]);
      solid(planes2(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), b, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // 横(x)方向の厚みを持つ板（pts は yz）
      const b = [];
      for (const p of pts) b.push([x0, p[0], p[1]], [x1, p[0], p[1]]);
      solid(planes2(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), b, mat, pat);
    },
    hull(side, sec, mat, pat) { // 側面形(yz)と断面形(xz)の重なり＝角を落とした塊
      const b = [];
      for (const p of side) for (const q of sec) b.push([q[0], p[0], p[1]]);
      solid(planes2(side, 2).concat(planes2(sec, 1)), b, mat, pat);
    },
    pyr(cx, cy, z0, hx, hy, h, mat, pat) { // 四角すい（屋根）
      const a = Math.hypot(h, hx), b = Math.hypot(h, hy);
      const pl = [h / a, 0, hx / a, (h * cx + hx * (z0 + h)) / a, -h / a, 0, hx / a, (-h * cx + hx * (z0 + h)) / a,
        0, h / b, hy / b, (h * cy + hy * (z0 + h)) / b, 0, -h / b, hy / b, (-h * cy + hy * (z0 + h)) / b, 0, 0, -1, -z0];
      solid(pl, [[cx - hx, cy - hy, z0], [cx + hx, cy + hy, z0 + h]], mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒。模様関数の lz は a からの距離
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      let d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
      const L = Math.hypot(d[0], d[1], d[2]) || 1;
      d = d.map(v => v / L);
      let u = Math.abs(d[2]) > 0.95 ? [d[2], 0, -d[0]] : [-d[1], d[0], 0];
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = u.map(v => v / ul);
      const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
      const M0 = curM, T0 = curT;
      curM = [u[0], w[0], d[0], u[1], w[1], d[1], u[2], w[2], d[2]]; curT = A;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = M0; curT = T0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（枝・しっぽ・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(1, r0 * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    ring(cx, cy, z0, z1, r0, r1, n, mat, pat) { // 輪の壁
      const p = circle(cx, cy, r0, n), q = circle(cx, cy, r1, n);
      for (let i = 0; i < n; i++) S.vpr(z0, z1, [p[i], q[i], q[(i + 1) % n], p[(i + 1) % n]], mat, pat);
    },
    circle,
    dot(x, y, z, c, bias) { // 立体の手前にあるときだけ1点を描く
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[2], bias === undefined ? 1.5 : bias, 0]);
    },
    ln(a, b, c, bias) {
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * 1.5 * Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2])));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        post.push([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k, c[2], bias === undefined ? 1.5 : bias, 0]);
      }
    },
    star(x, y, z, r, c) { // きらめき（常に手前に描く）
      if (r < 0) return;
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[3], 1e9, r]);
    }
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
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
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = Math.floor(OX + K * (q[0] - q[1])), y = Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2]));
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const r = q[5];
      if (!r) {
        if (q[0] + q[1] + q[2] + q[4] >= dep[y * size + x]) put(x, y, q[3]);
        continue;
      }
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? q[3] : 0xffffffff;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = 0.758, OX = 33.934, OY = 65.401;

  const glass = ramp("#b8ecff", 0.4), coffee = ramp("#5a2c24"), coffeeHi = ramp("#8a4a30"), ice = ramp("#a55a30"), cream = ramp("#fff4dc", 0.22), creamD = ramp("#ecd6b8", 0.3);
  const cherry = ramp("#d02432"), metal = ramp("#b9bfd2"), white = flat("#ffffff"), pale = flat("#e6e9f2"), stem = flat("#1f7040"), spk = flat("#63bdf0"), pink = flat("#ff9a8a");
  function build(t) {
    const k = t / N;
    S.cyl(0, 0, 0, 4, 16, 16, glass);
    const R = z => 15 + (z - 4) * 6 / 42;
    const cubes = [[22, 0.5, 0], [14, 1.3, 2], [33, 1.1, 4], [10, 0.2, 3]];
    S.cyl(0, 0, 4, 46, R(4), R(46), coffee, (x, y, z) => {
      const a = Math.atan2(y, x);
      if (z > 42) return glass;
      for (const [cz, ca, p] of cubes) {
        const u = (a - ca) * R(z), v = z - cz - Math.sin(k * TAU + p);
        if (Math.abs(u + v * 0.3) < 5 && Math.abs(v - u * 0.25) < 5) return Math.abs(v - u * 0.25) > 3.6 || u + v * 0.3 < -3.6 ? coffeeHi : ice;
      }
      if (a > 1.75 && a < 1.87 && z > 9 && z < 38) return glass;
      return coffee;
    });
    S.ln([R(8) * -0.17, R(8), 8], [R(40) * -0.17, R(40), 40], white, 6);
    // 長い匙
    S.rod([8, -10, 42], [15, -26, 64], 1.7, 1.7, metal);
    S.ell(15.6, -27.4, 66, 3.6, 3.6, 4.6, metal);
    // 縁とアイス
    S.ring(0, 0, 45, 47.5, 20, 22.5, 28, glass);
    S.ell(0, 0, 51, 17, 17, 12.5, cream);
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * TAU;
      S.ell(Math.cos(a) * 15, Math.sin(a) * 15, 47.5 + (i % 2), 5.5, 5.5, 4, i % 2 ? cream : creamD);
    }
    // 溶けて落ちる筋
    for (const [a, off] of [[1.35, 0], [0.15, 0.5]]) {
      const u = (k + off) % 1, len = Math.min(1, u * 1.5) * 22;
      const at = z => [Math.cos(a) * (R(z) + 2), Math.sin(a) * (R(z) + 2), z];
      S.chain([at(47), at(47 - len - 0.5)], 1.7, 1.7, cream);
      const e = at(45 - len);
      S.ell(e[0], e[1], e[2], 2.5, 2.5, 3, cream);
      if (u > 0.67) {
        const d = at(Math.max(3, 40 - len - (u - 0.67) * 56));
        S.ell(d[0] * 1.03, d[1] * 1.03, d[2], 1.6, 1.6, 2.2, creamD);
      }
    }
    S.ell(1, 3, 67, 6, 6, 6, cherry);
    S.dot(0, 7, 70, white, 8); S.dot(1, 7, 70, pink, 8);
    S.ln([1, 3, 72], [-4, 3, 77], stem, 4); S.ln([-4, 3, 77], [-9, 4, 76], stem, 4);
    S.star(-20, 8, 62, t % 24 < 10 ? 2 : -1, spk);
    S.star(22, -12, 26, (t + 12) % 24 < 10 ? 2 : -1, spk);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return coffee_float_iso;
},
function(){
const senbazuru_iso = (() => {
  // 千羽鶴　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 2次元の凸多角形の辺から平面を作る。ax: 0=xy 1=xz 2=yz
  function planes2(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function solid(pl, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function circle(cx, cy, r, n) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に回してから move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const b = [];
      for (const p of pts) b.push([p[0], p[1], z0], [p[0], p[1], z1]);
      solid(planes2(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), b, mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の厚みを持つ板（pts は xz）
      const b = [];
      for (const p of pts) b.push([p[0], y0, p[1]], [p[0], y1, p[1]]);
      solid(planes2(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), b, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // 横(x)方向の厚みを持つ板（pts は yz）
      const b = [];
      for (const p of pts) b.push([x0, p[0], p[1]], [x1, p[0], p[1]]);
      solid(planes2(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), b, mat, pat);
    },
    hull(side, sec, mat, pat) { // 側面形(yz)と断面形(xz)の重なり＝角を落とした塊
      const b = [];
      for (const p of side) for (const q of sec) b.push([q[0], p[0], p[1]]);
      solid(planes2(side, 2).concat(planes2(sec, 1)), b, mat, pat);
    },
    pyr(cx, cy, z0, hx, hy, h, mat, pat) { // 四角すい（屋根）
      const a = Math.hypot(h, hx), b = Math.hypot(h, hy);
      const pl = [h / a, 0, hx / a, (h * cx + hx * (z0 + h)) / a, -h / a, 0, hx / a, (-h * cx + hx * (z0 + h)) / a,
        0, h / b, hy / b, (h * cy + hy * (z0 + h)) / b, 0, -h / b, hy / b, (-h * cy + hy * (z0 + h)) / b, 0, 0, -1, -z0];
      solid(pl, [[cx - hx, cy - hy, z0], [cx + hx, cy + hy, z0 + h]], mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒。模様関数の lz は a からの距離
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      let d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
      const L = Math.hypot(d[0], d[1], d[2]) || 1;
      d = d.map(v => v / L);
      let u = Math.abs(d[2]) > 0.95 ? [d[2], 0, -d[0]] : [-d[1], d[0], 0];
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = u.map(v => v / ul);
      const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
      const M0 = curM, T0 = curT;
      curM = [u[0], w[0], d[0], u[1], w[1], d[1], u[2], w[2], d[2]]; curT = A;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = M0; curT = T0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（枝・しっぽ・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(1, r0 * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    ring(cx, cy, z0, z1, r0, r1, n, mat, pat) { // 輪の壁
      const p = circle(cx, cy, r0, n), q = circle(cx, cy, r1, n);
      for (let i = 0; i < n; i++) S.vpr(z0, z1, [p[i], q[i], q[(i + 1) % n], p[(i + 1) % n]], mat, pat);
    },
    circle,
    dot(x, y, z, c, bias) { // 立体の手前にあるときだけ1点を描く
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[2], bias === undefined ? 1.5 : bias, 0]);
    },
    ln(a, b, c, bias) {
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * 1.5 * Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2])));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        post.push([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k, c[2], bias === undefined ? 1.5 : bias, 0]);
      }
    },
    star(x, y, z, r, c) { // きらめき（常に手前に描く）
      if (r < 0) return;
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[3], 1e9, r]);
    }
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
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
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = Math.floor(OX + K * (q[0] - q[1])), y = Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2]));
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const r = q[5];
      if (!r) {
        if (q[0] + q[1] + q[2] + q[4] >= dep[y * size + x]) put(x, y, q[3]);
        continue;
      }
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? q[3] : 0xffffffff;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = 0.676, OX = 40, OY = 64.015;

  const colors = [ramp("#e83c40"), ramp("#ff8a1e"), ramp("#ffc92a", 0.4), ramp("#3aa84a"), ramp("#2f88d8"), ramp("#8b5ad0"), ramp("#e66ab0")];
  const gold = ramp("#e8a82c"), red = ramp("#d02432"), redD = ramp("#a3162a"), thread = flat("#cf8d1e"), spk = flat("#ffe878"), white = flat("#ffffff");
  function crane(x, y, z, mat, hi) {
    const m = hi ? mat.map((c, i) => mat[Math.min(4, i + 2)]) : mat;
    // 画面の左右に翼を広げる
    S.pyr(x, y, z - 1, 2.6, 2.6, 4, m);
    S.rod([x, y, z], [x + 6.5, y - 6.5, z + 4], 2.2, 0.3, m);
    S.rod([x, y, z], [x - 6.5, y + 6.5, z + 4], 2.2, 0.3, m);
    S.rod([x, y, z], [x + 4, y + 4, z + 4.5], 1.3, 0.6, m);
    S.rod([x + 4, y + 4, z + 4.5], [x + 6.2, y + 5, z + 3.4], 0.8, 0.3, m);
    S.rod([x, y, z], [x - 4, y - 4, z + 4], 1.3, 0.3, m);
  }
  function build(t) {
    const ph = t * TAU / N, top = 68;
    const hot = Math.floor(t / 4) % 12;
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU + 0.35;
      const bx = Math.cos(a) * 23, by = Math.sin(a) * 23;
      const sway = z => Math.sin(ph + i * 0.9) * 2.4 * (top - z) / 60;
      const at = z => [bx + sway(z), by - sway(z), z];
      S.ln([bx * 0.3, by * 0.3, top + 1], at(58), thread, 3);
      S.ln(at(58), at(5), thread, 1);
      for (let j = 0; j < 4; j++) {
        const z = 49 - j * 12 - (i % 2) * 4, p = at(z);
        const lit = (j * 2 + i) % 12 === hot;
        crane(p[0], p[1], z, colors[(i * 2 + j) % 7], lit);
        if (lit) S.star(p[0] + 2, p[1] + 4, z + 6, 1, spk);
      }
      const e = at(3 + (i % 2) * 2);
      S.ell(e[0], e[1], e[2], 1.9, 1.9, 2.2, gold);
    }
    // 上の房
    S.cyl(0, 0, top - 4, top + 3, 11, 5, red, (x, y) => (Math.floor(Math.atan2(y, x) * 4 + 40) % 2 ? red : redD));
    S.cyl(0, 0, top + 3, top + 7, 6, 6, gold);
    S.ell(0, 0, top + 8, 4, 4, 3, gold);
    S.ln([0, 0, top + 10], [-3, 3, top + 15], flat("#d02432"), 3);
    S.ln([-3, 3, top + 15], [0, 0, top + 18], flat("#d02432"), 3);
    S.ln([0, 0, top + 18], [3, -3, top + 15], flat("#d02432"), 3);
    S.ln([3, -3, top + 15], [0, 0, top + 10], flat("#d02432"), 3);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return senbazuru_iso;
},
function(){
const olympic_torch_iso = (() => {
  // 聖火トーチ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 2次元の凸多角形の辺から平面を作る。ax: 0=xy 1=xz 2=yz
  function planes2(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function solid(pl, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function circle(cx, cy, r, n) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に回してから move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const b = [];
      for (const p of pts) b.push([p[0], p[1], z0], [p[0], p[1], z1]);
      solid(planes2(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), b, mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の厚みを持つ板（pts は xz）
      const b = [];
      for (const p of pts) b.push([p[0], y0, p[1]], [p[0], y1, p[1]]);
      solid(planes2(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), b, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // 横(x)方向の厚みを持つ板（pts は yz）
      const b = [];
      for (const p of pts) b.push([x0, p[0], p[1]], [x1, p[0], p[1]]);
      solid(planes2(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), b, mat, pat);
    },
    hull(side, sec, mat, pat) { // 側面形(yz)と断面形(xz)の重なり＝角を落とした塊
      const b = [];
      for (const p of side) for (const q of sec) b.push([q[0], p[0], p[1]]);
      solid(planes2(side, 2).concat(planes2(sec, 1)), b, mat, pat);
    },
    pyr(cx, cy, z0, hx, hy, h, mat, pat) { // 四角すい（屋根）
      const a = Math.hypot(h, hx), b = Math.hypot(h, hy);
      const pl = [h / a, 0, hx / a, (h * cx + hx * (z0 + h)) / a, -h / a, 0, hx / a, (-h * cx + hx * (z0 + h)) / a,
        0, h / b, hy / b, (h * cy + hy * (z0 + h)) / b, 0, -h / b, hy / b, (-h * cy + hy * (z0 + h)) / b, 0, 0, -1, -z0];
      solid(pl, [[cx - hx, cy - hy, z0], [cx + hx, cy + hy, z0 + h]], mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒。模様関数の lz は a からの距離
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      let d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
      const L = Math.hypot(d[0], d[1], d[2]) || 1;
      d = d.map(v => v / L);
      let u = Math.abs(d[2]) > 0.95 ? [d[2], 0, -d[0]] : [-d[1], d[0], 0];
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = u.map(v => v / ul);
      const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
      const M0 = curM, T0 = curT;
      curM = [u[0], w[0], d[0], u[1], w[1], d[1], u[2], w[2], d[2]]; curT = A;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = M0; curT = T0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（枝・しっぽ・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(1, r0 * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    ring(cx, cy, z0, z1, r0, r1, n, mat, pat) { // 輪の壁
      const p = circle(cx, cy, r0, n), q = circle(cx, cy, r1, n);
      for (let i = 0; i < n; i++) S.vpr(z0, z1, [p[i], q[i], q[(i + 1) % n], p[(i + 1) % n]], mat, pat);
    },
    circle,
    dot(x, y, z, c, bias) { // 立体の手前にあるときだけ1点を描く
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[2], bias === undefined ? 1.5 : bias, 0]);
    },
    ln(a, b, c, bias) {
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * 1.5 * Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2])));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        post.push([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k, c[2], bias === undefined ? 1.5 : bias, 0]);
      }
    },
    star(x, y, z, r, c) { // きらめき（常に手前に描く）
      if (r < 0) return;
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[3], 1e9, r]);
    }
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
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
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = Math.floor(OX + K * (q[0] - q[1])), y = Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2]));
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const r = q[5];
      if (!r) {
        if (q[0] + q[1] + q[2] + q[4] >= dep[y * size + x]) put(x, y, q[3]);
        continue;
      }
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? q[3] : 0xffffffff;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = 0.758, OX = 36.588, OY = 70.709;

  const silver = ramp("#c4c9dc"), silverD = ramp("#8c93b0"), gold = ramp("#e8a82c"), goldHi = ramp("#ffd860", 0.4);
  const fRed = ramp("#e0342c", 0.3), fOr = ramp("#ff7a1e", 0.25), fYel = ramp("#ffc92a", 0.2), fCore = ramp("#fff0a0", 0.1), spk = flat("#ffcb3d"), spk2 = flat("#ffe878"), ember = flat("#ff7a1e");
  function flame(z, mat, r, h, sway, front, t, off) {
    const ph = t * TAU / N;
    S.ell(front, front, z + r * 0.8, r, r, r, mat);
    for (let i = 1; i <= 9; i++) {
      const u = i / 9;
      const s = Math.sin(ph * 4 - u * 4 + off) * sway * u;
      const rr = r * (1 - u * 0.86);
      S.ell(front + s, front - s, z + r * 0.8 + u * h, rr, rr, rr * 1.4, mat);
    }
  }
  function build(t) {
    const ph = t * TAU / N;
    S.cyl(0, 0, 0, 4, 6, 5.5, gold);
    S.cyl(0, 0, 4, 34, 4.5, 9.5, silver, (x, y, z) => {
      const a = Math.atan2(y, x);
      if (((a / TAU + z / 30 + 4) % 0.5) < 0.09) return gold;
      if (z < 11 && z > 6) return goldHi;
      return silver;
    });
    S.cyl(0, 0, 34, 41, 11, 15, gold, (x, y, z) => (z > 39 ? goldHi : z > 36 && z < 37.5 ? ramp("#a86c18") : gold));
    S.ring(0, 0, 41, 43, 11, 15.5, 24, goldHi);
    flame(40, fRed, 12.5, 25, 6, 0, t, 0);
    flame(40, fRed, 6, 15, 4, -7, t, 2);
    S.ell(-8, 8, 46, 5, 5, 5, fOr);
    flame(41, fOr, 9, 18, 4.5, 4.5, t, 1.2);
    flame(42, fYel, 6, 11, 3, 8.5, t, 2.6);
    S.ell(10.5, 10.5, 46, 3.2, 3.2, 3.6, fCore);
    for (let i = 0; i < 9; i++) {
      const u = (t / N * 2 + i * 0.29) % 1;
      const x = Math.sin(i * 2.4) * (10 + u * 9), y = -x, z = 52 + u * 30 + (i % 3) * 2;
      S.dot(x + u * 3, y - u * 3, z, u < 0.5 ? spk2 : ember, 99);
      if (u < 0.35) S.dot(x + u * 3, y - u * 3, z - 1.4, spk, 99);
    }
    S.star(-20, 12, 58, t % 24 < 10 ? 2 : -1, spk);
    S.star(18, -10, 26, (t + 12) % 24 < 10 ? 2 : -1, spk2);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return olympic_torch_iso;
},
function(){
const crowned_crane_iso = (() => {
  // カンムリヅル　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 2次元の凸多角形の辺から平面を作る。ax: 0=xy 1=xz 2=yz
  function planes2(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function solid(pl, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function circle(cx, cy, r, n) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に回してから move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const b = [];
      for (const p of pts) b.push([p[0], p[1], z0], [p[0], p[1], z1]);
      solid(planes2(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), b, mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の厚みを持つ板（pts は xz）
      const b = [];
      for (const p of pts) b.push([p[0], y0, p[1]], [p[0], y1, p[1]]);
      solid(planes2(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), b, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // 横(x)方向の厚みを持つ板（pts は yz）
      const b = [];
      for (const p of pts) b.push([x0, p[0], p[1]], [x1, p[0], p[1]]);
      solid(planes2(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), b, mat, pat);
    },
    hull(side, sec, mat, pat) { // 側面形(yz)と断面形(xz)の重なり＝角を落とした塊
      const b = [];
      for (const p of side) for (const q of sec) b.push([q[0], p[0], p[1]]);
      solid(planes2(side, 2).concat(planes2(sec, 1)), b, mat, pat);
    },
    pyr(cx, cy, z0, hx, hy, h, mat, pat) { // 四角すい（屋根）
      const a = Math.hypot(h, hx), b = Math.hypot(h, hy);
      const pl = [h / a, 0, hx / a, (h * cx + hx * (z0 + h)) / a, -h / a, 0, hx / a, (-h * cx + hx * (z0 + h)) / a,
        0, h / b, hy / b, (h * cy + hy * (z0 + h)) / b, 0, -h / b, hy / b, (-h * cy + hy * (z0 + h)) / b, 0, 0, -1, -z0];
      solid(pl, [[cx - hx, cy - hy, z0], [cx + hx, cy + hy, z0 + h]], mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒。模様関数の lz は a からの距離
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      let d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
      const L = Math.hypot(d[0], d[1], d[2]) || 1;
      d = d.map(v => v / L);
      let u = Math.abs(d[2]) > 0.95 ? [d[2], 0, -d[0]] : [-d[1], d[0], 0];
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = u.map(v => v / ul);
      const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
      const M0 = curM, T0 = curT;
      curM = [u[0], w[0], d[0], u[1], w[1], d[1], u[2], w[2], d[2]]; curT = A;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = M0; curT = T0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（枝・しっぽ・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(1, r0 * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    ring(cx, cy, z0, z1, r0, r1, n, mat, pat) { // 輪の壁
      const p = circle(cx, cy, r0, n), q = circle(cx, cy, r1, n);
      for (let i = 0; i < n; i++) S.vpr(z0, z1, [p[i], q[i], q[(i + 1) % n], p[(i + 1) % n]], mat, pat);
    },
    circle,
    dot(x, y, z, c, bias) { // 立体の手前にあるときだけ1点を描く
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[2], bias === undefined ? 1.5 : bias, 0]);
    },
    ln(a, b, c, bias) {
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * 1.5 * Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2])));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        post.push([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k, c[2], bias === undefined ? 1.5 : bias, 0]);
      }
    },
    star(x, y, z, r, c) { // きらめき（常に手前に描く）
      if (r < 0) return;
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[3], 1e9, r]);
    }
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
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
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = Math.floor(OX + K * (q[0] - q[1])), y = Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2]));
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const r = q[5];
      if (!r) {
        if (q[0] + q[1] + q[2] + q[4] >= dep[y * size + x]) put(x, y, q[3]);
        continue;
      }
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? q[3] : 0xffffffff;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = 0.734, OX = 35.229, OY = 64.223;

  const black = ramp("#3d3858"), gray = ramp("#6c7494"), grayL = ramp("#8c93b0"), white = ramp("#f4f6fc", 0.35), chest = ramp("#a55a30"), chestD = ramp("#733828"), gold = ramp("#ffc92a", 0.4), goldD = ramp("#cf8d1e");
  const red = ramp("#d02432"), grass = ramp("#3aa04a"), grassHi = ramp("#74c850"), leg = ramp("#565b78"), eye = flat("#171120"), glint = flat("#ffffff"), spk = flat("#ffe878");
  function wing(side, flap) {
    // 体の横につく翼。上下に羽ばたく
    S.xf(Ry(-side * flap), [side * 8, 0, 39]);
    const x = side * 8;
    S.vpr(38, 40.5, [[x, 9], [x + side * 14, 3], [x + side * 14, -7], [x, -9]], gray);
    S.vpr(37.5, 40, [[x + side * 6, 4], [x + side * 24, -4], [x + side * 22, -10], [x + side * 6, -9]], white);
    S.vpr(37, 39.5, [[x + side * 15, -4], [x + side * 29, -13], [x + side * 24, -16], [x + side * 8, -10]], goldD);
    for (let i = 0; i < 4; i++) S.vpr(36.5, 39, [[x + side * (4 + i * 5), -7], [x + side * (7 + i * 5), -8], [x + side * (10 + i * 5), -18 + i], [x + side * (6 + i * 5), -15 + i]], i % 2 ? chest : chestD);
    S.xf();
  }
  function build(t) {
    const ph = t * TAU / N, br = Math.sin(ph * 2), flap = Math.sin(ph * 2) * 0.35 + 0.35;
    const hx = Math.sin(ph) * 1.5, hy = 17, hz = 61 + br;
    S.cyl(2, 0, 0, 2, 17, 17, grass, (x, y, z, nx, ny, nz) => (nz > 0.5 && (Math.floor(x / 3) * 3 + Math.floor(y / 3) * 5 + 90) % 4 === 0 ? grassHi : grass));
    // 脚（片足立ち）
    S.rod([-3, -1, 32], [-3, 0, 3], 1.5, 1.3, leg);
    S.ell(-3, 0, 17, 2, 2, 2, leg);
    for (const [dx, dy] of [[-4, 6], [3, 6], [0, -4]]) S.rod([-3, 0, 3], [-3 + dx, dy, 2.5], 1.2, 0.8, leg);
    S.rod([4, -1, 32], [5, 8, 24], 1.5, 1.3, leg);
    S.rod([5, 8, 24], [5, -2, 16], 1.3, 1.2, leg);
    for (const dx of [-2, 2]) S.rod([5, -2, 16], [5 + dx, 1, 12], 1, 0.6, leg);
    // 尾羽
    S.rod([0, -9, 36], [0, -25, 30], 6, 1.5, chestD);
    S.rod([3, -9, 39], [6, -22, 36], 4, 1, goldD);
    wing(-1, flap);
    // 胴
    S.ell(0, -1, 37 + br, 9.5, 14, 10, black, (x, y, z) => (z < 33 ? gray : black));
    wing(1, flap);
    // 首
    S.chain([[0, 9, 40 + br], [0, 15, 46 + br], [hx * 0.5, 14, 53 + br], [hx, hy - 1, hz - 3]], 4.4, 3, grayL);
    // 扇の冠羽
    for (let i = 0; i < 13; i++) {
      const a = -0.35 + i / 12 * (Math.PI + 0.7) + Math.sin(ph * 2 + i) * 0.04;
      const e = [hx + Math.cos(a) * 10, hy - 4 - Math.cos(a) * 6, hz + 2 + Math.sin(a) * 14];
      S.rod([hx, hy - 3, hz + 2], e, 1.1, 0.5, i % 2 ? gold : goldD);
      S.ell(e[0], e[1], e[2], 1.2, 1.2, 1.2, gold);
    }
    // 頭
    S.ell(hx, hy, hz, 6, 6.5, 6, black, (x, y, z) => ((x > hx + 1 || y > hy + 2) && z < hz + 1.5 && z > hz - 4 ? white : black));
    S.ell(hx, hy + 2.5, hz + 4, 4, 3.8, 3, black);
    S.ell(hx + 3.5, hy + 1, hz + 0.6, 1.2, 1.2, 1.2, red);
    S.rod([hx, hy + 4, hz - 1], [hx, hy + 17, hz - 5], 2.6, 0.5, leg);
    S.ell(hx + 5, hy + 3, hz + 1.6, 1.5, 1.5, 1.7, ramp("#f4f6fc", 0.3));
    S.ell(hx + 5.8, hy + 3.6, hz + 1.6, 1, 1, 1.1, ramp("#171120"));
    S.ell(hx + 1, hy + 6, hz - 8, 2.6, 2.6, 5, red);
    S.star(-24, 12, 30, t % 24 < 10 ? 2 : -1, spk);
    S.star(18, -16, 12, (t + 12) % 24 < 10 ? 2 : -1, spk);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return crowned_crane_iso;
},
function(){
const wood_stove_iso = (() => {
  // 薪ストーブ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 2次元の凸多角形の辺から平面を作る。ax: 0=xy 1=xz 2=yz
  function planes2(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function solid(pl, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function circle(cx, cy, r, n) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に回してから move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const b = [];
      for (const p of pts) b.push([p[0], p[1], z0], [p[0], p[1], z1]);
      solid(planes2(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), b, mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の厚みを持つ板（pts は xz）
      const b = [];
      for (const p of pts) b.push([p[0], y0, p[1]], [p[0], y1, p[1]]);
      solid(planes2(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), b, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // 横(x)方向の厚みを持つ板（pts は yz）
      const b = [];
      for (const p of pts) b.push([x0, p[0], p[1]], [x1, p[0], p[1]]);
      solid(planes2(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), b, mat, pat);
    },
    hull(side, sec, mat, pat) { // 側面形(yz)と断面形(xz)の重なり＝角を落とした塊
      const b = [];
      for (const p of side) for (const q of sec) b.push([q[0], p[0], p[1]]);
      solid(planes2(side, 2).concat(planes2(sec, 1)), b, mat, pat);
    },
    pyr(cx, cy, z0, hx, hy, h, mat, pat) { // 四角すい（屋根）
      const a = Math.hypot(h, hx), b = Math.hypot(h, hy);
      const pl = [h / a, 0, hx / a, (h * cx + hx * (z0 + h)) / a, -h / a, 0, hx / a, (-h * cx + hx * (z0 + h)) / a,
        0, h / b, hy / b, (h * cy + hy * (z0 + h)) / b, 0, -h / b, hy / b, (-h * cy + hy * (z0 + h)) / b, 0, 0, -1, -z0];
      solid(pl, [[cx - hx, cy - hy, z0], [cx + hx, cy + hy, z0 + h]], mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒。模様関数の lz は a からの距離
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      let d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
      const L = Math.hypot(d[0], d[1], d[2]) || 1;
      d = d.map(v => v / L);
      let u = Math.abs(d[2]) > 0.95 ? [d[2], 0, -d[0]] : [-d[1], d[0], 0];
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = u.map(v => v / ul);
      const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
      const M0 = curM, T0 = curT;
      curM = [u[0], w[0], d[0], u[1], w[1], d[1], u[2], w[2], d[2]]; curT = A;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = M0; curT = T0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（枝・しっぽ・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(1, r0 * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    ring(cx, cy, z0, z1, r0, r1, n, mat, pat) { // 輪の壁
      const p = circle(cx, cy, r0, n), q = circle(cx, cy, r1, n);
      for (let i = 0; i < n; i++) S.vpr(z0, z1, [p[i], q[i], q[(i + 1) % n], p[(i + 1) % n]], mat, pat);
    },
    circle,
    dot(x, y, z, c, bias) { // 立体の手前にあるときだけ1点を描く
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[2], bias === undefined ? 1.5 : bias, 0]);
    },
    ln(a, b, c, bias) {
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * 1.5 * Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2])));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        post.push([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k, c[2], bias === undefined ? 1.5 : bias, 0]);
      }
    },
    star(x, y, z, r, c) { // きらめき（常に手前に描く）
      if (r < 0) return;
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[3], 1e9, r]);
    }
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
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
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = Math.floor(OX + K * (q[0] - q[1])), y = Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2]));
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const r = q[5];
      if (!r) {
        if (q[0] + q[1] + q[2] + q[4] >= dep[y * size + x]) put(x, y, q[3]);
        continue;
      }
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? q[3] : 0xffffffff;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = 0.651, OX = 40, OY = 60.179;

  const iron = ramp("#4a4660", 0.55), ironHi = ramp("#6c7494"), pipe = ramp("#565b78"), dark = ramp("#2a2238"), glassD = flat("#4a1018"), kettle = ramp("#2f88d8"), gold = ramp("#e8a82c");
  const fRed = flat("#d02432"), fOr = flat("#ff7a1e"), fYel = flat("#ffcb3d"), fCore = flat("#fffbd0"), log = flat("#733828"), logHi = flat("#d0884a"), logEnd = flat("#efb878");
  const steam = flat("#ffffff"), steam2 = flat("#b9bfd2"), spk = flat("#ff7a1e"), ember = flat("#ffcb3d"), frame = ramp("#858ca6");
  function build(t) {
    const ph = t * TAU / N;
    // 猫脚
    for (const [x, y] of [[-21, -12], [21, -12], [-21, 12], [21, 12]]) {
      const sx = Math.sign(x), sy = Math.sign(y);
      S.rod([x, y, 12], [x + sx * 3, y + sy * 3, 6], 4, 3, iron);
      S.rod([x + sx * 3, y + sy * 3, 6], [x + sx * 2, y + sy * 2, 2], 3, 2, iron);
      S.ell(x + sx * 3, y + sy * 3, 2, 3.4, 3.4, 2, iron);
    }
    // 本体とガラス扉
    S.box(0, 0, 25, 24, 15, 15, iron, (x, y, z, nx, ny) => {
      if (ny > 0.5) {
        const ax = Math.abs(x), dz = z - 24;
        if (ax < 17 && dz > -10 && dz < 10) {
          if (ax > 14.8 || dz < -8 || dz > 8) return frame;
          // 炎
          let h = -99;
          for (const [fx, fh, o] of [[-7, 12, 0], [0, 15, 2], [7, 11, 4]]) {
            const sw = Math.sin(ph * 3 + o) * 2, hh = fh + Math.sin(ph * 4 + o) * 2;
            const v = (dz + 8) / hh, w = 6 * (1 - v);
            if (v < 1) h = Math.max(h, w - Math.abs(x - fx - sw * v));
          }
          // 薪
          if (Math.abs(dz + 5 - x * 0.12) < 1.7 && ax < 12) return Math.abs(x + 11) < 1.8 ? logEnd : dz + 5 - x * 0.12 > 0.6 ? logHi : log;
          if (Math.abs(dz + 3 + x * 0.22) < 1.4 && ax < 9) return x > 7 ? logEnd : log;
          return h > 3.4 ? fCore : h > 2 ? fYel : h > 0.6 ? fOr : h > -0.8 ? fRed : glassD;
        }
        if (dz < -12) return dark;
      }
      if (nx > 0.5 && Math.abs(y) < 8 && z > 17 && z < 33 && (z | 0) % 4 < 2) return dark;
      return iron;
    });
    S.box(20, 16, 23, 1.6, 1.2, 4, ramp("#b9bfd2"));
    S.box(0, 0, 42, 28, 18, 2.5, ironHi);
    // 煙突
    S.cyl(11, -7, 44, 72, 6.5, 6.5, pipe, (x, y, z) => ((z > 49 && z < 52) || (z > 64 && z < 67) ? ironHi : pipe));
    S.cyl(11, -7, 72, 74, 8, 8, ironHi, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x - 11, y + 7) < 5 ? dark : ironHi));
    // やかん
    S.ell(-13, 2, 52, 9.5, 9.5, 8, kettle);
    S.cyl(-13, 2, 59, 61, 5, 4, kettle);
    S.ell(-13, 2, 62.5, 2.4, 2.4, 2, gold);
    S.rod([-18, 8, 51], [-22, 15, 59], 2.4, 1.1, kettle);
    S.chain([[-8, -5, 56], [-10, -2, 65], [-13, 2, 68], [-16, 6, 65], [-18, 9, 56]], 1.1, 1.1, dark);
    // 湯気と火の粉
    for (const [x, y, z0, h, off] of [[-23, 16, 61, 14, 0.2], [-10, -1, 66, 12, 0.7]]) {
      const u0 = (t / N + off) % 1;
      for (let i = 0; i < 8; i++) {
        const u = u0 * h + i;
        if (u > h) continue;
        const dx = Math.sin(u * 0.45 + off * 9) * 2.4;
        S.dot(x + dx, y - dx, z0 + u, steam, 9);
        if (u < h * 0.7) S.dot(x + dx + 1, y - dx - 1, z0 + u, steam2, 9);
      }
    }
    for (let i = 0; i < 7; i++) {
      const u = (t / N * 2 + i / 7) % 1;
      const x = -10 + (i * 13) % 21 + Math.sin(u * 7 + i) * 2;
      S.dot(x, 17 + u * 10, 20 + u * 22, u < 0.5 ? ember : spk, 9);
    }
    S.star(26, -14, 58, t % 24 < 8 ? 2 : -1, spk);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return wood_stove_iso;
},
function(){
const footbath_station_iso = (() => {
  // 街角の足湯　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 2次元の凸多角形の辺から平面を作る。ax: 0=xy 1=xz 2=yz
  function planes2(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function solid(pl, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function circle(cx, cy, r, n) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に回してから move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const b = [];
      for (const p of pts) b.push([p[0], p[1], z0], [p[0], p[1], z1]);
      solid(planes2(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), b, mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の厚みを持つ板（pts は xz）
      const b = [];
      for (const p of pts) b.push([p[0], y0, p[1]], [p[0], y1, p[1]]);
      solid(planes2(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), b, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // 横(x)方向の厚みを持つ板（pts は yz）
      const b = [];
      for (const p of pts) b.push([x0, p[0], p[1]], [x1, p[0], p[1]]);
      solid(planes2(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), b, mat, pat);
    },
    hull(side, sec, mat, pat) { // 側面形(yz)と断面形(xz)の重なり＝角を落とした塊
      const b = [];
      for (const p of side) for (const q of sec) b.push([q[0], p[0], p[1]]);
      solid(planes2(side, 2).concat(planes2(sec, 1)), b, mat, pat);
    },
    pyr(cx, cy, z0, hx, hy, h, mat, pat) { // 四角すい（屋根）
      const a = Math.hypot(h, hx), b = Math.hypot(h, hy);
      const pl = [h / a, 0, hx / a, (h * cx + hx * (z0 + h)) / a, -h / a, 0, hx / a, (-h * cx + hx * (z0 + h)) / a,
        0, h / b, hy / b, (h * cy + hy * (z0 + h)) / b, 0, -h / b, hy / b, (-h * cy + hy * (z0 + h)) / b, 0, 0, -1, -z0];
      solid(pl, [[cx - hx, cy - hy, z0], [cx + hx, cy + hy, z0 + h]], mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒。模様関数の lz は a からの距離
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      let d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
      const L = Math.hypot(d[0], d[1], d[2]) || 1;
      d = d.map(v => v / L);
      let u = Math.abs(d[2]) > 0.95 ? [d[2], 0, -d[0]] : [-d[1], d[0], 0];
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = u.map(v => v / ul);
      const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
      const M0 = curM, T0 = curT;
      curM = [u[0], w[0], d[0], u[1], w[1], d[1], u[2], w[2], d[2]]; curT = A;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = M0; curT = T0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（枝・しっぽ・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(1, r0 * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    ring(cx, cy, z0, z1, r0, r1, n, mat, pat) { // 輪の壁
      const p = circle(cx, cy, r0, n), q = circle(cx, cy, r1, n);
      for (let i = 0; i < n; i++) S.vpr(z0, z1, [p[i], q[i], q[(i + 1) % n], p[(i + 1) % n]], mat, pat);
    },
    circle,
    dot(x, y, z, c, bias) { // 立体の手前にあるときだけ1点を描く
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[2], bias === undefined ? 1.5 : bias, 0]);
    },
    ln(a, b, c, bias) {
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * 1.5 * Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2])));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        post.push([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k, c[2], bias === undefined ? 1.5 : bias, 0]);
      }
    },
    star(x, y, z, r, c) { // きらめき（常に手前に描く）
      if (r < 0) return;
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[3], 1e9, r]);
    }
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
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
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = Math.floor(OX + K * (q[0] - q[1])), y = Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2]));
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const r = q[5];
      if (!r) {
        if (q[0] + q[1] + q[2] + q[4] >= dep[y * size + x]) put(x, y, q[3]);
        continue;
      }
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? q[3] : 0xffffffff;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = 0.531, OX = 38.408, OY = 54.596;

  const timber = ramp("#c07a40"), board = ramp("#d0884a"), boardD = ramp("#a55a30"), tileA = ramp("#6c7494"), tileB = ramp("#8c93b0"), tileD = ramp("#3d3858"), ridge = ramp("#565b78");
  const stone = ramp("#a9b1c8"), stoneD = ramp("#858ca6"), water = ramp("#2fc0b4", 0.35), ripple = ramp("#a4f0e0", 0.2), red = ramp("#d02432"), gold = ramp("#e8a82c"), deck = ramp("#c9a070");
  const spray = flat("#ffffff"), spray2 = flat("#b8ecff"), spray3 = flat("#63bdf0"), steam = flat("#ffffff"), steam2 = flat("#e6e9f2"), glow = flat("#ffe878");
  function build(t) {
    const ph = t * TAU / N;
    S.box(0, 0, 1.5, 34, 27, 1.5, deck, (x, y, z, nx, ny, nz) => (nz > 0.5 && (Math.abs(x + 100) % 9 < 1) ? boardD : deck));
    // 奥の板塀と柱
    S.box(0, -23, 16, 30, 1.5, 13, board, (x) => ((x + 100) % 7 < 1 ? boardD : board));
    for (const [x, y] of [[-30, -22], [30, -22], [-30, 18]]) S.box(x, y, 22, 2.2, 2.2, 19, timber);
    S.box(30, 18, 22, 2.2, 2.2, 19, timber);
    // 腰掛け
    S.box(0, -16, 10, 27, 5, 2, board, (x) => ((x + 100) % 11 < 1 ? boardD : board));
    for (const x of [-23, 0, 23]) S.box(x, -16, 5.5, 2, 4, 3, boardD);
    // 浅い湯船
    const joint = (x, y, z) => ((x + y + (z > 6 ? 5 : 0) + 200) % 11 < 1 ? stoneD : stone);
    S.box(0, 17, 6.5, 27, 2.5, 4, stone, joint);
    S.box(0, -8, 6.5, 27, 2.5, 4, stone, joint);
    S.box(-24.5, 4.5, 6.5, 2.5, 10, 4, stone, joint);
    S.box(24.5, 4.5, 6.5, 2.5, 10, 4, stone, joint);
    S.box(0, 4.5, 6, 22, 10, 2.5, water, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return water;
      const r = Math.hypot(x - 14, y - 6);
      if (r < 7 && ((r - t % 8 * 0.5 + 40) % 4) < 1) return ripple;
      return Math.sin(x * 0.45 - ph * 2 + y * 0.6) > 0.85 ? ripple : water;
    });
    // 湯口と流れる湯
    S.box(18, -6, 14, 5, 5, 6, stoneD);
    S.box(14, 0, 16, 2.5, 3, 1.8, timber);
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const x = 14 - u * 1.5, y = 3 + u * 5, z = 15.5 - u * u * 7;
      S.dot(x, y, z, (i - t + 480) % 4 === 0 ? spray : spray2, 6);
      S.dot(x + 1, y, z, (i - t + 481) % 4 === 0 ? spray : spray3, 6);
    }
    const sp = t % 8;
    for (const [a, b] of [[-3, 1], [2, 3], [1, -2]]) S.dot(12.5 + a * (1 + sp * 0.2), 8 + b, 9 + (sp < 4 ? sp : 8 - sp), spray, 6);
    // 屋根（手前の湯船が見えるように奥寄りに掛ける）
    S.box(0, -20, 41, 34, 4, 1.8, timber);
    const slope = [[-30, 40], [-7, 40], [-18.5, 53]];
    S.xpr(-37, 37, slope, tileA, (x, y, z, nx, ny, nz) => {
      if (Math.abs(nx) > 0.5) return board;
      if (z < 41.5) return tileD;
      return ((z - 40) % 4.5) < 1 ? tileD : ((x + Math.floor((z - 40) / 4.5) * 2.5 + 200) % 6) < 3 ? tileB : tileA;
    });
    S.rod([-38, -18.5, 53], [38, -18.5, 53], 2.4, 2.4, ridge);
    for (const x of [-38, 38]) S.ell(x, -18.5, 53, 3.2, 3.2, 3.2, ridge);
    // 提灯
    const sw = Math.sin(ph) * 0.9;
    S.ln([-30, 20, 41], [-30 + sw, 22 - sw, 34], flat("#3d2f4a"), 6);
    S.cyl(-30, 22, 41, 43, 3, 3, timber);
    S.ell(-30 + sw, 22 - sw, 29, 4.6, 4.6, 5.6, red);
    S.cyl(-30 + sw, 22 - sw, 33.5, 35.5, 2.8, 2.8, gold);
    S.cyl(-30 + sw, 22 - sw, 22.5, 24.5, 2.8, 2.8, gold);
    S.dot(-27 + sw, 25 - sw, 30, glow, 8); S.dot(-27 + sw, 25 - sw, 29, glow, 8);
    // 湯気
    for (const [x, y, h, off] of [[-16, 8, 22, 0], [-2, -2, 24, 0.45], [20, 12, 18, 0.75], [4, 12, 20, 0.2]]) {
      const u0 = (t / N + off) % 1;
      for (let i = 0; i < 9; i++) {
        const u = u0 * h + i;
        if (u > h) continue;
        const dx = Math.sin(u * 0.4 + off * 9) * 2.4;
        S.dot(x + dx, y - dx, 10 + u, steam, 9);
        if (u < h * 0.7) S.dot(x + dx + 1, y - dx - 1, 10 + u, steam2, 9);
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return footbath_station_iso;
},
function(){
const grand_library_hall_iso = (() => {
  // 大図書館の吹き抜け　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 2次元の凸多角形の辺から平面を作る。ax: 0=xy 1=xz 2=yz
  function planes2(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function solid(pl, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function circle(cx, cy, r, n) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に回してから move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const b = [];
      for (const p of pts) b.push([p[0], p[1], z0], [p[0], p[1], z1]);
      solid(planes2(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), b, mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の厚みを持つ板（pts は xz）
      const b = [];
      for (const p of pts) b.push([p[0], y0, p[1]], [p[0], y1, p[1]]);
      solid(planes2(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), b, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // 横(x)方向の厚みを持つ板（pts は yz）
      const b = [];
      for (const p of pts) b.push([x0, p[0], p[1]], [x1, p[0], p[1]]);
      solid(planes2(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), b, mat, pat);
    },
    hull(side, sec, mat, pat) { // 側面形(yz)と断面形(xz)の重なり＝角を落とした塊
      const b = [];
      for (const p of side) for (const q of sec) b.push([q[0], p[0], p[1]]);
      solid(planes2(side, 2).concat(planes2(sec, 1)), b, mat, pat);
    },
    pyr(cx, cy, z0, hx, hy, h, mat, pat) { // 四角すい（屋根）
      const a = Math.hypot(h, hx), b = Math.hypot(h, hy);
      const pl = [h / a, 0, hx / a, (h * cx + hx * (z0 + h)) / a, -h / a, 0, hx / a, (-h * cx + hx * (z0 + h)) / a,
        0, h / b, hy / b, (h * cy + hy * (z0 + h)) / b, 0, -h / b, hy / b, (-h * cy + hy * (z0 + h)) / b, 0, 0, -1, -z0];
      solid(pl, [[cx - hx, cy - hy, z0], [cx + hx, cy + hy, z0 + h]], mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒。模様関数の lz は a からの距離
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      let d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
      const L = Math.hypot(d[0], d[1], d[2]) || 1;
      d = d.map(v => v / L);
      let u = Math.abs(d[2]) > 0.95 ? [d[2], 0, -d[0]] : [-d[1], d[0], 0];
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = u.map(v => v / ul);
      const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
      const M0 = curM, T0 = curT;
      curM = [u[0], w[0], d[0], u[1], w[1], d[1], u[2], w[2], d[2]]; curT = A;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = M0; curT = T0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（枝・しっぽ・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(1, r0 * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    ring(cx, cy, z0, z1, r0, r1, n, mat, pat) { // 輪の壁
      const p = circle(cx, cy, r0, n), q = circle(cx, cy, r1, n);
      for (let i = 0; i < n; i++) S.vpr(z0, z1, [p[i], q[i], q[(i + 1) % n], p[(i + 1) % n]], mat, pat);
    },
    circle,
    dot(x, y, z, c, bias) { // 立体の手前にあるときだけ1点を描く
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[2], bias === undefined ? 1.5 : bias, 0]);
    },
    ln(a, b, c, bias) {
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * 1.5 * Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2])));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        post.push([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k, c[2], bias === undefined ? 1.5 : bias, 0]);
      }
    },
    star(x, y, z, r, c) { // きらめき（常に手前に描く）
      if (r < 0) return;
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[3], 1e9, r]);
    }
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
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
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = Math.floor(OX + K * (q[0] - q[1])), y = Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2]));
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const r = q[5];
      if (!r) {
        if (q[0] + q[1] + q[2] + q[4] >= dep[y * size + x]) put(x, y, q[3]);
        continue;
      }
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? q[3] : 0xffffffff;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = 0.483, OX = 40, OY = 56.647;

  const wall = ramp("#733828"), wallD = ramp("#4a2620"), shelf = ramp("#c07a40"), floorA = ramp("#d0884a"), floorB = ramp("#a55a30"), stair = ramp("#e8a82c"), stairD = ramp("#8a5030"), pole = ramp("#c4c9dc");
  const books = [ramp("#d02432"), ramp("#2f88d8"), ramp("#3aa04a"), ramp("#e8a82c"), ramp("#8b5ad0"), ramp("#127a80"), ramp("#ecd6b8", 0.35), ramp("#e66ab0")];
  const stone = ramp("#c9a98f"), sky = ramp("#b8ecff", 0.3), skyW = ramp("#ffffff", 0.15), goldL = ramp("#ffcb3d"), page = ramp("#fff4dc", 0.2);
  const dust = flat("#fffbd0"), dust2 = flat("#ffe878"), ray = flat("#fffbd0"), rail = flat("#ffcb3d");
  function shelves(u, z) {
    if (z > 64 || z < 5) return wall;
    const row = (z - 5) % 11.8, seg = (u + 100) % 14.5;
    if (row < 2 || seg < 1.4) return shelf;
    if (row > 10) return wallD;
    const k = Math.floor((u + 100) / 2.6), r = Math.floor((z - 5) / 11.8);
    const h = 8 + (k * 5 + r * 3) % 3;
    if (row > h) return wallD;
    if ((u + 100) % 2.6 < 0.6) return wallD;
    return row > h - 3 && row < h - 1.8 ? goldL : books[(k * 7 + r * 5) % 7];
  }
  function book(x, y, z, a, i) {
    S.xf(Rz(a), [x, y, z]);
    S.box(x, y, z, 5.5, 4, 2, books[i]);
    S.box(x + 0.6, y + 0.6, z, 5.2, 3.8, 1.1, page);
    S.box(x, y, z + 2.2, 5.5, 4, 0.6, books[i]);
    S.xf();
  }
  function build(t) {
    const ph = t * TAU / N;
    S.box(0, 0, -2, 32, 32, 2, floorB, (x, y, z, nx, ny, nz) => (nz > 0.5 && (Math.floor((x + 64) / 8) + Math.floor((y + 64) / 8)) % 2 ? floorA : floorB));
    // 左奥の壁（丸窓つき）と右奥の壁
    S.box(-30, 0, 35, 2, 32, 35, wall, (x, y, z, nx) => {
      if (nx < 0.5) return wall;
      const r = Math.hypot(y - 2, z - 50);
      if (r < 13) {
        if (r > 10.5) return stone;
        if (Math.abs(y - 2) < 0.8 || Math.abs(z - 50) < 0.8) return goldL;
        return y - 2 + z - 50 > 3 || r < 4 ? skyW : sky;
      }
      return shelves(y, z);
    });
    S.box(2, -30, 35, 30, 2, 35, wall, (x, y, z, nx, ny) => (ny < 0.5 ? wall : shelves(x, z)));
    S.box(-30, 0, 71, 2.8, 32, 1.4, shelf);
    S.box(2, -30, 71, 30, 2.8, 1.4, shelf);
    // 螺旋階段
    const cx = -3, cy = -3;
    S.cyl(cx, cy, 0, 56, 2.6, 2.6, pole);
    S.ell(cx, cy, 57, 3.4, 3.4, 3.4, stair);
    for (let i = 0; i < 17; i++) {
      const a = i * 0.56 + 2.4, z = 3 + i * 2.9;
      const c = Math.cos(a), s = Math.sin(a), c2 = Math.cos(a + 0.5), s2 = Math.sin(a + 0.5);
      S.vpr(z - 1.6, z, [[cx, cy], [cx + c * 16, cy + s * 16], [cx + c2 * 16, cy + s2 * 16]], i % 2 ? stair : stairD);
      const p = [cx + c * 15.5, cy + s * 15.5];
      S.ln([p[0], p[1], z], [p[0], p[1], z + 7], rail, 2);
      S.ln([p[0], p[1], z + 7], [cx + Math.cos(a + 0.56) * 15.5, cy + Math.sin(a + 0.56) * 15.5, z + 9.9], rail, 2);
    }
    // 丸窓から差す光
    for (let i = 0; i < 70; i++) {
      const u = ((i * 0.173 + t / N) % 1);
      const x = -26 + u * 40, y = -6 + (i % 5) * 4 + u * 8, z = 52 - u * 40 - (i % 3) * 3;
      if (i % 2) S.dot(x, y, z, ray, 1);
    }
    // 浮かぶ本
    const list = [[18, -8, 44, 0, 0], [-6, 20, 34, 2, 1], [20, 16, 18, 4, 2], [6, -16, 62, 1, 4]];
    for (const [x, y, z, o, c] of list) book(x, y, z + Math.sin(ph + o) * 3, Math.sin(ph * 2 + o) * 0.45 + o * 0.4, c);
    // 埃の粒
    for (let i = 0; i < 16; i++) {
      const u = (t / N + i * 0.173) % 1;
      const x = -10 + (i * 13) % 30 + Math.sin(u * TAU + i) * 2, y = -8 + (i * 7) % 26;
      S.dot(x, y, 8 + u * 34 + (i % 4) * 5, u < 0.5 ? dust : dust2, 1);
    }
    S.star(-28, 6, 55, t % 24 < 10 ? 2 : 1, dust2);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return grand_library_hall_iso;
},
function(){
const sea_cave_iso = (() => {
  // 海食洞　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 2次元の凸多角形の辺から平面を作る。ax: 0=xy 1=xz 2=yz
  function planes2(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function solid(pl, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function circle(cx, cy, r, n) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に回してから move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const b = [];
      for (const p of pts) b.push([p[0], p[1], z0], [p[0], p[1], z1]);
      solid(planes2(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), b, mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の厚みを持つ板（pts は xz）
      const b = [];
      for (const p of pts) b.push([p[0], y0, p[1]], [p[0], y1, p[1]]);
      solid(planes2(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), b, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // 横(x)方向の厚みを持つ板（pts は yz）
      const b = [];
      for (const p of pts) b.push([x0, p[0], p[1]], [x1, p[0], p[1]]);
      solid(planes2(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), b, mat, pat);
    },
    hull(side, sec, mat, pat) { // 側面形(yz)と断面形(xz)の重なり＝角を落とした塊
      const b = [];
      for (const p of side) for (const q of sec) b.push([q[0], p[0], p[1]]);
      solid(planes2(side, 2).concat(planes2(sec, 1)), b, mat, pat);
    },
    pyr(cx, cy, z0, hx, hy, h, mat, pat) { // 四角すい（屋根）
      const a = Math.hypot(h, hx), b = Math.hypot(h, hy);
      const pl = [h / a, 0, hx / a, (h * cx + hx * (z0 + h)) / a, -h / a, 0, hx / a, (-h * cx + hx * (z0 + h)) / a,
        0, h / b, hy / b, (h * cy + hy * (z0 + h)) / b, 0, -h / b, hy / b, (-h * cy + hy * (z0 + h)) / b, 0, 0, -1, -z0];
      solid(pl, [[cx - hx, cy - hy, z0], [cx + hx, cy + hy, z0 + h]], mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒。模様関数の lz は a からの距離
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      let d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
      const L = Math.hypot(d[0], d[1], d[2]) || 1;
      d = d.map(v => v / L);
      let u = Math.abs(d[2]) > 0.95 ? [d[2], 0, -d[0]] : [-d[1], d[0], 0];
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = u.map(v => v / ul);
      const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
      const M0 = curM, T0 = curT;
      curM = [u[0], w[0], d[0], u[1], w[1], d[1], u[2], w[2], d[2]]; curT = A;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = M0; curT = T0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（枝・しっぽ・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(1, r0 * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    ring(cx, cy, z0, z1, r0, r1, n, mat, pat) { // 輪の壁
      const p = circle(cx, cy, r0, n), q = circle(cx, cy, r1, n);
      for (let i = 0; i < n; i++) S.vpr(z0, z1, [p[i], q[i], q[(i + 1) % n], p[(i + 1) % n]], mat, pat);
    },
    circle,
    dot(x, y, z, c, bias) { // 立体の手前にあるときだけ1点を描く
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[2], bias === undefined ? 1.5 : bias, 0]);
    },
    ln(a, b, c, bias) {
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * 1.5 * Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2])));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        post.push([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k, c[2], bias === undefined ? 1.5 : bias, 0]);
      }
    },
    star(x, y, z, r, c) { // きらめき（常に手前に描く）
      if (r < 0) return;
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[3], 1e9, r]);
    }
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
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
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = Math.floor(OX + K * (q[0] - q[1])), y = Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2]));
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const r = q[5];
      if (!r) {
        if (q[0] + q[1] + q[2] + q[4] >= dep[y * size + x]) put(x, y, q[3]);
        continue;
      }
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? q[3] : 0xffffffff;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = 0.616, OX = 42.464, OY = 52.938;

  const rock = ramp("#8c93b0"), rockHi = ramp("#b9bfd2"), rockD = ramp("#6c7494"), deep = ramp("#3d3858"), black = flat("#171120"), hole = flat("#2a2238"), hole2 = flat("#3d2f4a");
  const grass = ramp("#3aa04a"), grassHi = ramp("#74c850"), sea = ramp("#127a80"), sea2 = ramp("#2fc0b4", 0.35), seaD = ramp("#2653a8"), foam = ramp("#ffffff", 0.3), white = flat("#ffffff"), sp = flat("#b8ecff"), glow = flat("#2fc0b4");
  function strata(x, y, z) {
    if ((z + Math.sin(x * 0.25 + y * 0.18) * 2 + 40) % 10 < 1.3) return rockD;
    return (Math.floor((x + y * 0.6 + Math.sin(z * 0.3) * 3 + 80) / 9) % 2) ? rockHi : rock;
  }
  function build(t) {
    const ph = t * TAU / N, swell = Math.sin(ph);
    const face = (x, y, z, nx, ny) => {
      if (ny > 0.6 && y > 1) {
        // 波が削った丸い洞
        const d = Math.hypot(x + 2, (z - 13) * 0.95);
        if (d < 9) return (z < 13 + swell * 2 && Math.sin(x * 0.7 - ph * 2) > 0.4) ? glow : black;
        if (d < 13) return hole;
        if (d < 16.5) return hole2;
        if (d < 19) return x + z < 10 ? rockHi : deep;
      }
      return strata(x, y, z);
    };
    // 崖
    S.vpr(0, 42, [[-31, -26], [20, -28], [27, -18], [24, 3], [15, 6], [-24, 6], [-32, -4]], rock, face);
    S.vpr(40, 50, [[-28, -24], [6, -26], [12, -8], [8, 3], [-20, 3], [-28, -6]], rock, face);
    S.vpr(0, 24, [[22, -20], [31, -12], [30, 0], [23, 4], [19, -4]], rockD, strata);
    S.ell(-27, 4, 8, 6, 6, 12, rock, strata);
    S.ell(22, 7, 6, 6, 5, 10, rockD, strata);
    // 崖の上の草
    for (const [x, y, z, r] of [[-20, -14, 50, 7], [-9, -18, 51, 8], [2, -13, 50, 7], [-15, -3, 50, 6], [-2, -1, 50, 5], [17, -18, 42, 6], [21, -7, 42, 5]]) {
      S.ell(x, y, z, r, r, 3.4, grass, (lx, ly, lz) => ((Math.floor(lx / 2) * 3 + Math.floor(ly / 2) * 5 + 90) % 5 === 0 ? grassHi : grass));
    }
    // 海
    S.vpr(-6, 2, [[-33, -6], [33, -6], [33, 24], [24, 32], [-24, 32], [-33, 22]], sea, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > -0.5 ? sea2 : z > -3.5 ? sea : seaD;
      const w = Math.sin(y * 0.55 - ph * 2 + Math.sin(x * 0.2) * 1.5);
      const shore = y - 7 - Math.sin(x * 0.35 - ph * 2) * 2 - swell * 2.5;
      if (shore < 2.6 && y > 3) return foam;
      return w > 0.86 ? foam : w > 0.35 ? sea2 : sea;
    });
    // 寄せる波
    const wy = 24 - ((t % 24) / 24) * 14;
    for (let x = -24; x <= 24; x += 3) {
      const y = wy + Math.sin(x * 0.3) * 2;
      S.ell(x, y, 2 + Math.sin(x * 0.5 + ph * 2) * 0.6, 2.4, 1.8, 1.6, foam);
    }
    // 砕ける白波
    const burst = Math.max(0, swell);
    for (const [bx, by] of [[-24, 11], [19, 12]]) {
      for (let k = 0; k < 4; k++) S.ell(bx - 4 + k * 2.8, by + (k % 2) * 2, 3, 2.6, 2.6, 2 + burst * (k % 2 ? 4 : 2), foam);
      for (let i = 0; i < 8; i++) {
        const u = (t / N * 2 + i / 8) % 1;
        const d = (i - 3.5) * 2 * (0.4 + u);
        S.dot(bx + d, by - d * 0.3 + 2, 4 + Math.sin(u * Math.PI) * 17 - (i % 2) * 3, i % 2 ? white : sp, 6);
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return sea_cave_iso;
}
]);
