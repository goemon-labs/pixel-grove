window.pixelBatch("5391-iso",[
function(){
const cotton_bow_iso = (() => {
  // 綿打ちの弓と槌　12fps・48コマ（アイソメ立体）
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

  // ---- 綿打ちの弓と槌 ----
  // 敷物の上で、長い弓の弦を木槌で弾いて綿をほぐす
  OY = 57.7;
  OX = 42.9;
  K = 0.959;
  const MALLET = ramp(["#3c1e1c", "#62321f", "#8c4c28", "#b87038", "#dc9c58"]);
  const COT = ramp(["#8c8cb0", "#b8bcd4", "#dce0ee", "#f4f4fa", "#fffefd"]);
  function fluff(x, y, z, r) {
    union(() => {
      ball(x, y, z, r, COT);
      ball(x - r * 0.75, y + r * 0.55, z - r * 0.25, r * 0.68, COT);
      ball(x + r * 0.75, y - r * 0.55, z - r * 0.2, r * 0.7, COT);
      ball(x + r * 0.25, y + r * 0.2, z + r * 0.6, r * 0.62, COT);
    });
  }
  function base() {
    box(-19, 19, -8, 15, 0, 2.5, TAN, (x, y, z, nx, ny, nz) => (nz > 0.5 && (Math.abs(x) > 16.5 || Math.abs(y - 3.5) > 9.5) ? BRN : nz > 0.5 && (Math.round(x) + 64) % 3 === 0 ? [TAN[1], TAN[1], TAN[1], TAN[2], TAN[3]] : TAN));
    fluff(-11, 8, 6, 4.4);
    fluff(-2, 6, 7, 5.2);
    fluff(8, 9, 6, 4.6);
    fluff(-5, 11, 4.5, 3.2);
    fluff(3, 11, 4.5, 3.2);
    fluff(13, 4, 5, 3.4);
  }
  function scene(f, a) {
    const k = f % 12, hit = k >= 4 && k < 9;
    const amp = hit ? (9 - k) * 0.7 * (k % 2 ? -1 : 1) : 0;
    const A = [-23, -4, 16], B = [21, -4, 40];
    const bow = bez(A, [-31, -4, 36], [-10, -4, 56], B, 26);
    path(bow, 2.5, 1.9, k2 => {
      const i = Math.round(k2 * 26);
      return i >= 9 && i < 16 ? RED : i === 2 || i === 3 || i === 22 || i === 23 ? GOLD : BRN;
    });
    const str = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24, d = Math.sin(u * Math.PI) * amp;
      str.push([A[0] + (B[0] - A[0]) * u - d * 0.42, -4, A[2] + (B[2] - A[2]) * u - d * 0.91]);
    }
    for (let i = 0; i < 24; i++) {
      line(str[i], str[i + 1], TAN[4], 4);
      line([str[i][0], str[i][1], str[i][2] - 1], [str[i + 1][0], str[i + 1][1], str[i + 1][2] - 1], BRN[1], 4);
    }
    if (hit) for (let i = 2; i < 23; i += 2) dot([A[0] + (B[0] - A[0]) * i / 24 + amp * 0.42, -4, A[2] + (B[2] - A[2]) * i / 24 + amp * 0.91], TAN[2], 4);
    for (const p of [[-17, 0, 3], [-2, 16, 2.7], [-9, 32, 2.4], [10, 8, 2.2], [-22, 24, 1.9], [4, 40, 1.9]]) {
      const t = (f + p[1]) % 48 / 48;
      const u = p[0] + Math.sin(a * 2 + p[1]) * 2.5 + (t - 0.5) * 6;
      const c = at(u, 9, 10 + t * 28);
      fluff(c[0], c[1], c[2], p[2] * (1 - t * 0.4));
    }
    // 木槌：右手前の根元を軸に振り下ろす
    const ang = k < 4 ? -0.6 + k * 0.03 : k < 6 ? 0 : -0.12 - (k - 6) * 0.08;
    const piv = [21, 3, 8], hx = 7, hz = 32.4;
    const c = Math.cos(-ang), s = Math.sin(-ang), dx = hx - piv[0], dz = hz - piv[2];
    const H = [piv[0] + dx * c - dz * s, -2, piv[2] + dx * s + dz * c];
    pipe(piv, H, 2, 1.8, TAN);
    const d = norm([H[0] - piv[0], 0, H[2] - piv[2]]), e = [-d[2], 0, d[0]];
    const E = m => [H[0] + e[0] * m, -2, H[2] + e[2] * m];
    pipe(E(-6.5), E(6.5), 4.4, 4.4, MALLET);
    for (const m of [-4.5, 3]) pipe(E(m), E(m + 1.6), 4.8, 4.8, GRY);
    if (k >= 4 && k < 7) spark([0, 0, 30], 7 - k, GOLD[3], GOLD[4]);
  }

  prepare();
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cotton_bow_iso;
},
function(){
const noh_actor_iso = (() => {
  // 能面をかけた能楽師　12fps・48コマ（アイソメ立体）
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
  const SKIN = ramp(["#94503c", "#c47858", "#eaa478", "#fcc89c", "#ffe4c4"]);
  const WHT = ramp(["#8c8cb0", "#b8bcd4", "#dce0ee", "#f4f4fa", "#fffefd"]);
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

  // ---- 能面をかけた能楽師 ----
  // 板張りの舞台を、面をかけた演者がすり足で進む
  OY = 58.2;
  OX = 37.6;
  K = 0.959;
  const ROBE = ramp(["#4a0c2c", "#781434", "#a82038", "#d03c40", "#ee6a50"]);
  const HAK = ramp(["#1c2448", "#283866", "#385488", "#5878a8", "#88a8c8"]);
  const MASK = ramp(["#b89c88", "#dcc4ac", "#f4e4cc", "#fffaec", "#fffefd"]);
  function base() {
    box(-16.5, 16.5, -16.5, 16.5, 0, 4, BRN, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (((Math.round(y) % 6) + 6) % 6 === 0 ? BRN : TAN) : BRN));
  }
  const crest = (x, y, z) => {
    const u = ((Math.round(x - y) % 9) + 9) % 9, v = ((Math.round(z + (x + y) * 0.5) % 8) + 8) % 8;
    return (u === 4 && v > 1 && v < 5) || (v === 3 && u > 2 && u < 6) ? GOLD : ROBE;
  };
  function scene(f, a) {
    const X = Math.sin(a) * 2.4, step = Math.sin(a * 2), tilt = Math.round(Math.sin(a * 2 + 0.6) * 1.4);
    const P = (u, w, z) => at(u + X - 3, w, z);
    const orb = (u, w, z, rx, ry, rz, m, p) => { const c = P(u, w, z); ell(c[0], c[1], c[2], rx, ry, rz, m, p); };
    for (const [u, s] of [[-7, step], [6, -step]]) orb(u + s, 8 + s * 2, 5.6, 3.6, 3.6, 2, WHT);
    const o = P(0, 0, 0);
    cyl(o[0], o[1], 5.5, 21, 11.5, 7, HAK, (x, y, z) => {
      const q = Math.atan2(y - o[1], x - o[0]);
      if (Math.abs(((q * 4.2) % 1 + 1) % 1 - 0.5) < 0.12) return [HAK[0], HAK[0], HAK[0], HAK[1], HAK[2]];
      return (Math.round(x - y) * 3 + Math.round(z) * 7) % 41 === 0 ? GOLD : HAK;
    });
    union(() => {
      cyl(o[0], o[1], 20, 31, 8.6, 7, ROBE, crest);
      orb(0, 0, 31, 7, 7, 4, ROBE, crest);
    });
    cyl(o[0], o[1], 20, 24, 9, 8.6, GOLD, (x, y, z) => (z > 21 && z < 23 && (Math.round(x - y) % 6 + 6) % 6 < 2 ? BRN : GOLD));
    // 襟
    for (const s of [-1, 1]) {
      line(P(s * 6, 11, 39), P(0, 12, 31), WHT[3], 6);
      line(P(s * 6, 11, 38), P(0, 12, 30), WHT[3], 6);
      line(P(s * 6, 11, 37), P(0, 12, 29), HAK[2], 6);
    }
    const fy = Math.sin(a) * 1.5;
    // 左袖（奥へ垂れる）
    union(() => {
      path([P(-9, -1, 30), P(-17, 1, 25), P(-19, 3, 20)], 3.6, 4.2, ROBE, crest);
      orb(-19, 3, 17, 4.4, 4.4, 6.5, ROBE, crest);
    });
    union(() => {
      path([P(9, 0, 30), P(16, 4, 25), P(19, 7, 25 + fy)], 3.6, 3.2, ROBE, crest);
      orb(14, 2, 20 + fy, 4, 4, 6, ROBE, crest);
    });
    // 扇
    const h = P(21, 9, 26 + fy);
    const fan = [[h[0], h[1], h[2]]];
    const v = (q, r) => [h[0] + Math.cos(q) * r, h[1] - Math.cos(q) * r * 0.45, h[2] + Math.sin(q) * r];
    for (let i = 0; i < 8; i++) {
      const q0 = 0.2 + i * 0.29 + Math.sin(a) * 0.1, q1 = q0 + 0.3;
      union(() => {
        pipe(h, v((q0 + q1) / 2, 12), 0.5, 2.3, i === 3 || i === 4 ? ramp(["#7c4a14", "#b8781c", "#eeb030", "#ffd858", "#fff4ac"]) : GOLD);
      });
    }
    for (let i = 0; i <= 8; i++) line(v(0.3 + i * 0.29 + Math.sin(a) * 0.1, 3), v(0.3 + i * 0.29 + Math.sin(a) * 0.1, 11), GOLD[1], 8);
    const sun = v(1.36 + Math.sin(a) * 0.1, 8.5);
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (i * i + j * j <= 5) dot([sun[0] + i / 2, sun[1] - i / 2, sun[2] + j], RED[2], 20);
    orb(21, 10, 25 + fy, 2.2, 2.2, 2.4, SKIN);
    // 頭：黒髪と面
    union(() => {
      orb(0, 0, 43, 8.6, 8.6, 9, DRK);
      for (const s of [-1, 1]) orb(s * 9, 2, 39, 3.2, 3.2, 6.5, DRK);
    });
    const tz = tilt * 0.5;
    orb(tilt * 0.6, 7, 40.5 - tz, 4.8, 4.8, 8, MASK);
    orb(0, 4, 49.5, 3, 3, 2.6, DRK);
    for (const s of [-1, 1]) line(P(0, 13, 51), P(s * 6, 11, 50), RED[2], 12);
    // 面の表情：傾きで目と口元が変わる
    const m = (du, dz, col) => dot(P(tilt * 0.8 + du, 14, dz - tz + 7), col, 10);
    const eyeY = 40 - tilt * 0.5;
    for (const s of [-1, 1]) {
      for (const du of [-1, 0, 1]) m(s * 3 + du, eyeY, INK);
      m(s * 3, eyeY + 3, flat("#605060")[0]); m(s * 3 + s, eyeY + 3, flat("#605060")[0]);
      if (tilt < 0) m(s * 2, eyeY - 1, INK);
      if (tilt > 0) m(s * 4, eyeY + 1, INK);
    }
    m(0, eyeY - 2, MASK[0]); m(0, eyeY - 3, MASK[0]);
    for (const du of [-1, 0, 1]) m(du, eyeY - 6, RED[1]);
    if (tilt < 0) { m(-2, eyeY - 5, RED[1]); m(2, eyeY - 5, RED[1]); }
    if (tilt > 0) { m(-2, eyeY - 7, RED[1]); m(2, eyeY - 7, RED[1]); }
  }

  prepare();
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return noh_actor_iso;
},
function(){
const window_cleaner_iso = (() => {
  // 高層の窓拭き職人　12fps・48コマ（アイソメ立体）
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
  const BLUE = ramp(["#1a2660", "#24489c", "#2f74d4", "#50a8f0", "#a4e0ff"]);
  const PINK = ramp(["#8a2c58", "#c04a78", "#ea7098", "#ff9ebc", "#ffd4e0"]);
  const TAN = ramp(["#7a5236", "#a87848", "#cda066", "#eac68a", "#fbe6b8"]);
  const SKIN = ramp(["#94503c", "#c47858", "#eaa478", "#fcc89c", "#ffe4c4"]);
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

  // ---- 高層の窓拭き職人 ----
  // 高層の壁面に吊られたゴンドラで、へらを使って窓を拭く
  OY = 62;
  const SKY = ["#3c84d8", "#5cacf0", "#88ccfc", "#bce6ff"].map(h => flat(h));
  let edge = 0;
  function base() {}
  function scene(f, a) {
    const p = 0.5 - 0.5 * Math.cos(a + 1.5), bob = Math.round(Math.sin(a * 2) * 0.8);
    edge = -6 + p * 17;
    const sq = 25 + Math.sin(a * 4) * 5;
    box(-17, 15, -11, -5, 2, 40, GRY, (x, y, z, nx, ny, nz) => {
      if (ny < 0.5 || x < -14.5 || x > 12.5 || z > 37 || z < 5) return GRY;
      if (Math.abs(x + 1) < 1 || Math.abs(z - 22) < 0.8) return [GRY[0], GRY[1], GRY[1], GRY[2], GRY[3]];
      if (x < edge) {
        const g = x - (z - 22) * 0.5 - edge + 9;
        if (g > 0 && g < 2) return flat("#e8f8ff");
        for (const [cx, cz, r] of [[-10, 31, 3], [-6.5, 32, 4], [-3, 30.6, 3], [5, 13, 3], [8.5, 14, 3.4]]) {
          if (Math.hypot((x - cx) * 0.8, z - cz) <= r && z > cz - 1.6) return flat("#fffefd");
        }
        return SKY[z > 30 ? 0 : z > 22 ? 1 : z > 13 ? 2 : 3];
      }
      return flat((Math.round(x) * 17 + Math.round(z) * 11) % 13 === 0 ? "#9ca2b0" : (Math.round(x) * 7 + Math.round(z) * 5) % 17 === 0 ? "#c8ccd4" : "#b4bac4");
    });
    box(-18, 16, -12, -4, 40, 43, DRK);
    // 命綱
    for (const x of [-17, 15]) {
      line([x, 6, 9 + bob], [x, -4, 43], TAN[1], 3);
      for (let z = 14; z < 42; z += 5) { const k = (z - 9 - bob) / (34 - bob); dot([x, 6 - 10 * k, z], TAN[3], 5); }
    }
    // ゴンドラの床
    box(-18, 16, -3, 11, 3 + bob, 8 + bob, RED, (x, y, z, nx, ny, nz) => (nz > 0.5 ? GRY : z > 4.6 + bob && z < 6.4 + bob && ((Math.round(x + y) % 8) + 8) % 8 < 4 ? GOLD : RED));
    // 作業員
    const bx = edge - 10;
    for (const s of [-3, 3]) cyl(bx + s, 2, 8 + bob, 14 + bob, 2.4, 2.4, DRK);
    union(() => {
      cyl(bx, 2, 13 + bob, 24 + bob, 5.4, 4.8, BLUE, (x, y, z) => (Math.abs(Math.abs(x - y - bx + 2) - 4) < 1 ? GOLD : BLUE));
      ell(bx, 2, 24 + bob, 4.8, 4.8, 2.6, BLUE);
    });
    ball(bx, 3, 29.5 + bob, 5.4, SKIN);
    cut(bx, 2, 34 + bob, 5.8, 5.8, 5.4, null, [[0, 0, -1, -(34 + bob)]], GOLD);
    cyl(bx, 2, 33.4 + bob, 34.6 + bob, 6.2, 6.2, GOLD);
    // 顔は視線方向(1,1,1)へ浮かせて描くと画面上の位置がずれない
    const face = (du, dz, col) => dot([bx + du / 2 + 6, 3 - du / 2 + 6, 29.5 + bob + dz + 6], col, 2);
    for (const du of [-1, 2]) { face(du, 0, INK); face(du, -1, INK); }
    face(0, -3, flat("#8c3c3c")[0]); face(1, -3, flat("#8c3c3c")[0]);
    face(-3, -2, PINK[3]); face(4, -2, PINK[3]);
    // 腕とへら
    path([[bx + 4, 3, 23 + bob], [bx + 10, 4, 20 + bob], [edge + 0.5, -1, sq - 6]], 2.3, 1.8, BLUE);
    ball(edge + 0.5, -1.4, sq - 6, 2.2, WHT);
    pipe([edge, -2.4, sq - 6], [edge, -3, sq], 1, 1, GRY);
    box(edge - 1.4, edge + 1.4, -4.4, -2.2, sq - 7, sq + 8, ORG);
    box(edge + 1.4, edge + 2.6, -5, -3.4, sq - 8, sq + 9, DRK);
    // 手すりとバケツ
    for (const x of [-17, -6, 5, 15]) pipe([x, 10, 8 + bob], [x, 10, 17 + bob], 0.8, 0.8, GRY);
    pipe([-18, 10, 17 + bob], [16, 10, 17 + bob], 1.1, 1.1, WHT);
    cyl(10, 6, 8 + bob, 15 + bob, 2.8, 3.8, GRN, (x, y, z, nx, ny, nz) => (nz > 0.5 ? BLUE : GRN));
    if (p > 0.15) {
      const u = f % 16;
      if (u < 8) spark([edge - 8, -5, 30], 3 - Math.floor(u / 3), SKY[3][0], W);
      else spark([edge - 12, -5, 35], 3 - Math.floor((u - 8) / 3), SKY[3][0], W);
    }
  }

  prepare();
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return window_cleaner_iso;
},
function(){
const cooper_iso = (() => {
  // 樽づくりの職人　12fps・48コマ（アイソメ立体）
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
  const GOLD = ramp(["#7c4a14", "#b8781c", "#eeb030", "#ffd858", "#fff4ac"]);
  const BLUE = ramp(["#1a2660", "#24489c", "#2f74d4", "#50a8f0", "#a4e0ff"]);
  const PINK = ramp(["#8a2c58", "#c04a78", "#ea7098", "#ff9ebc", "#ffd4e0"]);
  const BRN = ramp(["#3c1e1c", "#62321f", "#8c4c28", "#b87038", "#dc9c58"]);
  const TAN = ramp(["#7a5236", "#a87848", "#cda066", "#eac68a", "#fbe6b8"]);
  const SKIN = ramp(["#94503c", "#c47858", "#eaa478", "#fcc89c", "#ffe4c4"]);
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

  // ---- 樽づくりの職人 ----
  // 職人が樽の鉄の輪を槌で打ち込み、樽が締まりながら回る
  OY = 59;
  const WOOD = ramp(["#3c1e1c", "#62321f", "#8c4c28", "#b87038", "#dc9c58"]);
  function base() {}
  function scene(f, a) {
    const k = f % 12, hit = k >= 5 && k < 8, d = hit ? 1 : 0;
    const C = at(12, 0, 0), spin = f / N * TAU * 6 / 14;
    const top = 31 - d, mid = 16, sq = d * 0.9;
    const stave = (x, y, z, nx, ny, nz) => {
      const q = (Math.atan2(y - C[1], x - C[0]) - spin) / TAU * 14;
      return Math.abs(((q % 1) + 1) % 1 - 0.5) > 0.4 ? [WOOD[0], WOOD[0], WOOD[0], WOOD[1], WOOD[2]] : (Math.floor(q) % 2 ? WOOD : [WOOD[1], WOOD[2], WOOD[3], WOOD[3], WOOD[4]]);
    };
    union(() => {
      cyl(C[0], C[1], 0, mid, 9.5, 12.6 - sq, WOOD, stave);
      cyl(C[0], C[1], mid, top, 12.6 - sq, 9.5, WOOD, stave);
    });
    const rOf = z => (z < mid ? 9.5 + (3.1 - sq) * z / mid : 12.6 - sq - (3.1 - sq) * (z - mid) / (top - mid));
    for (const z of [2, 8, top - 10, top - 4]) {
      cyl(C[0], C[1], z, z + 2.6, rOf(z) + 0.6, rOf(z + 2.6) + 0.6, GRY, (x, y, zz, nx, ny, nz) => {
        if (nz > 0.5) return GRY;
        const q = (Math.atan2(y - C[1], x - C[0]) - spin) / TAU * 5;
        return ((q % 1) + 1) % 1 < 0.08 ? [GRY[4], GRY[4], GRY[4], GRY[4], GRY[4]] : GRY;
      });
    }
    cyl(C[0], C[1], top, top + 1, 9.6, 9.6, TAN, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x - C[0], y - C[1]) < 7.4 ? [BRN[0], BRN[0], BRN[0], BRN[1], BRN[1]] : TAN));
    // 打ち込み中の輪
    const hz = top + (hit ? 1.6 : 4);
    const ring = [];
    for (let i = 0; i <= 28; i++) ring.push([C[0] + Math.cos(i / 28 * TAU) * 10.4, C[1] + Math.sin(i / 28 * TAU) * 10.4, hz]);
    path(ring, 1.1, 1.1, GRY);
    // 職人
    const P = (u, w, z) => at(u, w, z);
    const orb = (u, w, z, rx, rz, m, p) => { const c = P(u, w, z); ell(c[0], c[1], c[2], rx, rx, rz, m, p); };
    const limb = (pts, r0, r1, m) => path(pts.map(p => P(p[0], p[1], p[2])), r0, r1, m);
    for (const s of [-1, 1]) {
      limb([[-18 + s * 3, 0, 14], [-18 + s * 7, 1, 4]], 3, 2.4, DRK);
      orb(-17 + s * 7, 3, 2.2, 3.4, 2.2, BRN);
    }
    union(() => {
      const o = P(-18, 0, 0);
      cyl(o[0], o[1], 13, 27 - d, 6, 5.6, WHT, (x, y, z) => (x + y - o[0] - o[1] > 2.6 && Math.abs(x - y - o[0] + o[1]) < 6 && z < 24 ? BRN : WHT));
      orb(-18, 0, 27 - d, 5.6, 3, WHT);
    });
    line(P(-21, 7, 30), P(-20, 7, 33), BRN[1], 4); line(P(-15, 7, 30), P(-14, 7, 33), BRN[1], 4);
    orb(-17, 0, 35 - d, 6.6, 6.6, SKIN);
    union(() => {
      const c = P(-18, -1, 39.5 - d);
      ell(c[0], c[1], c[2], 7, 7, 4.4, DRK);
    });
    const band = P(-18, -1, 37 - d);
    cyl(band[0], band[1], 36.4 - d, 38.6 - d, 7.1, 7.1, BLUE);
    limb([[-24, 0, 37 - d], [-28, 1, 34 - d], [-28, 1, 30 - d]], 1.4, 0.8, BLUE);
    const fz = 35 - d;
    for (const u of [-14, -10]) for (let i = 0; i < 2; i++) dot(P(u, 9, fz + 5 - i), INK, 6);
    dot(P(-13, 10, fz + 2), PINK[3], 6);
    for (const u of [-14, -13, -12, -11]) dot(P(u, 10, fz), flat("#4a2c24")[0], 6);
    // 腕と槌
    const ang = k < 4 ? 1.25 + k * 0.04 : k === 4 ? 0.8 : hit ? 0.02 : 0.25 + (k - 8) * 0.28;
    const hu = -7 + Math.cos(ang) * 2, hz2 = 29 + Math.sin(ang) * 8;
    const head = [hu + Math.cos(ang) * 9, hz2 + Math.sin(ang) * 9 + 7];
    pipe(P(hu - Math.cos(ang) * 2, 6, hz2 - 2), P(head[0], 6, head[1]), 1.3, 1.3, TAN);
    const e = [-Math.sin(ang) * 3.8, Math.cos(ang) * 3.8];
    pipe(P(head[0] - e[0], 6, head[1] - e[1]), P(head[0] + e[0], 6, head[1] + e[1]), 3.2, 3.2, GRY);
    limb([[-15, 4, 24], [-13, 8, 19 + Math.sin(ang) * 3], [hu, 7, hz2]], 2.6, 2.1, WHT);
    orb(hu, 7, hz2, 2.6, 2.6, SKIN);
    if (hit) {
      spark(P(head[0] + 3, 10, head[1]), 4 - (k - 5), GOLD[2], GOLD[4]);
      const r = (k - 5) * 2;
      line(P(14 + r, 6, 48 + r), P(17 + r, 6, 50 + r), GOLD[3], 60);
      line(P(19 + r, 6, 43), P(23 + r, 6, 43), GOLD[3], 60);
      line(P(8 + r, 6, 51 + r), P(9 + r, 6, 54 + r), GOLD[3], 60);
    }
  }

  prepare();
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cooper_iso;
},
function(){
const raise_hand_button_iso = (() => {
  // 会議の挙手ボタン　12fps・48コマ（アイソメ立体）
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

  // ---- 会議の挙手ボタン ----
  // 厚い黄色ボタンの上で手がぴょんと上がり、奥のランプが順に点く
  OY = 54;
  const BTN = ramp(["#7c4a14", "#b8781c", "#eeb030", "#ffd858", "#fff4ac"]);
  const EDGE = ramp(["#3c1e1c", "#62321f", "#8c4c28", "#b87038", "#dc9c58"]);
  const GLOVE = ramp(["#8c8cb0", "#b8bcd4", "#dce0ee", "#fffefd", "#fffefd"]);
  function slab(h, z0, z1, r, mat, pat) {
    union(() => {
      box(-h, h, -h + r, h - r, z0, z1, mat, pat);
      box(-h + r, h - r, -h, h, z0, z1, mat, pat);
      for (const x of [-h + r, h - r]) for (const y of [-h + r, h - r]) cyl(x, y, z0, z1, r, r, mat, pat);
    });
  }
  function base() { slab(17, 0, 4, 6, EDGE); }
  function scene(f, a) {
    const press = f >= 8 && f < 13;
    const jump = f >= 13 && f < 25 ? Math.round(Math.sin((f - 13) / 12 * Math.PI) * 6) : f >= 25 && f < 29 ? Math.round(Math.sin((f - 25) / 4 * Math.PI) * 2) : 0;
    const d = press ? 2 : 0;
    slab(15.5, 4, 10 - d, 6, BTN, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(y - 9.5) < 1.2 && x > -10 && x < -2 ? [W, W, W, W, W] : BTN));
    // 奥の順番ランプ
    for (let i = 0; i < 3; i++) {
      const on = f >= 15 + i * 7 || f < 4, pop = f >= 15 + i * 7 && f < 18 + i * 7 ? 1 : 0;
      const c = at(-18 + i * 18, -10, 0);
      const z = 35;
      pipe([c[0], c[1], z - 9], [c[0], c[1], z - 3], 1.2, 1.2, GRY);
      cyl(c[0], c[1], z - 5, z - 2.6, 3, 3, DRK);
      ball(c[0], c[1], z, 3.8 + pop, on ? GRN : GRY);
      if (on) { dot([c[0] - 1, c[1] + 1.6, z + 2.6], W, 8); dot([c[0] - 0.4, c[1] + 2, z + 2.6], W, 8); }
      if (pop) spark([c[0] + 3, c[1] - 3, z + 5], 2, GOLD[2], GOLD[3]);
    }
    // 手（奥行きのある板状の面に立てる）
    const wave = f >= 25 && f < 44 ? Math.sin((f - 25) * 0.9) * 0.16 : 0;
    const lift = jump - d - 1, c = Math.cos(wave), s = Math.sin(wave);
    const H = (x, z, y) => [x * c + (z - 12) * s, (y || 0) + 1, 12 - x * s + (z - 12) * c + lift];
    union(() => {
      for (const [x0, z0, x1, z1] of [[-7, 22, -10, 31], [-2.2, 23, -2.6, 35], [2.8, 23, 3.4, 34], [7.4, 20, 10, 29]]) path([H(x0, z0), H(x1, z1)], 2.5, 2.2, GLOVE);
      path([H(-6, 17), H(-13, 21), H(-15, 25)], 3, 2.2, GLOVE);
      const p = H(0, 18);
      ell(p[0], p[1], p[2], 10, 3.6, 8.6, GLOVE);
    });
    path([H(-5, 13), H(5, 13)], 2.6, 2.6, BLUE);
    for (const [x, z0, z1] of [[-4.8, 23, 30], [0.3, 25, 32], [5.3, 23, 29]]) line(H(x, z0, 3), H(x, z1, 3), GLOVE[0], 12);
    line(H(-7, 17, 4), H(-4.6, 21, 4), GLOVE[0], 12);
    if (jump > 3) {
      line(at(-26, 0, 30), at(-22, 0, 27), ORG[2], 60); line(at(26, 0, 30), at(22, 0, 27), ORG[2], 60);
      line(at(-30, 0, 20), at(-26, 0, 19), ORG[2], 60); line(at(30, 0, 20), at(26, 0, 19), ORG[2], 60);
    }
  }

  prepare();
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return raise_hand_button_iso;
},
function(){
const elephant_shrew_iso = (() => {
  // ハネジネズミ　12fps・48コマ（アイソメ立体）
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
  const SKIN = ramp(["#94503c", "#c47858", "#eaa478", "#fcc89c", "#ffe4c4"]);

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

  // ---- ハネジネズミ ----
  // 長い鼻を回し、細い後脚で跳ねるように走る小さな獣
  OY = 58.7;
  OX = 41.8;
  K = 0.907;
  const FU = ramp(["#4a3434", "#6c5048", "#927060", "#b8947c", "#d8b898"]);
  const BELLY = ramp(["#927060", "#b8947c", "#d8b898", "#eac68a", "#fbe6b8"]);
  function base() {}
  function scene(f, a) {
    const c = a * 4, hop = Math.max(0, Math.sin(c)) * 4, swing = Math.sin(c + 0.8);
    const F = frame(0, 0, 0.18);
    const orb = (r, fw, z, rx, ry, rz, m, p) => { const q = F(r, fw, z); ell(q[0], q[1], q[2], rx, ry, rz, m, p); };
    const limb = (pts, r0, r1, m) => path(pts.map(p => F(p[0], p[1], p[2])), r0, r1, m);
    // 尾
    path(bez(F(0, -12, 17 + hop), F(0, -25, 14 + hop), F(1, -26, 28 + hop + swing * 4), F(2 + swing * 2, -18, 39 + hop + swing * 3), 14), 1.7, 0.8, SKIN);
    function hind(side, ph) {
      const m = side < 0 ? FU : ramp(["#4a3434", "#4a3434", "#6c5048", "#927060", "#b8947c"]);
      const s = Math.sin(c + ph);
      const hip = [side * 6, -7, 15 + hop], knee = [side * 8, 2 + s * 2, 9 + hop * 0.8], ankle = [side * 8, -10 - s * 4, 5 + hop * 0.4], toe = [side * 8, -2 - s * 6, 1.4 + hop * 0.3 * (1 + s)];
      union(() => { limb([hip, knee], 4.4, 2, m); limb([knee, ankle], 1.5, 1.2, m); });
      limb([ankle, toe], 1.2, 1.5, SKIN);
    }
    function fore(side, ph) {
      const s = Math.sin(c + ph);
      limb([[side * 5, 7, 13 + hop], [side * 5.6, 7 + s * 3, 7 + hop * 0.6], [side * 5.6, 10 + s * 4, 1.4 + hop * 0.4]], 1.9, 1.2, FU);
    }
    hind(1, 1.2); fore(1, 2.6);
    union(() => {
      const belly = (x, y, z) => (z < 12 + hop ? BELLY : (Math.round(x * 0.9 - z) * 5 + Math.round(y)) % 13 === 0 ? [FU[0], FU[1], FU[1], FU[2], FU[3]] : FU);
      orb(0, -5, 18 + hop, 10, 10, 10, FU, belly);
      orb(0, 3, 17 + hop, 8.4, 8.4, 8.6, FU, belly);
    });
    hind(-1, 0); fore(-1, 3.4);
    const hy = hop + Math.sin(c + 0.5);
    const ear = side => {
      const q = F(side * 6.5, 6, 35 + hy);
      leaf(q, [side * 0.25, 0, 1], [0.8, 0.6, 0.15], 6.6, 4.4, 1.6, FU, (x, y) => (Math.hypot(x / 4.6, y / 2.8) < 1 ? PINK : FU));
    };
    ear(-1);
    orb(0, 10, 26 + hy, 8, 8, 7.6, FU);
    const q = a * 6;
    const tip = F(Math.cos(q) * 3, 26, 24 + hy + Math.sin(q) * 3.4);
    path(bez(F(0, 14, 24 + hy), F(0, 19, 23 + hy), F(0, 23, 21 + hy + Math.sin(q - 1) * 3), tip, 12), 3.8, 1.4, FU);
    ball(tip[0], tip[1], tip[2], 1.9, PINK);
    ear(1);
    // 目・頬・ひげ
    for (const side of [1, -1]) {
      const e = F(side * 5.6, 14.6, 28.5 + hy);
      ball(e[0], e[1], e[2], 2.8, TAN);
      const ee = F(side * 6.2, 15.8, 28.8 + hy);
      ball(ee[0], ee[1], ee[2], 2.1, flat("#251728"));
      dot(F(side * 6.8, 17, 30.4 + hy), W, 4);
      const ch = F(side * 7.2, 14, 23.6 + hy);
      if (side === -1) { ball(ch[0], ch[1], ch[2], 1.5, PINK); }
      line(F(side * 3, 21, 22.6 + hy), F(side * 9, 23, 19 + hy), FU[0], 3);
      line(F(side * 3, 20, 21.6 + hy), F(side * 8, 19, 16 + hy), FU[0], 3);
    }
    for (let i = 0; i < 4; i++) {
      const x = 20 - ((f * 3 + i * 13) % 48);
      const p = F((i % 2 ? 13 : -11), x, 0.6);
      ell(p[0], p[1], p[2], 1.8, 1.8, 0.9, i % 2 ? TAN : BRN);
    }
  }

  prepare();
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return elephant_shrew_iso;
},
function(){
const ribbon_eel_iso = (() => {
  // ハナヒゲウツボ　12fps・48コマ（アイソメ立体）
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

  // ---- ハナヒゲウツボ ----
  // 砂の穴からリボンのように体を揺らす青いウツボ
  OY = 60;
  const EB = ramp(["#141c64", "#1c34a8", "#245ce0", "#3c94f8", "#8cd0ff"]);
  const BUB = ramp(["#24489c", "#50a8f0", "#a4e0ff", "#d4f0ff", "#fffefd"]);
  function base() {
    cyl(0, 0, 0, 4, 18, 17, TAN, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const h = Math.hypot(x + 1, y - 1);
        if (h < 5) return [BRN[0], BRN[0], BRN[0], BRN[0], BRN[0]];
        if (h < 6.4) return [TAN[1], TAN[1], TAN[1], TAN[1], TAN[2]];
      }
      return (Math.round(x * 2) * 7 + Math.round(y * 2) * 11) % 23 === 0 ? [TAN[0], TAN[1], TAN[1], TAN[2], TAN[3]] : TAN;
    });
    for (const [u, w, r] of [[-20, 4, 3.6], [20, 6, 4.2], [-9, 12, 2.2]]) { const c = at(u, w, 5); ell(c[0], c[1], c[2], r, r, r * 0.8, GRY); }
  }
  function scene(f, a) {
    const spine = u => {
      const amp = 11 * Math.sin(Math.min(1, u * 1.3) * Math.PI / 2);
      return at(-1 + Math.sin(u * 7.4 - a * 2) * amp + u * 4, 1 + Math.cos(u * 7.4 - a * 2) * amp * 0.45, 3 + u * 39);
    };
    const pts = [];
    for (let i = 0; i <= 34; i++) pts.push(spine(i / 34));
    // 背びれ
    path(pts.slice(2, 34).map(p => [p[0] - 2.6, p[1] + 0.6, p[2] + 1.4]), 2.1, 2.1, GOLD);
    path(pts, 3.5, 4, EB);
    for (let i = 3; i < 33; i++) dot([pts[i][0] + 3, pts[i][1] + 3, pts[i][2] + 3.4], EB[4], 2);
    const h = pts[34];
    const hu = h[0] - h[1], hw = (h[0] + h[1]) / 2, hz = h[2] + 1;
    const P = (u, w, z) => at(hu + u, hw + w, hz + z);
    const gape = 1.6 + Math.sin(a * 4) * 1.2;
    path([P(1, 1, -3), P(12, 4, -3 - gape)], 2.6, 1.2, GOLD);
    if (gape > 1) path([P(3, 1, -1.6), P(10, 3.4, -1.8 - gape * 0.4)], 1.2, 0.7, RED);
    union(() => {
      const c = P(1, 0, 1);
      ball(c[0], c[1], c[2], 5.4, EB);
      path([P(3, 1, 1), P(14, 5, 0.6)], 3.8, 1.8, GOLD);
    });
    const e = P(1, 6, 4); ball(e[0], e[1], e[2], 2.6, WHT);
    const ee = P(2, 9, 4.2); ball(ee[0], ee[1], ee[2], 1.4, flat("#251728"));
    dot(P(1.4, 12, 5), W, 4);
    const fl = Math.sin(a * 3);
    path([P(13, 5, 1), P(14, 5, 5 + fl)], 0.9, 1.8, GOLD);
    path([P(14, 5, 1), P(19, 6, 2.6)], 0.9, 1.7, GOLD);
    path([P(11, 4, 2), P(9.6, 3, 6.6 - fl)], 0.9, 1.5, GOLD);
    line(P(11, 8, -4 - gape), P(13, 8, -8 - gape - fl), GOLD[2], 6);
    // 海草と泡
    for (const [u, w, k] of [[17, -4, 0], [22, -1, 1.4]]) {
      path([at(u, w, 4), at(u + 2 + Math.sin(a + k), w, 11), at(u - 1 + Math.sin(a + k) * 2, w, 19 - k * 4)], 1.5, 0.8, GRN);
    }
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 16) % 48;
      const u = -22 + i * 3 + Math.sin(a * 3 + i * 2), c = at(u, 4, 12 + t * 0.7);
      ball(c[0], c[1], c[2], 1.7, BUB);
      dot([c[0] + 1, c[1] + 1.4, c[2] + 2], W, 4);
    }
  }

  prepare();
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ribbon_eel_iso;
},
function(){
const bee_eater_iso = (() => {
  // 虹色のハチクイ　12fps・48コマ（アイソメ立体）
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
  const BLUE = ramp(["#1a2660", "#24489c", "#2f74d4", "#50a8f0", "#a4e0ff"]);
  const BRN = ramp(["#3c1e1c", "#62321f", "#8c4c28", "#b87038", "#dc9c58"]);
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

  // ---- 虹色のハチクイ ----
  // 枝の鳥が飛び立って蜂を捕まえ、枝へ戻る
  OY = 60.3;
  OX = 41.3;
  K = 0.872;
  const TQ = ramp(["#1c6878", "#1c8c9c", "#2cbcc0", "#68e0d0", "#b4f4e4"]);
  function branch() {
    path([at(-32, -6, 8), at(-14, -2, 9), at(2, 2, 9), at(27, 8, 11)], 2.8, 2.2, BRN, (x, y, z) => ((Math.round(x - y) * 3 + Math.round(z)) % 9 === 0 ? [BRN[0], BRN[0], BRN[1], BRN[2], BRN[3]] : BRN));
    path([at(6, 3, 9), at(14, 10, 4), at(22, 13, 3)], 1.6, 0.9, BRN);
  }
  function base() {
    branch();
    for (const [u, w, z, du, dz] of [[-30, -6, 7, -1, -1], [27, 8, 12, 1, 1], [21, 13, 3, 1, -1], [-18, -2, 9, -1, -1.6]]) {
      leaf(at(u + du * 3, w, z + dz * 2.4), [du, -du, dz], [0.35, 0.55, 0.75], 4.6, 2.6, 1, GRN, (x, y) => (Math.abs(y) < 0.5 ? [GRN[1], GRN[2], GRN[3], GRN[4], GRN[4]] : GRN));
    }
  }
  function scene(f, a) {
    const ease = t => t * t * (3 - 2 * t);
    const PU = -9, PZ = 22, CU = 5, CZ = 36;
    let u = PU, z = PZ, fly = false;
    if (f >= 16 && f < 24) { const t = ease((f - 15) / 9); u = PU + (CU - PU) * t; z = PZ + (CZ - PZ) * t; fly = true; }
    else if (f >= 24 && f < 27) { u = CU; z = CZ; fly = true; }
    else if (f >= 27 && f < 36) { const t = ease((f - 26) / 10); u = CU + (PU - CU) * t; z = CZ + (PZ - CZ) * t; fly = true; }
    const flap = fly ? Math.sin(f * Math.PI * 0.5) : 0;
    const hb = !fly && f < 16 ? Math.sin(a * 6) * 0.8 : 0;
    const caught = f >= 24 && f < 46;
    // 鳥の局所座標：r=手前側、fw=くちばし方向（右やや手前）
    const o = at(u, 1, 0), F = frame(o[0], o[1], -0.42);
    const P = (r, fw, h) => F(r, fw, z + h);
    const orb = (r, fw, h, rx, ry, rz, m, p) => { const q = P(r, fw, h); ell(q[0], q[1], q[2], rx, ry, rz, m, p); };
    const wing = side => {
      const lift = fly ? flap * 0.9 + 0.2 : 0;
      if (fly) {
        const root = P(side * 4, 0, 3), mid = P(side * 11, -3, 3 + lift * 8), tip = P(side * 15, -9, 2 + lift * 13);
        union(() => {
          path([root, mid], 3.6, 2.8, GRN);
          path([mid, tip], 2.8, 0.8, ORG);
        });
      } else {
        const c = P(side * 6, -3, 0);
        const q = P(side * 6, 3, 3), q0 = P(side * 6, -9, -5);
        leaf(c, [q[0] - q0[0], q[1] - q0[1], q[2] - q0[2]], [F(side, 0, 0)[0] - F(0, 0, 0)[0], F(side, 0, 0)[1] - F(0, 0, 0)[1], 0.35], 9, 4, 1.6, GRN,
          (x, y) => (x < -5 || y < -2.4 ? ORG : Math.abs(y - 0.6) < 0.5 ? [GRN[0], GRN[1], GRN[1], GRN[2], GRN[3]] : GRN));
      }
    };
    wing(-1);
    // 尾
    union(() => { path([P(0, -6, -4), P(0, -11, -10)], 3.2, 2, GRN); });
    path([P(0, -11, -10), P(0, -16, -18)], 1.6, 0.7, BLUE);
    if (!fly) for (const side of [-2.6, 2.6]) line(P(side, 1, -7), P(side, 1.6, -11), GRY[0], 8);
    union(() => {
      orb(0, -1, 0, 6, 6, 8, GRN);
      orb(0, 2.4, -1.5, 4.8, 4.8, 6.4, TQ);
    });
    const shake = f >= 24 && f < 27 ? (f % 2) : 0;
    const hz = 11 + hb + shake;
    orb(0, 3, hz, 6, 6, 5.6, GRN, (x, y, zz) => {
      const h = zz - z - hz;
      if (h > 3.7) return ORG;
      if (h > 2.2) return LIME;
      if (h > -0.2) return flat("#251728");
      if (h > -1.6) return BLUE;
      return GOLD;
    });
    const eye = P(4.6, 6, hz + 1);
    dot([eye[0] + 2, eye[1] + 2, eye[2] + 2], RED[3], 3);
    dot([eye[0] + 2.5, eye[1] + 2, eye[2] + 2], RED[2], 3);
    dot([eye[0] + 2, eye[1] + 2, eye[2] + 3], W, 3);
    path(bez(P(0, 8, hz), P(0, 12, hz + 1), P(0, 16, hz), P(0, 18, hz - 4), 8), 1.7, 0.6, DRK);
    wing(1);
    function bee(bu, bz) {
      const w = f % 2, B = (du, dw, dz) => at(bu + du, 6 + dw, bz + dz);
      for (const s of [-1, 1]) {
        leaf(B(s * 2.4 - 1, -1, 4.6 - w), [s * 0.5, -s * 0.5, 0.8], [0.5, 0.5, 0.6], 3.6, 2, 0.8, WHT);
      }
      union(() => {
        const c = B(1.4, 0, 0);
        ell(c[0], c[1], c[2], 3.4, 3.4, 3, GOLD, (x, y) => (Math.floor(((x - y) - (c[0] - c[1])) / 1.8 + 40) % 2 ? DRK : GOLD));
      });
      const h = B(-3, 1, 0); ball(h[0], h[1], h[2], 2, DRK);
      dot(B(-3.6, 8, 0.8), W, 4);
    }
    if (caught) {
      const b = P(0, 18, hz - 3);
      bee(Math.min(29, b[0] - b[1] + 2), 6 - (b[0] + b[1]) / 2 + b[2]);
    } else if (f < 24) {
      const t = f / 24;
      bee(26 + Math.sin(a * 6) * 2 * (1 - t), 44 + Math.sin(a * 4) * 3 * (1 - t));
    } else bee(24, 47);
    if (f >= 24 && f < 28) spark(at(27, 6, 45), 28 - f, GOLD[2], GOLD[4]);
  }

  prepare();
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bee_eater_iso;
},
function(){
const larb_salad_iso = (() => {
  // ひき肉のハーブ和えラープ　12fps・48コマ（アイソメ立体）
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
  const BLUE = ramp(["#1a2660", "#24489c", "#2f74d4", "#50a8f0", "#a4e0ff"]);
  const TAN = ramp(["#7a5236", "#a87848", "#cda066", "#eac68a", "#fbe6b8"]);
  const WHT = ramp(["#8c8cb0", "#b8bcd4", "#dce0ee", "#f4f4fa", "#fffefd"]);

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

  // ---- ひき肉のハーブ和えラープ ----
  // キャベツの葉に盛ったひき肉の和え物。手前の葉ですくい上げる
  OY = 52;
  const CAB = ramp(["#4c7c30", "#76a83c", "#a4d054", "#cce87c", "#f0fab4"]);
  const MEAT = ramp(["#4c2418", "#763820", "#a0582c", "#c47c40", "#e4a860"]);
  const ONION = ramp(["#673a86", "#c04a78", "#ea7098", "#ffd4e0", "#fffefd"]);
  const hash = (x, y, z) => { const v = Math.sin(Math.floor(x / 1.8) * 12.9 + Math.floor(y / 1.8) * 78.2 + Math.floor(z / 1.8) * 37.7) * 43758; return v - Math.floor(v); };
  const crumbs = (x, y, z) => {
    const h = hash(x, y, z);
    if (h > 0.93) return TAN;
    if (h > 0.9) return RED;
    return h < 0.3 ? [MEAT[0], MEAT[0], MEAT[1], MEAT[2], MEAT[3]] : h > 0.65 ? [MEAT[1], MEAT[2], MEAT[3], MEAT[4], MEAT[4]] : MEAT;
  };
  // 縁が波打つキャベツの葉。q=外向きの角度
  function cabbage(q, r, z, ru, rv, tilt) {
    const d = [Math.cos(q), Math.sin(q), 0];
    const u = [d[0] * Math.cos(tilt), d[1] * Math.cos(tilt), Math.sin(tilt)];
    const n = [-d[0] * Math.sin(tilt), -d[1] * Math.sin(tilt), Math.cos(tilt)];
    leaf([d[0] * r, d[1] * r, z], u, n, ru, rv, 1.6, CAB, (x, y) => {
      const e = Math.hypot(x / ru, y / rv);
      if (e > 0.86 + Math.sin(Math.atan2(y / rv, x / ru) * 11) * 0.09) return null;
      return Math.abs(y - Math.sin(x * 0.7) * 0.7) < 0.55 || Math.abs(Math.abs(y) - x * 0.55 - 2) < 0.45 ? [CAB[2], CAB[3], CAB[4], CAB[4], CAB[4]] : CAB;
    });
  }
  function herb(p, q) { leaf(p, [Math.cos(q), Math.sin(q), 0.15], [0.15, 0.15, 1], 4.4, 2.6, 1.1, GRN, (x, y) => (Math.abs(y) < 0.5 ? [GRN[1], GRN[2], GRN[3], GRN[4], GRN[4]] : GRN)); }
  function onion(p, r, q0) {
    const list = [];
    for (let i = 0; i <= 8; i++) { const q = q0 + i * 0.34; list.push([p[0] + Math.cos(q) * r, p[1] + Math.sin(q) * r, p[2] + Math.sin(i * 0.4)]); }
    path(list, 1.3, 0.9, ONION);
  }
  function base() {
    cyl(0, 0, 0, 3, 19, 24, WHT);
    cyl(0, 0, 3, 3.6, 21, 21, WHT, (x, y) => (Math.abs(Math.hypot(x, y) - 19.4) < 0.7 ? BLUE : WHT));
    for (const [q, t] of [[3.15, 0.75], [3.93, 0.9], [4.7, 0.75], [2.35, 0.55], [5.5, 0.55]]) cabbage(q, 13.5, 10, 11, 9.5, t);
    cabbage(0.5, 12, 5, 9, 8, 0.2);
    cabbage(1.55, 12.5, 5, 9, 8, 0.2);
    union(() => {
      ell(-1, -1, 7, 12.5, 12.5, 7.6, MEAT, crumbs);
      for (const [x, y, z, r] of [[-7, 3, 9, 4.6], [5, -4, 9, 4.8], [-3, -7, 9, 4.6], [3, 5, 8, 4.4], [-1, -1, 12.6, 4.6]]) ball(x, y, z, r, MEAT, crumbs);
    });
    onion([-6, 4, 14], 4.6, 2.6);
    onion([4, -2, 15], 5, 0.2);
    onion([-4, -5, 15.5], 4.2, 3.6);
    herb([-1, -1, 18], -0.5);
    herb([3, -6, 16], 0.9);
    herb([-9, 0, 14.5], 1.8);
    herb([7, 2, 13.5], -1.2);
    herb([0, 8, 13], 0.3);
    path([[3, -1, 17.4], [6, -3, 17], [8, -6, 16]], 1.5, 0.8, RED);
  }
  function scene(f, a) {
    const lift = f < 10 ? 0 : f < 20 ? (f - 10) / 10 : f < 32 ? 1 : f < 42 ? (42 - f) / 10 : 0;
    const U = 17 - lift * 1, Z = 9 + lift * 23, L = at(U, 9, Z);
    leaf(L, [1, -1, 0.3], [0.1, 0.25, 0.96], 10, 8.4, 3, CAB, (x, y) => {
      const e = Math.hypot(x / 10, y / 8.4);
      if (e > 0.9 + Math.sin(Math.atan2(y, x) * 11) * 0.08) return null;
      return Math.abs(y - Math.sin(x * 0.7) * 0.7) < 0.55 || Math.abs(Math.abs(y) - x * 0.55 - 2) < 0.45 ? [CAB[2], CAB[3], CAB[4], CAB[4], CAB[4]] : CAB;
    });
    if (lift > 0.1) {
      union(() => { ell(L[0], L[1], L[2] + 3, 6, 6, 4, MEAT, crumbs); });
      herb([L[0] - 1, L[1] + 1, L[2] + 7.6], -0.3);
      if (lift >= 1) {
        const t = f % 8, p = at(U - 4, 14, Z - 5 - t * 1.6);
        ell(p[0], p[1], p[2], 1.3, 1.3, 1.9, GOLD);
      }
    }
    const gl = [at(-9, 0, 15), at(3, -3, 19), at(9, 2, 14), at(-3, 8, 12), at(-18, 9, 8), at(U + 2, 12, Z + 6)];
    for (let i = 0; i < gl.length; i++) {
      const t = (f + i * 8) % 24;
      if (t < 8) spark(gl[i], t < 2 || t > 5 ? 1 : 2, GOLD[3], W);
    }
  }

  prepare();
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return larb_salad_iso;
},
function(){
const pupusa_iso = (() => {
  // 具入り厚焼きププサ　12fps・48コマ（アイソメ立体）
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
  const GRN = ramp(["#173f2c", "#246a3a", "#3a9a46", "#66c455", "#b0e678"]);
  const WHT = ramp(["#8c8cb0", "#b8bcd4", "#dce0ee", "#f4f4fa", "#fffefd"]);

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

  // ---- 具入り厚焼きププサ ----
  // 厚焼きの生地を半分に割ると白いチーズが伸びる
  OY = 52;
  const DOUGH = ramp(["#8c5420", "#c4863c", "#e8b45c", "#f8d484", "#fff0b4"]);
  const CLAY = ramp(["#6c3020", "#984830", "#c46c44", "#d8845c", "#e49468"]);
  const CUR = ramp(["#8c9c68", "#b8cc90", "#dce8b4", "#f4fadc", "#fffefd"]);
  function base() {
    cyl(0, 0, 0, 4, 20, 24, CLAY);
    cyl(0, 0, 4, 4.6, 21, 21, CLAY, (x, y) => (Math.abs(Math.hypot(x, y) - 19.6) < 0.8 ? [CLAY[0], CLAY[0], CLAY[1], CLAY[1], CLAY[2]] : CLAY));
    // 酢漬けキャベツ
    const C = at(-15, 8, 0), tone = [CUR, ramp(["#4c5c38", "#8c9c68", "#b8cc90", "#dce8b4", "#f4fadc"]), WHT];
    union(() => {
      ell(C[0], C[1], 5, 7, 7, 4, CUR);
      for (let i = 0; i < 30; i++) {
        const q = i * 2.4, r = Math.sqrt((i + 0.5) / 30) * 7;
        const x = C[0] + Math.cos(q) * r, y = C[1] + Math.sin(q) * r, z = 5 + 4.4 * (1 - r / 8);
        const t = i * 1.7;
        path([[x - Math.cos(t) * 2.4, y - Math.sin(t) * 2.4, z], [x, y, z + 1], [x + Math.cos(t) * 2.4, y + Math.sin(t) * 2.4, z]], 0.8, 0.7, i % 7 === 0 ? ORG : i % 11 === 0 ? RED : tone[i % 3]);
      }
    });
    const P = at(13, 12, 6.4), Q = at(23, 8, 8), R = at(27, 3, 7);
    path([P, Q, R], 2.4, 1, RED);
    path([P, at(9, 13, 7)], 1, 0.8, GRN);
  }
  function scene(f, a) {
    const s = Math.max(0, Math.min(1, 0.55 - 0.75 * Math.cos(a + 1.4)));
    const sep = s * 11, C = [-2, -5];
    const R = 13.5, z0 = 5, z1 = 14;
    // 割れ目は画面の縦方向。m=-1 が左半分
    function half(m) {
      const ox = C[0] + m * sep / 2, oy = C[1];
      const pts = [];
      for (let i = 0; i <= 12; i++) {
        const q = (m > 0 ? -Math.PI / 2 : Math.PI / 2) + Math.PI * i / 12;
        pts.push([ox + Math.cos(q) * R, oy + Math.sin(q) * R]);
      }
      const skin = (x, y, z, nx, ny, nz) => {
        const cutFace = -m * nx > 0.99;
        if (cutFace) {
          if (s <= 0.05) return DOUGH;
          const edge = z0 + 3.2 + Math.sin(y * 1.3) * 0.7;
          return z > edge && z < z1 - 3 + Math.sin(y * 0.9) * 0.6 ? [WHT[3], W, W, W, W] : [DOUGH[2], DOUGH[3], DOUGH[3], DOUGH[4], DOUGH[4]];
        }
        if (nz > 0.5) {
          const X = x - ox, Y = y - oy, u = X - Y, w = (X + Y) / 2;
          for (const [du, dw, r] of [[-15, -2, 3], [-6, 5, 2.4], [-5, -6, 2], [8, -5, 2.8], [14, 3, 3], [4, 4, 1.8]]) {
            const d = Math.hypot((u - du) / 1.5, w - dw);
            if (d < r * 0.55) return [DOUGH[0], DOUGH[0], DOUGH[0], DOUGH[0], DOUGH[1]];
            if (d < r) return [DOUGH[0], DOUGH[1], DOUGH[1], DOUGH[1], DOUGH[2]];
          }
          return DOUGH;
        }
        return [DOUGH[0], DOUGH[1], DOUGH[2], DOUGH[2], DOUGH[3]];
      };
      union(() => {
        prism(2, z0, z1 - 1.6, pts, DOUGH, skin);
        prism(2, z1 - 1.6, z1, pts.map(p => [ox + (p[0] - ox) * 0.9, oy + (p[1] - oy) * 0.9]), DOUGH, skin);
      });
    }
    half(-1);
    if (sep > 0.6) {
      for (const [k, z, sag] of [[-7, 12, 3], [0, 10.6, 3.6], [7, 9.4, 2.6]]) {
        const A = [C[0] - sep / 2 - 0.6, C[1] + k, z], B = [C[0] + sep / 2 + 0.6, C[1] + k, z];
        const w = Math.max(0.6, 1.5 * (1 - s * 0.5));
        path(bez(A, [A[0] + sep / 3, A[1], z - sag * s], [B[0] - sep / 3, B[1], z - sag * s], B, 10), w, w, WHT);
      }
    }
    half(1);
    if (sep <= 0.6) {
      const crack = [-12, -7, -2, 3, 8, 12].map((k, i) => [C[0] + (i % 2 ? 1 : -1), C[1] + k, z1 + 0.6]);
      for (let i = 0; i < 5; i++) line(crack[i], crack[i + 1], DOUGH[0], 4);
    }
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 16) % 48;
      if (s < 0.2) continue;
      const u = -13 + i * 11 + Math.sin(t * 0.3 + i) * 2;
      for (let k = 0; k < 5; k++) dot(at(u + Math.sin(k * 1.4 + a * 2), -6, 23 + t * 0.24 + k), WHT[1], 60);
    }
  }

  prepare();
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return pupusa_iso;
}
]);
