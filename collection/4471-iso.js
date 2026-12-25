window.pixelBatch("4471-iso",[
function(){
const polo_mallet_iso = (() => {
  // ポロのマレット　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, DX = 2, DY = 1, TAU = Math.PI * 2;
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
  const ramps = {}, inks = {};
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function R(h) {
    if (!ramps[h]) { const b = rgb(h); ramps[h] = [mix(b, DARK, 0.55), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.58)].map(pack); }
    return ramps[h];
  }
  function C(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function F(h) { const c = C(h); return ramps["f" + h] || (ramps["f" + h] = [c, c, c, c, c]); }
  function noise(x, y) {
    let n = (Math.round(x) * 374761393 + Math.round(y) * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 7;
  }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, curB = 0;
  let K = 1, EDGE = 6;
  const OX = 40 + DX, OY = 56 + DY;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax=0:縦(z)方向 1:奥行き(y)方向 2:横(x)方向に伸びる凸多角柱
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [], n = P.length;
    const at = (u, v, w) => ax === 0 ? [u, v, w] : ax === 1 ? [u, w, v] : [w, u, v];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const v = at(ey, -ex, 0);
      pl.push(v[0], v[1], v[2], ey * p[0] - ex * p[1]);
    }
    const u = at(0, 0, 1);
    pl.push(u[0], u[1], u[2], a1, -u[0], -u[1], -u[2], -a0);
    const all = [];
    for (const p of P) all.push(at(p[0], p[1], a0), at(p[0], p[1], a1));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], p[j]); hi[j] = Math.max(hi[j], p[j]); }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // 以降の部品を pivot 中心に回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    bias(v) { curB = v || 0; }, // 重なりの前後を調整（ガラスの内側を見せるときなど）
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・持ち手・手足用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    proj(x, y, z) { // 立体の座標から画面上の位置を求める
      const w = world(x, y, z);
      return [Math.round(40 + K * (w[0] - w[1])), Math.round(56 + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    seg(a, b, color, lift) { // 奥行きを考慮する1pxの線
      over.push([1, world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), C(color), lift || 0]);
    },
    path(pts, color, lift) { for (let i = 1; i < pts.length; i++) S.seg(pts[i - 1], pts[i], color, lift); },
    d(x, y, color) { over.push([0, Math.round(x) + DX, Math.round(y) + DY, C(color)]); },
    l(x0, y0, x1, y1, color) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.d(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, color);
    },
    spark(x, y, r, color) {
      const c = color || "#ffc930";
      for (let k = 1; k <= r; k++) { const q = k === r ? c : "#ffffff"; S.d(x - k, y, q); S.d(x + k, y, q); S.d(x, y - k, q); S.d(x, y + k, q); }
      S.d(x, y, "#ffffff");
      if (r > 2) { S.d(x - 1, y - 1, c); S.d(x + 1, y + 1, c); S.d(x + 1, y - 1, c); S.d(x - 1, y + 1, c); }
    },
    steam(x, y, n, f, seed, amp) { // 立ちのぼる湯気
      for (let i = 0; i < n; i++) {
        const m = (((i - f + seed) % 16) + 16) % 16;
        if (m > 10) continue;
        const sx = x + Math.round((amp || 2) * Math.sin((i - f + seed) * TAU / 16)), sy = y - i;
        const thick = m > 1 && m < 9;
        S.d(sx, sy, "#ffffff"); S.d(sx + 1, sy, thick ? "#e4eaf7" : "#8f9bc0");
        if (thick) { S.d(sx - 1, sy, "#8f9bc0"); S.d(sx + 2, sy, "#8f9bc0"); }
      }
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
      let A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      if (Math.abs(A) < 1e-9) A = 1e-9;
      const D = B * B - A * Cc;
      if (D < 0) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  K = 0.8;
  function build(f, ph, S) {
    const HIT = 24, keys = [[0, 0.12], [6, 0.1], [18, -0.48], [21, -0.48], [24, 0.02], [29, 0.5], [33, 0.5], [42, 0.12], [48, 0.12]];
    const angle = t => {
      for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
        const [t0, a0] = keys[i - 1], [t1, a1] = keys[i], k = (t - t0) / (t1 - t0);
        return a0 + (a1 - a0) * k * k * (3 - 2 * k);
      }
      return keys[0][1];
    };
    const a = angle(f), bend = Math.max(-4, Math.min(4, -(angle(Math.min(48, f + 1)) - angle(Math.max(0, f - 1))) * 12));
    const P = 56, L = 45;
    // 芝
    S.box(1, 3, 2, 27, 11, 2, R("#72391f"), (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return R(["#35984a", "#66c255", "#2e8040", "#35984a"][noise(x, y) % 4]);
      return R(z > 2.6 - (noise(x + y, 1) % 2) ? "#35984a" : "#85472c");
    });
    // 球
    let bx = 15, by = 3, bz = 7.6;
    if (f >= HIT && f < 34) { const t = f - HIT; bx = 15 + t * 1.8; bz = 7.6 + t * 4.4 - t * t * 0.24; }
    else if (f >= 34 && f < 46) bx = 15 + (46 - f) * 1.1;
    if (!(f >= HIT + 7 && f < 34)) S.ell(bx, by, bz, 3.8, 3.8, 3.8, R("#eef1f9"));
    // 柄と握りと槌頭（支点まわりに振る）
    S.xf(Ry(-a), [0, 0, P]);
    const shaft = [];
    for (let i = 0; i <= 8; i++) { const t = i / 8; shaft.push([bend * t * t, 0, P - L * t]); }
    S.chain(shaft, 1.15, 1.15, R("#f2cf9c"), 0.8);
    S.chain([[0, 0, P + 3], [0, 0, P - 10]], 2.2, 2.2, R("#d02c38"), 0.8);
    for (let i = 0; i < 4; i++) S.cyl(0, 0, P - 8 + i * 3.4, P - 7 + i * 3.4, 2.5, 2.5, R("#6e0f1e"));
    S.chain([[1, 2, P + 2], [5, 4, P - 3], [3, 3, P - 10], [1, 1, P - 9]], 0.8, 0.8, R("#85472c"), 0.7);
    const hz = P - L, hx = bend;
    S.xf(Ry(-a), [0, 0, P]);
    S.spr(hx - 8.5, hx + 8.5, [[-4.4, hz - 2], [-2, hz - 4.4], [2, hz - 4.4], [4.4, hz - 2], [4.4, hz + 2], [2, hz + 4.4], [-2, hz + 4.4], [-4.4, hz + 2]], R("#9c5528"), (x, y, z) => {
      const u = Math.abs(x - hx);
      if (u > 4.5 && u < 6.6) return R("#ffd045");
      return R(noise(x / 4, y + z * 2) === 0 ? "#72391f" : u > 7.8 ? "#c47a38" : "#9c5528");
    });
    S.xf(null);
    if (f >= HIT && f < 34) {
      const t = f - HIT, p = S.proj(13, 3, 8);
      if (t < 4) S.spark(p[0] + 3, p[1] - 2, 5 - t, "#ffc930");
      for (let i = 0; i < 9; i++) {
        const q = S.proj(8 + (i - 4) * t * 0.6, 6 + (i % 3) * 2, 4 + (5 + (i * 3) % 7) * t * 0.55 - t * t * 0.46);
        if ((5 + (i * 3) % 7) * t * 0.55 - t * t * 0.46 > 0) { S.d(q[0], q[1], "#85472c"); S.d(q[0] + 1, q[1], "#ad6a3c"); if (i % 2) S.d(q[0], q[1] + 1, "#5c2f23"); }
      }
    }
    if (f >= 22 && f < 29) for (let k = 1; k <= 3; k++) {
      const b = a - k * 0.13, p = S.proj(Math.sin(b) * L, 0, P - Math.cos(b) * L + 5);
      S.d(p[0], p[1], "#8fa0c8"); S.d(p[0] - 1, p[1] - 1, "#8fa0c8");
    }
  }

  function render(f) {
    prims = []; over = []; curM = null; curT = null; curB = 0;
    build(f, f * TAU / N, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + EDGE, o = oid[i];
        const edge = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] === 0) {
        const x = q[1], y = q[2];
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[3];
      } else {
        const a = q[1], b = q[2];
        const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
        const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (let j = 0; j <= n; j++) {
          const k = j / n, x = Math.floor(ax + (bx - ax) * k), y = Math.floor(ay + (by - ay) * k);
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const i = y * size + x;
          const dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + q[4];
          if (!col[i] || dv >= dep[i] - 0.5) px[i] = q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return polo_mallet_iso;
},
function(){
const swim_start_block_lane_iso = (() => {
  // 競泳プール台　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, DX = -1, DY = -5, TAU = Math.PI * 2;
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
  const ramps = {}, inks = {};
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function R(h) {
    if (!ramps[h]) { const b = rgb(h); ramps[h] = [mix(b, DARK, 0.55), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.58)].map(pack); }
    return ramps[h];
  }
  function C(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function F(h) { const c = C(h); return ramps["f" + h] || (ramps["f" + h] = [c, c, c, c, c]); }
  function noise(x, y) {
    let n = (Math.round(x) * 374761393 + Math.round(y) * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 7;
  }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, curB = 0;
  let K = 1, EDGE = 6;
  const OX = 40 + DX, OY = 56 + DY;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax=0:縦(z)方向 1:奥行き(y)方向 2:横(x)方向に伸びる凸多角柱
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [], n = P.length;
    const at = (u, v, w) => ax === 0 ? [u, v, w] : ax === 1 ? [u, w, v] : [w, u, v];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const v = at(ey, -ex, 0);
      pl.push(v[0], v[1], v[2], ey * p[0] - ex * p[1]);
    }
    const u = at(0, 0, 1);
    pl.push(u[0], u[1], u[2], a1, -u[0], -u[1], -u[2], -a0);
    const all = [];
    for (const p of P) all.push(at(p[0], p[1], a0), at(p[0], p[1], a1));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], p[j]); hi[j] = Math.max(hi[j], p[j]); }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // 以降の部品を pivot 中心に回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    bias(v) { curB = v || 0; }, // 重なりの前後を調整（ガラスの内側を見せるときなど）
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・持ち手・手足用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    proj(x, y, z) { // 立体の座標から画面上の位置を求める
      const w = world(x, y, z);
      return [Math.round(40 + K * (w[0] - w[1])), Math.round(56 + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    seg(a, b, color, lift) { // 奥行きを考慮する1pxの線
      over.push([1, world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), C(color), lift || 0]);
    },
    path(pts, color, lift) { for (let i = 1; i < pts.length; i++) S.seg(pts[i - 1], pts[i], color, lift); },
    d(x, y, color) { over.push([0, Math.round(x) + DX, Math.round(y) + DY, C(color)]); },
    l(x0, y0, x1, y1, color) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.d(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, color);
    },
    spark(x, y, r, color) {
      const c = color || "#ffc930";
      for (let k = 1; k <= r; k++) { const q = k === r ? c : "#ffffff"; S.d(x - k, y, q); S.d(x + k, y, q); S.d(x, y - k, q); S.d(x, y + k, q); }
      S.d(x, y, "#ffffff");
      if (r > 2) { S.d(x - 1, y - 1, c); S.d(x + 1, y + 1, c); S.d(x + 1, y - 1, c); S.d(x - 1, y + 1, c); }
    },
    steam(x, y, n, f, seed, amp) { // 立ちのぼる湯気
      for (let i = 0; i < n; i++) {
        const m = (((i - f + seed) % 16) + 16) % 16;
        if (m > 10) continue;
        const sx = x + Math.round((amp || 2) * Math.sin((i - f + seed) * TAU / 16)), sy = y - i;
        const thick = m > 1 && m < 9;
        S.d(sx, sy, "#ffffff"); S.d(sx + 1, sy, thick ? "#e4eaf7" : "#8f9bc0");
        if (thick) { S.d(sx - 1, sy, "#8f9bc0"); S.d(sx + 2, sy, "#8f9bc0"); }
      }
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
      let A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      if (Math.abs(A) < 1e-9) A = 1e-9;
      const D = B * B - A * Cc;
      if (D < 0) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  K = 0.77;
  function build(f, ph, S) {
    const t = f - 8, cx = 0, cy = 8;
    S.box(0, 2, 3.5, 19, 22, 3.5, R("#2555a8"), (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        if (t >= 0 && t < 30) {
          const d = Math.hypot(x - cx, y - cy), rr = t * 0.8;
          for (let i = 0; i < 3; i++) { const r = rr - i * 5; if (r > 2 && r < 18 && Math.abs(d - r) < 0.75) return F(i ? "#b4e6ff" : "#ffffff"); }
        }
        const w = Math.sin((x + y) * 0.42 - ph * 2) + Math.sin((x - y) * 0.36 + ph);
        return R(w > 1.75 ? "#b4e6ff" : w > 1.2 ? "#5db4ee" : w < -1.4 ? "#2555a8" : "#3484d4");
      }
      return R(z > 5.6 ? "#cdd0d3" : (Math.floor((x + y) / 5) + Math.floor(z / 3)) & 1 ? "#848996" : "#9aa0aa");
    });
    // プールサイド
    S.box(0, -23, 5, 19, 5, 5, R("#a8acb4"), (x, y, z, nx, ny, nz) => R(nz > 0.5 ? (Math.abs(((x + 40) % 8) - 4) < 0.5 ? "#848996" : "#cdd0d3") : "#848996"));
    // コースロープ
    for (const x of [-12.5, 12.5]) {
      for (let n = 0; n < 11; n++) {
        const y = -15.5 + n * 3.6, z = 8 + Math.sin(ph * 2 + n * 0.9) * 0.9;
        S.ell(x, y, z, 1.9, 1.9, 1.9, R(n % 2 ? "#eef1f9" : "#d02c38"));
      }
    }
    // 飛び込み台
    S.box(0, -23, 16, 5.5, 4, 6, R("#9fabc6"), (x, y, z, nx, ny) => R(ny > 0.5 && Math.abs(x) < 3.4 && Math.abs(z - 16) < 3 ? (Math.abs(z - 17.5) < 0.6 ? "#ff8a74" : "#d02c38") : "#b6c2da"));
    S.spr(-9, 9, [[-28, 22], [-13, 20], [-13, 23], [-28, 27]], R("#cdd7e8"), (x, y, z, nx, ny, nz) => R(nz > 0.5 ? (Math.abs(((x + 30) % 4) - 2) < 0.6 && y > -26 && y < -16 ? "#6f7a9c" : Math.abs(x) > 7.6 ? "#f6fbff" : "#cdd7e8") : "#9fabc6"));
    for (const s of [-1, 1]) S.chain([[s * 8, -18, 21], [s * 8, -14, 16], [s * 6, -19, 13]], 0.9, 0.9, R("#f6fbff"), 0.7);
    // 水しぶき
    if (t >= 0 && t < 30) {
      const k = t / 30, h = Math.sin(Math.min(1, t / 20) * Math.PI);
      if (h > 0.05) {
        S.ell(cx, cy, 7, 5 + h * 4, 5 + h * 4, 2 + h * 1.5, R("#eafaff"));
        for (const [a, m] of [[2.4, 0.65], [3.3, 0.85], [4.1, 1.2], [0.2, 0.9], [1.1, 0.6], [5.3, 0.8]]) {
          const ex = cx + Math.cos(a) * (5 + k * 8), ey = cy + Math.sin(a) * (5 + k * 8);
          S.chain([[cx + Math.cos(a) * 3, cy + Math.sin(a) * 3, 7], [ex, ey, 7 + h * 17 * m]], 2.6 * h + 0.4, 0.7, R("#cdefff"), 0.9);
        }
        S.chain([[cx, cy, 7], [cx, cy, 7 + h * 24]], 2.8 * h + 0.4, 1, R("#eafaff"), 0.9);
      }
      for (let i = 0; i < 12; i++) {
        const a = i * TAU / 12 + 0.3, u = t * 0.75, v = 2 + ((i * 5) % 7) * 0.27;
        const z = 10 + v * u * 1.6 - u * u * 0.22;
        if (z > 7) {
          const p = S.proj(cx + Math.cos(a) * u * 0.9, cy + Math.sin(a) * u * 0.9, z);
          S.d(p[0], p[1], "#ffffff"); S.d(p[0] + 1, p[1], "#b4e6ff"); S.d(p[0], p[1] + 1, "#b4e6ff"); S.d(p[0] + 1, p[1] + 1, "#2555a8");
        }
      }
    }
    if ((f + 4) % 24 < 8) S.spark(66, 20, 2, "#66b8ee");
  }

  function render(f) {
    prims = []; over = []; curM = null; curT = null; curB = 0;
    build(f, f * TAU / N, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + EDGE, o = oid[i];
        const edge = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] === 0) {
        const x = q[1], y = q[2];
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[3];
      } else {
        const a = q[1], b = q[2];
        const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
        const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (let j = 0; j <= n; j++) {
          const k = j / n, x = Math.floor(ax + (bx - ax) * k), y = Math.floor(ay + (by - ay) * k);
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const i = y * size + x;
          const dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + q[4];
          if (!col[i] || dv >= dep[i] - 0.5) px[i] = q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return swim_start_block_lane_iso;
},
function(){
const pole_vault_iso = (() => {
  // 棒高跳び　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, DX = 0, DY = 4, TAU = Math.PI * 2;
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
  const ramps = {}, inks = {};
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function R(h) {
    if (!ramps[h]) { const b = rgb(h); ramps[h] = [mix(b, DARK, 0.55), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.58)].map(pack); }
    return ramps[h];
  }
  function C(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function F(h) { const c = C(h); return ramps["f" + h] || (ramps["f" + h] = [c, c, c, c, c]); }
  function noise(x, y) {
    let n = (Math.round(x) * 374761393 + Math.round(y) * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 7;
  }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, curB = 0;
  let K = 1, EDGE = 6;
  const OX = 40 + DX, OY = 56 + DY;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax=0:縦(z)方向 1:奥行き(y)方向 2:横(x)方向に伸びる凸多角柱
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [], n = P.length;
    const at = (u, v, w) => ax === 0 ? [u, v, w] : ax === 1 ? [u, w, v] : [w, u, v];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const v = at(ey, -ex, 0);
      pl.push(v[0], v[1], v[2], ey * p[0] - ex * p[1]);
    }
    const u = at(0, 0, 1);
    pl.push(u[0], u[1], u[2], a1, -u[0], -u[1], -u[2], -a0);
    const all = [];
    for (const p of P) all.push(at(p[0], p[1], a0), at(p[0], p[1], a1));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], p[j]); hi[j] = Math.max(hi[j], p[j]); }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // 以降の部品を pivot 中心に回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    bias(v) { curB = v || 0; }, // 重なりの前後を調整（ガラスの内側を見せるときなど）
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・持ち手・手足用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    proj(x, y, z) { // 立体の座標から画面上の位置を求める
      const w = world(x, y, z);
      return [Math.round(40 + K * (w[0] - w[1])), Math.round(56 + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    seg(a, b, color, lift) { // 奥行きを考慮する1pxの線
      over.push([1, world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), C(color), lift || 0]);
    },
    path(pts, color, lift) { for (let i = 1; i < pts.length; i++) S.seg(pts[i - 1], pts[i], color, lift); },
    d(x, y, color) { over.push([0, Math.round(x) + DX, Math.round(y) + DY, C(color)]); },
    l(x0, y0, x1, y1, color) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.d(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, color);
    },
    spark(x, y, r, color) {
      const c = color || "#ffc930";
      for (let k = 1; k <= r; k++) { const q = k === r ? c : "#ffffff"; S.d(x - k, y, q); S.d(x + k, y, q); S.d(x, y - k, q); S.d(x, y + k, q); }
      S.d(x, y, "#ffffff");
      if (r > 2) { S.d(x - 1, y - 1, c); S.d(x + 1, y + 1, c); S.d(x + 1, y - 1, c); S.d(x - 1, y + 1, c); }
    },
    steam(x, y, n, f, seed, amp) { // 立ちのぼる湯気
      for (let i = 0; i < n; i++) {
        const m = (((i - f + seed) % 16) + 16) % 16;
        if (m > 10) continue;
        const sx = x + Math.round((amp || 2) * Math.sin((i - f + seed) * TAU / 16)), sy = y - i;
        const thick = m > 1 && m < 9;
        S.d(sx, sy, "#ffffff"); S.d(sx + 1, sy, thick ? "#e4eaf7" : "#8f9bc0");
        if (thick) { S.d(sx - 1, sy, "#8f9bc0"); S.d(sx + 2, sy, "#8f9bc0"); }
      }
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
      let A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      if (Math.abs(A) < 1e-9) A = 1e-9;
      const D = B * B - A * Cc;
      if (D < 0) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  K = 0.77;
  function build(f, ph, S) {
    // 助走路とマット
    S.box(0, 0, 1.5, 30, 10, 1.5, R("#ee7a1e"), (x, y, z, nx, ny, nz) => R(nz > 0.5 && Math.abs(Math.abs(y) - 7) < 0.6 ? "#ffcb74" : "#ee7a1e"));
    S.box(20, 0, 8, 10, 12, 5, R("#2e66d0"), (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return R(Math.abs(x - 20) < 0.6 || Math.abs(y) < 0.6 ? "#1e42a0" : "#4c92ee");
      return R(Math.abs(z - 8) < 0.7 ? "#f2f5fc" : "#2e66d0");
    });
    // 支柱と横木（奥の支柱→横木→手前の支柱）
    const shake = f >= 28 && f < 33 ? (f % 2) : 0;
    for (const y of [-14, 14]) {
      S.box(11, y, 2.5, 3, 3, 2.5, R("#6f7a9c"));
      S.cyl(11, y, 4, 40, 1.4, 1.4, R("#cdd7e8"));
      S.ell(11, y, 41, 2, 2, 1.8, R("#d02c38"));
    }
    S.chain([[11, -13, 33 + shake], [11, 13, 33 + shake]], 1.3, 1.3, R("#ffc930"), 0.8);
    for (let y = -10; y <= 10; y += 7) S.chain([[11, y, 33 + shake], [11, y + 2.4, 33 + shake]], 1.45, 1.45, R("#d02c38"), 0.8);
    // 選手
    const keys = [[0, 15, 48, 0], [6, 20, 47, 0.15], [13, 27, 38, 1.3], [19, 32, 19, 2.6], [24, 42, 13, 1.6], [29, 52, 21, 0.4], [34, 50, 42, -1.2], [36, 50, 45, -1.5], [38, 50, 43, -1.4], [41, 50, 44, -1.3], [48, 15, 48, 0]];
    let X = 15, Y = 48, a = 0;
    for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) {
      const p = keys[i - 1], q = keys[i], k = (f - p[0]) / (q[0] - p[0]);
      X = p[1] + (q[1] - p[1]) * k; Y = p[2] + (q[2] - p[2]) * k; a = p[3] + (q[3] - p[3]) * k;
      break;
    }
    const W = (px, py, d) => [(px - 36) * 0.98, d || 0, (62 - py) * 1.02 + 4];
    const B = (dx, dy, d) => { const c = Math.cos(a), s = Math.sin(a); return W(X + dx * c - dy * s, Y + dx * s + dy * c, d); };
    const run = f < 8 ? Math.sin(f * Math.PI / 2) * 4 : 0;
    // 棒
    let pole;
    if (f < 8) pole = [W(X - 7, Y + 4, 3), W(X + 6, Y - 1, 3), W(X + 22, Y - 6 + f, 3)];
    else if (f < 22) {
      const hand = [X + 3 * Math.cos(a) + 8 * Math.sin(a), Y + 3 * Math.sin(a) - 8 * Math.cos(a)], k = Math.sin((f - 8) / 14 * Math.PI);
      pole = [W(31, 61, 2), W((31 + hand[0]) / 2 - 12 * k, (62 + hand[1]) / 2 - 2, 2), W(hand[0], hand[1], 2)];
    } else if (f < 40) {
      const k = Math.min(1, (f - 22) / 12);
      pole = [W(31, 61, 3), W(31 - 10 * k, 46, 3), W(31 - 22 * k, 30 + 31 * k, 3)];
    } else {
      const k = (f - 40) / 8;
      pole = [W(31 - 27 * k, 61 - 5 * k, 3), W(9 + 8 * k, 46 + 5 * k, 3), W(9 + 24 * k, 61 - 15 * k, 3)];
    }
    const curve = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14, u = 1 - t;
      curve.push([0, 1, 2].map(j => u * u * pole[0][j] + 2 * u * t * pole[1][j] + t * t * pole[2][j]));
    }
    S.bias(30);
    S.chain(curve, 1.35, 1.35, R("#f4eed0"), 0.8);
    S.bias(0);
    const skin = R("#f2b890");
    S.chain([B(-1, 3, -2), B(-3 - run * 0.5, 9, -2), B(-4 - run, 14, -2)], 1.9, 1.5, skin, 0.8);
    S.chain([B(1, 3, 2), B(3 + run * 0.5, 9, 2), B(1 + run, 14, 2)], 1.9, 1.5, skin, 0.8);
    for (const [p] of [[B(-4 - run, 14, -2)], [B(1 + run, 14, 2)]]) S.ell(p[0], p[1], p[2], 2.3, 2.3, 2, R("#f2f5fc"));
    S.chain([B(0, -4), B(0, 1)], 3.8, 3.4, R("#d02c38"), 0.8);
    S.chain([B(0, 3), B(0, 5)], 3.5, 3.5, R("#383046"), 0.8);
    const h = B(0, -10);
    S.ell(h[0], h[1], h[2], 4.2, 4.2, 4.2, skin);
    const hr = B(-0.6, -12.4);
    S.ell(hr[0], hr[1], hr[2], 4.1, 4.3, 3, R("#85472c"));
    const eye = B(3, -9.4, 3); S.ell(eye[0], eye[1], eye[2], 0.9, 0.9, 1, F("#251728"));
    S.chain([B(1, -3, 4), B(5, -5, 4), B(f < 22 ? 4 : 8, f < 22 ? -8 : -1, 3)], 1.4, 1.3, skin, 0.7);
    if (f >= 35 && f < 40) {
      const t = f - 35, p = S.proj(15, 0, 14);
      for (const s of [-1, 1]) { S.spark(p[0] + s * (10 + t * 2), p[1] - t, 2, "#5db4ee"); S.d(p[0] + s * (14 + t), p[1] + 3 - t * 2, "#2e66d0"); }
    }
    if (f >= 23 && f < 31) S.spark(66, 14, f < 25 || f > 28 ? 2 : 3, "#ffc930");
  }

  function render(f) {
    prims = []; over = []; curM = null; curT = null; curB = 0;
    build(f, f * TAU / N, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + EDGE, o = oid[i];
        const edge = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] === 0) {
        const x = q[1], y = q[2];
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[3];
      } else {
        const a = q[1], b = q[2];
        const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
        const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (let j = 0; j <= n; j++) {
          const k = j / n, x = Math.floor(ax + (bx - ax) * k), y = Math.floor(ay + (by - ay) * k);
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const i = y * size + x;
          const dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + q[4];
          if (!col[i] || dv >= dep[i] - 0.5) px[i] = q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return pole_vault_iso;
},
function(){
const punching_mitts_iso = (() => {
  // パンチングミット　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, DX = 1, DY = 10, TAU = Math.PI * 2;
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
  const ramps = {}, inks = {};
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function R(h) {
    if (!ramps[h]) { const b = rgb(h); ramps[h] = [mix(b, DARK, 0.55), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.58)].map(pack); }
    return ramps[h];
  }
  function C(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function F(h) { const c = C(h); return ramps["f" + h] || (ramps["f" + h] = [c, c, c, c, c]); }
  function noise(x, y) {
    let n = (Math.round(x) * 374761393 + Math.round(y) * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 7;
  }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, curB = 0;
  let K = 1, EDGE = 6;
  const OX = 40 + DX, OY = 56 + DY;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax=0:縦(z)方向 1:奥行き(y)方向 2:横(x)方向に伸びる凸多角柱
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [], n = P.length;
    const at = (u, v, w) => ax === 0 ? [u, v, w] : ax === 1 ? [u, w, v] : [w, u, v];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const v = at(ey, -ex, 0);
      pl.push(v[0], v[1], v[2], ey * p[0] - ex * p[1]);
    }
    const u = at(0, 0, 1);
    pl.push(u[0], u[1], u[2], a1, -u[0], -u[1], -u[2], -a0);
    const all = [];
    for (const p of P) all.push(at(p[0], p[1], a0), at(p[0], p[1], a1));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], p[j]); hi[j] = Math.max(hi[j], p[j]); }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // 以降の部品を pivot 中心に回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    bias(v) { curB = v || 0; }, // 重なりの前後を調整（ガラスの内側を見せるときなど）
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・持ち手・手足用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    proj(x, y, z) { // 立体の座標から画面上の位置を求める
      const w = world(x, y, z);
      return [Math.round(40 + K * (w[0] - w[1])), Math.round(56 + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    seg(a, b, color, lift) { // 奥行きを考慮する1pxの線
      over.push([1, world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), C(color), lift || 0]);
    },
    path(pts, color, lift) { for (let i = 1; i < pts.length; i++) S.seg(pts[i - 1], pts[i], color, lift); },
    d(x, y, color) { over.push([0, Math.round(x) + DX, Math.round(y) + DY, C(color)]); },
    l(x0, y0, x1, y1, color) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.d(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, color);
    },
    spark(x, y, r, color) {
      const c = color || "#ffc930";
      for (let k = 1; k <= r; k++) { const q = k === r ? c : "#ffffff"; S.d(x - k, y, q); S.d(x + k, y, q); S.d(x, y - k, q); S.d(x, y + k, q); }
      S.d(x, y, "#ffffff");
      if (r > 2) { S.d(x - 1, y - 1, c); S.d(x + 1, y + 1, c); S.d(x + 1, y - 1, c); S.d(x - 1, y + 1, c); }
    },
    steam(x, y, n, f, seed, amp) { // 立ちのぼる湯気
      for (let i = 0; i < n; i++) {
        const m = (((i - f + seed) % 16) + 16) % 16;
        if (m > 10) continue;
        const sx = x + Math.round((amp || 2) * Math.sin((i - f + seed) * TAU / 16)), sy = y - i;
        const thick = m > 1 && m < 9;
        S.d(sx, sy, "#ffffff"); S.d(sx + 1, sy, thick ? "#e4eaf7" : "#8f9bc0");
        if (thick) { S.d(sx - 1, sy, "#8f9bc0"); S.d(sx + 2, sy, "#8f9bc0"); }
      }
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
      let A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      if (Math.abs(A) < 1e-9) A = 1e-9;
      const D = B * B - A * Cc;
      if (D < 0) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  K = 0.84;
  function build(f, ph, S) {
    const pop = t => t < 0 || t > 10 ? 0 : t < 3 ? t / 3 : t < 6 ? 1 : (10 - t) / 4;
    const lk = pop(f % 24 - 2), rk = pop((f + 12) % 24 - 2);
    function mitt(s, main, rim, k) {
      const x = s * 14, y = k * 9, z = 36 + Math.sin(ph * 2 + s) + k * 2, q = 1 + k * 0.1;
      S.chain([[x + s * 3, y - 6, z - 10], [x + s * 6, y - 14, z - 28]], 5.2, 4.6, R(s < 0 ? "#342c42" : "#a3162a"), 1.2);
      S.chain([[x + s * 1.5, y - 3, z - 10], [x + s * 3, y - 7, z - 18]], 6.4, 6, R(main), 1.2);
      S.chain([[x + s * 2.4, y - 5.4, z - 15], [x + s * 2.6, y - 6, z - 16]], 6.7, 6.7, R("#dbe2f0"), 0.8);
      S.ell(x - s * 11 * q, y + 1, z - 6, 4.4 * q, 4 * q, 7.6 * q, R(main));
      S.xf(Rx(-Math.PI / 2), [x, y, z]);
      S.cyl(x, y, z - 4, z + 2, 11.5 * q, 13 * q, R(main));
      S.cyl(x, y, z + 2, z + 4.6, 13 * q, 11 * q, R(main), (lx, ly, lz, nx, ny, nz) => {
        if (nz < 0.5) return R(rim);
        const u = lx - x, v = ly - y, d = Math.hypot(u, v) / q;
        if (d < 2.4) return R("#ffffff");
        if (d < 4.8) return R("#d02c38");
        if (d < 7.4) return R("#f2f5fc");
        if (Math.abs(d - 9.4) < 0.6 && Math.floor(Math.atan2(v, u) * 6) & 1) return R(rim);
        return R(main);
      });
      S.xf(null);
    }
    mitt(-1, "#d02c38", "#ff8a74", lk);
    mitt(1, "#342c42", "#847a9e", rk);
    function impact(s, t) {
      if (t < 3 || t > 9) return;
      const p = S.proj(s * 14, 14, 50), r = 4 + (t - 3);
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + 0.2;
        for (let q = r; q < r + 4; q++) S.d(p[0] + q * Math.cos(a), p[1] + q * Math.sin(a), q < r + 2 ? "#ffc930" : "#f06a1e");
      }
      if (t < 6) S.spark(p[0], p[1], 5, "#ffc930");
    }
    impact(-1, f % 24);
    impact(1, (f + 12) % 24);
  }

  function render(f) {
    prims = []; over = []; curM = null; curT = null; curB = 0;
    build(f, f * TAU / N, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + EDGE, o = oid[i];
        const edge = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] === 0) {
        const x = q[1], y = q[2];
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[3];
      } else {
        const a = q[1], b = q[2];
        const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
        const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (let j = 0; j <= n; j++) {
          const k = j / n, x = Math.floor(ax + (bx - ax) * k), y = Math.floor(ay + (by - ay) * k);
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const i = y * size + x;
          const dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + q[4];
          if (!col[i] || dv >= dep[i] - 0.5) px[i] = q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return punching_mitts_iso;
},
function(){
const dosojin_statue_iso = (() => {
  // 道祖神の石像　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, DX = 0, DY = 3, TAU = Math.PI * 2;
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
  const ramps = {}, inks = {};
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function R(h) {
    if (!ramps[h]) { const b = rgb(h); ramps[h] = [mix(b, DARK, 0.55), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.58)].map(pack); }
    return ramps[h];
  }
  function C(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function F(h) { const c = C(h); return ramps["f" + h] || (ramps["f" + h] = [c, c, c, c, c]); }
  function noise(x, y) {
    let n = (Math.round(x) * 374761393 + Math.round(y) * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 7;
  }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, curB = 0;
  let K = 1, EDGE = 6;
  const OX = 40 + DX, OY = 56 + DY;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax=0:縦(z)方向 1:奥行き(y)方向 2:横(x)方向に伸びる凸多角柱
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [], n = P.length;
    const at = (u, v, w) => ax === 0 ? [u, v, w] : ax === 1 ? [u, w, v] : [w, u, v];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const v = at(ey, -ex, 0);
      pl.push(v[0], v[1], v[2], ey * p[0] - ex * p[1]);
    }
    const u = at(0, 0, 1);
    pl.push(u[0], u[1], u[2], a1, -u[0], -u[1], -u[2], -a0);
    const all = [];
    for (const p of P) all.push(at(p[0], p[1], a0), at(p[0], p[1], a1));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], p[j]); hi[j] = Math.max(hi[j], p[j]); }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // 以降の部品を pivot 中心に回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    bias(v) { curB = v || 0; }, // 重なりの前後を調整（ガラスの内側を見せるときなど）
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・持ち手・手足用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    proj(x, y, z) { // 立体の座標から画面上の位置を求める
      const w = world(x, y, z);
      return [Math.round(40 + K * (w[0] - w[1])), Math.round(56 + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    seg(a, b, color, lift) { // 奥行きを考慮する1pxの線
      over.push([1, world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), C(color), lift || 0]);
    },
    path(pts, color, lift) { for (let i = 1; i < pts.length; i++) S.seg(pts[i - 1], pts[i], color, lift); },
    d(x, y, color) { over.push([0, Math.round(x) + DX, Math.round(y) + DY, C(color)]); },
    l(x0, y0, x1, y1, color) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.d(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, color);
    },
    spark(x, y, r, color) {
      const c = color || "#ffc930";
      for (let k = 1; k <= r; k++) { const q = k === r ? c : "#ffffff"; S.d(x - k, y, q); S.d(x + k, y, q); S.d(x, y - k, q); S.d(x, y + k, q); }
      S.d(x, y, "#ffffff");
      if (r > 2) { S.d(x - 1, y - 1, c); S.d(x + 1, y + 1, c); S.d(x + 1, y - 1, c); S.d(x - 1, y + 1, c); }
    },
    steam(x, y, n, f, seed, amp) { // 立ちのぼる湯気
      for (let i = 0; i < n; i++) {
        const m = (((i - f + seed) % 16) + 16) % 16;
        if (m > 10) continue;
        const sx = x + Math.round((amp || 2) * Math.sin((i - f + seed) * TAU / 16)), sy = y - i;
        const thick = m > 1 && m < 9;
        S.d(sx, sy, "#ffffff"); S.d(sx + 1, sy, thick ? "#e4eaf7" : "#8f9bc0");
        if (thick) { S.d(sx - 1, sy, "#8f9bc0"); S.d(sx + 2, sy, "#8f9bc0"); }
      }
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
      let A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      if (Math.abs(A) < 1e-9) A = 1e-9;
      const D = B * B - A * Cc;
      if (D < 0) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  K = 0.89;
  function build(f, ph, S) {
    const rock = (main, moss) => (x, y, z) => {
      if (moss && moss(x, y, z)) return R(["#549238", "#82b842", "#356b30"][noise(x * 2 + z, y * 2 - z) % 3]);
      const n = noise(x + z * 2, y - z);
      return R(n === 0 ? "#6e7078" : n === 1 ? "#b6b7b6" : main);
    };
    // 台座
    S.cyl(0, 0, 0, 5, 24, 22, R("#93959a"), rock("#93959a", (x, y, z) => z > 3.5 && Math.hypot(x, y) > 17 && Math.sin(Math.atan2(y, x) * 4) > 0.35));
    // 丸い石
    S.ell(-3, -5, 27, 19, 10, 26, R("#93959a"), rock("#93959a", (x, y, z) => z > 44 + 3 * Math.sin(x * 0.7) || x < -17 + 2 * Math.sin(z * 0.6) || (z < 11 && Math.sin(x * 0.5) > 0.2)));
    // 寄り添う二体の浮き彫り
    function figure(cx, hz, lean) {
      S.cyl(cx, 4.5, 4, hz - 4, 7.6, 5.2, R("#b0b1b2"), (x, y, z, nx, ny) => {
        const u = x - cx;
        if (y > 4.5 && Math.abs(Math.abs(u) * 0.55 + 16 - z) < 0.8 && Math.abs(u) < 5) return R("#8c8e94");
        return R("#b0b1b2");
      });
      const hx = cx + lean;
      S.ell(hx, 6, hz + 1, 6.4, 6.2, 6.4, R("#cfcfc9"), (x, y, z) => {
        const u = (x - hx) * 0.83 - (y - 6) * 0.56, v = z - hz - 1;
        if ((x - hx) * 0.56 + (y - 6) * 0.83 > 2.5) {
          if (Math.abs(v - 1.6 + Math.abs(Math.abs(u) - 2.4) * 0.5) < 0.6 && Math.abs(Math.abs(u) - 2.4) < 1.5) return F("#251728");
          if (Math.abs(v + 2.2 - u * u * 0.18) < 0.6 && Math.abs(u) < 2) return F("#5a4a54");
          if (Math.abs(Math.abs(u) - 4) < 1 && Math.abs(v + 0.8) < 0.8) return F("#e8a0a0");
        }
        return R("#cfcfc9");
      });
      S.ell(cx + lean * 0.5 + 1, 9.4, hz - 7.6, 4.6, 2.8, 3.4, R("#d02c38"), (x, y, z) => R(z > hz - 4.6 ? "#ff8a74" : "#d02c38"));
    }
    figure(-9, 27, 1);
    figure(7, 30, -1);
    S.ell(-8, 4, 37, 5.2, 4, 2.4, R("#6e7078"));
    S.ell(6, 5, 40, 3.4, 3.4, 3.2, R("#6e7078"));
    // 風車
    const px = 18, py = -10;
    S.chain([[px, py, 4], [px, py, 41]], 1, 1, R("#c47a38"), 0.8);
    const spin = f * TAU / 4 / 12, hz = 43;
    ["#d02c38", "#ffc930", "#3484d4", "#35984a"].forEach((color, k) => {
      const a = spin + k * TAU / 4;
      S.fpr(py + 1, py + 2.2, [[px, hz], [px + 11 * Math.cos(a), hz + 11 * Math.sin(a)], [px + 9 * Math.cos(a + 1.1), hz + 9 * Math.sin(a + 1.1)]], R(color), (x, y, z) => {
        const u = x - px, v = z - hz, d = Math.abs(u * Math.sin(a) - v * Math.cos(a));
        return R(d < 0.8 && Math.hypot(u, v) > 2 ? "#ffffff" : color);
      });
    });
    S.ell(px, py + 3, hz, 2, 1.6, 2, R("#ffd045"));
    // 草と供え物
    [[-20, 10], [-14, 17], [0, 20], [15, 14], [21, 5], [-23, -2]].forEach(([x, y], i) => {
      const w = 2.4 * Math.sin(ph * 2 + i * 1.3);
      S.chain([[x, y, 1], [x - 1, y, 6], [x - 3 + w, y + 1, 9]], 1, 0.6, R("#549238"), 0.6);
      S.chain([[x, y, 1], [x + 1, y - 1, 7], [x + 1 + w, y - 1, 12 + (i % 2) * 2]], 1, 0.6, R("#82b842"), 0.6);
      S.chain([[x + 1, y, 1], [x + 3, y - 1, 4], [x + 4 + w, y - 1, 7]], 0.9, 0.6, R("#356b30"), 0.6);
    });
    S.ell(3, 16, 7, 3.6, 3.6, 2.6, R("#f2f5fc"), (x, y, z) => R(Math.hypot(x - 3, y - 16) < 1.6 && z > 8 ? "#ffc930" : "#f2f5fc"));
    if ((f + 6) % 24 < 8) S.spark(64, 12, 2, "#ffc930");
  }

  function render(f) {
    prims = []; over = []; curM = null; curT = null; curB = 0;
    build(f, f * TAU / N, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + EDGE, o = oid[i];
        const edge = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] === 0) {
        const x = q[1], y = q[2];
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[3];
      } else {
        const a = q[1], b = q[2];
        const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
        const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (let j = 0; j <= n; j++) {
          const k = j / n, x = Math.floor(ax + (bx - ax) * k), y = Math.floor(ay + (by - ay) * k);
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const i = y * size + x;
          const dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + q[4];
          if (!col[i] || dv >= dep[i] - 0.5) px[i] = q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return dosojin_statue_iso;
},
function(){
const moving_walkway_iso = (() => {
  // 動く歩道　12fps・60コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x は右下、y は左下、z は上。
  const size = 80, N = 60, TAU = Math.PI * 2;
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
  // 影は紫寄り、光は暖色寄りの5段階
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.28), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function C(h) { return pack(rgb(h)); }
  function rnd(n) { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], overs = [], voxels = [], curM = null, curT = [0, 0, 0];
  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k;
    if (o.M === undefined) { o.M = curM; o.t = curT; o.bc = world(o.c); }
    o.id = prims.length + 1;
    prims.push(o);
  }
  function planes2(pts, ax) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  // 凸多角形の角柱。ax: 0=上へ伸ばす(xy) 1=y方向へ伸ばす(xz) 2=x方向へ伸ばす(yz)
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    const pl = planes2(pts, ax).concat([[n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]]);
    const at = (p, a) => ax === 0 ? [p[0], p[1], a] : ax === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
    const all = pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(p => p[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(p => p[i])));
    add(0, { pl: pl.flat(), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot) { // pivot を中心に M で回す
      if (!M) { curM = null; curT = [0, 0, 0]; return; }
      const p = pivot || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい
      const A = world(a), B = world(b);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], h = Math.hypot(d[0], d[1], d[2]);
      const w = [d[0] / h, d[1] / h, d[2] / h];
      const s = Math.abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
      const sl = Math.hypot(s[0], s[1], s[2]), u = [s[0] / sl, s[1] / sl, s[2] / sl];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      add(1, { c: [0, 0, h / 2], q: [0, 0, 0, h, r0, (r1 - r0) / h], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat, M, t: A, bc: [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2] });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    proj(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2])]; },
    dot(p, color, bias) { const w = world(p); overs.push([0, S.proj(p[0], p[1], p[2]), color, w[0] + w[1] + w[2] + (bias || 1.5)]); },
    line(a, b, color, bias) { // 立体の手前にあるときだけ見える細い線
      const A = world(a), B = world(b), p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      overs.push([1, p, color, A[0] + A[1] + A[2] + (bias || 1.5), q, B[0] + B[1] + B[2] + (bias || 1.5)]);
    },
    vox(p, color, edge, id) { // 1ドット分の面（布や糸など）
      const w = world(p);
      voxels.push([S.proj(p[0], p[1], p[2]), color, w[0] + w[1] + w[2], edge || color, -(id || 1)]);
    },
    scr(x, y, color) { overs.push([0, [Math.round(x), Math.round(y)], color, 1e9]); }, // 画面座標へ直接
    spark(p, r, c1, c2) { // 十字のきらめき
      const q = S.proj(p[0], p[1], p[2]);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 || c1 : c1;
        S.scr(q[0] + k, q[1], c); S.scr(q[0], q[1] + k, c);
      }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A * zb * zb + 2 * B * zb + Cc <= 0 && q[4] + kk * (oz + zb * dz - q[2]) >= 0) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        const D = B * B - A * Cc;
        if (D < 0 || Math.abs(A) < 1e-6) return false;
        const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
        s = -1e9;
        for (const v of [r1, r2]) if (v >= za && v <= zb && v > s && q[4] + kk * (oz + v * dz - q[2]) >= 0) s = v;
        if (s === -1e9) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function plot(x, y, c, d) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d >= dep[i]) px[i] = c;
  }

  function render(t) {
    prims = []; overs = []; voxels = []; curM = null; curT = [0, 0, 0];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734)];
          lin[i] = r[0];
        }
      }
    }
    for (const v of voxels) {
      const x = v[0][0], y = v[0][1], i = y * size + x;
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2 || v[2] <= dep[i]) continue;
      dep[i] = v[2]; col[i] = v[1]; lin[i] = v[3]; oid[i] = v[4];
    }
    // 手前の部品の縁に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x, l = x > 0, r = x < size - 1, u = y > 0, d = y < size - 1;
        if (col[i]) {
          const z = dep[i] + 7;
          px[i] = (l && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > z) || (r && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > z) ||
            (u && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > z) || (d && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > z) ? lin[i] : col[i];
        } else {
          px[i] = (l && col[i - 1]) || (r && col[i + 1]) || (u && col[i - size]) || (d && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const o of overs) {
      const a = o[1];
      if (o[0] === 0) { plot(a[0], a[1], o[2], o[3]); continue; }
      const b = o[4], n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let k = 0; k <= n; k++) plot(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), o[2], o[3] + (o[5] - o[3]) * k / n);
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 48;
  const silver = ramp("#a9b4cc"), belt = ramp("#3c3a54"), yellow = ramp("#f2b51f"), lemon = ramp("#fff08a");
  const floorA = ramp("#3a3f5a"), floorB = ramp("#a5aeca"), floorC = ramp("#6b7393"), glass = ramp("#b4e4f0", 0.4);

  function build(t, S) {
    S.box(-21, 21, -12, 12, 0, 6, silver, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        if (Math.abs(y) > 8.5) return Math.abs(y) > 10.4 ? lemon : yellow;
        if (Math.abs(x) > 17.5) return (Math.floor(y + 40) % 3 === 0) ? floorC : silver;
        const p = (((x / 8 - t / 10) % 1) + 1) % 1;
        return p < 0.34 ? floorA : p < 0.56 ? floorB : floorC;
      }
      if (z > 3.2 && z < 4.6) return yellow;
      return silver;
    });
    for (const sg of [-1, 1]) {
      const y = sg * 11;
      for (const x of [-17, 0, 17]) S.box(x - 1, x + 1, y - 1, y + 1, 6, 14, silver);
      S.box(-17, 17, y - 0.5, y + 0.5, 8, 9, glass);
      const mark = (lx) => ((((lx - t) % 10) + 10) % 10 < 2.4 ? floorB : belt);
      S.box(-18, 18, y - 1.6, y + 1.6, 14, 17, belt, mark);
      for (const x of [-18, 18]) S.ell(x, y, 15.5, 2.4, 1.8, 2, belt);
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return moving_walkway_iso;
},
function(){
const car_wash_machine_iso = (() => {
  // 自動洗車機　12fps・60コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x は右下、y は左下、z は上。
  const size = 80, N = 60, TAU = Math.PI * 2;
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
  // 影は紫寄り、光は暖色寄りの5段階
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.28), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function C(h) { return pack(rgb(h)); }
  function rnd(n) { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], overs = [], voxels = [], curM = null, curT = [0, 0, 0];
  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k;
    if (o.M === undefined) { o.M = curM; o.t = curT; o.bc = world(o.c); }
    o.id = prims.length + 1;
    prims.push(o);
  }
  function planes2(pts, ax) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  // 凸多角形の角柱。ax: 0=上へ伸ばす(xy) 1=y方向へ伸ばす(xz) 2=x方向へ伸ばす(yz)
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    const pl = planes2(pts, ax).concat([[n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]]);
    const at = (p, a) => ax === 0 ? [p[0], p[1], a] : ax === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
    const all = pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(p => p[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(p => p[i])));
    add(0, { pl: pl.flat(), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot) { // pivot を中心に M で回す
      if (!M) { curM = null; curT = [0, 0, 0]; return; }
      const p = pivot || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい
      const A = world(a), B = world(b);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], h = Math.hypot(d[0], d[1], d[2]);
      const w = [d[0] / h, d[1] / h, d[2] / h];
      const s = Math.abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
      const sl = Math.hypot(s[0], s[1], s[2]), u = [s[0] / sl, s[1] / sl, s[2] / sl];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      add(1, { c: [0, 0, h / 2], q: [0, 0, 0, h, r0, (r1 - r0) / h], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat, M, t: A, bc: [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2] });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    proj(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2])]; },
    dot(p, color, bias) { const w = world(p); overs.push([0, S.proj(p[0], p[1], p[2]), color, w[0] + w[1] + w[2] + (bias || 1.5)]); },
    line(a, b, color, bias) { // 立体の手前にあるときだけ見える細い線
      const A = world(a), B = world(b), p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      overs.push([1, p, color, A[0] + A[1] + A[2] + (bias || 1.5), q, B[0] + B[1] + B[2] + (bias || 1.5)]);
    },
    vox(p, color, edge, id) { // 1ドット分の面（布や糸など）
      const w = world(p);
      voxels.push([S.proj(p[0], p[1], p[2]), color, w[0] + w[1] + w[2], edge || color, -(id || 1)]);
    },
    scr(x, y, color) { overs.push([0, [Math.round(x), Math.round(y)], color, 1e9]); }, // 画面座標へ直接
    spark(p, r, c1, c2) { // 十字のきらめき
      const q = S.proj(p[0], p[1], p[2]);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 || c1 : c1;
        S.scr(q[0] + k, q[1], c); S.scr(q[0], q[1] + k, c);
      }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A * zb * zb + 2 * B * zb + Cc <= 0 && q[4] + kk * (oz + zb * dz - q[2]) >= 0) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        const D = B * B - A * Cc;
        if (D < 0 || Math.abs(A) < 1e-6) return false;
        const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
        s = -1e9;
        for (const v of [r1, r2]) if (v >= za && v <= zb && v > s && q[4] + kk * (oz + v * dz - q[2]) >= 0) s = v;
        if (s === -1e9) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function plot(x, y, c, d) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d >= dep[i]) px[i] = c;
  }

  function render(t) {
    prims = []; overs = []; voxels = []; curM = null; curT = [0, 0, 0];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734)];
          lin[i] = r[0];
        }
      }
    }
    for (const v of voxels) {
      const x = v[0][0], y = v[0][1], i = y * size + x;
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2 || v[2] <= dep[i]) continue;
      dep[i] = v[2]; col[i] = v[1]; lin[i] = v[3]; oid[i] = v[4];
    }
    // 手前の部品の縁に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x, l = x > 0, r = x < size - 1, u = y > 0, d = y < size - 1;
        if (col[i]) {
          const z = dep[i] + 7;
          px[i] = (l && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > z) || (r && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > z) ||
            (u && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > z) || (d && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > z) ? lin[i] : col[i];
        } else {
          px[i] = (l && col[i - 1]) || (r && col[i + 1]) || (u && col[i - size]) || (d && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const o of overs) {
      const a = o[1];
      if (o[0] === 0) { plot(a[0], a[1], o[2], o[3]); continue; }
      const b = o[4], n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let k = 0; k <= n; k++) plot(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), o[2], o[3] + (o[5] - o[3]) * k / n);
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 37, OY = 58;
  const blue = ramp("#2f7ad8"), pale = ramp("#c8cee0"), red = ramp("#e32f3c"), glass = ramp("#7cc9ee", 0.4);
  const tire = ramp("#332d45"), hub = flat("#d6deee"), orange = flat("#e8892a"), lamp = flat("#fff27a");
  const teal = ramp("#35c9c0"), gold = ramp("#ffc22e"), dark = ramp("#59607e");
  const foam = ramp("#e6f8ff", 0.34);

  function build(t, S) {
    for (const y of [-6, 6]) S.box(-21, 21, y - 2, y + 2, 0, 1.5, dark);
    // 門（奥の柱・手前の柱・梁）
    for (const sg of [-1, 1]) {
      S.box(-3, 3, sg * 17 - 2, sg * 17 + 2, 0, 31, blue);
      S.box(-4.5, 4.5, sg * 17 - 3, sg * 17 + 3, 0, 4, pale);
    }
    S.box(-4, 4, -19.5, 19.5, 31, 38, blue, (x, y, z, nx) => {
      if (nx > 0.5 && Math.abs(z - 34.5) < 2) {
        const i = Math.round(y / 7);
        if (Math.abs(y - i * 7) < 1.8 && Math.abs(i) <= 2) return (Math.floor(t / 5) + i + 6) % 3 === 0 ? lamp : orange;
      }
      return z > 36.5 ? pale : blue;
    });
    // 赤い小型車
    const cx = Math.round(5 * Math.sin(TAU * t / 60));
    S.box(cx - 12, cx + 12, -6, 6, 4, 11, red, (x, y, z, nx) => (nx > 0.5 && z > 6 && z < 9 && Math.abs(y) > 3 ? lamp : red));
    S.box(cx - 8, cx + 4, -5, 5, 11, 17, red, (x, y, z, nx, ny, nz) => (nz < 0.5 && z < 15.6 && ((ny > 0.5 && Math.abs(x - cx + 6.5) > 1 && Math.abs(x - cx + 1.5) > 0.8 && x < cx + 2.8) || (nx > 0.5 && Math.abs(y) < 3.8)) ? glass : red));
    for (const dx of [-8, 8]) for (const sg of [-1, 1]) {
      S.rod([cx + dx, sg * 5, 4], [cx + dx, sg * 7.4, 4], 4, 4, tire);
      S.ell(cx + dx, sg * 7.6, 4, 1.6, 0.8, 1.6, hub);
      if (sg > 0) S.dot([cx + dx + Math.round(Math.cos(t * TAU / 12)), 8.6, 4 + Math.round(Math.sin(t * TAU / 12))], C("#59607e"), 3);
    }
    // 回転ブラシ
    for (const sg of [-1, 1]) {
      const y = sg * (12.5 - 1.8 * Math.abs(Math.sin(TAU * t / 30)));
      const stripe = (lx, ly, lz) => {
        const a = Math.atan2(ly - y, lx) / TAU;
        return ((Math.floor(a * 8 + lz / 5 - sg * t / 5) % 2) + 2) % 2 ? gold : teal;
      };
      for (let k = 0; k < 6; k++) S.cyl(0, y, 6 + k * 3.8, 9 + k * 3.8, 5.2, 5.2, teal, stripe);
      S.cyl(0, y, 4, 30, 1.2, 1.2, pale);
    }
    // 泡と水滴
    for (let i = 0; i < 12; i++) {
      const p = ((t + i * 11) % 30) / 30, sg = i % 2 ? 1 : -1;
      const pos = [(rnd(i + 3) - 0.5) * 22 + 6, sg * (7 + rnd(i) * 9 + p * 5), 9 + rnd(i + 20) * 17 + Math.sin(p * Math.PI) * 8];
      if (i % 3 === 0) { S.line(pos, [pos[0], pos[1], pos[2] - 2.5], C("#48aef0"), 12); S.dot(pos, C("#d8f4ff"), 13); }
      else { const r = i % 3 === 1 ? 2.1 : 1.4; S.ell(pos[0] + 6, pos[1], pos[2] + 3, r, r, r, foam); }
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return car_wash_machine_iso;
},
function(){
const glow_spin_top_iso = (() => {
  // 光る電飾コマ　12fps・60コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x は右下、y は左下、z は上。
  const size = 80, N = 60, TAU = Math.PI * 2;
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
  // 影は紫寄り、光は暖色寄りの5段階
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.28), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function C(h) { return pack(rgb(h)); }
  function rnd(n) { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], overs = [], voxels = [], curM = null, curT = [0, 0, 0];
  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k;
    if (o.M === undefined) { o.M = curM; o.t = curT; o.bc = world(o.c); }
    o.id = prims.length + 1;
    prims.push(o);
  }
  function planes2(pts, ax) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  // 凸多角形の角柱。ax: 0=上へ伸ばす(xy) 1=y方向へ伸ばす(xz) 2=x方向へ伸ばす(yz)
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    const pl = planes2(pts, ax).concat([[n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]]);
    const at = (p, a) => ax === 0 ? [p[0], p[1], a] : ax === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
    const all = pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(p => p[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(p => p[i])));
    add(0, { pl: pl.flat(), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot) { // pivot を中心に M で回す
      if (!M) { curM = null; curT = [0, 0, 0]; return; }
      const p = pivot || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい
      const A = world(a), B = world(b);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], h = Math.hypot(d[0], d[1], d[2]);
      const w = [d[0] / h, d[1] / h, d[2] / h];
      const s = Math.abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
      const sl = Math.hypot(s[0], s[1], s[2]), u = [s[0] / sl, s[1] / sl, s[2] / sl];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      add(1, { c: [0, 0, h / 2], q: [0, 0, 0, h, r0, (r1 - r0) / h], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat, M, t: A, bc: [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2] });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    proj(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2])]; },
    dot(p, color, bias) { const w = world(p); overs.push([0, S.proj(p[0], p[1], p[2]), color, w[0] + w[1] + w[2] + (bias || 1.5)]); },
    line(a, b, color, bias) { // 立体の手前にあるときだけ見える細い線
      const A = world(a), B = world(b), p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      overs.push([1, p, color, A[0] + A[1] + A[2] + (bias || 1.5), q, B[0] + B[1] + B[2] + (bias || 1.5)]);
    },
    vox(p, color, edge, id) { // 1ドット分の面（布や糸など）
      const w = world(p);
      voxels.push([S.proj(p[0], p[1], p[2]), color, w[0] + w[1] + w[2], edge || color, -(id || 1)]);
    },
    scr(x, y, color) { overs.push([0, [Math.round(x), Math.round(y)], color, 1e9]); }, // 画面座標へ直接
    spark(p, r, c1, c2) { // 十字のきらめき
      const q = S.proj(p[0], p[1], p[2]);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 || c1 : c1;
        S.scr(q[0] + k, q[1], c); S.scr(q[0], q[1] + k, c);
      }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A * zb * zb + 2 * B * zb + Cc <= 0 && q[4] + kk * (oz + zb * dz - q[2]) >= 0) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        const D = B * B - A * Cc;
        if (D < 0 || Math.abs(A) < 1e-6) return false;
        const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
        s = -1e9;
        for (const v of [r1, r2]) if (v >= za && v <= zb && v > s && q[4] + kk * (oz + v * dz - q[2]) >= 0) s = v;
        if (s === -1e9) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function plot(x, y, c, d) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d >= dep[i]) px[i] = c;
  }

  function render(t) {
    prims = []; overs = []; voxels = []; curM = null; curT = [0, 0, 0];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734)];
          lin[i] = r[0];
        }
      }
    }
    for (const v of voxels) {
      const x = v[0][0], y = v[0][1], i = y * size + x;
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2 || v[2] <= dep[i]) continue;
      dep[i] = v[2]; col[i] = v[1]; lin[i] = v[3]; oid[i] = v[4];
    }
    // 手前の部品の縁に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x, l = x > 0, r = x < size - 1, u = y > 0, d = y < size - 1;
        if (col[i]) {
          const z = dep[i] + 7;
          px[i] = (l && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > z) || (r && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > z) ||
            (u && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > z) || (d && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > z) ? lin[i] : col[i];
        } else {
          px[i] = (l && col[i - 1]) || (r && col[i + 1]) || (u && col[i - size]) || (d && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const o of overs) {
      const a = o[1];
      if (o[0] === 0) { plot(a[0], a[1], o[2], o[3]); continue; }
      const b = o[4], n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let k = 0; k <= n; k++) plot(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), o[2], o[3] + (o[5] - o[3]) * k / n);
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 56;
  const silver = ramp("#a9b4cc"), acrylic = ramp("#b4e9f4", 0.42), rim = ramp("#6fb6d8"), pink = ramp("#ec3f66");
  const hues = ["#ff4f62", "#ff9d2e", "#ffe84a", "#4fe06a", "#3fc4ff", "#a878ff"];
  const rainbow = hues.map(h => ramp(h, 0.3)), white = flat("#ffffff");

  function build(t, S) {
    const a = TAU * t / 30;
    S.xf(mul(Rz(a), mul(Ry(0.13), Rz(-a))), [0, 0, 0]);
    const light = (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x, y), ang = Math.atan2(y, x) / TAU;
      if (nz < 0.5) {
        const k = Math.floor(ang * 18 + t / 2.5 + 180);
        return k % 2 ? rim : rainbow[(k + Math.floor(t / 10)) % 6];
      }
      const ring = r > 14.5 && r < 19.5 ? 0 : r > 9 && r < 12.5 ? 1 : -1;
      if (ring < 0) return r > 19.5 ? white : acrylic;
      const k = Math.floor(ang * 12 + (ring ? -t / 2.5 : t / 2.5) + 120);
      const i = (k + Math.floor(t / 10)) % 6;
      return k % 2 === 0 ? rainbow[i] : ring ? white : rainbow[(i + 1) % 6];
    };
    S.cyl(0, 0, 0, 13, 0.8, 9, silver);
    S.cyl(0, 0, 13, 17, 14, 22, rim);
    S.cyl(0, 0, 17, 21, 22, 22, rim, light);
    S.ell(0, 0, 21, 8, 8, 4, silver);
    S.cyl(0, 0, 21, 35, 2.4, 2.4, silver);
    S.cyl(0, 0, 25, 27, 4, 4, silver);
    S.ell(0, 0, 37, 5, 5, 4, pink);
    S.xf(null);
    // 周りを流れる光の輪
    for (let i = 0; i < 4; i++) {
      for (let k = 0; k < 7; k++) {
        const b = t * TAU / 20 + i * TAU / 4 - k * 0.07;
        S.dot([Math.cos(b) * 25, Math.sin(b) * 25, 14 + 2 * Math.sin(b * 2)], C(hues[(i + Math.floor(t / 5)) % 6]), 4);
      }
    }
    for (let i = 0; i < 3; i++) {
      const p = (t + i * 7) % 20;
      if (p < 10) S.spark([[-20, 8, 33], [9, -20, 30], [20, 8, 4]][i], p > 2 && p < 7 ? 2 : 1, WHITE, C(hues[(i * 2 + Math.floor(t / 6)) % 6]));
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return glow_spin_top_iso;
},
function(){
const bouncing_head_clown_iso = (() => {
  // 首ばねピエロ　12fps・60コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x は右下、y は左下、z は上。
  const size = 80, N = 60, TAU = Math.PI * 2;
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
  // 影は紫寄り、光は暖色寄りの5段階
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.28), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function C(h) { return pack(rgb(h)); }
  function rnd(n) { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], overs = [], voxels = [], curM = null, curT = [0, 0, 0];
  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k;
    if (o.M === undefined) { o.M = curM; o.t = curT; o.bc = world(o.c); }
    o.id = prims.length + 1;
    prims.push(o);
  }
  function planes2(pts, ax) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  // 凸多角形の角柱。ax: 0=上へ伸ばす(xy) 1=y方向へ伸ばす(xz) 2=x方向へ伸ばす(yz)
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    const pl = planes2(pts, ax).concat([[n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]]);
    const at = (p, a) => ax === 0 ? [p[0], p[1], a] : ax === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
    const all = pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(p => p[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(p => p[i])));
    add(0, { pl: pl.flat(), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot) { // pivot を中心に M で回す
      if (!M) { curM = null; curT = [0, 0, 0]; return; }
      const p = pivot || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい
      const A = world(a), B = world(b);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], h = Math.hypot(d[0], d[1], d[2]);
      const w = [d[0] / h, d[1] / h, d[2] / h];
      const s = Math.abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
      const sl = Math.hypot(s[0], s[1], s[2]), u = [s[0] / sl, s[1] / sl, s[2] / sl];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      add(1, { c: [0, 0, h / 2], q: [0, 0, 0, h, r0, (r1 - r0) / h], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat, M, t: A, bc: [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2] });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    proj(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2])]; },
    dot(p, color, bias) { const w = world(p); overs.push([0, S.proj(p[0], p[1], p[2]), color, w[0] + w[1] + w[2] + (bias || 1.5)]); },
    line(a, b, color, bias) { // 立体の手前にあるときだけ見える細い線
      const A = world(a), B = world(b), p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      overs.push([1, p, color, A[0] + A[1] + A[2] + (bias || 1.5), q, B[0] + B[1] + B[2] + (bias || 1.5)]);
    },
    vox(p, color, edge, id) { // 1ドット分の面（布や糸など）
      const w = world(p);
      voxels.push([S.proj(p[0], p[1], p[2]), color, w[0] + w[1] + w[2], edge || color, -(id || 1)]);
    },
    scr(x, y, color) { overs.push([0, [Math.round(x), Math.round(y)], color, 1e9]); }, // 画面座標へ直接
    spark(p, r, c1, c2) { // 十字のきらめき
      const q = S.proj(p[0], p[1], p[2]);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 || c1 : c1;
        S.scr(q[0] + k, q[1], c); S.scr(q[0], q[1] + k, c);
      }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A * zb * zb + 2 * B * zb + Cc <= 0 && q[4] + kk * (oz + zb * dz - q[2]) >= 0) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        const D = B * B - A * Cc;
        if (D < 0 || Math.abs(A) < 1e-6) return false;
        const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
        s = -1e9;
        for (const v of [r1, r2]) if (v >= za && v <= zb && v > s && q[4] + kk * (oz + v * dz - q[2]) >= 0) s = v;
        if (s === -1e9) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function plot(x, y, c, d) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d >= dep[i]) px[i] = c;
  }

  function render(t) {
    prims = []; overs = []; voxels = []; curM = null; curT = [0, 0, 0];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734)];
          lin[i] = r[0];
        }
      }
    }
    for (const v of voxels) {
      const x = v[0][0], y = v[0][1], i = y * size + x;
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2 || v[2] <= dep[i]) continue;
      dep[i] = v[2]; col[i] = v[1]; lin[i] = v[3]; oid[i] = v[4];
    }
    // 手前の部品の縁に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x, l = x > 0, r = x < size - 1, u = y > 0, d = y < size - 1;
        if (col[i]) {
          const z = dep[i] + 7;
          px[i] = (l && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > z) || (r && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > z) ||
            (u && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > z) || (d && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > z) ? lin[i] : col[i];
        } else {
          px[i] = (l && col[i - 1]) || (r && col[i + 1]) || (u && col[i - size]) || (d && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const o of overs) {
      const a = o[1];
      if (o[0] === 0) { plot(a[0], a[1], o[2], o[3]); continue; }
      const b = o[4], n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let k = 0; k <= n; k++) plot(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), o[2], o[3] + (o[5] - o[3]) * k / n);
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 63;
  const blue = ramp("#2f73d0"), gold = ramp("#ffcc32"), lemon = flat("#ffe66a"), silver = ramp("#b4bed6");
  const skin = ramp("#ffe3c6", 0.32), hair = ramp("#f47a24"), red = ramp("#e32f3c"), teal = ramp("#2fbb8e");
  const white = ramp("#f4eeff", 0.35), pink = ramp("#ec3f66"), dark = flat("#251728"), cheek = flat("#ff8f8f"), brow = flat("#3f8fe0"), dot = ramp("#fff6b0", 0.3);

  function build(t, S) {
    const sw = Math.sin(TAU * t / 30), d = 4 * sw;
    const hx = d, hy = -d, hz = 29 + 1.6 * Math.cos(TAU * t / 15);
    S.box(-12, 12, -12, 12, 0, 8, blue, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return blue;
      const u = nx > 0.5 ? y : x;
      for (const c of [-7, 0, 7]) if (Math.abs(u - c) + Math.abs(z - 4) <= 2) return lemon;
      return blue;
    });
    S.cyl(0, 0, 8, 10, 10, 10, gold);
    // 銀の長いばね
    for (let i = 0; i <= 90; i++) {
      const k = i / 90, a = k * TAU * 4.5;
      S.ell(hx * k * k + Math.cos(a) * 6.4, hy * k * k + Math.sin(a) * 6.4, 10.5 + k * (hz - 20), 1.2, 1.2, 1.2, silver);
    }
    const face = 0.72;
    const at = (az, el, r) => [hx + Math.cos(face + az) * Math.cos(el) * r, hy + Math.sin(face + az) * Math.cos(el) * r, hz + Math.sin(el) * r];
    const ball = (p, r, m) => S.ell(p[0], p[1], p[2], r, r, r, m);
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10;
      S.ell(hx + Math.cos(a) * 7.5, hy + Math.sin(a) * 7.5, hz - 9.5, 3.4, 3.4, 2.2, i % 2 ? gold : white);
    }
    S.ell(hx, hy, hz, 11, 11, 10.5, skin);
    for (const sg of [-1, 1]) {
      ball(at(sg * 1.75, 0.05, 10.5), 5, hair);
      ball(at(sg * 1.6, -0.3, 10.5), 3.6, hair);
    }
    ball(at(3.14, 0, 9), 5.5, hair);
    const blink = t % 30 >= 27;
    for (const sg of [-1, 1]) {
      if (blink) for (let k = -1; k <= 1; k++) S.dot(at(sg * 0.42 + k * 0.1, 0.16, 11.2), dark[0], 3);
      else {
        ball(at(sg * 0.42, 0.16, 10.5), 1.7, dark);
        S.dot(at(sg * 0.42 - 0.05, 0.24, 12.4), WHITE, 3);
      }
      for (let k = -2; k <= 2; k++) S.dot(at(sg * 0.42 + k * 0.08, 0.48 - Math.abs(k) * 0.015, 11.3), brow[0], 3);
      ball(at(sg * 0.66, -0.2, 9.8), 1.8, cheek);
    }
    for (let k = -5; k <= 5; k++) {
      const p = at(k * 0.085, -0.5 + k * k * 0.009, 11.2);
      S.dot(p, C("#c92338"), 3); S.dot([p[0], p[1], p[2] - 1], C("#c92338"), 3);
    }
    ball(at(0, -0.1, 11.8), 3, red);
    // 水玉の帽子
    const tipx = 3 * Math.sin(TAU * t / 30 - 1.1);
    S.cyl(hx, hy, hz + 7.5, hz + 10, 9.4, 9.4, pink);
    for (let k = 0; k < 4; k++) {
      const ox = tipx * k / 6, z0 = hz + 10 + k * 3.2;
      S.cyl(hx + ox, hy - ox, z0, z0 + 3.2, 8 - k * 1.8, 6.2 - k * 1.8, teal, (x, y, z) => {
        const a = Math.atan2(y - hy + ox, x - hx - ox) / TAU;
        const m = ((a * 6 + k * 0.5 + 8) % 1);
        return Math.abs(m - 0.5) < 0.2 && Math.abs(z - z0 - 1.6) < 1.1 ? dot : teal;
      });
    }
    ball([hx + tipx * 0.7, hy - tipx * 0.7, hz + 24], 3, gold);
    if (Math.abs(sw) > 0.75) {
      const s = sw > 0 ? -1 : 1, p = S.proj(hx, hy, hz);
      for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) S.scr(p[0] + s * (19 + k), p[1] - 5 + i * 6, C("#7fa0d8"));
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bouncing_head_clown_iso;
},
function(){
const windup_marching_soldier_iso = (() => {
  // ぜんまい行進兵　12fps・60コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x は右下、y は左下、z は上。
  const size = 80, N = 60, TAU = Math.PI * 2;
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
  // 影は紫寄り、光は暖色寄りの5段階
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.28), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function C(h) { return pack(rgb(h)); }
  function rnd(n) { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], overs = [], voxels = [], curM = null, curT = [0, 0, 0];
  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k;
    if (o.M === undefined) { o.M = curM; o.t = curT; o.bc = world(o.c); }
    o.id = prims.length + 1;
    prims.push(o);
  }
  function planes2(pts, ax) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  // 凸多角形の角柱。ax: 0=上へ伸ばす(xy) 1=y方向へ伸ばす(xz) 2=x方向へ伸ばす(yz)
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    const pl = planes2(pts, ax).concat([[n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]]);
    const at = (p, a) => ax === 0 ? [p[0], p[1], a] : ax === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
    const all = pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(p => p[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(p => p[i])));
    add(0, { pl: pl.flat(), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot) { // pivot を中心に M で回す
      if (!M) { curM = null; curT = [0, 0, 0]; return; }
      const p = pivot || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい
      const A = world(a), B = world(b);
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], h = Math.hypot(d[0], d[1], d[2]);
      const w = [d[0] / h, d[1] / h, d[2] / h];
      const s = Math.abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
      const sl = Math.hypot(s[0], s[1], s[2]), u = [s[0] / sl, s[1] / sl, s[2] / sl];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      add(1, { c: [0, 0, h / 2], q: [0, 0, 0, h, r0, (r1 - r0) / h], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat, M, t: A, bc: [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2] });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    proj(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2])]; },
    dot(p, color, bias) { const w = world(p); overs.push([0, S.proj(p[0], p[1], p[2]), color, w[0] + w[1] + w[2] + (bias || 1.5)]); },
    line(a, b, color, bias) { // 立体の手前にあるときだけ見える細い線
      const A = world(a), B = world(b), p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      overs.push([1, p, color, A[0] + A[1] + A[2] + (bias || 1.5), q, B[0] + B[1] + B[2] + (bias || 1.5)]);
    },
    vox(p, color, edge, id) { // 1ドット分の面（布や糸など）
      const w = world(p);
      voxels.push([S.proj(p[0], p[1], p[2]), color, w[0] + w[1] + w[2], edge || color, -(id || 1)]);
    },
    scr(x, y, color) { overs.push([0, [Math.round(x), Math.round(y)], color, 1e9]); }, // 画面座標へ直接
    spark(p, r, c1, c2) { // 十字のきらめき
      const q = S.proj(p[0], p[1], p[2]);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 || c1 : c1;
        S.scr(q[0] + k, q[1], c); S.scr(q[0], q[1] + k, c);
      }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A * zb * zb + 2 * B * zb + Cc <= 0 && q[4] + kk * (oz + zb * dz - q[2]) >= 0) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        const D = B * B - A * Cc;
        if (D < 0 || Math.abs(A) < 1e-6) return false;
        const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
        s = -1e9;
        for (const v of [r1, r2]) if (v >= za && v <= zb && v > s && q[4] + kk * (oz + v * dz - q[2]) >= 0) s = v;
        if (s === -1e9) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function plot(x, y, c, d) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d >= dep[i]) px[i] = c;
  }

  function render(t) {
    prims = []; overs = []; voxels = []; curM = null; curT = [0, 0, 0];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734)];
          lin[i] = r[0];
        }
      }
    }
    for (const v of voxels) {
      const x = v[0][0], y = v[0][1], i = y * size + x;
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2 || v[2] <= dep[i]) continue;
      dep[i] = v[2]; col[i] = v[1]; lin[i] = v[3]; oid[i] = v[4];
    }
    // 手前の部品の縁に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x, l = x > 0, r = x < size - 1, u = y > 0, d = y < size - 1;
        if (col[i]) {
          const z = dep[i] + 7;
          px[i] = (l && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > z) || (r && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > z) ||
            (u && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > z) || (d && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > z) ? lin[i] : col[i];
        } else {
          px[i] = (l && col[i - 1]) || (r && col[i + 1]) || (u && col[i - size]) || (d && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const o of overs) {
      const a = o[1];
      if (o[0] === 0) { plot(a[0], a[1], o[2], o[3]); continue; }
      const b = o[4], n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let k = 0; k <= n; k++) plot(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), o[2], o[3] + (o[5] - o[3]) * k / n);
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 36, OY = 67;
  const blue = ramp("#2a5cc4"), wood = ramp("#eab27a", 0.45), gold = ramp("#f0b428"), black = ramp("#35304a", 0.5);
  const white = ramp("#e4e4f2", 0.36), red = ramp("#e32f3c"), skinDark = flat("#251728"), pom = ramp("#ff5a4c"), cheek = flat("#ff8170");

  function build(t, S) {
    const step = Math.sin(TAU * t / 20), bob = Math.abs(step) > 0.7 ? 1 : 0;
    // 脚（交互に持ち上げる）
    for (const [sg, v] of [[-1, step], [1, -step]]) {
      const lift = Math.max(0, v * 6), x = sg * 4.6, y = lift * 0.7;
      S.box(x - 2.8, x + 2.8, y - 2.8, y + 2.8, 4 + lift, 16 + bob, white);
      S.box(x - 3.6, x + 3.6, y - 3.4, y + 5, lift, 4.5 + lift, black);
    }
    const z = bob;
    // 胴
    S.box(-9, 9, -6, 6, 15 + z, 31 + z, blue, (x, y, zz, nx, ny) => {
      if (zz < 17 + z) return gold;
      if (ny > 0.5 && zz > 27 + z && Math.abs(x) < 6) return Math.abs(Math.abs(x) - (31 + z - zz)) < 1 ? gold : blue;
      return blue;
    });
    for (const sg of [-1, 1]) S.ell(sg * 9, 0, 30.5 + z, 3.6, 4.2, 2.2, gold);
    // 太鼓
    S.cyl(0, 11, 17 + z, 26 + z, 7.6, 7.6, red, (x, y, zz, nx, ny, nz) => {
      if (nz > 0.5) return Math.hypot(x, y - 11) > 6 ? gold : white;
      if (zz < 18.4 + z || zz > 24.6 + z) return gold;
      const a = Math.atan2(y - 11, x) * 2.4, u = ((a + (zz - z) / 6) % 1 + 1) % 1, w = ((a - (zz - z) / 6) % 1 + 1) % 1;
      return u < 0.16 || w < 0.16 ? gold : red;
    });
    // 腕と撥
    for (const [sg, v] of [[-1, step], [1, -step]]) {
      const up = Math.max(0, v * 5);
      const hand = [sg * 10, 8, 26 + z + up];
      S.rod([sg * 10, 0, 29 + z], hand, 2.6, 2.3, blue);
      S.ell(hand[0], hand[1], hand[2], 2.6, 2.6, 2.6, wood);
      S.rod(hand, [sg * 3, 12, 27 + z + up], 0.9, 0.9, wood);
      S.ell(sg * 3, 12, 27 + z + up, 1.4, 1.4, 1.4, white);
    }
    // 頭と顔
    S.cyl(0, 0, 31 + z, 41 + z, 6.6, 6.6, wood);
    for (const a of [1.17, 2.07]) {
      const p = [Math.cos(a) * 6.8, Math.sin(a) * 6.8, 37.5 + z];
      S.ell(p[0], p[1], p[2], 1.1, 1.1, 1.6, skinDark);
      S.dot([p[0], p[1], p[2] + 1], WHITE, 3);
    }
    for (const a of [0.72, 2.52]) S.ell(Math.cos(a) * 6.5, Math.sin(a) * 6.5, 34.5 + z, 1.3, 1.3, 1, cheek);
    for (let k = -2; k <= 2; k++) S.dot([Math.cos(1.6 + k * 0.14) * 6.8, Math.sin(1.6 + k * 0.14) * 6.8, 33.4 + z + Math.abs(k) * 0.4], C("#5a2e22"), 3);
    // 高帽
    S.cyl(0, 0, 40 + z, 42 + z, 7.8, 7.8, gold);
    S.cyl(0, 0, 42 + z, 54 + z, 7, 7, black);
    S.ell(0, 7, 46 + z, 2.4, 1.2, 2.4, gold);
    S.ell(0, 0, 56.5 + z, 3.2, 3.2, 3, pom);
    // 背中の鍵
    S.rod([0, -6, 24 + z], [0, -18, 24 + z], 1.6, 1.6, gold);
    S.xf(Ry(TAU * t / 30), [0, -18, 24 + z]);
    for (const sg of [-1, 1]) S.ell(0, -19, 24 + z + sg * 5.4, 4, 1.4, 4.8, gold, (x, y, zz) => (Math.hypot(x, zz - (24 + z + sg * 5.4)) < 1.8 ? null : gold));
    S.ell(0, -19, 24 + z, 2.2, 1.8, 2.2, gold);
    S.xf(null);
    if (Math.abs(step) < 0.35) for (const sg of [-1, 1]) S.line([sg * 4, 13, 30 + z], [sg * 6, 13, 33 + z], C("#f0a020"), 8);
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return windup_marching_soldier_iso;
}
]);
