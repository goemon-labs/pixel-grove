window.pixelBatch("4721-iso",[
function(){
const raden_shell_iso = (() => {
  // 螺鈿の貝片　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 45;
  K = 0.851;
  const lac = ramp("#261a28", 0.5), lacL = ramp("#46344c", 0.5), lacIn = ramp("#160e18", 0.4);
  const SHELL = ["#2cb890", "#54dcb0", "#a0f8d0", "#e8fff4", "#a8e8ff", "#90b4f8", "#c8a0f4", "#f498d8", "#ffb8d0", "#ffe8ec", "#d0f8c0", "#70e0a0"].map(h => ramp(h, 0.3));
  function build(t, S) {
    const shimmer = (off, speed) => (x, y) => {
      const facet = Math.floor(x / 4 + Math.sin(y * 0.6)) + Math.floor(y / 4 + Math.sin(x * 0.5));
      return SHELL[mod(Math.floor((x + y) * 0.22 + facet * 1.6 + off - t * speed / 4), 12)];
    };
    // 黒漆の小盆（縁つき）
    S.cyl(0, 0, 0, 5, 23, 27, lac);
    S.cyl(0, 0, 5, 9, 27, 27.5, lac, (x, y, z) => {
      const r = Math.hypot(x, y);
      if (z > 8.8 && r < 24.5) return null;
      return z > 8.8 ? lacL : lac;
    });
    S.lift(-6);
    S.cyl(0, 0, 4, 6, 24.6, 24.6, lacIn);
    S.lift(0);
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 + 0.3, c = Math.cos(a), s = Math.sin(a);
      const P = (r, q) => [c * r - s * q, s * r + c * q];
      S.zpr(6, 8, [P(5.5, -1.5), P(11, -6.2), P(17, -5.8), P(21, -1), P(18, 5), P(11, 6.2), P(5.5, 1.5)], SHELL[0], shimmer(i * 2, 1));
      S.line([P(8, 0)[0], P(8, 0)[1], 8.2], [P(17, -1)[0], P(17, -1)[1], 8.2], "#e8fff4");
    }
    S.cyl(0, 0, 6, 9, 5, 4.4, SHELL[0], shimmer(6, 2));
    S.dot(-2, -1, 9.5, "#ffffff", 2, 1);
    [[23, 0.0, 0], [21.5, 1.15, 4], [22, 2.2, 7], [22, 3.2, 9], [21, 4.3, 2], [22, 5.25, 5]].forEach(([r, a, k]) => {
      const x = Math.cos(a) * r * 0.95, y = Math.sin(a) * r * 0.95;
      S.zpr(6, 7.4, [[x - 2, y], [x, y - 2], [x + 2.6, y], [x, y + 2]], SHELL[mod(k + Math.floor(t / 4), 12)]);
    });
    const sp = [[-14, -14], [13, -5], [14, 10], [-8, 15], [-16, -2], [0, 0]];
    const i = Math.floor(t / 8);
    S.spark(sp[i][0], sp[i][1], 10, [0, 1, 2, 3, 3, 2, 1, 0][t % 8], "#a8e8ff");
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return raden_shell_iso;
},
function(){
const dish_rack_iso = (() => {
  // 水切りかご　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 48;
  K = 0.755;
  const steel = ramp("#a4b4c8", 0.5), steelL = ramp("#d0dcec", 0.4), water = ramp("#8cd0f0", 0.35), blue = ramp("#2c74d8"), blueL = ramp("#68acf4"), white = ramp("#e4ecf8", 0.4), whiteD = ramp("#bcc8e0", 0.4), pink = ramp("#ec6c84"), pinkL = ramp("#ffa8b0"), terra = ramp("#c8582c"), terraD = ramp("#94381c"), mint = ramp("#48a894"), mintD = ramp("#1c5048"), stick = ramp("#ac541c"), stickR = ramp("#e83c44");
  function build(t, S) {
    // 受け皿
    S.box(0, 0, 2, 28, 16, 2, steel, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(x) < 26 && Math.abs(y) < 14 ? water : steel));
    // 奥の針金
    for (const x of [-26, -13, 0, 13, 26]) S.rod([x, -14, 4], [x, -14, 20], 0.9, 0.9, steel);
    S.rod([-26, -14, 20], [26, -14, 20], 1.1, 1.1, steelL);
    // 立てた皿
    [[-19, blue, blueL], [-11, white, whiteD], [-3, pink, pinkL]].forEach(([x, m, m2]) => {
      S.rod([x, -1, 19], [x + 2.6, -1, 19], 12.5, 12.5, m, (lx, ly, lz) => {
        const r = Math.hypot(lx, ly);
        return lz > 2.4 && r < 9 && r > 7.4 ? m2 : m;
      });
    });
    // 伏せた碗
    S.ell(9, 6, 9, 8.6, 8.6, 9.5, terra, (x, y, z) => (z < 9 ? null : z > 16.6 ? terraD : z > 10.5 && z < 12 ? white : terra));
    S.cyl(9, 6, 18, 20, 3.6, 3.6, terraD);
    S.cyl(9, 6, 7.4, 9.4, 9, 9, terraD);
    // 箸と箸立て
    S.cyl(19, -6, 4, 18, 6, 6.6, mint, (x, y, z) => (z > 17.8 ? mintD : z > 7 && z < 15 && mod(Math.atan2(y + 6, x - 19) * 5, 2) < 0.6 && mod(z, 4) < 2 ? mintD : mint));
    S.rod([18, -5, 17], [16, -9, 37], 1.1, 1.1, stick);
    S.rod([20, -6, 17], [21, -10, 39], 1.1, 1.1, stick);
    S.rod([21, -4, 17], [26, -5, 34], 1.1, 1.1, stickR);
    // 手前の針金
    for (const x of [-26, -16, -7, 2, 17, 26]) S.rod([x, 14, 4], [x, 14, 13], 0.8, 0.8, steel);
    S.rod([-26, 14, 13], [26, 14, 13], 1.1, 1.1, steelL);
    S.rod([-26, -14, 20], [-26, 14, 13], 1.1, 1.1, steelL);
    S.rod([26, -14, 20], [26, 14, 13], 1.1, 1.1, steelL);
    // 水滴と波紋
    [[-17, 0], [-4, 16], [20, 32]].forEach(([x, off]) => {
      const u = mod(t + off, 24);
      if (u < 12) {
        const z = 14 - Math.pow(u / 12, 2) * 10;
        const q = S.proj(x, 9, z);
        S.px(q[0], q[1] - 1, "#2c74d8"); S.px(q[0], q[1], "#2c74d8"); S.px(q[0] + 1, q[1], "#48a0e8"); S.px(q[0], q[1] + 1, "#c0e4ff");
      } else {
        const r = 1 + (u - 12) * 0.5;
        for (let k = 0; k < 20; k++) S.dot(x + Math.cos(k * TAU / 20) * r, 9 + Math.sin(k * TAU / 20) * r, 4.4, u < 18 ? "#ffffff" : "#c0e4ff");
      }
    });
    const sp = [[-16, 0, 27], [-8, 0, 25], [6, 9, 17], [0, 0, 29]][Math.floor(t / 12)];
    S.spark(sp[0], sp[1], sp[2], [0, 1, 2, 3, 4, 3, 2, 1, 0, 0, 0, 0][t % 12], "#98dcff");
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return dish_rack_iso;
},
function(){
const ice_flower_bloom_iso = (() => {
  // 氷の花の開花　12fps・48コマ（アイソメトリック立体）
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

  const OX = 41, OY = 54;
  K = 0.922;
  const ice = ramp("#54c0f4", 0.5), iceL = ramp("#98e4ff", 0.4), iceD = ramp("#2c8cd8", 0.5), core = ramp("#e4fcff", 0.3), frost = ramp("#cce4fc", 0.35), frostD = ramp("#9cbce4", 0.4);
  function build(t, S) {
    const u = mod(t + 28, 48);
    const burst = u >= 38;
    const g1 = u < 14 ? u / 14 : 1, g2 = clamp((u - 8) / 14), g3 = clamp((u - 16) / 12);
    // 霜の地面
    S.cyl(0, 0, -2, 1, 24, 23, frost, (x, y, z) => (z > 0.8 && mod(Math.floor(x / 3) * 7 + Math.floor(y / 3) * 5, 8) < 2 ? frostD : frost));
    for (let i = 0; i < 11; i++) {
      const a = i * TAU / 11, r = 19 + (i % 3) * 2;
      S.cyl(Math.cos(a) * r, Math.sin(a) * r, 1, 5 + (i % 3) * 2, 2.2, 0.4, i % 2 ? iceL : frostD);
    }
    S.cyl(0, 0, 0, 19, 3.4, 2.4, iceD);
    const petal = (a, len, wd, tilt, grow, z, m, m2) => {
      if (grow <= 0.08) return;
      const L = len * grow, w = wd * grow;
      S.xf(mul(Rz(a), Ry(-(tilt + (1 - grow) * 0.9))), [0, 0, z]);
      S.zpr(z - 1, z + 1, [[1, -1], [L * 0.6, -w], [L, 0], [L * 0.6, w], [1, 1]], m, (x, y, zz) => (Math.abs(y) < 0.7 && x < L - 3 ? core : y < 0 ? m2 : m));
      S.xf(null);
    };
    if (!burst) {
      const br = 1 + Math.sin(t * TAU / 12) * 0.02;
      for (let i = 0; i < 8; i++) petal(i * TAU / 8 + Math.PI / 8, 27 * br, 8, 0.2, g1, 19, ice, iceD);
      for (let i = 0; i < 8; i++) petal(i * TAU / 8, 22 * br, 6.6, 0.62, g2, 21, iceL, ice);
      for (let i = 0; i < 6; i++) petal(i * TAU / 6 + 0.2, 15, 4.8, 1.15, g3, 22, core, iceL);
      S.ball(0, 0, 22 + g3 * 2, 2.5 + g3 * 2, core);
    } else {
      const q = (u - 38) / 10;
      for (let i = 0; i < 24; i++) {
        const a = i * 2.39996, r = 5 + (i % 5) * 3.6 + q * 7;
        const x = Math.cos(a) * r, y = Math.sin(a) * r, z = 22 + (i % 4) * 4 - q * q * 16;
        const s = 3.6 * (1 - q) + 1.2;
        S.cyl(x, y, z - s, z, 0.3, s * 0.65, [ice, iceL, core][i % 3]);
        S.cyl(x, y, z, z + s, s * 0.65, 0.3, [ice, iceL, core][i % 3]);
      }
      S.ball(0, 0, lerp(23, 17, q), 3.5, core);
    }
    for (let i = 0; i < 9; i++) {
      const k = mod(t + i * 11, 24);
      if (k > 7) continue;
      const a = i * 2.39996;
      S.spark(Math.cos(a) * (10 + i * 1.7), Math.sin(a) * (10 + i * 1.7), 14 + (i * 13) % 28, [0, 1, 1, 2, 2, 1, 1, 0][k], "#54c0f4");
    }
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return ice_flower_bloom_iso;
},
function(){
const elephant_howdah_iso = (() => {
  // 象の輿　12fps・48コマ（アイソメトリック立体）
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

  const OX = 44, OY = 62;
  K = 0.784;
  const ele = ramp("#8a86a0"), eleD = ramp("#6c6884"), pink = ramp("#b87c94"), ivory = ramp("#eee0c4", 0.35), red = ramp("#dc2440"), redL = ramp("#ff5c6c"), gold = ramp("#f4b41e"), goldHi = ramp("#ffd954"), green = ramp("#168654"), nail = ramp("#f0e4d0", 0.3);
  function build(t, S) {
    const ph = t * TAU / N, w = ph * 2, b = Math.abs(Math.sin(w)) * 1.2;
    const leg = (x, y, phase, m) => {
      const sw = Math.sin(w + phase) * 3, up = Math.max(0, Math.cos(w + phase)) * 3;
      S.rod([x, y, 20 + b], [x, y + sw, 3 + up], 4.6, 4, m);
      S.cyl(x, y + sw, up, up + 4, 4.8, 4.4, m);
      S.cyl(x, y + sw, up + 6.5, up + 8, 4.9, 4.9, gold);
      for (const i of [-1, 1]) S.dot(x + i * 1.8, y + sw + 4.6, up + 1.6, "#f0e4d0", 1, 2);
    };
    leg(-7, -12, 0, eleD);
    leg(-7, 7, Math.PI, eleD);
    S.rod([0, -19, 28 + b], [0, -23, 13 + Math.sin(w) * 2], 1.8, 1, ele);
    S.ell(0, -23, 11 + Math.sin(w) * 2, 2, 2, 3, eleD);
    leg(7, -12, Math.PI, ele);
    leg(7, 7, 0, ele);
    // 胴と飾り布
    S.ell(0, -3, 25 + b, 12, 18, 12, ele, (x, y, z) => {
      const d = Math.abs(y + 3);
      if (d < 11.5 && z > 20 + b) {
        if (d > 9.3 || z < 22.4 + b) return mod(y + z, 4) < 2 ? goldHi : gold;
        const q = d + Math.abs(z - 28 - b) * 1.1;
        return q < 2.5 ? green : q < 4.6 ? goldHi : q < 6 ? gold : red;
      }
      return ele;
    });
    for (let i = 0; i < 5; i++) {
      const y = -12 + i * 4.6, s = Math.sin(w + i) * 1.2;
      S.line([12, y, 20 + b], [12.4, y + s, 16 + b], "#c88610");
      S.ell(12.4, y + s, 15 + b, 1.4, 1.4, 1.8, gold);
    }
    // 頭・耳・鼻・牙
    S.ell(0, 16, 30 + b, 9.5, 9, 10.5, ele);
    const ear = Math.sin(w + 1) * 0.28;
    for (const s of [-1, 1]) {
      S.xf(Rz(-s * (0.35 + ear)), [s * 8, 13, 31 + b]);
      S.ypr(12, 14.4, [[s * 7, 39 + b], [s * 15, 40 + b], [s * 19, 33 + b], [s * 17, 24 + b], [s * 12, 21 + b], [s * 7, 27 + b]], ele,
        (x, y, z, nx, ny) => (ny > 0.5 && Math.hypot((Math.abs(x) - 13) / 4.4, (z - 31 - b) / 7) < 1 ? pink : ele));
      S.xf(null);
    }
    const tr = Math.sin(ph) * 3;
    const trunk = [[0, 22, 29 + b], [0, 27, 23 + b], [tr * 0.4, 28, 15], [tr, 28, 8], [tr * 1.4, 31, 5.5], [tr * 1.5, 33.5, 8]];
    S.chain(trunk, 4.6, 1.8, ele, null, 1.6);
    for (const s of [-1, 1]) {
      S.chain([[s * 5, 22, 24 + b], [s * 6, 28, 19 + b], [s * 6, 32, 21 + b]], 1.8, 0.8, ivory, null, 1);
      S.dot(s * 6.6, 23.6, 33 + b, "#1c1020", 2, 2);
      S.dot(s * 6.6, 23.6, 34 + b, "#ffffff");
      S.dot(s * 6, 23.6, 36.6 + b, "#3c3850", 3, 1);
    }
    S.ell(0, 23, 37 + b, 3.6, 2.6, 3.4, red);
    S.ell(0, 25.2, 37.6 + b, 1.6, 1.2, 1.8, goldHi);
    // 輿
    S.box(0, -3, 39 + b, 10, 11, 2.6, gold, (x, y, z) => (Math.abs(z - 39 - b) < 0.8 && mod(x + y, 5) < 1.6 ? red : gold));
    for (const [x, y] of [[-8, -12], [8, -12], [-8, 6], [8, 6]]) S.rod([x, y, 41 + b], [x, y, 53 + b], 1.1, 1.1, goldHi);
    S.box(0, -8, 44.5 + b, 7, 4, 3, redL);
    S.box(0, -3, 53.5 + b, 10.5, 11.5, 1.4, gold);
    S.cyl(0, -3, 54.5 + b, 62 + b, 11, 2.5, red, (x, y, z) => (mod(Math.atan2(y + 3, x) * 4, 2) < 0.35 ? goldHi : red));
    S.ball(0, -3, 63.5 + b, 2.6, goldHi);
    for (let i = 0; i < 6; i++) {
      const s = Math.sin(w + i * 0.8) * 0.8;
      S.dot(10.8, -13 + i * 4 + s, 52 + b, "#ffd954", 1, 2);
      S.dot(-9 + i * 3.6 + s, 8.8, 52 + b, i % 2 ? "#dc2440" : "#ffd954", 1, 2);
    }
    const k = t % 12;
    if (k < 6) {
      const p = [[0, -3, 66], [10, 8, 40], [12, -3, 29], [-8, 7, 54]][Math.floor(t / 12)];
      S.spark(p[0], p[1], p[2] + b, [0, 1, 2, 3, 2, 1][k], "#ffd954");
    }
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return elephant_howdah_iso;
},
function(){
const daily_mission_board_iso = (() => {
  // 日替わり任務の掲示札　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 62;
  K = 0.753;
  const wood = ramp("#ac541c"), woodD = ramp("#7c3410"), inner = ramp("#4c1c08", 0.45), par = ramp("#f8e8bc", 0.3), ink = ramp("#8c5c2c"), ring = ramp("#b48c50"), white = ramp("#fffaea", 0.25), grn = ramp("#2cc064"), gold = ramp("#f4b41e"), head = ramp("#e83c50"), chest = ramp("#b41830"), chestL = ramp("#e83c44");
  function build(t, S) {
    const u = mod(t + 30, 48);
    for (const x of [-18, 18]) {
      S.box(x, -4, 7, 3, 3, 7, woodD);
      S.box(x, -4, 1, 4, 7, 1.2, woodD);
    }
    S.box(0, -4, 34, 25, 3, 23, wood, (x, y, z, nx, ny, nz) => {
      if (ny > 0.5 && Math.abs(x) < 21.5 && Math.abs(z - 33) < 18.5) return inner;
      return mod(z + Math.sin(x * 0.3) * 1.2, 6) < 0.9 ? woodD : wood;
    });
    for (const [x, z] of [[-23, 54], [23, 54], [-23, 14], [23, 14]]) S.ell(x, -0.6, z, 2, 1.4, 2, gold);
    S.box(0, -2, 57, 13, 3, 4.6, head, (x, y, z, nx, ny) => (ny > 0.5 && (Math.abs(x) + Math.abs(z - 57) < 3 || Math.abs(Math.abs(x) - 7) + Math.abs(z - 57) < 2.4) ? gold : head));
    [4, 14, 24].forEach((tm, i) => {
      const z = 45 - i * 11.5;
      const done = u >= tm && u < 46;
      const age = u - tm;
      const sh = done && age < 2 ? 1.2 : 0;
      S.box(0, -0.5 + sh, z, 19.5, 1.2, 4.8, par);
      S.line([-15, 1 + sh, z + 1.6], [-1 - i * 3, 1 + sh, z + 1.6], "#8c5c2c");
      S.line([-15, 1 + sh, z - 1.6], [4 - (i % 2) * 8, 1 + sh, z - 1.6], "#b48c50");
      S.dot(-17.5, 1 + sh, z + 1.6, "#e0343c", 2, 2);
      S.rod([12, 0 + sh, z], [12, 1.8 + sh, z], 4.6, 4.6, ring, (lx, ly, lz) => (lz > 1.6 && Math.hypot(lx, ly) < 3.2 ? white : ring));
      if (done) {
        S.rod([9, 3.4 + sh, z + 0.5], [11.5, 3.4 + sh, z - 2.4], 1.6, 1.8, grn);
        S.rod([11.5, 3.4 + sh, z - 2.4], [17, 3.4 + sh, z + 4], 1.8, 1.2, grn);
        if (age < 6) for (let k = 0; k < 8; k++) {
          const a = k * TAU / 8, r = 6 + age * 1.3;
          S.dot(12 + Math.cos(a) * r, 4, z + Math.sin(a) * r, age < 3 ? "#78e898" : "#2cc064", 2, 1);
        }
      }
    });
    // 宝箱の印
    const glow = u >= 26 && u < 46;
    const hop = glow && u < 34 ? Math.abs(Math.sin((u - 26) / 8 * TAU)) * 2.5 : 0;
    S.box(2, 11, 5 + hop, 11, 7, 5, chest, (x, y, z) => (Math.abs(Math.abs(x - 2) - 7.5) < 1.2 || z > 8.8 + hop ? gold : chest));
    S.xpr(-9, 13, [[4, 10 + hop], [18, 10 + hop], [16.5, 13.5 + hop], [13, 15.5 + hop], [9, 15.5 + hop], [5.5, 13.5 + hop]], chestL, (x) => (Math.abs(Math.abs(x - 2) - 7.5) < 1.2 ? gold : chestL));
    S.box(2, 18.4, 8.5 + hop, 2.8, 0.8, 3, gold);
    S.dot(1.6, 19.6, 9.4 + hop, "#4c1c08", 2, 3);
    if (glow) {
      for (let k = 0; k < 7; k++) {
        const a = k * Math.PI / 6, r = 14 + (t % 6) * 0.6;
        for (let j = 0; j < 3; j++) S.dot(2 + Math.cos(a) * (r + j), 17, 10 + Math.sin(a) * (r + j) * 0.7, j ? "#ffd954" : "#fff4ac");
      }
      S.spark(-9, 17, 13, 1 + (t % 4 < 2 ? 1 : 2), "#ffd954");
      S.spark(13, 18, 5, 1 + (t % 4 < 2 ? 2 : 1), "#ffd954");
    }
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return daily_mission_board_iso;
},
function(){
const windcatcher_tower_iso = (() => {
  // 風採り塔の館　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影の小さな立体描画。画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで明暗を決める。
  // 画面x = OX + X - Y / 画面y = OY + (X+Y)/2 - Z。上面＝明、左面(+Y)＝中、右面(+X)＝暗。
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
  const memo = {};
  function C(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 222];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  let OX = 40, OY = 50, edge = 7, K = 1;
  let prims = [], over = [], curM = null, curT = null;

  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function dp(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const S = {
    // pivotを中心に回転Mをかけ、Tだけ平行移動する。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 平らな凸多角形（3次元の頂点列）を e の向きに厚みを付けた角柱
    prism(pts, e, mat, pat) {
      const all = pts.concat(pts.map(p => [p[0] + e[0], p[1] + e[1], p[2] + e[2]]));
      const b = bounds(all), pl = [];
      const mid = [0, 0, 0];
      for (const p of all) for (let i = 0; i < 3; i++) mid[i] += p[i] / all.length;
      const plane = (n, p) => {
        const l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-6) return;
        let u = [n[0] / l, n[1] / l, n[2] / l];
        if (dp(u, sub(p, mid)) < 0) u = [-u[0], -u[1], -u[2]];
        pl.push(u[0], u[1], u[2], dp(u, p));
      };
      const n = cross(sub(pts[1], pts[0]), sub(pts[2], pts[0]));
      plane(n, pts[0]);
      plane(n, [pts[0][0] + e[0], pts[0][1] + e[1], pts[0][2] + e[2]]);
      for (let i = 0; i < pts.length; i++) plane(cross(sub(pts[(i + 1) % pts.length], pts[i]), e), pts[i]);
      add(0, { pl, c: b[0], r: b[1], mat, pat });
    },
    // 縦の円柱・円すい台
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 回転体。prof = [[z, r], ...] を下から順に
    lathe(cx, cy, prof, mat, pat) {
      for (let i = 0; i < prof.length - 1; i++) S.cyl(cx, cy, prof[i][0], prof[i + 1][0], prof[i][1], prof[i + 1][1], mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    // 2点を結ぶ太さ可変の丸棒
    rod(a, b, r0, r1, mat, pat) {
      const d = sub(b, a), L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w);
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = cross(w, u), sm = curM, st = curT;
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t = a;
      if (sm) {
        const o = [];
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(sm[r * 3] * M[c] + sm[r * 3 + 1] * M[3 + c] + sm[r * 3 + 2] * M[6 + c]);
        M = o; t = world(a);
      }
      curM = M; curT = t;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = sm; curT = st;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    // 点列をつなぐ管
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, Array.isArray(mat[0]) ? mat[i % mat.length] : mat, pat);
    },
    // 以下は立体の上に置く1ドット単位の効果。z判定をする場合は test に true
    dot(x, y, z, c, test) {
      const p = world([x, y, z]);
      over.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) / 2 - p[2])), C(c), test ? p[0] + p[1] + p[2] : 1e9]);
    },
    // 画面座標で置くドット
    at(x, y, c) { over.push([Math.round(x), Math.round(y), C(c), 1e9]); },
    ln(a, b, c, test) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.3));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, test);
    },
    pos(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) / 2 - p[2]))]; },
    spark(q, r, c) {
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? c : "#ffffff";
        S.at(q[0] + k, q[1], cc); S.at(q[0], q[1] + k, cc);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9, steep = false;
      if (Math.abs(A) > 1e-9) {
        steep = A < 0;
        const D = B * B - A * Cc;
        if (D < 0 && !steep) return false;
        const sq = Math.sqrt(Math.max(0, D));
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (Cc > 0) return false;
      const lo = sa > za ? sa : za;
      if (steep ? zb >= sb || zb <= sa : sb >= zb) {
        if (zb < (steep ? za : lo)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = steep ? sa : sb;
        if (s < (steep ? za : lo)) return false;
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
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = -0.26 * nx + 0.515 * ny + 0.817 * nz;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 輪郭：外周は濃色、立体の段差には同系の影色
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + edge;
          px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (col[i] && dep[i] > q[3] + 1) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  OX = 40; OY = 59; K = 0.96;
  const sand = ramp("#d8ac6c"), trim = ramp("#eecb8c"), wood = ramp("#8a5028"), dark = flat("#3a1c18"), teal = flat("#2b968a");
  const red = ramp("#d4323a"), cream = ramp("#f4e2c0");
  function build(t, S) {
    const ph = t * TAU / N;
    S.box(0, 0, 7, 16, 14, 7, sand, (x, y, z, nx, ny) => {
      if (ny > 0.5) {
        if (Math.abs(x - 2) < 3.5 && z < 9 - Math.abs(x - 2) * 0.5) return Math.abs(x - 2) < 0.6 ? dark : wood;
        if (Math.abs(x + 9) < 2.2 && z > 5 && z < 10) return Math.abs(x + 9) < 0.6 ? wood : teal;
      }
      if (nx > 0.5 && (Math.abs(y - 6) < 2.2 || Math.abs(y + 6) < 2.2) && z > 5 && z < 10) return teal;
      return sand;
    });
    S.box(0, 0, 15, 17, 15, 1.2, trim);
    S.box(-4, -4, 30, 7, 7, 14, sand, (x, y, z, nx, ny) => {
      const u = nx > 0.5 ? y + 4 : ny > 0.5 ? x + 4 : 99;
      if (u !== 99 && z > 28 && z < 40 && (Math.abs(u + 4) < 1.2 || Math.abs(u) < 1.2 || Math.abs(u - 4) < 1.2)) return dark;
      if (u !== 99 && z > 22 && z < 24 && Math.abs((u + 12) % 4 - 2) < 0.9) return wood;
      return sand;
    });
    S.box(-4, -4, 45, 8.5, 8.5, 1.3, trim);
    S.box(-4, -4, 47, 5, 5, 0.9, sand);
    // 塔の角から伸びてはためく布
    S.rod([3.5, 3.5, 22], [3.5, 3.5, 37], 0.8, 0.8, wood);
    const w = k => Math.sin(ph * 2 - k * 0.8) * k * 0.35;
    for (let k = 0; k < 6; k++) {
      const x0 = 4 + k * 2.4, x1 = x0 + 2.6, a = w(k), b = w(k + 1);
      S.prism([[x0, 4 + a, 27], [x1, 4 + b, 27 - 0.3], [x1, 4 + b, 34 - 0.3], [x0, 4 + a, 34]], [0, 1.4, 0], k % 3 < 2 ? red : cream);
    }
    // 塔へ吸い込まれる風
    for (let i = 0; i < 4; i++) {
      const u = (t / N * 2 + i * 0.27) % 1, left = i % 2 === 0;
      const y = [13, 8, 23, 17][i];
      for (let k = 0; k < 7; k++) {
        const x = left ? 4 + u * 20 + k : 75 - u * 20 - k;
        if (left ? x < 30 : x > 50) S.at(x, y + Math.round(Math.sin((x + i * 3) * 0.45) * 1.2), (left ? k > 3 : k < 3) ? "#ffffff" : "#82bce8");
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return windcatcher_tower_iso;
},
function(){
const lenticular_cloud_iso = (() => {
  // レンズ雲　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影の小さな立体描画。画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで明暗を決める。
  // 画面x = OX + X - Y / 画面y = OY + (X+Y)/2 - Z。上面＝明、左面(+Y)＝中、右面(+X)＝暗。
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
  const memo = {};
  function C(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 222];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  let OX = 40, OY = 50, edge = 7, K = 1;
  let prims = [], over = [], curM = null, curT = null;

  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function dp(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const S = {
    // pivotを中心に回転Mをかけ、Tだけ平行移動する。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 平らな凸多角形（3次元の頂点列）を e の向きに厚みを付けた角柱
    prism(pts, e, mat, pat) {
      const all = pts.concat(pts.map(p => [p[0] + e[0], p[1] + e[1], p[2] + e[2]]));
      const b = bounds(all), pl = [];
      const mid = [0, 0, 0];
      for (const p of all) for (let i = 0; i < 3; i++) mid[i] += p[i] / all.length;
      const plane = (n, p) => {
        const l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-6) return;
        let u = [n[0] / l, n[1] / l, n[2] / l];
        if (dp(u, sub(p, mid)) < 0) u = [-u[0], -u[1], -u[2]];
        pl.push(u[0], u[1], u[2], dp(u, p));
      };
      const n = cross(sub(pts[1], pts[0]), sub(pts[2], pts[0]));
      plane(n, pts[0]);
      plane(n, [pts[0][0] + e[0], pts[0][1] + e[1], pts[0][2] + e[2]]);
      for (let i = 0; i < pts.length; i++) plane(cross(sub(pts[(i + 1) % pts.length], pts[i]), e), pts[i]);
      add(0, { pl, c: b[0], r: b[1], mat, pat });
    },
    // 縦の円柱・円すい台
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 回転体。prof = [[z, r], ...] を下から順に
    lathe(cx, cy, prof, mat, pat) {
      for (let i = 0; i < prof.length - 1; i++) S.cyl(cx, cy, prof[i][0], prof[i + 1][0], prof[i][1], prof[i + 1][1], mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    // 2点を結ぶ太さ可変の丸棒
    rod(a, b, r0, r1, mat, pat) {
      const d = sub(b, a), L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w);
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = cross(w, u), sm = curM, st = curT;
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t = a;
      if (sm) {
        const o = [];
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(sm[r * 3] * M[c] + sm[r * 3 + 1] * M[3 + c] + sm[r * 3 + 2] * M[6 + c]);
        M = o; t = world(a);
      }
      curM = M; curT = t;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = sm; curT = st;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    // 点列をつなぐ管
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, Array.isArray(mat[0]) ? mat[i % mat.length] : mat, pat);
    },
    // 以下は立体の上に置く1ドット単位の効果。z判定をする場合は test に true
    dot(x, y, z, c, test) {
      const p = world([x, y, z]);
      over.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) / 2 - p[2])), C(c), test ? p[0] + p[1] + p[2] : 1e9]);
    },
    // 画面座標で置くドット
    at(x, y, c) { over.push([Math.round(x), Math.round(y), C(c), 1e9]); },
    ln(a, b, c, test) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.3));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, test);
    },
    pos(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) / 2 - p[2]))]; },
    spark(q, r, c) {
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? c : "#ffffff";
        S.at(q[0] + k, q[1], cc); S.at(q[0], q[1] + k, cc);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9, steep = false;
      if (Math.abs(A) > 1e-9) {
        steep = A < 0;
        const D = B * B - A * Cc;
        if (D < 0 && !steep) return false;
        const sq = Math.sqrt(Math.max(0, D));
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (Cc > 0) return false;
      const lo = sa > za ? sa : za;
      if (steep ? zb >= sb || zb <= sa : sb >= zb) {
        if (zb < (steep ? za : lo)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = steep ? sa : sb;
        if (s < (steep ? za : lo)) return false;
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
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = -0.26 * nx + 0.515 * ny + 0.817 * nz;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 輪郭：外周は濃色、立体の段差には同系の影色
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + edge;
          px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (col[i] && dep[i] > q[3] + 1) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  OX = 40; OY = 53;
  const R = a => a.map(C);
  const tones = [R(["#7a4a86", "#a8608e", "#d8809c", "#f4a4ac", "#ffc8c0"]), R(["#8a548c", "#c87a9c", "#f4a8ae", "#ffd4c8", "#ffeee4"]), R(["#9a6096", "#e498ae", "#ffcac4", "#fff0e8", "#ffffff"])];
  function build(t, S) {
    const ph = t * TAU / N, bob = Math.sin(ph);
    const disc = (z, r, h, off, base) => S.ell(0, 0, z + bob, r, r, h, tones[1], (x, y, lz) => {
      const a = Math.atan2(y, x), v = Math.sin(a * 3 - ph + off) + 0.5 * Math.sin(a * 5 + Math.hypot(x, y) * 0.35 - ph * 2 + off);
      return tones[Math.max(0, Math.min(2, base + (v > 0.7 ? 1 : v < -0.7 ? -1 : 0)))];
    });
    disc(0, 14, 3.5, 4.2, 0);
    disc(8, 24, 4.6, 2.8, 1);
    disc(17, 21, 4.6, 1.4, 1);
    disc(25.5, 16, 4.2, 0, 2);
    disc(33, 8, 3.2, 5, 2);
    for (let i = 0; i < 3; i++) {
      const u = (t / N + i / 3) % 1;
      const x = 4 + u * 62, y = [63, 68, 72][i];
      for (let k = 0; k < 8; k++) if (x + k < 76) S.at(x + k, y + (k > 4 ? 1 : 0), k < 3 ? "#e88ca6" : "#ffcabc");
    }
    if (t % 24 < 10) S.spark([65, 16], t % 24 < 5 ? 2 : 1, "#ffd27a");
    if ((t + 12) % 24 < 10) S.spark([13, 22], 2, "#ffd27a");
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return lenticular_cloud_iso;
},
function(){
const macuahuitl_iso = (() => {
  // 黒曜石刃の木剣　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影の小さな立体描画。画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで明暗を決める。
  // 画面x = OX + X - Y / 画面y = OY + (X+Y)/2 - Z。上面＝明、左面(+Y)＝中、右面(+X)＝暗。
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
  const memo = {};
  function C(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 222];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  let OX = 40, OY = 50, edge = 7, K = 1;
  let prims = [], over = [], curM = null, curT = null;

  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function dp(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const S = {
    // pivotを中心に回転Mをかけ、Tだけ平行移動する。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 平らな凸多角形（3次元の頂点列）を e の向きに厚みを付けた角柱
    prism(pts, e, mat, pat) {
      const all = pts.concat(pts.map(p => [p[0] + e[0], p[1] + e[1], p[2] + e[2]]));
      const b = bounds(all), pl = [];
      const mid = [0, 0, 0];
      for (const p of all) for (let i = 0; i < 3; i++) mid[i] += p[i] / all.length;
      const plane = (n, p) => {
        const l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-6) return;
        let u = [n[0] / l, n[1] / l, n[2] / l];
        if (dp(u, sub(p, mid)) < 0) u = [-u[0], -u[1], -u[2]];
        pl.push(u[0], u[1], u[2], dp(u, p));
      };
      const n = cross(sub(pts[1], pts[0]), sub(pts[2], pts[0]));
      plane(n, pts[0]);
      plane(n, [pts[0][0] + e[0], pts[0][1] + e[1], pts[0][2] + e[2]]);
      for (let i = 0; i < pts.length; i++) plane(cross(sub(pts[(i + 1) % pts.length], pts[i]), e), pts[i]);
      add(0, { pl, c: b[0], r: b[1], mat, pat });
    },
    // 縦の円柱・円すい台
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 回転体。prof = [[z, r], ...] を下から順に
    lathe(cx, cy, prof, mat, pat) {
      for (let i = 0; i < prof.length - 1; i++) S.cyl(cx, cy, prof[i][0], prof[i + 1][0], prof[i][1], prof[i + 1][1], mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    // 2点を結ぶ太さ可変の丸棒
    rod(a, b, r0, r1, mat, pat) {
      const d = sub(b, a), L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w);
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = cross(w, u), sm = curM, st = curT;
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t = a;
      if (sm) {
        const o = [];
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(sm[r * 3] * M[c] + sm[r * 3 + 1] * M[3 + c] + sm[r * 3 + 2] * M[6 + c]);
        M = o; t = world(a);
      }
      curM = M; curT = t;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = sm; curT = st;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    // 点列をつなぐ管
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, Array.isArray(mat[0]) ? mat[i % mat.length] : mat, pat);
    },
    // 以下は立体の上に置く1ドット単位の効果。z判定をする場合は test に true
    dot(x, y, z, c, test) {
      const p = world([x, y, z]);
      over.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) / 2 - p[2])), C(c), test ? p[0] + p[1] + p[2] : 1e9]);
    },
    // 画面座標で置くドット
    at(x, y, c) { over.push([Math.round(x), Math.round(y), C(c), 1e9]); },
    ln(a, b, c, test) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.3));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, test);
    },
    pos(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) / 2 - p[2]))]; },
    spark(q, r, c) {
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? c : "#ffffff";
        S.at(q[0] + k, q[1], cc); S.at(q[0], q[1] + k, cc);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9, steep = false;
      if (Math.abs(A) > 1e-9) {
        steep = A < 0;
        const D = B * B - A * Cc;
        if (D < 0 && !steep) return false;
        const sq = Math.sqrt(Math.max(0, D));
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (Cc > 0) return false;
      const lo = sa > za ? sa : za;
      if (steep ? zb >= sb || zb <= sa : sb >= zb) {
        if (zb < (steep ? za : lo)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = steep ? sa : sb;
        if (s < (steep ? za : lo)) return false;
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
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = -0.26 * nx + 0.515 * ny + 0.817 * nz;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 輪郭：外周は濃色、立体の段差には同系の影色
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + edge;
          px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (col[i] && dep[i] > q[3] + 1) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  OX = 37; OY = 45;
  const wood = ramp("#a5602a"), woodHi = ramp("#cf8840"), stone = ramp("#3c3054", 0.6), glint = flat("#c8c4f0"), red = ramp("#c42c34"), green = ramp("#3a8f45"), gold = ramp("#e2a526");
  function build(t, S) {
    const u = t / N;
    let sw = 0.22 * (1 + Math.cos(Math.PI * (u - 0.7) / 0.3)) / 2;
    if (u < 0.55) sw = -0.24 * (1 - Math.cos(Math.PI * u / 0.55)) / 2;
    else if (u < 0.7) sw = -0.24 + 0.46 * (u - 0.55) / 0.15;
    const a = 0.86 + sw * 1.5;
    S.xf(Ry(a), [0, 0, 0]);
    S.prism([[-4.5, -3, -13], [4.5, -3, -13], [7, -3, -7], [7, -3, 29], [3.5, -3, 33], [-3.5, -3, 33], [-7, -3, 29], [-7, -3, -7]], [0, 6, 0], wood, (x, y, z, nx, ny) => {
      if (ny < 0.5) return wood;
      const k = Math.round((z + 4) / 8.2), dz = z + 4 - k * 8.2;
      if (k >= 0 && k <= 4 && Math.abs(x) + Math.abs(dz) * 0.85 < 3.9) return Math.abs(x) + Math.abs(dz) < 1 ? gold : k % 2 ? green : red;
      return Math.abs(x) > 5 ? woodHi : wood;
    });
    for (let i = 0; i < 6; i++) {
      const z = -7 + i * 6.2;
      for (const s of [-1, 1]) {
        S.prism([[s * 6.5, -1.6, z], [s * 12.5, -1.6, z + 1], [s * 10.5, -1.6, z + 5.4], [s * 6.5, -1.6, z + 5.2]], [0, 3.2, 0], stone);
        S.ln([s * 8.2, 2, z + 1.4], [s * 10.6, 2, z + 2.4], "#c8c4f0", true);
      }
    }
    S.rod([0, 0, -13], [0, 0, -29], 2.8, 2.8, wood, (x, y, z) => z % 6 < 2.6 ? red : wood);
    S.ell(0, 0, -31, 4, 4, 3.4, gold);
    S.xf(null);
    if (u > 0.56 && u < 0.84) {
      for (const r of [31, 26, 21]) {
        for (let k = 2; k < 20; k++) {
          const b = a - 0.3 - k * 0.026;
          if (k < 14 || k % 2) S.dot(Math.sin(b) * r, 0, Math.cos(b) * r, k < 8 ? "#2a2240" : "#766c8c", true);
        }
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return macuahuitl_iso;
},
function(){
const octopus_pot_iso = (() => {
  // 蛸壺　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影の小さな立体描画。画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで明暗を決める。
  // 画面x = OX + X - Y / 画面y = OY + (X+Y)/2 - Z。上面＝明、左面(+Y)＝中、右面(+X)＝暗。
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
  const memo = {};
  function C(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 222];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  let OX = 40, OY = 50, edge = 7, K = 1;
  let prims = [], over = [], curM = null, curT = null;

  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function dp(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const S = {
    // pivotを中心に回転Mをかけ、Tだけ平行移動する。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 平らな凸多角形（3次元の頂点列）を e の向きに厚みを付けた角柱
    prism(pts, e, mat, pat) {
      const all = pts.concat(pts.map(p => [p[0] + e[0], p[1] + e[1], p[2] + e[2]]));
      const b = bounds(all), pl = [];
      const mid = [0, 0, 0];
      for (const p of all) for (let i = 0; i < 3; i++) mid[i] += p[i] / all.length;
      const plane = (n, p) => {
        const l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-6) return;
        let u = [n[0] / l, n[1] / l, n[2] / l];
        if (dp(u, sub(p, mid)) < 0) u = [-u[0], -u[1], -u[2]];
        pl.push(u[0], u[1], u[2], dp(u, p));
      };
      const n = cross(sub(pts[1], pts[0]), sub(pts[2], pts[0]));
      plane(n, pts[0]);
      plane(n, [pts[0][0] + e[0], pts[0][1] + e[1], pts[0][2] + e[2]]);
      for (let i = 0; i < pts.length; i++) plane(cross(sub(pts[(i + 1) % pts.length], pts[i]), e), pts[i]);
      add(0, { pl, c: b[0], r: b[1], mat, pat });
    },
    // 縦の円柱・円すい台
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 回転体。prof = [[z, r], ...] を下から順に
    lathe(cx, cy, prof, mat, pat) {
      for (let i = 0; i < prof.length - 1; i++) S.cyl(cx, cy, prof[i][0], prof[i + 1][0], prof[i][1], prof[i + 1][1], mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    // 2点を結ぶ太さ可変の丸棒
    rod(a, b, r0, r1, mat, pat) {
      const d = sub(b, a), L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w);
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = cross(w, u), sm = curM, st = curT;
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t = a;
      if (sm) {
        const o = [];
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(sm[r * 3] * M[c] + sm[r * 3 + 1] * M[3 + c] + sm[r * 3 + 2] * M[6 + c]);
        M = o; t = world(a);
      }
      curM = M; curT = t;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = sm; curT = st;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    // 点列をつなぐ管
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, Array.isArray(mat[0]) ? mat[i % mat.length] : mat, pat);
    },
    // 以下は立体の上に置く1ドット単位の効果。z判定をする場合は test に true
    dot(x, y, z, c, test) {
      const p = world([x, y, z]);
      over.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) / 2 - p[2])), C(c), test ? p[0] + p[1] + p[2] : 1e9]);
    },
    // 画面座標で置くドット
    at(x, y, c) { over.push([Math.round(x), Math.round(y), C(c), 1e9]); },
    ln(a, b, c, test) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.3));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, test);
    },
    pos(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) / 2 - p[2]))]; },
    spark(q, r, c) {
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? c : "#ffffff";
        S.at(q[0] + k, q[1], cc); S.at(q[0], q[1] + k, cc);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9, steep = false;
      if (Math.abs(A) > 1e-9) {
        steep = A < 0;
        const D = B * B - A * Cc;
        if (D < 0 && !steep) return false;
        const sq = Math.sqrt(Math.max(0, D));
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (Cc > 0) return false;
      const lo = sa > za ? sa : za;
      if (steep ? zb >= sb || zb <= sa : sb >= zb) {
        if (zb < (steep ? za : lo)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = steep ? sa : sb;
        if (s < (steep ? za : lo)) return false;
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
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = -0.26 * nx + 0.515 * ny + 0.817 * nz;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 輪郭：外周は濃色、立体の段差には同系の影色
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + edge;
          px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (col[i] && dep[i] > q[3] + 1) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  OX = 40; OY = 61;
  const clay = ramp("#c06832"), clayLo = ramp("#9a4a28"), dark = flat("#2a0e14"), rope = ramp("#d2a46a"), ropeLo = ramp("#8a5c3c"), shellC = ramp("#ecd6b4"), ink = flat("#8a3048"), leg = ramp("#d4323a"), suck = "#ffb2b8";
  function build(t, S) {
    const ph = t * TAU / N, out = 0.5 - 0.5 * Math.cos(ph);
    S.lathe(0, 0, [[0, 11], [5, 17], [13, 20], [21, 18], [27, 12], [30, 11]], clay, (x, y, z) => (Math.abs(z - 8 - Math.sin(Math.atan2(y, x) * 8)) < 0.8 ? clayLo : clay));
    S.cyl(0, 0, 30, 34, 12.5, 13.5, clay, (x, y, z, nx, ny, nz) => (nz > 0.5 && x * x + y * y < 90 ? dark : clay));
    // 太い綱
    for (let i = 0; i < 28; i++) {
      const a = i * TAU / 28;
      S.ell(Math.cos(a) * 14.6, Math.sin(a) * 14.6, 25, 2.5, 2.5, 2.3, i % 2 ? rope : ropeLo);
    }
    S.ell(15, 4, 24, 3.2, 3.2, 3, rope);
    S.rod([16, 4, 22], [21, 3, 14], 1.6, 1.3, rope);
    S.rod([15, 6, 22], [17, 10, 13], 1.5, 1.2, ropeLo);
    for (const [a, z, r, d] of [[1.75, 13, 4.2, 19], [0.25, 8, 3.4, 18], [0.7, 5, 2.4, 17]]) {
      const x = Math.cos(a) * d, y = Math.sin(a) * d;
      S.ell(x, y, z, r, r, r * 0.85, shellC, (lx, ly, lz) => (Math.abs(Math.sin((Math.atan2(lz - z + r, (lx - x) - (ly - y))) * 5)) < 0.3 ? ropeLo : shellC));
    }
    // 口からにょろりと出る足
    const pts = [[0, 0, 31]], len = 7 + 24 * out;
    let p = pts[0];
    for (let i = 1; i <= 10; i++) {
      const u = i / 10, ang = 0.05 + u * u * 3.5 * out + Math.sin(ph * 2 - u * 4) * 0.4 * u;
      const s = Math.sin(ang) * len / 10;
      p = [p[0] + s * 0.72, p[1] - s * 0.72, p[2] + Math.cos(ang) * len / 10 * 0.9];
      pts.push(p);
    }
    S.tube(pts, 3.8, 1.3, leg);
    for (let i = 1; i < 10; i += 2) S.dot(pts[i][0] + 2.2, pts[i][1] + 2.2, pts[i][2], suck, true);
    S.ell(0, 0, 33, 4.6, 4.6, 2.4, leg);
    for (let i = 0; i < 4; i++) {
      const u = (t / N * 2 + i * 0.25) % 1;
      const x = [11, 67, 16, 63][i] + Math.round(Math.sin(u * 7 + i) * 1.5), y = 36 - u * 29, r = i % 2 ? 2 : 1;
      for (let k = 0; k < 10; k++) S.at(x + Math.cos(k * 0.628) * r, y + Math.sin(k * 0.628) * r, "#62a4dc");
      S.at(x - (r > 1), y - (r > 1), "#ffffff");
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return octopus_pot_iso;
},
function(){
const swipe_to_delete_iso = (() => {
  // スワイプで削除　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影の小さな立体描画。画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで明暗を決める。
  // 画面x = OX + X - Y / 画面y = OY + (X+Y)/2 - Z。上面＝明、左面(+Y)＝中、右面(+X)＝暗。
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
  const memo = {};
  function C(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 222];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  let OX = 40, OY = 50, edge = 7, K = 1;
  let prims = [], over = [], curM = null, curT = null;

  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function dp(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const S = {
    // pivotを中心に回転Mをかけ、Tだけ平行移動する。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 平らな凸多角形（3次元の頂点列）を e の向きに厚みを付けた角柱
    prism(pts, e, mat, pat) {
      const all = pts.concat(pts.map(p => [p[0] + e[0], p[1] + e[1], p[2] + e[2]]));
      const b = bounds(all), pl = [];
      const mid = [0, 0, 0];
      for (const p of all) for (let i = 0; i < 3; i++) mid[i] += p[i] / all.length;
      const plane = (n, p) => {
        const l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-6) return;
        let u = [n[0] / l, n[1] / l, n[2] / l];
        if (dp(u, sub(p, mid)) < 0) u = [-u[0], -u[1], -u[2]];
        pl.push(u[0], u[1], u[2], dp(u, p));
      };
      const n = cross(sub(pts[1], pts[0]), sub(pts[2], pts[0]));
      plane(n, pts[0]);
      plane(n, [pts[0][0] + e[0], pts[0][1] + e[1], pts[0][2] + e[2]]);
      for (let i = 0; i < pts.length; i++) plane(cross(sub(pts[(i + 1) % pts.length], pts[i]), e), pts[i]);
      add(0, { pl, c: b[0], r: b[1], mat, pat });
    },
    // 縦の円柱・円すい台
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 回転体。prof = [[z, r], ...] を下から順に
    lathe(cx, cy, prof, mat, pat) {
      for (let i = 0; i < prof.length - 1; i++) S.cyl(cx, cy, prof[i][0], prof[i + 1][0], prof[i][1], prof[i + 1][1], mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    // 2点を結ぶ太さ可変の丸棒
    rod(a, b, r0, r1, mat, pat) {
      const d = sub(b, a), L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w);
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = cross(w, u), sm = curM, st = curT;
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t = a;
      if (sm) {
        const o = [];
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(sm[r * 3] * M[c] + sm[r * 3 + 1] * M[3 + c] + sm[r * 3 + 2] * M[6 + c]);
        M = o; t = world(a);
      }
      curM = M; curT = t;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = sm; curT = st;
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat, pat);
      S.ell(b[0], b[1], b[2], r1, r1, r1, mat, pat);
    },
    // 点列をつなぐ管
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, Array.isArray(mat[0]) ? mat[i % mat.length] : mat, pat);
    },
    // 以下は立体の上に置く1ドット単位の効果。z判定をする場合は test に true
    dot(x, y, z, c, test) {
      const p = world([x, y, z]);
      over.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) / 2 - p[2])), C(c), test ? p[0] + p[1] + p[2] : 1e9]);
    },
    // 画面座標で置くドット
    at(x, y, c) { over.push([Math.round(x), Math.round(y), C(c), 1e9]); },
    ln(a, b, c, test) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.3));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, test);
    },
    pos(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) / 2 - p[2]))]; },
    spark(q, r, c) {
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? c : "#ffffff";
        S.at(q[0] + k, q[1], cc); S.at(q[0], q[1] + k, cc);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9, steep = false;
      if (Math.abs(A) > 1e-9) {
        steep = A < 0;
        const D = B * B - A * Cc;
        if (D < 0 && !steep) return false;
        const sq = Math.sqrt(Math.max(0, D));
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (Cc > 0) return false;
      const lo = sa > za ? sa : za;
      if (steep ? zb >= sb || zb <= sa : sb >= zb) {
        if (zb < (steep ? za : lo)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = steep ? sa : sb;
        if (s < (steep ? za : lo)) return false;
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
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = -0.26 * nx + 0.515 * ny + 0.817 * nz;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 輪郭：外周は濃色、立体の段差には同系の影色
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + edge;
          px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (col[i] && dep[i] > q[3] + 1) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  OX = 40; OY = 41; edge = 2; K = 0.89;
  const frameC = ramp("#aab4d0"), head = ramp("#5d6cae"), white = ramp("#eceef8", 0.45), red = ramp("#d4323a"), ink = ramp("#7d8098"), pale = ramp("#c4c9da"), skin = ramp("#eea882"), cuff = ramp("#3465c4"), trash = ramp("#f4f4fc", 0.4);
  const AV = [ramp("#3465c4"), ramp("#e87d1e"), ramp("#3a8f45")];
  const ease = u => (u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u));
  function build(t, S) {
    const u = t / N;
    let slide = ease((u - 0.12) / 0.26), gap = 1 - ease((u - 0.52) / 0.14);
    if (u > 0.78) { gap = ease((u - 0.78) / 0.08); slide = 1 - ease((u - 0.86) / 0.11); }
    S.box(0, 0, 0, 20, 18, 3, frameC);
    S.box(0, -14, 3.6, 19, 3.2, 0.8, head);
    for (const [x, c] of [[-16, "#ff8a6a"], [-13, "#ffcb3d"], [-10, "#a6e070"]]) S.ln([x, -14, 5], [x + 0.6, -14, 5], c);
    S.ln([-3, -14, 5], [10, -14, 5], "#c4ccf4");
    const row = (y, hy, dx, av) => {
      if (hy < 1.2) return;
      const cut = (lx, m) => (lx < -20 ? null : m);
      S.box(dx, y, 4.4, 19, hy, 1.4, white, lx => cut(lx, white));
      if (hy < 4) return;
      if (dx - 13 > -18) S.cyl(dx - 13, y, 5.8, 7, 3, 3, av);
      S.box(dx - 1, y - 1.7, 6.1, 7, 0.9, 0.4, ink, lx => cut(lx, ink));
      S.box(dx + 2, y + 1.7, 6.1, 10, 0.9, 0.4, pale, lx => cut(lx, pale));
      S.box(dx + 15.5, y - 1.7, 6.1, 1.8, 0.9, 0.4, av, lx => cut(lx, av));
    };
    const off = -slide * 41, h = 4.6 * gap;
    if (h > 0.6) {
      S.box(0, -5.8 + h - 4.6, 3.6, 19, h, 0.7, red);
      if (h >= 4 && slide > 0.3) {
        const y = -5.8, lid = slide > 0.9 && u < 0.52 ? 1.6 : 0;
        S.cyl(12, y, 4.3, 10.5, 2.8, 3.6, trash, (x, ly, z, nx, ny, nz) => (nz < 0.5 && Math.abs(Math.sin(Math.atan2(ly - y, x - 12) * 5)) < 0.3 ? red : trash));
        S.cyl(12, y, 11.2 + lid, 12.6 + lid, 4.3, 4.3, trash);
        S.box(12, y, 13.4 + lid, 1.4, 1.4, 0.8, trash);
      }
    }
    row(-6.4 - 4.6 * 0 - (1 - gap) * 0, 0, 0, AV[0]);
    row(-6, 0, 0, AV[0]);
    if (slide < 1 || h > 0.6) row(-5.8 + h - 4.6, h, off, AV[1]);
    row(4 - 9.6 * (1 - gap), 4.6, 0, AV[2]);
    row(13.4 - 9.6 * (1 - gap), 4.4, 0, AV[0]);
    // 指
    if (u > 0.04 && u < 0.46) {
      const x = 8 - slide * 24;
      S.rod([x, -5.8, 8], [x + 5, 1, 14], 2.2, 2.6, skin);
      S.ell(x + 6.5, 3, 15, 4.6, 4.6, 3.6, skin);
      S.rod([x + 8, 5, 16], [x + 10, 9, 17], 3.6, 3.6, cuff);
      if (u > 0.14 && u < 0.36) for (let k = 0; k < 3; k++) S.ln([x + 7 + k, -10 + k * 3, 9], [x + 13 + k, -10 + k * 3, 9], "#ffffff");
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return swipe_to_delete_iso;
}
]);
