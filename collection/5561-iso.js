window.pixelBatch("5561-iso",[
function(){
const gharial_iso = (() => {
  // 細長い口のインドガビアル　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 44, K = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);

  function hex(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = hex(h), dk = [36, 20, 52], lt = [255, 246, 218];
    return [mix(b, dk, d), mix(b, dk, d * 0.5), b, mix(b, lt, 0.3), mix(b, lt, 0.62)].map(pack);
  }
  function C(h) { return pack(hex(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }

  let prims = [], over = [], M = null, T = [0, 0, 0], stack = [], gid = 0, base = 0;
  function apply(m, t, x, y, z) {
    if (!m) return [x + t[0], y + t[1], z + t[2]];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  // 以降の部品を pivot 中心に R で回し、move だけずらす（end() で戻す）
  function xf(R, pivot = [0, 0, 0], move = [0, 0, 0]) {
    stack.push([M, T]);
    const m = R || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot, q = apply(m, [0, 0, 0], p[0], p[1], p[2]);
    const t = [p[0] - q[0] + move[0], p[1] - q[1] + move[1], p[2] - q[2] + move[2]];
    const nt = apply(M, T, t[0], t[1], t[2]);
    if (M) {
      const o = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(M[r * 3] * m[c] + M[r * 3 + 1] * m[3 + c] + M[r * 3 + 2] * m[6 + c]);
      M = o;
    } else M = m;
    T = nt;
  }
  function end() { [M, T] = stack.pop(); }
  function group(fn) { const old = gid; gid = gid || base + prims.length + 1; fn(); gid = old; }
  function add(o) {
    o.M = M || (T[0] || T[1] || T[2] ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : null);
    o.T = T;
    o.bc = apply(M, T, o.c[0], o.c[1], o.c[2]);
    o.id = gid || base + prims.length + 1;
    prims.push(o);
  }
  function box(cx, cy, cz, hx, hy, hz, mat, pat) {
    const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
    add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
  }
  function center(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const hullCache = new Map();
  function hull(pts, mat, pat) { // 頂点の集まりから作る凸多面体
    const key = pts.join(";");
    let pl = hullCache.get(key);
    if (!pl) {
      pl = [];
      const n = pts.length, seen = new Set();
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
        const a = pts[i], b = pts[j], c = pts[k];
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        let nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0];
        const l = Math.hypot(nx, ny, nz);
        if (l < 1e-6) continue;
        nx /= l; ny /= l; nz /= l;
        let d = nx * a[0] + ny * a[1] + nz * a[2], up = false, dn = false;
        for (const p of pts) {
          const s = nx * p[0] + ny * p[1] + nz * p[2] - d;
          if (s > 1e-4) up = true; else if (s < -1e-4) dn = true;
        }
        if (up && dn) continue;
        if (up) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
        const id = [nx, ny, nz, d].map(q => Math.round(q * 1000)).join();
        if (!seen.has(id)) { seen.add(id); pl.push(nx, ny, nz, d); }
      }
      if (hullCache.size < 600) hullCache.set(key, pl);
    }
    const [c, r] = center(pts);
    add({ k: 0, pl, c, r, mat, pat });
  }
  function vpr(z0, z1, pts, mat, pat) { hull(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat); }
  function ypr(y0, y1, pts, mat, pat) { hull(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
    add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function cylX(x0, x1, cy, cz, r, mat, pat, r1) { // x方向に寝かせた円柱（pat内の lz は軸方向）
    xf(Ry(Math.PI / 2), [x0, cy, cz]); cyl(x0, cy, cz, cz + x1 - x0, r, r1 === undefined ? r : r1, mat, pat); end();
  }
  function cylY(cx, y0, y1, cz, r, mat, pat) { // y方向に寝かせた円柱
    xf(Rx(-Math.PI / 2), [cx, y0, cz]); cyl(cx, y0, cz, cz + y1 - y0, r, r, mat, pat); end();
  }
  function tube(cx, cy, z0, z1, ri, ro, mat, pat) { // 穴あきの輪（ri内径・ro外径）
    add({ k: 3, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, ro, 0, ri], r: Math.hypot(ro, (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function rod(a, b, r0, r1, mat, pat, step) { // 2点を結ぶ丸い棒
    const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(1, Math.ceil(d / (step || Math.max(0.7, Math.min(r0, r1) * 0.55))));
    group(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    });
  }
  function chain(pts, r0, r1, mat, pat) {
    group(() => {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
    });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) < 1e-9) { if (ux * ux + uy * uy > w0 * w0) return false; }
      else { if (D < 0) return false; const sq = Math.sqrt(D); lo = (-B - sq) / A; hi = (-B + sq) / A; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      const a0 = Math.max(lo, za);
      let cap = zb < hi;
      s = cap ? zb : hi;
      if (s < a0) return false;
      let inner = false;
      if (p.k === 3) {
        const Ai = dx * dx + dy * dy, Bi = ux * dx + uy * dy, Di = Bi * Bi - Ai * (ux * ux + uy * uy - q[6] * q[6]);
        if (Di > 0 && Ai > 1e-9) {
          const sq = Math.sqrt(Di), ia = (-Bi - sq) / Ai, ib = (-Bi + sq) / Ai;
          if (s > ia && s < ib) { s = ia; inner = true; if (s < a0) return false; }
        }
      }
      if (inner) {
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0;
      } else if (cap) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }
  function raster() {
    for (const p of prims) {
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
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9763)];
          lin[i] = r[0];
        }
      }
    }
  }

  // ここから輪郭の後に重ねる光・線・煙
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
  }
  function proj(x, y, z) {
    const w = apply(M, T, x, y, z);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function dot(x, y, c) { over.push(() => put(x, y, c)); }
  function line(x0, y0, x1, y1, c) {
    over.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    });
  }
  function visible(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false;
    return !col[y * size + x] || dep[y * size + x] <= d;
  }
  // 立体の前後関係を守る線と点（座標は立体と同じ3D）
  function line3(a, b, c, bias = 2.5) {
    const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]);
    over.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n, x = p[0] + (q[0] - p[0]) * k, y = p[1] + (q[1] - p[1]) * k;
        if (visible(x, y, p[2] + (q[2] - p[2]) * k + bias)) put(x, y, c);
      }
    });
  }
  function dot3(x, y, z, c, bias = 2.5) { line3([x, y, z], [x, y, z], c, bias); }
  function spark(x, y, r, c1 = WHITE, c2 = c1) {
    over.push(() => {
      const cx = Math.round(x), cy = Math.round(y);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        put(cx + k, cy, c); put(cx, cy + k, c);
      }
    });
  }
  function puff(x, y, r, fill, edge) {
    over.push(() => {
      const cx = Math.round(x), cy = Math.round(y), R = Math.ceil(r);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.hypot(i, j);
        if (d <= r + 0.3) put(cx + i, cy + j, d > r - 0.8 ? edge : fill);
      }
    });
  }

  const skin = ramp("#6c8660"), skinD = ramp("#476248"), skinL = ramp("#92a878"), belly = ramp("#bccb96", 0.45), mouth = ramp("#d8607a"), eyeC = flat("#ffd23a"), pupil = flat("#251728");
  const water = ramp("#2f86c4", 0.45), waterL = flat("#a4e2f4"), waterM = ramp("#58b4e0", 0.45);
  const scales = base => (x, y, z, nx, ny, nz) => nz > 0.35 && (Math.round(x * 0.8) + Math.round(y * 0.8)) % 4 === 0 ? skinD : base;
  function still() {}
  function build(t) {
    const ph = t * Math.PI * 2 / 48, bob = Math.round(1.2 * Math.sin(ph));
    const open = t < 12 ? 0 : t < 20 ? (t - 12) / 8 : t < 34 ? 1 : t < 40 ? (40 - t) / 6 : 0;
    vpr(-6, 0, [[-7, -25], [8, -25], [14, -18], [14, 22], [8, 28], [-7, 28], [-13, 22], [-13, -18]], water, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > -1.5 ? waterL : water;
      const s = Math.sin((x - y) * 0.42 - ph * 3 + Math.sin((x + y) * 0.3));
      return s > 0.86 ? waterL : waterM;
    });
    xf(null, [0, 0, 0], [0, 0, bob]);
    // 尾と胴
    const sway = Math.sin(ph * 2);
    chain([[-2, -17, 3], [3, -23, 4], [9, -21, 7 + sway], [11, -17, 13 + sway * 2]], 5, 1.2, skinD, scales(skinD));
    ell(-1, -9, 2.5, 8.5, 13, 6.5, skin, scales(skin));
    for (let i = 0; i < 4; i++) {
      const y = -17 + i * 4.5;
      hull([[-4, y, 7], [-2, y, 7], [-3, y + 1, 12], [-4, y + 4, 7], [-2, y + 4, 7]], skinL);
      hull([[2, y, 7], [4, y, 7], [3, y + 1, 11], [2, y + 4, 7], [4, y + 4, 7]], skinL);
    }
    for (const s of [-1, 1]) ell(s * 9, -3, 1, 3.4, 4.5, 2, skinD);
    // 下あご
    group(() => {
      rod([0, 2, 3], [0, 11, 2.2], 4.8, 2, belly);
      rod([0, 11, 2.2], [0, 24, 2], 1.8, 1.5, belly);
    });
    // 頭と上あご
    xf(Rx(open * 0.36), [0, 1, 5]);
    group(() => {
      ell(0, 1, 7, 6, 7.5, 4.8, skin);
      rod([0, 4, 7], [0, 11, 6], 4, 2, skin);
      rod([0, 11, 6], [0, 24, 5.6], 1.9, 1.6, skinL);
    });
    ell(0, 24, 7.6, 2.8, 3.2, 3, skinL);
    dot3(0, 25, 11, C("#e8e2b0"), 5);
    for (const s of [-1, 1]) {
      ell(s * 3.6, 1, 10.6, 2.8, 3, 2.6, skinL);
      ell(s * 4.4, 3, 11.3, 1.8, 1.6, 1.8, eyeC);
      if (t % 24 !== 9 && t % 24 !== 10) line3([s * 4.8, 4.6, 12.2], [s * 4.8, 4.6, 10.6], C("#251728"), 6);
      if (open > 0.3) for (let y = 10; y <= 22; y += 3) dot3(s * 1.7, y, 4, WHITE, 4);
    }
    end();
    if (open > 0.3) {
      line3([0, 6, 4.4], [0, 20, 3.8], C("#d8607a"), 4);
      for (const s of [-1, 1]) for (let y = 11; y <= 22; y += 3) dot3(s * 1.6, y, 4.2, WHITE, 3);
    }
    end();
    // こぶの泡
    const q = proj(0, 24, 12);
    for (let k = 0; k < 4; k++) {
      const p = ((t + k * 12) % 48) / 48;
      const x = q[0] + Math.sin(p * 9 + k) * 3 + p * 6, y = q[1] - 4 + bob - p * 22, r = 1.2 + (k % 2) + p;
      puff(x, y, r, C("#a4e2f4"), C("#2f86c4"));
      dot(x - 1, y - 1, WHITE);
    }
  }

  // 動かない部分は最初に一度だけ描いて使い回す
  let bg = null;
  function render(t) {
    if (!bg) {
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      prims = []; over = []; M = null; T = [0, 0, 0]; base = 0;
      still();
      raster();
      bg = [col.slice(), lin.slice(), dep.slice(), oid.slice()];
    }
    col.set(bg[0]); lin.set(bg[1]); dep.set(bg[2]); oid.set(bg[3]);
    prims = []; over = []; M = null; T = [0, 0, 0]; base = 1000;
    build(t);
    raster();
    // 輪郭と、部品どうしの境目の線
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 6, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const f of over) f();
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return gharial_iso;
},
function(){
const tourniquet_band_iso = (() => {
  // 採血の駆血帯　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 36, OY = 54, K = 0.93;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);

  function hex(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = hex(h), dk = [36, 20, 52], lt = [255, 246, 218];
    return [mix(b, dk, d), mix(b, dk, d * 0.5), b, mix(b, lt, 0.3), mix(b, lt, 0.62)].map(pack);
  }
  function C(h) { return pack(hex(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }

  let prims = [], over = [], M = null, T = [0, 0, 0], stack = [], gid = 0, base = 0;
  function apply(m, t, x, y, z) {
    if (!m) return [x + t[0], y + t[1], z + t[2]];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  // 以降の部品を pivot 中心に R で回し、move だけずらす（end() で戻す）
  function xf(R, pivot = [0, 0, 0], move = [0, 0, 0]) {
    stack.push([M, T]);
    const m = R || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot, q = apply(m, [0, 0, 0], p[0], p[1], p[2]);
    const t = [p[0] - q[0] + move[0], p[1] - q[1] + move[1], p[2] - q[2] + move[2]];
    const nt = apply(M, T, t[0], t[1], t[2]);
    if (M) {
      const o = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(M[r * 3] * m[c] + M[r * 3 + 1] * m[3 + c] + M[r * 3 + 2] * m[6 + c]);
      M = o;
    } else M = m;
    T = nt;
  }
  function end() { [M, T] = stack.pop(); }
  function group(fn) { const old = gid; gid = gid || base + prims.length + 1; fn(); gid = old; }
  function add(o) {
    o.M = M || (T[0] || T[1] || T[2] ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : null);
    o.T = T;
    o.bc = apply(M, T, o.c[0], o.c[1], o.c[2]);
    o.id = gid || base + prims.length + 1;
    prims.push(o);
  }
  function box(cx, cy, cz, hx, hy, hz, mat, pat) {
    const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
    add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
  }
  function center(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const hullCache = new Map();
  function hull(pts, mat, pat) { // 頂点の集まりから作る凸多面体
    const key = pts.join(";");
    let pl = hullCache.get(key);
    if (!pl) {
      pl = [];
      const n = pts.length, seen = new Set();
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
        const a = pts[i], b = pts[j], c = pts[k];
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        let nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0];
        const l = Math.hypot(nx, ny, nz);
        if (l < 1e-6) continue;
        nx /= l; ny /= l; nz /= l;
        let d = nx * a[0] + ny * a[1] + nz * a[2], up = false, dn = false;
        for (const p of pts) {
          const s = nx * p[0] + ny * p[1] + nz * p[2] - d;
          if (s > 1e-4) up = true; else if (s < -1e-4) dn = true;
        }
        if (up && dn) continue;
        if (up) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
        const id = [nx, ny, nz, d].map(q => Math.round(q * 1000)).join();
        if (!seen.has(id)) { seen.add(id); pl.push(nx, ny, nz, d); }
      }
      if (hullCache.size < 600) hullCache.set(key, pl);
    }
    const [c, r] = center(pts);
    add({ k: 0, pl, c, r, mat, pat });
  }
  function vpr(z0, z1, pts, mat, pat) { hull(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat); }
  function ypr(y0, y1, pts, mat, pat) { hull(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
    add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function cylX(x0, x1, cy, cz, r, mat, pat, r1) { // x方向に寝かせた円柱（pat内の lz は軸方向）
    xf(Ry(Math.PI / 2), [x0, cy, cz]); cyl(x0, cy, cz, cz + x1 - x0, r, r1 === undefined ? r : r1, mat, pat); end();
  }
  function cylY(cx, y0, y1, cz, r, mat, pat) { // y方向に寝かせた円柱
    xf(Rx(-Math.PI / 2), [cx, y0, cz]); cyl(cx, y0, cz, cz + y1 - y0, r, r, mat, pat); end();
  }
  function tube(cx, cy, z0, z1, ri, ro, mat, pat) { // 穴あきの輪（ri内径・ro外径）
    add({ k: 3, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, ro, 0, ri], r: Math.hypot(ro, (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function rod(a, b, r0, r1, mat, pat, step) { // 2点を結ぶ丸い棒
    const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(1, Math.ceil(d / (step || Math.max(0.7, Math.min(r0, r1) * 0.55))));
    group(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    });
  }
  function chain(pts, r0, r1, mat, pat) {
    group(() => {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
    });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) < 1e-9) { if (ux * ux + uy * uy > w0 * w0) return false; }
      else { if (D < 0) return false; const sq = Math.sqrt(D); lo = (-B - sq) / A; hi = (-B + sq) / A; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      const a0 = Math.max(lo, za);
      let cap = zb < hi;
      s = cap ? zb : hi;
      if (s < a0) return false;
      let inner = false;
      if (p.k === 3) {
        const Ai = dx * dx + dy * dy, Bi = ux * dx + uy * dy, Di = Bi * Bi - Ai * (ux * ux + uy * uy - q[6] * q[6]);
        if (Di > 0 && Ai > 1e-9) {
          const sq = Math.sqrt(Di), ia = (-Bi - sq) / Ai, ib = (-Bi + sq) / Ai;
          if (s > ia && s < ib) { s = ia; inner = true; if (s < a0) return false; }
        }
      }
      if (inner) {
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0;
      } else if (cap) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }
  function raster() {
    for (const p of prims) {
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
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9763)];
          lin[i] = r[0];
        }
      }
    }
  }

  // ここから輪郭の後に重ねる光・線・煙
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
  }
  function proj(x, y, z) {
    const w = apply(M, T, x, y, z);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function dot(x, y, c) { over.push(() => put(x, y, c)); }
  function line(x0, y0, x1, y1, c) {
    over.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    });
  }
  function visible(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false;
    return !col[y * size + x] || dep[y * size + x] <= d;
  }
  // 立体の前後関係を守る線と点（座標は立体と同じ3D）
  function line3(a, b, c, bias = 2.5) {
    const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]);
    over.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n, x = p[0] + (q[0] - p[0]) * k, y = p[1] + (q[1] - p[1]) * k;
        if (visible(x, y, p[2] + (q[2] - p[2]) * k + bias)) put(x, y, c);
      }
    });
  }
  function dot3(x, y, z, c, bias = 2.5) { line3([x, y, z], [x, y, z], c, bias); }
  function spark(x, y, r, c1 = WHITE, c2 = c1) {
    over.push(() => {
      const cx = Math.round(x), cy = Math.round(y);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        put(cx + k, cy, c); put(cx, cy + k, c);
      }
    });
  }
  function puff(x, y, r, fill, edge) {
    over.push(() => {
      const cx = Math.round(x), cy = Math.round(y), R = Math.ceil(r);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.hypot(i, j);
        if (d <= r + 0.3) put(cx + i, cy + j, d > r - 0.8 ? edge : fill);
      }
    });
  }

  const skin = ramp("#f4ac7c", 0.4), skinL = ramp("#ffcc9c", 0.38), sleeve = ramp("#2c9c8c"), sleeveL = ramp("#58c8b0"), band = ramp("#184aa8"), bandL = ramp("#2a70d0"), bandS = flat("#8cc8ff");
  const metal = ramp("#9aa0bc"), metalL = ramp("#e4e8f4"), red = ramp("#e8505c"), vein = ramp("#74a4bc", 0.35), cushion = ramp("#9aa0bc");
  function still() {
    box(3, 0, 3, 15, 11, 3, cushion);
    box(3, 0, 7, 13, 9, 1.2, metalL);
  }
  function build(tt) {
    const t = (tt + 22) % 48;
    const tight = t < 6 ? 0 : t < 14 ? (t - 6) / 8 : t < 36 ? 1 : 0;
    const swell = t < 12 ? 0 : t < 24 ? (t - 12) / 12 : t < 36 ? 1 : t < 46 ? (46 - t) / 10 : 0;
    const pulse = tight === 1 && tt % 8 < 4 ? 0.3 : 0;
    cylX(-24, -13, 0, 17, 11, sleeve, (x, y, z) => z > 25.5 ? sleeveL : sleeve);
    group(() => {
      cylX(-13, -9, 0, 17, 9.2, skin);
      cylX(-9, -5, 0, 17, 9 - tight * 1.8, skin);
      cylX(-5, 8, 0, 17, 9.2, skin, null, 8.4);
      cylX(8, 19, 0, 17, 8.4, skin, null, 6.4);
      ell(23, 0, 17, 6.5, 7, 5.4, skin);
    });
    for (let k = 0; k < 4; k++) rod([26, -4.5 + k * 3.1, 18], [32 - (k === 3 ? 2 : 0), -4.5 + k * 3.1, 16], 1.7, 1.6, k % 2 ? skin : skinL);
    rod([21, 6, 17], [28, 10, 15], 2.4, 1.7, skinL);
    // 浮き出る血管（上面から手前側へ）
    const w = 0.5 + swell * 1 + pulse;
    const at = (x, a, r) => [x, Math.sin(a) * r, 17 + Math.cos(a) * r];
    if (swell > 0.05) {
      chain([at(-2, 0.75, 8.6), at(3, 0.4, 8.6), at(8, 0.45, 8.1), at(12, 0.8, 7.4), at(17, 0.6, 6.4)], w, w, vein);
      chain([at(8, 0.45, 8.1), at(12, 0.1, 7.6), at(17, 0.05, 6.6)], w * 0.8, w * 0.8, vein);
    }
    // 駆血帯
    const g = (1 - tight) * 2.4, lift = t >= 36 ? (t < 40 ? t - 35 : t < 46 ? 4 : 48 - t) : 0;
    const r = 10 - tight * 1.6 + g, bz = 17 + lift * 0.6;
    cylX(-11.5, -3.5, 0, bz, r, band, (x, y, z) => z - bz < 1.2 || z - bz > 6.8 ? bandS : band);
    const top = bz + r;
    const sw = Math.sin(tt * Math.PI / 6) * 2;
    rod([-7.5, 2, top], [-4 + sw, 10 + lift, top + 3 + lift * 0.6], 2.3, 1.8, bandL);
    rod([-7.5, -2, top], [-13 - sw, -9 - lift * 0.5, top + 2 + lift], 2.3, 1.8, band);
    if (t >= 36 && t < 46) {
      box(-7.5, -3 - lift, top + 1 + lift, 3.6, 2.4, 2, metal);
      box(-7.5, 3 + lift, top + 1 + lift, 3.6, 2.4, 2, metalL);
    } else {
      box(-7.5, 0, top + 0.8, 4, 5, 2, metalL);
      box(-7.5, 0, top + 3, 2, 2, 0.8, red);
    }
    const q = proj(-7.5, 0, top + 4);
    if (t >= 36 && t < 41) {
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + 0.3, rr = 8 + (t - 36) * 1.8;
        spark(q[0] + Math.cos(a) * rr * 1.1, q[1] + Math.sin(a) * rr * 0.7, 1, WHITE, C("#ffd83a"));
      }
    }
    if (swell > 0.8) {
      if (tt % 12 < 8) spark(54, 22, 2, C("#ffe4c0"), C("#e8505c"));
      if (tt % 12 > 3) spark(66, 31, 2, C("#ffe4c0"), C("#e8505c"));
    }
  }

  // 動かない部分は最初に一度だけ描いて使い回す
  let bg = null;
  function render(t) {
    if (!bg) {
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      prims = []; over = []; M = null; T = [0, 0, 0]; base = 0;
      still();
      raster();
      bg = [col.slice(), lin.slice(), dep.slice(), oid.slice()];
    }
    col.set(bg[0]); lin.set(bg[1]); dep.set(bg[2]); oid.set(bg[3]);
    prims = []; over = []; M = null; T = [0, 0, 0]; base = 1000;
    build(t);
    raster();
    // 輪郭と、部品どうしの境目の線
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 6, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const f of over) f();
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tourniquet_band_iso;
},
function(){
const branding_iron_iso = (() => {
  // 焼き印の鉄こて　12fps・60コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 60, OX = 40, OY = 52, K = 0.85;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);

  function hex(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = hex(h), dk = [36, 20, 52], lt = [255, 246, 218];
    return [mix(b, dk, d), mix(b, dk, d * 0.5), b, mix(b, lt, 0.3), mix(b, lt, 0.62)].map(pack);
  }
  function C(h) { return pack(hex(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }

  let prims = [], over = [], M = null, T = [0, 0, 0], stack = [], gid = 0, base = 0;
  function apply(m, t, x, y, z) {
    if (!m) return [x + t[0], y + t[1], z + t[2]];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  // 以降の部品を pivot 中心に R で回し、move だけずらす（end() で戻す）
  function xf(R, pivot = [0, 0, 0], move = [0, 0, 0]) {
    stack.push([M, T]);
    const m = R || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot, q = apply(m, [0, 0, 0], p[0], p[1], p[2]);
    const t = [p[0] - q[0] + move[0], p[1] - q[1] + move[1], p[2] - q[2] + move[2]];
    const nt = apply(M, T, t[0], t[1], t[2]);
    if (M) {
      const o = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(M[r * 3] * m[c] + M[r * 3 + 1] * m[3 + c] + M[r * 3 + 2] * m[6 + c]);
      M = o;
    } else M = m;
    T = nt;
  }
  function end() { [M, T] = stack.pop(); }
  function group(fn) { const old = gid; gid = gid || base + prims.length + 1; fn(); gid = old; }
  function add(o) {
    o.M = M || (T[0] || T[1] || T[2] ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : null);
    o.T = T;
    o.bc = apply(M, T, o.c[0], o.c[1], o.c[2]);
    o.id = gid || base + prims.length + 1;
    prims.push(o);
  }
  function box(cx, cy, cz, hx, hy, hz, mat, pat) {
    const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
    add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
  }
  function center(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const hullCache = new Map();
  function hull(pts, mat, pat) { // 頂点の集まりから作る凸多面体
    const key = pts.join(";");
    let pl = hullCache.get(key);
    if (!pl) {
      pl = [];
      const n = pts.length, seen = new Set();
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
        const a = pts[i], b = pts[j], c = pts[k];
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        let nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0];
        const l = Math.hypot(nx, ny, nz);
        if (l < 1e-6) continue;
        nx /= l; ny /= l; nz /= l;
        let d = nx * a[0] + ny * a[1] + nz * a[2], up = false, dn = false;
        for (const p of pts) {
          const s = nx * p[0] + ny * p[1] + nz * p[2] - d;
          if (s > 1e-4) up = true; else if (s < -1e-4) dn = true;
        }
        if (up && dn) continue;
        if (up) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
        const id = [nx, ny, nz, d].map(q => Math.round(q * 1000)).join();
        if (!seen.has(id)) { seen.add(id); pl.push(nx, ny, nz, d); }
      }
      if (hullCache.size < 600) hullCache.set(key, pl);
    }
    const [c, r] = center(pts);
    add({ k: 0, pl, c, r, mat, pat });
  }
  function vpr(z0, z1, pts, mat, pat) { hull(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat); }
  function ypr(y0, y1, pts, mat, pat) { hull(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
    add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function cylX(x0, x1, cy, cz, r, mat, pat, r1) { // x方向に寝かせた円柱（pat内の lz は軸方向）
    xf(Ry(Math.PI / 2), [x0, cy, cz]); cyl(x0, cy, cz, cz + x1 - x0, r, r1 === undefined ? r : r1, mat, pat); end();
  }
  function cylY(cx, y0, y1, cz, r, mat, pat) { // y方向に寝かせた円柱
    xf(Rx(-Math.PI / 2), [cx, y0, cz]); cyl(cx, y0, cz, cz + y1 - y0, r, r, mat, pat); end();
  }
  function tube(cx, cy, z0, z1, ri, ro, mat, pat) { // 穴あきの輪（ri内径・ro外径）
    add({ k: 3, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, ro, 0, ri], r: Math.hypot(ro, (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function rod(a, b, r0, r1, mat, pat, step) { // 2点を結ぶ丸い棒
    const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(1, Math.ceil(d / (step || Math.max(0.7, Math.min(r0, r1) * 0.55))));
    group(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    });
  }
  function chain(pts, r0, r1, mat, pat) {
    group(() => {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
    });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) < 1e-9) { if (ux * ux + uy * uy > w0 * w0) return false; }
      else { if (D < 0) return false; const sq = Math.sqrt(D); lo = (-B - sq) / A; hi = (-B + sq) / A; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      const a0 = Math.max(lo, za);
      let cap = zb < hi;
      s = cap ? zb : hi;
      if (s < a0) return false;
      let inner = false;
      if (p.k === 3) {
        const Ai = dx * dx + dy * dy, Bi = ux * dx + uy * dy, Di = Bi * Bi - Ai * (ux * ux + uy * uy - q[6] * q[6]);
        if (Di > 0 && Ai > 1e-9) {
          const sq = Math.sqrt(Di), ia = (-Bi - sq) / Ai, ib = (-Bi + sq) / Ai;
          if (s > ia && s < ib) { s = ia; inner = true; if (s < a0) return false; }
        }
      }
      if (inner) {
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0;
      } else if (cap) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }
  function raster() {
    for (const p of prims) {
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
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9763)];
          lin[i] = r[0];
        }
      }
    }
  }

  // ここから輪郭の後に重ねる光・線・煙
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
  }
  function proj(x, y, z) {
    const w = apply(M, T, x, y, z);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function dot(x, y, c) { over.push(() => put(x, y, c)); }
  function line(x0, y0, x1, y1, c) {
    over.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    });
  }
  function visible(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false;
    return !col[y * size + x] || dep[y * size + x] <= d;
  }
  // 立体の前後関係を守る線と点（座標は立体と同じ3D）
  function line3(a, b, c, bias = 2.5) {
    const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]);
    over.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n, x = p[0] + (q[0] - p[0]) * k, y = p[1] + (q[1] - p[1]) * k;
        if (visible(x, y, p[2] + (q[2] - p[2]) * k + bias)) put(x, y, c);
      }
    });
  }
  function dot3(x, y, z, c, bias = 2.5) { line3([x, y, z], [x, y, z], c, bias); }
  function spark(x, y, r, c1 = WHITE, c2 = c1) {
    over.push(() => {
      const cx = Math.round(x), cy = Math.round(y);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        put(cx + k, cy, c); put(cx, cy + k, c);
      }
    });
  }
  function puff(x, y, r, fill, edge) {
    over.push(() => {
      const cx = Math.round(x), cy = Math.round(y), R = Math.ceil(r);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.hypot(i, j);
        if (d <= r + 0.3) put(cx + i, cy + j, d > r - 0.8 ? edge : fill);
      }
    });
  }

  const woodT = ramp("#e8b060", 0.45), woodS = ramp("#c8873c"), grain = ramp("#c8873c", 0.4), scorch = ramp("#6a3b22"), scorchD = flat("#3c2420");
  const pot = ramp("#5c607c"), potR = ramp("#9298b4"), ash = ramp("#3c2420"), iron = ramp("#5c607c"), grip = ramp("#c8873c");
  const hot = [flat("#c42818"), flat("#ff7018"), flat("#ffc428"), flat("#fff2a0")];
  const BX = 9, BY = -9, CX = -9, CY = 10;
  const starR = (x, y, r) => { const a = Math.atan2(y, x) - Math.PI / 4, k = Math.abs((((a / (Math.PI * 0.4)) % 1) + 1) % 1 - 0.5) * 2; return r * (0.48 + 0.52 * k); };
  function still() {
    cyl(CX, CY, 0, 9, 10, 13, pot);
    tube(CX, CY, 9, 11, 10.5, 13.4, potR);
  }
  function build(tt) {
    const t = (tt + 26) % 60;
    const ease = u => u * u * (3 - 2 * u);
    let k, z, heat;
    if (t < 16) { k = 0; z = 11; heat = Math.min(1, t / 12); }
    else if (t < 26) { const u = ease((t - 16) / 10); k = u; z = 11 - 4 * u + 14 * Math.sin(u * Math.PI); heat = 1; }
    else if (t < 38) { k = 1; z = t < 28 ? 7.6 : 6.6; heat = 1 - (t - 26) / 30; }
    else if (t < 46) { k = 1; z = 6.6 + (t - 37) * 1.9; heat = 0.55; }
    else { const u = ease((t - 46) / 14); k = 1 - u; z = 22 - 11 * u + 6 * Math.sin(u * Math.PI); heat = 0.5 - 0.5 * u; }
    const hx = CX + (BX - CX) * k, hy = CY + (BY - CY) * k;
    const mark = t >= 29 || t < 14;
    box(BX, BY, 2.5, 12, 14, 3, woodS, (x, y, lz, nx, ny, nz) => {
      if (nz < 0.5) return Math.abs(lz - 2.5) < 0.6 ? scorch : woodS;
      const r = Math.hypot(x - BX, y - BY), a = starR(x - BX, y - BY, 9.5);
      if (mark && r < a) return r < a - 2.2 ? scorchD : scorch;
      return Math.sin(x * 0.9 + Math.sin(y * 0.35) * 1.6) > 0.82 ? grain : woodT;
    });
    cyl(CX, CY, 9, 9.6, 10.6, 10.6, ash);
    [[-5, -2], [0, -6], [4, -2], [-4, 5], [3, 5], [0, 1], [7, 2], [-7, 1]].forEach(([x, y], i) => {
      const c = (i + Math.floor(tt / 4)) % 3;
      ell(CX + x, CY + y, 10, 3.4, 3.4, 2.4, ash, (lx, ly, lz) => (lz > 10.8 && (Math.round(lx + ly) & 1) === 0) || lz > 11.7 ? hot[c] : ash);
    });
    if (t < 16 || t >= 56) {
      for (let j = 0; j < 5; j++) {
        const p = ((tt + j * 6) % 15) / 15, a = j * 1.26;
        const x = CX + Math.cos(a) * 9 + Math.sin(p * 5 + j) * 1.5, y = CY + Math.sin(a) * 9;
        ell(x, y, 12 + p * 7, 2 * (1 - p) + 0.7, 2 * (1 - p) + 0.7, 4 * (1 - p) + 0.8, hot[p < 0.4 ? 2 : 1]);
      }
    }
    const cs = heat > 0.75 ? [hot[1], hot[2], hot[3]] : heat > 0.4 ? [hot[0], hot[1], hot[2]] : heat > 0.15 ? [ash, hot[0], hot[1]] : [iron, iron, potR];
    cyl(hx, hy, z, z + 3.2, 9, 9, cs[0], (x, y, lz, nx, ny, nz) => {
      const r = Math.hypot(x - hx, y - hy), a = starR(x - hx, y - hy, 9.5);
      if (r > a) return null;
      return nz < 0.5 ? cs[0] : r > a - 2 ? cs[0] : r > 2.8 ? cs[1] : cs[2];
    });
    // 柄は奥の上へ伸びる
    const e = [hx - 1, hy - 12, z + 25];
    rod([hx, hy, z + 3], e, 1.5, 1.5, iron);
    rod([e[0], e[1] + 1, e[2] - 2], [e[0] - 0.6, e[1] - 5, e[2] + 8], 3.1, 3.1, grip);
    ell(e[0] - 0.7, e[1] - 5.6, e[2] + 9, 2.4, 2.4, 2.4, potR);
    if (t >= 28 && t < 56) {
      const q = proj(BX, BY, 6);
      for (let j = 0; j < 8; j++) {
        const p = (t - 28 - j * 2.2) / 15;
        if (p < 0 || p > 1) continue;
        const side = j % 2 ? 1 : -1;
        puff(q[0] + side * (7 + p * 4) + Math.sin(p * 6 + j) * 2, q[1] - p * 28, 1.5 + Math.sin(p * Math.PI) * 3, C(p < 0.5 ? "#ffffff" : "#dcdae6"), C("#b4b0c4"));
      }
    }
    if (t >= 27 && t < 31) {
      const q = proj(BX, BY, 7);
      for (const d of [-1, 1]) spark(q[0] + d * (13 + t - 27), q[1] + 2 - (t - 27), 1, C("#fff2a0"), C("#ff7018"));
    }
  }

  // 動かない部分は最初に一度だけ描いて使い回す
  let bg = null;
  function render(t) {
    if (!bg) {
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      prims = []; over = []; M = null; T = [0, 0, 0]; base = 0;
      still();
      raster();
      bg = [col.slice(), lin.slice(), dep.slice(), oid.slice()];
    }
    col.set(bg[0]); lin.set(bg[1]); dep.set(bg[2]); oid.set(bg[3]);
    prims = []; over = []; M = null; T = [0, 0, 0]; base = 1000;
    build(t);
    raster();
    // 輪郭と、部品どうしの境目の線
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 6, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const f of over) f();
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return branding_iron_iso;
},
function(){
const lever_balance_iso = (() => {
  // てこのつり合い実験器　12fps・60コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 60, OX = 40, OY = 55, K = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);

  function hex(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = hex(h), dk = [36, 20, 52], lt = [255, 246, 218];
    return [mix(b, dk, d), mix(b, dk, d * 0.5), b, mix(b, lt, 0.3), mix(b, lt, 0.62)].map(pack);
  }
  function C(h) { return pack(hex(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }

  let prims = [], over = [], M = null, T = [0, 0, 0], stack = [], gid = 0, base = 0;
  function apply(m, t, x, y, z) {
    if (!m) return [x + t[0], y + t[1], z + t[2]];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  // 以降の部品を pivot 中心に R で回し、move だけずらす（end() で戻す）
  function xf(R, pivot = [0, 0, 0], move = [0, 0, 0]) {
    stack.push([M, T]);
    const m = R || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot, q = apply(m, [0, 0, 0], p[0], p[1], p[2]);
    const t = [p[0] - q[0] + move[0], p[1] - q[1] + move[1], p[2] - q[2] + move[2]];
    const nt = apply(M, T, t[0], t[1], t[2]);
    if (M) {
      const o = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(M[r * 3] * m[c] + M[r * 3 + 1] * m[3 + c] + M[r * 3 + 2] * m[6 + c]);
      M = o;
    } else M = m;
    T = nt;
  }
  function end() { [M, T] = stack.pop(); }
  function group(fn) { const old = gid; gid = gid || base + prims.length + 1; fn(); gid = old; }
  function add(o) {
    o.M = M || (T[0] || T[1] || T[2] ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : null);
    o.T = T;
    o.bc = apply(M, T, o.c[0], o.c[1], o.c[2]);
    o.id = gid || base + prims.length + 1;
    prims.push(o);
  }
  function box(cx, cy, cz, hx, hy, hz, mat, pat) {
    const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
    add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
  }
  function center(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const hullCache = new Map();
  function hull(pts, mat, pat) { // 頂点の集まりから作る凸多面体
    const key = pts.join(";");
    let pl = hullCache.get(key);
    if (!pl) {
      pl = [];
      const n = pts.length, seen = new Set();
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
        const a = pts[i], b = pts[j], c = pts[k];
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        let nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0];
        const l = Math.hypot(nx, ny, nz);
        if (l < 1e-6) continue;
        nx /= l; ny /= l; nz /= l;
        let d = nx * a[0] + ny * a[1] + nz * a[2], up = false, dn = false;
        for (const p of pts) {
          const s = nx * p[0] + ny * p[1] + nz * p[2] - d;
          if (s > 1e-4) up = true; else if (s < -1e-4) dn = true;
        }
        if (up && dn) continue;
        if (up) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
        const id = [nx, ny, nz, d].map(q => Math.round(q * 1000)).join();
        if (!seen.has(id)) { seen.add(id); pl.push(nx, ny, nz, d); }
      }
      if (hullCache.size < 600) hullCache.set(key, pl);
    }
    const [c, r] = center(pts);
    add({ k: 0, pl, c, r, mat, pat });
  }
  function vpr(z0, z1, pts, mat, pat) { hull(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat); }
  function ypr(y0, y1, pts, mat, pat) { hull(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
    add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function cylX(x0, x1, cy, cz, r, mat, pat, r1) { // x方向に寝かせた円柱（pat内の lz は軸方向）
    xf(Ry(Math.PI / 2), [x0, cy, cz]); cyl(x0, cy, cz, cz + x1 - x0, r, r1 === undefined ? r : r1, mat, pat); end();
  }
  function cylY(cx, y0, y1, cz, r, mat, pat) { // y方向に寝かせた円柱
    xf(Rx(-Math.PI / 2), [cx, y0, cz]); cyl(cx, y0, cz, cz + y1 - y0, r, r, mat, pat); end();
  }
  function tube(cx, cy, z0, z1, ri, ro, mat, pat) { // 穴あきの輪（ri内径・ro外径）
    add({ k: 3, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, ro, 0, ri], r: Math.hypot(ro, (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function rod(a, b, r0, r1, mat, pat, step) { // 2点を結ぶ丸い棒
    const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(1, Math.ceil(d / (step || Math.max(0.7, Math.min(r0, r1) * 0.55))));
    group(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    });
  }
  function chain(pts, r0, r1, mat, pat) {
    group(() => {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
    });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) < 1e-9) { if (ux * ux + uy * uy > w0 * w0) return false; }
      else { if (D < 0) return false; const sq = Math.sqrt(D); lo = (-B - sq) / A; hi = (-B + sq) / A; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      const a0 = Math.max(lo, za);
      let cap = zb < hi;
      s = cap ? zb : hi;
      if (s < a0) return false;
      let inner = false;
      if (p.k === 3) {
        const Ai = dx * dx + dy * dy, Bi = ux * dx + uy * dy, Di = Bi * Bi - Ai * (ux * ux + uy * uy - q[6] * q[6]);
        if (Di > 0 && Ai > 1e-9) {
          const sq = Math.sqrt(Di), ia = (-Bi - sq) / Ai, ib = (-Bi + sq) / Ai;
          if (s > ia && s < ib) { s = ia; inner = true; if (s < a0) return false; }
        }
      }
      if (inner) {
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0;
      } else if (cap) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }
  function raster() {
    for (const p of prims) {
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
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9763)];
          lin[i] = r[0];
        }
      }
    }
  }

  // ここから輪郭の後に重ねる光・線・煙
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
  }
  function proj(x, y, z) {
    const w = apply(M, T, x, y, z);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function dot(x, y, c) { over.push(() => put(x, y, c)); }
  function line(x0, y0, x1, y1, c) {
    over.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    });
  }
  function visible(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false;
    return !col[y * size + x] || dep[y * size + x] <= d;
  }
  // 立体の前後関係を守る線と点（座標は立体と同じ3D）
  function line3(a, b, c, bias = 2.5) {
    const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]);
    over.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n, x = p[0] + (q[0] - p[0]) * k, y = p[1] + (q[1] - p[1]) * k;
        if (visible(x, y, p[2] + (q[2] - p[2]) * k + bias)) put(x, y, c);
      }
    });
  }
  function dot3(x, y, z, c, bias = 2.5) { line3([x, y, z], [x, y, z], c, bias); }
  function spark(x, y, r, c1 = WHITE, c2 = c1) {
    over.push(() => {
      const cx = Math.round(x), cy = Math.round(y);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        put(cx + k, cy, c); put(cx, cy + k, c);
      }
    });
  }
  function puff(x, y, r, fill, edge) {
    over.push(() => {
      const cx = Math.round(x), cy = Math.round(y), R = Math.ceil(r);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.hypot(i, j);
        if (d <= r + 0.3) put(cx + i, cy + j, d > r - 0.8 ? edge : fill);
      }
    });
  }

  const woodH = ramp("#e8b060"), woodM = ramp("#c8873c"), woodD = ramp("#9a5c2c"), tickC = ramp("#6a3c22"), steel = ramp("#a4aac4"), pin = flat("#3c3c58");
  const blue = ramp("#4c90e4"), blueD = ramp("#2f62b8"), red = ramp("#e2464c"), redL = ramp("#ff8a7a"), goldC = ramp("#ffc83a"), green = flat("#34c85a");
  function still() {
    box(0, 0, 2.5, 13, 11, 3, woodM);
    hull([[-5, -5, 5], [5, -5, 5], [-5, 5, 5], [5, 5, 5], [-1.8, -3, 36], [1.8, -3, 36], [-1.8, -5, 36], [1.8, -5, 36]], woodM);
  }
  function build(tt) {
    const t = (tt + 6) % 60;
    const ease = u => u * u * (3 - 2 * u);
    const d = t < 14 ? 12 : t < 30 ? 12 + 12 * ease((t - 14) / 16) : t < 48 ? 24 : 24 - 12 * ease((t - 48) / 12);
    let ang = -(24 - d) / 12 * 0.17;
    if (t >= 30 && t < 40) ang += 0.05 * Math.sin((t - 30) * 1.4) * (40 - t) / 10;
    const level = t >= 36 && t < 48;
    const PZ = 37;
    const at = u => [u * Math.cos(ang), 0, PZ - u * Math.sin(ang)];
    const weight = (u, count, c1, c2) => {
      const p = at(u), sw = t >= 30 && t < 42 && u > 0 ? Math.sin(t - 30) * 1.2 : 0;
      line3([p[0], 0.5, p[2] - 2], [p[0] + sw, 0.5, p[2] - 13], C("#dce0f0"), 5);
      for (let i = 0; i < count; i++) {
        const z = p[2] - 19 - i * 8;
        cyl(p[0] + sw, 0, z, z + 6.5, 6.2, 6.2, c1, (x, y, lz, nx, ny, nz) => nz > 0.5 ? (Math.hypot(x - p[0] - sw, y) < 1.6 ? pin : c2) : c1);
      }
    };
    weight(-12, 2, blueD, blue);
    weight(d, 1, red, redL);
    xf(Ry(ang), [0, 0, PZ]);
    box(0, 0, PZ, 27, 3, 2.6, woodM, (x, y, z, nx, ny, nz) => {
      const u = Math.abs(((x + 33) % 6) - 3);
      if (nz > 0.5) return u < 0.7 ? woodD : woodH;
      if (ny > 0.5 && u < 0.7 && (z > PZ - 0.5 || Math.round(x / 6) % 2 === 0)) return tickC;
      return woodM;
    });
    end();
    cylY(0, -2, 5, PZ, 4.4, steel, (x, y, lz, nx, ny, nz) => Math.abs(nz) > 0.5 && Math.hypot(x, y + 2) < 1.4 ? pin : steel);
    // 指針
    const tip = a => [Math.sin(a) * 15, 5.5, PZ + Math.cos(a) * 15];
    rod([Math.sin(ang * 1.8) * 4, 5.5, PZ + Math.cos(ang * 1.8) * 4], tip(ang * 1.8), 1.6, 0.8, level ? green : red);
    ell(0, 4, PZ + 20, 2.6, 2.6, 2.6, level ? green : goldC);
    if (level) {
      if (t % 6 < 4) spark(24, 12, 2, C("#b0ffb8"), C("#34c85a"));
      if (t % 6 > 1) spark(55, 9, 2, C("#b0ffb8"), C("#34c85a"));
    }
  }

  // 動かない部分は最初に一度だけ描いて使い回す
  let bg = null;
  function render(t) {
    if (!bg) {
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      prims = []; over = []; M = null; T = [0, 0, 0]; base = 0;
      still();
      raster();
      bg = [col.slice(), lin.slice(), dep.slice(), oid.slice()];
    }
    col.set(bg[0]); lin.set(bg[1]); dep.set(bg[2]); oid.set(bg[3]);
    prims = []; over = []; M = null; T = [0, 0, 0]; base = 1000;
    build(t);
    raster();
    // 輪郭と、部品どうしの境目の線
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 6, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const f of over) f();
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return lever_balance_iso;
},
function(){
const gakti_coat_iso = (() => {
  // サーミの青い民族衣装　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 66, K = 0.93;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);

  function hex(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = hex(h), dk = [36, 20, 52], lt = [255, 246, 218];
    return [mix(b, dk, d), mix(b, dk, d * 0.5), b, mix(b, lt, 0.3), mix(b, lt, 0.62)].map(pack);
  }
  function C(h) { return pack(hex(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }

  let prims = [], over = [], M = null, T = [0, 0, 0], stack = [], gid = 0, base = 0;
  function apply(m, t, x, y, z) {
    if (!m) return [x + t[0], y + t[1], z + t[2]];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  // 以降の部品を pivot 中心に R で回し、move だけずらす（end() で戻す）
  function xf(R, pivot = [0, 0, 0], move = [0, 0, 0]) {
    stack.push([M, T]);
    const m = R || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot, q = apply(m, [0, 0, 0], p[0], p[1], p[2]);
    const t = [p[0] - q[0] + move[0], p[1] - q[1] + move[1], p[2] - q[2] + move[2]];
    const nt = apply(M, T, t[0], t[1], t[2]);
    if (M) {
      const o = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(M[r * 3] * m[c] + M[r * 3 + 1] * m[3 + c] + M[r * 3 + 2] * m[6 + c]);
      M = o;
    } else M = m;
    T = nt;
  }
  function end() { [M, T] = stack.pop(); }
  function group(fn) { const old = gid; gid = gid || base + prims.length + 1; fn(); gid = old; }
  function add(o) {
    o.M = M || (T[0] || T[1] || T[2] ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : null);
    o.T = T;
    o.bc = apply(M, T, o.c[0], o.c[1], o.c[2]);
    o.id = gid || base + prims.length + 1;
    prims.push(o);
  }
  function box(cx, cy, cz, hx, hy, hz, mat, pat) {
    const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
    add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
  }
  function center(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const hullCache = new Map();
  function hull(pts, mat, pat) { // 頂点の集まりから作る凸多面体
    const key = pts.join(";");
    let pl = hullCache.get(key);
    if (!pl) {
      pl = [];
      const n = pts.length, seen = new Set();
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
        const a = pts[i], b = pts[j], c = pts[k];
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        let nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0];
        const l = Math.hypot(nx, ny, nz);
        if (l < 1e-6) continue;
        nx /= l; ny /= l; nz /= l;
        let d = nx * a[0] + ny * a[1] + nz * a[2], up = false, dn = false;
        for (const p of pts) {
          const s = nx * p[0] + ny * p[1] + nz * p[2] - d;
          if (s > 1e-4) up = true; else if (s < -1e-4) dn = true;
        }
        if (up && dn) continue;
        if (up) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
        const id = [nx, ny, nz, d].map(q => Math.round(q * 1000)).join();
        if (!seen.has(id)) { seen.add(id); pl.push(nx, ny, nz, d); }
      }
      if (hullCache.size < 600) hullCache.set(key, pl);
    }
    const [c, r] = center(pts);
    add({ k: 0, pl, c, r, mat, pat });
  }
  function vpr(z0, z1, pts, mat, pat) { hull(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat); }
  function ypr(y0, y1, pts, mat, pat) { hull(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
    add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function cylX(x0, x1, cy, cz, r, mat, pat, r1) { // x方向に寝かせた円柱（pat内の lz は軸方向）
    xf(Ry(Math.PI / 2), [x0, cy, cz]); cyl(x0, cy, cz, cz + x1 - x0, r, r1 === undefined ? r : r1, mat, pat); end();
  }
  function cylY(cx, y0, y1, cz, r, mat, pat) { // y方向に寝かせた円柱
    xf(Rx(-Math.PI / 2), [cx, y0, cz]); cyl(cx, y0, cz, cz + y1 - y0, r, r, mat, pat); end();
  }
  function tube(cx, cy, z0, z1, ri, ro, mat, pat) { // 穴あきの輪（ri内径・ro外径）
    add({ k: 3, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, ro, 0, ri], r: Math.hypot(ro, (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function rod(a, b, r0, r1, mat, pat, step) { // 2点を結ぶ丸い棒
    const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(1, Math.ceil(d / (step || Math.max(0.7, Math.min(r0, r1) * 0.55))));
    group(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    });
  }
  function chain(pts, r0, r1, mat, pat) {
    group(() => {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
    });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) < 1e-9) { if (ux * ux + uy * uy > w0 * w0) return false; }
      else { if (D < 0) return false; const sq = Math.sqrt(D); lo = (-B - sq) / A; hi = (-B + sq) / A; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      const a0 = Math.max(lo, za);
      let cap = zb < hi;
      s = cap ? zb : hi;
      if (s < a0) return false;
      let inner = false;
      if (p.k === 3) {
        const Ai = dx * dx + dy * dy, Bi = ux * dx + uy * dy, Di = Bi * Bi - Ai * (ux * ux + uy * uy - q[6] * q[6]);
        if (Di > 0 && Ai > 1e-9) {
          const sq = Math.sqrt(Di), ia = (-Bi - sq) / Ai, ib = (-Bi + sq) / Ai;
          if (s > ia && s < ib) { s = ia; inner = true; if (s < a0) return false; }
        }
      }
      if (inner) {
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0;
      } else if (cap) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }
  function raster() {
    for (const p of prims) {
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
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9763)];
          lin[i] = r[0];
        }
      }
    }
  }

  // ここから輪郭の後に重ねる光・線・煙
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
  }
  function proj(x, y, z) {
    const w = apply(M, T, x, y, z);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function dot(x, y, c) { over.push(() => put(x, y, c)); }
  function line(x0, y0, x1, y1, c) {
    over.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    });
  }
  function visible(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false;
    return !col[y * size + x] || dep[y * size + x] <= d;
  }
  // 立体の前後関係を守る線と点（座標は立体と同じ3D）
  function line3(a, b, c, bias = 2.5) {
    const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]);
    over.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n, x = p[0] + (q[0] - p[0]) * k, y = p[1] + (q[1] - p[1]) * k;
        if (visible(x, y, p[2] + (q[2] - p[2]) * k + bias)) put(x, y, c);
      }
    });
  }
  function dot3(x, y, z, c, bias = 2.5) { line3([x, y, z], [x, y, z], c, bias); }
  function spark(x, y, r, c1 = WHITE, c2 = c1) {
    over.push(() => {
      const cx = Math.round(x), cy = Math.round(y);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        put(cx + k, cy, c); put(cx, cy + k, c);
      }
    });
  }
  function puff(x, y, r, fill, edge) {
    over.push(() => {
      const cx = Math.round(x), cy = Math.round(y), R = Math.ceil(r);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.hypot(i, j);
        if (d <= r + 0.3) put(cx + i, cy + j, d > r - 0.8 ? edge : fill);
      }
    });
  }

  const blue = ramp("#2a52c4"), blueD = ramp("#1b3692"), blueL = ramp("#4a7ae6"), red = ramp("#e63a3a"), redD = ramp("#a81c2c"), yel = ramp("#ffd83c", 0.45), grn = ramp("#1e8c4c");
  const skin = ramp("#ffd9b4", 0.38), wood = ramp("#b98248"), woodD = ramp("#8a5a32");
  const oct = (hx, hy, z) => [[-hx + 4, -hy, z], [hx - 4, -hy, z], [hx, -hy + 4, z], [hx, hy - 4, z], [hx - 4, hy, z], [-hx + 4, hy, z], [-hx, hy - 4, z], [-hx, -hy + 4, z]];
  function still() {
    box(0, 0, 1.5, 11, 9, 1.8, wood);
    cyl(0, 0, 3, 8, 2.6, 2.6, woodD);
  }
  function build(t) {
    const ph = t * Math.PI * 2 / 48, sw = Math.round(1.4 * Math.sin(ph * 2));
    // 裾
    hull(oct(16, 12, 6).concat(oct(10.5, 8, 24)), blue, (x, y, z) => {
      const v = z - 6 - Math.sin(x * 0.4 + y * 0.3 + ph) * 0.8;
      if (v < 2) return yel;
      if (v < 4.5) return (Math.round(x - y) & 3) < 2 ? red : redD;
      if (v > 6 && v < 8) return yel;
      if (v >= 8 && v < 10) return red;
      const fold = Math.sin((x - y) * 0.75 + Math.sin(ph) * 0.6);
      return fold > 0.7 ? blueL : fold < -0.75 ? blueD : blue;
    });
    hull(oct(10.5, 8, 24).concat(oct(11.5, 7, 40)), blue);
    // 帯
    hull(oct(11.2, 8.6, 23).concat(oct(11.2, 8.4, 27.5)), red, (x, y, z) => z > 26.3 || z < 24 ? yel : (Math.round(x - y + z) % 5 + 5) % 5 < 2 ? grn : red);
    // そで
    for (const s of [-1, 1]) {
      const a = [s * 9, 0, 37], b = [s * 19, 2, 24];
      const mixp = k => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
      rod(a, b, 4.6, 3.6, s < 0 ? blueL : blue);
      rod(mixp(0.82), mixp(0.92), 4.4, 4.4, red);
      rod(mixp(0.98), mixp(1.08), 3.9, 3.9, yel);
      const h = mixp(1.3);
      ell(h[0], h[1], h[2], 2.6, 2.6, 2.8, skin);
    }
    // 襟と胸当て
    line3([-6, 7.5, 40], [0, 8.5, 31], C("#e63a3a"), 8);
    line3([6, 7.5, 40], [0, 8.5, 31], C("#e63a3a"), 8);
    line3([-5, 7.5, 40], [0, 8.5, 32.5], C("#ffd83c"), 8);
    line3([5, 7.5, 40], [0, 8.5, 32.5], C("#ffd83c"), 8);
    cyl(0, 0, 40, 45, 4, 3.6, skin);
    // 帽子
    cyl(0, 0, 44.5, 50, 8.4, 8.4, red, (x, y, z, nx, ny, nz) => nz > 0.5 ? blueD : z > 48.8 || z < 45.8 ? yel : red);
    cyl(0, 0, 50, 55, 7.6, 3, blue);
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const tip = [dx * 14, dy * 14, 55 + sw * (dx + dy)];
      hull([[dx * 3 - dy * 3, dy * 3 + dx * 3, 50], [dx * 3 + dy * 3, dy * 3 - dx * 3, 50], [dx * 3, dy * 3, 54], tip], dx + dy > 0 ? blue : blueL);
      ell(tip[0], tip[1], tip[2], 2.2, 2.2, 2.2, red);
    }
    ell(0, 0, 56.5, 2.6, 2.6, 2.4, redD, (x, y, z) => z > 57.5 ? yel : red);
    for (let k = -1; k <= 1; k++) rod([5 + k, 7, 48], [7 + k * 2.4 + sw, 10, 39], 0.8, 0.9, k ? red : yel);
    ell(5, 7.6, 48.5, 2, 2, 2, yel);
    // 銀の丸飾り
    const lit = Math.floor(t / 6) % 8;
    [[-9, 9, 37], [-5.5, 10, 32], [0, 10.5, 29.5], [5.5, 10, 32], [9, 9, 37]].forEach(([x, y, z], i) => {
      const q = proj(x, y, z), k = i % 2 ? sw : -sw;
      puff(q[0], q[1], 1.5, C("#dfe4f4"), C("#62688a"));
      dot(q[0], q[1], WHITE);
      dot(q[0] + k * 0.7, q[1] + 3, C("#dfe4f4"));
      if (lit === i) spark(q[0], q[1], 3, WHITE, C("#dfe4f4"));
    });
    if (lit > 4) spark([14, 66, 62][lit - 5], [23, 20, 66][lit - 5], 2, WHITE, C("#ffd83c"));
  }

  // 動かない部分は最初に一度だけ描いて使い回す
  let bg = null;
  function render(t) {
    if (!bg) {
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      prims = []; over = []; M = null; T = [0, 0, 0]; base = 0;
      still();
      raster();
      bg = [col.slice(), lin.slice(), dep.slice(), oid.slice()];
    }
    col.set(bg[0]); lin.set(bg[1]); dep.set(bg[2]); oid.set(bg[3]);
    prims = []; over = []; M = null; T = [0, 0, 0]; base = 1000;
    build(t);
    raster();
    // 輪郭と、部品どうしの境目の線
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 6, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const f of over) f();
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return gakti_coat_iso;
},
function(){
const taste_buds_iso = (() => {
  // 舌の味蕾　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 54, K = 0.97;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);

  function hex(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = hex(h), dk = [36, 20, 52], lt = [255, 246, 218];
    return [mix(b, dk, d), mix(b, dk, d * 0.5), b, mix(b, lt, 0.3), mix(b, lt, 0.62)].map(pack);
  }
  function C(h) { return pack(hex(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }

  let prims = [], over = [], M = null, T = [0, 0, 0], stack = [], gid = 0, base = 0;
  function apply(m, t, x, y, z) {
    if (!m) return [x + t[0], y + t[1], z + t[2]];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  // 以降の部品を pivot 中心に R で回し、move だけずらす（end() で戻す）
  function xf(R, pivot = [0, 0, 0], move = [0, 0, 0]) {
    stack.push([M, T]);
    const m = R || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot, q = apply(m, [0, 0, 0], p[0], p[1], p[2]);
    const t = [p[0] - q[0] + move[0], p[1] - q[1] + move[1], p[2] - q[2] + move[2]];
    const nt = apply(M, T, t[0], t[1], t[2]);
    if (M) {
      const o = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(M[r * 3] * m[c] + M[r * 3 + 1] * m[3 + c] + M[r * 3 + 2] * m[6 + c]);
      M = o;
    } else M = m;
    T = nt;
  }
  function end() { [M, T] = stack.pop(); }
  function group(fn) { const old = gid; gid = gid || base + prims.length + 1; fn(); gid = old; }
  function add(o) {
    o.M = M || (T[0] || T[1] || T[2] ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : null);
    o.T = T;
    o.bc = apply(M, T, o.c[0], o.c[1], o.c[2]);
    o.id = gid || base + prims.length + 1;
    prims.push(o);
  }
  function box(cx, cy, cz, hx, hy, hz, mat, pat) {
    const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
    add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
  }
  function center(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const hullCache = new Map();
  function hull(pts, mat, pat) { // 頂点の集まりから作る凸多面体
    const key = pts.join(";");
    let pl = hullCache.get(key);
    if (!pl) {
      pl = [];
      const n = pts.length, seen = new Set();
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
        const a = pts[i], b = pts[j], c = pts[k];
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        let nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0];
        const l = Math.hypot(nx, ny, nz);
        if (l < 1e-6) continue;
        nx /= l; ny /= l; nz /= l;
        let d = nx * a[0] + ny * a[1] + nz * a[2], up = false, dn = false;
        for (const p of pts) {
          const s = nx * p[0] + ny * p[1] + nz * p[2] - d;
          if (s > 1e-4) up = true; else if (s < -1e-4) dn = true;
        }
        if (up && dn) continue;
        if (up) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
        const id = [nx, ny, nz, d].map(q => Math.round(q * 1000)).join();
        if (!seen.has(id)) { seen.add(id); pl.push(nx, ny, nz, d); }
      }
      if (hullCache.size < 600) hullCache.set(key, pl);
    }
    const [c, r] = center(pts);
    add({ k: 0, pl, c, r, mat, pat });
  }
  function vpr(z0, z1, pts, mat, pat) { hull(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat); }
  function ypr(y0, y1, pts, mat, pat) { hull(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
    add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function cylX(x0, x1, cy, cz, r, mat, pat, r1) { // x方向に寝かせた円柱（pat内の lz は軸方向）
    xf(Ry(Math.PI / 2), [x0, cy, cz]); cyl(x0, cy, cz, cz + x1 - x0, r, r1 === undefined ? r : r1, mat, pat); end();
  }
  function cylY(cx, y0, y1, cz, r, mat, pat) { // y方向に寝かせた円柱
    xf(Rx(-Math.PI / 2), [cx, y0, cz]); cyl(cx, y0, cz, cz + y1 - y0, r, r, mat, pat); end();
  }
  function tube(cx, cy, z0, z1, ri, ro, mat, pat) { // 穴あきの輪（ri内径・ro外径）
    add({ k: 3, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, ro, 0, ri], r: Math.hypot(ro, (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function rod(a, b, r0, r1, mat, pat, step) { // 2点を結ぶ丸い棒
    const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(1, Math.ceil(d / (step || Math.max(0.7, Math.min(r0, r1) * 0.55))));
    group(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    });
  }
  function chain(pts, r0, r1, mat, pat) {
    group(() => {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
    });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) < 1e-9) { if (ux * ux + uy * uy > w0 * w0) return false; }
      else { if (D < 0) return false; const sq = Math.sqrt(D); lo = (-B - sq) / A; hi = (-B + sq) / A; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      const a0 = Math.max(lo, za);
      let cap = zb < hi;
      s = cap ? zb : hi;
      if (s < a0) return false;
      let inner = false;
      if (p.k === 3) {
        const Ai = dx * dx + dy * dy, Bi = ux * dx + uy * dy, Di = Bi * Bi - Ai * (ux * ux + uy * uy - q[6] * q[6]);
        if (Di > 0 && Ai > 1e-9) {
          const sq = Math.sqrt(Di), ia = (-Bi - sq) / Ai, ib = (-Bi + sq) / Ai;
          if (s > ia && s < ib) { s = ia; inner = true; if (s < a0) return false; }
        }
      }
      if (inner) {
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0;
      } else if (cap) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }
  function raster() {
    for (const p of prims) {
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
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9763)];
          lin[i] = r[0];
        }
      }
    }
  }

  // ここから輪郭の後に重ねる光・線・煙
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
  }
  function proj(x, y, z) {
    const w = apply(M, T, x, y, z);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function dot(x, y, c) { over.push(() => put(x, y, c)); }
  function line(x0, y0, x1, y1, c) {
    over.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    });
  }
  function visible(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false;
    return !col[y * size + x] || dep[y * size + x] <= d;
  }
  // 立体の前後関係を守る線と点（座標は立体と同じ3D）
  function line3(a, b, c, bias = 2.5) {
    const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]);
    over.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n, x = p[0] + (q[0] - p[0]) * k, y = p[1] + (q[1] - p[1]) * k;
        if (visible(x, y, p[2] + (q[2] - p[2]) * k + bias)) put(x, y, c);
      }
    });
  }
  function dot3(x, y, z, c, bias = 2.5) { line3([x, y, z], [x, y, z], c, bias); }
  function spark(x, y, r, c1 = WHITE, c2 = c1) {
    over.push(() => {
      const cx = Math.round(x), cy = Math.round(y);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        put(cx + k, cy, c); put(cx, cy + k, c);
      }
    });
  }
  function puff(x, y, r, fill, edge) {
    over.push(() => {
      const cx = Math.round(x), cy = Math.round(y), R = Math.ceil(r);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.hypot(i, j);
        if (d <= r + 0.3) put(cx + i, cy + j, d > r - 0.8 ? edge : fill);
      }
    });
  }

  const pink = ramp("#ea6488"), pinkL = ramp("#ff8ea6", 0.45), pinkD = ramp("#c23e68"), pale = ramp("#ffe0e2", 0.3), deep = ramp("#8c2450");
  const vio = [ramp("#9c62b8"), ramp("#c894dc", 0.45), ramp("#f0c8f4", 0.35)], nucleus = flat("#6c3a8c"), tipY = flat("#ffd830"), tipP = flat("#ffb8c4");
  const starC = ramp("#ffd830", 0.4), limeC = ramp("#92d838", 0.42);
  function still() {}
  function build(t) {
    const ph = t * Math.PI * 2 / 48, u = (t % 24) / 24, sour = t >= 24, touch = u >= 0.5 && u < 0.85;
    const front = (x, y, z) => {
      // 切り口の味蕾：つぼみ形
      const w = 13 * Math.sqrt(Math.max(0, 1 - Math.pow((z - 11) / 13, 2))) * (z > 18 ? 1 - (z - 18) / 16 : 1);
      const top = z > 20 && Math.abs(x) < 3.5;
      if (Math.abs(x) < w + 2 || top) {
        if (Math.abs(x) > w && !top) return pale;
        if (top) return deep;
        const k = x / (w || 1), band = Math.floor((k + 1) * 3);
        const hotCell = touch && (band + Math.floor(t / 2)) % 2 === 0;
        if (Math.abs(((k + 1) * 3) % 1) < 0.16) return pinkD;
        if (Math.hypot((((k + 1) * 3) % 1) - 0.55, (z - 10 - Math.abs(band - 2.5)) / 8) < 0.34) return nucleus;
        return hotCell ? vio[2] : vio[band % 2];
      }
      return z > 21 ? pinkL : z > 14 ? pink : z > 6 ? pinkD : deep;
    };
    group(() => {
      box(0, -1, 12, 20, 12, 12, pink, (x, y, z, nx, ny, nz) => {
        if (ny > 0.5) return front(x, y, z);
        if (nz > 0.5) return Math.sin(x * 0.75) * Math.sin(y * 0.75) > 0.55 ? pale : pinkL;
        return z > 21 ? pinkL : z > 14 ? pink : z > 6 ? pinkD : deep;
      });
      for (const [x, y] of [[-15, -8], [-7, -9], [2, -10], [11, -9], [16, -2], [-15, 2], [14, 7], [-12, 8]]) ell(x, y, 24, 3.6, 3.6, 3, pinkL, (lx, ly, lz) => lz > 25.8 ? pale : pinkL);
    });
    // 毛先
    for (let i = 0; i < 5; i++) {
      const x = -4 + i * 2, s = Math.sin(ph * (touch ? 8 : 2) + i * 1.3) * (touch ? 2.4 : 1.3);
      const h = 8 + (i === 2 ? 3 : i % 2 ? 0 : 1.5);
      rod([x * 0.7, 10, 24], [x * 1.3 + s, 10, 24 + h], 1, 0.8, touch ? tipY : tipP);
    }
    // 甘い星と酸っぱい雫
    const k = Math.min(1, u / 0.5);
    if (u < 0.82) {
      const sh = u < 0.5 ? 1 : 1 - (u - 0.5) * 1.6;
      const x = sour ? 18 - 11 * k : -16 + 9 * k, y = sour ? -6 + 16 * k : 10, z = 39 - 4 * k + 3 * Math.sin(k * Math.PI);
      xf(Rz(-Math.PI / 4), [x, y, z]);
      group(() => {
        if (!sour) {
          const pt = (i, r) => { const a = i * Math.PI / 5 + k * 1.2 - 1.2; return [x + r * Math.sin(a), z + r * Math.cos(a)]; };
          for (let i = 0; i < 10; i += 2) ypr(y - 2, y + 2, [pt(i, 9 * sh), pt(i + 1, 4.4 * sh), pt(i - 1, 4.4 * sh), [x, z]], starC);
        } else {
          ell(x, y, z - 1, 5.6 * sh, 5.6 * sh, 5.6 * sh, limeC);
          cyl(x, y, z + 1.5, z + 10 * sh, 5 * sh, 0.6, limeC);
        }
      });
      end();
      const q = proj(x, y, z);
      dot(q[0] - 2, q[1] - 1, WHITE);
    }
    if (!sour) spark(67, 17 + Math.round(Math.sin(ph * 4)), 3, C("#dcfc8c"), C("#4a9c2c"));
    else spark(13, 17 + Math.round(Math.sin(ph * 4)), 3, C("#fff6a0"), C("#d89a14"));
    if (touch) {
      const c = proj(0, 10, 28);
      for (let i = 0; i < 7; i++) {
        const a = Math.PI + i * Math.PI / 6, r = 12 + (u - 0.5) * 24;
        spark(c[0] + Math.cos(a) * r * 1.2, c[1] + Math.sin(a) * r * 0.9, 1, WHITE, C(sour ? "#92d838" : "#ffd830"));
      }
    }
  }

  // 動かない部分は最初に一度だけ描いて使い回す
  let bg = null;
  function render(t) {
    if (!bg) {
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      prims = []; over = []; M = null; T = [0, 0, 0]; base = 0;
      still();
      raster();
      bg = [col.slice(), lin.slice(), dep.slice(), oid.slice()];
    }
    col.set(bg[0]); lin.set(bg[1]); dep.set(bg[2]); oid.set(bg[3]);
    prims = []; over = []; M = null; T = [0, 0, 0]; base = 1000;
    build(t);
    raster();
    // 輪郭と、部品どうしの境目の線
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 6, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const f of over) f();
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return taste_buds_iso;
},
function(){
const ur_game_iso = (() => {
  // 古代ウルの盤上遊戯　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 40, K = 0.93;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);

  function hex(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = hex(h), dk = [36, 20, 52], lt = [255, 246, 218];
    return [mix(b, dk, d), mix(b, dk, d * 0.5), b, mix(b, lt, 0.3), mix(b, lt, 0.62)].map(pack);
  }
  function C(h) { return pack(hex(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }

  let prims = [], over = [], M = null, T = [0, 0, 0], stack = [], gid = 0, base = 0;
  function apply(m, t, x, y, z) {
    if (!m) return [x + t[0], y + t[1], z + t[2]];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  // 以降の部品を pivot 中心に R で回し、move だけずらす（end() で戻す）
  function xf(R, pivot = [0, 0, 0], move = [0, 0, 0]) {
    stack.push([M, T]);
    const m = R || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot, q = apply(m, [0, 0, 0], p[0], p[1], p[2]);
    const t = [p[0] - q[0] + move[0], p[1] - q[1] + move[1], p[2] - q[2] + move[2]];
    const nt = apply(M, T, t[0], t[1], t[2]);
    if (M) {
      const o = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(M[r * 3] * m[c] + M[r * 3 + 1] * m[3 + c] + M[r * 3 + 2] * m[6 + c]);
      M = o;
    } else M = m;
    T = nt;
  }
  function end() { [M, T] = stack.pop(); }
  function group(fn) { const old = gid; gid = gid || base + prims.length + 1; fn(); gid = old; }
  function add(o) {
    o.M = M || (T[0] || T[1] || T[2] ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : null);
    o.T = T;
    o.bc = apply(M, T, o.c[0], o.c[1], o.c[2]);
    o.id = gid || base + prims.length + 1;
    prims.push(o);
  }
  function box(cx, cy, cz, hx, hy, hz, mat, pat) {
    const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
    add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
  }
  function center(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const hullCache = new Map();
  function hull(pts, mat, pat) { // 頂点の集まりから作る凸多面体
    const key = pts.join(";");
    let pl = hullCache.get(key);
    if (!pl) {
      pl = [];
      const n = pts.length, seen = new Set();
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
        const a = pts[i], b = pts[j], c = pts[k];
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        let nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0];
        const l = Math.hypot(nx, ny, nz);
        if (l < 1e-6) continue;
        nx /= l; ny /= l; nz /= l;
        let d = nx * a[0] + ny * a[1] + nz * a[2], up = false, dn = false;
        for (const p of pts) {
          const s = nx * p[0] + ny * p[1] + nz * p[2] - d;
          if (s > 1e-4) up = true; else if (s < -1e-4) dn = true;
        }
        if (up && dn) continue;
        if (up) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
        const id = [nx, ny, nz, d].map(q => Math.round(q * 1000)).join();
        if (!seen.has(id)) { seen.add(id); pl.push(nx, ny, nz, d); }
      }
      if (hullCache.size < 600) hullCache.set(key, pl);
    }
    const [c, r] = center(pts);
    add({ k: 0, pl, c, r, mat, pat });
  }
  function vpr(z0, z1, pts, mat, pat) { hull(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat); }
  function ypr(y0, y1, pts, mat, pat) { hull(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
    add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function cylX(x0, x1, cy, cz, r, mat, pat, r1) { // x方向に寝かせた円柱（pat内の lz は軸方向）
    xf(Ry(Math.PI / 2), [x0, cy, cz]); cyl(x0, cy, cz, cz + x1 - x0, r, r1 === undefined ? r : r1, mat, pat); end();
  }
  function cylY(cx, y0, y1, cz, r, mat, pat) { // y方向に寝かせた円柱
    xf(Rx(-Math.PI / 2), [cx, y0, cz]); cyl(cx, y0, cz, cz + y1 - y0, r, r, mat, pat); end();
  }
  function tube(cx, cy, z0, z1, ri, ro, mat, pat) { // 穴あきの輪（ri内径・ro外径）
    add({ k: 3, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, ro, 0, ri], r: Math.hypot(ro, (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function rod(a, b, r0, r1, mat, pat, step) { // 2点を結ぶ丸い棒
    const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(1, Math.ceil(d / (step || Math.max(0.7, Math.min(r0, r1) * 0.55))));
    group(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    });
  }
  function chain(pts, r0, r1, mat, pat) {
    group(() => {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
    });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) < 1e-9) { if (ux * ux + uy * uy > w0 * w0) return false; }
      else { if (D < 0) return false; const sq = Math.sqrt(D); lo = (-B - sq) / A; hi = (-B + sq) / A; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      const a0 = Math.max(lo, za);
      let cap = zb < hi;
      s = cap ? zb : hi;
      if (s < a0) return false;
      let inner = false;
      if (p.k === 3) {
        const Ai = dx * dx + dy * dy, Bi = ux * dx + uy * dy, Di = Bi * Bi - Ai * (ux * ux + uy * uy - q[6] * q[6]);
        if (Di > 0 && Ai > 1e-9) {
          const sq = Math.sqrt(Di), ia = (-Bi - sq) / Ai, ib = (-Bi + sq) / Ai;
          if (s > ia && s < ib) { s = ia; inner = true; if (s < a0) return false; }
        }
      }
      if (inner) {
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0;
      } else if (cap) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }
  function raster() {
    for (const p of prims) {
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
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9763)];
          lin[i] = r[0];
        }
      }
    }
  }

  // ここから輪郭の後に重ねる光・線・煙
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
  }
  function proj(x, y, z) {
    const w = apply(M, T, x, y, z);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function dot(x, y, c) { over.push(() => put(x, y, c)); }
  function line(x0, y0, x1, y1, c) {
    over.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    });
  }
  function visible(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false;
    return !col[y * size + x] || dep[y * size + x] <= d;
  }
  // 立体の前後関係を守る線と点（座標は立体と同じ3D）
  function line3(a, b, c, bias = 2.5) {
    const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]);
    over.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n, x = p[0] + (q[0] - p[0]) * k, y = p[1] + (q[1] - p[1]) * k;
        if (visible(x, y, p[2] + (q[2] - p[2]) * k + bias)) put(x, y, c);
      }
    });
  }
  function dot3(x, y, z, c, bias = 2.5) { line3([x, y, z], [x, y, z], c, bias); }
  function spark(x, y, r, c1 = WHITE, c2 = c1) {
    over.push(() => {
      const cx = Math.round(x), cy = Math.round(y);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        put(cx + k, cy, c); put(cx, cy + k, c);
      }
    });
  }
  function puff(x, y, r, fill, edge) {
    over.push(() => {
      const cx = Math.round(x), cy = Math.round(y), R = Math.ceil(r);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.hypot(i, j);
        if (d <= r + 0.3) put(cx + i, cy + j, d > r - 0.8 ? edge : fill);
      }
    });
  }

  const wood = ramp("#a85e30"), woodD = ramp("#7c3e24"), shell = ramp("#f4e8cc", 0.35), shellS = ramp("#d8c8a8", 0.4), lapis = ramp("#2450bc"), lapisL = ramp("#4c86e8"), redC = flat("#c03430");
  const darkP = ramp("#57527a"), lightP = ramp("#f4e8cc", 0.4), dieA = ramp("#cc8844"), dieE = flat("#ffffff"), pipD = flat("#2e2a44");
  const cw = 6.6, cx = c => -23.1 + c * cw, cy = r => -cw + r * cw;
  const has = (c, r) => r === 1 || (c !== 4 && c !== 5);
  function top(x, y, z, nx, ny, nz) {
    if (nz < 0.5) return z < 1.4 ? woodD : Math.floor(x - y + 60) % 7 === 0 ? shell : wood;
    const c = Math.floor((x + 26.4) / cw), r = Math.floor((y + cw * 1.5) / cw);
    if (c < 0 || c > 7 || r < 0 || r > 2 || !has(c, r)) return wood;
    const u = x - cx(c), v = y - cy(r), m = Math.max(Math.abs(u), Math.abs(v)), d = Math.hypot(u, v);
    if (m > 2.6) return woodD;
    const rose = (r !== 1 && (c === 0 || c === 6)) || (r === 1 && c === 3);
    if (rose) return d < 0.9 ? redC : (Math.abs(u) < 0.9 || Math.abs(v) < 0.9) && d < 2.8 ? shell : lapis;
    if ((c + r) % 2) return d < 1.6 ? lapis : m > 2.1 ? shellS : shell;
    return d < 0.9 ? redC : m > 2.1 ? shellS : shell;
  }
  function still() {
    box(cx(1.5), 0, 2.5, cw * 2, cw * 1.5, 3, wood, top);
    box(cx(4.5), 0, 2.5, cw, cw * 0.5, 3, wood, top);
    box(cx(6.5), 0, 2.5, cw, cw * 1.5, 3, wood, top);
  }
  function piece(x, y, z, ramp_, pip) {
    cyl(x, y, z, z + 3.2, 3.5, 3.5, ramp_, (lx, ly, lz, nx, ny, nz) => nz > 0.5 && Math.hypot(lx - x, ly - y) < 1.1 ? pip : ramp_);
  }
  function build(t) {
    const step = Math.min(4, Math.floor(t / 9)), u = step < 4 ? Math.min(1, (t % 9) / 6) : 0, e = u * u * (3 - 2 * u);
    const col = Math.min(7, 1 + step + e);
    piece(cx(1), cy(0), 5.5, darkP, dieE);
    piece(cx(6), cy(1), 5.5, lightP, pipD);
    const back = t >= 42 ? (t - 42) / 6 : 0;
    const px = back ? cx(5) + (cx(1) - cx(5)) * back : cx(col);
    const py = back ? cy(1) + (cy(2) - cy(1)) * (1 - back) : cy(1);
    const hop = Math.sin(u * Math.PI) * 5 + (back ? Math.sin(back * Math.PI) * 9 : 0);
    piece(px, py, 5.5 + hop, darkP, dieE);
    // 四面体のさいころ
    for (let i = 0; i < 3; i++) {
      const f = t % 24, roll = f < 14, k = (f + i * 5) % 24;
      const x = -9 + i * 13 + (roll ? Math.sin(f / 14 * Math.PI) * (i - 1) * 2 : 0);
      const y = 18 - i * 0.5;
      const z = roll ? Math.abs(Math.sin(f / 14 * Math.PI * 2)) * (7 - i) : 0;
      const a = roll ? f / 14 * Math.PI * 4 / 3 * (i % 2 ? -1 : 1) : 0;
      const pts = [0, 1, 2].map(j => [x + Math.cos(a + 0.8 + j * Math.PI * 2 / 3) * 6.4, y + Math.sin(a + 0.8 + j * Math.PI * 2 / 3) * 6.4, z]);
      const apex = [x, y, z + 9.5];
      hull([...pts, apex], dieA);
      for (const p of pts) line3(p, apex, C("#ecb870"), 3);
      const tip = (i + (roll ? k % 3 : 0)) % 3, mark = [apex, pts[tip]];
      const q = [mark[0][0] * 0.82 + mark[1][0] * 0.18, mark[0][1] * 0.82 + mark[1][1] * 0.18, mark[0][2] * 0.82 + mark[1][2] * 0.18];
      ell(q[0], q[1], q[2], 1.6, 1.6, 1.6, dieE);
    }
    if (t % 9 >= 6 && step < 4) {
      const q = proj(cx(2 + step), cy(1), 12);
      spark(q[0], q[1], 2, WHITE, C("#ffd03a"));
    }
  }

  // 動かない部分は最初に一度だけ描いて使い回す
  let bg = null;
  function render(t) {
    if (!bg) {
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      prims = []; over = []; M = null; T = [0, 0, 0]; base = 0;
      still();
      raster();
      bg = [col.slice(), lin.slice(), dep.slice(), oid.slice()];
    }
    col.set(bg[0]); lin.set(bg[1]); dep.set(bg[2]); oid.set(bg[3]);
    prims = []; over = []; M = null; T = [0, 0, 0]; base = 1000;
    build(t);
    raster();
    // 輪郭と、部品どうしの境目の線
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 6, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const f of over) f();
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ur_game_iso;
},
function(){
const theater_seats_iso = (() => {
  // 劇場の跳ね上げ座席　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 54, K = 0.88;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);

  function hex(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = hex(h), dk = [36, 20, 52], lt = [255, 246, 218];
    return [mix(b, dk, d), mix(b, dk, d * 0.5), b, mix(b, lt, 0.3), mix(b, lt, 0.62)].map(pack);
  }
  function C(h) { return pack(hex(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }

  let prims = [], over = [], M = null, T = [0, 0, 0], stack = [], gid = 0, base = 0;
  function apply(m, t, x, y, z) {
    if (!m) return [x + t[0], y + t[1], z + t[2]];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  // 以降の部品を pivot 中心に R で回し、move だけずらす（end() で戻す）
  function xf(R, pivot = [0, 0, 0], move = [0, 0, 0]) {
    stack.push([M, T]);
    const m = R || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot, q = apply(m, [0, 0, 0], p[0], p[1], p[2]);
    const t = [p[0] - q[0] + move[0], p[1] - q[1] + move[1], p[2] - q[2] + move[2]];
    const nt = apply(M, T, t[0], t[1], t[2]);
    if (M) {
      const o = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(M[r * 3] * m[c] + M[r * 3 + 1] * m[3 + c] + M[r * 3 + 2] * m[6 + c]);
      M = o;
    } else M = m;
    T = nt;
  }
  function end() { [M, T] = stack.pop(); }
  function group(fn) { const old = gid; gid = gid || base + prims.length + 1; fn(); gid = old; }
  function add(o) {
    o.M = M || (T[0] || T[1] || T[2] ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : null);
    o.T = T;
    o.bc = apply(M, T, o.c[0], o.c[1], o.c[2]);
    o.id = gid || base + prims.length + 1;
    prims.push(o);
  }
  function box(cx, cy, cz, hx, hy, hz, mat, pat) {
    const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
    add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
  }
  function center(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const hullCache = new Map();
  function hull(pts, mat, pat) { // 頂点の集まりから作る凸多面体
    const key = pts.join(";");
    let pl = hullCache.get(key);
    if (!pl) {
      pl = [];
      const n = pts.length, seen = new Set();
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
        const a = pts[i], b = pts[j], c = pts[k];
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        let nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0];
        const l = Math.hypot(nx, ny, nz);
        if (l < 1e-6) continue;
        nx /= l; ny /= l; nz /= l;
        let d = nx * a[0] + ny * a[1] + nz * a[2], up = false, dn = false;
        for (const p of pts) {
          const s = nx * p[0] + ny * p[1] + nz * p[2] - d;
          if (s > 1e-4) up = true; else if (s < -1e-4) dn = true;
        }
        if (up && dn) continue;
        if (up) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
        const id = [nx, ny, nz, d].map(q => Math.round(q * 1000)).join();
        if (!seen.has(id)) { seen.add(id); pl.push(nx, ny, nz, d); }
      }
      if (hullCache.size < 600) hullCache.set(key, pl);
    }
    const [c, r] = center(pts);
    add({ k: 0, pl, c, r, mat, pat });
  }
  function vpr(z0, z1, pts, mat, pat) { hull(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat); }
  function ypr(y0, y1, pts, mat, pat) { hull(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
    add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function cylX(x0, x1, cy, cz, r, mat, pat, r1) { // x方向に寝かせた円柱（pat内の lz は軸方向）
    xf(Ry(Math.PI / 2), [x0, cy, cz]); cyl(x0, cy, cz, cz + x1 - x0, r, r1 === undefined ? r : r1, mat, pat); end();
  }
  function cylY(cx, y0, y1, cz, r, mat, pat) { // y方向に寝かせた円柱
    xf(Rx(-Math.PI / 2), [cx, y0, cz]); cyl(cx, y0, cz, cz + y1 - y0, r, r, mat, pat); end();
  }
  function tube(cx, cy, z0, z1, ri, ro, mat, pat) { // 穴あきの輪（ri内径・ro外径）
    add({ k: 3, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, ro, 0, ri], r: Math.hypot(ro, (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function rod(a, b, r0, r1, mat, pat, step) { // 2点を結ぶ丸い棒
    const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(1, Math.ceil(d / (step || Math.max(0.7, Math.min(r0, r1) * 0.55))));
    group(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    });
  }
  function chain(pts, r0, r1, mat, pat) {
    group(() => {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
    });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) < 1e-9) { if (ux * ux + uy * uy > w0 * w0) return false; }
      else { if (D < 0) return false; const sq = Math.sqrt(D); lo = (-B - sq) / A; hi = (-B + sq) / A; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      const a0 = Math.max(lo, za);
      let cap = zb < hi;
      s = cap ? zb : hi;
      if (s < a0) return false;
      let inner = false;
      if (p.k === 3) {
        const Ai = dx * dx + dy * dy, Bi = ux * dx + uy * dy, Di = Bi * Bi - Ai * (ux * ux + uy * uy - q[6] * q[6]);
        if (Di > 0 && Ai > 1e-9) {
          const sq = Math.sqrt(Di), ia = (-Bi - sq) / Ai, ib = (-Bi + sq) / Ai;
          if (s > ia && s < ib) { s = ia; inner = true; if (s < a0) return false; }
        }
      }
      if (inner) {
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0;
      } else if (cap) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }
  function raster() {
    for (const p of prims) {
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
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9763)];
          lin[i] = r[0];
        }
      }
    }
  }

  // ここから輪郭の後に重ねる光・線・煙
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
  }
  function proj(x, y, z) {
    const w = apply(M, T, x, y, z);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function dot(x, y, c) { over.push(() => put(x, y, c)); }
  function line(x0, y0, x1, y1, c) {
    over.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    });
  }
  function visible(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false;
    return !col[y * size + x] || dep[y * size + x] <= d;
  }
  // 立体の前後関係を守る線と点（座標は立体と同じ3D）
  function line3(a, b, c, bias = 2.5) {
    const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]);
    over.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n, x = p[0] + (q[0] - p[0]) * k, y = p[1] + (q[1] - p[1]) * k;
        if (visible(x, y, p[2] + (q[2] - p[2]) * k + bias)) put(x, y, c);
      }
    });
  }
  function dot3(x, y, z, c, bias = 2.5) { line3([x, y, z], [x, y, z], c, bias); }
  function spark(x, y, r, c1 = WHITE, c2 = c1) {
    over.push(() => {
      const cx = Math.round(x), cy = Math.round(y);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        put(cx + k, cy, c); put(cx, cy + k, c);
      }
    });
  }
  function puff(x, y, r, fill, edge) {
    over.push(() => {
      const cx = Math.round(x), cy = Math.round(y), R = Math.ceil(r);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.hypot(i, j);
        if (d <= r + 0.3) put(cx + i, cy + j, d > r - 0.8 ? edge : fill);
      }
    });
  }

  const velvet = ramp("#b42034"), velvetL = ramp("#dc3a48"), velvetD = ramp("#801428"), brass = ramp("#e8b430"), brassD = ramp("#b07818"), floor = ramp("#726a8a"), leg = ramp("#4c4460"), stud = flat("#4c0c20"), shine = flat("#ffe478");
  function still() {
    box(0, -1, 1.5, 27, 12, 1.8, floor, (x, y, z, nx, ny, nz) => nz > 0.5 && ((Math.floor((x + 40) / 9) + Math.floor((y + 40) / 9)) & 1) ? leg : floor);
    for (let i = 0; i < 3; i++) {
      const x = -17 + i * 17;
      box(x, -4, 8, 3, 3, 5, leg);
      box(x, -9, 25, 6.8, 2.6, 13, velvet, (lx, ly, lz, nx, ny) => {
        if (ny < 0.5) return velvet;
        const u = lx - x;
        for (const [bx, bz] of [[-3, 32], [3, 32], [-3, 24], [3, 24]]) {
          const d = Math.hypot(u - bx, lz - bz);
          if (d < 1) return stud;
          if (Math.hypot(u - bx + 1, lz - bz - 1) < 1) return velvetL;
        }
        return Math.abs(u) > 4.8 ? velvetD : velvet;
      });
      xf(null);
      cylY(x, -11.6, -6.4, 37, 6.8, velvet, (lx, ly, lz) => lz > 40.6 ? velvetL : velvet);
      end();
    }
  }
  function build(t) {
    const down = i => {
      const u = (t - i * 10 + 48 + 8) % 48;
      if (u < 6) return u / 6;
      if (u < 8) return u === 6 ? 0.85 : 1;
      if (u < 20) return 1;
      if (u < 25) return 1 - (u - 20) / 5;
      return 0;
    };
    for (let i = 0; i < 3; i++) {
      const x = -17 + i * 17, d = down(i);
      // 跳ね上げ座面（奥の軸で回る）
      xf(Rx((1 - d) * 1.42), [x, -5, 14]);
      group(() => {
        box(x, 2, 14, 6.4, 7, 2.4, velvet, (lx, ly, lz, nx, ny, nz) => nz > 0.5 ? (Math.abs(lx - x) > 4.6 ? velvet : velvetL) : ny > 0.5 ? velvet : velvetD);
        cylX(x - 6.4, x + 6.4, 9, 14, 2.4, velvetL);
      });
      end();
    }
    const lit = Math.floor(t / 6) % 8;
    for (let k = 0; k < 4; k++) {
      const x = -25.5 + k * 17;
      box(x, -3, 11, 1.4, 2, 9, brassD);
      box(x, -1, 21, 2, 9, 1.4, brass, (lx, ly, lz, nx, ny, nz) => nz > 0.5 && Math.abs(lx - x + 0.6) < 0.7 ? shine : brass);
      ell(x, 8, 21, 2.6, 2.6, 2.4, brass);
      if (lit === k) {
        const q = proj(x, 8, 23);
        spark(q[0], q[1], 3, WHITE, C("#ffe478"));
      }
    }
  }

  // 動かない部分は最初に一度だけ描いて使い回す
  let bg = null;
  function render(t) {
    if (!bg) {
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      prims = []; over = []; M = null; T = [0, 0, 0]; base = 0;
      still();
      raster();
      bg = [col.slice(), lin.slice(), dep.slice(), oid.slice()];
    }
    col.set(bg[0]); lin.set(bg[1]); dep.set(bg[2]); oid.set(bg[3]);
    prims = []; over = []; M = null; T = [0, 0, 0]; base = 1000;
    build(t);
    raster();
    // 輪郭と、部品どうしの境目の線
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 6, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const f of over) f();
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return theater_seats_iso;
},
function(){
const yuanyang_tea_iso = (() => {
  // 珈琲と紅茶の鴛鴦茶　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 55, K = 0.87;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);

  function hex(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = hex(h), dk = [36, 20, 52], lt = [255, 246, 218];
    return [mix(b, dk, d), mix(b, dk, d * 0.5), b, mix(b, lt, 0.3), mix(b, lt, 0.62)].map(pack);
  }
  function C(h) { return pack(hex(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }

  let prims = [], over = [], M = null, T = [0, 0, 0], stack = [], gid = 0, base = 0;
  function apply(m, t, x, y, z) {
    if (!m) return [x + t[0], y + t[1], z + t[2]];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  // 以降の部品を pivot 中心に R で回し、move だけずらす（end() で戻す）
  function xf(R, pivot = [0, 0, 0], move = [0, 0, 0]) {
    stack.push([M, T]);
    const m = R || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot, q = apply(m, [0, 0, 0], p[0], p[1], p[2]);
    const t = [p[0] - q[0] + move[0], p[1] - q[1] + move[1], p[2] - q[2] + move[2]];
    const nt = apply(M, T, t[0], t[1], t[2]);
    if (M) {
      const o = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(M[r * 3] * m[c] + M[r * 3 + 1] * m[3 + c] + M[r * 3 + 2] * m[6 + c]);
      M = o;
    } else M = m;
    T = nt;
  }
  function end() { [M, T] = stack.pop(); }
  function group(fn) { const old = gid; gid = gid || base + prims.length + 1; fn(); gid = old; }
  function add(o) {
    o.M = M || (T[0] || T[1] || T[2] ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : null);
    o.T = T;
    o.bc = apply(M, T, o.c[0], o.c[1], o.c[2]);
    o.id = gid || base + prims.length + 1;
    prims.push(o);
  }
  function box(cx, cy, cz, hx, hy, hz, mat, pat) {
    const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
    add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
  }
  function center(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const hullCache = new Map();
  function hull(pts, mat, pat) { // 頂点の集まりから作る凸多面体
    const key = pts.join(";");
    let pl = hullCache.get(key);
    if (!pl) {
      pl = [];
      const n = pts.length, seen = new Set();
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
        const a = pts[i], b = pts[j], c = pts[k];
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        let nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0];
        const l = Math.hypot(nx, ny, nz);
        if (l < 1e-6) continue;
        nx /= l; ny /= l; nz /= l;
        let d = nx * a[0] + ny * a[1] + nz * a[2], up = false, dn = false;
        for (const p of pts) {
          const s = nx * p[0] + ny * p[1] + nz * p[2] - d;
          if (s > 1e-4) up = true; else if (s < -1e-4) dn = true;
        }
        if (up && dn) continue;
        if (up) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
        const id = [nx, ny, nz, d].map(q => Math.round(q * 1000)).join();
        if (!seen.has(id)) { seen.add(id); pl.push(nx, ny, nz, d); }
      }
      if (hullCache.size < 600) hullCache.set(key, pl);
    }
    const [c, r] = center(pts);
    add({ k: 0, pl, c, r, mat, pat });
  }
  function vpr(z0, z1, pts, mat, pat) { hull(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat); }
  function ypr(y0, y1, pts, mat, pat) { hull(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
    add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function cylX(x0, x1, cy, cz, r, mat, pat, r1) { // x方向に寝かせた円柱（pat内の lz は軸方向）
    xf(Ry(Math.PI / 2), [x0, cy, cz]); cyl(x0, cy, cz, cz + x1 - x0, r, r1 === undefined ? r : r1, mat, pat); end();
  }
  function cylY(cx, y0, y1, cz, r, mat, pat) { // y方向に寝かせた円柱
    xf(Rx(-Math.PI / 2), [cx, y0, cz]); cyl(cx, y0, cz, cz + y1 - y0, r, r, mat, pat); end();
  }
  function tube(cx, cy, z0, z1, ri, ro, mat, pat) { // 穴あきの輪（ri内径・ro外径）
    add({ k: 3, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, ro, 0, ri], r: Math.hypot(ro, (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function rod(a, b, r0, r1, mat, pat, step) { // 2点を結ぶ丸い棒
    const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(1, Math.ceil(d / (step || Math.max(0.7, Math.min(r0, r1) * 0.55))));
    group(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    });
  }
  function chain(pts, r0, r1, mat, pat) {
    group(() => {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
    });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) < 1e-9) { if (ux * ux + uy * uy > w0 * w0) return false; }
      else { if (D < 0) return false; const sq = Math.sqrt(D); lo = (-B - sq) / A; hi = (-B + sq) / A; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      const a0 = Math.max(lo, za);
      let cap = zb < hi;
      s = cap ? zb : hi;
      if (s < a0) return false;
      let inner = false;
      if (p.k === 3) {
        const Ai = dx * dx + dy * dy, Bi = ux * dx + uy * dy, Di = Bi * Bi - Ai * (ux * ux + uy * uy - q[6] * q[6]);
        if (Di > 0 && Ai > 1e-9) {
          const sq = Math.sqrt(Di), ia = (-Bi - sq) / Ai, ib = (-Bi + sq) / Ai;
          if (s > ia && s < ib) { s = ia; inner = true; if (s < a0) return false; }
        }
      }
      if (inner) {
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0;
      } else if (cap) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }
  function raster() {
    for (const p of prims) {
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
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9763)];
          lin[i] = r[0];
        }
      }
    }
  }

  // ここから輪郭の後に重ねる光・線・煙
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
  }
  function proj(x, y, z) {
    const w = apply(M, T, x, y, z);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function dot(x, y, c) { over.push(() => put(x, y, c)); }
  function line(x0, y0, x1, y1, c) {
    over.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    });
  }
  function visible(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false;
    return !col[y * size + x] || dep[y * size + x] <= d;
  }
  // 立体の前後関係を守る線と点（座標は立体と同じ3D）
  function line3(a, b, c, bias = 2.5) {
    const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]);
    over.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n, x = p[0] + (q[0] - p[0]) * k, y = p[1] + (q[1] - p[1]) * k;
        if (visible(x, y, p[2] + (q[2] - p[2]) * k + bias)) put(x, y, c);
      }
    });
  }
  function dot3(x, y, z, c, bias = 2.5) { line3([x, y, z], [x, y, z], c, bias); }
  function spark(x, y, r, c1 = WHITE, c2 = c1) {
    over.push(() => {
      const cx = Math.round(x), cy = Math.round(y);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        put(cx + k, cy, c); put(cx, cy + k, c);
      }
    });
  }
  function puff(x, y, r, fill, edge) {
    over.push(() => {
      const cx = Math.round(x), cy = Math.round(y), R = Math.ceil(r);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.hypot(i, j);
        if (d <= r + 0.3) put(cx + i, cy + j, d > r - 0.8 ? edge : fill);
      }
    });
  }

  const cup = ramp("#fbf7ee", 0.3), green = ramp("#28986a"), greenL = ramp("#58c490", 0.45), greenD = ramp("#0e4a34"), saucer = ramp("#e8e0d0", 0.35), metal = ramp("#9aa4bc"), metalL = ramp("#d8e0f0", 0.45);
  const tea = [flat("#6a3418"), flat("#a8481c"), flat("#c49468"), flat("#ecd0a4")], coffee = flat("#3a1c10"), teaL = flat("#d87830"), milk = flat("#fbf7ee"), milkS = flat("#e8e0d0");
  function still() {
    cyl(0, 0, -2, 1, 20, 23, saucer, (x, y, z, nx, ny, nz) => nz > 0.5 && Math.abs(Math.hypot(x, y) - 19) < 1 ? green : saucer);
    cyl(0, 0, 1, 2.5, 14, 14, saucer);
    // 持ち手
    const h = [];
    for (let i = 0; i <= 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 10, r = 14 + Math.cos(a) * 8;
      h.push([r * 0.707, -r * 0.707, 13 + Math.sin(a) * 6.5]);
    }
    chain(h, 2.3, 2.3, cup);
  }
  function build(t) {
    const ph = t * Math.PI * 2 / 48;
    tube(0, 0, 2.5, 22, 13, 16, cup, (x, y, z) => {
      const a = Math.hypot(x, y);
      return a > 15.5 && z > 8 && z < 12 ? green : cup;
    });
    tube(0, 0, 21, 23.5, 13, 16.6, green, (x, y, z, nx, ny, nz) => nz > 0.5 ? greenL : green);
    cyl(0, 0, 18, 20, 13.2, 13.2, tea[1], (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x, y) / 13, w = Math.sin(Math.atan2(y, x) * 2 + r * 8 - ph * 3);
      return w > 0.65 ? tea[3] : w > 0.2 ? tea[2] : w > -0.4 ? tea[1] : tea[0];
    });
    // 二つの注ぎ口と中央の乳
    const stream = (a, b, c1, c2, r, k) => {
      group(() => {
        let prev = a;
        for (let i = 1; i <= 14; i++) {
          const u = i / 14, w = Math.sin(u * 9 - ph * 6 + k) * 0.5;
          const p = [a[0] + (b[0] - a[0]) * u + w, a[1] + (b[1] - a[1]) * u - w, a[2] + (b[2] - a[2]) * u * u];
          rod(prev, p, r, r, Math.floor((u * 30 - t + 48) / 3) % 3 ? c1 : c2, null, 1);
          prev = p;
        }
      });
    };
    stream([-10, 10, 41], [-4, 4, 20], coffee, tea[0], 1.7, 0);
    stream([10, -10, 41], [4, -4, 20], tea[1], teaL, 1.7, 2);
    stream([-6, -6, 43], [-1, -1, 20], milk, milkS, 1.1, 4);
    for (const s of [-1, 1]) {
      const x = s * 16, y = -s * 16;
      rod([x, y, 46], [s * 11, -s * 11, 42], 2.8, 1.6, metal);
      cyl(x, y, 42, 49, 4.5, 5.5, metal, (lx, ly, lz, nx, ny, nz) => nz > 0.5 ? (s < 0 ? coffee : teaL) : lz > 47.5 ? metalL : metal);
    }
    cyl(-7, -7, 42.5, 49, 3, 4, cup, (lx, ly, lz, nx, ny, nz) => nz > 0.5 ? milk : lz > 47.5 ? green : cup);
    // はねと湯気
    for (const [x, y, k] of [[-4, 4, 0], [4, -4, 8]]) {
      const p = ((t + k) % 12) / 12, q = proj(x, y, 20);
      dot(q[0] - 3 - p * 3, q[1] - Math.sin(p * Math.PI) * 4, tea[3][0]);
      dot(q[0] + 3 + p * 3, q[1] - Math.sin(p * Math.PI) * 4, teaL[0]);
    }
    for (let k = 0; k < 4; k++) {
      const p = ((t + k * 12) % 48) / 48, side = k % 2 ? 1 : -1;
      puff(40 + side * (21 + Math.sin(p * 7) * 2 + p * 4), 40 - p * 15, 1 + Math.sin(p * Math.PI) * 2.2, C("#e8e0d0"), C("#9aa4bc"));
    }
  }

  // 動かない部分は最初に一度だけ描いて使い回す
  let bg = null;
  function render(t) {
    if (!bg) {
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      prims = []; over = []; M = null; T = [0, 0, 0]; base = 0;
      still();
      raster();
      bg = [col.slice(), lin.slice(), dep.slice(), oid.slice()];
    }
    col.set(bg[0]); lin.set(bg[1]); dep.set(bg[2]); oid.set(bg[3]);
    prims = []; over = []; M = null; T = [0, 0, 0]; base = 1000;
    build(t);
    raster();
    // 輪郭と、部品どうしの境目の線
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 6, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const f of over) f();
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return yuanyang_tea_iso;
},
function(){
const geoboard_iso = (() => {
  // 輪ゴムの図形ボード　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 43, K = 0.96;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);

  function hex(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = hex(h), dk = [36, 20, 52], lt = [255, 246, 218];
    return [mix(b, dk, d), mix(b, dk, d * 0.5), b, mix(b, lt, 0.3), mix(b, lt, 0.62)].map(pack);
  }
  function C(h) { return pack(hex(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }

  let prims = [], over = [], M = null, T = [0, 0, 0], stack = [], gid = 0, base = 0;
  function apply(m, t, x, y, z) {
    if (!m) return [x + t[0], y + t[1], z + t[2]];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  // 以降の部品を pivot 中心に R で回し、move だけずらす（end() で戻す）
  function xf(R, pivot = [0, 0, 0], move = [0, 0, 0]) {
    stack.push([M, T]);
    const m = R || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot, q = apply(m, [0, 0, 0], p[0], p[1], p[2]);
    const t = [p[0] - q[0] + move[0], p[1] - q[1] + move[1], p[2] - q[2] + move[2]];
    const nt = apply(M, T, t[0], t[1], t[2]);
    if (M) {
      const o = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(M[r * 3] * m[c] + M[r * 3 + 1] * m[3 + c] + M[r * 3 + 2] * m[6 + c]);
      M = o;
    } else M = m;
    T = nt;
  }
  function end() { [M, T] = stack.pop(); }
  function group(fn) { const old = gid; gid = gid || base + prims.length + 1; fn(); gid = old; }
  function add(o) {
    o.M = M || (T[0] || T[1] || T[2] ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : null);
    o.T = T;
    o.bc = apply(M, T, o.c[0], o.c[1], o.c[2]);
    o.id = gid || base + prims.length + 1;
    prims.push(o);
  }
  function box(cx, cy, cz, hx, hy, hz, mat, pat) {
    const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
    add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
  }
  function center(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const hullCache = new Map();
  function hull(pts, mat, pat) { // 頂点の集まりから作る凸多面体
    const key = pts.join(";");
    let pl = hullCache.get(key);
    if (!pl) {
      pl = [];
      const n = pts.length, seen = new Set();
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
        const a = pts[i], b = pts[j], c = pts[k];
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        let nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0];
        const l = Math.hypot(nx, ny, nz);
        if (l < 1e-6) continue;
        nx /= l; ny /= l; nz /= l;
        let d = nx * a[0] + ny * a[1] + nz * a[2], up = false, dn = false;
        for (const p of pts) {
          const s = nx * p[0] + ny * p[1] + nz * p[2] - d;
          if (s > 1e-4) up = true; else if (s < -1e-4) dn = true;
        }
        if (up && dn) continue;
        if (up) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
        const id = [nx, ny, nz, d].map(q => Math.round(q * 1000)).join();
        if (!seen.has(id)) { seen.add(id); pl.push(nx, ny, nz, d); }
      }
      if (hullCache.size < 600) hullCache.set(key, pl);
    }
    const [c, r] = center(pts);
    add({ k: 0, pl, c, r, mat, pat });
  }
  function vpr(z0, z1, pts, mat, pat) { hull(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat); }
  function ypr(y0, y1, pts, mat, pat) { hull(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
    add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function cylX(x0, x1, cy, cz, r, mat, pat, r1) { // x方向に寝かせた円柱（pat内の lz は軸方向）
    xf(Ry(Math.PI / 2), [x0, cy, cz]); cyl(x0, cy, cz, cz + x1 - x0, r, r1 === undefined ? r : r1, mat, pat); end();
  }
  function cylY(cx, y0, y1, cz, r, mat, pat) { // y方向に寝かせた円柱
    xf(Rx(-Math.PI / 2), [cx, y0, cz]); cyl(cx, y0, cz, cz + y1 - y0, r, r, mat, pat); end();
  }
  function tube(cx, cy, z0, z1, ri, ro, mat, pat) { // 穴あきの輪（ri内径・ro外径）
    add({ k: 3, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, ro, 0, ri], r: Math.hypot(ro, (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function rod(a, b, r0, r1, mat, pat, step) { // 2点を結ぶ丸い棒
    const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(1, Math.ceil(d / (step || Math.max(0.7, Math.min(r0, r1) * 0.55))));
    group(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    });
  }
  function chain(pts, r0, r1, mat, pat) {
    group(() => {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
    });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) < 1e-9) { if (ux * ux + uy * uy > w0 * w0) return false; }
      else { if (D < 0) return false; const sq = Math.sqrt(D); lo = (-B - sq) / A; hi = (-B + sq) / A; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      const a0 = Math.max(lo, za);
      let cap = zb < hi;
      s = cap ? zb : hi;
      if (s < a0) return false;
      let inner = false;
      if (p.k === 3) {
        const Ai = dx * dx + dy * dy, Bi = ux * dx + uy * dy, Di = Bi * Bi - Ai * (ux * ux + uy * uy - q[6] * q[6]);
        if (Di > 0 && Ai > 1e-9) {
          const sq = Math.sqrt(Di), ia = (-Bi - sq) / Ai, ib = (-Bi + sq) / Ai;
          if (s > ia && s < ib) { s = ia; inner = true; if (s < a0) return false; }
        }
      }
      if (inner) {
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0;
      } else if (cap) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }
  function raster() {
    for (const p of prims) {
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
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9763)];
          lin[i] = r[0];
        }
      }
    }
  }

  // ここから輪郭の後に重ねる光・線・煙
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
  }
  function proj(x, y, z) {
    const w = apply(M, T, x, y, z);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function dot(x, y, c) { over.push(() => put(x, y, c)); }
  function line(x0, y0, x1, y1, c) {
    over.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    });
  }
  function visible(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false;
    return !col[y * size + x] || dep[y * size + x] <= d;
  }
  // 立体の前後関係を守る線と点（座標は立体と同じ3D）
  function line3(a, b, c, bias = 2.5) {
    const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]);
    over.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n, x = p[0] + (q[0] - p[0]) * k, y = p[1] + (q[1] - p[1]) * k;
        if (visible(x, y, p[2] + (q[2] - p[2]) * k + bias)) put(x, y, c);
      }
    });
  }
  function dot3(x, y, z, c, bias = 2.5) { line3([x, y, z], [x, y, z], c, bias); }
  function spark(x, y, r, c1 = WHITE, c2 = c1) {
    over.push(() => {
      const cx = Math.round(x), cy = Math.round(y);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        put(cx + k, cy, c); put(cx, cy + k, c);
      }
    });
  }
  function puff(x, y, r, fill, edge) {
    over.push(() => {
      const cx = Math.round(x), cy = Math.round(y), R = Math.ceil(r);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.hypot(i, j);
        if (d <= r + 0.3) put(cx + i, cy + j, d > r - 0.8 ? edge : fill);
      }
    });
  }

  const board = ramp("#ecc070", 0.45), boardD = ramp("#cc9648"), side = ramp("#a06c30"), peg = ramp("#e8ecfa", 0.45), pegD = ramp("#a8aecc"), red = ramp("#ff5a62"), redD = ramp("#c81e3c"), blue = ramp("#50a4f8"), grn = ramp("#58d870");
  const at = i => -13 + i * 6.5;
  function still() {
    box(0, 0, 2.5, 18, 18, 3.5, board, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z < 1.5 ? side : boardD;
      return Math.sin(y * 0.8 + Math.sin(x * 0.15) * 2) > 0.85 ? boardD : board;
    });
    for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) {
      cyl(at(i), at(j), 6, 9, 1.1, 1.1, pegD);
      ell(at(i), at(j), 9.4, 1.7, 1.7, 1.5, peg);
    }
  }
  function band(pts, mat, r) {
    group(() => {
      for (let i = 0; i < pts.length; i++) rod(pts[i], pts[(i + 1) % pts.length], r, r, mat, null, 0.9);
    });
  }
  function build(tt) {
    const P = (i, j) => [at(i), at(j), 7];
    band([P(0, 4), P(1, 4), P(0, 3)], blue, 0.9);
    band([P(4, 0), P(4, 1), P(3, 0)], grn, 0.9);
    const t = (tt + 24) % 48;
    let m;
    if (t < 8) m = 0;
    else if (t < 20) { const u = (t - 8) / 12; m = 1 - Math.pow(1 - u, 2) * Math.cos(u * Math.PI * 2.5); }
    else if (t < 40) m = 1 + 0.13 * Math.sin((t - 20) * 1.4) * Math.exp(-(t - 20) / 6);
    else m = 1 - (t - 40) / 8;
    // 画面の上下左右に合わせた座標を盤の座標へ直す
    const to = (u, v, z) => [(u + v) * 0.7071, (v - u) * 0.7071, z];
    const tri = [[0, -18], [16, 11], [-16, 11]];
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 7.5 : 18.5;
      const dx = Math.cos(a), dy = Math.sin(a);
      let best = 99;
      for (let k = 0; k < 3; k++) {
        const [x0, y0] = tri[k], [x1, y1] = tri[(k + 1) % 3];
        const den = dx * (y1 - y0) - dy * (x1 - x0);
        if (!den) continue;
        const s = (x0 * (y1 - y0) - y0 * (x1 - x0)) / den, q = (x0 * dy - y0 * dx) / den;
        if (s > 0 && q >= -0.001 && q <= 1.001 && s < best) best = s;
      }
      const rr = best + (r - best) * m;
      pts.push(to(dx * rr, dy * rr, 11));
    }
    band(pts, red, 1.4);
    for (let i = 0; i < 10; i += 2) {
      const p = pts[i];
      cyl(p[0], p[1], 6, 11, 1.2, 1.2, pegD);
      ell(p[0], p[1], 12.2, 2.2, 2.2, 1.9, peg);
    }
    if (t >= 18 && t < 30) {
      spark(10, 24, 2 + (t % 4 < 2 ? 1 : 0), WHITE, C("#ffd834"));
      spark(70, 22, 2 + (t % 4 < 2 ? 0 : 1), WHITE, C("#ffd834"));
    }
  }

  // 動かない部分は最初に一度だけ描いて使い回す
  let bg = null;
  function render(t) {
    if (!bg) {
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      prims = []; over = []; M = null; T = [0, 0, 0]; base = 0;
      still();
      raster();
      bg = [col.slice(), lin.slice(), dep.slice(), oid.slice()];
    }
    col.set(bg[0]); lin.set(bg[1]); dep.set(bg[2]); oid.set(bg[3]);
    prims = []; over = []; M = null; T = [0, 0, 0]; base = 1000;
    build(t);
    raster();
    // 輪郭と、部品どうしの境目の線
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 6, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const f of over) f();
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return geoboard_iso;
}
]);
