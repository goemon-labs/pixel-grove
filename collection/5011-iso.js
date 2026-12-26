window.pixelBatch("5011-iso",[
function(){
const heart_eyes_iso = (() => {
  // ハートになった両目　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, K = 0.919, OX = 42.8, OY = 62.1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), edge = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 18, 52], L = [255, 246, 222];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  function unit(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function basis(a, n) { // 列 = [横, 法線, 軸] の回転行列
    const d = a[0] * n[0] + a[1] * n[1] + a[2] * n[2];
    const m = unit([n[0] - a[0] * d, n[1] - a[1] * d, n[2] - a[2] * d]);
    const b = [m[1] * a[2] - m[2] * a[1], m[2] * a[0] - m[0] * a[2], m[0] * a[1] - m[1] * a[0]];
    return [b[0], m[0], a[0], b[1], m[1], a[1], b[2], m[2], a[2]];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], sparks = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = S.w(o.c);
    prims.push(o);
  }
  function solid(pl, pts, mat, pat) {
    let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); }
    add(0, { pl, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2, mat, pat });
  }
  function own(M, t, k, o) {
    const m = curM, v = curT;
    curM = M; curT = t; add(k, o); curM = m; curT = v;
  }
  const S = {
    // 以降の立体を pivot 中心に回転し、move だけ平行移動する（引数なしで解除）
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    w(p) { if (!curM) return p; const q = mv(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 凸多角形の角柱。axis = 押し出し方向。pts は z:[x,y] / y:[x,z] / x:[y,z]
    prism(axis, a0, a1, pts, mat, pat) {
      const ax = "xyz".indexOf(axis), u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2, n = pts.length;
      let area = 0;
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
      const P = area < 0 ? pts.slice().reverse() : pts, pl = [], corners = [];
      for (let i = 0; i < n; i++) {
        const p = P[i], q = P[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        const f = [0, 0, 0, 0];
        f[u] = (q[1] - p[1]) / l; f[v] = -(q[0] - p[0]) / l; f[3] = f[u] * p[0] + f[v] * p[1];
        pl.push(...f);
        for (const a of [a0, a1]) { const c = [0, 0, 0]; c[u] = p[0]; c[v] = p[1]; c[ax] = a; corners.push(c); }
      }
      const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0];
      hi[ax] = 1; lo[ax] = -1;
      pl.push(...hi, ...lo);
      solid(pl, corners, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(p0, p1, r0, r1, mat, pat) { // 2点を結ぶ円柱（pat の z は軸方向の距離）
      const a = S.w(p0), b = S.w(p1), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.01, u = unit(d);
      own(basis(u, Math.abs(u[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]), a, 1,
        { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat });
    },
    leaf(p0, p1, w, th, nrm, mat, pat) { // 2点を結ぶ平たい楕円体（nrm は面の向き）
      const a = S.w(p0), b = S.w(p1), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], h = Math.hypot(d[0], d[1], d[2]) / 2 || 0.5;
      own(basis(unit(d), curM ? mv(curM, nrm) : nrm), [a[0] + d[0] / 2, a[1] + d[1] / 2, a[2] + d[2] / 2], 2,
        { c: [0, 0, 0], e: [w, th, h], r: Math.max(w, th, h), mat, pat });
    },
    tube(pts, r, mat, pat) {
      for (let i = 0; i < pts.length; i++) {
        if (i) S.rod(pts[i - 1], pts[i], r, r, mat, pat);
        S.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat, pat);
      }
    },
    line(pts, c, bias) { const q = pts.map(S.w); for (let i = 1; i < q.length; i++) marks.push([q[i - 1], q[i], c, bias === undefined ? 1.5 : bias]); },
    dot(p, c, bias) { const q = S.w(p); marks.push([q, q, c, bias === undefined ? 1.5 : bias]); },
    spark(p, r, c1, c2) {
      const q = S.w(p);
      sparks.push([Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) / 2 - q[2])), r, c1, c2 === undefined ? c1 : c2]);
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(t) {
    prims = []; marks = []; sparks = []; curM = null; curT = null;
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
            const q = p.pat(hlx, hly, hlz, nx, ny, nz);
            if (q === false) continue; // false は切り抜き
            r = q || r;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          edge[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の立体の縁の濃い線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, R = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[L] || col[R] || col[U] || col[D] ? OUT : 0; continue; }
        const d = dep[i] + 6;
        px[i] = (oid[L] !== oid[i] && dep[L] > d) || (oid[R] !== oid[i] && dep[R] > d) ||
                (oid[U] !== oid[i] && dep[U] > d) || (oid[D] !== oid[i] && dep[D] > d) ? edge[i] : col[i];
      }
    }
    // 細い線・点（奥行きを見て重ねる）
    for (const [a, b, c, bias] of marks) {
      const ax = Math.floor(OX + K * (a[0] - a[1])), ay = Math.floor(OY + K * ((a[0] + a[1]) / 2 - a[2]));
      const bx = Math.floor(OX + K * (b[0] - b[1])), by = Math.floor(OY + K * ((b[0] + b[1]) / 2 - b[2]));
      const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let j = 0; j <= n; j++) {
        const q = n ? j / n : 0, x = Math.round(ax + (bx - ax) * q), y = Math.round(ay + (by - ay) * q);
        if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
        if (da + (db - da) * q + bias >= dep[y * size + x]) put(x, y, c);
      }
    }
    for (const [x, y, r, c1, c2] of sparks) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const white = ramp("#f6f1f0", 0.34), lid = ramp("#ddd6e4", 0.34), lash = ramp("#2e2440", 0.4), brow = ramp("#4a2418", 0.45), rim = ramp("#b8b0c4", 0.42);
  const pink = ramp("#e0608a"), pinkHi = ramp("#ff96b0", 0.4), pinkD = ramp("#a83a62"), lineC = hex("#e0608a"), lineHi = hex("#ff96b0");

  function build(t, S) {
    const u = t % 24;
    const beat = [2, 3, 2, 1, 0, 1, 2, 2, 1, 0, 0, 0, 1, 2, 3, 2, 1, 0, 0, 0, 0, 0, 1, 1][u];
    const s = 1 + beat * 0.09;
    const cz = 22;
    const inHeart = (x, z, r) => {
      const X = x / r, Y = z / r + 0.1, q = X * X + Y * Y - 1;
      return q * q * q - X * X * Y * Y * Y <= 0;
    };
    for (const side of [-1, 1]) {
      const cx = side * 15.5;
      // 厚みのあるアーモンド形の目
      const pts = [];
      for (let i = 0; i <= 8; i++) { const a = i / 8 * 2 - 1; pts.push([cx + a * 13, cz + 12.6 * Math.pow(Math.max(0, 1 - a * a), 0.62)]); }
      for (let i = 7; i >= 1; i--) { const a = i / 8 * 2 - 1; pts.push([cx + a * 13, cz - 10.6 * Math.pow(Math.max(0, 1 - a * a), 0.72)]); }
      S.prism("y", -2.4, 2.4, pts, white, (x, y, z, nx, ny) => {
        if (ny < 0.9) return rim;
        if (inHeart(x - cx, z - cz, 6.2 * s)) {
          if (Math.hypot(x - cx + 2.8, z - cz - 2.6) < 1.7) return flat("#ffffff");
          if (Math.hypot(x - cx - 2.6, z - cz + 1.6) < 0.9) return pinkHi;
          return inHeart(x - cx, z - cz, 3.4 * s) ? pinkHi : inHeart(x - cx, z - cz, 5.2 * s) ? pink : pinkD;
        }
        if (z - cz > 12.6 * Math.pow(Math.max(0, 1 - Math.pow((x - cx) / 13, 2)), 0.62) - 3) return lid;
      });
      // まぶた（上のまつ毛）と毛先
      const arc = [];
      for (let i = 0; i <= 10; i++) { const a = i / 10 * 2 - 1; arc.push([cx + a * 13, 0.6, cz + 12.6 * Math.pow(Math.max(0, 1 - a * a), 0.62)]); }
      S.tube(arc, 1.1, lash);
      for (const [a, len] of [[0.95, 6], [0.68, 6], [0.34, 5]]) {
        const x = cx + side * a * 13, z = cz + 12.6 * Math.pow(Math.max(0, 1 - a * a), 0.62);
        S.rod([x, 2.6, z], [x + side * len * (0.3 + a * 0.6), 4, z + len * (1 - a * 0.45)], 1.2, 0.3, lash);
      }
      // 眉
      const b = beat * 0.5;
      S.tube([[cx - 10 * side, 2, 42 + b], [cx - side, 2, 45.4 + b], [cx + 10 * side, 2, 43 + b]], 1.1, brow);
      // 頬の線
      for (let i = 0; i < 4; i++) S.tube([[cx - 6 + i * 4, 3, 5], [cx - 8 + i * 4, 3, 2]], 0.8, beat > 1 ? pink : pinkHi);
    }
    // 小粒の光
    for (let k = 0; k < 6; k++) {
      const a = (t + k * 8) % 24;
      const p = [[-27, 27, -3, 4, -10, 16][k] + Math.sin(a / 4 + k) * 2, 6, [40, 38, 50, -1, 0, -2][k] + a * 0.5];
      if (a < 8) S.spark(p, 1, hex("#ffffff"), lineHi);
      else if (a < 18) {
        for (const [dx, dz, c] of [[-1, 1, lineHi], [1, 1, lineHi], [-1, 0, lineC], [0, 0, lineHi], [1, 0, lineC], [0, -1, lineC]]) S.dot([p[0] + dx, p[1], p[2] + dz], c, 8);
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return heart_eyes_iso;
},
function(){
const crookes_tube_iso = (() => {
  // クルックス管の陰極線　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, K = 1.03, OX = 41, OY = 56;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), edge = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 18, 52], L = [255, 246, 222];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  function unit(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function basis(a, n) { // 列 = [横, 法線, 軸] の回転行列
    const d = a[0] * n[0] + a[1] * n[1] + a[2] * n[2];
    const m = unit([n[0] - a[0] * d, n[1] - a[1] * d, n[2] - a[2] * d]);
    const b = [m[1] * a[2] - m[2] * a[1], m[2] * a[0] - m[0] * a[2], m[0] * a[1] - m[1] * a[0]];
    return [b[0], m[0], a[0], b[1], m[1], a[1], b[2], m[2], a[2]];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], sparks = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = S.w(o.c);
    prims.push(o);
  }
  function solid(pl, pts, mat, pat) {
    let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); }
    add(0, { pl, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2, mat, pat });
  }
  function own(M, t, k, o) {
    const m = curM, v = curT;
    curM = M; curT = t; add(k, o); curM = m; curT = v;
  }
  const S = {
    // 以降の立体を pivot 中心に回転し、move だけ平行移動する（引数なしで解除）
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    w(p) { if (!curM) return p; const q = mv(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 凸多角形の角柱。axis = 押し出し方向。pts は z:[x,y] / y:[x,z] / x:[y,z]
    prism(axis, a0, a1, pts, mat, pat) {
      const ax = "xyz".indexOf(axis), u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2, n = pts.length;
      let area = 0;
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
      const P = area < 0 ? pts.slice().reverse() : pts, pl = [], corners = [];
      for (let i = 0; i < n; i++) {
        const p = P[i], q = P[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        const f = [0, 0, 0, 0];
        f[u] = (q[1] - p[1]) / l; f[v] = -(q[0] - p[0]) / l; f[3] = f[u] * p[0] + f[v] * p[1];
        pl.push(...f);
        for (const a of [a0, a1]) { const c = [0, 0, 0]; c[u] = p[0]; c[v] = p[1]; c[ax] = a; corners.push(c); }
      }
      const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0];
      hi[ax] = 1; lo[ax] = -1;
      pl.push(...hi, ...lo);
      solid(pl, corners, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(p0, p1, r0, r1, mat, pat) { // 2点を結ぶ円柱（pat の z は軸方向の距離）
      const a = S.w(p0), b = S.w(p1), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.01, u = unit(d);
      own(basis(u, Math.abs(u[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]), a, 1,
        { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat });
    },
    leaf(p0, p1, w, th, nrm, mat, pat) { // 2点を結ぶ平たい楕円体（nrm は面の向き）
      const a = S.w(p0), b = S.w(p1), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], h = Math.hypot(d[0], d[1], d[2]) / 2 || 0.5;
      own(basis(unit(d), curM ? mv(curM, nrm) : nrm), [a[0] + d[0] / 2, a[1] + d[1] / 2, a[2] + d[2] / 2], 2,
        { c: [0, 0, 0], e: [w, th, h], r: Math.max(w, th, h), mat, pat });
    },
    tube(pts, r, mat, pat) {
      for (let i = 0; i < pts.length; i++) {
        if (i) S.rod(pts[i - 1], pts[i], r, r, mat, pat);
        S.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat, pat);
      }
    },
    line(pts, c, bias) { const q = pts.map(S.w); for (let i = 1; i < q.length; i++) marks.push([q[i - 1], q[i], c, bias === undefined ? 1.5 : bias]); },
    dot(p, c, bias) { const q = S.w(p); marks.push([q, q, c, bias === undefined ? 1.5 : bias]); },
    spark(p, r, c1, c2) {
      const q = S.w(p);
      sparks.push([Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) / 2 - q[2])), r, c1, c2 === undefined ? c1 : c2]);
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(t) {
    prims = []; marks = []; sparks = []; curM = null; curT = null;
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
            const q = p.pat(hlx, hly, hlz, nx, ny, nz);
            if (q === false) continue; // false は切り抜き
            r = q || r;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          edge[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の立体の縁の濃い線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, R = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[L] || col[R] || col[U] || col[D] ? OUT : 0; continue; }
        const d = dep[i] + 6;
        px[i] = (oid[L] !== oid[i] && dep[L] > d) || (oid[R] !== oid[i] && dep[R] > d) ||
                (oid[U] !== oid[i] && dep[U] > d) || (oid[D] !== oid[i] && dep[D] > d) ? edge[i] : col[i];
      }
    }
    // 細い線・点（奥行きを見て重ねる）
    for (const [a, b, c, bias] of marks) {
      const ax = Math.floor(OX + K * (a[0] - a[1])), ay = Math.floor(OY + K * ((a[0] + a[1]) / 2 - a[2]));
      const bx = Math.floor(OX + K * (b[0] - b[1])), by = Math.floor(OY + K * ((b[0] + b[1]) / 2 - b[2]));
      const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let j = 0; j <= n; j++) {
        const q = n ? j / n : 0, x = Math.round(ax + (bx - ax) * q), y = Math.round(ay + (by - ay) * q);
        if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
        if (da + (db - da) * q + bias >= dep[y * size + x]) put(x, y, c);
      }
    }
    for (const [x, y, r, c1, c2] of sparks) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const g1 = ramp("#12402f", 0.4), g2 = ramp("#1f6b43"), g3 = ramp("#35a257"), g4 = ramp("#6fd36a", 0.4);
  const metal = ramp("#c4cbdc", 0.55), steel = ramp("#62657f"), wood = ramp("#7a3f22"), brass = ramp("#cf8d1e"), cap = ramp("#9298b0", 0.55);
  const ray = hex("#6fd36a"), rayHi = hex("#c4f59a"), glassHi = hex("#c8ecff"), wireR = ramp("#d02432"), wireB = ramp("#2e2440", 0.4);

  function build(t, S) {
    const fl = [0, 0, 1, 0, 1, 1, 0, 0, 0, 1, 0, 0][t % 12];
    const Z = 27;
    // 木の台と支柱
    S.box(0, 0, 3, 22, 10, 3, wood);
    S.rod([-9, 0, 6], [-9, 0, Z - 5], 2.2, 2, brass);
    S.rod([12, 0, 6], [12, 0, Z - 9], 2.2, 2, brass);
    // 洋梨形のガラス管
    const glow = (x, y, z) => null;
    S.rod([-23, 0, Z], [-10, 0, Z], 5, 5.6, fl ? g3 : g2, glow);
    S.rod([-10, 0, Z], [12, 0, Z], 5.6, 13, fl ? g3 : g2, (x, y, z) => (z > 16 ? (fl ? g4 : g3) : z < 6 ? g1 : null));
    // 広い端の面（十字の影が映る）
    const sh = fl ? g2 : g1;
    S.ell(12, 0, Z, 8, 13, 13, fl ? g4 : g3, (x, y, z) => {
      if (x < 12) return false;
      const a = Math.abs(y + 1), b = Math.abs(z - Z);
      if ((a < 2.6 && b < 8.4) || (b < 2.6 && a < 8.4)) return sh;
      if (Math.hypot(y, z - Z) > 10.6) return fl ? g3 : g2;
    });
    // 陰極線
    for (const [ez, ey] of [[9, 6], [3, 11], [-5, 10], [-10, 5]]) {
      for (let k = 0; k < 30; k++) {
        const u = k / 30;
        if ((k - t + 60) % 6 > 2 && !fl) continue;
        S.dot([-20 + 34 * u, ey * u + 1 + 6 * u, Z + ez * u], (k - t + 60) % 6 === 0 ? rayHi : ray, 30);
      }
    }
    // 十字の金属板
    S.box(-3, 12, Z, 2, 1, 7.6, metal);
    S.box(-3, 12, Z, 7, 1, 2, metal);
    S.rod([-3, 11, Z - 7], [-3, 8, Z - 14], 1, 1, steel);
    // ガラスの反射
    S.line([[-21, 3, Z + 4.6], [-10, 3.4, Z + 5.4], [0, 5, Z + 9.4], [10, 6, Z + 12]], glassHi, 8);
    S.line([[14, 6, Z + 9], [18, 4, Z + 7]], hex("#ffffff"), 12);
    // 陰極の口金と端子
    S.rod([-27, 0, Z], [-21, 0, Z], 5.6, 5.6, cap);
    S.ell(-27, 0, Z, 2, 3, 3, steel);
    S.tube([[-28, 0, Z], [-26, 7, 14], [-18, 8, 7]], 0.9, wireR);
    S.tube([[-3, 8, Z - 14], [2, 9, 12], [1, 9, 7]], 0.9, wireB);
    if (fl) {
      S.spark([-21, 6, Z], 2, hex("#ffffff"), rayHi);
      for (const p of [[2, 0, Z + 19], [22, -2, Z + 13], [23, 2, Z - 10]]) S.dot(p, rayHi, 20);
    } else S.spark([-21, 6, Z], 1, rayHi, ray);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return crookes_tube_iso;
},
function(){
const leyden_jar_iso = (() => {
  // ライデン瓶　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, K = 0.907, OX = 39.5, OY = 62.7;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), edge = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 18, 52], L = [255, 246, 222];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  function unit(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function basis(a, n) { // 列 = [横, 法線, 軸] の回転行列
    const d = a[0] * n[0] + a[1] * n[1] + a[2] * n[2];
    const m = unit([n[0] - a[0] * d, n[1] - a[1] * d, n[2] - a[2] * d]);
    const b = [m[1] * a[2] - m[2] * a[1], m[2] * a[0] - m[0] * a[2], m[0] * a[1] - m[1] * a[0]];
    return [b[0], m[0], a[0], b[1], m[1], a[1], b[2], m[2], a[2]];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], sparks = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = S.w(o.c);
    prims.push(o);
  }
  function solid(pl, pts, mat, pat) {
    let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); }
    add(0, { pl, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2, mat, pat });
  }
  function own(M, t, k, o) {
    const m = curM, v = curT;
    curM = M; curT = t; add(k, o); curM = m; curT = v;
  }
  const S = {
    // 以降の立体を pivot 中心に回転し、move だけ平行移動する（引数なしで解除）
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    w(p) { if (!curM) return p; const q = mv(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 凸多角形の角柱。axis = 押し出し方向。pts は z:[x,y] / y:[x,z] / x:[y,z]
    prism(axis, a0, a1, pts, mat, pat) {
      const ax = "xyz".indexOf(axis), u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2, n = pts.length;
      let area = 0;
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
      const P = area < 0 ? pts.slice().reverse() : pts, pl = [], corners = [];
      for (let i = 0; i < n; i++) {
        const p = P[i], q = P[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        const f = [0, 0, 0, 0];
        f[u] = (q[1] - p[1]) / l; f[v] = -(q[0] - p[0]) / l; f[3] = f[u] * p[0] + f[v] * p[1];
        pl.push(...f);
        for (const a of [a0, a1]) { const c = [0, 0, 0]; c[u] = p[0]; c[v] = p[1]; c[ax] = a; corners.push(c); }
      }
      const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0];
      hi[ax] = 1; lo[ax] = -1;
      pl.push(...hi, ...lo);
      solid(pl, corners, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(p0, p1, r0, r1, mat, pat) { // 2点を結ぶ円柱（pat の z は軸方向の距離）
      const a = S.w(p0), b = S.w(p1), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.01, u = unit(d);
      own(basis(u, Math.abs(u[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]), a, 1,
        { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat });
    },
    leaf(p0, p1, w, th, nrm, mat, pat) { // 2点を結ぶ平たい楕円体（nrm は面の向き）
      const a = S.w(p0), b = S.w(p1), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], h = Math.hypot(d[0], d[1], d[2]) / 2 || 0.5;
      own(basis(unit(d), curM ? mv(curM, nrm) : nrm), [a[0] + d[0] / 2, a[1] + d[1] / 2, a[2] + d[2] / 2], 2,
        { c: [0, 0, 0], e: [w, th, h], r: Math.max(w, th, h), mat, pat });
    },
    tube(pts, r, mat, pat) {
      for (let i = 0; i < pts.length; i++) {
        if (i) S.rod(pts[i - 1], pts[i], r, r, mat, pat);
        S.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat, pat);
      }
    },
    line(pts, c, bias) { const q = pts.map(S.w); for (let i = 1; i < q.length; i++) marks.push([q[i - 1], q[i], c, bias === undefined ? 1.5 : bias]); },
    dot(p, c, bias) { const q = S.w(p); marks.push([q, q, c, bias === undefined ? 1.5 : bias]); },
    spark(p, r, c1, c2) {
      const q = S.w(p);
      sparks.push([Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) / 2 - q[2])), r, c1, c2 === undefined ? c1 : c2]);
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(t) {
    prims = []; marks = []; sparks = []; curM = null; curT = null;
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
            const q = p.pat(hlx, hly, hlz, nx, ny, nz);
            if (q === false) continue; // false は切り抜き
            r = q || r;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          edge[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の立体の縁の濃い線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, R = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[L] || col[R] || col[U] || col[D] ? OUT : 0; continue; }
        const d = dep[i] + 6;
        px[i] = (oid[L] !== oid[i] && dep[L] > d) || (oid[R] !== oid[i] && dep[R] > d) ||
                (oid[U] !== oid[i] && dep[U] > d) || (oid[D] !== oid[i] && dep[D] > d) ? edge[i] : col[i];
      }
    }
    // 細い線・点（奥行きを見て重ねる）
    for (const [a, b, c, bias] of marks) {
      const ax = Math.floor(OX + K * (a[0] - a[1])), ay = Math.floor(OY + K * ((a[0] + a[1]) / 2 - a[2]));
      const bx = Math.floor(OX + K * (b[0] - b[1])), by = Math.floor(OY + K * ((b[0] + b[1]) / 2 - b[2]));
      const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let j = 0; j <= n; j++) {
        const q = n ? j / n : 0, x = Math.round(ax + (bx - ax) * q), y = Math.round(ay + (by - ay) * q);
        if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
        if (da + (db - da) * q + bias >= dep[y * size + x]) put(x, y, c);
      }
    }
    for (const [x, y, r, c1, c2] of sparks) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const glass = ramp("#7cc4ff", 0.45), glassHi = ramp("#c8ecff", 0.35), foil = ramp("#e8a92c"), crinkle = ramp("#cf8d1e"), foilHi = ramp("#ffcb3d", 0.4);
  const wood = ramp("#a8602c"), brass = ramp("#ffcb3d"), white = hex("#ffffff"), zapC = hex("#3f95e8"), zapHi = hex("#c8ecff");

  function build(t, S) {
    const u = t % 16, zap = u < 6;
    // 瓶と金属箔
    S.cyl(0, 0, 0, 2, 15, 16, glass);
    S.cyl(0, 0, 2, 21, 16, 16, foil, (x, y, z) => {
      const a = Math.atan2(y, x) * 16;
      const h = ((Math.floor(a / 3) * 7 + Math.floor(z / 3) * 11) % 13 + 13) % 13;
      return h === 0 ? crinkle : h === 5 ? foilHi : null;
    });
    S.cyl(0, 0, 21, 23, 16.6, 16.6, foilHi);
    S.cyl(0, 0, 23, 31, 16, 16, glass, (x, y, z) => (Math.abs(z - 26 - (t < 8 ? 0 : 1.6)) < 0.6 ? glassHi : null));
    S.cyl(0, 0, 31, 34, 16, 13, glass);
    S.cyl(0, 0, 32, 34.6, 16.8, 16.8, glassHi);
    // 木の蓋
    S.cyl(0, 0, 34, 40, 13, 12.4, wood, (x, y, z) => (Math.abs(z - 36) < 0.6 ? ramp("#7a3f22") : null));
    // 真鍮の棒と端子
    S.cyl(0, 0, 40, 48, 2.2, 2.2, brass);
    S.cyl(0, 0, 40, 42.4, 4.4, 4, brass);
    S.ell(0, 0, 53, 6.6, 6.6, 6.6, brass);
    S.ell(-2, 3.6, 56.4, 1.6, 1.6, 1.6, flat("#fff3a6"));
    // 縦の反射
    S.line([[-10, 12.8, 30], [-10, 12.8, 24]], white, 3);
    S.line([[-10, 12.8, 19], [-10, 12.8, 4]], hex("#fff3a6"), 3);
    if (zap) {
      for (const s of [-1, 1]) {
        let p = [s * 5.6, -s * 5.6, 53];
        for (let k = 0; k < 4; k++) {
          const q = [p[0] + s * (2.6 + (k % 2)), p[1] - s * (2.6 + (k % 2)), p[2] + (((k + (t >> 1)) % 2) ? -3 : 4) - k * 0.8];
          S.line([[p[0], p[1], p[2] - 1], [q[0], q[1], q[2] - 1]], zapC, 30);
          S.line([p, q], k < 2 ? white : zapHi, 30);
          p = q;
        }
        S.spark(p, 2, white, zapC);
      }
      for (let z = 6; z < 32; z += 4) {
        S.dot([-13.4, 13.4, z + (u % 3)], zapHi, 6);
        S.dot([13.4, -13.4, z + 2 - (u % 3)], zapHi, 6);
      }
    } else {
      S.spark([8, -6, 58], u % 4 < 2 ? 2 : 1, white, hex("#7cc4ff"));
      S.spark([-10, 6, 50], u % 4 < 2 ? 1 : 2, white, hex("#7cc4ff"));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return leyden_jar_iso;
},
function(){
const voltaic_pile_iso = (() => {
  // ボルタの電堆　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, K = 0.932, OX = 35.3, OY = 62.8;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), edge = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 18, 52], L = [255, 246, 222];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  function unit(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function basis(a, n) { // 列 = [横, 法線, 軸] の回転行列
    const d = a[0] * n[0] + a[1] * n[1] + a[2] * n[2];
    const m = unit([n[0] - a[0] * d, n[1] - a[1] * d, n[2] - a[2] * d]);
    const b = [m[1] * a[2] - m[2] * a[1], m[2] * a[0] - m[0] * a[2], m[0] * a[1] - m[1] * a[0]];
    return [b[0], m[0], a[0], b[1], m[1], a[1], b[2], m[2], a[2]];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], sparks = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = S.w(o.c);
    prims.push(o);
  }
  function solid(pl, pts, mat, pat) {
    let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); }
    add(0, { pl, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2, mat, pat });
  }
  function own(M, t, k, o) {
    const m = curM, v = curT;
    curM = M; curT = t; add(k, o); curM = m; curT = v;
  }
  const S = {
    // 以降の立体を pivot 中心に回転し、move だけ平行移動する（引数なしで解除）
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    w(p) { if (!curM) return p; const q = mv(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 凸多角形の角柱。axis = 押し出し方向。pts は z:[x,y] / y:[x,z] / x:[y,z]
    prism(axis, a0, a1, pts, mat, pat) {
      const ax = "xyz".indexOf(axis), u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2, n = pts.length;
      let area = 0;
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
      const P = area < 0 ? pts.slice().reverse() : pts, pl = [], corners = [];
      for (let i = 0; i < n; i++) {
        const p = P[i], q = P[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        const f = [0, 0, 0, 0];
        f[u] = (q[1] - p[1]) / l; f[v] = -(q[0] - p[0]) / l; f[3] = f[u] * p[0] + f[v] * p[1];
        pl.push(...f);
        for (const a of [a0, a1]) { const c = [0, 0, 0]; c[u] = p[0]; c[v] = p[1]; c[ax] = a; corners.push(c); }
      }
      const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0];
      hi[ax] = 1; lo[ax] = -1;
      pl.push(...hi, ...lo);
      solid(pl, corners, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(p0, p1, r0, r1, mat, pat) { // 2点を結ぶ円柱（pat の z は軸方向の距離）
      const a = S.w(p0), b = S.w(p1), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.01, u = unit(d);
      own(basis(u, Math.abs(u[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]), a, 1,
        { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat });
    },
    leaf(p0, p1, w, th, nrm, mat, pat) { // 2点を結ぶ平たい楕円体（nrm は面の向き）
      const a = S.w(p0), b = S.w(p1), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], h = Math.hypot(d[0], d[1], d[2]) / 2 || 0.5;
      own(basis(unit(d), curM ? mv(curM, nrm) : nrm), [a[0] + d[0] / 2, a[1] + d[1] / 2, a[2] + d[2] / 2], 2,
        { c: [0, 0, 0], e: [w, th, h], r: Math.max(w, th, h), mat, pat });
    },
    tube(pts, r, mat, pat) {
      for (let i = 0; i < pts.length; i++) {
        if (i) S.rod(pts[i - 1], pts[i], r, r, mat, pat);
        S.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat, pat);
      }
    },
    line(pts, c, bias) { const q = pts.map(S.w); for (let i = 1; i < q.length; i++) marks.push([q[i - 1], q[i], c, bias === undefined ? 1.5 : bias]); },
    dot(p, c, bias) { const q = S.w(p); marks.push([q, q, c, bias === undefined ? 1.5 : bias]); },
    spark(p, r, c1, c2) {
      const q = S.w(p);
      sparks.push([Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) / 2 - q[2])), r, c1, c2 === undefined ? c1 : c2]);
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(t) {
    prims = []; marks = []; sparks = []; curM = null; curT = null;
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
            const q = p.pat(hlx, hly, hlz, nx, ny, nz);
            if (q === false) continue; // false は切り抜き
            r = q || r;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          edge[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の立体の縁の濃い線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, R = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[L] || col[R] || col[U] || col[D] ? OUT : 0; continue; }
        const d = dep[i] + 6;
        px[i] = (oid[L] !== oid[i] && dep[L] > d) || (oid[R] !== oid[i] && dep[R] > d) ||
                (oid[U] !== oid[i] && dep[U] > d) || (oid[D] !== oid[i] && dep[D] > d) ? edge[i] : col[i];
      }
    }
    // 細い線・点（奥行きを見て重ねる）
    for (const [a, b, c, bias] of marks) {
      const ax = Math.floor(OX + K * (a[0] - a[1])), ay = Math.floor(OY + K * ((a[0] + a[1]) / 2 - a[2]));
      const bx = Math.floor(OX + K * (b[0] - b[1])), by = Math.floor(OY + K * ((b[0] + b[1]) / 2 - b[2]));
      const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let j = 0; j <= n; j++) {
        const q = n ? j / n : 0, x = Math.round(ax + (bx - ax) * q), y = Math.round(ay + (by - ay) * q);
        if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
        if (da + (db - da) * q + bias >= dep[y * size + x]) put(x, y, c);
      }
    }
    for (const [x, y, r, c1, c2] of sparks) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const copper = ramp("#f47a24"), zinc = ramp("#c4cbdc", 0.55), cloth = ramp("#ecbb72"), glow = ramp("#ffcb3d", 0.3), glowHi = ramp("#fff3a6", 0.3);
  const wood = ramp("#7a3f22"), woodHi = ramp("#a8602c"), brass = ramp("#ffcb3d"), wireR = ramp("#d02432"), wireB = ramp("#3b3a55", 0.5);
  const white = hex("#ffffff"), bolt = hex("#3f95e8"), boltHi = hex("#7cc4ff"), mark = hex("#ffcb3d");

  function build(t, S) {
    const lit = Math.floor(t / 3) % 8;
    // 台座
    S.cyl(0, 0, 0, 5, 17, 17, wood);
    S.cyl(0, 0, 5, 6, 15.6, 15.6, woodHi);
    // 円板の層
    for (let k = 0; k < 11; k++) {
      const z = 6 + k * 3.6, type = k % 3, on = Math.floor(k * 8 / 11) === lit;
      const r = type === 2 ? 11 : 12.6;
      const mat = on ? (type === 2 ? glowHi : glow) : [copper, zinc, cloth][type];
      S.cyl(0, 0, z, z + 3.1, r, r, mat, (x, y, lz, nx, ny, nz) => (nz < 0.5 && lz - z < 0.9 ? ramp("#7a3f22") : null));
      if (on) {
        for (const s of [-1, 1]) S.line([[s * 11, -s * 11, z + 1.6], [s * 13.6, -s * 13.6, z + 1.6]], mark, 10);
      }
    }
    // 支柱と上の蓋
    for (const a of [2.36, -0.79, 0.79]) {
      const x = Math.cos(a) * 14.4, y = Math.sin(a) * 14.4;
      S.cyl(x, y, 5, 47, 1.7, 1.7, woodHi);
    }
    S.cyl(0, 0, 46, 49.4, 16.4, 16.4, woodHi);
    S.cyl(0, 0, 49.4, 52.6, 4, 3.4, brass);
    // 導線と火花ギャップ
    S.tube([[0, 0, 53], [8, -8, 57], [20, -12, 50], [22, -10, 34]], 1.1, wireR);
    S.tube([[11, -11, 7], [19, -15, 4], [23, -13, 10], [22, -10, 18]], 1.1, wireB);
    S.ell(22, -10, 32, 2.6, 2.6, 2.6, brass);
    S.ell(22, -10, 21, 2.6, 2.6, 2.6, brass);
    const u = t % 12, c = [22, -8, 26.5];
    if (u < 6) {
      const pts = [[22, -9, 30], [23.6, -10, 27.6], [20.8, -9, 25.4], [22, -9, 23]];
      S.line(pts, white, 10);
      S.line(pts.map(p => [p[0] + 0.8, p[1] - 0.8, p[2]]), boltHi, 10);
      S.spark(c, u < 3 ? 6 : 4, white, bolt);
    } else S.spark(c, 1, white, boltHi);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return voltaic_pile_iso;
},
function(){
const chladni_plate_iso = (() => {
  // クラドニ図形の振動板　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, K = 0.81, OX = 40, OY = 47.7;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), edge = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 18, 52], L = [255, 246, 222];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  function unit(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function basis(a, n) { // 列 = [横, 法線, 軸] の回転行列
    const d = a[0] * n[0] + a[1] * n[1] + a[2] * n[2];
    const m = unit([n[0] - a[0] * d, n[1] - a[1] * d, n[2] - a[2] * d]);
    const b = [m[1] * a[2] - m[2] * a[1], m[2] * a[0] - m[0] * a[2], m[0] * a[1] - m[1] * a[0]];
    return [b[0], m[0], a[0], b[1], m[1], a[1], b[2], m[2], a[2]];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], sparks = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = S.w(o.c);
    prims.push(o);
  }
  function solid(pl, pts, mat, pat) {
    let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); }
    add(0, { pl, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2, mat, pat });
  }
  function own(M, t, k, o) {
    const m = curM, v = curT;
    curM = M; curT = t; add(k, o); curM = m; curT = v;
  }
  const S = {
    // 以降の立体を pivot 中心に回転し、move だけ平行移動する（引数なしで解除）
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    w(p) { if (!curM) return p; const q = mv(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 凸多角形の角柱。axis = 押し出し方向。pts は z:[x,y] / y:[x,z] / x:[y,z]
    prism(axis, a0, a1, pts, mat, pat) {
      const ax = "xyz".indexOf(axis), u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2, n = pts.length;
      let area = 0;
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
      const P = area < 0 ? pts.slice().reverse() : pts, pl = [], corners = [];
      for (let i = 0; i < n; i++) {
        const p = P[i], q = P[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        const f = [0, 0, 0, 0];
        f[u] = (q[1] - p[1]) / l; f[v] = -(q[0] - p[0]) / l; f[3] = f[u] * p[0] + f[v] * p[1];
        pl.push(...f);
        for (const a of [a0, a1]) { const c = [0, 0, 0]; c[u] = p[0]; c[v] = p[1]; c[ax] = a; corners.push(c); }
      }
      const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0];
      hi[ax] = 1; lo[ax] = -1;
      pl.push(...hi, ...lo);
      solid(pl, corners, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(p0, p1, r0, r1, mat, pat) { // 2点を結ぶ円柱（pat の z は軸方向の距離）
      const a = S.w(p0), b = S.w(p1), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.01, u = unit(d);
      own(basis(u, Math.abs(u[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]), a, 1,
        { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat });
    },
    leaf(p0, p1, w, th, nrm, mat, pat) { // 2点を結ぶ平たい楕円体（nrm は面の向き）
      const a = S.w(p0), b = S.w(p1), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], h = Math.hypot(d[0], d[1], d[2]) / 2 || 0.5;
      own(basis(unit(d), curM ? mv(curM, nrm) : nrm), [a[0] + d[0] / 2, a[1] + d[1] / 2, a[2] + d[2] / 2], 2,
        { c: [0, 0, 0], e: [w, th, h], r: Math.max(w, th, h), mat, pat });
    },
    tube(pts, r, mat, pat) {
      for (let i = 0; i < pts.length; i++) {
        if (i) S.rod(pts[i - 1], pts[i], r, r, mat, pat);
        S.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat, pat);
      }
    },
    line(pts, c, bias) { const q = pts.map(S.w); for (let i = 1; i < q.length; i++) marks.push([q[i - 1], q[i], c, bias === undefined ? 1.5 : bias]); },
    dot(p, c, bias) { const q = S.w(p); marks.push([q, q, c, bias === undefined ? 1.5 : bias]); },
    spark(p, r, c1, c2) {
      const q = S.w(p);
      sparks.push([Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) / 2 - q[2])), r, c1, c2 === undefined ? c1 : c2]);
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(t) {
    prims = []; marks = []; sparks = []; curM = null; curT = null;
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
            const q = p.pat(hlx, hly, hlz, nx, ny, nz);
            if (q === false) continue; // false は切り抜き
            r = q || r;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          edge[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の立体の縁の濃い線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, R = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[L] || col[R] || col[U] || col[D] ? OUT : 0; continue; }
        const d = dep[i] + 6;
        px[i] = (oid[L] !== oid[i] && dep[L] > d) || (oid[R] !== oid[i] && dep[R] > d) ||
                (oid[U] !== oid[i] && dep[U] > d) || (oid[D] !== oid[i] && dep[D] > d) ? edge[i] : col[i];
      }
    }
    // 細い線・点（奥行きを見て重ねる）
    for (const [a, b, c, bias] of marks) {
      const ax = Math.floor(OX + K * (a[0] - a[1])), ay = Math.floor(OY + K * ((a[0] + a[1]) / 2 - a[2]));
      const bx = Math.floor(OX + K * (b[0] - b[1])), by = Math.floor(OY + K * ((b[0] + b[1]) / 2 - b[2]));
      const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let j = 0; j <= n; j++) {
        const q = n ? j / n : 0, x = Math.round(ax + (bx - ax) * q), y = Math.round(ay + (by - ay) * q);
        if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
        if (da + (db - da) * q + bias >= dep[y * size + x]) put(x, y, c);
      }
    }
    for (const [x, y, r, c1, c2] of sparks) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const plate = [hex("#141020"), hex("#1c1630"), hex("#251c3a"), hex("#2e2440"), hex("#4a3a62")];
  const iron = ramp("#62657f"), rimC = ramp("#4a3a62"), sand = flat("#fffefd"), sandB = flat("#ffe6cc"), sandC = flat("#ecbb72");
  const bowWood = ramp("#a8602c"), bowHair = ramp("#f6f1f0", 0.3), frog = ramp("#4a2418", 0.4), grain = hex("#ffe6cc"), grainD = hex("#ecbb72"), note = hex("#ffcb3d");

  function build(t, S) {
    const stroke = Math.sin(t / N * TAU * 6) * 7;
    let mixed = 0, jump = 0;
    if (t >= 20 && t < 28) { jump = Math.sin((t - 20) / 8 * Math.PI); mixed = t < 24 ? 0 : 1; }
    else if (t >= 28 && t < 44) mixed = 1;
    else if (t >= 44) { jump = Math.sin((t - 44) / 4 * Math.PI) || 0.2; mixed = t < 46 ? 1 : 0; }
    const n = mixed ? 1 : 3, m = mixed ? 4 : 5;
    const val = (u, v) => Math.cos(n * Math.PI * u) * Math.cos(m * Math.PI * v) - Math.cos(m * Math.PI * u) * Math.cos(n * Math.PI * v);
    const near = (u, v) => {
      const w = val(u, v), e = 0.01;
      return Math.abs(w) / (Math.hypot((val(u + e, v) - w) / e, (val(u, v + e) - w) / e) + 0.6) * 40;
    };
    // 支柱
    S.cyl(0, 0, 0, 3, 12, 10, iron);
    S.cyl(0, 0, 3, 16, 3.6, 3.6, iron);
    S.cyl(0, 0, 14, 16, 6, 6, iron);
    // 黒い正方形の板と白い砂
    const R = 21;
    S.box(0, 0, 18, R, R, 2, rimC, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return null;
      const u = (x + R) / (2 * R), v = (y + R) / (2 * R);
      if (Math.abs(x) > R - 1 || Math.abs(y) > R - 1) return rimC;
      const h = (((Math.floor(x * 1.3) * 73 + Math.floor(y * 1.3) * 151) % 100) + 100) % 100;
      if (jump <= 0.3 && near(u, v) < 1.15) return h < 12 ? sandC : h < 45 ? sandB : sand;
      return plate;
    });
    // 跳ねる砂
    if (jump > 0.3) {
      for (let x = -19; x <= 19; x += 1.6) for (let y = -19; y <= 19; y += 1.6) {
        if (near((x + R) / (2 * R), (y + R) / (2 * R)) >= 1.15) continue;
        const h = Math.floor((x + 20) * 7 + (y + 20) * 13);
        if (h % 3 === 0) continue;
        const ox = ((h + t * 3) % 7) - 3, oy = ((h * 3 + t * 5) % 7) - 3;
        S.dot([x + ox * jump, y + oy * jump, 20.4 + jump * (2 + h % 5)], h % 2 ? grain : grainD, 3);
      }
    }
    S.spark([0, 0, 20.2], 1, hex("#9298b0"));
    // 縁をこする弓
    const bz = 20 + stroke;
    S.tube([[23, 4, bz - 20], [27.4, 4, bz - 9], [28.4, 4, bz], [27.4, 4, bz + 9], [23, 4, bz + 20]], 1.2, bowWood);
    S.rod([22.4, 4, bz - 19], [22.4, 4, bz + 19], 0.8, 0.8, bowHair);
    S.box(24.4, 4, bz - 18, 3, 1.6, 2.4, frog);
    if (Math.abs(stroke) < 5.5) {
      for (const [dy, dz] of [[-3, 3], [3, 4], [0, 6]]) S.dot([22.6, 4 + dy, 20 + dz], note, 20);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return chladni_plate_iso;
},
function(){
const stirling_engine_iso = (() => {
  // スターリングエンジン　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, K = 0.897, OX = 40, OY = 57.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), edge = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 18, 52], L = [255, 246, 222];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  function unit(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function basis(a, n) { // 列 = [横, 法線, 軸] の回転行列
    const d = a[0] * n[0] + a[1] * n[1] + a[2] * n[2];
    const m = unit([n[0] - a[0] * d, n[1] - a[1] * d, n[2] - a[2] * d]);
    const b = [m[1] * a[2] - m[2] * a[1], m[2] * a[0] - m[0] * a[2], m[0] * a[1] - m[1] * a[0]];
    return [b[0], m[0], a[0], b[1], m[1], a[1], b[2], m[2], a[2]];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], sparks = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = S.w(o.c);
    prims.push(o);
  }
  function solid(pl, pts, mat, pat) {
    let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); }
    add(0, { pl, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2, mat, pat });
  }
  function own(M, t, k, o) {
    const m = curM, v = curT;
    curM = M; curT = t; add(k, o); curM = m; curT = v;
  }
  const S = {
    // 以降の立体を pivot 中心に回転し、move だけ平行移動する（引数なしで解除）
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    w(p) { if (!curM) return p; const q = mv(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 凸多角形の角柱。axis = 押し出し方向。pts は z:[x,y] / y:[x,z] / x:[y,z]
    prism(axis, a0, a1, pts, mat, pat) {
      const ax = "xyz".indexOf(axis), u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2, n = pts.length;
      let area = 0;
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
      const P = area < 0 ? pts.slice().reverse() : pts, pl = [], corners = [];
      for (let i = 0; i < n; i++) {
        const p = P[i], q = P[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        const f = [0, 0, 0, 0];
        f[u] = (q[1] - p[1]) / l; f[v] = -(q[0] - p[0]) / l; f[3] = f[u] * p[0] + f[v] * p[1];
        pl.push(...f);
        for (const a of [a0, a1]) { const c = [0, 0, 0]; c[u] = p[0]; c[v] = p[1]; c[ax] = a; corners.push(c); }
      }
      const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0];
      hi[ax] = 1; lo[ax] = -1;
      pl.push(...hi, ...lo);
      solid(pl, corners, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(p0, p1, r0, r1, mat, pat) { // 2点を結ぶ円柱（pat の z は軸方向の距離）
      const a = S.w(p0), b = S.w(p1), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.01, u = unit(d);
      own(basis(u, Math.abs(u[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]), a, 1,
        { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat });
    },
    leaf(p0, p1, w, th, nrm, mat, pat) { // 2点を結ぶ平たい楕円体（nrm は面の向き）
      const a = S.w(p0), b = S.w(p1), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], h = Math.hypot(d[0], d[1], d[2]) / 2 || 0.5;
      own(basis(unit(d), curM ? mv(curM, nrm) : nrm), [a[0] + d[0] / 2, a[1] + d[1] / 2, a[2] + d[2] / 2], 2,
        { c: [0, 0, 0], e: [w, th, h], r: Math.max(w, th, h), mat, pat });
    },
    tube(pts, r, mat, pat) {
      for (let i = 0; i < pts.length; i++) {
        if (i) S.rod(pts[i - 1], pts[i], r, r, mat, pat);
        S.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat, pat);
      }
    },
    line(pts, c, bias) { const q = pts.map(S.w); for (let i = 1; i < q.length; i++) marks.push([q[i - 1], q[i], c, bias === undefined ? 1.5 : bias]); },
    dot(p, c, bias) { const q = S.w(p); marks.push([q, q, c, bias === undefined ? 1.5 : bias]); },
    spark(p, r, c1, c2) {
      const q = S.w(p);
      sparks.push([Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) / 2 - q[2])), r, c1, c2 === undefined ? c1 : c2]);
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(t) {
    prims = []; marks = []; sparks = []; curM = null; curT = null;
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
            const q = p.pat(hlx, hly, hlz, nx, ny, nz);
            if (q === false) continue; // false は切り抜き
            r = q || r;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          edge[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の立体の縁の濃い線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, R = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[L] || col[R] || col[U] || col[D] ? OUT : 0; continue; }
        const d = dep[i] + 6;
        px[i] = (oid[L] !== oid[i] && dep[L] > d) || (oid[R] !== oid[i] && dep[R] > d) ||
                (oid[U] !== oid[i] && dep[U] > d) || (oid[D] !== oid[i] && dep[D] > d) ? edge[i] : col[i];
      }
    }
    // 細い線・点（奥行きを見て重ねる）
    for (const [a, b, c, bias] of marks) {
      const ax = Math.floor(OX + K * (a[0] - a[1])), ay = Math.floor(OY + K * ((a[0] + a[1]) / 2 - a[2]));
      const bx = Math.floor(OX + K * (b[0] - b[1])), by = Math.floor(OY + K * ((b[0] + b[1]) / 2 - b[2]));
      const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let j = 0; j <= n; j++) {
        const q = n ? j / n : 0, x = Math.round(ax + (bx - ax) * q), y = Math.round(ay + (by - ay) * q);
        if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
        if (da + (db - da) * q + bias >= dep[y * size + x]) put(x, y, c);
      }
    }
    for (const [x, y, r, c1, c2] of sparks) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#a8602c"), woodD = ramp("#7a3f22"), steel = ramp("#9298b0"), chrome = ramp("#c4cbdc", 0.55), brass = ramp("#e8a92c"), brassHi = ramp("#ffcb3d", 0.4);
  const glass = ramp("#7cc4ff", 0.45), glassHi = ramp("#c8ecff", 0.35), white = hex("#ffffff"), wind = hex("#c4cbdc");
  const flameO = flat("#f47a24"), flameY = flat("#ffcb3d"), flameC = flat("#fff3a6"), oil = ramp("#3f95e8");

  function build(t, S) {
    const a = t / N * TAU * 3;
    const fl = Math.sin(t / N * TAU * 8) * 1.3;
    // 木の台
    S.box(0, 0, 2.6, 27, 12, 2.6, woodD);
    S.box(0, 0, 5.8, 25, 10, 0.8, wood);
    // 支え
    S.box(-4, -2, 16, 2.4, 2.4, 10, steel);
    S.box(14, -5, 20, 2.6, 2, 14, brass);
    // アルコールランプと炎
    S.ell(-18, 3, 10, 6, 6, 4.4, glass);
    S.ell(-18, 3, 8.6, 5.4, 5.4, 3, oil);
    S.cyl(-18, 3, 13, 16, 2.6, 2.4, brass);
    S.ell(-18, 3, 19, 3.2, 3.2, 3.6, flameO);
    S.cyl(-18, 3, 20, 26 + Math.abs(fl), 2.8, 0.2, flameO);
    S.ell(-17.4, 5, 19.4, 1.8, 1.8, 2.8, flameY);
    S.ell(-17, 6.4, 18.6, 0.9, 0.9, 1.6, flameC);
    // ガラス筒と置換ピストン
    const dp = Math.sin(a) * 4;
    S.rod([-24, -2, 30], [-2, -2, 30], 6.4, 6.4, glass, (x, y, z) => (Math.abs(z - 13 - dp) < 5 ? chrome : z < 1.6 || z > 20.4 ? glassHi : null));
    S.ell(-24, -2, 30, 3, 6, 6, glassHi);
    S.line([[-23, 2, 34.6], [-6, 2, 34.6]], white, 6);
    S.rod([-3, -2, 30], [3, -2, 30], 7.4, 7.4, brass);
    // 動力ピストン
    const pp = Math.cos(a) * 3;
    S.cyl(-6, -2, 34, 41, 4.4, 4.4, brass);
    S.cyl(-6, -2, 40 + pp, 47 + pp, 3.4, 3.4, chrome);
    S.cyl(-6, -2, 46 + pp, 48 + pp, 4.2, 4.2, steel);
    // 弾み車
    const cx = 14, cy = 0, cz = 34, R = 15;
    const rim = [];
    for (let i = 0; i <= 24; i++) { const b = i / 24 * TAU; rim.push([cx + Math.cos(b) * R, cy, cz + Math.sin(b) * R]); }
    S.tube(rim, 2.2, brass);
    for (let k = 0; k < 5; k++) {
      const b = a + k * TAU / 5;
      S.rod([cx, cy, cz], [cx + Math.cos(b) * (R - 1), cy, cz + Math.sin(b) * (R - 1)], 1.2, 1.2, k === 0 ? flat("#fff3a6") : brassHi);
    }
    S.rod([cx, -5, cz], [cx, 3.4, cz], 3.4, 3.4, brassHi);
    S.ell(cx, 3.6, cz, 1.6, 1.6, 1.6, steel);
    // クランクと連接棒
    const q = [cx + Math.cos(a) * 6, 4.6, cz + Math.sin(a) * 6];
    S.rod([-6, -2, 47 + pp], q, 1.1, 1.1, chrome);
    S.ell(q[0], q[1], q[2], 2, 2, 2, steel);
    for (let k = 0; k < 3; k++) {
      for (const off of [0, Math.PI]) {
        const b = a - 0.35 - k * 0.22 + off;
        S.dot([cx + Math.cos(b) * (R + 4), 0, cz + Math.sin(b) * (R + 4)], wind, 6);
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return stirling_engine_iso;
},
function(){
const stone_skipping_iso = (() => {
  // 水切り遊び　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, K = 0.68, OX = 36.6, OY = 46.1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), edge = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 18, 52], L = [255, 246, 222];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  function unit(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function basis(a, n) { // 列 = [横, 法線, 軸] の回転行列
    const d = a[0] * n[0] + a[1] * n[1] + a[2] * n[2];
    const m = unit([n[0] - a[0] * d, n[1] - a[1] * d, n[2] - a[2] * d]);
    const b = [m[1] * a[2] - m[2] * a[1], m[2] * a[0] - m[0] * a[2], m[0] * a[1] - m[1] * a[0]];
    return [b[0], m[0], a[0], b[1], m[1], a[1], b[2], m[2], a[2]];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], sparks = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = S.w(o.c);
    prims.push(o);
  }
  function solid(pl, pts, mat, pat) {
    let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); }
    add(0, { pl, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2, mat, pat });
  }
  function own(M, t, k, o) {
    const m = curM, v = curT;
    curM = M; curT = t; add(k, o); curM = m; curT = v;
  }
  const S = {
    // 以降の立体を pivot 中心に回転し、move だけ平行移動する（引数なしで解除）
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    w(p) { if (!curM) return p; const q = mv(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 凸多角形の角柱。axis = 押し出し方向。pts は z:[x,y] / y:[x,z] / x:[y,z]
    prism(axis, a0, a1, pts, mat, pat) {
      const ax = "xyz".indexOf(axis), u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2, n = pts.length;
      let area = 0;
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
      const P = area < 0 ? pts.slice().reverse() : pts, pl = [], corners = [];
      for (let i = 0; i < n; i++) {
        const p = P[i], q = P[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        const f = [0, 0, 0, 0];
        f[u] = (q[1] - p[1]) / l; f[v] = -(q[0] - p[0]) / l; f[3] = f[u] * p[0] + f[v] * p[1];
        pl.push(...f);
        for (const a of [a0, a1]) { const c = [0, 0, 0]; c[u] = p[0]; c[v] = p[1]; c[ax] = a; corners.push(c); }
      }
      const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0];
      hi[ax] = 1; lo[ax] = -1;
      pl.push(...hi, ...lo);
      solid(pl, corners, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(p0, p1, r0, r1, mat, pat) { // 2点を結ぶ円柱（pat の z は軸方向の距離）
      const a = S.w(p0), b = S.w(p1), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.01, u = unit(d);
      own(basis(u, Math.abs(u[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]), a, 1,
        { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat });
    },
    leaf(p0, p1, w, th, nrm, mat, pat) { // 2点を結ぶ平たい楕円体（nrm は面の向き）
      const a = S.w(p0), b = S.w(p1), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], h = Math.hypot(d[0], d[1], d[2]) / 2 || 0.5;
      own(basis(unit(d), curM ? mv(curM, nrm) : nrm), [a[0] + d[0] / 2, a[1] + d[1] / 2, a[2] + d[2] / 2], 2,
        { c: [0, 0, 0], e: [w, th, h], r: Math.max(w, th, h), mat, pat });
    },
    tube(pts, r, mat, pat) {
      for (let i = 0; i < pts.length; i++) {
        if (i) S.rod(pts[i - 1], pts[i], r, r, mat, pat);
        S.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat, pat);
      }
    },
    line(pts, c, bias) { const q = pts.map(S.w); for (let i = 1; i < q.length; i++) marks.push([q[i - 1], q[i], c, bias === undefined ? 1.5 : bias]); },
    dot(p, c, bias) { const q = S.w(p); marks.push([q, q, c, bias === undefined ? 1.5 : bias]); },
    spark(p, r, c1, c2) {
      const q = S.w(p);
      sparks.push([Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) / 2 - q[2])), r, c1, c2 === undefined ? c1 : c2]);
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(t) {
    prims = []; marks = []; sparks = []; curM = null; curT = null;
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
            const q = p.pat(hlx, hly, hlz, nx, ny, nz);
            if (q === false) continue; // false は切り抜き
            r = q || r;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          edge[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の立体の縁の濃い線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, R = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[L] || col[R] || col[U] || col[D] ? OUT : 0; continue; }
        const d = dep[i] + 6;
        px[i] = (oid[L] !== oid[i] && dep[L] > d) || (oid[R] !== oid[i] && dep[R] > d) ||
                (oid[U] !== oid[i] && dep[U] > d) || (oid[D] !== oid[i] && dep[D] > d) ? edge[i] : col[i];
      }
    }
    // 細い線・点（奥行きを見て重ねる）
    for (const [a, b, c, bias] of marks) {
      const ax = Math.floor(OX + K * (a[0] - a[1])), ay = Math.floor(OY + K * ((a[0] + a[1]) / 2 - a[2]));
      const bx = Math.floor(OX + K * (b[0] - b[1])), by = Math.floor(OY + K * ((b[0] + b[1]) / 2 - b[2]));
      const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let j = 0; j <= n; j++) {
        const q = n ? j / n : 0, x = Math.round(ax + (bx - ax) * q), y = Math.round(ay + (by - ay) * q);
        if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
        if (da + (db - da) * q + bias >= dep[y * size + x]) put(x, y, c);
      }
    }
    for (const [x, y, r, c1, c2] of sparks) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const water = [hex("#1e3a7a"), hex("#2a63c0"), hex("#2f74d2"), hex("#3f95e8"), hex("#7cc4ff")];
  const stone = ramp("#9298b0", 0.55), pebble = ramp("#62657f"), leafA = ramp("#35a257"), leafB = ramp("#6fd36a", 0.4);
  const white = hex("#ffffff"), foam = hex("#c8ecff"), spray = hex("#7cc4ff");

  function build(t, S) {
    const g = (t + 28) % N;
    // 青い水面
    S.cyl(0, 0, 0, 6, 29, 29, water, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x, y) > 26.6 ? ramp("#2a63c0") : null));
    for (let k = 0; k < 12; k++) {
      const x = -18 + (k * 17) % 37 + Math.sin(t / N * TAU * 2 + k) * 1.6, y = -18 + (k * 23) % 37;
      S.line([[x, y, 6.2], [x + 3, y - 3, 6.2]], k % 3 ? spray : foam);
    }
    // 三度の水切り（右奥から左手前へ）
    const hits = [[13, -12], [0, 2], [-12, 13]], times = [8, 22, 34];
    hits.forEach(([hx, hy], k) => {
      const age = (g - times[k] + N) % N;
      if (age < 26) {
        for (const m of [1, 0.55]) {
          if (m < 1 && age < 5) continue;
          const R = (3 + age * 0.33) * m;
          for (let i = 0; i < 40; i++) {
            if (age > 18 && i % 4 > 1) continue;
            const a = i / 40 * TAU, b = (i + 1) / 40 * TAU;
            S.line([[hx + Math.cos(a) * R, hy + Math.sin(a) * R, 6.4], [hx + Math.cos(b) * R, hy + Math.sin(b) * R, 6.4]], m === 1 && age < 14 ? white : foam, 2);
          }
        }
      }
      if (age < 6) {
        const h = [5, 8, 9, 8, 6, 3][age];
        for (let s = -2; s <= 2; s++) {
          const p = [hx + s * (1.4 + age * 0.4), hy - s * (1.4 + age * 0.4), 6 + h - Math.abs(s) * 2];
          S.dot(p, white, 8); S.dot([p[0], p[1], p[2] - 1.4], foam, 8);
          if (!(s % 2)) S.dot([p[0], p[1], p[2] - 2.8], spray, 8);
        }
      }
    });
    // 平たい石
    const route = [[0, 22, -24, 30], [8, 13, -12, 9], [22, 0, 2, 9], [34, -12, 13, 9], [48, -18, 18, 22]];
    const hop = [0, 16, 13, 10];
    const at = u => {
      u = ((u % N) + N) % N;
      let k = 0;
      while (k < 3 && u >= route[k + 1][0]) k++;
      const p = route[k], q = route[k + 1], s = (u - p[0]) / (q[0] - p[0]);
      if (k === 0) return [p[1] + (q[1] - p[1]) * s, p[2] + (q[2] - p[2]) * s, p[3] + (q[3] - p[3]) * s * s];
      return [p[1] + (q[1] - p[1]) * s, p[2] + (q[2] - p[2]) * s, p[3] + (q[3] - p[3]) * s + Math.sin(s * Math.PI) * hop[k]];
    };
    const p = at(g);
    for (let k = 1; k <= 5; k++) {
      const q = at(g - k * 1.2);
      if (Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) < 28) S.dot([q[0] + 2, q[1] - 2, q[2]], k < 3 ? white : spray, 20);
    }
    S.ell(p[0], p[1], p[2] + 2, 6.6, 6.6, 3, stone);
    // 草と小石
    S.rod([-20, 6, 5], [-24, 6, 17], 1.3, 0.3, leafA);
    S.rod([-19, 9, 5], [-19, 10, 20], 1.3, 0.3, leafB);
    S.rod([-17, 12, 5], [-13, 15, 14], 1.2, 0.3, leafA);
    S.ell(-18, 14, 6.6, 6, 5, 3.4, pebble);
    S.ell(-11, 21, 6.4, 3.4, 3.4, 2.2, stone);
    S.ell(22, 7, 6.6, 4.6, 4.4, 3, pebble);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return stone_skipping_iso;
},
function(){
const hopscotch_iso = (() => {
  // けんけんぱの輪　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, K = 0.729, OX = 40, OY = 42.2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), edge = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 18, 52], L = [255, 246, 222];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  function unit(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function basis(a, n) { // 列 = [横, 法線, 軸] の回転行列
    const d = a[0] * n[0] + a[1] * n[1] + a[2] * n[2];
    const m = unit([n[0] - a[0] * d, n[1] - a[1] * d, n[2] - a[2] * d]);
    const b = [m[1] * a[2] - m[2] * a[1], m[2] * a[0] - m[0] * a[2], m[0] * a[1] - m[1] * a[0]];
    return [b[0], m[0], a[0], b[1], m[1], a[1], b[2], m[2], a[2]];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], sparks = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = S.w(o.c);
    prims.push(o);
  }
  function solid(pl, pts, mat, pat) {
    let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); }
    add(0, { pl, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2, mat, pat });
  }
  function own(M, t, k, o) {
    const m = curM, v = curT;
    curM = M; curT = t; add(k, o); curM = m; curT = v;
  }
  const S = {
    // 以降の立体を pivot 中心に回転し、move だけ平行移動する（引数なしで解除）
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    w(p) { if (!curM) return p; const q = mv(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 凸多角形の角柱。axis = 押し出し方向。pts は z:[x,y] / y:[x,z] / x:[y,z]
    prism(axis, a0, a1, pts, mat, pat) {
      const ax = "xyz".indexOf(axis), u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2, n = pts.length;
      let area = 0;
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
      const P = area < 0 ? pts.slice().reverse() : pts, pl = [], corners = [];
      for (let i = 0; i < n; i++) {
        const p = P[i], q = P[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        const f = [0, 0, 0, 0];
        f[u] = (q[1] - p[1]) / l; f[v] = -(q[0] - p[0]) / l; f[3] = f[u] * p[0] + f[v] * p[1];
        pl.push(...f);
        for (const a of [a0, a1]) { const c = [0, 0, 0]; c[u] = p[0]; c[v] = p[1]; c[ax] = a; corners.push(c); }
      }
      const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0];
      hi[ax] = 1; lo[ax] = -1;
      pl.push(...hi, ...lo);
      solid(pl, corners, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(p0, p1, r0, r1, mat, pat) { // 2点を結ぶ円柱（pat の z は軸方向の距離）
      const a = S.w(p0), b = S.w(p1), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.01, u = unit(d);
      own(basis(u, Math.abs(u[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]), a, 1,
        { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat });
    },
    leaf(p0, p1, w, th, nrm, mat, pat) { // 2点を結ぶ平たい楕円体（nrm は面の向き）
      const a = S.w(p0), b = S.w(p1), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], h = Math.hypot(d[0], d[1], d[2]) / 2 || 0.5;
      own(basis(unit(d), curM ? mv(curM, nrm) : nrm), [a[0] + d[0] / 2, a[1] + d[1] / 2, a[2] + d[2] / 2], 2,
        { c: [0, 0, 0], e: [w, th, h], r: Math.max(w, th, h), mat, pat });
    },
    tube(pts, r, mat, pat) {
      for (let i = 0; i < pts.length; i++) {
        if (i) S.rod(pts[i - 1], pts[i], r, r, mat, pat);
        S.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat, pat);
      }
    },
    line(pts, c, bias) { const q = pts.map(S.w); for (let i = 1; i < q.length; i++) marks.push([q[i - 1], q[i], c, bias === undefined ? 1.5 : bias]); },
    dot(p, c, bias) { const q = S.w(p); marks.push([q, q, c, bias === undefined ? 1.5 : bias]); },
    spark(p, r, c1, c2) {
      const q = S.w(p);
      sparks.push([Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) / 2 - q[2])), r, c1, c2 === undefined ? c1 : c2]);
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(t) {
    prims = []; marks = []; sparks = []; curM = null; curT = null;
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
            const q = p.pat(hlx, hly, hlz, nx, ny, nz);
            if (q === false) continue; // false は切り抜き
            r = q || r;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          edge[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の立体の縁の濃い線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, R = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[L] || col[R] || col[U] || col[D] ? OUT : 0; continue; }
        const d = dep[i] + 6;
        px[i] = (oid[L] !== oid[i] && dep[L] > d) || (oid[R] !== oid[i] && dep[R] > d) ||
                (oid[U] !== oid[i] && dep[U] > d) || (oid[D] !== oid[i] && dep[D] > d) ? edge[i] : col[i];
      }
    }
    // 細い線・点（奥行きを見て重ねる）
    for (const [a, b, c, bias] of marks) {
      const ax = Math.floor(OX + K * (a[0] - a[1])), ay = Math.floor(OY + K * ((a[0] + a[1]) / 2 - a[2]));
      const bx = Math.floor(OX + K * (b[0] - b[1])), by = Math.floor(OY + K * ((b[0] + b[1]) / 2 - b[2]));
      const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let j = 0; j <= n; j++) {
        const q = n ? j / n : 0, x = Math.round(ax + (bx - ax) * q), y = Math.round(ay + (by - ay) * q);
        if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
        if (da + (db - da) * q + bias >= dep[y * size + x]) put(x, y, c);
      }
    }
    for (const [x, y, r, c1, c2] of sparks) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const soil = ramp("#9298b0", 0.5), grit = ramp("#62657f"), gritHi = ramp("#c4cbdc", 0.5);
  const chalk = flat("#ffffff"), chalk2 = flat("#eef3fb"), gold = flat("#ffcb3d"), goldHi = flat("#fff3a6"), pink = flat("#ff96b0"), pinkHi = flat("#ffc6d4");
  const stone = ramp("#c4cbdc", 0.6), stick = ramp("#7cc4ff", 0.4), stickTip = ramp("#f6f1f0", 0.3);

  function build(t, S) {
    const step = Math.floor(t / 8) % 6;
    const rings = [[[0, 23]], [[0, 8]], [[-7.4, -7], [7.4, -7]], [[0, -22]]];
    const feet = [];
    rings.forEach((group, k) => {
      if (step < k) return;
      const now = step === k;
      for (const [x, y] of group) feet.push([k === 3 ? x - 2 : x, y, now]);
    });
    S.box(0, 0, 3, 17, 31, 3, soil, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return null;
      for (const [fx, fy, now] of feet) {
        const dx = x - fx, dy = y - fy;
        const sole = Math.hypot(dx / 2.4, (dy - 0.8) / 3.6) < 1;
        const toes = Math.hypot(dx + 2, dy + 4) < 1.2 || Math.hypot(dx, dy + 4.6) < 1 || Math.hypot(dx - 2, dy + 4) < 1;
        if (sole || toes) return now ? (Math.hypot(dx + 0.6, dy) < 1.2 ? goldHi : gold) : (Math.hypot(dx + 0.6, dy) < 1.2 ? pinkHi : pink);
      }
      for (let k = 0; k < rings.length; k++) {
        for (const [cx, cy] of rings[k]) {
          const r = Math.hypot(x - cx, y - cy);
          if (r < 7.2 && r > 5.5) {
            if (step === k) return r > 6.4 ? gold : goldHi;
            return Math.floor(Math.atan2(y - cy, x - cx) * 9) % 7 ? chalk : chalk2;
          }
        }
      }
      const h = (((Math.floor(x) * 37 + Math.floor(y) * 91 + Math.floor(x) * Math.floor(y) % 13 * 7) % 29) + 29) % 29;
      return h === 0 ? gritHi : h < 3 ? grit : null;
    });
    // 置いた小石とチョーク
    S.ell(6, -23, 8.2, 3.8, 3.8, 2.6, stone);
    S.rod([13, 22, 7.6], [13, 13, 7.6], 1.7, 1.7, stick);
    S.ell(13, 13, 7.6, 1.6, 1.6, 1.6, stickTip);
    if (t % 8 < 4) {
      for (const [cx, cy] of rings[step < 4 ? step : 3]) {
        if (step > 3) break;
        S.spark([cx - 8, cy + 6, 11], 2, hex("#ffffff"), hex("#ffcb3d"));
        S.spark([cx + 8, cy - 6, 11], 1, hex("#fff3a6"));
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return hopscotch_iso;
},
function(){
const tug_of_war_iso = (() => {
  // 綱引きの大綱　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, K = 0.782, OX = 45.9, OY = 48.6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), edge = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 18, 52], L = [255, 246, 222];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  function unit(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function basis(a, n) { // 列 = [横, 法線, 軸] の回転行列
    const d = a[0] * n[0] + a[1] * n[1] + a[2] * n[2];
    const m = unit([n[0] - a[0] * d, n[1] - a[1] * d, n[2] - a[2] * d]);
    const b = [m[1] * a[2] - m[2] * a[1], m[2] * a[0] - m[0] * a[2], m[0] * a[1] - m[1] * a[0]];
    return [b[0], m[0], a[0], b[1], m[1], a[1], b[2], m[2], a[2]];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], sparks = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = S.w(o.c);
    prims.push(o);
  }
  function solid(pl, pts, mat, pat) {
    let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); }
    add(0, { pl, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2, mat, pat });
  }
  function own(M, t, k, o) {
    const m = curM, v = curT;
    curM = M; curT = t; add(k, o); curM = m; curT = v;
  }
  const S = {
    // 以降の立体を pivot 中心に回転し、move だけ平行移動する（引数なしで解除）
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    w(p) { if (!curM) return p; const q = mv(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 凸多角形の角柱。axis = 押し出し方向。pts は z:[x,y] / y:[x,z] / x:[y,z]
    prism(axis, a0, a1, pts, mat, pat) {
      const ax = "xyz".indexOf(axis), u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2, n = pts.length;
      let area = 0;
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
      const P = area < 0 ? pts.slice().reverse() : pts, pl = [], corners = [];
      for (let i = 0; i < n; i++) {
        const p = P[i], q = P[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        const f = [0, 0, 0, 0];
        f[u] = (q[1] - p[1]) / l; f[v] = -(q[0] - p[0]) / l; f[3] = f[u] * p[0] + f[v] * p[1];
        pl.push(...f);
        for (const a of [a0, a1]) { const c = [0, 0, 0]; c[u] = p[0]; c[v] = p[1]; c[ax] = a; corners.push(c); }
      }
      const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0];
      hi[ax] = 1; lo[ax] = -1;
      pl.push(...hi, ...lo);
      solid(pl, corners, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(p0, p1, r0, r1, mat, pat) { // 2点を結ぶ円柱（pat の z は軸方向の距離）
      const a = S.w(p0), b = S.w(p1), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.01, u = unit(d);
      own(basis(u, Math.abs(u[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]), a, 1,
        { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat });
    },
    leaf(p0, p1, w, th, nrm, mat, pat) { // 2点を結ぶ平たい楕円体（nrm は面の向き）
      const a = S.w(p0), b = S.w(p1), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], h = Math.hypot(d[0], d[1], d[2]) / 2 || 0.5;
      own(basis(unit(d), curM ? mv(curM, nrm) : nrm), [a[0] + d[0] / 2, a[1] + d[1] / 2, a[2] + d[2] / 2], 2,
        { c: [0, 0, 0], e: [w, th, h], r: Math.max(w, th, h), mat, pat });
    },
    tube(pts, r, mat, pat) {
      for (let i = 0; i < pts.length; i++) {
        if (i) S.rod(pts[i - 1], pts[i], r, r, mat, pat);
        S.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat, pat);
      }
    },
    line(pts, c, bias) { const q = pts.map(S.w); for (let i = 1; i < q.length; i++) marks.push([q[i - 1], q[i], c, bias === undefined ? 1.5 : bias]); },
    dot(p, c, bias) { const q = S.w(p); marks.push([q, q, c, bias === undefined ? 1.5 : bias]); },
    spark(p, r, c1, c2) {
      const q = S.w(p);
      sparks.push([Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) / 2 - q[2])), r, c1, c2 === undefined ? c1 : c2]);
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(t) {
    prims = []; marks = []; sparks = []; curM = null; curT = null;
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
            const q = p.pat(hlx, hly, hlz, nx, ny, nz);
            if (q === false) continue; // false は切り抜き
            r = q || r;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          edge[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の立体の縁の濃い線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, R = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[L] || col[R] || col[U] || col[D] ? OUT : 0; continue; }
        const d = dep[i] + 6;
        px[i] = (oid[L] !== oid[i] && dep[L] > d) || (oid[R] !== oid[i] && dep[R] > d) ||
                (oid[U] !== oid[i] && dep[U] > d) || (oid[D] !== oid[i] && dep[D] > d) ? edge[i] : col[i];
      }
    }
    // 細い線・点（奥行きを見て重ねる）
    for (const [a, b, c, bias] of marks) {
      const ax = Math.floor(OX + K * (a[0] - a[1])), ay = Math.floor(OY + K * ((a[0] + a[1]) / 2 - a[2]));
      const bx = Math.floor(OX + K * (b[0] - b[1])), by = Math.floor(OY + K * ((b[0] + b[1]) / 2 - b[2]));
      const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let j = 0; j <= n; j++) {
        const q = n ? j / n : 0, x = Math.round(ax + (bx - ax) * q), y = Math.round(ay + (by - ay) * q);
        if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
        if (da + (db - da) * q + bias >= dep[y * size + x]) put(x, y, c);
      }
    }
    for (const [x, y, r, c1, c2] of sparks) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const rope = ramp("#d08c45"), ropeHi = ramp("#ecbb72", 0.45), ropeD = ramp("#7a3f22"), sand = ramp("#d08c45", 0.45), sandD = ramp("#a8602c"), line = ramp("#f6f1f0", 0.3);
  const ribbon = ramp("#d02432"), ribbonD = ramp("#a3162a"), skin = ramp("#ffd0a8", 0.44), blue = ramp("#2a63c0"), red = ramp("#c01e30");

  function build(t, S) {
    const ph = t / N * TAU;
    const dx = Math.sin(ph * 2) * 5.4, strain = Math.sin(ph * 4);
    const sag = x => Math.sin((x + 27) / 54 * Math.PI) * (2 - Math.abs(strain) * 2);
    // 地面
    S.cyl(0, 0, 0, 3, 24, 24, sand, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return sandD;
      if (Math.abs(x) < 0.9) return line;
      return (((Math.floor(x * 0.8) * 11 + Math.floor(y * 0.8) * 7) % 17) + 17) % 17 === 0 ? sandD : null;
    });
    // 大綱（ねじれ模様が引かれて動く）
    const twist = (ox) => (x, y, z) => {
      const u = (((z + ox - dx + Math.atan2(y, x) * 2.6) % 8) + 8) % 8;
      return u < 1.6 ? ropeD : u < 4.4 ? ropeHi : null;
    };
    const xs = [-30, -18, -6, 6, 18, 30];
    for (let i = 0; i < 5; i++) {
      const a = [xs[i], 0, 19 - sag(xs[i])], b = [xs[i + 1], 0, 19 - sag(xs[i + 1])];
      S.rod(a, b, 4.6, 4.6, rope, twist(xs[i] + 30));
    }
    S.ell(-30, 0, 19, 4.6, 4.6, 4.6, ropeD);
    S.ell(30, 0, 19, 4.6, 4.6, 4.6, ropeD);
    // 赤いリボン
    const rz = 19 - sag(dx), wave = Math.sin(ph * 6) * 1.8;
    S.rod([dx - 3, 0, rz], [dx + 3, 0, rz], 5.8, 5.8, ribbon);
    S.leaf([dx - 1, 5.4, rz - 1], [dx - 6 - wave, 9, 3.4], 2.4, 1, [0, 1, 0], ribbonD);
    S.leaf([dx + 1, 5.4, rz - 1], [dx + 6 - wave, 9, 3.4], 2.4, 1, [0, 1, 0], ribbon);
    // 握る手と袖
    for (const s of [-1, 1]) {
      const hx = s * 19 + dx * 0.4, hz = 19 - sag(hx);
      for (let k = 0; k < 4; k++) {
        const x = hx - 4.8 + k * 3.2;
        S.tube([[x, -4, hz + 4], [x, 1, hz + 6.4], [x, 5.4, hz + 2], [x, 5, hz - 3]], 1.6, skin);
      }
      S.rod([hx - 5, 4, hz - 4], [hx + 5, 4, hz - 4], 2.4, 2.4, skin);
      S.rod([hx - s * 2, 4.6, hz - 3], [hx - s * 5, 6, hz + 1], 2.4, 1.9, skin);
      S.rod([hx + s * 2, 4, hz - 3], [s * 24, 14, 10], 3.6, 4, skin);
      S.rod([s * 23.4, 12.6, 11], [s * 27, 20, 6], 5, 5.6, s < 0 ? blue : red);
      if (Math.abs(strain) > 0.7) {
        for (const p of [[hx - 3, 0, hz + 13], [hx + s * 5, 0, hz + 12]]) { S.dot(p, hex("#7cc4ff"), 10); S.dot([p[0], p[1], p[2] - 1.4], hex("#3f95e8"), 10); }
      }
    }
    // 砂ぼこり
    for (let k = 0; k < 12; k++) {
      const u = (t + k * 5) % 16, s = k % 2 ? 1 : -1;
      const x = s * (8 + (k % 3) * 4 + u * 0.6), y = 10 + (k % 4) * 3, z = 4 + Math.sin(u / 16 * Math.PI) * (5 + k % 4);
      S.dot([x, y, z], hex(u < 6 ? "#ecbb72" : "#d08c45"), 5);
      if (u < 8) { S.dot([x + 1, y - 1, z], hex("#d08c45"), 5); S.dot([x, y, z - 1], hex("#a8602c"), 5); }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tug_of_war_iso;
},
function(){
const beetle_wrestling_iso = (() => {
  // 虫相撲の丸太土俵　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, K = 0.895, OX = 40.9, OY = 59.2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), edge = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 18, 52], L = [255, 246, 222];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  function unit(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function basis(a, n) { // 列 = [横, 法線, 軸] の回転行列
    const d = a[0] * n[0] + a[1] * n[1] + a[2] * n[2];
    const m = unit([n[0] - a[0] * d, n[1] - a[1] * d, n[2] - a[2] * d]);
    const b = [m[1] * a[2] - m[2] * a[1], m[2] * a[0] - m[0] * a[2], m[0] * a[1] - m[1] * a[0]];
    return [b[0], m[0], a[0], b[1], m[1], a[1], b[2], m[2], a[2]];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], sparks = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = S.w(o.c);
    prims.push(o);
  }
  function solid(pl, pts, mat, pat) {
    let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); }
    add(0, { pl, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2, mat, pat });
  }
  function own(M, t, k, o) {
    const m = curM, v = curT;
    curM = M; curT = t; add(k, o); curM = m; curT = v;
  }
  const S = {
    // 以降の立体を pivot 中心に回転し、move だけ平行移動する（引数なしで解除）
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    w(p) { if (!curM) return p; const q = mv(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 凸多角形の角柱。axis = 押し出し方向。pts は z:[x,y] / y:[x,z] / x:[y,z]
    prism(axis, a0, a1, pts, mat, pat) {
      const ax = "xyz".indexOf(axis), u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2, n = pts.length;
      let area = 0;
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
      const P = area < 0 ? pts.slice().reverse() : pts, pl = [], corners = [];
      for (let i = 0; i < n; i++) {
        const p = P[i], q = P[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        const f = [0, 0, 0, 0];
        f[u] = (q[1] - p[1]) / l; f[v] = -(q[0] - p[0]) / l; f[3] = f[u] * p[0] + f[v] * p[1];
        pl.push(...f);
        for (const a of [a0, a1]) { const c = [0, 0, 0]; c[u] = p[0]; c[v] = p[1]; c[ax] = a; corners.push(c); }
      }
      const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0];
      hi[ax] = 1; lo[ax] = -1;
      pl.push(...hi, ...lo);
      solid(pl, corners, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(p0, p1, r0, r1, mat, pat) { // 2点を結ぶ円柱（pat の z は軸方向の距離）
      const a = S.w(p0), b = S.w(p1), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.01, u = unit(d);
      own(basis(u, Math.abs(u[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]), a, 1,
        { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat });
    },
    leaf(p0, p1, w, th, nrm, mat, pat) { // 2点を結ぶ平たい楕円体（nrm は面の向き）
      const a = S.w(p0), b = S.w(p1), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], h = Math.hypot(d[0], d[1], d[2]) / 2 || 0.5;
      own(basis(unit(d), curM ? mv(curM, nrm) : nrm), [a[0] + d[0] / 2, a[1] + d[1] / 2, a[2] + d[2] / 2], 2,
        { c: [0, 0, 0], e: [w, th, h], r: Math.max(w, th, h), mat, pat });
    },
    tube(pts, r, mat, pat) {
      for (let i = 0; i < pts.length; i++) {
        if (i) S.rod(pts[i - 1], pts[i], r, r, mat, pat);
        S.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat, pat);
      }
    },
    line(pts, c, bias) { const q = pts.map(S.w); for (let i = 1; i < q.length; i++) marks.push([q[i - 1], q[i], c, bias === undefined ? 1.5 : bias]); },
    dot(p, c, bias) { const q = S.w(p); marks.push([q, q, c, bias === undefined ? 1.5 : bias]); },
    spark(p, r, c1, c2) {
      const q = S.w(p);
      sparks.push([Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) / 2 - q[2])), r, c1, c2 === undefined ? c1 : c2]);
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(t) {
    prims = []; marks = []; sparks = []; curM = null; curT = null;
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
            const q = p.pat(hlx, hly, hlz, nx, ny, nz);
            if (q === false) continue; // false は切り抜き
            r = q || r;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          edge[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の立体の縁の濃い線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, R = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[L] || col[R] || col[U] || col[D] ? OUT : 0; continue; }
        const d = dep[i] + 6;
        px[i] = (oid[L] !== oid[i] && dep[L] > d) || (oid[R] !== oid[i] && dep[R] > d) ||
                (oid[U] !== oid[i] && dep[U] > d) || (oid[D] !== oid[i] && dep[D] > d) ? edge[i] : col[i];
      }
    }
    // 細い線・点（奥行きを見て重ねる）
    for (const [a, b, c, bias] of marks) {
      const ax = Math.floor(OX + K * (a[0] - a[1])), ay = Math.floor(OY + K * ((a[0] + a[1]) / 2 - a[2]));
      const bx = Math.floor(OX + K * (b[0] - b[1])), by = Math.floor(OY + K * ((b[0] + b[1]) / 2 - b[2]));
      const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let j = 0; j <= n; j++) {
        const q = n ? j / n : 0, x = Math.round(ax + (bx - ax) * q), y = Math.round(ay + (by - ay) * q);
        if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
        if (da + (db - da) * q + bias >= dep[y * size + x]) put(x, y, c);
      }
    }
    for (const [x, y, r, c1, c2] of sparks) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const bark = ramp("#7a3f22"), barkD = ramp("#4a2418", 0.4), wood = ramp("#ecbb72", 0.45), ringC = ramp("#a8602c"), leaf = ramp("#35a257");
  const brown = ramp("#a8602c"), brownD = ramp("#7a3f22"), black = ramp("#4a3a62", 0.62), blackHi = ramp("#6c5a8a"), leg = ramp("#2e2440", 0.4), legB = ramp("#4a2418", 0.4);
  const eye = flat("#ffffff"), shine = hex("#ecbb72"), shineB = hex("#c4cbdc");

  function build(t, S) {
    const ph = t / N * TAU;
    const push = Math.sin(ph * 4) * 1.4;
    const up = t >= 16 && t < 36 ? Math.sin((t - 16) / 20 * Math.PI) * 11 : 0;
    // 丸太の土俵
    const Z = 12;
    S.rod([-27, 0, Z], [25, 0, Z], 12, 12, bark, (x, y, z) => {
      if (z < 0.1 || z > 51.9) return null;
      const a = Math.atan2(y, x) * 9;
      return (((Math.floor(a) * 5 + Math.floor((z + Math.floor(a) * 7) / 7)) % 4) + 4) % 4 === 0 ? barkD : null;
    });
    S.rod([25, 0, Z], [26, 0, Z], 11, 11, wood, (x, y) => {
      const r = Math.hypot(x, y);
      return r > 9.6 ? bark : Math.abs(r - 7) < 0.6 || Math.abs(r - 3.6) < 0.6 || r < 1 ? ringC : null;
    });
    S.tube([[14, 9, 12], [17, 14, 9], [20, 15, 8]], 1.3, barkD);
    S.leaf([16, 14, 9], [24, 16, 6], 3, 1, [0, 0.4, 1], leaf);
    const top = Z + 12;
    // カブトムシ（左）
    const lx = -12 + push;
    for (const s of [-1, 1]) for (const [a, b] of [[-5, -8], [0, 0], [5, 8]]) {
      S.tube([[lx + a, s * 4, top + 5], [lx + b, s * 8, top + 4], [lx + b * 1.15, s * 9.6, top - 2.4]], 1.1, legB);
    }
    S.ell(lx - 3, 0, top + 7, 9, 7.6, 6.4, brown);
    S.line([[lx - 11, 0, top + 11], [lx - 6, 0, top + 13.6], [lx, 0, top + 13]], hex("#4a2418"), 4);
    S.line([[lx - 9, 4, top + 11.6], [lx - 3, 4.6, top + 12.6]], shine, 6);
    S.ell(lx + 5, 0, top + 7, 4.8, 5.8, 4.8, brownD);
    S.ell(lx + 8, 3.8, top + 7.6, 1.5, 1.5, 1.5, black);
    S.dot([lx + 8.4, 4.6, top + 8.6], hex("#ffffff"), 5);
    const hz = top + 19 + up * 0.3;
    S.tube([[lx + 8.6, 0, top + 6], [lx + 13, 0, top + 10], [lx + 11.4, 0, hz]], 1.5, brownD);
    S.rod([lx + 11.4, 0, hz], [lx + 8, 2, hz + 4], 1.4, 0.6, brown);
    S.rod([lx + 11.4, 0, hz], [lx + 14.4, -2, hz + 4], 1.4, 0.6, brown);
    // クワガタ（右）
    const rx = 13 + push, rz = top + up;
    for (const s of [-1, 1]) for (const [a, b] of [[-5, -8], [0, 0], [5, 8]]) {
      S.tube([[rx + a, s * 4, rz + 4.4], [rx + b, s * 8.4, rz + 3], [rx + b * 1.15 + (up ? 2 : 0), s * 10, up ? rz - 2 : top - 2.4]], 1.1, leg);
    }
    S.ell(rx + 3, 0, rz + 6, 8.4, 7.4, 5.4, black);
    S.line([[rx - 1, 0, rz + 11.6], [rx + 6, 0, rz + 11.4], [rx + 11, 0, rz + 8]], hex("#9298b0"), 4);
    S.line([[rx + 1, 4, rz + 10.4], [rx + 7, 4.4, rz + 9.8]], shineB, 6);
    S.ell(rx - 6, 0, rz + 5.4, 4.6, 6, 4.2, blackHi);
    S.ell(rx - 7, 4.4, rz + 6.4, 1.4, 1.4, 1.4, eye);
    S.dot([rx - 7, 5.6, rz + 6.6], hex("#251728"), 5);
    for (const s of [-1, 1]) {
      S.tube([[rx - 9, s * 3, rz + 6], [rx - 13, s * 7, rz + 7.6], [rx - 17, s * 5, rz + 7], [rx - 19, s * 1.6, rz + 6]], 1.4, black);
    }
    if (up > 6) {
      S.spark([0, 0, top + 27], 3, hex("#ffffff"), hex("#ffcb3d"));
      S.spark([-18, 0, top + 24], 1, hex("#ffffff"), hex("#fff3a6"));
      for (const x of [8, 13, 18]) { S.dot([x, 8, top + 1], hex("#c4cbdc"), 6); S.dot([x, 8, top + 2 + (t % 2)], hex("#eef3fb"), 6); }
    } else if (Math.abs(push) > 0.6) {
      S.spark([0, 4, top + 9], 2, hex("#fff3a6"), hex("#ffcb3d"));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return beetle_wrestling_iso;
}
]);
