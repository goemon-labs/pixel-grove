window.pixelBatch("4671-iso",[
function(){
const thirst_gauge_iso = (() => {
  // 水分ゲージ　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const K = 0.861, OX = 40, OY = 63;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const cache = {};
  const C = h => cache[h] || (cache[h] = pack(rgb(h)));
  // 5段階（暗→明）の色の階段
  const ramp = h => { const b = rgb(h), D = [36, 20, 52], L = [255, 246, 218]; return [mix(b, D, 0.55), mix(b, D, 0.28), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack); };
  const pal = a => a.map(C);
  const flat = h => [C(h), C(h), C(h), C(h), C(h)];
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };
  const OUT = C("#251728");

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const mul = (A, B) => A.map((_, i) => { const r = i - i % 3, c = i % 3; return A[r] * B[c] + A[r + 1] * B[3 + c] + A[r + 2] * B[6 + c]; });
  const apply = (m, x, y, z) => [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];

  let prims = [], marks = [], curM = null, curT = null, curG = 0, curL = 0, gid = 0;
  const world = (x, y, z) => { if (!curM) return [x, y, z]; const q = apply(curM, x, y, z); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; };
  function add(o, c, r) {
    o.M = curM; o.T = curT; o.id = curG || ++gid; o.lift = curL; o.r = r; o.bc = world(c[0], c[1], c[2]);
    prims.push(o);
  }
  // 凸多面体：平面 [a,b,c,d]（内側は ax+by+cz<=d）の集まり
  function solid(planes, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    add({ k: 0, pl: planes.flat(), mat, pat }, [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2);
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に回して move だけ動かす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = apply(M, p[0], p[1], p[2]);
      curM = M; curT = [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]];
    },
    group(fn) { const old = curG; curG = curG || ++gid; fn(); curG = old; }, // 内側に境目の線を出さない
    lift(v, fn) { const old = curL; curL = v; fn(); curL = old; }, // ガラス越しなど、手前に重ねて見せる
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add({ k: 0, pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], mat, pat }, [cx, cy, cz], Math.hypot(hx, hy, hz));
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台（下半径r0 上半径r1）
      add({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, [cx, cy, cz], Math.max(rx, ry, rz));
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    prism(axis, a0, a1, pts, mat, pat) { // 凸多角形を axis 方向に押し出す（z:[x,y] y:[x,z] x:[y,z]）
      const ix = axis === "x" ? [1, 2, 0] : axis === "y" ? [0, 2, 1] : [0, 1, 2];
      let area = 0;
      for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      const list = area < 0 ? pts.slice().reverse() : pts, planes = [], all = [];
      for (let i = 0; i < list.length; i++) {
        const p = list[i], q = list[(i + 1) % list.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        const n = [0, 0, 0]; n[ix[0]] = (q[1] - p[1]) / l; n[ix[1]] = -(q[0] - p[0]) / l;
        planes.push([n[0], n[1], n[2], n[ix[0]] * p[0] + n[ix[1]] * p[1]]);
        for (const a of [a0, a1]) { const v = [0, 0, 0]; v[ix[0]] = p[0]; v[ix[1]] = p[1]; v[ix[2]] = a; all.push(v); }
      }
      const n = [0, 0, 0]; n[ix[2]] = 1;
      planes.push([n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]);
      solid(planes, all, mat, pat);
    },
    disc(axis, a0, a1, u, v, r, mat, pat) { // axis 方向に寝かせた円柱
      const pts = [];
      for (let i = 0; i < 16; i++) pts.push([u + r * Math.cos(i * TAU / 16), v + r * Math.sin(i * TAU / 16)]);
      S.prism(axis, a0, a1, pts, mat, pat);
    },
    frustum(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 四角すい台（下の半幅ax,ay 上の半幅bx,by）
      const h = z1 - z0, planes = [[0, 0, 1, z1], [0, 0, -1, -z0]];
      for (const [sx, sy, a, b, c] of [[1, 0, ax, bx, cx], [-1, 0, ax, bx, -cx], [0, 1, ay, by, cy], [0, -1, ay, by, -cy]]) {
        const s = (a - b) / h, l = Math.hypot(1, s);
        planes.push([sx / l, sy / l, s / l, (c + a + s * z0) / l]);
      }
      const all = [];
      for (const i of [-1, 1]) for (const j of [-1, 1]) all.push([cx + i * ax, cy + j * ay, z0], [cx + i * bx, cy + j * by, z1]);
      solid(planes, all, mat, pat);
    },
    bez(a, b, c, n) {
      const out = [];
      for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; out.push([0, 1, 2].map(k => u * u * a[k] + 2 * u * t * b[k] + t * t * c[k])); }
      return out;
    },
    tube(pts, r0, r1, mat, pat) { // 点列に沿って太さが変わる管
      S.group(() => {
        const seg = []; let tot = 0;
        for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
        const n = Math.max(1, Math.round(tot / Math.max(0.7, Math.min(r0, r1) * 0.7)));
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
          S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    dot(x, y, z, c, bias) { const q = world(x, y, z); marks.push([q, q, C(c), bias === undefined ? 1.5 : bias]); },
    line(a, b, c, bias) { marks.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), C(c), bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    spark(x, y, z, r, c) { const q = world(x, y, z); marks.push([q, null, C(c), r]); }
  };

  const STEEL = pal(["#3a4258", "#596582", "#8290ac", "#b4c0d6", "#e6eefa"]);
  const WARN = pal(["#6e1020", "#a31a2c", "#e8404a", "#ff8a72", "#ffd0c0"]);
  const GOLD = pal(["#8a4a14", "#c07a1c", "#eaa92a", "#ffd54a", "#fff3a8"]);
  const WET = pal(["#12407c", "#1d64a8", "#2e8ccc", "#4eb4e4", "#a8e8ff"]);
  const VOID = flat("#14182e");
  // 水滴形（丸＋とがった先）の輪郭
  function drop(r, tip) {
    const pts = [[0, tip]], a0 = Math.asin(r / (tip - 25));
    for (let i = 0; i <= 18; i++) {
      const a = Math.PI - a0 + i / 18 * (Math.PI + 2 * a0);
      pts.push([r * Math.cos(a), 25 + r * Math.sin(a)]);
    }
    return pts;
  }
  const inside = (x, z, r, tip) => {
    const v = z - 25, a = Math.asin(r / (tip - 25));
    if (v <= r * Math.sin(a)) return x * x + v * v <= r * r;
    return Math.abs(x) <= (tip - z) * Math.tan(a);
  };
  function build(f, p, t) {
    const amount = t < 0.7 ? 1 - t / 0.7 * 0.92 : 0.08 + (t - 0.7) / 0.3 * 0.92;
    const draining = t < 0.7, low = amount < 0.3 && draining, blink = low && f % 6 < 3;
    const rim = blink ? WARN : STEEL;
    const level = 9 + amount * 40;
    const water = low ? WARN : WET;
    // 台座
    S.cyl(0, 0, 0, 3, 17, 16, STEEL);
    S.cyl(0, 0, 3, 6, 9, 8, GOLD);
    // 厚みのある水滴形の枠
    S.prism("y", -6, 5, drop(20, 62), rim, (x, y, z, nx, ny) => {
      if (ny < 0.9) return rim;
      if (!inside(x, z, 15.8, 54)) return inside(x, z, 17, 56) ? STEEL.slice(0, 1).concat(STEEL[0], STEEL[1], STEEL[1], STEEL[2]) : rim;
      const top = level + 1.6 * Math.sin(x * 0.34 + p * 4);
      if (z > top) return VOID;
      if (z > top - 1.2) return flat("#ffffff");
      if (z > top - 3.6) return flat(low ? "#ff8a72" : "#a8e8ff");
      return flat(x > 9 || z < 15 ? (low ? "#a31a2c" : "#1d64a8") : x > 2 || z < 22 ? (low ? "#d42e36" : "#2e8ccc") : (low ? "#f4524a" : "#4eb4e4"));
    });
    for (let i = 0; i < 8; i++) {
      const u = (f / 24 + hash(i + 8)) % 1, x = -9 + hash(i) * 18, z = 13 + u * (level - 13);
      if (z < level - 4 && inside(x, z, 14, 50)) { S.dot(x, 5.4, z, "#ffffff", 2); S.dot(x + 1, 5.4, z, water === WET ? "#a8e8ff" : "#ffd0c0", 2); }
    }
    // 目盛りと光沢
    for (let i = 0; i < 4; i++) {
      const z = 17 + i * 8;
      S.line([9 - i * 0.8, 5.6, z], [14 - i * 1.8, 5.6, z], i === 0 ? "#ff8a72" : "#cdd8ee", 3);
    }
    S.path([[-11, 5.6, 22], [-12, 5.6, 28], [-9, 5.6, 34]], "#ffffff", 3);
    S.dot(-8.5, 5.6, 18, "#ffffff", 3);
    S.disc("y", 4, 7, 0, 7.5, 2.8, GOLD);
    if (blink) { S.spark(-24, 8, 48, 2, "#ff8a72"); S.spark(14, -16, 50, 2, "#ff8a72"); }
    else if (!draining) { S.spark(-20, 8, 44 + Math.sin(p * 4), 2, "#8ef0ff"); S.spark(12, -16, 52, 1, "#8ef0ff"); }
    else S.spark(12, -14, 46, 1, "#cdd8ee");
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const ax = X0 - p.T[0], ay = Y0 - p.T[1], az = -p.T[2];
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * E;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      const za = Math.min((q[2] - oz) / dz, (q[3] - oz) / dz), zb = Math.max((q[2] - oz) / dz, (q[3] - oz) / dz);
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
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

  const LL = Math.hypot(0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
  function render(f) {
    prims = []; marks = []; curM = null; curT = null; curG = 0; curL = 0; gid = 0;
    build(f, f / N * TAU, f / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.lift;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の部品の縁の線
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6, id = oid[i];
        const edge = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i] && ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]))) px[i] = OUT;
      }
    }
    // 細い線・点・きらめき
    const plot = (x, y, c, d) => {
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
      const i = y * size + x;
      if (d >= dep[i]) px[i] = c;
    };
    for (const [a, b, c, extra] of marks) {
      const ax = Math.floor(OX + K * (a[0] - a[1])), ay = Math.floor(OY + K * ((a[0] + a[1]) * 0.5 - a[2]));
      if (!b) {
        for (let k = -extra; k <= extra; k++) { plot(ax + k, ay, c, 1e9); plot(ax, ay + k, c, 1e9); }
        if (extra > 0) plot(ax, ay, C("#ffffff"), 1e9);
        continue;
      }
      const bx = Math.floor(OX + K * (b[0] - b[1])), by = Math.floor(OY + K * ((b[0] + b[1]) * 0.5 - b[2]));
      const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)) || 1;
      const da = a[0] + a[1] + a[2] + extra, db = b[0] + b[1] + b[2] + extra;
      for (let k = 0; k <= n; k++) plot(Math.round(ax + (bx - ax) * k / n), Math.round(ay + (by - ay) * k / n), c, da + (db - da) * k / n);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return thirst_gauge_iso;
},
function(){
const blue_ringed_octopus_iso = (() => {
  // ヒョウモンダコ　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const K = 0.986, OX = 40, OY = 56;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const cache = {};
  const C = h => cache[h] || (cache[h] = pack(rgb(h)));
  // 5段階（暗→明）の色の階段
  const ramp = h => { const b = rgb(h), D = [36, 20, 52], L = [255, 246, 218]; return [mix(b, D, 0.55), mix(b, D, 0.28), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack); };
  const pal = a => a.map(C);
  const flat = h => [C(h), C(h), C(h), C(h), C(h)];
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };
  const OUT = C("#251728");

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const mul = (A, B) => A.map((_, i) => { const r = i - i % 3, c = i % 3; return A[r] * B[c] + A[r + 1] * B[3 + c] + A[r + 2] * B[6 + c]; });
  const apply = (m, x, y, z) => [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];

  let prims = [], marks = [], curM = null, curT = null, curG = 0, curL = 0, gid = 0;
  const world = (x, y, z) => { if (!curM) return [x, y, z]; const q = apply(curM, x, y, z); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; };
  function add(o, c, r) {
    o.M = curM; o.T = curT; o.id = curG || ++gid; o.lift = curL; o.r = r; o.bc = world(c[0], c[1], c[2]);
    prims.push(o);
  }
  // 凸多面体：平面 [a,b,c,d]（内側は ax+by+cz<=d）の集まり
  function solid(planes, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    add({ k: 0, pl: planes.flat(), mat, pat }, [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2);
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に回して move だけ動かす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = apply(M, p[0], p[1], p[2]);
      curM = M; curT = [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]];
    },
    group(fn) { const old = curG; curG = curG || ++gid; fn(); curG = old; }, // 内側に境目の線を出さない
    lift(v, fn) { const old = curL; curL = v; fn(); curL = old; }, // ガラス越しなど、手前に重ねて見せる
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add({ k: 0, pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], mat, pat }, [cx, cy, cz], Math.hypot(hx, hy, hz));
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台（下半径r0 上半径r1）
      add({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, [cx, cy, cz], Math.max(rx, ry, rz));
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    prism(axis, a0, a1, pts, mat, pat) { // 凸多角形を axis 方向に押し出す（z:[x,y] y:[x,z] x:[y,z]）
      const ix = axis === "x" ? [1, 2, 0] : axis === "y" ? [0, 2, 1] : [0, 1, 2];
      let area = 0;
      for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      const list = area < 0 ? pts.slice().reverse() : pts, planes = [], all = [];
      for (let i = 0; i < list.length; i++) {
        const p = list[i], q = list[(i + 1) % list.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        const n = [0, 0, 0]; n[ix[0]] = (q[1] - p[1]) / l; n[ix[1]] = -(q[0] - p[0]) / l;
        planes.push([n[0], n[1], n[2], n[ix[0]] * p[0] + n[ix[1]] * p[1]]);
        for (const a of [a0, a1]) { const v = [0, 0, 0]; v[ix[0]] = p[0]; v[ix[1]] = p[1]; v[ix[2]] = a; all.push(v); }
      }
      const n = [0, 0, 0]; n[ix[2]] = 1;
      planes.push([n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]);
      solid(planes, all, mat, pat);
    },
    disc(axis, a0, a1, u, v, r, mat, pat) { // axis 方向に寝かせた円柱
      const pts = [];
      for (let i = 0; i < 16; i++) pts.push([u + r * Math.cos(i * TAU / 16), v + r * Math.sin(i * TAU / 16)]);
      S.prism(axis, a0, a1, pts, mat, pat);
    },
    frustum(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 四角すい台（下の半幅ax,ay 上の半幅bx,by）
      const h = z1 - z0, planes = [[0, 0, 1, z1], [0, 0, -1, -z0]];
      for (const [sx, sy, a, b, c] of [[1, 0, ax, bx, cx], [-1, 0, ax, bx, -cx], [0, 1, ay, by, cy], [0, -1, ay, by, -cy]]) {
        const s = (a - b) / h, l = Math.hypot(1, s);
        planes.push([sx / l, sy / l, s / l, (c + a + s * z0) / l]);
      }
      const all = [];
      for (const i of [-1, 1]) for (const j of [-1, 1]) all.push([cx + i * ax, cy + j * ay, z0], [cx + i * bx, cy + j * by, z1]);
      solid(planes, all, mat, pat);
    },
    bez(a, b, c, n) {
      const out = [];
      for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; out.push([0, 1, 2].map(k => u * u * a[k] + 2 * u * t * b[k] + t * t * c[k])); }
      return out;
    },
    tube(pts, r0, r1, mat, pat) { // 点列に沿って太さが変わる管
      S.group(() => {
        const seg = []; let tot = 0;
        for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
        const n = Math.max(1, Math.round(tot / Math.max(0.7, Math.min(r0, r1) * 0.7)));
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
          S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    dot(x, y, z, c, bias) { const q = world(x, y, z); marks.push([q, q, C(c), bias === undefined ? 1.5 : bias]); },
    line(a, b, c, bias) { marks.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), C(c), bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    spark(x, y, z, r, c) { const q = world(x, y, z); marks.push([q, null, C(c), r]); }
  };

  const OCHRE = pal(["#7a4614", "#a8681c", "#d09028", "#eeb83c", "#ffdc74"]);
  const ON = pal(["#1c6ad8", "#2aa8f0", "#3ae8ff", "#8ef6ff", "#d8fbff"]);
  const OFF = pal(["#14205a", "#1c3484", "#2458c8", "#3a78d8", "#62a2ec"]);
  const EYE = pal(["#c8b490", "#ece0c0", "#fffaea", "#ffffff", "#ffffff"]);
  const DIM = pal(["#4a2a0c", "#7a4614", "#8a5416", "#a8681c", "#c07c20"]);
  function build(f, p) {
    const bob = Math.sin(p), lit = Math.floor(f / 4) % 4;
    // 八本の腕
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + TAU / 16, w = Math.sin(p * 2 + i * 1.6);
      const b = a + 0.25 * Math.sin(p * 2 + i * 1.6 + 1.5), c = a + 0.55 * (i % 2 ? 1 : -1);
      const at = (r, ang, z) => [r * Math.cos(ang), r * Math.sin(ang), z];
      const path = S.bez(at(8, a, 8), at(24, b, 1 + 2 * (w + 1)), at(27, c, 4 + 3.5 * w), 12);
      S.tube(path, 4.6, 1.4, OCHRE);
      for (const [k, r] of [[5, 2.8], [8, 2.2]]) {
        const q = path[k], h = 4.6 - 3.2 * k / 12, on = (i + lit + (k > 6 ? 2 : 0)) % 4 === 0;
        S.group(() => {
          S.ell(q[0], q[1], q[2] + h * 0.7, r, r, h * 0.6, on ? ON : OFF, (x, y) => (Math.hypot(x - q[0], y - q[1]) < r * 0.48 ? DIM : on ? ON : OFF));
        });
      }
    }
    // 胴と頭
    S.ell(0, 0, 10, 12, 12, 8, OCHRE);
    const hx = -5, hy = -5, hz = 26 + bob;
    const spots = [[0.1, 0.1, 1], [-0.55, 0.55, 0.6], [0.6, -0.55, 0.55], [0.35, 0.75, 0.55], [0.8, 0.3, 0.5], [-0.8, 0, 0.55], [0.05, -0.8, 0.6]].map(([x, y, z]) => {
      const l = Math.hypot(x, y, z);
      return [hx + x / l * 13, hy + y / l * 13, hz + z / l * 15];
    });
    S.ell(hx, hy, hz, 13, 13, 15, OCHRE, (x, y, z) => {
      for (let i = 0; i < spots.length; i++) {
        const d = Math.hypot(x - spots[i][0], y - spots[i][1], z - spots[i][2]), on = (i + lit) % 2 === 1;
        if (d < 2) return DIM;
        if (d < 3.8) return on ? ON : OFF;
        if (d < 4.8) return DIM;
      }
      return OCHRE;
    });
    // 大きな目
    const blink = f % 48 > 44;
    for (const s of [-1, 1]) {
      const x = 6 + s * 6.4, y = 6 - s * 6.4, z = 18 + bob;
      S.ball(x, y, z, 5.4, blink ? OCHRE : EYE);
      if (blink) S.line([x + 3 - 2, y + 3 + 2, z], [x + 3 + 2, y + 3 - 2, z], "#251728", 4);
      else {
        S.ball(x + 2.6, y + 2.6, z + 0.6, 2.8, flat("#14101c"));
        S.dot(x + 3.6, y + 5, z + 3, "#ffffff", 6); S.dot(x + 4.4, y + 4.4, z + 3, "#ffffff", 6);
      }
    }
    S.path([[10, 12, 12 + bob], [11.6, 11.6, 11 + bob], [12, 10, 12 + bob]], "#251728", 6);
    // 泡
    for (let i = 0; i < 3; i++) {
      const u = (f / 48 + i / 3) % 1, s = [-28, -23, 27][i], h = 20 + u * 26;
      const x = s / 2, y = -s / 2;
      S.spark(x, y, h + 1.2, 0, "#a8e8ff"); S.spark(x - 0.8, y + 0.8, h, 0, "#ffffff");
      S.spark(x + 0.8, y - 0.8, h, 0, "#4eb4e4"); S.spark(x, y, h - 1.2, 0, "#4eb4e4");
    }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const ax = X0 - p.T[0], ay = Y0 - p.T[1], az = -p.T[2];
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * E;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      const za = Math.min((q[2] - oz) / dz, (q[3] - oz) / dz), zb = Math.max((q[2] - oz) / dz, (q[3] - oz) / dz);
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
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

  const LL = Math.hypot(0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
  function render(f) {
    prims = []; marks = []; curM = null; curT = null; curG = 0; curL = 0; gid = 0;
    build(f, f / N * TAU, f / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.lift;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の部品の縁の線
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6, id = oid[i];
        const edge = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i] && ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]))) px[i] = OUT;
      }
    }
    // 細い線・点・きらめき
    const plot = (x, y, c, d) => {
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
      const i = y * size + x;
      if (d >= dep[i]) px[i] = c;
    };
    for (const [a, b, c, extra] of marks) {
      const ax = Math.floor(OX + K * (a[0] - a[1])), ay = Math.floor(OY + K * ((a[0] + a[1]) * 0.5 - a[2]));
      if (!b) {
        for (let k = -extra; k <= extra; k++) { plot(ax + k, ay, c, 1e9); plot(ax, ay + k, c, 1e9); }
        if (extra > 0) plot(ax, ay, C("#ffffff"), 1e9);
        continue;
      }
      const bx = Math.floor(OX + K * (b[0] - b[1])), by = Math.floor(OY + K * ((b[0] + b[1]) * 0.5 - b[2]));
      const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)) || 1;
      const da = a[0] + a[1] + a[2] + extra, db = b[0] + b[1] + b[2] + extra;
      for (let k = 0; k <= n; k++) plot(Math.round(ax + (bx - ax) * k / n), Math.round(ay + (by - ay) * k / n), c, da + (db - da) * k / n);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return blue_ringed_octopus_iso;
},
function(){
const cait_sith_iso = (() => {
  // 妖精猫ケットシー　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const K = 0.907, OX = 35, OY = 66;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const cache = {};
  const C = h => cache[h] || (cache[h] = pack(rgb(h)));
  // 5段階（暗→明）の色の階段
  const ramp = h => { const b = rgb(h), D = [36, 20, 52], L = [255, 246, 218]; return [mix(b, D, 0.55), mix(b, D, 0.28), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack); };
  const pal = a => a.map(C);
  const flat = h => [C(h), C(h), C(h), C(h), C(h)];
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };
  const OUT = C("#251728");

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const mul = (A, B) => A.map((_, i) => { const r = i - i % 3, c = i % 3; return A[r] * B[c] + A[r + 1] * B[3 + c] + A[r + 2] * B[6 + c]; });
  const apply = (m, x, y, z) => [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];

  let prims = [], marks = [], curM = null, curT = null, curG = 0, curL = 0, gid = 0;
  const world = (x, y, z) => { if (!curM) return [x, y, z]; const q = apply(curM, x, y, z); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; };
  function add(o, c, r) {
    o.M = curM; o.T = curT; o.id = curG || ++gid; o.lift = curL; o.r = r; o.bc = world(c[0], c[1], c[2]);
    prims.push(o);
  }
  // 凸多面体：平面 [a,b,c,d]（内側は ax+by+cz<=d）の集まり
  function solid(planes, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    add({ k: 0, pl: planes.flat(), mat, pat }, [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2);
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に回して move だけ動かす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = apply(M, p[0], p[1], p[2]);
      curM = M; curT = [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]];
    },
    group(fn) { const old = curG; curG = curG || ++gid; fn(); curG = old; }, // 内側に境目の線を出さない
    lift(v, fn) { const old = curL; curL = v; fn(); curL = old; }, // ガラス越しなど、手前に重ねて見せる
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add({ k: 0, pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], mat, pat }, [cx, cy, cz], Math.hypot(hx, hy, hz));
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台（下半径r0 上半径r1）
      add({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, [cx, cy, cz], Math.max(rx, ry, rz));
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    prism(axis, a0, a1, pts, mat, pat) { // 凸多角形を axis 方向に押し出す（z:[x,y] y:[x,z] x:[y,z]）
      const ix = axis === "x" ? [1, 2, 0] : axis === "y" ? [0, 2, 1] : [0, 1, 2];
      let area = 0;
      for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      const list = area < 0 ? pts.slice().reverse() : pts, planes = [], all = [];
      for (let i = 0; i < list.length; i++) {
        const p = list[i], q = list[(i + 1) % list.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        const n = [0, 0, 0]; n[ix[0]] = (q[1] - p[1]) / l; n[ix[1]] = -(q[0] - p[0]) / l;
        planes.push([n[0], n[1], n[2], n[ix[0]] * p[0] + n[ix[1]] * p[1]]);
        for (const a of [a0, a1]) { const v = [0, 0, 0]; v[ix[0]] = p[0]; v[ix[1]] = p[1]; v[ix[2]] = a; all.push(v); }
      }
      const n = [0, 0, 0]; n[ix[2]] = 1;
      planes.push([n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]);
      solid(planes, all, mat, pat);
    },
    disc(axis, a0, a1, u, v, r, mat, pat) { // axis 方向に寝かせた円柱
      const pts = [];
      for (let i = 0; i < 16; i++) pts.push([u + r * Math.cos(i * TAU / 16), v + r * Math.sin(i * TAU / 16)]);
      S.prism(axis, a0, a1, pts, mat, pat);
    },
    frustum(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 四角すい台（下の半幅ax,ay 上の半幅bx,by）
      const h = z1 - z0, planes = [[0, 0, 1, z1], [0, 0, -1, -z0]];
      for (const [sx, sy, a, b, c] of [[1, 0, ax, bx, cx], [-1, 0, ax, bx, -cx], [0, 1, ay, by, cy], [0, -1, ay, by, -cy]]) {
        const s = (a - b) / h, l = Math.hypot(1, s);
        planes.push([sx / l, sy / l, s / l, (c + a + s * z0) / l]);
      }
      const all = [];
      for (const i of [-1, 1]) for (const j of [-1, 1]) all.push([cx + i * ax, cy + j * ay, z0], [cx + i * bx, cy + j * by, z1]);
      solid(planes, all, mat, pat);
    },
    bez(a, b, c, n) {
      const out = [];
      for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; out.push([0, 1, 2].map(k => u * u * a[k] + 2 * u * t * b[k] + t * t * c[k])); }
      return out;
    },
    tube(pts, r0, r1, mat, pat) { // 点列に沿って太さが変わる管
      S.group(() => {
        const seg = []; let tot = 0;
        for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
        const n = Math.max(1, Math.round(tot / Math.max(0.7, Math.min(r0, r1) * 0.7)));
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
          S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    dot(x, y, z, c, bias) { const q = world(x, y, z); marks.push([q, q, C(c), bias === undefined ? 1.5 : bias]); },
    line(a, b, c, bias) { marks.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), C(c), bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    spark(x, y, z, r, c) { const q = world(x, y, z); marks.push([q, null, C(c), r]); }
  };

  const FUR = pal(["#14101c", "#231a30", "#342846", "#4a3a62", "#7a68a0"]);
  const CAPE = pal(["#0e3a2a", "#17603a", "#238a48", "#3cb458", "#7ad874"]);
  const WHITE = pal(["#a8acc8", "#cdd2ea", "#eef0fa", "#ffffff", "#ffffff"]);
  const GOLD = pal(["#8a4a14", "#c07a1c", "#eaa92a", "#ffd54a", "#fff3a8"]);
  const PINK = flat("#d45a7c");
  function build(f, p) {
    const turn = Rz(-0.42);
    const bow = Math.pow(Math.max(0, Math.sin(p)), 0.7), w = Math.sin(p * 2);
    // くるりと回る尾
    const tx = 16, ty = -13, tz = 30, curl = [];
    for (let i = 0; i <= 14; i++) {
      const a = i / 14 * 4.6 + p, r = 7 - i * 0.3;
      curl.push([tx + Math.cos(a) * r * 0.7, ty - Math.cos(a) * r * 0.7, tz + Math.sin(a) * r]);
    }
    S.tube(S.bez([2, -5, 13], [16, -14, 8], curl[0], 10).concat(curl.slice(1)), 2.6, 1.8, FUR);
    // 足
    S.xf(turn);
    for (const s of [-1, 1]) {
      S.tube([[s * 4.5, 0, 14], [s * 5.5, 0, 3]], 3.8, 3, FUR);
      S.ell(s * 6, 2.4, 2.2, 4, 5.2, 2.4, FUR);
      S.dot(s * 4.6, 7.4, 2.6, "#7a68a0", 3); S.dot(s * 7.4, 7.4, 2.6, "#7a68a0", 3);
    }
    // 上半身はお辞儀で前へ倒れる
    S.xf(mul(turn, Rx(-bow * 0.42)), [0, 0, 14]);
    S.prism("y", -8.5, -6, [[-8, 31], [8, 31], [15 + w, 9], [-15 - w, 9]], CAPE, (x, y, z) => (z < 11.5 ? GOLD : ((x + 40) % 8) < 1.4 ? CAPE.slice(0, 1).concat(CAPE.slice(0, 4)) : CAPE));
    S.tube([[0, 0, 15], [0, 0, 27]], 8, 7, FUR, (x, y, z) => (y > 2 && Math.abs(x) < (z - 15) * 0.42 && z > 17 ? WHITE : FUR));
    S.tube([[-6, 0, 28], [-12, 3, 22], [-4.5, 7.4, 20]], 2.8, 2.4, FUR);
    S.ball(-4, 7.6, 20, 2.8, FUR);
    S.tube([[6, 0, 28], [13 + 2 * bow, 1, 24], [12 + 5 * bow, 4, 18 + 5 * bow]], 2.8, 2.4, FUR);
    S.ball(12 + 5.4 * bow, 4.4, 17 + 5.6 * bow, 2.8, FUR);
    // 襟
    S.cyl(0, 0, 28, 31, 8.6, 7, CAPE);
    S.ball(0, 8.6, 29, 2.2, GOLD);
    // 頭
    const hz = 41;
    for (const s of [-1, 1]) {
      S.frustum(s * 8, -1, hz + 6, hz + 18, 4.6, 3, 0.4, 0.4, FUR);
      S.prism("y", 1.6, 2.8, [[s * 5.4, hz + 8], [s * 10.6, hz + 8], [s * 8.2, hz + 14]], PINK);
    }
    S.ell(0, 0, hz, 13, 11.5, 11, FUR);
    for (const s of [-1, 1]) S.ell(s * 9, 3, hz - 4.6, 5.4, 4.4, 3.4, FUR);
    if (bow > 0.55) {
      for (const s of [-1, 1]) S.path([[s * 8, 9.6, hz - 1], [s * 5.4, 11, hz + 1], [s * 3, 11.6, hz - 1]], "#ffd54a", 5);
    } else {
      for (const s of [-1, 1]) {
        S.ell(s * 5.4, 9.4, hz + 0.4, 3.4, 2.4, 3.8, pal(["#8aa818", "#b8d820", "#d8f030", "#e4f83c", "#fbff9a"]));
        S.ell(s * 5.4, 11.8, hz + 0.2, 1, 0.9, 3, flat("#14101c"));
        S.dot(s * 5.4 - 1.8, 12.4, hz + 2.4, "#ffffff", 5); S.dot(s * 5.4 - 1, 12.4, hz + 2.4, "#ffffff", 5);
      }
    }
    S.ell(0, 10, hz - 4.6, 4.6, 2.8, 2.8, pal(["#342846", "#4a3a62", "#63527e", "#7a68a0", "#9a88c0"]));
    S.ell(0, 12.8, hz - 3.2, 1.5, 0.9, 1.1, flat("#f48098"));
    S.path([[-2, 12.8, hz - 6], [0, 13, hz - 5], [2, 12.8, hz - 6]], "#14101c", 5);
    for (const s of [-1, 1]) {
      S.line([s * 8, 10, hz - 4], [s * 18, 6, hz - 3], "#cdd2ea", 8);
      S.line([s * 8, 10, hz - 6], [s * 17, 6, hz - 7], "#cdd2ea", 8);
    }
    // 小さな王冠
    S.cyl(0, -1, hz + 10, hz + 13, 5.4, 5.8, GOLD);
    for (let k = 0; k < 5; k++) {
      const a = k * TAU / 5 + 1.57, x = 4.8 * Math.cos(a), y = -1 + 4.8 * Math.sin(a);
      S.cyl(x, y, hz + 13, hz + 17, 1.6, 0.3, GOLD);
      S.ball(x, y, hz + 17, 0.9, GOLD);
    }
    S.ball(0, 4.8, hz + 11.6, 1.3, flat("#d42e36"));
    S.xf();
    if (f % 24 < 10) S.spark(-20, 10, 52, 2, "#fff3a8"); else S.spark(12, -18, 52, 2, "#fff3a8");
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const ax = X0 - p.T[0], ay = Y0 - p.T[1], az = -p.T[2];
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * E;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      const za = Math.min((q[2] - oz) / dz, (q[3] - oz) / dz), zb = Math.max((q[2] - oz) / dz, (q[3] - oz) / dz);
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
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

  const LL = Math.hypot(0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
  function render(f) {
    prims = []; marks = []; curM = null; curT = null; curG = 0; curL = 0; gid = 0;
    build(f, f / N * TAU, f / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.lift;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の部品の縁の線
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6, id = oid[i];
        const edge = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i] && ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]))) px[i] = OUT;
      }
    }
    // 細い線・点・きらめき
    const plot = (x, y, c, d) => {
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
      const i = y * size + x;
      if (d >= dep[i]) px[i] = c;
    };
    for (const [a, b, c, extra] of marks) {
      const ax = Math.floor(OX + K * (a[0] - a[1])), ay = Math.floor(OY + K * ((a[0] + a[1]) * 0.5 - a[2]));
      if (!b) {
        for (let k = -extra; k <= extra; k++) { plot(ax + k, ay, c, 1e9); plot(ax, ay + k, c, 1e9); }
        if (extra > 0) plot(ax, ay, C("#ffffff"), 1e9);
        continue;
      }
      const bx = Math.floor(OX + K * (b[0] - b[1])), by = Math.floor(OY + K * ((b[0] + b[1]) * 0.5 - b[2]));
      const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)) || 1;
      const da = a[0] + a[1] + a[2] + extra, db = b[0] + b[1] + b[2] + extra;
      for (let k = 0; k <= n; k++) plot(Math.round(ax + (bx - ax) * k / n), Math.round(ay + (by - ay) * k / n), c, da + (db - da) * k / n);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return cait_sith_iso;
},
function(){
const casquette_cap_iso = (() => {
  // キャスケット帽　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const K = 0.764, OX = 40, OY = 52;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const cache = {};
  const C = h => cache[h] || (cache[h] = pack(rgb(h)));
  // 5段階（暗→明）の色の階段
  const ramp = h => { const b = rgb(h), D = [36, 20, 52], L = [255, 246, 218]; return [mix(b, D, 0.55), mix(b, D, 0.28), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack); };
  const pal = a => a.map(C);
  const flat = h => [C(h), C(h), C(h), C(h), C(h)];
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };
  const OUT = C("#251728");

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const mul = (A, B) => A.map((_, i) => { const r = i - i % 3, c = i % 3; return A[r] * B[c] + A[r + 1] * B[3 + c] + A[r + 2] * B[6 + c]; });
  const apply = (m, x, y, z) => [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];

  let prims = [], marks = [], curM = null, curT = null, curG = 0, curL = 0, gid = 0;
  const world = (x, y, z) => { if (!curM) return [x, y, z]; const q = apply(curM, x, y, z); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; };
  function add(o, c, r) {
    o.M = curM; o.T = curT; o.id = curG || ++gid; o.lift = curL; o.r = r; o.bc = world(c[0], c[1], c[2]);
    prims.push(o);
  }
  // 凸多面体：平面 [a,b,c,d]（内側は ax+by+cz<=d）の集まり
  function solid(planes, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    add({ k: 0, pl: planes.flat(), mat, pat }, [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2);
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に回して move だけ動かす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = apply(M, p[0], p[1], p[2]);
      curM = M; curT = [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]];
    },
    group(fn) { const old = curG; curG = curG || ++gid; fn(); curG = old; }, // 内側に境目の線を出さない
    lift(v, fn) { const old = curL; curL = v; fn(); curL = old; }, // ガラス越しなど、手前に重ねて見せる
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add({ k: 0, pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], mat, pat }, [cx, cy, cz], Math.hypot(hx, hy, hz));
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台（下半径r0 上半径r1）
      add({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, [cx, cy, cz], Math.max(rx, ry, rz));
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    prism(axis, a0, a1, pts, mat, pat) { // 凸多角形を axis 方向に押し出す（z:[x,y] y:[x,z] x:[y,z]）
      const ix = axis === "x" ? [1, 2, 0] : axis === "y" ? [0, 2, 1] : [0, 1, 2];
      let area = 0;
      for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      const list = area < 0 ? pts.slice().reverse() : pts, planes = [], all = [];
      for (let i = 0; i < list.length; i++) {
        const p = list[i], q = list[(i + 1) % list.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        const n = [0, 0, 0]; n[ix[0]] = (q[1] - p[1]) / l; n[ix[1]] = -(q[0] - p[0]) / l;
        planes.push([n[0], n[1], n[2], n[ix[0]] * p[0] + n[ix[1]] * p[1]]);
        for (const a of [a0, a1]) { const v = [0, 0, 0]; v[ix[0]] = p[0]; v[ix[1]] = p[1]; v[ix[2]] = a; all.push(v); }
      }
      const n = [0, 0, 0]; n[ix[2]] = 1;
      planes.push([n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]);
      solid(planes, all, mat, pat);
    },
    disc(axis, a0, a1, u, v, r, mat, pat) { // axis 方向に寝かせた円柱
      const pts = [];
      for (let i = 0; i < 16; i++) pts.push([u + r * Math.cos(i * TAU / 16), v + r * Math.sin(i * TAU / 16)]);
      S.prism(axis, a0, a1, pts, mat, pat);
    },
    frustum(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 四角すい台（下の半幅ax,ay 上の半幅bx,by）
      const h = z1 - z0, planes = [[0, 0, 1, z1], [0, 0, -1, -z0]];
      for (const [sx, sy, a, b, c] of [[1, 0, ax, bx, cx], [-1, 0, ax, bx, -cx], [0, 1, ay, by, cy], [0, -1, ay, by, -cy]]) {
        const s = (a - b) / h, l = Math.hypot(1, s);
        planes.push([sx / l, sy / l, s / l, (c + a + s * z0) / l]);
      }
      const all = [];
      for (const i of [-1, 1]) for (const j of [-1, 1]) all.push([cx + i * ax, cy + j * ay, z0], [cx + i * bx, cy + j * by, z1]);
      solid(planes, all, mat, pat);
    },
    bez(a, b, c, n) {
      const out = [];
      for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; out.push([0, 1, 2].map(k => u * u * a[k] + 2 * u * t * b[k] + t * t * c[k])); }
      return out;
    },
    tube(pts, r0, r1, mat, pat) { // 点列に沿って太さが変わる管
      S.group(() => {
        const seg = []; let tot = 0;
        for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
        const n = Math.max(1, Math.round(tot / Math.max(0.7, Math.min(r0, r1) * 0.7)));
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
          S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    dot(x, y, z, c, bias) { const q = world(x, y, z); marks.push([q, q, C(c), bias === undefined ? 1.5 : bias]); },
    line(a, b, c, bias) { marks.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), C(c), bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    spark(x, y, z, r, c) { const q = world(x, y, z); marks.push([q, null, C(c), r]); }
  };

  const TWEED = pal(["#6a4e3a", "#8e7052", "#b09474", "#d0b898", "#ecdcc0"]);
  const CHECK = pal(["#2c1c1c", "#3e2a26", "#543a30", "#6e503e", "#8e7052"]);
  const GOLD = pal(["#8a4a14", "#c07a1c", "#eaa92a", "#ffd54a", "#fff3a8"]);
  const SHADE = flat("#aab2cc");
  // 千鳥格子
  const TOOTH = ["##..#...", "###.....", "####....", ".###...#", "#...####", "...#.###", "..##..##", ".##....#"];
  const hound = (u, v) => TOOTH[((Math.floor(v) % 8) + 8) % 8][((Math.floor(u) % 8) + 8) % 8] === "#" ? CHECK : TWEED;
  function build(f, p) {
    const u = (f % 24) / 24;
    const air = u < 0.6 ? Math.sin(u / 0.6 * Math.PI) : 0;
    const sq = u < 0.6 ? 0 : Math.sin((u - 0.6) / 0.4 * Math.PI);
    const z = 5 + 12 * air - 1.5 * sq, R = 20 + sq * 1.8 - air, H = 13 - sq * 2.6 + air;
    // 影
    const sh = 18 - air * 6 + sq * 2;
    S.cyl(0, 2, 0, 1, sh, sh, SHADE);
    // つば
    S.group(() => {
      S.ell(0, 14, z, 13, 14, 1.8, CHECK, (x, y, lz, nx, ny, nz) => (Math.hypot(x / 13, (y - 14) / 14) > 0.86 ? pal(["#3e2a26", "#6e503e", "#8e7052", "#b09474", "#d0b898"]) : hound(x, y)));
    });
    // かぶり口の帯
    S.cyl(0, 0, z - 1, z + 3.4, 15, 16, CHECK);
    // 八枚はぎのふくらみ
    const cz = z + 7;
    S.ell(0, -1, cz, R, R, H, TWEED, (x, y, lz) => {
      if (lz < z + 2.4) return CHECK;
      const a = Math.atan2(y + 1, x), seg = (a / (TAU / 8) + 8.5) % 1, r = Math.hypot(x, y + 1);
      if ((seg < 0.09 || seg > 0.91) && Math.min(seg, 1 - seg) * r < 0.9) return CHECK;
      if (Math.min(seg, 1 - seg) * r < 2) return TWEED.slice(2).concat(TWEED[4], TWEED[4]);
      return hound((x - y) * 0.9, (lz - cz) * 1.3 + (x + y) * 0.45);
    });
    for (const x of [-11, 11]) S.ball(x, 11.6, z + 2, 2, GOLD);
    // 天ボタン
    S.ell(0, -1, cz + H + 0.4 + air, 4, 4, 2.4, CHECK.slice(1).concat(TWEED[2]));
    S.dot(-1, 1, cz + H + 3 + air, "#d0b898", 4);
    if (sq > 0.5) for (const s of [-1, 1]) {
      S.line([s * 17, -s * 17, 2], [s * 21, -s * 21, 5], "#8f93b4", 3);
      S.line([s * 18, -s * 18, 0], [s * 22, -s * 22, 0], "#8f93b4", 3);
    }
    if (air > 0.7) S.spark(12, -20, z + 24, 2, "#ffd54a");
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const ax = X0 - p.T[0], ay = Y0 - p.T[1], az = -p.T[2];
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * E;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      const za = Math.min((q[2] - oz) / dz, (q[3] - oz) / dz), zb = Math.max((q[2] - oz) / dz, (q[3] - oz) / dz);
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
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

  const LL = Math.hypot(0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
  function render(f) {
    prims = []; marks = []; curM = null; curT = null; curG = 0; curL = 0; gid = 0;
    build(f, f / N * TAU, f / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.lift;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の部品の縁の線
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6, id = oid[i];
        const edge = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i] && ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]))) px[i] = OUT;
      }
    }
    // 細い線・点・きらめき
    const plot = (x, y, c, d) => {
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
      const i = y * size + x;
      if (d >= dep[i]) px[i] = c;
    };
    for (const [a, b, c, extra] of marks) {
      const ax = Math.floor(OX + K * (a[0] - a[1])), ay = Math.floor(OY + K * ((a[0] + a[1]) * 0.5 - a[2]));
      if (!b) {
        for (let k = -extra; k <= extra; k++) { plot(ax + k, ay, c, 1e9); plot(ax, ay + k, c, 1e9); }
        if (extra > 0) plot(ax, ay, C("#ffffff"), 1e9);
        continue;
      }
      const bx = Math.floor(OX + K * (b[0] - b[1])), by = Math.floor(OY + K * ((b[0] + b[1]) * 0.5 - b[2]));
      const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)) || 1;
      const da = a[0] + a[1] + a[2] + extra, db = b[0] + b[1] + b[2] + extra;
      for (let k = 0; k <= n; k++) plot(Math.round(ax + (bx - ax) * k / n), Math.round(ay + (by - ay) * k / n), c, da + (db - da) * k / n);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return casquette_cap_iso;
},
function(){
const lurou_fan_iso = (() => {
  // ルーローハン　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const K = 0.944, OX = 40, OY = 63;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const cache = {};
  const C = h => cache[h] || (cache[h] = pack(rgb(h)));
  // 5段階（暗→明）の色の階段
  const ramp = h => { const b = rgb(h), D = [36, 20, 52], L = [255, 246, 218]; return [mix(b, D, 0.55), mix(b, D, 0.28), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack); };
  const pal = a => a.map(C);
  const flat = h => [C(h), C(h), C(h), C(h), C(h)];
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };
  const OUT = C("#251728");

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const mul = (A, B) => A.map((_, i) => { const r = i - i % 3, c = i % 3; return A[r] * B[c] + A[r + 1] * B[3 + c] + A[r + 2] * B[6 + c]; });
  const apply = (m, x, y, z) => [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];

  let prims = [], marks = [], curM = null, curT = null, curG = 0, curL = 0, gid = 0;
  const world = (x, y, z) => { if (!curM) return [x, y, z]; const q = apply(curM, x, y, z); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; };
  function add(o, c, r) {
    o.M = curM; o.T = curT; o.id = curG || ++gid; o.lift = curL; o.r = r; o.bc = world(c[0], c[1], c[2]);
    prims.push(o);
  }
  // 凸多面体：平面 [a,b,c,d]（内側は ax+by+cz<=d）の集まり
  function solid(planes, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    add({ k: 0, pl: planes.flat(), mat, pat }, [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2);
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に回して move だけ動かす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = apply(M, p[0], p[1], p[2]);
      curM = M; curT = [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]];
    },
    group(fn) { const old = curG; curG = curG || ++gid; fn(); curG = old; }, // 内側に境目の線を出さない
    lift(v, fn) { const old = curL; curL = v; fn(); curL = old; }, // ガラス越しなど、手前に重ねて見せる
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add({ k: 0, pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], mat, pat }, [cx, cy, cz], Math.hypot(hx, hy, hz));
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台（下半径r0 上半径r1）
      add({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, [cx, cy, cz], Math.max(rx, ry, rz));
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    prism(axis, a0, a1, pts, mat, pat) { // 凸多角形を axis 方向に押し出す（z:[x,y] y:[x,z] x:[y,z]）
      const ix = axis === "x" ? [1, 2, 0] : axis === "y" ? [0, 2, 1] : [0, 1, 2];
      let area = 0;
      for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      const list = area < 0 ? pts.slice().reverse() : pts, planes = [], all = [];
      for (let i = 0; i < list.length; i++) {
        const p = list[i], q = list[(i + 1) % list.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        const n = [0, 0, 0]; n[ix[0]] = (q[1] - p[1]) / l; n[ix[1]] = -(q[0] - p[0]) / l;
        planes.push([n[0], n[1], n[2], n[ix[0]] * p[0] + n[ix[1]] * p[1]]);
        for (const a of [a0, a1]) { const v = [0, 0, 0]; v[ix[0]] = p[0]; v[ix[1]] = p[1]; v[ix[2]] = a; all.push(v); }
      }
      const n = [0, 0, 0]; n[ix[2]] = 1;
      planes.push([n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]);
      solid(planes, all, mat, pat);
    },
    disc(axis, a0, a1, u, v, r, mat, pat) { // axis 方向に寝かせた円柱
      const pts = [];
      for (let i = 0; i < 16; i++) pts.push([u + r * Math.cos(i * TAU / 16), v + r * Math.sin(i * TAU / 16)]);
      S.prism(axis, a0, a1, pts, mat, pat);
    },
    frustum(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 四角すい台（下の半幅ax,ay 上の半幅bx,by）
      const h = z1 - z0, planes = [[0, 0, 1, z1], [0, 0, -1, -z0]];
      for (const [sx, sy, a, b, c] of [[1, 0, ax, bx, cx], [-1, 0, ax, bx, -cx], [0, 1, ay, by, cy], [0, -1, ay, by, -cy]]) {
        const s = (a - b) / h, l = Math.hypot(1, s);
        planes.push([sx / l, sy / l, s / l, (c + a + s * z0) / l]);
      }
      const all = [];
      for (const i of [-1, 1]) for (const j of [-1, 1]) all.push([cx + i * ax, cy + j * ay, z0], [cx + i * bx, cy + j * by, z1]);
      solid(planes, all, mat, pat);
    },
    bez(a, b, c, n) {
      const out = [];
      for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; out.push([0, 1, 2].map(k => u * u * a[k] + 2 * u * t * b[k] + t * t * c[k])); }
      return out;
    },
    tube(pts, r0, r1, mat, pat) { // 点列に沿って太さが変わる管
      S.group(() => {
        const seg = []; let tot = 0;
        for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
        const n = Math.max(1, Math.round(tot / Math.max(0.7, Math.min(r0, r1) * 0.7)));
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
          S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    dot(x, y, z, c, bias) { const q = world(x, y, z); marks.push([q, q, C(c), bias === undefined ? 1.5 : bias]); },
    line(a, b, c, bias) { marks.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), C(c), bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    spark(x, y, z, r, c) { const q = world(x, y, z); marks.push([q, null, C(c), r]); }
  };

  const BOWL = pal(["#1c2a66", "#2b479c", "#3f70cc", "#62a2ec", "#a8d6ff"]);
  const WHITE = pal(["#8f93b4", "#b8bdd6", "#dadfee", "#f2f4fb", "#ffffff"]);
  const RICE = pal(["#c4b8b8", "#dcd4cc", "#f2ece2", "#fffaf0", "#ffffff"]);
  const PORK = pal(["#3a1408", "#62240a", "#8e3c0e", "#bc5e16", "#ee9a36"]);
  const GREEN = pal(["#143d2c", "#1f6238", "#348c42", "#5cb84c", "#a0e06a"]);
  const STEM = pal(["#6a9450", "#8cb870", "#c4e4a0", "#e8f8cc", "#f8ffe8"]);
  const EGGSKIN = pal(["#8a4414", "#a85a1c", "#d8904a", "#f4c884", "#fce4b8"]);
  const EGGWHITE = pal(["#c8b090", "#efe0c4", "#fffaea", "#ffffff", "#ffffff"]);
  const YOLK = pal(["#b84a08", "#e47410", "#ff9c20", "#ffc840", "#ffe878"]);
  function build(f, p, t) {
    // 高台と碗
    S.cyl(0, 0, 0, 5, 12, 12, BOWL);
    S.cyl(0, 0, 4, 20, 14, 25, BOWL, (x, y, z) => {
      const r = Math.hypot(x, y);
      if (z > 19.9) return r > 22.4 ? WHITE : RICE;
      if (z > 18) return WHITE;
      const a = Math.atan2(y, x) * 8;
      if (z > 12 && z < 16 && Math.abs(Math.sin(a)) < 0.6) return Math.abs(z - 14) < 0.8 && Math.abs(Math.sin(a)) < 0.3 ? BOWL : WHITE;
      return BOWL;
    });
    // 白飯
    S.ell(0, 0, 19, 21, 21, 8, RICE);
    for (let i = 0; i < 40; i++) {
      const a = hash(i) * TAU, r = 8 + hash(i + 40) * 12, x = r * Math.cos(a), y = r * Math.sin(a);
      const z = 19 + 8 * Math.sqrt(Math.max(0, 1 - r * r / 441));
      S.dot(x, y, z + 0.6, "#c4b8b8", 1.5);
      S.dot(x + 0.8, y - 0.8, z + 0.6, "#ffffff", 1.5);
    }
    // 青菜
    for (const [x, y, rx, ry] of [[-13, -4, 6, 4], [-10, -12, 4, 6], [-15, 4, 5, 3.4]]) S.ell(x, y, 27, rx, ry, 3, GREEN);
    S.tube([[-12, -3, 28], [-6, 0, 28]], 2.2, 1.6, STEM);
    S.tube([[-9, -11, 28], [-5, -5, 28]], 2, 1.5, STEM);
    S.path([[-17, -5, 31], [-12, -3, 31]], "#d8f8b0", 3);
    // 刻み豚肉の煮込み
    const meat = [[-2, -3, 29], [4, -10, 28], [-7, 6, 27], [3, 3, 30], [-1, 11, 27], [9, 8, 26], [10, -1, 27], [-4, -13, 26], [4, 14, 25], [-9, 13, 25]];
    meat.forEach(([x, y, z], i) => {
      S.xf(Rz(hash(i + 5) * 1.6), [x, y, z]);
      S.box(x, y, z, 3.6, 3.2, 2.4, PORK.slice(1).concat(PORK[4]));
      S.xf();
      S.dot(x - 1, y + 1, z + 3, "#ffd27a", 3); S.dot(x, y, z + 3, "#ffd27a", 3);
      if (i % 2) S.line([x + 1, y + 3, z + 2.6], [x + 3, y + 1, z + 2.6], "#f4d8a0", 3);
      const k = (x - y) + 22 - t * 56;
      if (Math.abs(k) < 6) { S.dot(x + 1, y - 1, z + 3.4, "#ffffff", 6); S.dot(x + 2, y - 2, z + 3.4, "#fff0b0", 6); }
    });
    // たれ
    for (const [x, y] of [[-15, 13], [1, 20], [18, 7], [14, 15]]) S.ell(x, y, 22.4, 3, 3, 1.4, PORK);
    // 半分の煮卵（切り口を手前へ傾ける）
    const ex = 13, ey = -9, ez = 30;
    const oval = [];
    for (let i = 0; i < 16; i++) oval.push([ex + 7 * Math.cos(i * TAU / 16), ey + 9.5 * Math.sin(i * TAU / 16)]);
    S.xf(mul(Rz(-0.5), Rx(-0.42)), [ex, ey, ez]);
    S.ell(ex, ey, ez - 2, 7, 9.5, 3, EGGSKIN);
    S.prism("z", ez - 2, ez + 1.4, oval, EGGSKIN, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return EGGSKIN;
      const u = (x - ex) / 7, v = (y - ey) / 9.5;
      if (u * u + v * v > 0.78) return EGGSKIN.slice(2).concat(EGGSKIN[4], EGGSKIN[4]);
      const r = Math.hypot(x - ex, y - ey + 1.6);
      return r < 2.4 ? flat("#e47410") : r < 4.4 ? flat("#ffb428") : flat("#fffaea");
    });
    S.dot(ex - 2, ey - 2, ez + 1.6, "#ffffff", 4); S.dot(ex - 1, ey - 3, ez + 1.6, "#ffffff", 4);
    S.xf();
    if (f % 24 < 9) S.spark(ex + 2, ey - 2, ez + 10, 2, "#fff3a8");
    // 湯気
    for (let i = 0; i < 2; i++) for (let k = 0; k < 9; k++) {
      if ((k + i) % 4 === 3) continue;
      const v = (k + (f % 8) / 2) / 11, s = -8 + i * 12 + Math.sin(v * 8 + i * 2) * 2.4;
      const x = s / 2 - 8, y = -s / 2 - 8, z = 32 + v * 17;
      S.dot(x, y, z, "#b8bdd6", 30);
      S.dot(x + 0.7, y - 0.7, z, "#dadfee", 30);
    }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const ax = X0 - p.T[0], ay = Y0 - p.T[1], az = -p.T[2];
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * E;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      const za = Math.min((q[2] - oz) / dz, (q[3] - oz) / dz), zb = Math.max((q[2] - oz) / dz, (q[3] - oz) / dz);
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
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

  const LL = Math.hypot(0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
  function render(f) {
    prims = []; marks = []; curM = null; curT = null; curG = 0; curL = 0; gid = 0;
    build(f, f / N * TAU, f / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.lift;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の部品の縁の線
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6, id = oid[i];
        const edge = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i] && ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]))) px[i] = OUT;
      }
    }
    // 細い線・点・きらめき
    const plot = (x, y, c, d) => {
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
      const i = y * size + x;
      if (d >= dep[i]) px[i] = c;
    };
    for (const [a, b, c, extra] of marks) {
      const ax = Math.floor(OX + K * (a[0] - a[1])), ay = Math.floor(OY + K * ((a[0] + a[1]) * 0.5 - a[2]));
      if (!b) {
        for (let k = -extra; k <= extra; k++) { plot(ax + k, ay, c, 1e9); plot(ax, ay + k, c, 1e9); }
        if (extra > 0) plot(ax, ay, C("#ffffff"), 1e9);
        continue;
      }
      const bx = Math.floor(OX + K * (b[0] - b[1])), by = Math.floor(OY + K * ((b[0] + b[1]) * 0.5 - b[2]));
      const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)) || 1;
      const da = a[0] + a[1] + a[2] + extra, db = b[0] + b[1] + b[2] + extra;
      for (let k = 0; k <= n; k++) plot(Math.round(ax + (bx - ax) * k / n), Math.round(ay + (by - ay) * k / n), c, da + (db - da) * k / n);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return lurou_fan_iso;
},
function(){
const bar_counter_iso = (() => {
  // 小さなバーカウンター　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を描き分ける。
  // +X＝右手前、+Y＝左手前、+Z＝上。動かない部品は最初の1回だけ描いて使い回す。
  const size = 84, N = 48, TAU = Math.PI * 2, OX = size / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);
  const bcol = new Uint32Array(len), blin = new Uint32Array(len), bdep = new Float32Array(len), boid = new Int16Array(len);
  let baked = false, prims = [], over = [], M = null, T = null, ids = 0, stillIds = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.52, D = [40, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.55)].map(pack);
  }
  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function aim(x, y, z) { // 部品の+Z軸を指定の向きへ倒す回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const k = 1 / (1 + z + 1e-6);
    return [1 - x * x * k, -x * y * k, x, -x * y * k, 1 - y * y * k, y, -x, -y, z];
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function shade(x, y, z) {
    const l = (-0.25 * x + 0.5 * y + 0.8 * z) / 0.973;
    return l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0;
  }

  function world(x, y, z) {
    if (!M) return [x, y, z];
    return [M[0] * x + M[1] * y + M[2] * z + T[0], M[3] * x + M[4] * y + M[5] * z + T[1], M[6] * x + M[7] * y + M[8] * z + T[2]];
  }
  function add(p, lo, hi) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world(i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]);
      const u = OX + w[0] - w[1], v = OY + (w[0] + w[1]) * 0.5 - w[2];
      if (u < a) a = u; if (u > c) c = u; if (v < b) b = v; if (v > d) d = v;
    }
    p.M = M; p.T = T; p.id = ++ids; p.b = [a, b, c, d];
    prims.push(p);
  }
  function planes(list, lo, hi, mat, pat) { add({ k: 0, pl: list, mat, pat }, lo, hi); }

  const S = {
    at(m, pivot, move) { // pivot を中心に回して move だけずらす。引数なしで解除
      if (!m) { M = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [0, 1, 2].map(i => p[i] + v[i] - (m[i * 3] * p[0] + m[i * 3 + 1] * p[1] + m[i * 3 + 2] * p[2]));
    },
    box(x, y, z, hx, hy, hz, mat, pat) {
      planes([1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z],
        [x - hx, y - hy, z - hz], [x + hx, y + hy, z + hz], mat, pat);
    },
    prism(axis, a0, a1, pts, mat, pat) { // 凸多角形を axis 方向に押し出す（0:x軸 1:y軸 2:z軸）
      const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2, list = [], lo = [0, 0, 0], hi = [0, 0, 0];
      let mu = 0, mv = 0;
      for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
      for (let n = 0; n < pts.length; n++) {
        const p = pts[n], q = pts[(n + 1) % pts.length];
        let a = q[1] - p[1], b = p[0] - q[0];
        const l = Math.hypot(a, b);
        if (l < 1e-6) continue;
        a /= l; b /= l;
        if (a * (mu - p[0]) + b * (mv - p[1]) > 0) { a = -a; b = -b; }
        const pl = [0, 0, 0, a * p[0] + b * p[1]];
        pl[i] = a; pl[j] = b;
        list.push(...pl);
      }
      const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
      top[axis] = 1; bot[axis] = -1;
      list.push(...top, ...bot);
      lo[axis] = a0; hi[axis] = a1;
      lo[i] = Math.min(...pts.map(p => p[0])); hi[i] = Math.max(...pts.map(p => p[0]));
      lo[j] = Math.min(...pts.map(p => p[1])); hi[j] = Math.max(...pts.map(p => p[1]));
      planes(list, lo, hi, mat, pat);
    },
    pyr(x, y, z, h, r, mat, pat) { // 四角すい
      const l = Math.hypot(h, r), a = h / l, b = r / l, d = a * r + b * z;
      planes([a, 0, b, d + a * x, -a, 0, b, d - a * x, 0, a, b, d + a * y, 0, -a, b, d - a * y, 0, 0, -1, -z],
        [x - r, y - r, z], [x + r, y + r, z + h], mat, pat);
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const r = Math.max(r0, r1);
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [x - r, y - r, z0], [x + r, y + r, z1]);
      if (!M) {
        const b = prims[prims.length - 1].b, w = r * 1.415;
        b[0] = OX + x - y - w; b[2] = OX + x - y + w;
        b[1] = OY + (x + y) * 0.5 - z1 - r1 * 0.71; b[3] = OY + (x + y) * 0.5 - z0 + r0 * 0.71;
      }
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { // 楕円体
      add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, [x - rx, y - ry, z - rz], [x + rx, y + ry, z + rz]);
      if (!M) {
        const b = prims[prims.length - 1].b, w = Math.hypot(rx, ry), h = Math.hypot(rx / 2, ry / 2, rz);
        const u = OX + x - y, v = OY + (x + y) * 0.5 - z;
        b[0] = u - w; b[2] = u + w; b[1] = v - h; b[3] = v + h;
      }
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点の列に沿って球を並べる（腕・枝・ひも）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
      }
    },
    sheet(x0, x1, z0, z1, wave, mat, pat) { // y＝wave(x,z) の波打つ布
      let lo = 1e9, hi = -1e9;
      for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) {
        const y = wave(x0 + (x1 - x0) * i / 8, z0 + (z1 - z0) * j / 8);
        lo = Math.min(lo, y); hi = Math.max(hi, y);
      }
      add({ k: 4, q: [x0, x1, z0, z1], wave, mat, pat }, [x0, lo - 1, z0], [x1, hi + 1, z1]);
    },
    solid(fn, lo, hi, mat, pat) { // fn(x,y,z)<=0 が中身の自由な立体（回転は水平のみ）
      add({ k: 5, fn, z0: lo[2], z1: hi[2], mat, pat }, lo, hi);
    },
    line(a, b, color, bias) { // 奥行きを考えた1ドットの線
      prims.push({ k: 3, a: world(a[0], a[1], a[2]), b: world(b[0], b[1], b[2]), c: ink(color), bias: bias === undefined ? 1.5 : bias, id: ++ids });
    },
    path(pts, color, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], color, bias); },
    dot(x, y, z, color, du, dv) { // 手前に重ねる粒
      const w = world(x, y, z);
      over.push(Math.floor(OX + w[0] - w[1]) + (du || 0), Math.floor(OY + (w[0] + w[1]) * 0.5 - w[2]) + (dv || 0), ink(color));
    },
    spark(x, y, z, r, color) {
      S.dot(x, y, z, "#ffffff");
      for (let k = 1; k <= r; k++) { S.dot(x, y, z, color, k, 0); S.dot(x, y, z, color, -k, 0); S.dot(x, y, z, color, 0, k); S.dot(x, y, z, color, 0, -k); }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s = 0;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || (D < 0 && A > 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let sa = (-B - sq) / A, sb = (-B + sq) / A, za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      if (za > zb) { const w = za; za = zb; zb = w; }
      const flare = A < 0; // 視線より急に広がる皿型は、解の外側が中身になる
      if (flare ? D < 0 || zb >= sb || zb <= sa : sb >= zb && zb >= Math.max(sa, za)) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (flare ? sa < za : sb >= zb || sb < Math.max(sa, za)) return false;
        s = flare ? sa : sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      const q = p.q, w = p.wave;
      for (let i = 0; i < 5; i++) s = w(X0 + s, s) - Y0;
      const x = X0 + s;
      if (x < q[0] || x > q[1] || s < q[2] || s > q[3] || Math.abs(Y0 + s - w(x, s)) > 0.7) return false;
      const a = w(x + 0.5, s) - w(x - 0.5, s), b = w(x, s + 0.5) - w(x, s - 0.5), l = Math.hypot(a, 1, b);
      hnx = -a / l; hny = 1 / l; hnz = -b / l;
    } else {
      const f = p.fn, top = (p.z1 - oz) / dz, bot = (p.z0 - oz) / dz;
      let found = false;
      for (s = top; s >= bot; s -= 0.8) if (f(ox + s * dx, oy + s * dy, oz + s * dz) <= 0) { found = true; break; }
      if (!found) return false;
      if (s === top) { hnx = 0; hny = 0; hnz = 1; }
      else {
        let lo = s, hi = s + 0.8;
        for (let i = 0; i < 3; i++) { const md = (lo + hi) / 2; if (f(ox + md * dx, oy + md * dy, oz + md * dz) <= 0) lo = md; else hi = md; }
        s = lo;
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
        const a = f(x + 0.3, y, z) - f(x - 0.3, y, z), b = f(x, y + 0.3, z) - f(x, y - 0.3, z), c = f(x, y, z + 0.3) - f(x, y, z - 0.3);
        const l = Math.hypot(a, b, c) || 1;
        hnx = a / l; hny = b / l; hnz = c / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function stroke(p) {
    const a = p.a, b = p.b;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - b[1] - a[0] + a[1]), Math.abs((b[0] + b[1] - a[0] - a[1]) / 2 - b[2] + a[2]))));
    for (let i = 0; i <= n; i++) {
      const k = i / n, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, z = a[2] + (b[2] - a[2]) * k;
      const u = Math.floor(OX + x - y), v = Math.floor(OY + (x + y) * 0.5 - z);
      if (u < 2 || v < 2 || u > size - 3 || v > size - 3) continue;
      const j = v * size + u, d = x + y + z + p.bias;
      if (d <= dep[j]) continue;
      col[j] = p.c; lin[j] = p.c; dep[j] = d; oid[j] = p.id;
    }
  }

  function paint() {
    for (const p of prims) {
      if (p.k === 3) { stroke(p); continue; }
      const b = p.b, m = p.M;
      const xa = Math.max(2, Math.floor(b[0])), xb = Math.min(size - 3, Math.ceil(b[2]));
      const ya = Math.max(2, Math.floor(b[1])), yb = Math.min(size - 3, Math.ceil(b[3]));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
          if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx, ny, nz)];
          lin[i] = r[0];
        }
      }
    }
  }

  function compose() {
    for (let i = 0; i < len; i++) {
      const c = col[i];
      if (c) {
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : c;
      } else {
        px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
      }
    }
    for (let k = 0; k < over.length; k += 3) {
      const x = over[k], y = over[k + 1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = over[k + 2];
    }
  }

  const OY = 62, EDGE = 6;
  const wood = ramp("#b8642c"), dark = ramp("#5a2c32"), back = ramp("#3e2030", 0.4), brass = ramp("#e8a828"), glass = ramp("#b4dcf4", 0.35);
  const amber = ramp("#f0a020", 0.4), foam = ramp("#fff4d8", 0.3), cork = ramp("#ffcb3d");
  const bottles = [["#d0344a", "#ff8a80"], ["#2ea45c", "#8ce29a"], ["#3f7ad8", "#90c4ff"], ["#e09a22", "#ffe066"], ["#8c50bc", "#d8a8f8"]].map(c => [ramp(c[0]), ramp(c[1], 0.3)]);
  const label = ramp("#f0e0c0", 0.35);

  function still(S) {
    S.box(0, -12, 19, 19, 1.5, 19, back);
    for (const x of [-19, 19]) S.box(x, -11, 20, 1.5, 3, 20, dark);
    S.box(0, -10, 24, 19, 3.5, 1.2, wood);
    S.box(0, -10, 39.4, 20.5, 3.5, 1.4, wood);
    // 前板（左手前の面に四角い羽目板）
    S.box(0, 2, 8, 18, 5, 8, wood, (x, y, z, nx, ny) => {
      if (ny < 0.5 && nx < 0.5) return wood;
      const u = nx > 0.5 ? y + 3 : (x + 18) % 12;
      const w = nx > 0.5 ? 8 : 10;
      return u > 2 && u < w && z > 4 && z < 13 ? dark : wood;
    });
    // 磨いた天板
    S.box(0, 2.5, 17.5, 20, 7, 1.5, wood, (x, y, z, nx, ny, nz) =>
      nz > 0.5 && ((x > -14 && x < -3 && Math.abs(y - 3 - x * 0.1) < 0.7) || (x > 6 && x < 15 && Math.abs(y - 6) < 0.7)) ? foam : wood);
    // 足掛け
    for (const x of [-15, 0, 15]) S.box(x, 8.5, 3, 0.8, 1.6, 0.8, brass);
    S.box(0, 10, 3, 18.5, 0.9, 0.9, brass);
  }

  function move(f, a, S) {
    const on = Math.floor(f / N * 5);
    bottles.forEach((c, i) => {
      const x = -14 + i * 7, h = i % 2 ? 1.5 : 0, m = c[i === on ? 1 : 0];
      S.cyl(x, -9.5, 25, 31.5 - h, 2.8, 2.8, m, (lx, ly, lz) => (lz > 26.5 && lz < 29.5 && ly + 9.5 > 1.2 && Math.abs(lx - x) < 2 ? label : m));
      S.cyl(x, -9.5, 31.5 - h, 35.5 - h, 1.2, 1.2, m);
      S.cyl(x, -9.5, 35.5 - h, 37 - h, 1.5, 1.5, cork);
      S.line([x - 1.5, -6.6, 26], [x - 1.5, -6.6, 30], "#ffffff", 3);
      if (i === on) S.spark(x + 3, -7, 35, 2, "#ffe466");
    });
    const gx = 13 * Math.sin(a), gy = 3;
    S.cyl(gx, gy, 19, 28, 3.6, 4.3, glass, (x, y, z) => (z < 25 ? amber : z < 27 ? foam : glass));
    S.ell(gx, gy, 28, 4, 4, 1.8, foam);
    S.line([gx - 2, gy + 3, 20], [gx - 2.4, gy + 3.4, 25], "#ffffff", 4);
    if (Math.abs(Math.cos(a)) > 0.5) {
      const v = Math.cos(a) >= 0 ? -1 : 1;
      for (let k = 0; k < 3; k++) S.dot(gx + v * (6 + k * 2), gy + 3, 21, "#fff0cc");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    if (!baked) {
      prims = []; ids = 0; M = null;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      still(S);
      paint();
      bcol.set(col); blin.set(lin); bdep.set(dep); boid.set(oid);
      stillIds = ids; baked = true;
    }
    col.set(bcol); lin.set(blin); dep.set(bdep); oid.set(boid);
    prims = []; over = []; ids = stillIds; M = null;
    move(f, f * TAU / N, S);
    paint();
    compose();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bar_counter_iso;
},
function(){
const tactile_paving_iso = (() => {
  // 点字ブロック　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を描き分ける。
  // +X＝右手前、+Y＝左手前、+Z＝上。動かない部品は最初の1回だけ描いて使い回す。
  const size = 82, N = 48, TAU = Math.PI * 2, OX = size / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);
  const bcol = new Uint32Array(len), blin = new Uint32Array(len), bdep = new Float32Array(len), boid = new Int16Array(len);
  let baked = false, prims = [], over = [], M = null, T = null, ids = 0, stillIds = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.52, D = [40, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.55)].map(pack);
  }
  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function aim(x, y, z) { // 部品の+Z軸を指定の向きへ倒す回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const k = 1 / (1 + z + 1e-6);
    return [1 - x * x * k, -x * y * k, x, -x * y * k, 1 - y * y * k, y, -x, -y, z];
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function shade(x, y, z) {
    const l = (-0.25 * x + 0.5 * y + 0.8 * z) / 0.973;
    return l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0;
  }

  function world(x, y, z) {
    if (!M) return [x, y, z];
    return [M[0] * x + M[1] * y + M[2] * z + T[0], M[3] * x + M[4] * y + M[5] * z + T[1], M[6] * x + M[7] * y + M[8] * z + T[2]];
  }
  function add(p, lo, hi) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world(i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]);
      const u = OX + w[0] - w[1], v = OY + (w[0] + w[1]) * 0.5 - w[2];
      if (u < a) a = u; if (u > c) c = u; if (v < b) b = v; if (v > d) d = v;
    }
    p.M = M; p.T = T; p.id = ++ids; p.b = [a, b, c, d];
    prims.push(p);
  }
  function planes(list, lo, hi, mat, pat) { add({ k: 0, pl: list, mat, pat }, lo, hi); }

  const S = {
    at(m, pivot, move) { // pivot を中心に回して move だけずらす。引数なしで解除
      if (!m) { M = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [0, 1, 2].map(i => p[i] + v[i] - (m[i * 3] * p[0] + m[i * 3 + 1] * p[1] + m[i * 3 + 2] * p[2]));
    },
    box(x, y, z, hx, hy, hz, mat, pat) {
      planes([1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z],
        [x - hx, y - hy, z - hz], [x + hx, y + hy, z + hz], mat, pat);
    },
    prism(axis, a0, a1, pts, mat, pat) { // 凸多角形を axis 方向に押し出す（0:x軸 1:y軸 2:z軸）
      const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2, list = [], lo = [0, 0, 0], hi = [0, 0, 0];
      let mu = 0, mv = 0;
      for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
      for (let n = 0; n < pts.length; n++) {
        const p = pts[n], q = pts[(n + 1) % pts.length];
        let a = q[1] - p[1], b = p[0] - q[0];
        const l = Math.hypot(a, b);
        if (l < 1e-6) continue;
        a /= l; b /= l;
        if (a * (mu - p[0]) + b * (mv - p[1]) > 0) { a = -a; b = -b; }
        const pl = [0, 0, 0, a * p[0] + b * p[1]];
        pl[i] = a; pl[j] = b;
        list.push(...pl);
      }
      const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
      top[axis] = 1; bot[axis] = -1;
      list.push(...top, ...bot);
      lo[axis] = a0; hi[axis] = a1;
      lo[i] = Math.min(...pts.map(p => p[0])); hi[i] = Math.max(...pts.map(p => p[0]));
      lo[j] = Math.min(...pts.map(p => p[1])); hi[j] = Math.max(...pts.map(p => p[1]));
      planes(list, lo, hi, mat, pat);
    },
    pyr(x, y, z, h, r, mat, pat) { // 四角すい
      const l = Math.hypot(h, r), a = h / l, b = r / l, d = a * r + b * z;
      planes([a, 0, b, d + a * x, -a, 0, b, d - a * x, 0, a, b, d + a * y, 0, -a, b, d - a * y, 0, 0, -1, -z],
        [x - r, y - r, z], [x + r, y + r, z + h], mat, pat);
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const r = Math.max(r0, r1);
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [x - r, y - r, z0], [x + r, y + r, z1]);
      if (!M) {
        const b = prims[prims.length - 1].b, w = r * 1.415;
        b[0] = OX + x - y - w; b[2] = OX + x - y + w;
        b[1] = OY + (x + y) * 0.5 - z1 - r1 * 0.71; b[3] = OY + (x + y) * 0.5 - z0 + r0 * 0.71;
      }
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { // 楕円体
      add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, [x - rx, y - ry, z - rz], [x + rx, y + ry, z + rz]);
      if (!M) {
        const b = prims[prims.length - 1].b, w = Math.hypot(rx, ry), h = Math.hypot(rx / 2, ry / 2, rz);
        const u = OX + x - y, v = OY + (x + y) * 0.5 - z;
        b[0] = u - w; b[2] = u + w; b[1] = v - h; b[3] = v + h;
      }
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点の列に沿って球を並べる（腕・枝・ひも）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
      }
    },
    sheet(x0, x1, z0, z1, wave, mat, pat) { // y＝wave(x,z) の波打つ布
      let lo = 1e9, hi = -1e9;
      for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) {
        const y = wave(x0 + (x1 - x0) * i / 8, z0 + (z1 - z0) * j / 8);
        lo = Math.min(lo, y); hi = Math.max(hi, y);
      }
      add({ k: 4, q: [x0, x1, z0, z1], wave, mat, pat }, [x0, lo - 1, z0], [x1, hi + 1, z1]);
    },
    solid(fn, lo, hi, mat, pat) { // fn(x,y,z)<=0 が中身の自由な立体（回転は水平のみ）
      add({ k: 5, fn, z0: lo[2], z1: hi[2], mat, pat }, lo, hi);
    },
    line(a, b, color, bias) { // 奥行きを考えた1ドットの線
      prims.push({ k: 3, a: world(a[0], a[1], a[2]), b: world(b[0], b[1], b[2]), c: ink(color), bias: bias === undefined ? 1.5 : bias, id: ++ids });
    },
    path(pts, color, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], color, bias); },
    dot(x, y, z, color, du, dv) { // 手前に重ねる粒
      const w = world(x, y, z);
      over.push(Math.floor(OX + w[0] - w[1]) + (du || 0), Math.floor(OY + (w[0] + w[1]) * 0.5 - w[2]) + (dv || 0), ink(color));
    },
    spark(x, y, z, r, color) {
      S.dot(x, y, z, "#ffffff");
      for (let k = 1; k <= r; k++) { S.dot(x, y, z, color, k, 0); S.dot(x, y, z, color, -k, 0); S.dot(x, y, z, color, 0, k); S.dot(x, y, z, color, 0, -k); }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s = 0;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || (D < 0 && A > 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let sa = (-B - sq) / A, sb = (-B + sq) / A, za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      if (za > zb) { const w = za; za = zb; zb = w; }
      const flare = A < 0; // 視線より急に広がる皿型は、解の外側が中身になる
      if (flare ? D < 0 || zb >= sb || zb <= sa : sb >= zb && zb >= Math.max(sa, za)) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (flare ? sa < za : sb >= zb || sb < Math.max(sa, za)) return false;
        s = flare ? sa : sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      const q = p.q, w = p.wave;
      for (let i = 0; i < 5; i++) s = w(X0 + s, s) - Y0;
      const x = X0 + s;
      if (x < q[0] || x > q[1] || s < q[2] || s > q[3] || Math.abs(Y0 + s - w(x, s)) > 0.7) return false;
      const a = w(x + 0.5, s) - w(x - 0.5, s), b = w(x, s + 0.5) - w(x, s - 0.5), l = Math.hypot(a, 1, b);
      hnx = -a / l; hny = 1 / l; hnz = -b / l;
    } else {
      const f = p.fn, top = (p.z1 - oz) / dz, bot = (p.z0 - oz) / dz;
      let found = false;
      for (s = top; s >= bot; s -= 0.8) if (f(ox + s * dx, oy + s * dy, oz + s * dz) <= 0) { found = true; break; }
      if (!found) return false;
      if (s === top) { hnx = 0; hny = 0; hnz = 1; }
      else {
        let lo = s, hi = s + 0.8;
        for (let i = 0; i < 3; i++) { const md = (lo + hi) / 2; if (f(ox + md * dx, oy + md * dy, oz + md * dz) <= 0) lo = md; else hi = md; }
        s = lo;
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
        const a = f(x + 0.3, y, z) - f(x - 0.3, y, z), b = f(x, y + 0.3, z) - f(x, y - 0.3, z), c = f(x, y, z + 0.3) - f(x, y, z - 0.3);
        const l = Math.hypot(a, b, c) || 1;
        hnx = a / l; hny = b / l; hnz = c / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function stroke(p) {
    const a = p.a, b = p.b;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - b[1] - a[0] + a[1]), Math.abs((b[0] + b[1] - a[0] - a[1]) / 2 - b[2] + a[2]))));
    for (let i = 0; i <= n; i++) {
      const k = i / n, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, z = a[2] + (b[2] - a[2]) * k;
      const u = Math.floor(OX + x - y), v = Math.floor(OY + (x + y) * 0.5 - z);
      if (u < 2 || v < 2 || u > size - 3 || v > size - 3) continue;
      const j = v * size + u, d = x + y + z + p.bias;
      if (d <= dep[j]) continue;
      col[j] = p.c; lin[j] = p.c; dep[j] = d; oid[j] = p.id;
    }
  }

  function paint() {
    for (const p of prims) {
      if (p.k === 3) { stroke(p); continue; }
      const b = p.b, m = p.M;
      const xa = Math.max(2, Math.floor(b[0])), xb = Math.min(size - 3, Math.ceil(b[2]));
      const ya = Math.max(2, Math.floor(b[1])), yb = Math.min(size - 3, Math.ceil(b[3]));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
          if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx, ny, nz)];
          lin[i] = r[0];
        }
      }
    }
  }

  function compose() {
    for (let i = 0; i < len; i++) {
      const c = col[i];
      if (c) {
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : c;
      } else {
        px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
      }
    }
    for (let k = 0; k < over.length; k += 3) {
      const x = over[k], y = over[k + 1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = over[k + 2];
    }
  }

  const OY = 45, EDGE = 3;
  const yel = ramp("#ffc414", 0.5), lit = ramp("#fff6a0", 0.3), stone = ramp("#9498ac"), groove = ramp("#b87c08", 0.5), shadow = ramp("#dc9a0c", 0.5);
  const bars = [], dots = [];
  for (let i = 0; i < 4; i++) bars.push([-11.4 + i * 7.6, -9]);
  for (let i = 0; i < 4; i++) for (const y of [6, 13]) dots.push([-11.4 + i * 7.6, y]);

  function still(S) {
    S.box(0, 0, 1.5, 18, 18, 1.5, stone);
    S.box(0, 0, 5, 17, 17, 2, yel, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return yel;
      if (Math.abs(y - 0.3) < 0.6 || Math.abs(x) > 16 || Math.abs(y) > 16) return groove;
      for (const [bx, by] of bars) if (Math.hypot(x - bx - 1.3, y - by - Math.max(-6, Math.min(6, y - by))) < 2.4) return shadow;
      for (const [bx, by] of dots) if (Math.hypot(x - bx - 1.2, y - by - 1) < 2.7) return shadow;
      return yel;
    });
  }

  function move(f, a, S) {
    const pos = 24 - f / N * 48;
    const on = y => Math.abs(y - pos) < 6;
    for (const [x, y] of bars) {
      const m = on(y) ? lit : yel;
      S.box(x, y, 8.2, 1.7, 5.6, 1.4, m);
      for (const e of [-5.6, 5.6]) S.cyl(x, y + e, 6.8, 9.6, 1.7, 1.7, m);
    }
    for (const [x, y] of dots) {
      const m = on(y) ? lit : yel;
      S.cyl(x, y, 7, 9.4, 2.2, 1.7, m);
      S.ell(x, y, 9.4, 1.7, 1.7, 0.7, m);
    }
    if (pos > -17 && pos < 17) {
      S.spark(-18, pos, 9, 2, "#fff29a");
      S.spark(18, pos, 9, 2, "#fff29a");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    if (!baked) {
      prims = []; ids = 0; M = null;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      still(S);
      paint();
      bcol.set(col); blin.set(lin); bdep.set(dep); boid.set(oid);
      stillIds = ids; baked = true;
    }
    col.set(bcol); lin.set(blin); dep.set(bdep); oid.set(boid);
    prims = []; over = []; ids = stillIds; M = null;
    move(f, f * TAU / N, S);
    paint();
    compose();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tactile_paving_iso;
},
function(){
const great_aquarium_tank_iso = (() => {
  // 水族館の大水槽　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を描き分ける。
  // +X＝右手前、+Y＝左手前、+Z＝上。動かない部品は最初の1回だけ描いて使い回す。
  const size = 84, N = 48, TAU = Math.PI * 2, OX = size / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);
  const bcol = new Uint32Array(len), blin = new Uint32Array(len), bdep = new Float32Array(len), boid = new Int16Array(len);
  let baked = false, prims = [], over = [], M = null, T = null, ids = 0, stillIds = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.52, D = [40, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.55)].map(pack);
  }
  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function aim(x, y, z) { // 部品の+Z軸を指定の向きへ倒す回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const k = 1 / (1 + z + 1e-6);
    return [1 - x * x * k, -x * y * k, x, -x * y * k, 1 - y * y * k, y, -x, -y, z];
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function shade(x, y, z) {
    const l = (-0.25 * x + 0.5 * y + 0.8 * z) / 0.973;
    return l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0;
  }

  function world(x, y, z) {
    if (!M) return [x, y, z];
    return [M[0] * x + M[1] * y + M[2] * z + T[0], M[3] * x + M[4] * y + M[5] * z + T[1], M[6] * x + M[7] * y + M[8] * z + T[2]];
  }
  function add(p, lo, hi) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world(i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]);
      const u = OX + w[0] - w[1], v = OY + (w[0] + w[1]) * 0.5 - w[2];
      if (u < a) a = u; if (u > c) c = u; if (v < b) b = v; if (v > d) d = v;
    }
    p.M = M; p.T = T; p.id = ++ids; p.b = [a, b, c, d];
    prims.push(p);
  }
  function planes(list, lo, hi, mat, pat) { add({ k: 0, pl: list, mat, pat }, lo, hi); }

  const S = {
    at(m, pivot, move) { // pivot を中心に回して move だけずらす。引数なしで解除
      if (!m) { M = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [0, 1, 2].map(i => p[i] + v[i] - (m[i * 3] * p[0] + m[i * 3 + 1] * p[1] + m[i * 3 + 2] * p[2]));
    },
    box(x, y, z, hx, hy, hz, mat, pat) {
      planes([1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z],
        [x - hx, y - hy, z - hz], [x + hx, y + hy, z + hz], mat, pat);
    },
    prism(axis, a0, a1, pts, mat, pat) { // 凸多角形を axis 方向に押し出す（0:x軸 1:y軸 2:z軸）
      const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2, list = [], lo = [0, 0, 0], hi = [0, 0, 0];
      let mu = 0, mv = 0;
      for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
      for (let n = 0; n < pts.length; n++) {
        const p = pts[n], q = pts[(n + 1) % pts.length];
        let a = q[1] - p[1], b = p[0] - q[0];
        const l = Math.hypot(a, b);
        if (l < 1e-6) continue;
        a /= l; b /= l;
        if (a * (mu - p[0]) + b * (mv - p[1]) > 0) { a = -a; b = -b; }
        const pl = [0, 0, 0, a * p[0] + b * p[1]];
        pl[i] = a; pl[j] = b;
        list.push(...pl);
      }
      const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
      top[axis] = 1; bot[axis] = -1;
      list.push(...top, ...bot);
      lo[axis] = a0; hi[axis] = a1;
      lo[i] = Math.min(...pts.map(p => p[0])); hi[i] = Math.max(...pts.map(p => p[0]));
      lo[j] = Math.min(...pts.map(p => p[1])); hi[j] = Math.max(...pts.map(p => p[1]));
      planes(list, lo, hi, mat, pat);
    },
    pyr(x, y, z, h, r, mat, pat) { // 四角すい
      const l = Math.hypot(h, r), a = h / l, b = r / l, d = a * r + b * z;
      planes([a, 0, b, d + a * x, -a, 0, b, d - a * x, 0, a, b, d + a * y, 0, -a, b, d - a * y, 0, 0, -1, -z],
        [x - r, y - r, z], [x + r, y + r, z + h], mat, pat);
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const r = Math.max(r0, r1);
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [x - r, y - r, z0], [x + r, y + r, z1]);
      if (!M) {
        const b = prims[prims.length - 1].b, w = r * 1.415;
        b[0] = OX + x - y - w; b[2] = OX + x - y + w;
        b[1] = OY + (x + y) * 0.5 - z1 - r1 * 0.71; b[3] = OY + (x + y) * 0.5 - z0 + r0 * 0.71;
      }
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { // 楕円体
      add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, [x - rx, y - ry, z - rz], [x + rx, y + ry, z + rz]);
      if (!M) {
        const b = prims[prims.length - 1].b, w = Math.hypot(rx, ry), h = Math.hypot(rx / 2, ry / 2, rz);
        const u = OX + x - y, v = OY + (x + y) * 0.5 - z;
        b[0] = u - w; b[2] = u + w; b[1] = v - h; b[3] = v + h;
      }
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点の列に沿って球を並べる（腕・枝・ひも）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
      }
    },
    sheet(x0, x1, z0, z1, wave, mat, pat) { // y＝wave(x,z) の波打つ布
      let lo = 1e9, hi = -1e9;
      for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) {
        const y = wave(x0 + (x1 - x0) * i / 8, z0 + (z1 - z0) * j / 8);
        lo = Math.min(lo, y); hi = Math.max(hi, y);
      }
      add({ k: 4, q: [x0, x1, z0, z1], wave, mat, pat }, [x0, lo - 1, z0], [x1, hi + 1, z1]);
    },
    solid(fn, lo, hi, mat, pat) { // fn(x,y,z)<=0 が中身の自由な立体（回転は水平のみ）
      add({ k: 5, fn, z0: lo[2], z1: hi[2], mat, pat }, lo, hi);
    },
    line(a, b, color, bias) { // 奥行きを考えた1ドットの線
      prims.push({ k: 3, a: world(a[0], a[1], a[2]), b: world(b[0], b[1], b[2]), c: ink(color), bias: bias === undefined ? 1.5 : bias, id: ++ids });
    },
    path(pts, color, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], color, bias); },
    dot(x, y, z, color, du, dv) { // 手前に重ねる粒
      const w = world(x, y, z);
      over.push(Math.floor(OX + w[0] - w[1]) + (du || 0), Math.floor(OY + (w[0] + w[1]) * 0.5 - w[2]) + (dv || 0), ink(color));
    },
    spark(x, y, z, r, color) {
      S.dot(x, y, z, "#ffffff");
      for (let k = 1; k <= r; k++) { S.dot(x, y, z, color, k, 0); S.dot(x, y, z, color, -k, 0); S.dot(x, y, z, color, 0, k); S.dot(x, y, z, color, 0, -k); }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s = 0;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || (D < 0 && A > 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let sa = (-B - sq) / A, sb = (-B + sq) / A, za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      if (za > zb) { const w = za; za = zb; zb = w; }
      const flare = A < 0; // 視線より急に広がる皿型は、解の外側が中身になる
      if (flare ? D < 0 || zb >= sb || zb <= sa : sb >= zb && zb >= Math.max(sa, za)) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (flare ? sa < za : sb >= zb || sb < Math.max(sa, za)) return false;
        s = flare ? sa : sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      const q = p.q, w = p.wave;
      for (let i = 0; i < 5; i++) s = w(X0 + s, s) - Y0;
      const x = X0 + s;
      if (x < q[0] || x > q[1] || s < q[2] || s > q[3] || Math.abs(Y0 + s - w(x, s)) > 0.7) return false;
      const a = w(x + 0.5, s) - w(x - 0.5, s), b = w(x, s + 0.5) - w(x, s - 0.5), l = Math.hypot(a, 1, b);
      hnx = -a / l; hny = 1 / l; hnz = -b / l;
    } else {
      const f = p.fn, top = (p.z1 - oz) / dz, bot = (p.z0 - oz) / dz;
      let found = false;
      for (s = top; s >= bot; s -= 0.8) if (f(ox + s * dx, oy + s * dy, oz + s * dz) <= 0) { found = true; break; }
      if (!found) return false;
      if (s === top) { hnx = 0; hny = 0; hnz = 1; }
      else {
        let lo = s, hi = s + 0.8;
        for (let i = 0; i < 3; i++) { const md = (lo + hi) / 2; if (f(ox + md * dx, oy + md * dy, oz + md * dz) <= 0) lo = md; else hi = md; }
        s = lo;
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
        const a = f(x + 0.3, y, z) - f(x - 0.3, y, z), b = f(x, y + 0.3, z) - f(x, y - 0.3, z), c = f(x, y, z + 0.3) - f(x, y, z - 0.3);
        const l = Math.hypot(a, b, c) || 1;
        hnx = a / l; hny = b / l; hnz = c / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function stroke(p) {
    const a = p.a, b = p.b;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - b[1] - a[0] + a[1]), Math.abs((b[0] + b[1] - a[0] - a[1]) / 2 - b[2] + a[2]))));
    for (let i = 0; i <= n; i++) {
      const k = i / n, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, z = a[2] + (b[2] - a[2]) * k;
      const u = Math.floor(OX + x - y), v = Math.floor(OY + (x + y) * 0.5 - z);
      if (u < 2 || v < 2 || u > size - 3 || v > size - 3) continue;
      const j = v * size + u, d = x + y + z + p.bias;
      if (d <= dep[j]) continue;
      col[j] = p.c; lin[j] = p.c; dep[j] = d; oid[j] = p.id;
    }
  }

  function paint() {
    for (const p of prims) {
      if (p.k === 3) { stroke(p); continue; }
      const b = p.b, m = p.M;
      const xa = Math.max(2, Math.floor(b[0])), xb = Math.min(size - 3, Math.ceil(b[2]));
      const ya = Math.max(2, Math.floor(b[1])), yb = Math.min(size - 3, Math.ceil(b[3]));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
          if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx, ny, nz)];
          lin[i] = r[0];
        }
      }
    }
  }

  function compose() {
    for (let i = 0; i < len; i++) {
      const c = col[i];
      if (c) {
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : c;
      } else {
        px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
      }
    }
    for (let k = 0; k < over.length; k += 3) {
      const x = over[k], y = over[k + 1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = over[k + 2];
    }
  }

  const OY = 61, EDGE = 7;
  const wall = ramp("#2c3868", 0.5), rail = ramp("#56689c"), floor = ramp("#222c54", 0.5), shine = ramp("#4a86c0", 0.4);
  const sea = ["#1a4c86", "#1f62a4", "#2680c0", "#2c9cd8", "#4fc0e8", "#8ee6f2"].map(flat);
  const big = flat("#1a4478"), caustic = flat("#c8f8ff"), sandF = flat("#c9a870"), rock = flat("#5a5c80"), rockHi = flat("#8a90ac");
  const weed = flat("#2fa860"), gold = flat("#ffd04a"), goldD = flat("#e07a18"), silver = flat("#e8f6ff"), silverD = flat("#8fb4d8"), white = flat("#ffffff"), black = flat("#161428");
  const fish = [[0, 17, 1], [7, 12, 0], [13, 20, 0], [17, 9, 1], [25, 15, 0], [31, 8, 0], [38, 22, 1]];

  function tank(f, a, u, z, side) {
    if (z < 3) return sandF;
    for (const [o, fz, c] of fish) {
      const fx = ((o + f) % N) - 24, dx = u - (side ? -fx * 0.6 : fx), dz = z - fz - 6 - Math.sin(a * 2 + o);
      if (dx * dx / 9 + dz * dz / 2.6 <= 1) {
        if (dx > 1 && dx < 2.3 && dz > -0.3) return black;
        return dz > 0 ? (c ? gold : silver) : (c ? goldD : silverD);
      }
      if (dx < -2 && dx > -5 && Math.abs(dz) < (-dx - 2) * 0.8) return c ? goldD : silverD;
    }
    for (let i = 0; i < 6; i++) {
      const p = (f / N + i * 0.37) % 1, bx = [-15, -11, 8, 12, -2, 16][i] + Math.sin(p * 12 + i), bz = 4 + p * 29;
      if (Math.abs(u - bx) < 0.9 && Math.abs(z - bz) < 0.9) return white;
    }
    if ((u + 14) * (u + 14) / 36 + (z - 3) * (z - 3) / 64 <= 1 || (u - 15) * (u - 15) / 30 + (z - 3) * (z - 3) / 90 <= 1) return u + z * 0.6 < -10 || (u > 11 && u + z * 0.4 < 17) ? rockHi : rock;
    for (let i = 0; i < 3; i++) {
      const wx = [-7, 7, 10][i] + 1.4 * Math.sin(z * 0.6 + a * 2 + i);
      if (z < 15 - i * 3 && Math.abs(u - wx) < 0.9) return weed;
    }
    const bx = 2 + 9 * Math.sin(a), bz = 23 - Math.sin(a * 2);
    const ex = u - bx, ez = z - bz;
    if (!side && ((ex * ex / 80 + ez * ez / 12 <= 1) || (ex < -7 && ex > -13 && Math.abs(ez) < -ex - 6) || (ex > -3 && ex < 3 && ez > 0 && ez < 6 - Math.abs(ex)))) return big;
    if (Math.abs(z - 31 - 1.6 * Math.sin(u * 0.45 + a)) < 0.7 || Math.abs(z - 27 - 1.6 * Math.sin(u * 0.38 - a * 2 + 2)) < 0.6) return caustic;
    if (z > 28 && (Math.floor(u + z * 0.5 + f / 4) % 9 + 9) % 9 < 1) return sea[5];
    const t = z / 35 * 5.2 + ((Math.floor(u) + Math.floor(z)) & 1 ? 0.2 : -0.2);
    return sea[Math.max(0, Math.min(5, Math.floor(t)))];
  }

  function still(S) {
    S.box(0, -4, -2, 19, 9, 2, rail);
    S.box(0, 9.5, -3, 19, 4.5, 1, floor, (x, y, z, nx, ny, nz) => (nz > 0.5 && ((x + y * 2 + 60) % 9) < 2.5 && y < 9 ? shine : floor));
    S.box(0, -4, 36.5, 19, 9, 2, wall);
    for (const x of [-18, -6.5, 6.5, 18]) S.box(x, 4.4, 17.5, Math.abs(x) > 10 ? 1.4 : 0.6, 0.8, 17.5, wall);
    S.box(18, -12, 17.5, 1.4, 1.2, 17.5, wall);
  }

  function move(f, a, S) {
    S.box(0, -4, 17.5, 18.5, 8.5, 17.5, sea[2], (x, y, z, nx, ny) => (nx > 0.5 ? tank(f, a, -y - 4, z, true) : ny > 0.5 ? tank(f, a, x, z, false) : sea[3]));
    // 通路から見上げる人影
    const coat = ramp("#161830", 0.4), rim = ramp("#4a7cc0", 0.3);
    for (const [x, y, k] of [[-3, 11, 1], [5, 11.5, 0.72]]) {
      S.cyl(x, y, -2, -2 + 10 * k, 3.6 * k, 2.6 * k, coat);
      S.ball(x, y, -2 + 13 * k, 3.2 * k, coat, (lx, ly, lz, nx, ny, nz) => (nz > 0.55 && ny < 0.3 ? rim : coat));
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    if (!baked) {
      prims = []; ids = 0; M = null;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      still(S);
      paint();
      bcol.set(col); blin.set(lin); bdep.set(dep); boid.set(oid);
      stillIds = ids; baked = true;
    }
    col.set(bcol); lin.set(blin); dep.set(bdep); oid.set(boid);
    prims = []; over = []; ids = stillIds; M = null;
    move(f, f * TAU / N, S);
    paint();
    compose();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return great_aquarium_tank_iso;
},
function(){
const sand_spit_iso = (() => {
  // 砂の岬　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を描き分ける。
  // +X＝右手前、+Y＝左手前、+Z＝上。動かない部品は最初の1回だけ描いて使い回す。
  const size = 82, N = 48, TAU = Math.PI * 2, OX = size / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);
  const bcol = new Uint32Array(len), blin = new Uint32Array(len), bdep = new Float32Array(len), boid = new Int16Array(len);
  let baked = false, prims = [], over = [], M = null, T = null, ids = 0, stillIds = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.52, D = [40, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.55)].map(pack);
  }
  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function aim(x, y, z) { // 部品の+Z軸を指定の向きへ倒す回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const k = 1 / (1 + z + 1e-6);
    return [1 - x * x * k, -x * y * k, x, -x * y * k, 1 - y * y * k, y, -x, -y, z];
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function shade(x, y, z) {
    const l = (-0.25 * x + 0.5 * y + 0.8 * z) / 0.973;
    return l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0;
  }

  function world(x, y, z) {
    if (!M) return [x, y, z];
    return [M[0] * x + M[1] * y + M[2] * z + T[0], M[3] * x + M[4] * y + M[5] * z + T[1], M[6] * x + M[7] * y + M[8] * z + T[2]];
  }
  function add(p, lo, hi) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world(i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]);
      const u = OX + w[0] - w[1], v = OY + (w[0] + w[1]) * 0.5 - w[2];
      if (u < a) a = u; if (u > c) c = u; if (v < b) b = v; if (v > d) d = v;
    }
    p.M = M; p.T = T; p.id = ++ids; p.b = [a, b, c, d];
    prims.push(p);
  }
  function planes(list, lo, hi, mat, pat) { add({ k: 0, pl: list, mat, pat }, lo, hi); }

  const S = {
    at(m, pivot, move) { // pivot を中心に回して move だけずらす。引数なしで解除
      if (!m) { M = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [0, 1, 2].map(i => p[i] + v[i] - (m[i * 3] * p[0] + m[i * 3 + 1] * p[1] + m[i * 3 + 2] * p[2]));
    },
    box(x, y, z, hx, hy, hz, mat, pat) {
      planes([1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z],
        [x - hx, y - hy, z - hz], [x + hx, y + hy, z + hz], mat, pat);
    },
    prism(axis, a0, a1, pts, mat, pat) { // 凸多角形を axis 方向に押し出す（0:x軸 1:y軸 2:z軸）
      const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2, list = [], lo = [0, 0, 0], hi = [0, 0, 0];
      let mu = 0, mv = 0;
      for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
      for (let n = 0; n < pts.length; n++) {
        const p = pts[n], q = pts[(n + 1) % pts.length];
        let a = q[1] - p[1], b = p[0] - q[0];
        const l = Math.hypot(a, b);
        if (l < 1e-6) continue;
        a /= l; b /= l;
        if (a * (mu - p[0]) + b * (mv - p[1]) > 0) { a = -a; b = -b; }
        const pl = [0, 0, 0, a * p[0] + b * p[1]];
        pl[i] = a; pl[j] = b;
        list.push(...pl);
      }
      const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
      top[axis] = 1; bot[axis] = -1;
      list.push(...top, ...bot);
      lo[axis] = a0; hi[axis] = a1;
      lo[i] = Math.min(...pts.map(p => p[0])); hi[i] = Math.max(...pts.map(p => p[0]));
      lo[j] = Math.min(...pts.map(p => p[1])); hi[j] = Math.max(...pts.map(p => p[1]));
      planes(list, lo, hi, mat, pat);
    },
    pyr(x, y, z, h, r, mat, pat) { // 四角すい
      const l = Math.hypot(h, r), a = h / l, b = r / l, d = a * r + b * z;
      planes([a, 0, b, d + a * x, -a, 0, b, d - a * x, 0, a, b, d + a * y, 0, -a, b, d - a * y, 0, 0, -1, -z],
        [x - r, y - r, z], [x + r, y + r, z + h], mat, pat);
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const r = Math.max(r0, r1);
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [x - r, y - r, z0], [x + r, y + r, z1]);
      if (!M) {
        const b = prims[prims.length - 1].b, w = r * 1.415;
        b[0] = OX + x - y - w; b[2] = OX + x - y + w;
        b[1] = OY + (x + y) * 0.5 - z1 - r1 * 0.71; b[3] = OY + (x + y) * 0.5 - z0 + r0 * 0.71;
      }
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { // 楕円体
      add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, [x - rx, y - ry, z - rz], [x + rx, y + ry, z + rz]);
      if (!M) {
        const b = prims[prims.length - 1].b, w = Math.hypot(rx, ry), h = Math.hypot(rx / 2, ry / 2, rz);
        const u = OX + x - y, v = OY + (x + y) * 0.5 - z;
        b[0] = u - w; b[2] = u + w; b[1] = v - h; b[3] = v + h;
      }
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点の列に沿って球を並べる（腕・枝・ひも）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
      }
    },
    sheet(x0, x1, z0, z1, wave, mat, pat) { // y＝wave(x,z) の波打つ布
      let lo = 1e9, hi = -1e9;
      for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) {
        const y = wave(x0 + (x1 - x0) * i / 8, z0 + (z1 - z0) * j / 8);
        lo = Math.min(lo, y); hi = Math.max(hi, y);
      }
      add({ k: 4, q: [x0, x1, z0, z1], wave, mat, pat }, [x0, lo - 1, z0], [x1, hi + 1, z1]);
    },
    solid(fn, lo, hi, mat, pat) { // fn(x,y,z)<=0 が中身の自由な立体（回転は水平のみ）
      add({ k: 5, fn, z0: lo[2], z1: hi[2], mat, pat }, lo, hi);
    },
    line(a, b, color, bias) { // 奥行きを考えた1ドットの線
      prims.push({ k: 3, a: world(a[0], a[1], a[2]), b: world(b[0], b[1], b[2]), c: ink(color), bias: bias === undefined ? 1.5 : bias, id: ++ids });
    },
    path(pts, color, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], color, bias); },
    dot(x, y, z, color, du, dv) { // 手前に重ねる粒
      const w = world(x, y, z);
      over.push(Math.floor(OX + w[0] - w[1]) + (du || 0), Math.floor(OY + (w[0] + w[1]) * 0.5 - w[2]) + (dv || 0), ink(color));
    },
    spark(x, y, z, r, color) {
      S.dot(x, y, z, "#ffffff");
      for (let k = 1; k <= r; k++) { S.dot(x, y, z, color, k, 0); S.dot(x, y, z, color, -k, 0); S.dot(x, y, z, color, 0, k); S.dot(x, y, z, color, 0, -k); }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s = 0;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || (D < 0 && A > 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let sa = (-B - sq) / A, sb = (-B + sq) / A, za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      if (za > zb) { const w = za; za = zb; zb = w; }
      const flare = A < 0; // 視線より急に広がる皿型は、解の外側が中身になる
      if (flare ? D < 0 || zb >= sb || zb <= sa : sb >= zb && zb >= Math.max(sa, za)) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (flare ? sa < za : sb >= zb || sb < Math.max(sa, za)) return false;
        s = flare ? sa : sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      const q = p.q, w = p.wave;
      for (let i = 0; i < 5; i++) s = w(X0 + s, s) - Y0;
      const x = X0 + s;
      if (x < q[0] || x > q[1] || s < q[2] || s > q[3] || Math.abs(Y0 + s - w(x, s)) > 0.7) return false;
      const a = w(x + 0.5, s) - w(x - 0.5, s), b = w(x, s + 0.5) - w(x, s - 0.5), l = Math.hypot(a, 1, b);
      hnx = -a / l; hny = 1 / l; hnz = -b / l;
    } else {
      const f = p.fn, top = (p.z1 - oz) / dz, bot = (p.z0 - oz) / dz;
      let found = false;
      for (s = top; s >= bot; s -= 0.8) if (f(ox + s * dx, oy + s * dy, oz + s * dz) <= 0) { found = true; break; }
      if (!found) return false;
      if (s === top) { hnx = 0; hny = 0; hnz = 1; }
      else {
        let lo = s, hi = s + 0.8;
        for (let i = 0; i < 3; i++) { const md = (lo + hi) / 2; if (f(ox + md * dx, oy + md * dy, oz + md * dz) <= 0) lo = md; else hi = md; }
        s = lo;
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
        const a = f(x + 0.3, y, z) - f(x - 0.3, y, z), b = f(x, y + 0.3, z) - f(x, y - 0.3, z), c = f(x, y, z + 0.3) - f(x, y, z - 0.3);
        const l = Math.hypot(a, b, c) || 1;
        hnx = a / l; hny = b / l; hnz = c / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function stroke(p) {
    const a = p.a, b = p.b;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - b[1] - a[0] + a[1]), Math.abs((b[0] + b[1] - a[0] - a[1]) / 2 - b[2] + a[2]))));
    for (let i = 0; i <= n; i++) {
      const k = i / n, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, z = a[2] + (b[2] - a[2]) * k;
      const u = Math.floor(OX + x - y), v = Math.floor(OY + (x + y) * 0.5 - z);
      if (u < 2 || v < 2 || u > size - 3 || v > size - 3) continue;
      const j = v * size + u, d = x + y + z + p.bias;
      if (d <= dep[j]) continue;
      col[j] = p.c; lin[j] = p.c; dep[j] = d; oid[j] = p.id;
    }
  }

  function paint() {
    for (const p of prims) {
      if (p.k === 3) { stroke(p); continue; }
      const b = p.b, m = p.M;
      const xa = Math.max(2, Math.floor(b[0])), xb = Math.min(size - 3, Math.ceil(b[2]));
      const ya = Math.max(2, Math.floor(b[1])), yb = Math.min(size - 3, Math.ceil(b[3]));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
          if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx, ny, nz)];
          lin[i] = r[0];
        }
      }
    }
  }

  function compose() {
    for (let i = 0; i < len; i++) {
      const c = col[i];
      if (c) {
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : c;
      } else {
        px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
      }
    }
    for (let k = 0; k < over.length; k += 3) {
      const x = over[k], y = over[k + 1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = over[k + 2];
    }
  }

  const OY = 44, EDGE = 6;
  const sea = ramp("#2a90d0", 0.5), deep = ramp("#1a64a8", 0.5), shallow = ramp("#5cd0dc", 0.4), foam = ramp("#f4ffff", 0.2), ripple = ramp("#84d8f4", 0.3);
  const sand = ramp("#eccc88", 0.45), sandHi = ramp("#fff0c0", 0.35), bark = ramp("#8a4a24"), pine = ramp("#2a7840"), pineHi = ramp("#5cb45a");
  const curve = [];
  for (let i = 0; i <= 26; i++) {
    const t = i / 26, u = 1 - t;
    curve.push([u * u * -16 + 2 * u * t * 14 + t * t * 6, u * u * 9 + 2 * u * t * 17 + t * t * -13, 7 * u + 2.2]);
  }

  function shore(x, y) {
    let d = 99;
    for (const p of curve) d = Math.min(d, Math.hypot(x - p[0], y - p[1]) - p[2]);
    return d;
  }

  function still(S) {
    for (const p of curve) S.ell(p[0], p[1], 0.3, p[2], p[2], p[2] * 0.42 + 0.6, sand, (x, y, z, nx, ny, nz) => (nz > 0.93 ? sandHi : sand));
  }

  function move(f, a, S) {
    const w = 2 + 1.5 * Math.sin(a * 2);
    S.cyl(0, 0, -6, 0, 23, 24, sea, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > -2 ? sea : deep;
      const d = shore(x, y);
      if (d < w - 0.9) return shallow;
      if (d < w + 0.5) return foam;
      if (d < w + 3.5) return shallow;
      const k = x - y + 2.2 * Math.sin(a + (x + y) * 0.5);
      if ((Math.floor(x + y) % 9 + 9) % 9 === 0 && (Math.floor(k / 4) % 3 + 3) % 3 === 0) return ripple;
      return Math.hypot(x, y) > 20 ? deep : sea;
    });
    const sw = Math.sin(a);
    const tx = 4, ty = -9;
    S.chain([[tx, ty, 2], [tx - 1.5, ty + 1, 10], [tx + 1, ty - 0.5, 20]], 2.1, 1.3, bark);
    for (const [dx, dy, z, r] of [[-5, 3, 12, 6], [5, -4, 16, 6], [1, -0.5, 22, 7.5], [1, -0.5, 26, 4.5]]) {
      S.ell(tx + dx + sw, ty + dy - sw * 0.5, z, r, r, r * 0.42, pine, (x, y, lz, nx, ny, nz) => (nz > 0.7 && (Math.floor(x * 0.7) + Math.floor(y * 0.7)) % 3 === 0 ? pineHi : pine));
    }
    [[-14, 14], [19, -4], [6, 20]].forEach((p, i) => { if ((f + i * 16) % N < 8) S.spark(p[0], p[1], 1, 2, "#c8f4ff"); });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    if (!baked) {
      prims = []; ids = 0; M = null;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      still(S);
      paint();
      bcol.set(col); blin.set(lin); bdep.set(dep); boid.set(oid);
      stillIds = ids; baked = true;
    }
    col.set(bcol); lin.set(blin); dep.set(bdep); oid.set(boid);
    prims = []; over = []; ids = stillIds; M = null;
    move(f, f * TAU / N, S);
    paint();
    compose();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sand_spit_iso;
},
function(){
const angklung_iso = (() => {
  // アンクルン　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を描き分ける。
  // +X＝右手前、+Y＝左手前、+Z＝上。動かない部品は最初の1回だけ描いて使い回す。
  const size = 84, N = 48, TAU = Math.PI * 2, OX = size / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);
  const bcol = new Uint32Array(len), blin = new Uint32Array(len), bdep = new Float32Array(len), boid = new Int16Array(len);
  let baked = false, prims = [], over = [], M = null, T = null, ids = 0, stillIds = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.52, D = [40, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.55)].map(pack);
  }
  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function aim(x, y, z) { // 部品の+Z軸を指定の向きへ倒す回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const k = 1 / (1 + z + 1e-6);
    return [1 - x * x * k, -x * y * k, x, -x * y * k, 1 - y * y * k, y, -x, -y, z];
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function shade(x, y, z) {
    const l = (-0.25 * x + 0.5 * y + 0.8 * z) / 0.973;
    return l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0;
  }

  function world(x, y, z) {
    if (!M) return [x, y, z];
    return [M[0] * x + M[1] * y + M[2] * z + T[0], M[3] * x + M[4] * y + M[5] * z + T[1], M[6] * x + M[7] * y + M[8] * z + T[2]];
  }
  function add(p, lo, hi) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world(i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]);
      const u = OX + w[0] - w[1], v = OY + (w[0] + w[1]) * 0.5 - w[2];
      if (u < a) a = u; if (u > c) c = u; if (v < b) b = v; if (v > d) d = v;
    }
    p.M = M; p.T = T; p.id = ++ids; p.b = [a, b, c, d];
    prims.push(p);
  }
  function planes(list, lo, hi, mat, pat) { add({ k: 0, pl: list, mat, pat }, lo, hi); }

  const S = {
    at(m, pivot, move) { // pivot を中心に回して move だけずらす。引数なしで解除
      if (!m) { M = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [0, 1, 2].map(i => p[i] + v[i] - (m[i * 3] * p[0] + m[i * 3 + 1] * p[1] + m[i * 3 + 2] * p[2]));
    },
    box(x, y, z, hx, hy, hz, mat, pat) {
      planes([1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z],
        [x - hx, y - hy, z - hz], [x + hx, y + hy, z + hz], mat, pat);
    },
    prism(axis, a0, a1, pts, mat, pat) { // 凸多角形を axis 方向に押し出す（0:x軸 1:y軸 2:z軸）
      const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2, list = [], lo = [0, 0, 0], hi = [0, 0, 0];
      let mu = 0, mv = 0;
      for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
      for (let n = 0; n < pts.length; n++) {
        const p = pts[n], q = pts[(n + 1) % pts.length];
        let a = q[1] - p[1], b = p[0] - q[0];
        const l = Math.hypot(a, b);
        if (l < 1e-6) continue;
        a /= l; b /= l;
        if (a * (mu - p[0]) + b * (mv - p[1]) > 0) { a = -a; b = -b; }
        const pl = [0, 0, 0, a * p[0] + b * p[1]];
        pl[i] = a; pl[j] = b;
        list.push(...pl);
      }
      const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
      top[axis] = 1; bot[axis] = -1;
      list.push(...top, ...bot);
      lo[axis] = a0; hi[axis] = a1;
      lo[i] = Math.min(...pts.map(p => p[0])); hi[i] = Math.max(...pts.map(p => p[0]));
      lo[j] = Math.min(...pts.map(p => p[1])); hi[j] = Math.max(...pts.map(p => p[1]));
      planes(list, lo, hi, mat, pat);
    },
    pyr(x, y, z, h, r, mat, pat) { // 四角すい
      const l = Math.hypot(h, r), a = h / l, b = r / l, d = a * r + b * z;
      planes([a, 0, b, d + a * x, -a, 0, b, d - a * x, 0, a, b, d + a * y, 0, -a, b, d - a * y, 0, 0, -1, -z],
        [x - r, y - r, z], [x + r, y + r, z + h], mat, pat);
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const r = Math.max(r0, r1);
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [x - r, y - r, z0], [x + r, y + r, z1]);
      if (!M) {
        const b = prims[prims.length - 1].b, w = r * 1.415;
        b[0] = OX + x - y - w; b[2] = OX + x - y + w;
        b[1] = OY + (x + y) * 0.5 - z1 - r1 * 0.71; b[3] = OY + (x + y) * 0.5 - z0 + r0 * 0.71;
      }
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { // 楕円体
      add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, [x - rx, y - ry, z - rz], [x + rx, y + ry, z + rz]);
      if (!M) {
        const b = prims[prims.length - 1].b, w = Math.hypot(rx, ry), h = Math.hypot(rx / 2, ry / 2, rz);
        const u = OX + x - y, v = OY + (x + y) * 0.5 - z;
        b[0] = u - w; b[2] = u + w; b[1] = v - h; b[3] = v + h;
      }
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点の列に沿って球を並べる（腕・枝・ひも）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
      }
    },
    sheet(x0, x1, z0, z1, wave, mat, pat) { // y＝wave(x,z) の波打つ布
      let lo = 1e9, hi = -1e9;
      for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) {
        const y = wave(x0 + (x1 - x0) * i / 8, z0 + (z1 - z0) * j / 8);
        lo = Math.min(lo, y); hi = Math.max(hi, y);
      }
      add({ k: 4, q: [x0, x1, z0, z1], wave, mat, pat }, [x0, lo - 1, z0], [x1, hi + 1, z1]);
    },
    solid(fn, lo, hi, mat, pat) { // fn(x,y,z)<=0 が中身の自由な立体（回転は水平のみ）
      add({ k: 5, fn, z0: lo[2], z1: hi[2], mat, pat }, lo, hi);
    },
    line(a, b, color, bias) { // 奥行きを考えた1ドットの線
      prims.push({ k: 3, a: world(a[0], a[1], a[2]), b: world(b[0], b[1], b[2]), c: ink(color), bias: bias === undefined ? 1.5 : bias, id: ++ids });
    },
    path(pts, color, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], color, bias); },
    dot(x, y, z, color, du, dv) { // 手前に重ねる粒
      const w = world(x, y, z);
      over.push(Math.floor(OX + w[0] - w[1]) + (du || 0), Math.floor(OY + (w[0] + w[1]) * 0.5 - w[2]) + (dv || 0), ink(color));
    },
    spark(x, y, z, r, color) {
      S.dot(x, y, z, "#ffffff");
      for (let k = 1; k <= r; k++) { S.dot(x, y, z, color, k, 0); S.dot(x, y, z, color, -k, 0); S.dot(x, y, z, color, 0, k); S.dot(x, y, z, color, 0, -k); }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s = 0;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || (D < 0 && A > 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let sa = (-B - sq) / A, sb = (-B + sq) / A, za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      if (za > zb) { const w = za; za = zb; zb = w; }
      const flare = A < 0; // 視線より急に広がる皿型は、解の外側が中身になる
      if (flare ? D < 0 || zb >= sb || zb <= sa : sb >= zb && zb >= Math.max(sa, za)) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (flare ? sa < za : sb >= zb || sb < Math.max(sa, za)) return false;
        s = flare ? sa : sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      const q = p.q, w = p.wave;
      for (let i = 0; i < 5; i++) s = w(X0 + s, s) - Y0;
      const x = X0 + s;
      if (x < q[0] || x > q[1] || s < q[2] || s > q[3] || Math.abs(Y0 + s - w(x, s)) > 0.7) return false;
      const a = w(x + 0.5, s) - w(x - 0.5, s), b = w(x, s + 0.5) - w(x, s - 0.5), l = Math.hypot(a, 1, b);
      hnx = -a / l; hny = 1 / l; hnz = -b / l;
    } else {
      const f = p.fn, top = (p.z1 - oz) / dz, bot = (p.z0 - oz) / dz;
      let found = false;
      for (s = top; s >= bot; s -= 0.8) if (f(ox + s * dx, oy + s * dy, oz + s * dz) <= 0) { found = true; break; }
      if (!found) return false;
      if (s === top) { hnx = 0; hny = 0; hnz = 1; }
      else {
        let lo = s, hi = s + 0.8;
        for (let i = 0; i < 3; i++) { const md = (lo + hi) / 2; if (f(ox + md * dx, oy + md * dy, oz + md * dz) <= 0) lo = md; else hi = md; }
        s = lo;
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
        const a = f(x + 0.3, y, z) - f(x - 0.3, y, z), b = f(x, y + 0.3, z) - f(x, y - 0.3, z), c = f(x, y, z + 0.3) - f(x, y, z - 0.3);
        const l = Math.hypot(a, b, c) || 1;
        hnx = a / l; hny = b / l; hnz = c / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function stroke(p) {
    const a = p.a, b = p.b;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - b[1] - a[0] + a[1]), Math.abs((b[0] + b[1] - a[0] - a[1]) / 2 - b[2] + a[2]))));
    for (let i = 0; i <= n; i++) {
      const k = i / n, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, z = a[2] + (b[2] - a[2]) * k;
      const u = Math.floor(OX + x - y), v = Math.floor(OY + (x + y) * 0.5 - z);
      if (u < 2 || v < 2 || u > size - 3 || v > size - 3) continue;
      const j = v * size + u, d = x + y + z + p.bias;
      if (d <= dep[j]) continue;
      col[j] = p.c; lin[j] = p.c; dep[j] = d; oid[j] = p.id;
    }
  }

  function paint() {
    for (const p of prims) {
      if (p.k === 3) { stroke(p); continue; }
      const b = p.b, m = p.M;
      const xa = Math.max(2, Math.floor(b[0])), xb = Math.min(size - 3, Math.ceil(b[2]));
      const ya = Math.max(2, Math.floor(b[1])), yb = Math.min(size - 3, Math.ceil(b[3]));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
          if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx, ny, nz)];
          lin[i] = r[0];
        }
      }
    }
  }

  function compose() {
    for (let i = 0; i < len; i++) {
      const c = col[i];
      if (c) {
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : c;
      } else {
        px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
      }
    }
    for (let k = 0; k < over.length; k += 3) {
      const x = over[k], y = over[k + 1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = over[k + 2];
    }
  }

  const OY = 62, EDGE = 5;
  const wood = ramp("#a9562a"), bam = ramp("#e4b63e", 0.5), node = ramp("#a87818", 0.5), hole = ramp("#5a3410", 0.4), band = ramp("#9c3428");
  const tubes = [[-13, 4.2, 33], [-3.5, 3.7, 30], [5, 3.2, 27], [13, 2.8, 24]];

  function still(S) {}

  function move(f, a, S) {
    const dx = Math.sin(a * 4) * 2.4, lag = Math.sin(a * 4 - 1.3) * 1.6;
    // 下の受け木
    S.box(dx * 0.4, 0, 3, 24, 5, 3, wood);
    for (const x of [-20, 20]) {
      S.chain([[x + dx * 0.4, 0, 5], [x + dx, 0, 42]], 1.9, 1.7, wood, null, 1);
    }
    S.box(dx, 0, 41, 23.5, 2, 2, wood);
    for (const x of [-20, 20]) S.ball(x + dx, 1.5, 41, 1.6, hole);
    tubes.forEach(([x, r, top]) => {
      const bx = x + dx * 0.5 + lag * 0.7;
      S.line([x + dx, 2.2, 40], [bx, 2, top], "#5a2c18", 3);
      S.cyl(bx, 0, 8, top - 9, r, r, bam, (lx, ly, lz) => (lz < 10.5 ? band : Math.abs(lz - 15) < 0.7 ? node : bam));
      // 斜めに切った共鳴口
      S.cyl(bx, 0, top - 9, top, r, r, bam, (lx, ly, lz, nx, ny, nz) => {
        const open = (lx - bx) + ly;
        if (open > -r * 0.2) return nz > 0.5 ? hole : lz < top - 9 + (r - open * 0.5) * 0.8 ? bam : hole;
        return nz > 0.5 ? node : bam;
      });
      S.line([bx - r * 0.7, r * 0.75 + 0.4, 12], [bx - r * 0.7, r * 0.75 + 0.4, top - 11], "#fff6c8", 2);
    });
    const cols = ["#ff6a58", "#3fa8ff", "#ffcb3d", "#5cd47a"];
    for (let i = 0; i < 4; i++) {
      const p = (f / 24 + i * 0.25) % 1;
      if (p > 0.85) continue;
      const s = i % 2 ? 1 : -1, u = s * (27 + p * 6), x = u / 2, y = -u / 2, z = 17 + p * 13 + (i > 1 ? -12 : 0);
      for (const [du, dv] of [[0, 3], [1, 3], [0, 4], [1, 4], [2, 3], [2, 2], [2, 1], [2, 0], [3, 1]]) S.dot(x, y, z, cols[i], du - 2, dv - 2);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    if (!baked) {
      prims = []; ids = 0; M = null;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      still(S);
      paint();
      bcol.set(col); blin.set(lin); bdep.set(dep); boid.set(oid);
      stillIds = ids; baked = true;
    }
    col.set(bcol); lin.set(blin); dep.set(bdep); oid.set(boid);
    prims = []; over = []; ids = stillIds; M = null;
    move(f, f * TAU / N, S);
    paint();
    compose();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return angklung_iso;
}
]);
