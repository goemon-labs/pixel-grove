window.pixelBatch("5001-iso",[
function(){
const suzaku_bird_iso = (() => {
  // 南天の守護鳥・朱雀　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, K = 0.972, OX = 39, OY = 68.2;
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

  const red = ramp("#d02432"), deep = ramp("#a3162a"), orange = ramp("#f47a24"), gold = ramp("#ffcb3d"), blue = ramp("#1e3a7a"), lit = ramp("#3f95e8", 0.3);
  const eyeC = flat("#251728"), white = flat("#ffffff"), pale = hex("#fff3a6"), fire = hex("#ff9c32"), ember = hex("#ec3d3c");

  function build(t, S) {
    const ph = t / N * TAU, flap = Math.sin(ph * 2), bob = Math.sin(ph * 2 + 1.2);
    const on = Math.floor(t / 8) % 3;
    S.xf(Rz(-0.34)); // 両翼が見えるように少し向きを振る
    // 三条の尾羽
    [-1, 0, 1].forEach((s, k) => {
      const sw = Math.sin(ph * 2 - k * 1.4) * 2;
      const tip = [s * 17 + sw, k === 1 ? -5 : -3, k === 1 ? -1 : 3];
      const mid = [s * 7 - sw * 0.5, -8, 11];
      S.tube([[s * 2, -3, 21 + bob], mid, tip], 1.5, k === 1 ? red : deep);
      S.line([[s * 2, -1.4, 21 + bob], [mid[0], -6.4, 11], [tip[0], tip[1] + 1.6, tip[2]]], fire, 2);
      const n = [0.2, 1, 0.3];
      S.leaf([tip[0], tip[1], tip[2] + 5], [tip[0], tip[1], tip[2] - 5], 4.6, 1.6, n, red,
        (x, y, z) => {
          const d = Math.hypot(x / 4.6, z / 5);
          if (d < 0.34) return k === on ? lit : blue;
          if (d < 0.68) return k === on ? flat("#fff3a6") : gold;
        });
      if (k === on) S.spark([tip[0] + 4, tip[1] + 2, tip[2] + 6], 2, pale, fire);
    });
    // 翼（羽を1枚ずつ重ねる）
    for (const s of [-1, 1]) {
      const up = flap * 6;
      const root = [s * 4, -1, 28 + bob];
      const tips = [[s * 23, -5, 48 + up], [s * 27, -4, 40 + up * 0.9], [s * 27, -3, 32 + up * 0.7], [s * 23, -2, 25 + up * 0.5], [s * 16, -1, 20 + up * 0.3]];
      tips.forEach((tp, i) => {
        S.leaf(root, tp, 3.8, 1.2, [0, 1, 0], i % 2 ? deep : red,
          (x, y, z) => (Math.abs(x) < 0.8 ? orange : null));
      });
      S.leaf(root, [s * 18, 0.5, 38 + up * 0.7], 4.2, 1.5, [0, 1, 0], orange);
      S.leaf(root, [s * 13, 1.5, 31 + up * 0.4], 3, 1.6, [0, 1, 0], gold);
    }
    // 胴・胸・首・頭
    S.ell(0, 0, 25 + bob, 6.4, 6, 9, red);
    S.ell(0, 3, 24 + bob, 4.2, 4.4, 6, orange, (x, y, z) => (Math.abs(x) % 3 < 1 && z % 3 < 1 ? gold : null));
    S.rod([0, 1, 30 + bob], [0, 3, 39 + bob], 3.6, 3, red);
    S.ell(0, 3.6, 41 + bob, 5.4, 5.4, 5, red);
    // くちばし
    S.rod([0, 8, 41 + bob], [0, 14, 38 + bob], 2.4, 0.3, gold);
    // 目
    for (const p of [[3.4, 7.6, 42.4], [5, 4.8, 42.4]]) {
      S.ell(p[0], p[1], p[2] + bob, 1.3, 1.3, 1.5, eyeC);
    }
    S.dot([3.6, 9, 43.4 + bob], hex("#ffffff"), 3);
    // 冠羽
    S.tube([[0, 2, 45 + bob], [-2, -1, 50 + bob], [-7, -3, 51 + bob]], 1, gold);
    S.tube([[0, 1, 45 + bob], [1, -3, 49 + bob], [-1, -7, 49 + bob]], 1, orange);
    S.tube([[1, 3, 45 + bob], [4, 2, 49 + bob], [3, -1, 52 + bob]], 0.9, orange);
    // 火の粉
    for (let k = 0; k < 10; k++) {
      const u = (t + k * 11) % 24;
      const x = -24 + (k * 23) % 49 + Math.sin(u / 4 + k) * 2, z = 4 + u * 1.7 + (k % 3) * 4;
      const c = u < 8 ? pale : u < 16 ? fire : ember;
      S.dot([x, 4 - (k % 4) * 3, z], c, 4);
      if (u < 12) S.dot([x, 4 - (k % 4) * 3, z - 1], fire, 4);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return suzaku_bird_iso;
},
function(){
const mothman_iso = (() => {
  // 赤い眼の蛾人モスマン　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, K = 0.907, OX = 36.8, OY = 67.7;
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

  const wingLo = ramp("#62657f"), wingHi = ramp("#9298b0"), vein = ramp("#3b3a55"), pale = ramp("#c4cbdc");
  const fur = ramp("#4a3a62", 0.6), limb = ramp("#2e2440", 0.5), socket = flat("#6e0f1e"), red = flat("#d02432"), glowC = flat("#ff6a58"), core = flat("#ffcf6a"), white = flat("#ffffff");

  function build(t, S) {
    const open = 0.5 - 0.5 * Math.cos(t / N * TAU);
    const w = 0.66 + 0.34 * open, lift = (open - 0.5) * 7;
    for (const s of [-1, 1]) {
      const pivot = [s * 3, -5, 28], at = mv(Rz(-0.34), pivot);
      S.xf(Rz(-0.34 - s * (1 - open) * 0.12), pivot, [at[0] - pivot[0], at[1] - pivot[1], 0]);
      const X = v => s * (3 + (v - 3) * w);
      const upper = [[X(3), 31], [X(13), 45 + lift], [X(27), 49 + lift], [X(29), 40 + lift], [X(24), 29], [X(10), 27]];
      S.prism("y", -6, -4.6, upper, wingHi, (x, y, z) => {
        const ex = Math.hypot(x - X(21), z - 40 - lift);
        if (ex < 1.8) return pale;
        if (ex < 3.8) return vein;
        for (const [ax, az] of [[27, 47 + lift], [28, 33 + lift], [16, 28]]) {
          const bx = X(ax) - s * 3, bz = az - 31, k = Math.max(0, Math.min(1, ((x - s * 3) * bx + (z - 31) * bz) / (bx * bx + bz * bz)));
          if (Math.hypot(x - s * 3 - bx * k, z - 31 - bz * k) < 0.7) return wingLo;
        }
      });
      const lower = [[X(3), 28], [X(16), 29], [X(24), 18], [X(17), 9], [X(8), 8], [X(3), 18]];
      S.prism("y", -7, -5.8, lower, wingLo, (x, y, z) => (Math.hypot(x - X(15), z - 17) < 2.6 ? vein : null));
    }
    S.xf(Rz(-0.34)); // 両翼が見えるように少し向きを振る
    // 脚
    for (const s of [-1, 1]) {
      S.rod([s * 3, 0, 18], [s * 5, 0, 4], 2.8, 1.7, limb);
      S.ell(s * 5.4, 2, 3, 2, 3.4, 1.4, limb);
    }
    // 胴と腕
    S.ell(0, 0, 25, 7.6, 6, 11, fur, (x, y, z) => ((Math.floor(z) + Math.floor(Math.abs(x) * 0.7)) % 6 === 0 ? limb : null));
    for (const s of [-1, 1]) S.tube([[s * 7, 0, 30], [s * 10, 1, 23], [s * 10, 3, 16]], 1.8, limb);
    // 頭と触角・耳
    S.ell(0, 1, 40, 8.2, 7, 7.4, fur);
    for (const s of [-1, 1]) {
      S.rod([s * 5, 0, 44], [s * 9, -1, 53], 2.4, 0.3, limb);
    }
    // 赤い丸い二つ目
    const glow = open > 0.72;
    for (const [x, y] of [[-3.4, 7.2], [3.8, 6.8]]) {
      S.ell(x, y, 41, 3.1, 1.6, 3.1, socket);
      S.ell(x, y + 0.8, 41, 2.3, 1.4, 2.3, glow ? glowC : red);
      S.ell(x, y + 1.8, 41, 1, 1, 1, glow ? core : glowC);
      S.dot([x - 1, y + 2.6, 42.4], hex(glow ? "#ffffff" : "#ffc6d4"), 4);
      if (glow) {
        const c = hex("#d02432");
        for (const [dx, dz] of [[-5, 0], [5, 0], [0, 5], [0, -5]]) S.dot([x + dx, y + 2, 41 + dz], c, 6);
      }
    }
    if (open > 0.9) for (const x of [-3.4, 3.8]) S.spark([x, 10, 41], 2, hex("#ffffff"), hex("#ff6a58"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return mothman_iso;
},
function(){
const tofu_kozou_iso = (() => {
  // 豆腐小僧　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, K = 1.046, OX = 45.8, OY = 66.7;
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

  const straw = ramp("#d08c45"), strawD = ramp("#a8602c"), kimono = ramp("#3f95e8"), skin = ramp("#ffd0a8", 0.42), wood = ramp("#a3162a"), lacq = ramp("#3b3a55", 0.6);
  const tofu = [hex("#b8b0c4"), hex("#ddd6e4"), hex("#f6f1f0"), hex("#fffefd"), hex("#ffffff")];
  const eye = flat("#251728"), cheek = flat("#ff96b0"), mouth = flat("#a3162a"), geta = ramp("#a8602c"), collar = ramp("#f6f1f0", 0.3);

  function build(t, S) {
    const duck = t >= 26 && t < 40;
    const d = duck ? (t < 29 || t >= 37 ? 1.5 : 4) : 0;
    const amp = t >= 20 && t < 40 ? 2.2 : 1;
    const wob = Math.sin(t / N * TAU * 6) * amp;
    const step = Math.floor(t / 6) % 2;
    // 足と下駄
    for (const s of [-1, 1]) {
      const dz = s < 0 ? step : 1 - step;
      S.rod([s * 4.5, 0, 9], [s * 5, 1, 3 + dz], 2.4, 2.2, skin);
      S.box(s * 5, 2, 1.5 + dz, 2.8, 4.4, 1.5, geta);
    }
    // 着物
    S.cyl(0, 0, 7, 24, 12.5, 7, kimono, (x, y, z) => {
      const a = Math.atan2(y, x) * 11;
      return (((Math.floor(a / 3.4) + Math.floor(z / 4)) % 2 === 0) && Math.floor(a) % 3 === 0 && Math.floor(z) % 4 === 1) ? collar : null;
    });
    S.leaf([-3, 8.4, 23], [1, 9.6, 14], 1.4, 1, [0, 1, 0.3], collar);
    S.leaf([3, 8.4, 23], [-1, 9.6, 14], 1.4, 1, [0, 1, 0.3], collar);
    // 顔
    const hz = 32 - d;
    S.ell(0, 1, hz, 10, 9.6, 9, skin);
    for (const [x, y] of [[-3.6, 9.8], [4.8, 8.8]]) {
      if (duck) {
        const s = x < 0 ? 1 : -1;
        S.line([[x - s * 1.6, y + 0.8, hz + 2.2], [x + s * 1.2, y + 0.8, hz + 0.6], [x - s * 1.6, y + 0.8, hz - 1]], hex("#251728"), 5);
      } else {
        S.ell(x, y, hz + 0.6, 1.5, 1.2, 2.2, eye);
        S.dot([x - 0.6, y + 1.6, hz + 1.8], hex("#ffffff"), 4);
      }
    }
    S.ell(-7, 7.6, hz - 2.4, 2, 1.4, 1.2, cheek);
    S.ell(7.6, 5.6, hz - 2.4, 1.4, 1.8, 1.2, cheek);
    if (duck) S.ell(0.6, 10.4, hz - 3.6, 1.6, 1.2, 1.8, mouth);
    else S.line([[-1, 11, hz - 3.4], [2.4, 10.6, hz - 3.4]], hex("#a3162a"), 5);
    // 大きな笠
    const rib = (x, y) => { const a = (Math.atan2(y, x) / TAU * 14 + 14) % 1; return a < 0.16 ? strawD : null; };
    S.xf(Rx(0.16), [0, -2, 43 - d]);
    S.cyl(0, -2, 42.4 - d, 44 - d, 18, 17, strawD);
    S.cyl(0, -2, 44 - d, 53 - d, 17, 2.4, straw, (x, y, z) => rib(x, y + 2));
    S.ell(0, -2, 53.5 - d, 2.6, 2.6, 1.8, strawD);
    S.xf(null);
    // 盆と豆腐
    S.box(0, 17, 17, 13, 8, 1.3, lacq, (x, y, z, nx, ny, nz) => (nz > 0.5 && (Math.abs(x) < 11 && Math.abs(y - 17) < 6) ? wood : null));
    S.box(0, 17, 21.4, 6, 4.6, 3.2, tofu);
    S.box(wob * 0.8, 17 + wob * 0.2, 25.4, 5.8, 4.4, 1.2, tofu);
    // 盆を持つ手と袖
    for (const s of [-1, 1]) {
      S.rod([s * 8, 2, 22], [s * 13.6, 13, 17], 3.4, 3, kimono);
      S.ell(s * 13.6, 16, 17.4, 2.6, 2.8, 2.4, skin);
    }
    if (duck) {
      S.spark([-19, 6, 30], 2, hex("#ffffff"), hex("#7cc4ff"));
      S.spark([15, -6, 31], 2, hex("#ffffff"), hex("#7cc4ff"));
      for (const p of [[-15, 6, 26], [13, -4, 26]]) { S.dot(p, hex("#3f95e8"), 4); S.dot([p[0], p[1], p[2] - 1.4], hex("#7cc4ff"), 4); }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tofu_kozou_iso;
},
function(){
const suture_holder_iso = (() => {
  // 持針器と縫合糸　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, K = 0.84, OX = 43.8, OY = 45.5;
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

  const steel = ramp("#9298b0"), steelD = ramp("#62657f"), shine = ramp("#c4cbdc", 0.45), needle = ramp("#c4cbdc", 0.5), thread = ramp("#3f95e8");
  const pin = flat("#3b3a55");

  function build(t, S) {
    const ph = t / N * TAU, turn = Math.sin(ph * 2), pull = 0.5 - 0.5 * Math.cos(ph * 2);
    const ring = (cx, cy, z) => {
      const pts = [];
      for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU; pts.push([cx + Math.cos(a) * 6.4, cy + Math.sin(a) * 6.4, z]); }
      S.tube(pts, 2.2, shine);
    };
    // 持ち手の輪と軸
    ring(-13, 20, 4);
    ring(5, 22, 4);
    S.tube([[-12, 13.6, 4], [-7, 4, 6], [-2, -4, 7]], 2.3, steel);
    S.tube([[3, 15.8, 4], [-3, 4, 9], [-7, -4, 9]], 2.3, steelD);
    // 留め金
    S.rod([-5, 3, 8], [-5, 3, 12], 3.4, 3.4, shine);
    S.ell(-5, 3, 12, 2, 2, 1.2, pin);
    // あご
    S.rod([-2, -4, 7], [-5, -17, 9], 2.4, 1.3, steel);
    S.rod([-7, -4, 9], [-6.4, -17, 11], 2.4, 1.3, steelD);
    // 弧を描く針（立てた半円がくいっと回る）
    const cx = 1, cy = -17, cz = 17, R = 9, a0 = 3.3 + turn * 0.32;
    const at = a => [cx + Math.cos(a) * R, cy, cz + Math.sin(a) * R];
    let prev = at(a0);
    for (let i = 1; i <= 12; i++) {
      const q = at(a0 - i * 0.33);
      S.rod(prev, q, 0.5 + i * 0.09, 0.55 + i * 0.09, needle);
      prev = q;
    }
    const tail = prev, tip = at(a0);
    // 青い糸の輪
    const r = 11 - pull * 5, lx = 16, ly = 1;
    const loop = [tail, [17, -17, 12], [lx + 3, ly - r - 3, 3]];
    for (let i = 0; i <= 16; i++) { const a = -1.3 + i / 16 * TAU; loop.push([lx + Math.cos(a) * r, ly + Math.sin(a) * r, 2]); }
    loop.push([21, 10, 2], [17, 20, 2], [22 - pull * 5, 25, 2]);
    S.tube(loop, 1.15, thread);
    if (pull > 0.85) {
      S.spark([lx, ly, 6], 3, hex("#ffffff"), hex("#7cc4ff"));
      S.spark([-17, 2, 14], 2, hex("#ffffff"), hex("#7cc4ff"));
    } else S.spark([tip[0] - 2, tip[1], tip[2] + 4], turn > 0 ? 2 : 1, hex("#ffffff"), hex("#c8ecff"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return suture_holder_iso;
},
function(){
const eeg_cap_iso = (() => {
  // 脳波測定の電極キャップ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, K = 0.971, OX = 43.9, OY = 56.5;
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

  const cap = [hex("#9298b0"), hex("#c4cbdc"), hex("#ddd6e4"), hex("#f6f1f0"), hex("#fffefd")];
  const mesh = ramp("#b8b0c4", 0.35), band = ramp("#7cc4ff"), body = ramp("#62657f"), screen = flat("#141020"), grid = flat("#12402f"), plug = ramp("#3b3a55", 0.5);
  const colors = ["#d02432", "#ffcb3d", "#3f95e8", "#35a257", "#943a74", "#f47a24"];
  const nodeC = colors.map(c => ramp(c));
  const wave = hex("#6fd36a"), waveHi = hex("#c4f59a");

  function build(t, S) {
    const cx = 0, cy = -7, cz = 25, R = 17, H = 19;
    // 網帽子
    S.ell(cx, cy, cz, R, R, H, cap, (x, y, z) => {
      const h = z - cz;
      if (h < 0) return false;
      if (h < 3) return band;
      const lon = (Math.atan2(y - cy, x - cx) / TAU * 12 + 12) % 1, lat = (h / 6.2) % 1;
      if (lon < 0.09 || lat < 0.14) return mesh;
    });
    // 丸い電極（順に灯る）
    const nodes = [[0, 90], [25, 58], [80, 58], [135, 58], [-30, 58], [52, 30], [110, 30], [165, 30], [-5, 30], [-55, 34], [52, 70], [82, 14]];
    const on = Math.floor(t / 4) % nodes.length;
    const pos = nodes.map(([az, el]) => {
      const a = az * Math.PI / 180, e = el * Math.PI / 180;
      return [cx + Math.cos(e) * Math.cos(a) * (R + 0.6), cy + Math.cos(e) * Math.sin(a) * (R + 0.6), cz + Math.sin(e) * (H + 0.6)];
    });
    pos.forEach((p, k) => {
      S.ell(p[0], p[1], p[2], 2.6, 2.6, 2.6, k === on ? flat("#fff3a6") : nodeC[k % 6]);
      S.dot([p[0], p[1], p[2] + 0.4], hex(k === on ? "#ffffff" : "#251728"), 5);
      if (k === on) S.spark([p[0] + 2, p[1] + 2, p[2] + 2], 3, hex("#ffffff"), hex("#ffcb3d"));
    });
    // 束ねた細線
    [0, 2, 3, 1].forEach((n, k) => {
      const p = pos[[1, 8, 5, 4][k]];
      S.line([p, [p[0] + 6, p[1] - 2, p[2] + 2 - k], [20, -8, 27 - k * 2], [21 + k * 1.4, -4, 14]], hex(colors[n]), 1);
      S.tube([[21 + k * 1.4, -4, 14], [22 + k, -1, 8], [21, 3, 4]], 0.6, ramp(colors[n]));
    });
    S.box(21, 4, 3, 3, 3, 2, plug);
    // 緑の波形モニター
    S.box(-2, 14, 7, 19, 4, 7, body, (x, y, z, nx, ny) => {
      if (ny > 0.9 && Math.abs(x + 2) < 16.5 && Math.abs(z - 7) < 5) {
        const u = ((Math.floor(x * 1.2) % 9) + 9) % 9;
        return u === 0 || Math.floor(z) % 4 === 0 ? grid : screen;
      }
    });
    const pts = [];
    for (let i = 0; i <= 31; i++) {
      const u = (i + t) % 24;
      let z = 7 + Math.sin((i + t) * TAU / 8) * 1.3;
      if (u === 10) z = 11; else if (u === 11) z = 3.4; else if (u === 12) z = 8.6;
      pts.push([-17.5 + i, 18.1, z]);
    }
    S.line(pts.slice(0, 27), wave, 2);
    S.line(pts.slice(26), waveHi, 2);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return eeg_cap_iso;
},
function(){
const acupuncture_set_iso = (() => {
  // 鍼灸の鍼と鍼管　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, K = 0.739, OX = 40, OY = 57.7;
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

  const cloth = ramp("#2a63c0"), stitch = ramp("#7cc4ff", 0.4), needle = [hex("#62657f"), hex("#9298b0"), hex("#c4cbdc"), hex("#eef3fb"), hex("#ffffff")];
  const handle = ramp("#ffcb3d"), groove = ramp("#cf8d1e"), tube = ramp("#c4cbdc", 0.6), hole = flat("#3b3a55"), skin = ramp("#ffd0a8", 0.45), sleeve = ramp("#3f95e8");

  function build(t, S) {
    // 布
    S.box(0, 0, 2, 24, 20, 2, cloth, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5 && (Math.abs(Math.abs(x) - 21.5) < 0.6 ? Math.floor(y / 2) % 2 === 0 : Math.abs(Math.abs(y) - 17.5) < 0.6 && Math.floor(x / 2) % 2 === 0)) return stitch;
    });
    // 寝かせた鍼
    for (let k = 0; k < 4; k++) {
      const y = -8 + k * 7.4;
      S.rod([-19, y, 5.6], [-10, y, 5.6], 1.6, 1.6, handle, (a, b, z) => (Math.floor(z / 1.5) % 2 ? groove : null));
      S.rod([-10, y, 5], [11, y, 5], 0.75, 0.55, needle);
      if (Math.floor(t / 3) % 16 === k * 3) S.spark([-4 + k * 2, y, 7], 2, hex("#ffffff"), hex("#c8ecff"));
    }
    // 立つ鍼と鍼管
    const rise = t < 12 ? t / 12 : t < 40 ? 1 : 1 - (t - 40) / 8;
    const up = rise * 9;
    const tapped = (t >= 18 && t < 21) || (t >= 28 && t < 31);
    const tap = tapped ? 2 : 0;
    const X = 15, Y = -8;
    S.rod([X, Y, 4], [X, Y, 26 + up - tap], 0.8, 0.8, needle);
    S.rod([X, Y, 25 + up - tap], [X, Y, 34 + up - tap], 2.3, 2.3, handle, (a, b, z) => (Math.floor(z / 1.6) % 2 ? groove : null));
    S.cyl(X, Y, 4, 9 + up * 1.7, 4, 4, tube, (x, y, z, nx, ny, nz) => (nz > 0.9 && Math.hypot(x - X, y - Y) < 2.4 ? hole : null));
    // 指先
    const fz = t >= 12 && t < 40 ? (tapped ? 36.4 + up : 40 + up) : 44;
    S.rod([X - 2, Y, fz], [X - 16, Y - 2, fz + 5], 2.8, 3.8, skin);
    S.ell(X - 2, Y, fz, 2.8, 2.8, 2.8, skin);
    S.ell(X - 2, Y + 0.5, fz + 2, 1.8, 1.6, 1.2, ramp("#ffc6d4", 0.35));
    S.rod([X - 15.5, Y - 2, fz + 4.8], [X - 23, Y - 3, fz + 7], 4.6, 4.8, sleeve);
    // 光の輪
    for (const start of [19, 29]) {
      const u = t - start;
      if (u < 0 || u > 9) continue;
      const R = 5 + u * 1.1, pts = [];
      for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU; pts.push([X + Math.cos(a) * R, Y + Math.sin(a) * R, 5]); }
      S.line(pts, hex(u < 4 ? "#ffffff" : u < 7 ? "#fff3a6" : "#ffcb3d"), 3);
      if (u < 4) S.spark([X + 5, Y, 35 + up], 3, hex("#fff3a6"), hex("#ffcb3d"));
    }
    if (t < 19 || t >= 39) S.spark([X + 7, Y, 22], t % 8 < 4 ? 1 : 2, hex("#ffffff"), hex("#c8ecff"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return acupuncture_set_iso;
},
function(){
const cupping_glass_iso = (() => {
  // 吸い玉カッピング　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, K = 0.919, OX = 40, OY = 55.6;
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

  const skin = ramp("#ffd0a8", 0.42), crease = ramp("#d08a6c"), ringC = ramp("#e0608a"), bulge = ramp("#ff96b0", 0.4);
  const glass = [hex("#3f95e8"), hex("#7cc4ff"), hex("#a8dcff"), hex("#c8ecff"), hex("#ffffff")];
  const white = hex("#ffffff"), rim = ramp("#7cc4ff", 0.4);

  function build(t, S) {
    // 肌
    const fold = (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(y - 8 - Math.sin(x / 9)) < 0.6 ? crease : null);
    S.box(0, 0, 6, 22, 8, 6, skin, fold);
    for (const y of [-7, 7]) S.rod([-22, y, 6], [22, y, 6], 6, 6, skin);
    for (const x of [-22, 22]) {
      S.rod([x, -7, 6], [x, 7, 6], 6, 6, skin);
      for (const y of [-7, 7]) S.ell(x, y, 6, 6, 6, 6, skin);
    }
    [-16, 0, 16].forEach((x, k) => {
      const u = (t - 12 - k * 8 + N) % N;
      const lift = u < 16 ? [2, 5, 8, 10, 11, 11, 12, 12, 11, 11, 10, 8, 6, 4, 2, 0][u] : 0;
      const swell = lift ? Math.max(0, 3 - u) : 3.4 + Math.sin(t / N * TAU * 3 + k * 2);
      const z = 12 + lift;
      // 吸われた跡
      S.cyl(x, 0, 12, 12.4, 7.4, 7.4, ringC);
      if (lift) S.ell(x, 0, 12.4, 4, 4, 1.4, bulge);
      // ガラス玉（下側の内側にふくらんだ肌が透ける）
      S.ell(x, 0, z + 5, 7.6, 7.6, 9, glass, (lx, ly, lz) => {
        if (lz < z) return false;
        const side = (lx - x - ly) / 10;
        if (!lift && lz - z < (swell + 5) * (1 - side * side)) return bulge;
      });
      const pts = [];
      for (let i = 0; i <= 20; i++) { const a = i / 20 * TAU; pts.push([x + Math.cos(a) * 7.2, Math.sin(a) * 7.2, z + 0.5]); }
      S.tube(pts, 0.9, rim);
      S.ell(x, 0, z + 15, 2.4, 2.4, 2.4, glass);
      S.line([[x - 6, 3.6, z + 5], [x - 4.6, 3.8, z + 9], [x - 2, 3.4, z + 11.6]], white, 4);
      S.dot([x - 5.6, 5.2, z + 3], white, 4);
      if (lift && u < 6) {
        for (const s of [-1, 1]) {
          S.dot([x + s * 8, -s * 2, z + 6 + u], white, 6);
          S.dot([x + s * 7, -s * 2, z + 10 + u], hex("#ff96b0"), 6);
        }
      }
    });
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return cupping_glass_iso;
},
function(){
const spleen_organ_iso = (() => {
  // 脾臓　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, K = 1.214, OX = 39.4, OY = 72.8;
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

  const organ = ramp("#7a2d68"), organD = ramp("#652562"), sheen = ramp("#c25a80", 0.3), art = ramp("#c01e30"), vn = ramp("#2a63c0"), blood = ramp("#ff6a58", 0.45);
  const lumenR = flat("#6e0f1e"), lumenB = flat("#1e3a7a");

  function build(t, S) {
    const p = 0.5 - 0.5 * Math.cos(t / N * TAU * 2), s = 1 + p * 0.08;
    const E = (x, y, z, rx, ry, rz, mat, pat) => S.ell(x * s, y * s, 26 + (z - 26) * s, rx * s, ry * s, rz * s, mat, pat);
    // こぶし形の本体
    const sp = (lx, ly, lz) => (((Math.floor(lx * 0.9) * 7 + Math.floor(lz * 0.9) * 13 + Math.floor(ly)) % 17 + 17) % 17 === 0 ? organD : null);
    E(-6, 0, 26, 12, 11, 20, organ, sp);
    E(-3, -1, 39, 11, 9, 10, organ, sp);
    E(-2, 0, 12, 11, 10, 10, organD);
    E(-10, 1, 22, 10, 10, 13, organ, sp);
    // つや
    S.tube([[-16 * s, 8, 24], [-13 * s, 9.6, 36], [-7 * s, 9, 44 * s]], 1, sheen);
    S.dot([-14, 12, 19], hex("#ec90a0"), 6);
    // 赤い動脈と青い静脈
    const A = [[18, -2, 40], [10, 4, 36], [2, 9, 34]];
    const V = [[18, 2, 18], [10, 7, 22], [2, 10, 27]];
    S.tube(A, 3, art);
    S.tube([A[1], [6, 6, 43], [0, 7, 45]], 1.5, art);
    S.tube([A[2], [-4, 11, 33], [-8, 11, 28]], 1.3, art);
    S.tube(V, 3, vn);
    S.tube([V[1], [7, 8, 14], [1, 9, 11]], 1.6, vn);
    S.tube([V[2], [-4, 11.4, 24], [-9, 11.4, 18]], 1.3, vn);
    S.rod(A[0], [21, -4, 41.4], 3.4, 3.4, art, (x, y, z, nx) => (Math.hypot(x, y) < 1.9 && z > 3 ? lumenR : null));
    S.rod(V[0], [21, 0, 16.6], 3.4, 3.4, vn, (x, y, z) => (Math.hypot(x, y) < 1.9 && z > 3 ? lumenB : null));
    // 流れ込む赤い血の粒
    for (let k = 0; k < 4; k++) {
      const u = ((t + k * 6) % 24) / 24, q = 1 - u;
      const x = q * q * 22 + 2 * q * u * 11 + u * u * 2, y = q * q * -2 + 2 * q * u * 8 + u * u * 13, z = q * q * 42 + 2 * q * u * 39 + u * u * 34;
      S.ell(x, y, z + 2.6, 1.7, 1.7, 1.7, blood);
      S.dot([24 - u * 8, -4 + u * 4, 50 - u * 8 + (k % 2) * 3], hex("#ec3d3c"), 8);
    }
    if (p > 0.8) S.spark([-18, 6, 45], 2, hex("#ffffff"), hex("#ff96b0"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return spleen_organ_iso;
},
function(){
const chonmage_iso = (() => {
  // 凛々しいちょんまげ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, K = 0.932, OX = 39.1, OY = 61.9;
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

  const skin = ramp("#eeb08a", 0.45), shaved = ramp("#7f9cc0", 0.45), stubble = ramp("#4f6c98"), hair = ramp("#3b3a55", 0.62), hairHi = ramp("#6c5a8a");
  const robe = ramp("#2a63c0"), collar = ramp("#f6f1f0", 0.35), tie = ramp("#f6f1f0", 0.3), ink = flat("#141020"), white = flat("#ffffff"), lip = hex("#a3162a"), blush = flat("#ff96b0");

  function build(t, S) {
    const u = t % 24;
    const hop = [0, 0, 0, 0, 0, 0, 0, 0, -1, 2, 4, 5, 4, 2, 0, -1, 0, 1, 0, 0, 0, 0, 0, 0][u];
    // 着物と首
    S.cyl(0, -1, 0, 9, 19, 13, robe, (x, y, z) => (y > 0 && Math.abs(Math.abs(x) - (9 - z) * 0.5 - 1.5) < 1.6 ? collar : null));
    S.cyl(0, 0, 7, 17, 7, 6.6, skin);
    // 頭：月代と鬢
    S.ell(0, 0, 27, 14, 14, 15, skin, (x, y, z) => {
      const h = z - 27;
      if (y < 4 - h * 0.25 && h < 8 && !(y > -2 && h < -7)) return Math.floor(h * 0.8 + x * 0.3) % 4 === 0 ? hairHi : hair;
      if (h > 7.4 - Math.max(0, -y) * 0.3 && y < 10) return (((Math.floor(x) * 3 + Math.floor(y) * 5) % 7) + 7) % 7 === 0 ? stubble : shaved;
    });
    // 耳
    for (const s of [-1, 1]) {
      S.ell(s * 13.8, 1, 24, 2, 3, 4.2, skin);
      S.ell(s * 14.8, 1.6, 24, 1, 1.2, 2, ramp("#d08a6c"));
    }
    // 凛々しい眉と目
    for (const s of [-1, 1]) {
      const x = s * 5.2;
      S.rod([x - s * 3, 13.4, 28.6], [x + s * 3.6, 11.4, 31.4], 0.8, 1.3, ink);
      S.ell(x, 12.6, 26, 2.4, 1.4, 1.5, white);
      S.ell(x - s * 0.4, 13.8, 26, 1.2, 1, 1.4, ink);
      S.ell(s * 8.4, 10.6, 21.4, 2, 1.2, 1, blush);
    }
    S.ell(0, 14, 22.6, 2, 2.2, 2.6, skin);
    S.line([[-3.4, 13.6, 17.6], [0, 14.6, 18.2], [3.4, 13.6, 17.6]], lip, 4);
    // 髷（後ろで立ち上げ、頭の上へ倒す）
    const top = [0, 6, 45 + hop];
    S.rod([0, -9, 37], [0, -10, 46 + hop * 0.5], 4.4, 3.6, hair);
    S.tube([[0, -10, 46 + hop * 0.5], [0, -4, 49.5 + hop * 0.8], [0, 3, 47.5 + hop]], 3.4, hair);
    S.rod([0, 3, 47.5 + hop], top, 3.4, 4.2, hair);
    S.ell(0, 6, 45 + hop, 4.2, 3, 3.8, hair, (x, y) => (y > 7.6 && Math.hypot(x, 0) < 2.4 ? hairHi : null));
    S.line([[-1.4, -9, 50 + hop * 0.6], [-1.4, -4, 53 + hop * 0.8], [-1.4, 3, 51 + hop]], hex("#6c5a8a"), 4);
    // 走る艶
    const g = (t * 1.5 % 40) / 32;
    if (g < 1) {
      const p = [-1.4, -9 + 13 * g, 50 + hop * 0.7 + Math.sin(g * Math.PI) * 3.4];
      S.line([p, [p[0], p[1] + 3, p[2]]], hex("#ffffff"), 6);
    }
    // 元結
    S.rod([0, -9.4, 41 + hop * 0.3], [0, -9.9, 44.4 + hop * 0.5], 5, 4.7, tie, (x, y, z) => (z > 1.3 && z < 2.3 ? ramp("#d02432") : null));
    if (hop >= 4) {
      S.spark([-16, 6, 49], 3, hex("#ffffff"), hex("#ffcb3d"));
      S.spark([14, -8, 50], 2, hex("#ffffff"), hex("#ffcb3d"));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return chonmage_iso;
},
function(){
const finger_gun_iso = (() => {
  // 指鉄砲のポーズ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, K = 0.756, OX = 42.3, OY = 59.7;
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

  const skin = ramp("#eeb08a", 0.46), skinHi = ramp("#ffd0a8", 0.42), nail = ramp("#ffc6d4", 0.35), sleeve = ramp("#2a63c0"), cuff = ramp("#f6f1f0", 0.35);
  const star = hex("#ffcb3d"), starHi = hex("#fff3a6"), trim = hex("#ff9c32");

  function build(t, S) {
    const u = t % 24;
    const kick = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 6, 7, 5.4, 3.4, 2.4, 1, 0, -1, 0, 0, 0][u];
    const k2 = kick * 0.4;
    // 袖と手首
    S.rod([0, -16, 15 + k2], [2, -30, 9], 8.4, 9.6, sleeve);
    S.rod([0, -13, 16 + k2], [0.4, -17.4, 14.4 + k2], 8, 8.2, cuff);
    S.rod([0, -4, 18 + k2], [0, -14, 16 + k2], 6.4, 6.8, skin);
    // 手の甲
    S.ell(0, -1, 19 + k2, 7.4, 9.4, 9, skin);
    // 曲げた指（中指・薬指・小指）
    [[18, 4], [12.4, 3.8], [7.4, 3.4]].forEach(([z, r], i) => {
      const a = [1, 2 - i, z + k2], b = [1.4, 11 - i * 1.6, z - 0.6 + k2], c = [-7 + i, 8 - i * 1.6, z - 0.8 + k2];
      S.tube([a, b, c], r - 0.4, i % 2 ? skin : skinHi);
    });
    // 親指（上へ立てる）
    S.tube([[0, -3, 24 + k2], [0, -1, 37 + k2]], 4, skinHi);
    S.rod([0, -1, 37 + k2], [0, 0, 47 + k2], 4, 3.2, skinHi);
    S.ell(0, 0, 47 + k2, 3.2, 3.2, 3.2, skinHi);
    S.ell(0, 2.4, 46 + k2, 2, 1.4, 3.2, nail);
    // 人差し指（こちらを狙う）
    const base = [0, 4, 24 + k2], mid = [0, 13, 24.6 + kick * 0.6], tip = [0, 22, 25 + kick];
    S.rod(base, mid, 4.6, 4.2, skinHi);
    S.ell(mid[0], mid[1], mid[2], 4.3, 4.3, 4.3, skinHi);
    S.rod(mid, tip, 4.2, 3.8, skinHi);
    S.ell(tip[0], tip[1], tip[2], 3.9, 3.9, 3.9, skinHi);
    S.ell(0, 20.6, 27.6 + kick, 2.4, 3.4, 1.6, nail);
    S.dot([-1, 20, 29.6 + kick], hex("#ffffff"), 4);
    S.line([[3.4, 13, 27.6 + kick * 0.6], [4.6, 14.4, 24.4 + kick * 0.6], [3.4, 15, 21.6 + kick * 0.6]], hex("#d08a6c"), 3);
    if (u >= 13 && u < 21) {
      const r = u < 15 ? 5 : u < 18 ? 4 : 2;
      const c = [0, 27, 39 + (u - 13)];
      S.spark(c, r, starHi, star);
      if (u < 18) {
        const m = 1 + (u - 13) * 0.2;
        for (const [dx, dz] of [[-7, 5], [8, 5], [-8, -5], [8, -6]]) S.spark([c[0] + dx * m * 0.7, c[1] - dx * m * 0.7, c[2] + dz * m], 1, trim, starHi);
      }
    } else {
      S.line([[-3, 30, 30], [-4, 32, 32]], star, 6);
      S.line([[0, 31, 24], [0, 34, 24]], u % 8 < 4 ? star : trim, 6);
      S.line([[3, 29, 19], [4, 31, 17]], star, 6);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return finger_gun_iso;
}
]);
