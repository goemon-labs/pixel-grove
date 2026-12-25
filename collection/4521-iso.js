window.pixelBatch("4521-iso",[
function(){
const smart_watch_iso = (() => {
  // スマートウォッチ　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.8516, OX = 33, OY = 70;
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

  // 立てて見せる腕端末。画面に三重の輪、紺のバンドは奥へ回る
  const BAND = "#2c4288", CASE = "#4c4866";
  function scene(f, t, ph) {
    const CZ = 34;
    // バンド（上下から奥へ輪になる）
    const loop = [[-3, 48], [-6, 56], [-13, 60], [-21, 56], [-26, 46], [-28, 34], [-26, 22], [-21, 12], [-13, 8], [-6, 12], [-3, 20]];
    for (let i = 0; i < loop.length - 1; i++) {
      const a = loop[i], b = loop[i + 1];
      const dy = b[0] - a[0], dz = b[1] - a[1], l = hypot(dy, dz), ny = -dz / l * 1.7, nz = dy / l * 1.7;
      const ey = dy / l * 0.6, ez = dz / l * 0.6;
      prism(0, -10, 10, [[a[0] - ey + ny, a[1] - ez + nz], [b[0] + ey + ny, b[1] + ez + nz], [b[0] + ey - ny, b[1] + ez - nz], [a[0] - ey - ny, a[1] - ez - nz]], BAND, (x) => (abs(x) > 8.2 ? "#5c78c8" : abs(x) < 1.6 && (i === 0 || i === 9) ? "#101838" : undefined));
    }
    // 本体
    const rounded = (hw, hh, r) => {
      const p = [];
      for (const [sx, sz, a0] of [[1, 1, 0], [-1, 1, PI / 2], [-1, -1, PI], [1, -1, PI * 1.5]]) {
        for (let k = 0; k <= 3; k++) {
          const a = a0 + k * PI / 6;
          p.push([sx * (hw - r) + cos(a) * r, CZ + sz * (hh - r) + sin(a) * r]);
        }
      }
      return p;
    };
    box(20.5, 0, CZ + 8, 2, 2.6, 5, "#c4ccde");
    box(20, 0, CZ - 7, 1.4, 2.4, 4, "#76728e");
    // 画面
    const rings = [[14.6, "#ff3c6c", "#5a1830", 0], [10.8, "#8cf028", "#2c4418", 1.7], [7, "#28d8f8", "#104058", 3.4]];
    const beat = f % 12 < 3;
    prism(1, -4, 4, rounded(19.5, 20, 9), CASE, (x, y, z, nx, ny) => {
      if (ny < 0.9) return undefined;
      const u = x, v = z - CZ, d = hypot(u, v);
      const inner = max(abs(u) - 9.6, 0), inner2 = max(abs(v) - 10, 0);
      if (hypot(inner, inner2) > 7.4) return undefined;
      for (const [r, on, off, p] of rings) {
        if (abs(d - r) < 1.55) {
          const amount = 0.55 + 0.4 * sin(ph - p);
          const a = ((Math.atan2(u, v) / TAU) + 1) % 1;
          return "!" + (a <= amount ? on : off);
        }
      }
      // 中央のハート
      const hu = u / 4.4, hv = (v + 0.4) / 4.2;
      const q = hu * hu + hv * hv - 1;
      if (q * q * q - hu * hu * hv * hv * hv < 0) return beat ? "!#ffffff" : "!#ff6a8a";
      return "!#0e0c18";
    });
    for (const [r, on, off, p] of rings) {
      const a = (0.55 + 0.4 * sin(ph - p)) * TAU;
      dot([sin(a) * r, 4, CZ + cos(a) * r], "#ffffff");
    }
    // 通知の点
    const q = (f % 24) / 24;
    const bounce = abs(sin(q * PI * 2)) * 5 * (1 - q);
    const at = [21, 4, CZ + 24 + bounce];
    ball(...at, 5.4, "#ffa828");
    dot([at[0] - 2, at[1] + 4, at[2] + 3], "#ffffff", 2, 2);
    if (f % 24 < 8) {
      const k = f % 24;
      for (const [dx, dz] of [[1, 0.8], [1, -0.2], [0, 1]]) {
        const a = 8 + k / 3, b = a + 3;
        line([at[0] + dx * a, at[1], at[2] + dz * (a + 2)], [at[0] + dx * b, at[1], at[2] + dz * (b + 2)], "#ff9c18");
      }
    }
    shadow([0, -10, 4], 18, "#9aa2bc");
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return smart_watch_iso;
},
function(){
const agate_slice_iso = (() => {
  // 瑪瑙の輪切り　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.8, OX = 39, OY = 63;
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

  // 木の台に立てた瑪瑙の厚切り。同心の縞を光が巡る
  function scene(f, t, ph) {
    const CZ = 36;
    const edge = a => 1 + 0.06 * sin(a * 3 + 1) + 0.04 * sin(a * 5 + 2) + 0.02 * sin(a * 11);
    const RX = 29, RZ = 27;
    const pts = [];
    for (let k = 0; k < 22; k++) {
      const a = k / 22 * TAU, e = 1 + 0.045 * sin(a * 3 + 1);
      pts.push([cos(a) * RX * e, CZ + sin(a) * RZ * e]);
    }
    // 台
    box(0, 0, 3, 19, 10, 3, "#86592e", (x, y, z, nx, ny, nz) => (nz > 0.9 && abs(y) < 5 && abs(x) < 16 ? "#5a3a26" : undefined));
    for (const x of [-13, 13]) box(x, 0, 8, 3, 8, 3, "#b48040");
    // 石
    const face = (x, y, z, nx, ny) => {
      if (ny < 0.9) return "#6c4e44";
      const u = x / RX, v = (z - CZ) / RZ, a = Math.atan2(v, u), d = hypot(u, v) / edge(a) * 1.02;
      const w = d + 0.028 * sin(a * 7 + d * 9) + 0.015 * sin(a * 13);
      const glow = (((w * 2.2 - f / 24) % 1) + 1) % 1 < 0.14;
      const pick = (c, hi) => (glow ? hi : c);
      if (w > 0.92) return pick("#6c4e44", "#a07c68");
      if (w > 0.83) return pick("#ec7a18", "#ffa63c");
      if (w > 0.77) return pick("#eae4ec", "#ffffff");
      if (w > 0.67) return pick("#7c94b0", "#a8bed4");
      if (w > 0.62) return pick("#eae4ec", "#ffffff");
      if (w > 0.52) return pick("#ffa63c", "#ffcc78");
      if (w > 0.47) return pick("#c45410", "#ee7c18");
      if (w > 0.38) return pick("#e4dee6", "#ffffff");
      if (w > 0.29) return pick("#8ca4c0", "#c0d4e4");
      return pick("#d4d0e0", "#f4f0fa");
    };
    prism(1, -4.5, 4.5, pts, "#90705c", face);
    // 中央の水晶粒
    [[-5, 1, 6], [3, 3, 6.5], [0, -4, 6], [7, -2, 4.6], [-3, -5, 4.2]].forEach(([x, z, r], i) => {
      const Z = CZ + z, y = 4.6 + (i % 3) * 0.5;
      prism(1, 3, y, [[x, Z - r], [x + r * 0.8, Z], [x, Z + r], [x - r * 0.8, Z]], i % 2 ? "#b8b0e4" : "#a4c8ea", (lx, ly, lz) => (lx < x && lz > Z ? "!#ffffff" : lx > x && lz < Z ? "#7c98c8" : undefined));
    });
    // 巡る光
    const orbit = (b, s) => [cos(b) * RX * 0.8 * edge(b) * s, 5, CZ + sin(b) * RZ * 0.8 * edge(b) * s];
    for (let k = 1; k < 7; k++) dot(orbit(ph - k * 0.11, 1), k < 3 ? "#ffffff" : "#ffe8b8", k < 3 ? 2 : 1, k < 3 ? 2 : 1);
    spark(orbit(ph, 1), 3, "#ffe8b8");
    const tw = [[-6, CZ + 4], [5, CZ + 6], [1, CZ - 6]][floor(f / 16) % 3];
    if (f % 16 < 8) spark([tw[0], 6, tw[1]], f % 16 < 4 ? 2 : 1, "#d8f0ff");
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return agate_slice_iso;
},
function(){
const hand_mirror_iso = (() => {
  // 手鏡　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.825, OX = 39, OY = 75;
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

  // 花彫りの金枠と握りをもつ丸い手鏡。鏡面を光が走る
  const GOLD = "#e8ac28";
  function scene(f, t, ph) {
    const CZ = 46;
    const sweep = ((f + 6) % 48) * 2 - 24;
    xf(Ry(0.55), [0, 0, CZ]);
    // 握り
    tube([0, 0, CZ - 22], [0, 0, CZ - 39], 3.6, 3, GOLD);
    ball(0, 0, CZ - 40, 4.8, GOLD);
    ell(0, 0, CZ - 31, 4.8, 4.8, 2.4, GOLD);
    ball(0, 0, CZ - 23, 5, GOLD);
    for (const x of [-5, 5]) ball(x, 0, CZ - 22, 3, GOLD);
    // 枠の飾り玉
    for (let k = 0; k < 16; k++) {
      const a = k / 16 * TAU;
      ball(cos(a) * 19, -1, CZ + sin(a) * 21, 3, GOLD);
    }
    // 枠と鏡面
    const disc = (rx, rz) => {
      const p = [];
      for (let k = 0; k < 24; k++) p.push([cos(k / 24 * TAU) * rx, CZ + sin(k / 24 * TAU) * rz]);
      return p;
    };
    prism(1, -3.5, 2.5, disc(19.5, 21.5), GOLD, (x, y, z, nx, ny) => {
      if (ny < 0.9) return undefined;
      const d = hypot(x / 19.5, (z - CZ) / 21.5);
      if (d > 0.84) return "#ffc93c";
      if (d > 0.77) return "#8c5010";
      if (d > 0.71) return "#ffe678";
      if (d > 0.68) return "#6e3c08";
      const s = x + (z - CZ) * -0.9;
      if (abs(s - sweep) < 2.6 || abs(s - sweep + 6) < 1.1) return "!#ffffff";
      if (dseg(x, z, -8, CZ + 3, -3, CZ + 10) < 0.9 || dseg(x, z, -8, CZ - 2, -7, CZ) < 0.7) return "!#ffffff";
      const v = 0.55 - x / 34 + (z - CZ) / 38;
      return v > 0.75 ? "!#e8f8ff" : v > 0.55 ? "!#c8e6fa" : v > 0.35 ? "!#a4ccee" : "!#7ca8d8";
    });
    // 花の彫り
    for (const [x, z] of [[0, 20], [-18, 0], [18, 0], [0, -20]]) {
      for (let k = 0; k < 5; k++) {
        const a = k / 5 * TAU + PI / 2;
        ball(x + cos(a) * 2.9, 3, CZ + z + sin(a) * 2.9, 2.1, "#ffd458");
      }
      ball(x, 4.6, CZ + z, 1.9, "#ff5a78");
    }
    xf();
    // 星のきらめき
    const at = (u, z) => [u * 0.7 + 3, -u * 0.7 + 3, z];
    const c = f % 48;
    if (c >= 14 && c < 30) spark(at(9, CZ + 8), c < 18 || c > 25 ? 2 : c % 4 < 2 ? 5 : 4, "#ffd830");
    for (const [u, z, p] of [[-27, CZ + 10, 0], [-20, CZ + 24, 9], [28, CZ - 8, 18], [20, CZ - 28, 30], [-26, CZ - 16, 38]]) {
      const s = (f + p) % 24;
      if (s < 9) spark(at(u, z), s < 3 || s > 5 ? 1 : 2, "#ffb820", "#ffe468");
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return hand_mirror_iso;
},
function(){
const shadow_clone_iso = (() => {
  // 分身の残像　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.6069, OX = 40, OY = 61;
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

  // 印を結ぶ忍びと、左右と奥へぶれる青い分身3体
  const CLOTH = "#463e80", SKIN = "#f4b482", RED = "#e02c40";
  function ninja(x, y, z, sway) {
    const P = (a, b, c) => [x + a, y + b, z + c];
    // 足（左右に開いて踏ん張る）
    for (const s of [-1, 1]) {
      const knee = P(s * 8, -s * 3, 11), foot = P(s * 9, -s * 5, 3);
      tube(P(s * 3, -s * 2, 19), knee, 4.2, 3.2, CLOTH);
      ball(...knee, 3.1, CLOTH);
      tube(knee, foot, 3, 2.6, CLOTH, (lx, ly, lz) => (lz > 3 && lz < 5 ? "#c8c0e0" : undefined));
      ell(x + s * 9 + 1.6, y - s * 5 + 1.6, z + 2.4, 4, 4, 2.4, "#37306c");
    }
    // マフラー
    chain([P(-3, -4, 35), P(-12, -3 + 2, 34 + sway), P(-20, 2, 39 - sway)], 2.8, 2, RED, undefined, 1.8);
    chain([P(-4, -4, 33), P(-10, -6, 29 - sway), P(-17, -5, 26 + sway)], 2.2, 1.4, RED, undefined, 1.6);
    // 胴
    tube(P(0, 0, 18), P(0, 0, 34), 7, 8.4, CLOTH);
    cyl(x, y, z + 20, z + 23.4, 7.8, 7.8, RED);
    // 頭巾と顔
    ell(x, y, z + 46, 10.4, 10.4, 11.4, CLOTH, (lx, ly, lz, nx, ny, nz) => {
      const front = (lx - x) * 0.7 + (ly - y) * 0.7, side = (ly - y) * 0.7 - (lx - x) * 0.7;
      if (front > 3 && lz > z + 42 && lz < z + 49) return SKIN;
      if (front > 2 && lz >= z + 49.4 && lz < z + 54) return abs(side) < 2 && lz > z + 50.4 && lz < z + 53 ? "#6a7290" : "#dce2f4";
      return undefined;
    });
    for (const s of [-1, 1]) {
      const e = P(6.8 - s * 3, 6.8 + s * 3, 46);
      dot(e, "#251728", 2, 3, true);
      dot(e, "#ffffff", 1, 1, true);
    }
    // 印を結ぶ手
    const hand = P(8, 8, 28);
    for (const s of [-1, 1]) {
      const elbow = P(-s * 8 + 3, s * 8 + 3, 25);
      tube(P(-s * 6, s * 6, 33), elbow, 3.2, 2.8, CLOTH);
      ball(...elbow, 2.7, CLOTH);
      tube(elbow, hand, 2.7, 2.2, CLOTH);
    }
    ball(...hand, 3.4, SKIN);
    tube(hand, P(8, 8, 36), 1.3, 1.1, SKIN);
  }
  function scene(f, t, ph) {
    const sway = sin(ph * 4) * 2;
    const shake = f % 4 < 2 ? 0 : (floor(f / 4) % 2 ? 0.8 : -0.8);
    // 分身の広がり（重なって消え、また現れる）
    const open = f < 30 ? 1 : f < 38 ? 1 - (f - 30) / 8 : f < 42 ? 0 : (f - 42) / 6;
    if (open >= 0.15) {
      group(1); ninja(-16 * open, 16 * open, 0, -sway);
      group(2); ninja(16 * open, -16 * open, 0, -sway);
      group(3); ninja(-12 * open + sin(ph * 3) * 3 * open, -12 * open - sin(ph * 3) * 3 * open, 8 * open, -sway);
      group(0);
    }
    ninja(shake, -shake, 0, sway);
    shadow([0, 0, 0], 14, "#6870a0");
    if (f >= 32 && f < 46) {
      const q = (f - 32) / 14;
      for (let i = 0; i < 9; i++) {
        const u = (i - 4) * (5 + q * 5);
        puff([u * 0.7 + 7, -u * 0.7 + 7, 4 + (i % 3) * 5 + q * 14], 4.2 * (1 - q) + 0.6, "#e6e8f8", "#a8accc");
      }
    } else {
      for (let i = 0; i < 4; i++) {
        const q = (t * 3 + i / 4) % 1;
        const u = (i < 2 ? -24 : 22) + (i % 2) * 4 + sin(q * TAU) * 2;
        puff([u * 0.7 + 4, -u * 0.7 + 4, 2 + q * 8], 2 * (1 - q) + 0.4, "#e6e8f8", "#a8accc");
      }
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return shadow_clone_iso;
},
function(){
const dog_sled_iso = (() => {
  // 犬ぞり　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.5802, OX = 40, OY = 45;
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

  // 左下へ駆ける三頭の犬と、荷を積んだ木のそり
  const WOOD = "#b4652a", WHITE = "#f4f6ff";
  const COATS = ["#5c5c7c", "#d49040", "#98a2bc"];
  function dog(x, y, coat, p, ph) {
    const mark = (q, color, w, h) => dot([q[0] * 1.2, q[1] * 1.2, q[2] * 1.2], color, w, h, true);
    const run = ph * 3 + p;
    const b = sin(run * 2) * 0.7;
    const leg = (dx, dy, phase) => {
      const s = sin(run + phase), up = max(0, cos(run + phase)) * 3.4;
      const foot = [x + dx, y + dy - s * 4, 1.8 + up];
      tube([x + dx, y + dy, 10 + b], foot, 2.2, 1.7, coat);
      ell(foot[0], foot[1] + 0.8, foot[2], 2.1, 2.5, 1.7, WHITE);
    };
    leg(-3.4, -5, 0);
    leg(3.4, -5, PI);
    leg(-3.6, 6, PI);
    leg(3.6, 6, 0);
    // 尾
    const w = sin(run) * 2;
    chain([[x, y - 8, 14 + b], [x + w * 0.5, y - 11, 19 + b], [x + w, y - 10, 23 + b]], 2.6, 2.8, coat, undefined, 2);
    ball(x + w, y - 9, 24 + b, 2.7, WHITE);
    ell(x, y, 13 + b, 5.6, 9.4, 6, coat, (lx, ly, lz) => (lz < 11 + b && ly > y ? WHITE : undefined));
    // 引き具
    cyl(x, y + 3, 11 + b, 19.6 + b, 5.2, 4.6, "#e83848");
    // 頭
    const e = sin(run) > 0.6 ? 1.4 : 0;
    for (const s of [-1, 1]) {
      tube([x + s * 3.4, y + 8, 24 + b], [x + s * (5.4 + e * 0.4), y + 7 - e, 31 + b - e], 2.8, 0.3, coat);
      mark([x + s * 4, y + 10, 27 + b], "#ffa8b0", 1, 2);
    }
    ell(x, y + 9, 21 + b, 5.8, 5.4, 6, coat, (lx, ly, lz) => (ly > y + 11 && lz < 21.5 + b ? WHITE : undefined));
    ell(x, y + 13.5, 19 + b, 3.2, 3.6, 2.8, WHITE);
    ball(x, y + 17, 20 + b, 1.6, "#201420");
    for (const s of [-1, 1]) {
      const eye = [x + s * 2.6 + 0.8, y + 14, 23.4 + b];
      mark(eye, "#251728", 2, 2);
    }
    if (cos(run) > 0) ell(x, y + 16, 16.5 + b, 1.3, 1.3, 1.8, "#ff6878");
  }
  // 犬1頭を基準点のまわりで拡大する
  function bigDog(x, y, coat, p, ph) {
    const k = 1.2, first = groups[cur].length;
    dog(x / k, y / k, coat, p, ph);
    for (const o of groups[cur].slice(first)) scale(o, k);
  }
  function scale(o, k) {
    const big = v => [v[0] * k, v[1] * k, v[2] * k];
    o.c = big(o.c); o.bc = big(o.bc); o.r *= k;
    if (o.t) o.t = big(o.t);
    if (o.e) o.e = big(o.e);
    if (o.q) o.q = [o.q[0] * k, o.q[1] * k, o.q[2] * k, o.q[3] * k, o.q[4] * k, o.q[5]];
    if (o.pl) o.pl = o.pl.map((v, i) => (i % 4 === 3 ? v * k : v));
    if (o.pat) { const fn = o.pat; o.pat = (a, b, c, d, e, g) => fn(a / k, b / k, c / k, d, e, g); }
  }
  function scene(f, t, ph) {
    const bob = sin(ph * 6) * 0.6;
    const DOGS = [[-20, 13, 4.2, 0], [0, 15, 2.1, 1], [20, 13, 0, 2]];
    // 引き綱
    for (const [x, y] of DOGS) line([0, -11, 9 + bob], [x, y + 2, 13], "#6a3418", true);
    // そり
    for (const x of [-9, 9]) {
      chain([[x, -10, 5], [x, -13, 1.2], [x, -31, 1.2]], 1.2, 1.2, "#8c98b4", undefined, 1.2);
      for (const y of [-16, -27]) tube([x, y, 1], [x, y, 7 + bob], 1.1, 1.1, WOOD);
      tube([x, -28, 7 + bob], [x, -32, 22 + bob], 1.3, 1.3, WOOD);
    }
    tube([-9, -32, 22 + bob], [9, -32, 22 + bob], 1.4, 1.4, WOOD);
    box(0, -21, 9 + bob, 10, 11, 2.6, WOOD, (x, y, z, nx, ny, nz) => (nz > 0.9 && ((x + 20) % 4) < 0.8 ? "#884418" : undefined));
    box(0, -23, 15.5 + bob, 7.4, 7, 4, "#c42a3c", (x, y) => (abs(x - 2.6) < 0.9 || abs(x + 2.6) < 0.9 ? "#ffd050" : undefined));
    ell(0, -23, 20 + bob, 7.4, 7, 2.6, "#ee5058");
    for (const [x, y, p, c] of DOGS) bigDog(x, y, COATS[c], p, ph);
    // 雪面と雪煙
    for (let i = 0; i < 26; i++) {
      const q = (i * 0.37 + t * 4) % 1;
      const x = -26 + (i * 17) % 52;
      const y = 30 - q * 62;
      line([x, y, -1], [x, y - 3, -1], "#8cb0e4", true);
    }
    for (let i = 0; i < 10; i++) {
      const q = (t * 4 + i / 10) % 1;
      const x = [-13, 13, -4, 8][i % 4];
      puff([x, -34 - q * 10, 2 + q * (5 + (i % 3) * 5)], 2.6 * (1 - q) + 0.3, "#ffffff", "#b4ccf0");
    }
    for (let i = 0; i < 6; i++) {
      const q = (t * 2 + i / 6) % 1;
      const u = 30 - ((i * 17) % 60);
      dot([u * 0.7, -u * 0.7 - q * 14, 44 - q * 16], "#8cb8f0");
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dog_sled_iso;
},
function(){
const save_crystal_iso = (() => {
  // セーブポイントの結晶　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 2次元の凸多角形の辺から平面を作る。ax: 0=xy 1=xz 2=yz
  function planes2(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function solid(pl, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function circle(cx, cy, r, n) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に回してから move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const b = [];
      for (const p of pts) b.push([p[0], p[1], z0], [p[0], p[1], z1]);
      solid(planes2(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), b, mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の厚みを持つ板（pts は xz）
      const b = [];
      for (const p of pts) b.push([p[0], y0, p[1]], [p[0], y1, p[1]]);
      solid(planes2(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), b, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // 横(x)方向の厚みを持つ板（pts は yz）
      const b = [];
      for (const p of pts) b.push([x0, p[0], p[1]], [x1, p[0], p[1]]);
      solid(planes2(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), b, mat, pat);
    },
    hull(side, sec, mat, pat) { // 側面形(yz)と断面形(xz)の重なり＝角を落とした塊
      const b = [];
      for (const p of side) for (const q of sec) b.push([q[0], p[0], p[1]]);
      solid(planes2(side, 2).concat(planes2(sec, 1)), b, mat, pat);
    },
    pyr(cx, cy, z0, hx, hy, h, mat, pat) { // 四角すい（屋根）
      const a = Math.hypot(h, hx), b = Math.hypot(h, hy);
      const pl = [h / a, 0, hx / a, (h * cx + hx * (z0 + h)) / a, -h / a, 0, hx / a, (-h * cx + hx * (z0 + h)) / a,
        0, h / b, hy / b, (h * cy + hy * (z0 + h)) / b, 0, -h / b, hy / b, (-h * cy + hy * (z0 + h)) / b, 0, 0, -1, -z0];
      solid(pl, [[cx - hx, cy - hy, z0], [cx + hx, cy + hy, z0 + h]], mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒。模様関数の lz は a からの距離
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      let d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
      const L = Math.hypot(d[0], d[1], d[2]) || 1;
      d = d.map(v => v / L);
      let u = Math.abs(d[2]) > 0.95 ? [d[2], 0, -d[0]] : [-d[1], d[0], 0];
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = u.map(v => v / ul);
      const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
      const M0 = curM, T0 = curT;
      curM = [u[0], w[0], d[0], u[1], w[1], d[1], u[2], w[2], d[2]]; curT = A;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = M0; curT = T0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（枝・しっぽ・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(1, r0 * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    ring(cx, cy, z0, z1, r0, r1, n, mat, pat) { // 輪の壁
      const p = circle(cx, cy, r0, n), q = circle(cx, cy, r1, n);
      for (let i = 0; i < n; i++) S.vpr(z0, z1, [p[i], q[i], q[(i + 1) % n], p[(i + 1) % n]], mat, pat);
    },
    circle,
    dot(x, y, z, c, bias) { // 立体の手前にあるときだけ1点を描く
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[2], bias === undefined ? 1.5 : bias, 0]);
    },
    ln(a, b, c, bias) {
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * 1.5 * Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2])));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        post.push([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k, c[2], bias === undefined ? 1.5 : bias, 0]);
      }
    },
    star(x, y, z, r, c) { // きらめき（常に手前に描く）
      if (r < 0) return;
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[3], 1e9, r]);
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

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t);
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
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = Math.floor(OX + K * (q[0] - q[1])), y = Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2]));
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const r = q[5];
      if (!r) {
        if (q[0] + q[1] + q[2] + q[4] >= dep[y * size + x]) put(x, y, q[3]);
        continue;
      }
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? q[3] : 0xffffffff;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = 0.726, OX = 40, OY = 60.7;

  const gold = ramp("#e8a82c"), goldHi = ramp("#ffd860"), blue = ramp("#2f94e0"), blueHi = ramp("#7fd4ff", 0.45);
  const glow = flat("#8ff4e8"), teal = flat("#2fc0b4"), red = ramp("#d02432"), pale = flat("#d8f6ff"), spk = flat("#63bdf0");
  function build(t) {
    const ph = t * TAU / N;
    S.cyl(0, 0, 0, 6, 26, 25, gold);
    S.cyl(0, 0, 6, 8, 22, 22, goldHi);
    S.cyl(0, 0, 8, 12, 17, 15, gold, (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x, y);
      return nz > 0.5 ? (r < 4 ? pale : r < 9 ? teal : goldHi) : gold;
    });
    for (let k = -2; k <= 2; k++) {
      const a = TAU / 8 + k * 0.5;
      S.ell(Math.cos(a) * 25.5, Math.sin(a) * 25.5, 3, 2, 2, 2, red);
    }
    // 回転する八面体の結晶（4回対称なので1周期で90度）
    const cz = 39 + 2.5 * Math.sin(ph), a = 16, h = 23, th = ph / 4 + 0.25;
    S.xf(Rz(th), [0, 0, 0]);
    const pl = [];
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
      const l = Math.hypot(1 / a, 1 / a, 1 / h);
      pl.push(sx / a / l, sy / a / l, sz / h / l, (1 + sz * cz / h) / l);
    }
    solid(pl, [[-a, -a, cz - h], [a, a, cz + h]], blue, (x, y, z) => (z > cz ? (x * y > 0 ? blueHi : blue) : blue));
    for (const [x, y] of [[a, 0], [0, a], [-a, 0], [0, -a]]) {
      S.ln([x, y, cz], [0, 0, cz + h], pale, 1);
      S.ln([x, y, cz], [0, 0, cz - h], spk, 1);
    }
    S.ln([a, 0, cz], [0, a, cz], glow, 1); S.ln([0, a, cz], [-a, 0, cz], glow, 1);
    S.ln([a, 0, cz], [0, -a, cz], glow, 1);
    S.xf();
    for (let k = 0; k < 2; k++) {
      const u = (t / N + k / 2) % 1, z = 13 + u * 34, r = 23 - u * 6;
      for (let i = 0; i < 100; i++) {
        const b = i / 100 * TAU;
        S.dot(Math.cos(b) * r, Math.sin(b) * r, z, glow, 2);
        S.dot(Math.cos(b) * r, Math.sin(b) * r, z - 1, teal, 2);
      }
    }
    S.star(-20, 8, 50, t % 24 < 12 ? 2 : 1, spk);
    S.star(14, -18, 34, (t + 12) % 24 < 12 ? 3 : 1, spk);
    S.star(-6, -20, 62, (t + 6) % 24 < 12 ? 1 : 0, spk);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return save_crystal_iso;
},
function(){
const tulou_fortress_iso = (() => {
  // 客家の円形土楼　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 2次元の凸多角形の辺から平面を作る。ax: 0=xy 1=xz 2=yz
  function planes2(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function solid(pl, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function circle(cx, cy, r, n) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に回してから move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const b = [];
      for (const p of pts) b.push([p[0], p[1], z0], [p[0], p[1], z1]);
      solid(planes2(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), b, mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の厚みを持つ板（pts は xz）
      const b = [];
      for (const p of pts) b.push([p[0], y0, p[1]], [p[0], y1, p[1]]);
      solid(planes2(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), b, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // 横(x)方向の厚みを持つ板（pts は yz）
      const b = [];
      for (const p of pts) b.push([x0, p[0], p[1]], [x1, p[0], p[1]]);
      solid(planes2(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), b, mat, pat);
    },
    hull(side, sec, mat, pat) { // 側面形(yz)と断面形(xz)の重なり＝角を落とした塊
      const b = [];
      for (const p of side) for (const q of sec) b.push([q[0], p[0], p[1]]);
      solid(planes2(side, 2).concat(planes2(sec, 1)), b, mat, pat);
    },
    pyr(cx, cy, z0, hx, hy, h, mat, pat) { // 四角すい（屋根）
      const a = Math.hypot(h, hx), b = Math.hypot(h, hy);
      const pl = [h / a, 0, hx / a, (h * cx + hx * (z0 + h)) / a, -h / a, 0, hx / a, (-h * cx + hx * (z0 + h)) / a,
        0, h / b, hy / b, (h * cy + hy * (z0 + h)) / b, 0, -h / b, hy / b, (-h * cy + hy * (z0 + h)) / b, 0, 0, -1, -z0];
      solid(pl, [[cx - hx, cy - hy, z0], [cx + hx, cy + hy, z0 + h]], mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒。模様関数の lz は a からの距離
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      let d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
      const L = Math.hypot(d[0], d[1], d[2]) || 1;
      d = d.map(v => v / L);
      let u = Math.abs(d[2]) > 0.95 ? [d[2], 0, -d[0]] : [-d[1], d[0], 0];
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = u.map(v => v / ul);
      const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
      const M0 = curM, T0 = curT;
      curM = [u[0], w[0], d[0], u[1], w[1], d[1], u[2], w[2], d[2]]; curT = A;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = M0; curT = T0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（枝・しっぽ・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(1, r0 * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    ring(cx, cy, z0, z1, r0, r1, n, mat, pat) { // 輪の壁
      const p = circle(cx, cy, r0, n), q = circle(cx, cy, r1, n);
      for (let i = 0; i < n; i++) S.vpr(z0, z1, [p[i], q[i], q[(i + 1) % n], p[(i + 1) % n]], mat, pat);
    },
    circle,
    dot(x, y, z, c, bias) { // 立体の手前にあるときだけ1点を描く
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[2], bias === undefined ? 1.5 : bias, 0]);
    },
    ln(a, b, c, bias) {
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * 1.5 * Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2])));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        post.push([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k, c[2], bias === undefined ? 1.5 : bias, 0]);
      }
    },
    star(x, y, z, r, c) { // きらめき（常に手前に描く）
      if (r < 0) return;
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[3], 1e9, r]);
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

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t);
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
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = Math.floor(OX + K * (q[0] - q[1])), y = Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2]));
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const r = q[5];
      if (!r) {
        if (q[0] + q[1] + q[2] + q[4] >= dep[y * size + x]) put(x, y, q[3]);
        continue;
      }
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? q[3] : 0xffffffff;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = 0.704, OX = 40, OY = 50.209;

  const clay = ramp("#c98a48"), clayD = ramp("#a86c38"), tile = ramp("#4c5070"), tileHi = ramp("#7a809e"), wood = ramp("#6a3424");
  const lit = flat("#ffcb3d"), litHi = flat("#fffbd0"), dim = flat("#4a2620"), red = ramp("#d02432"), gold = flat("#ffe878"), ground = ramp("#d8a868"), white = ramp("#ecd6b8");
  function build(t) {
    const ph = t * TAU / N;
    const wall = (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return clay;
      const a = Math.atan2(y, x), r = Math.hypot(x, y);
      const out = nx * x + ny * y > 0;
      if (z < 3) return tileHi;
      if (out && Math.abs(a - TAU / 8) < 0.2 && z < 14) {
        const u = (a - TAU / 8) / 0.2;
        if (z < 12 - u * u * 4) return Math.abs(u) < 0.12 ? dim : wood;
        return white;
      }
      const seg = a / TAU * (r > 26 ? 24 : 18), f = seg - Math.floor(seg);
      const row = z >= 8 && z < 13 ? 0 : z >= 16 && z < 21 ? 1 : -1;
      if (row >= 0 && f > 0.3 && f < 0.72) {
        const on = (Math.floor(seg) + row * 3 + 96 + Math.floor(t / 8)) % 4 !== 0;
        return on ? (f < 0.5 ? litHi : lit) : dim;
      }
      return (Math.floor(z / 4) + Math.floor(a * 9)) % 7 === 0 ? clayD : clay;
    };
    S.cyl(0, 0, 0, 2, 23, 23, ground, (x, y) => (Math.hypot(x - 2, y - 2) < 9 + Math.sin(ph * 3) ? gold : (Math.floor(x / 5) + Math.floor(y / 5)) % 2 ? ground : clay));
    S.ring(0, 0, 0, 23, 22, 30, 24, clay, wall);
    const roof = (x, y, z, nx, ny, nz) => {
      const seg = Math.floor((Math.atan2(y, x) + Math.PI) / TAU * 48) % 2;
      return seg ? tile : tileHi;
    };
    S.ring(0, 0, 23, 26, 20, 34, 24, tile, roof);
    S.ring(0, 0, 26, 28, 23, 31, 24, tile, roof);
    S.ring(0, 0, 28, 30, 26, 28, 24, tileHi);
    // 中庭の祠
    S.box(0, 0, 8, 6, 6, 6, white, (x, y, z, nx, ny) => ((ny > 0.5 && Math.abs(x) < 2.5 || nx > 0.5 && Math.abs(y) < 2.5) && z < 10 ? (t % 16 < 8 ? lit : gold) : white));
    S.pyr(0, 0, 14, 10, 10, 8, red);
    // 揺れる提灯
    const sw = 1.6 * Math.sin(ph);
    for (const a of [TAU / 8 - 0.45, TAU / 8 + 0.45]) {
      const x = Math.cos(a) * 36, y = Math.sin(a) * 36;
      S.ln([x, y, 23], [x + sw, y - sw, 17], dim, 3);
      S.ell(x + sw, y - sw, 13, 3.8, 3.8, 4.6, red);
      S.box(x + sw, y - sw, 18, 2, 2, 1, lit);
      S.box(x + sw, y - sw, 8, 2, 2, 1, lit);
      S.dot(x + sw + 3, y - sw + 3, 13, litHi, 8);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tulou_fortress_iso;
},
function(){
const mimosa_branch_iso = (() => {
  // ミモザの枝　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 2次元の凸多角形の辺から平面を作る。ax: 0=xy 1=xz 2=yz
  function planes2(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function solid(pl, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function circle(cx, cy, r, n) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に回してから move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const b = [];
      for (const p of pts) b.push([p[0], p[1], z0], [p[0], p[1], z1]);
      solid(planes2(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), b, mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の厚みを持つ板（pts は xz）
      const b = [];
      for (const p of pts) b.push([p[0], y0, p[1]], [p[0], y1, p[1]]);
      solid(planes2(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), b, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // 横(x)方向の厚みを持つ板（pts は yz）
      const b = [];
      for (const p of pts) b.push([x0, p[0], p[1]], [x1, p[0], p[1]]);
      solid(planes2(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), b, mat, pat);
    },
    hull(side, sec, mat, pat) { // 側面形(yz)と断面形(xz)の重なり＝角を落とした塊
      const b = [];
      for (const p of side) for (const q of sec) b.push([q[0], p[0], p[1]]);
      solid(planes2(side, 2).concat(planes2(sec, 1)), b, mat, pat);
    },
    pyr(cx, cy, z0, hx, hy, h, mat, pat) { // 四角すい（屋根）
      const a = Math.hypot(h, hx), b = Math.hypot(h, hy);
      const pl = [h / a, 0, hx / a, (h * cx + hx * (z0 + h)) / a, -h / a, 0, hx / a, (-h * cx + hx * (z0 + h)) / a,
        0, h / b, hy / b, (h * cy + hy * (z0 + h)) / b, 0, -h / b, hy / b, (-h * cy + hy * (z0 + h)) / b, 0, 0, -1, -z0];
      solid(pl, [[cx - hx, cy - hy, z0], [cx + hx, cy + hy, z0 + h]], mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒。模様関数の lz は a からの距離
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      let d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
      const L = Math.hypot(d[0], d[1], d[2]) || 1;
      d = d.map(v => v / L);
      let u = Math.abs(d[2]) > 0.95 ? [d[2], 0, -d[0]] : [-d[1], d[0], 0];
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = u.map(v => v / ul);
      const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
      const M0 = curM, T0 = curT;
      curM = [u[0], w[0], d[0], u[1], w[1], d[1], u[2], w[2], d[2]]; curT = A;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = M0; curT = T0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（枝・しっぽ・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(1, r0 * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    ring(cx, cy, z0, z1, r0, r1, n, mat, pat) { // 輪の壁
      const p = circle(cx, cy, r0, n), q = circle(cx, cy, r1, n);
      for (let i = 0; i < n; i++) S.vpr(z0, z1, [p[i], q[i], q[(i + 1) % n], p[(i + 1) % n]], mat, pat);
    },
    circle,
    dot(x, y, z, c, bias) { // 立体の手前にあるときだけ1点を描く
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[2], bias === undefined ? 1.5 : bias, 0]);
    },
    ln(a, b, c, bias) {
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * 1.5 * Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2])));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        post.push([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k, c[2], bias === undefined ? 1.5 : bias, 0]);
      }
    },
    star(x, y, z, r, c) { // きらめき（常に手前に描く）
      if (r < 0) return;
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[3], 1e9, r]);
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

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t);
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
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = Math.floor(OX + K * (q[0] - q[1])), y = Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2]));
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const r = q[5];
      if (!r) {
        if (q[0] + q[1] + q[2] + q[4] >= dep[y * size + x]) put(x, y, q[3]);
        continue;
      }
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? q[3] : 0xffffffff;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = 0.896, OX = 40.448, OY = 66.435;

  const bark = ramp("#8a5a34"), leaf = ramp("#6aa888"), leafHi = ramp("#a8d8b8"), stem = ramp("#4e8a5c");
  const yel = ramp("#ffc92a", 0.4), yelHi = ramp("#ffe45a", 0.35), dk = flat("#c8860f"), pol = flat("#ffe878"), pol2 = flat("#ffcb3d");
  function P(u, d, z) { return [u / 2 + d, d - u / 2, z]; }
  function frond(a, b, t) {
    S.chain([a, b], 0.9, 0.7, stem);
    const n = 7;
    for (let i = 1; i <= n; i++) {
      const k = i / n, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, z = a[2] + (b[2] - a[2]) * k;
      for (const s of [-1, 1]) {
        const l = 7.5 - k * 3;
        S.rod([x, y, z], [x + s * l * 0.35 - 2, y + s * l * 0.35 + 2, z + s * l * 0.8 - 1], 1.5, 0.7, i % 2 ? leaf : leafHi);
      }
    }
  }
  function build(t) {
    const ph = t * TAU / N, s = Math.sin(ph) * 1.6;
    S.chain([P(26, -2, 62), P(10, 0, 56), P(1, 1, 38), P(-4, 2, 20)], 2.6, 1.2, bark);
    frond(P(10, -3, 56), P(-19 + s, -2, 60), t);
    frond(P(3, -2, 44), P(-25 + s, 0, 36), t);
    frond(P(12, -4, 54), P(27 + s, -2, 30), t);
    frond(P(1, 0, 30), P(-20 + s, 2, 10), t);
    const list = [[-5, 3, 54, 4.2], [3, 2, 60, 3.6], [-11, 5, 49, 3.6], [-2, 7, 47, 4], [16, 4, 46, 4.3], [11, 7, 40, 3.8], [20, 2, 37, 3.6],
      [13, 5, 30, 4], [18, 3, 21, 3.3], [-1, 6, 28, 4.5], [-9, 6, 24, 4], [5, 5, 20, 3.6], [-4, 8, 15, 4.2], [-11, 5, 9, 3.6], [1, 7, 7, 3.8], [-17, 3, 27, 3.4], [-20, 2, 21, 3], [19, 4, 14, 2.8]];
    list.forEach((q, k) => {
      const w = Math.sin(ph + k * 1.3);
      const p = P(q[0] + s * (62 - q[2]) / 40, q[1], q[2] + w * 1.1);
      S.ln(P(q[0] * 0.5 + 3, 1, q[2] + 5), p, flat("#4e8a5c"), 1);
      S.ell(p[0], p[1], p[2], q[3], q[3], q[3], k % 3 ? yel : yelHi, (x, y, z) =>
        ((Math.floor(x * 0.8) + Math.floor(y * 0.8) + Math.floor(z * 0.8)) % 4 === 0 ? yelHi : k % 3 ? yel : yelHi));
      S.dot(p[0] + q[3] * 0.4, p[1] + q[3] * 0.8, p[2] - q[3] * 0.2, dk, q[3]);
    });
    for (let k = 0; k < 11; k++) {
      const u = (t / N + k * 0.37) % 1;
      const p = P(-24 + (k * 23) % 50 + Math.sin(u * TAU + k) * 2, 12, 44 - (k * 13) % 30 - u * 14);
      S.dot(p[0], p[1], p[2], u < 0.5 ? pol : pol2, 99);
      if (k % 3 === 0 && u > 0.2 && u < 0.8) S.star(p[0], p[1], p[2], 1, pol2);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return mimosa_branch_iso;
},
function(){
const blowgun_tube_iso = (() => {
  // 吹き矢の筒　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 2次元の凸多角形の辺から平面を作る。ax: 0=xy 1=xz 2=yz
  function planes2(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function solid(pl, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function circle(cx, cy, r, n) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に回してから move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const b = [];
      for (const p of pts) b.push([p[0], p[1], z0], [p[0], p[1], z1]);
      solid(planes2(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), b, mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の厚みを持つ板（pts は xz）
      const b = [];
      for (const p of pts) b.push([p[0], y0, p[1]], [p[0], y1, p[1]]);
      solid(planes2(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), b, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // 横(x)方向の厚みを持つ板（pts は yz）
      const b = [];
      for (const p of pts) b.push([x0, p[0], p[1]], [x1, p[0], p[1]]);
      solid(planes2(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), b, mat, pat);
    },
    hull(side, sec, mat, pat) { // 側面形(yz)と断面形(xz)の重なり＝角を落とした塊
      const b = [];
      for (const p of side) for (const q of sec) b.push([q[0], p[0], p[1]]);
      solid(planes2(side, 2).concat(planes2(sec, 1)), b, mat, pat);
    },
    pyr(cx, cy, z0, hx, hy, h, mat, pat) { // 四角すい（屋根）
      const a = Math.hypot(h, hx), b = Math.hypot(h, hy);
      const pl = [h / a, 0, hx / a, (h * cx + hx * (z0 + h)) / a, -h / a, 0, hx / a, (-h * cx + hx * (z0 + h)) / a,
        0, h / b, hy / b, (h * cy + hy * (z0 + h)) / b, 0, -h / b, hy / b, (-h * cy + hy * (z0 + h)) / b, 0, 0, -1, -z0];
      solid(pl, [[cx - hx, cy - hy, z0], [cx + hx, cy + hy, z0 + h]], mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒。模様関数の lz は a からの距離
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      let d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
      const L = Math.hypot(d[0], d[1], d[2]) || 1;
      d = d.map(v => v / L);
      let u = Math.abs(d[2]) > 0.95 ? [d[2], 0, -d[0]] : [-d[1], d[0], 0];
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = u.map(v => v / ul);
      const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
      const M0 = curM, T0 = curT;
      curM = [u[0], w[0], d[0], u[1], w[1], d[1], u[2], w[2], d[2]]; curT = A;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = M0; curT = T0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（枝・しっぽ・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(1, r0 * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    ring(cx, cy, z0, z1, r0, r1, n, mat, pat) { // 輪の壁
      const p = circle(cx, cy, r0, n), q = circle(cx, cy, r1, n);
      for (let i = 0; i < n; i++) S.vpr(z0, z1, [p[i], q[i], q[(i + 1) % n], p[(i + 1) % n]], mat, pat);
    },
    circle,
    dot(x, y, z, c, bias) { // 立体の手前にあるときだけ1点を描く
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[2], bias === undefined ? 1.5 : bias, 0]);
    },
    ln(a, b, c, bias) {
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * 1.5 * Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2])));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        post.push([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k, c[2], bias === undefined ? 1.5 : bias, 0]);
      }
    },
    star(x, y, z, r, c) { // きらめき（常に手前に描く）
      if (r < 0) return;
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[3], 1e9, r]);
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

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t);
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
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = Math.floor(OX + K * (q[0] - q[1])), y = Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2]));
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const r = q[5];
      if (!r) {
        if (q[0] + q[1] + q[2] + q[4] >= dep[y * size + x]) put(x, y, q[3]);
        continue;
      }
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? q[3] : 0xffffffff;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = 0.767, OX = 42.3, OY = 64.533;

  const bam = ramp("#8cbc3a"), bamHi = ramp("#c2e070"), gold = ramp("#e8a82c"), red = ramp("#cc2432"), teal = ramp("#2fa89c");
  const lea = ramp("#a55a30"), leaD = ramp("#733828"), black = flat("#171120"), wind = flat("#b8ecff"), wind2 = flat("#2f88d8"), cream = flat("#fff4dc"), shaft = ramp("#d9a860");
  function P(u, d, z) { return [u / 2 + d, d - u / 2, z]; }
  function build(t) {
    const ph = t * TAU / N;
    const a = P(-33, 6, 8), b = P(5, 0, 46);
    const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    S.rod(a, b, 5, 5, bam, (x, y, z, nx, ny, nz) => {
      if (Math.abs(nz) > 0.9) return Math.hypot(x, y) < 2.8 ? black : bamHi;
      const k = z / L;
      if (k < 0.07 || k > 0.93) return gold;
      if (k > 0.42 && k < 0.58) return (z | 0) % 3 === 0 ? gold : red;
      if (Math.abs(k - 0.25) < 0.012 || Math.abs(k - 0.75) < 0.012) return leaD;
      return bam;
    });
    // 揺れる飾り房
    const m = P(-14, 3, 27), sw = Math.sin(ph) * 2.5;
    const e = [m[0] + sw / 2 + 4, m[1] - sw / 2 + 4, 14];
    S.ln([m[0] + 3, m[1] + 3, m[2] - 3], e, flat("#d02432"), 8);
    S.ell(e[0], e[1], 13, 2.8, 2.8, 2.6, gold);
    S.cyl(e[0], e[1], 2, 11, 4.5, 2.2, red, (x, y) => (Math.floor(Math.atan2(y - e[1], x - e[0]) * 4) % 2 ? red : leaD));
    // 腰筒と矢
    const q = P(19, 6, 0);
    for (const [du, dd, h, m2] of [[-5, 1, 37, red], [1, -3, 41, teal], [6, 2, 34, red]]) {
      const c = P(19 + du, 6 + dd, 18), tip = P(19 + du * 1.5, 6 + dd, h);
      S.rod(c, tip, 1.1, 1.1, shaft);
      S.cyl(tip[0], tip[1], tip[2] - 7, tip[2] + 3, 3.8, 0.5, m2);
    }
    S.cyl(q[0], q[1], 0, 22, 9, 10, lea, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.hypot(x - q[0], y - q[1]) < 8 ? black : gold;
      if ((z > 4 && z < 7) || (z > 16 && z < 19)) return red;
      if (z > 19) return gold;
      if (z > 9 && z < 13 && x + y - q[0] - q[1] > 8) return gold;
      return Math.floor(Math.atan2(y - q[1], x - q[0]) * 3) % 2 ? lea : leaD;
    });
    // 吹き出される矢
    const u = ((t + 5) % 24) / 24;
    const d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L, (b[2] - a[2]) / L];
    const at = k => [b[0] + d[0] * k, b[1] + d[1] * k, b[2] + d[2] * k];
    if (u < 0.6) {
      const k = 4 + u * 20;
      S.rod(at(k), at(k + 13), 1, 1, shaft);
      S.rod(at(k + 13), at(k + 16), 1.4, 0.3, black);
      S.rod(at(k - 1), at(k + 5), 3.2, 0.6, red);
      for (let i = 0; i < 8; i++) {
        const p = at(k - 4 - i), r = at(k + 8 - i);
        if (i < 6 && k - 4 - i > 0) S.dot(p[0] + 2, p[1] - 2, p[2] + 3, wind, 9);
        if (i < 6) S.dot(r[0] + 1, r[1] + 1, r[2] - 6, wind2, 9);
      }
    } else {
      for (let i = 0; i < 3; i++) {
        const r = 3 + (u - 0.6) * 24;
        const p = at(r);
        S.ln([p[0] + (i - 1) * 3, p[1] - (i - 1) * 3, p[2] + (1 - i) * 2], [p[0] + (i - 1) * 4 + d[0] * 3, p[1] - (i - 1) * 4 + d[1] * 3, p[2] + (1 - i) * 3 + d[2] * 3], wind, 99);
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return blowgun_tube_iso;
},
function(){
const yatate_brush_iso = (() => {
  // 矢立　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 2次元の凸多角形の辺から平面を作る。ax: 0=xy 1=xz 2=yz
  function planes2(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function solid(pl, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function circle(cx, cy, r, n) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に回してから move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const b = [];
      for (const p of pts) b.push([p[0], p[1], z0], [p[0], p[1], z1]);
      solid(planes2(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), b, mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の厚みを持つ板（pts は xz）
      const b = [];
      for (const p of pts) b.push([p[0], y0, p[1]], [p[0], y1, p[1]]);
      solid(planes2(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), b, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // 横(x)方向の厚みを持つ板（pts は yz）
      const b = [];
      for (const p of pts) b.push([x0, p[0], p[1]], [x1, p[0], p[1]]);
      solid(planes2(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), b, mat, pat);
    },
    hull(side, sec, mat, pat) { // 側面形(yz)と断面形(xz)の重なり＝角を落とした塊
      const b = [];
      for (const p of side) for (const q of sec) b.push([q[0], p[0], p[1]]);
      solid(planes2(side, 2).concat(planes2(sec, 1)), b, mat, pat);
    },
    pyr(cx, cy, z0, hx, hy, h, mat, pat) { // 四角すい（屋根）
      const a = Math.hypot(h, hx), b = Math.hypot(h, hy);
      const pl = [h / a, 0, hx / a, (h * cx + hx * (z0 + h)) / a, -h / a, 0, hx / a, (-h * cx + hx * (z0 + h)) / a,
        0, h / b, hy / b, (h * cy + hy * (z0 + h)) / b, 0, -h / b, hy / b, (-h * cy + hy * (z0 + h)) / b, 0, 0, -1, -z0];
      solid(pl, [[cx - hx, cy - hy, z0], [cx + hx, cy + hy, z0 + h]], mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒。模様関数の lz は a からの距離
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      let d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
      const L = Math.hypot(d[0], d[1], d[2]) || 1;
      d = d.map(v => v / L);
      let u = Math.abs(d[2]) > 0.95 ? [d[2], 0, -d[0]] : [-d[1], d[0], 0];
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = u.map(v => v / ul);
      const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
      const M0 = curM, T0 = curT;
      curM = [u[0], w[0], d[0], u[1], w[1], d[1], u[2], w[2], d[2]]; curT = A;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = M0; curT = T0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（枝・しっぽ・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(1, r0 * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    ring(cx, cy, z0, z1, r0, r1, n, mat, pat) { // 輪の壁
      const p = circle(cx, cy, r0, n), q = circle(cx, cy, r1, n);
      for (let i = 0; i < n; i++) S.vpr(z0, z1, [p[i], q[i], q[(i + 1) % n], p[(i + 1) % n]], mat, pat);
    },
    circle,
    dot(x, y, z, c, bias) { // 立体の手前にあるときだけ1点を描く
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[2], bias === undefined ? 1.5 : bias, 0]);
    },
    ln(a, b, c, bias) {
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * 1.5 * Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2])));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        post.push([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k, c[2], bias === undefined ? 1.5 : bias, 0]);
      }
    },
    star(x, y, z, r, c) { // きらめき（常に手前に描く）
      if (r < 0) return;
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[3], 1e9, r]);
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

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t);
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
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = Math.floor(OX + K * (q[0] - q[1])), y = Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2]));
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const r = q[5];
      if (!r) {
        if (q[0] + q[1] + q[2] + q[4] >= dep[y * size + x]) put(x, y, q[3]);
        continue;
      }
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? q[3] : 0xffffffff;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = 0.734, OX = 37.064, OY = 59.819;

  const brass = ramp("#e0a82c"), brassHi = ramp("#ffd050"), brassD = ramp("#a86c18"), ink = ramp("#2a2238"), bamboo = ramp("#c9a070"), red = ramp("#cc2432");
  const inkF = flat("#171120"), gloss = flat("#858ca6"), pale = flat("#ffe878");
  function P(u, d, z) { return [u / 2 + d, d - u / 2, z]; }
  function build(t) {
    const k = t / N;
    const out = k < 0.3 ? 1 : k < 0.42 ? 1 - (k - 0.3) / 0.12 : k < 0.55 ? 0 : k < 0.7 ? (k - 0.55) / 0.15 : 1;
    const open = k < 0.3 ? 1 : k < 0.42 ? 1 - (k - 0.3) / 0.12 : k < 0.5 ? 0 : k < 0.6 ? (k - 0.5) / 0.1 : 1;
    const a = P(-14, 0, 13), b = P(14, 0, 39);
    const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L, (b[2] - a[2]) / L];
    const at = s => [a[0] + d[0] * s, a[1] + d[1] * s, a[2] + d[2] * s];
    S.rod(a, b, 5, 5, brass, (x, y, z, nx, ny, nz) => {
      if (Math.abs(nz) > 0.9) return Math.hypot(x, y) < 3 ? inkF : brassHi;
      return (z > L * 0.45 && z < L * 0.55) || z > L - 4 ? brassHi : (z > L * 0.2 && z < L * 0.35 && (z | 0) % 3 === 0 ? brassD : brass);
    });
    if (out > 0.05) {
      const e = L + 14 * out;
      S.rod(at(L - 4), at(e), 2.2, 2.2, bamboo);
      S.rod(at(e), at(e + 4), 3, 3, red);
      S.rod(at(e + 4), at(e + 8), 3, 3.2, ink);
      S.rod(at(e + 8), at(e + 13), 3.2, 0.3, ink);
    }
    // 墨壺
    const c = P(-18, 1, 0);
    S.cyl(c[0], c[1], 0, 4, 8, 11, brassD);
    S.cyl(c[0], c[1], 4, 14, 12, 12, brass, (x, y, z) => (z > 11 || (z > 5.5 && z < 7) ? brassHi : brass));
    S.cyl(c[0], c[1], 14, 18, 10, 9, brass, (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x - c[0], y - c[1]);
      if (nz > 0.5) return r < 6.5 ? inkF : brassHi;
      return brass;
    });
    S.dot(c[0] - 2, c[1] - 1, 18.4, gloss, 2); S.dot(c[0] - 3, c[1], 18.4, gloss, 2);
    // 開く蓋（左奥の蝶番で起き上がる）
    const hinge = [c[0] - 6.4, c[1] + 6.4, 19];
    const ang = open * 1.9;
    const axis = (s) => [hinge[0] + Math.cos(ang) * s * 0.707, hinge[1] - Math.cos(ang) * s * 0.707, hinge[2] + Math.sin(ang) * s];
    S.rod(axis(1), axis(17), 2, 2, brass);
    S.rod(axis(9), [axis(9)[0] + Math.sin(ang) * 2, axis(9)[1] - Math.sin(ang) * 2, axis(9)[2] - Math.cos(ang) * 3], 8.5, 7.5, brassHi);
    S.ell(axis(18)[0], axis(18)[1], axis(18)[2], 2.4, 2.4, 2.4, brassHi);
    S.ell(hinge[0], hinge[1], hinge[2], 2.2, 2.2, 2.2, brassD);
    // 墨の点
    if (k > 0.7 || k < 0.3) {
      const u = ((k + 0.3) % 1) / 0.6;
      const tip = at(L + 27);
      if (u < 0.65) {
        const z = tip[2] - 5 - u * u * 100;
        if (z > 3) {
          S.ell(tip[0], tip[1], z, 2.4, 2.4, 3, ink);
          S.rod([tip[0], tip[1], z + 1], [tip[0], tip[1], z + 5], 1.4, 0.2, ink);
        }
      }
      if (u > 0.5) {
        const r = Math.min(7, 2 + (u - 0.5) * 16);
        S.cyl(tip[0], tip[1], 0, 1.2, r, r, ink);
        S.ell(tip[0] + 8, tip[1] - 3, 1, 1.5, 1.5, 1, ink);
        S.ell(tip[0] - 3, tip[1] + 9, 1, 1.5, 1.5, 1, ink);
      }
    }
    S.star(c[0] + 6, c[1] + 10, 8, t % 24 < 8 ? 2 : -1, pale);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return yatate_brush_iso;
}
]);
