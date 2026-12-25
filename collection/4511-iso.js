window.pixelBatch("4511-iso",[
function(){
const zaisu_iso = (() => {
  // 座椅子　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.6212, OX = 36, OY = 48;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標：+x は右下、+y は左下、+z は上。
  const N = 48, TAU = Math.PI * 2, PI = Math.PI;
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, round = Math.round, floor = Math.floor, hypot = Math.hypot, sqrt = Math.sqrt;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), ghostPx = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (round(c[2]) << 16) | (round(c[1]) << 8) | round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  const cache = {}, inks = {};
  const ink = h => inks[h] || (inks[h] = pack(rgb(h)));
  // 色名から5段階（暗→明）の階段を作る。先頭が ! の色は陰影なし
  function mat(m) {
    if (typeof m !== "string") return m;
    let r = cache[m];
    if (r) return r;
    if (m[0] === "!") { const c = ink(m.slice(1)); r = [c, c, c, c, c]; }
    else { const b = rgb(m); r = [mix(b, DARK, 0.56), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.55)].map(pack); }
    return (cache[m] = r);
  }
  const OUT = ink("#251728");

  const Rx = a => { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];

  let groups = [[]], cur = 0, curM = null, curT = null, post = [], under = [], count = 0;
  // 回転(pivot中心)と平行移動。引数なしで解除
  function xf(M, pivot, T) {
    if (!M && !T) { curM = null; curT = null; return; }
    const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(m, p);
    curM = m; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
  }
  const toWorld = p => { if (!curM) return p; const q = mv(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; };
  // 立体の登録先（0=本体、1以上=半透明風の分身）
  function group(n) { cur = n; while (groups.length <= n) groups.push([]); }
  function add(k, o, M, t) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = t === undefined ? curT : t; o.id = ++count;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; } else o.bc = o.c;
    groups[cur].push(o);
  }
  function box(cx, cy, cz, hx, hy, hz, m, pat) {
    const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
    add(0, { pl, c: [cx, cy, cz], r: hypot(hx, hy, hz), mat: mat(m), pat });
  }
  // 凸多角形の角柱。axis 2: pts=(x,y)を z方向へ / 1: (x,z)を y方向へ / 0: (y,z)を x方向へ
  function prism(axis, a0, a1, pts, m, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [], n = pts.length;
    let area = 0, lo = [1e9, 1e9], hi = [-1e9, -1e9];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = hypot(ex, ey) || 1;
      const a = dir * ey / l, b = -dir * ex / l, e = [0, 0, 0, a * p[0] + b * p[1]];
      e[u] = a; e[v] = b; pl.push(e[0], e[1], e[2], e[3]);
      lo = [min(lo[0], p[0]), min(lo[1], p[1])]; hi = [max(hi[0], p[0]), max(hi[1], p[1])];
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1; pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[axis] = (a0 + a1) / 2; c[u] = (lo[0] + hi[0]) / 2; c[v] = (lo[1] + hi[1]) / 2;
    add(0, { pl, c, r: hypot(a1 - a0, hi[0] - lo[0], hi[1] - lo[1]) / 2, mat: mat(m), pat });
  }
  // 円柱・円すい台（下半径r0、上半径r1）
  function cyl(cx, cy, z0, z1, r0, r1, m, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: hypot(max(r0, r1), (z1 - z0) / 2), mat: mat(m), pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, m, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: max(rx, ry, rz), mat: mat(m), pat });
  }
  // 画面で丸く見える球
  const ball = (x, y, z, r, m, pat) => ell(x, y, z, r, r, r * 1.18, m, pat);
  // 2点を結ぶ円すい台（脚・棒・ひも）。pat の z は始点からの距離
  function tube(a, b, r0, r1, m, pat) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hypot(d[0], d[1], d[2]);
    if (l < 0.05) return;
    const w = [d[0] / l, d[1] / l, d[2] / l];
    let e = abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
    const el = hypot(e[0], e[1], e[2]); e = [e[0] / el, e[1] / el, e[2] / el];
    const g = [w[1] * e[2] - w[2] * e[1], w[2] * e[0] - w[0] * e[2], w[0] * e[1] - w[1] * e[0]];
    let M = [e[0], g[0], w[0], e[1], g[1], w[1], e[2], g[2], w[2]], t = a;
    if (curM) { M = mul(curM, M); t = toWorld(a); }
    add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: hypot(max(r0, r1), l / 2), mat: mat(m), pat }, M, t);
  }
  // 点列に沿って球を並べる
  function chain(pts, r0, r1, m, pat, step) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
    const n = max(1, round(tot / (step || max(0.8, min(r0, r1) * 0.8))));
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
      ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, m, pat);
    }
  }
  // 点と線分の距離（模様の線に使う）
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    const k = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / l2));
    return hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside;
    }
    return inside;
  }

  // ここから画面への直接描画（効果用）
  function proj(p) {
    const w = toWorld(p);
    return [round(OX + K * (w[0] - w[1])), round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  // test=true のときは手前の立体に隠れる
  function dot(p, color, w, h, test) {
    const q = proj(p), c = ink(color);
    post.push(() => {
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) {
        const x = q[0] + i, y = q[1] + j;
        if (test && dep[y * size + x] > q[2] + 4) continue;
        put(x, y, c);
      }
    });
  }
  function line(a, b, color, test) {
    const p = proj(a), q = proj(b), c = ink(color);
    post.push(() => {
      const n = max(abs(q[0] - p[0]), abs(q[1] - p[1]), 1);
      for (let i = 0; i <= n; i++) {
        const x = round(p[0] + (q[0] - p[0]) * i / n), y = round(p[1] + (q[1] - p[1]) * i / n);
        if (test && dep[y * size + x] > p[2] + (q[2] - p[2]) * i / n + 4) continue;
        put(x, y, c);
      }
    });
  }
  function spark(p, r, color, core) {
    const q = proj(p), c = ink(color), m = ink(core || "#ffffff");
    post.push(() => {
      put(q[0], q[1], m);
      for (let k = 1; k <= r; k++) {
        const cc = k < r ? m : c;
        put(q[0] - k, q[1], cc); put(q[0] + k, q[1], cc); put(q[0], q[1] - k, cc); put(q[0], q[1] + k, cc);
      }
    });
  }
  function puff(p, r, c1, c2) {
    const q = proj(p), a = ink(c1), b = ink(c2 || c1);
    post.push(() => {
      for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r + 0.3) put(q[0] + i, q[1] + j, i + j > 0 ? b : a);
      }
    });
  }
  // 地面の影（立体より後ろに描く）
  function shadow(p, r, color) {
    const q = proj(p), c = ink(color), a = r * K * 1.41, b = r * K * 0.7;
    under.push(() => {
      for (let y = -Math.ceil(b); y <= b; y++) for (let x = -Math.ceil(a); x <= a; x++) {
        if ((x * x) / (a * a) + (y * y) / (b * b) > 1) continue;
        const X = q[0] + x, Y = q[1] + y;
        if (X >= 1 && Y >= 1 && X < size - 1 && Y < size - 1 && !px[Y * size + X]) px[Y * size + X] = c;
      }
    });
  }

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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (abs(dz) < 1e-6) { za = -1e9; zb = 1e9; if (oz < q[2] || oz > q[3]) return false; }
      if (A < 1e-9) { if (C > 0) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (D < 0) return false;
        const sq = sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A, lo = max(sa, za);
        if (sb >= zb) {
          if (zb < lo) return false;
          s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        } else {
          if (sb < lo) return false;
          s = sb;
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
    } else {
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
      const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }
  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.256, LY = 0.512, LZ = 0.82;
  function render(list) {
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of list) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = max(1, floor(bx - rx)), xb = min(size - 2, Math.ceil(bx + rx));
      const ya = max(1, floor(by - ry)), yb = min(size - 2, Math.ceil(by + ry));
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
            const o = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (o === null) continue;
            if (o) r = mat(o);
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.9 && p.k ? 4 : l > 0.6 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  const near = i => col[i - 1] || col[i + 1] || col[i - size] || col[i + size];
  function draw(f) {
    groups = [[]]; cur = 0; curM = null; curT = null; post = []; under = []; count = 0;
    scene(f, f / N, f / N * TAU);
    px.fill(0);
    ghostPx.fill(0);
    // 分身：縁は濃い青、内側は市松の淡い青
    for (let g = 1; g < groups.length; g++) {
      render(groups[g]);
      for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        if (!col[i - 1] || !col[i + 1] || !col[i - size] || !col[i + size]) ghostPx[i] = ink("#2c6ce0");
        else if ((x + y + g) % 2) ghostPx[i] = ink(((col[i] & 255) + ((col[i] >> 8) & 255)) < 232 ? "#48a0f8" : "#a8e4ff");
      }
    }
    render(groups[0]);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = near(i) ? OUT : ghostPx[i]; continue; }
        // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
        const d = dep[i] + 6;
        const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const fn of under) fn();
    for (const fn of post) fn();
    ctx.putImageData(img, 0, 0);
  }

  // 畳の小さな台に置いた紺の座椅子。背がかたんと倒れて起きる
  const NAVY = "#384c96", MAT = "#aab450", HERI = "#6e4c28";
  function scene(f, t, ph) {
    // 畳の台
    box(0, 0, 3, 24, 24, 3, MAT, (x, y, z, nx, ny, nz) => {
      if (nz > 0.9) {
        if (abs(x) > 20.5) return HERI;
        return ((y + 40) % 3.2) < 0.9 ? "#86963a" : undefined;
      }
      return "#86643a";
    });
    const c = (f + 8) % 48;
    let r = 0;
    if (c >= 16 && c < 22) r = (c - 16) / 6;
    else if (c >= 22 && c < 34) r = 1;
    else if (c >= 34 && c < 42) r = 1 - (c - 34) / 8;
    if (c === 22 || c === 23) r = 0.9;
    // 座面
    box(0, 3, 9, 14, 14, 3, NAVY, (x, y, z, nx, ny, nz) => {
      if (nz > 0.9) {
        if (abs(x) > 12.6 || y > 15.6) return "#90a4e8";
        for (const [bx, by] of [[-5, 0], [5, 0], [0, 7]]) if (hypot(x - bx, y - by) < 1.6) return "#1f2a62";
      }
      return undefined;
    });
    // 背もたれ
    xf(Rx(0.2 + r * 0.82), [0, -10, 12]);
    const back = (x, y, z, nx, ny) => {
      if (ny < 0.9) return undefined;
      if (abs(x) > 11.6 || z > 37.6) return "#90a4e8";
      return abs(z - 22) < 0.7 || abs(z - 30) < 0.7 ? "#1f2a62" : undefined;
    };
    prism(1, -15, -9, [[-13, 11], [13, 11], [13, 34], [9, 39], [-9, 39], [-13, 34]], NAVY, back);
    xf();
    // 留め具
    for (const x of [-14.5, 14.5]) tube([x - 1.5, -10, 12], [x + 1.5, -10, 12], 3.2, 3.2, "#aab0c4");
    // かたんの効果線
    if (c >= 22 && c < 28) {
      const d = (c - 22) / 2;
      for (let k = 0; k < 4; k++) {
        dot([12 + d + k, -32 - d, 26 + k], "#ff9a20", 2, 1);
        dot([15 + d + k, -32 - d - k, 17], "#ff9a20", 2, 1);
      }
    }
    if (c < 12) spark([-18, 6, 30], c % 6 < 3 ? 3 : 2, "#ffc830");
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return zaisu_iso;
},
function(){
const thai_tea_iso = (() => {
  // タイティー　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.7233, OX = 40, OY = 62;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標：+x は右下、+y は左下、+z は上。
  const N = 48, TAU = Math.PI * 2, PI = Math.PI;
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, round = Math.round, floor = Math.floor, hypot = Math.hypot, sqrt = Math.sqrt;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), ghostPx = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (round(c[2]) << 16) | (round(c[1]) << 8) | round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  const cache = {}, inks = {};
  const ink = h => inks[h] || (inks[h] = pack(rgb(h)));
  // 色名から5段階（暗→明）の階段を作る。先頭が ! の色は陰影なし
  function mat(m) {
    if (typeof m !== "string") return m;
    let r = cache[m];
    if (r) return r;
    if (m[0] === "!") { const c = ink(m.slice(1)); r = [c, c, c, c, c]; }
    else { const b = rgb(m); r = [mix(b, DARK, 0.56), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.55)].map(pack); }
    return (cache[m] = r);
  }
  const OUT = ink("#251728");

  const Rx = a => { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];

  let groups = [[]], cur = 0, curM = null, curT = null, post = [], under = [], count = 0;
  // 回転(pivot中心)と平行移動。引数なしで解除
  function xf(M, pivot, T) {
    if (!M && !T) { curM = null; curT = null; return; }
    const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(m, p);
    curM = m; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
  }
  const toWorld = p => { if (!curM) return p; const q = mv(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; };
  // 立体の登録先（0=本体、1以上=半透明風の分身）
  function group(n) { cur = n; while (groups.length <= n) groups.push([]); }
  function add(k, o, M, t) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = t === undefined ? curT : t; o.id = ++count;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; } else o.bc = o.c;
    groups[cur].push(o);
  }
  function box(cx, cy, cz, hx, hy, hz, m, pat) {
    const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
    add(0, { pl, c: [cx, cy, cz], r: hypot(hx, hy, hz), mat: mat(m), pat });
  }
  // 凸多角形の角柱。axis 2: pts=(x,y)を z方向へ / 1: (x,z)を y方向へ / 0: (y,z)を x方向へ
  function prism(axis, a0, a1, pts, m, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [], n = pts.length;
    let area = 0, lo = [1e9, 1e9], hi = [-1e9, -1e9];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = hypot(ex, ey) || 1;
      const a = dir * ey / l, b = -dir * ex / l, e = [0, 0, 0, a * p[0] + b * p[1]];
      e[u] = a; e[v] = b; pl.push(e[0], e[1], e[2], e[3]);
      lo = [min(lo[0], p[0]), min(lo[1], p[1])]; hi = [max(hi[0], p[0]), max(hi[1], p[1])];
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1; pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[axis] = (a0 + a1) / 2; c[u] = (lo[0] + hi[0]) / 2; c[v] = (lo[1] + hi[1]) / 2;
    add(0, { pl, c, r: hypot(a1 - a0, hi[0] - lo[0], hi[1] - lo[1]) / 2, mat: mat(m), pat });
  }
  // 円柱・円すい台（下半径r0、上半径r1）
  function cyl(cx, cy, z0, z1, r0, r1, m, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: hypot(max(r0, r1), (z1 - z0) / 2), mat: mat(m), pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, m, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: max(rx, ry, rz), mat: mat(m), pat });
  }
  // 画面で丸く見える球
  const ball = (x, y, z, r, m, pat) => ell(x, y, z, r, r, r * 1.18, m, pat);
  // 2点を結ぶ円すい台（脚・棒・ひも）。pat の z は始点からの距離
  function tube(a, b, r0, r1, m, pat) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hypot(d[0], d[1], d[2]);
    if (l < 0.05) return;
    const w = [d[0] / l, d[1] / l, d[2] / l];
    let e = abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
    const el = hypot(e[0], e[1], e[2]); e = [e[0] / el, e[1] / el, e[2] / el];
    const g = [w[1] * e[2] - w[2] * e[1], w[2] * e[0] - w[0] * e[2], w[0] * e[1] - w[1] * e[0]];
    let M = [e[0], g[0], w[0], e[1], g[1], w[1], e[2], g[2], w[2]], t = a;
    if (curM) { M = mul(curM, M); t = toWorld(a); }
    add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: hypot(max(r0, r1), l / 2), mat: mat(m), pat }, M, t);
  }
  // 点列に沿って球を並べる
  function chain(pts, r0, r1, m, pat, step) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
    const n = max(1, round(tot / (step || max(0.8, min(r0, r1) * 0.8))));
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
      ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, m, pat);
    }
  }
  // 点と線分の距離（模様の線に使う）
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    const k = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / l2));
    return hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside;
    }
    return inside;
  }

  // ここから画面への直接描画（効果用）
  function proj(p) {
    const w = toWorld(p);
    return [round(OX + K * (w[0] - w[1])), round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  // test=true のときは手前の立体に隠れる
  function dot(p, color, w, h, test) {
    const q = proj(p), c = ink(color);
    post.push(() => {
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) {
        const x = q[0] + i, y = q[1] + j;
        if (test && dep[y * size + x] > q[2] + 4) continue;
        put(x, y, c);
      }
    });
  }
  function line(a, b, color, test) {
    const p = proj(a), q = proj(b), c = ink(color);
    post.push(() => {
      const n = max(abs(q[0] - p[0]), abs(q[1] - p[1]), 1);
      for (let i = 0; i <= n; i++) {
        const x = round(p[0] + (q[0] - p[0]) * i / n), y = round(p[1] + (q[1] - p[1]) * i / n);
        if (test && dep[y * size + x] > p[2] + (q[2] - p[2]) * i / n + 4) continue;
        put(x, y, c);
      }
    });
  }
  function spark(p, r, color, core) {
    const q = proj(p), c = ink(color), m = ink(core || "#ffffff");
    post.push(() => {
      put(q[0], q[1], m);
      for (let k = 1; k <= r; k++) {
        const cc = k < r ? m : c;
        put(q[0] - k, q[1], cc); put(q[0] + k, q[1], cc); put(q[0], q[1] - k, cc); put(q[0], q[1] + k, cc);
      }
    });
  }
  function puff(p, r, c1, c2) {
    const q = proj(p), a = ink(c1), b = ink(c2 || c1);
    post.push(() => {
      for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r + 0.3) put(q[0] + i, q[1] + j, i + j > 0 ? b : a);
      }
    });
  }
  // 地面の影（立体より後ろに描く）
  function shadow(p, r, color) {
    const q = proj(p), c = ink(color), a = r * K * 1.41, b = r * K * 0.7;
    under.push(() => {
      for (let y = -Math.ceil(b); y <= b; y++) for (let x = -Math.ceil(a); x <= a; x++) {
        if ((x * x) / (a * a) + (y * y) / (b * b) > 1) continue;
        const X = q[0] + x, Y = q[1] + y;
        if (X >= 1 && Y >= 1 && X < size - 1 && Y < size - 1 && !px[Y * size + X]) px[Y * size + X] = c;
      }
    });
  }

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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (abs(dz) < 1e-6) { za = -1e9; zb = 1e9; if (oz < q[2] || oz > q[3]) return false; }
      if (A < 1e-9) { if (C > 0) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (D < 0) return false;
        const sq = sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A, lo = max(sa, za);
        if (sb >= zb) {
          if (zb < lo) return false;
          s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        } else {
          if (sb < lo) return false;
          s = sb;
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
    } else {
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
      const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }
  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.256, LY = 0.512, LZ = 0.82;
  function render(list) {
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of list) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = max(1, floor(bx - rx)), xb = min(size - 2, Math.ceil(bx + rx));
      const ya = max(1, floor(by - ry)), yb = min(size - 2, Math.ceil(by + ry));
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
            const o = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (o === null) continue;
            if (o) r = mat(o);
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.9 && p.k ? 4 : l > 0.6 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  const near = i => col[i - 1] || col[i + 1] || col[i - size] || col[i + size];
  function draw(f) {
    groups = [[]]; cur = 0; curM = null; curT = null; post = []; under = []; count = 0;
    scene(f, f / N, f / N * TAU);
    px.fill(0);
    ghostPx.fill(0);
    // 分身：縁は濃い青、内側は市松の淡い青
    for (let g = 1; g < groups.length; g++) {
      render(groups[g]);
      for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        if (!col[i - 1] || !col[i + 1] || !col[i - size] || !col[i + size]) ghostPx[i] = ink("#2c6ce0");
        else if ((x + y + g) % 2) ghostPx[i] = ink(((col[i] & 255) + ((col[i] >> 8) & 255)) < 232 ? "#48a0f8" : "#a8e4ff");
      }
    }
    render(groups[0]);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = near(i) ? OUT : ghostPx[i]; continue; }
        // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
        const d = dep[i] + 6;
        const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const fn of under) fn();
    for (const fn of post) fn();
    ctx.putImageData(img, 0, 0);
  }

  // 背の高いグラスの橙色のお茶に、白いミルクの渦と氷
  const TEA = "#ee741a", MILK = "#fdf0da", STRAW = "#24ac68";
  function scene(f, t, ph) {
    // 木の受け皿
    cyl(0, 0, 0, 4, 21, 22, "#b48040", (x, y, z, nx, ny, nz) => (nz > 0.9 && abs(hypot(x, y) - 18) < 1 ? "#86592e" : undefined));
    const glass = (x, y, z, nx, ny, nz) => {
      const d = hypot(x, y), a = Math.atan2(y, x);
      if (nz > 0.9) {
        if (d > 14.8) return "#cfeaf8";
        // 上面：泡立つミルクの渦
        const s = ((a / TAU * 2 + d / 7 - f / 24) % 1 + 1) % 1;
        return d > 1.5 && s < 0.22 ? "#f0a250" : MILK;
      }
      if (z < 8) return "#c4e4f4";
      const u = a - PI / 4;
      if (z > 43) return "#dff2fc";
      if (u > 0.72 && u < 0.94 && z < 40 && (z > 16 || z < 12)) return "!#ffffff";
      const milk = 34 + sin(a * 4 + ph * 2) * 3 + sin(a * 9 - ph) * 1.6;
      const drip = 34 - 13 * max(0, sin(a * 6 + 1.3)) ** 6 + 2 * sin(ph * 2 + a * 3);
      const edge = min(milk, drip);
      if (z > edge) return MILK;
      if (z > edge - 2.4) return "#ffb254";
      // 渦を描く白い筋
      const sw = ((a / PI + z / 13 - f / 24) % 2 + 2) % 2;
      if (z > 18 && sw < 0.16) return "#ffc880";
      for (const [ia, iz] of [[0.2, 19], [1.35, 24]]) {
        const du = (a - ia) * 15, dz = z - iz - sin(ph * 2 + ia * 3) * 1.6;
        if (abs(du + dz * 0.4) < 4 && abs(dz - du * 0.4) < 4) return "#ffac4c";
      }
      return undefined;
    };
    cyl(0, 0, 4, 45, 13, 16.5, TEA, glass);
    // 上の氷
    for (const [x, y, p] of [[6, -3, 0], [-6, 5, 2], [4, 8, 4]]) {
      const z = 45.5 + sin(ph * 2 + p) * 1.3;
      xf(mul(Rz(sin(ph + p) * 0.25 + p * 0.4), Rx(0.25)), [x, y, z]);
      box(x, y, z, 4, 4, 3.4, "#d4ecfa");
      xf();
    }
    // ストロー
    const stripe = (x, y, z) => (z % 8 < 2 ? "#a0f4c4" : undefined);
    tube([-4, -6, 40], [-8, -10, 62], 2.1, 2.1, STRAW, stripe);
    ball(-8, -10, 62, 2.1, STRAW);
    tube([-8, -10, 62], [1, -17, 66], 2.1, 2.1, STRAW, stripe);
    // 水滴
    for (let i = 0; i < 3; i++) {
      const q = (t + i / 3) % 1;
      const a = [0.25, 1.5, 0.9][i], z = 30 - i * 5 - q * 12;
      const r = 13 + (z - 4) * 0.085 + 0.4;
      const p = [cos(a) * r, sin(a) * r, z];
      dot(p, "#ffffff");
      dot([p[0], p[1], p[2] - 1.5], "#8accf0", 2, 1);
    }
    if (f % 24 < 8) spark([-10, 15, 42], f % 8 < 4 ? 3 : 2, "#ffb040");
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return thai_tea_iso;
},
function(){
const tsunami_tower_iso = (() => {
  // 津波避難タワー　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.5802, OX = 40, OY = 58;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標：+x は右下、+y は左下、+z は上。
  const N = 48, TAU = Math.PI * 2, PI = Math.PI;
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, round = Math.round, floor = Math.floor, hypot = Math.hypot, sqrt = Math.sqrt;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), ghostPx = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (round(c[2]) << 16) | (round(c[1]) << 8) | round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  const cache = {}, inks = {};
  const ink = h => inks[h] || (inks[h] = pack(rgb(h)));
  // 色名から5段階（暗→明）の階段を作る。先頭が ! の色は陰影なし
  function mat(m) {
    if (typeof m !== "string") return m;
    let r = cache[m];
    if (r) return r;
    if (m[0] === "!") { const c = ink(m.slice(1)); r = [c, c, c, c, c]; }
    else { const b = rgb(m); r = [mix(b, DARK, 0.56), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.55)].map(pack); }
    return (cache[m] = r);
  }
  const OUT = ink("#251728");

  const Rx = a => { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];

  let groups = [[]], cur = 0, curM = null, curT = null, post = [], under = [], count = 0;
  // 回転(pivot中心)と平行移動。引数なしで解除
  function xf(M, pivot, T) {
    if (!M && !T) { curM = null; curT = null; return; }
    const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(m, p);
    curM = m; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
  }
  const toWorld = p => { if (!curM) return p; const q = mv(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; };
  // 立体の登録先（0=本体、1以上=半透明風の分身）
  function group(n) { cur = n; while (groups.length <= n) groups.push([]); }
  function add(k, o, M, t) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = t === undefined ? curT : t; o.id = ++count;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; } else o.bc = o.c;
    groups[cur].push(o);
  }
  function box(cx, cy, cz, hx, hy, hz, m, pat) {
    const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
    add(0, { pl, c: [cx, cy, cz], r: hypot(hx, hy, hz), mat: mat(m), pat });
  }
  // 凸多角形の角柱。axis 2: pts=(x,y)を z方向へ / 1: (x,z)を y方向へ / 0: (y,z)を x方向へ
  function prism(axis, a0, a1, pts, m, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [], n = pts.length;
    let area = 0, lo = [1e9, 1e9], hi = [-1e9, -1e9];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = hypot(ex, ey) || 1;
      const a = dir * ey / l, b = -dir * ex / l, e = [0, 0, 0, a * p[0] + b * p[1]];
      e[u] = a; e[v] = b; pl.push(e[0], e[1], e[2], e[3]);
      lo = [min(lo[0], p[0]), min(lo[1], p[1])]; hi = [max(hi[0], p[0]), max(hi[1], p[1])];
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1; pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[axis] = (a0 + a1) / 2; c[u] = (lo[0] + hi[0]) / 2; c[v] = (lo[1] + hi[1]) / 2;
    add(0, { pl, c, r: hypot(a1 - a0, hi[0] - lo[0], hi[1] - lo[1]) / 2, mat: mat(m), pat });
  }
  // 円柱・円すい台（下半径r0、上半径r1）
  function cyl(cx, cy, z0, z1, r0, r1, m, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: hypot(max(r0, r1), (z1 - z0) / 2), mat: mat(m), pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, m, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: max(rx, ry, rz), mat: mat(m), pat });
  }
  // 画面で丸く見える球
  const ball = (x, y, z, r, m, pat) => ell(x, y, z, r, r, r * 1.18, m, pat);
  // 2点を結ぶ円すい台（脚・棒・ひも）。pat の z は始点からの距離
  function tube(a, b, r0, r1, m, pat) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hypot(d[0], d[1], d[2]);
    if (l < 0.05) return;
    const w = [d[0] / l, d[1] / l, d[2] / l];
    let e = abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
    const el = hypot(e[0], e[1], e[2]); e = [e[0] / el, e[1] / el, e[2] / el];
    const g = [w[1] * e[2] - w[2] * e[1], w[2] * e[0] - w[0] * e[2], w[0] * e[1] - w[1] * e[0]];
    let M = [e[0], g[0], w[0], e[1], g[1], w[1], e[2], g[2], w[2]], t = a;
    if (curM) { M = mul(curM, M); t = toWorld(a); }
    add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: hypot(max(r0, r1), l / 2), mat: mat(m), pat }, M, t);
  }
  // 点列に沿って球を並べる
  function chain(pts, r0, r1, m, pat, step) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
    const n = max(1, round(tot / (step || max(0.8, min(r0, r1) * 0.8))));
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
      ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, m, pat);
    }
  }
  // 点と線分の距離（模様の線に使う）
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    const k = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / l2));
    return hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside;
    }
    return inside;
  }

  // ここから画面への直接描画（効果用）
  function proj(p) {
    const w = toWorld(p);
    return [round(OX + K * (w[0] - w[1])), round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  // test=true のときは手前の立体に隠れる
  function dot(p, color, w, h, test) {
    const q = proj(p), c = ink(color);
    post.push(() => {
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) {
        const x = q[0] + i, y = q[1] + j;
        if (test && dep[y * size + x] > q[2] + 4) continue;
        put(x, y, c);
      }
    });
  }
  function line(a, b, color, test) {
    const p = proj(a), q = proj(b), c = ink(color);
    post.push(() => {
      const n = max(abs(q[0] - p[0]), abs(q[1] - p[1]), 1);
      for (let i = 0; i <= n; i++) {
        const x = round(p[0] + (q[0] - p[0]) * i / n), y = round(p[1] + (q[1] - p[1]) * i / n);
        if (test && dep[y * size + x] > p[2] + (q[2] - p[2]) * i / n + 4) continue;
        put(x, y, c);
      }
    });
  }
  function spark(p, r, color, core) {
    const q = proj(p), c = ink(color), m = ink(core || "#ffffff");
    post.push(() => {
      put(q[0], q[1], m);
      for (let k = 1; k <= r; k++) {
        const cc = k < r ? m : c;
        put(q[0] - k, q[1], cc); put(q[0] + k, q[1], cc); put(q[0], q[1] - k, cc); put(q[0], q[1] + k, cc);
      }
    });
  }
  function puff(p, r, c1, c2) {
    const q = proj(p), a = ink(c1), b = ink(c2 || c1);
    post.push(() => {
      for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r + 0.3) put(q[0] + i, q[1] + j, i + j > 0 ? b : a);
      }
    });
  }
  // 地面の影（立体より後ろに描く）
  function shadow(p, r, color) {
    const q = proj(p), c = ink(color), a = r * K * 1.41, b = r * K * 0.7;
    under.push(() => {
      for (let y = -Math.ceil(b); y <= b; y++) for (let x = -Math.ceil(a); x <= a; x++) {
        if ((x * x) / (a * a) + (y * y) / (b * b) > 1) continue;
        const X = q[0] + x, Y = q[1] + y;
        if (X >= 1 && Y >= 1 && X < size - 1 && Y < size - 1 && !px[Y * size + X]) px[Y * size + X] = c;
      }
    });
  }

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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (abs(dz) < 1e-6) { za = -1e9; zb = 1e9; if (oz < q[2] || oz > q[3]) return false; }
      if (A < 1e-9) { if (C > 0) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (D < 0) return false;
        const sq = sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A, lo = max(sa, za);
        if (sb >= zb) {
          if (zb < lo) return false;
          s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        } else {
          if (sb < lo) return false;
          s = sb;
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
    } else {
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
      const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }
  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.256, LY = 0.512, LZ = 0.82;
  function render(list) {
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of list) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = max(1, floor(bx - rx)), xb = min(size - 2, Math.ceil(bx + rx));
      const ya = max(1, floor(by - ry)), yb = min(size - 2, Math.ceil(by + ry));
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
            const o = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (o === null) continue;
            if (o) r = mat(o);
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.9 && p.k ? 4 : l > 0.6 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  const near = i => col[i - 1] || col[i + 1] || col[i - size] || col[i + size];
  function draw(f) {
    groups = [[]]; cur = 0; curM = null; curT = null; post = []; under = []; count = 0;
    scene(f, f / N, f / N * TAU);
    px.fill(0);
    ghostPx.fill(0);
    // 分身：縁は濃い青、内側は市松の淡い青
    for (let g = 1; g < groups.length; g++) {
      render(groups[g]);
      for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        if (!col[i - 1] || !col[i + 1] || !col[i - size] || !col[i + size]) ghostPx[i] = ink("#2c6ce0");
        else if ((x + y + g) % 2) ghostPx[i] = ink(((col[i] & 255) + ((col[i] >> 8) & 255)) < 232 ? "#48a0f8" : "#a8e4ff");
      }
    }
    render(groups[0]);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = near(i) ? OUT : ghostPx[i]; continue; }
        // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
        const d = dep[i] + 6;
        const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const fn of under) fn();
    for (const fn of post) fn();
    ctx.putImageData(img, 0, 0);
  }

  // 鉄骨4本脚の高い避難台と外階段、回転灯と旗。足元は波
  const STEEL = "#5c9cd0", DECK = "#c2cce0", RED = "#f03c3c";
  function scene(f, t, ph) {
    // 地面と波
    box(3, 3, 1.5, 24, 24, 1.5, "#9c98a0", (x, y, z, nx, ny, nz) => {
      const edge = max(x, y) > 18 || min(x, y) < -14;
      if (nz > 0.9) {
        if (!edge) return undefined;
        return sin((x - y) / 3.2 - ph * 2) + sin((x + y) / 4) > 1 ? "!#ffffff" : "#2e90d8";
      }
      return z > 2 + sin((x - y) / 3 - ph * 2) * 0.8 ? "!#ffffff" : "#2478c8";
    });
    // 脚と筋交い
    const L = [[-11, -11], [11, -11], [-11, 11], [11, 11]];
    for (const [x, y] of L) tube([x * 1.2, y * 1.2, 2], [x, y, 38], 1.9, 1.6, STEEL);
    for (const [a, b] of [[0, 1], [0, 2], [1, 3], [2, 3]]) {
      const p = L[a], q = L[b];
      tube([p[0] * 1.15, p[1] * 1.15, 6], [q[0] * 1.07, q[1] * 1.07, 22], 0.8, 0.8, "#70aed8");
      tube([q[0] * 1.15, q[1] * 1.15, 6], [p[0] * 1.07, p[1] * 1.07, 22], 0.8, 0.8, "#70aed8");
      tube([p[0] * 1.06, p[1] * 1.06, 22], [q[0] * 1.06, q[1] * 1.06, 22], 1, 1, STEEL);
    }
    // 避難台
    box(0, 0, 39, 15, 15, 2.2, DECK, (x, y, z, nx, ny, nz) => (nz < 0.9 && abs(z - 39) < 1 ? RED : undefined));
    // 手すり（奥）
    const rail = (a, b) => {
      tube([a[0], a[1], 49], [b[0], b[1], 49], 0.9, 0.9, STEEL);
      for (let k = 0; k <= 4; k++) cyl(a[0] + (b[0] - a[0]) * k / 4, a[1] + (b[1] - a[1]) * k / 4, 41, 49, 0.8, 0.8, STEEL);
    };
    rail([-14, -14], [14, -14]);
    rail([-14, -14], [-14, 14]);
    // 避難者
    for (const [x, y, c] of [[-5, 4, "#ff9c32"], [5, -3, "#48c870"]]) {
      cyl(x, y, 41, 49, 3, 2.4, c);
      ball(x, y, 52, 3, "#f0b080");
      ball(x - 0.6, y - 0.6, 53.6, 2.7, "#5a3424");
      dot([x + 2.6, y + 1, 52], "#251728", 1, 1, true);
      dot([x + 1, y + 2.6, 52], "#251728", 1, 1, true);
    }
    // 手すり（手前）
    rail([-14, 14], [14, 14]);
    rail([14, -14], [14, 2]);
    // 外階段
    for (let i = 0; i < 12; i++) box(19, 24 - i * 1.9, 4.5 + i * 3.1, 4, 1.8, 1.5, DECK);
    box(18, 2, 39.5, 4, 3, 1.8, DECK);
    tube([23, 25, 11], [23, 4, 46], 0.9, 0.9, RED);
    for (const [y, z] of [[25, 3], [15, 19], [5, 35]]) tube([23, y, z], [23, y, z + 9], 0.8, 0.8, RED);
    // 回転灯
    const on = f % 12 < 6;
    cyl(-10, 10, 41, 56, 1.2, 1.2, DECK);
    cyl(-10, 10, 56, 58, 4.4, 4.4, DECK);
    const beam = floor(f / 3) % 4 * PI / 2;
    ell(-10, 10, 59, 3.8, 3.8, 5, on ? "#ff4a40" : "#b01c28", (x, y, z) => (z > 59 && Math.cos(Math.atan2(y - 10, x + 10) - beam - 0.8) > 0.86 ? "!#ffe0d0" : undefined));
    if (on) {
      for (const [dx, dz] of [[-1, 0], [-0.7, 0.7], [0, 1], [0.7, 0.7], [1, 0]]) {
        line([-10 + dx * 6, 10 - dx * 6, 60 + dz * 8], [-10 + dx * 9, 10 - dx * 9, 60 + dz * 12], "#ff8a30");
      }
    }
    // 旗
    cyl(-13, -13, 41, 72, 0.9, 0.9, DECK);
    ball(-13, -13, 72.5, 1.5, "#ffd850");
    for (let u = 0; u < 16; u++) {
      const w = sin(u / 3 - ph * 3) * 1.8 * min(1, u / 6);
      const hi = sin(u / 3 - ph * 3 + 1) > 0;
      box(-12.5 + u, -13 + w * 0.4, 66 - w * 0.5, 0.75, 0.8, 5, hi ? "#ff5a50" : "#c41c2c", (x, y, z) => ((u < 8) === (z > 66 - w * 0.5) ? "#ffffff" : undefined));
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tsunami_tower_iso;
},
function(){
const flower_bouquet_iso = (() => {
  // 花束ブーケ　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.6684, OX = 38, OY = 58;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標：+x は右下、+y は左下、+z は上。
  const N = 48, TAU = Math.PI * 2, PI = Math.PI;
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, round = Math.round, floor = Math.floor, hypot = Math.hypot, sqrt = Math.sqrt;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), ghostPx = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (round(c[2]) << 16) | (round(c[1]) << 8) | round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  const cache = {}, inks = {};
  const ink = h => inks[h] || (inks[h] = pack(rgb(h)));
  // 色名から5段階（暗→明）の階段を作る。先頭が ! の色は陰影なし
  function mat(m) {
    if (typeof m !== "string") return m;
    let r = cache[m];
    if (r) return r;
    if (m[0] === "!") { const c = ink(m.slice(1)); r = [c, c, c, c, c]; }
    else { const b = rgb(m); r = [mix(b, DARK, 0.56), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.55)].map(pack); }
    return (cache[m] = r);
  }
  const OUT = ink("#251728");

  const Rx = a => { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];

  let groups = [[]], cur = 0, curM = null, curT = null, post = [], under = [], count = 0;
  // 回転(pivot中心)と平行移動。引数なしで解除
  function xf(M, pivot, T) {
    if (!M && !T) { curM = null; curT = null; return; }
    const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(m, p);
    curM = m; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
  }
  const toWorld = p => { if (!curM) return p; const q = mv(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; };
  // 立体の登録先（0=本体、1以上=半透明風の分身）
  function group(n) { cur = n; while (groups.length <= n) groups.push([]); }
  function add(k, o, M, t) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = t === undefined ? curT : t; o.id = ++count;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; } else o.bc = o.c;
    groups[cur].push(o);
  }
  function box(cx, cy, cz, hx, hy, hz, m, pat) {
    const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
    add(0, { pl, c: [cx, cy, cz], r: hypot(hx, hy, hz), mat: mat(m), pat });
  }
  // 凸多角形の角柱。axis 2: pts=(x,y)を z方向へ / 1: (x,z)を y方向へ / 0: (y,z)を x方向へ
  function prism(axis, a0, a1, pts, m, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [], n = pts.length;
    let area = 0, lo = [1e9, 1e9], hi = [-1e9, -1e9];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = hypot(ex, ey) || 1;
      const a = dir * ey / l, b = -dir * ex / l, e = [0, 0, 0, a * p[0] + b * p[1]];
      e[u] = a; e[v] = b; pl.push(e[0], e[1], e[2], e[3]);
      lo = [min(lo[0], p[0]), min(lo[1], p[1])]; hi = [max(hi[0], p[0]), max(hi[1], p[1])];
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1; pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[axis] = (a0 + a1) / 2; c[u] = (lo[0] + hi[0]) / 2; c[v] = (lo[1] + hi[1]) / 2;
    add(0, { pl, c, r: hypot(a1 - a0, hi[0] - lo[0], hi[1] - lo[1]) / 2, mat: mat(m), pat });
  }
  // 円柱・円すい台（下半径r0、上半径r1）
  function cyl(cx, cy, z0, z1, r0, r1, m, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: hypot(max(r0, r1), (z1 - z0) / 2), mat: mat(m), pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, m, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: max(rx, ry, rz), mat: mat(m), pat });
  }
  // 画面で丸く見える球
  const ball = (x, y, z, r, m, pat) => ell(x, y, z, r, r, r * 1.18, m, pat);
  // 2点を結ぶ円すい台（脚・棒・ひも）。pat の z は始点からの距離
  function tube(a, b, r0, r1, m, pat) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hypot(d[0], d[1], d[2]);
    if (l < 0.05) return;
    const w = [d[0] / l, d[1] / l, d[2] / l];
    let e = abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
    const el = hypot(e[0], e[1], e[2]); e = [e[0] / el, e[1] / el, e[2] / el];
    const g = [w[1] * e[2] - w[2] * e[1], w[2] * e[0] - w[0] * e[2], w[0] * e[1] - w[1] * e[0]];
    let M = [e[0], g[0], w[0], e[1], g[1], w[1], e[2], g[2], w[2]], t = a;
    if (curM) { M = mul(curM, M); t = toWorld(a); }
    add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: hypot(max(r0, r1), l / 2), mat: mat(m), pat }, M, t);
  }
  // 点列に沿って球を並べる
  function chain(pts, r0, r1, m, pat, step) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
    const n = max(1, round(tot / (step || max(0.8, min(r0, r1) * 0.8))));
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
      ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, m, pat);
    }
  }
  // 点と線分の距離（模様の線に使う）
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    const k = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / l2));
    return hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside;
    }
    return inside;
  }

  // ここから画面への直接描画（効果用）
  function proj(p) {
    const w = toWorld(p);
    return [round(OX + K * (w[0] - w[1])), round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  // test=true のときは手前の立体に隠れる
  function dot(p, color, w, h, test) {
    const q = proj(p), c = ink(color);
    post.push(() => {
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) {
        const x = q[0] + i, y = q[1] + j;
        if (test && dep[y * size + x] > q[2] + 4) continue;
        put(x, y, c);
      }
    });
  }
  function line(a, b, color, test) {
    const p = proj(a), q = proj(b), c = ink(color);
    post.push(() => {
      const n = max(abs(q[0] - p[0]), abs(q[1] - p[1]), 1);
      for (let i = 0; i <= n; i++) {
        const x = round(p[0] + (q[0] - p[0]) * i / n), y = round(p[1] + (q[1] - p[1]) * i / n);
        if (test && dep[y * size + x] > p[2] + (q[2] - p[2]) * i / n + 4) continue;
        put(x, y, c);
      }
    });
  }
  function spark(p, r, color, core) {
    const q = proj(p), c = ink(color), m = ink(core || "#ffffff");
    post.push(() => {
      put(q[0], q[1], m);
      for (let k = 1; k <= r; k++) {
        const cc = k < r ? m : c;
        put(q[0] - k, q[1], cc); put(q[0] + k, q[1], cc); put(q[0], q[1] - k, cc); put(q[0], q[1] + k, cc);
      }
    });
  }
  function puff(p, r, c1, c2) {
    const q = proj(p), a = ink(c1), b = ink(c2 || c1);
    post.push(() => {
      for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r + 0.3) put(q[0] + i, q[1] + j, i + j > 0 ? b : a);
      }
    });
  }
  // 地面の影（立体より後ろに描く）
  function shadow(p, r, color) {
    const q = proj(p), c = ink(color), a = r * K * 1.41, b = r * K * 0.7;
    under.push(() => {
      for (let y = -Math.ceil(b); y <= b; y++) for (let x = -Math.ceil(a); x <= a; x++) {
        if ((x * x) / (a * a) + (y * y) / (b * b) > 1) continue;
        const X = q[0] + x, Y = q[1] + y;
        if (X >= 1 && Y >= 1 && X < size - 1 && Y < size - 1 && !px[Y * size + X]) px[Y * size + X] = c;
      }
    });
  }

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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (abs(dz) < 1e-6) { za = -1e9; zb = 1e9; if (oz < q[2] || oz > q[3]) return false; }
      if (A < 1e-9) { if (C > 0) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (D < 0) return false;
        const sq = sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A, lo = max(sa, za);
        if (sb >= zb) {
          if (zb < lo) return false;
          s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        } else {
          if (sb < lo) return false;
          s = sb;
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
    } else {
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
      const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }
  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.256, LY = 0.512, LZ = 0.82;
  function render(list) {
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of list) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = max(1, floor(bx - rx)), xb = min(size - 2, Math.ceil(bx + rx));
      const ya = max(1, floor(by - ry)), yb = min(size - 2, Math.ceil(by + ry));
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
            const o = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (o === null) continue;
            if (o) r = mat(o);
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.9 && p.k ? 4 : l > 0.6 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  const near = i => col[i - 1] || col[i + 1] || col[i - size] || col[i + size];
  function draw(f) {
    groups = [[]]; cur = 0; curM = null; curT = null; post = []; under = []; count = 0;
    scene(f, f / N, f / N * TAU);
    px.fill(0);
    ghostPx.fill(0);
    // 分身：縁は濃い青、内側は市松の淡い青
    for (let g = 1; g < groups.length; g++) {
      render(groups[g]);
      for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        if (!col[i - 1] || !col[i + 1] || !col[i - size] || !col[i + size]) ghostPx[i] = ink("#2c6ce0");
        else if ((x + y + g) % 2) ghostPx[i] = ink(((col[i] & 255) + ((col[i] >> 8) & 255)) < 232 ? "#48a0f8" : "#a8e4ff");
      }
    }
    render(groups[0]);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = near(i) ? OUT : ghostPx[i]; continue; }
        // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
        const d = dep[i] + 6;
        const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const fn of under) fn();
    for (const fn of post) fn();
    ctx.putImageData(img, 0, 0);
  }

  // 薄紙の円すいに束ねた花。花が順に開き花びらが舞う
  const PINK = "#ff74a4", WHITE = "#f0f0fc", YEL = "#ffd02c", LEAF = "#38a84a", RIB = "#e83044";
  function flower(x, y, z, r, c, core, open, a0) {
    const s = r * (0.74 + 0.26 * open);
    for (let k = 0; k < 5; k++) {
      const a = a0 + k * TAU / 5;
      ell(x + cos(a) * s * 0.66, y + sin(a) * s * 0.66, z + open * 1.2, s * 0.52, s * 0.52, s * 0.36, c);
    }
    ball(x + 0.8, y + 0.8, z + 1.8, s * 0.34, core);
  }
  function scene(f, t, ph) {
    // 葉
    for (let i = 0; i < 9; i++) {
      const a = i * TAU / 9 + 0.2 + sin(ph * 2 + i) * 0.04;
      const c = cos(a), s = sin(a);
      xf(mul(Rz(a), Ry(-0.45)), [c * 13, s * 13, 37]);
      ell(c * 13 + 7, s * 13, 37, 9, 4.6, 1.6, LEAF, (x, y) => (abs(y - s * 13) < 0.6 ? "#175a30" : undefined));
      xf();
    }
    const op = i => max(0, min(1, 0.5 + sin(ph - i * TAU / 7) * 1.2));
    flower(-11, -9, 46, 8.4, WHITE, YEL, op(0), 0.3);
    flower(2, -12, 49, 8.6, PINK, YEL, op(1), 1);
    flower(12, -5, 45, 8, YEL, "#e08a18", op(2), 0);
    flower(-12, 4, 45, 8, YEL, "#e08a18", op(3), 0.7);
    flower(0, -1, 52, 9, WHITE, PINK, op(4), -1.2);
    flower(11, 8, 43, 8.4, WHITE, YEL, op(5), 0.5);
    flower(-2, 11, 45, 9, PINK, YEL, op(6), 1.2);
    // 薄紙
    cyl(0, 0, 3, 39, 4, 19, "#f0dcb8", (x, y, z, nx, ny, nz) => {
      if (nz > 0.9) return null;
      const a = Math.atan2(y, x);
      if (z > 33 + abs(((a / TAU * 8 + 0.25) % 1 + 1) % 1 - 0.5) * 12) return null;
      const u = ((a - PI / 4 + (z - 20) * 0.028) % TAU + TAU) % TAU;
      if (u < 0.14 || u > TAU - 0.08) return "#c4a888";
      return u > 0.14 && u < 1.5 ? "#fff4de" : undefined;
    });
    // リボン
    const w = sin(ph * 2);
    cyl(0, 0, 15, 20, 9.4, 11.4, RIB);
    const front = (d, h, z) => [d * 0.7 + h * 0.7, -d * 0.7 + h * 0.7, z];
    chain([front(0, 12, 16), front(-7 - w, 13, 9), front(-9 - w * 1.6, 14, 1)], 1.8, 1.6, RIB, undefined, 1.2);
    chain([front(1, 12, 16), front(8 - w, 13, 8), front(11 - w * 1.6, 14, 2)], 1.8, 1.6, RIB, undefined, 1.2);
    for (const s of [-1, 1]) {
      ell(...front(s * 6.4, 12.5, 19.5), 4.2, 4.2, 4.2, RIB);
      ell(...front(s * 6.4, 15.6, 20.2), 1.8, 1.8, 1.6, "#8a0c24");
    }
    ball(...front(0, 15, 18), 3.2, "#ff5a60");
    // 舞う花びら
    for (let i = 0; i < 5; i++) {
      const q = (t + i / 5) % 1;
      const u = [-30, 29, -26, 24, 32][i] + sin(q * TAU * 2 + i) * 3;
      const p = [u * 0.7, -u * 0.7, 58 - q * 52];
      const c = [PINK, "#ffa4c4", "#ffd02c", "#ff8ab4", PINK][i];
      dot(p, c, 2, 2);
      dot([p[0], p[1], p[2] - 1.4], "#d84a80", 1, 1);
      dot([p[0] + (sin(q * 20) > 0 ? 1.6 : -0.8), p[1] - (sin(q * 20) > 0 ? 1.6 : -0.8), p[2] - 1], c);
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return flower_bouquet_iso;
},
function(){
const numbering_stamp_iso = (() => {
  // ナンバリングスタンプ　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.6947, OX = 46, OY = 55;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標：+x は右下、+y は左下、+z は上。
  const N = 48, TAU = Math.PI * 2, PI = Math.PI;
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, round = Math.round, floor = Math.floor, hypot = Math.hypot, sqrt = Math.sqrt;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), ghostPx = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (round(c[2]) << 16) | (round(c[1]) << 8) | round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  const cache = {}, inks = {};
  const ink = h => inks[h] || (inks[h] = pack(rgb(h)));
  // 色名から5段階（暗→明）の階段を作る。先頭が ! の色は陰影なし
  function mat(m) {
    if (typeof m !== "string") return m;
    let r = cache[m];
    if (r) return r;
    if (m[0] === "!") { const c = ink(m.slice(1)); r = [c, c, c, c, c]; }
    else { const b = rgb(m); r = [mix(b, DARK, 0.56), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.55)].map(pack); }
    return (cache[m] = r);
  }
  const OUT = ink("#251728");

  const Rx = a => { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];

  let groups = [[]], cur = 0, curM = null, curT = null, post = [], under = [], count = 0;
  // 回転(pivot中心)と平行移動。引数なしで解除
  function xf(M, pivot, T) {
    if (!M && !T) { curM = null; curT = null; return; }
    const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(m, p);
    curM = m; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
  }
  const toWorld = p => { if (!curM) return p; const q = mv(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; };
  // 立体の登録先（0=本体、1以上=半透明風の分身）
  function group(n) { cur = n; while (groups.length <= n) groups.push([]); }
  function add(k, o, M, t) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = t === undefined ? curT : t; o.id = ++count;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; } else o.bc = o.c;
    groups[cur].push(o);
  }
  function box(cx, cy, cz, hx, hy, hz, m, pat) {
    const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
    add(0, { pl, c: [cx, cy, cz], r: hypot(hx, hy, hz), mat: mat(m), pat });
  }
  // 凸多角形の角柱。axis 2: pts=(x,y)を z方向へ / 1: (x,z)を y方向へ / 0: (y,z)を x方向へ
  function prism(axis, a0, a1, pts, m, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [], n = pts.length;
    let area = 0, lo = [1e9, 1e9], hi = [-1e9, -1e9];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = hypot(ex, ey) || 1;
      const a = dir * ey / l, b = -dir * ex / l, e = [0, 0, 0, a * p[0] + b * p[1]];
      e[u] = a; e[v] = b; pl.push(e[0], e[1], e[2], e[3]);
      lo = [min(lo[0], p[0]), min(lo[1], p[1])]; hi = [max(hi[0], p[0]), max(hi[1], p[1])];
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1; pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[axis] = (a0 + a1) / 2; c[u] = (lo[0] + hi[0]) / 2; c[v] = (lo[1] + hi[1]) / 2;
    add(0, { pl, c, r: hypot(a1 - a0, hi[0] - lo[0], hi[1] - lo[1]) / 2, mat: mat(m), pat });
  }
  // 円柱・円すい台（下半径r0、上半径r1）
  function cyl(cx, cy, z0, z1, r0, r1, m, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: hypot(max(r0, r1), (z1 - z0) / 2), mat: mat(m), pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, m, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: max(rx, ry, rz), mat: mat(m), pat });
  }
  // 画面で丸く見える球
  const ball = (x, y, z, r, m, pat) => ell(x, y, z, r, r, r * 1.18, m, pat);
  // 2点を結ぶ円すい台（脚・棒・ひも）。pat の z は始点からの距離
  function tube(a, b, r0, r1, m, pat) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hypot(d[0], d[1], d[2]);
    if (l < 0.05) return;
    const w = [d[0] / l, d[1] / l, d[2] / l];
    let e = abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
    const el = hypot(e[0], e[1], e[2]); e = [e[0] / el, e[1] / el, e[2] / el];
    const g = [w[1] * e[2] - w[2] * e[1], w[2] * e[0] - w[0] * e[2], w[0] * e[1] - w[1] * e[0]];
    let M = [e[0], g[0], w[0], e[1], g[1], w[1], e[2], g[2], w[2]], t = a;
    if (curM) { M = mul(curM, M); t = toWorld(a); }
    add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: hypot(max(r0, r1), l / 2), mat: mat(m), pat }, M, t);
  }
  // 点列に沿って球を並べる
  function chain(pts, r0, r1, m, pat, step) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
    const n = max(1, round(tot / (step || max(0.8, min(r0, r1) * 0.8))));
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
      ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, m, pat);
    }
  }
  // 点と線分の距離（模様の線に使う）
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    const k = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / l2));
    return hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside;
    }
    return inside;
  }

  // ここから画面への直接描画（効果用）
  function proj(p) {
    const w = toWorld(p);
    return [round(OX + K * (w[0] - w[1])), round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  // test=true のときは手前の立体に隠れる
  function dot(p, color, w, h, test) {
    const q = proj(p), c = ink(color);
    post.push(() => {
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) {
        const x = q[0] + i, y = q[1] + j;
        if (test && dep[y * size + x] > q[2] + 4) continue;
        put(x, y, c);
      }
    });
  }
  function line(a, b, color, test) {
    const p = proj(a), q = proj(b), c = ink(color);
    post.push(() => {
      const n = max(abs(q[0] - p[0]), abs(q[1] - p[1]), 1);
      for (let i = 0; i <= n; i++) {
        const x = round(p[0] + (q[0] - p[0]) * i / n), y = round(p[1] + (q[1] - p[1]) * i / n);
        if (test && dep[y * size + x] > p[2] + (q[2] - p[2]) * i / n + 4) continue;
        put(x, y, c);
      }
    });
  }
  function spark(p, r, color, core) {
    const q = proj(p), c = ink(color), m = ink(core || "#ffffff");
    post.push(() => {
      put(q[0], q[1], m);
      for (let k = 1; k <= r; k++) {
        const cc = k < r ? m : c;
        put(q[0] - k, q[1], cc); put(q[0] + k, q[1], cc); put(q[0], q[1] - k, cc); put(q[0], q[1] + k, cc);
      }
    });
  }
  function puff(p, r, c1, c2) {
    const q = proj(p), a = ink(c1), b = ink(c2 || c1);
    post.push(() => {
      for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r + 0.3) put(q[0] + i, q[1] + j, i + j > 0 ? b : a);
      }
    });
  }
  // 地面の影（立体より後ろに描く）
  function shadow(p, r, color) {
    const q = proj(p), c = ink(color), a = r * K * 1.41, b = r * K * 0.7;
    under.push(() => {
      for (let y = -Math.ceil(b); y <= b; y++) for (let x = -Math.ceil(a); x <= a; x++) {
        if ((x * x) / (a * a) + (y * y) / (b * b) > 1) continue;
        const X = q[0] + x, Y = q[1] + y;
        if (X >= 1 && Y >= 1 && X < size - 1 && Y < size - 1 && !px[Y * size + X]) px[Y * size + X] = c;
      }
    });
  }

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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (abs(dz) < 1e-6) { za = -1e9; zb = 1e9; if (oz < q[2] || oz > q[3]) return false; }
      if (A < 1e-9) { if (C > 0) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (D < 0) return false;
        const sq = sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A, lo = max(sa, za);
        if (sb >= zb) {
          if (zb < lo) return false;
          s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        } else {
          if (sb < lo) return false;
          s = sb;
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
    } else {
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
      const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }
  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.256, LY = 0.512, LZ = 0.82;
  function render(list) {
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of list) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = max(1, floor(bx - rx)), xb = min(size - 2, Math.ceil(bx + rx));
      const ya = max(1, floor(by - ry)), yb = min(size - 2, Math.ceil(by + ry));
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
            const o = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (o === null) continue;
            if (o) r = mat(o);
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.9 && p.k ? 4 : l > 0.6 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  const near = i => col[i - 1] || col[i + 1] || col[i - size] || col[i + size];
  function draw(f) {
    groups = [[]]; cur = 0; curM = null; curT = null; post = []; under = []; count = 0;
    scene(f, f / N, f / N * TAU);
    px.fill(0);
    ghostPx.fill(0);
    // 分身：縁は濃い青、内側は市松の淡い青
    for (let g = 1; g < groups.length; g++) {
      render(groups[g]);
      for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        if (!col[i - 1] || !col[i + 1] || !col[i - size] || !col[i + size]) ghostPx[i] = ink("#2c6ce0");
        else if ((x + y + g) % 2) ghostPx[i] = ink(((col[i] & 255) + ((col[i] >> 8) & 255)) < 232 ? "#48a0f8" : "#a8e4ff");
      }
    }
    render(groups[0]);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = near(i) ? OUT : ghostPx[i]; continue; }
        // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
        const d = dep[i] + 6;
        const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const fn of under) fn();
    for (const fn of post) fn();
    ctx.putImageData(img, 0, 0);
  }

  // 紙の上の金属製回転印。押すと沈み、数字輪が回って印影が残る
  const SIL = "#aab2c8", BLK = "#453f5c";
  function scene(f, t, ph) {
    const c = (f + 40) % 48;
    let d = 0;
    if (c < 6) d = c * 1.7;
    else if (c < 16) d = 10;
    else if (c < 22) d = 10 - (c - 16) * 10 / 6;
    const step = floor(((f + 40) % 48 >= 8 ? f + 40 : f - 8) / 8) % 6;
    const turn = c >= 8 && c < 14 ? c - 8 : 0;
    // 紙と印影
    box(0, 9, 1, 24, 21, 1, "#f4ecd4", (x, y, z, nx, ny, nz) => {
      if (nz < 0.9 || c < 6) return undefined;
      for (const cx of [-12, -2, 8]) {
        const u = x - cx, v = y - 22;
        if (abs(u) < 3.8 && abs(v) < 5) return abs(u) < 1.4 && abs(v) < 2.6 ? undefined : "!#d42038";
      }
      return undefined;
    });
    const z = 14 - d;
    // 印字ゴムと側柱
    box(0, -2, z - 8, 14, 6.5, 2.4, "#c02438");
    box(0, -2, z - 4.5, 15, 7.5, 1.4, SIL);
    for (const x of [-16.5, 16.5]) box(x, -2, z + 7, 2.6, 7, 13, SIL);
    // 数字輪
    tube([-14, -2, z + 3], [14, -2, z + 3], 7.6, 7.6, "#d4dae8", (lx, ly, lz) => {
      const w = floor(lz / 7), u = lz - w * 7;
      if (u < 1) return "#59607a";
      const a = Math.atan2(ly, lx) / TAU * 8 + (step * 3 + w * 2 + (w === 3 ? turn : 0)) * 0.5;
      const s = ((a % 1) + 1) % 1;
      return u > 2.4 && u < 5.4 && s < 0.42 && (u < 3.6 || (floor(a) + w) % 2) ? "#2a2638" : undefined;
    });
    for (const x of [-20, 20]) tube([x - 1.2, -2, z + 3], [x + 1.2, -2, z + 3], 3.4, 3.4, BLK);
    // 上の枠と握り
    box(0, -2, z + 22, 19.5, 7.5, 3, SIL);
    cyl(0, -2, z + 25, z + 29, 7, 6, SIL);
    cyl(0, -2, z + 29, z + 38, 3.8, 4.6, BLK);
    ell(0, -2, z + 43, 9.4, 9.4, 8, BLK);
    dot([-2, 3, z + 49], "#cbc6e4", 3, 2, true);
    // 回転の矢印
    if (turn > 0 || (c >= 14 && c < 20)) {
      for (let k = 0; k < 9; k++) {
        const a = -1.1 + k * 0.26;
        dot([22 + cos(a) * 3, -2 - cos(a) * 3 + 4 * 0, z + 3 + sin(a) * 12], "#ff9a20", 2, 1);
      }
    }
    if (c >= 6 && c < 12) {
      for (const s of [-1, 1]) {
        const u = s * (23 + (c - 6) * 1.6);
        line([u, 4, 5], [u + s * 4, 4, 9], "#ffac20");
        line([u, 10, 3], [u + s * 5, 10, 3], "#ffac20");
      }
    }
    if (c >= 22 && c < 36) spark([20, -8, 48], c % 6 < 3 ? 3 : 2, "#ffc830");
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return numbering_stamp_iso;
},
function(){
const desert_bazaar_iso = (() => {
  // 砂漠の市場通り　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.5867, OX = 40, OY = 52;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標：+x は右下、+y は左下、+z は上。
  const N = 48, TAU = Math.PI * 2, PI = Math.PI;
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, round = Math.round, floor = Math.floor, hypot = Math.hypot, sqrt = Math.sqrt;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), ghostPx = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (round(c[2]) << 16) | (round(c[1]) << 8) | round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  const cache = {}, inks = {};
  const ink = h => inks[h] || (inks[h] = pack(rgb(h)));
  // 色名から5段階（暗→明）の階段を作る。先頭が ! の色は陰影なし
  function mat(m) {
    if (typeof m !== "string") return m;
    let r = cache[m];
    if (r) return r;
    if (m[0] === "!") { const c = ink(m.slice(1)); r = [c, c, c, c, c]; }
    else { const b = rgb(m); r = [mix(b, DARK, 0.56), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.55)].map(pack); }
    return (cache[m] = r);
  }
  const OUT = ink("#251728");

  const Rx = a => { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];

  let groups = [[]], cur = 0, curM = null, curT = null, post = [], under = [], count = 0;
  // 回転(pivot中心)と平行移動。引数なしで解除
  function xf(M, pivot, T) {
    if (!M && !T) { curM = null; curT = null; return; }
    const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(m, p);
    curM = m; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
  }
  const toWorld = p => { if (!curM) return p; const q = mv(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; };
  // 立体の登録先（0=本体、1以上=半透明風の分身）
  function group(n) { cur = n; while (groups.length <= n) groups.push([]); }
  function add(k, o, M, t) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = t === undefined ? curT : t; o.id = ++count;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; } else o.bc = o.c;
    groups[cur].push(o);
  }
  function box(cx, cy, cz, hx, hy, hz, m, pat) {
    const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
    add(0, { pl, c: [cx, cy, cz], r: hypot(hx, hy, hz), mat: mat(m), pat });
  }
  // 凸多角形の角柱。axis 2: pts=(x,y)を z方向へ / 1: (x,z)を y方向へ / 0: (y,z)を x方向へ
  function prism(axis, a0, a1, pts, m, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [], n = pts.length;
    let area = 0, lo = [1e9, 1e9], hi = [-1e9, -1e9];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = hypot(ex, ey) || 1;
      const a = dir * ey / l, b = -dir * ex / l, e = [0, 0, 0, a * p[0] + b * p[1]];
      e[u] = a; e[v] = b; pl.push(e[0], e[1], e[2], e[3]);
      lo = [min(lo[0], p[0]), min(lo[1], p[1])]; hi = [max(hi[0], p[0]), max(hi[1], p[1])];
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1; pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[axis] = (a0 + a1) / 2; c[u] = (lo[0] + hi[0]) / 2; c[v] = (lo[1] + hi[1]) / 2;
    add(0, { pl, c, r: hypot(a1 - a0, hi[0] - lo[0], hi[1] - lo[1]) / 2, mat: mat(m), pat });
  }
  // 円柱・円すい台（下半径r0、上半径r1）
  function cyl(cx, cy, z0, z1, r0, r1, m, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: hypot(max(r0, r1), (z1 - z0) / 2), mat: mat(m), pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, m, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: max(rx, ry, rz), mat: mat(m), pat });
  }
  // 画面で丸く見える球
  const ball = (x, y, z, r, m, pat) => ell(x, y, z, r, r, r * 1.18, m, pat);
  // 2点を結ぶ円すい台（脚・棒・ひも）。pat の z は始点からの距離
  function tube(a, b, r0, r1, m, pat) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hypot(d[0], d[1], d[2]);
    if (l < 0.05) return;
    const w = [d[0] / l, d[1] / l, d[2] / l];
    let e = abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
    const el = hypot(e[0], e[1], e[2]); e = [e[0] / el, e[1] / el, e[2] / el];
    const g = [w[1] * e[2] - w[2] * e[1], w[2] * e[0] - w[0] * e[2], w[0] * e[1] - w[1] * e[0]];
    let M = [e[0], g[0], w[0], e[1], g[1], w[1], e[2], g[2], w[2]], t = a;
    if (curM) { M = mul(curM, M); t = toWorld(a); }
    add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: hypot(max(r0, r1), l / 2), mat: mat(m), pat }, M, t);
  }
  // 点列に沿って球を並べる
  function chain(pts, r0, r1, m, pat, step) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
    const n = max(1, round(tot / (step || max(0.8, min(r0, r1) * 0.8))));
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
      ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, m, pat);
    }
  }
  // 点と線分の距離（模様の線に使う）
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    const k = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / l2));
    return hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside;
    }
    return inside;
  }

  // ここから画面への直接描画（効果用）
  function proj(p) {
    const w = toWorld(p);
    return [round(OX + K * (w[0] - w[1])), round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  // test=true のときは手前の立体に隠れる
  function dot(p, color, w, h, test) {
    const q = proj(p), c = ink(color);
    post.push(() => {
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) {
        const x = q[0] + i, y = q[1] + j;
        if (test && dep[y * size + x] > q[2] + 4) continue;
        put(x, y, c);
      }
    });
  }
  function line(a, b, color, test) {
    const p = proj(a), q = proj(b), c = ink(color);
    post.push(() => {
      const n = max(abs(q[0] - p[0]), abs(q[1] - p[1]), 1);
      for (let i = 0; i <= n; i++) {
        const x = round(p[0] + (q[0] - p[0]) * i / n), y = round(p[1] + (q[1] - p[1]) * i / n);
        if (test && dep[y * size + x] > p[2] + (q[2] - p[2]) * i / n + 4) continue;
        put(x, y, c);
      }
    });
  }
  function spark(p, r, color, core) {
    const q = proj(p), c = ink(color), m = ink(core || "#ffffff");
    post.push(() => {
      put(q[0], q[1], m);
      for (let k = 1; k <= r; k++) {
        const cc = k < r ? m : c;
        put(q[0] - k, q[1], cc); put(q[0] + k, q[1], cc); put(q[0], q[1] - k, cc); put(q[0], q[1] + k, cc);
      }
    });
  }
  function puff(p, r, c1, c2) {
    const q = proj(p), a = ink(c1), b = ink(c2 || c1);
    post.push(() => {
      for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r + 0.3) put(q[0] + i, q[1] + j, i + j > 0 ? b : a);
      }
    });
  }
  // 地面の影（立体より後ろに描く）
  function shadow(p, r, color) {
    const q = proj(p), c = ink(color), a = r * K * 1.41, b = r * K * 0.7;
    under.push(() => {
      for (let y = -Math.ceil(b); y <= b; y++) for (let x = -Math.ceil(a); x <= a; x++) {
        if ((x * x) / (a * a) + (y * y) / (b * b) > 1) continue;
        const X = q[0] + x, Y = q[1] + y;
        if (X >= 1 && Y >= 1 && X < size - 1 && Y < size - 1 && !px[Y * size + X]) px[Y * size + X] = c;
      }
    });
  }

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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (abs(dz) < 1e-6) { za = -1e9; zb = 1e9; if (oz < q[2] || oz > q[3]) return false; }
      if (A < 1e-9) { if (C > 0) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (D < 0) return false;
        const sq = sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A, lo = max(sa, za);
        if (sb >= zb) {
          if (zb < lo) return false;
          s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        } else {
          if (sb < lo) return false;
          s = sb;
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
    } else {
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
      const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }
  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.256, LY = 0.512, LZ = 0.82;
  function render(list) {
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of list) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = max(1, floor(bx - rx)), xb = min(size - 2, Math.ceil(bx + rx));
      const ya = max(1, floor(by - ry)), yb = min(size - 2, Math.ceil(by + ry));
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
            const o = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (o === null) continue;
            if (o) r = mat(o);
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.9 && p.k ? 4 : l > 0.6 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  const near = i => col[i - 1] || col[i + 1] || col[i - size] || col[i + size];
  function draw(f) {
    groups = [[]]; cur = 0; curM = null; curT = null; post = []; under = []; count = 0;
    scene(f, f / N, f / N * TAU);
    px.fill(0);
    ghostPx.fill(0);
    // 分身：縁は濃い青、内側は市松の淡い青
    for (let g = 1; g < groups.length; g++) {
      render(groups[g]);
      for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        if (!col[i - 1] || !col[i + 1] || !col[i - size] || !col[i + size]) ghostPx[i] = ink("#2c6ce0");
        else if ((x + y + g) % 2) ghostPx[i] = ink(((col[i] & 255) + ((col[i] >> 8) & 255)) < 232 ? "#48a0f8" : "#a8e4ff");
      }
    }
    render(groups[0]);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = near(i) ? OUT : ghostPx[i]; continue; }
        // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
        const d = dep[i] + 6;
        const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const fn of under) fn();
    for (const fn of post) fn();
    ctx.putImageData(img, 0, 0);
  }

  // 日干し壁に囲まれた市場の一角（奥の二辺が壁の箱庭）
  const WALL = "#d09458";
  function awning(axis, from, to, z, c1, c2, ph, p) {
    // axis 0: 左の壁(x=-23)から張り出す / 1: 右奥の壁(y=-23)から張り出す
    for (let u = from; u < to; u += 2) {
      const sag = sin(u / 4 - ph * 2 + p) * 1.1;
      const c = floor((u - from) / 4) % 2 ? c2 : c1;
      const prof = [[-23, z + 5], [-23, z + 7], [-11, z + 1 + sag], [-11, z - 2 + sag - ((u - from) % 4 < 2 ? 1.6 : 0)]];
      if (axis === 0) prism(1, u, u + 2.05, prof, c);
      else prism(0, u, u + 2.05, prof, c);
    }
  }
  function lamp(x, y, z, f, p, ph) {
    const s = sin(ph * 2 + p), on = (floor(f / 4) + p) % 3;
    line([x, y, z + 14], [x + s, y - s, z + 5], "#251728", true);
    cyl(x + s, y - s, z + 3, z + 6, 3, 1.4, "#b07c1c");
    ell(x + s, y - s, z, 3.2, 3.2, 3.8, on ? "!#ffd040" : "!#ec8418", (lx, ly, lz) => (hypot(lx - x - s, lz - z) < 1.4 && on ? "!#fff8b0" : undefined));
    cyl(x + s, y - s, z - 5, z - 3, 1.4, 1.8, "#8a5a18");
    if (on) for (const [u, w] of [[-5, 0], [5, 0], [-4, 4], [4, -4]]) dot([x + s + u * 0.7, y - s - u * 0.7, z + w], "#fff2a0");
  }
  function scene(f, t, ph) {
    // 路面
    box(1, 1, -2.5, 28, 28, 2.5, "#c89060", (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return "#8a5430";
      const row = floor(y / 6), k = x + (row % 2 ? 3 : 0);
      return ((y % 6) + 6) % 6 < 1 || ((k % 7) + 7) % 7 < 1 ? "#a86a40" : undefined;
    });
    const brick = (u, z) => {
      const row = floor(z / 5), k = u + (row % 2 ? 4 : 0);
      return z % 5 < 0.9 && ((k % 9) + 9) % 9 < 5 ? "#a4683c" : undefined;
    };
    // 左の壁（窓）
    box(-25, 1, 22, 2, 28, 22, WALL, (x, y, z, nx) => {
      if (nx > 0.9 && abs(y - 9) < 4.5 && z > 10 && z < 22 - (y - 9) * (y - 9) / 5) return "#4a2420";
      if (nx > 0.9 && abs(y - 9) < 6 && z > 8 && z <= 10) return "#f4ca88";
      return nx > 0.9 ? brick(y, z) : undefined;
    });
    // 右奥の壁（アーチ扉）
    box(1, -25, 24, 24, 2, 24, WALL, (x, y, z, nx, ny) => {
      if (ny < 0.9) return undefined;
      const u = x - 2;
      if (abs(u) < 7 && z < 16 + sqrt(max(0, 49 - u * u))) return abs(u) < 0.6 ? "#3a1c14" : "#5a2c20";
      if (abs(u) < 9 && z < 16 + sqrt(max(0, 81 - u * u))) return "#2a8a9a";
      return brick(x, z);
    });
    // 胸壁
    for (let i = 0; i < 4; i++) box(-25, -18 + i * 13, 46, 2, 3, 2.4, WALL);
    for (let i = 0; i < 3; i++) box(-12 + i * 14, -25, 50, 3, 2, 2.4, WALL);
    // 日除け
    awning(0, -12, 22, 27, "#d42c48", "#f4d898", ph, 0);
    awning(1, -18, -6, 27, "#f49018", "#9c44ac", ph, 4);
    awning(1, 10, 25, 29, "#1c86b4", "#f4d898", ph, 2);
    // 香辛料の山
    const SPICE = ["#d8401c", "#f0b410", "#8a5428", "#6c9c30"];
    for (const [x, y, k] of [[-14, 2, 0], [-13, 17, 1], [13, -13, 3], [-3, -15, 2]]) {
      cyl(x, y, 0, 7, 5.6, 6.6, "#b89058", (lx, ly, lz) => (abs(lz - 4) < 0.7 ? "#7a5430" : undefined));
      cyl(x, y, 7, 15, 5.8, 0.6, SPICE[k]);
      dot([x + 1, y + 2, 12], "#fff0c0", 1, 1, true);
    }
    // 壺と小箱
    ell(14, 14, 6, 6, 6, 7, "#b85a30");
    cyl(14, 14, 11, 15, 2.6, 3.4, "#b85a30");
    box(5, 19, 3, 4.5, 4.5, 3, "#a47c48");
    for (const [x, y] of [[3, 18], [7, 20], [6, 16]]) ball(x, y, 7.4, 2, "#e8782c");
    lamp(-5, 6, 28, f, 0, ph);
    lamp(9, -5, 30, f, 1, ph);
    for (let i = 0; i < 5; i++) {
      const q = (t + i / 5) % 1;
      dot([-10 + q * 22 + i * 2, 12 - q * 12, 14 + sin(q * TAU + i) * 5 + i * 2], "#fff0b8", 1, 1, true);
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return desert_bazaar_iso;
},
function(){
const sumo_dohyo_iso = (() => {
  // 相撲の土俵　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.5739, OX = 40, OY = 58;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標：+x は右下、+y は左下、+z は上。
  const N = 48, TAU = Math.PI * 2, PI = Math.PI;
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, round = Math.round, floor = Math.floor, hypot = Math.hypot, sqrt = Math.sqrt;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), ghostPx = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (round(c[2]) << 16) | (round(c[1]) << 8) | round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  const cache = {}, inks = {};
  const ink = h => inks[h] || (inks[h] = pack(rgb(h)));
  // 色名から5段階（暗→明）の階段を作る。先頭が ! の色は陰影なし
  function mat(m) {
    if (typeof m !== "string") return m;
    let r = cache[m];
    if (r) return r;
    if (m[0] === "!") { const c = ink(m.slice(1)); r = [c, c, c, c, c]; }
    else { const b = rgb(m); r = [mix(b, DARK, 0.56), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.55)].map(pack); }
    return (cache[m] = r);
  }
  const OUT = ink("#251728");

  const Rx = a => { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];

  let groups = [[]], cur = 0, curM = null, curT = null, post = [], under = [], count = 0;
  // 回転(pivot中心)と平行移動。引数なしで解除
  function xf(M, pivot, T) {
    if (!M && !T) { curM = null; curT = null; return; }
    const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(m, p);
    curM = m; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
  }
  const toWorld = p => { if (!curM) return p; const q = mv(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; };
  // 立体の登録先（0=本体、1以上=半透明風の分身）
  function group(n) { cur = n; while (groups.length <= n) groups.push([]); }
  function add(k, o, M, t) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = t === undefined ? curT : t; o.id = ++count;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; } else o.bc = o.c;
    groups[cur].push(o);
  }
  function box(cx, cy, cz, hx, hy, hz, m, pat) {
    const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
    add(0, { pl, c: [cx, cy, cz], r: hypot(hx, hy, hz), mat: mat(m), pat });
  }
  // 凸多角形の角柱。axis 2: pts=(x,y)を z方向へ / 1: (x,z)を y方向へ / 0: (y,z)を x方向へ
  function prism(axis, a0, a1, pts, m, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [], n = pts.length;
    let area = 0, lo = [1e9, 1e9], hi = [-1e9, -1e9];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = hypot(ex, ey) || 1;
      const a = dir * ey / l, b = -dir * ex / l, e = [0, 0, 0, a * p[0] + b * p[1]];
      e[u] = a; e[v] = b; pl.push(e[0], e[1], e[2], e[3]);
      lo = [min(lo[0], p[0]), min(lo[1], p[1])]; hi = [max(hi[0], p[0]), max(hi[1], p[1])];
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1; pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[axis] = (a0 + a1) / 2; c[u] = (lo[0] + hi[0]) / 2; c[v] = (lo[1] + hi[1]) / 2;
    add(0, { pl, c, r: hypot(a1 - a0, hi[0] - lo[0], hi[1] - lo[1]) / 2, mat: mat(m), pat });
  }
  // 円柱・円すい台（下半径r0、上半径r1）
  function cyl(cx, cy, z0, z1, r0, r1, m, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: hypot(max(r0, r1), (z1 - z0) / 2), mat: mat(m), pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, m, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: max(rx, ry, rz), mat: mat(m), pat });
  }
  // 画面で丸く見える球
  const ball = (x, y, z, r, m, pat) => ell(x, y, z, r, r, r * 1.18, m, pat);
  // 2点を結ぶ円すい台（脚・棒・ひも）。pat の z は始点からの距離
  function tube(a, b, r0, r1, m, pat) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hypot(d[0], d[1], d[2]);
    if (l < 0.05) return;
    const w = [d[0] / l, d[1] / l, d[2] / l];
    let e = abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
    const el = hypot(e[0], e[1], e[2]); e = [e[0] / el, e[1] / el, e[2] / el];
    const g = [w[1] * e[2] - w[2] * e[1], w[2] * e[0] - w[0] * e[2], w[0] * e[1] - w[1] * e[0]];
    let M = [e[0], g[0], w[0], e[1], g[1], w[1], e[2], g[2], w[2]], t = a;
    if (curM) { M = mul(curM, M); t = toWorld(a); }
    add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: hypot(max(r0, r1), l / 2), mat: mat(m), pat }, M, t);
  }
  // 点列に沿って球を並べる
  function chain(pts, r0, r1, m, pat, step) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
    const n = max(1, round(tot / (step || max(0.8, min(r0, r1) * 0.8))));
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
      ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, m, pat);
    }
  }
  // 点と線分の距離（模様の線に使う）
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    const k = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / l2));
    return hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside;
    }
    return inside;
  }

  // ここから画面への直接描画（効果用）
  function proj(p) {
    const w = toWorld(p);
    return [round(OX + K * (w[0] - w[1])), round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  // test=true のときは手前の立体に隠れる
  function dot(p, color, w, h, test) {
    const q = proj(p), c = ink(color);
    post.push(() => {
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) {
        const x = q[0] + i, y = q[1] + j;
        if (test && dep[y * size + x] > q[2] + 4) continue;
        put(x, y, c);
      }
    });
  }
  function line(a, b, color, test) {
    const p = proj(a), q = proj(b), c = ink(color);
    post.push(() => {
      const n = max(abs(q[0] - p[0]), abs(q[1] - p[1]), 1);
      for (let i = 0; i <= n; i++) {
        const x = round(p[0] + (q[0] - p[0]) * i / n), y = round(p[1] + (q[1] - p[1]) * i / n);
        if (test && dep[y * size + x] > p[2] + (q[2] - p[2]) * i / n + 4) continue;
        put(x, y, c);
      }
    });
  }
  function spark(p, r, color, core) {
    const q = proj(p), c = ink(color), m = ink(core || "#ffffff");
    post.push(() => {
      put(q[0], q[1], m);
      for (let k = 1; k <= r; k++) {
        const cc = k < r ? m : c;
        put(q[0] - k, q[1], cc); put(q[0] + k, q[1], cc); put(q[0], q[1] - k, cc); put(q[0], q[1] + k, cc);
      }
    });
  }
  function puff(p, r, c1, c2) {
    const q = proj(p), a = ink(c1), b = ink(c2 || c1);
    post.push(() => {
      for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r + 0.3) put(q[0] + i, q[1] + j, i + j > 0 ? b : a);
      }
    });
  }
  // 地面の影（立体より後ろに描く）
  function shadow(p, r, color) {
    const q = proj(p), c = ink(color), a = r * K * 1.41, b = r * K * 0.7;
    under.push(() => {
      for (let y = -Math.ceil(b); y <= b; y++) for (let x = -Math.ceil(a); x <= a; x++) {
        if ((x * x) / (a * a) + (y * y) / (b * b) > 1) continue;
        const X = q[0] + x, Y = q[1] + y;
        if (X >= 1 && Y >= 1 && X < size - 1 && Y < size - 1 && !px[Y * size + X]) px[Y * size + X] = c;
      }
    });
  }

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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (abs(dz) < 1e-6) { za = -1e9; zb = 1e9; if (oz < q[2] || oz > q[3]) return false; }
      if (A < 1e-9) { if (C > 0) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (D < 0) return false;
        const sq = sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A, lo = max(sa, za);
        if (sb >= zb) {
          if (zb < lo) return false;
          s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        } else {
          if (sb < lo) return false;
          s = sb;
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
    } else {
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
      const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }
  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.256, LY = 0.512, LZ = 0.82;
  function render(list) {
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of list) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = max(1, floor(bx - rx)), xb = min(size - 2, Math.ceil(bx + rx));
      const ya = max(1, floor(by - ry)), yb = min(size - 2, Math.ceil(by + ry));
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
            const o = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (o === null) continue;
            if (o) r = mat(o);
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.9 && p.k ? 4 : l > 0.6 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  const near = i => col[i - 1] || col[i + 1] || col[i - size] || col[i + size];
  function draw(f) {
    groups = [[]]; cur = 0; curM = null; curT = null; post = []; under = []; count = 0;
    scene(f, f / N, f / N * TAU);
    px.fill(0);
    ghostPx.fill(0);
    // 分身：縁は濃い青、内側は市松の淡い青
    for (let g = 1; g < groups.length; g++) {
      render(groups[g]);
      for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        if (!col[i - 1] || !col[i + 1] || !col[i - size] || !col[i + size]) ghostPx[i] = ink("#2c6ce0");
        else if ((x + y + g) % 2) ghostPx[i] = ink(((col[i] & 255) + ((col[i] >> 8) & 255)) < 232 ? "#48a0f8" : "#a8e4ff");
      }
    }
    render(groups[0]);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = near(i) ? OUT : ghostPx[i]; continue; }
        // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
        const d = dep[i] + 6;
        const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const fn of under) fn();
    for (const fn of post) fn();
    ctx.putImageData(img, 0, 0);
  }

  // 俵で丸く囲んだ土の台と吊り屋根、四色の房、舞う塩
  const CLAY = "#c4863c", STRAW = "#ecc450", ROOF = "#3e8064", WOOD = "#b06c34";
  function scene(f, t, ph) {
    // 土台（下段・上段）
    box(0, 0, 2, 27, 27, 2, "#a46430");
    box(0, 0, 6.5, 23.5, 23.5, 2.5, CLAY, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return undefined;
      if (abs(abs(x) - 4) < 1.2 && abs(y) < 6) return "!#ffffff";
      const h = ((floor(x / 2) * 7 + floor(y / 2) * 13) % 17 + 17) % 17;
      return h === 3 ? "#dca85c" : h === 9 ? "#a46430" : undefined;
    });
    // 俵の円
    for (let k = 0; k < 44; k++) {
      const a = k / 44 * TAU;
      ball(cos(a) * 17.5, sin(a) * 17.5, 9.6, 2, k % 4 === 0 ? "#bc8c24" : STRAW);
    }
    // 吊り紐
    const RZ = 56;
    for (const [x, y] of [[-12, 12], [12, -12]]) line([x, y, RZ + 16], [x * 1.25, y * 1.25, RZ + 34], "#8890a8");
    // 水引幕
    box(0, 0, RZ, 17, 17, 3.2, "#6c28a0", (x, y, z, nx, ny) => {
      const u = ny > 0.9 ? x : y;
      return hypot(((u % 9) + 9) % 9 - 4.5, z - RZ) < 2 ? "!#ffffff" : undefined;
    });
    box(0, 0, RZ + 4, 20, 20, 1.2, WOOD);
    // 方形の屋根
    for (let i = 0; i < 7; i++) {
      const h = 19 - i * 2.4;
      box(0, 0, RZ + 6 + i * 1.7, h, h, 0.9, ROOF, (x, y, z, nx, ny, nz) => (nz > 0.9 && (abs(abs(x) - abs(y)) < 0.9) ? "#94cca4" : undefined));
    }
    box(0, 0, RZ + 19, 6, 2, 1.6, WOOD);
    for (const x of [-4, 0, 4]) tube([x, -3, RZ + 21], [x, 3, RZ + 21], 1.1, 1.1, "#e4ba44");
    // 四色の房
    const COL = ["#18a050", "#e02434", "#f0f2fa", "#4a4460"];
    for (const [i, x, y] of [[0, -18, 18], [1, 18, 18], [2, 18, -18], [3, -18, -18]]) {
      const s = sin(ph * 2 + i * 1.3) * 2.2;
      const top = [x, y, RZ - 1];
      const knot = [x + s * 0.5, y - s * 0.5, RZ - 6];
      tube(top, knot, 0.8, 0.8, COL[i]);
      ball(...knot, 2.8, COL[i]);
      tube([knot[0] + s, knot[1] - s, RZ - 14], knot, 3.6, 1.6, COL[i], (lx, ly) => (floor((Math.atan2(ly, lx) + PI) * 3) % 2 ? undefined : i === 2 ? "#c4cade" : undefined));
      cyl(knot[0], knot[1], RZ - 9.4, RZ - 8, 2.3, 2, "#ffd040");
    }
    // 舞う塩
    for (let i = 0; i < 34; i++) {
      const q = (t * 2 + i * 0.029) % 1;
      const u = (i - 17) * (0.5 + q * 0.75) + sin(i * 5) * 3;
      const p = [6 + u * 0.7, 6 - u * 0.7, 9 + sin(q * PI) * (11 + (i * 7) % 11) - q * 3];
      dot(p, "#ffffff", i % 3 === 0 ? 2 : 1, 1);
      if (i % 3 === 0) dot([p[0], p[1], p[2] - 1.5], "#c8d0e8");
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sumo_dohyo_iso;
},
function(){
const rainbow_bridge_iso = (() => {
  // 虹の架け橋　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.6029, OX = 43, OY = 46;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標：+x は右下、+y は左下、+z は上。
  const N = 48, TAU = Math.PI * 2, PI = Math.PI;
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, round = Math.round, floor = Math.floor, hypot = Math.hypot, sqrt = Math.sqrt;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), ghostPx = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (round(c[2]) << 16) | (round(c[1]) << 8) | round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  const cache = {}, inks = {};
  const ink = h => inks[h] || (inks[h] = pack(rgb(h)));
  // 色名から5段階（暗→明）の階段を作る。先頭が ! の色は陰影なし
  function mat(m) {
    if (typeof m !== "string") return m;
    let r = cache[m];
    if (r) return r;
    if (m[0] === "!") { const c = ink(m.slice(1)); r = [c, c, c, c, c]; }
    else { const b = rgb(m); r = [mix(b, DARK, 0.56), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.55)].map(pack); }
    return (cache[m] = r);
  }
  const OUT = ink("#251728");

  const Rx = a => { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];

  let groups = [[]], cur = 0, curM = null, curT = null, post = [], under = [], count = 0;
  // 回転(pivot中心)と平行移動。引数なしで解除
  function xf(M, pivot, T) {
    if (!M && !T) { curM = null; curT = null; return; }
    const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(m, p);
    curM = m; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
  }
  const toWorld = p => { if (!curM) return p; const q = mv(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; };
  // 立体の登録先（0=本体、1以上=半透明風の分身）
  function group(n) { cur = n; while (groups.length <= n) groups.push([]); }
  function add(k, o, M, t) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = t === undefined ? curT : t; o.id = ++count;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; } else o.bc = o.c;
    groups[cur].push(o);
  }
  function box(cx, cy, cz, hx, hy, hz, m, pat) {
    const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
    add(0, { pl, c: [cx, cy, cz], r: hypot(hx, hy, hz), mat: mat(m), pat });
  }
  // 凸多角形の角柱。axis 2: pts=(x,y)を z方向へ / 1: (x,z)を y方向へ / 0: (y,z)を x方向へ
  function prism(axis, a0, a1, pts, m, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [], n = pts.length;
    let area = 0, lo = [1e9, 1e9], hi = [-1e9, -1e9];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = hypot(ex, ey) || 1;
      const a = dir * ey / l, b = -dir * ex / l, e = [0, 0, 0, a * p[0] + b * p[1]];
      e[u] = a; e[v] = b; pl.push(e[0], e[1], e[2], e[3]);
      lo = [min(lo[0], p[0]), min(lo[1], p[1])]; hi = [max(hi[0], p[0]), max(hi[1], p[1])];
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1; pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[axis] = (a0 + a1) / 2; c[u] = (lo[0] + hi[0]) / 2; c[v] = (lo[1] + hi[1]) / 2;
    add(0, { pl, c, r: hypot(a1 - a0, hi[0] - lo[0], hi[1] - lo[1]) / 2, mat: mat(m), pat });
  }
  // 円柱・円すい台（下半径r0、上半径r1）
  function cyl(cx, cy, z0, z1, r0, r1, m, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: hypot(max(r0, r1), (z1 - z0) / 2), mat: mat(m), pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, m, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: max(rx, ry, rz), mat: mat(m), pat });
  }
  // 画面で丸く見える球
  const ball = (x, y, z, r, m, pat) => ell(x, y, z, r, r, r * 1.18, m, pat);
  // 2点を結ぶ円すい台（脚・棒・ひも）。pat の z は始点からの距離
  function tube(a, b, r0, r1, m, pat) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hypot(d[0], d[1], d[2]);
    if (l < 0.05) return;
    const w = [d[0] / l, d[1] / l, d[2] / l];
    let e = abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
    const el = hypot(e[0], e[1], e[2]); e = [e[0] / el, e[1] / el, e[2] / el];
    const g = [w[1] * e[2] - w[2] * e[1], w[2] * e[0] - w[0] * e[2], w[0] * e[1] - w[1] * e[0]];
    let M = [e[0], g[0], w[0], e[1], g[1], w[1], e[2], g[2], w[2]], t = a;
    if (curM) { M = mul(curM, M); t = toWorld(a); }
    add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: hypot(max(r0, r1), l / 2), mat: mat(m), pat }, M, t);
  }
  // 点列に沿って球を並べる
  function chain(pts, r0, r1, m, pat, step) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
    const n = max(1, round(tot / (step || max(0.8, min(r0, r1) * 0.8))));
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
      ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, m, pat);
    }
  }
  // 点と線分の距離（模様の線に使う）
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    const k = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / l2));
    return hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside;
    }
    return inside;
  }

  // ここから画面への直接描画（効果用）
  function proj(p) {
    const w = toWorld(p);
    return [round(OX + K * (w[0] - w[1])), round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  // test=true のときは手前の立体に隠れる
  function dot(p, color, w, h, test) {
    const q = proj(p), c = ink(color);
    post.push(() => {
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) {
        const x = q[0] + i, y = q[1] + j;
        if (test && dep[y * size + x] > q[2] + 4) continue;
        put(x, y, c);
      }
    });
  }
  function line(a, b, color, test) {
    const p = proj(a), q = proj(b), c = ink(color);
    post.push(() => {
      const n = max(abs(q[0] - p[0]), abs(q[1] - p[1]), 1);
      for (let i = 0; i <= n; i++) {
        const x = round(p[0] + (q[0] - p[0]) * i / n), y = round(p[1] + (q[1] - p[1]) * i / n);
        if (test && dep[y * size + x] > p[2] + (q[2] - p[2]) * i / n + 4) continue;
        put(x, y, c);
      }
    });
  }
  function spark(p, r, color, core) {
    const q = proj(p), c = ink(color), m = ink(core || "#ffffff");
    post.push(() => {
      put(q[0], q[1], m);
      for (let k = 1; k <= r; k++) {
        const cc = k < r ? m : c;
        put(q[0] - k, q[1], cc); put(q[0] + k, q[1], cc); put(q[0], q[1] - k, cc); put(q[0], q[1] + k, cc);
      }
    });
  }
  function puff(p, r, c1, c2) {
    const q = proj(p), a = ink(c1), b = ink(c2 || c1);
    post.push(() => {
      for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r + 0.3) put(q[0] + i, q[1] + j, i + j > 0 ? b : a);
      }
    });
  }
  // 地面の影（立体より後ろに描く）
  function shadow(p, r, color) {
    const q = proj(p), c = ink(color), a = r * K * 1.41, b = r * K * 0.7;
    under.push(() => {
      for (let y = -Math.ceil(b); y <= b; y++) for (let x = -Math.ceil(a); x <= a; x++) {
        if ((x * x) / (a * a) + (y * y) / (b * b) > 1) continue;
        const X = q[0] + x, Y = q[1] + y;
        if (X >= 1 && Y >= 1 && X < size - 1 && Y < size - 1 && !px[Y * size + X]) px[Y * size + X] = c;
      }
    });
  }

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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (abs(dz) < 1e-6) { za = -1e9; zb = 1e9; if (oz < q[2] || oz > q[3]) return false; }
      if (A < 1e-9) { if (C > 0) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (D < 0) return false;
        const sq = sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A, lo = max(sa, za);
        if (sb >= zb) {
          if (zb < lo) return false;
          s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        } else {
          if (sb < lo) return false;
          s = sb;
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
    } else {
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
      const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }
  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.256, LY = 0.512, LZ = 0.82;
  function render(list) {
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of list) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = max(1, floor(bx - rx)), xb = min(size - 2, Math.ceil(bx + rx));
      const ya = max(1, floor(by - ry)), yb = min(size - 2, Math.ceil(by + ry));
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
            const o = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (o === null) continue;
            if (o) r = mat(o);
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.9 && p.k ? 4 : l > 0.6 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  const near = i => col[i - 1] || col[i + 1] || col[i - size] || col[i + size];
  function draw(f) {
    groups = [[]]; cur = 0; curM = null; curT = null; post = []; under = []; count = 0;
    scene(f, f / N, f / N * TAU);
    px.fill(0);
    ghostPx.fill(0);
    // 分身：縁は濃い青、内側は市松の淡い青
    for (let g = 1; g < groups.length; g++) {
      render(groups[g]);
      for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        if (!col[i - 1] || !col[i + 1] || !col[i - size] || !col[i + size]) ghostPx[i] = ink("#2c6ce0");
        else if ((x + y + g) % 2) ghostPx[i] = ink(((col[i] & 255) + ((col[i] >> 8) & 255)) < 300 ? "#48a0f8" : "#a8e4ff");
      }
    }
    render(groups[0]);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = near(i) ? OUT : ghostPx[i]; continue; }
        // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
        const d = dep[i] + 6;
        const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const fn of under) fn();
    for (const fn of post) fn();
    ctx.putImageData(img, 0, 0);
  }

  // 厚みのある七色の弓形の足場と、両端の眠る白雲
  const BANDS = [["#f4404c", "#ff9a94"], ["#ff9424", "#ffc880"], ["#ffd61c", "#fff27c"], ["#34c454", "#90f08c"], ["#28b0ec", "#98e8ff"], ["#4470e4", "#8cacff"], ["#9448d4", "#cc98f4"]];
  function scene(f, t, ph) {
    const bob = sin(ph) * 1.2;
    const n = 18;
    for (let j = 0; j < n; j++) {
      const a0 = PI - j / n * PI, a1 = PI - (j + 1) / n * PI;
      for (let i = 0; i < 7; i++) {
        const R = 34 - i * 2.9, r = R - 2.95;
        const am = (a0 + a1) / 2;
        const m = ((am / PI * 9 + f / 8 - i * 0.12) % 3 + 3) % 3;
        const pt = (rr, a) => [cos(a) * rr * 1.04, sin(a) * rr + 2];
        prism(1, -4.5, 4.5, [pt(R, a0), pt(R, a1), pt(r, a1), pt(r, a0)], BANDS[i][m < 0.6 ? 1 : 0]);
      }
    }
    for (const [cx, s] of [[-26, 1], [26, -1]]) {
      const z = 4 + bob * s;
      const C = "#e4eeff";
      ball(cx - 8, 1, z + 1, 8, C);
      ball(cx + 8, 0, z + 1, 7.6, C);
      ball(cx, -3, z + 7, 9, C);
      ball(cx, 5, z, 9, C);
      ball(cx - 1, 1, z - 1, 10, C);
      // 眠る顔
      const face = (d, h) => [cx + 4 + d * 0.7, 12.6 - d * 0.7, z + h];
      for (const d of [-5, 2]) line(face(d, 3), face(d + 3.4, 3), "#5a6498");
      for (const d of [-7, 6]) dot(face(d, -0.5), "#ffa0b8", 2, 1);
      dot(face(0, -0.5), "#5a6498", 2, 2);
    }
    // 光の粒
    const pts = [[-36, 24, 0], [-20, 38, 5], [-3, 46, 9], [15, 41, 13], [33, 28, 7], [-2, 8, 11], [-9, -4, 3], [10, -6, 13]];
    for (const [u, z, p] of pts) {
      const c = (f + p) % 16;
      const at = [u * 0.75, -u * 0.75 + 4, z + floor(c / 4) * 1.3];
      if (c < 3) spark(at, 1, "#ffb820", "#ffe060");
      else if (c < 7) spark(at, 2, "#ffb820", "#ffe060");
      else if (c < 9) dot(at, "#ffb820");
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return rainbow_bridge_iso;
},
function(){
const gamelan_gong_iso = (() => {
  // ガムランの鐘　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.6769, OX = 42, OY = 57;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標：+x は右下、+y は左下、+z は上。
  const N = 48, TAU = Math.PI * 2, PI = Math.PI;
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, round = Math.round, floor = Math.floor, hypot = Math.hypot, sqrt = Math.sqrt;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), ghostPx = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (round(c[2]) << 16) | (round(c[1]) << 8) | round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  const cache = {}, inks = {};
  const ink = h => inks[h] || (inks[h] = pack(rgb(h)));
  // 色名から5段階（暗→明）の階段を作る。先頭が ! の色は陰影なし
  function mat(m) {
    if (typeof m !== "string") return m;
    let r = cache[m];
    if (r) return r;
    if (m[0] === "!") { const c = ink(m.slice(1)); r = [c, c, c, c, c]; }
    else { const b = rgb(m); r = [mix(b, DARK, 0.56), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.55)].map(pack); }
    return (cache[m] = r);
  }
  const OUT = ink("#251728");

  const Rx = a => { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];

  let groups = [[]], cur = 0, curM = null, curT = null, post = [], under = [], count = 0;
  // 回転(pivot中心)と平行移動。引数なしで解除
  function xf(M, pivot, T) {
    if (!M && !T) { curM = null; curT = null; return; }
    const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(m, p);
    curM = m; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
  }
  const toWorld = p => { if (!curM) return p; const q = mv(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; };
  // 立体の登録先（0=本体、1以上=半透明風の分身）
  function group(n) { cur = n; while (groups.length <= n) groups.push([]); }
  function add(k, o, M, t) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = t === undefined ? curT : t; o.id = ++count;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; } else o.bc = o.c;
    groups[cur].push(o);
  }
  function box(cx, cy, cz, hx, hy, hz, m, pat) {
    const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
    add(0, { pl, c: [cx, cy, cz], r: hypot(hx, hy, hz), mat: mat(m), pat });
  }
  // 凸多角形の角柱。axis 2: pts=(x,y)を z方向へ / 1: (x,z)を y方向へ / 0: (y,z)を x方向へ
  function prism(axis, a0, a1, pts, m, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [], n = pts.length;
    let area = 0, lo = [1e9, 1e9], hi = [-1e9, -1e9];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = hypot(ex, ey) || 1;
      const a = dir * ey / l, b = -dir * ex / l, e = [0, 0, 0, a * p[0] + b * p[1]];
      e[u] = a; e[v] = b; pl.push(e[0], e[1], e[2], e[3]);
      lo = [min(lo[0], p[0]), min(lo[1], p[1])]; hi = [max(hi[0], p[0]), max(hi[1], p[1])];
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1; pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[axis] = (a0 + a1) / 2; c[u] = (lo[0] + hi[0]) / 2; c[v] = (lo[1] + hi[1]) / 2;
    add(0, { pl, c, r: hypot(a1 - a0, hi[0] - lo[0], hi[1] - lo[1]) / 2, mat: mat(m), pat });
  }
  // 円柱・円すい台（下半径r0、上半径r1）
  function cyl(cx, cy, z0, z1, r0, r1, m, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: hypot(max(r0, r1), (z1 - z0) / 2), mat: mat(m), pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, m, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: max(rx, ry, rz), mat: mat(m), pat });
  }
  // 画面で丸く見える球
  const ball = (x, y, z, r, m, pat) => ell(x, y, z, r, r, r * 1.18, m, pat);
  // 2点を結ぶ円すい台（脚・棒・ひも）。pat の z は始点からの距離
  function tube(a, b, r0, r1, m, pat) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hypot(d[0], d[1], d[2]);
    if (l < 0.05) return;
    const w = [d[0] / l, d[1] / l, d[2] / l];
    let e = abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
    const el = hypot(e[0], e[1], e[2]); e = [e[0] / el, e[1] / el, e[2] / el];
    const g = [w[1] * e[2] - w[2] * e[1], w[2] * e[0] - w[0] * e[2], w[0] * e[1] - w[1] * e[0]];
    let M = [e[0], g[0], w[0], e[1], g[1], w[1], e[2], g[2], w[2]], t = a;
    if (curM) { M = mul(curM, M); t = toWorld(a); }
    add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: hypot(max(r0, r1), l / 2), mat: mat(m), pat }, M, t);
  }
  // 点列に沿って球を並べる
  function chain(pts, r0, r1, m, pat, step) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
    const n = max(1, round(tot / (step || max(0.8, min(r0, r1) * 0.8))));
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
      ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, m, pat);
    }
  }
  // 点と線分の距離（模様の線に使う）
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    const k = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / l2));
    return hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside;
    }
    return inside;
  }

  // ここから画面への直接描画（効果用）
  function proj(p) {
    const w = toWorld(p);
    return [round(OX + K * (w[0] - w[1])), round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  // test=true のときは手前の立体に隠れる
  function dot(p, color, w, h, test) {
    const q = proj(p), c = ink(color);
    post.push(() => {
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) {
        const x = q[0] + i, y = q[1] + j;
        if (test && dep[y * size + x] > q[2] + 4) continue;
        put(x, y, c);
      }
    });
  }
  function line(a, b, color, test) {
    const p = proj(a), q = proj(b), c = ink(color);
    post.push(() => {
      const n = max(abs(q[0] - p[0]), abs(q[1] - p[1]), 1);
      for (let i = 0; i <= n; i++) {
        const x = round(p[0] + (q[0] - p[0]) * i / n), y = round(p[1] + (q[1] - p[1]) * i / n);
        if (test && dep[y * size + x] > p[2] + (q[2] - p[2]) * i / n + 4) continue;
        put(x, y, c);
      }
    });
  }
  function spark(p, r, color, core) {
    const q = proj(p), c = ink(color), m = ink(core || "#ffffff");
    post.push(() => {
      put(q[0], q[1], m);
      for (let k = 1; k <= r; k++) {
        const cc = k < r ? m : c;
        put(q[0] - k, q[1], cc); put(q[0] + k, q[1], cc); put(q[0], q[1] - k, cc); put(q[0], q[1] + k, cc);
      }
    });
  }
  function puff(p, r, c1, c2) {
    const q = proj(p), a = ink(c1), b = ink(c2 || c1);
    post.push(() => {
      for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r + 0.3) put(q[0] + i, q[1] + j, i + j > 0 ? b : a);
      }
    });
  }
  // 地面の影（立体より後ろに描く）
  function shadow(p, r, color) {
    const q = proj(p), c = ink(color), a = r * K * 1.41, b = r * K * 0.7;
    under.push(() => {
      for (let y = -Math.ceil(b); y <= b; y++) for (let x = -Math.ceil(a); x <= a; x++) {
        if ((x * x) / (a * a) + (y * y) / (b * b) > 1) continue;
        const X = q[0] + x, Y = q[1] + y;
        if (X >= 1 && Y >= 1 && X < size - 1 && Y < size - 1 && !px[Y * size + X]) px[Y * size + X] = c;
      }
    });
  }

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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (abs(dz) < 1e-6) { za = -1e9; zb = 1e9; if (oz < q[2] || oz > q[3]) return false; }
      if (A < 1e-9) { if (C > 0) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (D < 0) return false;
        const sq = sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A, lo = max(sa, za);
        if (sb >= zb) {
          if (zb < lo) return false;
          s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        } else {
          if (sb < lo) return false;
          s = sb;
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
    } else {
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
      const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }
  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.256, LY = 0.512, LZ = 0.82;
  function render(list) {
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of list) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = max(1, floor(bx - rx)), xb = min(size - 2, Math.ceil(bx + rx));
      const ya = max(1, floor(by - ry)), yb = min(size - 2, Math.ceil(by + ry));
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
            const o = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (o === null) continue;
            if (o) r = mat(o);
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.9 && p.k ? 4 : l > 0.6 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  const near = i => col[i - 1] || col[i + 1] || col[i - size] || col[i + size];
  function draw(f) {
    groups = [[]]; cur = 0; curM = null; curT = null; post = []; under = []; count = 0;
    scene(f, f / N, f / N * TAU);
    px.fill(0);
    ghostPx.fill(0);
    // 分身：縁は濃い青、内側は市松の淡い青
    for (let g = 1; g < groups.length; g++) {
      render(groups[g]);
      for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        if (!col[i - 1] || !col[i + 1] || !col[i - size] || !col[i + size]) ghostPx[i] = ink("#2c6ce0");
        else if ((x + y + g) % 2) ghostPx[i] = ink(((col[i] & 255) + ((col[i] >> 8) & 255)) < 232 ? "#48a0f8" : "#a8e4ff");
      }
    }
    render(groups[0]);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = near(i) ? OUT : ghostPx[i]; continue; }
        // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
        const d = dep[i] + 6;
        const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const fn of under) fn();
    for (const fn of post) fn();
    ctx.putImageData(img, 0, 0);
  }

  // 奥に彫刻枠の大ゴング、手前の台に突起付きの鐘3つと撥
  const RED = "#bc2430", GOLD = "#e4ac28", BRZ = "#b47424";
  function ring(c, r, col, flat) {
    for (let k = 0; k < 32; k++) {
      if (k % 4 === 3) continue;
      const a = k / 32 * TAU;
      dot(flat ? [c[0] + cos(a) * r, c[1] + sin(a) * r, c[2]] : [c[0] + cos(a) * r, c[1], c[2] + sin(a) * r], col);
    }
  }
  function scene(f, t, ph) {
    const beat = floor(f / 8) % 3, c = f % 8;
    const big = f % 48 < 8;
    const BY = -11;
    // 枠
    for (const x of [-21, 21]) {
      box(x, BY, 3, 5, 5, 3, RED);
      cyl(x, BY, 6, 47, 3, 2.6, RED);
      cyl(x, BY, 26, 29, 3.8, 3.8, GOLD);
      ball(x * 1.14, BY, 52, 3.2, GOLD);
    }
    prism(1, BY - 3, BY + 3, [[-27, 46], [27, 46], [22, 51], [8, 57], [-8, 57], [-22, 51]], RED, (x, y, z, nx, ny) => {
      if (ny < 0.9) return undefined;
      if (z < 48.4) return GOLD;
      if (hypot(x, z - 52) < 3.4) return hypot(x, z - 52) < 1.3 ? RED : "#ffd64c";
      return abs(z - 50.5 - sin(x / 3) * 1.3) < 0.8 ? GOLD : undefined;
    });
    // 大ゴング
    for (const x of [-6, 6]) line([x, BY, 46], [x, BY, 39], "#ffd64c", true);
    const gong = (x, y, z) => {
      const d = hypot(x, z - 28);
      return d > 12.4 ? "#7c4414" : d > 9 ? undefined : d > 8 ? "#f0c060" : d > 4.4 ? "#c4842c" : d > 3.4 ? "#7c4414" : undefined;
    };
    tube([0, BY - 2, 28], [0, BY + 2, 28], 14, 14, BRZ, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return "#8a5418";
      const d = hypot(x, y);
      return d > 12.4 ? "#8a5418" : d > 8.6 ? "#c4842c" : d > 7.4 ? "#f0c060" : d > 4.6 ? "#a86820" : undefined;
    });
    ell(0, BY + 2, 28, 4.4, 2.6, 4.6, big ? "#ffe468" : "#d49434");
    dot([-2, BY + 5, 30], "#ffffff", 2, 1, true);
    // 下の台
    box(0, 9, 6, 29, 9, 4, RED, (x, y, z, nx, ny, nz) => {
      if (nz > 0.9) return abs(x) > 27 || abs(y - 9) > 7.4 ? GOLD : undefined;
      const u = ny > 0.9 ? x : y;
      if (abs(z - 8.6) < 0.8) return "#ffd64c";
      return abs(((u % 8) + 8) % 8 - 4) + abs(z - 5) < 2.6 ? GOLD : undefined;
    });
    for (const x of [-26, 26]) for (const y of [3, 15]) box(x, y, 1, 3, 3, 1.4, "#8a1422");
    for (let i = 0; i < 3; i++) {
      const x = -19 + i * 19, hit = beat === i && c < 4;
      const z = hit && c < 2 ? 9 : 10;
      cyl(x, 9, z, z + 6, 7.4, 8, BRZ);
      ell(x, 9, z + 6, 8, 8, 3.4, "#d49434");
      cyl(x, 9, z + 8, z + 10, 4.6, 4, BRZ);
      ball(x, 9, z + 11, 2.8, hit ? "#fff4a0" : "#e4ac48");
      dot([x - 1, 10, z + 13], "#ffffff");
    }
    // 撥
    for (let i = 0; i < 3; i++) {
      const x = -19 + i * 19;
      const up = beat === i ? [0, 0, 2, 5, 7, 8, 9, 9][c] : (beat + 1) % 3 === i ? [9, 9, 9, 9, 9, 8, 6, 3][c] : 9;
      const head = [x + 1, 11, 24 + up * 1.2];
      tube(head, [x + 5, 22, 30 + up * 1.8], 1, 1, GOLD);
      ball(...head, 2.8, "#e4e4f0");
      if (beat === i && c < 6) ring([x, 9, 17], 7 + c * 1.6, c < 3 ? "#ffd020" : "#ff9c18", true);
    }
    if (big) ring([0, BY + 3, 28], 14 + (f % 8) * 1.4, "#ffc420");
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return gamelan_gong_iso;
},
function(){
const beach_ball_iso = (() => {
  // ビーチボール　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.6684, OX = 40, OY = 61;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標：+x は右下、+y は左下、+z は上。
  const N = 48, TAU = Math.PI * 2, PI = Math.PI;
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, round = Math.round, floor = Math.floor, hypot = Math.hypot, sqrt = Math.sqrt;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), ghostPx = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (round(c[2]) << 16) | (round(c[1]) << 8) | round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  const cache = {}, inks = {};
  const ink = h => inks[h] || (inks[h] = pack(rgb(h)));
  // 色名から5段階（暗→明）の階段を作る。先頭が ! の色は陰影なし
  function mat(m) {
    if (typeof m !== "string") return m;
    let r = cache[m];
    if (r) return r;
    if (m[0] === "!") { const c = ink(m.slice(1)); r = [c, c, c, c, c]; }
    else { const b = rgb(m); r = [mix(b, DARK, 0.56), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.55)].map(pack); }
    return (cache[m] = r);
  }
  const OUT = ink("#251728");

  const Rx = a => { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];

  let groups = [[]], cur = 0, curM = null, curT = null, post = [], under = [], count = 0;
  // 回転(pivot中心)と平行移動。引数なしで解除
  function xf(M, pivot, T) {
    if (!M && !T) { curM = null; curT = null; return; }
    const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(m, p);
    curM = m; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
  }
  const toWorld = p => { if (!curM) return p; const q = mv(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; };
  // 立体の登録先（0=本体、1以上=半透明風の分身）
  function group(n) { cur = n; while (groups.length <= n) groups.push([]); }
  function add(k, o, M, t) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = t === undefined ? curT : t; o.id = ++count;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; } else o.bc = o.c;
    groups[cur].push(o);
  }
  function box(cx, cy, cz, hx, hy, hz, m, pat) {
    const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
    add(0, { pl, c: [cx, cy, cz], r: hypot(hx, hy, hz), mat: mat(m), pat });
  }
  // 凸多角形の角柱。axis 2: pts=(x,y)を z方向へ / 1: (x,z)を y方向へ / 0: (y,z)を x方向へ
  function prism(axis, a0, a1, pts, m, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [], n = pts.length;
    let area = 0, lo = [1e9, 1e9], hi = [-1e9, -1e9];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = hypot(ex, ey) || 1;
      const a = dir * ey / l, b = -dir * ex / l, e = [0, 0, 0, a * p[0] + b * p[1]];
      e[u] = a; e[v] = b; pl.push(e[0], e[1], e[2], e[3]);
      lo = [min(lo[0], p[0]), min(lo[1], p[1])]; hi = [max(hi[0], p[0]), max(hi[1], p[1])];
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1; pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[axis] = (a0 + a1) / 2; c[u] = (lo[0] + hi[0]) / 2; c[v] = (lo[1] + hi[1]) / 2;
    add(0, { pl, c, r: hypot(a1 - a0, hi[0] - lo[0], hi[1] - lo[1]) / 2, mat: mat(m), pat });
  }
  // 円柱・円すい台（下半径r0、上半径r1）
  function cyl(cx, cy, z0, z1, r0, r1, m, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: hypot(max(r0, r1), (z1 - z0) / 2), mat: mat(m), pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, m, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: max(rx, ry, rz), mat: mat(m), pat });
  }
  // 画面で丸く見える球
  const ball = (x, y, z, r, m, pat) => ell(x, y, z, r, r, r * 1.18, m, pat);
  // 2点を結ぶ円すい台（脚・棒・ひも）。pat の z は始点からの距離
  function tube(a, b, r0, r1, m, pat) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hypot(d[0], d[1], d[2]);
    if (l < 0.05) return;
    const w = [d[0] / l, d[1] / l, d[2] / l];
    let e = abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
    const el = hypot(e[0], e[1], e[2]); e = [e[0] / el, e[1] / el, e[2] / el];
    const g = [w[1] * e[2] - w[2] * e[1], w[2] * e[0] - w[0] * e[2], w[0] * e[1] - w[1] * e[0]];
    let M = [e[0], g[0], w[0], e[1], g[1], w[1], e[2], g[2], w[2]], t = a;
    if (curM) { M = mul(curM, M); t = toWorld(a); }
    add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: hypot(max(r0, r1), l / 2), mat: mat(m), pat }, M, t);
  }
  // 点列に沿って球を並べる
  function chain(pts, r0, r1, m, pat, step) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
    const n = max(1, round(tot / (step || max(0.8, min(r0, r1) * 0.8))));
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
      ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, m, pat);
    }
  }
  // 点と線分の距離（模様の線に使う）
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    const k = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / l2));
    return hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside;
    }
    return inside;
  }

  // ここから画面への直接描画（効果用）
  function proj(p) {
    const w = toWorld(p);
    return [round(OX + K * (w[0] - w[1])), round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  // test=true のときは手前の立体に隠れる
  function dot(p, color, w, h, test) {
    const q = proj(p), c = ink(color);
    post.push(() => {
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) {
        const x = q[0] + i, y = q[1] + j;
        if (test && dep[y * size + x] > q[2] + 4) continue;
        put(x, y, c);
      }
    });
  }
  function line(a, b, color, test) {
    const p = proj(a), q = proj(b), c = ink(color);
    post.push(() => {
      const n = max(abs(q[0] - p[0]), abs(q[1] - p[1]), 1);
      for (let i = 0; i <= n; i++) {
        const x = round(p[0] + (q[0] - p[0]) * i / n), y = round(p[1] + (q[1] - p[1]) * i / n);
        if (test && dep[y * size + x] > p[2] + (q[2] - p[2]) * i / n + 4) continue;
        put(x, y, c);
      }
    });
  }
  function spark(p, r, color, core) {
    const q = proj(p), c = ink(color), m = ink(core || "#ffffff");
    post.push(() => {
      put(q[0], q[1], m);
      for (let k = 1; k <= r; k++) {
        const cc = k < r ? m : c;
        put(q[0] - k, q[1], cc); put(q[0] + k, q[1], cc); put(q[0], q[1] - k, cc); put(q[0], q[1] + k, cc);
      }
    });
  }
  function puff(p, r, c1, c2) {
    const q = proj(p), a = ink(c1), b = ink(c2 || c1);
    post.push(() => {
      for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r + 0.3) put(q[0] + i, q[1] + j, i + j > 0 ? b : a);
      }
    });
  }
  // 地面の影（立体より後ろに描く）
  function shadow(p, r, color) {
    const q = proj(p), c = ink(color), a = r * K * 1.41, b = r * K * 0.7;
    under.push(() => {
      for (let y = -Math.ceil(b); y <= b; y++) for (let x = -Math.ceil(a); x <= a; x++) {
        if ((x * x) / (a * a) + (y * y) / (b * b) > 1) continue;
        const X = q[0] + x, Y = q[1] + y;
        if (X >= 1 && Y >= 1 && X < size - 1 && Y < size - 1 && !px[Y * size + X]) px[Y * size + X] = c;
      }
    });
  }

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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (abs(dz) < 1e-6) { za = -1e9; zb = 1e9; if (oz < q[2] || oz > q[3]) return false; }
      if (A < 1e-9) { if (C > 0) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (D < 0) return false;
        const sq = sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A, lo = max(sa, za);
        if (sb >= zb) {
          if (zb < lo) return false;
          s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        } else {
          if (sb < lo) return false;
          s = sb;
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
    } else {
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
      const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }
  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.256, LY = 0.512, LZ = 0.82;
  function render(list) {
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of list) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = max(1, floor(bx - rx)), xb = min(size - 2, Math.ceil(bx + rx));
      const ya = max(1, floor(by - ry)), yb = min(size - 2, Math.ceil(by + ry));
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
            const o = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (o === null) continue;
            if (o) r = mat(o);
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.9 && p.k ? 4 : l > 0.6 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  const near = i => col[i - 1] || col[i + 1] || col[i - size] || col[i + size];
  function draw(f) {
    groups = [[]]; cur = 0; curM = null; curT = null; post = []; under = []; count = 0;
    scene(f, f / N, f / N * TAU);
    px.fill(0);
    ghostPx.fill(0);
    // 分身：縁は濃い青、内側は市松の淡い青
    for (let g = 1; g < groups.length; g++) {
      render(groups[g]);
      for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        if (!col[i - 1] || !col[i + 1] || !col[i - size] || !col[i + size]) ghostPx[i] = ink("#2c6ce0");
        else if ((x + y + g) % 2) ghostPx[i] = ink(((col[i] & 255) + ((col[i] >> 8) & 255)) < 232 ? "#48a0f8" : "#a8e4ff");
      }
    }
    render(groups[0]);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = near(i) ? OUT : ghostPx[i]; continue; }
        // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
        const d = dep[i] + 6;
        const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const fn of under) fn();
    for (const fn of post) fn();
    ctx.putImageData(img, 0, 0);
  }

  // 赤白青黄の縦割り球。弾んで回り、地面の影が伸び縮み
  const COL = ["#f03440", "#f4f6ff", "#2874e8", "#ffcc1c"];
  function scene(f, t, ph) {
    const u = (f % 24) / 24;
    const h = 4 * u * (1 - u);
    const near = u < 0.09 || u > 0.91;
    const r = near ? 22 : 21, rz = near ? 22 : h > 0.5 ? 27 : 26;
    const cz = rz + h * 18;
    const spin = f / 48 * TAU;
    // 影
    const sw = 18 - h * 8;
    shadow([0, 0, 0], sw, h > 0.5 ? "#8c96b4" : "#6a7494");
    shadow([0, 0, 0], sw * 0.55, h > 0.5 ? "#707a9c" : "#4c5474");
    // 縦割り模様（軸を手前へ傾ける）
    const M = mul(Rx(-0.5), Ry(0.3));
    ell(0, 0, cz, r, r, rz, "#f4f6ff", (x, y, z) => {
      const nx = x / r, ny = y / r, nz = (z - cz) / rz;
      const a = M[0] * nx + M[3] * ny + M[6] * nz;
      const b = M[1] * nx + M[4] * ny + M[7] * nz;
      const c = M[2] * nx + M[5] * ny + M[8] * nz;
      if (c > 0.93) return "#f4f6ff";
      const lon = Math.atan2(b, a) + spin;
      return COL[floor((((lon % TAU) + TAU) % TAU) / TAU * 8) % 4];
    });
    // つや
    dot([-3, 11, cz + rz * 0.55], "#ffffff", 4, 2);
    dot([-4, 10, cz + rz * 0.55 - 2], "#ffffff", 3, 3);
    dot([-8, 14, cz + rz * 0.18], "#ffffff", 1, 2);
    // 弾みの効果
    if (near) {
      for (const s of [-1, 1]) {
        const d = s * 20;
        line([d * 1.02, -d * 1.02, 6], [d * 1.22, -d * 1.22, 10], "#ffa818");
        line([d * 1.02, -d * 1.02, 1], [d * 1.25, -d * 1.25, 1], "#ffa818");
      }
    } else if (u < 0.35) {
      for (const d of [-10, 0, 10]) line([d * 0.7, -d * 0.7, cz - rz - 3], [d * 0.7, -d * 0.7, cz - rz - 8], "#6a98e0", true);
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return beach_ball_iso;
}
]);
