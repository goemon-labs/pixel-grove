window.pixelBatch("5571-iso",[
function(){
const speed_skate_iso = (() => {
  // スピードスケートの滑走　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 50, K = 1;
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

  const suit = ramp("#f8581c"), suitL = ramp("#ff8a30"), suitD = ramp("#cc3018"), navy = ramp("#3458c0"), navyD = ramp("#1e3484"), skin = ramp("#ffd2a8", 0.4), visor = ramp("#6c94e8"), ice = ramp("#c0e4fa", 0.28), iceL = flat("#ffffff"), iceS = ramp("#7cb8e8", 0.4), blade = ramp("#e4ecfa", 0.4), white = flat("#ffffff");
  function still() {}
  function build(t) {
    const ph = t * Math.PI * 2 / 24 + Math.PI / 2, s = Math.sin(ph), bob = Math.abs(Math.cos(ph)) * 1.4;
    vpr(-4, 0, [[-24, -10], [20, -10], [26, -5], [26, 6], [20, 11], [-24, 11], [-28, 6], [-28, -5]], iceS, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return iceS;
      const u = ((x + t * 3 + Math.floor((y + 20) / 5) * 13) % 24 + 24) % 24;
      return u < 6 && Math.abs(((y + 20) % 5) - 2.5) < 0.6 ? iceL : ice;
    });
    const hip = [-4, 0, 21 + bob], sho = [9, 0, 27 + bob];
    const leg = (e, sg) => {
      const foot = [5 - e * 23, sg * (4 + e * 6), 4 + e * 3];
      const knee = [7 - e * 17, sg * (4 + e * 2), 13 + bob - e];
      const c = sg > 0 ? navy : navyD;
      rod([hip[0], sg * 3, hip[2] - 1], knee, 4.6, 3, sg > 0 ? suit : suitD);
      rod(knee, foot, 2.8, 1.9, c);
      rod([foot[0] - 1, foot[1], foot[2]], [foot[0] + 4, foot[1], foot[2] - 0.6], 2.4, 1.9, sg > 0 ? suit : suitD);
      box(foot[0] + 1.5, foot[1], foot[2] - 3.4, 6.6, 0.8, 0.9, blade);
      box(foot[0] + 1.5, foot[1], foot[2] - 2.2, 1.4, 0.7, 1, navyD);
    };
    const arm = (swing, sg) => {
      const el = [sho[0] - 6 + swing * 7, sg * 10, sho[2] - 6 + Math.abs(swing) * 2];
      const hand = [el[0] - 4 + swing * 8, sg * 11, el[2] - 4 + swing * swing * 3 - (swing < 0 ? 2 * swing : 0)];
      rod([sho[0] - 1, sg * 5.5, sho[2]], el, 2.9, 2.1, sg > 0 ? suit : suitD);
      rod(el, hand, 2.1, 1.7, sg > 0 ? suitL : suitD);
      ell(hand[0], hand[1], hand[2], 2.3, 2.3, 2.3, sg > 0 ? navy : navyD);
    };
    const a = 0.5 + 0.5 * s;
    arm(-s, -1);
    leg(1 - a, -1);
    ell(hip[0], 0, hip[2], 6, 6, 5.6, navy);
    rod(hip, sho, 5.6, 6, suit, (x, y, z) => z - hip[2] - (x - hip[0]) * 0.46 < -2.5 ? navyD : z - hip[2] - (x - hip[0]) * 0.46 > 3.5 ? suitL : suit);
    leg(a, 1);
    const hx = 15, hz = 34 + bob;
    group(() => {
      ell(hx, 0, hz, 7.4, 7, 7, suit, (x, y, z) => {
        const u = x - hx, v = z - hz;
        if (u > 2 && v < 2.4 && v > -1.4) return u > 4 && y > 2 && v > 0.6 ? white : visor;
        if (u > 2.5 && v <= -1.4) return skin;
        if (Math.abs(v - 4 + u * 0.3) < 0.9) return white;
        return suit;
      });
    });
    arm(s, 1);
    // 蹴り上げる氷の粉
    for (let k = 0; k < 16; k++) {
      const p = ((t + k * 3) % 12) / 12;
      const q = proj(-10 - p * 17 + (k % 4) * 1.5, (k % 2 ? 1 : -1) * (6 + p * 4), 1 + Math.sin(p * Math.PI) * (3 + (k % 5) * 2.6));
      if (k % 3 === 0) puff(q[0], q[1], 1, WHITE, C("#7cb8e8"));
      else dot(q[0], q[1], C(k % 2 ? "#7cb8e8" : "#70789c"));
    }
    for (let k = 0; k < 3; k++) {
      const x = 14 - ((t * 2 + k * 4) % 12), y = 19 + k * 6;
      line(x, y - 3, x + 6, y, C(k % 2 ? "#ffd834" : "#7cb8e8"));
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
return speed_skate_iso;
},
function(){
const bobotie_iso = (() => {
  // 南アフリカのボボティ　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 50, K = 1;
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

  const dish = ramp("#2484a8"), dishL = ramp("#50b4cc", 0.45), dishD = ramp("#17567c"), meat = ramp("#a85424"), meatL = ramp("#d07c30"), meatD = ramp("#7c3418");
  const egg = ramp("#ffcc30", 0.38), eggD = ramp("#f4ac18", 0.4), brown = ramp("#d8860c"), eggL = ramp("#ffe46c", 0.3), leafA = ramp("#72b04c"), leafB = ramp("#3c7e30"), vein = C("#245c2c"), rimW = ramp("#eef4fa", 0.3);
  const oct = (hx, hy, c) => [[-hx + c, -hy], [hx - c, -hy], [hx, -hy + c], [hx, hy - c], [hx - c, hy], [-hx + c, hy], [-hx, hy - c], [-hx, -hy + c]];
  function still() {
    vpr(0, 6, oct(19, 18, 6), dish, (x, y, z) => z < 1.6 ? dishD : z > 4 && z < 5 ? dishL : dish);
    for (const s of [-1, 1]) box(s * 20, 0, 5, 3, 5.5, 1.6, dishL);
    vpr(6, 8, oct(20, 19, 6.5), rimW);
    vpr(8, 11.5, oct(17, 16, 5), meat, (x, y, z) => {
      const h = ((Math.round(x * 1.3) * 7 + Math.round(y * 1.3) * 11 + Math.round(z) * 5) % 7 + 7) % 7;
      return h === 0 ? meatL : h === 3 ? meatD : meat;
    });
    vpr(11.5, 14.5, oct(17, 16, 5), egg, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return eggD;
      for (const [sx, sy, r] of [[-10, 2, 4], [8, 7, 5], [6, -9, 3.5], [-6, 10, 3], [12, -3, 3]]) {
        const d = Math.hypot(x - sx, y - sy);
        if (d < r * 0.5) return brown;
        if (d < r) return eggD;
      }
      return egg;
    });
  }
  function build(t) {
    const ph = t * Math.PI * 2 / 48;
    [[-8, -2, 0], [9, 2, 16], [-4, 9, 32], [2, -9, 8]].forEach(([x, y, k]) => {
      const p = ((t + k) % 24) / 24;
      if (p < 0.75) {
        const r = 1.4 + p * 3.4;
        ell(x, y, 14 + p * 1.5, r, r, r * 0.7, eggL);
        const q = proj(x, y, 14 + p * 1.5 + r * 0.7);
        dot(q[0] - 1, q[1] + 1, WHITE);
      } else {
        const q = proj(x, y, 17);
        dot(q[0] - 4, q[1], eggL[4]); dot(q[0] + 4, q[1], eggL[4]);
      }
    });
    const leaf = (cx, cy, a, len, z) => {
      const ux = Math.cos(a), uy = Math.sin(a), P = (l, w, h) => [cx + ux * l - uy * w, cy + uy * l + ux * w, z + h];
      group(() => {
        hull([P(-len, 0, 0), P(-len * 0.4, 4, 0), P(len * 0.3, 3.6, 0), P(len, 0, 0), P(len * 0.3, -3.6, 0), P(-len * 0.4, -4, 0), P(-len * 0.3, 0, 2), P(len * 0.4, 0, 2)], leafA,
          (x, y) => ((x - cx) * -uy + (y - cy) * ux) > 0 ? leafB : leafA);
      });
      line3(P(-len - 2, 0, 1.5), P(len * 0.7, 0, 2.4), vein, 4);
    };
    leaf(-2, 2, -0.35, 10, 15);
    leaf(3, -3, -1.9, 8.5, 15.6);
    // 湯気
    for (let k = 0; k < 3; k++) {
      const x0 = 24 + k * 16, top = k === 1 ? 7 : 12;
      for (let y = top; y <= 29; y++) {
        if ((y + t + k * 5) % 16 > 11) continue;
        const x = x0 + Math.sin(y * 0.45 + ph * 4 + k * 2) * 2.4;
        dot(x - 1, y, C("#8c92ac"));
        dot(x, y, C("#eef4fa"));
        dot(x + 1, y, C("#eef4fa"));
        dot(x + 2, y, C("#8c92ac"));
      }
    }
    if (t % 24 < 8) spark(10, 43, 2, WHITE, C("#c8d4e4"));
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
return bobotie_iso;
},
function(){
const egg_cooker_iso = (() => {
  // 蒸気のゆで卵器　12fps・48コマ（2:1アイソメトリック立体）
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

  const body = ramp("#38b8b8"), bodyL = ramp("#72dcd4", 0.45), bodyD = ramp("#1f8c94"), trim = ramp("#c0f8ec", 0.35), plate = ramp("#9ca2bc"), panel = ramp("#565a76"), plateL = ramp("#dce0f2", 0.35);
  const shell = ramp("#f6e0bc", 0.36), lampOn = ramp("#ff3c30", 0.4), lampOff = ramp("#7c2430"), cream = flat("#ffe050"), slot = flat("#e0e6f4"), dk = flat("#14606c");
  function still() {
    cyl(0, 0, -2, 2, 19, 21, bodyD);
    cyl(0, 0, 2, 14, 21, 21, body, (x, y, z) => z > 11.5 ? trim : body);
    tube(0, 0, 14, 16, 17, 21, bodyL);
    cyl(0, 0, 13, 14, 18, 18, plate);
    box(14, 14, 7, 6.5, 6.5, 4.4, plateL);
  }
  function build(t) {
    const on = t % 24 < 14;
    xf(Rz(-Math.PI / 4), [14, 14, 7]);
    box(14, 20.6, 7, 6.6, 1.6, 4, panel);
    ell(11, 22.4, 7, 2.8, 1.6, 2.8, on ? lampOn : lampOff);
    for (let k = 0; k < 3; k++) line3([15, 22.5, 5 + k * 2], [19, 22.5, 5 + k * 2], slot[0], 5);
    const lq = proj(11, 23, 7);
    end();
    dot(lq[0] - 1, lq[1] - 1, on ? WHITE : lampOn[3]);
    if (on) for (const [dx, dy] of [[-5, 0], [0, -5], [0, 5], [5, -4]]) dot(lq[0] + dx, lq[1] + dy, cream[0]);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + 0.5, x = Math.cos(a) * 11.5, y = Math.sin(a) * 11.5;
      const j = Math.floor((t + i * 7) / 3) % 8 === 0 ? 1 : 0;
      cyl(x, y, 14, 16, 5, 5.4, plate);
      ell(x, y, 21 + j, 5, 5, 7, shell);
      const q = proj(x, y, 26 + j);
      dot(q[0] - 2, q[1] + 1, WHITE);
    }
    // 透明な丸ふた（輪郭と反射だけを重ねる）
    const c = proj(0, 0, 16), R = 20;
    for (let a = Math.PI; a <= Math.PI * 2; a += 0.012) {
      const x = c[0] + Math.cos(a) * R * 1.41, y = c[1] + Math.sin(a) * R * 1.35;
      dot(x, y, C("#5c90bc"));
      dot(x - Math.cos(a) * 1.2, y - Math.sin(a) * 1.2, C("#d4ecfa"));
    }
    for (let a = 0; a <= Math.PI; a += 0.02) dot(c[0] + Math.cos(a) * R * 1.3, c[1] + Math.sin(a) * R * 0.66, C("#9cc8e8"));
    for (let a = 3.5; a < 4.35; a += 0.025) {
      dot(c[0] + Math.cos(a) * R * 1.23, c[1] + Math.sin(a) * R * 1.17, WHITE);
      dot(c[0] + Math.cos(a) * R * 1.19, c[1] + Math.sin(a) * R * 1.13, WHITE);
    }
    for (let a = 5.45; a < 5.95; a += 0.025) dot(c[0] + Math.cos(a) * R * 1.23, c[1] + Math.sin(a) * R * 1.17, C("#9cc8e8"));
    cyl(0, 0, 41.5, 46, 4.6, 4, body, (x, y, z, nx, ny, nz) => nz > 0.5 ? (Math.hypot(x, y) < 2.2 ? dk : bodyL) : body);
    const v = proj(0, 0, 47);
    for (let k = 0; k < 6; k++) {
      const p = ((t + k * 8) % 48) / 48, side = k % 2 ? 1 : -1;
      puff(v[0] + side * p * 20 + Math.sin(p * 8 + k) * 2, v[1] - 1 - Math.sin(p * Math.PI) * 5 + p * 5, 1.2 + p * 2.6, C("#d4ecfa"), C("#5c90bc"));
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
return egg_cooker_iso;
},
function(){
const ink_cartridge_iso = (() => {
  // 万年筆の替えインク筒　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 55, K = 0.82;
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

  const glass = ramp("#d8e8f8", 0.35), glassD = ramp("#a8c4e0", 0.4), inkA = ramp("#2a54e0"), inkB = ramp("#1a2ea8"), inkL = flat("#a4c4ff"), metal = ramp("#9ca2bc"), metalL = ramp("#e0e6f4", 0.45), shine = flat("#ffffff");
  const wood = ramp("#c08a52"), woodL = ramp("#e0b478", 0.45), bub = ramp("#a4c4ff", 0.3);
  function still() {
    for (const s of [-1, 1]) box(s * 13, -s * 13, 2, 8, 8, 2.4, wood, (x, y, z, nx, ny, nz) => nz > 0.5 && Math.hypot(x - s * 13, y + s * 13) < 6.6 ? woodL : wood);
  }
  function glassBody(x, y, z0, z1, level, t) {
    const wave = lx => z0 + level + Math.sin((lx - x) * 0.7 + t * Math.PI / 8 + x) * 0.8;
    group(() => {
      cyl(x, y, z0, z1, 6.6, 6.6, glass, (lx, ly, lz, nx, ny) => {
        const a = Math.atan2(ny, nx), w = wave(lx);
        if (a > 1.75 && a < 2.05 && lz > z0 + 3 && lz < z1 - 2) return shine;
        if (lz < w) return a > 1.4 ? inkA : inkB;
        if (lz < w + 1.6) return inkL;
        return a > -0.2 && a < 0.3 ? glassD : glass;
      });
      ell(x, y, z0, 6.6, 6.6, 2.2, inkA);
    });
  }
  function build(t) {
    for (const [s, level] of [[-1, 24], [1, 19]]) {
      const x = s * 13, y = -s * 13;
      glassBody(x, y, 5, 33, level, t);
      cyl(x, y, 33, 36, 5.2, 5.2, metal);
      cyl(x, y, 36, 40, 3.2, 3.2, metalL);
    }
    // 中央の一本は口を下にして浮かぶ
    glassBody(0, 0, 30, 56, 19, t);
    ell(0, 0, 56, 6.6, 6.6, 2.4, glass);
    cyl(0, 0, 27, 30.5, 5.2, 5.2, metal);
    cyl(0, 0, 23.5, 27, 3.2, 3.2, metalL);
    for (let k = 0; k < 4; k++) {
      const p = ((t + k * 12) % 48) / 48;
      const q = proj(Math.sin(p * 10 + k * 2) * 1.6 + 4.7, 4.7, 33 + p * 13);
      puff(q[0], q[1], k % 2 ? 1 : 1.9, C("#e8f2ff"), C("#a4c4ff"));
    }
    const u = t % 24;
    if (u < 8) {
      const r = 1 + u * 0.25;
      ell(0, 0, 23 - r, r, r, r + 0.4, inkA);
    } else if (u < 16) {
      const z = 20 - (u - 8) * (u - 8) * 0.34;
      group(() => {
        ell(0, 0, z, 2.7, 2.7, 2.7, inkA);
        cyl(0, 0, z + 1, z + 5.5, 2.3, 0.3, inkA);
      });
      const q = proj(0, 0, z);
      dot(q[0] - 1, q[1] - 1, WHITE);
    }
    const splash = u >= 16 && u < 21, big = splash ? 1.6 : 0;
    cyl(0, 0, -1, 0.6, 7.5 + big, 7.5 + big, inkA, (x, y, z, nx, ny, nz) => nz > 0.5 && Math.hypot(x + 2.5, y - 1) < 1.6 ? inkL : inkA);
    if (splash) {
      const s = u - 15, q = proj(0, 0, 1);
      for (const d of [-1, 1]) {
        puff(q[0] + d * (4 + s * 1.4), q[1] - s + s * s * 0.15, 1, C("#5c8cfa"), C("#2a54e0"));
        dot(q[0] + d * (2 + s), q[1] - 2 - s * 1.6 + s * s * 0.2, C("#5c8cfa"));
      }
    }
    if (t % 16 < 6) spark(23, 14, 2, C("#a4c4ff"), C("#5c8cfa"));
    if (t % 16 > 8) spark(58, 10, 2, C("#a4c4ff"), C("#5c8cfa"));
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
return ink_cartridge_iso;
},
function(){
const road_stud_iso = (() => {
  // 夜道の自発光びょう　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 45, K = 0.88;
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

  const road = ramp("#3a3a52", 0.45), roadL = ramp("#50506c", 0.4), roadD = ramp("#26263a"), side = ramp("#2e2e44"), paint = ramp("#f8c828", 0.4), steel = ramp("#a8b0cc", 0.5), steelL = ramp("#dce4f4", 0.4), steelD = ramp("#7c82a4"), frame = ramp("#4c5070");
  const lampF = [flat("#fff4a8"), flat("#ffffff")], lampOn = [flat("#ffe468"), flat("#ffb030"), flat("#ff7c14")], lampOff = [ramp("#c44c10"), ramp("#7c2c10")];
  const oct = (r, c, z) => [[-r + c, -r, z], [r - c, -r, z], [r, -r + c, z], [r, r - c, z], [r - c, r, z], [-r + c, r, z], [-r, r - c, z], [-r, -r + c, z]];
  function still() {
    box(0, 0, -3, 18, 18, 3, road, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z < -4 ? roadD : side;
      if (Math.abs(x + y) < 2.2 && Math.abs(x - y) > 25) return paint;
      const h = ((Math.round(x) * 37 + Math.round(y) * 91 + Math.round(x * y * 0.3)) % 23 + 23) % 23;
      return h < 3 ? roadL : h < 6 ? roadD : road;
    });
    hull(oct(14.5, 6, 0).concat(oct(14.5, 6, 3)), steelD);
    for (const [x, y] of [[-14, -14], [14, 14], [-15, 13], [13, -15]]) ell(x, y, 0.6, 1.6, 1.6, 1.2, steelD);
  }
  function build(t) {
    const beam = t >= 28 && t < 42, full = t >= 31 && t < 39, on = t % 12 < 7;
    const lamp = (u, z, edge) => {
      if (edge) return frame;
      const d = Math.hypot(u / 8, (z - 8.5) / 4);
      if (full) return d < 0.6 ? lampF[1] : lampF[0];
      if (on) return Math.floor(u + 20) % 4 === 0 ? lampOn[2] : d < 0.5 ? lampOn[0] : d < 0.9 ? lampOn[1] : lampOn[2];
      return Math.floor(u + 20) % 4 === 0 ? lampOff[1] : lampOff[0];
    };
    hull(oct(13, 5.5, 3).concat(oct(8.5, 3.5, 14)), steel, (x, y, z, nx, ny, nz) => {
      if (nz > 0.9 || z > 12.8 || z < 4.2) return steel;
      if (ny > 0.6) return Math.abs(x) < 8 ? lamp(x, z, Math.abs(x) > 6.6 || z > 11.8 || z < 5.2) : steel;
      if (nx > 0.6) return Math.abs(y) < 8 ? lamp(y, z, Math.abs(y) > 6.6 || z > 11.8 || z < 5.2) : steel;
      return steel;
    });
    ell(0, 0, 13.6, 7.2, 7.2, 3.6, steelL);
    for (const [x, y] of [[-12, 0], [0, -12], [12, 8], [8, 12]]) ell(x, y, 3.6, 1.5, 1.5, 1.2, steelL);
    if (on && !beam) {
      for (const [bx, by, dx, dy] of [[-4, 12, -1, 0.5], [4, 12, -0.45, 1], [12, -4, 1, 0.5], [12, 4, 0.45, 1]]) {
        const q = proj(bx, by, 8), a = 8 + (t % 12 < 3 ? 0 : 1);
        line(q[0] + dx * a, q[1] + dy * a, q[0] + dx * (a + 3), q[1] + dy * (a + 3), C("#ffb030"));
      }
    }
    if (beam) {
      const u = (t - 28) / 14;
      for (let k = 0; k < 3; k++) {
        for (let i = 0; i < 15; i++) {
          const x = 8 + i + k * 6, y = 6 + i * 1.05 - k;
          if ((i + t * 2) % 7 < 5) { dot(x, y, C("#f8c828")); dot(x + 1, y, C("#fff4a8")); }
        }
      }
      if (full) {
        const c = proj(0, 0, 11);
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4, l = (i % 2 ? 27 : 30) - (t % 2) * 2;
          for (let k = 22; k <= l; k++) dot(c[0] + Math.cos(a) * k * 1.1, c[1] + Math.sin(a) * k * 0.85, C(k > l - 3 ? "#f8c828" : "#fff4a8"));
        }
        spark(c[0], c[1] - 10, 5, WHITE, C("#fff4a8"));
      }
      spark(18 + u * 44, 36 - Math.sin(u * Math.PI) * 4, full ? 4 : 2, WHITE, C("#fff4a8"));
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
return road_stud_iso;
},
function(){
const pixiu_iso = (() => {
  // 財を食べる瑞獣ひきゅう　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, OX = 40, OY = 50, K = 1;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形（回り順は自由）を axis 方向に a0〜a1 まで押し出す
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, n = pts.length, pl = [], all = [];
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const s = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const nm = [0, 0, 0, 0];
      nm[u] = s * ey / l; nm[v] = -s * ex / l; nm[3] = nm[u] * p[0] + nm[v] * p[1];
      pl.push(nm[0], nm[1], nm[2], nm[3]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[axis] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1;
    pl.push(...top, ...bot);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // world = M * local + t
    tf(M, t) { curM = M || null; curT = M ? (t || [0, 0, 0]) : null; },
    // pivot を中心に回して move だけ動かす
    rot(M, pivot, move) {
      const q = ap(M, pivot), m = move || [0, 0, 0];
      S.tf(M, [pivot[0] - q[0] + m[0], pivot[1] - q[1] + m[1], pivot[2] - q[2] + m[2]]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t = a;
      const sm = curM, st = curT;
      if (sm) { M = mul(sm, M); t = world(a); }
      curM = M; curT = t;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    tube(pts, r0, r1, mat, pat) { // 点列をつなぐ丸い管
      const n = pts.length - 1;
      for (let i = 0; i <= n; i++) {
        const ra = r0 + (r1 - r0) * i / n;
        S.ball(pts[i], ra, mat, pat);
        if (i < n) S.rod(pts[i], pts[i + 1], ra, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
      }
    },
    // ここから下は立体の上に重ねる細部（奥にある分は隠れる）
    line(a, b, c, bias) { const p = world(a), q = world(b); over.push([0, p, q, c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, bias) { over.push([1, world(p), w || 1, c, bias === undefined ? 1.5 : bias]); },
    spark(x, y, r, c1, c2) { over.push([2, x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    sline(x0, y0, x1, y1, c) { over.push([3, x0, y0, x1, y1, c]); },
    spx(x, y, c, w) { over.push([4, x, y, w || 1, c]); },
    back(x, y, c) { over.push([5, x, y, c]); }, // 何もない所にだけ置く点（光のにじみ）
    proj: scr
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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
  function zput(x, y, d, c) {
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return;
    const i = y * size + x;
    if (!col[i] || d >= dep[i]) px[i] = c;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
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
    // 手前の部品の縁に濃い線、外周に輪郭
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of over) {
      if (q[0] === 0) {
        const a = q[1], b = q[2];
        const x0 = OX + K * (a[0] - a[1]) - 0.5, y0 = OY + K * ((a[0] + a[1]) * 0.5 - a[2]) - 0.5;
        const x1 = OX + K * (b[0] - b[1]) - 0.5, y1 = OY + K * ((b[0] + b[1]) * 0.5 - b[2]) - 0.5;
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        const d0 = a[0] + a[1] + a[2], d1 = b[0] + b[1] + b[2];
        for (let i = 0; i <= n; i++) zput(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), d0 + (d1 - d0) * i / n + q[4], q[3]);
      } else if (q[0] === 1) {
        const a = q[1], w = q[2];
        const x = Math.round(OX + K * (a[0] - a[1]) - w / 2), y = Math.round(OY + K * ((a[0] + a[1]) * 0.5 - a[2]) - w / 2);
        for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) zput(x + i, y + j, a[0] + a[1] + a[2] + q[4], q[3]);
      } else if (q[0] === 2) {
        const x = Math.round(q[1]), y = Math.round(q[2]), r = q[3];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[5] : q[4];
          put(x + k, y, c); put(x, y + k, c);
        }
      } else if (q[0] === 3) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[3] - q[1]), Math.abs(q[4] - q[2]))));
        for (let i = 0; i <= n; i++) put(Math.round(q[1] + (q[3] - q[1]) * i / n), Math.round(q[2] + (q[4] - q[2]) * i / n), q[5]);
      } else if (q[0] === 4) {
        const x = Math.round(q[1]), y = Math.round(q[2]);
        for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) put(x + i, y + j, q[4]);
      } else {
        const x = Math.round(q[1]), y = Math.round(q[2]);
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !px[y * size + x]) px[y * size + x] = q[3];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

OX = 46; OY = 57; K = 0.83;
const jade = ramp("#27926a"), jadeHi = ramp("#4cc186"), wing = ramp("#66d2ae"), wingD = ramp("#35a58c");
const rib = ramp("#1b6f66"), pale = ramp("#c4f6dc", 0.45), gold = ramp("#f5bb32"), goldD = ramp("#c9861c"), ivory = ramp("#f4ecd0"), mouth = flat("#7a1630"), tongue = flat("#e8566a"), dark = flat("#251728");

function coin(S, c, spin) {
  const d = [Math.sin(spin) * 1.1, Math.cos(spin) * 1.1, 0];
  S.rod([c[0] - d[0], c[1] - d[1], c[2]], [c[0] + d[0], c[1] + d[1], c[2]], 4.4, 4.4, gold, (x, y) => (Math.abs(x) < 1.2 && Math.abs(y) < 1.6 ? goldD : gold));
}

function build(t, S) {
  const p = t / N, wag = Math.sin(p * TAU * 2), gulp = t % 16;
  const full = gulp >= 9 ? Math.sin((gulp - 9) / 7 * Math.PI) : 0;
  const nod = gulp >= 8 && gulp < 12 ? 1.5 : 0;
  // 尾
  S.tube([[-12, 2, 7], [-19, 7 + wag * 2, 7], [-22, 12 + wag * 3, 11], [-21 - wag, 15 + wag * 3, 18]], 2.6, 2, jade);
  S.ball([-20 - wag, 15 + wag * 4, 22], 4, gold);
  S.ball([-19 - wag, 15 + wag * 4.5, 26], 2.2, gold);
  // 後ろ脚
  for (const s of [-1, 1]) {
    S.ell(-6, s * 8, 10, 8, 5, 8, jade);
    S.ell(-1, s * 10, 2.5, 6.5, 3.6, 2.5, jadeHi);
  }
  // 胴と金の腹
  S.rot(Ry(-0.45), [-3, 0, 14]);
  S.ell(-3, 0, 15, 12 + full * 1.5, 9 + full * 1.5, 9 + full * 1.5, jade);
  S.tf(null);
  S.ell(5.5, 0, 15, 6.5 + full * 2.5, 7.4 + full * 2.5, 9 + full * 1.8, gold, (x, y, z) => (Math.round(z) % 4 === 0 ? goldD : gold));
  // 前脚
  for (const s of [-1, 1]) {
    S.cyl(9, s * 6, 2, 17, 2.9, 3.2, jade);
    S.ell(11, s * 6, 2.3, 4.6, 3.4, 2.4, jadeHi);
    S.dot([15.4, s * 6 + 1, 2], dark[0], 1, 6);
  }
  // 翼
  const lift = Math.sin(p * TAU * 2) * 0.16;
  for (const s of [-1, 1]) {
    S.rot(Rx(s > 0 ? -(0.1 + lift) : 0.55 + lift), [-2, s * 7, 20]);
    const rim = [[3, 20], [-1, 47], [-5, 39], [-12, 47], [-13, 37], [-23, 39], [-16, 30], [-23, 26], [-9, 19], [3, 20]];
    const feather = (x, y, z) => {
      const d = (tx, tz) => { const vx = tx - 1, vz = tz - 21, k = clamp(((x - 1) * vx + (z - 21) * vz) / (vx * vx + vz * vz), 0, 1); return Math.hypot(x - 1 - vx * k, z - 21 - vz * k); };
      if (d(-1, 47) < 1.5) return jade;
      if (d(-12, 47) < 0.9 || d(-23, 39) < 0.9 || d(-23, 26) < 0.9) return rib;
      return pale;
    };
    for (let i = 0; i < rim.length - 1; i++) S.ypr(s * 7 - 1, s * 7 + 1, [[-6, 24], rim[i], rim[i + 1]], pale, feather);
    S.tf(null);
  }
  // たてがみ
  const hz = 30 - nod;
  for (const m of [[5, 0, 37], [2, 6, 33], [2, -6, 33], [2.5, 8, 27], [2.5, -8, 27], [5, 6, 21], [5, -6, 21], [1, 0, 30]]) S.ball([m[0], m[1], m[2] - nod], 4.4, gold);
  // 頭
  S.ell(11, 0, hz, 8.4, 8.6, 8, jade);
  // 一本角
  S.tube([[11, 0, hz + 7], [9, 0, hz + 12], [5, 0, hz + 15]], 2.3, 0.7, gold);
  for (const s of [-1, 1]) S.rod([8, s * 7, hz + 4], [6, s * 10, hz + 11], 2.6, 0.6, jadeHi);
  // 口（金貨を飲むと閉じる）
  const open = gulp < 8 ? 3.6 : gulp < 10 ? 1 : 0;
  S.ell(18, 0, hz - 4.5 - open, 5, 4.8, 2, jadeHi);
  if (open > 1) {
    S.ell(17.5, 0, hz - 3.6, 4.2, 4.2, 1.8, mouth);
    S.ell(19.5, 0, hz - 6, 3, 2.4, 0.8, tongue);
    for (const s of [-1, 1]) S.ell(21.6, s * 2.8, hz - 6, 0.9, 0.9, 1.6, ivory);
  }
  S.ell(18, 0, hz, 5.6, 5.4, 3.2, jadeHi);
  S.ball([23, 0, hz + 1], 1.8, ramp("#17664f"));
  for (const s of [-1, 1]) {
    S.ball([16, s * 5.4, hz + 3], 2.3, ivory);
    S.dot([18, s * 5.8, hz + 3], dark[0], 2, 5);
    S.rod([14.5, s * 7, hz + 6.4], [19, s * 2.6, hz + 5], 1.4, 1, gold);
    S.ball([20, s * 2.4, hz - 2.6], 0.8, ivory);
  }
  // 金貨
  if (gulp < 8) {
    const u = gulp / 8;
    coin(S, [28 - u * 8, -u * 1, 48 - u * u * 24], u * 5);
  }
  S.cyl(20, 13, 0, 2.4, 4.6, 4.6, gold, (x, y) => (Math.hypot(x - 20, y - 13) < 1.5 ? goldD : gold));
  S.cyl(21, 12, 2.4, 4, 4, 4, gold);
  if (full > 0.5) { const q = S.proj([12, -12, 20]); S.spark(q[0], q[1], 2, WHITE, gold[3]); const r = S.proj([10, 16, 10]); S.spark(r[0], r[1], 1, gold[4]); }
  if (t % 24 < 6) { const q = S.proj([22, -8, 46]); S.spark(q[0], q[1], 2, WHITE, gold[3]); }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return pixiu_iso;
},
function(){
const hikeshi_matoi_iso = (() => {
  // 火消しの纏持ち　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, OX = 40, OY = 50, K = 1;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形（回り順は自由）を axis 方向に a0〜a1 まで押し出す
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, n = pts.length, pl = [], all = [];
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const s = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const nm = [0, 0, 0, 0];
      nm[u] = s * ey / l; nm[v] = -s * ex / l; nm[3] = nm[u] * p[0] + nm[v] * p[1];
      pl.push(nm[0], nm[1], nm[2], nm[3]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[axis] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1;
    pl.push(...top, ...bot);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // world = M * local + t
    tf(M, t) { curM = M || null; curT = M ? (t || [0, 0, 0]) : null; },
    // pivot を中心に回して move だけ動かす
    rot(M, pivot, move) {
      const q = ap(M, pivot), m = move || [0, 0, 0];
      S.tf(M, [pivot[0] - q[0] + m[0], pivot[1] - q[1] + m[1], pivot[2] - q[2] + m[2]]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t = a;
      const sm = curM, st = curT;
      if (sm) { M = mul(sm, M); t = world(a); }
      curM = M; curT = t;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    tube(pts, r0, r1, mat, pat) { // 点列をつなぐ丸い管
      const n = pts.length - 1;
      for (let i = 0; i <= n; i++) {
        const ra = r0 + (r1 - r0) * i / n;
        S.ball(pts[i], ra, mat, pat);
        if (i < n) S.rod(pts[i], pts[i + 1], ra, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
      }
    },
    // ここから下は立体の上に重ねる細部（奥にある分は隠れる）
    line(a, b, c, bias) { const p = world(a), q = world(b); over.push([0, p, q, c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, bias) { over.push([1, world(p), w || 1, c, bias === undefined ? 1.5 : bias]); },
    spark(x, y, r, c1, c2) { over.push([2, x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    sline(x0, y0, x1, y1, c) { over.push([3, x0, y0, x1, y1, c]); },
    spx(x, y, c, w) { over.push([4, x, y, w || 1, c]); },
    back(x, y, c) { over.push([5, x, y, c]); }, // 何もない所にだけ置く点（光のにじみ）
    proj: scr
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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
  function zput(x, y, d, c) {
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return;
    const i = y * size + x;
    if (!col[i] || d >= dep[i]) px[i] = c;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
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
    // 手前の部品の縁に濃い線、外周に輪郭
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of over) {
      if (q[0] === 0) {
        const a = q[1], b = q[2];
        const x0 = OX + K * (a[0] - a[1]) - 0.5, y0 = OY + K * ((a[0] + a[1]) * 0.5 - a[2]) - 0.5;
        const x1 = OX + K * (b[0] - b[1]) - 0.5, y1 = OY + K * ((b[0] + b[1]) * 0.5 - b[2]) - 0.5;
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        const d0 = a[0] + a[1] + a[2], d1 = b[0] + b[1] + b[2];
        for (let i = 0; i <= n; i++) zput(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), d0 + (d1 - d0) * i / n + q[4], q[3]);
      } else if (q[0] === 1) {
        const a = q[1], w = q[2];
        const x = Math.round(OX + K * (a[0] - a[1]) - w / 2), y = Math.round(OY + K * ((a[0] + a[1]) * 0.5 - a[2]) - w / 2);
        for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) zput(x + i, y + j, a[0] + a[1] + a[2] + q[4], q[3]);
      } else if (q[0] === 2) {
        const x = Math.round(q[1]), y = Math.round(q[2]), r = q[3];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[5] : q[4];
          put(x + k, y, c); put(x, y + k, c);
        }
      } else if (q[0] === 3) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[3] - q[1]), Math.abs(q[4] - q[2]))));
        for (let i = 0; i <= n; i++) put(Math.round(q[1] + (q[3] - q[1]) * i / n), Math.round(q[2] + (q[4] - q[2]) * i / n), q[5]);
      } else if (q[0] === 4) {
        const x = Math.round(q[1]), y = Math.round(q[2]);
        for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) put(x + i, y + j, q[4]);
      } else {
        const x = Math.round(q[1]), y = Math.round(q[2]);
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !px[y * size + x]) px[y * size + x] = q[3];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

OX = 40; OY = 59; K = 0.95;
const tile = ramp("#59677f"), tileD = ramp("#3b465c"), ridge = ramp("#8593a8"), indigo = ramp("#324a94"), indigoHi = ramp("#4f70bd");
const skin = ramp("#f4b786", 0.45), hair = ramp("#2e2636"), white = ramp("#e4e8f2", 0.4), red = ramp("#d8302c"), wood = ramp("#9a5a2a"), gold = ramp("#f5bb32"), dark = flat("#251728");

function build(t, S) {
  const p = t / N, sw = Math.sin(p * TAU * 2), sw2 = Math.sin(p * TAU * 2 - 1.2);
  // 瓦屋根（棟が横に通る切妻）
  S.xpr(-17, 17, [[-16, 0], [16, 0], [3, 10], [-3, 10]], tile, (x, y, z, nx, ny, nz) => {
    if (nx > 0.5) return Math.abs(y) < 9 - z * 0.6 && z > 1 ? white : tileD;
    const m = ((Math.round(x) % 5) + 5) % 5;
    return m === 0 ? tileD : m === 1 || Math.round(z) % 4 === 0 ? ridge : tile;
  });
  S.box(0, 0, 11, 18, 2.6, 1.6, ridge);
  for (const x of [-18, 18]) S.box(x, 0, 11.6, 1.8, 3.6, 3, tileD);
  // 火消し（屋根の右寄りに立つ）
  S.tf([1, 0, 0, 0, 1, 0, 0, 0, 1], [3, -3, 0]);
  // 脚
  S.tube([[2, -4, 25], [-4, -6, 20], [-6, -6, 14]], 3, 2.2, indigo);
  S.ell(-5, -6, 13.4, 4, 2.6, 1.8, tileD);
  S.tube([[2, 2, 25], [8, 4, 20], [9, 4, 14]], 3.2, 2.3, indigo);
  S.ell(10.5, 4, 13.4, 4.2, 2.6, 1.8, tileD);
  // 半纏
  S.cyl(2, -1, 23, 37, 6.8, 5.4, indigo, (x, y, z) => {
    const u = x - y - 3;
    if (z > 26 && z < 29) return red;
    if (x + y > 1 && Math.abs(Math.abs(u) - (z - 29) * 0.55) < 0.9 && z > 29) return white;
    if (z < 25) return Math.round(x - y) % 3 === 0 ? white : indigo;
    return (Math.round(x * 0.9) + Math.round(z)) % 4 === 0 ? indigoHi : indigo;
  });
  // 頭とはちまき
  S.ball([3, -1, 42.5], 6, skin);
  S.ell(1.4, -2.6, 46.4, 6.2, 6.2, 3.8, hair);
  S.cyl(3, -1, 44.6, 46.6, 6.3, 6.1, white);
  S.tube([[-3, -3, 44.6], [-8, -4, 44 + sw], [-11, -4, 41 + sw * 2]], 1.4, 0.8, white);
  for (const q of [[8.6, 0.4], [6, 3.8]]) { S.dot([q[0], q[1], 42.8], dark[0], 2, 6); }
  S.line([8, 2.4, 39.2], [7, 3.8, 39.2], hex("#8a2a24"), 6);
  // 纏の柄
  const hx = 8, hy = 9, hz = 30;
  const top = [1 + sw * 2, 23 - sw * 4, 52 - Math.abs(sw) * 2];
  const at = u => [hx + (top[0] - hx) * u, hy + (top[1] - hy) * u, hz + (top[2] - hz) * u];
  S.rod(at(-0.45), at(1), 1.3, 1.3, wood);
  // 腕
  S.tube([[3, 5, 35], [7, 9, 30], at(-0.15)], 2.8, 2, indigo);
  S.ball(at(-0.12), 2.5, skin);
  S.tube([[5, -6, 35], [11, -3, 32], at(0.22)], 2.8, 2, indigo);
  S.ball(at(0.24), 2.5, skin);
  // 馬簾（白い房）
  const f0 = at(0.72);
  for (let k = 0; k < 10; k++) {
    const a = k / 10 * TAU, c = Math.cos(a), s = Math.sin(a);
    const fl = 1 + Math.abs(sw2) * 0.25;
    S.tube([[f0[0] + c * 3, f0[1] + s * 3, f0[2]], [f0[0] + c * 6.5 * fl, f0[1] + s * 6.5 * fl + sw2 * 2, f0[2] - 3], [f0[0] + c * 7.5 * fl, f0[1] + s * 7.5 * fl + sw2 * 5, f0[2] - 10 + Math.abs(sw2) * 3]], 1.3, 1.1, white);
  }
  S.cyl(f0[0], f0[1], f0[2] - 1, f0[2] + 2, 4.4, 4.4, red);
  // 頂の玉
  const c = at(1.14);
  S.ball(c, 6.2, white, (x, y, z) => (Math.abs(z) < 1.2 || Math.abs(x - y) < 1.5 ? red : white));
  S.ball([c[0], c[1], c[2] + 7.4], 1.9, gold);
  S.tf(null);
  // 火の粉
  const cols = [hex("#fff09a"), hex("#ffa126"), hex("#e8442a")];
  for (let k = 0; k < 10; k++) {
    const u = ((t + k * 11) % 24) / 24;
    const x = -8 + (k * 13) % 22 - u * 5 + Math.sin(u * TAU + k) * 2, y = -16 - (k % 3) * 2 + (k % 2) * 30, z = 6 + u * (22 + (k % 3) * 9);
    S.dot([x, y, z], cols[u < 0.4 ? 0 : u < 0.7 ? 1 : 2], k % 3 === 0 && u < 0.6 ? 2 : 1, 8);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return hikeshi_matoi_iso;
},
function(){
const receipt_printer_iso = (() => {
  // レシート発行機　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, OX = 40, OY = 50, K = 1;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形（回り順は自由）を axis 方向に a0〜a1 まで押し出す
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, n = pts.length, pl = [], all = [];
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const s = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const nm = [0, 0, 0, 0];
      nm[u] = s * ey / l; nm[v] = -s * ex / l; nm[3] = nm[u] * p[0] + nm[v] * p[1];
      pl.push(nm[0], nm[1], nm[2], nm[3]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[axis] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1;
    pl.push(...top, ...bot);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // world = M * local + t
    tf(M, t) { curM = M || null; curT = M ? (t || [0, 0, 0]) : null; },
    // pivot を中心に回して move だけ動かす
    rot(M, pivot, move) {
      const q = ap(M, pivot), m = move || [0, 0, 0];
      S.tf(M, [pivot[0] - q[0] + m[0], pivot[1] - q[1] + m[1], pivot[2] - q[2] + m[2]]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t = a;
      const sm = curM, st = curT;
      if (sm) { M = mul(sm, M); t = world(a); }
      curM = M; curT = t;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    tube(pts, r0, r1, mat, pat) { // 点列をつなぐ丸い管
      const n = pts.length - 1;
      for (let i = 0; i <= n; i++) {
        const ra = r0 + (r1 - r0) * i / n;
        S.ball(pts[i], ra, mat, pat);
        if (i < n) S.rod(pts[i], pts[i + 1], ra, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
      }
    },
    // ここから下は立体の上に重ねる細部（奥にある分は隠れる）
    line(a, b, c, bias) { const p = world(a), q = world(b); over.push([0, p, q, c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, bias) { over.push([1, world(p), w || 1, c, bias === undefined ? 1.5 : bias]); },
    spark(x, y, r, c1, c2) { over.push([2, x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    sline(x0, y0, x1, y1, c) { over.push([3, x0, y0, x1, y1, c]); },
    spx(x, y, c, w) { over.push([4, x, y, w || 1, c]); },
    back(x, y, c) { over.push([5, x, y, c]); }, // 何もない所にだけ置く点（光のにじみ）
    proj: scr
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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
  function zput(x, y, d, c) {
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return;
    const i = y * size + x;
    if (!col[i] || d >= dep[i]) px[i] = c;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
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
    // 手前の部品の縁に濃い線、外周に輪郭
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of over) {
      if (q[0] === 0) {
        const a = q[1], b = q[2];
        const x0 = OX + K * (a[0] - a[1]) - 0.5, y0 = OY + K * ((a[0] + a[1]) * 0.5 - a[2]) - 0.5;
        const x1 = OX + K * (b[0] - b[1]) - 0.5, y1 = OY + K * ((b[0] + b[1]) * 0.5 - b[2]) - 0.5;
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        const d0 = a[0] + a[1] + a[2], d1 = b[0] + b[1] + b[2];
        for (let i = 0; i <= n; i++) zput(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), d0 + (d1 - d0) * i / n + q[4], q[3]);
      } else if (q[0] === 1) {
        const a = q[1], w = q[2];
        const x = Math.round(OX + K * (a[0] - a[1]) - w / 2), y = Math.round(OY + K * ((a[0] + a[1]) * 0.5 - a[2]) - w / 2);
        for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) zput(x + i, y + j, a[0] + a[1] + a[2] + q[4], q[3]);
      } else if (q[0] === 2) {
        const x = Math.round(q[1]), y = Math.round(q[2]), r = q[3];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[5] : q[4];
          put(x + k, y, c); put(x, y + k, c);
        }
      } else if (q[0] === 3) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[3] - q[1]), Math.abs(q[4] - q[2]))));
        for (let i = 0; i <= n; i++) put(Math.round(q[1] + (q[3] - q[1]) * i / n), Math.round(q[2] + (q[4] - q[2]) * i / n), q[5]);
      } else if (q[0] === 4) {
        const x = Math.round(q[1]), y = Math.round(q[2]);
        for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) put(x + i, y + j, q[4]);
      } else {
        const x = Math.round(q[1]), y = Math.round(q[2]);
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !px[y * size + x]) px[y * size + x] = q[3];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

OX = 40; OY = 61; K = 0.93;
const body = ramp("#434256", 0.6), bodyHi = ramp("#62637c"), hole = flat("#0b0a10"), steel = ramp("#9aa2bc"), steelHi = ramp("#e8ecfa", 0.45);
const paper = ramp("#f8f9ff", 0.3), ink = ramp("#5a5870", 0.3), scrn = ramp("#124438"), lamp = flat("#8dff9a"), lampOff = flat("#35b85a"), red = ramp("#c8343a");

const lens = [13, 8, 11, 14, 7, 12, 9, 13];
function strip(S, z0, h) {
  S.box(0, -3, z0 + h / 2, 9, 1, h / 2, paper, (x, y, z) => {
    const k = Math.floor(z0 + h - z);
    if (k % 4 === 3 && k > 2 && z > z0 + 0.5) {
      const l = lens[(k >> 2) % 8];
      if (x > -7 && x < -7 + l && Math.round(x) !== -2) return ink;
    }
    return paper;
  });
}
function build(t0, S) {
  const t = (t0 + 24) % N;
  for (const x of [-13, 13]) for (const y of [-10, 10]) S.box(x, y, 1, 3, 3, 1.2, hole);
  S.box(0, 0, 11, 17, 14, 9, body, (x, y, z, nx, ny, nz) => (nz > 0.5 ? bodyHi : z > 17 || z < 4 ? bodyHi : body));
  // 前面の表示窓とボタン
  S.box(-6, 14.3, 10, 8, 0.6, 5, scrn, (x, y, z) => ((Math.round(z) === 11 && x > -12 && x < -4) || (Math.round(z) === 8 && x > -12 && x < -1) ? flat("#6df0a8") : scrn));
  S.ball([6.5, 14, 10], 2.4, t < 30 && t0 % 6 < 3 ? lamp : lampOff);
  S.ball([12.5, 14, 10], 2.4, red);
  // 側面の通気口
  for (let k = 0; k < 4; k++) S.line([17.1, -8, 7 + k * 3], [17.1, 6, 7 + k * 3], hex("#17151f"), 3);
  // 紙の出口と切り刃
  S.box(0, -3, 20.2, 12, 4, 0.6, hole);
  S.box(0, 1.2, 21.4, 12.5, 1.2, 1.6, steel);
  for (let x = -12; x <= 10; x += 4) S.ypr(0.2, 2.2, [[x, 22.6], [x + 2, 25], [x + 4, 22.6]], steelHi);
  if (t < 34) {
    const h = Math.min(32, Math.floor(t / 2) * 2 + 3);
    strip(S, 20, h);
    if (t < 30 && t % 3 === 0) { const a = S.proj([-17, 0, 26]), b = S.proj([17, -6, 30]); S.spark(a[0], a[1], 1, hex("#8fd8ff")); S.spark(b[0], b[1], 1, hex("#8fd8ff")); }
  } else {
    const k = t - 34;
    S.rot(Ry(Math.sin(k * 0.45) * 0.34), [0, -3, 34], [k * 0.55, -k * 0.2, k * 0.55]);
    strip(S, 23 + k * 0.2, Math.floor(Math.max(9, 30 - k * 1.3)));
    S.tf(null);
  }
  if (t >= 32 && t < 36) { S.line([-15, 2, 23], [15, 2, 23], WHITE, 20); const q = S.proj([16, 2, 24]); S.spark(q[0], q[1], 3, WHITE, hex("#8fd8ff")); }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return receipt_printer_iso;
},
function(){
const stage_curtain_iso = (() => {
  // 緞帳が上がる劇場舞台　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, OX = 40, OY = 50, K = 1;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形（回り順は自由）を axis 方向に a0〜a1 まで押し出す
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, n = pts.length, pl = [], all = [];
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const s = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const nm = [0, 0, 0, 0];
      nm[u] = s * ey / l; nm[v] = -s * ex / l; nm[3] = nm[u] * p[0] + nm[v] * p[1];
      pl.push(nm[0], nm[1], nm[2], nm[3]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[axis] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1;
    pl.push(...top, ...bot);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // world = M * local + t
    tf(M, t) { curM = M || null; curT = M ? (t || [0, 0, 0]) : null; },
    // pivot を中心に回して move だけ動かす
    rot(M, pivot, move) {
      const q = ap(M, pivot), m = move || [0, 0, 0];
      S.tf(M, [pivot[0] - q[0] + m[0], pivot[1] - q[1] + m[1], pivot[2] - q[2] + m[2]]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t = a;
      const sm = curM, st = curT;
      if (sm) { M = mul(sm, M); t = world(a); }
      curM = M; curT = t;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    tube(pts, r0, r1, mat, pat) { // 点列をつなぐ丸い管
      const n = pts.length - 1;
      for (let i = 0; i <= n; i++) {
        const ra = r0 + (r1 - r0) * i / n;
        S.ball(pts[i], ra, mat, pat);
        if (i < n) S.rod(pts[i], pts[i + 1], ra, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
      }
    },
    // ここから下は立体の上に重ねる細部（奥にある分は隠れる）
    line(a, b, c, bias) { const p = world(a), q = world(b); over.push([0, p, q, c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, bias) { over.push([1, world(p), w || 1, c, bias === undefined ? 1.5 : bias]); },
    spark(x, y, r, c1, c2) { over.push([2, x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    sline(x0, y0, x1, y1, c) { over.push([3, x0, y0, x1, y1, c]); },
    spx(x, y, c, w) { over.push([4, x, y, w || 1, c]); },
    back(x, y, c) { over.push([5, x, y, c]); }, // 何もない所にだけ置く点（光のにじみ）
    proj: scr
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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
  function zput(x, y, d, c) {
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return;
    const i = y * size + x;
    if (!col[i] || d >= dep[i]) px[i] = c;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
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
    // 手前の部品の縁に濃い線、外周に輪郭
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of over) {
      if (q[0] === 0) {
        const a = q[1], b = q[2];
        const x0 = OX + K * (a[0] - a[1]) - 0.5, y0 = OY + K * ((a[0] + a[1]) * 0.5 - a[2]) - 0.5;
        const x1 = OX + K * (b[0] - b[1]) - 0.5, y1 = OY + K * ((b[0] + b[1]) * 0.5 - b[2]) - 0.5;
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        const d0 = a[0] + a[1] + a[2], d1 = b[0] + b[1] + b[2];
        for (let i = 0; i <= n; i++) zput(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), d0 + (d1 - d0) * i / n + q[4], q[3]);
      } else if (q[0] === 1) {
        const a = q[1], w = q[2];
        const x = Math.round(OX + K * (a[0] - a[1]) - w / 2), y = Math.round(OY + K * ((a[0] + a[1]) * 0.5 - a[2]) - w / 2);
        for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) zput(x + i, y + j, a[0] + a[1] + a[2] + q[4], q[3]);
      } else if (q[0] === 2) {
        const x = Math.round(q[1]), y = Math.round(q[2]), r = q[3];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[5] : q[4];
          put(x + k, y, c); put(x, y + k, c);
        }
      } else if (q[0] === 3) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[3] - q[1]), Math.abs(q[4] - q[2]))));
        for (let i = 0; i <= n; i++) put(Math.round(q[1] + (q[3] - q[1]) * i / n), Math.round(q[2] + (q[4] - q[2]) * i / n), q[5]);
      } else if (q[0] === 4) {
        const x = Math.round(q[1]), y = Math.round(q[2]);
        for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) put(x + i, y + j, q[4]);
      } else {
        const x = Math.round(q[1]), y = Math.round(q[2]);
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !px[y * size + x]) px[y * size + x] = q[3];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

OX = 40; OY = 58; K = 0.97;
const red = [ramp("#700e20"), ramp("#9c1a2c"), ramp("#c62c36"), ramp("#e85448")];
const gold = ramp("#f0b832"), goldD = ramp("#b97d1a"), wood = ramp("#bd7c3c"), woodD = ramp("#96582a"), woodL = ramp("#6e3c1c");
const back = ramp("#201a4a", 0.4), back2 = ramp("#2c2460", 0.4), beam = ramp("#6a62a8", 0.4), spot = ramp("#f4cc70", 0.3), spotHi = ramp("#fff3b8", 0.2);

function build(t0, S) {
  const t = ((t0 + 24) % N) / N;
  const up = ease(0.12, 0.42, t) - ease(0.68, 0.98, t);
  const bottom = 5 + up * 22;
  const spx = Math.sin(t0 / N * TAU * 2) * 11;
  // 舞台の台
  S.box(0, 0, 2.5, 21, 12, 2.5, woodD, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) {
      const d = Math.hypot(x - spx, y - 5);
      if (d < 7.5) return d < 4.5 ? spotHi : spot;
      return ((Math.floor((x + 40) / 5)) % 2) ? wood : woodD;
    }
    return z > 4 ? wood : Math.round(x + y) % 7 === 0 ? woodL : woodD;
  });
  // 奥の壁と光
  S.box(-3, -7, 23, 19, 1, 18, back, (x, y, z) => {
    const w = 2 + (43 - z) * 0.2;
    if (Math.abs(x - spx * (43 - z) / 38) < w && (Math.round(x) + Math.round(z)) % 2 === 0) return beam;
    return z < 20 ? back2 : back;
  });
  // 緞帳
  S.box(0, 4, 23, 17, 1.4, 18, red[1], (x, y, z) => {
    const u = ((x + 40) % 8) / 8, edge = bottom + 3 - Math.sin(u * Math.PI) * 3;
    if (z < edge) return null;
    if (z < edge + 2.4) return Math.round(x) % 3 === 0 ? goldD : gold;
    return red[[0, 1, 2, 3, 2, 2, 1, 0][Math.floor(u * 8)]];
  });
  // 柱
  for (const x of [-19, 19]) {
    S.cyl(x, 5, 5, 42, 3, 3, gold, (lx, ly, lz) => (lz < 8 || lz > 39 || Math.round(lz) % 12 === 0 ? goldD : gold));
    S.cyl(x, 5, 5, 8, 4.2, 4.2, goldD);
    S.ball([x, 5, 44], 3.2, gold);
  }
  // 上の飾り幕
  S.box(0, 6.4, 40, 18, 1.4, 4, red[2], (x, y, z) => {
    const u = ((x + 40) % 10) / 10, edge = 40 - Math.sin(u * Math.PI) * 3;
    if (z < edge) return null;
    if (z < edge + 1.8) return gold;
    return red[u < 0.25 || u > 0.75 ? 1 : 2];
  });
  S.box(0, 6.4, 44.6, 20, 2.4, 1.6, gold);
  // 房
  for (const x of [-13, 13]) {
    const s = Math.sin(t0 / N * TAU * 2 + x) * 1.4;
    S.line([x, 8.4, 37], [x + s, 8.4, 30], gold[2], 3);
    S.ball([x + s, 8.6, 29], 2.2, gold);
    S.rod([x + s, 8.6, 28], [x + s * 1.8, 8.6, 22], 1.2, 3, gold);
  }
  S.ball([0, 8, 45], 4, gold);
  S.ball([0.6, 10.6, 45.6], 1.9, red[3]);
  if (t0 % 24 < 6) { const q = S.proj([0, 8, 49]); S.spark(q[0], q[1], 2, WHITE, gold[3]); }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return stage_curtain_iso;
},
function(){
const sea_blowhole_iso = (() => {
  // 潮を噴く岩穴　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, OX = 40, OY = 50, K = 1;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形（回り順は自由）を axis 方向に a0〜a1 まで押し出す
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, n = pts.length, pl = [], all = [];
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const s = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const nm = [0, 0, 0, 0];
      nm[u] = s * ey / l; nm[v] = -s * ex / l; nm[3] = nm[u] * p[0] + nm[v] * p[1];
      pl.push(nm[0], nm[1], nm[2], nm[3]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[axis] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1;
    pl.push(...top, ...bot);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // world = M * local + t
    tf(M, t) { curM = M || null; curT = M ? (t || [0, 0, 0]) : null; },
    // pivot を中心に回して move だけ動かす
    rot(M, pivot, move) {
      const q = ap(M, pivot), m = move || [0, 0, 0];
      S.tf(M, [pivot[0] - q[0] + m[0], pivot[1] - q[1] + m[1], pivot[2] - q[2] + m[2]]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t = a;
      const sm = curM, st = curT;
      if (sm) { M = mul(sm, M); t = world(a); }
      curM = M; curT = t;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    tube(pts, r0, r1, mat, pat) { // 点列をつなぐ丸い管
      const n = pts.length - 1;
      for (let i = 0; i <= n; i++) {
        const ra = r0 + (r1 - r0) * i / n;
        S.ball(pts[i], ra, mat, pat);
        if (i < n) S.rod(pts[i], pts[i + 1], ra, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
      }
    },
    // ここから下は立体の上に重ねる細部（奥にある分は隠れる）
    line(a, b, c, bias) { const p = world(a), q = world(b); over.push([0, p, q, c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, bias) { over.push([1, world(p), w || 1, c, bias === undefined ? 1.5 : bias]); },
    spark(x, y, r, c1, c2) { over.push([2, x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    sline(x0, y0, x1, y1, c) { over.push([3, x0, y0, x1, y1, c]); },
    spx(x, y, c, w) { over.push([4, x, y, w || 1, c]); },
    back(x, y, c) { over.push([5, x, y, c]); }, // 何もない所にだけ置く点（光のにじみ）
    proj: scr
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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
  function zput(x, y, d, c) {
    if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return;
    const i = y * size + x;
    if (!col[i] || d >= dep[i]) px[i] = c;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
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
    // 手前の部品の縁に濃い線、外周に輪郭
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of over) {
      if (q[0] === 0) {
        const a = q[1], b = q[2];
        const x0 = OX + K * (a[0] - a[1]) - 0.5, y0 = OY + K * ((a[0] + a[1]) * 0.5 - a[2]) - 0.5;
        const x1 = OX + K * (b[0] - b[1]) - 0.5, y1 = OY + K * ((b[0] + b[1]) * 0.5 - b[2]) - 0.5;
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        const d0 = a[0] + a[1] + a[2], d1 = b[0] + b[1] + b[2];
        for (let i = 0; i <= n; i++) zput(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), d0 + (d1 - d0) * i / n + q[4], q[3]);
      } else if (q[0] === 1) {
        const a = q[1], w = q[2];
        const x = Math.round(OX + K * (a[0] - a[1]) - w / 2), y = Math.round(OY + K * ((a[0] + a[1]) * 0.5 - a[2]) - w / 2);
        for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) zput(x + i, y + j, a[0] + a[1] + a[2] + q[4], q[3]);
      } else if (q[0] === 2) {
        const x = Math.round(q[1]), y = Math.round(q[2]), r = q[3];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[5] : q[4];
          put(x + k, y, c); put(x, y + k, c);
        }
      } else if (q[0] === 3) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[3] - q[1]), Math.abs(q[4] - q[2]))));
        for (let i = 0; i <= n; i++) put(Math.round(q[1] + (q[3] - q[1]) * i / n), Math.round(q[2] + (q[4] - q[2]) * i / n), q[5]);
      } else if (q[0] === 4) {
        const x = Math.round(q[1]), y = Math.round(q[2]);
        for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) put(x + i, y + j, q[4]);
      } else {
        const x = Math.round(q[1]), y = Math.round(q[2]);
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !px[y * size + x]) px[y * size + x] = q[3];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

OX = 40; OY = 54;
const rock = ramp("#44465e", 0.6), rockHi = ramp("#54586e", 0.6), rockD = ramp("#2c2e42", 0.6), hole = flat("#07070e"), lip = ramp("#7d8398");
const deep = ramp("#1661a0"), sea = ramp("#2492c8"), shal = ramp("#58c4e0", 0.4), foam = ramp("#e4fbff", 0.3), jet = ramp("#c4eef8", 0.35), jetB = ramp("#8ad4ec", 0.4), white = ramp("#ffffff", 0.22);

function build(t0, S) {
  const t = (t0 + 28) % N, f = t0;
  const power = ease(12, 20, t) - ease(32, 44, t);
  // 海
  S.cyl(0, 0, -3, 2, 22, 22, deep, (x, y, z, nx, ny, nz) => {
    const r = Math.hypot(x, y);
    if (nz > 0.5) {
      if (r > 20.5 && Math.sin(Math.atan2(y, x) * 7 + f / N * TAU * 3) > 0) return foam;
      return Math.sin((x - y) * 0.5 + Math.sin((x + y) * 0.3) * 2 + f / N * TAU * 4) > 0.72 ? shal : sea;
    }
    return z > 0.8 ? foam : deep;
  });
  // 寄せる波
  const surge = ease(0, 12, t) * (1 - ease(12, 18, t));
  if (surge > 0.05) {
    for (let k = -2; k <= 2; k++) S.ell(-19 + surge * 5 + Math.abs(k) * 1.5, 6 + k * 5, 2, 3.6, 3.4, 1 + surge * 6, k % 2 ? shal : foam);
  }
  // 平たい岩
  S.zpr(1, 7, [[-17, -6], [-10, -16], [5, -17], [16, -9], [18, 5], [8, 16], [-7, 17], [-17, 8]], rockD, (x, y, z, nx, ny, nz) => (nz > 0.5 ? rock : (Math.round(x - y) % 9 === 0 ? rock : rockD)));
  S.zpr(7, 10, [[-13, -5], [-8, -12], [4, -13], [12, -7], [13, 4], [6, 12], [-5, 13], [-13, 5]], rock, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) {
      const d = Math.hypot(x, y);
      if (d < 6) return hole;
      if (d < 8) return lip;
      return Math.sin(x * 0.8) + Math.cos(y * 0.9 + x * 0.3) > 1.1 ? rockHi : rock;
    }
    return rockD;
  });
  for (const q of [[-13, 12, 6, 3.4], [14, 10, 4, 3], [15, -10, 5, 3.6]]) S.ell(q[0], q[1], q[2], q[3], q[3], q[3] * 0.8, rockHi);
  // 潮柱
  if (power > 0.03) {
    const top = 9 + power * 32;
    const n = 9;
    for (let i = 0; i <= n; i++) {
      const k = i / n, z = 9 + (top - 9) * k, r = 3 + k * k * 4 + Math.sin(i * 1.9 - f * 1.7) * 0.8;
      S.ball([Math.sin(i * 1.3 + f * 0.9) * 0.8, Math.cos(i * 1.1 + f * 0.8) * 0.8, z], r, i % 3 === 1 ? jetB : jet, (x, y, z2) => ((Math.round(x * 2 + z2 * 1 + f * 5) % 11 + 11) % 11 < 2 ? white : i % 3 === 1 ? jetB : jet));
    }
    for (const q of [[-7, 4, -3], [6, -6, -4], [3, 6, -6], [0, 0, 3]]) S.ball([q[0] * power * 1.2, q[1] * power * 1.2, top + q[2]], 2 + power * 3, white);
  } else {
    S.ell(0, 0, 10, 4, 4, 1, sea);
  }
  // 霧としぶき
  if (t > 18) {
    for (let k = 0; k < 28; k++) {
      const u = (t - 18) / 30 + (k % 5) * 0.06;
      if (u > 1) continue;
      const a = k * 2.4, d = (4 + (k * 7) % 14) * (0.3 + u);
      const z = 34 + (k * 5) % 9 + Math.sin(u * Math.PI) * 8 - u * u * 30;
      S.dot([Math.cos(a) * d, Math.sin(a) * d, z], k % 2 ? foam[3] : shal[3], k % 3 === 0 ? 2 : 1, 4);
    }
  }
  if (t > 8 && t < 22) {
    for (let k = 0; k < 9; k++) S.dot([-21 + (k % 3) * 2, -4 + k * 2.6, 4 + Math.sin((t - 8) / 14 * Math.PI) * (3 + (k * 3) % 9)], foam[k % 2 ? 4 : 2], 2, 6);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return sea_blowhole_iso;
}
]);
