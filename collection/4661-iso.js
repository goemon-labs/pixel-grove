window.pixelBatch("4661-iso",[
function(){
const surgical_robot_iso = (() => {
  // 手術支援ロボット　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const K = 0.782, OX = 42, OY = 64;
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

  const SHELL = pal(["#7c84a8", "#a8b0cc", "#d2d8ea", "#eef2fa", "#ffffff"]);
  const DRAPE = pal(["#0e4648", "#166464", "#228882", "#38aca0", "#6cd4c4"]);
  const STEEL = pal(["#3a4258", "#596582", "#8290ac", "#b4c0d6", "#e6eefa"]);
  const DARK = pal(["#14101c", "#251c30", "#382c48", "#50426a", "#8676a8"]);
  const GOLD = pal(["#8a4a14", "#c07a1c", "#eaa92a", "#ffd54a", "#fff3a8"]);
  const SKIN = pal(["#a85a4a", "#d4856a", "#efac86", "#fdcca4", "#ffe6c8"]);
  function joint(q, r, lit) {
    S.ball(q[0], q[1], q[2], r, SHELL, (x, y, z) => ((x - q[0]) + (y - q[1]) + (z - q[2]) * 0.6 > r * 1.25 ? flat(lit ? "#8ef0ff" : "#2b79c4") : SHELL));
    S.dot(q[0] + r * 0.4, q[1] + r * 0.6, q[2] + r * 0.6, "#ffffff", 3);
  }
  function build(f, p) {
    // 手術台
    S.box(2, 2, 3, 10, 8, 3, STEEL);
    S.box(2, 2, 10, 18, 14, 4, DRAPE);
    S.box(2, 2, 14.8, 19, 15, 1, DRAPE);
    S.cyl(4, 4, 15.8, 16.4, 8, 8, SKIN, (x, y) => (Math.hypot(x - 4, y - 4) > 6 ? DRAPE : Math.abs(x - y) < 0.8 && Math.hypot(x - 4, y - 4) < 4 ? flat("#a85a4a") : SKIN));
    // 本体の柱と天板
    S.box(-25, 4, 3, 6, 6, 3, SHELL);
    S.box(-25, 4, 29, 3.5, 3.5, 24, SHELL);
    S.xf(Rz(-0.15), [-11, 2, 55]);
    S.box(-11, 2, 55, 17, 5, 3.6, SHELL);
    S.xf();
    S.cyl(-2, -2, 49, 53, 7, 9, DARK);
    for (let i = 0; i < 4; i++) S.dot(-19 + i * 4, 8.6 - i * 0.6, 55, (f + i * 6) % 24 < 12 ? "#8ef0ff" : "#2b79c4", 14);
    const d1 = Math.sin(p), d2 = Math.sin(p + 2.1), d3 = Math.sin(p + 4.2);
    const arms = [
      [[-7, 4, 51], [-13 + 2 * d1, 16, 40 + 2 * d1], [-4 + 2 * d1, 12 + d2, 30], [1 + 2 * d1, 6, 21 + d2]],
      [[4, -7, 51], [17 + 2 * d3, -12, 40 + 2 * d2], [13 + 2 * d3, -1 + d3, 30], [8 + d3, 3, 21 + d1]],
      [[1, 1, 49], [7 + 2 * d2, 7, 45 + d2], [6 + d2, 6 + d2, 35 + 2 * d3], [5 + d2, 5 + d2, 27 + 2 * d3]]
    ];
    arms.forEach(([s, e, w, tip], i) => {
      S.tube([s, e], 2.8, 2.5, SHELL);
      S.tube([e, w], 2.3, 2, SHELL);
      S.tube([w, tip], 1, 1, STEEL);
      joint(s, 3.4, (f + i * 8) % 24 < 12);
      joint(e, 4, (f + i * 8 + 6) % 24 < 12);
      joint(w, 3, (f + i * 8 + 12) % 24 < 12);
    });
    const open = 1.5 + 1.5 * Math.sin(p * 3);
    const a = arms[0][3], b = arms[1][3], c = arms[2][3];
    S.tube([a, [a[0] + 3 + open, a[1] - 1, a[2] - 4.5]], 0.9, 0.7, STEEL);
    S.tube([a, [a[0] + 1, a[1] - 3 - open, a[2] - 4.5]], 0.9, 0.7, STEEL);
    S.tube([b, [b[0] - 3 - open, b[1] + 1, b[2] - 4.5]], 1, 0.8, GOLD);
    S.tube([b, [b[0] - 1, b[1] + 3 + open, b[2] - 4.5]], 1, 0.8, GOLD);
    S.cyl(c[0], c[1], c[2] - 4, c[2] + 1, 2.6, 2.6, DARK);
    S.dot(c[0] + 2, c[1] + 2, c[2] - 3, "#d8fbff", 3);
    for (let k = 1; k < 5; k++) { S.dot(c[0] - k * 0.6, c[1] + k * 0.6, c[2] - 4 - k, "#8ef0ff", 8); S.dot(c[0] + k * 0.6, c[1] - k * 0.6, c[2] - 4 - k, "#8ef0ff", 8); }
    for (const x of [-10, -6]) S.dot(x, 17.2, 10, (f % 16 < 8) === (x < -8) ? "#8ef0ff" : "#2b79c4", 2);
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
return surgical_robot_iso;
},
function(){
const afro_hair_iso = (() => {
  // アフロヘア　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const K = 0.81, OX = 40, OY = 66;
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

  const HAIR = pal(["#1e0e0c", "#361a12", "#52281a", "#743a22", "#9c5630"]);
  const SKIN = pal(["#a85a4a", "#d4856a", "#efac86", "#fdcca4", "#ffe6c8"]);
  const SHIRT = pal(["#124c5c", "#1c6a7a", "#2a92a0", "#44b8c0", "#80dcd8"]);
  const GOLD = pal(["#8a4a14", "#c07a1c", "#eaa92a", "#ffd54a", "#fff3a8"]);
  function curls(x, y, z) {
    const h = Math.sin(x * 1.15 + z * 0.4) * Math.sin(y * 1.15 - z * 0.5) * Math.sin(z * 1.25 + x * 0.3);
    return h > 0.28 ? pal(["#361a12", "#52281a", "#743a22", "#9c5630", "#c87a44"]) : h < -0.28 ? pal(["#1e0e0c", "#1e0e0c", "#361a12", "#52281a", "#743a22"]) : HAIR;
  }
  function build(f, p) {
    const b = Math.sin(p * 2) * Math.exp(-((f % 24) / 14));
    const sq = b * 0.13, cz = 44 - sq * 12, R = 19 * (1 + sq), H = 18 * (1 - sq);
    S.xf(Rz(-0.42));
    // 肩と首
    S.frustum(0, 0, 0, 8, 14, 9, 12, 7, SHIRT);
    S.ell(0, 0, 8, 13, 8, 3, SHIRT);
    S.cyl(0, 1, 9, 17, 4.5, 4.5, SKIN);
    // 顔
    const fy = 6, fz = 27 - sq * 6;
    S.ball(0, fy, fz, 12.5, SKIN);
    for (const s of [-1, 1]) S.ell(s * 12.4, fy - 1, fz - 1, 2.2, 2.6, 3.4, SKIN);
    // ふくらんだ巻き毛（顔の前は空ける）
    const face = (x, y, z) => y > 1 && z < cz - 1 && Math.abs(x) < 15;
    S.group(() => {
      S.ell(0, -2, cz, R * 0.92, R * 0.92, H * 0.92, HAIR, (x, y, z) => (face(x, y, z) ? null : curls(x, y, z)));
      const n = 46;
      for (let i = 0; i < n; i++) {
        const v = 1 - 2 * (i + 0.5) / n, a = i * 2.39996, r = Math.sqrt(1 - v * v);
        const x = R * 0.86 * r * Math.cos(a), y = -2 + R * 0.86 * r * Math.sin(a), z = cz + H * 0.88 * v;
        if ((y > 1 && z < cz + 3) || z < cz - 11) continue;
        S.ball(x, y, z, 5.6, HAIR, curls);
      }
      for (let i = 0; i < 6; i++) S.ball(-10 + i * 4, fy + 8 - Math.abs(i - 2.5) * 0.7, fz + 10.4 - Math.abs(i - 2.5) * 0.5, 3.4, HAIR, curls);
    });
    // 目・眉・口
    const blink = (f + 12) % 24 < 3;
    for (const s of [-1, 1]) {
      if (blink) S.line([s * 2.6, fy + 12.6, fz], [s * 6.4, fy + 11.4, fz], "#251728", 4);
      else {
        S.ell(s * 4.6, fy + 11.6, fz, 1.5, 1.2, 2.2, flat("#251728"));
        S.dot(s * 4.6 - 0.6, fy + 12.8, fz + 1.2, "#ffffff", 4);
      }
      S.line([s * 2.4, fy + 12, fz + 4.4], [s * 7, fy + 10.6, fz + 4.4], "#52281a", 4);
      S.dot(s * 7.4, fy + 10.2, fz - 4, "#ff8a72", 3); S.dot(s * 8.2, fy + 9.6, fz - 4, "#ff8a72", 3);
    }
    S.dot(0, fy + 12.6, fz - 2.6, "#d4856a", 4);
    S.path([[-3, fy + 11.6, fz - 5.6], [-1, fy + 12, fz - 7], [1, fy + 12, fz - 7], [3, fy + 11.6, fz - 5.6]], "#a31a2c", 4);
    // 挿した黄色い櫛
    const kx = R * 0.78, ky = -R * 0.4, kz = cz + H * 0.78;
    S.tube([[kx - 8, ky - 2, kz + 7], [kx + 5, ky + 2, kz + 1]], 2.2, 2.2, GOLD);
    S.lift(6, () => {
      for (let i = 0; i < 5; i++) {
        const u = i / 4, x = kx - 7 + u * 11, y = ky - 1.6 + u * 3.4, z = kz + 6 - u * 5;
        S.tube([[x, y, z], [x - 3, y + 1, z - 6]], 0.8, 0.7, GOLD);
      }
    });
    S.xf();
    if (f % 24 < 10) S.spark(-18, 14, 56, 2, "#ffd54a");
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
return afro_hair_iso;
},
function(){
const chinese_ring_puzzle_iso = (() => {
  // 知恵の輪　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const K = 0.895, OX = 43, OY = 61;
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

  const SILVER = pal(["#3a4464", "#63709a", "#97a6c8", "#cdd8ee", "#ffffff"]);
  const PEWTER = pal(["#4c3a50", "#7a627a", "#ab909c", "#dcc4c0", "#fff4e4"]);
  // 切れ目のある長円の金具。端は内側へ曲がって丸玉で止まる
  function outline(dir) {
    const pts = [[dir * 5, 4, 0], [dir * 7, 9, 0]];
    for (let i = 0; i <= 28; i++) {
      const a = 0.6 + i / 28 * (TAU - 1.2);
      pts.push([dir * Math.cos(a) * 15, Math.sin(a) * 13, 0]);
    }
    pts.push([dir * 7, -9, 0], [dir * 5, -4, 0]);
    return pts;
  }
  function piece(c, tilt, dir, mat, turn) {
    S.xf(mul(Rz(turn), Rx(tilt)), [0, 0, 0], c);
    const pts = outline(dir);
    S.tube(pts, 3, 3, mat);
    for (const q of [pts[0], pts[pts.length - 1]]) S.ball(q[0], q[1], q[2], 4, mat);
    S.xf();
  }
  function build(f, p, t) {
    const ease = u => u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u);
    const twist = ease((t - 0.18) / 0.2) - ease((t - 0.78) / 0.18);
    const sep = ease((t - 0.36) / 0.16) - ease((t - 0.66) / 0.16);
    const wig = t < 0.18 ? 0.14 * Math.sin(t / 0.18 * TAU * 2) : 0;
    const d = 9 + sep * 8, h = 3 * twist;
    // 片方は寝かせ、もう片方は立てて噛み合わせる
    piece([-d, 0, 24 - h], wig - twist * 0.6, -1, SILVER, 0);
    piece([d, 0, 24 + h], Math.PI / 2 - wig + twist * 0.6, 1, PEWTER, twist * 0.35);
    if (sep > 0.9) { S.spark(-10, 10, 46, f % 8 < 4 ? 3 : 2, "#ffd54a"); S.spark(10, -10, 4, f % 8 < 4 ? 1 : 2, "#ffd54a"); }
    else if (twist > 0.3 && f % 6 < 3) { S.spark(-10, 10, 48, 1, "#cdd8ee"); S.spark(10, -10, 2, 1, "#cdd8ee"); }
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
return chinese_ring_puzzle_iso;
},
function(){
const home_beer_server_iso = (() => {
  // 家庭用ビールサーバー　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const K = 0.81, OX = 38, OY = 58;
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

  const GLOSS = pal(["#0c0a14", "#181424", "#282236", "#433a58", "#8c84ac"]);
  const DARK = pal(["#14101c", "#251c30", "#382c48", "#50426a", "#8676a8"]);
  const STEEL = pal(["#3a4258", "#596582", "#8290ac", "#b4c0d6", "#e6eefa"]);
  const GOLD = pal(["#8a4a14", "#c07a1c", "#eaa92a", "#ffd54a", "#fff3a8"]);
  const BEER = pal(["#9a5208", "#cc7a0c", "#eea418", "#ffc830", "#ffe878"]);
  const GLASS = pal(["#7aa0c4", "#9cc0e0", "#d0ecfc", "#e8f8ff", "#ffffff"]);
  const FOAM = pal(["#c8b48c", "#e8dcc0", "#fff6e0", "#ffffff", "#ffffff"]);
  function build(f, p, time) {
    const t = (time + 0.6) % 1;
    const fill = t < 0.84 ? t / 0.84 : 1 - (t - 0.84) / 0.16;
    const pour = t < 0.84;
    const level = 8 + 17 * fill;
    // 台と本体
    S.box(2, 0, 1.5, 24, 13, 1.5, DARK);
    S.box(-13, -1, 24, 10, 11, 21, GLOSS);
    S.box(-13, -1, 46, 9, 10, 1, GLOSS);
    S.cyl(-13, -1, 47, 49.5, 7, 6, STEEL);
    S.line([-21, 10.2, 8], [-21, 10.2, 41], "#8c84ac", 2);
    S.line([-19, 10.2, 30], [-19, 10.2, 41], "#dadfee", 2);
    // 前面の飾り板と灯り
    S.box(-12, 10.4, 29, 6, 0.8, 9, STEEL);
    S.disc("y", 11, 12, -12, 29, 4, GOLD);
    S.dot(-13.5, 12.4, 30.5, "#ffffff", 3); S.dot(-12.5, 12.4, 31.5, "#ffffff", 3);
    S.box(-14, 10.6, 14, 1.4, 0.8, 1.4, flat(pour ? "#8ef0ff" : "#2b79c4"));
    S.box(-9, 10.6, 14, 1.4, 0.8, 1.4, flat("#f4524a"));
    // 注ぎ口とレバー
    S.tube([[-4, 0, 39], [6, 0, 40], [10, 0, 37], [10, 0, 33]], 3, 2.2, STEEL);
    const lv = pour ? 3.5 : -2;
    S.tube([[3, 0, 42], [3 + lv, 0, 51]], 1.5, 1.5, STEEL);
    S.ell(3 + lv * 1.2, 0, 54, 3, 3, 4, DARK);
    // ジョッキ
    S.tube([[18, -3, 21], [24, -7, 19], [24, -7, 11], [18, -3, 8]], 2.4, 2.4, GLASS);
    S.cyl(11, 2, 3, 27, 9, 9.6, GLASS, (x, y, z) => {
      if (z < 6 || z > level) return GLASS;
      return Math.abs(Math.atan2(y - 2, x - 11) - 1.9) < 0.14 ? flat("#fff6c0") : BEER;
    });
    for (let i = 0; i < 9; i++) {
      const u = (f / 24 + hash(i + 4)) % 1, a = -0.1 + hash(i) * 1.8, z = 7 + u * (level - 8);
      S.dot(11 + 9.8 * Math.cos(a), 2 + 9.8 * Math.sin(a), z, "#fff6c0", 2);
    }
    if (pour) S.tube([[10, 0, 33], [10.6, 1, level]], 1.5, 1.3, BEER);
    // もこもこの泡
    const foam = 0.35 + 0.65 * fill;
    S.group(() => {
      S.cyl(11, 2, level, level + 2, 9.6, 9.6, FOAM);
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6, w = Math.sin(p * 3 + i * 2) * 0.5;
        S.ball(11 + 5.6 * Math.cos(a), 2 + 5.6 * Math.sin(a), level + 1.6 + foam * (i % 2) * 2 + w, 2 + 2.2 * foam, FOAM);
      }
      S.ball(11, 2, level + 2 + 2 * foam, 3 + 2.4 * foam, FOAM);
      if (fill > 0.75) S.ell(17.6, 9, level - 0.6, 2.4, 2.4, 3.6, FOAM);
    });
    if (!pour) S.spark(22, -2, 40, 2, "#fff3a8");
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
return home_beer_server_iso;
},
function(){
const root_beer_float_iso = (() => {
  // ルートビアフロート　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const K = 0.932, OX = 30, OY = 62;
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

  const RED = pal(["#6e1020", "#a31a2c", "#d42e36", "#f4524a", "#ff8a72"]);
  const WHITE = pal(["#8f93b4", "#b8bdd6", "#dadfee", "#f2f4fb", "#ffffff"]);
  const SODA = pal(["#1e0a0c", "#3a1410", "#5c2416", "#84381c", "#b85c2a"]);
  const VANILLA = pal(["#c89a5c", "#e8c884", "#fbe4ac", "#fff4d0", "#fffdf0"]);
  const FOAM = pal(["#b88458", "#d8ac7c", "#f0d0a4", "#fce8c8", "#fff8ea"]);
  const ICE = pal(["#6a90b8", "#9cc4e0", "#cce8f8", "#e8f8ff", "#ffffff"]);
  function build(f, p) {
    // 厚い取っ手
    S.tube([[10, -10, 27], [18, -18, 27], [21, -21, 19], [18, -18, 9], [10, -10, 8]], 3.4, 3.4, ICE);
    // ジョッキと中の炭酸
    S.cyl(0, 0, 0, 5, 16.4, 16, ICE);
    S.cyl(0, 0, 5, 32, 15, 15, SODA, (x, y, z) => {
      const a = Math.atan2(y, x);
      if (z > 30) return ICE;
      if (Math.abs(a - 1.75) < 0.09 && z > 8 && z < 27) return flat("#ffffff");
      if (Math.abs(Math.sin(a * 4.5)) < 0.16 && z < 27) return pal(["#3a1410", "#5c2416", "#84381c", "#b85c2a", "#e8a868"]);
      return SODA;
    });
    // 霜と昇る泡
    for (let i = 0; i < 30; i++) {
      const a = -0.6 + hash(i + 31) * 2.8, z = hash(i + 61) < 0.5 ? 3 + hash(i) * 5 : 23 + hash(i) * 7;
      S.dot(15.6 * Math.cos(a), 15.6 * Math.sin(a), z, i % 3 ? "#ffffff" : "#cce8f8", 2);
    }
    for (let i = 0; i < 14; i++) {
      const u = (f / (i % 2 ? 24 : 48) + hash(i + 11)) % 1, a = -0.2 + hash(i + 2) * 2;
      S.dot(15.2 * Math.cos(a), 15.2 * Math.sin(a), 7 + u * 20, i % 3 ? "#e8a868" : "#fff0d0", 2);
    }
    // ストロー
    const tip = [15, -9, 59];
    S.tube([[3, -2, 30], [11, -7, 52], tip], 2.2, 2.2, RED, (x, y, z) => (((z + 100) % 7) < 2.4 ? WHITE : RED));
    // バニラの丸玉
    const bob = Math.sin(p);
    S.group(() => {
      S.ball(-2, 1, 40 + bob, 10.5, VANILLA);
      for (let i = 0; i < 9; i++) { const a = i * TAU / 9; S.ball(-2 + 8.6 * Math.cos(a), 1 + 8.6 * Math.sin(a), 34.5 + bob + (i % 2), 3, VANILLA); }
    });
    for (const [x, y, z] of [[2, 9, 44], [6, 6, 41], [-3, 8, 47], [7, 2, 46], [0, 3, 50]]) S.dot(x, y, z + bob, "#c89a5c", 4);
    // 盛り上がる泡
    S.group(() => {
      for (let i = 0; i < 13; i++) {
        const a = i * TAU / 13, g = 0.5 + 0.5 * Math.sin(p * 2 + i * 1.9);
        S.ball(12 * Math.cos(a), 12 * Math.sin(a), 31.5 + g * 2.4, 2.8 + g * 1.6, FOAM);
      }
      S.ell(3, 14.4, 28 - Math.sin(p), 2.6, 2, 4 + Math.sin(p), FOAM);
      S.ell(14.4, 4, 29 - Math.sin(p + 2) * 0.8, 2, 2.4, 3 + Math.sin(p + 2), FOAM);
    });
    for (let i = 0; i < 6; i++) {
      const u = (f / 24 + i / 6) % 1, s = [-22, -19, -25, 23, 26, 20][i];
      if (u < 0.7) S.spark(s / 2, -s / 2, 34 + u * 16, 0, "#f0d0a4");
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
return root_beer_float_iso;
},
function(){
const herbarium_bottle_iso = (() => {
  // ハーバリウム　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const K = 0.819, OX = 40, OY = 63;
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

  const OIL = pal(["#c89a3c", "#e8c468", "#f8e090", "#fff0b4", "#fffbe0"]);
  const GLASS = pal(["#7aa0c4", "#9cc0e0", "#d0ecfc", "#e4f6ff", "#ffffff"]);
  const WOOD = pal(["#4a2618", "#6e3b20", "#97562b", "#bd7a3c", "#e0a45c"]);
  const GOLD = pal(["#8a4a14", "#c07a1c", "#eaa92a", "#ffd54a", "#fff3a8"]);
  const BLUE = pal(["#1c2a66", "#2b479c", "#3f70cc", "#62a2ec", "#a8d6ff"]);
  const ORANGE = pal(["#8a2e14", "#c04a18", "#ea7020", "#ff9c32", "#ffc86a"]);
  const LEAFY = pal(["#1e4024", "#2c5a30", "#478a3c", "#74b450", "#a8d878"]);
  function build(f, p, t) {
    // 角瓶
    const sx = -30 + t * 74;
    S.box(0, 0, 1.5, 13, 13, 1.5, GLASS);
    S.box(0, 0, 24, 12, 12, 21, OIL, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return GLASS;
      const u = (x - y) * 0.7 + z * 0.5 - 8;
      if (z > 42) return GLASS;
      return Math.abs(u - sx) < 2 ? flat("#fffbe0") : OIL;
    });
    S.frustum(0, 0, 45, 51, 12, 12, 6, 6, GLASS);
    S.cyl(0, 0, 51, 54, 5.6, 5.6, GLASS);
    S.cyl(0, 0, 54, 56.5, 7, 7, GOLD);
    S.cyl(0, 0, 56.5, 63, 5.8, 6.4, WOOD);
    // 油に浮かぶ花（ガラス越しに手前へ描く）
    const d = k => 1.6 * Math.sin(p + k);
    S.lift(40, () => {
      const stems = [[[-4, 6, 4], [-10, 8, 20], [-2 + d(0), 9, 36]], [[0, 8, 4], [6, 8, 16], [9 + d(1), 4 - d(1), 28]], [[6, 2, 4], [2, 6, 18], [-7 + d(2), 8, 24]]];
      stems.forEach(st => {
        const path = S.bez(st[0], st[1], st[2], 12);
        S.path(path, "#2c5a30", 41);
        for (let k = 2; k < 11; k += 3) {
          const s = k % 2 ? 1 : -1, q = path[k];
          S.ell(q[0] + s * 2.4, q[1] - s * 1.4, q[2] + 0.6, 2.8, 2, 1.3, LEAFY);
        }
      });
      const flowers = [[-3, 10, 36, BLUE, "#fff3a8", 0], [10, 3, 30, ORANGE, "#6e1020", 1.4], [-8, 10, 23, ORANGE, "#6e1020", 2.6], [9, 7, 15, BLUE, "#fff3a8", 4], [-1, 11, 10, BLUE, "#fff3a8", 5]];
      flowers.forEach(([x, y, z, mat, center, k], i) => {
        const cx = x + d(k) * 0.7, cy = y - d(k) * 0.7, cz = z + 1.5 * Math.sin(p + i * 2);
        S.group(() => {
          for (let j = 0; j < 5; j++) {
            const a = j * TAU / 5 + i, u = 2.8 * Math.cos(a), v = 2.8 * Math.sin(a);
            S.ball(cx + u * 0.7, cy - u * 0.7, cz + v, 2.3, mat);
          }
        });
        S.ball(cx + 1, cy + 1, cz + 0.4, 1.6, flat(center));
      });
    });
    for (let i = 0; i < 7; i++) {
      const u = (t + hash(i + 7)) % 1, x = -9 + hash(i) * 18 + Math.sin(u * TAU);
      S.dot(x, 12.4, 6 + u * 34, "#ffffff", 50);
    }
    // ガラスの光
    S.line([-10, 12.2, 8], [-10, 12.2, 38], "#ffffff", 60);
    S.line([-8.6, 12.2, 26], [-8.6, 12.2, 38], "#ffffff", 60);
    S.line([12.2, -8, 8], [12.2, -8, 36], "#fff0b4", 3);
    S.path([[-12, 12, 45], [12, 12, 45], [12, -12, 45]], "#ffffff", 3);
    S.line([12, 12, 4], [12, 12, 44], "#fff0b4", 3);
    if (f % 24 < 8) S.spark(12, -14, 44, 2, "#fff3a8"); else S.spark(-16, 12, 18, 2, "#fff3a8");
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
return herbarium_bottle_iso;
},
function(){
const memorize_sheet_iso = (() => {
  // 暗記ペンと赤シート　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const K = 0.673, OX = 43, OY = 42;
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

  const PAPER = pal(["#b8ac94", "#d8ccb4", "#ece4d0", "#fbf6e8", "#fffdf6"]);
  const COVER = pal(["#1c2a66", "#2b479c", "#3f70cc", "#62a2ec", "#a8d6ff"]);
  const GREEN = pal(["#143d2c", "#1f6238", "#348c42", "#5cb84c", "#a0e06a"]);
  const DARK = pal(["#14101c", "#251c30", "#382c48", "#50426a", "#8676a8"]);
  const WHITE = pal(["#8f93b4", "#b8bdd6", "#dadfee", "#f2f4fb", "#ffffff"]);
  const STEEL = pal(["#3a4258", "#596582", "#8290ac", "#b4c0d6", "#e6eefa"]);
  // 紙面の模様：0=白地 1=罫線 2=文字 3=緑の塗り 4=塗られた文字
  function page(x, y) {
    if (Math.abs(x) < 1.2 || Math.abs(x) > 22 || Math.abs(y) > 15) return 0;
    const col = x < 0 ? 0 : 1, u = x < 0 ? x + 22 : x - 3, v = y + 15;
    const r = Math.floor(v / 6), m = v - r * 6;
    if (u > 19) return 0;
    const k = Math.floor((u + hash(r * 3 + col) * 3) / 5), word = ((u + hash(r * 3 + col) * 3) % 5) < 3.8;
    const marked = (r + col * 2 + k) % 3 === 1 && word;
    if (m >= 1.6 && m < 3.4 && word) return marked ? 4 : ((u * 1.3 + r) % 2 < 1.4 ? 2 : 0);
    if (m >= 0.8 && m < 4.4 && marked) return 3;
    if (m >= 4.8) return 1;
    return 0;
  }
  const INK = [PAPER, pal(["#8aa8c8", "#9cbcdc", "#b8d4ec", "#b8d4ec", "#d8ecff"]), DARK.slice(1).concat(DARK[3]), pal(["#146838", "#1e8c4c", "#2cb45c", "#2cb45c", "#5cd884"]), pal(["#0c3820", "#14401c", "#1f6238", "#1f6238", "#348c42"])];
  const RS = pal(["#8c1624", "#b02238", "#d8384c", "#e8485a", "#ff8290"]);
  const RSINK = [RS, pal(["#7a1020", "#a81c34", "#c83448", "#c83448", "#e85868"]), flat("#4a0c1c"), RS, RS];
  function build(f, p) {
    // 開いた帳面
    S.box(0, 0, 1, 26, 18.5, 1, COVER);
    S.box(-12.2, 0, 3, 11.8, 17, 1.2, PAPER, (x, y, z, nx, ny, nz) => (nz > 0.5 ? INK[page(x, y)] : (z % 1.2 < 0.5 ? PAPER.slice(0, 3).concat(PAPER[2], PAPER[2]) : PAPER)));
    S.box(12.2, 0, 3, 11.8, 17, 1.2, PAPER, (x, y, z, nx, ny, nz) => (nz > 0.5 ? INK[page(x, y)] : (z % 1.2 < 0.5 ? PAPER.slice(0, 3).concat(PAPER[2], PAPER[2]) : PAPER)));
    S.line([0, -17, 4.4], [0, 17, 4.4], "#8a7a68", 2);
    // 透ける赤い下敷き（下の模様を赤く透かす）
    const sx = -9 - 9 * Math.cos(p), gap = 4;
    S.box(sx + gap, gap - 1, 4.2 + gap, 11, 18, 0.6, RS, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return RS.slice(0, 2).concat(RS[1], RS[2], RS[2]);
      const u = x - (sx + gap), v = y - (gap - 1);
      if (Math.abs(u) > 9.8 || Math.abs(v) > 16.8) return flat("#8c1624");
      if (Math.abs(u + v * 0.6 - 4) < 0.8 || Math.abs(u + v * 0.6 - 7) < 0.5) return flat("#ff8290");
      const bx = x - gap, by = y - gap;
      return Math.abs(bx) > 24 || Math.abs(by) > 17 ? RS : RSINK[page(bx, by)];
    });
    // 緑の太ペン
    S.disc("x", -20, 9, 25, 4.2, 4.2, GREEN, (x, y, z) => (x > -12 && x < -2 && z > 2 ? WHITE : GREEN));
    S.disc("x", 9, 20, 25, 4.2, 4.6, pal(["#14401c", "#14401c", "#1f6238", "#2c7c40", "#3f9a4c"]));
    S.box(14, 25, 9.4, 6, 1, 0.7, STEEL);
    S.disc("x", -24, -20, 25, 4.2, 2.8, DARK);
    S.disc("x", -28, -24, 25, 3.2, 1.3, GREEN);
    S.line([-18, 27, 8], [7, 27, 8], "#d2ffb0", 3);
    if (f % 24 < 8) S.spark(sx + 14, -12, 14, 2, "#ffd6da");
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
return memorize_sheet_iso;
},
function(){
const kite_surf_iso = (() => {
  // カイトサーフィン　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const K = 0.756, OX = 38, OY = 55;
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

  const SEA = pal(["#12407c", "#1d64a8", "#2e8ccc", "#4eb4e4", "#86d6f4"]);
  const WHITE = pal(["#8f93b4", "#b8bdd6", "#dadfee", "#f2f4fb", "#ffffff"]);
  const SUIT = pal(["#14101c", "#251c30", "#382c48", "#50426a", "#726292"]);
  const VEST = pal(["#8a2e14", "#c04a18", "#ea7020", "#ff9c32", "#ffc86a"]);
  const SKIN = pal(["#a85a4a", "#d4856a", "#efac86", "#fdcca4", "#ffe6c8"]);
  const HAIR = pal(["#4a2618", "#6e3b20", "#97562b", "#bd7a3c", "#e0a45c"]);
  const BOARD = pal(["#166464", "#38aca0", "#a0f0e0", "#c8fff0", "#ffffff"]);
  const BANDS = [
    pal(["#6e1020", "#a31a2c", "#d42e36", "#f4524a", "#ff8a72"]),
    VEST,
    pal(["#8a4a14", "#c07a1c", "#eaa92a", "#ffd54a", "#fff3a8"]),
    pal(["#1c2a66", "#2b479c", "#3f70cc", "#62a2ec", "#a8d6ff"])
  ];
  const at = (u, d, z) => [(u + d) * 0.707, (d - u) * 0.707, z];
  function build(f, p) {
    const jump = Math.max(0, Math.sin(p)), h = 11 * jump, sway = 2 * Math.sin(p);
    // 海の一角
    S.box(0, 0, 3, 21, 21, 3, SEA, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const w = Math.sin(x * 0.34 + y * 0.12 - p * 2) + Math.sin(y * 0.3 + p);
        return w > 1.35 ? WHITE : w > 0.7 ? SEA.slice(1).concat(SEA[4]) : SEA;
      }
      const u = nx > 0.5 ? y : x;
      return z > 4.6 + 0.8 * Math.sin(u * 0.5 - p * 2) ? WHITE : z < 2 ? SEA.slice(0, 1).concat(SEA.slice(0, 4)) : SEA;
    });
    // 乗り手と板
    const base = at(-9, 4, 9 + h), P = (u, d, z) => { const q = at(u, d, z); return [base[0] + q[0], base[1] + q[1], base[2] + q[2]]; };
    const tilt = 4 * jump;
    S.tube([P(-12, 0, tilt - 0.5), P(-6, 0, -1.5 + tilt * 0.4), P(6, 0, -1.5 - tilt * 0.4), P(12, 0, -tilt)], 2.6, 2.6, BOARD);
    S.tube([P(-2, 0, 11), P(-7, 3, 7), P(-6, 0, 1)], 2.6, 1.9, SUIT);
    S.tube([P(1, 0, 11), P(6, 3, 7), P(4, 0, 1)], 2.6, 1.9, SUIT);
    S.tube([P(-1, 0, 11), P(-3, 0, 19)], 3.8, 4.2, VEST);
    S.ball(...P(-3, 0, 26), 4.8, SKIN);
    S.ball(...P(-3.6, -0.6, 28), 5, HAIR, (x, y, z) => (z > base[2] + 27.4 + (x + y - base[0] - base[1]) * 0.25 ? HAIR : null));
    S.dot(...P(-1.4, 4.8, 26.4), "#251728", 3); S.dot(...P(0.8, 4.6, 26.4), "#251728", 3);
    const bar = P(9, 2, 19);
    S.tube([P(-2, 2, 18), P(4, 4, 16), bar], 2, 1.5, SKIN);
    S.tube([P(9, 2, 15), P(9, 2, 23)], 1.1, 1.1, SUIT);
    // 三日月形の凧
    const K0 = q => at(8 + 21 * q + sway, -3, 53 - q * q * 15);
    for (let i = 0; i < 28; i++) {
      const q = -1 + (i + 0.5) / 14, mat = BANDS[[0, 1, 2, 3, 2, 1, 0][Math.floor(i / 4)]];
      const a = K0(q), w = 1 - q * q * 0.75;
      S.group(() => {
        for (let j = 0; j <= 3; j++) S.ball(a[0] + j * 1.3 * w, a[1] + j * 1.3 * w, a[2] - j * 2.5 * w, 1.4 + 1.4 * w - j * 0.2, mat);
      });
    }
    const lead = [];
    for (let i = 0; i <= 20; i++) { const a = K0(-1 + i / 10); lead.push([a[0] - 0.6, a[1] - 0.6, a[2] + 2.4]); }
    S.tube(lead, 1.3, 1.3, WHITE);
    S.line(K0(-1), [bar[0], bar[1], bar[2] + 4], "#8290ac", 8);
    S.line(K0(1), [bar[0], bar[1], bar[2] - 3], "#8290ac", 8);
    S.line(K0(-0.3), bar, "#b4c0d6", 8);
    // しぶき
    const power = 1 - jump;
    for (let i = 0; i < 18; i++) {
      const u = (f / 16 + hash(i)) % 1;
      const q = at(-16 - u * 12 + hash(i + 5) * (i % 3 ? 6 : 26), 4 + hash(i + 2) * 8, 6.5 + Math.sin(u * Math.PI) * (3 + hash(i + 9) * 9) * (0.4 + power * 0.6));
      S.dot(q[0], q[1], q[2], "#ffffff", 6);
      if (u < 0.5) { S.dot(q[0] + 0.7, q[1] - 0.7, q[2], "#86d6f4", 6); S.dot(q[0], q[1], q[2] - 1.2, "#86d6f4", 6); }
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
return kite_surf_iso;
},
function(){
const washi_stack_iso = (() => {
  // 手漉き和紙の束　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const K = 0.829, OX = 37, OY = 52;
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

  const WASHI = pal(["#c4a882", "#dcc49c", "#eedcb8", "#f8ecd0", "#fff8e6"]);
  const WASHI2 = pal(["#a88a68", "#c4a882", "#d8c098", "#e8d4ae", "#f4e6c6"]);
  const RED = pal(["#6e1020", "#a31a2c", "#d42e36", "#f4524a", "#ff8a72"]);
  const ORANGE = pal(["#8a2e14", "#c04a18", "#ea7020", "#ff9c32", "#ffc86a"]);
  const HX = 20, HY = 17;
  // もみじ形（中心からの角度で半径が変わる）
  function maple(x, y, cx, cy, r, turn) {
    const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
    if (d > r) return 0;
    const a = ((Math.atan2(dy, dx) - turn) % TAU + TAU) % TAU;
    const lobe = Math.abs(((a / (TAU / 7)) % 1) - 0.5) * 2;
    const tail = Math.abs(a - Math.PI) < 0.45 ? 0.45 : 1;
    if (d > r * (0.38 + 0.62 * lobe * lobe) * tail) return 0;
    return lobe > 0.86 && d > r * 0.15 && d < r * 0.7 ? 2 : 1;
  }
  // 耳の毛羽立ち
  function deckle(x, y, seed) {
    const ex = HX - Math.abs(x), ey = HY - Math.abs(y);
    const u = ex < ey ? y : x, side = (x > 0 ? 1 : 2) + (y > 0 ? 4 : 8);
    return Math.min(ex, ey) < hash(Math.floor(u * 0.9) + seed * 31 + side) * 2.2;
  }
  function build(f, p) {
    for (let i = 0; i < 6; i++) {
      const z = 1.2 + i * 2.6, turn = (hash(i + 4) - 0.5) * 0.14;
      S.xf(Rz(turn), [0, 0, z]);
      const mat = i % 2 ? WASHI2 : WASHI;
      S.box(0, 0, z, HX, HY, 1.1, mat, (x, y) => (deckle(x, y, i) ? null : mat));
      S.xf();
    }
    const lift = 0.5 - 0.5 * Math.cos(p), flutter = Math.sin(p * 3) * lift * 0.05;
    // 上の一枚：左奥の辺を軸にふわっとめくれる
    const a = -lift * 0.36 - flutter;
    S.xf(Ry(a), [-HX, 0, 17.4], [0, 0, 0]);
    S.box(0, 0, 17.4, HX, HY, 0.8, WASHI, (x, y) => {
      if (deckle(x, y, 7)) return null;
      let m = maple(x, y, -8, 4, 11, -0.4);
      if (m) return m > 1 ? ORANGE : RED;
      m = maple(x, y, 9, -5, 8.5, 2.2);
      if (m) return m > 1 ? flat("#ffc86a") : ORANGE;
      if (Math.abs((x + 8) - (y - 4) * 0.4) < 0.7 && y > 9 && y < 15) return RED;
      return hash(Math.floor(x * 0.8) * 17 + Math.floor(y * 0.8) * 59) < 0.07 ? WASHI2 : WASHI;
    });
    S.xf();
    // 舞う小さな紅葉
    const lz = 34 + 4 * Math.sin(p * 2), turn = p;
    S.prism("z", lz, lz + 1, [0, 1, 2, 3, 4].map(k => [9 + 5 * Math.cos(turn + k * TAU / 5), -15 + 5 * Math.sin(turn + k * TAU / 5)]), RED, (x, y) => (maple(x, y, 9, -15, 5.4, turn) ? RED : null));
    if (lift > 0.3) for (let i = 0; i < 3; i++) {
      const z = 24 + i * 4 + 2 * Math.sin(p + i);
      S.path([[22 - i * 2, -14 - i * 3, z], [25 - i * 2, -17 - i * 3, z + 1]], "#eedcb8", 6);
    }
    if (f % 24 < 8) S.spark(-6, -22, 26, 2, "#ffd54a");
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
return washi_stack_iso;
},
function(){
const sunscreen_tube_iso = (() => {
  // 日焼け止め　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const K = 0.861, OX = 30, OY = 65;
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

  const BODY = pal(["#a8a0b4", "#d4ccd8", "#f4eee8", "#fffaf2", "#ffffff"]);
  const ORANGE = pal(["#8a2e14", "#c04a18", "#ea7020", "#ff9c32", "#ffc86a"]);
  const CREAMY = pal(["#c8b498", "#efe4d0", "#fff8ea", "#ffffff", "#ffffff"]);
  const GOLD = pal(["#8a4a14", "#c07a1c", "#eaa92a", "#ffd54a", "#fff3a8"]);
  const at = (u, d, z) => [(u + d) * 0.707, (d - u) * 0.707, z];
  function build(f, p, t) {
    const out = 0.5 - 0.5 * Math.cos(p);
    // 細いボトル
    S.cyl(0, 0, 0, 4, 9.5, 10, ORANGE);
    S.cyl(0, 0, 4, 38, 11, 11, BODY, (x, y, z) => {
      if (z < 18) return z > 16.4 ? GOLD : ORANGE;
      const a = Math.atan2(y, x) - 1.15, u = a * 11, v = z - 28, d = Math.hypot(u, v);
      if (d < 4.4) {
        if ((Math.abs(Math.abs(u) - 1.6) < 0.8 && Math.abs(v - 0.8) < 0.8) || (Math.abs(v + 1.6 - u * u * 0.18) < 0.6 && Math.abs(u) < 2.4)) return flat("#6e3408");
        return GOLD;
      }
      if (d > 5.6 && d < 8 && Math.abs(Math.sin(Math.atan2(v, u) * 4)) < 0.42) return flat("#ffc62c");
      if (Math.abs(a - 0.9) < 0.07 && z > 22 && z < 35) return flat("#ffffff");
      return BODY;
    });
    S.cyl(0, 0, 38, 43, 11, 5.6, ORANGE);
    S.cyl(0, 0, 43, 47, 5.6, 5.6, ORANGE, (x, y) => (Math.abs(Math.sin(Math.atan2(y, x) * 8)) < 0.35 ? pal(["#8a2e14", "#8a2e14", "#c04a18", "#ea7020", "#ff9c32"]) : ORANGE));
    S.cyl(0, 0, 47, 50, 2.6, 2, BODY);
    // にゅっと出るクリーム
    const e = at(10 * out, 0, 50 + 7 * out);
    S.group(() => {
      S.tube(S.bez([0, 0, 50], [0, 0, 50 + 11 * out], e, 9), 2.4, 2 + out * 1.4, CREAMY);
      S.ball(e[0], e[1], e[2], 2 + 2.6 * out, CREAMY);
      S.ball(...at(10 * out + 2.4 * out, 0, 50 + 7 * out - 2.4 * out), 0.8 + 1.8 * out, CREAMY);
    });
    // 太陽
    const sun = at(24, -2, 53);
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + t * TAU / 8;
      S.tube([at(24 + 8 * Math.cos(a), -2, 53 + 8 * Math.sin(a)), at(24 + 11 * Math.cos(a), -2, 53 + 11 * Math.sin(a))], 1.3, 0.7, GOLD);
    }
    S.ball(sun[0], sun[1], sun[2], 5.6, GOLD);
    // 日差しを弾く膜
    const glow = f % 12 < 6;
    const film = glow ? pal(["#1d64a8", "#2b79c4", "#4eb4e4", "#8ef0ff", "#d8fbff"]) : pal(["#12407c", "#1d64a8", "#2b79c4", "#4eb4e4", "#8ef0ff"]);
    S.prism("x", 12, 15, [[-23, 33], [-14, 37], [-5, 33], [-6, 17], [-14, 8], [-22, 17]], film, (x, y, z, nx) => {
      if (nx < 0.9) return film;
      if (Math.abs(y + 14) > 6.6 || z > 32.5 || z < 15 + Math.abs(y + 14) * 0.9) return flat("#d8fbff");
      return Math.abs(y + 14 + (z - 24) * 0.6 - 2) < 1.4 ? flat("#ffffff") : flat(glow ? "#8ef0ff" : "#4eb4e4");
    });
    for (let i = 0; i < 3; i++) {
      const u = (t * 3 + i / 3) % 1, hu = 26 - i * 2, hz = 34 - i * 7;
      const su = 26, sz = 45;
      if (u < 0.7) {
        const k = u / 0.7, x = su + (hu - su) * k, z = sz + (hz - sz) * k;
        S.line(at(x, 0, z), at(x + 0.4, 0, z + 3), "#ffc62c", 20);
        S.dot(...at(x - 1.2, 0, z), "#fff3a8", 20);
      } else {
        const k = (u - 0.7) / 0.3;
        S.line(at(hu + k * 8, 0, hz - k * 2), at(hu + k * 8 + 2, 0, hz - k * 2 - 0.6), "#ffc62c", 20);
        S.spark(...at(hu - 2, 2, hz), 1, "#8ef0ff");
      }
    }
    if (f % 24 < 8) S.spark(...at(-18, 0, 42), 2, "#fff3a8");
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
return sunscreen_tube_iso;
}
]);
