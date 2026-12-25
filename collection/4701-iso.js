window.pixelBatch("4701-iso",[
function(){
const tarantula_iso = (() => {
  // タランチュラ　12fps・48コマ（アイソメトリック立体）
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
  K = 0.79;
  const fur = ramp("#66331f"), furHi = ramp("#a5663a"), band = ramp("#ec7a16"), eye = flat("#0e0810"), fang = ramp("#3a2030");
  function build(t, S) {
    const ph = t * TAU / N;
    const br = Math.sin(ph * 2) * 0.6;
    const hair = (x, y, z) => mod(Math.floor(x * 0.9) * 7 + Math.floor(y * 0.9) * 13 + Math.floor(z * 1.1) * 5, 9) === 0 ? furHi : fur;
    // 腹（背に橙の筋）と頭胸部
    S.ell(0, -10, 15 + br, 10, 11.5, 9 + br, fur, (x, y, z) => (Math.abs(x) < 1.6 && z > 18 ? band : hair(x, y, z)));
    S.ell(0, 4, 12, 8, 8.5, 6, fur, hair);
    for (let i = 0; i < 16; i++) {
      const a = i * TAU / 16;
      S.dot(Math.cos(a) * 9.6, -10 + Math.sin(a) * 11, 18 + Math.sin(ph * 4 + i) * 0.7 + Math.sin(i * 2.4) * 2, "#d08a48");
    }
    // 脚：前の一対は持ち上げて震わせる
    const hipY = [8, 4, 0, -4], kneeY = [17, 9, -5, -14], footY = [21, 10, -7, -18];
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const w = Math.sin(ph * 2 + i * 2.4 + (s > 0 ? Math.PI : 0));
        const up = i === 0 ? Math.max(0, Math.sin(ph) * s) : 0;
        const shiver = up > 0.3 ? Math.sin(t * Math.PI / 1.5) * 0.8 : 0;
        const hip = [s * 5, hipY[i], 12];
        const knee = [s * lerp(14, 11, up) + shiver, kneeY[i] + w, 21 + Math.max(0, w) * 2 + up * 7];
        const foot = [s * lerp(i === 1 || i === 2 ? 22 : 18, 10, up) + shiver, footY[i] + w * 2 + up * 2, 1.5 + Math.max(0, w) * 2.5 + up * 22];
        S.rod(hip, knee, 2.4, 2, fur);
        S.ell(knee[0], knee[1], knee[2], 2.7, 2.7, 2.7, band);
        S.rod(knee, foot, 2, 1.1, fur, (x, y, z) => (z < 4.5 ? band : fur));
        S.ell(foot[0], foot[1], foot[2], 1.4, 1.4, 1.4, furHi);
      }
      // 触肢と牙
      S.rod([s * 3.5, 9, 11], [s * 5, 15, 9 + Math.sin(ph * 3 + s) * 1.2], 2.2, 1.7, fur);
      S.rod([s * 2.2, 11, 10], [s * 2, 14, 5], 1.7, 0.8, fang);
      S.ell(s * 2.6, 11.6, 15, 1.6, 1.4, 1.6, eye);
      S.dot(s * 2.6 - 0.4, 12.4, 16.4, "#ffffff");
      S.dot(s * 5.4, 10, 15.4, "#ffa63a");
    }
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return tarantula_iso;
},
function(){
const thunderbird_iso = (() => {
  // 雷鳥の巨霊サンダーバード　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // X軸は右手前、Y軸は左手前、Z軸は上。
  const size = 84, N = 48, TAU = Math.PI * 2;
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

  const OX = 42, OY = 57;
  K = 0.86;
  const navy = ramp("#28449c"), navyD = ramp("#1c2c72"), sky = ramp("#3a66c4"), gold = ramp("#f8bc1c"), teal = ramp("#2fc8c0"), red = ramp("#d0342c"), cloud = ramp("#6f6894"), cloudD = ramp("#514a74"), white = flat("#ffffff"), dk = flat("#180c24");
  function build(t, S) {
    const ph = t * TAU / N;
    const flap = Math.sin(ph * 2), bob = -flap * 1.6;
    // 雷雲
    for (const [x, y, r, k] of [[-18, 9, 6.5, 0], [-11, 14, 5, 1], [15, -12, 6.5, 2], [20, -5, 4.5, 3]]) {
      const q = r + Math.sin(ph * 2 + k * 1.7) * 0.9;
      const m = k % 2 ? cloudD : cloud;
      S.ell(x, y, 3.5, q * 1.15, q * 1.15, q * 0.55, m);
      S.ball(x - q * 0.55, y + q * 0.55, 4.5, q * 0.55, m);
      S.ball(x + 0.5, y - 0.5, 6, q * 0.72, cloud);
      S.ball(x + q * 0.6, y - q * 0.6, 4.5, q * 0.5, m);
    }
    // 翼
    for (const s of [-1, 1]) {
      const a = flap * 0.42;
      S.xf(Ry(-s * a), [s * 5, 0, 28], [0, 0, bob]);
      const pat = (x, y, z, nx, ny, nz) => {
        const u = Math.abs(x), v = y + Math.abs(mod(u, 6) - 3) * 0.9;
        if (v > 2.5) return sky;
        if (v > -0.5) return mod(u, 12) < 6 ? gold : teal;
        if (v > -3) return navyD;
        if (v > -5) return gold;
        return navy;
      };
      S.zpr(27, 29.6, [[s * 4, -7], [s * 17, -10], [s * 18, 6], [s * 4, 6]], navy, pat);
      S.zpr(27.2, 29.2, [[s * 17, -10], [s * 29, -8], [s * 30, -3], [s * 18, 6]], navy, pat);
      for (let i = 0; i < 4; i++) {
        const x = s * (8 + i * 6);
        S.zpr(27.4, 28.8, [[x - s * 3, -7], [x + s * 3, -9], [x + s * 4, -15 + i * 0.8]], i % 2 ? navyD : sky);
      }
      S.xf(null);
    }
    // 尾羽
    for (const k of [-1, 0, 1]) {
      S.rod([k * 2, -5, 21 + bob], [k * 7, -16, 14 + bob], 2.6, 2.8, navy);
      S.ell(k * 7, -16, 14 + bob, 2.8, 2.8, 2.4, gold);
    }
    // 胴と胸の模様
    S.ell(0, 0, 25 + bob, 7.5, 7.5, 11, navy, (x, y, z) => {
      if (y < 3) return navy;
      const d = Math.abs(x) * 1.1 + Math.abs(z - (25 + bob));
      return d < 3 ? red : d < 6 ? gold : d < 8 ? teal : navy;
    });
    for (const s of [-1, 1]) {
      S.rod([s * 3, 2, 17 + bob], [s * 3.6, 4, 10 + bob], 1.8, 1.4, gold);
      for (const k of [-1.6, 0, 1.6]) S.rod([s * 3.6, 4, 10 + bob], [s * 3.6 + k, 7, 8 + bob], 0.9, 0.7, gold);
    }
    // 頭・くちばし・冠羽
    S.ell(0, 3, 39 + bob, 7, 7, 7.2, navy);
    S.rod([0, 8, 39 + bob], [0, 16, 37 + bob], 3.6, 1.2, gold);
    S.rod([0, 15, 37.4 + bob], [0, 16, 33.5 + bob], 1.4, 0.6, gold);
    S.rod([0, 0, 44 + bob], [0, -4, 53 + bob], 2.6, 0.6, gold);
    for (const s of [-1, 1]) {
      S.rod([s * 3, 0, 43 + bob], [s * 7, -5, 49 + bob], 2, 0.5, sky);
      S.ell(s * 4.6, 7, 40.5 + bob, 2.2, 2, 2, flat("#ffe060"));
      S.dot(s * 4.8, 9, 40.6 + bob, "#180c24", 1, 2);
      S.line([s * 1.6, 9.6, 43 + bob], [s * 7, 8, 44.6 + bob], "#ffe060");
    }
    // 稲妻
    const k = t % 12;
    if (k < 6) {
      const side = Math.floor(t / 12) % 2 ? 1 : -1;
      const s = k < 3 ? side : -side;
      const pts = s < 0 ? [[-24, 3, 25], [-22, 8, 17], [-26, 6, 15], [-19, 13, 7]] : [[22, -4, 24], [20, -8, 16], [25, -6, 14], [18, -12, 6]];
      for (let i = 0; i < 3; i++) {
        const a = pts[i], b = pts[i + 1];
        S.line(a, b, "#ffe060");
        S.line([a[0] + 0.6, a[1] - 0.6, a[2]], [b[0] + 0.6, b[1] - 0.6, b[2]], k % 3 === 0 ? "#ffffff" : "#fff6b0");
      }
      S.spark(0, -4, 54 + bob, 2, "#ffe060");
    }
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return thunderbird_iso;
},
function(){
const thai_dancer_iso = (() => {
  // タイ古典舞踊家　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 65;
  K = 0.98;
  const gold = ramp("#f4b41e"), goldHi = ramp("#ffd954"), grn = ramp("#168654"), grnD = ramp("#0e6040"), skin = ramp("#eaa878", 0.42), red = ramp("#d0342c"), hair = ramp("#2a1418");
  function build(t, S) {
    const ph = t * TAU / N;
    const sw = Math.sin(ph) * 1.4, w = Math.sin(ph * 2);
    for (const s of [-1, 1]) S.ell(s * 5, 6, 1.8, 3, 4.6, 1.8, skin);
    // 腰布（裾の金の帯と前垂れ）
    S.cyl(0, 0, 2, 20, 11, 6, grn, (x, y, z) => {
      if (z < 5) return mod(Math.atan2(y, x) * 8, 2) < 1 ? goldHi : gold;
      if (Math.abs(x) < 2.2 && y > 0) return mod(z, 4) < 1.2 ? goldHi : gold;
      return mod(Math.atan2(y, x) * 5 + z * 0.35, 2.2) < 0.3 && mod(z, 5) < 2 ? gold : grn;
    });
    S.cyl(0, 0, 19, 22.5, 7, 7, gold, (x, y, z) => (y > 5.5 && Math.abs(x) < 2 ? red : gold));
    // 胴と斜め帯
    S.cyl(sw * 0.4, 0, 22, 31, 5.6, 6.4, grn, (x, y, z) => (Math.abs((x - sw * 0.4) - (z - 26.5) * 1.1) < 1.8 ? gold : grn));
    S.ell(sw * 0.6, 0, 31, 8.6, 6.6, 2.8, gold, (x, y, z) => (mod(Math.atan2(y, x - sw * 0.6) * 6, 2) < 0.6 ? red : gold));
    // 腕と反らせた指
    for (const s of [-1, 1]) {
      const m = w * s;
      const sh = [s * 7 + sw * 0.6, 0, 30], el = [s * 14, 1, 23 + m * 2], hd = [s * 18, 4, 30 + m * 6];
      S.rod(sh, el, 2.4, 2, skin);
      S.rod(el, hd, 2, 1.5, skin);
      S.ell(el[0], el[1], el[2], 2.4, 2.4, 2.4, gold);
      S.ell(lerp(el[0], hd[0], 0.78), lerp(el[1], hd[1], 0.78), lerp(el[2], hd[2], 0.78), 2.2, 2.2, 1.8, gold);
      S.ell(sh[0] + s * 1.5, 0, 32, 3.4, 3, 2, goldHi);
      S.ell(hd[0], hd[1], hd[2], 2.4, 2.4, 2.4, skin);
      for (let i = 0; i < 3; i++) {
        const mid = [hd[0] + s * (2.2 + i * 0.3), hd[1] + (i - 1) * 1.6, hd[2] + 2.6 - i * 1.4];
        S.rod(hd, mid, 1, 0.9, skin);
        S.rod(mid, [mid[0] + s * (2.4 - m), mid[1], mid[2] + 3 + m * 1.2], 0.9, 0.7, skin);
        S.dot(mid[0] + s * (2.4 - m), mid[1], mid[2] + 3.6 + m * 1.2, "#ffd954");
      }
    }
    // 首・顔
    S.cyl(sw, 0, 32, 35, 2.2, 2.2, skin);
    S.ell(sw, 0.5, 39, 6.2, 6, 6.6, skin);
    for (const s of [-1, 1]) {
      S.dot(sw + s * 2.6 - 0.5, 6.6, 39.6, "#2a1418", 2, 1);
      S.dot(sw + s * 2.6, 6.6, 41.6, "#6a3018", 2, 1);
      S.dot(sw + s * 4, 5.6, 37, "#f07868");
      S.ell(sw + s * 6.6, -0.5, 39, 2, 2, 4, gold);
      S.ell(sw + s * 6.8, 0, 34.5 + Math.sin(ph * 3) * 0.6, 1.3, 1.3, 1.8, goldHi);
    }
    S.dot(sw, 6.8, 36.6, "#c8283c", 2, 1);
    // 尖塔冠
    S.ell(sw, -2.5, 41, 6.4, 5, 6, hair);
    S.cyl(sw, 0, 43.5, 46.5, 7, 6.4, gold, (x, y, z) => (mod(Math.atan2(y, x - sw) * 5, 2) < 0.5 ? red : gold));
    S.cyl(sw, 0, 46.5, 49.5, 5.2, 4, goldHi);
    S.cyl(sw, 0, 49.5, 52, 3.8, 2.8, gold);
    S.cyl(sw, 0, 52, 59, 2.2, 0.6, goldHi);
    const sp = [[sw, 0, 60], [-20, 4, 34], [19, 2, 26], [4, 10, 6]][Math.floor(t / 12)];
    S.spark(sp[0], sp[1], sp[2], [0, 1, 2, 3, 3, 2, 1, 0, 0, 0, 0, 0][t % 12]);
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return thai_dancer_iso;
},
function(){
const turban_jewel_iso = (() => {
  // 宝石飾りのターバン　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 53;
  K = 1;
  const pur = ramp("#4e208c"), purD = ramp("#361464"), purL = ramp("#6a32b2"), gold = ramp("#f4b41e"), gem = ramp("#d41838"), white = ramp("#eeeefc", 0.35), lav = ramp("#c4c4e8", 0.4);
  function build(t, S) {
    const ph = t * TAU / N;
    const sway = Math.sin(ph) * 4;
    const fold = (slope, off) => (x, y, z) => {
      const v = mod(z + slope * Math.atan2(y, x) * 8 + off, 6);
      return v < 1.2 ? purD : v < 3 ? purL : pur;
    };
    // 白い羽（宝石の後ろから立ち上がる）
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      const x = sway * u * u + u * u * 9, y = 12 - u * 6, z = 25 + u * 27 + Math.sin(u * Math.PI) * 2;
      const r = 1.4 + Math.sin(u * Math.PI * 0.86) * 4.6;
      S.ell(x, y, z, r, 1.6, 2.8, i % 2 ? white : lav);
      S.dot(x, y + 2.2, z, "#c88610");
    }
    // 布の本体
    S.ell(0, -1, 17, 20, 18, 14, pur, fold(1, 0));
    S.ell(-8, -1, 24, 14, 13, 9, pur, (x, y, z) => fold(-1.4, 2)(x + 8, y, z));
    S.ell(8, -1, 23, 14, 13, 9, pur, (x, y, z) => fold(1.4, 4)(x - 8, y, z));
    // ねじった縁
    const ring = [];
    for (let i = 0; i <= 24; i++) { const a = i * TAU / 24; ring.push([Math.cos(a) * 19.5, -1 + Math.sin(a) * 17.5, 9]); }
    S.chain(ring, 4.6, 4.6, [purL, purL, purD, pur], null, 3.6);
    // 前面の宝石
    S.ypr(17, 20, [[0, 33], [7, 27], [8, 19], [0, 11], [-8, 19], [-7, 27]], gold);
    S.ell(0, 20, 22, 5, 2.6, 7.2, gem, (x, y, z) => (z > 24 && x < 0 ? ramp("#ff6a78") : gem));
    S.dot(-2.5, 23, 25, "#ffffff", 2, 1); S.dot(-3, 23, 24, "#ffffff");
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6; S.dot(Math.cos(a) * 6.6, 20.4, 22 + Math.sin(a) * 9.4, "#fffaf0"); }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) S.dot(s * (9 + i * 2.8), 17.5 - i * 1.8, 17 - i * 1.3, i % 2 ? "#fff4ac" : "#f4b41e", 2, 2);
    const gl = [0, 1, 2, 3, 4, 3, 2, 1, 0, 0, 0, 0][t % 12];
    const sp = [[-3, 23, 26], [10, 17, 17], [3, 23, 18], [-10, 17, 16]][Math.floor(t / 12)];
    S.spark(sp[0], sp[1], sp[2], gl, "#ffd954");
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return turban_jewel_iso;
},
function(){
const volvox_iso = (() => {
  // ボルボックス　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 68;
  K = 1;
  const shell = [ramp("#62c094", 0.3), ramp("#8cdcae", 0.3), ramp("#b4f0c8", 0.3)], kid = ramp("#1c9040"), kidL = ramp("#48bc50");
  function build(t, S) {
    const ph = t * TAU / N;
    const R = 22, cz = 28 + Math.sin(ph) * 1.5;
    const V = [1 / Math.sqrt(3), 1 / Math.sqrt(3), 1 / Math.sqrt(3)];
    const rot = p => {
      const c = Math.cos(ph), s = Math.sin(ph), k = 0.45;
      const x = p[0] * c - p[1] * s, y = p[0] * s + p[1] * c, z = p[2];
      return [x, y * Math.cos(k) - z * Math.sin(k), y * Math.sin(k) + z * Math.cos(k)];
    };
    // 透きとおる外側の球（中身より後ろに描く）
    S.back(1);
    S.ell(0, 0, cz, R, R, R * 1.18, shell[2], (x, y, z) => {
      const u = (x - y) / (R * 1.42), v = ((x + y) / 2 - (z - cz)) / (R * 1.22);
      const d = Math.hypot(u, v);
      return d > 0.9 ? shell[0] : d > 0.72 ? shell[1] : shell[2];
    });
    S.back(0);
    // 子どもの球
    for (const [x, y, z, r] of [[9, -5, 6, 6.5], [-9, 3, -5, 6], [2, 9, 3, 5.5], [-3, -10, 4, 5], [1, 1, -12, 4.5], [-2, 3, 12, 4.5]]) {
      const p = rot([x, y, z]);
      S.ball(p[0], p[1], cz + p[2], r, kid, (lx, ly, lz) => (mod(Math.floor((lx - p[0]) / 2) + Math.floor((ly - p[1]) / 2) * 3 + Math.floor((lz - cz - p[2]) / 2) * 5, 6) === 0 ? kidL : kid));
    }
    // 表面の細胞の粒
    for (let i = 0; i < 90; i++) {
      const zz = 1 - 2 * (i + 0.5) / 90, r = Math.sqrt(1 - zz * zz), a = i * 2.39996;
      const p = rot([Math.cos(a) * r, Math.sin(a) * r, zz]);
      const f = p[0] * V[0] + p[1] * V[1] + p[2] * V[2];
      if (f > 0.25) S.dot(p[0] * R, p[1] * R, cz + p[2] * R * 1.18, i % 3 ? "#1c9040" : "#106830", 2, 2);
      else if (f < -0.3) S.dot(p[0] * R * 0.93, p[1] * R * 0.93, cz + p[2] * R * 1.08, "#62c094");
    }
    const c = S.proj(0, 0, cz);
    for (let i = -5; i <= 5; i++) {
      const a = -2.3 + i * 0.08;
      S.px(c[0] + Math.cos(a) * 25, c[1] + Math.sin(a) * 22, "#ffffff");
      if (Math.abs(i) < 3) S.px(c[0] + Math.cos(a) * 23, c[1] + Math.sin(a) * 20, "#ffffff");
    }
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return volvox_iso;
},
function(){
const breath_trainer_iso = (() => {
  // 呼吸訓練ボール器　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 59;
  K = 0.857;
  const white = ramp("#dfe6f4", 0.45), blue = ramp("#48a0e8"), blueD = ramp("#2864bc"), glass = [ramp("#c8e8f8", 0.3), ramp("#a8d4ee", 0.3)];
  const balls = [ramp("#f04048"), ramp("#fcbc18"), ramp("#2cc064")];
  function build(t, S) {
    S.box(0, 0, 5, 23, 10, 5, white, (x, y, z) => (y > 9 && z > 2.5 && z < 7 && Math.abs(x) < 19 ? blueD : white));
    [-15, 0, 15].forEach((x, i) => {
      const u = mod(t - i * 6 + 36, 48);
      const h = u < 12 ? Math.sin(u / 12 * Math.PI / 2) : u < 26 ? 1 : u < 38 ? 1 - Math.pow((u - 26) / 12, 2) : 0;
      const bz = 16 + h * 19 + (h === 1 ? Math.round(Math.sin(t * 1.3 + i)) * 0.6 : 0);
      S.cyl(x, 0, 10, 12, 7.2, 7.2, white);
      S.back(1);
      S.cyl(x, 0, 11, 45, 6.6, 6.6, glass[0], (lx, ly) => (lx - x > 3.5 ? glass[1] : glass[0]));
      S.back(0);
      S.ball(x, 0, bz, 5, balls[i]);
      S.dot(x - 1, 2, bz + 3.5, "#ffffff", 2, 1);
      S.cyl(x, 0, 45, 48.5, 7.2, 7.2, white);
      S.line([x - 3.5, 5.6, 17], [x - 3.5, 5.6, 26], "#ffffff");
      for (let z = 18; z <= 40; z += 7) S.line([x + 4.8, 4.5, z], [x + 6, 2.8, z], "#4884b4");
    });
    // 吸い口の管
    const path = [[22, 4, 5], [29, 6, 6], [32, 7, 14], [28, 8, 23], [29, 7, 31]];
    S.chain(path, 2.4, 2.4, [blue, blue, blueD], null, 2);
    S.rod([29, 7, 31], [29, 7, 35], 3.4, 3.4, white);
    S.rod([29, 7, 35], [33, 10, 39], 3, 2.4, blue);
    // 息の粒
    const b = t % 16;
    if (b < 10) {
      S.dot(34 + b * 0.5, 11 + b * 0.3, 41 + b * 0.8, "#48a0e8", 2, 2);
      S.dot(36 + b * 0.3, 8 + b * 0.2, 39 + b, "#98dcff", 2, 1);
    }
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return breath_trainer_iso;
},
function(){
const blowing_kiss_iso = (() => {
  // 投げキッス　12fps・48コマ（アイソメトリック立体）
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

  const OX = 36, OY = 68;
  K = 0.633;
  const lip = ramp("#e01c48"), lipU = ramp("#c4143e"), skin = ramp("#f4b08c", 0.42), nail = ramp("#a80c38");
  function build(t, S) {
    const m = t % 16, p = m < 8 ? Math.sin(m / 8 * Math.PI) : 0;
    const w = 1 - p * 0.24, th = 1 + p * 0.2, d = p * 3;
    const line = (x, y, z) => (Math.abs(z - 27) < 0.9 && y > 0 ? flat("#4c0020") : null);
    for (const s of [-1, 1]) S.ell(s * 7 * w, d, 30.5 * 1, 10 * w, 6 + d * 0.4, 5.6 * th, lipU, (x, y, z) => line(x, y, z) || lipU);
    S.ell(0, d + 0.5, 23 - p, 15 * w, 7 + d * 0.4, 6.8 * th, lip, (x, y, z) => line(x, y, z) || lip);
    if (p > 0.55) S.ell(0, d + 7.4, 27, 3, 1.6, 2.6, flat("#4c0020"));
    S.dot(-5 * w, 7.6 + d, 25, "#ffb8c0", 4, 1); S.dot(1, 7.6 + d, 24, "#ffffff", 2, 1);
    S.dot(-9 * w, 6 + d, 33.5, "#ffb8c0", 3, 1);
    // 添えた指先
    const tap = p * 2.2;
    S.ell(-17, 15, 3, 8, 7, 5, skin);
    S.rod([-19, 16, 2], [-24, 20, 0], 5, 4.6, skin);
    for (const [a, b] of [[[-15, 14, 6], [-9, 9 + tap * 0.3, 21 + tap]], [[-10, 17, 4], [-1, 10 + tap * 0.3, 18 + tap]]]) {
      S.rod(a, b, 3.6, 2.8, skin);
      S.ell(b[0], b[1], b[2], 2.8, 2.8, 2.8, skin);
      S.ell(b[0] + 0.8, b[1] + 0.6, b[2] + 1.8, 2.2, 2, 2.4, nail);
      S.dot(b[0] + 0.5, b[1] + 2, b[2] + 3.6, "#ffd0d8");
    }
    S.rod([-19, 12, 6], [-22, 6, 14], 3, 2.4, skin);
    // 飛び出すハート（左下の面を正面にした厚みのある板）
    for (let i = 0; i < 3; i++) {
      const u = mod(t + i * 16 + 8, 48) / 48;
      const r = 2.6 + Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.6) * 3.2;
      const q = S.proj(8, -6, 34);
      q[0] += Math.round(u * 20 + Math.sin(u * TAU * 1.5) * 3);
      q[1] -= Math.round(u * 30);
      const inside = (dx, dy) => { const x = dx / r, y = -(dy - dx * 0.5) / r + 0.12; const k = x * x + y * y - 0.78; return k * k * k - x * x * y * y * y <= 0; };
      const R = Math.ceil(r * 1.8);
      const layer = (ox, oy, color) => { for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) if (inside(dx, dy)) S.px(q[0] + dx + ox, q[1] + dy + oy, color(dx, dy)); };
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { layer(ox, oy, () => "#251728"); layer(ox + 2, oy - 1, () => "#251728"); }
      layer(2, -1, () => "#a81858");
      layer(1, -1, () => "#c82468");
      layer(0, 0, (dx, dy) => (dx + dy > r * 0.6 ? "#e83478" : "#ff6c9c"));
      S.px(q[0] - Math.round(r * 0.5), q[1] - Math.round(r * 0.55), "#ffffff");
      S.px(q[0] - Math.round(r * 0.5) + 1, q[1] - Math.round(r * 0.55), "#ffb0c8");
    }
    if (p > 0.6) { S.spark(-20, 0, 42, 2, "#ff6c9c"); S.spark(18, 8, 14, 2, "#ff6c9c"); }
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return blowing_kiss_iso;
},
function(){
const scratch_lottery_iso = (() => {
  // スクラッチくじ　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 46;
  K = 0.751;
  const card = ramp("#24b4b8"), edge = ramp("#148898"), head = ramp("#f04c78"), paper = ramp("#fff0c4", 0.3), silver = ramp("#c4ccdc"), silverD = ramp("#9ca4b8"), gold = ramp("#f4b41e"), goldHi = ramp("#ffd954"), goldD = ramp("#c88610");
  function starPts(cx, cy, r, a) {
    const p = [];
    for (let i = 0; i < 10; i++) { const t = a + i * Math.PI / 5, q = i % 2 ? r * 0.46 : r; p.push([cx + Math.cos(t) * q, cy + Math.sin(t) * q]); }
    return p;
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside;
    return inside;
  }
  function build(t, S) {
    const u = mod(t + 30, 48);
    const prog = u < 28 ? u / 28 : u < 44 ? 1 : 0;
    const cut = -11 + prog * 36;
    const st = starPts(0, 6, 11, -Math.PI * 0.75);
    S.box(0, 0, 3, 18, 26, 3, edge, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > 3 ? card : edge;
      if (y < -16 && Math.abs(x) < 14) return mod(x + 20, 7) < 2 && Math.abs(y + 20) < 1.5 ? paper : head;
      if (y > -12 && y < 23 && Math.abs(x) < 14) {
        if (y > cut + Math.abs(mod(x, 5) - 2.5) * 1.3 - 2 && u < 44) {
          return mod(x + y, 11) < 2.2 ? ramp("#e8eef8") : mod(x * 3 - y * 2, 13) < 1.4 ? silverD : silver;
        }
        return inPoly(x, y, st) ? (x + y < 6 ? goldHi : gold) : paper;
      }
      return card;
    });
    const moving = u < 28;
    const cx = moving ? Math.sin(u * 1.15) * 10 : 12, cy = moving ? Math.min(19, cut) : u < 44 ? 20 : lerp(20, -11, (u - 44) / 4);
    if (moving) for (let i = 0; i < 6; i++) S.dot(-12 + i * 5 + (t % 3), Math.min(24, cut + 4 + ((t * 2 + i * 5) % 6)), 6.5, i % 2 ? "#6c7488" : "#9ca4b8", 2, 1);
    S.cyl(cx, cy, 6.5, 11, 9, 9, gold, (x, y, z) => {
      if (z < 10.8) return mod(Math.atan2(y - cy, x - cx) * 7, 2) < 1 ? goldD : gold;
      const r = Math.hypot(x - cx, y - cy);
      return r > 7 ? goldHi : inPoly(x - cx, y - cy, starPts(0, 0, 5.5, -Math.PI * 0.75)) ? goldHi : goldD;
    });
    S.dot(cx - 6, cy - 3, 11.5, "#ffffff", 2, 1);
    if (prog === 1) {
      const cols = ["#ff4468", "#ffd954", "#48a0e8", "#2cc064", "#c470f0"];
      const k = u - 28;
      for (let i = 0; i < 22; i++) {
        const a = i * 2.4, r = 6 + k * 0.9 + (i % 4) * 2;
        const x = Math.cos(a) * r, y = 4 + Math.sin(a) * r, z = 10 + (i % 5) * 3 + k * (1.8 - k * 0.09);
        S.dot(x, y, Math.max(7, z), cols[i % 5], 2, i % 2 ? 2 : 1);
      }
      S.spark(k % 8 < 4 ? -10 : 8, k % 8 < 4 ? 4 : -6, 12, 1 + (k % 4), "#ffd954");
    }
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return scratch_lottery_iso;
},
function(){
const vacuum_sealer_iso = (() => {
  // 真空パック機　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 46;
  K = 0.694;
  const white = ramp("#dce4f4", 0.45), dk = ramp("#384058"), panel = ramp("#58627c"), bag = ramp("#c4e4f4", 0.3), bagHi = ramp("#e4f6ff", 0.25), leaf = ramp("#28983c"), leafL = ramp("#58c448"), stem = ramp("#88c040"), carrot = ramp("#ff8c1c"), tom = ramp("#f04048"), redOn = flat("#ff2c3c"), redOff = ramp("#8c2434"), blue = ramp("#48a0e8");
  function build(t, S) {
    const u = mod(t + 30, 48);
    const v = u < 6 ? 0 : u < 26 ? (u - 6) / 20 : u < 42 ? 1 : 1 - (u - 42) / 6;
    const jit = u >= 6 && u < 26 ? (t % 2) * 0.7 : 0;
    // 本体
    S.box(0, -15, 6, 24, 9, 6, white, (x, y, z, nx, ny, nz) => (ny > 0.5 && Math.abs(z - 8) < 0.8 ? dk : white));
    S.box(0, -16, 15, 24, 8, 3, white, (x, y, z, nx, ny, nz) => (nz > 0.5 && x > -20 && x < -2 && y > -21 && y < -13 ? panel : white));
    for (let i = 0; i < 5; i++) S.dot(-18 + i * 3.6, -17, 18.4, i / 5 < v ? "#58f088" : "#8894b0", 2, 2);
    const on = u >= 6 && u < 42 && (u >= 26 || t % 6 < 3);
    S.cyl(6, -15, 18, 20.5, 3, 3, on ? redOn : redOff);
    if (on) S.spark(6, -15, 21, 1 + (t % 2), "#ff8c80");
    S.cyl(16, -15, 18, 21, 4, 3.6, blue);
    // 袋
    const hw = lerp(21, 16.5, v), far = lerp(27, 24, v);
    S.zpr(0, 2, [[-18, -8], [18, -8], [hw + jit, 8], [hw - 1, far], [-hw + 1, far], [-hw - jit, 8]], bag, (x, y, z) => {
      if (y < -3) return ramp("#88b8d8");
      return mod(x - y * 0.5, 17) < 2 ? bagHi : bag;
    });
    const q = -v * 1.2;
    for (const [x, y, z, r] of [[-11, 3, 5, 4.6], [-7, -1, 5.5, 4], [-6, 5, 6, 4]]) S.ball(x - q, y, z, r, z > 5.2 ? leafL : leaf);
    S.rod([-9 - q, 7, 3.5], [-12 - q, 16, 3.5], 2.6, 2.2, stem);
    S.rod([1, 4, 4.5], [-2 + q, 20, 3.5], 4.2, 1.2, carrot, (x, y, z) => (mod(z, 5) < 0.9 ? ramp("#e06008") : carrot));
    S.rod([1, 4, 5], [2, -1, 6], 1.3, 0.8, leafL);
    for (const [x, y] of [[10, 6], [9, 16]]) {
      S.ball(x + q, y, 6, 5.4, tom);
      S.dot(x + q, y, 12, "#28983c", 3, 1);
      S.dot(x + q - 3, y + 1, 10, "#ffffff", 2, 1);
    }
    // 密着した袋のしわ
    S.line([-hw + 2, 9, 2.4], [-hw + 3, far - 3, 2.4], "#ffffff");
    if (v > 0.5) for (const [a, b] of [[[-17, -1], [-13, 3]], [[16, 0], [13, 4]], [[-16, 20], [-12, 17]], [[15, 22], [11, 19]], [[-2, 23], [0, 19]], [[4, 9], [6, 12]]]) {
      S.line([a[0], a[1], 2.5], [b[0], b[1], 2.5], "#ffffff");
      S.line([a[0] + 1, a[1], 2.5], [b[0] + 1, b[1], 2.5], "#6c9cc4");
    }
    if (jit) for (let i = 0; i < 3; i++) S.dot(-10 + i * 10, -8, 9 + (t % 4), "#48a0e8", 1, 2);
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return vacuum_sealer_iso;
},
function(){
const office_chair_iso = (() => {
  // キャスター付き事務椅子　12fps・48コマ（アイソメトリック立体）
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

  const OX = 41, OY = 62;
  K = 0.897;
  const mesh = ramp("#3a4050"), meshHi = ramp("#596278"), blk = ramp("#242834"), gray = ramp("#949cb0"), grayL = ramp("#c0c8d8");
  function build(t, S) {
    const ph = t * TAU / N, a = ph + 0.45, lf = Math.sin(ph) * 3;
    S.xf(Rz(a), [0, 0, 0]);
    for (let i = 0; i < 5; i++) {
      const q = i * TAU / 5, x = Math.cos(q) * 17, y = Math.sin(q) * 17;
      S.rod([0, 0, 8], [x, y, 6], 2.4, 1.8, gray);
      S.ell(x, y, 5.5, 2, 2, 2, gray);
      S.ell(x, y, 2.8, 3, 3, 3, blk);
    }
    S.cyl(0, 0, 7, 12, 3.6, 3.6, blk);
    S.cyl(0, 0, 11, 20 + lf, 2.2, 2.2, grayL);
    const z = 22 + lf;
    const oct = [[-9, -12], [9, -12], [13, -8], [13, 8], [9, 12], [-9, 12], [-13, 8], [-13, -8]];
    S.zpr(z - 3, z, oct, blk);
    S.zpr(z, z + 2.6, oct, gray, (x, y) => (Math.abs(x) < 9 && Math.abs(y) < 8 ? grayL : gray));
    // 背もたれ（網目）
    S.rod([0, -9, z - 1], [0, -15, z + 6], 2.4, 2.4, blk);
    S.ypr(-17, -13.5, [[-8, z + 6], [8, z + 6], [11, z + 10], [11, z + 24], [8, z + 28], [-8, z + 28], [-11, z + 24], [-11, z + 10]], blk, (x, y, zz) => {
      if (Math.abs(x) > 8.6 || zz > z + 25.6 || zz < z + 8.4) return blk;
      if (Math.abs(zz - z - 13) < 1.2) return meshHi;
      return mod(x + zz, 3.4) < 1.1 || mod(x - zz, 3.4) < 1.1 ? meshHi : mesh;
    });
    for (const s of [-1, 1]) {
      S.rod([s * 12, -3, z - 1], [s * 16, -2, z + 8], 1.5, 1.5, gray);
      S.box(s * 16, 0, z + 9.5, 2.6, 8, 1.8, blk);
    }
    S.xf(null);
    if (t % 12 < 6) for (const [x, y, zz] of [[-22, 6, 30], [20, -10, 36]]) {
      S.line([x, y, zz + lf], [x, y, zz + 6 + lf], "#48a0e8");
      S.line([x - 3, y + 2, zz + 2 + lf], [x - 3, y + 2, zz + 6 + lf], "#98dcff");
    }
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return office_chair_iso;
}
]);
