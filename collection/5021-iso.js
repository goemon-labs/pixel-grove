window.pixelBatch("5021-iso",[
function(){
const mochi_maker_iso = (() => {
  // 自動もちつき機　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, K = 0.872, OX = 36.9, OY = 61.8;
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

  const body = [hex("#9298b0"), hex("#b8b0c4"), hex("#ddd6e4"), hex("#f6f1f0"), hex("#fffefd")];
  const mochi = [hex("#b8b0c4"), hex("#ddd6e4"), hex("#f6f1f0"), hex("#fffefd"), hex("#ffffff")];
  const dome = [hex("#7cc4ff"), hex("#a8dcff"), hex("#c8ecff"), hex("#c8ecff"), hex("#eef3fb")];
  const foot = ramp("#3b3a55", 0.5), panel = ramp("#9298b0", 0.45), lcd = flat("#12402f"), led = flat("#c4f59a"), knob = ramp("#d02432"), inside = ramp("#62657f"), rim = ramp("#c4cbdc", 0.5), cap = ramp("#c4cbdc", 0.5);
  const white = hex("#ffffff"), glassLine = hex("#3f95e8"), steam = hex("#ffffff"), steamD = hex("#c4cbdc");

  function build(t, S) {
    const ph = t / N * TAU, spin = ph * 3;
    const h = Math.max(0, Math.sin(ph * 2)) * 8;
    // 本体と脚
    for (const [x, y] of [[-12, 12], [12, -12], [12, 12]]) S.cyl(x, y, 0, 4, 3, 3, foot);
    S.cyl(0, 0, 2, 6, 17, 19, body);
    S.cyl(0, 0, 6, 24, 19, 21, body, (x, y, z) => {
      const a = (Math.atan2(y, x) - Math.PI / 4) * 20;
      if (Math.abs(a) < 12 && z > 8 && z < 20) {
        if (a > -9 && a < 0 && z > 11 && z < 17) return a < -9 + (Math.floor(t / 12) + 1) * 2.2 && z > 13 && z < 15.4 ? led : lcd;
        if (Math.hypot(a - 6, z - 14) < 2.8) return knob;
        return panel;
      }
    });
    S.cyl(0, 0, 24, 26.6, 22, 22, rim);
    S.cyl(0, 0, 26.6, 27, 19, 19, inside);
    // 透明なふた（奥に置いて中の餅が見えるようにする）
    const pushBack = 40;
    S.move(-pushBack, -pushBack, -pushBack);
    S.ell(0, 0, 29, 19, 19, 21, dome, (x, y, z) => (z < 28 ? false : null));
    S.xf(null);
    // 回る餅
    const sx = Math.cos(spin) * 4.6, sy = Math.sin(spin) * 4.6;
    S.ell(0, 0, 29, 14 - h * 0.35, 14 - h * 0.35, 5.6, mochi);
    S.ell(sx, sy, 32 + h * 0.3, 9 - h * 0.25, 9 - h * 0.25, 5.4, mochi);
    if (h > 1) {
      S.rod([sx, sy, 32], [-sx * 0.7, -sy * 0.7, 34 + h], 4.6 - h * 0.2, 2.2, mochi);
      S.ell(-sx * 0.7, -sy * 0.7, 35 + h, 3.8, 3.8, 3.4, mochi);
    }
    for (let k = 0; k < 3; k++) {
      const a = spin + k * TAU / 3;
      S.line([[Math.cos(a) * 11, Math.sin(a) * 11, 33], [Math.cos(a + 0.35) * 11, Math.sin(a + 0.35) * 11, 33]], hex("#b8b0c4"), 4);
    }
    // ふたの反射とつまみ
    const arc = (az, e0, e1) => {
      const pts = [];
      for (let i = 0; i <= 8; i++) { const e = e0 + (e1 - e0) * i / 8; pts.push([Math.cos(az) * Math.cos(e) * 19, Math.sin(az) * Math.cos(e) * 19, 29 + Math.sin(e) * 21]); }
      return pts;
    };
    S.line(arc(2.15, 0.15, 1.05), white, 30);
    S.line(arc(2.32, 0.2, 0.75), white, 30);
    S.line(arc(-0.6, 0.2, 0.9), glassLine, 30);
    S.cyl(0, 0, 49, 52.4, 6, 4.4, cap);
    S.ell(0, 0, 52.4, 4.4, 4.4, 1.8, cap);
    // 湯気
    for (let k = 0; k < 3; k++) {
      const u = (t + k * 16) % 48;
      const p = [[-23, 6], [8, -24], [24, -10]][k], z0 = 30 + u * 0.35;
      for (let j = 0; j < 8; j++) {
        const w = Math.sin((j + u) / 2.2) * 1.4;
        if (u < 36 || j % 2) { S.dot([p[0] + w, p[1] - w, z0 + j * 1.3], steam, 8); S.dot([p[0] + w + 1, p[1] - w - 1, z0 + j * 1.3], u < 24 ? steamD : steam, 8); }
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return mochi_maker_iso;
},
function(){
const soft_serve_machine_iso = (() => {
  // ソフトクリーム製造機　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, K = 0.921, OX = 36.3, OY = 64.9;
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

  const steel = ramp("#c4cbdc", 0.55), steelD = ramp("#9298b0"), dark = ramp("#62657f"), sky = ramp("#3f95e8", 0.4), cone = ramp("#d08c45"), coneD = ramp("#a8602c");
  const cream = [hex("#b8b0c4"), hex("#ddd6e4"), hex("#f6f1f0"), hex("#fffefd"), hex("#ffffff")];
  const red = ramp("#d02432"), gold = ramp("#ffcb3d"), green = ramp("#35a257"), white = flat("#ffffff"), ice = flat("#fff3a6"), coneI = flat("#d08c45"), slot = flat("#3b3a55");

  function build(t, S) {
    const g = (t + 34) % N;
    const grow = g < 36 ? g / 36 : 1, down = g < 36;
    // 本体
    S.box(6, -8, 2.6, 13, 11, 2.6, dark);
    S.box(6, -8, 27, 12, 10, 22, steel, (x, y, z, nx, ny) => {
      if (nx > 0.9) {
        const u = -(y + 8);
        if (Math.abs(u) < 7 && z > 31 && z < 45) {
          const v = z - 31;
          if (v > 6 && Math.hypot(u / 3.6, (v - 7) / 4.4) < 1) return v > 9 && u < 0 ? white : ice;
          if (v <= 6.6 && v > 1.4 && Math.abs(u) < (v - 1) * 0.6) return coneI;
          return sky;
        }
        for (const [k, m] of [[-5, red], [0, gold], [5, green]]) if (Math.hypot(u - k, z - 26) < 2) return m;
        if (Math.abs(u) < 7 && z > 10 && z < 20) return Math.floor(z) % 3 === 0 ? slot : dark;
      }
      if (ny > 0.9 && Math.abs(x - 13) < 0.7) return white;
    });
    S.box(6, -8, 50.6, 13, 11, 1.8, steelD);
    // 注ぎ口（左手前へ張り出す）
    const nx = -2, ny = 12;
    S.box(nx, 6, 39, 5.4, 6, 4.4, steelD);
    S.cyl(nx, ny, 34, 43, 5.4, 5.4, steel);
    S.cyl(nx, ny, 30.6, 34, 3, 3.6, dark);
    // レバー
    const ang = down ? Math.min(1, g / 4) : Math.max(0, 1 - (g - 36) / 4);
    const tip = [nx, ny + 2 + ang * 9, 55 - ang * 5];
    S.rod([nx, ny, 43], tip, 1.3, 1.3, steel);
    S.ell(tip[0], tip[1], tip[2] + 1, 3.4, 3.4, 3.4, red);
    // コーン
    S.cyl(nx, ny, 0, 15, 0.8, 7.6, cone, (x, y, z) => {
      const a = Math.atan2(y - ny, x - nx) * 6;
      return Math.floor(a + z * 0.5 + 60) % 4 === 0 || Math.floor(a - z * 0.5 + 60) % 4 === 0 ? coneD : null;
    });
    S.cyl(nx, ny, 14.4, 16.4, 8.2, 8.2, ramp("#ecbb72", 0.45));
    // 白い渦
    const tiers = [[18.4, 8.6, 3.4], [21.8, 6.8, 3], [24.8, 4.8, 2.8]];
    tiers.forEach(([z, r, rz], k) => {
      const a = Math.min(1, Math.max(0, grow * 3 - k));
      if (a <= 0.1) return;
      S.ell(nx, ny, z, r * (0.4 + 0.6 * a), r * (0.4 + 0.6 * a), rz, cream);
    });
    if (grow >= 1) {
      S.tube([[nx, ny, 26.4], [nx - 0.6, ny + 0.6, 29], [nx + 1.4, ny - 1.4, 29.8]], 1.2, cream);
      const s = t % 12 < 6 ? 2 : 1;
      S.spark([nx + 6, ny - 6, 28], s + 1, hex("#ffffff"), hex("#ffcb3d"));
      S.spark([nx - 9, ny + 5, 22], s, hex("#ffffff"), hex("#fff3a6"));
    }
    if (down) {
      const zt = grow < 0.33 ? 19 : grow < 0.66 ? 23 : grow < 1 ? 26 : 29;
      S.rod([nx, ny, 31], [nx + Math.sin(t) * 0.5, ny, zt], 1.9, 1.9, cream);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return soft_serve_machine_iso;
},
function(){
const hand_dryer_iso = (() => {
  // ハンドドライヤー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, K = 0.8, OX = 41.2, OY = 65.2;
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

  const shell = [hex("#9298b0"), hex("#b8b0c4"), hex("#ddd6e4"), hex("#f6f1f0"), hex("#fffefd")];
  const trim = ramp("#b8b0c4", 0.4), dark = ramp("#3b3a55", 0.5), label = ramp("#c4cbdc", 0.4), ledOn = ramp("#6fd36a", 0.3), ledOff = ramp("#1f6b43"), skin = ramp("#ffd0a8", 0.45), skinB = ramp("#eeb08a", 0.45), nail = ramp("#ffc6d4", 0.35), sleeve = ramp("#2a63c0"), ink = ramp("#62657f");
  const wind = hex("#3f95e8"), windHi = hex("#c8ecff"), drop = hex("#7cc4ff"), dropD = hex("#2a63c0");

  function build(t, S) {
    const flip = Math.floor(t / 12) % 2;
    const sway = Math.sin(t / N * TAU * 4) * 1.6;
    const green = t % 24 >= 8;
    // 本体
    S.box(0, -4, 48, 20, 10, 9, shell, (x, y, z, nx, ny) => {
      if (z < 41.6) return trim;
      if (ny > 0.9) {
        if (Math.hypot(x - 13, z - 48) < 3) return green ? ledOn : ledOff;
        if (Math.abs(x + 3) < 8.6 && Math.abs(z - 48) < 3.6) return Math.abs(z - 48) < 0.7 && Math.abs(x + 3) < 5.4 ? ink : label;
      }
    });
    S.box(0, -4, 57.8, 17, 8, 0.8, shell);
    S.box(0, -1, 37.8, 13, 5, 1.4, dark);
    if (green) {
      for (const [dx, dz] of [[-5, 0], [5, 0], [0, 5], [0, -5]]) S.dot([13 + dx, 6.4, 48 + dz], hex("#c4f59a"), 20);
    }
    // 青い風の線
    for (let k = 0; k < 6; k++) {
      const x0 = -11 + k * 4.4;
      for (let j = 0; j < 17; j++) {
        const u = (j - t * 2 + k * 5 + 960) % 10;
        if (u >= 6) continue;
        const p = [x0 + (k - 2.5) * j * 0.16 + Math.sin((j + t) / 3) * 0.6, 0, 36 - j];
        S.line([p, [p[0], p[1], p[2] - 1]], u < 2 ? windHi : wind, 2);
      }
    }
    // 濡れた手（指は左奥、袖は右手前。裏返ると親指の側が入れ替わる）
    const hx = sway, s = flip ? -1 : 1, z = 13;
    const palm = flip ? skinB : skin;
    S.rod([hx + 13, 2, z], [hx + 25, 2, z - 3], 6.4, 7.2, sleeve);
    S.rod([hx + 5, 2, z], [hx + 14, 2, z], 4.6, 5, palm);
    S.ell(hx + 1, 2, z, 9, 9.6, 4.4, palm, (x, y, lz, nx, ny, nz) => {
      if (!flip && nz > 0.5 && (Math.abs(y - 2 - (x - hx) * 0.5 - 1) < 0.6 || Math.abs(x - hx - 3 - (y - 2) * 0.2) < 0.6)) return ramp("#d08a6c");
    });
    for (let k = 0; k < 4; k++) {
      const y = -4.6 + k * 4.4, len = [11, 14, 13, 9][flip ? 3 - k : k];
      S.rod([hx - 3, y, z], [hx - 3 - len, y, z - 0.6], 2.2, 1.9, k % 2 ? skinB : skin);
      S.ell(hx - 3 - len, y, z - 0.6, 1.9, 1.9, 1.9, k % 2 ? skinB : skin);
      if (flip) S.ell(hx - 2.6 - len, y, z + 1.1, 2, 1.3, 0.9, nail);
    }
    S.tube([[hx + 5, 2 + s * 7, z], [hx - 1, 2 + s * 11, z], [hx - 6, 2 + s * 12, z]], 2.6, palm);
    // 飛ぶ水滴
    for (let k = 0; k < 8; k++) {
      const u = (t + k * 3) % 12, d = k % 2 ? 1 : -1;
      const r = 12 + (k % 4) * 2 + u * 0.8;
      const p = [hx + d * r * 0.8, 2 - d * r * 0.5 + (k % 3) * 3, z + 9 + (k % 3) * 4 + u * 0.8 - u * u * 0.09];
      S.dot(p, windHi, 8); S.dot([p[0], p[1], p[2] - 1.4], drop, 8); S.dot([p[0] + 1, p[1] - 1, p[2] - 1.4], dropD, 8); S.dot([p[0], p[1], p[2] - 2.8], dropD, 8);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return hand_dryer_iso;
},
function(){
const butsudan_iso = (() => {
  // 金箔の仏壇　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, K = 0.824, OX = 44.5, OY = 62.7;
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

  const lacq = ramp("#3b2a48", 0.6), lacqHi = ramp("#4a3a62", 0.55), gold = ramp("#e8a92c"), goldHi = ramp("#ffcb3d", 0.35), leaf = ramp("#cf8d1e"), bright = ramp("#fff3a6", 0.3);
  const red = ramp("#d02432"), wax = ramp("#f6f1f0", 0.3), pinkF = ramp("#ff96b0", 0.35), whiteF = ramp("#fffefd", 0.3), greenF = ramp("#35a257"), vase = ramp("#3f95e8"), ash = ramp("#c4cbdc", 0.5);
  const flameO = flat("#ff9c32"), flameY = flat("#fff3a6"), smoke = hex("#f6f1f0"), smokeD = hex("#c4cbdc"), edgeGold = hex("#ffcb3d");

  function build(t, S) {
    const fl = [0, 1, 1, 0, -1, -1, 0, 0][t % 8];
    // 台座
    S.box(0, 0, 3, 18, 12, 3, lacq, (x, y, z, nx, ny) => (z > 4.6 ? gold : ny > 0.9 && Math.abs(x) < 3 && Math.abs(z - 2.4) < 1.2 ? goldHi : null));
    // 背板（金の内陣）と側板
    S.box(0, -9, 29, 16, 1.4, 23, gold, (x, y, z, nx, ny) => {
      if (ny < 0.9) return lacq;
      const d = Math.hypot(x / 20, (z - 30) / 24);
      return d < 0.4 ? bright : d < 0.68 ? goldHi : Math.abs(x % 5) < 0.6 ? leaf : null;
    });
    S.box(-15, 0, 29, 1.4, 10, 23, lacq, (x, y, z, nx) => (nx > 0.9 ? gold : null));
    S.box(15, -6, 29, 1.4, 4, 23, lacq); // 右の側板は中が見えるように浅くする
    // 屋根
    S.box(0, 0, 53.6, 18, 12, 1.8, lacqHi, (x, y, z) => (z < 53 ? gold : null));
    S.prism("x", -13, 13, [[-9, 55], [9, 55], [5, 59.4], [-5, 59.4]], lacq);
    S.box(0, 8.6, 49.4, 13.6, 0.8, 2.4, goldHi, (x, y, z) => (z < 49 && Math.floor((x + 40) / 4) % 2 === 0 ? false : null));
    // 仏像と光背
    S.cyl(-2, -4, 16, 19, 8, 8, red);
    S.cyl(-2, -4, 19, 22.4, 5.6, 7.6, bright);
    S.leaf([-3, -6.6, 24], [-3, -6.6, 48], 10, 0.8, [0.5, 1, 0], red, (x, y, z) => (Math.hypot(x / 10, z / 12) > 0.76 ? goldHi : null));
    S.cyl(-2, -3, 22.4, 33, 6.4, 2.8, goldHi);
    S.ell(-2, -2, 36, 4.4, 4.4, 4.4, bright);
    S.ell(-2, -2, 40.6, 2.2, 2.2, 2.2, leaf);
    S.ell(-2, 1.6, 25, 7, 3, 2.4, gold);
    // 中段
    S.box(0, 0, 14.6, 13.6, 8, 1.4, red, (x, y, z) => (z > 15 ? gold : null));
    // 灯明と花
    for (const [s, x] of [[-1, -10.6], [1, 11]]) {
      S.cyl(x, 4, 16, 18, 2.8, 2, gold);
      S.cyl(x, 4, 18, 26, 1.4, 1.4, wax);
      S.ell(x + fl * 0.3, 4 - fl * 0.3, 29, 1.8, 1.8, 3 + fl * 0.4, flameO);
      S.ell(x + fl * 0.3, 5, 28.4, 0.9, 0.9, 1.8, flameY);
      S.dot([x + 3, 4, 29], hex(fl > 0 ? "#fff3a6" : "#ffcb3d"), 30);
      S.dot([x - 3, 4, 29], hex(fl < 0 ? "#fff3a6" : "#ffcb3d"), 30);
    }
    for (const [x, c] of [[-11, pinkF], [10, whiteF]]) {
      S.cyl(x, 9, 6, 11, 2, 2.6, vase);
      S.ell(x, 9, 13, 3, 3, 2, greenF);
      for (const [dx, dy, dz] of [[-2, 0, 15], [1, 1, 16.6], [2.4, -1, 14.4]]) S.ell(x + dx, 9 + dy, dz, 1.6, 1.6, 1.6, c);
    }
    // 香炉と線香の煙
    S.cyl(0, 8, 6, 11, 3.4, 4.4, goldHi);
    S.cyl(0, 8, 11, 11.6, 3.4, 3.4, ash);
    S.rod([0, 8, 11], [0, 8, 17], 0.6, 0.6, greenF);
    S.dot([0, 8, 17.6], hex("#ff6a58"), 30);
    for (let j = 0; j < 27; j++) {
      const w = Math.sin(j / 3.2 - t / N * TAU * 3) * (0.5 + j * 0.09);
      if (j < 17 || (j + t) % 3) S.dot([w, 8 - w, 19 + j], j < 13 ? smoke : smokeD, 40);
    }
    // 開いた扉（左は手前へ、右は横へ）
    const door = (hx, hy, dx, dy) => {
      const u = v => [hx + dx * v, hy + dy * v];
      const mid = u(7), alongX = Math.abs(dx) > Math.abs(dy);
      S.box(mid[0], mid[1], 29, alongX ? 7 : 1.1, alongX ? 1.1 : 7, 23, lacqHi, (x, y, z, nx, ny) => {
        if (!(alongX ? ny > 0.9 : nx > 0.9)) return null;
        const a = Math.abs(alongX ? x - mid[0] : y - mid[1]), b = Math.abs(z - 29);
        if (a > 5.8 || b > 21) return null;
        if (a > 4.4 || b > 19.4) return goldHi;
        return Math.hypot(a, (z - 30) / 1.6) < 3 ? goldHi : lacq;
      });
    };
    door(-15, 11, 0, 1);
    door(16.4, 9, 1, 0);
    S.spark(t % 24 < 12 ? [7, -6, 42] : [-8, -6, 34], t % 6 < 3 ? 2 : 1, hex("#ffffff"), edgeGold);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return butsudan_iso;
},
function(){
const wingback_chair_iso = (() => {
  // 耳付きの安楽椅子　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, K = 0.8, OX = 41.6, OY = 62;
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

  const green = ramp("#1f6b43"), greenHi = ramp("#2b8a4f"), tuft = ramp("#12402f", 0.4), wood = ramp("#7a3f22"), brass = ramp("#ffcb3d");
  const cover = ramp("#a3162a"), paper = ramp("#f6f1f0", 0.28), paper2 = ramp("#eef3fb", 0.3), ink = hex("#9298b0"), white = hex("#ffffff");

  function build(t, S) {
    // 脚
    for (const [x, y] of [[-15, 11], [15, 11], [15, -11], [-15, -11]]) {
      S.tube([[x, y, 11], [x * 1.1, y * 1.12, 6], [x * 1.08, y * 1.1, 1.4]], 1.8, wood);
    }
    // 土台と座面
    S.box(0, 1, 14, 18, 14, 5, green);
    S.line([[-18, 15.2, 16], [18, 15.2, 16]], hex("#35a257"), 2);
    for (let x = -15; x <= 15; x += 5) S.dot([x, 15.4, 11], hex("#ffcb3d"), 3);
    S.box(0, 3, 21, 13, 11.6, 2.6, greenHi);
    S.rod([-13, 14, 21], [13, 14, 21], 2.8, 2.8, greenHi);
    // 背もたれ
    const back = [[-15, 16], [15, 16], [15, 49], [10, 55], [0, 57], [-10, 55], [-15, 49]];
    S.prism("y", -15, -8, back, green, (x, y, z, nx, ny) => {
      if (ny < 0.9) return null;
      for (const [a, b] of [[-7, 45], [0, 45], [7, 45], [-3.6, 37], [3.6, 37], [-7, 29], [0, 29], [7, 29]]) {
        const d = Math.hypot(x - a, z - b);
        if (d < 1.3) return tuft;
        if (d < 2.4 && z > b) return greenHi;
      }
    });
    // 張り出した耳
    for (const s of [-1, 1]) {
      S.prism("x", s * 15 - 2.4, s * 15 + 2.4, [[-14, 22], [-6, 22], [-1, 34], [1, 46], [-2, 53], [-8, 56], [-14, 54]], green, (x, y, z, nx) => (s < 0 && nx > 0.9 ? greenHi : null));
      S.tube([[s * 15, -1.4, 33], [s * 15, 0.6, 46], [s * 15, -2.6, 53]], 2, greenHi);
    }
    // 肘掛け
    for (const s of [-1, 1]) {
      S.box(s * 17, 1, 23, 3.6, 14, 7, green);
      S.rod([s * 18, -10, 31], [s * 18, 15, 31], 4.6, 4.6, green, (x, y, z) => (z > 24.8 ? greenHi : null));
      S.ell(s * 18, 15.4, 31, 1.6, 1, 1.6, brass);
      for (let z = 14; z <= 26; z += 4) S.dot([s * 17, 15.4, z], hex("#ffcb3d"), 4);
    }
    // 肘掛けの本と、ぱらりとめくれる頁
    const bx = 19, by = 6, bz = 36.6;
    S.box(bx, by, bz, 7, 6.4, 0.8, cover);
    S.box(bx - 3.3, by, bz + 1.6, 3.2, 5.6, 1, paper, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(x - bx + 3.3) < 2.2 && Math.floor(y - by + 20) % 3 === 0 ? ramp("#9298b0") : null));
    S.box(bx + 3.3, by, bz + 1.6, 3.2, 5.6, 1, paper2, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(x - bx - 3.3) < 2.2 && Math.floor(y - by + 20) % 3 === 0 ? ramp("#9298b0") : null));
    S.line([[bx, by - 5.6, bz + 2.8], [bx, by + 5.6, bz + 2.8]], ink, 4);
    const u = t % 24;
    if (u >= 6 && u < 18) {
      const a = (u - 6) / 11 * Math.PI;
      S.xf(Ry(-a), [bx, by, bz + 2.8]);
      S.box(bx + 3, by, bz + 3.1, 3, 5.6, 0.5, paper);
      S.xf(null);
    }
    if (t % 48 < 8) S.spark([-19, 0, 58], t % 4 < 2 ? 2 : 1, white, hex("#fff3a6"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return wingback_chair_iso;
},
function(){
const spiral_stair_iso = (() => {
  // 鉄の螺旋階段　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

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
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null;
  let OX = 40, OY = 56, K = 1; // 画面上の原点と拡大率

  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function hull(pts, mat, pat, ax, a0, a1) { // 凸多角形を押し出した立体。ax: 0=上下 1=奥行きy 2=奥行きx
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    const at = (u, v, w) => (ax === 0 ? [u, v, w] : ax === 1 ? [u, w, v] : [w, u, v]);
    const corners = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const v = at(ey, -ex, 0);
      pl.push(v[0], v[1], v[2], ey * p[0] - ex * p[1]);
      corners.push(at(p[0], p[1], a0), at(p[0], p[1], a1));
    }
    const u = at(0, 0, 1);
    pl.push(u[0], u[1], u[2], a1, -u[0], -u[1], -u[2], -a0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of corners) for (let j = 0; j < 3; j++) { if (p[j] < lo[j]) lo[j] = p[j]; if (p[j] > hi[j]) hi[j] = p[j]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }

  const S = {
    xf(M, origin) { curM = M || (origin ? Rz(0) : null); curT = origin || [0, 0, 0]; }, // world = M * local + origin
    bx(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { hull(pts, mat, pat, 0, z0, z1); },
    fpr(y0, y1, pts, mat, pat) { hull(pts, mat, pat, 1, y0, y1); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      const z = [d[0] / l, d[1] / l, d[2] / l];
      let x = Math.abs(z[2]) < 0.9 ? [-z[1], z[0], 0] : [z[2], 0, -z[0]];
      const xl = Math.hypot(x[0], x[1], x[2]); x = [x[0] / xl, x[1] / xl, x[2] / xl];
      const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
      const M = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
      const m0 = curM, t0 = curT, o = world(a);
      curM = m0 ? mul(m0, M) : M; curT = o;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    hmap(x0, x1, y0, y1, z0, z1, h, mat, pat) { // 高さの関数 h(x,y) で作る地形・板（外側は z0 未満を返す）
      add(3, { b: [x0, x1, y0, y1, z0, z1], h, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(pts, color, bias) { lines.push([pts.map(world), color, bias === undefined ? 1.5 : bias]); }, // 立体表面の細い線
    proj(x, y, z) {
      const p = world([x, y, z]);
      return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))];
    },
    spark(x, y, r, c1, c2) { sparks.push([Math.round(x), Math.round(y), r, c1 === undefined ? WHITE : c1, c2 === undefined ? (c1 === undefined ? WHITE : c1) : c2]); },
    glint(p, r, c1, c2) { const q = S.proj(p[0], p[1], p[2]); S.spark(q[0], q[1], r, c1, c2); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M, t = p.t;
    if (M) {
      const ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      let sa, sb;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; sa = -1e9; sb = 1e9; }
      else { if (D < 0 || A < 0) return false; const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const b = p.b, o = [ox, oy, oz], d = [dx, dy, dz];
      let lo = -1e9, hi = 1e9;
      for (let j = 0; j < 3; j++) {
        if (Math.abs(d[j]) < 1e-9) { if (o[j] < b[j * 2] || o[j] > b[j * 2 + 1]) return false; continue; }
        let a = (b[j * 2] - o[j]) / d[j], c = (b[j * 2 + 1] - o[j]) / d[j];
        if (a > c) { const w = a; a = c; c = w; }
        if (a > lo) lo = a;
        if (c < hi) hi = c;
      }
      const h = p.h;
      for (s = hi - 0.01; s >= lo; s -= 0.45) {
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, top = h(x, y);
        if (z > top) continue;
        const sx = dx < 0 ? -0.9 : 0.9, sy = dy < 0 ? -0.9 : 0.9;
        if (top - z < 1) {
          let a = h(x + 0.8, y), c = h(x - 0.8, y), e = h(x, y + 0.8), f = h(x, y - 0.8);
          const g = v => (v < b[4] ? top : v);
          const gx = (g(a) - g(c)) / 1.6, gy = (g(e) - g(f)) / 1.6, l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
        } else if (h(x + sx, y) < z) { hnx = dx < 0 ? -1 : 1; hny = 0; hnz = 0; }
        else { hnx = 0; hny = dy < 0 ? -1 : 1; hnz = 0; }
        hs = s; hlx = x; hly = y; hlz = z;
        return true;
      }
      return false;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null;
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
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, x, y);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [pts, color, bias] of lines) {
      for (let k = 0; k < pts.length - 1; k++) {
        const a = pts[k], b = pts[k + 1];
        const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(b[0] - a[0] - b[1] + a[1]), Math.abs((b[0] - a[0] + b[1] - a[1]) * 0.5 - b[2] + a[2]))));
        for (let j = 0; j <= n; j++) {
          const x = a[0] + (b[0] - a[0]) * j / n, y = a[1] + (b[1] - a[1]) * j / n, z = a[2] + (b[2] - a[2]) * j / n;
          const u = Math.floor(OX + K * (x - y)), v = Math.floor(OY + K * ((x + y) * 0.5 - z));
          if (u < 1 || v < 1 || u > size - 2 || v > size - 2) continue;
          const i = v * size + u, dv = x + y + z + bias;
          if (dv < dep[i]) continue;
          col[i] = color; lin[i] = color; dep[i] = dv - 1;
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

OX = 40; OY = 60;
const iron = ramp("#4e4b62"), ironHi = ramp("#7d7a94"), wood = ramp("#b86e32"), woodF = ramp("#dc9a4c"), gold = ramp("#ffd23e", 0.4);
function build(t, S) {
  const lit = Math.floor(((t + 12) % 48) / 3) - 1;
  S.cyl(0, 0, 0, 3, 15, 14, iron);
  S.cyl(0, 0, 3, 46, 3.6, 3.6, iron);
  for (let z = 10; z < 44; z += 11) S.cyl(0, 0, z, z + 2, 4.6, 4.6, ironHi);
  S.ell(0, 0, 49, 4.4, 4.4, 4.4, ironHi);
  let prev = null;
  for (let i = 0; i < 14; i++) {
    const a = 0.75 - (13 - i) * 0.5, z = 4 + i * 2.8;
    const pt = (da, r) => [Math.cos(a + da) * r, Math.sin(a + da) * r];
    const on = i === lit, mat = on ? gold : i === lit - 1 ? woodF : wood;
    S.vpr(z, z + 2.4, [[0, 0], pt(-0.27, 22), pt(0, 23), pt(0.27, 22)], mat);
    const p = pt(0.05, 21), top = [p[0], p[1], z + 11];
    S.line([[p[0], p[1], z + 2.4], top], iron[on ? 3 : 2]);
    if (prev) S.chain([prev, top], 0.9, 0.9, ironHi, null, 1.1);
    S.ell(top[0], top[1], top[2], 1.3, 1.3, 1.3, on ? gold : ironHi);
    prev = top;
    if (on) {
      const c = pt(0, 17);
      S.glint([c[0], c[1], z + 7], 2, hex("#fff3a0"), hex("#ffd23e"));
      S.glint([c[0] * 1.3, c[1] * 1.3, z + 12], 0, hex("#fff3a0"));
    }
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return spiral_stair_iso;
},
function(){
const lectern_stand_iso = (() => {
  // 革表紙を開く書見台　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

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
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null;
  let OX = 40, OY = 56, K = 1; // 画面上の原点と拡大率

  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function hull(pts, mat, pat, ax, a0, a1) { // 凸多角形を押し出した立体。ax: 0=上下 1=奥行きy 2=奥行きx
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    const at = (u, v, w) => (ax === 0 ? [u, v, w] : ax === 1 ? [u, w, v] : [w, u, v]);
    const corners = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const v = at(ey, -ex, 0);
      pl.push(v[0], v[1], v[2], ey * p[0] - ex * p[1]);
      corners.push(at(p[0], p[1], a0), at(p[0], p[1], a1));
    }
    const u = at(0, 0, 1);
    pl.push(u[0], u[1], u[2], a1, -u[0], -u[1], -u[2], -a0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of corners) for (let j = 0; j < 3; j++) { if (p[j] < lo[j]) lo[j] = p[j]; if (p[j] > hi[j]) hi[j] = p[j]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }

  const S = {
    xf(M, origin) { curM = M || (origin ? Rz(0) : null); curT = origin || [0, 0, 0]; }, // world = M * local + origin
    bx(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { hull(pts, mat, pat, 0, z0, z1); },
    fpr(y0, y1, pts, mat, pat) { hull(pts, mat, pat, 1, y0, y1); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      const z = [d[0] / l, d[1] / l, d[2] / l];
      let x = Math.abs(z[2]) < 0.9 ? [-z[1], z[0], 0] : [z[2], 0, -z[0]];
      const xl = Math.hypot(x[0], x[1], x[2]); x = [x[0] / xl, x[1] / xl, x[2] / xl];
      const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
      const M = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
      const m0 = curM, t0 = curT, o = world(a);
      curM = m0 ? mul(m0, M) : M; curT = o;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    hmap(x0, x1, y0, y1, z0, z1, h, mat, pat) { // 高さの関数 h(x,y) で作る地形・板（外側は z0 未満を返す）
      add(3, { b: [x0, x1, y0, y1, z0, z1], h, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(pts, color, bias) { lines.push([pts.map(world), color, bias === undefined ? 1.5 : bias]); }, // 立体表面の細い線
    proj(x, y, z) {
      const p = world([x, y, z]);
      return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))];
    },
    spark(x, y, r, c1, c2) { sparks.push([Math.round(x), Math.round(y), r, c1 === undefined ? WHITE : c1, c2 === undefined ? (c1 === undefined ? WHITE : c1) : c2]); },
    glint(p, r, c1, c2) { const q = S.proj(p[0], p[1], p[2]); S.spark(q[0], q[1], r, c1, c2); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M, t = p.t;
    if (M) {
      const ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      let sa, sb;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; sa = -1e9; sb = 1e9; }
      else { if (D < 0 || A < 0) return false; const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const b = p.b, o = [ox, oy, oz], d = [dx, dy, dz];
      let lo = -1e9, hi = 1e9;
      for (let j = 0; j < 3; j++) {
        if (Math.abs(d[j]) < 1e-9) { if (o[j] < b[j * 2] || o[j] > b[j * 2 + 1]) return false; continue; }
        let a = (b[j * 2] - o[j]) / d[j], c = (b[j * 2 + 1] - o[j]) / d[j];
        if (a > c) { const w = a; a = c; c = w; }
        if (a > lo) lo = a;
        if (c < hi) hi = c;
      }
      const h = p.h;
      for (s = hi - 0.01; s >= lo; s -= 0.45) {
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, top = h(x, y);
        if (z > top) continue;
        const sx = dx < 0 ? -0.9 : 0.9, sy = dy < 0 ? -0.9 : 0.9;
        if (top - z < 1) {
          let a = h(x + 0.8, y), c = h(x - 0.8, y), e = h(x, y + 0.8), f = h(x, y - 0.8);
          const g = v => (v < b[4] ? top : v);
          const gx = (g(a) - g(c)) / 1.6, gy = (g(e) - g(f)) / 1.6, l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
        } else if (h(x + sx, y) < z) { hnx = dx < 0 ? -1 : 1; hny = 0; hnz = 0; }
        else { hnx = 0; hny = dy < 0 ? -1 : 1; hnz = 0; }
        hs = s; hlx = x; hly = y; hlz = z;
        return true;
      }
      return false;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null;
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
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, x, y);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [pts, color, bias] of lines) {
      for (let k = 0; k < pts.length - 1; k++) {
        const a = pts[k], b = pts[k + 1];
        const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(b[0] - a[0] - b[1] + a[1]), Math.abs((b[0] - a[0] + b[1] - a[1]) * 0.5 - b[2] + a[2]))));
        for (let j = 0; j <= n; j++) {
          const x = a[0] + (b[0] - a[0]) * j / n, y = a[1] + (b[1] - a[1]) * j / n, z = a[2] + (b[2] - a[2]) * j / n;
          const u = Math.floor(OX + K * (x - y)), v = Math.floor(OY + K * ((x + y) * 0.5 - z));
          if (u < 1 || v < 1 || u > size - 2 || v > size - 2) continue;
          const i = v * size + u, dv = x + y + z + bias;
          if (dv < dep[i]) continue;
          col[i] = color; lin[i] = color; dep[i] = dv - 1;
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

OX = 40; OY = 57; K = 0.86;
const wood = ramp("#8c4a25"), woodHi = ramp("#b56c31"), leather = ramp("#8e2230"), page = ramp("#f4e2b8", 0.3), ink = hex("#b08a62");
const ribbon = ramp("#e23c4a"), gold = flat("#ffd04a"), seal = flat("#c98a22");
function build(t, S) {
  S.bx(-13, 13, -10, 10, 0, 3, wood);
  S.bx(-9, 9, -7, 7, 3, 5.5, woodHi);
  S.cyl(0, 0, 5.5, 31, 4, 3.4, wood);
  S.ell(0, 0, 18, 6, 6, 3.4, woodHi);
  S.cyl(0, 0, 28, 33, 3.6, 6, woodHi);
  const T = Rx(-0.55), O = [0, 0, 37];
  S.xf(T, O);
  S.bx(-22, 22, -14, 14, -2.6, 0, wood, (x, y) => (Math.floor((x + 40) / 7) % 2 ? wood : woodHi));
  S.bx(-22, 22, 14, 17, -2.6, 2.6, woodHi);
  S.bx(-20, 20, -12.5, 13, 0, 1.6, leather, (x, y) => (Math.abs(x) > 17.6 && Math.abs(y) > 10 ? gold : leather));
  const h = (x, y) => (Math.abs(x) > 17.5 || y < -11 || y > 11 ? -9 : 2.4 + 2.6 * Math.sin(Math.min(1, Math.abs(x) / 17) * Math.PI * 0.82) - (Math.abs(x) < 0.8 ? 1.2 : 0));
  S.hmap(-17.5, 17.5, -11, 11, 1.6, 5.6, h, page, (x, y) => {
    if (x > 4 && x < 9 && y > -8 && y < -3) return x > 5.5 && x < 7.5 && y > -6.5 && y < -4.5 ? gold : seal;
    return page;
  });
  for (let k = 0; k < 4; k++) {
    for (const s of [-1, 1]) {
      if (s > 0 && k === 0) continue;
      const pts = [];
      for (let x = 3; x <= 15; x += 3) pts.push([s * x, -6 + k * 4.4, h(s * x, 0)]);
      S.line(pts, ink);
    }
  }
  S.line([[0, -11, 2], [0, 11, 2]], ink);
  // めくれる頁
  const p = (t + 40) % 48;
  if (p < 30) {
    const a = 0.12 + (p / 30) * (Math.PI - 0.24), R = mul(T, Ry(-a)), o = app(T, [0, 0, 4.4]);
    S.xf(R, [o[0] + O[0], o[1] + O[1], o[2] + O[2]]);
    S.bx(0, 16.5, -11, 11, -0.6, 0.6, ramp("#fff6dc", 0.2));
    for (let k = 0; k < 4; k++) S.line([[3, -6 + k * 4.4, 0.7], [13, -6 + k * 4.4, 0.7]], ink);
  }
  S.xf(null);
  // しおり紐
  const sw = Math.sin(t * TAU / 24), e = app(T, [0, 17.4, 2]);
  const a = [e[0], e[1] + O[1], e[2] + O[2]];
  const b = [a[0] + sw * 2, a[1] + 1.5, a[2] - 9], c = [a[0] + sw * 4, a[1] + 1.5, a[2] - 18];
  S.chain([a, b, c], 1.2, 1.3, ribbon, null, 0.9);
  S.ell(c[0], c[1], c[2] - 2.2, 2.2, 1.2, 2.4, ramp("#9c1c38"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return lectern_stand_iso;
},
function(){
const french_curve_iso = (() => {
  // 雲形定規　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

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
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null;
  let OX = 40, OY = 56, K = 1; // 画面上の原点と拡大率

  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function hull(pts, mat, pat, ax, a0, a1) { // 凸多角形を押し出した立体。ax: 0=上下 1=奥行きy 2=奥行きx
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    const at = (u, v, w) => (ax === 0 ? [u, v, w] : ax === 1 ? [u, w, v] : [w, u, v]);
    const corners = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const v = at(ey, -ex, 0);
      pl.push(v[0], v[1], v[2], ey * p[0] - ex * p[1]);
      corners.push(at(p[0], p[1], a0), at(p[0], p[1], a1));
    }
    const u = at(0, 0, 1);
    pl.push(u[0], u[1], u[2], a1, -u[0], -u[1], -u[2], -a0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of corners) for (let j = 0; j < 3; j++) { if (p[j] < lo[j]) lo[j] = p[j]; if (p[j] > hi[j]) hi[j] = p[j]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }

  const S = {
    xf(M, origin) { curM = M || (origin ? Rz(0) : null); curT = origin || [0, 0, 0]; }, // world = M * local + origin
    bx(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { hull(pts, mat, pat, 0, z0, z1); },
    fpr(y0, y1, pts, mat, pat) { hull(pts, mat, pat, 1, y0, y1); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      const z = [d[0] / l, d[1] / l, d[2] / l];
      let x = Math.abs(z[2]) < 0.9 ? [-z[1], z[0], 0] : [z[2], 0, -z[0]];
      const xl = Math.hypot(x[0], x[1], x[2]); x = [x[0] / xl, x[1] / xl, x[2] / xl];
      const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
      const M = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
      const m0 = curM, t0 = curT, o = world(a);
      curM = m0 ? mul(m0, M) : M; curT = o;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    hmap(x0, x1, y0, y1, z0, z1, h, mat, pat) { // 高さの関数 h(x,y) で作る地形・板（外側は z0 未満を返す）
      add(3, { b: [x0, x1, y0, y1, z0, z1], h, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(pts, color, bias) { lines.push([pts.map(world), color, bias === undefined ? 1.5 : bias]); }, // 立体表面の細い線
    proj(x, y, z) {
      const p = world([x, y, z]);
      return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))];
    },
    spark(x, y, r, c1, c2) { sparks.push([Math.round(x), Math.round(y), r, c1 === undefined ? WHITE : c1, c2 === undefined ? (c1 === undefined ? WHITE : c1) : c2]); },
    glint(p, r, c1, c2) { const q = S.proj(p[0], p[1], p[2]); S.spark(q[0], q[1], r, c1, c2); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M, t = p.t;
    if (M) {
      const ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      let sa, sb;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; sa = -1e9; sb = 1e9; }
      else { if (D < 0 || A < 0) return false; const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const b = p.b, o = [ox, oy, oz], d = [dx, dy, dz];
      let lo = -1e9, hi = 1e9;
      for (let j = 0; j < 3; j++) {
        if (Math.abs(d[j]) < 1e-9) { if (o[j] < b[j * 2] || o[j] > b[j * 2 + 1]) return false; continue; }
        let a = (b[j * 2] - o[j]) / d[j], c = (b[j * 2 + 1] - o[j]) / d[j];
        if (a > c) { const w = a; a = c; c = w; }
        if (a > lo) lo = a;
        if (c < hi) hi = c;
      }
      const h = p.h;
      for (s = hi - 0.01; s >= lo; s -= 0.45) {
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, top = h(x, y);
        if (z > top) continue;
        const sx = dx < 0 ? -0.9 : 0.9, sy = dy < 0 ? -0.9 : 0.9;
        if (top - z < 1) {
          let a = h(x + 0.8, y), c = h(x - 0.8, y), e = h(x, y + 0.8), f = h(x, y - 0.8);
          const g = v => (v < b[4] ? top : v);
          const gx = (g(a) - g(c)) / 1.6, gy = (g(e) - g(f)) / 1.6, l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
        } else if (h(x + sx, y) < z) { hnx = dx < 0 ? -1 : 1; hny = 0; hnz = 0; }
        else { hnx = 0; hny = dy < 0 ? -1 : 1; hnz = 0; }
        hs = s; hlx = x; hly = y; hlz = z;
        return true;
      }
      return false;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null;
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
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, x, y);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [pts, color, bias] of lines) {
      for (let k = 0; k < pts.length - 1; k++) {
        const a = pts[k], b = pts[k + 1];
        const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(b[0] - a[0] - b[1] + a[1]), Math.abs((b[0] - a[0] + b[1] - a[1]) * 0.5 - b[2] + a[2]))));
        for (let j = 0; j <= n; j++) {
          const x = a[0] + (b[0] - a[0]) * j / n, y = a[1] + (b[1] - a[1]) * j / n, z = a[2] + (b[2] - a[2]) * j / n;
          const u = Math.floor(OX + K * (x - y)), v = Math.floor(OY + K * ((x + y) * 0.5 - z));
          if (u < 1 || v < 1 || u > size - 2 || v > size - 2) continue;
          const i = v * size + u, dv = x + y + z + bias;
          if (dv < dep[i]) continue;
          col[i] = color; lin[i] = color; dep[i] = dv - 1;
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

OX = 37; OY = 43; K = 0.98;
// 制御点を通るなめらかな曲線の点列
function spline(p, closed, m) {
  const n = p.length, out = [];
  const at = i => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    for (let s = 0; s < m; s++) {
      const u = s / m, u2 = u * u, u3 = u2 * u;
      out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u3)));
    }
  }
  if (!closed) out.push(p[n - 1]);
  return out;
}
const W = p => p.map(q => [(q[0] - 36) * 0.76, (q[1] - 33) * 0.76]);
const shape = W(spline([[8, 14], [18, 7], [33, 8], [46, 13], [58, 10], [65, 18], [61, 27], [50, 26], [43, 30], [42, 37], [48, 44], [44, 52], [34, 50], [28, 39], [18, 34], [8, 26]], true, 6));
const holes = [
  [[16, 18], [25, 13], [34, 17], [32, 24], [26, 23], [20, 27], [15, 24]],
  [[41, 19], [50, 16], [56, 19], [50, 22], [44, 23]],
  [[33, 34], [36, 31], [37, 39], [40, 46], [35, 45]]
].map(p => W(spline(p, true, 5)));
function inside(p, x, y) {
  let r = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r;
  }
  return r;
}
const G = 96, mask = new Uint8Array(G * G);
for (let j = 0; j < G; j++) {
  for (let i = 0; i < G; i++) {
    const x = i * 0.5 - 24, y = j * 0.5 - 24;
    mask[j * G + i] = inside(shape, x, y) && !holes.some(h => inside(h, x, y)) ? 1 : 0;
  }
}
const solid = (x, y) => (mask[Math.round((y + 24) * 2) * G + Math.round((x + 24) * 2)] ? 4.5 : -9);
const amber = ramp("#f0a018", 0.4), amberHi = ramp("#ffd05a", 0.3), edge = hex("#fff0b0"), blue = hex("#2f6fe0"), blueD = hex("#1f48b8");
const route = W(spline([[6, 34], [13, 39], [22, 43], [27, 52], [33, 58], [43, 60], [51, 53], [52, 46], [47, 39], [48, 33], [53, 31], [59, 33]], false, 10));
function build(t, S) {
  S.hmap(-23, 23, -22, 16, 0, 4.5, solid, amber, (x, y, z) => ((((x + y + 60) % 17) < 2.4 && z > 3.4) ? amberHi : amber));
  const rim = q => S.line(q.concat([q[0]]).map(p => [p[0], p[1], 4.6]), edge);
  rim(shape);
  for (const h of holes) rim(h);
  const u = Math.min(1, ((t + 22) % 48) / 40), n = Math.max(1, Math.round(u * (route.length - 1)));
  const done = route.slice(0, n + 1);
  S.chain(done.map(p => [p[0], p[1], 0.6]), 0.9, 0.9, [blueD, blueD, blue, blue, blue], null, 0.7);
  const q = done[done.length - 1], a = [q[0], q[1], 0.5];
  const at = k => [a[0] + k * 0.45, a[1] - k * 0.3, a[2] + k * 0.84];
  S.rod(at(0), at(2), 0.4, 1, flat("#4a4a5c"));
  S.rod(at(2), at(6), 1, 2.3, ramp("#eec79a", 0.4));
  S.rod(at(6), at(19), 2.3, 2.3, ramp("#ffd23a", 0.45));
  S.rod(at(19), at(21), 2.5, 2.5, ramp("#c6cee0"));
  S.rod(at(21), at(24), 2.3, 2.3, ramp("#ff7d94"));
  if (u >= 1) S.glint([a[0] + 3, a[1] + 1, 2], 2 + (t % 2), blue, WHITE);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return french_curve_iso;
},
function(){
const braille_slate_iso = (() => {
  // 点字盤と点筆　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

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
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null;
  let OX = 40, OY = 56, K = 1; // 画面上の原点と拡大率

  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function hull(pts, mat, pat, ax, a0, a1) { // 凸多角形を押し出した立体。ax: 0=上下 1=奥行きy 2=奥行きx
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    const at = (u, v, w) => (ax === 0 ? [u, v, w] : ax === 1 ? [u, w, v] : [w, u, v]);
    const corners = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const v = at(ey, -ex, 0);
      pl.push(v[0], v[1], v[2], ey * p[0] - ex * p[1]);
      corners.push(at(p[0], p[1], a0), at(p[0], p[1], a1));
    }
    const u = at(0, 0, 1);
    pl.push(u[0], u[1], u[2], a1, -u[0], -u[1], -u[2], -a0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of corners) for (let j = 0; j < 3; j++) { if (p[j] < lo[j]) lo[j] = p[j]; if (p[j] > hi[j]) hi[j] = p[j]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }

  const S = {
    xf(M, origin) { curM = M || (origin ? Rz(0) : null); curT = origin || [0, 0, 0]; }, // world = M * local + origin
    bx(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { hull(pts, mat, pat, 0, z0, z1); },
    fpr(y0, y1, pts, mat, pat) { hull(pts, mat, pat, 1, y0, y1); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      const z = [d[0] / l, d[1] / l, d[2] / l];
      let x = Math.abs(z[2]) < 0.9 ? [-z[1], z[0], 0] : [z[2], 0, -z[0]];
      const xl = Math.hypot(x[0], x[1], x[2]); x = [x[0] / xl, x[1] / xl, x[2] / xl];
      const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
      const M = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
      const m0 = curM, t0 = curT, o = world(a);
      curM = m0 ? mul(m0, M) : M; curT = o;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    hmap(x0, x1, y0, y1, z0, z1, h, mat, pat) { // 高さの関数 h(x,y) で作る地形・板（外側は z0 未満を返す）
      add(3, { b: [x0, x1, y0, y1, z0, z1], h, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(pts, color, bias) { lines.push([pts.map(world), color, bias === undefined ? 1.5 : bias]); }, // 立体表面の細い線
    proj(x, y, z) {
      const p = world([x, y, z]);
      return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))];
    },
    spark(x, y, r, c1, c2) { sparks.push([Math.round(x), Math.round(y), r, c1 === undefined ? WHITE : c1, c2 === undefined ? (c1 === undefined ? WHITE : c1) : c2]); },
    glint(p, r, c1, c2) { const q = S.proj(p[0], p[1], p[2]); S.spark(q[0], q[1], r, c1, c2); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M, t = p.t;
    if (M) {
      const ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      let sa, sb;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; sa = -1e9; sb = 1e9; }
      else { if (D < 0 || A < 0) return false; const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const b = p.b, o = [ox, oy, oz], d = [dx, dy, dz];
      let lo = -1e9, hi = 1e9;
      for (let j = 0; j < 3; j++) {
        if (Math.abs(d[j]) < 1e-9) { if (o[j] < b[j * 2] || o[j] > b[j * 2 + 1]) return false; continue; }
        let a = (b[j * 2] - o[j]) / d[j], c = (b[j * 2 + 1] - o[j]) / d[j];
        if (a > c) { const w = a; a = c; c = w; }
        if (a > lo) lo = a;
        if (c < hi) hi = c;
      }
      const h = p.h;
      for (s = hi - 0.01; s >= lo; s -= 0.45) {
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, top = h(x, y);
        if (z > top) continue;
        const sx = dx < 0 ? -0.9 : 0.9, sy = dy < 0 ? -0.9 : 0.9;
        if (top - z < 1) {
          let a = h(x + 0.8, y), c = h(x - 0.8, y), e = h(x, y + 0.8), f = h(x, y - 0.8);
          const g = v => (v < b[4] ? top : v);
          const gx = (g(a) - g(c)) / 1.6, gy = (g(e) - g(f)) / 1.6, l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
        } else if (h(x + sx, y) < z) { hnx = dx < 0 ? -1 : 1; hny = 0; hnz = 0; }
        else { hnx = 0; hny = dy < 0 ? -1 : 1; hnz = 0; }
        hs = s; hlx = x; hly = y; hlz = z;
        return true;
      }
      return false;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null;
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
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, x, y);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [pts, color, bias] of lines) {
      for (let k = 0; k < pts.length - 1; k++) {
        const a = pts[k], b = pts[k + 1];
        const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(b[0] - a[0] - b[1] + a[1]), Math.abs((b[0] - a[0] + b[1] - a[1]) * 0.5 - b[2] + a[2]))));
        for (let j = 0; j <= n; j++) {
          const x = a[0] + (b[0] - a[0]) * j / n, y = a[1] + (b[1] - a[1]) * j / n, z = a[2] + (b[2] - a[2]) * j / n;
          const u = Math.floor(OX + K * (x - y)), v = Math.floor(OY + K * ((x + y) * 0.5 - z));
          if (u < 1 || v < 1 || u > size - 2 || v > size - 2) continue;
          const i = v * size + u, dv = x + y + z + bias;
          if (dv < dep[i]) continue;
          col[i] = color; lin[i] = color; dep[i] = dv - 1;
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

OX = 41; OY = 44; K = 0.87;
const paper = ramp("#e8d096", 0.35), metal = ramp("#99a2bc"), metalHi = ramp("#c6cee0"), dot = ramp("#fffcee", 0.35), wood = ramp("#cd8038"), well = ramp("#d8c58e", 0.45);
const seq = [[0, 0], [0, 2], [0, 4], [0, 1], [1, 0], [1, 3], [1, 2], [2, 1], [2, 2], [2, 4], [3, 0], [3, 3]];
const top = [[0, 0], [0, 2], [0, 3], [1, 0], [1, 1], [1, 4], [2, 0], [2, 3], [2, 4], [3, 1], [3, 2], [3, 4]];
function build(t, S) {
  S.bx(-20, 20, -18, 19, 0, 1.6, paper);
  const spot = (c, d) => [-16.4 + c * 9.4 + (d % 2) * 3.4, 6.6 + Math.floor(d / 2) * 3.4];
  for (const [c, d] of top) { const p = spot(c, d), y = p[1] - 20.6; S.ell(p[0], y, 1.6, 1.5, 1.5, 1.5, dot); S.line([[p[0] + 1.6, y + 0.4, 1.7], [p[0] + 0.4, y + 1.6, 1.7]], hex("#a8905c"), 0.2); }
  const frame = (x, y) => {
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 2; r++) {
        const u = x - (-18.6 + c * 9.4), v = y - (-4.4 + r * 9.6);
        if (u > 0 && u < 8 && v > 0 && v < 8.6) return u < 1.2 || v < 1.2 ? metal : well;
      }
    }
    return null;
  };
  S.bx(-21, 21, -6, 17, 1.6, 4.6, metal, (x, y, z, nx, ny, nz) => (nz > 0.5 ? frame(x, y) || metalHi : metal));
  for (const x of [-19.6, 19.6]) for (const y of [-4.6, 15.6]) S.ell(x, y, 4.8, 1.2, 1.2, 1, metal);
  const step = Math.floor(t / 4), phase = t % 4, count = step + (phase >= 1 ? 1 : 0);
  for (let k = 0; k < count; k++) { const p = spot(seq[k][0], seq[k][1]); S.ell(p[0], p[1], 5, 1.5, 1.5, 1.4, dot); }
  const g = spot(seq[step][0], seq[step][1]), lift = [4, 0, 1.5, 6][phase];
  const at = k => [g[0] + k * 0.22, g[1] - k * 0.12, 5 + lift + k * 0.97];
  S.rod(at(0), at(9), 0.5, 1.3, metalHi);
  S.rod(at(9), at(13), 2.2, 2.2, metal);
  const b = at(18);
  S.ell(b[0], b[1], b[2], 5.6, 5.6, 6, wood);
  S.glint([b[0] - 2, b[1] + 2, b[2] + 3], 0, WHITE);
  if (phase === 1) {
    const q = S.proj(g[0], g[1], 5);
    S.spark(q[0] - 4, q[1], 1, hex("#ffd84a"));
    S.spark(q[0] + 5, q[1] + 1, 0, hex("#ffd84a"));
    S.spark(q[0] - 2, q[1] + 4, 0, hex("#ffd84a"));
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return braille_slate_iso;
},
function(){
const slide_rule_iso = (() => {
  // 計算尺　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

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
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null;
  let OX = 40, OY = 56, K = 1; // 画面上の原点と拡大率

  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function hull(pts, mat, pat, ax, a0, a1) { // 凸多角形を押し出した立体。ax: 0=上下 1=奥行きy 2=奥行きx
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    const at = (u, v, w) => (ax === 0 ? [u, v, w] : ax === 1 ? [u, w, v] : [w, u, v]);
    const corners = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const v = at(ey, -ex, 0);
      pl.push(v[0], v[1], v[2], ey * p[0] - ex * p[1]);
      corners.push(at(p[0], p[1], a0), at(p[0], p[1], a1));
    }
    const u = at(0, 0, 1);
    pl.push(u[0], u[1], u[2], a1, -u[0], -u[1], -u[2], -a0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of corners) for (let j = 0; j < 3; j++) { if (p[j] < lo[j]) lo[j] = p[j]; if (p[j] > hi[j]) hi[j] = p[j]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }

  const S = {
    xf(M, origin) { curM = M || (origin ? Rz(0) : null); curT = origin || [0, 0, 0]; }, // world = M * local + origin
    bx(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { hull(pts, mat, pat, 0, z0, z1); },
    fpr(y0, y1, pts, mat, pat) { hull(pts, mat, pat, 1, y0, y1); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      const z = [d[0] / l, d[1] / l, d[2] / l];
      let x = Math.abs(z[2]) < 0.9 ? [-z[1], z[0], 0] : [z[2], 0, -z[0]];
      const xl = Math.hypot(x[0], x[1], x[2]); x = [x[0] / xl, x[1] / xl, x[2] / xl];
      const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
      const M = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
      const m0 = curM, t0 = curT, o = world(a);
      curM = m0 ? mul(m0, M) : M; curT = o;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    hmap(x0, x1, y0, y1, z0, z1, h, mat, pat) { // 高さの関数 h(x,y) で作る地形・板（外側は z0 未満を返す）
      add(3, { b: [x0, x1, y0, y1, z0, z1], h, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(pts, color, bias) { lines.push([pts.map(world), color, bias === undefined ? 1.5 : bias]); }, // 立体表面の細い線
    proj(x, y, z) {
      const p = world([x, y, z]);
      return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))];
    },
    spark(x, y, r, c1, c2) { sparks.push([Math.round(x), Math.round(y), r, c1 === undefined ? WHITE : c1, c2 === undefined ? (c1 === undefined ? WHITE : c1) : c2]); },
    glint(p, r, c1, c2) { const q = S.proj(p[0], p[1], p[2]); S.spark(q[0], q[1], r, c1, c2); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M, t = p.t;
    if (M) {
      const ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      let sa, sb;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; sa = -1e9; sb = 1e9; }
      else { if (D < 0 || A < 0) return false; const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const b = p.b, o = [ox, oy, oz], d = [dx, dy, dz];
      let lo = -1e9, hi = 1e9;
      for (let j = 0; j < 3; j++) {
        if (Math.abs(d[j]) < 1e-9) { if (o[j] < b[j * 2] || o[j] > b[j * 2 + 1]) return false; continue; }
        let a = (b[j * 2] - o[j]) / d[j], c = (b[j * 2 + 1] - o[j]) / d[j];
        if (a > c) { const w = a; a = c; c = w; }
        if (a > lo) lo = a;
        if (c < hi) hi = c;
      }
      const h = p.h;
      for (s = hi - 0.01; s >= lo; s -= 0.45) {
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, top = h(x, y);
        if (z > top) continue;
        const sx = dx < 0 ? -0.9 : 0.9, sy = dy < 0 ? -0.9 : 0.9;
        if (top - z < 1) {
          let a = h(x + 0.8, y), c = h(x - 0.8, y), e = h(x, y + 0.8), f = h(x, y - 0.8);
          const g = v => (v < b[4] ? top : v);
          const gx = (g(a) - g(c)) / 1.6, gy = (g(e) - g(f)) / 1.6, l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
        } else if (h(x + sx, y) < z) { hnx = dx < 0 ? -1 : 1; hny = 0; hnz = 0; }
        else { hnx = 0; hny = dy < 0 ? -1 : 1; hnz = 0; }
        hs = s; hlx = x; hly = y; hlz = z;
        return true;
      }
      return false;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null;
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
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, x, y);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [pts, color, bias] of lines) {
      for (let k = 0; k < pts.length - 1; k++) {
        const a = pts[k], b = pts[k + 1];
        const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(b[0] - a[0] - b[1] + a[1]), Math.abs((b[0] - a[0] + b[1] - a[1]) * 0.5 - b[2] + a[2]))));
        for (let j = 0; j <= n; j++) {
          const x = a[0] + (b[0] - a[0]) * j / n, y = a[1] + (b[1] - a[1]) * j / n, z = a[2] + (b[2] - a[2]) * j / n;
          const u = Math.floor(OX + K * (x - y)), v = Math.floor(OY + K * ((x + y) * 0.5 - z));
          if (u < 1 || v < 1 || u > size - 2 || v > size - 2) continue;
          const i = v * size + u, dv = x + y + z + bias;
          if (dv < dep[i]) continue;
          col[i] = color; lin[i] = color; dep[i] = dv - 1;
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

OX = 40; OY = 43; K = 0.93;
const ivory = ramp("#eed9a4", 0.4), ivoryS = ramp("#f8ebc2", 0.4), glass = ramp("#bfe8f4", 0.35), steel = ramp("#b4bed4"), tick = hex("#3a2a28"), red = hex("#e8323c");
function build(t, S) {
  const ph = t * TAU / 48, off = 3.5 * Math.sin(ph), cx = 13 * Math.sin(ph + 1.7);
  const look = base => x => (Math.abs(x - cx) < 6 ? glass : base);
  const stick = (x0, x1, y0, y1, z, base) => S.bx(x0, x1, y0, y1, 0, z, base, look(base));
  stick(-22, 22, -12, -4, 6, ivory);
  stick(-22 + off, 22 + off, -4, 4, 5, ivoryS);
  stick(-22, 22, 4, 12, 6, ivory);
  const ticks = (x0, x1, y, dir, gap, long, z) => {
    let n = 0;
    for (let x = x0; x <= x1; x += gap, n++) S.line([[x, y, z], [x, y + dir * (n % long === 0 ? 3.6 : n % 2 ? 1.2 : 2.2), z]], tick, 0.6);
  };
  ticks(-18, 18, -4.6, -1, 3, 4, 6);
  ticks(-19 + off, 19 + off, -3.4, 1, 3.4, 4, 5);
  ticks(-18 + off, 18 + off, 3.4, -1, 2.6, 5, 5);
  ticks(-18, 18, 4.8, 1, 3.6, 3, 6);
  for (let x = -16; x <= 16; x += 8) {
    S.line([[x, -10.5, 6], [x + 1.5, -10.5, 6]], tick, 0.6);
    S.line([[x + off, 0, 5], [x + off + 1.5, 0, 5]], red, 0.6);
    S.line([[x, 10.5, 6], [x + 1.5, 10.5, 6]], tick, 0.6);
  }
  // 側面の目盛り
  for (let x = -19; x <= 19; x += 4) S.line([[x, 12.2, 5.5], [x, 12.2, x % 8 === 5 || x % 8 === -3 ? 2 : 3.5]], tick);
  for (const x of [-24.5, 22]) {
    S.bx(x, x + 2.5, -12.6, -3.6, 0, 7.4, steel);
    S.bx(x, x + 2.5, 3.6, 12.6, 0, 7.4, steel);
  }
  // 透明カーソル
  for (const y of [-14.5, 12]) S.bx(cx - 7, cx + 7, y, y + 2.8, 0, 9, steel);
  for (const x of [cx - 6, cx + 6]) S.line([[x, -12, 8.6], [x, 12, 8.6]], steel[4], 2);
  S.line([[cx, -12, 8.6], [cx, 12, 8.6]], red, 3);
  const gy = -9 + (t * 3) % 18;
  S.line([[cx - 4.5, gy + 3, 8.6], [cx - 1.5, gy, 8.6]], WHITE, 3);
  if (t % 24 < 6) S.glint([cx + 6, -13, 11], 2, hex("#ffe060"), WHITE);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return slide_rule_iso;
}
]);
