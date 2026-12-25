window.pixelBatch("4711-iso",[
function(){
const turkish_coffee_iso = (() => {
  // トルココーヒー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // X軸は右手前、Y軸は左手前、Z軸は上。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  let K = 1; // 画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  const cache = {};
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, isBack = 0, lift = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.z = isBack ? -1000 : lift;
    if (curM) { const v = apply(curM, o.c); o.bc = [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  // 凸多角形の柱。ax：伸びる軸（0=x, 1=y, 2=z）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const iu = ax === 0 ? 1 : 0, iv = ax === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0]; n[iu] = ey / l; n[iv] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const h of [lo, hi]) { const v = [0, 0, 0]; v[ax] = h; v[iu] = p[0]; v[iv] = p[1]; all.push(v); }
    }
    const up = [0, 0, 0]; up[ax] = 1;
    pl.push(up[0], up[1], up[2], hi, -up[0], -up[1], -up[2], -lo);
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (const v of all) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], v[k]); mx[k] = Math.max(mx[k], v[k]); }
    add(0, { pl, c: [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2], r: Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot) + pivot + T
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    back(v) { isBack = v; },   // 透明な器など：他の部品より後ろに描く
    lift(v) { lift = v; },     // 炎の芯など：手前に優先して描く
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    poly(pl, c, r, mat, pat) { add(0, { pl, c, r, mat, pat }); }, // 平面の集合で作る凸立体
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(cx, cy, cz, r, mat, pat) { S.ell(cx, cy, cz, r, r, r * 1.15, mat, pat); }, // 画面で丸く見える球
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱（局所座標は z が軸方向）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 0.01;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [w[2], 0, -w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const sm = curM, st = curT;
      if (sm) { const q = apply(sm, a); curM = mul(sm, M); curT = [q[0] + st[0], q[1] + st[1], q[2] + st[2]]; }
      else { curM = M; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    proj(x, y, z) {
      let v = [x, y, z];
      if (curM) { const q = apply(curM, v); v = [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
      return [Math.round(OX + K * (v[0] - v[1])), Math.round(OY + K * ((v[0] + v[1]) * 0.5 - v[2]))];
    },
    px(x, y, c) { over.push([Math.round(x), Math.round(y), C(c)]); }, // 画面座標の点
    dot(x, y, z, c, w, h) { // 立体座標の位置に点を打つ
      const q = S.proj(x, y, z);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) over.push([q[0] + i, q[1] + j, C(c)]);
    },
    line(a, b, c) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])), cc = C(c);
      for (let k = 0; k <= n; k++) over.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), cc]);
    },
    spark(x, y, z, r, c) { // 十字のきらめき
      if (r <= 0) return;
      const q = S.proj(x, y, z), cc = C(c || "#ffe058"), w = C("#ffffff");
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 1 ? cc : w;
        over.push([q[0] + k, q[1], v], [q[0], q[1] + k, v]);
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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; isBack = 0; lift = 0;
    build(t, S);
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
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.z;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          const edge = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of over) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const mod = (a, n) => ((a % n) + n) % n;

  const OX = 43, OY = 56;
  K = 0.83;
  const copper = ramp("#c8582c"), copperD = ramp("#94381c"), white = ramp("#eaf0fa", 0.45), blue = ramp("#2c70c8"), red = ramp("#d0342c"), gold = ramp("#f4b41e"), cof = ramp("#38140a"), cofL = ramp("#804020"), foam = ramp("#bc783c"), foamL = ramp("#dca060");
  function build(t, S) {
    const ph = t * TAU / N;
    const bob = Math.sin(ph);
    const cx = -6, cy = 10;
    S.cyl(cx, cy, 0, 2.5, 17, 19, white, (x, y, z) => {
      const r = Math.hypot(x - cx, y - cy);
      return z > 2.2 && r > 12.5 && r < 15.5 ? blue : white;
    });
    S.chain([[cx - 10, cy + 6, 16], [cx - 15, cy + 9, 16], [cx - 16, cy + 10, 11], [cx - 10, cy + 7, 8]], 1.8, 1.8, white, null, 1.4);
    S.cyl(cx, cy, 2.5, 19, 8, 12.5, white, (x, y, z) => {
      const r = Math.hypot(x - cx, y - cy), a = Math.atan2(y - cy, x - cx);
      if (z > 18.8) {
        if (r > 11) return gold;
        return mod(Math.atan2(y - cy, x - cx) * 2 + r * 0.7 - ph * 3, 3.2) < 0.9 ? foamL : foam;
      }
      const q = Math.abs(mod(a * 7, 4) - 2) * 2 + Math.abs(z - 10.5);
      if (z > 15.5 && z < 17) return gold;
      if (z > 6 && z < 15) return q < 3 ? red : q < 4.6 ? gold : blue;
      return white;
    });
    for (let i = 0; i < 9; i++) {
      const a = ph + i * 0.75, r = 2 + (i % 3) * 3;
      S.dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 19.6, i % 2 ? "#fff0d0" : "#8c4c20", i % 3 === 0 ? 2 : 1, 1);
    }
    // 長い柄の銅鍋（傾けて注ぐ）
    const pz = 34 + bob;
    S.xf(Ry(-0.45), [13, -5, pz]);
    S.cyl(13, -5, pz - 4, pz + 7, 10.5, 7.4, copper, (x, y, z) => (Math.abs(z - pz - 1) < 0.8 ? gold : mod(Math.atan2(y + 5, x - 13) * 5, 2) < 0.25 ? copperD : copper));
    S.cyl(13, -5, pz + 7, pz + 11, 7.4, 9, copper, (x, y, z) => (z > pz + 10.8 && Math.hypot(x - 13, y + 5) < 7.4 ? cof : copper));
    S.rod([4.5, -5, pz + 9], [0.5, -5, pz + 11], 2.6, 1.4, copper);
    S.rod([21, -5, pz + 7], [33, -5, pz + 9], 1.8, 1.6, copperD);
    S.ell(34, -5, pz + 9.2, 2.2, 2.2, 2.2, gold);
    S.xf(null);
    // 注ぐ流れ
    const sx = 2, sy = -3, sz = pz + 4;
    let prev = [sx, sy, sz];
    for (let i = 1; i <= 8; i++) {
      const u = i / 8, p = [lerp(sx, cx + 2, u) + Math.sin(u * 9 - ph * 4) * 0.4, lerp(sy, cy - 1, u), lerp(sz, 19.5, u * u)];
      S.rod(prev, p, 1.6, 1.6, mod(i - Math.floor(t / 2), 3) === 0 ? cofL : cof);
      prev = p;
    }
    for (let i = 0; i < 3; i++) {
      const u = mod(t + i * 16, 48) / 48;
      const x = -14 + i * 2 + Math.sin(u * TAU * 1.5 + i) * 2.5, z = 24 + u * 22;
      for (let k = 0; k < (u < 0.7 ? 4 : 2); k++) S.dot(x + Math.sin(k * 1.3 + ph * 2) * 1.2, 7 - i * 3, z + k, k % 2 ? "#c8d2e4" : "#a4b4d4", 2, 1);
    }
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return turkish_coffee_iso;
},
function(){
const monkey_bars_iso = (() => {
  // 雲梯　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // X軸は右手前、Y軸は左手前、Z軸は上。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  let K = 1; // 画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  const cache = {};
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, isBack = 0, lift = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.z = isBack ? -1000 : lift;
    if (curM) { const v = apply(curM, o.c); o.bc = [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  // 凸多角形の柱。ax：伸びる軸（0=x, 1=y, 2=z）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const iu = ax === 0 ? 1 : 0, iv = ax === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0]; n[iu] = ey / l; n[iv] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const h of [lo, hi]) { const v = [0, 0, 0]; v[ax] = h; v[iu] = p[0]; v[iv] = p[1]; all.push(v); }
    }
    const up = [0, 0, 0]; up[ax] = 1;
    pl.push(up[0], up[1], up[2], hi, -up[0], -up[1], -up[2], -lo);
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (const v of all) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], v[k]); mx[k] = Math.max(mx[k], v[k]); }
    add(0, { pl, c: [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2], r: Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot) + pivot + T
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    back(v) { isBack = v; },   // 透明な器など：他の部品より後ろに描く
    lift(v) { lift = v; },     // 炎の芯など：手前に優先して描く
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    poly(pl, c, r, mat, pat) { add(0, { pl, c, r, mat, pat }); }, // 平面の集合で作る凸立体
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(cx, cy, cz, r, mat, pat) { S.ell(cx, cy, cz, r, r, r * 1.15, mat, pat); }, // 画面で丸く見える球
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱（局所座標は z が軸方向）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 0.01;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [w[2], 0, -w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const sm = curM, st = curT;
      if (sm) { const q = apply(sm, a); curM = mul(sm, M); curT = [q[0] + st[0], q[1] + st[1], q[2] + st[2]]; }
      else { curM = M; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    proj(x, y, z) {
      let v = [x, y, z];
      if (curM) { const q = apply(curM, v); v = [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
      return [Math.round(OX + K * (v[0] - v[1])), Math.round(OY + K * ((v[0] + v[1]) * 0.5 - v[2]))];
    },
    px(x, y, c) { over.push([Math.round(x), Math.round(y), C(c)]); }, // 画面座標の点
    dot(x, y, z, c, w, h) { // 立体座標の位置に点を打つ
      const q = S.proj(x, y, z);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) over.push([q[0] + i, q[1] + j, C(c)]);
    },
    line(a, b, c) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])), cc = C(c);
      for (let k = 0; k <= n; k++) over.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), cc]);
    },
    spark(x, y, z, r, c) { // 十字のきらめき
      if (r <= 0) return;
      const q = S.proj(x, y, z), cc = C(c || "#ffe058"), w = C("#ffffff");
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 1 ? cc : w;
        over.push([q[0] + k, q[1], v], [q[0], q[1] + k, v]);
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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; isBack = 0; lift = 0;
    build(t, S);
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
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.z;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          const edge = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of over) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const mod = (a, n) => ((a % n) + n) % n;

  const OX = 40, OY = 51;
  K = 0.717;
  const red = ramp("#e03438"), yel = ramp("#f8c414"), lit = ramp("#fff07a", 0.3), sand = ramp("#ecc884", 0.35), metal = ramp("#949cb0");
  function build(t, S) {
    const n = 6, act = Math.floor(t / 48 * n);
    S.box(0, 0, -2, 29, 17, 2, sand, (x, y, z, nx, ny, nz) => (nz > 0.5 && mod(Math.floor(x / 2) * 7 + Math.floor(y / 2) * 11, 13) === 0 ? ramp("#c89c60") : sand));
    for (const y of [-11, 11]) {
      for (const x of [-23, 23]) {
        S.cyl(x, y, 0, 36, 2.3, 2.3, red);
        S.cyl(x, y, 0, 2, 4, 4, metal);
        S.ball(x, y, 36.5, 3, yel);
      }
      S.rod([-23, y, 34], [23, y, 34], 2, 2, red);
    }
    for (let i = 0; i < n; i++) {
      const x = -17.5 + i * 7, m = i === act ? lit : yel;
      S.rod([x, -11, 34], [x, 11, 34], 1.4, 1.4, m);
    }
    for (const x of [-23, 23]) for (const z of [9, 18, 27]) S.rod([x, -11, z], [x, 11, z], 1.2, 1.2, yel);
    const ax = -17.5 + act * 7;
    S.spark(ax, 9, 36, 2 + (t % 3 === 0 ? 1 : 0), "#ffe458");
    // 手の跡
    for (let k = 0; k < 3; k++) {
      const i = act - k;
      if (i < 0) continue;
      const x = -17.5 + i * 7, y = i % 2 ? 4 : -4;
      const c = ["#2c70c8", "#48a0e8", "#98dcff"][k];
      for (const [a, b] of [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [1, 2], [-1, 1], [0, -2], [2, -2], [1, -2]]) {
        const q = S.proj(x, y, 36);
        S.px(q[0] + a - 1, q[1] + b, c);
      }
    }
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return monkey_bars_iso;
},
function(){
const medal_rosette_iso = (() => {
  // 勲章のロゼット　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // X軸は右手前、Y軸は左手前、Z軸は上。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  let K = 1; // 画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  const cache = {};
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, isBack = 0, lift = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.z = isBack ? -1000 : lift;
    if (curM) { const v = apply(curM, o.c); o.bc = [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  // 凸多角形の柱。ax：伸びる軸（0=x, 1=y, 2=z）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const iu = ax === 0 ? 1 : 0, iv = ax === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0]; n[iu] = ey / l; n[iv] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const h of [lo, hi]) { const v = [0, 0, 0]; v[ax] = h; v[iu] = p[0]; v[iv] = p[1]; all.push(v); }
    }
    const up = [0, 0, 0]; up[ax] = 1;
    pl.push(up[0], up[1], up[2], hi, -up[0], -up[1], -up[2], -lo);
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (const v of all) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], v[k]); mx[k] = Math.max(mx[k], v[k]); }
    add(0, { pl, c: [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2], r: Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot) + pivot + T
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    back(v) { isBack = v; },   // 透明な器など：他の部品より後ろに描く
    lift(v) { lift = v; },     // 炎の芯など：手前に優先して描く
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    poly(pl, c, r, mat, pat) { add(0, { pl, c, r, mat, pat }); }, // 平面の集合で作る凸立体
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(cx, cy, cz, r, mat, pat) { S.ell(cx, cy, cz, r, r, r * 1.15, mat, pat); }, // 画面で丸く見える球
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱（局所座標は z が軸方向）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 0.01;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [w[2], 0, -w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const sm = curM, st = curT;
      if (sm) { const q = apply(sm, a); curM = mul(sm, M); curT = [q[0] + st[0], q[1] + st[1], q[2] + st[2]]; }
      else { curM = M; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    proj(x, y, z) {
      let v = [x, y, z];
      if (curM) { const q = apply(curM, v); v = [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
      return [Math.round(OX + K * (v[0] - v[1])), Math.round(OY + K * ((v[0] + v[1]) * 0.5 - v[2]))];
    },
    px(x, y, c) { over.push([Math.round(x), Math.round(y), C(c)]); }, // 画面座標の点
    dot(x, y, z, c, w, h) { // 立体座標の位置に点を打つ
      const q = S.proj(x, y, z);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) over.push([q[0] + i, q[1] + j, C(c)]);
    },
    line(a, b, c) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])), cc = C(c);
      for (let k = 0; k <= n; k++) over.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), cc]);
    },
    spark(x, y, z, r, c) { // 十字のきらめき
      if (r <= 0) return;
      const q = S.proj(x, y, z), cc = C(c || "#ffe058"), w = C("#ffffff");
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 1 ? cc : w;
        over.push([q[0] + k, q[1], v], [q[0], q[1] + k, v]);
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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; isBack = 0; lift = 0;
    build(t, S);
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
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.z;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          const edge = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of over) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const mod = (a, n) => ((a % n) + n) % n;

  const OX = 41, OY = 66;
  K = 0.902;
  const red = ramp("#e02440"), redD = ramp("#a8102c"), blue = ramp("#2c58d0"), blueD = ramp("#1c3498"), gold = ramp("#f4b41e"), goldHi = ramp("#ffd954"), ivory = ramp("#f8f4ec", 0.3);
  function build(t, S) {
    const ph = t * TAU / N, sw = Math.sin(ph) * 2;
    const cz = 40;
    for (const s of [-1, 1]) {
      const m = s < 0 ? red : blue, md = s < 0 ? redD : blueD;
      const top = s * 6, bot = s * 12 + sw;
      const pat = (x, y, z) => {
        const d = x - lerp(top, bot, (cz - 8 - z) / 30);
        return Math.abs(d) < 1.4 ? ivory : Math.abs(d) > 3.6 ? md : m;
      };
      const y = -4 + s;
      S.ypr(y, y + 2, [[top - 5.5, cz - 8], [top + 5.5, cz - 8], [bot + 6, 8], [bot - 6, 8]], m, pat);
      S.ypr(y, y + 2, [[bot - 6, 8.2], [bot - 0.5, 8.2], [bot - 6, 2]], m, pat);
      S.ypr(y, y + 2, [[bot + 0.5, 8.2], [bot + 6, 8.2], [bot + 6, 2]], m, pat);
    }
    // ひだの花飾り（奥行き方向に積み重ねる）
    const pleat = (y0, y1, R, count, off, a, b) => S.rod([0, y0, cz], [0, y1, cz], R + 1.4, R + 1.4, a, (x, y) => {
      const ang = Math.atan2(y, x), u = mod((ang + off) * count / TAU, 1);
      if (Math.hypot(x, y) > R + 1.4 - Math.abs(u - 0.5) * 3.2) return null;
      return u < 0.22 ? b : u < 0.6 ? a : u < 0.8 ? a : b;
    });
    pleat(-2, 1, 20, 18, 0, red, redD);
    pleat(1, 4, 15, 14, 0.2, blue, blueD);
    S.rod([0, 4, cz], [0, 6, cz], 11.2, 11.2, gold);
    S.rod([0, 6, cz], [0, 7, cz], 9.2, 9.2, ivory);
    const pt = [];
    for (let i = 0; i < 10; i++) {
      const a = ph + Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 4 : 9.4;
      pt.push([Math.cos(a) * q, cz + Math.sin(a) * q]);
    }
    for (let i = 0; i < 10; i += 2) S.ypr(7, 9, [pt[(i + 9) % 10], pt[i], pt[(i + 1) % 10]], goldHi);
    S.ypr(7, 9, [pt[1], pt[3], pt[5], pt[7], pt[9]], gold);
    S.ell(0, 9, cz, 2.6, 1.4, 2.8, goldHi);
    S.dot(-1, 10.6, cz + 1, "#ffffff");
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + ph / 2;
      if ((i + Math.floor(t / 6)) % 2) continue;
      S.line([Math.cos(a) * 22, 1, cz + Math.sin(a) * 22], [Math.cos(a) * 25, 1, cz + Math.sin(a) * 25], "#f4b41e");
    }
    const sp = [[-8, 6, 48], [12, 4, 34], [10, 4, 52], [-13, 4, 32]][Math.floor(t / 12)];
    S.spark(sp[0], sp[1], sp[2], [0, 1, 2, 3, 4, 3, 2, 1, 0, 0, 0, 0][t % 12], "#ffd954");
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return medal_rosette_iso;
},
function(){
const baren_print_iso = (() => {
  // 版画のばれんと版木　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // X軸は右手前、Y軸は左手前、Z軸は上。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  let K = 1; // 画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  const cache = {};
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, isBack = 0, lift = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.z = isBack ? -1000 : lift;
    if (curM) { const v = apply(curM, o.c); o.bc = [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  // 凸多角形の柱。ax：伸びる軸（0=x, 1=y, 2=z）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const iu = ax === 0 ? 1 : 0, iv = ax === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0]; n[iu] = ey / l; n[iv] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const h of [lo, hi]) { const v = [0, 0, 0]; v[ax] = h; v[iu] = p[0]; v[iv] = p[1]; all.push(v); }
    }
    const up = [0, 0, 0]; up[ax] = 1;
    pl.push(up[0], up[1], up[2], hi, -up[0], -up[1], -up[2], -lo);
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (const v of all) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], v[k]); mx[k] = Math.max(mx[k], v[k]); }
    add(0, { pl, c: [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2], r: Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot) + pivot + T
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    back(v) { isBack = v; },   // 透明な器など：他の部品より後ろに描く
    lift(v) { lift = v; },     // 炎の芯など：手前に優先して描く
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    poly(pl, c, r, mat, pat) { add(0, { pl, c, r, mat, pat }); }, // 平面の集合で作る凸立体
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(cx, cy, cz, r, mat, pat) { S.ell(cx, cy, cz, r, r, r * 1.15, mat, pat); }, // 画面で丸く見える球
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱（局所座標は z が軸方向）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 0.01;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [w[2], 0, -w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const sm = curM, st = curT;
      if (sm) { const q = apply(sm, a); curM = mul(sm, M); curT = [q[0] + st[0], q[1] + st[1], q[2] + st[2]]; }
      else { curM = M; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    proj(x, y, z) {
      let v = [x, y, z];
      if (curM) { const q = apply(curM, v); v = [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
      return [Math.round(OX + K * (v[0] - v[1])), Math.round(OY + K * ((v[0] + v[1]) * 0.5 - v[2]))];
    },
    px(x, y, c) { over.push([Math.round(x), Math.round(y), C(c)]); }, // 画面座標の点
    dot(x, y, z, c, w, h) { // 立体座標の位置に点を打つ
      const q = S.proj(x, y, z);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) over.push([q[0] + i, q[1] + j, C(c)]);
    },
    line(a, b, c) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])), cc = C(c);
      for (let k = 0; k <= n; k++) over.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), cc]);
    },
    spark(x, y, z, r, c) { // 十字のきらめき
      if (r <= 0) return;
      const q = S.proj(x, y, z), cc = C(c || "#ffe058"), w = C("#ffffff");
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 1 ? cc : w;
        over.push([q[0] + k, q[1], v], [q[0], q[1] + k, v]);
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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; isBack = 0; lift = 0;
    build(t, S);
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
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.z;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          const edge = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of over) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const mod = (a, n) => ((a % n) + n) % n;

  const OX = 40, OY = 56;
  K = 0.809;
  const wood = ramp("#b06c30"), woodD = ramp("#88481c"), carve = ramp("#d4944c"), ink = ramp("#3c1c10"), paper = ramp("#fcf6e4", 0.28), mark = ramp("#d4c4a0"), bam = ramp("#c8a838"), bamD = ramp("#9c7c20"), strap = ramp("#6c5010"), sun = ramp("#e0342c"), sea = ramp("#24508c"), wave = ramp("#98dcff", 0.3), sky = ramp("#2c70c8");
  function picture(x, y) { // 版の絵（x右・y手前、朝日と山と波）
    if (Math.hypot(x - 9, y + 8) < 5) return sun;
    const m = Math.abs(x + 4);
    if (y > -7 + m * 0.85 && y < 7) return y < -3 + Math.abs(mod(x, 4) - 2) ? wave : sea;
    if (y >= 7 && y < 13) return mod(y + Math.sin(x * 0.8) * 1.6, 4) < 2 ? sky : wave;
    return null;
  }
  function build(t, S) {
    const ph = t * TAU / N;
    const u = mod(t + 36, 48);
    const open = u < 24 ? 0 : u < 32 ? (u - 24) / 8 : u < 42 ? 1 : 1 - (u - 42) / 6;
    S.box(0, 0, 3.5, 22, 19, 3.5, wood, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return mod(z + Math.sin(x * 0.3) , 3) < 0.7 ? woodD : wood;
      if (Math.abs(x) < 17 && Math.abs(y) < 14.5) return picture(x, y) ? ink : carve;
      return mod(y + Math.sin(x * 0.2) * 1.5, 6) < 1 ? woodD : wood;
    });
    // 刷り紙（奥の端を軸にめくる）
    const a = open * 1.75;
    S.xf(Rx(a), [0, -16, 8]);
    S.box(0, 0, 8, 18.5, 16, 0.8, paper, (x, y, z, nx, ny, nz) => {
      if (nz < -0.5) return (Math.abs(x) < 16.5 && Math.abs(y) < 14 ? picture(x, -y) : null) || paper;
      return nz > 0.5 && u > 8 && u < 30 && mod(Math.floor(x) + Math.floor(y), 3) === 0 && picture(x, y) ? mark : paper;
    });
    S.xf(null);
    // ばれん
    const q = ph * 4, rest = open > 0;
    const bx = rest ? 17 : Math.cos(q) * 8, by = rest ? 14 : 1 + Math.sin(q) * 6;
    const bz = rest ? 7.5 : 9;
    S.cyl(bx, by, bz, bz + 3.5, 9, 8, bam, (x, y, z) => {
      if (z < bz + 3.3) return bamD;
      return mod(x - bx + Math.abs(y - by) * 0.6, 3) < 1 ? bamD : bam;
    });
    S.rod([bx - 8, by, bz + 4], [bx + 8, by, bz + 4], 1.8, 1.8, strap);
    S.ell(bx, by, bz + 5, 3, 2.4, 2, bamD);
    if (!rest) for (let i = 4; i < 9; i++) S.dot(Math.cos(q - i * 0.22) * 16, 1 + Math.sin(q - i * 0.22) * 13, 10, "#c8a838", 2, 1);
    if (open > 0.9) S.spark(19, -12, 36, t % 4 < 2 ? 2 : 3, "#ffd954");
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return baren_print_iso;
},
function(){
const dragon_treasure_lair_iso = (() => {
  // 竜の財宝の間　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // X軸は右手前、Y軸は左手前、Z軸は上。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  let K = 1; // 画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  const cache = {};
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, isBack = 0, lift = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.z = isBack ? -1000 : lift;
    if (curM) { const v = apply(curM, o.c); o.bc = [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  // 凸多角形の柱。ax：伸びる軸（0=x, 1=y, 2=z）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const iu = ax === 0 ? 1 : 0, iv = ax === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0]; n[iu] = ey / l; n[iv] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const h of [lo, hi]) { const v = [0, 0, 0]; v[ax] = h; v[iu] = p[0]; v[iv] = p[1]; all.push(v); }
    }
    const up = [0, 0, 0]; up[ax] = 1;
    pl.push(up[0], up[1], up[2], hi, -up[0], -up[1], -up[2], -lo);
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (const v of all) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], v[k]); mx[k] = Math.max(mx[k], v[k]); }
    add(0, { pl, c: [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2], r: Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot) + pivot + T
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    back(v) { isBack = v; },   // 透明な器など：他の部品より後ろに描く
    lift(v) { lift = v; },     // 炎の芯など：手前に優先して描く
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    poly(pl, c, r, mat, pat) { add(0, { pl, c, r, mat, pat }); }, // 平面の集合で作る凸立体
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(cx, cy, cz, r, mat, pat) { S.ell(cx, cy, cz, r, r, r * 1.15, mat, pat); }, // 画面で丸く見える球
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱（局所座標は z が軸方向）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 0.01;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [w[2], 0, -w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const sm = curM, st = curT;
      if (sm) { const q = apply(sm, a); curM = mul(sm, M); curT = [q[0] + st[0], q[1] + st[1], q[2] + st[2]]; }
      else { curM = M; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    proj(x, y, z) {
      let v = [x, y, z];
      if (curM) { const q = apply(curM, v); v = [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
      return [Math.round(OX + K * (v[0] - v[1])), Math.round(OY + K * ((v[0] + v[1]) * 0.5 - v[2]))];
    },
    px(x, y, c) { over.push([Math.round(x), Math.round(y), C(c)]); }, // 画面座標の点
    dot(x, y, z, c, w, h) { // 立体座標の位置に点を打つ
      const q = S.proj(x, y, z);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) over.push([q[0] + i, q[1] + j, C(c)]);
    },
    line(a, b, c) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])), cc = C(c);
      for (let k = 0; k <= n; k++) over.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), cc]);
    },
    spark(x, y, z, r, c) { // 十字のきらめき
      if (r <= 0) return;
      const q = S.proj(x, y, z), cc = C(c || "#ffe058"), w = C("#ffffff");
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 1 ? cc : w;
        over.push([q[0] + k, q[1], v], [q[0], q[1] + k, v]);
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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; isBack = 0; lift = 0;
    build(t, S);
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
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.z;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          const edge = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of over) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const mod = (a, n) => ((a % n) + n) % n;

  const OX = 40, OY = 52;
  K = 0.607;
  const rock = ramp("#483664", 0.5), rockD = ramp("#32244c", 0.5), rockL = ramp("#644c80", 0.45), floor = ramp("#32244c", 0.45), drg = ramp("#a82c2c"), drgD = ramp("#7c1c28"), horn = ramp("#e8d4a8"), gold = ramp("#f4b41e"), goldHi = ramp("#ffd954"), goldD = ramp("#c88610"), black = flat("#1c040c"), eyeC = flat("#ffd020"), gems = [ramp("#d01c3c"), ramp("#2c58d0"), ramp("#168654"), ramp("#8c2cc0")];
  function build(t, S) {
    const ph = t * TAU / N;
    const stone = (x, y, z) => {
      const n = mod(Math.floor((x + y) / 7 + Math.sin(z * 0.3)) * 5 + Math.floor(z / 6 + Math.sin((x - y) * 0.2)) * 3, 4);
      return n === 0 ? rockL : n === 1 ? rockD : rock;
    };
    // 床と二面の岩壁
    S.box(0, 0, -3, 27, 27, 3, floor, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (mod(Math.floor(x / 8) + Math.floor(y / 8), 2) ? floor : rockD) : stone(x, y, z)));
    S.box(-25, 0, 18, 2.5, 27, 18, rock, stone);
    S.box(2.5, -25, 18, 24.5, 2.5, 18, rock, stone);
    for (const [x, y, h, w] of [[-25, 20, 9, 4], [-25, 4, 5, 3], [-25, -22, 12, 5], [-6, -25, 6, 3], [13, -25, 10, 4], [23, -25, 5, 3]]) S.cyl(x, y, 35.5, 35.5 + h, w, 0.8, rock, stone);
    // 竜の頭（奥の隅から顔を出す。片目が開く）
    const br = Math.sin(ph);
    const hx = -8, hy = -13, hz = 15 + br;
    S.ell(hx - 4, hy - 6, hz - 4, 10, 10, 11, drgD);
    S.ell(hx, hy, hz, 11, 11, 9.5, drg, (x, y, z) => (mod(Math.floor(x / 3) + Math.floor(y / 3) * 2 + Math.floor(z / 3), 5) === 0 ? drgD : drg));
    S.ell(hx + 2, hy + 12, hz - 4, 7.5, 10, 5, drg);
    S.ell(hx + 2, hy + 12, hz - 8, 6.5, 9, 3, drgD);
    for (const s of [-1, 1]) {
      S.rod([hx + s * 7, hy - 3, hz + 6], [hx + s * 13, hy - 9, hz + 17], 3, 0.7, horn);
      S.ell(hx + 2 + s * 3.5, hy + 19.5, hz - 1.5, 2, 2, 1.6, drgD);
      S.dot(hx + 2 + s * 3.5, hy + 21, hz - 1, "#1c040c", 2, 1);
    }
    const k = mod(t + 30, 48);
    const open = k < 16 ? 0 : k < 20 ? (k - 16) / 4 : k < 40 ? 1 : k < 44 ? (44 - k) / 4 : 0;
    const ex = hx + 10, ey = hy + 4, ez = hz + 3;
    S.ell(ex - 0.6, ey, ez + 4, 3.4, 6.4, 2, drgD);
    if (open > 0.2) {
      S.ell(ex + 0.6, ey, ez, 2.6, 5.4, 1.2 + open * 3.4, eyeC);
      for (const d of [0, 0.9]) S.line([ex + 3.4, ey + d, ez - open * 3], [ex + 3.4, ey + d, ez + open * 3], "#1c040c");
      S.dot(ex + 3.4, ey + 2.6, ez + 1.4, "#ffffff", 2, 1);
    } else S.line([ex + 2, ey - 4.5, ez], [ex + 2, ey + 4.5, ez - 0.5], "#1c040c");
    S.line([hx - 3, hy + 11, hz + 5.6], [hx - 3, hy + 11, hz + 5.6], "#1c040c");
    // 金貨の山
    const coins = (cx, cy) => (x, y, z) => {
      const row = Math.floor(z / 2.4), a = Math.floor(Math.atan2(y - cy, x - cx) * 6 + row * 0.5);
      return mod(a + row, 3) === 0 ? goldHi : mod(z, 2.4) < 0.7 ? goldD : gold;
    };
    for (const [x, y, r, h] of [[-15, 12, 10, 12], [16, -12, 10, 14], [6, 10, 16, 11], [18, 13, 8, 6], [-4, 20, 7, 5]]) S.cyl(x, y, 0, h, r, r * 0.16, gold, coins(x, y));
    [[-5, 17, 6], [14, 16, 7], [13, 1, 10], [-14, 17, 9], [21, -6, 9]].forEach(([x, y, z], i) => {
      S.cyl(x, y, z - 2, z, 0.6, 3, gems[i % 4]);
      S.cyl(x, y, z, z + 2.4, 3, 1.4, gems[i % 4]);
      S.dot(x - 1, y, z + 3, "#ffffff");
    });
    // 杯
    S.cyl(4, 9, 10, 12, 3.4, 1.4, goldHi);
    S.cyl(4, 9, 12, 15, 1.2, 1.2, gold);
    S.cyl(4, 9, 15, 20, 2, 4.4, goldHi);
    const tw = [[-15, 12, 13], [16, -12, 15], [6, 10, 13], [-4, 20, 7], [18, 13, 8], [4, 9, 21], [-6, 16, 8], [21, -5, 10]];
    tw.forEach((p, i) => {
      const q = mod(t + i * 7, 16);
      if (q < 6) S.spark(p[0], p[1], p[2], [0, 1, 2, 2, 1, 0][q], "#ffd954");
    });
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return dragon_treasure_lair_iso;
},
function(){
const molkky_pins_iso = (() => {
  // モルック　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // X軸は右手前、Y軸は左手前、Z軸は上。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  let K = 1; // 画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  const cache = {};
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, isBack = 0, lift = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.z = isBack ? -1000 : lift;
    if (curM) { const v = apply(curM, o.c); o.bc = [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  // 凸多角形の柱。ax：伸びる軸（0=x, 1=y, 2=z）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const iu = ax === 0 ? 1 : 0, iv = ax === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0]; n[iu] = ey / l; n[iv] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const h of [lo, hi]) { const v = [0, 0, 0]; v[ax] = h; v[iu] = p[0]; v[iv] = p[1]; all.push(v); }
    }
    const up = [0, 0, 0]; up[ax] = 1;
    pl.push(up[0], up[1], up[2], hi, -up[0], -up[1], -up[2], -lo);
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (const v of all) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], v[k]); mx[k] = Math.max(mx[k], v[k]); }
    add(0, { pl, c: [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2], r: Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot) + pivot + T
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    back(v) { isBack = v; },   // 透明な器など：他の部品より後ろに描く
    lift(v) { lift = v; },     // 炎の芯など：手前に優先して描く
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    poly(pl, c, r, mat, pat) { add(0, { pl, c, r, mat, pat }); }, // 平面の集合で作る凸立体
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(cx, cy, cz, r, mat, pat) { S.ell(cx, cy, cz, r, r, r * 1.15, mat, pat); }, // 画面で丸く見える球
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱（局所座標は z が軸方向）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 0.01;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [w[2], 0, -w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const sm = curM, st = curT;
      if (sm) { const q = apply(sm, a); curM = mul(sm, M); curT = [q[0] + st[0], q[1] + st[1], q[2] + st[2]]; }
      else { curM = M; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    proj(x, y, z) {
      let v = [x, y, z];
      if (curM) { const q = apply(curM, v); v = [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
      return [Math.round(OX + K * (v[0] - v[1])), Math.round(OY + K * ((v[0] + v[1]) * 0.5 - v[2]))];
    },
    px(x, y, c) { over.push([Math.round(x), Math.round(y), C(c)]); }, // 画面座標の点
    dot(x, y, z, c, w, h) { // 立体座標の位置に点を打つ
      const q = S.proj(x, y, z);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) over.push([q[0] + i, q[1] + j, C(c)]);
    },
    line(a, b, c) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])), cc = C(c);
      for (let k = 0; k <= n; k++) over.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), cc]);
    },
    spark(x, y, z, r, c) { // 十字のきらめき
      if (r <= 0) return;
      const q = S.proj(x, y, z), cc = C(c || "#ffe058"), w = C("#ffffff");
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 1 ? cc : w;
        over.push([q[0] + k, q[1], v], [q[0], q[1] + k, v]);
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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; isBack = 0; lift = 0;
    build(t, S);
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
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.z;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          const edge = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of over) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const mod = (a, n) => ((a % n) + n) % n;

  const OX = 38, OY = 45;
  K = 0.626;
  const wood = ramp("#d89c54"), woodD = ramp("#b47838"), end = ramp("#fcdca4", 0.35), grass = ramp("#58a034"), grassL = ramp("#7cc048"), soil = ramp("#8c5424");
  const bands = [ramp("#e0343c"), ramp("#2c70c8"), ramp("#168654"), ramp("#f4b41e"), ramp("#8c2cc0"), ramp("#f07018")];
  function build(t, S) {
    const u = mod(t + 6, 48);
    const fall = u < 14 ? 0 : u < 24 ? Math.pow((u - 14) / 10, 1.6) : u < 36 ? 1 : u < 46 ? 1 - (u - 36) / 10 : 0;
    S.box(0, 0, -2, 27, 23, 2, soil, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (mod(Math.floor(x / 2) * 7 + Math.floor(y / 2) * 11, 9) < 2 ? grassL : grass) : z > -1.4 ? grass : soil));
    // 斜めに切った木の筒。fx, fy は倒れる向き
    const pin = (x, y, h, band, fx, fy) => {
      S.xf(mul(Rx(-fy * 1.5), Ry(fx * 1.5)), [x + fx * 4, y + fy * 4, 0], [0, 0, Math.hypot(fx, fy) * 2]);
      const r = 4.3, pts = [];
      for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + Math.PI / 8; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
      const pl = [];
      for (let i = 0; i < 8; i++) {
        const a = (i + 1) * TAU / 8;
        pl.push(Math.cos(a), Math.sin(a), 0, Math.cos(a) * x + Math.sin(a) * y + r * 0.92);
      }
      pl.push(0, 0, -1, 0);
      const k = 0.65, l = Math.hypot(k, 1);
      pl.push(0, k / l, 1 / l, (k * y + h) / l);
      S.poly(pl, [x, y, (h + 3) / 2], Math.hypot(r + 1, (h + 3) / 2 + 1), wood, (lx, ly, lz, nx, ny, nz) => {
        if (nz > 0.5) return Math.hypot(lx - x, ly - y) < 1.6 ? woodD : end;
        const top = h - k * (ly - y);
        if (lz > top - 7 && lz < top - 3.5) return band;
        return mod(Math.atan2(ly - y, lx - x) * 4, 3) < 0.4 ? woodD : wood;
      });
      S.xf(null);
    };
    pin(-8, -10, 24, bands[0], -fall, -fall * 0.3);
    pin(3, -12, 25, bands[1], 0, -fall * 0.1);
    pin(13, -8, 23, bands[2], fall * 0.95, -fall * 0.2);
    pin(-11, 2, 22, bands[3], -fall * 0.15, 0);
    pin(1, 0, 21, bands[4], fall * 0.25, -fall * 0.35);
    pin(12, 4, 22, bands[5], fall, fall * 0.1);
    // 投げ棒
    let x, y, z, a;
    if (u < 14) { const q = u / 14; x = lerp(-10, -1, q); y = lerp(22, 7, q); z = lerp(24, 8, q) + Math.sin(q * Math.PI) * 8; a = q * 5; }
    else if (u < 36) { const q = clamp((u - 14) / 10); x = lerp(-1, -10, q); y = lerp(7, 17, q); z = lerp(8, 3.4, q) + Math.sin(q * Math.PI) * 9; a = 5 - q * 5; }
    else { const q = (u - 36) / 12; x = -10; y = lerp(17, 22, q); z = lerp(3.4, 24, q); a = q * 0; }
    const dx = Math.cos(a) * 7.5, dz = Math.sin(a) * 7.5;
    S.rod([x - dx, y, z - dz], [x + dx, y, z + dz], 3.4, 3.4, wood, (lx, ly, lz, nx, ny, nz) => (Math.abs(nz) > 0.5 ? end : wood));
    if (u < 13 && u > 2) for (let i = 0; i < 3; i++) S.line([x - 8 + i * 4, y + 9, z + 8 - i], [x - 5 + i * 4, y + 4, z + 4 - i], "#c8d2e4");
    if (u >= 13 && u < 20) {
      const r = u - 12;
      S.spark(-1, 5, 10, Math.max(1, 5 - Math.floor(r / 2)), "#ffd954");
      for (let i = 0; i < 7; i++) S.dot(Math.cos(i * 0.9) * r * 2.6, Math.sin(i * 0.9) * r * 2.6, 14 + r, "#ffd954", 2, 1);
    }
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return molkky_pins_iso;
},
function(){
const flame_jet_floor_iso = (() => {
  // 火柱の噴き出し床　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // X軸は右手前、Y軸は左手前、Z軸は上。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  let K = 1; // 画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  const cache = {};
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, isBack = 0, lift = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.z = isBack ? -1000 : lift;
    if (curM) { const v = apply(curM, o.c); o.bc = [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  // 凸多角形の柱。ax：伸びる軸（0=x, 1=y, 2=z）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const iu = ax === 0 ? 1 : 0, iv = ax === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0]; n[iu] = ey / l; n[iv] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const h of [lo, hi]) { const v = [0, 0, 0]; v[ax] = h; v[iu] = p[0]; v[iv] = p[1]; all.push(v); }
    }
    const up = [0, 0, 0]; up[ax] = 1;
    pl.push(up[0], up[1], up[2], hi, -up[0], -up[1], -up[2], -lo);
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (const v of all) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], v[k]); mx[k] = Math.max(mx[k], v[k]); }
    add(0, { pl, c: [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2], r: Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot) + pivot + T
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    back(v) { isBack = v; },   // 透明な器など：他の部品より後ろに描く
    lift(v) { lift = v; },     // 炎の芯など：手前に優先して描く
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    poly(pl, c, r, mat, pat) { add(0, { pl, c, r, mat, pat }); }, // 平面の集合で作る凸立体
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(cx, cy, cz, r, mat, pat) { S.ell(cx, cy, cz, r, r, r * 1.15, mat, pat); }, // 画面で丸く見える球
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱（局所座標は z が軸方向）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 0.01;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [w[2], 0, -w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const sm = curM, st = curT;
      if (sm) { const q = apply(sm, a); curM = mul(sm, M); curT = [q[0] + st[0], q[1] + st[1], q[2] + st[2]]; }
      else { curM = M; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    proj(x, y, z) {
      let v = [x, y, z];
      if (curM) { const q = apply(curM, v); v = [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
      return [Math.round(OX + K * (v[0] - v[1])), Math.round(OY + K * ((v[0] + v[1]) * 0.5 - v[2]))];
    },
    px(x, y, c) { over.push([Math.round(x), Math.round(y), C(c)]); }, // 画面座標の点
    dot(x, y, z, c, w, h) { // 立体座標の位置に点を打つ
      const q = S.proj(x, y, z);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) over.push([q[0] + i, q[1] + j, C(c)]);
    },
    line(a, b, c) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])), cc = C(c);
      for (let k = 0; k <= n; k++) over.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), cc]);
    },
    spark(x, y, z, r, c) { // 十字のきらめき
      if (r <= 0) return;
      const q = S.proj(x, y, z), cc = C(c || "#ffe058"), w = C("#ffffff");
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 1 ? cc : w;
        over.push([q[0] + k, q[1], v], [q[0], q[1] + k, v]);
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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; isBack = 0; lift = 0;
    build(t, S);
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
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.z;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          const edge = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of over) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const mod = (a, n) => ((a % n) + n) % n;

  const OX = 40, OY = 49;
  K = 0.781;
  const stone = ramp("#463e52", 0.5), stoneL = ramp("#625870", 0.45), seam = ramp("#1e1a26", 0.4), dark = flat("#060408"), ember = flat("#8c1c04"), hot = flat("#ffbc24"), fire = [flat("#e83c04"), flat("#ff7c0c"), flat("#ffbc24"), flat("#fff088")];
  function build(t, S) {
    const holes = [-19, 0, 19];
    const power = i => { const u = mod(t - i * 16 + 60, 48); return [u, u < 6 ? u / 6 : u < 22 ? 1 : u < 30 ? 1 - (u - 22) / 8 : 0]; };
    S.box(0, 0, -5, 29, 13, 5, stone, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return mod(z, 5) < 0.8 || mod(x + y + (z > -5 ? 6 : 0), 13) < 0.9 ? seam : stone;
      for (let i = 0; i < 3; i++) {
        const d = Math.hypot(x - holes[i], y);
        const [u, k] = power(i);
        if (d < 6.2) return k > 0.3 ? hot : u > 28 && u < 40 ? ember : dark;
        if (d < 8.6) return k > 0 ? ramp("#c04008") : stoneL;
      }
      return Math.abs(Math.abs(x) - 9.5) < 0.7 || Math.abs(y - 10) < 0.5 ? seam : stone;
    });
    holes.forEach((x, i) => {
      const [u, k] = power(i);
      const h = k * (38 + Math.sin(t * 2 + i) * 2);
      if (h > 3) {
        // 外側から芯へ、四重の炎
        [[6, 1], [4.4, 0.8], [2.9, 0.57], [1.6, 0.34]].forEach(([w, hh], j) => {
          S.lift(j * 9);
          const H = h * hh;
          for (let s = 0; s <= 8; s++) {
            const q = s / 8, wob = Math.sin(t * 1.309 + s * 1.2 + j * 2 + i * 3) * 1.8 * q;
            const r = w * (1 - q * q * 0.82) + Math.sin(t * 2.618 + s * 2.1 + i) * 0.5;
            S.ell(x + wob, -wob * 0.5 + j * 0.3, 1 + q * H, r, r, Math.max(r, H / 11), fire[j]);
          }
        });
        S.lift(0);
        if (k > 0.3) for (let j = 0; j < 4; j++) {
          const q = mod(t * 3 + j * 11 + i * 5, 24) / 24;
          S.dot(x + Math.sin(j * 2.3 + q * 6) * 8, Math.cos(j * 1.7) * 6, 7 + q * 34 * k, q < 0.5 ? "#ffbc24" : "#ff7c0c", 1, 2);
        }
      }
      if (u >= 26 && u < 46) {
        const q = (u - 26) / 20;
        for (let j = 0; j < 3; j++) {
          const sx = x + Math.sin(q * 7 + j * 2) * 3 + (j - 1) * 4, z = 6 + q * 26 + j * 4;
          S.dot(sx, 0, z, "#625870", 2, 2);
          S.dot(sx, -1, z + 2, "#8a8098", 2, 1);
        }
      }
    });
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return flame_jet_floor_iso;
},
function(){
const musical_saw_iso = (() => {
  // ミュージックソー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // X軸は右手前、Y軸は左手前、Z軸は上。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  let K = 1; // 画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  const cache = {};
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, isBack = 0, lift = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.z = isBack ? -1000 : lift;
    if (curM) { const v = apply(curM, o.c); o.bc = [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  // 凸多角形の柱。ax：伸びる軸（0=x, 1=y, 2=z）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const iu = ax === 0 ? 1 : 0, iv = ax === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0]; n[iu] = ey / l; n[iv] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const h of [lo, hi]) { const v = [0, 0, 0]; v[ax] = h; v[iu] = p[0]; v[iv] = p[1]; all.push(v); }
    }
    const up = [0, 0, 0]; up[ax] = 1;
    pl.push(up[0], up[1], up[2], hi, -up[0], -up[1], -up[2], -lo);
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (const v of all) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], v[k]); mx[k] = Math.max(mx[k], v[k]); }
    add(0, { pl, c: [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2], r: Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot) + pivot + T
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    back(v) { isBack = v; },   // 透明な器など：他の部品より後ろに描く
    lift(v) { lift = v; },     // 炎の芯など：手前に優先して描く
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    poly(pl, c, r, mat, pat) { add(0, { pl, c, r, mat, pat }); }, // 平面の集合で作る凸立体
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(cx, cy, cz, r, mat, pat) { S.ell(cx, cy, cz, r, r, r * 1.15, mat, pat); }, // 画面で丸く見える球
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱（局所座標は z が軸方向）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 0.01;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [w[2], 0, -w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const sm = curM, st = curT;
      if (sm) { const q = apply(sm, a); curM = mul(sm, M); curT = [q[0] + st[0], q[1] + st[1], q[2] + st[2]]; }
      else { curM = M; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    proj(x, y, z) {
      let v = [x, y, z];
      if (curM) { const q = apply(curM, v); v = [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
      return [Math.round(OX + K * (v[0] - v[1])), Math.round(OY + K * ((v[0] + v[1]) * 0.5 - v[2]))];
    },
    px(x, y, c) { over.push([Math.round(x), Math.round(y), C(c)]); }, // 画面座標の点
    dot(x, y, z, c, w, h) { // 立体座標の位置に点を打つ
      const q = S.proj(x, y, z);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) over.push([q[0] + i, q[1] + j, C(c)]);
    },
    line(a, b, c) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])), cc = C(c);
      for (let k = 0; k <= n; k++) over.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), cc]);
    },
    spark(x, y, z, r, c) { // 十字のきらめき
      if (r <= 0) return;
      const q = S.proj(x, y, z), cc = C(c || "#ffe058"), w = C("#ffffff");
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 1 ? cc : w;
        over.push([q[0] + k, q[1], v], [q[0], q[1] + k, v]);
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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; isBack = 0; lift = 0;
    build(t, S);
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
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.z;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          const edge = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of over) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const mod = (a, n) => ((a % n) + n) % n;

  const OX = 43, OY = 64;
  K = 0.897;
  const steel = ramp("#a4b4c8", 0.5), steelL = ramp("#d0dcec", 0.4), steelD = ramp("#74849c", 0.5), wood = ramp("#ac541c"), woodL = ramp("#d47c30"), gold = ramp("#f4b41e"), hole = flat("#2c1004"), hair = ramp("#fff0d0", 0.3), dk = ramp("#383244");
  function build(t, S) {
    const ph = t * TAU / N;
    const bend = Math.cos(ph) * 2.6 + 2.6, vib = Math.sin(t * Math.PI / 1.5) * 0.7;
    const curve = z => Math.sin((z - 16) / 42 * TAU) * bend + vib * Math.sin((z - 16) / 42 * Math.PI);
    const wd = z => 11 - (z - 16) / 42 * 6.4;
    for (let i = 0; i < 28; i++) {
      const z = 16.5 + i * 1.5, c = curve(z), w = wd(z), slope = curve(z + 2) - curve(z - 2);
      const m = slope > 1.1 ? steelL : slope < -1.1 ? steelD : steel;
      const tooth = mod(i, 2) ? 1.8 : 0;
      S.box(c * 0.5, c, z, w, 1.3, 0.9, m, (x, y, zz) => (x - c * 0.5 < -w * 0.25 && x - c * 0.5 > -w * 0.55 ? steelL : m));
      if (tooth) S.box(c * 0.5 + w + 0.9, c, z, 1, 1, 0.8, steelD);
    }
    // 木の柄
    S.ypr(-3, 3.5, [[-12, 17], [12, 17], [14, 13], [15, 3], [10, 0], [-6, 0], [-11, 6], [-14, 12]], wood, (x, y, z, nx, ny) => {
      if (ny > 0.5 && Math.hypot((x - 3) / 7, (z - 7.5) / 3.6) < 1) return hole;
      return mod(z + Math.sin(x * 0.4) * 1.5, 5) < 0.9 ? woodL : wood;
    });
    for (const x of [-7, 0, 7]) S.ell(x, 4, 14, 1.8, 1.4, 1.8, gold);
    // 弓
    const bx = Math.sin(ph * 2) * 6;
    S.rod([-23 + bx, 7, 25], [23 + bx, 7, 31], 0.8, 0.8, hair);
    S.chain([[-23 + bx, 7, 26], [-12 + bx, 8, 31], [0 + bx, 8, 34], [12 + bx, 8, 35], [23 + bx, 7, 32]], 1.2, 1.2, wood, null, 1);
    S.box(-23 + bx, 7, 26.5, 2.4, 1.8, 3, dk);
    // 波打つ音
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      const r = mod(t + i * 16, 48) / 48;
      const c = r < 0.4 ? "#2c70c8" : r < 0.75 ? "#48a0e8" : "#98dcff";
      const o = s * (14 + r * 10);
      let prev = null;
      for (let k = -5; k <= 5; k++) {
        const p = [o + Math.sin(k * 0.9 + ph * 4) * 1.4, -o * 0.35, 43 + k * 1.3 + i];
        if (prev) S.line(prev, p, c);
        prev = p;
      }
    }
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return musical_saw_iso;
},
function(){
const windup_submarine_iso = (() => {
  // ぜんまい潜水艦　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // X軸は右手前、Y軸は左手前、Z軸は上。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  let K = 1; // 画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  const cache = {};
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, isBack = 0, lift = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.z = isBack ? -1000 : lift;
    if (curM) { const v = apply(curM, o.c); o.bc = [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  // 凸多角形の柱。ax：伸びる軸（0=x, 1=y, 2=z）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const iu = ax === 0 ? 1 : 0, iv = ax === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0]; n[iu] = ey / l; n[iv] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const h of [lo, hi]) { const v = [0, 0, 0]; v[ax] = h; v[iu] = p[0]; v[iv] = p[1]; all.push(v); }
    }
    const up = [0, 0, 0]; up[ax] = 1;
    pl.push(up[0], up[1], up[2], hi, -up[0], -up[1], -up[2], -lo);
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (const v of all) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], v[k]); mx[k] = Math.max(mx[k], v[k]); }
    add(0, { pl, c: [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2], r: Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot) + pivot + T
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    back(v) { isBack = v; },   // 透明な器など：他の部品より後ろに描く
    lift(v) { lift = v; },     // 炎の芯など：手前に優先して描く
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    poly(pl, c, r, mat, pat) { add(0, { pl, c, r, mat, pat }); }, // 平面の集合で作る凸立体
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(cx, cy, cz, r, mat, pat) { S.ell(cx, cy, cz, r, r, r * 1.15, mat, pat); }, // 画面で丸く見える球
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱（局所座標は z が軸方向）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 0.01;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [w[2], 0, -w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const sm = curM, st = curT;
      if (sm) { const q = apply(sm, a); curM = mul(sm, M); curT = [q[0] + st[0], q[1] + st[1], q[2] + st[2]]; }
      else { curM = M; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    proj(x, y, z) {
      let v = [x, y, z];
      if (curM) { const q = apply(curM, v); v = [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
      return [Math.round(OX + K * (v[0] - v[1])), Math.round(OY + K * ((v[0] + v[1]) * 0.5 - v[2]))];
    },
    px(x, y, c) { over.push([Math.round(x), Math.round(y), C(c)]); }, // 画面座標の点
    dot(x, y, z, c, w, h) { // 立体座標の位置に点を打つ
      const q = S.proj(x, y, z);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) over.push([q[0] + i, q[1] + j, C(c)]);
    },
    line(a, b, c) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])), cc = C(c);
      for (let k = 0; k <= n; k++) over.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), cc]);
    },
    spark(x, y, z, r, c) { // 十字のきらめき
      if (r <= 0) return;
      const q = S.proj(x, y, z), cc = C(c || "#ffe058"), w = C("#ffffff");
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 1 ? cc : w;
        over.push([q[0] + k, q[1], v], [q[0], q[1] + k, v]);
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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; isBack = 0; lift = 0;
    build(t, S);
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
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.z;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          const edge = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of over) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const mod = (a, n) => ((a % n) + n) % n;

  const OX = 38, OY = 60;
  K = 0.851;
  const yel = ramp("#f4b810"), yelD = ramp("#c88400"), red = ramp("#e83c44"), steel = ramp("#a4b4c8", 0.5), steelD = ramp("#74849c", 0.5), glass = ramp("#38a8e4"), glassL = ramp("#88dcf8", 0.3);
  function build(t, S) {
    const ph = t * TAU / N;
    const b = Math.sin(ph) * 2;
    const z = 20 + b;
    // 後ろの羽根（Y軸まわりに回る）
    const sp = t * Math.PI / 6;
    S.rod([0, -18, z], [0, -24, z], 2.2, 2.2, steel);
    for (let i = 0; i < 3; i++) {
      const a = sp + i * TAU / 3;
      S.xf(Ry(a), [0, -23, z]);
      S.ell(0, -23, z + 6, 3, 1.4, 6, red);
      S.xf(null);
    }
    S.ell(0, -23.5, z, 2.6, 2.6, 2.6, steelD);
    // 船体
    S.ell(0, 0, z, 12, 20, 12.5, yel, (x, y, zz) => {
      if (zz < z - 5) return red;
      if (zz < z - 3.4) return ramp("#fff6a8", 0.3);
      return Math.abs(mod(y + 3, 11) - 5.5) < 0.6 && zz > z + 2 ? yelD : yel;
    });
    // 丸窓（右舷）と船首の窓
    for (const [y, r] of [[7, 5], [-6, 3.8]]) {
      const sx = 12 * Math.sqrt(1 - y * y / 400);
      S.rod([sx - 3, y, z + 1], [sx + 1, y, z + 1], r + 1.4, r + 1.4, steel);
      S.rod([sx - 2, y, z + 1], [sx + 1.8, y, z + 1], r - 0.4, r - 0.4, glass, (lx, ly) => (ly > 1 && lx < 0 ? glassL : glass));
      S.dot(sx + 2.4, y + 1.6, z + 3, "#ffffff", 2, 1);
    }
    S.rod([0, 17, z + 2], [0, 21, z + 2], 4.6, 4.2, steel);
    S.ell(0, 21, z + 2, 3, 1.8, 3.4, glass);
    S.dot(-1.6, 23, z + 4, "#ffffff", 2, 1);
    // 司令塔と潜望鏡
    S.zpr(z + 9, z + 17, [[-4, 0], [4, 0], [5, 4], [4, 10], [-4, 10], [-5, 4]], yel);
    S.box(0, 5, z + 18, 5.6, 6, 1.4, red);
    S.rod([0, 7, z + 19], [0, 7, z + 26], 1.6, 1.6, steel);
    S.rod([0, 6.5, z + 26], [0, 11.5, z + 26], 2, 2, steel);
    S.dot(0, 12.5, z + 26, "#48a0e8", 2, 2);
    // 背の巻き鍵
    S.rod([0, -9, z + 9], [0, -9, z + 19], 1.6, 1.6, steel);
    S.xf(Rz(ph * 3), [0, -9, z + 22]);
    for (const s of [-1, 1]) {
      S.ypr(-10.2, -7.8, [[s * 1, z + 19], [s * 6, z + 18], [s * 9, z + 21], [s * 9, z + 24], [s * 6, z + 27], [s * 1, z + 24]], steel,
        (x, y, zz) => (Math.hypot(x - s * 5, zz - z - 22.5) < 2.2 ? null : steel));
    }
    S.xf(null);
    // 泡と波
    for (let i = 0; i < 7; i++) {
      const u = mod(t * 2 + i * 14, 48) / 48;
      const q = S.proj(Math.sin(u * 9 + i) * 3 - 1, -25 - u * 5, z - 4 + u * 24 + (i % 3) * 2);
      const r = i % 3 === 0 ? 2.5 : 1.5;
      for (let a = 0; a < 8; a++) S.px(q[0] + Math.cos(a * TAU / 8) * r, q[1] + Math.sin(a * TAU / 8) * r, a > 3 && a < 7 ? "#c0ecff" : "#38a8e4");
    }
    for (let i = 0; i < 3; i++) {
      const x = -14 + i * 13 + Math.sin(ph + i) * 2, y = 12 - i * 4;
      for (let k = 0; k < 8; k++) S.dot(x + k, y + 4, 0 + Math.sin(k * 0.8 + ph * 2) * 1.2, "#38a8e4", 2, 1);
    }
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return windup_submarine_iso;
},
function(){
const racing_wheel_controller_iso = (() => {
  // ハンドル型コントローラー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // X軸は右手前、Y軸は左手前、Z軸は上。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  let K = 1; // 画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  const cache = {};
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, isBack = 0, lift = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.z = isBack ? -1000 : lift;
    if (curM) { const v = apply(curM, o.c); o.bc = [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  // 凸多角形の柱。ax：伸びる軸（0=x, 1=y, 2=z）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const iu = ax === 0 ? 1 : 0, iv = ax === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0]; n[iu] = ey / l; n[iv] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const h of [lo, hi]) { const v = [0, 0, 0]; v[ax] = h; v[iu] = p[0]; v[iv] = p[1]; all.push(v); }
    }
    const up = [0, 0, 0]; up[ax] = 1;
    pl.push(up[0], up[1], up[2], hi, -up[0], -up[1], -up[2], -lo);
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (const v of all) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], v[k]); mx[k] = Math.max(mx[k], v[k]); }
    add(0, { pl, c: [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2], r: Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot) + pivot + T
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    back(v) { isBack = v; },   // 透明な器など：他の部品より後ろに描く
    lift(v) { lift = v; },     // 炎の芯など：手前に優先して描く
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    poly(pl, c, r, mat, pat) { add(0, { pl, c, r, mat, pat }); }, // 平面の集合で作る凸立体
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(cx, cy, cz, r, mat, pat) { S.ell(cx, cy, cz, r, r, r * 1.15, mat, pat); }, // 画面で丸く見える球
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱（局所座標は z が軸方向）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 0.01;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [w[2], 0, -w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const sm = curM, st = curT;
      if (sm) { const q = apply(sm, a); curM = mul(sm, M); curT = [q[0] + st[0], q[1] + st[1], q[2] + st[2]]; }
      else { curM = M; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    proj(x, y, z) {
      let v = [x, y, z];
      if (curM) { const q = apply(curM, v); v = [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
      return [Math.round(OX + K * (v[0] - v[1])), Math.round(OY + K * ((v[0] + v[1]) * 0.5 - v[2]))];
    },
    px(x, y, c) { over.push([Math.round(x), Math.round(y), C(c)]); }, // 画面座標の点
    dot(x, y, z, c, w, h) { // 立体座標の位置に点を打つ
      const q = S.proj(x, y, z);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) over.push([q[0] + i, q[1] + j, C(c)]);
    },
    line(a, b, c) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])), cc = C(c);
      for (let k = 0; k <= n; k++) over.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), cc]);
    },
    spark(x, y, z, r, c) { // 十字のきらめき
      if (r <= 0) return;
      const q = S.proj(x, y, z), cc = C(c || "#ffe058"), w = C("#ffffff");
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 1 ? cc : w;
        over.push([q[0] + k, q[1], v], [q[0], q[1] + k, v]);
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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; isBack = 0; lift = 0;
    build(t, S);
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
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.z;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          const edge = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of over) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const mod = (a, n) => ((a % n) + n) % n;

  const OX = 43, OY = 57;
  K = 0.83;
  const blk = ramp("#383244"), blkL = ramp("#565064", 0.45), gray = ramp("#949cb0"), grayL = ramp("#c0c8d8"), red = ramp("#e83c44"), blue = ramp("#48a0e8"), gold = ramp("#f4b41e");
  function build(t, S) {
    const ph = t * TAU / N, a = Math.sin(ph) * 0.95;
    // 台座
    const k = Math.floor(t / 4) % 4;
    S.box(-4, -9, 6, 18, 8, 6, blk, (x, y, z, nx, ny) => {
      if (ny > 0.5) for (let i = 0; i < 4; i++) if (Math.abs(x + 14 - i * 6) < 1.7 && Math.abs(z - 6) < 1.8) return flat(i <= k ? ["#2cf064", "#ffe058", "#ff8c1c", "#ff2c3c"][i] : "#14101a");
      return blk;
    });
    S.rod([-4, -9, 12], [-4, -3, 30], 4.5, 3.6, blk);
    // ペダル
    S.box(-5, 15, 1, 17, 7, 1, blk);
    for (let i = 0; i < 3; i++) {
      const press = Math.sin(ph * 2 + i * 2) > 0.6 ? 1.6 : 0;
      const x = -16 + i * 11;
      S.ypr(12, 20, [[x - 3.4, 2], [x + 3.4, 2], [x + 3.4, 6.5 - press], [x - 3.4, 6.5 - press]], gray, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 && mod(ly, 3) < 1 ? blk : gray));
    }
    // 変速棒
    const gx = 22 + Math.sin(ph * 2) * 2.4;
    S.box(21, -2, 5, 6, 7, 5, blkL);
    S.ell(21, -2, 10.5, 3.6, 3.6, 2, blk);
    S.rod([21, -2, 10], [gx, -2, 22], 1.6, 1.6, grayL);
    S.ball(gx, -2, 24, 4, red);
    S.dot(gx - 1, 0, 27, "#ffffff", 2, 1);
    // ハンドル（奥行き軸まわりに回る）
    const cz = 32, R = 18;
    const P = (r, q, y) => [-4 + Math.cos(q + a) * r, y, cz + Math.sin(q + a) * r];
    for (let i = 0; i < 48; i++) {
      const q = i * TAU / 48, p = P(R, q, 2);
      S.ell(p[0], p[1], p[2], 2.7, 2.7, 2.7, Math.abs(q - Math.PI / 2) < 0.2 ? red : blk);
    }
    for (let i = 0; i < 30; i++) { const p = P(R - 0.6, i * TAU / 30, 5); S.dot(p[0], p[1], p[2], "#e83c44"); }
    for (const q of [0, Math.PI, -Math.PI / 2]) S.rod(P(4, q, 1), P(R - 1, q, 2), 2.8, 2.2, gray);
    S.rod([-4, -3, cz], [-4, 4, cz], 7.5, 7, blkL);
    S.rod([-4, 4, cz], [-4, 6, cz], 3.6, 3, red);
    const b1 = P(11, -0.05, 4.5), b2 = P(11, Math.PI + 0.05, 4.5);
    S.ell(b1[0], b1[1], b1[2], 2, 2, 2, gold);
    S.ell(b2[0], b2[1], b2[2], 2, 2, 2, blue);
    if (Math.abs(a) > 0.7) {
      const s = a > 0 ? 1 : -1;
      for (let i = -3; i <= 3; i++) {
        const p = [-4 + Math.cos(i * 0.14 + (s > 0 ? 2.5 : 0.65)) * 24, 2, cz + Math.sin(i * 0.14 + (s > 0 ? 2.5 : 0.65)) * 24];
        S.dot(p[0], p[1], p[2], "#98dcff", 1, 2);
      }
    }
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return racing_wheel_controller_iso;
}
]);
