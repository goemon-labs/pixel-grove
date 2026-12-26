window.pixelBatch("5381-iso",[
function(){
const balsam_pods_iso = (() => {
  // はじけるホウセンカの実　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の各点へ視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int32Array(len);
  const bcol = new Uint32Array(len), blin = new Uint32Array(len), bdep = new Float32Array(len), boid = new Int32Array(len);

  function pack(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function ramp(list) { return list.map(pack); }
  function flat(h) { const c = pack(h); return [c, c, c, c, c]; }
  const INK = pack("#251728"), W = pack("#fffefd");
  const RED = ramp(["#6e0f24", "#a81c30", "#d93438", "#f4604a", "#ff9a78"]);
  const GOLD = ramp(["#7c4a14", "#b8781c", "#eeb030", "#ffd858", "#fff4ac"]);
  const GRN = ramp(["#173f2c", "#246a3a", "#3a9a46", "#66c455", "#b0e678"]);
  const LIME = ramp(["#3d6220", "#649428", "#94c232", "#c4e250", "#eefa98"]);
  const BRN = ramp(["#3c1e1c", "#62321f", "#8c4c28", "#b87038", "#dc9c58"]);
  const TAN = ramp(["#7a5236", "#a87848", "#cda066", "#eac68a", "#fbe6b8"]);

  const LX = -0.256, LY = 0.513, LZ = 0.82;
  // OX・OY は原点の画面位置、K は拡大率
  let OX = 40, OY = 52, K = 1, after = null, prims = [], overs = [], nextId = 1, curM = null, curT = null, group = 0;

  // ---- 部品の登録 ----
  function add(o, pts, rad) {
    o.M = curM; o.t = curT; o.id = group || nextId++;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) {
      let X = p[0], Y = p[1], Z = p[2];
      if (curM) {
        const m = curM, t = curT;
        X = m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0];
        Y = m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1];
        Z = m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2];
      }
      const sx = OX + K * (X - Y), sy = OY + K * ((X + Y) * 0.5 - Z);
      const rx = rad ? K * rad[0] : 0, ry = rad ? K * rad[1] : 0;
      x0 = Math.min(x0, sx - rx); x1 = Math.max(x1, sx + rx); y0 = Math.min(y0, sy - ry); y1 = Math.max(y1, sy + ry);
    }
    o.bx0 = Math.max(1, Math.floor(x0)); o.bx1 = Math.min(size - 2, Math.ceil(x1));
    o.by0 = Math.max(1, Math.floor(y0)); o.by1 = Math.min(size - 2, Math.ceil(y1));
    prims.push(o);
  }
  function ell(x, y, z, rx, ry, rz, mat, pat) { // 楕円体
    let rad;
    if (curM) { const r = Math.max(rx, ry, rz); rad = [r * 1.415, r * 1.225]; }
    else rad = [Math.hypot(rx, ry), Math.hypot(rx * 0.5, ry * 0.5, rz)];
    add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, [[x, y, z]], rad);
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  function cyl(x, y, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
    const r = Math.max(r0, r1);
    add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [
      [x - r, y - r, z0], [x + r, y - r, z0], [x - r, y + r, z0], [x + r, y + r, z0],
      [x - r, y - r, z1], [x + r, y - r, z1], [x - r, y + r, z1], [x + r, y + r, z1]]);
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
    add({ k: 0, pl, mat, pat }, [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]]);
  }
  // 楕円体を平面 [a,b,c,d]（ax+by+cz<=d の側を残す）や、同じ大きさの別の楕円体 c2 との重なりで切り出す
  function cut(x, y, z, rx, ry, rz, c2, planes, mat, pat) {
    add({ k: 3, cs: c2 ? [[x, y, z], c2] : [[x, y, z]], e: [rx, ry, rz], pl: planes.flat(), mat, pat }, [
      [x - rx, y - ry, z - rz], [x + rx, y - ry, z - rz], [x - rx, y + ry, z - rz], [x + rx, y + ry, z - rz],
      [x - rx, y - ry, z + rz], [x + rx, y - ry, z + rz], [x - rx, y + ry, z + rz], [x + rx, y + ry, z + rz]]);
  }
  // 凸多角形を1軸方向へ押し出す。axis=2：pts=[x,y] を上下へ、axis=1：[x,z] を奥行きへ、axis=0：[y,z] を左右へ
  function prism(axis, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    const pl = [], corners = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const n = [0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const a of [a0, a1]) { const c = [0, 0, 0]; c[axis] = a; c[u] = p[0]; c[v] = p[1]; corners.push(c); }
    }
    const hi = [0, 0, 0], lo = [0, 0, 0];
    hi[axis] = 1; lo[axis] = -1;
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add({ k: 0, pl, mat, pat }, corners);
  }
  // 以降の部品を pivot 中心に回転させる
  function turn(M, pivot, move, fn) {
    const pm = curM, pt = curT, p = pivot, v = move || [0, 0, 0];
    let T = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    let R = M;
    if (pm) {
      R = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) R.push(pm[r * 3] * M[c] + pm[r * 3 + 1] * M[3 + c] + pm[r * 3 + 2] * M[6 + c]);
      T = [pm[0] * T[0] + pm[1] * T[1] + pm[2] * T[2] + pt[0], pm[3] * T[0] + pm[4] * T[1] + pm[5] * T[2] + pt[1], pm[6] * T[0] + pm[7] * T[1] + pm[8] * T[2] + pt[2]];
    }
    curM = R; curT = T; fn(); curM = pm; curT = pt;
  }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  // 任意の向きの薄い楕円体（葉・花びら・盤）。u方向の半径ru、v方向rv、法線方向rn
  function leaf(c, u, normal, ru, rv, rn, mat, pat) {
    const n = norm(normal);
    let a = norm(u);
    const d = a[0] * n[0] + a[1] * n[1] + a[2] * n[2];
    a = norm([a[0] - n[0] * d, a[1] - n[1] * d, a[2] - n[2] * d]);
    const b = cross(n, a);
    turn([a[0], b[0], n[0], a[1], b[1], n[1], a[2], b[2], n[2]], [0, 0, 0], c, () => ell(0, 0, 0, ru, rv, rn, mat, pat));
  }
  // 2点を結ぶ円柱（端は平ら）
  function pipe(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]) || 1, n = norm(d);
    const a = norm(cross(Math.abs(n[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], n)), b = cross(n, a);
    turn([a[0], b[0], n[0], a[1], b[1], n[1], a[2], b[2], n[2]], [0, 0, 0], p, () => cyl(0, 0, 0, l, r0, r1, mat, pat));
  }
  // 点列に沿う丸い管（太さは r0→r1）。mat は色の段階、または番号を受け取る関数
  function path(pts, r0, r1, mat, pat) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
    const n = Math.max(1, Math.round(tot / Math.max(0.6, Math.min(r0, r1) * 0.7))), own = !group;
    if (own) group = nextId++;
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
      ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat, pat);
    }
    if (own) group = 0;
  }
  function union(fn) { const own = !group; if (own) group = nextId++; fn(); if (own) group = 0; }
  function bez(a, b, c, d, n) {
    const list = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      list.push([0, 1, 2].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return list;
  }
  // 向きを持つ局所座標。angle=前方の向き（0=右下, PI/2=左下, PI/4=正面）。戻り値は (右手側, 前, 高さ)→世界座標
  function frame(cx, cy, angle) {
    const fx = Math.cos(angle), fy = Math.sin(angle);
    return (r, f, z) => [cx + fy * r + fx * f, cy - fx * r + fy * f, z];
  }
  function sc(p) { return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }
  // 画面に合わせた座標：u=右へ、w=手前へ、z=上へ
  function at(u, w, z) { return [w + u / 2, w - u / 2, z]; }
  // 手前を向いた板状の部品用（局所x=右、y=手前、z=上）
  function face(c, fn) { turn(Rz(-Math.PI / 4), [0, 0, 0], c, fn); }
  // ---- 立体の上に重ねる細線・点・きらめき（p, q は世界座標） ----
  function line(p, q, c, lift) { overs.push([0, p, q, c, lift === undefined ? 2 : lift]); }
  function dot(p, c, lift) { overs.push([0, p, p, c, lift === undefined ? 2 : lift]); }
  function spark(p, r, c1, c2) { overs.push([1, sc(p), r, c1 || W, c2 || c1 || W]); }

  // ---- 描画 ----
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
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 3) {
      let lo = -1e9, hi = 1e9;
      const e = p.e, ex = dx / e[0], ey = dy / e[1], ez = dz / e[2], A = ex * ex + ey * ey + ez * ez;
      for (const c of p.cs) {
        const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
        const B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
        if (D < 0) return false;
        const sq = Math.sqrt(D), a = (-B - sq) / A, b = (-B + sq) / A;
        if (a > lo) lo = a;
        if (b < hi) { hi = b; const nx = (x + b * ex) / e[0], ny = (y + b * ey) / e[1], nz = (z + b * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; hnx = nx / l; hny = ny / l; hnz = nz / l; }
      }
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; hnx = P[i]; hny = P[i + 1]; hnz = P[i + 2]; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
      if (hi < lo) return false;
      s = hi;
    } else if (p.k === 0) {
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
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      let lo = sa > za ? sa : za, top = sb >= zb;
      if (A < -1e-9) { // 傾きの急な円すいは2解の外側が内部
        top = zb >= sb || zb <= sa;
        lo = za;
        if (!top) sb = sa;
      }
      if (top) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const M = p.M;
      for (let y = p.by0; y <= p.by1; y++) {
        const sy = (y + 0.5 - OY) / K;
        for (let x = p.bx0; x <= p.bx1; x++) {
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.9 ? 4 : l > 0.6 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  function reset() { prims = []; overs = []; curM = null; curT = null; group = 0; }

  function render(f) {
    reset(); nextId = 1000;
    col.set(bcol); lin.set(blin); dep.set(bdep); oid.set(boid);
    after = null;
    scene(f, f / N * TAU);
    raster();
    if (after) after();
    // 手前の部品との境目に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = 0; continue; }
        const d = dep[i] + 7, id = oid[i];
        out[i] = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? INK : 0;
      }
    }
    const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; };
    for (const o of overs) {
      if (o[0] === 0) {
        const p = o[1], q = o[2], a = sc(p), b = sc(q);
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let j = 0; j <= n; j++) {
          const k = j / n, x = Math.round(a[0] + (b[0] - a[0]) * k), y = Math.round(a[1] + (b[1] - a[1]) * k);
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * k + o[4];
          if (d >= dep[y * size + x]) out[y * size + x] = o[3];
        }
      } else {
        const c = o[1], r = o[2];
        put(c[0], c[1], W);
        for (let k = 1; k <= r; k++) {
          const v = k === r && r > 1 ? o[4] : o[3];
          put(c[0] - k, c[1], v); put(c[0] + k, c[1], v); put(c[0], c[1] - k, v); put(c[0], c[1] + k, v);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  // 動かない部分は最初に一度だけ描いておく
  function prepare() {
    reset();
    dep.fill(-1e9); col.fill(0); lin.fill(0); oid.fill(0);
    base();
    raster();
    bcol.set(col); blin.set(lin); bdep.set(dep); boid.set(oid);
  }

  // ---- はじけるホウセンカの実 ----
  // 赤い花の下の実が、ふくらんで弾ける
  OY = 68;
  const SEED = ramp(["#3c1e1c", "#62321f", "#8c4c28", "#b87038", "#dc9c58"]);
  function blade(from, tip, w) {
    const c = [(from[0] + tip[0]) / 2, (from[1] + tip[1]) / 2, (from[2] + tip[2]) / 2];
    const d = [tip[0] - from[0], tip[1] - from[1], tip[2] - from[2]], l = Math.hypot(d[0], d[1], d[2]) / 2;
    leaf(c, d, [0, 0, 1], l, w, 1.6, GRN, (x, y) => (Math.abs(y) < 0.5 ? [GRN[0], GRN[1], GRN[1], GRN[2], GRN[3]] : GRN));
  }
  function flower(c, spin) {
    for (let i = 0; i < 5; i++) {
      const q = i * TAU / 5 + spin, d = [Math.cos(q), Math.sin(q), 0.25];
      leaf([c[0] + d[0] * 3.6, c[1] + d[1] * 3.6, c[2] + 0.8 + (i % 2) * 0.4], d, [-d[0] * 0.25 + 0.15, -d[1] * 0.25 + 0.15, 1], 3.9, 3.2, 1.5, RED);
    }
    ball(c[0], c[1], c[2] + 2.4, 1.8, GOLD);
  }
  function base() {
    ell(0, 0, 1.5, 9, 9, 3, BRN, (x, y, z) => (((Math.round(x * 3) + Math.round(y * 5)) % 7) === 0 ? TAN : BRN));
    blade(at(0, 0, 13), at(-24, 6, 17), 5.2);
    blade(at(0, 0, 9), at(23, 9, 10), 5.4);
    blade(at(0, 0, 33), at(-19, -3, 40), 4.2);
    blade(at(0, 0, 38), at(20, -6, 46), 4.2);
    blade(at(0, 0, 24), at(-6, 14, 24), 3.6);
  }
  function pod(c, s) {
    ell(c[0], c[1], c[2], 4.6 * s, 4.6 * s, 7.6 * s, LIME, (x, y, z) => ((Math.abs(Math.atan2(y - c[1], x - c[0]) * 3 % 2)) < 0.3 ? [LIME[0], LIME[1], LIME[1], LIME[2], LIME[3]] : LIME));
    ball(c[0], c[1], c[2] - 7.6 * s, 1.2, GRN);
  }
  function scene(f, a) {
    const sw = Math.sin(a) * 1.2, burst = f >= 20 && f < 42;
    path(bez(at(0, 0, 2), at(3, 0, 16), at(-5, 0, 30), at(sw - 1, 0, 45), 14), 2.3, 1.4, LIME);
    flower(at(sw - 3, 0, 48), 0.3);
    flower(at(sw - 12, 3, 44), 0.9);
    path([at(-1, 0, 30), at(-12, 3, 30)], 0.9, 0.8, GRN);
    pod(at(-13, 4, 23), 0.8);
    const C = at(15, 6, 27);
    path([at(-1, 0, 33), at(9, 3, 35), [C[0], C[1], C[2] + 7]], 1, 0.8, GRN);
    if (!burst) {
      const s = f >= 42 ? 0.35 + (f - 42) * 0.12 : f < 6 ? 0.95 + f * 0.015 : 1.05 + (f - 6) * 0.012;
      const j = f > 11 && f < 20 ? (f % 2 ? 0.8 : -0.8) : 0;
      pod([C[0] + j, C[1] - j, C[2]], Math.min(s, 1.2));
    } else {
      const t = f - 20, c = Math.min(1, (t + 1) / 4);
      for (let i = 0; i < 5; i++) {
        const q = i * TAU / 5 + 0.5, pts = [[C[0], C[1], C[2] + 5]];
        let r = 0, z = C[2] + 5;
        for (let j = 1; j <= 10; j++) {
          const u = j / 10, th = -1.3 + u * u * 4.6 * c;
          r += Math.cos(th) * 1.25 * (1 - u * 0.4); z += Math.sin(th) * 1.25 * (1 - u * 0.4);
          pts.push([C[0] + Math.cos(q) * r, C[1] + Math.sin(q) * r, z]);
        }
        path(pts, 1.7, 0.9, LIME);
      }
      if (t < 17) {
        for (let i = 0; i < 9; i++) {
          const q = i * TAU / 9 + 0.3, r = 5 + t * (0.85 + (i % 3) * 0.2);
          const p = [C[0] + Math.cos(q) * r, C[1] + Math.sin(q) * r, C[2] + ((i * 5) % 7 - 2) * t * 0.22 + t * 0.5 - t * t * 0.06];
          const sx = 40 + p[0] - p[1], sy = OY + (p[0] + p[1]) / 2 - p[2];
          if (sx < 6 || sx > 74 || sy < 6 || sy > 74) continue;
          ball(p[0], p[1], p[2], 1.5, SEED);
          if (t < 6) line([C[0] + Math.cos(q) * (r - 4), C[1] + Math.sin(q) * (r - 4), p[2] - 1], [C[0] + Math.cos(q) * (r - 2), C[1] + Math.sin(q) * (r - 2), p[2] - 0.5], GOLD[2], 4);
        }
      }
      if (t < 4) spark(C, 5 - t, GOLD[2], GOLD[4]);
    }
  }

  prepare();
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return balsam_pods_iso;
},
function(){
const mirage_oasis_iso = (() => {
  // 揺らぐ蜃気楼　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の各点へ視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int32Array(len);
  const bcol = new Uint32Array(len), blin = new Uint32Array(len), bdep = new Float32Array(len), boid = new Int32Array(len);

  function pack(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function ramp(list) { return list.map(pack); }
  function flat(h) { const c = pack(h); return [c, c, c, c, c]; }
  const INK = pack("#251728"), W = pack("#fffefd");
  const ORG = ramp(["#8a3414", "#c4561c", "#f08228", "#ffab46", "#ffd488"]);
  const GOLD = ramp(["#7c4a14", "#b8781c", "#eeb030", "#ffd858", "#fff4ac"]);
  const GRN = ramp(["#173f2c", "#246a3a", "#3a9a46", "#66c455", "#b0e678"]);
  const BLUE = ramp(["#1a2660", "#24489c", "#2f74d4", "#50a8f0", "#a4e0ff"]);
  const BRN = ramp(["#3c1e1c", "#62321f", "#8c4c28", "#b87038", "#dc9c58"]);
  const TAN = ramp(["#7a5236", "#a87848", "#cda066", "#eac68a", "#fbe6b8"]);

  const LX = -0.256, LY = 0.513, LZ = 0.82;
  // OX・OY は原点の画面位置、K は拡大率
  let OX = 40, OY = 52, K = 1, after = null, prims = [], overs = [], nextId = 1, curM = null, curT = null, group = 0;

  // ---- 部品の登録 ----
  function add(o, pts, rad) {
    o.M = curM; o.t = curT; o.id = group || nextId++;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) {
      let X = p[0], Y = p[1], Z = p[2];
      if (curM) {
        const m = curM, t = curT;
        X = m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0];
        Y = m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1];
        Z = m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2];
      }
      const sx = OX + K * (X - Y), sy = OY + K * ((X + Y) * 0.5 - Z);
      const rx = rad ? K * rad[0] : 0, ry = rad ? K * rad[1] : 0;
      x0 = Math.min(x0, sx - rx); x1 = Math.max(x1, sx + rx); y0 = Math.min(y0, sy - ry); y1 = Math.max(y1, sy + ry);
    }
    o.bx0 = Math.max(1, Math.floor(x0)); o.bx1 = Math.min(size - 2, Math.ceil(x1));
    o.by0 = Math.max(1, Math.floor(y0)); o.by1 = Math.min(size - 2, Math.ceil(y1));
    prims.push(o);
  }
  function ell(x, y, z, rx, ry, rz, mat, pat) { // 楕円体
    let rad;
    if (curM) { const r = Math.max(rx, ry, rz); rad = [r * 1.415, r * 1.225]; }
    else rad = [Math.hypot(rx, ry), Math.hypot(rx * 0.5, ry * 0.5, rz)];
    add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, [[x, y, z]], rad);
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  function cyl(x, y, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
    const r = Math.max(r0, r1);
    add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [
      [x - r, y - r, z0], [x + r, y - r, z0], [x - r, y + r, z0], [x + r, y + r, z0],
      [x - r, y - r, z1], [x + r, y - r, z1], [x - r, y + r, z1], [x + r, y + r, z1]]);
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
    add({ k: 0, pl, mat, pat }, [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]]);
  }
  // 楕円体を平面 [a,b,c,d]（ax+by+cz<=d の側を残す）や、同じ大きさの別の楕円体 c2 との重なりで切り出す
  function cut(x, y, z, rx, ry, rz, c2, planes, mat, pat) {
    add({ k: 3, cs: c2 ? [[x, y, z], c2] : [[x, y, z]], e: [rx, ry, rz], pl: planes.flat(), mat, pat }, [
      [x - rx, y - ry, z - rz], [x + rx, y - ry, z - rz], [x - rx, y + ry, z - rz], [x + rx, y + ry, z - rz],
      [x - rx, y - ry, z + rz], [x + rx, y - ry, z + rz], [x - rx, y + ry, z + rz], [x + rx, y + ry, z + rz]]);
  }
  // 凸多角形を1軸方向へ押し出す。axis=2：pts=[x,y] を上下へ、axis=1：[x,z] を奥行きへ、axis=0：[y,z] を左右へ
  function prism(axis, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    const pl = [], corners = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const n = [0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const a of [a0, a1]) { const c = [0, 0, 0]; c[axis] = a; c[u] = p[0]; c[v] = p[1]; corners.push(c); }
    }
    const hi = [0, 0, 0], lo = [0, 0, 0];
    hi[axis] = 1; lo[axis] = -1;
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add({ k: 0, pl, mat, pat }, corners);
  }
  // 以降の部品を pivot 中心に回転させる
  function turn(M, pivot, move, fn) {
    const pm = curM, pt = curT, p = pivot, v = move || [0, 0, 0];
    let T = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    let R = M;
    if (pm) {
      R = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) R.push(pm[r * 3] * M[c] + pm[r * 3 + 1] * M[3 + c] + pm[r * 3 + 2] * M[6 + c]);
      T = [pm[0] * T[0] + pm[1] * T[1] + pm[2] * T[2] + pt[0], pm[3] * T[0] + pm[4] * T[1] + pm[5] * T[2] + pt[1], pm[6] * T[0] + pm[7] * T[1] + pm[8] * T[2] + pt[2]];
    }
    curM = R; curT = T; fn(); curM = pm; curT = pt;
  }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  // 任意の向きの薄い楕円体（葉・花びら・盤）。u方向の半径ru、v方向rv、法線方向rn
  function leaf(c, u, normal, ru, rv, rn, mat, pat) {
    const n = norm(normal);
    let a = norm(u);
    const d = a[0] * n[0] + a[1] * n[1] + a[2] * n[2];
    a = norm([a[0] - n[0] * d, a[1] - n[1] * d, a[2] - n[2] * d]);
    const b = cross(n, a);
    turn([a[0], b[0], n[0], a[1], b[1], n[1], a[2], b[2], n[2]], [0, 0, 0], c, () => ell(0, 0, 0, ru, rv, rn, mat, pat));
  }
  // 2点を結ぶ円柱（端は平ら）
  function pipe(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]) || 1, n = norm(d);
    const a = norm(cross(Math.abs(n[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], n)), b = cross(n, a);
    turn([a[0], b[0], n[0], a[1], b[1], n[1], a[2], b[2], n[2]], [0, 0, 0], p, () => cyl(0, 0, 0, l, r0, r1, mat, pat));
  }
  // 点列に沿う丸い管（太さは r0→r1）。mat は色の段階、または番号を受け取る関数
  function path(pts, r0, r1, mat, pat) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
    const n = Math.max(1, Math.round(tot / Math.max(0.6, Math.min(r0, r1) * 0.7))), own = !group;
    if (own) group = nextId++;
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
      ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat, pat);
    }
    if (own) group = 0;
  }
  function union(fn) { const own = !group; if (own) group = nextId++; fn(); if (own) group = 0; }
  function bez(a, b, c, d, n) {
    const list = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      list.push([0, 1, 2].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return list;
  }
  // 向きを持つ局所座標。angle=前方の向き（0=右下, PI/2=左下, PI/4=正面）。戻り値は (右手側, 前, 高さ)→世界座標
  function frame(cx, cy, angle) {
    const fx = Math.cos(angle), fy = Math.sin(angle);
    return (r, f, z) => [cx + fy * r + fx * f, cy - fx * r + fy * f, z];
  }
  function sc(p) { return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }
  // 画面に合わせた座標：u=右へ、w=手前へ、z=上へ
  function at(u, w, z) { return [w + u / 2, w - u / 2, z]; }
  // 手前を向いた板状の部品用（局所x=右、y=手前、z=上）
  function face(c, fn) { turn(Rz(-Math.PI / 4), [0, 0, 0], c, fn); }
  // ---- 立体の上に重ねる細線・点・きらめき（p, q は世界座標） ----
  function line(p, q, c, lift) { overs.push([0, p, q, c, lift === undefined ? 2 : lift]); }
  function dot(p, c, lift) { overs.push([0, p, p, c, lift === undefined ? 2 : lift]); }
  function spark(p, r, c1, c2) { overs.push([1, sc(p), r, c1 || W, c2 || c1 || W]); }

  // ---- 描画 ----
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
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 3) {
      let lo = -1e9, hi = 1e9;
      const e = p.e, ex = dx / e[0], ey = dy / e[1], ez = dz / e[2], A = ex * ex + ey * ey + ez * ez;
      for (const c of p.cs) {
        const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
        const B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
        if (D < 0) return false;
        const sq = Math.sqrt(D), a = (-B - sq) / A, b = (-B + sq) / A;
        if (a > lo) lo = a;
        if (b < hi) { hi = b; const nx = (x + b * ex) / e[0], ny = (y + b * ey) / e[1], nz = (z + b * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; hnx = nx / l; hny = ny / l; hnz = nz / l; }
      }
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; hnx = P[i]; hny = P[i + 1]; hnz = P[i + 2]; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
      if (hi < lo) return false;
      s = hi;
    } else if (p.k === 0) {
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
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      let lo = sa > za ? sa : za, top = sb >= zb;
      if (A < -1e-9) { // 傾きの急な円すいは2解の外側が内部
        top = zb >= sb || zb <= sa;
        lo = za;
        if (!top) sb = sa;
      }
      if (top) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const M = p.M;
      for (let y = p.by0; y <= p.by1; y++) {
        const sy = (y + 0.5 - OY) / K;
        for (let x = p.bx0; x <= p.bx1; x++) {
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.9 ? 4 : l > 0.6 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  function reset() { prims = []; overs = []; curM = null; curT = null; group = 0; }

  function render(f) {
    reset(); nextId = 1000;
    col.set(bcol); lin.set(blin); dep.set(bdep); oid.set(boid);
    after = null;
    scene(f, f / N * TAU);
    raster();
    if (after) after();
    // 手前の部品との境目に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = 0; continue; }
        const d = dep[i] + 7, id = oid[i];
        out[i] = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? INK : 0;
      }
    }
    const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; };
    for (const o of overs) {
      if (o[0] === 0) {
        const p = o[1], q = o[2], a = sc(p), b = sc(q);
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let j = 0; j <= n; j++) {
          const k = j / n, x = Math.round(a[0] + (b[0] - a[0]) * k), y = Math.round(a[1] + (b[1] - a[1]) * k);
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * k + o[4];
          if (d >= dep[y * size + x]) out[y * size + x] = o[3];
        }
      } else {
        const c = o[1], r = o[2];
        put(c[0], c[1], W);
        for (let k = 1; k <= r; k++) {
          const v = k === r && r > 1 ? o[4] : o[3];
          put(c[0] - k, c[1], v); put(c[0] + k, c[1], v); put(c[0], c[1] - k, v); put(c[0], c[1] + k, v);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  // 動かない部分は最初に一度だけ描いておく
  function prepare() {
    reset();
    dep.fill(-1e9); col.fill(0); lin.fill(0); oid.fill(0);
    base();
    raster();
    bcol.set(col); blin.set(lin); bdep.set(dep); boid.set(oid);
  }

  // ---- 揺らぐ蜃気楼 ----
  // 熱い砂の地面の上に、逆さの水面と椰子の像がゆらめいて浮かぶ
  OY = 60;
  function base() {
    box(-16.5, 16.5, -16.5, 16.5, 0, 5, TAN, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.abs(((x + Math.sin(y * 0.35) * 3 + 64) % 7) - 3.5) < 0.5 ? [TAN[2], TAN[2], TAN[2], TAN[2], TAN[3]] : TAN) : (z < 2.5 ? ORG : TAN)));
    ell(-7, -5, 5, 8, 6, 3.4, TAN);
    ell(6, 7, 5, 6.5, 8, 2.4, TAN);
    const c = at(-20, 8, 0);
    cyl(c[0], c[1], 4, 14, 2, 2, GRN); ball(c[0], c[1], 14, 2, GRN);
    path([[c[0], c[1], 8], [c[0] - 2.4, c[1] + 2.4, 8.4], [c[0] - 2.4, c[1] + 2.4, 12]], 1.2, 1.2, GRN);
    path([[c[0], c[1], 7], [c[0] + 2.4, c[1] - 2.4, 7.4], [c[0] + 2.4, c[1] - 2.4, 10]], 1.2, 1.2, GRN);
  }
  function palm(u, w, top, L, sc) {
    const root = at(u, w, top), tip = at(u + 4 * sc, w, top - L);
    path(bez(root, at(u - 3, w, top - L * 0.4), at(u + 2, w, top - L * 0.7), tip, 10), 2.2 * sc, 1.3 * sc, k => (Math.floor(k * 7) % 2 ? BRN : ramp(["#62321f", "#8c4c28", "#b87038", "#dc9c58", "#eac68a"])));
    for (let i = 0; i < 6; i++) {
      const q = i * TAU / 6 + 0.4, d = [Math.cos(q), Math.sin(q), 0];
      const p1 = [tip[0] + d[0] * 4.5 * sc, tip[1] + d[1] * 4.5 * sc, tip[2] - 3.5 * sc];
      const p2 = [tip[0] + d[0] * 9 * sc, tip[1] + d[1] * 9 * sc, tip[2] - 1.5 * sc];
      path([tip, p1, p2], 1.9 * sc, 0.6, GRN);
    }
    ball(tip[0] + 1, tip[1] + 1, tip[2] + 1.5, 1.8 * sc, ORG);
  }
  function scene(f, a) {
    const fade = Math.max(0, Math.sin(a - 1.6));
    const c = at(0, -2, 43);
    cyl(c[0], c[1], c[2] - 2, c[2], 12.5, 12.5, BLUE, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(((x - y + Math.sin((x + y) * 0.3 - a) * 3 + 64) % 9) - 4.5) < 0.7 ? [BLUE[4], BLUE[4], BLUE[4], W, W] : BLUE));
    palm(-11, 2, 41, 15, 0.9);
    palm(10, 0, 41, 19, 1);
    after = () => {
      const c2 = col.slice(), o2 = oid.slice(), l2 = lin.slice(), d2 = dep.slice();
      for (let y = 1; y < 46; y++) {
        const amp = (y > 16 ? 1 : 0.4) + fade * 2.4 + (y > 36 ? 0.8 : 0);
        const dx = Math.round(Math.sin(y * 0.75 - a * 3) * amp);
        const gone = fade > 0.2 && ((y + Math.floor(f / 2)) % 5) < fade * 3.2;
        for (let x = 1; x < size - 1; x++) {
          const i = y * size + x, j = i - dx;
          const src = !gone && x - dx > 0 && x - dx < size - 1 && oid[j] >= 1000;
          if (oid[i] >= 1000 || src) {
            c2[i] = src ? col[j] : 0; o2[i] = src ? oid[j] : 0; l2[i] = src ? lin[j] : 0; d2[i] = src ? dep[j] : -1e9;
          }
        }
      }
      col.set(c2); oid.set(o2); lin.set(l2); dep.set(d2);
    };
    // かげろうと太陽
    for (let i = 0; i < 3; i++) {
      const u = -12 + i * 12 + Math.sin(a * 2 + i * 2) * 3, z = 9 + i % 2 * 3;
      for (let k = 0; k < 9; k++) dot(at(u + k - 4, 4, z + Math.sin(k * 0.9 + a * 4) * 0.8), i === 1 ? BLUE[3] : GOLD[2], 40);
    }
    const s = at(-28, -6, 24);
    ball(s[0], s[1], s[2], 3.6, GOLD);
  }

  prepare();
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mirage_oasis_iso;
},
function(){
const lichen_rock_iso = (() => {
  // 岩を彩る地衣類　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の各点へ視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int32Array(len);
  const bcol = new Uint32Array(len), blin = new Uint32Array(len), bdep = new Float32Array(len), boid = new Int32Array(len);

  function pack(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function ramp(list) { return list.map(pack); }
  function flat(h) { const c = pack(h); return [c, c, c, c, c]; }
  const INK = pack("#251728"), W = pack("#fffefd");
  const RED = ramp(["#6e0f24", "#a81c30", "#d93438", "#f4604a", "#ff9a78"]);
  const ORG = ramp(["#8a3414", "#c4561c", "#f08228", "#ffab46", "#ffd488"]);
  const GOLD = ramp(["#7c4a14", "#b8781c", "#eeb030", "#ffd858", "#fff4ac"]);
  const GRN = ramp(["#173f2c", "#246a3a", "#3a9a46", "#66c455", "#b0e678"]);
  const LIME = ramp(["#3d6220", "#649428", "#94c232", "#c4e250", "#eefa98"]);
  const GRY = ramp(["#33334a", "#50546c", "#767c92", "#a0a8ba", "#ccd2de"]);

  const LX = -0.256, LY = 0.513, LZ = 0.82;
  // OX・OY は原点の画面位置、K は拡大率
  let OX = 40, OY = 52, K = 1, after = null, prims = [], overs = [], nextId = 1, curM = null, curT = null, group = 0;

  // ---- 部品の登録 ----
  function add(o, pts, rad) {
    o.M = curM; o.t = curT; o.id = group || nextId++;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) {
      let X = p[0], Y = p[1], Z = p[2];
      if (curM) {
        const m = curM, t = curT;
        X = m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0];
        Y = m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1];
        Z = m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2];
      }
      const sx = OX + K * (X - Y), sy = OY + K * ((X + Y) * 0.5 - Z);
      const rx = rad ? K * rad[0] : 0, ry = rad ? K * rad[1] : 0;
      x0 = Math.min(x0, sx - rx); x1 = Math.max(x1, sx + rx); y0 = Math.min(y0, sy - ry); y1 = Math.max(y1, sy + ry);
    }
    o.bx0 = Math.max(1, Math.floor(x0)); o.bx1 = Math.min(size - 2, Math.ceil(x1));
    o.by0 = Math.max(1, Math.floor(y0)); o.by1 = Math.min(size - 2, Math.ceil(y1));
    prims.push(o);
  }
  function ell(x, y, z, rx, ry, rz, mat, pat) { // 楕円体
    let rad;
    if (curM) { const r = Math.max(rx, ry, rz); rad = [r * 1.415, r * 1.225]; }
    else rad = [Math.hypot(rx, ry), Math.hypot(rx * 0.5, ry * 0.5, rz)];
    add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, [[x, y, z]], rad);
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  function cyl(x, y, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
    const r = Math.max(r0, r1);
    add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [
      [x - r, y - r, z0], [x + r, y - r, z0], [x - r, y + r, z0], [x + r, y + r, z0],
      [x - r, y - r, z1], [x + r, y - r, z1], [x - r, y + r, z1], [x + r, y + r, z1]]);
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
    add({ k: 0, pl, mat, pat }, [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]]);
  }
  // 楕円体を平面 [a,b,c,d]（ax+by+cz<=d の側を残す）や、同じ大きさの別の楕円体 c2 との重なりで切り出す
  function cut(x, y, z, rx, ry, rz, c2, planes, mat, pat) {
    add({ k: 3, cs: c2 ? [[x, y, z], c2] : [[x, y, z]], e: [rx, ry, rz], pl: planes.flat(), mat, pat }, [
      [x - rx, y - ry, z - rz], [x + rx, y - ry, z - rz], [x - rx, y + ry, z - rz], [x + rx, y + ry, z - rz],
      [x - rx, y - ry, z + rz], [x + rx, y - ry, z + rz], [x - rx, y + ry, z + rz], [x + rx, y + ry, z + rz]]);
  }
  // 凸多角形を1軸方向へ押し出す。axis=2：pts=[x,y] を上下へ、axis=1：[x,z] を奥行きへ、axis=0：[y,z] を左右へ
  function prism(axis, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    const pl = [], corners = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const n = [0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const a of [a0, a1]) { const c = [0, 0, 0]; c[axis] = a; c[u] = p[0]; c[v] = p[1]; corners.push(c); }
    }
    const hi = [0, 0, 0], lo = [0, 0, 0];
    hi[axis] = 1; lo[axis] = -1;
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add({ k: 0, pl, mat, pat }, corners);
  }
  // 以降の部品を pivot 中心に回転させる
  function turn(M, pivot, move, fn) {
    const pm = curM, pt = curT, p = pivot, v = move || [0, 0, 0];
    let T = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    let R = M;
    if (pm) {
      R = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) R.push(pm[r * 3] * M[c] + pm[r * 3 + 1] * M[3 + c] + pm[r * 3 + 2] * M[6 + c]);
      T = [pm[0] * T[0] + pm[1] * T[1] + pm[2] * T[2] + pt[0], pm[3] * T[0] + pm[4] * T[1] + pm[5] * T[2] + pt[1], pm[6] * T[0] + pm[7] * T[1] + pm[8] * T[2] + pt[2]];
    }
    curM = R; curT = T; fn(); curM = pm; curT = pt;
  }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  // 任意の向きの薄い楕円体（葉・花びら・盤）。u方向の半径ru、v方向rv、法線方向rn
  function leaf(c, u, normal, ru, rv, rn, mat, pat) {
    const n = norm(normal);
    let a = norm(u);
    const d = a[0] * n[0] + a[1] * n[1] + a[2] * n[2];
    a = norm([a[0] - n[0] * d, a[1] - n[1] * d, a[2] - n[2] * d]);
    const b = cross(n, a);
    turn([a[0], b[0], n[0], a[1], b[1], n[1], a[2], b[2], n[2]], [0, 0, 0], c, () => ell(0, 0, 0, ru, rv, rn, mat, pat));
  }
  // 2点を結ぶ円柱（端は平ら）
  function pipe(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]) || 1, n = norm(d);
    const a = norm(cross(Math.abs(n[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], n)), b = cross(n, a);
    turn([a[0], b[0], n[0], a[1], b[1], n[1], a[2], b[2], n[2]], [0, 0, 0], p, () => cyl(0, 0, 0, l, r0, r1, mat, pat));
  }
  // 点列に沿う丸い管（太さは r0→r1）。mat は色の段階、または番号を受け取る関数
  function path(pts, r0, r1, mat, pat) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
    const n = Math.max(1, Math.round(tot / Math.max(0.6, Math.min(r0, r1) * 0.7))), own = !group;
    if (own) group = nextId++;
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
      ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat, pat);
    }
    if (own) group = 0;
  }
  function union(fn) { const own = !group; if (own) group = nextId++; fn(); if (own) group = 0; }
  function bez(a, b, c, d, n) {
    const list = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      list.push([0, 1, 2].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return list;
  }
  // 向きを持つ局所座標。angle=前方の向き（0=右下, PI/2=左下, PI/4=正面）。戻り値は (右手側, 前, 高さ)→世界座標
  function frame(cx, cy, angle) {
    const fx = Math.cos(angle), fy = Math.sin(angle);
    return (r, f, z) => [cx + fy * r + fx * f, cy - fx * r + fy * f, z];
  }
  function sc(p) { return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }
  // 画面に合わせた座標：u=右へ、w=手前へ、z=上へ
  function at(u, w, z) { return [w + u / 2, w - u / 2, z]; }
  // 手前を向いた板状の部品用（局所x=右、y=手前、z=上）
  function face(c, fn) { turn(Rz(-Math.PI / 4), [0, 0, 0], c, fn); }
  // ---- 立体の上に重ねる細線・点・きらめき（p, q は世界座標） ----
  function line(p, q, c, lift) { overs.push([0, p, q, c, lift === undefined ? 2 : lift]); }
  function dot(p, c, lift) { overs.push([0, p, p, c, lift === undefined ? 2 : lift]); }
  function spark(p, r, c1, c2) { overs.push([1, sc(p), r, c1 || W, c2 || c1 || W]); }

  // ---- 描画 ----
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
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 3) {
      let lo = -1e9, hi = 1e9;
      const e = p.e, ex = dx / e[0], ey = dy / e[1], ez = dz / e[2], A = ex * ex + ey * ey + ez * ez;
      for (const c of p.cs) {
        const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
        const B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
        if (D < 0) return false;
        const sq = Math.sqrt(D), a = (-B - sq) / A, b = (-B + sq) / A;
        if (a > lo) lo = a;
        if (b < hi) { hi = b; const nx = (x + b * ex) / e[0], ny = (y + b * ey) / e[1], nz = (z + b * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; hnx = nx / l; hny = ny / l; hnz = nz / l; }
      }
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; hnx = P[i]; hny = P[i + 1]; hnz = P[i + 2]; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
      if (hi < lo) return false;
      s = hi;
    } else if (p.k === 0) {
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
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      let lo = sa > za ? sa : za, top = sb >= zb;
      if (A < -1e-9) { // 傾きの急な円すいは2解の外側が内部
        top = zb >= sb || zb <= sa;
        lo = za;
        if (!top) sb = sa;
      }
      if (top) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const M = p.M;
      for (let y = p.by0; y <= p.by1; y++) {
        const sy = (y + 0.5 - OY) / K;
        for (let x = p.bx0; x <= p.bx1; x++) {
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.9 ? 4 : l > 0.6 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  function reset() { prims = []; overs = []; curM = null; curT = null; group = 0; }

  function render(f) {
    reset(); nextId = 1000;
    col.set(bcol); lin.set(blin); dep.set(bdep); oid.set(boid);
    after = null;
    scene(f, f / N * TAU);
    raster();
    if (after) after();
    // 手前の部品との境目に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = 0; continue; }
        const d = dep[i] + 7, id = oid[i];
        out[i] = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? INK : 0;
      }
    }
    const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; };
    for (const o of overs) {
      if (o[0] === 0) {
        const p = o[1], q = o[2], a = sc(p), b = sc(q);
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let j = 0; j <= n; j++) {
          const k = j / n, x = Math.round(a[0] + (b[0] - a[0]) * k), y = Math.round(a[1] + (b[1] - a[1]) * k);
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * k + o[4];
          if (d >= dep[y * size + x]) out[y * size + x] = o[3];
        }
      } else {
        const c = o[1], r = o[2];
        put(c[0], c[1], W);
        for (let k = 1; k <= r; k++) {
          const v = k === r && r > 1 ? o[4] : o[3];
          put(c[0] - k, c[1], v); put(c[0] + k, c[1], v); put(c[0], c[1] - k, v); put(c[0], c[1] + k, v);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  // 動かない部分は最初に一度だけ描いておく
  function prepare() {
    reset();
    dep.fill(-1e9); col.fill(0); lin.fill(0); oid.fill(0);
    base();
    raster();
    bcol.set(col); blin.set(lin); bdep.set(dep); boid.set(oid);
  }

  // ---- 岩を彩る地衣類 ----
  // 面取りした岩の表面を、円い地衣類がじわりと広がる
  OY = 52.0;
  OX = 40.5;
  K = 0.959;
  const SAGE = ramp(["#3c6458", "#5e8c76", "#90bc98", "#c8e4b8", "#eef8d8"]);
  let grow = 0;
  const GRAIN = [GRY[0], GRY[0], GRY[1], GRY[1], GRY[2]], RIM = [GRY[0], GRY[0], GRY[0], GRY[0], GRY[1]];
  const tones = P => ({ edge: [P[1], P[2], P[3], P[3], P[4]], ring: [P[0], P[0], P[1], P[1], P[2]], dark: [P[0], P[1], P[2], P[2], P[3]] });
  const LIO = tones(ORG), LIS = tones(SAGE);
  const patches = [[2, 14, 17, 7.5, 0, 1], [15, 5, 14, 7, 1, 2], [-4, -2, 30, 7.5, 1, 3], [-12, 15, 13, 5.5, 1, 4], [14, -10, 18, 6, 0, 5], [8, 8, 26, 4.5, 0, 6], [-14, 6, 24, 4.5, 0, 7], [17, 12, 6, 5, 1, 8]];
  function skin(x, y, z) {
    for (const [px, py, pz, pr, kind, seed] of patches) {
      const dx = x - px, dy = y - py, dz = z - pz, d2 = dx * dx + dy * dy + dz * dz;
      if (d2 > pr * pr * 1.5) continue;
      const d = Math.sqrt(d2), q = Math.atan2(dz, dx - dy), R = pr * (0.62 + 0.42 * grow) + Math.sin(q * 7 + seed) * 0.5 + Math.sin(q * 11 + seed * 2) * 0.35;
      if (d > R + 0.9) continue;
      const P = kind ? LIS : LIO;
      if (d > R) return RIM;
      if (d > R - 1.6) return P.edge;
      if (d > R * 0.3 && d < R * 0.55) return P.ring;
      return (Math.round(x) * 3 + Math.round(y) * 5 + Math.round(z)) % 5 === 0 ? P.edge : P.dark;
    }
    return (Math.round(x) * 23 + Math.round(y) * 17 + Math.round(z) * 7) % 29 === 0 ? GRAIN : GRY;
  }
  // 岩は形が変わらないので、表面の座標と明るさを最初に一度だけ記録して模様だけ塗り替える
  const spots = new Array(size * size);
  function record(x, y, z, nx, ny, nz) {
    const px = Math.floor(OX + K * (x - y)), py = Math.floor(OY + K * ((x + y) * 0.5 - z)), l = nx * LX + ny * LY + nz * LZ;
    spots[py * size + px] = [x, y, z, l > 0.9 ? 4 : l > 0.6 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
    return GRY;
  }
  function base() {
    union(() => {
      cut(-1, 0, 5, 20, 21, 29, null, [[0.45, 0.35, 1, 27], [1, 0.1, 0.25, 19], [0.1, 1, 0.2, 19], [-0.3, 0.8, 0.7, 25], [0.85, -0.45, 0.4, 22], [0, 0, -1, 0]], GRY, record);
      cut(8, 9, 3, 12, 12, 16, null, [[0.2, 0.3, 1, 18], [1, 0.4, 0.2, 18], [0, 0, -1, 0]], GRY, record);
    });
  }
  function cup(x, y, z, h) {
    const H = h * (0.35 + 0.65 * grow);
    cyl(x, y, z, z + H, 1.2, 1.4, SAGE);
    cyl(x, y, z + H, z + H + 3.4, 1.4, 3.6, SAGE, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? (Math.hypot(lx - x, ly - y) < 2.2 ? [SAGE[0], SAGE[0], SAGE[0], SAGE[0], SAGE[1]] : [SAGE[2], SAGE[3], SAGE[3], SAGE[4], SAGE[4]]) : SAGE));
    if (grow > 0.6) { dot([x + 2.4, y - 2, z + H + 4], RED[2], 4); dot([x - 2, y + 2.4, z + H + 4], RED[2], 4); }
  }
  function scene(f, a) {
    grow = (1 - Math.cos(a)) / 2;
    after = () => {
      for (let i = 0; i < spots.length; i++) {
        const p = spots[i];
        if (!p || dep[i] !== bdep[i]) continue;
        const r = skin(p[0], p[1], p[2]);
        col[i] = r[p[3]]; lin[i] = r[0];
      }
    };
    cup(-8, -4, 28, 7);
    cup(-1, -8, 28, 10);
    cup(4, 2, 25, 8);
    cup(-10, 7, 22, 4);
    for (const [u, w, r] of [[-27, 8, 3.2], [-21, 14, 2.4], [26, 9, 3.4], [21, 15, 2.2], [3, 22, 2.6]]) {
      const c = at(u, w, 1.5);
      ball(c[0], c[1], c[2], r, GRN);
    }
    if (f % 24 < 8) spark(at(-18, 0, 36), 2 - Math.floor((f % 24) / 4), GOLD[3]);
    if ((f + 12) % 24 < 8) spark(at(20, 0, 34), 2 - Math.floor(((f + 12) % 24) / 4), LIME[3]);
  }

  prepare();
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return lichen_rock_iso;
},
function(){
const shotel_blade_iso = (() => {
  // 三日月形の曲剣ショーテル　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の各点へ視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int32Array(len);
  const bcol = new Uint32Array(len), blin = new Uint32Array(len), bdep = new Float32Array(len), boid = new Int32Array(len);

  function pack(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function ramp(list) { return list.map(pack); }
  function flat(h) { const c = pack(h); return [c, c, c, c, c]; }
  const INK = pack("#251728"), W = pack("#fffefd");
  const RED = ramp(["#6e0f24", "#a81c30", "#d93438", "#f4604a", "#ff9a78"]);
  const GOLD = ramp(["#7c4a14", "#b8781c", "#eeb030", "#ffd858", "#fff4ac"]);
  const BLUE = ramp(["#1a2660", "#24489c", "#2f74d4", "#50a8f0", "#a4e0ff"]);
  const BRN = ramp(["#3c1e1c", "#62321f", "#8c4c28", "#b87038", "#dc9c58"]);
  const TAN = ramp(["#7a5236", "#a87848", "#cda066", "#eac68a", "#fbe6b8"]);

  const LX = -0.256, LY = 0.513, LZ = 0.82;
  // OX・OY は原点の画面位置、K は拡大率
  let OX = 40, OY = 52, K = 1, after = null, prims = [], overs = [], nextId = 1, curM = null, curT = null, group = 0;

  // ---- 部品の登録 ----
  function add(o, pts, rad) {
    o.M = curM; o.t = curT; o.id = group || nextId++;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) {
      let X = p[0], Y = p[1], Z = p[2];
      if (curM) {
        const m = curM, t = curT;
        X = m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0];
        Y = m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1];
        Z = m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2];
      }
      const sx = OX + K * (X - Y), sy = OY + K * ((X + Y) * 0.5 - Z);
      const rx = rad ? K * rad[0] : 0, ry = rad ? K * rad[1] : 0;
      x0 = Math.min(x0, sx - rx); x1 = Math.max(x1, sx + rx); y0 = Math.min(y0, sy - ry); y1 = Math.max(y1, sy + ry);
    }
    o.bx0 = Math.max(1, Math.floor(x0)); o.bx1 = Math.min(size - 2, Math.ceil(x1));
    o.by0 = Math.max(1, Math.floor(y0)); o.by1 = Math.min(size - 2, Math.ceil(y1));
    prims.push(o);
  }
  function ell(x, y, z, rx, ry, rz, mat, pat) { // 楕円体
    let rad;
    if (curM) { const r = Math.max(rx, ry, rz); rad = [r * 1.415, r * 1.225]; }
    else rad = [Math.hypot(rx, ry), Math.hypot(rx * 0.5, ry * 0.5, rz)];
    add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, [[x, y, z]], rad);
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  function cyl(x, y, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
    const r = Math.max(r0, r1);
    add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [
      [x - r, y - r, z0], [x + r, y - r, z0], [x - r, y + r, z0], [x + r, y + r, z0],
      [x - r, y - r, z1], [x + r, y - r, z1], [x - r, y + r, z1], [x + r, y + r, z1]]);
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
    add({ k: 0, pl, mat, pat }, [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]]);
  }
  // 楕円体を平面 [a,b,c,d]（ax+by+cz<=d の側を残す）や、同じ大きさの別の楕円体 c2 との重なりで切り出す
  function cut(x, y, z, rx, ry, rz, c2, planes, mat, pat) {
    add({ k: 3, cs: c2 ? [[x, y, z], c2] : [[x, y, z]], e: [rx, ry, rz], pl: planes.flat(), mat, pat }, [
      [x - rx, y - ry, z - rz], [x + rx, y - ry, z - rz], [x - rx, y + ry, z - rz], [x + rx, y + ry, z - rz],
      [x - rx, y - ry, z + rz], [x + rx, y - ry, z + rz], [x - rx, y + ry, z + rz], [x + rx, y + ry, z + rz]]);
  }
  // 凸多角形を1軸方向へ押し出す。axis=2：pts=[x,y] を上下へ、axis=1：[x,z] を奥行きへ、axis=0：[y,z] を左右へ
  function prism(axis, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    const pl = [], corners = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const n = [0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const a of [a0, a1]) { const c = [0, 0, 0]; c[axis] = a; c[u] = p[0]; c[v] = p[1]; corners.push(c); }
    }
    const hi = [0, 0, 0], lo = [0, 0, 0];
    hi[axis] = 1; lo[axis] = -1;
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add({ k: 0, pl, mat, pat }, corners);
  }
  // 以降の部品を pivot 中心に回転させる
  function turn(M, pivot, move, fn) {
    const pm = curM, pt = curT, p = pivot, v = move || [0, 0, 0];
    let T = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    let R = M;
    if (pm) {
      R = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) R.push(pm[r * 3] * M[c] + pm[r * 3 + 1] * M[3 + c] + pm[r * 3 + 2] * M[6 + c]);
      T = [pm[0] * T[0] + pm[1] * T[1] + pm[2] * T[2] + pt[0], pm[3] * T[0] + pm[4] * T[1] + pm[5] * T[2] + pt[1], pm[6] * T[0] + pm[7] * T[1] + pm[8] * T[2] + pt[2]];
    }
    curM = R; curT = T; fn(); curM = pm; curT = pt;
  }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  // 任意の向きの薄い楕円体（葉・花びら・盤）。u方向の半径ru、v方向rv、法線方向rn
  function leaf(c, u, normal, ru, rv, rn, mat, pat) {
    const n = norm(normal);
    let a = norm(u);
    const d = a[0] * n[0] + a[1] * n[1] + a[2] * n[2];
    a = norm([a[0] - n[0] * d, a[1] - n[1] * d, a[2] - n[2] * d]);
    const b = cross(n, a);
    turn([a[0], b[0], n[0], a[1], b[1], n[1], a[2], b[2], n[2]], [0, 0, 0], c, () => ell(0, 0, 0, ru, rv, rn, mat, pat));
  }
  // 2点を結ぶ円柱（端は平ら）
  function pipe(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]) || 1, n = norm(d);
    const a = norm(cross(Math.abs(n[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], n)), b = cross(n, a);
    turn([a[0], b[0], n[0], a[1], b[1], n[1], a[2], b[2], n[2]], [0, 0, 0], p, () => cyl(0, 0, 0, l, r0, r1, mat, pat));
  }
  // 点列に沿う丸い管（太さは r0→r1）。mat は色の段階、または番号を受け取る関数
  function path(pts, r0, r1, mat, pat) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
    const n = Math.max(1, Math.round(tot / Math.max(0.6, Math.min(r0, r1) * 0.7))), own = !group;
    if (own) group = nextId++;
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
      ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat, pat);
    }
    if (own) group = 0;
  }
  function union(fn) { const own = !group; if (own) group = nextId++; fn(); if (own) group = 0; }
  function bez(a, b, c, d, n) {
    const list = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      list.push([0, 1, 2].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return list;
  }
  // 向きを持つ局所座標。angle=前方の向き（0=右下, PI/2=左下, PI/4=正面）。戻り値は (右手側, 前, 高さ)→世界座標
  function frame(cx, cy, angle) {
    const fx = Math.cos(angle), fy = Math.sin(angle);
    return (r, f, z) => [cx + fy * r + fx * f, cy - fx * r + fy * f, z];
  }
  function sc(p) { return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }
  // 画面に合わせた座標：u=右へ、w=手前へ、z=上へ
  function at(u, w, z) { return [w + u / 2, w - u / 2, z]; }
  // 手前を向いた板状の部品用（局所x=右、y=手前、z=上）
  function face(c, fn) { turn(Rz(-Math.PI / 4), [0, 0, 0], c, fn); }
  // ---- 立体の上に重ねる細線・点・きらめき（p, q は世界座標） ----
  function line(p, q, c, lift) { overs.push([0, p, q, c, lift === undefined ? 2 : lift]); }
  function dot(p, c, lift) { overs.push([0, p, p, c, lift === undefined ? 2 : lift]); }
  function spark(p, r, c1, c2) { overs.push([1, sc(p), r, c1 || W, c2 || c1 || W]); }

  // ---- 描画 ----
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
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 3) {
      let lo = -1e9, hi = 1e9;
      const e = p.e, ex = dx / e[0], ey = dy / e[1], ez = dz / e[2], A = ex * ex + ey * ey + ez * ez;
      for (const c of p.cs) {
        const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
        const B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
        if (D < 0) return false;
        const sq = Math.sqrt(D), a = (-B - sq) / A, b = (-B + sq) / A;
        if (a > lo) lo = a;
        if (b < hi) { hi = b; const nx = (x + b * ex) / e[0], ny = (y + b * ey) / e[1], nz = (z + b * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; hnx = nx / l; hny = ny / l; hnz = nz / l; }
      }
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; hnx = P[i]; hny = P[i + 1]; hnz = P[i + 2]; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
      if (hi < lo) return false;
      s = hi;
    } else if (p.k === 0) {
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
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      let lo = sa > za ? sa : za, top = sb >= zb;
      if (A < -1e-9) { // 傾きの急な円すいは2解の外側が内部
        top = zb >= sb || zb <= sa;
        lo = za;
        if (!top) sb = sa;
      }
      if (top) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const M = p.M;
      for (let y = p.by0; y <= p.by1; y++) {
        const sy = (y + 0.5 - OY) / K;
        for (let x = p.bx0; x <= p.bx1; x++) {
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.9 ? 4 : l > 0.6 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  function reset() { prims = []; overs = []; curM = null; curT = null; group = 0; }

  function render(f) {
    reset(); nextId = 1000;
    col.set(bcol); lin.set(blin); dep.set(bdep); oid.set(boid);
    after = null;
    scene(f, f / N * TAU);
    raster();
    if (after) after();
    // 手前の部品との境目に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = 0; continue; }
        const d = dep[i] + 7, id = oid[i];
        out[i] = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? INK : 0;
      }
    }
    const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; };
    for (const o of overs) {
      if (o[0] === 0) {
        const p = o[1], q = o[2], a = sc(p), b = sc(q);
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let j = 0; j <= n; j++) {
          const k = j / n, x = Math.round(a[0] + (b[0] - a[0]) * k), y = Math.round(a[1] + (b[1] - a[1]) * k);
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * k + o[4];
          if (d >= dep[y * size + x]) out[y * size + x] = o[3];
        }
      } else {
        const c = o[1], r = o[2];
        put(c[0], c[1], W);
        for (let k = 1; k <= r; k++) {
          const v = k === r && r > 1 ? o[4] : o[3];
          put(c[0] - k, c[1], v); put(c[0] + k, c[1], v); put(c[0], c[1] - k, v); put(c[0], c[1] + k, v);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  // 動かない部分は最初に一度だけ描いておく
  function prepare() {
    reset();
    dep.fill(-1e9); col.fill(0); lin.fill(0); oid.fill(0);
    base();
    raster();
    bcol.set(col); blin.set(lin); bdep.set(dep); boid.set(oid);
  }

  // ---- 三日月形の曲剣ショーテル ----
  // 厚みのある三日月刃を斜めの面に立てる
  OY = 40;
  const STEEL = ramp(["#50546c", "#767c92", "#a0a8ba", "#ccd2de", "#f4f4fa"]);
  function base() {}
  function scene(f, a) {
    const bob = Math.sin(a) * 1.4, R = 24, a0 = 150 * Math.PI / 180, span = 200 * Math.PI / 180;
    const at3 = (s, off, y) => { const q = a0 + span * s; return [Math.cos(q) * (R + off), y || 0, -Math.sin(q) * (R + off) + bob]; };
    const width = s => 5.2 * Math.pow(Math.max(0, 1 - Math.pow(s, 2.4)), 0.75) + 0.3;
    const xz = (s, off) => { const p = at3(s, off); return [p[0], p[2]]; };
    const g0 = (f % 24) / 24 * 1.15;
    union(() => {
      for (let i = 0; i < 26; i++) {
        const s = i / 26, t = (i + 1) / 26, glow = Math.abs((s + t) / 2 - g0 + 0.04) < 0.055;
        const hi = [BLUE[4], BLUE[4], W, W, W];
        prism(1, -1, 1, [xz(s, width(s)), xz(t, width(t)), xz(t, -width(t)), xz(s, -width(s))], glow ? hi : STEEL);
        prism(1, -2.4, 2.4, [xz(s, width(s) * 0.45), xz(t, width(t) * 0.45), xz(t, -width(t) * 0.45), xz(s, -width(s) * 0.45)], glow ? hi : ramp(["#33334a", "#50546c", "#767c92", "#a0a8ba", "#ccd2de"]));
      }
    });
    const sp = Math.min(0.97, g0);
    spark(at3(sp, width(sp), 2), 3, BLUE[3], BLUE[4]);
    const h = at3(0, 0), D = [0.5, 0, -0.866];
    const P = k => [h[0] + D[0] * k, 0, h[2] + D[2] * k];
    pipe(P(0), P(14), 2.8, 2.6, BRN, (x, y, z) => (Math.floor(z / 2.6) % 2 ? BRN : TAN));
    pipe([h[0] - 6.5, 0, h[2] - 3.7], [h[0] + 6.5, 0, h[2] + 3.7], 2.2, 2.2, GOLD);
    for (const s of [-1, 1]) ball(h[0] + s * 6.5, 0, h[2] + s * 3.7, 2.4, GOLD);
    ball(h[0], 2.4, h[2], 2, RED);
    const e = P(16);
    ball(e[0], 0, e[2], 3.6, GOLD);
    const t = (f + 24) % 48;
    if (t >= 24 && t < 40) {
      const u = (t - 24) / 16;
      for (let k = 0; k < 3; k++) {
        const p = bez(at(8 + k * 6, 6, 27 - k), at(22 + k * 3, 6, 20), at(20 + k * 2, 6, 4), at(-2 + k * 5, 6, -6 + k), 20);
        const from = Math.floor(Math.max(0, u - 0.5) * 2 * 20), to = Math.floor(Math.min(1, u * 2) * 20);
        for (let i = from; i < to; i++) line(p[i], p[i + 1], i > to - 5 ? W : BLUE[2], 60);
      }
    } else {
      line(at(14, 6, 10), at(19, 6, 6), BLUE[2], 60);
      line(at(19, 6, 13), at(23, 6, 10), BLUE[3], 60);
    }
  }

  prepare();
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return shotel_blade_iso;
},
function(){
const speargun_iso = (() => {
  // 水中銃　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の各点へ視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int32Array(len);
  const bcol = new Uint32Array(len), blin = new Uint32Array(len), bdep = new Float32Array(len), boid = new Int32Array(len);

  function pack(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function ramp(list) { return list.map(pack); }
  function flat(h) { const c = pack(h); return [c, c, c, c, c]; }
  const INK = pack("#251728"), W = pack("#fffefd");
  const ORG = ramp(["#8a3414", "#c4561c", "#f08228", "#ffab46", "#ffd488"]);
  const BLUE = ramp(["#1a2660", "#24489c", "#2f74d4", "#50a8f0", "#a4e0ff"]);
  const TAN = ramp(["#7a5236", "#a87848", "#cda066", "#eac68a", "#fbe6b8"]);
  const WHT = ramp(["#8c8cb0", "#b8bcd4", "#dce0ee", "#f4f4fa", "#fffefd"]);
  const GRY = ramp(["#33334a", "#50546c", "#767c92", "#a0a8ba", "#ccd2de"]);
  const DRK = ramp(["#1c1424", "#2c2438", "#40384e", "#5a526c", "#807a98"]);

  const LX = -0.256, LY = 0.513, LZ = 0.82;
  // OX・OY は原点の画面位置、K は拡大率
  let OX = 40, OY = 52, K = 1, after = null, prims = [], overs = [], nextId = 1, curM = null, curT = null, group = 0;

  // ---- 部品の登録 ----
  function add(o, pts, rad) {
    o.M = curM; o.t = curT; o.id = group || nextId++;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) {
      let X = p[0], Y = p[1], Z = p[2];
      if (curM) {
        const m = curM, t = curT;
        X = m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0];
        Y = m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1];
        Z = m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2];
      }
      const sx = OX + K * (X - Y), sy = OY + K * ((X + Y) * 0.5 - Z);
      const rx = rad ? K * rad[0] : 0, ry = rad ? K * rad[1] : 0;
      x0 = Math.min(x0, sx - rx); x1 = Math.max(x1, sx + rx); y0 = Math.min(y0, sy - ry); y1 = Math.max(y1, sy + ry);
    }
    o.bx0 = Math.max(1, Math.floor(x0)); o.bx1 = Math.min(size - 2, Math.ceil(x1));
    o.by0 = Math.max(1, Math.floor(y0)); o.by1 = Math.min(size - 2, Math.ceil(y1));
    prims.push(o);
  }
  function ell(x, y, z, rx, ry, rz, mat, pat) { // 楕円体
    let rad;
    if (curM) { const r = Math.max(rx, ry, rz); rad = [r * 1.415, r * 1.225]; }
    else rad = [Math.hypot(rx, ry), Math.hypot(rx * 0.5, ry * 0.5, rz)];
    add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, [[x, y, z]], rad);
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  function cyl(x, y, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
    const r = Math.max(r0, r1);
    add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [
      [x - r, y - r, z0], [x + r, y - r, z0], [x - r, y + r, z0], [x + r, y + r, z0],
      [x - r, y - r, z1], [x + r, y - r, z1], [x - r, y + r, z1], [x + r, y + r, z1]]);
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
    add({ k: 0, pl, mat, pat }, [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]]);
  }
  // 楕円体を平面 [a,b,c,d]（ax+by+cz<=d の側を残す）や、同じ大きさの別の楕円体 c2 との重なりで切り出す
  function cut(x, y, z, rx, ry, rz, c2, planes, mat, pat) {
    add({ k: 3, cs: c2 ? [[x, y, z], c2] : [[x, y, z]], e: [rx, ry, rz], pl: planes.flat(), mat, pat }, [
      [x - rx, y - ry, z - rz], [x + rx, y - ry, z - rz], [x - rx, y + ry, z - rz], [x + rx, y + ry, z - rz],
      [x - rx, y - ry, z + rz], [x + rx, y - ry, z + rz], [x - rx, y + ry, z + rz], [x + rx, y + ry, z + rz]]);
  }
  // 凸多角形を1軸方向へ押し出す。axis=2：pts=[x,y] を上下へ、axis=1：[x,z] を奥行きへ、axis=0：[y,z] を左右へ
  function prism(axis, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    const pl = [], corners = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const n = [0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const a of [a0, a1]) { const c = [0, 0, 0]; c[axis] = a; c[u] = p[0]; c[v] = p[1]; corners.push(c); }
    }
    const hi = [0, 0, 0], lo = [0, 0, 0];
    hi[axis] = 1; lo[axis] = -1;
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add({ k: 0, pl, mat, pat }, corners);
  }
  // 以降の部品を pivot 中心に回転させる
  function turn(M, pivot, move, fn) {
    const pm = curM, pt = curT, p = pivot, v = move || [0, 0, 0];
    let T = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    let R = M;
    if (pm) {
      R = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) R.push(pm[r * 3] * M[c] + pm[r * 3 + 1] * M[3 + c] + pm[r * 3 + 2] * M[6 + c]);
      T = [pm[0] * T[0] + pm[1] * T[1] + pm[2] * T[2] + pt[0], pm[3] * T[0] + pm[4] * T[1] + pm[5] * T[2] + pt[1], pm[6] * T[0] + pm[7] * T[1] + pm[8] * T[2] + pt[2]];
    }
    curM = R; curT = T; fn(); curM = pm; curT = pt;
  }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  // 任意の向きの薄い楕円体（葉・花びら・盤）。u方向の半径ru、v方向rv、法線方向rn
  function leaf(c, u, normal, ru, rv, rn, mat, pat) {
    const n = norm(normal);
    let a = norm(u);
    const d = a[0] * n[0] + a[1] * n[1] + a[2] * n[2];
    a = norm([a[0] - n[0] * d, a[1] - n[1] * d, a[2] - n[2] * d]);
    const b = cross(n, a);
    turn([a[0], b[0], n[0], a[1], b[1], n[1], a[2], b[2], n[2]], [0, 0, 0], c, () => ell(0, 0, 0, ru, rv, rn, mat, pat));
  }
  // 2点を結ぶ円柱（端は平ら）
  function pipe(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]) || 1, n = norm(d);
    const a = norm(cross(Math.abs(n[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], n)), b = cross(n, a);
    turn([a[0], b[0], n[0], a[1], b[1], n[1], a[2], b[2], n[2]], [0, 0, 0], p, () => cyl(0, 0, 0, l, r0, r1, mat, pat));
  }
  // 点列に沿う丸い管（太さは r0→r1）。mat は色の段階、または番号を受け取る関数
  function path(pts, r0, r1, mat, pat) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
    const n = Math.max(1, Math.round(tot / Math.max(0.6, Math.min(r0, r1) * 0.7))), own = !group;
    if (own) group = nextId++;
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
      ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat, pat);
    }
    if (own) group = 0;
  }
  function union(fn) { const own = !group; if (own) group = nextId++; fn(); if (own) group = 0; }
  function bez(a, b, c, d, n) {
    const list = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      list.push([0, 1, 2].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return list;
  }
  // 向きを持つ局所座標。angle=前方の向き（0=右下, PI/2=左下, PI/4=正面）。戻り値は (右手側, 前, 高さ)→世界座標
  function frame(cx, cy, angle) {
    const fx = Math.cos(angle), fy = Math.sin(angle);
    return (r, f, z) => [cx + fy * r + fx * f, cy - fx * r + fy * f, z];
  }
  function sc(p) { return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }
  // 画面に合わせた座標：u=右へ、w=手前へ、z=上へ
  function at(u, w, z) { return [w + u / 2, w - u / 2, z]; }
  // 手前を向いた板状の部品用（局所x=右、y=手前、z=上）
  function face(c, fn) { turn(Rz(-Math.PI / 4), [0, 0, 0], c, fn); }
  // ---- 立体の上に重ねる細線・点・きらめき（p, q は世界座標） ----
  function line(p, q, c, lift) { overs.push([0, p, q, c, lift === undefined ? 2 : lift]); }
  function dot(p, c, lift) { overs.push([0, p, p, c, lift === undefined ? 2 : lift]); }
  function spark(p, r, c1, c2) { overs.push([1, sc(p), r, c1 || W, c2 || c1 || W]); }

  // ---- 描画 ----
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
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 3) {
      let lo = -1e9, hi = 1e9;
      const e = p.e, ex = dx / e[0], ey = dy / e[1], ez = dz / e[2], A = ex * ex + ey * ey + ez * ez;
      for (const c of p.cs) {
        const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
        const B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
        if (D < 0) return false;
        const sq = Math.sqrt(D), a = (-B - sq) / A, b = (-B + sq) / A;
        if (a > lo) lo = a;
        if (b < hi) { hi = b; const nx = (x + b * ex) / e[0], ny = (y + b * ey) / e[1], nz = (z + b * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; hnx = nx / l; hny = ny / l; hnz = nz / l; }
      }
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; hnx = P[i]; hny = P[i + 1]; hnz = P[i + 2]; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
      if (hi < lo) return false;
      s = hi;
    } else if (p.k === 0) {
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
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      let lo = sa > za ? sa : za, top = sb >= zb;
      if (A < -1e-9) { // 傾きの急な円すいは2解の外側が内部
        top = zb >= sb || zb <= sa;
        lo = za;
        if (!top) sb = sa;
      }
      if (top) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const M = p.M;
      for (let y = p.by0; y <= p.by1; y++) {
        const sy = (y + 0.5 - OY) / K;
        for (let x = p.bx0; x <= p.bx1; x++) {
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.9 ? 4 : l > 0.6 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  function reset() { prims = []; overs = []; curM = null; curT = null; group = 0; }

  function render(f) {
    reset(); nextId = 1000;
    col.set(bcol); lin.set(blin); dep.set(bdep); oid.set(boid);
    after = null;
    scene(f, f / N * TAU);
    raster();
    if (after) after();
    // 手前の部品との境目に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = 0; continue; }
        const d = dep[i] + 7, id = oid[i];
        out[i] = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? INK : 0;
      }
    }
    const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; };
    for (const o of overs) {
      if (o[0] === 0) {
        const p = o[1], q = o[2], a = sc(p), b = sc(q);
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let j = 0; j <= n; j++) {
          const k = j / n, x = Math.round(a[0] + (b[0] - a[0]) * k), y = Math.round(a[1] + (b[1] - a[1]) * k);
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * k + o[4];
          if (d >= dep[y * size + x]) out[y * size + x] = o[3];
        }
      } else {
        const c = o[1], r = o[2];
        put(c[0], c[1], W);
        for (let k = 1; k <= r; k++) {
          const v = k === r && r > 1 ? o[4] : o[3];
          put(c[0] - k, c[1], v); put(c[0] + k, c[1], v); put(c[0], c[1] - k, v); put(c[0], c[1] + k, v);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  // 動かない部分は最初に一度だけ描いておく
  function prepare() {
    reset();
    dep.fill(-1e9); col.fill(0); lin.fill(0); oid.fill(0);
    base();
    raster();
    bcol.set(col); blin.set(lin); bdep.set(dep); boid.set(oid);
  }

  // ---- 水中銃 ----
  // 右奥へ斜めに構えた水中銃。銛が飛んで泡の筋を引いて戻る
  OY = 69.1;
  OX = 37.3;
  K = 0.907;
  const STEELHEAD = ramp(["#50546c", "#8c8cb0", "#b8bcd4", "#f4f4fa", "#fffefd"]);
  const BLUE_B = ramp(["#24489c", "#2f74d4", "#50a8f0", "#a4e0ff", "#e0f6ff"]);
  function base() {}
  function scene(f, a) {
    const bob = Math.sin(a), X = -4;
    const fired = f >= 12 && f < 36;
    let shift = 0;
    if (f >= 12 && f < 18) shift = (f - 11) * 4.5;
    else if (f >= 18 && f < 24) shift = 27;
    else if (f >= 24 && f < 36) shift = 27 * (36 - f) / 12;
    // s=銃尾からの距離、h=銃身からの高さ、x=横ずれ
    const P = (s, h, x) => [X + (x || 0), 23 - s, 17 + bob + s * 0.34 + h];
    const slab = (hx, pts, mat) => prism(0, X - hx, X + hx, pts.map(([s, h]) => { const p = P(s, h); return [p[1], p[2]]; }), mat);
    slab(3.2, [[-4, 1], [8, 2], [8, -3], [-2, -4], [-4, -7]], DRK);
    slab(2.4, [[13, -2], [19, -2], [14, -17], [8, -16]], ramp(["#3c1e1c", "#62321f", "#8c4c28", "#b87038", "#dc9c58"]));
    path([P(19, -3), P(24, -7), P(20, -10), P(15, -9)], 0.9, 0.9, GRY);
    const tr = f >= 10 && f < 16 ? 1.5 : 0;
    path([P(20, -3), P(20 - tr, -8)], 1, 0.8, ORG);
    pipe(P(4, 0), P(30, 0), 3.4, 3, DRK);
    pipe(P(28, 0), P(33, 0), 4, 4, GRY);
    for (const s of [12, 21]) pipe(P(s, 0), P(s + 2, 0), 3.9, 3.9, GRY);
    if (!fired) {
      for (const x of [-4.2, 4.2]) path([P(32, 1, x * 0.8), P(10, 4.4, x)], 1.2, 1.2, ORG);
      path([P(10, 4.4, -4.2), P(10, 4.4, 4.2)], 1.1, 1.1, DRK);
    } else {
      const w = Math.sin(f * 2.2) * Math.max(0, 20 - f) * 0.4;
      for (const s of [-1, 1]) path([P(32, 0, s * 3.4), P(29 + w * s, -2, s * 9), P(25, -4, s * 5)], 1.2, 1.2, ORG);
    }
    const tail = 6 + shift, tip = 33 + shift;
    if (shift > 2) line(P(32, 3), P(tail, 5), TAN[3], 3);
    pipe(P(tail, 5), P(tip, 5), 1.3, 1.3, WHT);
    pipe(P(tip, 5), P(tip + 7, 5), 3.4, 0.2, STEELHEAD);
    pipe(P(tip - 4, 5, 0), P(tip - 9, 5, 4), 0.9, 0.5, GRY);
    const bubble = (p, r) => { ball(p[0], p[1], p[2], r, BLUE_B); dot([p[0] - r * 0.2, p[1] + r * 0.3, p[2] + r * 0.6], W, 4); };
    if (f >= 12) {
      const t = f - 12;
      for (let i = 0; i < 11; i++) {
        const s = 20 + i * 3;
        if (s > 32 + shift || t > 20 + i) continue;
        const p = P(s, 5 + Math.sin(i * 2.1 + t * 0.6) * 3.6 + t * 0.4 + (i % 3), Math.cos(i * 1.7) * 3);
        bubble(p, 1.3 + (i % 3) * 0.6);
      }
    }
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 12) % 48;
      bubble(at(6 + i * 7 + Math.sin(a * 3 + i * 2), 6, t * 0.5 + 2), 1.5);
    }
    if (f >= 12 && f < 15) spark(P(35, 5), 4, BLUE[3], BLUE[4]);
  }

  prepare();
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return speargun_iso;
},
function(){
const taotie_iso = (() => {
  // 青銅に宿る饕餮　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の各点へ視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int32Array(len);
  const bcol = new Uint32Array(len), blin = new Uint32Array(len), bdep = new Float32Array(len), boid = new Int32Array(len);

  function pack(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function ramp(list) { return list.map(pack); }
  function flat(h) { const c = pack(h); return [c, c, c, c, c]; }
  const INK = pack("#251728"), W = pack("#fffefd");
  const RED = ramp(["#6e0f24", "#a81c30", "#d93438", "#f4604a", "#ff9a78"]);
  const GOLD = ramp(["#7c4a14", "#b8781c", "#eeb030", "#ffd858", "#fff4ac"]);
  const BRN = ramp(["#3c1e1c", "#62321f", "#8c4c28", "#b87038", "#dc9c58"]);
  const TAN = ramp(["#7a5236", "#a87848", "#cda066", "#eac68a", "#fbe6b8"]);

  const LX = -0.256, LY = 0.513, LZ = 0.82;
  // OX・OY は原点の画面位置、K は拡大率
  let OX = 40, OY = 52, K = 1, after = null, prims = [], overs = [], nextId = 1, curM = null, curT = null, group = 0;

  // ---- 部品の登録 ----
  function add(o, pts, rad) {
    o.M = curM; o.t = curT; o.id = group || nextId++;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) {
      let X = p[0], Y = p[1], Z = p[2];
      if (curM) {
        const m = curM, t = curT;
        X = m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0];
        Y = m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1];
        Z = m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2];
      }
      const sx = OX + K * (X - Y), sy = OY + K * ((X + Y) * 0.5 - Z);
      const rx = rad ? K * rad[0] : 0, ry = rad ? K * rad[1] : 0;
      x0 = Math.min(x0, sx - rx); x1 = Math.max(x1, sx + rx); y0 = Math.min(y0, sy - ry); y1 = Math.max(y1, sy + ry);
    }
    o.bx0 = Math.max(1, Math.floor(x0)); o.bx1 = Math.min(size - 2, Math.ceil(x1));
    o.by0 = Math.max(1, Math.floor(y0)); o.by1 = Math.min(size - 2, Math.ceil(y1));
    prims.push(o);
  }
  function ell(x, y, z, rx, ry, rz, mat, pat) { // 楕円体
    let rad;
    if (curM) { const r = Math.max(rx, ry, rz); rad = [r * 1.415, r * 1.225]; }
    else rad = [Math.hypot(rx, ry), Math.hypot(rx * 0.5, ry * 0.5, rz)];
    add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, [[x, y, z]], rad);
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  function cyl(x, y, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
    const r = Math.max(r0, r1);
    add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [
      [x - r, y - r, z0], [x + r, y - r, z0], [x - r, y + r, z0], [x + r, y + r, z0],
      [x - r, y - r, z1], [x + r, y - r, z1], [x - r, y + r, z1], [x + r, y + r, z1]]);
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
    add({ k: 0, pl, mat, pat }, [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]]);
  }
  // 楕円体を平面 [a,b,c,d]（ax+by+cz<=d の側を残す）や、同じ大きさの別の楕円体 c2 との重なりで切り出す
  function cut(x, y, z, rx, ry, rz, c2, planes, mat, pat) {
    add({ k: 3, cs: c2 ? [[x, y, z], c2] : [[x, y, z]], e: [rx, ry, rz], pl: planes.flat(), mat, pat }, [
      [x - rx, y - ry, z - rz], [x + rx, y - ry, z - rz], [x - rx, y + ry, z - rz], [x + rx, y + ry, z - rz],
      [x - rx, y - ry, z + rz], [x + rx, y - ry, z + rz], [x - rx, y + ry, z + rz], [x + rx, y + ry, z + rz]]);
  }
  // 凸多角形を1軸方向へ押し出す。axis=2：pts=[x,y] を上下へ、axis=1：[x,z] を奥行きへ、axis=0：[y,z] を左右へ
  function prism(axis, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    const pl = [], corners = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const n = [0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const a of [a0, a1]) { const c = [0, 0, 0]; c[axis] = a; c[u] = p[0]; c[v] = p[1]; corners.push(c); }
    }
    const hi = [0, 0, 0], lo = [0, 0, 0];
    hi[axis] = 1; lo[axis] = -1;
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add({ k: 0, pl, mat, pat }, corners);
  }
  // 以降の部品を pivot 中心に回転させる
  function turn(M, pivot, move, fn) {
    const pm = curM, pt = curT, p = pivot, v = move || [0, 0, 0];
    let T = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    let R = M;
    if (pm) {
      R = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) R.push(pm[r * 3] * M[c] + pm[r * 3 + 1] * M[3 + c] + pm[r * 3 + 2] * M[6 + c]);
      T = [pm[0] * T[0] + pm[1] * T[1] + pm[2] * T[2] + pt[0], pm[3] * T[0] + pm[4] * T[1] + pm[5] * T[2] + pt[1], pm[6] * T[0] + pm[7] * T[1] + pm[8] * T[2] + pt[2]];
    }
    curM = R; curT = T; fn(); curM = pm; curT = pt;
  }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  // 任意の向きの薄い楕円体（葉・花びら・盤）。u方向の半径ru、v方向rv、法線方向rn
  function leaf(c, u, normal, ru, rv, rn, mat, pat) {
    const n = norm(normal);
    let a = norm(u);
    const d = a[0] * n[0] + a[1] * n[1] + a[2] * n[2];
    a = norm([a[0] - n[0] * d, a[1] - n[1] * d, a[2] - n[2] * d]);
    const b = cross(n, a);
    turn([a[0], b[0], n[0], a[1], b[1], n[1], a[2], b[2], n[2]], [0, 0, 0], c, () => ell(0, 0, 0, ru, rv, rn, mat, pat));
  }
  // 2点を結ぶ円柱（端は平ら）
  function pipe(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]) || 1, n = norm(d);
    const a = norm(cross(Math.abs(n[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], n)), b = cross(n, a);
    turn([a[0], b[0], n[0], a[1], b[1], n[1], a[2], b[2], n[2]], [0, 0, 0], p, () => cyl(0, 0, 0, l, r0, r1, mat, pat));
  }
  // 点列に沿う丸い管（太さは r0→r1）。mat は色の段階、または番号を受け取る関数
  function path(pts, r0, r1, mat, pat) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
    const n = Math.max(1, Math.round(tot / Math.max(0.6, Math.min(r0, r1) * 0.7))), own = !group;
    if (own) group = nextId++;
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
      ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat, pat);
    }
    if (own) group = 0;
  }
  function union(fn) { const own = !group; if (own) group = nextId++; fn(); if (own) group = 0; }
  function bez(a, b, c, d, n) {
    const list = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      list.push([0, 1, 2].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return list;
  }
  // 向きを持つ局所座標。angle=前方の向き（0=右下, PI/2=左下, PI/4=正面）。戻り値は (右手側, 前, 高さ)→世界座標
  function frame(cx, cy, angle) {
    const fx = Math.cos(angle), fy = Math.sin(angle);
    return (r, f, z) => [cx + fy * r + fx * f, cy - fx * r + fy * f, z];
  }
  function sc(p) { return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }
  // 画面に合わせた座標：u=右へ、w=手前へ、z=上へ
  function at(u, w, z) { return [w + u / 2, w - u / 2, z]; }
  // 手前を向いた板状の部品用（局所x=右、y=手前、z=上）
  function face(c, fn) { turn(Rz(-Math.PI / 4), [0, 0, 0], c, fn); }
  // ---- 立体の上に重ねる細線・点・きらめき（p, q は世界座標） ----
  function line(p, q, c, lift) { overs.push([0, p, q, c, lift === undefined ? 2 : lift]); }
  function dot(p, c, lift) { overs.push([0, p, p, c, lift === undefined ? 2 : lift]); }
  function spark(p, r, c1, c2) { overs.push([1, sc(p), r, c1 || W, c2 || c1 || W]); }

  // ---- 描画 ----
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
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 3) {
      let lo = -1e9, hi = 1e9;
      const e = p.e, ex = dx / e[0], ey = dy / e[1], ez = dz / e[2], A = ex * ex + ey * ey + ez * ez;
      for (const c of p.cs) {
        const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
        const B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
        if (D < 0) return false;
        const sq = Math.sqrt(D), a = (-B - sq) / A, b = (-B + sq) / A;
        if (a > lo) lo = a;
        if (b < hi) { hi = b; const nx = (x + b * ex) / e[0], ny = (y + b * ey) / e[1], nz = (z + b * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; hnx = nx / l; hny = ny / l; hnz = nz / l; }
      }
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; hnx = P[i]; hny = P[i + 1]; hnz = P[i + 2]; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
      if (hi < lo) return false;
      s = hi;
    } else if (p.k === 0) {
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
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      let lo = sa > za ? sa : za, top = sb >= zb;
      if (A < -1e-9) { // 傾きの急な円すいは2解の外側が内部
        top = zb >= sb || zb <= sa;
        lo = za;
        if (!top) sb = sa;
      }
      if (top) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const M = p.M;
      for (let y = p.by0; y <= p.by1; y++) {
        const sy = (y + 0.5 - OY) / K;
        for (let x = p.bx0; x <= p.bx1; x++) {
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.9 ? 4 : l > 0.6 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  function reset() { prims = []; overs = []; curM = null; curT = null; group = 0; }

  function render(f) {
    reset(); nextId = 1000;
    col.set(bcol); lin.set(blin); dep.set(bdep); oid.set(boid);
    after = null;
    scene(f, f / N * TAU);
    raster();
    if (after) after();
    // 手前の部品との境目に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = 0; continue; }
        const d = dep[i] + 7, id = oid[i];
        out[i] = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? INK : 0;
      }
    }
    const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; };
    for (const o of overs) {
      if (o[0] === 0) {
        const p = o[1], q = o[2], a = sc(p), b = sc(q);
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let j = 0; j <= n; j++) {
          const k = j / n, x = Math.round(a[0] + (b[0] - a[0]) * k), y = Math.round(a[1] + (b[1] - a[1]) * k);
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * k + o[4];
          if (d >= dep[y * size + x]) out[y * size + x] = o[3];
        }
      } else {
        const c = o[1], r = o[2];
        put(c[0], c[1], W);
        for (let k = 1; k <= r; k++) {
          const v = k === r && r > 1 ? o[4] : o[3];
          put(c[0] - k, c[1], v); put(c[0] + k, c[1], v); put(c[0], c[1] - k, v); put(c[0], c[1] + k, v);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  // 動かない部分は最初に一度だけ描いておく
  function prepare() {
    reset();
    dep.fill(-1e9); col.fill(0); lin.fill(0); oid.fill(0);
    base();
    raster();
    bcol.set(col); blin.set(lin); bdep.set(dep); boid.set(oid);
  }

  // ---- 青銅に宿る饕餮 ----
  // 緑青の青銅器の左面から、獣の顔が浮き出る
  OY = 60;
  const VERD = ramp(["#143c3c", "#206058", "#348a74", "#5cb494", "#a0dcbc"]);
  const BZ = ramp(["#4a3418", "#765624", "#a47c30", "#cca444", "#ecd070"]);
  const DV = ramp(["#0e2a2c", "#163e3e", "#215450", "#306c60", "#4c8c74"]);
  function meander(u, z) {
    const x = ((Math.floor(u) % 8) + 8) % 8, y = Math.floor(z) % 6;
    return (x < 6 && (y === 0 || y === 4)) || (x === 0 && y < 5) || (x === 5 && y >= 2 && y < 4) || (x >= 2 && x < 6 && y === 2);
  }
  function base() {
    box(-19, 19, -13, 7, 0, 4, DV);
    box(-17, 17, -11, 2, 4, 37, DV, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.abs(x) > 14.5 || y < -8.5 || y > -0.5 ? VERD : DV;
      const band = z > 30.5 ? z - 31 : z < 10 ? z - 5 : -1;
      if (band >= 0 && band < 5.5 && meander(nx > 0.5 ? y : x, band)) return VERD;
      return (Math.round(x) * 29 + Math.round(z) * 13) % 31 === 0 ? BZ : DV;
    });
    box(-18.5, 18.5, -12.5, 3.5, 36, 39, VERD);
    for (const x of [-11, 11]) {
      path([[x - 4, -5, 39], [x - 4, -5, 44], [x + 4, -5, 44], [x + 4, -5, 39]], 1.6, 1.6, BZ);
    }
  }
  function scene(f, a) {
    const open = f < 16 ? 0 : f < 22 ? (f - 15) / 6 : f < 34 ? 1 : f < 40 ? (40 - f) / 6 : 0;
    const o = Math.round(open * 7), glow = f >= 10 && f < 40;
    const Y = Math.sin(a) * 0.8, F = 2;
    for (const m of [1, -1]) {
      path(bez([m * 5, F - 1, 36 + Y], [m * 10, F - 1, 45 + Y], [m * 23, F - 1, 43 + Y], [m * 20, F, 30 + Y], 12), 2.5, 1.4, BZ, (x, y, z) => ((Math.round(x + z) % 4) === 0 ? [BZ[0], BZ[0], BZ[1], BZ[2], BZ[3]] : BZ));
      path(bez([m * 20, F, 30 + Y], [m * 19, F + 2, 25 + Y], [m * 16, F + 2, 26 + Y], [m * 17, F + 2, 30 + Y], 8), 1.3, 0.8, BZ);
      prism(1, F, F + 2.4, [[m * 11, 21 + Y], [m * 19, 23 + Y], [m * 16, 17 + Y], [m * 18, 11 + Y], [m * 10, 13 + Y]], VERD);
    }
    ell(0, F, 22 + Y, 13.5, 4.5, 11, VERD);
    for (const m of [1, -1]) {
      path(bez([m * 2, F + 4, 28 + Y], [m * 5, F + 4, 33 + Y], [m * 10, F + 4, 31 + Y], [m * 13, F + 3, 27 + Y], 10), 1.4, 0.9, BZ);
      const ex = m * 7;
      const eye = glow ? (f % 6 < 3 ? RED : ramp(["#a81c30", "#d93438", "#f4604a", "#ff9a78", "#ffd488"])) : TAN;
      ell(ex, F + 4, 23 + Y, 4.8, 2.8, 3.6, eye, (x, y, z) => {
        if (Math.abs(x - ex) < 1.1 && Math.abs(z - 23 - Y) < 2.6) return glow ? GOLD : flat("#2c1810");
        if (Math.abs(x - ex) < 2.3 && Math.abs(z - 23 - Y) < 2) return glow ? [GOLD[1], GOLD[2], GOLD[2], GOLD[3], GOLD[4]] : flat("#2c1810");
        return eye;
      });
      dot([ex - 1.6, F + 7.5, 25 + Y], W, 4);
      if (glow && f % 12 < 6) spark([ex, F + 7, 23 + Y], 3, RED[2], RED[4]);
    }
    prism(1, F + 3, F + 6, [[0, 34 + Y], [3.6, 30 + Y], [0, 26 + Y], [-3.6, 30 + Y]], BZ);
    union(() => {
      ell(0, F + 4.5, 19 + Y, 2.8, 3, 5, VERD);
      for (const m of [1, -1]) ell(m * 3, F + 4.5, 17.5 + Y, 3, 3, 2.6, VERD);
    });
    for (const m of [1, -1]) dot([m * 3, F + 8, 17 + Y], VERD[0], 4);
    // 口の中と下あご
    if (o > 0) {
      box(-9, 9, F + 1, F + 3.6, 14 - o + Y, 15 + Y, flat("#2c0c14"));
      ell(0, F + 3.4, 15 - o + Y, 5.5, 2.4, Math.max(0.8, o * 0.3), RED);
    }
    box(-10.5, 10.5, F, F + 5, 7.5 - o + Y, 11 - o + Y, VERD);
    box(-11, 11, F + 1, F + 5.5, 14 + Y, 16 + Y, TAN, (x) => (((Math.round(x) % 4) + 4) % 4 === 0 ? BRN : TAN));
    for (const x of [-8.5, 8.5]) {
      pipe([x, F + 5.4, 14.5 + Y], [x, F + 6, 8 + Y], 2.2, 0.2, TAN);
      pipe([x * 0.62, F + 5, 10.5 - o + Y], [x * 0.62, F + 5.5, 15 - o + Y], 1.7, 0.2, TAN);
    }
  }

  prepare();
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return taotie_iso;
},
function(){
const homunculus_iso = (() => {
  // フラスコの中の小人　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の各点へ視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int32Array(len);
  const bcol = new Uint32Array(len), blin = new Uint32Array(len), bdep = new Float32Array(len), boid = new Int32Array(len);

  function pack(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function ramp(list) { return list.map(pack); }
  function flat(h) { const c = pack(h); return [c, c, c, c, c]; }
  const INK = pack("#251728"), W = pack("#fffefd");
  const PINK = ramp(["#8a2c58", "#c04a78", "#ea7098", "#ff9ebc", "#ffd4e0"]);
  const BRN = ramp(["#3c1e1c", "#62321f", "#8c4c28", "#b87038", "#dc9c58"]);
  const TAN = ramp(["#7a5236", "#a87848", "#cda066", "#eac68a", "#fbe6b8"]);

  const LX = -0.256, LY = 0.513, LZ = 0.82;
  // OX・OY は原点の画面位置、K は拡大率
  let OX = 40, OY = 52, K = 1, after = null, prims = [], overs = [], nextId = 1, curM = null, curT = null, group = 0;

  // ---- 部品の登録 ----
  function add(o, pts, rad) {
    o.M = curM; o.t = curT; o.id = group || nextId++;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) {
      let X = p[0], Y = p[1], Z = p[2];
      if (curM) {
        const m = curM, t = curT;
        X = m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0];
        Y = m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1];
        Z = m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2];
      }
      const sx = OX + K * (X - Y), sy = OY + K * ((X + Y) * 0.5 - Z);
      const rx = rad ? K * rad[0] : 0, ry = rad ? K * rad[1] : 0;
      x0 = Math.min(x0, sx - rx); x1 = Math.max(x1, sx + rx); y0 = Math.min(y0, sy - ry); y1 = Math.max(y1, sy + ry);
    }
    o.bx0 = Math.max(1, Math.floor(x0)); o.bx1 = Math.min(size - 2, Math.ceil(x1));
    o.by0 = Math.max(1, Math.floor(y0)); o.by1 = Math.min(size - 2, Math.ceil(y1));
    prims.push(o);
  }
  function ell(x, y, z, rx, ry, rz, mat, pat) { // 楕円体
    let rad;
    if (curM) { const r = Math.max(rx, ry, rz); rad = [r * 1.415, r * 1.225]; }
    else rad = [Math.hypot(rx, ry), Math.hypot(rx * 0.5, ry * 0.5, rz)];
    add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, [[x, y, z]], rad);
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  function cyl(x, y, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
    const r = Math.max(r0, r1);
    add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [
      [x - r, y - r, z0], [x + r, y - r, z0], [x - r, y + r, z0], [x + r, y + r, z0],
      [x - r, y - r, z1], [x + r, y - r, z1], [x - r, y + r, z1], [x + r, y + r, z1]]);
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
    add({ k: 0, pl, mat, pat }, [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]]);
  }
  // 楕円体を平面 [a,b,c,d]（ax+by+cz<=d の側を残す）や、同じ大きさの別の楕円体 c2 との重なりで切り出す
  function cut(x, y, z, rx, ry, rz, c2, planes, mat, pat) {
    add({ k: 3, cs: c2 ? [[x, y, z], c2] : [[x, y, z]], e: [rx, ry, rz], pl: planes.flat(), mat, pat }, [
      [x - rx, y - ry, z - rz], [x + rx, y - ry, z - rz], [x - rx, y + ry, z - rz], [x + rx, y + ry, z - rz],
      [x - rx, y - ry, z + rz], [x + rx, y - ry, z + rz], [x - rx, y + ry, z + rz], [x + rx, y + ry, z + rz]]);
  }
  // 凸多角形を1軸方向へ押し出す。axis=2：pts=[x,y] を上下へ、axis=1：[x,z] を奥行きへ、axis=0：[y,z] を左右へ
  function prism(axis, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    const pl = [], corners = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const n = [0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const a of [a0, a1]) { const c = [0, 0, 0]; c[axis] = a; c[u] = p[0]; c[v] = p[1]; corners.push(c); }
    }
    const hi = [0, 0, 0], lo = [0, 0, 0];
    hi[axis] = 1; lo[axis] = -1;
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add({ k: 0, pl, mat, pat }, corners);
  }
  // 以降の部品を pivot 中心に回転させる
  function turn(M, pivot, move, fn) {
    const pm = curM, pt = curT, p = pivot, v = move || [0, 0, 0];
    let T = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    let R = M;
    if (pm) {
      R = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) R.push(pm[r * 3] * M[c] + pm[r * 3 + 1] * M[3 + c] + pm[r * 3 + 2] * M[6 + c]);
      T = [pm[0] * T[0] + pm[1] * T[1] + pm[2] * T[2] + pt[0], pm[3] * T[0] + pm[4] * T[1] + pm[5] * T[2] + pt[1], pm[6] * T[0] + pm[7] * T[1] + pm[8] * T[2] + pt[2]];
    }
    curM = R; curT = T; fn(); curM = pm; curT = pt;
  }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  // 任意の向きの薄い楕円体（葉・花びら・盤）。u方向の半径ru、v方向rv、法線方向rn
  function leaf(c, u, normal, ru, rv, rn, mat, pat) {
    const n = norm(normal);
    let a = norm(u);
    const d = a[0] * n[0] + a[1] * n[1] + a[2] * n[2];
    a = norm([a[0] - n[0] * d, a[1] - n[1] * d, a[2] - n[2] * d]);
    const b = cross(n, a);
    turn([a[0], b[0], n[0], a[1], b[1], n[1], a[2], b[2], n[2]], [0, 0, 0], c, () => ell(0, 0, 0, ru, rv, rn, mat, pat));
  }
  // 2点を結ぶ円柱（端は平ら）
  function pipe(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]) || 1, n = norm(d);
    const a = norm(cross(Math.abs(n[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], n)), b = cross(n, a);
    turn([a[0], b[0], n[0], a[1], b[1], n[1], a[2], b[2], n[2]], [0, 0, 0], p, () => cyl(0, 0, 0, l, r0, r1, mat, pat));
  }
  // 点列に沿う丸い管（太さは r0→r1）。mat は色の段階、または番号を受け取る関数
  function path(pts, r0, r1, mat, pat) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
    const n = Math.max(1, Math.round(tot / Math.max(0.6, Math.min(r0, r1) * 0.7))), own = !group;
    if (own) group = nextId++;
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
      ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat, pat);
    }
    if (own) group = 0;
  }
  function union(fn) { const own = !group; if (own) group = nextId++; fn(); if (own) group = 0; }
  function bez(a, b, c, d, n) {
    const list = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      list.push([0, 1, 2].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return list;
  }
  // 向きを持つ局所座標。angle=前方の向き（0=右下, PI/2=左下, PI/4=正面）。戻り値は (右手側, 前, 高さ)→世界座標
  function frame(cx, cy, angle) {
    const fx = Math.cos(angle), fy = Math.sin(angle);
    return (r, f, z) => [cx + fy * r + fx * f, cy - fx * r + fy * f, z];
  }
  function sc(p) { return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }
  // 画面に合わせた座標：u=右へ、w=手前へ、z=上へ
  function at(u, w, z) { return [w + u / 2, w - u / 2, z]; }
  // 手前を向いた板状の部品用（局所x=右、y=手前、z=上）
  function face(c, fn) { turn(Rz(-Math.PI / 4), [0, 0, 0], c, fn); }
  // ---- 立体の上に重ねる細線・点・きらめき（p, q は世界座標） ----
  function line(p, q, c, lift) { overs.push([0, p, q, c, lift === undefined ? 2 : lift]); }
  function dot(p, c, lift) { overs.push([0, p, p, c, lift === undefined ? 2 : lift]); }
  function spark(p, r, c1, c2) { overs.push([1, sc(p), r, c1 || W, c2 || c1 || W]); }

  // ---- 描画 ----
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
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 3) {
      let lo = -1e9, hi = 1e9;
      const e = p.e, ex = dx / e[0], ey = dy / e[1], ez = dz / e[2], A = ex * ex + ey * ey + ez * ez;
      for (const c of p.cs) {
        const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
        const B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
        if (D < 0) return false;
        const sq = Math.sqrt(D), a = (-B - sq) / A, b = (-B + sq) / A;
        if (a > lo) lo = a;
        if (b < hi) { hi = b; const nx = (x + b * ex) / e[0], ny = (y + b * ey) / e[1], nz = (z + b * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; hnx = nx / l; hny = ny / l; hnz = nz / l; }
      }
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; hnx = P[i]; hny = P[i + 1]; hnz = P[i + 2]; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
      if (hi < lo) return false;
      s = hi;
    } else if (p.k === 0) {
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
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      let lo = sa > za ? sa : za, top = sb >= zb;
      if (A < -1e-9) { // 傾きの急な円すいは2解の外側が内部
        top = zb >= sb || zb <= sa;
        lo = za;
        if (!top) sb = sa;
      }
      if (top) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const M = p.M;
      for (let y = p.by0; y <= p.by1; y++) {
        const sy = (y + 0.5 - OY) / K;
        for (let x = p.bx0; x <= p.bx1; x++) {
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.9 ? 4 : l > 0.6 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  function reset() { prims = []; overs = []; curM = null; curT = null; group = 0; }

  function render(f) {
    reset(); nextId = 1000;
    col.set(bcol); lin.set(blin); dep.set(bdep); oid.set(boid);
    after = null;
    scene(f, f / N * TAU);
    raster();
    if (after) after();
    // 手前の部品との境目に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = 0; continue; }
        const d = dep[i] + 7, id = oid[i];
        out[i] = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? INK : 0;
      }
    }
    const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; };
    for (const o of overs) {
      if (o[0] === 0) {
        const p = o[1], q = o[2], a = sc(p), b = sc(q);
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let j = 0; j <= n; j++) {
          const k = j / n, x = Math.round(a[0] + (b[0] - a[0]) * k), y = Math.round(a[1] + (b[1] - a[1]) * k);
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * k + o[4];
          if (d >= dep[y * size + x]) out[y * size + x] = o[3];
        }
      } else {
        const c = o[1], r = o[2];
        put(c[0], c[1], W);
        for (let k = 1; k <= r; k++) {
          const v = k === r && r > 1 ? o[4] : o[3];
          put(c[0] - k, c[1], v); put(c[0] + k, c[1], v); put(c[0], c[1] - k, v); put(c[0], c[1] + k, v);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  // 動かない部分は最初に一度だけ描いておく
  function prepare() {
    reset();
    dep.fill(-1e9); col.fill(0); lin.fill(0); oid.fill(0);
    base();
    raster();
    bcol.set(col); blin.set(lin); bdep.set(dep); boid.set(oid);
  }

  // ---- フラスコの中の小人 ----
  // 丸いガラス瓶の中の小人が、内側を叩く
  OY = 65.4;
  OX = 39.1;
  K = 0.872;
  const LIQ = ["#3c8ca0", "#56acb8", "#74c8c8", "#9ce0d4"].map(h => flat(h));
  const GLASS = ramp(["#56869c", "#86b8d4", "#b4dcec", "#c4e8f4", "#e8faff"]);
  const SKW = ramp(["#9c98b8", "#c8c4dc", "#e8e4f0", "#fbf8ff", "#fffefd"]);
  const ZC = 27;
  function base() {
    box(-10, 10, -10, 10, 0, 4, BRN);
    cyl(0, 0, 4, 7, 9, 8, BRN);
  }
  // 画面上で円になる瓶の胴（奥側の内壁を塗る）
  function globe(a) {
    cut(0, 0, ZC, 30, 30, 34, null, [[1, 1, 1, ZC]], GLASS, (x, y, z) => {
      const sx = x - y, sy = (x + y) / 2 - (z - ZC), d = Math.hypot(sx, sy);
      if (d > 22.5) return null;
      if (d > 21) return sx + sy < -6 ? [GLASS[4], GLASS[4], GLASS[4], GLASS[4], GLASS[4]] : flat("#c4e8f4");
      const top = -13 + Math.sin(sx * 0.4 + a * 2) + sx * sx / 140;
      if (sy < top - 2.4) return flat("#c4e8f4");
      if (sy < top) return flat("#e8faff");
      if (sy < top + 2) return flat("#d4f8ec");
      const v = 1.05 - d / 20.5 * 0.55 - (sy + 16) / 70;
      return LIQ[Math.max(0, Math.min(3, Math.floor(v * 4)))];
    });
  }
  // 画面座標（瓶の中心から右u・下v）を奥行きwに置く
  function S(u, v, w) { return [w + u / 2, w - u / 2, ZC + w - v]; }
  function orb(u, v, w, r, mat) { const p = S(u, v, w); ball(p[0], p[1], p[2], r, mat); }
  function limb(pts, r0, r1) { path(pts.map(p => S(p[0], p[1], p[2] || 5)), r0, r1, SKW); }
  function scene(f, a) {
    const bob = Math.sin(a) * 2;
    globe(a);
    const tap = f % 12 < 6, hx = tap ? 17 : 13;
    limb([[-4, 6 + bob], [-7, 12 + bob], [-10, 14 + bob + Math.sin(a * 2)]], 1.8, 1.4);
    limb([[1, 7 + bob], [2, 13 + bob], [-1, 16 + bob - Math.sin(a * 2)]], 1.8, 1.4);
    limb([[-5, 2 + bob], [-11, 5 + bob], [-13, 1 + bob]], 1.5, 1.2);
    orb(-2, 5 + bob, 5, 4.6, SKW);
    limb([[2, 2 + bob, 7], [8, 5 + bob, 8], [hx, -1 + bob, 8]], 1.6, 1.3);
    orb(hx, -2 + bob, 8, 2.1, SKW);
    orb(-1, -7 + bob, 7, 7, SKW);
    limb([[-1, -16 + bob, 7], [1, -19 + bob, 7], [4, -18 + bob, 7]], 1, 0.6);
    const blink = f % 24 >= 20 && f % 24 < 23;
    const px = (u, v, c) => dot(S(u, v + bob, 14), c, 6);
    for (const u of [-4, 2]) {
      if (blink) { for (let i = 0; i < 3; i++) px(u - 1 + i, -5, INK); }
      else {
        for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) px(u - 1 + i, -8 + j, INK);
        px(u - 1, -8, W);
      }
    }
    for (const u of [-6, -5, 5, 6]) px(u, -3, PINK[3]);
    px(-1, -2, PINK[0]); px(0, -2, PINK[0]); px(1, -2, PINK[0]);
    if (tap) {
      const r = (f % 12) * 0.5;
      const L = (u0, v0, u1, v1) => line(S(u0, v0 + bob, 14), S(u1, v1 + bob, 14), W, 8);
      L(19 + r * 0.3, -6 - r, 21 + r * 0.5, -8 - r);
      L(21 + r * 0.6, -1, 23 + r * 0.6, -1);
      L(19 + r * 0.3, 4 + r, 21 + r * 0.5, 6 + r);
    }
    for (const b of [[-15, 0, 1.6], [12, 13, 1.3], [-10, 27, 1.2], [10, 34, 1.7], [6, 8, 1], [-15, 40, 1.1]]) {
      const t = (f + b[1]) % 48, v = 16 - t * 0.62, u = b[0] + Math.sin(a * 3 + b[1]);
      if (v > -11) { orb(u, v, 6, b[2], ramp(["#74c8c8", "#9ce0d4", "#d4f8ec", "#e8faff", "#fffefd"])); }
    }
    // ガラスの反射
    for (const p of bez([-17, -1, 0], [-17, -10, 0], [-12, -14, 0], [-8, -16, 0], 10)) dot(S(p[0], p[1], 16), W, 30);
    dot(S(-17, 4, 16), W, 30); dot(S(-16, 6, 16), W, 30);
    for (const p of bez([16, 10, 0], [14, 14, 0], [13, 15, 0], [10, 17, 0], 6)) dot(S(p[0], p[1], 16), LIQ[3][0], 30);
    // 首・口・コルク
    cyl(0, 0, ZC + 19, ZC + 29, 6, 6, GLASS, (x, y, z) => (x - y < -3 && x - y > -6 ? [W, W, W, W, W] : GLASS));
    cyl(0, 0, ZC + 29, ZC + 32, 8.2, 8.2, GLASS);
    cyl(0, 0, ZC + 32, ZC + 37, 5, 6, TAN, (x, y, z) => ((Math.round(x * 3 + z * 5) % 11) === 0 ? BRN : TAN));
  }

  prepare();
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return homunculus_iso;
},
function(){
const amphisbaena_iso = (() => {
  // 双頭蛇アンフィスバエナ　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の各点へ視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int32Array(len);
  const bcol = new Uint32Array(len), blin = new Uint32Array(len), bdep = new Float32Array(len), boid = new Int32Array(len);

  function pack(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function ramp(list) { return list.map(pack); }
  function flat(h) { const c = pack(h); return [c, c, c, c, c]; }
  const INK = pack("#251728"), W = pack("#fffefd");
  const RED = ramp(["#6e0f24", "#a81c30", "#d93438", "#f4604a", "#ff9a78"]);
  const GOLD = ramp(["#7c4a14", "#b8781c", "#eeb030", "#ffd858", "#fff4ac"]);

  const LX = -0.256, LY = 0.513, LZ = 0.82;
  // OX・OY は原点の画面位置、K は拡大率
  let OX = 40, OY = 52, K = 1, after = null, prims = [], overs = [], nextId = 1, curM = null, curT = null, group = 0;

  // ---- 部品の登録 ----
  function add(o, pts, rad) {
    o.M = curM; o.t = curT; o.id = group || nextId++;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) {
      let X = p[0], Y = p[1], Z = p[2];
      if (curM) {
        const m = curM, t = curT;
        X = m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0];
        Y = m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1];
        Z = m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2];
      }
      const sx = OX + K * (X - Y), sy = OY + K * ((X + Y) * 0.5 - Z);
      const rx = rad ? K * rad[0] : 0, ry = rad ? K * rad[1] : 0;
      x0 = Math.min(x0, sx - rx); x1 = Math.max(x1, sx + rx); y0 = Math.min(y0, sy - ry); y1 = Math.max(y1, sy + ry);
    }
    o.bx0 = Math.max(1, Math.floor(x0)); o.bx1 = Math.min(size - 2, Math.ceil(x1));
    o.by0 = Math.max(1, Math.floor(y0)); o.by1 = Math.min(size - 2, Math.ceil(y1));
    prims.push(o);
  }
  function ell(x, y, z, rx, ry, rz, mat, pat) { // 楕円体
    let rad;
    if (curM) { const r = Math.max(rx, ry, rz); rad = [r * 1.415, r * 1.225]; }
    else rad = [Math.hypot(rx, ry), Math.hypot(rx * 0.5, ry * 0.5, rz)];
    add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, [[x, y, z]], rad);
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  function cyl(x, y, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
    const r = Math.max(r0, r1);
    add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [
      [x - r, y - r, z0], [x + r, y - r, z0], [x - r, y + r, z0], [x + r, y + r, z0],
      [x - r, y - r, z1], [x + r, y - r, z1], [x - r, y + r, z1], [x + r, y + r, z1]]);
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
    add({ k: 0, pl, mat, pat }, [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]]);
  }
  // 楕円体を平面 [a,b,c,d]（ax+by+cz<=d の側を残す）や、同じ大きさの別の楕円体 c2 との重なりで切り出す
  function cut(x, y, z, rx, ry, rz, c2, planes, mat, pat) {
    add({ k: 3, cs: c2 ? [[x, y, z], c2] : [[x, y, z]], e: [rx, ry, rz], pl: planes.flat(), mat, pat }, [
      [x - rx, y - ry, z - rz], [x + rx, y - ry, z - rz], [x - rx, y + ry, z - rz], [x + rx, y + ry, z - rz],
      [x - rx, y - ry, z + rz], [x + rx, y - ry, z + rz], [x - rx, y + ry, z + rz], [x + rx, y + ry, z + rz]]);
  }
  // 凸多角形を1軸方向へ押し出す。axis=2：pts=[x,y] を上下へ、axis=1：[x,z] を奥行きへ、axis=0：[y,z] を左右へ
  function prism(axis, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    const pl = [], corners = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const n = [0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const a of [a0, a1]) { const c = [0, 0, 0]; c[axis] = a; c[u] = p[0]; c[v] = p[1]; corners.push(c); }
    }
    const hi = [0, 0, 0], lo = [0, 0, 0];
    hi[axis] = 1; lo[axis] = -1;
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add({ k: 0, pl, mat, pat }, corners);
  }
  // 以降の部品を pivot 中心に回転させる
  function turn(M, pivot, move, fn) {
    const pm = curM, pt = curT, p = pivot, v = move || [0, 0, 0];
    let T = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    let R = M;
    if (pm) {
      R = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) R.push(pm[r * 3] * M[c] + pm[r * 3 + 1] * M[3 + c] + pm[r * 3 + 2] * M[6 + c]);
      T = [pm[0] * T[0] + pm[1] * T[1] + pm[2] * T[2] + pt[0], pm[3] * T[0] + pm[4] * T[1] + pm[5] * T[2] + pt[1], pm[6] * T[0] + pm[7] * T[1] + pm[8] * T[2] + pt[2]];
    }
    curM = R; curT = T; fn(); curM = pm; curT = pt;
  }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  // 任意の向きの薄い楕円体（葉・花びら・盤）。u方向の半径ru、v方向rv、法線方向rn
  function leaf(c, u, normal, ru, rv, rn, mat, pat) {
    const n = norm(normal);
    let a = norm(u);
    const d = a[0] * n[0] + a[1] * n[1] + a[2] * n[2];
    a = norm([a[0] - n[0] * d, a[1] - n[1] * d, a[2] - n[2] * d]);
    const b = cross(n, a);
    turn([a[0], b[0], n[0], a[1], b[1], n[1], a[2], b[2], n[2]], [0, 0, 0], c, () => ell(0, 0, 0, ru, rv, rn, mat, pat));
  }
  // 2点を結ぶ円柱（端は平ら）
  function pipe(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]) || 1, n = norm(d);
    const a = norm(cross(Math.abs(n[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], n)), b = cross(n, a);
    turn([a[0], b[0], n[0], a[1], b[1], n[1], a[2], b[2], n[2]], [0, 0, 0], p, () => cyl(0, 0, 0, l, r0, r1, mat, pat));
  }
  // 点列に沿う丸い管（太さは r0→r1）。mat は色の段階、または番号を受け取る関数
  function path(pts, r0, r1, mat, pat) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
    const n = Math.max(1, Math.round(tot / Math.max(0.6, Math.min(r0, r1) * 0.7))), own = !group;
    if (own) group = nextId++;
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
      ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat, pat);
    }
    if (own) group = 0;
  }
  function union(fn) { const own = !group; if (own) group = nextId++; fn(); if (own) group = 0; }
  function bez(a, b, c, d, n) {
    const list = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      list.push([0, 1, 2].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return list;
  }
  // 向きを持つ局所座標。angle=前方の向き（0=右下, PI/2=左下, PI/4=正面）。戻り値は (右手側, 前, 高さ)→世界座標
  function frame(cx, cy, angle) {
    const fx = Math.cos(angle), fy = Math.sin(angle);
    return (r, f, z) => [cx + fy * r + fx * f, cy - fx * r + fy * f, z];
  }
  function sc(p) { return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }
  // 画面に合わせた座標：u=右へ、w=手前へ、z=上へ
  function at(u, w, z) { return [w + u / 2, w - u / 2, z]; }
  // 手前を向いた板状の部品用（局所x=右、y=手前、z=上）
  function face(c, fn) { turn(Rz(-Math.PI / 4), [0, 0, 0], c, fn); }
  // ---- 立体の上に重ねる細線・点・きらめき（p, q は世界座標） ----
  function line(p, q, c, lift) { overs.push([0, p, q, c, lift === undefined ? 2 : lift]); }
  function dot(p, c, lift) { overs.push([0, p, p, c, lift === undefined ? 2 : lift]); }
  function spark(p, r, c1, c2) { overs.push([1, sc(p), r, c1 || W, c2 || c1 || W]); }

  // ---- 描画 ----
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
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 3) {
      let lo = -1e9, hi = 1e9;
      const e = p.e, ex = dx / e[0], ey = dy / e[1], ez = dz / e[2], A = ex * ex + ey * ey + ez * ez;
      for (const c of p.cs) {
        const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
        const B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
        if (D < 0) return false;
        const sq = Math.sqrt(D), a = (-B - sq) / A, b = (-B + sq) / A;
        if (a > lo) lo = a;
        if (b < hi) { hi = b; const nx = (x + b * ex) / e[0], ny = (y + b * ey) / e[1], nz = (z + b * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; hnx = nx / l; hny = ny / l; hnz = nz / l; }
      }
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; hnx = P[i]; hny = P[i + 1]; hnz = P[i + 2]; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
      if (hi < lo) return false;
      s = hi;
    } else if (p.k === 0) {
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
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      let lo = sa > za ? sa : za, top = sb >= zb;
      if (A < -1e-9) { // 傾きの急な円すいは2解の外側が内部
        top = zb >= sb || zb <= sa;
        lo = za;
        if (!top) sb = sa;
      }
      if (top) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const M = p.M;
      for (let y = p.by0; y <= p.by1; y++) {
        const sy = (y + 0.5 - OY) / K;
        for (let x = p.bx0; x <= p.bx1; x++) {
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.9 ? 4 : l > 0.6 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  function reset() { prims = []; overs = []; curM = null; curT = null; group = 0; }

  function render(f) {
    reset(); nextId = 1000;
    col.set(bcol); lin.set(blin); dep.set(bdep); oid.set(boid);
    after = null;
    scene(f, f / N * TAU);
    raster();
    if (after) after();
    // 手前の部品との境目に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = 0; continue; }
        const d = dep[i] + 7, id = oid[i];
        out[i] = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? INK : 0;
      }
    }
    const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; };
    for (const o of overs) {
      if (o[0] === 0) {
        const p = o[1], q = o[2], a = sc(p), b = sc(q);
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let j = 0; j <= n; j++) {
          const k = j / n, x = Math.round(a[0] + (b[0] - a[0]) * k), y = Math.round(a[1] + (b[1] - a[1]) * k);
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * k + o[4];
          if (d >= dep[y * size + x]) out[y * size + x] = o[3];
        }
      } else {
        const c = o[1], r = o[2];
        put(c[0], c[1], W);
        for (let k = 1; k <= r; k++) {
          const v = k === r && r > 1 ? o[4] : o[3];
          put(c[0] - k, c[1], v); put(c[0] + k, c[1], v); put(c[0], c[1] - k, v); put(c[0], c[1] + k, v);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  // 動かない部分は最初に一度だけ描いておく
  function prepare() {
    reset();
    dep.fill(-1e9); col.fill(0); lin.fill(0); oid.fill(0);
    base();
    raster();
    bcol.set(col); blin.set(lin); bdep.set(dep); boid.set(oid);
  }

  // ---- 双頭蛇アンフィスバエナ ----
  // 両端に頭のある蛇が、立てた輪になって転がる
  OY = 40;
  const SN = ramp(["#244a1c", "#3e7424", "#66a62a", "#96d034", "#d4f264"]);
  function base() {}
  function scene(f, a) {
    const spin = a, R = 22;
    const at3 = (q, r, y) => [Math.cos(q + spin) * r, y || 0, -Math.sin(q + spin) * r];
    const h0 = -Math.PI / 2 - 0.66, h1 = -Math.PI / 2 + 0.66, L = TAU - (h1 - h0);
    union(() => {
      for (let i = 0; i <= 56; i++) {
        const u = i / 56, q = h1 + L * u, r = 3.8 + Math.sin(u * Math.PI) * 2.4, p = at3(q, R);
        const belly = (x, y, z) => {
          const d = Math.hypot(x, z) - R;
          if (d < -r * 0.55) return Math.floor(u * 28) % 2 ? GOLD : [GOLD[1], GOLD[2], GOLD[3], GOLD[4], GOLD[4]];
          return Math.floor(u * 19) % 3 === 0 && d > r * 0.45 ? [SN[0], SN[0], SN[1], SN[2], SN[3]] : SN;
        };
        ball(p[0], p[1], p[2], r, SN, belly);
      }
    });
    const phase = f % 16 < 8;
    for (const [q, dir, open] of [[h0, 1, phase], [h1, -1, !phase]]) {
      const H = (along, side, y) => at3(q + dir * along / R, R + side, y);
      union(() => {
        const p = H(0, 0), s = H(3.4, 0), t = H(6, 0);
        ball(p[0], p[1], p[2], 5.4, SN);
        ball(s[0], s[1], s[2], 5.4, SN);
        ball(t[0], t[1], t[2], 3.8, SN);
      });
      for (const [side, y] of [[3.4, 4], [-3.4, 4]]) {
        const e = H(2.4, side, y);
        ball(e[0], e[1], e[2], 2.3, GOLD);
        dot(H(2.8, side, y + 2.6), INK, 5);
        dot(H(2.2, side, y + 2.6), INK, 5);
      }
      if (open) {
        path([H(9, 0), H(12, 0)], 0.9, 0.9, RED);
        for (const s of [-2.6, 2.6]) path([H(12, 0), H(14.6, s)], 0.8, 0.6, RED);
      }
    }
    if (f % 16 === 8 || f % 16 === 9) spark([0, 0, 0], 3, GOLD[2], GOLD[3]);
  }

  prepare();
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return amphisbaena_iso;
},
function(){
const krampus_iso = (() => {
  // 鎖を鳴らすクランプス　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の各点へ視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int32Array(len);
  const bcol = new Uint32Array(len), blin = new Uint32Array(len), bdep = new Float32Array(len), boid = new Int32Array(len);

  function pack(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function ramp(list) { return list.map(pack); }
  function flat(h) { const c = pack(h); return [c, c, c, c, c]; }
  const INK = pack("#251728"), W = pack("#fffefd");
  const RED = ramp(["#6e0f24", "#a81c30", "#d93438", "#f4604a", "#ff9a78"]);
  const GOLD = ramp(["#7c4a14", "#b8781c", "#eeb030", "#ffd858", "#fff4ac"]);
  const BRN = ramp(["#3c1e1c", "#62321f", "#8c4c28", "#b87038", "#dc9c58"]);
  const TAN = ramp(["#7a5236", "#a87848", "#cda066", "#eac68a", "#fbe6b8"]);
  const WHT = ramp(["#8c8cb0", "#b8bcd4", "#dce0ee", "#f4f4fa", "#fffefd"]);
  const GRY = ramp(["#33334a", "#50546c", "#767c92", "#a0a8ba", "#ccd2de"]);

  const LX = -0.256, LY = 0.513, LZ = 0.82;
  // OX・OY は原点の画面位置、K は拡大率
  let OX = 40, OY = 52, K = 1, after = null, prims = [], overs = [], nextId = 1, curM = null, curT = null, group = 0;

  // ---- 部品の登録 ----
  function add(o, pts, rad) {
    o.M = curM; o.t = curT; o.id = group || nextId++;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) {
      let X = p[0], Y = p[1], Z = p[2];
      if (curM) {
        const m = curM, t = curT;
        X = m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0];
        Y = m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1];
        Z = m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2];
      }
      const sx = OX + K * (X - Y), sy = OY + K * ((X + Y) * 0.5 - Z);
      const rx = rad ? K * rad[0] : 0, ry = rad ? K * rad[1] : 0;
      x0 = Math.min(x0, sx - rx); x1 = Math.max(x1, sx + rx); y0 = Math.min(y0, sy - ry); y1 = Math.max(y1, sy + ry);
    }
    o.bx0 = Math.max(1, Math.floor(x0)); o.bx1 = Math.min(size - 2, Math.ceil(x1));
    o.by0 = Math.max(1, Math.floor(y0)); o.by1 = Math.min(size - 2, Math.ceil(y1));
    prims.push(o);
  }
  function ell(x, y, z, rx, ry, rz, mat, pat) { // 楕円体
    let rad;
    if (curM) { const r = Math.max(rx, ry, rz); rad = [r * 1.415, r * 1.225]; }
    else rad = [Math.hypot(rx, ry), Math.hypot(rx * 0.5, ry * 0.5, rz)];
    add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, [[x, y, z]], rad);
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  function cyl(x, y, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
    const r = Math.max(r0, r1);
    add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [
      [x - r, y - r, z0], [x + r, y - r, z0], [x - r, y + r, z0], [x + r, y + r, z0],
      [x - r, y - r, z1], [x + r, y - r, z1], [x - r, y + r, z1], [x + r, y + r, z1]]);
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
    add({ k: 0, pl, mat, pat }, [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]]);
  }
  // 楕円体を平面 [a,b,c,d]（ax+by+cz<=d の側を残す）や、同じ大きさの別の楕円体 c2 との重なりで切り出す
  function cut(x, y, z, rx, ry, rz, c2, planes, mat, pat) {
    add({ k: 3, cs: c2 ? [[x, y, z], c2] : [[x, y, z]], e: [rx, ry, rz], pl: planes.flat(), mat, pat }, [
      [x - rx, y - ry, z - rz], [x + rx, y - ry, z - rz], [x - rx, y + ry, z - rz], [x + rx, y + ry, z - rz],
      [x - rx, y - ry, z + rz], [x + rx, y - ry, z + rz], [x - rx, y + ry, z + rz], [x + rx, y + ry, z + rz]]);
  }
  // 凸多角形を1軸方向へ押し出す。axis=2：pts=[x,y] を上下へ、axis=1：[x,z] を奥行きへ、axis=0：[y,z] を左右へ
  function prism(axis, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    const pl = [], corners = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const n = [0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const a of [a0, a1]) { const c = [0, 0, 0]; c[axis] = a; c[u] = p[0]; c[v] = p[1]; corners.push(c); }
    }
    const hi = [0, 0, 0], lo = [0, 0, 0];
    hi[axis] = 1; lo[axis] = -1;
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add({ k: 0, pl, mat, pat }, corners);
  }
  // 以降の部品を pivot 中心に回転させる
  function turn(M, pivot, move, fn) {
    const pm = curM, pt = curT, p = pivot, v = move || [0, 0, 0];
    let T = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    let R = M;
    if (pm) {
      R = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) R.push(pm[r * 3] * M[c] + pm[r * 3 + 1] * M[3 + c] + pm[r * 3 + 2] * M[6 + c]);
      T = [pm[0] * T[0] + pm[1] * T[1] + pm[2] * T[2] + pt[0], pm[3] * T[0] + pm[4] * T[1] + pm[5] * T[2] + pt[1], pm[6] * T[0] + pm[7] * T[1] + pm[8] * T[2] + pt[2]];
    }
    curM = R; curT = T; fn(); curM = pm; curT = pt;
  }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  // 任意の向きの薄い楕円体（葉・花びら・盤）。u方向の半径ru、v方向rv、法線方向rn
  function leaf(c, u, normal, ru, rv, rn, mat, pat) {
    const n = norm(normal);
    let a = norm(u);
    const d = a[0] * n[0] + a[1] * n[1] + a[2] * n[2];
    a = norm([a[0] - n[0] * d, a[1] - n[1] * d, a[2] - n[2] * d]);
    const b = cross(n, a);
    turn([a[0], b[0], n[0], a[1], b[1], n[1], a[2], b[2], n[2]], [0, 0, 0], c, () => ell(0, 0, 0, ru, rv, rn, mat, pat));
  }
  // 2点を結ぶ円柱（端は平ら）
  function pipe(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]) || 1, n = norm(d);
    const a = norm(cross(Math.abs(n[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], n)), b = cross(n, a);
    turn([a[0], b[0], n[0], a[1], b[1], n[1], a[2], b[2], n[2]], [0, 0, 0], p, () => cyl(0, 0, 0, l, r0, r1, mat, pat));
  }
  // 点列に沿う丸い管（太さは r0→r1）。mat は色の段階、または番号を受け取る関数
  function path(pts, r0, r1, mat, pat) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
    const n = Math.max(1, Math.round(tot / Math.max(0.6, Math.min(r0, r1) * 0.7))), own = !group;
    if (own) group = nextId++;
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
      ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat, pat);
    }
    if (own) group = 0;
  }
  function union(fn) { const own = !group; if (own) group = nextId++; fn(); if (own) group = 0; }
  function bez(a, b, c, d, n) {
    const list = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      list.push([0, 1, 2].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return list;
  }
  // 向きを持つ局所座標。angle=前方の向き（0=右下, PI/2=左下, PI/4=正面）。戻り値は (右手側, 前, 高さ)→世界座標
  function frame(cx, cy, angle) {
    const fx = Math.cos(angle), fy = Math.sin(angle);
    return (r, f, z) => [cx + fy * r + fx * f, cy - fx * r + fy * f, z];
  }
  function sc(p) { return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }
  // 画面に合わせた座標：u=右へ、w=手前へ、z=上へ
  function at(u, w, z) { return [w + u / 2, w - u / 2, z]; }
  // 手前を向いた板状の部品用（局所x=右、y=手前、z=上）
  function face(c, fn) { turn(Rz(-Math.PI / 4), [0, 0, 0], c, fn); }
  // ---- 立体の上に重ねる細線・点・きらめき（p, q は世界座標） ----
  function line(p, q, c, lift) { overs.push([0, p, q, c, lift === undefined ? 2 : lift]); }
  function dot(p, c, lift) { overs.push([0, p, p, c, lift === undefined ? 2 : lift]); }
  function spark(p, r, c1, c2) { overs.push([1, sc(p), r, c1 || W, c2 || c1 || W]); }

  // ---- 描画 ----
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
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 3) {
      let lo = -1e9, hi = 1e9;
      const e = p.e, ex = dx / e[0], ey = dy / e[1], ez = dz / e[2], A = ex * ex + ey * ey + ez * ez;
      for (const c of p.cs) {
        const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
        const B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
        if (D < 0) return false;
        const sq = Math.sqrt(D), a = (-B - sq) / A, b = (-B + sq) / A;
        if (a > lo) lo = a;
        if (b < hi) { hi = b; const nx = (x + b * ex) / e[0], ny = (y + b * ey) / e[1], nz = (z + b * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; hnx = nx / l; hny = ny / l; hnz = nz / l; }
      }
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; hnx = P[i]; hny = P[i + 1]; hnz = P[i + 2]; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
      if (hi < lo) return false;
      s = hi;
    } else if (p.k === 0) {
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
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      let lo = sa > za ? sa : za, top = sb >= zb;
      if (A < -1e-9) { // 傾きの急な円すいは2解の外側が内部
        top = zb >= sb || zb <= sa;
        lo = za;
        if (!top) sb = sa;
      }
      if (top) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const M = p.M;
      for (let y = p.by0; y <= p.by1; y++) {
        const sy = (y + 0.5 - OY) / K;
        for (let x = p.bx0; x <= p.bx1; x++) {
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.9 ? 4 : l > 0.6 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  function reset() { prims = []; overs = []; curM = null; curT = null; group = 0; }

  function render(f) {
    reset(); nextId = 1000;
    col.set(bcol); lin.set(blin); dep.set(bdep); oid.set(boid);
    after = null;
    scene(f, f / N * TAU);
    raster();
    if (after) after();
    // 手前の部品との境目に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = 0; continue; }
        const d = dep[i] + 7, id = oid[i];
        out[i] = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? INK : 0;
      }
    }
    const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; };
    for (const o of overs) {
      if (o[0] === 0) {
        const p = o[1], q = o[2], a = sc(p), b = sc(q);
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let j = 0; j <= n; j++) {
          const k = j / n, x = Math.round(a[0] + (b[0] - a[0]) * k), y = Math.round(a[1] + (b[1] - a[1]) * k);
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * k + o[4];
          if (d >= dep[y * size + x]) out[y * size + x] = o[3];
        }
      } else {
        const c = o[1], r = o[2];
        put(c[0], c[1], W);
        for (let k = 1; k <= r; k++) {
          const v = k === r && r > 1 ? o[4] : o[3];
          put(c[0] - k, c[1], v); put(c[0] + k, c[1], v); put(c[0], c[1] - k, v); put(c[0], c[1] + k, v);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  // 動かない部分は最初に一度だけ描いておく
  function prepare() {
    reset();
    dep.fill(-1e9); col.fill(0); lin.fill(0); oid.fill(0);
    base();
    raster();
    bcol.set(col); blin.set(lin); bdep.set(dep); boid.set(oid);
  }

  // ---- 鎖を鳴らすクランプス ----
  // 籠を背負い、鎖を鳴らす冬の怪人
  OY = 68;
  const FUR = ramp(["#161020", "#2a2034", "#40324a", "#5c4a66", "#86708c"]);
  const FACE = ramp(["#4a2438", "#70384c", "#985058", "#c07468", "#e49c88"]);
  const DARK = [FUR[0], FUR[0], FUR[1], FUR[2], FUR[3]], LIT = [FUR[1], FUR[2], FUR[3], FUR[3], FUR[4]];
  const streak = (x, y, z) => { const v = ((Math.round(x * 1.3 - y * 1.3) * 5 + Math.floor((z + Math.round(x) % 3) / 3) * 3) % 11 + 11) % 11; return v === 0 ? LIT : v === 4 ? DARK : FUR; };
  function fur(u, w, z, rx, rz) {
    const c = at(u, w, z);
    union(() => {
      ell(c[0], c[1], c[2], rx, rx, rz, FUR, streak);
      for (let i = 0; i < 11; i++) {
        const q = -Math.PI * 0.95 + i * Math.PI * 0.9 / 10 * 2.1;
        const p = at(u + Math.cos(q) * rx * 1.3, w + 1, z + Math.sin(q) * rz * 0.95);
        pipe(p, [p[0] + Math.cos(q), p[1] - Math.cos(q), p[2] + Math.sin(q) * 2 - 2.4], 1.7, 0.2, FUR);
      }
    });
  }
  const limb = (pts, r0, r1, mat) => path(pts.map(p => at(p[0], p[1], p[2])), r0, r1, mat || FUR);
  function base() {
    for (const s of [-1, 1]) {
      limb([[s * 8, -1, 18], [s * 10, 2, 11], [s * 11, 0, 6]], 4.4, 2.8);
      const c = at(s * 11, 1.5, 0);
      cyl(c[0], c[1], 0, 5, 4, 2.6, GRY, (x, y) => (Math.abs((x - c[0]) - (y - c[1])) < 0.8 && x + y > c[0] + c[1] ? [GRY[0], GRY[0], GRY[0], GRY[0], GRY[1]] : GRY));
    }
  }
  function scene(f, a) {
    const b = Math.sin(a * 2) * 0.8, sw = Math.sin(a * 2);
    // 背の籠
    const k = at(17, -9, 0);
    cyl(k[0], k[1], 15 + b, 36 + b, 6.5, 9, TAN, (x, y, z) => (Math.floor(z - b) % 4 === 0 ? BRN : Math.floor(Math.atan2(y - k[1], x - k[0]) * 4) % 2 === 0 ? [TAN[0], TAN[1], TAN[1], TAN[2], TAN[3]] : TAN));
    cyl(k[0], k[1], 35 + b, 38 + b, 9.8, 9.8, BRN, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x - k[0], y - k[1]) < 8 ? [BRN[0], BRN[0], BRN[0], BRN[0], BRN[0]] : BRN));
    limb([[18, -9, 36 + b], [21, -10, 49 + b]], 1.3, 0.8, BRN);
    limb([[15, -10, 36 + b], [13, -12, 47 + b]], 1.3, 0.8, BRN);
    fur(1, -1, 22 + b, 10.5, 11.5);
    limb([[10, 0, 29 + b], [17, 4, 23 + b], [13, 7, 17 + b]], 3.6, 2.8);
    const pw = at(13, 8, 16 + b); ball(pw[0], pw[1], pw[2], 2.8, GRY);
    // 角
    for (const s of [-1, 1]) {
      const pts = bez(at(s * 6 - 2, -1, 45 + b), at(s * 9 - 2, -3, 59 + b), at(s * 25 - 2, -3, 59 + b), at(s * 21 - 2, 0, 43 + b), 16);
      path(pts, 3.3, 0.9, TAN, (x, y, z) => ((Math.round((x - y) * 0.7 + z * 0.7) % 4) === 0 ? BRN : TAN));
      limb([[s * 9 - 2, 0, 39 + b], [s * 17 - 2, 1, 43 + b]], 2.4, 0.4, LIT);
    }
    fur(-2, 3, 39 + b, 8.6, 9.2);
    const fc = at(-2, 9, 37 + b); ell(fc[0], fc[1], fc[2], 5.6, 5.6, 7, FACE);
    const at2 = (u, z) => at(u, 17, z + 8 + b);
    for (const s of [-1, 1]) {
      const u = -2 + s * 4;
      for (const du of [-1, 0, 1]) { dot(at2(u + du, 39), GOLD[3], 6); dot(at2(u + du, 38), GOLD[3], 6); }
      dot(at2(u, 39), INK, 7); dot(at2(u, 38), INK, 7);
      line(at2(u + s * 3, 43), at2(u - s * 1, 40), FUR[0], 6);
      line(at2(u + s * 3, 42), at2(u - s * 1, 39.6), FUR[0], 6);
    }
    const n = at(-2, 14.5, 36 + b); ball(n[0], n[1], n[2], 2, FACE);
    for (let du = -4; du <= 4; du++) { dot(at2(du - 2, 31), flat("#24060e")[0], 6); dot(at2(du - 2, 30), flat("#24060e")[0], 6); }
    for (const du of [-6, 2]) { dot(at2(du, 31), W, 8); dot(at2(du, 30), W, 8); }
    const tx = Math.sin(a * 3) * 2;
    limb([[-2, 13, 32 + b], [-2, 17, 26 + b], [-2 + tx, 18, 20 + b]], 2.5, 1.7, RED);
    line(at(-2, 22, 31 + b + 4), at(-2 + tx * 0.6, 22, 23 + b + 4), RED[1], 6);
    // 腕と鎖
    const hu = -21 + sw, hz = 24 + b + Math.abs(sw) * 2;
    limb([[-9, 1, 29 + b], [-18, 3, 20 + b], [hu, 6, hz]], 3.6, 2.8);
    let u = hu, z = hz - 3;
    for (let i = 0; i < 7; i++) {
      const g = Math.sin(a * 2 - i * 0.45) * 0.55 * (i / 6 + 0.3);
      const p = at(u, 8, z);
      if (i % 2) limb([[u, 8, z + 1], [u + Math.sin(g) * 2.5, 8, z - Math.cos(g) * 2.5]], 1, 1, GRY);
      else ell(p[0], p[1], p[2], 1.7, 1.7, 2.6, GRY);
      u += Math.sin(g) * 3.1; z -= Math.cos(g) * 3.1;
      if (z < 2) break;
    }
    const h = at(hu, 8, hz); ball(h[0], h[1], h[2], 3.2, GRY);
    if (f % 12 < 3) { line(at(-28, 8, 9), at(-31, 8, 11), GOLD[3], 30); line(at(-28, 8, 4), at(-31, 8, 3), GOLD[3], 30); }
    // 白い息
    const t = f % 24;
    if (t < 18) {
      const p = at(-13 - t * 0.75, 12, 36 + b + t * 0.2);
      union(() => {
        ball(p[0], p[1], p[2], 1.2 + t * 0.13, WHT);
        if (t > 5) { const q = at(-16 - t * 0.75, 12, 39 + b + t * 0.2); ball(q[0], q[1], q[2], 0.9 + t * 0.08, WHT); }
      });
    }
  }

  prepare();
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return krampus_iso;
},
function(){
const tea_stone_mill_iso = (() => {
  // 抹茶を挽く茶臼　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の各点へ視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int32Array(len);
  const bcol = new Uint32Array(len), blin = new Uint32Array(len), bdep = new Float32Array(len), boid = new Int32Array(len);

  function pack(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function ramp(list) { return list.map(pack); }
  function flat(h) { const c = pack(h); return [c, c, c, c, c]; }
  const INK = pack("#251728"), W = pack("#fffefd");
  const BRN = ramp(["#3c1e1c", "#62321f", "#8c4c28", "#b87038", "#dc9c58"]);
  const TAN = ramp(["#7a5236", "#a87848", "#cda066", "#eac68a", "#fbe6b8"]);

  const LX = -0.256, LY = 0.513, LZ = 0.82;
  // OX・OY は原点の画面位置、K は拡大率
  let OX = 40, OY = 52, K = 1, after = null, prims = [], overs = [], nextId = 1, curM = null, curT = null, group = 0;

  // ---- 部品の登録 ----
  function add(o, pts, rad) {
    o.M = curM; o.t = curT; o.id = group || nextId++;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) {
      let X = p[0], Y = p[1], Z = p[2];
      if (curM) {
        const m = curM, t = curT;
        X = m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0];
        Y = m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1];
        Z = m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2];
      }
      const sx = OX + K * (X - Y), sy = OY + K * ((X + Y) * 0.5 - Z);
      const rx = rad ? K * rad[0] : 0, ry = rad ? K * rad[1] : 0;
      x0 = Math.min(x0, sx - rx); x1 = Math.max(x1, sx + rx); y0 = Math.min(y0, sy - ry); y1 = Math.max(y1, sy + ry);
    }
    o.bx0 = Math.max(1, Math.floor(x0)); o.bx1 = Math.min(size - 2, Math.ceil(x1));
    o.by0 = Math.max(1, Math.floor(y0)); o.by1 = Math.min(size - 2, Math.ceil(y1));
    prims.push(o);
  }
  function ell(x, y, z, rx, ry, rz, mat, pat) { // 楕円体
    let rad;
    if (curM) { const r = Math.max(rx, ry, rz); rad = [r * 1.415, r * 1.225]; }
    else rad = [Math.hypot(rx, ry), Math.hypot(rx * 0.5, ry * 0.5, rz)];
    add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, [[x, y, z]], rad);
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  function cyl(x, y, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
    const r = Math.max(r0, r1);
    add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [
      [x - r, y - r, z0], [x + r, y - r, z0], [x - r, y + r, z0], [x + r, y + r, z0],
      [x - r, y - r, z1], [x + r, y - r, z1], [x - r, y + r, z1], [x + r, y + r, z1]]);
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
    add({ k: 0, pl, mat, pat }, [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]]);
  }
  // 楕円体を平面 [a,b,c,d]（ax+by+cz<=d の側を残す）や、同じ大きさの別の楕円体 c2 との重なりで切り出す
  function cut(x, y, z, rx, ry, rz, c2, planes, mat, pat) {
    add({ k: 3, cs: c2 ? [[x, y, z], c2] : [[x, y, z]], e: [rx, ry, rz], pl: planes.flat(), mat, pat }, [
      [x - rx, y - ry, z - rz], [x + rx, y - ry, z - rz], [x - rx, y + ry, z - rz], [x + rx, y + ry, z - rz],
      [x - rx, y - ry, z + rz], [x + rx, y - ry, z + rz], [x - rx, y + ry, z + rz], [x + rx, y + ry, z + rz]]);
  }
  // 凸多角形を1軸方向へ押し出す。axis=2：pts=[x,y] を上下へ、axis=1：[x,z] を奥行きへ、axis=0：[y,z] を左右へ
  function prism(axis, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    const pl = [], corners = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const n = [0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const a of [a0, a1]) { const c = [0, 0, 0]; c[axis] = a; c[u] = p[0]; c[v] = p[1]; corners.push(c); }
    }
    const hi = [0, 0, 0], lo = [0, 0, 0];
    hi[axis] = 1; lo[axis] = -1;
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add({ k: 0, pl, mat, pat }, corners);
  }
  // 以降の部品を pivot 中心に回転させる
  function turn(M, pivot, move, fn) {
    const pm = curM, pt = curT, p = pivot, v = move || [0, 0, 0];
    let T = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    let R = M;
    if (pm) {
      R = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) R.push(pm[r * 3] * M[c] + pm[r * 3 + 1] * M[3 + c] + pm[r * 3 + 2] * M[6 + c]);
      T = [pm[0] * T[0] + pm[1] * T[1] + pm[2] * T[2] + pt[0], pm[3] * T[0] + pm[4] * T[1] + pm[5] * T[2] + pt[1], pm[6] * T[0] + pm[7] * T[1] + pm[8] * T[2] + pt[2]];
    }
    curM = R; curT = T; fn(); curM = pm; curT = pt;
  }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  // 任意の向きの薄い楕円体（葉・花びら・盤）。u方向の半径ru、v方向rv、法線方向rn
  function leaf(c, u, normal, ru, rv, rn, mat, pat) {
    const n = norm(normal);
    let a = norm(u);
    const d = a[0] * n[0] + a[1] * n[1] + a[2] * n[2];
    a = norm([a[0] - n[0] * d, a[1] - n[1] * d, a[2] - n[2] * d]);
    const b = cross(n, a);
    turn([a[0], b[0], n[0], a[1], b[1], n[1], a[2], b[2], n[2]], [0, 0, 0], c, () => ell(0, 0, 0, ru, rv, rn, mat, pat));
  }
  // 2点を結ぶ円柱（端は平ら）
  function pipe(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]) || 1, n = norm(d);
    const a = norm(cross(Math.abs(n[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], n)), b = cross(n, a);
    turn([a[0], b[0], n[0], a[1], b[1], n[1], a[2], b[2], n[2]], [0, 0, 0], p, () => cyl(0, 0, 0, l, r0, r1, mat, pat));
  }
  // 点列に沿う丸い管（太さは r0→r1）。mat は色の段階、または番号を受け取る関数
  function path(pts, r0, r1, mat, pat) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
    const n = Math.max(1, Math.round(tot / Math.max(0.6, Math.min(r0, r1) * 0.7))), own = !group;
    if (own) group = nextId++;
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
      ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat, pat);
    }
    if (own) group = 0;
  }
  function union(fn) { const own = !group; if (own) group = nextId++; fn(); if (own) group = 0; }
  function bez(a, b, c, d, n) {
    const list = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      list.push([0, 1, 2].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return list;
  }
  // 向きを持つ局所座標。angle=前方の向き（0=右下, PI/2=左下, PI/4=正面）。戻り値は (右手側, 前, 高さ)→世界座標
  function frame(cx, cy, angle) {
    const fx = Math.cos(angle), fy = Math.sin(angle);
    return (r, f, z) => [cx + fy * r + fx * f, cy - fx * r + fy * f, z];
  }
  function sc(p) { return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }
  // 画面に合わせた座標：u=右へ、w=手前へ、z=上へ
  function at(u, w, z) { return [w + u / 2, w - u / 2, z]; }
  // 手前を向いた板状の部品用（局所x=右、y=手前、z=上）
  function face(c, fn) { turn(Rz(-Math.PI / 4), [0, 0, 0], c, fn); }
  // ---- 立体の上に重ねる細線・点・きらめき（p, q は世界座標） ----
  function line(p, q, c, lift) { overs.push([0, p, q, c, lift === undefined ? 2 : lift]); }
  function dot(p, c, lift) { overs.push([0, p, p, c, lift === undefined ? 2 : lift]); }
  function spark(p, r, c1, c2) { overs.push([1, sc(p), r, c1 || W, c2 || c1 || W]); }

  // ---- 描画 ----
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
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 3) {
      let lo = -1e9, hi = 1e9;
      const e = p.e, ex = dx / e[0], ey = dy / e[1], ez = dz / e[2], A = ex * ex + ey * ey + ez * ez;
      for (const c of p.cs) {
        const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
        const B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
        if (D < 0) return false;
        const sq = Math.sqrt(D), a = (-B - sq) / A, b = (-B + sq) / A;
        if (a > lo) lo = a;
        if (b < hi) { hi = b; const nx = (x + b * ex) / e[0], ny = (y + b * ey) / e[1], nz = (z + b * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; hnx = nx / l; hny = ny / l; hnz = nz / l; }
      }
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; hnx = P[i]; hny = P[i + 1]; hnz = P[i + 2]; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
      if (hi < lo) return false;
      s = hi;
    } else if (p.k === 0) {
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
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      let lo = sa > za ? sa : za, top = sb >= zb;
      if (A < -1e-9) { // 傾きの急な円すいは2解の外側が内部
        top = zb >= sb || zb <= sa;
        lo = za;
        if (!top) sb = sa;
      }
      if (top) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const M = p.M;
      for (let y = p.by0; y <= p.by1; y++) {
        const sy = (y + 0.5 - OY) / K;
        for (let x = p.bx0; x <= p.bx1; x++) {
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.9 ? 4 : l > 0.6 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  function reset() { prims = []; overs = []; curM = null; curT = null; group = 0; }

  function render(f) {
    reset(); nextId = 1000;
    col.set(bcol); lin.set(blin); dep.set(bdep); oid.set(boid);
    after = null;
    scene(f, f / N * TAU);
    raster();
    if (after) after();
    // 手前の部品との境目に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = 0; continue; }
        const d = dep[i] + 7, id = oid[i];
        out[i] = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? INK : 0;
      }
    }
    const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; };
    for (const o of overs) {
      if (o[0] === 0) {
        const p = o[1], q = o[2], a = sc(p), b = sc(q);
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let j = 0; j <= n; j++) {
          const k = j / n, x = Math.round(a[0] + (b[0] - a[0]) * k), y = Math.round(a[1] + (b[1] - a[1]) * k);
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * k + o[4];
          if (d >= dep[y * size + x]) out[y * size + x] = o[3];
        }
      } else {
        const c = o[1], r = o[2];
        put(c[0], c[1], W);
        for (let k = 1; k <= r; k++) {
          const v = k === r && r > 1 ? o[4] : o[3];
          put(c[0] - k, c[1], v); put(c[0] + k, c[1], v); put(c[0], c[1] - k, v); put(c[0], c[1] + k, v);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  // 動かない部分は最初に一度だけ描いておく
  function prepare() {
    reset();
    dep.fill(-1e9); col.fill(0); lin.fill(0); oid.fill(0);
    base();
    raster();
    bcol.set(col); blin.set(lin); bdep.set(dep); boid.set(oid);
  }

  // ---- 抹茶を挽く茶臼 ----
  // 石の二段臼。柄が水平に回り、緑の粉が積もる
  OY = 56;
  const ST = ramp(["#1c1a28", "#2e2c3e", "#454458", "#62627a", "#8c8ea4"]);
  const MT = ramp(["#3c6418", "#5c9020", "#88c02c", "#b4e04c", "#e0f890"]);
  const speck = (list, k) => (x, y, z) => (((Math.round(x * 2) * 13 + Math.round(y * 2) * 7 + Math.round(z * 2) * 5) % k + k) % k === 0 ? list[1] : list[0]);
  function base() {
    cyl(0, 0, 0, 4, 23, 24, BRN, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x, y) < 21 ? [BRN[0], BRN[0], BRN[1], BRN[1], BRN[2]] : BRN));
    cyl(0, 0, 4, 13, 17.5, 17, ST, speck([ST, [ST[0], ST[1], ST[1], ST[2], ST[3]]], 11));
    cyl(0, 0, 13, 14.6, 16, 15, MT, speck([MT, [MT[1], MT[2], MT[4], MT[4], MT[4]]], 5));
    cyl(0, 0, 14, 25, 13.5, 13.5, ST, (x, y, z, nx, ny, nz) => {
      const q = Math.atan2(y, x), r = Math.hypot(x, y);
      if (nz > 0.5) return r > 11 ? ST : Math.hypot(x + 4, y - 2) < 3 ? flat("#1c1a28") : [ST[0], ST[1], ST[1], ST[2], ST[3]];
      if (z < 18 && Math.abs(((q / TAU * 22) % 1 + 1) % 1 - 0.5) < 0.16) return [ST[0], ST[0], ST[0], ST[0], ST[0]];
      return (Math.round(x * 2) * 13 + Math.round(z * 2) * 5) % 13 === 0 ? [ST[0], ST[1], ST[1], ST[2], ST[3]] : ST;
    });
  }
  function scene(f, a) {
    dot([-4, 2, 25.5], MT[2], 4); dot([-5, 2, 25.5], MT[3], 4); dot([-3, 3, 25.5], MT[2], 4);
    cyl(0, 0, 25, 28, 3.4, 3, ST);
    const hx = Math.cos(a) * 17, hy = Math.sin(a) * 17;
    pipe([Math.cos(a) * 2, Math.sin(a) * 2, 27.5], [hx, hy, 27.5], 2.2, 2.2, BRN);
    pipe([hx, hy, 25], [hx, hy, 39], 2.6, 2.2, TAN);
    ball(hx, hy, 39, 2.4, TAN);
    const grow = 0.7 + 0.3 * (1 - Math.cos(a)) / 2;
    for (const [u, w, r] of [[-22, 6, 6], [21, 7, 5.5], [-8, 14, 5], [9, 15, 4.5]]) {
      const c = at(u, w, 0);
      cyl(c[0], c[1], 4, 4 + r * grow * 1.1, r * grow, 0.6, MT, speck([MT, [MT[1], MT[2], MT[4], MT[4], MT[4]]], 7));
    }
    for (let i = 0; i < 20; i++) {
      const t = (f * 2 + i * 11) % 48 / 48;
      const q = -0.5 + ((i * 7) % 20) / 20 * 2.6, r = 15 + t * 4;
      const p = [Math.cos(q) * r, Math.sin(q) * r, 14 - t * t * 10];
      dot(p, i % 3 ? MT[3] : MT[4], 3);
      if (i % 4 === 0) dot([p[0], p[1], p[2] + 1], MT[2], 3);
    }
    if (f % 16 < 6) spark(at(15, 14, 9), 2 - Math.floor(f % 16 / 2), MT[3]);
  }

  prepare();
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tea_stone_mill_iso;
}
]);
