window.pixelBatch("4651-iso",[
function(){
const bathysphere_iso = (() => {
  // 深海潜水球　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const K = 0.723, OX = 31, OY = 60;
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

  const SHELL = pal(["#1e2a40", "#324866", "#4e6c8c", "#7a9ab4", "#b8d2e0"]);
  const STEEL = pal(["#3a4258", "#596582", "#8290ac", "#b4c0d6", "#e6eefa"]);
  const GOLD = pal(["#8a4a14", "#c07a1c", "#eaa92a", "#ffd54a", "#fff3a8"]);
  const GLASS = pal(["#0f2a54", "#17508a", "#2486bc", "#62c8dc", "#d8fbff"]);
  function build(f, p) {
    const z = 26 + 2 * Math.sin(p);
    // 吊り鎖（輪を交互に向きを変えて連ねる）
    for (let i = 0; i < 4; i++) {
      const cz = z + 23 + i * 5, pts = [];
      for (let j = 0; j <= 12; j++) {
        const a = j / 12 * TAU, u = 2.6 * Math.cos(a), w = 3.4 * Math.sin(a);
        pts.push(i % 2 ? [u, -u, cz + w] : [u * 0.7, u * 0.7, cz + w]);
      }
      S.tube(pts, 1.1, 1.1, STEEL);
    }
    // 脚とそり
    for (const [x, y] of [[-9, 9], [9, -9], [10, 10]]) S.tube([[x * 0.8, y * 0.8, z - 11], [x * 1.25, y * 1.25, z - 21]], 2, 2, STEEL);
    S.box(2, 13, z - 22, 14, 2.5, 1.5, STEEL);
    S.box(13, -2, z - 22, 2.5, 13, 1.5, STEEL);
    // 本体の球と帯
    S.ball(0, 0, z, 17, SHELL, (x, y, lz) => {
      const d = lz - z + 7;
      if (Math.abs(d) < 2) return Math.abs(Math.sin(Math.atan2(y, x) * 9)) < 0.3 && Math.abs(d) < 1 ? GOLD : STEEL;
      return SHELL;
    });
    S.cyl(0, 0, z + 14, z + 20, 8, 6, STEEL);
    S.cyl(0, 0, z + 20, z + 21.5, 3.5, 3.5, GOLD);
    // 丸窓（左右の面）
    S.disc("y", 13, 18, 0, z + 1, 8.6, GOLD);
    S.disc("y", 17, 19, 0, z + 1, 5.8, GLASS, (x, y, lz) => (lz - z - 1 - x > 2.5 && lz - z - 1 - x < 5 ? flat("#d8fbff") : GLASS));
    for (let k = 0; k < 8; k++) S.dot(7.2 * Math.cos(k * TAU / 8 + 0.4), 18.2, z + 1 + 7.2 * Math.sin(k * TAU / 8 + 0.4), "#8a4a14");
    S.disc("x", 13, 17.5, -2, z + 1, 6, GOLD);
    S.disc("x", 17, 18.5, -2, z + 1, 3.8, GLASS);
    S.dot(18.8, -1, z + 3, "#ffffff");
    // 探照灯と左右に振れる光
    const a = 0.45 * Math.sin(p);
    const lx = 14, ly = -14, lz = z - 4;
    S.box(lx - 2, ly + 2, lz, 2.5, 2.5, 2, STEEL);
    S.ball(lx, ly, lz, 4, GOLD);
    S.ball(lx + 1.6, ly - 1.6, lz + 0.6, 2.4, flat("#fffde0"));
    const dir = [0.72 + a * 0.5, -0.72 + a * 0.5, -0.12];
    for (let d = 7; d < 23; d += 1.5) {
      for (let j = -3; j <= 3; j++) {
        if ((Math.round(d / 1.5) + j) % 2 && d > 11) continue;
        const w = j * d * 0.075;
        S.dot(lx + dir[0] * d, ly + dir[1] * d, lz + dir[2] * d + w, Math.abs(j) < 2 ? "#fff8b8" : "#ffdc6a", 0);
      }
    }
    // 泡
    for (let i = 0; i < 7; i++) {
      const u = (f / 48 * (i % 2 + 1) + hash(i + 3)) % 1;
      const s = [-26, -20, 24, 29, -16, 21, -30][i] + Math.sin(u * TAU * 2 + i) * 2;
      const h = z - 22 + u * 46;
      const x = s / 2, y = -s / 2;
      S.dot(x, y, h + 1, "#a8e8ff", 40); S.dot(x - 0.7, y + 0.7, h, "#ffffff", 40);
      S.dot(x + 0.7, y - 0.7, h, "#62c8dc", 40); S.dot(x, y, h - 1, "#62c8dc", 40);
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
return bathysphere_iso;
},
function(){
const noh_stage_iso = (() => {
  // 能舞台　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const K = 0.723, OX = 43, OY = 58;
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

  const WOOD = pal(["#4a2618", "#6e3b20", "#97562b", "#bd7a3c", "#e0a45c"]);
  const HINOKI = pal(["#6e3b20", "#97562b", "#bd7a3c", "#e8b868", "#f8d898"]);
  const BARK = pal(["#2c1a20", "#452a2a", "#63402f", "#85593a", "#a9794a"]);
  const PINE = pal(["#0f3326", "#19523a", "#287044", "#45944a", "#7cba58"]);
  const PANEL = pal(["#8a6438", "#b98a4e", "#d6aa66", "#ecc87e", "#f8dc98"]);
  const GOLD = pal(["#8a4a14", "#c07a1c", "#eaa92a", "#ffd54a", "#fff3a8"]);
  const STRIPES = ["#3fa25a", "#f4c232", "#d42e36", "#f2f4fb", "#6a46a8"].map(ramp);
  // 鏡板の松（x と z で描く）
  function pine(x, z) {
    for (const [cx, cz, rx, rz] of [[2, 27, 10, 4], [-6, 22, 7, 3.2], [9, 20, 6, 3], [0, 16, 6, 2.6]]) {
      const d = ((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2;
      if (d < 1) return z > cz + 0.8 ? PINE.slice(2).concat(PINE[4], PINE[4]) : PINE;
    }
    if (Math.abs(x - 1 - 2.5 * Math.sin(z * 0.22)) < 1.7 && z < 27 && z > 8) return WOOD;
    return null;
  }
  function build(f, p) {
    // 舞台の台と床板
    S.box(0, 0, 3, 18, 18, 3, WOOD, (x, y, z) => ((Math.abs(x) > 17 || Math.abs(y) > 17) ? WOOD : Math.abs((x + 32) % 7 - 3.5) < 0.6 ? flat("#2c1a20") : WOOD));
    S.box(0, 0, 7, 19, 19, 1.4, HINOKI, (x, y, z, nx, ny, nz) => (nz > 0.5 && ((y + 40) % 5) < 0.9 ? WOOD : HINOKI));
    // 鏡板（奥の松の板）
    S.box(0, -16, 22, 15, 1.5, 14, PANEL, (x, y, z, nx, ny) => (ny > 0.5 ? pine(x, z) || (((x + 40) % 6) < 0.8 ? WOOD.slice(2).concat(PANEL[3], PANEL[4]) : PANEL) : PANEL));
    // 橋掛かり
    S.box(-27, 4, 5, 10, 6, 1.4, HINOKI);
    for (const x of [-34, -26, -20]) S.box(x, 8, 2, 1, 1, 2, WOOD);
    for (const x of [-33, -26, -20]) S.box(x, 9, 9.5, 0.8, 0.8, 3.5, HINOKI);
    S.box(-27, 9, 13, 9, 0.8, 0.8, HINOKI);
    S.box(-27, -3, 18, 10, 1, 12, PANEL, (x, y, z) => (((x + 60) % 7) < 0.9 ? WOOD : PANEL));
    // 揚幕（ふわりと上がる）
    const lift = 9 * Math.max(0, Math.sin(p));
    S.box(-37, 4, (8 + lift + 29) / 2, 0.8, 6, (29 - 8 - lift) / 2, STRIPES[0], (x, y, z) => {
      const i = Math.max(0, Math.min(4, Math.floor((y + 2) / 2.4)));
      return z > 27 ? GOLD : STRIPES[i];
    });
    S.box(-37, 10.5, 19, 1.4, 1.2, 12, WOOD);
    // 四本柱
    for (const [x, y] of [[-15, -15], [15, -15], [-15, 15], [15, 15]]) {
      S.box(x, y, 27, 1.8, 1.8, 19, HINOKI);
      S.box(x, y, 9, 2.8, 2.8, 0.8, WOOD);
    }
    // 梁と反り屋根
    S.box(0, 15, 46, 18, 1.4, 1.6, WOOD);
    S.box(15, 0, 46, 1.4, 18, 1.6, WOOD);
    S.box(-15, 0, 46, 1.4, 18, 1.6, WOOD);
    S.group(() => {
      S.frustum(0, 0, 47.5, 50, 21, 21, 16, 16, BARK, (x, y, z, nx, ny, nz) => (z < 48.6 ? GOLD : ((x + y + 80) % 4) < 1 ? BARK.slice(0, 4).concat(BARK[3]) : BARK));
      S.frustum(0, 0, 50, 58, 16, 16, 11, 1.5, BARK, (x, y, z, nx, ny, nz) => {
        const u = Math.abs(nx) > Math.abs(ny) ? y : x;
        return ((u + 40) % 4) < 1 ? pal(["#2c1a20", "#2c1a20", "#452a2a", "#63402f", "#85593a"]) : BARK;
      });
    });
    S.box(0, 0, 58.5, 12, 1.8, 1.4, GOLD);
    for (const x of [-12, 12]) S.ball(x, 0, 59.5, 2.2, GOLD);
    for (const [x, y] of [[-20, 20], [20, 20], [20, -20]]) S.ball(x, y, 49, 1.6, GOLD);
    // ゆれる灯り
    [[-6, 23], [23, 4]].forEach(([x, y], i) => {
      const hot = Math.sin(p * 3 + i * 2) > 0;
      S.box(x, y, 2, 1.2, 1.2, 2.5, WOOD);
      S.box(x, y, 7, 2.6, 2.6, 3, flat(hot ? "#fff3a8" : "#ffc83a"));
      S.frustum(x, y, 10, 12.5, 3.6, 3.6, 1, 1, WOOD);
      if (hot) { S.spark(x - 3.2, y + 3.2, 8, 0, "#ffe466"); S.spark(x + 3.2, y - 3.2, 8, 0, "#ffe466"); }
    });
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
return noh_stage_iso;
},
function(){
const nemophila_iso = (() => {
  // ネモフィラの花群れ　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const K = 0.81, OX = 42, OY = 50;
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

  const WOOD = pal(["#4a2618", "#6e3b20", "#97562b", "#bd7a3c", "#e0a45c"]);
  const LEAF = pal(["#17472e", "#24703a", "#3c9a42", "#68c24c", "#a8e468"]);
  const PETAL = pal(["#2b479c", "#3f70cc", "#58a0ea", "#7cc4fa", "#a8dcff"]);
  const WHITE = pal(["#b8d4ec", "#dcecfa", "#f2f8ff", "#ffffff", "#ffffff"]);
  function build(f, p) {
    S.cyl(0, 0, 0, 4, 21, 23, WOOD);
    S.ell(0, 0, 4, 20, 20, 9, LEAF.slice(0, 3).concat(LEAF[2], LEAF[3]));
    const sway = (x, y, h) => 2.2 * Math.sin(p - (x - y) * 0.09) * h / 20;
    // 細かい葉
    for (let i = 0; i < 70; i++) {
      const a = hash(i + 1) * TAU, r = Math.sqrt(hash(i + 101)) * 22;
      const x = r * Math.cos(a), y = r * Math.sin(a), h = 6 + (1 - r / 24) * 11 * (0.5 + hash(i + 7) * 0.5);
      const d = sway(x, y, h);
      S.ell(x + d, y - d, h, i % 2 ? 3.6 : 1.5, i % 2 ? 1.5 : 3.6, 1.6, LEAF);
    }
    // 五弁の花
    const flowers = [[-13, -11, 22], [1, -15, 19], [-16, 3, 16], [-1, -1, 27], [14, -11, 16], [13, 3, 20], [-7, 12, 18], [6, 14, 15], [18, 13, 9], [-16, 17, 8], [20, -2, 9]];
    flowers.forEach(([fx, fy, h], n) => {
      const d = sway(fx, fy, h), x = fx + d, y = fy - d, z = h + Math.sin(p - (fx - fy) * 0.09 + 1.3);
      S.line([fx * 0.7, fy * 0.7, 6], [x, y, z - 1], "#3c9a42", 0);
      const R = n === 3 ? 4.4 : 3.8;
      S.group(() => {
        for (let k = 0; k < 5; k++) {
          const a = k * TAU / 5 + n * 0.5 + d * 0.06, cx = x + Math.cos(a) * R * 0.95, cy = y + Math.sin(a) * R * 0.95;
          S.ell(cx, cy, z, R * 0.82, R * 0.82, 1.4, PETAL, (lx, ly) => (Math.hypot(lx - x, ly - y) < R * 0.8 ? WHITE : PETAL));
        }
        S.ell(x, y, z + 0.6, R * 0.55, R * 0.55, 1.4, WHITE);
      });
      for (let k = 0; k < 5; k++) {
        const a = k * TAU / 5 + n * 0.5 + d * 0.06 + 0.6;
        S.dot(x + Math.cos(a) * R * 0.55, y + Math.sin(a) * R * 0.55, z + 2, "#1c2a66", 2);
      }
      S.dot(x, y, z + 2.4, "#ffd54a", 3);
    });
    S.spark(-22, 14, 30 + 2 * Math.sin(p), f % 24 < 12 ? 2 : 1, "#a8dcff");
    S.spark(14, -22, 30, f % 24 < 12 ? 1 : 2, "#a8dcff");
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
return nemophila_iso;
},
function(){
const temari_sushi_iso = (() => {
  // 手まり寿司　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const K = 0.756, OX = 40, OY = 47;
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

  const RICE = pal(["#b4aab8", "#d6ccd0", "#efe8e2", "#fdf9f0", "#ffffff"]);
  const SALMON = pal(["#b83c2c", "#e0603c", "#fa8656", "#ffa878", "#ffd0ac"]);
  const TUNA = pal(["#5e0c24", "#8c142c", "#b82236", "#dc3c46", "#ff7a72"]);
  const GREEN = pal(["#143d2c", "#1f6238", "#348c42", "#5cb84c", "#a0e06a"]);
  const EGG = pal(["#b06c12", "#e09a1c", "#ffc62c", "#ffde58", "#fff6b0"]);
  const PINK = pal(["#a23a5e", "#d45a7c", "#f48098", "#ffaab6", "#ffd6da"]);
  const BLACK = pal(["#14101c", "#1c1626", "#2a2038", "#3a2e4c", "#50426a"]);
  const RED = pal(["#6e1020", "#8a1424", "#b8202e", "#e04038", "#ff8a72"]);
  const NORI = pal(["#0c1410", "#14241c", "#1f3a2a", "#32503a", "#4a6a4c"]);
  function ball(x, y, kind, hop) {
    const z = 13 + hop, top = [SALMON, TUNA, GREEN, EGG, PINK][kind];
    S.ball(x, y, z, 7.4, RICE);
    S.ball(x, y, z + 0.6, 7.9, top, (lx, ly, lz) => {
      if (lz < z + 0.2 + 1.4 * Math.sin((lx - x - ly + y) * 0.55)) return null;
      const u = (lx - x) - (ly - y);
      if (kind === 0) return Math.abs(((u + 41) % 5.5) - 2.7) < 0.8 ? flat("#ffe4d0") : top;
      if (kind === 1) return Math.abs(u + (lz - z) - 9) < 1 ? flat("#ff9a90") : top;
      if (kind === 2) return Math.abs(u) < 0.8 || Math.abs(Math.abs(u) - (lz - z - 2)) < 0.7 ? GREEN.slice(2).concat(GREEN[4], GREEN[4]) : top;
      if (kind === 3) return Math.abs(u) < 2.6 ? NORI : top;
      return Math.abs(((u + 41) % 6) - 3) < 0.7 ? flat("#ffffff") : top;
    });
    if (kind === 2) S.ell(x, y, z + 8.8, 2.4, 2.4, 1.4, PINK);
    if (kind === 4) for (const [a, b] of [[0, 0], [2, -1], [-1, 2]]) S.ell(x + a, y + b, z + 8.8, 1.6, 1.6, 1, GREEN);
    S.dot(x - 1, y + 3, z + 7.6, "#ffffff", 3);
    S.dot(x - 2, y + 3, z + 7, "#ffffff", 3);
  }
  function build(f, p) {
    // 盆
    S.box(0, 0, 2, 22, 22, 2, BLACK, (x, y, z) => (z > 3.6 && (Math.abs(x) > 19.6 || Math.abs(y) > 19.6) ? RED : BLACK));
    for (let k = -20; k <= 20; k += 5) {
      S.dot(22.2, k, 2, "#ffd54a"); S.dot(k, 22.2, 2, "#ffd54a");
    }
    const spots = [[-10, -10, 0], [10, -10, 2], [-10, 10, 3], [0, 0, 1], [12, 11, 4]];
    spots.forEach(([x, y, kind], i) => {
      const k = (f - i * 8 + 48) % 48;
      ball(x, y, kind, k < 12 ? 7 * Math.sin(k / 12 * Math.PI) : 0);
    });
    // 薄紅の生姜と葉らん
    S.ell(16, -1, 5, 3.4, 4, 1.8, PINK);
    S.ell(15, 1, 6.6, 2.4, 3, 1.6, PINK);
    S.prism("z", 4, 5, [[-3, 12], [2, 16], [-2, 20], [-8, 18]], GREEN);
    if (f % 16 < 8) S.spark(8, -20, 26, 2, "#ffd54a"); else S.spark(-22, 6, 24, 2, "#ffd54a");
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
return temari_sushi_iso;
},
function(){
const yamata_orochi_iso = (() => {
  // 八岐大蛇　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const K = 0.459, OX = 40, OY = 58;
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

  const SCALE = pal(["#0c2c28", "#144434", "#20603e", "#358448", "#64ac58"]);
  const BELLY = pal(["#5a5024", "#8a7a34", "#b8a448", "#dccc68", "#f4e898"]);
  const CREAM = pal(["#a9805e", "#d3ac83", "#ecd2a8", "#fbeaca", "#fffaea"]);
  // u:画面の横 d:手前奥 z:高さ
  const at = (u, d, z) => [(u + d) * 0.707, (d - u) * 0.707, z];
  function head(u, d, z, i, f) {
    const toY = u < 4, o = at(u, d, z);
    const P = (a, b, c) => { a *= 1.4; b *= 1.4; c *= 1.4; return toY ? [o[0] + b, o[1] + a, o[2] + c] : [o[0] + a, o[1] - b, o[2] + c]; };
    const E = (a, b, c, ra, rb, rc, mat) => { const q = P(a, b, c); S.ell(q[0], q[1], q[2], 1.4 * (toY ? rb : ra), 1.4 * (toY ? ra : rb), 1.4 * rc, mat); };
    S.group(() => {
      E(0, 0, 0, 5, 4.6, 4, SCALE);
      E(4.6, 0, -0.8, 4, 3.3, 2.4, SCALE);
      E(4.4, 0, -2.8, 3.4, 2.6, 1.2, BELLY);
    });
    for (const s of [-1, 1]) {
      S.tube([P(-1, s * 2.4, 2.6), P(-4, s * 3.4, 6.6)], 1.3, 0.6, CREAM);
      if ((f + i * 11) % 48 >= 2) {
        E(2.4, s * 3.3, 1.4, 1.6, 1.6, 1.5, flat("#ff3a30"));
        const q = P(3.4, s * 3.9, 2);
        S.dot(q[0], q[1], q[2], "#ffd54a", 4);
      }
      const n = P(8.2, s * 1.3, 0.6);
      S.dot(n[0], n[1], n[2], "#0c2c28", 2);
    }
    if ((f + i * 7) % 16 < 7) {
      S.line(P(7.5, 0, -2), P(12, 0, -3), "#ff5a6a", 2);
      S.line(P(12, 0, -3), P(14, 1.6, -2), "#ff5a6a", 2);
      S.line(P(12, 0, -3), P(14, -1.6, -4.4), "#ff5a6a", 2);
    }
  }
  function build(f, p) {
    // とぐろと尾
    const coil = [];
    for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU; coil.push([13 * Math.cos(a), 13 * Math.sin(a), 5]); }
    S.tube(coil, 6, 6, SCALE, (x, y, z) => (z < 3.5 ? BELLY : SCALE));
    S.tube(S.bez(at(10, -8, 5), at(34, -4, 2), at(30, 6, 18 + 2 * Math.sin(p)), 10), 4.4, 1, SCALE);
    S.ell(0, 0, 9, 13, 13, 9, SCALE, (x, y, z) => ((x + y) > 7 && Math.abs(x - y) < 9 ? (((z + 40) % 4) < 1 ? BELLY.slice(0, 3).concat(BELLY[2], BELLY[2]) : BELLY) : SCALE));
    // 八本の首
    const necks = [[-35, -2, 29], [-24, -12, 50], [-4, -14, 61], [18, -12, 53], [34, -4, 35], [-26, 12, 15], [2, 6, 34], [24, 12, 17]];
    necks.forEach(([u, d, z], i) => {
      const hu = u + 2 * Math.sin(p + i * 1.7), hz = z + 2 * Math.cos(p * (i % 2 ? 1 : 2) + i * 2.3);
      const mid = at(u * 0.3 + 4 * Math.sin(p + i * 2.1), d * 0.5, hz * 0.85 + 4);
      const pts = S.bez(at(u * 0.2, d * 0.25, 10), mid, at(hu, d, hz), 8);
      S.tube(pts, 3.8, 2.6, SCALE, (x, y, lz) => ((x + y) - (pts[4][0] + pts[4][1]) > 30 ? BELLY : SCALE));
      for (let k = 1; k < 8; k += 1) S.dot(pts[k][0] + 2, pts[k][1] + 2, pts[k][2], k % 2 ? "#b8a448" : "#64ac58", 2);
      head(hu, d, hz, i, f);
    });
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
return yamata_orochi_iso;
},
function(){
const lederhosen_iso = (() => {
  // 革の半ズボン民族服　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const K = 0.971, OX = 39, OY = 68;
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

  const LEATHER = pal(["#3c1e16", "#5c301c", "#804624", "#a46232", "#c8864a"]);
  const WHITE = pal(["#8f93b4", "#b8bdd6", "#dadfee", "#f2f4fb", "#ffffff"]);
  const HAT = pal(["#14382c", "#1f523a", "#2e6e48", "#468c56", "#6cac68"]);
  const GOLD = pal(["#8a4a14", "#c07a1c", "#eaa92a", "#ffd54a", "#fff3a8"]);
  const RED = pal(["#6e1020", "#a31a2c", "#d42e36", "#f4524a", "#ff8a72"]);
  const SKIN = pal(["#a85a4a", "#d4856a", "#efac86", "#fdcca4", "#ffe6c8"]);
  function build(f, p) {
    const hy = Math.sin(p), sw = Math.sin(p * 2);
    // 脚の筒と裾の折り返し
    for (const x of [-6.5, 6.5]) {
      S.cyl(x, 0, 3, 16, 6, 5.6, LEATHER);
      S.cyl(x, 0, 3, 6.5, 6.7, 6.6, LEATHER, (lx, ly, lz) => (lz > 5.6 && Math.abs(Math.sin(Math.atan2(ly, lx - x) * 7)) < 0.45 ? flat("#ecd2a8") : LEATHER));
    }
    S.box(0, 0, 18, 12, 6, 4, LEATHER);
    S.box(0, 0, 22, 12.6, 6.6, 1.4, pal(["#2c140e", "#3c1e16", "#5c301c", "#804624", "#a46232"]));
    S.box(0, 6.8, 22, 2.6, 0.8, 1.8, GOLD);
    // 前当ての刺繍
    S.path([[-6, 6.2, 20], [-6, 6.2, 16], [6, 6.2, 16], [6, 6.2, 20]], "#ecd2a8");
    for (const x of [-9, 0, 9]) S.dot(x, 6.3, 18, "#ffd54a");
    // シャツと腕
    S.box(0, 0, 31, 10.5, 5.5, 8, WHITE);
    S.ell(0, 0, 38, 11.5, 5.8, 3, WHITE);
    for (const s of [-1, 1]) {
      S.tube([[s * 10, 0, 37], [s * 16, 0, 32]], 4.2, 3.8, WHITE);
      S.tube([[s * 16, 0, 32], [s * 18, 1, 23]], 2.4, 2.2, SKIN);
      S.ball(s * 18, 1, 21.5, 2.8, SKIN);
    }
    // 襟
    S.prism("y", 5, 6.6, [[-6, 41], [-0.5, 37], [-4.5, 34]], WHITE);
    S.prism("y", 5, 6.6, [[6, 41], [0.5, 37], [4.5, 34]], WHITE);
    S.dot(0, 5.8, 33, "#8f93b4"); S.dot(0, 5.8, 35.5, "#8f93b4");
    // 吊り帯と胸当て
    for (const s of [-1, 1]) {
      S.box(s * 7, 5.8, 31, 2, 0.8, 9, LEATHER);
      S.box(s * 7, 0, 40.5, 2, 6.4, 0.8, LEATHER);
      S.ball(s * 7, 7, 23.6, 1.5, GOLD);
    }
    S.box(0, 6.4, 28, 8, 1, 4, LEATHER);
    S.line([-7, 7.6, 31], [7, 7.6, 31], "#ffd54a", 2);
    S.line([-7, 7.6, 25], [7, 7.6, 25], "#ffd54a", 2);
    for (const [a, b] of [[0, 2], [-2, 0], [2, 0], [0, -2], [-1, 1], [1, 1], [-1, -1], [1, -1]]) S.dot(a, 7.6, 28 + b, "#ffffff", 3);
    S.dot(0, 7.6, 28, "#ffd54a", 4);
    for (const x of [-5, 5]) { S.dot(x, 7.6, 28, "#ff8a72", 3); S.dot(x - 1, 7.6, 27, "#5cb84c", 3); S.dot(x + 1, 7.6, 27, "#5cb84c", 3); }
    // 羽根飾り帽
    const z = 49 + hy;
    S.cyl(0, 0, z, z + 2, 12.5, 12.5, HAT);
    S.cyl(0, 0, z + 2, z + 9, 8.4, 6, HAT);
    S.cyl(0, 0, z + 2, z + 4.4, 8.8, 8.2, GOLD);
    S.tube(S.bez([7, 4, z + 4], [11 + sw, 2 - sw, z + 14], [17 + sw * 2.5, -3 - sw * 2.5, z + 13 - sw * 2], 9), 2.4, 0.8, RED,
      (x, y, lz) => (lz > z + 11 ? WHITE : RED));
    S.ball(7.4, 5, z + 4, 2.2, RED);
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
return lederhosen_iso;
},
function(){
const gecko_yamori_iso = (() => {
  // ヤモリ　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const K = 0.694, OX = 38, OY = 41;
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

  const SKINY = pal(["#6a5650", "#8c766a", "#ac9684", "#cab6a0", "#e8dac4"]);
  const PINK = pal(["#a23a5e", "#d45a7c", "#f48098", "#ffaab6", "#ffd6da"]);
  const EYE = pal(["#8a4a14", "#c07a1c", "#eaa92a", "#ffd54a", "#fff3a8"]);
  function spots(x, y) {
    return hash(Math.floor((x + 50) / 2.6) * 13 + Math.floor((y + 50) / 2.6) * 71) < 0.18 ? pal(["#4a3a38", "#6a5650", "#8c766a", "#ac9684", "#cab6a0"]) : SKINY;
  }
  function build(f, p) {
    // 長くくねる尾（付け根から奥へ伸びて手前に巻く）
    const w = Math.sin(p), tail = [];
    const route = [[0, -11, 5], [-1, -22, 4], [5 + 2 * w, -31, 3.4], [16 + 3 * w, -30, 3], [21 + 4 * w, -21, 2.8], [17 + 4 * Math.sin(p - 0.8), -15 + 2 * w, 2.8]];
    for (let i = 0; i < route.length - 2; i++) {
      const a = route[i], b = route[i + 1], c = route[i + 2];
      const m0 = i ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2] : a;
      const m1 = i === route.length - 3 ? c : [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2, (b[2] + c[2]) / 2];
      for (const q of S.bez(m0, b, m1, 5)) tail.push(q);
    }
    S.tube(tail, 4.4, 1.2, SKINY, spots);
    // 横に踏ん張る脚と丸い吸盤の指
    const legs = [[[-5, 8, 5], [-15, 6, 7], [-19, 15, 2], 2.0], [[5, 8, 5], [15, 6, 7], [19, 15, 2], 1.1], [[-5, -8, 5], [-15, -5, 7], [-19, -14, 2], 4.1], [[5, -8, 5], [14, -5, 7], [17, -11, 2], -0.6]];
    for (const [a, b, c, dir] of legs) {
      S.tube([a, b, c], 2.6, 1.7, SKINY);
      S.group(() => {
        for (let k = 0; k < 4; k++) {
          const q = dir + (k - 1.5) * 0.75, ex = c[0] + Math.cos(q) * 6, ey = c[1] + Math.sin(q) * 6;
          S.tube([c, [ex, ey, 1.6]], 0.9, 0.9, SKINY);
          S.ell(ex, ey, 1.6, 1.9, 1.9, 1.4, SKINY.slice(1).concat(SKINY[4]));
        }
      });
    }
    S.ell(0, 0, 5.5, 7, 13.5, 4.6, SKINY, spots);
    // 平たい三角の頭
    S.group(() => {
      S.ell(0, 14, 6.5, 6.5, 6, 4.2, SKINY, spots);
      S.ell(0, 19, 6.5, 9.5, 7, 4.2, SKINY, spots);
      S.ell(0, 25, 5.8, 5.5, 5, 3, SKINY);
    });
    const k = (f + 12) % 48, lick = k < 16 ? Math.sin(k / 16 * Math.PI) : 0;
    for (const s of [-1, 1]) {
      S.ball(s * 6.8, 19, 9.6, 4.4, EYE);
      S.tube([[s * 7.6, 21.6, 12.6], [s * 7.8, 22.8, 10], [s * 7.6, 22.4, 7.8]], 0.9, 0.9, flat("#14101c"));
      S.dot(s * 6, 20.4, 13.8, "#ffffff", 4); S.dot(s * 5.2, 20.4, 13.8, "#ffffff", 4);
    }
    S.path([[-4.6, 28, 6], [-1.6, 29.8, 5.4], [1.6, 29.8, 5.4], [4.6, 28, 6]], "#251728", 3);
    S.dot(-1.6, 29, 8, "#4a3a38", 3); S.dot(1.6, 29, 8, "#4a3a38", 3);
    if (lick > 0.05) {
      const end = [1 + 7 * lick, 29 - 7 * lick, 5 + 10 * lick];
      S.tube(S.bez([1, 29, 5], [2 + 8 * lick, 29 + 9 * lick, 4 + 3 * lick], end, 9), 1.4, 2, PINK);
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
return gecko_yamori_iso;
},
function(){
const poutine_iso = (() => {
  // チーズがけポテトのプーティン　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const K = 0.716, OX = 40, OY = 61;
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

  const WHITE = pal(["#8f93b4", "#b8bdd6", "#dadfee", "#f2f4fb", "#ffffff"]);
  const STRIPE = pal(["#6e1020", "#a31a2c", "#d42e36", "#f4524a", "#ff8a72"]);
  const FRY = pal(["#9a5410", "#cc8018", "#f0ac2c", "#ffd250", "#ffee94"]);
  const CURD = pal(["#c8a46c", "#e8cc90", "#fce8b4", "#fff6d8", "#ffffff"]);
  const GRAVY = pal(["#3a1a12", "#5c2c16", "#82431e", "#aa622c", "#d49050"]);
  const STEEL = pal(["#3a4258", "#596582", "#8290ac", "#b4c0d6", "#e6eefa"]);
  function curd(x, y, z, r, a) {
    S.xf(Rz(a), [x, y, z]);
    S.group(() => {
      S.ell(x, y, z, r, r * 0.8, r * 0.7, CURD);
      S.ell(x + r * 0.5, y + r * 0.3, z - 0.4, r * 0.65, r * 0.65, r * 0.6, CURD);
    });
    S.xf();
  }
  function build(f, p) {
    // 紙皿（しま模様の箱）
    S.frustum(0, 0, 0, 11, 17, 17, 22, 22, WHITE, (x, y, z, nx, ny, nz) => {
      if (nz > 0.8) return Math.abs(x) > 19.5 || Math.abs(y) > 19.5 ? WHITE : GRAVY;
      if (z > 9.4) return WHITE;
      const u = Math.abs(nx) > Math.abs(ny) ? y : x;
      return Math.floor((u + 40) / 4.5) % 2 ? STRIPE : WHITE;
    });
    // 太切りの揚げ芋
    for (let i = 0; i < 30; i++) {
      const x = (hash(i + 1) - 0.5) * 30, y = (hash(i + 40) - 0.5) * 30;
      const z = 12 + (1 - Math.max(Math.abs(x), Math.abs(y)) / 17) * 7 + hash(i + 9) * 2;
      S.xf(mul(Rz(hash(i + 17) * Math.PI), Ry((hash(i + 23) - 0.5) * 1.1)), [x, y, z]);
      S.box(x, y, z, 9, 2.1, 2.1, FRY);
      S.xf();
    }
    // ソース
    S.group(() => {
      for (const [x, y, z, r] of [[-3, -2, 21, 9], [6, 3, 20, 7], [-8, 8, 18, 6], [2, 11, 17, 5.5], [11, -6, 18, 5.5]]) S.ell(x, y, z, r, r, 2.6, GRAVY);
      for (const [x, y, z, i] of [[-6, 17, 16, 0], [4, 18, 15, 1], [17, 2, 16, 2], [13, 13, 15, 3]]) S.tube([[x * 0.75, y * 0.75, z + 3], [x, y, z], [x, y + 0.5, z - 5 - 1.5 * Math.sin(p + i * 2)]], 2.2, 1.6, GRAVY);
    });
    S.line([-6, -3, 24], [1, -5, 24], "#d49050", 3);
    [[-10, 0, 23, 4.4], [0, -8, 25, 4.6], [3, 3, 24, 5], [-3, 11, 21, 4.2], [10, 9, 20, 4.2], [12, -3, 22, 4], [-11, 12, 17, 3.6], [8, -13, 20, 3.6]].forEach(([x, y, z, r], i) => curd(x, y, z, r, i * 1.3));
    // 持ち上げたチーズと伸びる糸
    const lift = 4 * Math.sin(p), top = [-6, -10, 44 + lift];
    S.tube(S.bez([-1, -2, 25], [-5 - lift * 0.4, -5, 31], [top[0], top[1], top[2] - 4], 10), 1.9, 0.9, CURD);
    S.tube(S.bez([2, -4, 25], [-4, -10 + lift * 0.3, 30], [top[0] + 2, top[1] - 2, top[2] - 4], 10), 1.1, 0.7, CURD);
    curd(top[0], top[1], top[2] - 1, 5, 0.6);
    S.tube([[top[0] - 1, top[1], top[2] + 2], [top[0] - 4, top[1] - 1, top[2] + 6], [top[0] - 12, top[1] - 4, top[2] + 9]], 1.3, 2.2, STEEL);
    // 湯気
    [[16, -18], [-16, 14], [20, 12]].forEach(([x, y], i) => {
      for (let k = 0; k < 9; k++) {
        if ((k + i) % 4 === 3) continue;
        const u = (k + (f % 12) / 3) / 12, s = Math.sin(u * 8 + i * 2) * 1.6;
        S.dot(x + s, y - s, 22 + u * 18, "#b8bdd6", 20);
        S.dot(x + s + 0.7, y - s - 0.7, 22 + u * 18, "#dadfee", 20);
      }
    });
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
return poutine_iso;
},
function(){
const soba_master_iso = (() => {
  // 蕎麦打ち職人　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const K = 0.791, OX = 46, OY = 57;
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

  const WOOD = pal(["#4a2618", "#6e3b20", "#97562b", "#bd7a3c", "#e0a45c"]);
  const BOARD = pal(["#6e3b20", "#97562b", "#bd7a3c", "#e0a45c", "#f4c47c"]);
  const PIN = pal(["#97562b", "#bd7a3c", "#d89a54", "#f4c47c", "#ffe0a4"]);
  const WHITE = pal(["#8f93b4", "#b8bdd6", "#dadfee", "#f2f4fb", "#ffffff"]);
  const SKIN = pal(["#a85a4a", "#d4856a", "#efac86", "#fdcca4", "#ffe6c8"]);
  const SAMUE = pal(["#131a3c", "#1f2c5e", "#2e4284", "#4660aa", "#7090d0"]);
  const DOUGH = pal(["#8c7a6c", "#ab9886", "#c8b6a0", "#ded0b8", "#f2e8d4"]);
  const HAIR = pal(["#14101c", "#1c1626", "#251c30", "#382c48", "#50426a"]);
  function build(f, p) {
    const roll = Math.sin(p * 2), ry = 6 + 6 * roll, lean = 1.4 * roll;
    // 体
    S.box(0, -14, 8, 9, 5, 8, SAMUE);
    S.frustum(0, -13 + lean * 0.5, 16, 34, 10, 6.5, 12, 6, SAMUE);
    S.prism("y", -7.8 + lean, -5.8 + lean, [[-5, 34], [5, 34], [0, 24]], WHITE);
    S.line([-5, -5.4 + lean, 33], [3, -5.4 + lean, 21], "#7090d0", 3);
    // 頭と鉢巻き
    const hy = -10 + lean, hz = 44;
    S.ball(0, hy, hz, 10, SKIN);
    S.ball(0, hy - 0.6, hz + 1.2, 10.4, HAIR, (x, y, z) => (z > hz + 5 || y < hy - 2 ? HAIR : null));
    S.cyl(0, hy, hz + 3.4, hz + 7, 10.6, 9.8, WHITE, (x, y, z) => (WHITE));
    S.tube([[9, hy - 4, hz + 5], [14, hy - 6, hz + 2]], 2, 1, WHITE);
    for (const s of [-1, 1]) {
      S.ell(s * 3.8, hy + 9.4, hz - 0.5, 1.3, 1, 1.7, flat("#251728"));
      S.line([s * 2.2, hy + 9.6, hz + 2.6], [s * 5.6, hy + 8.6, hz + 2.6], "#382c48", 3);
      S.dot(s * 5.6, hy + 8.6, hz - 3.6, "#ff8a72", 3); S.dot(s * 6.4, hy + 8, hz - 3.6, "#ff8a72", 3);
    }
    S.line([-1.6, hy + 9.6, hz - 5], [1.6, hy + 9.6, hz - 5], "#a85a4a", 3);
    // 打ち台
    for (const x of [-19, 19]) for (const y of [-3, 17]) S.box(x, y, 6, 2, 2, 6, WOOD);
    S.box(0, 7, 12.5, 23, 14, 2, BOARD, (x, y, z, nx, ny, nz) => (nz > 0.5 && ((x + 40) % 8) < 0.8 ? WOOD.slice(1).concat(WOOD[4]) : BOARD));
    const wide = 15 + 5 * (0.5 - 0.5 * Math.cos(p));
    S.ell(0, 9, 14.6, wide, 11, 1.2, DOUGH);
    for (let i = 0; i < 40; i++) S.dot((hash(i) - 0.5) * 42, -3 + hash(i + 50) * 23, 16, i % 3 ? "#fff6e0" : "#ffffff", 0.6);
    // 麺棒と腕
    S.disc("x", -18, 18, ry, 18.4, 3, PIN);
    for (const s of [-1, 1]) {
      S.disc("x", s * 21 - 3, s * 21 + 3, ry, 18.4, 1.5, WOOD);
      S.tube([[s * 10, -12 + lean, 31], [s * 16, -4 + lean, 27], [s * 13, ry - 1, 24]], 4, 2.8, SAMUE);
      S.ell(s * 12.5, ry, 22.6, 3.6, 3.6, 2.6, SKIN);
      S.line([s * 11.5, ry + 3.6, 23], [s * 11.5, ry + 3.6, 21], "#a85a4a", 2);
    }
    // 舞う打ち粉
    for (let i = 0; i < 18; i++) {
      const u = (f / 24 + hash(i + 9)) % 1, side = i % 2 ? 1 : -1;
      const x = side * (20 + hash(i) * 5 + u * 6), y = 2 + hash(i + 2) * 14 - side * u * 4;
      const z = 16 + Math.sin(u * Math.PI) * (6 + hash(i + 3) * 14);
      S.dot(x, y, z, u < 0.5 ? "#ffffff" : "#dadfee", 30);
      if (u < 0.3) S.dot(x + 0.7, y - 0.7, z, "#dadfee", 30);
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
return soba_master_iso;
},
function(){
const water_electrolysis_iso = (() => {
  // 水の電気分解装置　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const K = 0.756, OX = 42, OY = 56;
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

  const GLASS = pal(["#7aa0c4", "#9cc0e0", "#b8d8ee", "#e4f6ff", "#ffffff"]);
  const WATER = pal(["#12407c", "#1d64a8", "#2e8ccc", "#4eb4e4", "#86d6f4"]);
  const STEEL = pal(["#3a4258", "#596582", "#8290ac", "#b4c0d6", "#e6eefa"]);
  const RED = pal(["#6e1020", "#a31a2c", "#d42e36", "#f4524a", "#ff8a72"]);
  const DARK = pal(["#14101c", "#251c30", "#382c48", "#50426a", "#8676a8"]);
  const GOLD = pal(["#8a4a14", "#c07a1c", "#eaa92a", "#ffd54a", "#fff3a8"]);
  function tube(x, level, f, rate, seed) {
    S.cyl(x, 0, 12, 48, 6, 6, GLASS, (lx, ly, z) => {
      if (z < level) return WATER;
      if (z < level + 1.2) return flat("#d8fbff");
      return (z % 6) < 0.9 && lx - x > 3 ? DARK : GLASS;
    });
    // 電極と栓
    S.cyl(x, 0, 8, 12, 7, 7, DARK);
    S.lift(12, () => S.box(x, 0, 17, 1.2, 1.2, 5, STEEL));
    S.cyl(x, 0, 48, 50, 6.8, 6.8, RED);
    S.cyl(x, 0, 50, 54, 2.6, 2.6, STEEL);
    S.box(x, 0, 54.5, 4, 1.2, 1, STEEL);
    // ガラスの反射
    S.line([x - 3, 5.2, 14], [x - 3, 5.2, 46], "#ffffff", 3);
    // 昇る泡
    for (let i = 0; i < rate; i++) {
      const u = (f / 24 + i / rate + hash(seed + i) * 0.1) % 1;
      const z = 22 + u * (level - 23), s = Math.sin(u * TAU * 2 + i) * 1.6;
      if (z > level - 1) continue;
      const bx = x + 4.4 + s * 0.7, by = 4.4 - s * 0.7;
      S.dot(bx, by, z, "#ffffff", 4);
      if (i % 2 === 0) { S.dot(bx - 0.7, by + 0.7, z, "#d8fbff", 4); S.dot(bx + 0.7, by - 0.7, z, "#d8fbff", 4); S.dot(bx, by, z + 1.2, "#d8fbff", 4); }
    }
  }
  function build(f, p, t) {
    const u = t < 0.82 ? t / 0.82 : 1 - (t - 0.82) / 0.18;
    // 台板と支柱
    S.box(0, 3, 2, 26, 17, 2, pal(["#4a2618", "#6e3b20", "#97562b", "#bd7a3c", "#e0a45c"]));
    S.box(0, -10, 22, 2, 2, 20, STEEL);
    S.box(0, -8, 36, 18, 1.4, 1.4, STEEL);
    // 連結管と中央の水だめ
    S.disc("x", -15, 15, 0, 18, 3.4, GLASS, (x, y, z) => (z < 19.5 ? WATER : GLASS));
    S.cyl(0, 0, 18, 44, 2.8, 2.8, GLASS, (x, y, z) => (z < 34 - 6 * u ? WATER : GLASS));
    S.ball(0, 0, 49, 7, GLASS, (x, y, z) => (z < 48 ? WATER : GLASS));
    S.cyl(0, 0, 54.5, 57, 3.4, 3.4, GLASS);
    S.dot(-3, 3, 53, "#ffffff", 4); S.dot(-4, 3, 52, "#ffffff", 4);
    tube(-14, 43 - 15 * u, f, 8, 3);
    tube(14, 43 - 8 * u, f, 4, 17);
    // 乾電池と導線
    S.disc("x", -11, 5, 14, 8, 4.4, GOLD);
    S.disc("x", 5, 11, 14, 8, 4.4, DARK);
    S.disc("x", -13, -11, 14, 8, 1.8, STEEL);
    S.line([-6, 19, 8], [-2, 19, 8], "#4a2618", 4);
    S.line([-4, 19, 6], [-4, 19, 10], "#4a2618", 4);
    S.line([7, 19, 8], [10, 19, 8], "#ffffff", 4);
    S.tube(S.bez([-13, 14, 8], [-25, 16, 4], [-20, 3, 9], 8), 1.2, 1.2, RED);
    S.tube(S.bez([11, 14, 8], [26, 14, 4], [20, 2, 9], 8), 1.2, 1.2, DARK);
    if (f % 8 < 4) S.spark(-24, 14, 12, 1, "#ffd54a"); else S.spark(23, 13, 12, 1, "#ffd54a");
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
return water_electrolysis_iso;
}
]);
