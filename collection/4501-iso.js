window.pixelBatch("4501-iso",[
function(){
const tandoori_chicken_iso = (() => {
  // タンドリーチキン　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.9263, OX = 45, OY = 52;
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

  // 寝かせた骨付き肉2本、レモンの輪切り、紫玉ねぎの輪
  function leg(x, y, z, a, s) {
    const c = cos(a), n = sin(a);
    const at = (d, side, h) => [x + d * c - (side || 0) * n, y + d * n + (side || 0) * c, z + (h || 0)];
    tube(at(-8 * s), at(-23 * s, 0, 2), 2.6 * s, 2.2 * s, "#f3e3c6");
    for (const side of [-2.6, 2.6]) ball(...at(-24 * s, side * s, 2), 2.9 * s, "#f3e3c6");
    const char = (lx, ly, lz) => {
      const k = ((lx * 0.8 + ly * 0.45 + lz * 0.25) % 8 + 8) % 8;
      return k < 1.5 ? "#8c2414" : k < 2.4 ? "#f9882c" : undefined;
    };
    chain([at(-12 * s), at(-5 * s), at(2 * s), at(5 * s)], 3.6 * s, 8.4 * s, "#dc5a1c", char, 1.6);
  }
  function ring(x, y, r) {
    cyl(x, y, 0, 3.2, r, r, "#9a3c9c", (lx, ly, lz, nx, ny, nz) => {
      const d = hypot(lx - x, ly - y) / r;
      if (nz > 0.9) return d < 0.5 ? null : d < 0.72 ? "#f6dcf4" : "#b85cb8";
      return undefined;
    });
  }
  function scene(f, t, ph) {
    leg(2, -11, 8, 0.12, 0.95);
    leg(1, 5, 9, -0.1, 1.08);
    // レモンの輪切り
    cyl(14, 17, 0, 4, 10, 10, "#f4c31c", (lx, ly, lz, nx, ny, nz) => {
      if (nz < 0.9) return undefined;
      const d = hypot(lx - 14, ly - 17);
      if (d > 8.4) return "#ffd93a";
      if (d > 7 || d < 1.4) return "#fff6c4";
      const a = atan(ly - 17, lx - 14);
      return abs(((a / (PI / 3)) % 1 + 1) % 1 - 0.5) > 0.4 ? "#fff6c4" : "#ffd93a";
    });
    ring(-7, 19, 7.5);
    ring(-14, 8, 6.5);
    // 焼き目のきらめきと湯気
    const k = floor(f / 8) % 3;
    const sp = [[4, 8, 19], [8, -10, 17], [9, 6, 17]][k];
    if (f % 8 < 6) spark(sp, f % 8 < 3 ? 3 : 2, "#ffe08a");
    for (let i = 0; i < 3; i++) {
      const q = (t * 2 + i / 3) % 1;
      const x = -12 + i * 10 + sin(q * TAU + i) * 2;
      puff([x, -5 - i * 3, 22 + q * 19], q < 0.7 ? 1.7 : 1, "#ffffff", "#cfd6ea");
    }
  }
  function atan(y, x) { return Math.atan2(y, x); }

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tandoori_chicken_iso;
},
function(){
const maned_wolf_iso = (() => {
  // タテガミオオカミ　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.8949, OX = 41, OY = 62;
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

  // 右下へ歩くタテガミオオカミ。長い黒脚、大きな耳、首の黒いたてがみ
  const FUR = "#dc6422", BLK = "#3a2430", WHT = "#f4ebe4";
  function scene(f, t, ph) {
    const bob = sin(ph * 4) * 0.7;
    function leg(x, y, phase) {
      const s = sin(ph * 2 + phase), lift = max(0, cos(ph * 2 + phase)) * 4;
      const hip = [x, y, 29 + bob], knee = [x + s * 3, y, 17 + lift * 0.5], foot = [x + s * 6, y, 2.5 + lift];
      tube(hip, knee, 3.4, 2, BLK, (lx, ly, lz) => (lz < 4.5 ? FUR : undefined));
      ball(...knee, 1.9, BLK);
      tube(knee, foot, 1.9, 1.5, BLK);
      ell(foot[0] + 1.4, y, foot[2] - 0.4, 3, 2.2, 1.8, BLK);
    }
    leg(-11, -5, PI);
    leg(10, -5, 0);
    // 尾
    const w = sin(ph * 2) * 2;
    chain([[-15, 0, 32 + bob], [-21, w * 0.5, 27], [-23, w, 20]], 3.4, 3.8, FUR, undefined, 2);
    chain([[-23, w, 19], [-23.5, w * 1.3, 14]], 3.4, 1.6, WHT, undefined, 1.6);
    ell(-5, 0, 32 + bob, 12, 7, 8, FUR);
    ell(6, 0, 33 + bob, 9, 7.6, 9.4, FUR, (lx, ly, lz) => (lz < 28 + bob && lx > 8 ? WHT : undefined));
    leg(-12, 5, 0);
    leg(10, 5.4, PI);
    // 首とたてがみ
    tube([9, 0, 35 + bob], [16, 1, 46 + bob], 6.4, 4.6, FUR);
    // 首の後ろに立つたてがみ
    for (let i = 0; i < 6; i++) {
      const x = 5 + i * 1.9, z = 40 + i * 2.5 + bob;
      tube([x - 1, 1.5, z], [x - 6, 2.5, z + 6.5], 3, 0.3, BLK);
    }
    ell(15, 3.4, 37 + bob, 3, 3, 5, WHT);
    // 頭（少しこちらを向く）
    xf(Rz(0.45), [17, 1, 47], [0, 0, bob]);
    const tw = f % 24 > 17 && f % 24 < 21 ? 0.3 : 0;
    for (const [y, tilt] of [[-4.6, -0.2 - tw], [4.6, 0.25 + tw]]) {
      const ex = 14.5, ez = 52;
      const tip = [ex - 1.5 - tilt * 2, y * 1.75, ez + 13];
      tube([ex, y, ez], tip, 4.4, 0.4, FUR, (lx, ly, lz) => (lz > 10 ? BLK : undefined));
      tube([ex + 2, y * 1.08, ez + 2], [ex + 0.4 - tilt * 2, y * 1.6, ez + 10], 2.3, 0.3, "#f6c8a8");
    }
    ell(18, 1, 49, 7, 6.4, 6.6, FUR);
    tube([21, 1, 48], [29, 1, 45.5], 4.4, 2.4, FUR);
    ell(25, 1, 45, 5, 3.4, 2.2, WHT);
    ball(29.4, 1, 46, 2, "#201420");
    const blink = f % 32 > 28;
    for (const y of [5.9, -3.9]) {
      if (blink) line([21.5, y, 51], [24, y - 0.5, 51], "#251728", true);
      else {
        dot([23, y, 52], "#251728", 2, 3, true);
        dot([23, y, 52], "#ffffff", 1, 1, true);
      }
    }
    xf();
    shadow([-2, 0, 0], 17, "#9aa2bc");
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return maned_wolf_iso;
},
function(){
const nurikabe_iso = (() => {
  // ぬりかべ　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.7233, OX = 41, OY = 60;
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

  // 厚みのある石の壁。正面(左下の面)に眠そうな顔、足踏みで土ぼこり
  const W = "#9a9cae";
  function scene(f, t, ph) {
    const c = f % 24;
    const lift = c < 10 ? sin(c / 10 * PI) * 4 : 0;
    const side = floor(f / 24) ? 1 : -1;
    // 足
    for (const [x, s] of [[-12, -1], [12, 1]]) {
      const l = s === side ? lift : 0;
      tube([x, 0, 4 + l], [x, 0, 12 + l], 4.6, 4.8, W);
      ell(x + s, 2.5, 3 + l, 6.5, 8, 3.2, W);
    }
    const z = lift;
    // 腕
    const sw = sin(ph * 2) * 2;
    for (const s of [-1, 1]) {
      const hand = [s * 27, 3, 20 + z - sw * s];
      tube([s * 19, 1, 28 + z], hand, 3.4, 2.8, W);
      ball(...hand, 3.8, W);
    }
    // 壁本体
    const open = !(f % 48 > 36 && f % 48 < 44);
    const front = (x, y, zz, nx, ny, nz) => {
      const Z = zz - z;
      if (nz > 0.9) return (x < -8 && y < 3) || (x > 9 && y > -2) ? "#6cab48" : undefined;
      const moss = hypot(x - 17, (Z - 56) * 1.6) < 7 || hypot(x + 18, (Z - 12) * 1.8) < 6;
      if (moss && (round(x) + round(Z)) % 5) return "#64a044";
      if (ny > 0.9) {
        for (const ex of [-10, 10]) {
          const u = (x - ex) / 5.5, v = (Z - 36) / 5;
          if (u * u + v * v <= 1.1) {
            const lid = open ? 37.5 : 40;
            if (abs(Z - (open ? 37.5 : 33.5)) < 0.8) return "!#251728";
            if (Z > lid) return "#8a8c9e";
            if (!open) return "#8a8c9e";
            if (abs(x - ex) < 2.2) return Z > 35 && x - ex < 0 ? "!#ffffff" : "!#251728";
            return "!#fffaf2";
          }
          if (hypot((x - ex * 1.55) / 1.8, Z - 28) < 1.9) return "!#d79aa4";
        }
        const mu = x / 4.4, mv = (Z - 24) / 3;
        if (mu * mu + mv * mv < 1) return Z < 23 ? "!#d0687a" : "!#4a2a40";
        if (dseg(x, Z, -20, 53, -15, 45) < 0.8 || dseg(x, Z, -15, 45, -17, 41) < 0.8 || dseg(x, Z, 19, 12, 14, 18) < 0.8 || dseg(x, Z, 14, 18, 16, 23) < 0.8) return "#62647a";
      }
      const h = (floor(x * 1.3 + y * 2.1) * 37 + floor(Z * 1.1) * 91) % 29;
      return h === 3 ? "#c4c6d4" : h === 11 || h === -8 ? "#7c7e92" : undefined;
    };
    box(0, 0, 33 + z, 21, 6.5, 23, W, front);
    // 土ぼこり
    if (c >= 10 && c < 20) {
      const d = (c - 10) / 10, r = 3 * (1 - d) + 0.8;
      for (const s of [-1, 1]) {
        const x = side * 12 + s * (8 + d * 10);
        puff([x, 8, 2 + d * 3], r, "#e2c9a0", "#b7936a");
        puff([x + s * 5, 6, 1 + d * 7], r * 0.6, "#f0dcb8", "#c4a478");
      }
    }
    if (f % 48 > 36) {
      const q = (f % 48 - 36) / 12;
      const at = [22 + q * 4, -6, 60 + q * 8];
      const p = proj(at);
      post.push(() => {
        for (const [i, j] of [[0, 0], [1, 0], [2, 0], [3, 0], [2, 1], [1, 2], [0, 3], [1, 3], [2, 3], [3, 3]]) put(p[0] + i, p[1] + j, ink("#6f8fe0"));
      });
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return nurikabe_iso;
},
function(){
const toji_brewer_iso = (() => {
  // 酒蔵の杜氏　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.7135, OX = 42, OY = 61;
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

  // 左奥の踏み台に立つ杜氏が、手前の大桶を櫂棒でかき混ぜる
  const SKIN = "#f4ac80", AI = "#34499e", SHIRT = "#e8edf6", WOOD = "#ab662c";
  function scene(f, t, ph) {
    const s = sin(ph * 2), c = cos(ph * 2);
    const lean = s * 1.4;
    const BX = -17, BY = -3;
    // 踏み台
    box(BX - 1, BY, 4, 9, 11, 4, WOOD, (x, y, z, nx, ny, nz) => (nz > 0.9 && abs((y % 5 + 5) % 5) < 0.8 ? "#82461f" : undefined));
    // 脚
    for (const y of [-4.5, 4.5]) {
      tube([BX, BY + y, 9], [BX, BY + y, 21], 3, 3.6, AI);
      ell(BX + 2, BY + y, 10, 4.4, 2.8, 2.2, "#f2f5fa");
    }
    // 胴と前掛け
    tube([BX, BY, 19], [BX + lean + 1, BY, 41], 8, 7.2, SHIRT);
    tube([BX, BY, 15], [BX + lean * 0.5, BY, 27.5], 9.4, 8, AI);
    tube([BX + lean * 0.5, BY, 27], [BX + lean * 0.6, BY, 29.5], 8.4, 8.3, "#e8c060");
    // 頭
    const hx = BX + lean + 3, up = 4;
    ell(hx, BY, 47 + up, 8.4, 8.4, 9, SKIN);
    ell(hx - 3.4, BY - 2, 51.5 + up, 7.6, 7.8, 6.4, "#46303c");
    cyl(hx, BY, 50 + up, 54 + up, 8.9, 8.6, "#f7f9ff");
    tube([hx - 8, BY + 3, 52 + up], [hx - 13, BY + 5, 52 + up + s * 2], 1.8, 1, "#f7f9ff");
    tube([hx - 8, BY + 3, 51 + up], [hx - 12, BY + 6, 46 + up + c * 2], 1.8, 1, "#f7f9ff");
    for (const y of [2.8, 7]) {
      const x = hx + (y > 5 ? 4.6 : 8);
      dot([x, BY + y, 47.5 + up], "#251728", 2, 3, true);
      dot([x, BY + y, 47.5 + up], "#ffffff", 1, 1, true);
    }
    dot([hx + 7, BY + 5.6, 43.5 + up], "#f08878", 2, 1, true);
    dot([hx + 8, BY + 3, 42 + up], "#8a3a30", 2, 1, true);
    // 大桶
    const TX = 9, TY = 3;
    cyl(TX, TY, 0, 25, 14, 17, WOOD, (x, y, z, nx, ny, nz) => {
      const d = hypot(x - TX, y - TY);
      if (nz > 0.9) return d > 14.4 ? "#c8843c" : "#f4ecd4";
      if ((z > 4 && z < 7.5) || (z > 17 && z < 20.5)) return "#8a6a3c";
      return floor((Math.atan2(y - TY, x - TX) + PI) * 4.4) % 2 ? "#9c5a26" : undefined;
    });
    // 泡
    for (let i = 0; i < 9; i++) {
      const q = (t * 3 + i * 0.37) % 1, a = i * 2.4, d = 3 + (i * 7) % 10;
      const r = 0.8 + q * 1.9;
      ell(TX + cos(a) * d, TY + sin(a) * d, 25, r, r, r, "#fffcf0");
    }
    // 櫂棒
    const tip = [TX + c * 7, TY + s * 6, 26];
    const hand = [BX + 17 + c * 2.5, BY + 1 + s * 2, 32 + s];
    tube([hand[0] - 3, hand[1], hand[2] + 7], tip, 1.5, 1.5, "#cf8b3e");
    ell(tip[0], tip[1], tip[2], 4.4, 3, 1.4, "#fffef6");
    // 腕
    for (const [y, dz] of [[-7.4, 4], [7.4, -2]]) {
      const elbow = [BX + lean + 7, BY + y * 1.1, 32 + dz * 0.3];
      const end = [hand[0] - 2.5 - dz * 0.3, hand[1], hand[2] + dz];
      tube([BX + lean + 1, BY + y, 36], elbow, 3.4, 2.8, SHIRT);
      ball(...elbow, 2.7, SHIRT);
      tube(elbow, end, 2.2, 1.9, SKIN);
      ball(...end, 2.7, SKIN);
    }
    // 湯気
    for (let i = 0; i < 3; i++) {
      const q = (t * 2 + i / 3) % 1;
      puff([TX - 2 + i * 6 + sin(q * TAU + i * 2) * 2, TY - i * 4, 30 + q * 26], q < 0.6 ? 2 : 1.2, "#ffffff", "#c8d4ea");
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return toji_brewer_iso;
},
function(){
const samue_iso = (() => {
  // 作務衣　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.8381, OX = 42, OY = 63;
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

  // 藍染め作務衣の上下。厚みのある布を斜め2:1で立てて見せる
  const AI = "#33489a", AI2 = "#2a3c84", HI = "#6f94d4", DK = "#1c2854";
  function scene(f, t, ph) {
    const w = sin(ph * 2), w2 = sin(ph * 2 - 1.2);
    const P = (x, y) => [x - 36, 66 - y];
    const poly = a => a.map(p => P(p[0], p[1]));
    // 下衣（左右の脚）
    for (const [s, sw] of [[-1, -w2], [1, w2]]) {
      prism(1, -3.5, 3.5, poly([[36, 38], [36 + s * 13, 38], [36 + s * 16 + sw, 64], [36 + s * 4 + sw, 65], [36, 48]]), AI2, (x, y, z) => {
        const X = x + 36, Y = 66 - z;
        if (abs(Y - 61.5) < 0.9) return HI;
        return dseg(X, Y, 36 + s * 9, 45, 36 + s * 11 + sw, 61) < 0.7 ? DK : undefined;
      });
    }
    // 袖（奥行きを持たせる）
    prism(1, -3, 3, poly([[25, 9], [16, 12], [5 - w, 28 + w], [8 - w, 33 + w2], [15 - w, 35 + w2], [25, 25]]), AI, (x, y, z) => (dseg(x + 36, 66 - z, 6 - w, 28 + w, 15 - w, 33 + w2) < 1.1 ? HI : undefined));
    prism(1, -3, 3, poly([[47, 9], [56, 12], [67 + w2, 28 - w2], [64 + w2, 33 - w], [57 + w2, 35 - w], [47, 25]]), AI, (x, y, z) => (dseg(x + 36, 66 - z, 66 + w2, 28 - w2, 57 + w2, 33 - w) < 1.1 ? HI : undefined));
    // 上衣
    const jacket = (x, y, z, nx, ny) => {
      const X = x + 36, Y = 66 - z;
      if (ny < 0.9) return undefined;
      if (inPoly(X, Y, [[29, 7], [36, 16], [43, 7]])) return inPoly(X, Y, [[32, 7], [36, 14], [40, 7]]) ? "#2a2038" : "#e8d8b8";
      const c1 = dseg(X, Y, 43, 8, 28.5, 33), c2 = dseg(X, Y, 29, 8, 37, 22);
      if (c1 < 2.3) return c1 > 1.4 ? DK : HI;
      if (c2 < 2.1) return c2 > 1.3 ? DK : HI;
      if (X > 39 && X < 47 && Y > 29 && Y < 37) return Y < 31 ? "#e8d8b8" : X < 40.2 || Y > 35.8 ? DK : AI2;
      if (Y > 40.5) return HI;
      if (round(Y) % 5 === 0 && (round(X) + (round(Y) % 10 ? 2 : 0)) % 5 === 0) return "#4a66b8";
      return undefined;
    };
    prism(1, -4.5, 4.5, poly([[23, 9], [31, 7], [41, 7], [49, 9], [50, 42], [36, 44], [22, 42]]), AI, jacket);
    // 結び紐
    const at = (x, y, d) => [x - 36, d, 66 - y];
    ell(-6, 5.5, 32, 3, 2, 2.6, "#e6c88c");
    chain([at(30, 35, 6), at(27 + w, 42, 7), at(27 + w2 * 2.5, 50, 7.5)], 1.2, 1.2, "#d8b478", undefined, 1);
    chain([at(31, 35, 6), at(33 + w2, 42, 7), at(32 + w * 2.5, 48, 7.5)], 1.2, 1.2, "#d8b478", undefined, 1);
    // 風の線
    for (let i = 0; i < 3; i++) {
      const q = (t * 2 + i / 3) % 1;
      if (q >= 0.8) continue;
      const x = -38 + q * 9, z = 26 - i * 7;
      for (let k = 0; k < 6 - i; k++) dot([x + k, 2, z - sin(k / 2 + ph * 2)], "#6fb4e8");
    }
    shadow([0, 0, -1], 17, "#9aa2bc");
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return samue_iso;
},
function(){
const spectroscope_iso = (() => {
  // 分光器　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.704, OX = 41, OY = 56;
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

  // 台に載った黒い筒。白い光が入り、手前の盤に虹色の帯が順に光る
  const BLK = "#423c58", BRASS = "#dca028";
  const BAND = ["#ff4a4a", "#ff9a2a", "#ffe23a", "#48d860", "#30c8f0", "#4a68f0", "#a050e0"];
  function scene(f, t, ph) {
    // 支柱と台
    cyl(0, -8, 0, 3, 11, 10, BRASS);
    cyl(0, -8, 3, 24, 3.2, 2.6, BRASS);
    ball(0, -8, 24, 4.2, BRASS);
    // 筒
    const z = 31, Y = -8;
    const X = (x, h) => [x, Y, z - x * 0.12 + (h || 0)];
    tube(X(-22), X(20), 7, 7, BLK);
    for (const x of [-20, -3, 13]) tube(X(x), X(x + 3.6), 8, 8, BRASS);
    tube(X(20), X(26), 5.2, 5.2, BLK);
    tube(X(26), X(29), 6.6, 6.6, BRASS);
    tube(X(29), X(29.6), 4, 4, "#1c1826");
    tube(X(-25), X(-22), 8, 8, BRASS, (x, y, lz, nx, ny, nz) => (nz < -0.9 ? "#fffef0" : undefined));
    // 白い入射光
    for (let k = 0; k <= 1; k++) line([-37 - k, Y + 2, z + 17 + k], [-26 - k, Y, z + 4 + k], "#ffffff");
    line([-36, Y + 2, z + 19], [-25, Y, z + 6], "#ffe860");
    line([-38, Y + 2, z + 15], [-27, Y, z + 2], "#ffe860");
    for (let k = 0; k < 3; k++) {
      const q = (t * 4 + k / 3) % 1;
      spark([-37 + q * 11, Y + 2 - q * 2, z + 17 - q * 13], 1, "#ffd840");
    }
    // 虹色の帯の盤
    box(0, 13, 2, 25, 9, 2, BLK);
    const on = floor(f / 4) % 12;
    for (let i = 0; i < 7; i++) {
      const lit = on === i || on > 7;
      const x = -20.4 + i * 6.8;
      box(x, 13, lit ? 5.5 : 4.6, 2.7, 6.8, lit ? 1.8 : 1, BAND[i], (lx, ly, lz, nx, ny, nz) => (nz > 0.9 && lit && lx < x - 0.6 && lx > x - 2 ? "!#ffffff" : undefined));
      // 分かれる光
      for (let k = 1; k < 4; k++) {
        if ((k + i - floor(f / 2)) % 2) continue;
        const u = k / 4;
        dot([4 + (x - 4) * u, Y + (13 - Y) * u, 24 - 16 * u], BAND[i], 1, 2, true);
      }
      if (on === i) spark([x, 7, 12], 2, BAND[i]);
    }
    if (f % 8 >= 4) spark(X(-25, 4), 3, "#ffe860");
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return spectroscope_iso;
},
function(){
const ointment_tube_iso = (() => {
  // 軟膏チューブ　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.8949, OX = 34, OY = 46;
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

  // 寝かせた金属チューブ。口からクリームが伸び、手前に蓋
  const MET = "#c4cade", GRN = "#22a46c", CREAM = "#fff6d8";
  function scene(f, t, ph) {
    const c = (f + 26) % 48;
    const out = c < 32 ? c / 32 : 1;
    const sq = c < 32 ? sin(c / 32 * PI) * 1.4 : 0;
    const Y = -8, Z = 10;
    // 巻かれた後端
    for (const [x, z, r] of [[-25, 9.5, 3.6], [-22, 6, 3]]) {
      tube([x, Y - 10, z], [x, Y + 10, z], r, r, MET, (lx, ly, lz, nx, ny, nz) => (abs(nz) > 0.9 && hypot(lx, ly) % 2 < 0.9 ? "#8890ac" : undefined));
    }
    prism(1, Y - 9.6, Y + 9.6, [[-23, 2], [-23, 9], [-15, 12 - sq * 0.3], [-15, 4]], MET);
    // 本体
    const label = (lx, ly, lz) => {
      const x = lz - 16, h = Math.atan2(ly, lx);
      if (x > -10 && x < 12) {
        // 手前の面の白い十字
        const u = x - 1, v = (h - 0.95) * 9.4;
        if ((abs(u) < 2 && abs(v) < 5.6) || (abs(u) < 5.6 && abs(v) < 2)) return "#ffffff";
        if (x > 8) return "#8ce6b0";
        return GRN;
      }
      return abs(x + 13) < 0.7 ? "#8890ac" : undefined;
    };
    tube([-16, Y, Z - 1], [16, Y, Z], 9.4 - sq * 0.9, 9.4, MET, label);
    // 肩と口
    tube([16, Y, Z], [21, Y, Z], 9.4, 4, MET);
    tube([21, Y, Z], [27, Y, Z], 3.6, 3, MET, (lx, ly, lz) => (lz % 2 < 0.8 ? "#8890ac" : undefined));
    // クリーム
    const pts = [[28, Y, Z], [32, Y, 9], [33, -3, 3.5], [30, 4, 3], [24, 7, 3], [20, 12, 3], [22, 17, 3], [28, 16, 4.5], [27, 13, 6]];
    const n = out * (pts.length - 1);
    if (n > 0.2) {
      const way = [pts[0]];
      for (let i = 1; i <= Math.ceil(n); i++) {
        const u = min(1, n - i + 1), a = pts[i - 1], b = pts[i];
        way.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]);
      }
      chain(way, 2.9, 2.9, CREAM, undefined, 1.4);
    }
    // 蓋
    cyl(-4, 14, 0, 3, 8, 8, GRN);
    cyl(-4, 14, 3, 12, 6.6, 5.8, GRN, (x, y, z, nx, ny, nz) => {
      if (nz > 0.9) return hypot(x + 4, y - 14) < 2.6 ? "#0e5a44" : "#4cc88a";
      return floor((Math.atan2(y - 14, x + 4) + PI) * 3.8) % 2 ? "#17805a" : undefined;
    });
    if (c >= 30 && c < 44) spark([29, 15, 10], c % 6 < 3 ? 3 : 2, "#58d8a0");
    if (f % 24 < 8) spark([-8, Y, 24], f % 8 < 4 ? 3 : 2, "#8cc8ff");
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ointment_tube_iso;
},
function(){
const pancreas_organ_iso = (() => {
  // 膵臓　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.7765, OX = 42, OY = 49;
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

  // 太い頭から細い尾へ伸びる臓器。中を通る緑の管と流れる光、こぼれる滴
  const PAN = "#f2a428";
  function scene(f, t, ph) {
    const beat = f % 24;
    const p = beat < 3 ? 1.06 : beat < 6 ? 1.025 : 1;
    const S = v => v * p;
    // u=頭(左下)から尾(右上)への長さ方向、w=横幅方向
    const at = (u, w, z) => [S(w), S(-u), S(z)];
    const lobes = [
      [-23, 2, 12, 12], [-25, 11, 9, 8.6], [-15, -1, 13, 11], [-7, 1, 12, 9.4], [1, 0, 12, 8.8],
      [9, 1, 13, 7.8], [16, 0, 14, 6.8], [23, 1, 15, 5.4], [28, 1, 16, 3.8], [-30, 1, 10, 7]
    ];
    const duct = [[-28, 12], [-23, 5], [-15, 2], [-7, 4], [1, 1], [9, 3], [16, 1], [23, 2], [29, 1]];
    // 上の面に透ける管（本管と枝）
    const branch = [[-15, 2, -13, -7], [-7, 4, -4, 10], [1, 1, 4, -6], [9, 3, 12, 8], [16, 1, 19, -4]];
    const skin = (x, y, z, nx, ny, nz) => {
      const u = -y / p, w = x / p;
      if (nz > 0.25) {
        for (let i = 0; i < duct.length - 1; i++) {
          const d = dseg(u, w, duct[i][0], duct[i][1], duct[i + 1][0], duct[i + 1][1]);
          if (d < 1.5) return "#8ce09c";
          if (d < 2.5) return "#3c9460";
        }
        for (const [a, b, c, e] of branch) if (dseg(u, w, a, b, c, e) < 1.1) return "#54b470";
      }
      const h = ((floor(x / 3.4) * 7 + floor(y / 3.4) * 13 + floor(z / 3.4) * 5) % 9 + 9) % 9;
      return h === 2 ? "#d27a16" : h === 5 ? "#ffd25a" : undefined;
    };
    for (const [u, w, z, r] of lobes) ell(...at(u, w, z), S(r), S(r), S(r * 0.95), PAN, skin);
    const top = (u, w) => {
      let z = 12;
      for (const [lu, lw, lz, r] of lobes) {
        const q = 1 - ((u - lu) * (u - lu) + (w - lw) * (w - lw)) / (r * r);
        if (q > 0) z = max(z, lz + r * 0.95 * sqrt(q));
      }
      return z;
    };
    for (let k = 0; k < 3; k++) {
      const q = (t * 2 + k / 3) % 1;
      const n = (1 - q) * (duct.length - 1), i = min(duct.length - 2, floor(n)), v = n - i;
      const u = duct[i][0] + (duct[i + 1][0] - duct[i][0]) * v, w = duct[i][1] + (duct[i + 1][1] - duct[i][1]) * v;
      ball(...at(u, w, top(u, w) + 0.6), 1.8, "!#f0ffd8");
    }
    // 流れ出る滴
    for (let k = 0; k < 2; k++) {
      const q = (t * 2 + k / 2) % 1;
      const pos = at(-31 - q * 4, 14 + q * 3, 11 - q * q * 14);
      ball(...pos, q < 0.3 ? 1.7 : 2.5, "#8fe89a");
      dot([pos[0], pos[1], pos[2] + 1], "#ffffff");
    }
    if (beat < 8) spark(at(28, -5, 32), beat < 4 ? 3 : 2, "#ffc840");
    shadow(at(-3, 3, -4), 17, "#9aa2bc");
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return pancreas_organ_iso;
},
function(){
const water_slide_iso = (() => {
  // ウォータースライダー　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.6286, OX = 41, OY = 58;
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

  // 奥の高台からくねって手前のプールへ下る筒状スライダー
  const YEL = "#ffca1c", BLU = "#2c78e4";
  const course = [[-22, -12, 44], [-8, -20, 40], [8, -20, 36], [17, -10, 31], [10, 1, 26], [-6, 0, 22], [-18, 3, 18], [-18, 14, 13], [-7, 18, 9], [6, 15, 7]];
  const at = q => {
    const u = q * (course.length - 1), i = min(course.length - 2, floor(u)), v = u - i;
    const p0 = course[max(0, i - 1)], p1 = course[i], p2 = course[i + 1], p3 = course[min(course.length - 1, i + 2)];
    return [0, 1, 2].map(k => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * v + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * v * v + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * v * v * v));
  };
  function scene(f, t, ph) {
    // 支柱と高台
    for (const [x, y, z] of [[-22, -12, 42], [10, -19, 33], [12, 1, 24], [-19, 8, 13]]) {
      cyl(x, y, 0, z, 2.2, 2, "#c4cee4");
    }
    box(-24, -12, 44, 6, 7, 1.6, "#d8e0f0");
    for (const y of [-18.5, -5.5]) {
      cyl(-29, y, 45, 54, 0.9, 0.9, "#e85048");
      cyl(-20, y, 45, 54, 0.9, 0.9, "#e85048");
      tube([-29, y, 54], [-20, y, 54], 1, 1, "#e85048");
    }
    // プール
    const PX = 13, PY = 13;
    cyl(PX, PY, 0, 6, 16, 16, BLU, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return undefined;
      const d = hypot(x - PX, y - PY);
      if (d > 13) return "#8cd0ff";
      return abs((d - f / 8 * 1.5 + 60) % 5) < 0.9 ? "!#b4f2ff" : "!#3cbce8";
    });
    // 滑り台
    for (let i = 0; i <= 62; i++) {
      const p = at(i / 62);
      ball(p[0], p[1], p[2], 3.8, floor(i / 7) % 2 ? BLU : YEL);
    }
    // 流れる水
    for (let k = 0; k < 48; k++) {
      const p = at(k / 47);
      const m = ((k - f) % 6 + 6) % 6;
      ell(p[0], p[1], p[2] + 3.6, 2, 2, 1.4, m < 2 ? "!#ffffff" : m < 4 ? "!#66d8f4" : "!#2cb4e4");
    }
    // 浮き輪と子ども
    const q = ((f + 14) % 48) / 36;
    if (q <= 1) {
      const p = at(q);
      const z = p[2] + 6;
      for (let k = 0; k < 10; k++) {
        const a = k / 10 * TAU;
        ball(p[0] + cos(a) * 4.6, p[1] + sin(a) * 4.6, z, 2.4, k % 5 < 1 ? "#ffffff" : "#ff5468");
      }
      ball(p[0], p[1], z + 5.5, 3.8, "#ffc49c");
      ball(p[0] - 1, p[1] - 1, z + 8, 3.5, "#7a3c24");
      dot([p[0] + 3.2, p[1] + 1, z + 5.5], "#251728", 1, 1, true);
      dot([p[0] + 1, p[1] + 3.2, z + 5.5], "#251728", 1, 1, true);
    }
    // 水しぶき
    const s = (f + 14) % 48;
    const big = s >= 34 ? (s - 34) / 14 : -1;
    for (let k = 0; k < 9; k++) {
      const a = PI + (k + 0.5) / 9 * PI;
      const q2 = big >= 0 ? big : (t * 4 + k / 9) % 1;
      const d = big >= 0 ? 6 + q2 * 14 : 3 + q2 * 6;
      const u = cos(a) * d;
      puff([9 + u * 0.7, 15 - u * 0.7, 8 - sin(a) * d * 0.9 - q2 * q2 * (big >= 0 ? 10 : 5)], big >= 0 ? 2.2 * (1 - q2) + 0.5 : 0.8, "#ffffff", "#8ee4fa");
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return water_slide_iso;
},
function(){
const massage_chair_iso = (() => {
  // マッサージチェア　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.7233, OX = 37, OY = 60;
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

  // 左下を向く黒革と白の全身マッサージチェア
  const LTH = "#3a344e", WHT = "#e4e8f4";
  function scene(f, t, ph) {
    const sq = (sin(ph * 2) + 1) * 1.1;
    // 台座
    box(0, -4, 6, 13, 13, 6, WHT);
    // 背もたれ
    xf(Rx(0.22), [0, -12, 14]);
    box(0, -15, 34, 13, 4.5, 22, WHT);
    box(0, -10, 33, 10, 2, 19, LTH, (x, y, z, nx, ny) => (ny > 0.9 && abs(x) < 0.6 ? "#201c30" : undefined));
    box(0, -9.4, 52, 7, 2.4, 3.6, "#5a5478");
    // もみ玉の波
    for (let i = 0; i < 4; i++) {
      const z = 44 - i * 7;
      const w = sin(ph * 3 - i * 1.3);
      const r = 2.2 + (w + 1) * 0.8;
      for (const x of [-4.8, 4.8]) ell(x, -8, z, r, 1.4 + (w + 1), r, w > 0.3 ? "#4ca0f4" : "#625a80");
    }
    xf();
    // 座面
    box(0, -2, 15, 11, 11, 3.6, LTH);
    // 脚部
    xf(Rx(0.3), [0, 9, 17]);
    box(0, 12, 7, 11, 5, 11, WHT);
    for (const s of [-1, 1]) {
      box(s * (5.3 - sq * 0.35), 16.5, 8, 4.4 - sq * 0.5, 2, 9, LTH, (x, y, z) => (abs(z - 8) < 0.6 ? "#201c30" : undefined));
    }
    xf();
    // 肘掛け
    for (const s of [-1, 1]) {
      box(s * 15, -1, 11, 3.6, 13, 11, WHT);
      ell(s * 15, -1, 22, 4, 13.5, 3.4, LTH);
      ell(s * 15, 12, 14, 3.4, 2, 7, WHT);
    }
    // 操作盤
    box(15, 7, 27, 3, 4, 1.4, "#3a4a80");
    cyl(15, 5, 28, 29.4, 1.2, 1.2, f % 16 < 8 ? "!#50ff90" : "!#287050");
    cyl(15, 9, 28, 29.4, 1.2, 1.2, "!#ffcc40");
    // 効きを示す波線
    for (let k = 0; k < 2; k++) {
      const q = (t * 3 + k / 2) % 1;
      if (q > 0.8) continue;
      for (const s of [-1, 1]) {
        const d = s * (20 + q * 5);
        const p = proj([d, -12 - d * 0.0, 46 - k * 3]);
        const x = p[0] + s * 3;
        post.push(() => {
          for (let j = 0; j < 7; j++) put(x + (j % 4 < 2 ? 0 : s), p[1] + j, ink("#ffa030"));
        });
      }
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return massage_chair_iso;
}
]);
