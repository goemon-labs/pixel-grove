window.pixelBatch("5551-iso",[
function(){
const hichiriki_iso = (() => {
  // 雅楽の篳篥　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 57, K = 1;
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

  const bamboo = ramp("#c08c46"), lacq = ramp("#a94a38"), reed = ramp("#ded08f"), reedD = ramp("#bba866"), hole = flat("#3a1c18"), lip = ramp("#fbe3a0");
  const waves = [C("#d8fbf4"), C("#6fd0cf"), C("#2f8f9a")];
  function still() {}
  function build(t) {
    const v = [0, 1, 0, -1][Math.floor(t / 2) % 4], ph = t * Math.PI * 2 / 48;
    xf(Rax(1, 1, 0, 0.42), [0, 0, 18], [-1, 1, 0]);
    // 竹の管と指孔
    cyl(0, 0, -5, 31, 7.2, 7.2, bamboo, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return lip;
      const a = Math.atan2(ny, nx);
      if (Math.abs(a - 1.0) < 0.3) for (const h of [3, 12.5, 21]) if (Math.abs(z - h) < 2) return hole;
      return bamboo;
    });
    for (const z of [-5, 6.5, 16, 25]) cyl(0, 0, z, z + 3.2, 8.2, 8.2, lacq);
    // 幅広の葦の舌
    const w = 9 + v * 0.9, th = 2.6 - v * 0.6;
    group(() => {
      cyl(0, 0, 31, 36, 4.6, 4, reedD);
      hull([[-4, -3, 35], [4, -3, 35], [-4, 3, 35], [4, 3, 35], [-w, -th, 47], [w, -th, 47], [-w, th, 47], [w, th, 47], [-w + 3, -1, 50], [w - 3, -1, 50], [-w + 3, 1, 50], [w - 3, 1, 50]], reed,
        (x, y, z) => Math.abs(x) < 0.8 && z < 46 ? reedD : z > 47.5 ? lip : reed);
    });
    cyl(0, 0, 35.5, 38, 5.6, 5.6, bamboo);
    const top = [0, 0, 43];
    const c = apply(M, T, top[0], top[1], top[2]);
    end();
    // 太い音の波が輪になってうねる
    for (let k = 0; k < 3; k++) {
      const r = 10 + ((t / 2 + k * 6) % 18);
      const color = waves[r < 16 ? 0 : r < 22 ? 1 : 2];
      for (const mid of [-Math.PI / 4, Math.PI * 3 / 4]) {
        for (let a = -0.8; a <= 0.8; a += 0.035) {
          const rr = r + 1.2 * Math.sin(a * 9 + ph * 4 + k), x = c[0] + Math.cos(mid + a) * rr * 0.86, y = c[1] + Math.sin(mid + a) * rr * 0.86;
          dot3(x, y, c[2], color, 0);
          if (r < 24) dot3(x, y, c[2] - 1, color, 0);
        }
      }
    }
    if (t % 24 < 6) spark(14, 56, 2, C("#fff8d0"), C("#e6bb6c"));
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
return hichiriki_iso;
},
function(){
const sheet_glass_iso = (() => {
  // 立てかけた板ガラス　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 39, OY = 56, K = 0.9;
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

  const wood = ramp("#c07a38"), woodD = ramp("#8c4f28"), woodL = ramp("#e7a955");
  const panes = [["#5cc6bc", "#96dcd6"], ["#96dcd6", "#bdece6"], ["#bdece6", "#e0faf4"]].map(a => a.map(h => flat(h)));
  const edge = flat("#1f8f8c"), edgeD = flat("#14606a"), shine = flat("#ffffff");
  function still() {
    box(0, 0, 4, 22, 15, 4, wood, (x, y, z) => (z > 7.9 && (Math.abs(y + 8) < 1.6 || Math.abs(y) < 1.6 || Math.abs(y - 8) < 1.6) && Math.abs(x) < 18) ? woodD : Math.abs(Math.abs(x) - 11) < 1.2 && z < 6 && z > 2 ? woodD : wood);
    for (const x of [-20.5, 20.5]) {
      box(x, 0, 12, 2.2, 14, 5, wood);
      for (const y of [-13, 13]) box(x, y, 18.5, 2.6, 2.2, 2, woodL);
    }
  }
  function build(t) {
    [-8, 0, 8].forEach((y, i) => {
      const [base, hi] = panes[i], s = ((t + 40 - i * 8) % 48) * 2.6 - 36;
      xf(Rx(0.13), [0, y, 8]);
      box(0, y, 26, 17, 1.1, 18, base, (x, yy, z) => {
        if (z > 42.4) return edge;
        if (x > 15.6) return edgeD;
        if (x < -15.6) return edge;
        const w = x + (z - 26) * 0.8;
        if (Math.abs(w - s) < 3 || Math.abs(w - s - 8) < 1.2) return shine;
        return z > 30 ? hi : base;
      });
      end();
    });
    if (t % 16 < 5) spark(62, 14, 2, WHITE, C("#e0faf4"));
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
return sheet_glass_iso;
},
function(){
const jeepney_iso = (() => {
  // 色鮮やかなジープニー　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 39, OY = 60, K = 0.95;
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

  const silver = ramp("#bcc6dc"), silverL = ramp("#e4ecf8"), glass = ramp("#86bbe0"), glassD = ramp("#3f6a98"), dark = ramp("#56607e"), tire = ramp("#3a3248", 0.5), hub = ramp("#c4ccdc");
  const R = ramp("#e03442"), Or = ramp("#ff8a26"), Ye = ramp("#ffd93a"), Gr = ramp("#3cb85a"), Bl = ramp("#2f7ee0"), Pu = ramp("#9a4fd0");
  const rain = [R, Or, Ye, Gr, Bl, Pu];
  function still() {}
  function build(t) {
    const b = t % 8 < 4 ? 0 : 1;
    const stripe = z => z < 14.5 ? Bl : z < 16.5 ? Gr : z < 18.5 ? Ye : z < 20.5 ? R : null;
    // 排気
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 8) % 24) / 24, q = proj(-23, 3, 7);
      puff(q[0] - 2 - p * 5, q[1] - p * 12, 1.5 + p * 1.8, C("#e8e4ee"), C("#b8b2c4"));
    }
    for (const x of [-14, 17]) cylY(x, -11, -8, 6, 6, tire);
    xf(null, [0, 0, 0], [0, 0, b]);
    box(-6, 0, 19, 17, 10, 10, silver, (x, y, z, nx, ny) => {
      const s = stripe(z);
      if (s) return s;
      if (ny > 0.5 && z > 21.5 && z < 27.5) {
        const u = ((x + 23) % 8.5);
        if (u > 1.4 && x < 9) return u - (z - 21.5) * 0.7 < 2.5 ? glass : glassD;
      }
      if (nx > 0.5 && z > 22 && z < 27.5 && Math.abs(y) < 8 && Math.abs(y) > 0.8) return glass;
      return z > 20.5 && z < 22 ? silverL : silver;
    });
    // 屋根と虹色の縁
    box(-5, 0, 30.5, 19, 11, 1.8, silverL, (x, y, z, nx, ny, nz) => nz > 0.5 ? silverL : rain[Math.floor((x + y + 60) / 4) % 6]);
    box(-6, 0, 33, 15, 8, 1.2, silver);
    for (let i = 0; i < 4; i++) ell(-17 + i * 8, 0, 35.5, 2.4, 2.4, 2.4, rain[[0, 1, 3, 4][i]]);
    // ボンネット
    box(17, 0, 14, 7, 8, 5, silverL, (x, y, z, nx) => {
      if (nx > 0.5) return Math.floor(y + 20) % 3 === 0 && Math.abs(y) < 6 && z < 17 ? dark : silverL;
      return stripe(z) || silverL;
    });
    for (const y of [-6, 6]) ell(24.3, y, 16.5, 1.4, 2.2, 2.2, Ye);
    box(25, 0, 9.5, 1.6, 10, 1.8, hub);
    // 鼻先の銀の飾り
    rod([21, 0, 19.5], [22, 0, 23], 1.6, 1.2, silverL);
    ell(23.5, 0, 24, 2.2, 1.3, 1.4, silverL);
    // 旗
    const fw = t % 12 < 6 ? 0 : 1;
    line3([10, 9, 31], [10, 9, 45], C("#e4ecf8"));
    hull([[10, 9, 45], [10, 9, 39], [3, 9.4 + fw, 42 + fw], [10, 9.8, 45], [10, 9.8, 39]], R);
    // 房飾り
    for (let i = 0; i < 10; i++) {
      const x = -22 + i * 3.8, s = Math.round(Math.sin(t * Math.PI / 8 + i));
      const c = rain[i % 6][3], a = proj(x, 11.2, 28.5);
      dot(a[0], a[1], c); dot(a[0], a[1] + 1, c); dot(a[0] + s, a[1] + 2, c); dot(a[0] + s, a[1] + 3, c);
    }
    end();
    // 手前の車輪
    for (const x of [-14, 17]) {
      cylY(x, 8, 12, 6, 6.4, tire, (lx, ly, lz, nx, ny, nz) => {
        const dx = lx - x, dz = ly - 8, d = Math.hypot(dx, dz);
        if (Math.abs(nz) < 0.5 || d > 4.2) return tire;
        if (d < 1.4) return Ye;
        const a = Math.atan2(dz, dx) + t * Math.PI / 8;
        return Math.abs(Math.sin(a * 2)) < 0.45 ? dark : hub;
      });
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
return jeepney_iso;
},
function(){
const longhouse_iso = (() => {
  // 北の大きな長屋住居　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 55, K = 1;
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

  const thatch = ramp("#dcab4a"), thatchD = ramp("#b98232"), thatchL = ramp("#f4d272"), dk = ramp("#8a5a26");
  const plank = ramp("#8c5634"), plankL = ramp("#b57844"), plankD = ramp("#633a28"), stone = ramp("#8d8a9e"), grass = ramp("#6fae3c"), grassD = ramp("#4e8c34");
  const inner = flat("#3d2320"), win = [flat("#ff8a20"), flat("#ffd040")];
  function still() {
    ell(0, 0, 0, 29, 20, 1.6, grass, (x, y) => (Math.round(x * 3 + y * 7) % 11 === 0 ? grassD : grass));
  }
  function build(t) {
    const fl = [0, 1, 2, 1, 0, 2][Math.floor(t / 3) % 6], glow = win[t % 12 < 6 ? 0 : 1];
    box(0, 0, 9, 22, 11, 8, plank, (x, y, z, nx, ny) => {
      if (z < 3.5) return stone;
      if (ny > 0.5) {
        const d = Math.hypot(x, Math.max(0, z - 10));
        if (d < 5.2 && z < 16) {
          const h = 5 + fl * 1.3 - Math.abs(x) * 1.1;
          return z < 2 + h * 0.5 ? flat("#ffd040") : z < 2 + h ? flat("#ff8a20") : z < 3.5 + h ? flat("#c8361e") : inner;
        }
        if (d < 7 && z < 17) return plankL;
        for (const wx of [-15, 15]) if (Math.abs(x - wx) < 3.5 && z > 6 && z < 13) return Math.abs(x - wx) < 0.7 || Math.abs(x - wx) > 2.6 || z > 12 || z < 7 ? inner : glow;
      }
      if (nx > 0.5 && Math.abs(y) < 3.5 && z > 7 && z < 13) return Math.abs(y) > 2.4 || z > 12 || z < 8 ? inner : glow;
      const u = Math.floor((ny > 0.5 ? x : y) + 40) % 5;
      return u === 0 ? plankD : u === 1 ? plankL : plank;
    });
    // 舟を伏せた形の茅屋根
    ell(0, 0, 15, 27, 15, 17, thatch, (x, y, z) => {
      const low = 17 - 6 * (x * x) / 700;
      if (z < low) return null;
      if (z < low + 2) return dk;
      if (Math.abs(y) < 1.4) return thatchL;
      const band = Math.floor(z - x * x / 160 + 30) % 5, straw = (Math.floor(x * 2 + z) % 5 + 5) % 5;
      return band === 0 ? dk : straw === 0 ? thatchL : straw === 2 ? thatchD : thatch;
    });
    // 両端の組み木
    for (const s of [-1, 1]) {
      rod([s * 24, -6, 19], [s * 26, 5, 31], 1.3, 1.3, plankL);
      rod([s * 24, 6, 19], [s * 26, -5, 31], 1.3, 1.3, plankD);
    }
    box(6, 0, 31, 4.5, 3.5, 2, plankD, (x, y, z, nx, ny, nz) => nz > 0.5 && Math.abs(x - 6) < 3 && Math.abs(y) < 2 ? inner : plank);
    const q = proj(6, 0, 34);
    for (let k = 0; k < 4; k++) {
      const p = ((t + k * 12) % 48) / 48;
      puff(q[0] + p * 12 + Math.sin(p * 7) * 2, q[1] - p * 13, 1.6 + Math.sin(p * Math.PI) * 2.2, C(p < 0.5 ? "#eeeef6" : "#c9c7d6"), C("#85849a"));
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
return longhouse_iso;
},
function(){
const split_bill_iso = (() => {
  // 割り勘の計算　12fps・60コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 60, OX = 37, OY = 56, K = 0.95;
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

  const paper = ramp("#f4f2ec", 0.3), paperS = flat("#d6d2cc"), ink = flat("#8d8a9a"), skin = ramp("#ffd9b4", 0.38), cheek = C("#ff8a8a"), eye = C("#251728");
  const body = [ramp("#e2506a"), ramp("#3a8cd8"), ramp("#9862cc")], tag = body.map(r => flat(["#e2506a", "#3a8cd8", "#9862cc"][body.indexOf(r)]));
  const gold = ramp("#ffcb30", 0.45), goldD = ramp("#d89418"), green = ramp("#34b556");
  function still() {}
  function build(tt) {
    const t = (tt + 27) % 60;
    const split = t < 8 ? 0 : t < 16 ? (t - 8) / 8 : t < 56 ? 1 : (60 - t) / 4;
    const gap = split * 4;
    for (let i = 0; i < 3; i++) {
      const x0 = -18 + i * 12 + (i - 1) * gap, lens = [i === 2 ? 6 : 9, i === 0 ? 5 : 8, 10];
      const paint = (x, y, z, nx, ny) => {
        if (ny < 0.5) return paper;
        const u = x - x0 - 6;
        if (z > 35 && z < 38 && Math.abs(u) < 4.5) return ink;
        if (Math.abs(z - 31) < 0.8 && u > -4.5 && u < -4.5 + lens[0]) return ink;
        if (Math.abs(z - 27.5) < 0.8 && u > -4.5 && u < -4.5 + lens[1]) return ink;
        if (z > 22 && z < 25 && Math.abs(u) < 3) return tag[i];
        return u > 5 && !gap ? paper : u > 5 ? paperS : paper;
      };
      group(() => {
        box(x0 + 6, -9, 30, 6, 1.6, 10, paper, paint);
        for (let k = 0; k < 3; k++) ypr(-10.6, -7.4, [[x0 + k * 4, 20.1], [x0 + k * 4 + 4, 20.1], [x0 + k * 4 + 2, 17]], paper);
      });
    }
    const paid = i => t >= 38 + i * 5 && t < 58;
    for (let i = 0; i < 3; i++) {
      const cx = -17 + i * 17, hop = paid(i) && t < 42 + i * 5 ? 2 : 0;
      xf(null, [0, 0, 0], [cx, 8, hop]);
      ell(0, 0, 2.5, 7, 7, 8, body[i], (x, y, z) => z > 0 ? body[i] : null);
      ell(0, 0, 14, 6, 6, 5.6, skin);
      ell(-0.6, -0.6, 17.5, 5.4, 5.4, 3, body[i]);
      for (const s of [-2.6, 2.6]) {
        const q = proj(s, 5.6, 14.5);
        if (paid(i)) { dot(q[0] - 1, q[1], eye); dot(q[0], q[1] - 1, eye); dot(q[0] + 1, q[1], eye); }
        else { dot(q[0], q[1] - 1, eye); dot(q[0], q[1], eye); }
        dot(q[0] + (s < 0 ? -1 : 1), q[1] + 2, cheek);
      }
      end();
    }
    // 硬貨が均等に飛ぶ
    for (let i = 0; i < 3; i++) {
      for (let k = 0; k < 2; k++) {
        const u = (t - 18 - k * 7) / 13;
        if (u < 0 || u > 1) continue;
        const sx = -12 + i * 12 + (i - 1) * gap, ex = -17 + i * 17;
        const x = sx + (ex - sx) * u, y = -6 + 14 * u, z = 24 - 4 * u + 7 * Math.sin(u * Math.PI);
        xf(Rz((t + k) * 0.6), [x, y, z]);
        cylY(x, y - 0.9, y + 0.9, z, 3.6, gold, (lx, ly, lz) => Math.abs(lx - x) < 0.7 && Math.abs(ly - (y - 0.9)) < 2 ? goldD : gold);
        end();
      }
    }
    for (let i = 0; i < 3; i++) {
      if (!paid(i)) continue;
      const cx = -17 + i * 17 + 3, cz = 26;
      cylY(cx, 8, 10.5, cz, 4.6, green);
      line3([cx - 2.5, 10.8, cz + 0.5], [cx - 0.5, 10.8, cz - 1.8], WHITE, 6);
      line3([cx - 0.5, 10.8, cz - 1.8], [cx + 3, 10.8, cz + 2], WHITE, 6);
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
return split_bill_iso;
},
function(){
const soap_foam_net_iso = (() => {
  // 石けんの泡立てネット　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 52, K = 0.9;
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

  const net = ramp("#3492e8"), netD = ramp("#1f66c0"), netL = ramp("#b6e6ff", 0.4), soap = ramp("#ff9cbc"), soapL = ramp("#ffd6e0", 0.35);
  const foam = ramp("#eef6ff", 0.34), water = ramp("#1f66c0");
  function ring(front) {
    group(() => {
      for (let i = 0; i < 40; i++) {
        const a = i * Math.PI / 20;
        if ((Math.cos(a) + Math.sin(a) > 0) !== front) continue;
        const r = 5.4 + 1.1 * Math.abs(Math.sin(a * 7));
        ell(Math.cos(a) * 19, Math.sin(a) * 19, 6, r, r, r, net, (x, y, z) => {
          const u = ((Math.floor(x + y + z) % 4) + 4) % 4, v = ((Math.floor(x - y - z) % 4) + 4) % 4;
          return u === 0 || v === 0 ? netL : u === 2 && v === 2 ? netD : net;
        });
      }
    });
  }
  function still() {
    cyl(0, 0, 0, 3, 17, 17, water);
    ring(false);
    ring(true);
  }
  function build(t) {
    const ph = t * Math.PI * 2 / 48, rub = 4.5 * Math.sin(ph * 3);
    xf(Rz(-0.25 + rub * 0.02), [0, 0, 12], [rub, -rub * 0.3, 0]);
    group(() => {
      box(0, 0, 11, 8, 5, 4, soap);
      ell(-8, 0, 11, 4, 5, 4, soap);
      ell(8, 0, 11, 4, 5, 4, soap);
      box(0, 0, 15.6, 5, 2.6, 0.8, soapL);
    });
    end();
    const grow = 0.72 + 0.3 * (0.5 - 0.5 * Math.cos(ph));
    const list = [[-12, -12, 17, 10], [-18, 0, 12, 7], [0, -18, 12, 7.5], [-3, -11, 24, 6.5], [-13, -2, 22, 6],
      [-19, 12, 9, 4.5], [12, -19, 9, 4.8], [14, 10, 8, 4.8], [2, 18, 8, 4.2], [-9, -12, 29, 4.5]];
    list.forEach(([x, y, z, r], i) => {
      const rr = r * (grow + 0.05 * Math.sin(ph * 2 + i * 2));
      const zz = z - (1 - grow) * (z - 8) * 0.6;
      ell(x, y, zz, rr, rr, rr * 0.92, foam);
      const q = proj(x, y, zz);
      dot(q[0] - rr * 0.45, q[1] - rr * 0.55, WHITE);
    });
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 16) % 48) / 48;
      const x = [10, 68, 62][k] + Math.sin(p * 6) * 2, y = 30 - p * 20;
      puff(x, y, k === 1 ? 3 : 2.2, C("#eef6ff"), C("#3492e8"));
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
return soap_foam_net_iso;
},
function(){
const transform_ribbon_iso = (() => {
  // 変身の光リボン　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 63, K = 0.81;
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

  const base1 = ramp("#b48cf0"), base2 = ramp("#74dcf8", 0.4), Y1 = ramp("#ffd63a", 0.4), Y2 = ramp("#e89a10", 0.4), Yf = flat("#fff39c");
  const strands = [["#a8246c", "#e8408e", "#ff7cb4", "#ffc4de"], ["#1c70b0", "#32acdf", "#74dcf8", "#ccf6ff"]].map(s => s.map(h => flat(h)));
  function still() {
    cyl(0, 0, -3, 0, 24, 24, base1, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return base1;
      const d = Math.hypot(x, y), a = Math.atan2(y, x);
      if (d > 21 || (d > 14 && d < 16.5)) return base2;
      if (d > 16.5 && Math.floor((a + 7) * 5) % 3 === 0) return Yf;
      return base1;
    });
  }
  function build(tt) {
    const t = (tt + 33) % 48;
    const head = Math.min(1, (t + 10) / 30);
    const tail = t < 38 ? 0 : (t - 38) / 10;
    const next = t < 38 ? 0 : (t - 38) / 30;
    const spin = t * Math.PI / 10;
    strands.forEach((c, k) => {
      group(() => {
        for (let u = 0; u < head; u += 0.009) {
          if (u < tail && u >= next) continue;
          const lo = u < next ? 0 : tail, hi = u < next ? next : head;
          const a = u * Math.PI * 3.6 + k * Math.PI - spin, R = 21 - 12 * u;
          const x = R * Math.sin(a), y = R * Math.cos(a), z = 4 + 36 * u;
          const w = 0.8 + 3 * Math.sin(Math.PI * Math.min(1, Math.max(0, (u - lo) / (hi - lo) * 0.85 + 0.08)));
          const front = x + y >= 0;
          ell(x, y, z, 1.7, 1.7, w, c[1], (lx, ly, lz) => !front ? c[0] : lz > z + w * 0.45 ? c[3] : x + y > R * 0.9 ? c[2] : c[1]);
        }
      });
    });
    // 頂点の星（厚みのある立体）
    const b = t < 24 ? 0 : t < 30 ? (t - 24) / 6 : t < 40 ? 1 : Math.max(0, (47 - t) / 7);
    if (b > 0.05 || t >= 20) {
      const R = 5 + 8 * b + (t >= 30 && t < 40 && t % 4 < 2 ? 1 : 0), cz = 47;
      xf(Rz(-Math.PI / 4), [0, 0, cz]);
      group(() => {
        const pt = (i, r) => { const a = i * Math.PI / 5; return [r * Math.sin(a), cz + r * Math.cos(a)]; };
        for (let i = 0; i < 10; i += 2) ypr(-2.2, 2.2, [pt(i, R), pt(i + 1, R * 0.5), pt(i - 1, R * 0.5), [0, cz]], Y1, (x, y, z, nx, ny) => ny > 0.5 ? (Math.hypot(x, z - cz) < R * 0.3 ? Yf : Y1) : Y2);
      });
      end();
    }
    if (t >= 28 && t < 46) {
      const r = 9 + (t - 28) * 0.9, c = proj(0, 0, 47);
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI / 5 + 0.3, x = c[0] + Math.cos(a) * r, y = c[1] + Math.sin(a) * r * 0.6;
        if (x > 9 && x < 71 && y > 9) spark(x, y, i % 2 ? 1 : 2, C("#fff39c"), C(["#ffd63a", "#ff7cb4", "#32acdf", "#b48cf0"][i % 4]));
      }
    }
    for (let k = 0; k < 5; k++) {
      const p = ((tt + k * 10) % 24) / 24;
      if (p < 0.6) spark([13, 66, 18, 63, 61][k], [50, 40, 26, 58, 17][k] - p * 8, p < 0.3 ? 2 : 1, WHITE, C(k % 2 ? "#32acdf" : "#e8408e"));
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
return transform_ribbon_iso;
},
function(){
const puffball_iso = (() => {
  // 煙を吐くホコリタケ　12fps・48コマ（2:1アイソメトリック立体）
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

  const white = ramp("#f4ecd8", 0.42), stem = ramp("#ded0b8", 0.45), wart = flat("#fffcf0"), wartD = ramp("#b9a896", 0.4);
  const mossA = ramp("#62a638"), mossB = ramp("#3c7e30"), mossC = ramp("#98cc4a"), holeC = flat("#6a4a30"), rim = ramp("#8a6a3c"), water = ramp("#7cccf8", 0.45);
  const moss = base => (x, y, z) => { const h = ((Math.round(x * 2.3) * 7 + Math.round(y * 1.7) * 13 + Math.round(z) * 5) % 9 + 9) % 9; return h === 0 ? mossC : h === 3 ? mossB : base; };
  function still() {
    ell(0, 0, 0, 24, 24, 6, mossA, moss(mossA));
    for (const [x, y] of [[-17, 6], [6, -17], [17, 8], [6, 18], [-6, 17], [17, -6], [-12, -12]]) ell(x, y, 2, 7, 7, 4.5, mossB, moss(mossB));
  }
  function shroom(x, y, r, sq, hr) {
    cyl(x, y, 3, 3 + r * 0.8, r * 0.5, r * 0.55, stem);
    const cz = 4 + r * 1.2 - sq * 0.5, rx = r + sq * 0.6, rz = r * 0.94 - sq * 0.8;
    ell(x, y, cz, rx, rx, rz, white, (lx, ly, lz) => {
      const gx = Math.floor((lx - x + 40) / 3), gz = Math.floor((lz - cz + 40) / 3), gy = Math.floor((ly - y + 40) / 3);
      return (gx * 3 + gy * 5 + gz * 7) % 6 === 0 && lz < cz + rz * 0.8 ? wartD : white;
    });
    cyl(x, y, cz + rz - 1.6, cz + rz + 0.8, hr + 1.6, hr + 1, rim, (lx, ly, lz, nx, ny, nz) => nz > 0.5 && Math.hypot(lx - x, ly - y) < hr ? holeC : rim);
    return [x, y, cz + rz];
  }
  function build(t) {
    const hitS = t >= 14 && t < 20 ? [2, 2, 1.4, 1, -1, 0][t - 14] : 0;
    shroom(-5, 14, 7.5, 0, 1.8);
    shroom(14, -5, 7, 0, 1.6);
    const top = shroom(-4, -4, 12, hitS, 3);
    for (const [x, y] of [[13, 13], [-18, 17], [18, -16]]) ell(x, y, 3, 4, 4, 3, mossC, moss(mossC));
    const q = proj(top[0], top[1], top[2]);
    if (t < 14) {
      const y = 4 + t * t * 0.11;
      puff(q[0], y + 3, 2.6, C("#7cccf8"), C("#2f86d8"));
      dot(q[0], y, C("#2f86d8")); dot(q[0], y - 1, C("#2f86d8"));
      dot(q[0] - 1, y + 2, WHITE);
    } else if (t < 19) {
      const s = t - 13;
      for (const d of [-1, 1]) puff(q[0] + d * (3 + s * 2.2), q[1] - s * 2 + s * s * 0.3, 1, C("#7cccf8"), C("#2f86d8"));
    }
    if (t >= 16) {
      for (let k = 0; k < 7; k++) {
        const p = (t - 16 - k * 3) / 18;
        if (p < 0 || p > 1) continue;
        puff(q[0] + Math.sin(k * 2.4) * p * 14, q[1] - 2 - p * 17, 2 + Math.sin(p * Math.PI) * 3, C(p < 0.5 ? "#f0e0ac" : "#dcc486"), C(p < 0.7 ? "#bc9c5c" : "#8a6a3c"));
      }
    }
    for (let k = 0; k < 10; k++) {
      const p = ((t + k * 11) % 48) / 48;
      dot(q[0] + Math.sin(k * 1.7) * (6 + p * 18), q[1] - 2 - p * 17 + (k % 3) * 3, C(k % 2 ? "#bc9c5c" : "#8a6a3c"));
    }
    for (const [x, y, z, o] of [[-5, 14, 21, 3], [14, -5, 20, 15]]) {
      const p = ((t + o) % 24) / 24, s = proj(x, y, z);
      if (p < 0.7) puff(s[0] + p * 3, s[1] - 2 - p * 9, 1 + p * 1.5, C("#f0e0ac"), C("#bc9c5c"));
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
return puffball_iso;
},
function(){
const reload_ring_iso = (() => {
  // 装填中の円形ゲージ　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 48, K = 0.93;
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

  const off = ramp("#44445e"), on = ramp("#d8dcf0", 0.45), green = ramp("#34d064", 0.45), flash = flat("#ffffff"), flashD = flat("#a8ffb0");
  const core = ramp("#2e2e48"), seat = ramp("#6a6a88"), brass = ramp("#f4bc34"), brassD = ramp("#c8821c"), copper = ramp("#e07840"), tick = flat("#28283e");
  function still() {
    cyl(0, 0, -1, 2, 19, 19, core);
    tube(0, 0, 2, 6, 7.5, 12, seat);
  }
  function build(tt) {
    const t = (tt + 20) % 48;
    const fill = Math.min(1, t / 30), done = t >= 30 && t < 46, fl = t === 30 || t === 31;
    tube(0, 0, -1, 6, 19, 26, off, (x, y) => {
      const a = ((Math.atan2(y, x) + Math.PI * 0.75) / (Math.PI * 2) + 2) % 1;
      if (Math.abs((a * 12) % 1 - 0.5) > 0.45 && !fl) return tick;
      if (done) return fl ? (Math.hypot(x, y) < 22 ? flashD : flash) : green;
      return t < 46 && a <= fill ? on : off;
    });
    let lift = 9;
    if (t >= 30 && t < 33) lift = 9 - (t - 29) * 3;
    else if (t >= 33 && t < 46) lift = t === 34 ? 1 : 0;
    const z = 4 + lift;
    cyl(0, 0, z, z + 3, 7.4, 7.4, brass);
    cyl(0, 0, z + 3, z + 5, 5.6, 5.6, brassD);
    cyl(0, 0, z + 5, z + 21, 6.8, 6.8, brass, (x, y, lz, nx, ny) => { const a = Math.atan2(ny, nx); return a > 1.3 && a < 1.65 ? flash : brass; });
    group(() => {
      cyl(0, 0, z + 21, z + 27, 6.4, 4.6, copper);
      ell(0, 0, z + 27, 4.6, 4.6, 6, copper);
    });
    if (t >= 32 && t < 37) {
      const s = t - 31;
      for (const d of [-1, 1]) {
        line(40 + d * (10 + s), 46, 40 + d * (13 + s), 46 - s, C("#ffe680"));
        dot(40 + d * (10 + s), 50, WHITE);
        dot(40 + d * (11 + s), 51, C("#ffe680"));
      }
    }
    if (done && !fl) {
      if (t % 8 < 5) spark(13, 19, 3, C("#a8ffb0"), C("#34d064"));
      if (t % 8 > 2) spark(67, 63, 2, C("#a8ffb0"), C("#34d064"));
    }
    if (!done && t > 1 && t < 30) {
      const a = fill * Math.PI * 2 - Math.PI * 0.75, q = proj(Math.cos(a) * 22.5, Math.sin(a) * 22.5, 7);
      spark(q[0], q[1], 2, WHITE, C("#ffe680"));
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
return reload_ring_iso;
},
function(){
const lasso_loop_iso = (() => {
  // 牧童の投げ縄　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 39, OY = 56, K = 0.96;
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

  const ropeA = ramp("#e8c470"), ropeB = ramp("#c99a44"), ropeC = ramp("#9a6c2c"), glove = ramp("#a85a30"), gloveD = ramp("#7a3c24"), shirt = ramp("#ee5048"), cuff = ramp("#c02c34"), knotC = ramp("#c99a44");
  function rope(pts, r, shift) {
    let len = 0;
    group(() => {
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.ceil(d / (r * 0.8)));
        for (let j = 0; j < n; j++) {
          const k = j / n, v = (((len + k * d - shift) % 7) + 7) % 7;
          ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, v < 2.4 ? ropeA : v < 4.7 ? ropeB : ropeC);
        }
        len += d;
      }
    });
  }
  function still() {}
  function build(t) {
    const ph = t * Math.PI / 8;
    let cx = -2, cy = -2, cz = 36, rr = 18;
    if (t < 32) {
      cx += 2 * Math.cos(ph); cy += 2 * Math.sin(ph);
    } else {
      const u = t - 32;
      const fly = [[1, -2, 35, 17], [4, -2, 32, 15], [8, -1, 28, 13], [11, 0, 24, 11], [13, 1, 21, 8], [14, 1, 19, 5.5], [14, 1, 19, 4.5], [13, 1, 19, 4.5], [11, 0, 22, 7], [7, -1, 27, 11], [3, -2, 31, 14], [0, -2, 34, 17]];
      const k = u < 8 ? u : 8 + Math.floor((u - 8) / 2);
      [cx, cy, cz, rr] = fly[Math.min(11, k)];
    }
    const spin = t < 32 ? ph : ph * 0.5, knot = t < 32 ? spin : Math.PI * 0.8;
    const kp = [cx + rr * Math.cos(knot), cy + rr * Math.sin(knot), cz];
    const hand = [-12, 12, 17];
    // 手元の束
    for (let k = 0; k < 3; k++) {
      const pts = [];
      for (let i = 0; i <= 16; i++) {
        const a = i * Math.PI / 8;
        pts.push([-4 + (10 - k) * Math.cos(a), 14 + (10 - k) * Math.sin(a), 1 + k * 2.4]);
      }
      rope(pts, 1.3, t * 0.5);
    }
    rope([[-6, 6, 5], [-10, 12, 9], hand], 1.2, t);
    rope([hand, [(hand[0] + kp[0]) / 2, (hand[1] + kp[1]) / 2, (hand[2] + kp[2]) / 2 - 5], kp], 1.3, t * 2);
    const loop = [];
    for (let i = 0; i <= 32; i++) {
      const a = i * Math.PI / 16;
      loop.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a), cz]);
    }
    rope(loop, 1.8, t * 2.5);
    ell(kp[0], kp[1], kp[2], 3, 3, 3, knotC);
    // 革手袋の手
    rod([-25, 14, 4], [-17, 12, 13], 4.6, 4, shirt);
    rod([-17, 12, 13], [-15, 12, 15], 4.3, 4.3, cuff);
    group(() => {
      ell(-12, 12, 17, 4.6, 4.6, 4, glove);
      for (let k = 0; k < 3; k++) rod([-9, 9 + k * 3, 19], [-8, 9 + k * 3, 15], 1.5, 1.4, gloveD);
      rod([-12, 9, 19], [-9, 8, 22], 1.6, 1.3, glove);
    });
    if (t >= 37 && t < 41) {
      const q = proj(14, 1, 19);
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + 0.5, r = 10 + (t - 37);
        spark(q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r * 0.7, 1, WHITE, C("#c99a44"));
      }
    }
    if (t < 32) {
      for (let k = 0; k < 14; k++) {
        const a = spin - 0.5 - k * 0.07;
        if (k % 5 < 3) dot3(cx + (rr + 4) * Math.cos(a), cy + (rr + 4) * Math.sin(a), cz, C("#b9a890"));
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
return lasso_loop_iso;
}
]);
