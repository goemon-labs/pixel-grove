window.pixelBatch("5471-iso",[
function(){
const hakutaku_iso = (() => {
  // 万物を知る聖獣白沢　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) { // 点と線分の距離（模様の線を描くのに使う）
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
  const YAW = Rz(-Math.PI / 4); // 部品の「正面」を画面手前（右下方向）へ向ける

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, tNow = 0, K = 1; // K=画面への拡大率
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    const cc = [(a + d) / 2, (b + e) / 2, (c + f) / 2];
    return [cc, Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  const S = {
    // 位置合わせ：world = M * local + t（pivotを中心に回すときは pivot と平行移動 T を渡す）
    xf(M, pivot, T, rest) { // rest：回す前の置き方（YAWなど）。pivotはその置き方での部品座標
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curM = M;
      curT = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], R[3] * p[0] + R[4] * p[1] + R[5] * p[2] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], R[6] * p[0] + R[7] * p[1] + R[8] * p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    pl(planes, pts, mat, pat) { // 凸多面体（面の集合）
      const [c, r] = bounds(pts);
      add(0, { pl: planes.flat(), c, r, mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(x, y, r, c1, c2) { sparks.push([Math.round(x), Math.round(y), r, c1 || WHITE, c2 || c1 || WHITE]); },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める（きらめきの位置合わせ用）
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（縄・ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    }
  };

  let wires = [], decals = [];
  // 画面座標への変換（奥行き値つき）
  S.proj2 = p => [OX + K * (p[0] - p[1]) - 0.5, OY + K * ((p[0] + p[1]) * 0.5 - p[2]) - 0.5, p[0] + p[1] + p[2]];
  // 画面の位置(sx,sy)に映る立体座標（d は手前寄り具合 x+y）
  S.at = (sx, sy, d) => [((d || 0) + (sx - OX) / K) / 2, ((d || 0) - (sx - OX) / K) / 2, (d || 0) / 2 - (sy - OY) / K];
  S.wire = (a, b, c, edge) => wires.push([a, b, c[2] === undefined ? c : c[2], edge]);
  S.path = (pts, c, edge) => { for (let i = 0; i < pts.length - 1; i++) S.wire(pts[i], pts[i + 1], c, edge); };
  S.px = (x, y, c) => decals.push([Math.round(x), Math.round(y), typeof c === "number" ? c : c[2]]);
  // 小さな平面アイコン（音符・汗・矢印など）。縁取りつき
  S.icon = (x, y, rows, map, noEdge) => {
    x = Math.round(x); y = Math.round(y);
    const on = (i, j) => rows[j] && rows[j][i] && rows[j][i] !== ".";
    if (!noEdge) {
      for (let j = -1; j <= rows.length; j++) for (let i = -1; i <= rows[0].length; i++) {
        if (!on(i, j) && (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1))) decals.push([x + i, y + j, OUT]);
      }
    }
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== ".") decals.push([x + i, y + j, map[r[i]][2]]); });
  };
  S.ball = (x, y, z, r, mat, pat) => S.ell(x, y, z, r, r, r, mat, pat);
  // 横向きの凸多角柱（xpr: yz平面の形をx方向へ / ypr: xz平面の形をy方向へ）
  function ccw(p) {
    let a = 0;
    for (let i = 0; i < p.length; i++) { const u = p[i], v = p[(i + 1) % p.length]; a += u[0] * v[1] - v[0] * u[1]; }
    return a < 0 ? p.slice().reverse() : p;
  }
  S.zpr = (z0, z1, pts, mat, pat) => S.vpr(z0, z1, ccw(pts), mat, pat);
  S.ypr = (y0, y1, pts, mat, pat) => S.fpr(y0, y1, ccw(pts), mat, pat);
  S.xpr = (x0, x1, pts, mat, pat) => {
    const pl = polyPlanes(ccw(pts), 0).map(q => [0, q[0], q[1], q[3]]).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
    const all = pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]]));
    S.pl(pl, all, mat, pat);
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

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; tNow = t; wires = []; decals = [];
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
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 細い線（針金・糸・ひげ）。奥行き判定つき
    for (const w of wires) {
      const [a, b, c, edge] = w;
      const p = S.proj2(a), q = S.proj2(b), n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let k = 0; k <= n; k++) {
        const u = k / n, x = Math.round(p[0] + (q[0] - p[0]) * u), y = Math.round(p[1] + (q[1] - p[1]) * u), d = p[2] + (q[2] - p[2]) * u;
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (col[i] && dep[i] > d + 0.8) continue;
        col[i] = c; lin[i] = edge ? OUT : c; dep[i] = d; oid[i] = edge ? 900 : (oid[i] || 901);
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + 7) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + 7) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + 7) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + 7)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of decals) {
      const x = q[0], y = q[1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[2];
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const TAU = Math.PI * 2;
  // 厚みのある三角板（翼・葉・布・矢じり用）
  S.tri = (a, b, c, th, mat, pat) => {
    const sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    const cr = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
    const dt = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
    const nz = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    const n = nz(cr(sub(b, a), sub(c, a)));
    const pl = [n[0], n[1], n[2], dt(n, a) + th / 2, -n[0], -n[1], -n[2], -dt(n, a) + th / 2];
    for (const [p, q, r] of [[a, b, c], [b, c, a], [c, a, b]]) {
      let m = nz(cr(sub(q, p), n));
      if (dt(m, sub(r, p)) > 0) m = [-m[0], -m[1], -m[2]];
      pl.push(m[0], m[1], m[2], dt(m, p));
    }
    S.pl([pl], [a, b, c], mat, pat);
  };
  S.quad = (a, b, c, d, th, mat, pat) => { S.tri(a, b, c, th, mat, pat); S.tri(a, c, d, th, mat, pat); };
  // 四角すい台（下の半幅 bx,by → 上の半幅 tx,ty）：屋根・石垣用
  S.frustum = (cx, cy, z0, z1, bx, by, tx, ty, mat, pat) => {
    const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
    for (const [ax, ay, b, t] of [[1, 0, bx, tx], [-1, 0, bx, tx], [0, 1, by, ty], [0, -1, by, ty]]) {
      const l = Math.hypot(h, b - t), nx = ax * h / l, ny = ay * h / l, nzz = (b - t) / l;
      pl.push(nx, ny, nzz, nx * (cx + ax * b) + ny * (cy + ay * b) + nzz * z0);
    }
    const pts = [];
    for (const i of [-1, 1]) for (const j of [-1, 1]) pts.push([cx + i * bx, cy + j * by, z0], [cx + i * tx, cy + j * ty, z1]);
    S.pl([pl], pts, mat, pat);
  };
  // 正多角形の点列（円盤・車輪用）
  const ngon = (cu, cv, r, n) => Array.from({ length: n || 20 }, (_, i) => [cu + r * Math.cos(i * TAU / (n || 20)), cv + r * Math.sin(i * TAU / (n || 20))]);
  const bez = (a, b, c, n) => Array.from({ length: (n || 10) + 1 }, (_, i) => {
    const u = i / (n || 10), v = 1 - u;
    return [0, 1, 2].map(k => v * v * a[k] + 2 * v * u * b[k] + u * u * c[k]);
  });

const OX = 38, OY = 56;
K = 0.761;
const fur = ramp("#dfe4f2", 0.45), furH = ramp("#ffffff", 0.3), furD = ramp("#b8c0d8", 0.45), mane = ramp("#6cbcf0", 0.5), maneH = ramp("#c4ecff", 0.35), maneD = ramp("#3b7fd4", 0.5);
const gold = ramp("#ffc432", 0.5), red = ramp("#d02432", 0.45), cloud = ramp("#a8f0e0", 0.35), cloudD = ramp("#5cc8b8", 0.4);
const eyeW = flat("#ffffff"), pupil = flat("#251728"), iris = flat("#2b4c9c"), lid = flat("#3a3850"), pink = flat("#ff9ab8"), nose = flat("#e873b0"), mouth = flat("#8b92a8"), lash = flat("#d02432"), shine = flat("#ffe466"), yel = flat("#ffc432");

function build(t, S) {
  const ph = t * TAU / N, br = Math.sin(ph * 2) * 0.8;
  // しっぽ
  const tx = Math.sin(ph) * 3;
  S.chain(bez([0, -18, 17], [2, -30, 18], [tx, -24, 30], 12), 2.4, 1.6, fur, null, 1);
  S.ell(tx, -24, 34, 4.2, 4.2, 6, mane);
  S.ball(tx - 0.5, -23, 39, 2.4, maneH);
  // 脚と胴
  for (const [x, y] of [[-6, -13], [-6, 3], [6, -13], [6, 4]]) {
    S.cyl(x, y, 1, 13, 3, 3.8, x > 0 ? fur : furD);
    S.ell(x, y + 1.2, 2, 3.8, 4.4, 2.4, furH);
  }
  S.ell(0, -7, 17 + br * 0.4, 9.6, 14.4, 9.4, fur);
  // 胴の目が順に開く
  const lit = Math.floor(t / 8);
  const eyes = [[0, -3, 16], [0, -10, 20], [0, -16, 16]];
  eyes.forEach(([x, y, z], n) => {
    const open = t < 36 ? lit >= n + 1 : t < 44 ? n > 3 - (t - 36) / 2 - 1 : false;
    const e = (y + 7) / 14.4, f = (z - 17) / 9.4;
    const sx = 9.6 * Math.sqrt(Math.max(0, 1 - e * e - f * f));
    const p = S.proj(sx + 0.6, y, z + br * 0.4);
    const rows = open
      ? [".rrrr.", "rwkkwr", "rwkkwr", ".rrrr."]
      : ["......", "k....k", "kkkkkk", ".k..k."];
    S.icon(p[0] - 3, p[1] - 2, rows, { r: lash, w: eyeW, k: open ? pupil : lid }, true);
  });
  // たてがみ
  const hy = 10, hz = 31 + br;
  for (let n = 0; n < 12; n++) {
    const a = n * TAU / 12 + 0.26;
    S.ball(Math.cos(a) * 11.6, hy - 5, hz + Math.sin(a) * 11.6, 5, n % 3 === 0 ? maneH : n % 3 === 1 ? mane : maneD);
  }
  // 角
  for (const s of [-1, 1]) {
    S.chain(bez([s * 5, hy - 2, hz + 7], [s * 13, hy - 4, hz + 13], [s * 9, hy - 3, hz + 23], 10), 2.3, 0.7, gold, null, 0.9);
    S.tri([s * 6, hy, hz + 4], [s * 14, hy - 1, hz + 9], [s * 10, hy, hz - 2], 2.4, fur);
    S.ball(s * 10.4, hy + 0.6, hz + 4, 1.6, ramp("#ff9ab8", 0.3));
  }
  S.ell(0, hy, hz, 11, 10, 10.4, furH);
  S.ell(0, hy + 8, hz - 3.6, 6.4, 4, 4, furH);
  // 顔
  const blink = t > 30 && t < 34;
  for (const s of [-1, 1]) {
    const p = S.proj(s * 5.2, hy + 9, hz);
    S.icon(p[0] - 1, p[1] - 2, blink ? ["....", "....", "kkkk", "....", "...."] : [".kk.", "wwkk", "wkkk", "kiik", ".kk."], { k: pupil, w: eyeW, i: iris }, true);
    const c = S.proj(s * 8.4, hy + 7, hz - 4);
    S.px(c[0], c[1], pink); S.px(c[0] + 1, c[1], pink);
  }
  const n = S.proj(0, hy + 12.4, hz - 2.4);
  S.icon(n[0] - 1, n[1] - 1, ["aaa", ".a."], { a: nose }, true);
  S.px(n[0] - 2, n[1] + 2, mouth); S.px(n[0] - 1, n[1] + 3, mouth); S.px(n[0], n[1] + 2, mouth); S.px(n[0] + 1, n[1] + 3, mouth); S.px(n[0] + 2, n[1] + 3, mouth);
  // 額の目
  const b = S.proj(0, hy + 8, hz + 7.6);
  S.icon(b[0] - 2, b[1] - 3, [".rrr.", "ryyyr", "ryk yr".replace(" ", ""), "ryyyr", ".rrr."].map(r => r.slice(0, 5)), { r: lash, y: lit >= 1 && t < 40 ? shine : yel, k: pupil });
  if (t % 16 < 6) S.spark(b[0], b[1] - 8, 2, shine[2], eyeW[2]);
  S.chain([[-4, hy + 8, hz - 8], [0, hy + 7, hz - 13], [4, hy + 8, hz - 8]], 2.2, 2.2, maneH, null, 1);
  // 流れる瑞雲
  const d = Math.sin(ph) * 3;
  function puff(x, y, s) {
    for (const [dx, r] of [[-5, 3.4], [0, 4.6], [5, 3.2]]) S.ell(x + dx * s, y - dx * s, -1 + (r > 4 ? 1 : 0), r * s, r * s, r * 0.75 * s, cloud);
    S.chain([[x + 7 * s, y - 7 * s, -2], [x + 11 * s, y - 11 * s, -2]], 1.6 * s, 0.6, cloudD, null, 0.9);
  }
  puff(-9 + d, 13 - d, 0.9);
  puff(11 - d, 9 + d, 0.9);
  puff(9 + d, -13 - d, 0.8);
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return hakutaku_iso;
},
function(){
const selkie_iso = (() => {
  // 海豹の皮を脱ぐセルキー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) { // 点と線分の距離（模様の線を描くのに使う）
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
  const YAW = Rz(-Math.PI / 4); // 部品の「正面」を画面手前（右下方向）へ向ける

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, tNow = 0, K = 1; // K=画面への拡大率
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    const cc = [(a + d) / 2, (b + e) / 2, (c + f) / 2];
    return [cc, Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  const S = {
    // 位置合わせ：world = M * local + t（pivotを中心に回すときは pivot と平行移動 T を渡す）
    xf(M, pivot, T, rest) { // rest：回す前の置き方（YAWなど）。pivotはその置き方での部品座標
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curM = M;
      curT = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], R[3] * p[0] + R[4] * p[1] + R[5] * p[2] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], R[6] * p[0] + R[7] * p[1] + R[8] * p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    pl(planes, pts, mat, pat) { // 凸多面体（面の集合）
      const [c, r] = bounds(pts);
      add(0, { pl: planes.flat(), c, r, mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(x, y, r, c1, c2) { sparks.push([Math.round(x), Math.round(y), r, c1 || WHITE, c2 || c1 || WHITE]); },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める（きらめきの位置合わせ用）
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（縄・ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    }
  };

  let wires = [], decals = [];
  // 画面座標への変換（奥行き値つき）
  S.proj2 = p => [OX + K * (p[0] - p[1]) - 0.5, OY + K * ((p[0] + p[1]) * 0.5 - p[2]) - 0.5, p[0] + p[1] + p[2]];
  // 画面の位置(sx,sy)に映る立体座標（d は手前寄り具合 x+y）
  S.at = (sx, sy, d) => [((d || 0) + (sx - OX) / K) / 2, ((d || 0) - (sx - OX) / K) / 2, (d || 0) / 2 - (sy - OY) / K];
  S.wire = (a, b, c, edge) => wires.push([a, b, c[2] === undefined ? c : c[2], edge]);
  S.path = (pts, c, edge) => { for (let i = 0; i < pts.length - 1; i++) S.wire(pts[i], pts[i + 1], c, edge); };
  S.px = (x, y, c) => decals.push([Math.round(x), Math.round(y), typeof c === "number" ? c : c[2]]);
  // 小さな平面アイコン（音符・汗・矢印など）。縁取りつき
  S.icon = (x, y, rows, map, noEdge) => {
    x = Math.round(x); y = Math.round(y);
    const on = (i, j) => rows[j] && rows[j][i] && rows[j][i] !== ".";
    if (!noEdge) {
      for (let j = -1; j <= rows.length; j++) for (let i = -1; i <= rows[0].length; i++) {
        if (!on(i, j) && (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1))) decals.push([x + i, y + j, OUT]);
      }
    }
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== ".") decals.push([x + i, y + j, map[r[i]][2]]); });
  };
  S.ball = (x, y, z, r, mat, pat) => S.ell(x, y, z, r, r, r, mat, pat);
  // 横向きの凸多角柱（xpr: yz平面の形をx方向へ / ypr: xz平面の形をy方向へ）
  function ccw(p) {
    let a = 0;
    for (let i = 0; i < p.length; i++) { const u = p[i], v = p[(i + 1) % p.length]; a += u[0] * v[1] - v[0] * u[1]; }
    return a < 0 ? p.slice().reverse() : p;
  }
  S.zpr = (z0, z1, pts, mat, pat) => S.vpr(z0, z1, ccw(pts), mat, pat);
  S.ypr = (y0, y1, pts, mat, pat) => S.fpr(y0, y1, ccw(pts), mat, pat);
  S.xpr = (x0, x1, pts, mat, pat) => {
    const pl = polyPlanes(ccw(pts), 0).map(q => [0, q[0], q[1], q[3]]).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
    const all = pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]]));
    S.pl(pl, all, mat, pat);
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

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; tNow = t; wires = []; decals = [];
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
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 細い線（針金・糸・ひげ）。奥行き判定つき
    for (const w of wires) {
      const [a, b, c, edge] = w;
      const p = S.proj2(a), q = S.proj2(b), n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let k = 0; k <= n; k++) {
        const u = k / n, x = Math.round(p[0] + (q[0] - p[0]) * u), y = Math.round(p[1] + (q[1] - p[1]) * u), d = p[2] + (q[2] - p[2]) * u;
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (col[i] && dep[i] > d + 0.8) continue;
        col[i] = c; lin[i] = edge ? OUT : c; dep[i] = d; oid[i] = edge ? 900 : (oid[i] || 901);
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + 7) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + 7) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + 7) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + 7)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of decals) {
      const x = q[0], y = q[1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[2];
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const TAU = Math.PI * 2;
  // 厚みのある三角板（翼・葉・布・矢じり用）
  S.tri = (a, b, c, th, mat, pat) => {
    const sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    const cr = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
    const dt = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
    const nz = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    const n = nz(cr(sub(b, a), sub(c, a)));
    const pl = [n[0], n[1], n[2], dt(n, a) + th / 2, -n[0], -n[1], -n[2], -dt(n, a) + th / 2];
    for (const [p, q, r] of [[a, b, c], [b, c, a], [c, a, b]]) {
      let m = nz(cr(sub(q, p), n));
      if (dt(m, sub(r, p)) > 0) m = [-m[0], -m[1], -m[2]];
      pl.push(m[0], m[1], m[2], dt(m, p));
    }
    S.pl([pl], [a, b, c], mat, pat);
  };
  S.quad = (a, b, c, d, th, mat, pat) => { S.tri(a, b, c, th, mat, pat); S.tri(a, c, d, th, mat, pat); };
  // 四角すい台（下の半幅 bx,by → 上の半幅 tx,ty）：屋根・石垣用
  S.frustum = (cx, cy, z0, z1, bx, by, tx, ty, mat, pat) => {
    const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
    for (const [ax, ay, b, t] of [[1, 0, bx, tx], [-1, 0, bx, tx], [0, 1, by, ty], [0, -1, by, ty]]) {
      const l = Math.hypot(h, b - t), nx = ax * h / l, ny = ay * h / l, nzz = (b - t) / l;
      pl.push(nx, ny, nzz, nx * (cx + ax * b) + ny * (cy + ay * b) + nzz * z0);
    }
    const pts = [];
    for (const i of [-1, 1]) for (const j of [-1, 1]) pts.push([cx + i * bx, cy + j * by, z0], [cx + i * tx, cy + j * ty, z1]);
    S.pl([pl], pts, mat, pat);
  };
  // 正多角形の点列（円盤・車輪用）
  const ngon = (cu, cv, r, n) => Array.from({ length: n || 20 }, (_, i) => [cu + r * Math.cos(i * TAU / (n || 20)), cv + r * Math.sin(i * TAU / (n || 20))]);
  const bez = (a, b, c, n) => Array.from({ length: (n || 10) + 1 }, (_, i) => {
    const u = i / (n || 10), v = 1 - u;
    return [0, 1, 2].map(k => v * v * a[k] + 2 * v * u * b[k] + u * u * c[k]);
  });

const OX = 40, OY = 54;
K = 0.861;
const rock = ramp("#6f738c", 0.55), rockH = ramp("#8b92a8", 0.5), rockD = ramp("#4a4668", 0.45), sea = ramp("#3b7fd4", 0.5), foam = flat("#c4ecff"), seaL = flat("#6cbcf0");
const pelt = ramp("#8b92a8", 0.55), peltD = ramp("#5d6078", 0.55), peltH = ramp("#bcc4d6", 0.45), cream = ramp("#e4e9f2", 0.4);
const hair = ramp("#2e2a40", 0.45), hairH = ramp("#4a4668", 0.45), skin = ramp("#ffdcb8", 0.4), dress = ramp("#2bb0a0", 0.55), dressD = ramp("#167a78", 0.5);
const shell = ramp("#6fe0c4", 0.4), dark = flat("#251728"), white = flat("#ffffff"), blush = flat("#ff7a62"), lip = flat("#a3162a"), whisker = flat("#4a4668");
const star = flat("#ffe466"), starH = flat("#fff6c0"), twink = flat("#6fe0c4");

function build(t, S) {
  const ph = t * TAU / N, wv = Math.sin(ph * 2);
  const seal = t >= 24, br = t % 12 < 6 ? 0 : 0.8;
  // 海と岩
  S.cyl(0, 0, -5, -1, 24, 24, sea, (x, y, z, nx, ny, nz) => {
    const d = Math.hypot(x, y), a = Math.atan2(y, x);
    if (nz > 0.5) return Math.abs(d - 21.5 - Math.sin(a * 7 + ph * 2)) < 1 ? foam : Math.abs(d - 17.5 - Math.sin(a * 5 - ph * 2)) < 0.8 ? seaL : sea;
    return sea;
  });
  S.zpr(-1, 7, [[-15, -8], [-6, -16], [9, -14], [17, -3], [13, 12], [-2, 17], [-14, 9]], rock, (x, y, z, nx, ny, nz) => (nz > 0.5 ? rockH : (x * 2 + z + y * 3 + 200) % 11 < 1.5 ? rockD : rock));
  S.ell(13, 8, 1, 7, 7, 5, rockD);
  S.ell(-15, 6, 0, 6, 7, 4.4, rock);
  if (!seal) {
    // 黒髪の海の精
    const hz = 36 + br;
    S.ell(0, -4, hz - 1, 9, 8, 11, hair);
    S.chain([[-5, -4, hz - 4], [-9, -4, 20], [-12 - wv, -2, 10]], 5, 2.2, hair, null, 1.3);
    S.chain([[4, -7, hz - 4], [7, -8, 20], [10 + wv, -8, 11]], 5, 2.2, hair, null, 1.3);
    S.cyl(0, 0, 7, 27 + br * 0.5, 11, 4, dress);
    S.chain([[1, 3, 9], [-1, 9, 8], [-3, 13, 7]], 4.6, 3, dressD, null, 1.3);
    S.ell(-4, 16, 7, 3, 3, 2.2, skin);
    S.ball(0, 0, hz, 8.6, skin);
    S.ell(-1.8, -2.8, hz + 3.6, 8.8, 8.6, 6.4, hair);
    for (const [x, y] of [[-8.6, 0], [6.4, -5.6]]) S.chain([[x, y, hz + 3], [x * 1.1, y + 1, hz - 4]], 2.8, 1.8, hair, null, 1);
    S.chain([[-6, 4, hz + 7], [0, 4, hz + 9], [5, 0, hz + 7.4]], 2.4, 2, hairH, null, 1);
    S.ball(6, 2, hz + 8, 2.6, shell);
    const blink = t % 24 > 14 && t % 24 < 17;
    const c = S.proj(0, 0, hz);
    for (const [dx, dy] of [[-5, 0], [0, 1]]) {
      if (blink) { S.px(c[0] + dx, c[1] + dy + 1, dark); S.px(c[0] + dx + 1, c[1] + dy + 1, dark); }
      else { for (let j = 0; j < 3; j++) { S.px(c[0] + dx, c[1] + dy + j, dark); S.px(c[0] + dx + 1, c[1] + dy + j, dark); } S.px(c[0] + dx, c[1] + dy, white); }
    }
    S.px(c[0] - 6, c[1] + 3, blush); S.px(c[0] + 2, c[1] + 4, blush);
    S.px(c[0] - 3, c[1] + 5, lip); S.px(c[0] - 2, c[1] + 5, lip);
    // 肩の皮（皮をまとうと頭の上へ引き上げる）
    const up = t < 14 ? 0 : (t - 14) / 10;
    const zz = 19 + up * 23;
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI * (0.88 + i * 0.112) - 0.05;
      const r = 8.6 + up * 1.2;
      S.ball(Math.cos(a) * r, Math.sin(a) * r, zz + Math.sin(i / 10 * Math.PI) * (2 + up * 3), 3.6 + up, i % 4 === 1 ? peltD : pelt);
    }
    S.chain([[-9, 1, zz - 1], [-11, 6, 14 + up * 14], [-9, 10, 9 + up * 12]], 3.8, 2, pelt, null, 1.2);
    S.chain([[8, -5, zz - 1], [12, 0, 14 + up * 14], [12, 4, 9 + up * 12]], 3.8, 2, peltD, null, 1.2);
    for (const s of [-1, 1]) S.chain([[s * 6, s < 0 ? 4 : -4, 22], [s * 9, s < 0 ? 9 : 2, 17], [3 * s + 3, 10 - 2 * s, 14]], 1.6, 1.4, skin, null, 1);
  } else {
    const pop = t < 27 ? 1.4 : 0;
    // 丸い海豹
    S.chain([[-2, -9, 13], [-6, -17, 12], [-9, -19, 17 + br]], 5.6, 2.4, peltD, null, 1.4);
    for (const s of [-1, 1]) S.tri([-9, -19, 17 + br], [-9 + s * 8, -21, 23 + br], [-9 + s * 2, -20, 25 + br], 2.4, peltD);
    S.ell(0, -2, 16, 12 + pop, 14 + pop, 10.4 + pop, pelt, (x, y, z) => {
      if (z < 13 && y > 0) return cream;
      const h = (Math.floor(x / 3.2) * 7 + Math.floor(y / 3.2) * 11 + 300) % 17;
      return h === 0 ? peltD : pelt;
    });
    const hz = 26 + br;
    S.ell(1, 6, hz, 10.6 + pop, 10 + pop, 10 + pop, peltH);
    S.ell(1.6, 14.6, hz - 3.4, 6, 3.6, 4, cream);
    const blink = t > 36 && t < 40;
    for (const s of [-1, 1]) {
      const p = S.proj(1 + s * 5, 14.4 + pop, hz + 2);
      S.icon(p[0] - 2, p[1] - 2, blink ? [".....", ".....", "kkkkk", "....."] : [".kkk.", "kwwkk", "kwkkk", "kkkkk", ".kkk."], { k: dark, w: white }, true);
      const c = S.proj(1 + s * 8.6, 12.4, hz - 3);
      S.px(c[0], c[1], blush); S.px(c[0] + 1, c[1], blush);
      for (const dz of [-2.6, -5.4]) S.wire([1.6 + s * 4, 18, hz - 3.4], [1.6 + s * 12, 17, hz + dz], whisker, false);
    }
    const n = S.proj(1.8, 18.4, hz - 2);
    S.icon(n[0] - 1, n[1] - 1, ["aaaa", ".aa."], { a: dark }, true);
    S.px(n[0], n[1] + 1, whisker); S.px(n[0] - 1, n[1] + 3, whisker); S.px(n[0], n[1] + 2, whisker); S.px(n[0] + 1, n[1] + 2, whisker); S.px(n[0] + 2, n[1] + 3, whisker);
    const flip = t % 16 < 8 ? 0 : 3;
    S.chain([[-10, 4, 13], [-16, 9, 9 + flip]], 4, 2.4, peltD, null, 1.2);
    S.chain([[11, 3, 13], [15, 9, 8]], 4, 2.4, peltD, null, 1.2);
  }
  const tr = t >= 20 && t < 30 ? t - 20 : t >= 44 ? t - 44 : t < 4 ? t + 4 : -1;
  if (tr >= 0) {
    for (let n = 0; n < 10; n++) {
      const a = n * TAU / 10 + tr * 0.2, rr = 13 + tr * 1.6;
      S.spark(40 + Math.cos(a) * rr, 36 + Math.sin(a) * rr * 0.85, n % 2 ? 1 : 2, twink[2], white[2]);
    }
  }
  const p = [66, 15], c = t % 24 < 12 ? star : starH;
  S.icon(p[0] - 4, p[1] - 4, ["....a....", "....a....", "...aaa...", ".aaawaaa.", "aaawwwaaa", ".aaawaaa.", "...aaa...", "....a....", "....a...."], { a: c, w: white });
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return selkie_iso;
},
function(){
const jack_frost_iso = (() => {
  // 霜降らしのジャックフロスト　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) { // 点と線分の距離（模様の線を描くのに使う）
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
  const YAW = Rz(-Math.PI / 4); // 部品の「正面」を画面手前（右下方向）へ向ける

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, tNow = 0, K = 1; // K=画面への拡大率
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    const cc = [(a + d) / 2, (b + e) / 2, (c + f) / 2];
    return [cc, Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  const S = {
    // 位置合わせ：world = M * local + t（pivotを中心に回すときは pivot と平行移動 T を渡す）
    xf(M, pivot, T, rest) { // rest：回す前の置き方（YAWなど）。pivotはその置き方での部品座標
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curM = M;
      curT = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], R[3] * p[0] + R[4] * p[1] + R[5] * p[2] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], R[6] * p[0] + R[7] * p[1] + R[8] * p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    pl(planes, pts, mat, pat) { // 凸多面体（面の集合）
      const [c, r] = bounds(pts);
      add(0, { pl: planes.flat(), c, r, mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(x, y, r, c1, c2) { sparks.push([Math.round(x), Math.round(y), r, c1 || WHITE, c2 || c1 || WHITE]); },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める（きらめきの位置合わせ用）
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（縄・ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    }
  };

  let wires = [], decals = [];
  // 画面座標への変換（奥行き値つき）
  S.proj2 = p => [OX + K * (p[0] - p[1]) - 0.5, OY + K * ((p[0] + p[1]) * 0.5 - p[2]) - 0.5, p[0] + p[1] + p[2]];
  // 画面の位置(sx,sy)に映る立体座標（d は手前寄り具合 x+y）
  S.at = (sx, sy, d) => [((d || 0) + (sx - OX) / K) / 2, ((d || 0) - (sx - OX) / K) / 2, (d || 0) / 2 - (sy - OY) / K];
  S.wire = (a, b, c, edge) => wires.push([a, b, c[2] === undefined ? c : c[2], edge]);
  S.path = (pts, c, edge) => { for (let i = 0; i < pts.length - 1; i++) S.wire(pts[i], pts[i + 1], c, edge); };
  S.px = (x, y, c) => decals.push([Math.round(x), Math.round(y), typeof c === "number" ? c : c[2]]);
  // 小さな平面アイコン（音符・汗・矢印など）。縁取りつき
  S.icon = (x, y, rows, map, noEdge) => {
    x = Math.round(x); y = Math.round(y);
    const on = (i, j) => rows[j] && rows[j][i] && rows[j][i] !== ".";
    if (!noEdge) {
      for (let j = -1; j <= rows.length; j++) for (let i = -1; i <= rows[0].length; i++) {
        if (!on(i, j) && (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1))) decals.push([x + i, y + j, OUT]);
      }
    }
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== ".") decals.push([x + i, y + j, map[r[i]][2]]); });
  };
  S.ball = (x, y, z, r, mat, pat) => S.ell(x, y, z, r, r, r, mat, pat);
  // 横向きの凸多角柱（xpr: yz平面の形をx方向へ / ypr: xz平面の形をy方向へ）
  function ccw(p) {
    let a = 0;
    for (let i = 0; i < p.length; i++) { const u = p[i], v = p[(i + 1) % p.length]; a += u[0] * v[1] - v[0] * u[1]; }
    return a < 0 ? p.slice().reverse() : p;
  }
  S.zpr = (z0, z1, pts, mat, pat) => S.vpr(z0, z1, ccw(pts), mat, pat);
  S.ypr = (y0, y1, pts, mat, pat) => S.fpr(y0, y1, ccw(pts), mat, pat);
  S.xpr = (x0, x1, pts, mat, pat) => {
    const pl = polyPlanes(ccw(pts), 0).map(q => [0, q[0], q[1], q[3]]).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
    const all = pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]]));
    S.pl(pl, all, mat, pat);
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

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; tNow = t; wires = []; decals = [];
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
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 細い線（針金・糸・ひげ）。奥行き判定つき
    for (const w of wires) {
      const [a, b, c, edge] = w;
      const p = S.proj2(a), q = S.proj2(b), n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let k = 0; k <= n; k++) {
        const u = k / n, x = Math.round(p[0] + (q[0] - p[0]) * u), y = Math.round(p[1] + (q[1] - p[1]) * u), d = p[2] + (q[2] - p[2]) * u;
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (col[i] && dep[i] > d + 0.8) continue;
        col[i] = c; lin[i] = edge ? OUT : c; dep[i] = d; oid[i] = edge ? 900 : (oid[i] || 901);
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + 7) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + 7) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + 7) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + 7)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of decals) {
      const x = q[0], y = q[1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[2];
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const TAU = Math.PI * 2;
  // 厚みのある三角板（翼・葉・布・矢じり用）
  S.tri = (a, b, c, th, mat, pat) => {
    const sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    const cr = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
    const dt = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
    const nz = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    const n = nz(cr(sub(b, a), sub(c, a)));
    const pl = [n[0], n[1], n[2], dt(n, a) + th / 2, -n[0], -n[1], -n[2], -dt(n, a) + th / 2];
    for (const [p, q, r] of [[a, b, c], [b, c, a], [c, a, b]]) {
      let m = nz(cr(sub(q, p), n));
      if (dt(m, sub(r, p)) > 0) m = [-m[0], -m[1], -m[2]];
      pl.push(m[0], m[1], m[2], dt(m, p));
    }
    S.pl([pl], [a, b, c], mat, pat);
  };
  S.quad = (a, b, c, d, th, mat, pat) => { S.tri(a, b, c, th, mat, pat); S.tri(a, c, d, th, mat, pat); };
  // 四角すい台（下の半幅 bx,by → 上の半幅 tx,ty）：屋根・石垣用
  S.frustum = (cx, cy, z0, z1, bx, by, tx, ty, mat, pat) => {
    const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
    for (const [ax, ay, b, t] of [[1, 0, bx, tx], [-1, 0, bx, tx], [0, 1, by, ty], [0, -1, by, ty]]) {
      const l = Math.hypot(h, b - t), nx = ax * h / l, ny = ay * h / l, nzz = (b - t) / l;
      pl.push(nx, ny, nzz, nx * (cx + ax * b) + ny * (cy + ay * b) + nzz * z0);
    }
    const pts = [];
    for (const i of [-1, 1]) for (const j of [-1, 1]) pts.push([cx + i * bx, cy + j * by, z0], [cx + i * tx, cy + j * ty, z1]);
    S.pl([pl], pts, mat, pat);
  };
  // 正多角形の点列（円盤・車輪用）
  const ngon = (cu, cv, r, n) => Array.from({ length: n || 20 }, (_, i) => [cu + r * Math.cos(i * TAU / (n || 20)), cv + r * Math.sin(i * TAU / (n || 20))]);
  const bez = (a, b, c, n) => Array.from({ length: (n || 10) + 1 }, (_, i) => {
    const u = i / (n || 10), v = 1 - u;
    return [0, 1, 2].map(k => v * v * a[k] + 2 * v * u * b[k] + u * u * c[k]);
  });

const OX = 42, OY = 62;
K = 0.845;
const wood = ramp("#9c5c34", 0.55), woodD = ramp("#73402a", 0.5), glass = ramp("#2b4c9c", 0.45), glassL = ramp("#3b64b4", 0.4), glassD = ramp("#1c2a5e", 0.4), snow = ramp("#e4e9f2", 0.35);
const robe = ramp("#6cbcf0", 0.5), robeD = ramp("#3b7fd4", 0.5), robeH = ramp("#c4ecff", 0.35), skin = ramp("#d8f0ff", 0.35), ice = ramp("#9cdcff", 0.4), iceH = ramp("#e8fbff", 0.25);
const frost = ramp("#c4ecff", 0.15), frostH = ramp("#ffffff", 0.1), dark = flat("#1c2a5e"), white = flat("#ffffff"), blush = flat("#ff9ab8"), mouth = flat("#2b4c9c"), pale = flat("#c4ecff"), blue = flat("#6cbcf0");

function build(t, S) {
  const ph = t * TAU / N;
  const p = t < 32 ? Math.min(1, t / 28) : t < 40 ? 1 : 1 - (t - 40) / 8;
  const gy = -13, ox = 2, oz = 28;
  // 奥の窓枠とガラス（霜が扇に広がる）
  S.box(6, gy - 1.5, 25, 13, 2.4, 26, wood, (x, y, z, nx, ny) => {
    if (ny > 0.5 && x > -4.6 && x < 16.6 && z > 2 && z < 48) {
      const du = x - ox, dv = z - oz, r = Math.hypot(du, dv);
      if (p > 0.02 && r < 23 * p + 1) {
        const a = Math.atan2(dv, du);
        for (let n = 0; n < 8; n++) {
          const b = -1.6 + n * 0.55, len = [18, 22, 19, 23, 20, 23, 19, 16][n] * p;
          const along = du * Math.cos(b) + dv * Math.sin(b), off = Math.abs(du * Math.sin(b) - dv * Math.cos(b));
          if (along < 0 || along > len) continue;
          if (off < 0.8) return frostH;
          const m = along % 5;
          if (off < 3.4 && Math.abs(m - off * 0.9 - 1) < 0.7) return frost;
        }
      }
      if (Math.abs(x - 7) < 1.2 || Math.abs(z - 25) < 1.1) return woodD;
      const g = x - z * 0.5 + 40;
      return g % 23 < 4 ? glassL : z < 20 ? glassD : glass;
    }
    return woodD === null ? wood : wood;
  });
  S.box(6, gy + 1.5, -1, 15, 4, 2.4, wood);
  S.ell(12, gy + 2, 2, 8, 3, 2.2, snow);
  S.ell(0, gy + 2, 1.4, 5, 2.6, 1.6, snow);
  for (const x of [-3, 3, 10, 16]) S.chain([[x, gy + 1.2, 48], [x, gy + 1.2, 42 - (x + 3) % 4]], 1.9, 0.5, ice, null, 0.8);
  // 霜の妖精
  const bob = Math.sin(ph * 2) * 2;
  const fx = -11, fy = 7;
  const Z = z => z + bob;
  S.chain([[fx - 2, fy + 3, Z(13)], [fx - 4, fy + 8, Z(8)], [fx - 3, fy + 11, Z(3)]], 2.6, 1.8, robeD, null, 1);
  S.ell(fx - 2.6, fy + 12, Z(2), 2.6, 3.6, 2, robeH);
  S.chain([[fx + 2, fy - 2, Z(13)], [fx + 5, fy + 2, Z(8)], [fx + 7, fy + 2, Z(3)]], 2.6, 1.8, robe, null, 1);
  S.ell(fx + 8, fy + 3, Z(2), 3.4, 2.8, 2, robeH);
  S.cyl(fx, fy, Z(11), Z(24), 8, 3.6, robe, (x, y, z) => {
    const a = Math.atan2(y - fy, x - fx);
    if (z < Z(11) + 2.6 + Math.abs(Math.sin(a * 4)) * 2.4) return robeH;
    return Math.sin(a * 5) > 0.6 ? robeD : robe;
  });
  S.ell(fx, fy, Z(23), 4.6, 4.6, 2.2, white);
  S.chain([[fx - 4, fy + 3, Z(22)], [fx - 9, fy + 6, Z(19)], [fx - 11, fy + 7, Z(21)]], 2, 1.6, robe, null, 1);
  S.ball(fx - 11, fy + 7, Z(21), 2.2, skin);
  const hz = Z(32.5);
  // つららの髪
  for (const [ax, ay, az, bx, by, bz] of [[-5, 4, 2, -11, 9, 5], [-6, 0, 5, -12, -1, 14], [-3, -2, 8, -5, -7, 19], [1, -3, 8.6, 4, -8, 21], [5, -4, 5, 13, -9, 13], [6, -5, 0, 12, -10, 2], [-2, -5, 3, -4, -13, 8], [0, 2, 8.6, -1, 3, 19]]) {
    S.chain([[fx + ax, fy + ay, hz + az], [fx + bx, fy + by, hz + bz]], 3, 0.4, (bx + by) % 2 ? ice : iceH, null, 0.8);
  }
  S.ell(fx - 1.4, fy - 2.4, hz + 3, 9, 9, 7.6, ice);
  S.ball(fx, fy + 0.6, hz, 8.8, skin);
  S.ell(fx - 1.8, fy - 1.8, hz + 6, 8.8, 8.8, 5, ice);
  for (const [x, y] of [[-4, 6], [0, 7], [4, 4]]) S.chain([[fx + x, fy + y - 1, hz + 8.6], [fx + x * 0.8, fy + y + 1, hz + 5]], 1.8, 0.5, iceH, null, 0.7);
  for (const s of [-1, 1]) S.chain([[fx + s * 6, fy - s * 2, hz], [fx + s * 10, fy - s * 4, hz + 3]], 1.8, 0.5, skin, null, 0.8);
  const wink = t > 34 && t < 40;
  const c = S.proj(fx, fy, hz);
  [[-5, 0], [0, 1]].forEach(([dx, dy], i) => {
    if (wink && i) { S.px(c[0] + dx, c[1] + dy + 1, dark); S.px(c[0] + dx + 1, c[1] + dy + 1, dark); S.px(c[0] + dx + 2, c[1] + dy + 1, dark); }
    else { for (let j = 0; j < 3; j++) { S.px(c[0] + dx, c[1] + dy + j, dark); S.px(c[0] + dx + 1, c[1] + dy + j, dark); } S.px(c[0] + dx, c[1] + dy, white); }
  });
  S.px(c[0] - 6, c[1] + 3, blush); S.px(c[0] + 2, c[1] + 4, blush);
  S.px(c[0] - 4, c[1] + 4, mouth); S.px(c[0] - 3, c[1] + 5, mouth); S.px(c[0] - 2, c[1] + 5, mouth); S.px(c[0] - 1, c[1] + 4, mouth);
  // 窓へ伸ばした指
  const tip = [ox, gy + 2.4, oz];
  S.chain([[fx + 4, fy - 3, Z(22)], [fx + 9, fy - 9, Z(23)], [ox - 2, gy + 6, oz]], 2.2, 1.6, robe, null, 1);
  S.ball(ox - 1.6, gy + 5.6, oz, 2.4, skin);
  S.chain([[ox - 1.2, gy + 5, oz], tip], 1.1, 0.8, skin, null, 0.8);
  const q = S.proj(tip[0], tip[1], tip[2]);
  if (p > 0.05) S.spark(q[0] + 1, q[1], t % 8 < 4 ? 3 : 2, blue[2], white[2]);
  if (p > 0.3) for (let n = 0; n < 4; n++) {
    const u = (t + n * 6) % 24;
    if (u < 8) { const s = S.proj([6, 13, 9, 15][n], gy + 1.5, [39, 32, 14, 42][n]); S.spark(s[0], s[1], u > 2 && u < 6 ? 2 : 1, pale[2], white[2]); }
  }
  for (let n = 0; n < 5; n++) {
    const u = (t / N * 2 + n / 5) % 1;
    const x = [14, 30, 18, 36, 12][n] + Math.sin(u * TAU + n) * 2, y = [13, 12, 24, 56, 44][n] + u * 9;
    S.spark(x, y, 1, blue[2], pale[2]);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return jack_frost_iso;
},
function(){
const garden_snow_scoop_iso = (() => {
  // 雪かきスノーダンプ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) { // 点と線分の距離（模様の線を描くのに使う）
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
  const YAW = Rz(-Math.PI / 4); // 部品の「正面」を画面手前（右下方向）へ向ける

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, tNow = 0, K = 1; // K=画面への拡大率
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    const cc = [(a + d) / 2, (b + e) / 2, (c + f) / 2];
    return [cc, Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  const S = {
    // 位置合わせ：world = M * local + t（pivotを中心に回すときは pivot と平行移動 T を渡す）
    xf(M, pivot, T, rest) { // rest：回す前の置き方（YAWなど）。pivotはその置き方での部品座標
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curM = M;
      curT = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], R[3] * p[0] + R[4] * p[1] + R[5] * p[2] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], R[6] * p[0] + R[7] * p[1] + R[8] * p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    pl(planes, pts, mat, pat) { // 凸多面体（面の集合）
      const [c, r] = bounds(pts);
      add(0, { pl: planes.flat(), c, r, mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(x, y, r, c1, c2) { sparks.push([Math.round(x), Math.round(y), r, c1 || WHITE, c2 || c1 || WHITE]); },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める（きらめきの位置合わせ用）
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（縄・ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    }
  };

  let wires = [], decals = [];
  // 画面座標への変換（奥行き値つき）
  S.proj2 = p => [OX + K * (p[0] - p[1]) - 0.5, OY + K * ((p[0] + p[1]) * 0.5 - p[2]) - 0.5, p[0] + p[1] + p[2]];
  // 画面の位置(sx,sy)に映る立体座標（d は手前寄り具合 x+y）
  S.at = (sx, sy, d) => [((d || 0) + (sx - OX) / K) / 2, ((d || 0) - (sx - OX) / K) / 2, (d || 0) / 2 - (sy - OY) / K];
  S.wire = (a, b, c, edge) => wires.push([a, b, c[2] === undefined ? c : c[2], edge]);
  S.path = (pts, c, edge) => { for (let i = 0; i < pts.length - 1; i++) S.wire(pts[i], pts[i + 1], c, edge); };
  S.px = (x, y, c) => decals.push([Math.round(x), Math.round(y), typeof c === "number" ? c : c[2]]);
  // 小さな平面アイコン（音符・汗・矢印など）。縁取りつき
  S.icon = (x, y, rows, map, noEdge) => {
    x = Math.round(x); y = Math.round(y);
    const on = (i, j) => rows[j] && rows[j][i] && rows[j][i] !== ".";
    if (!noEdge) {
      for (let j = -1; j <= rows.length; j++) for (let i = -1; i <= rows[0].length; i++) {
        if (!on(i, j) && (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1))) decals.push([x + i, y + j, OUT]);
      }
    }
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== ".") decals.push([x + i, y + j, map[r[i]][2]]); });
  };
  S.ball = (x, y, z, r, mat, pat) => S.ell(x, y, z, r, r, r, mat, pat);
  // 横向きの凸多角柱（xpr: yz平面の形をx方向へ / ypr: xz平面の形をy方向へ）
  function ccw(p) {
    let a = 0;
    for (let i = 0; i < p.length; i++) { const u = p[i], v = p[(i + 1) % p.length]; a += u[0] * v[1] - v[0] * u[1]; }
    return a < 0 ? p.slice().reverse() : p;
  }
  S.zpr = (z0, z1, pts, mat, pat) => S.vpr(z0, z1, ccw(pts), mat, pat);
  S.ypr = (y0, y1, pts, mat, pat) => S.fpr(y0, y1, ccw(pts), mat, pat);
  S.xpr = (x0, x1, pts, mat, pat) => {
    const pl = polyPlanes(ccw(pts), 0).map(q => [0, q[0], q[1], q[3]]).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
    const all = pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]]));
    S.pl(pl, all, mat, pat);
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

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; tNow = t; wires = []; decals = [];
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
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 細い線（針金・糸・ひげ）。奥行き判定つき
    for (const w of wires) {
      const [a, b, c, edge] = w;
      const p = S.proj2(a), q = S.proj2(b), n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let k = 0; k <= n; k++) {
        const u = k / n, x = Math.round(p[0] + (q[0] - p[0]) * u), y = Math.round(p[1] + (q[1] - p[1]) * u), d = p[2] + (q[2] - p[2]) * u;
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (col[i] && dep[i] > d + 0.8) continue;
        col[i] = c; lin[i] = edge ? OUT : c; dep[i] = d; oid[i] = edge ? 900 : (oid[i] || 901);
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + 7) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + 7) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + 7) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + 7)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of decals) {
      const x = q[0], y = q[1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[2];
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const TAU = Math.PI * 2;
  // 厚みのある三角板（翼・葉・布・矢じり用）
  S.tri = (a, b, c, th, mat, pat) => {
    const sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    const cr = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
    const dt = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
    const nz = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    const n = nz(cr(sub(b, a), sub(c, a)));
    const pl = [n[0], n[1], n[2], dt(n, a) + th / 2, -n[0], -n[1], -n[2], -dt(n, a) + th / 2];
    for (const [p, q, r] of [[a, b, c], [b, c, a], [c, a, b]]) {
      let m = nz(cr(sub(q, p), n));
      if (dt(m, sub(r, p)) > 0) m = [-m[0], -m[1], -m[2]];
      pl.push(m[0], m[1], m[2], dt(m, p));
    }
    S.pl([pl], [a, b, c], mat, pat);
  };
  S.quad = (a, b, c, d, th, mat, pat) => { S.tri(a, b, c, th, mat, pat); S.tri(a, c, d, th, mat, pat); };
  // 四角すい台（下の半幅 bx,by → 上の半幅 tx,ty）：屋根・石垣用
  S.frustum = (cx, cy, z0, z1, bx, by, tx, ty, mat, pat) => {
    const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
    for (const [ax, ay, b, t] of [[1, 0, bx, tx], [-1, 0, bx, tx], [0, 1, by, ty], [0, -1, by, ty]]) {
      const l = Math.hypot(h, b - t), nx = ax * h / l, ny = ay * h / l, nzz = (b - t) / l;
      pl.push(nx, ny, nzz, nx * (cx + ax * b) + ny * (cy + ay * b) + nzz * z0);
    }
    const pts = [];
    for (const i of [-1, 1]) for (const j of [-1, 1]) pts.push([cx + i * bx, cy + j * by, z0], [cx + i * tx, cy + j * ty, z1]);
    S.pl([pl], pts, mat, pat);
  };
  // 正多角形の点列（円盤・車輪用）
  const ngon = (cu, cv, r, n) => Array.from({ length: n || 20 }, (_, i) => [cu + r * Math.cos(i * TAU / (n || 20)), cv + r * Math.sin(i * TAU / (n || 20))]);
  const bez = (a, b, c, n) => Array.from({ length: (n || 10) + 1 }, (_, i) => {
    const u = i / (n || 10), v = 1 - u;
    return [0, 1, 2].map(k => v * v * a[k] + 2 * v * u * b[k] + u * u * c[k]);
  });

const OX = 41, OY = 53;
K = 0.759;
const snow = ramp("#e4ecf8", 0.4), snowH = ramp("#ffffff", 0.3), snowD = ramp("#c4d2ea", 0.4), flake = flat("#c4ecff");
const red = ramp("#d02432", 0.55), redH = ramp("#ec3d3c", 0.45), redD = ramp("#a3162a", 0.55), grip = ramp("#2e2a40", 0.45), white = flat("#ffffff");

function build(t, S) {
  const k = t % 48;
  let dx = 0, ang = 0, load = 0;
  if (k < 18) { const q = k / 18; dx = -5 + q * 10; load = q; }
  else if (k < 24) { const q = (k - 18) / 6; dx = 5; ang = -0.42 * q; load = 1; }
  else if (k < 34) { dx = 5; ang = -0.42; load = 0; }
  else { const q = (k - 34) / 14; dx = 5 - 10 * q; ang = -0.42 * (1 - Math.min(1, q * 1.6)); }
  S.box(2, 0, -4, 24, 15, 2.4, snow, (x, y, z, nx, ny, nz) => (nz > 0.5 ? ((Math.floor(x / 3) * 5 + Math.floor(y / 3) * 3 + 90) % 11 === 0 ? snowD : snow) : snowD));
  if (k < 20 || k > 40) {
    const s = k < 20 ? 1 - load * 0.7 : Math.min(1, (k - 40) / 8);
    S.ell(20, 1, -1.6, 4 + s * 4, 5 + s * 5, 2 + s * 6, snowH);
    S.ell(22, -7, -1.6, 2 + s * 3, 3 + s * 3, 1.5 + s * 4, snow);
  }
  S.xf(Ry(ang), [-13, 0, 0], [dx, 0, 0]);
  // 大きな赤い角皿
  S.box(0, 0, 0.2, 13, 11.5, 1.6, red, (x, y, z, nx, ny, nz) => (nz > 0.5 ? redD : red));
  for (const y of [-11.5, 11.5]) {
    S.xpr(-13, 13, [[y - 1.4, -1], [y + 1.4, -1], [y + 1.4, 7], [y - 1.4, 7]], red);
    S.chain([[-13, y, 8], [12, y, 6]], 1.3, 1.3, redH, null, 1);
  }
  S.box(-13, 0, 6, 1.6, 12.4, 7, red);
  S.chain([[-13, -11.5, 13], [-13, 11.5, 13]], 1.4, 1.4, redH, null, 1);
  S.box(13.5, 0, -0.4, 0.8, 12, 0.9, grip);
  if (load > 0.05) {
    S.ell(-3, 0, 2 + load * 3, 6 + load * 4, 7 + load * 3, 1.5 + load * 8, snowH);
    S.ell(5, 4, 1 + load * 2, 4 + load * 3, 4 + load * 3, 1 + load * 5, snow);
    S.ell(4, -5, 1 + load * 2, 4 + load * 2, 4 + load * 2, 1 + load * 4, snow);
  }
  // 丸い持ち手
  for (const y of [-9, 9]) S.chain([[-13, y, 9], [-20, y, 22], [-24, y, 33]], 1.8, 1.8, red, null, 1);
  S.chain([[-24, -9, 33], [-26, -7, 37], [-26, 0, 39], [-26, 7, 37], [-24, 9, 33]], 2.2, 2.2, redH, null, 1);
  S.chain([[-26, -5, 38.4], [-26, 5, 38.4]], 2.8, 2.8, grip, null, 1.2);
  S.xf(null);
  if (k >= 22 && k < 46) {
    const a = k - 22, burst = Math.max(0, a - 9);
    for (let n = 0; n < 7; n++) {
      const vx = 0.55 + (n % 3) * 0.22, vz = 3.4 - (n % 4) * 0.4;
      let x = 6 + n * 1.3 + vx * Math.min(a, 12) + burst * (n - 3) * 0.3;
      let y = (n - 3) * 2.4 * (1 + a * 0.05);
      let z = 9 + (n % 3) * 3 + vz * a - 0.21 * a * a;
      z = Math.max(z, -0.5); x = Math.min(24, x);
      const r = Math.max(0, (n < 3 ? 5 : 3.4) - burst * 0.28);
      if (r > 1) S.ball(x, y, z, r, n % 2 ? snow : snowH);
      if (a > 8) { const p = S.proj(x, y, z); S.px(p[0] - 3 - burst * 0.3, p[1] - 3, flake); S.px(p[0] + 2, p[1] - 4 - (n % 3), white); }
    }
  }
  for (let n = 0; n < 6; n++) {
    const q = (t / N * 2 + n / 6) % 1;
    S.px([12, 26, 38, 52, 68, 62][n] + Math.sin(q * TAU) * 2, 8 + q * 20 + (n % 3) * 4, flake);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return garden_snow_scoop_iso;
},
function(){
const potato_masher_iso = (() => {
  // ポテトマッシャー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) { // 点と線分の距離（模様の線を描くのに使う）
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
  const YAW = Rz(-Math.PI / 4); // 部品の「正面」を画面手前（右下方向）へ向ける

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, tNow = 0, K = 1; // K=画面への拡大率
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    const cc = [(a + d) / 2, (b + e) / 2, (c + f) / 2];
    return [cc, Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  const S = {
    // 位置合わせ：world = M * local + t（pivotを中心に回すときは pivot と平行移動 T を渡す）
    xf(M, pivot, T, rest) { // rest：回す前の置き方（YAWなど）。pivotはその置き方での部品座標
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curM = M;
      curT = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], R[3] * p[0] + R[4] * p[1] + R[5] * p[2] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], R[6] * p[0] + R[7] * p[1] + R[8] * p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    pl(planes, pts, mat, pat) { // 凸多面体（面の集合）
      const [c, r] = bounds(pts);
      add(0, { pl: planes.flat(), c, r, mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(x, y, r, c1, c2) { sparks.push([Math.round(x), Math.round(y), r, c1 || WHITE, c2 || c1 || WHITE]); },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める（きらめきの位置合わせ用）
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（縄・ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    }
  };

  let wires = [], decals = [];
  // 画面座標への変換（奥行き値つき）
  S.proj2 = p => [OX + K * (p[0] - p[1]) - 0.5, OY + K * ((p[0] + p[1]) * 0.5 - p[2]) - 0.5, p[0] + p[1] + p[2]];
  // 画面の位置(sx,sy)に映る立体座標（d は手前寄り具合 x+y）
  S.at = (sx, sy, d) => [((d || 0) + (sx - OX) / K) / 2, ((d || 0) - (sx - OX) / K) / 2, (d || 0) / 2 - (sy - OY) / K];
  S.wire = (a, b, c, edge) => wires.push([a, b, c[2] === undefined ? c : c[2], edge]);
  S.path = (pts, c, edge) => { for (let i = 0; i < pts.length - 1; i++) S.wire(pts[i], pts[i + 1], c, edge); };
  S.px = (x, y, c) => decals.push([Math.round(x), Math.round(y), typeof c === "number" ? c : c[2]]);
  // 小さな平面アイコン（音符・汗・矢印など）。縁取りつき
  S.icon = (x, y, rows, map, noEdge) => {
    x = Math.round(x); y = Math.round(y);
    const on = (i, j) => rows[j] && rows[j][i] && rows[j][i] !== ".";
    if (!noEdge) {
      for (let j = -1; j <= rows.length; j++) for (let i = -1; i <= rows[0].length; i++) {
        if (!on(i, j) && (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1))) decals.push([x + i, y + j, OUT]);
      }
    }
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== ".") decals.push([x + i, y + j, map[r[i]][2]]); });
  };
  S.ball = (x, y, z, r, mat, pat) => S.ell(x, y, z, r, r, r, mat, pat);
  // 横向きの凸多角柱（xpr: yz平面の形をx方向へ / ypr: xz平面の形をy方向へ）
  function ccw(p) {
    let a = 0;
    for (let i = 0; i < p.length; i++) { const u = p[i], v = p[(i + 1) % p.length]; a += u[0] * v[1] - v[0] * u[1]; }
    return a < 0 ? p.slice().reverse() : p;
  }
  S.zpr = (z0, z1, pts, mat, pat) => S.vpr(z0, z1, ccw(pts), mat, pat);
  S.ypr = (y0, y1, pts, mat, pat) => S.fpr(y0, y1, ccw(pts), mat, pat);
  S.xpr = (x0, x1, pts, mat, pat) => {
    const pl = polyPlanes(ccw(pts), 0).map(q => [0, q[0], q[1], q[3]]).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
    const all = pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]]));
    S.pl(pl, all, mat, pat);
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

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; tNow = t; wires = []; decals = [];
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
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 細い線（針金・糸・ひげ）。奥行き判定つき
    for (const w of wires) {
      const [a, b, c, edge] = w;
      const p = S.proj2(a), q = S.proj2(b), n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let k = 0; k <= n; k++) {
        const u = k / n, x = Math.round(p[0] + (q[0] - p[0]) * u), y = Math.round(p[1] + (q[1] - p[1]) * u), d = p[2] + (q[2] - p[2]) * u;
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (col[i] && dep[i] > d + 0.8) continue;
        col[i] = c; lin[i] = edge ? OUT : c; dep[i] = d; oid[i] = edge ? 900 : (oid[i] || 901);
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + 7) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + 7) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + 7) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + 7)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of decals) {
      const x = q[0], y = q[1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[2];
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const TAU = Math.PI * 2;
  // 厚みのある三角板（翼・葉・布・矢じり用）
  S.tri = (a, b, c, th, mat, pat) => {
    const sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    const cr = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
    const dt = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
    const nz = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    const n = nz(cr(sub(b, a), sub(c, a)));
    const pl = [n[0], n[1], n[2], dt(n, a) + th / 2, -n[0], -n[1], -n[2], -dt(n, a) + th / 2];
    for (const [p, q, r] of [[a, b, c], [b, c, a], [c, a, b]]) {
      let m = nz(cr(sub(q, p), n));
      if (dt(m, sub(r, p)) > 0) m = [-m[0], -m[1], -m[2]];
      pl.push(m[0], m[1], m[2], dt(m, p));
    }
    S.pl([pl], [a, b, c], mat, pat);
  };
  S.quad = (a, b, c, d, th, mat, pat) => { S.tri(a, b, c, th, mat, pat); S.tri(a, c, d, th, mat, pat); };
  // 四角すい台（下の半幅 bx,by → 上の半幅 tx,ty）：屋根・石垣用
  S.frustum = (cx, cy, z0, z1, bx, by, tx, ty, mat, pat) => {
    const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
    for (const [ax, ay, b, t] of [[1, 0, bx, tx], [-1, 0, bx, tx], [0, 1, by, ty], [0, -1, by, ty]]) {
      const l = Math.hypot(h, b - t), nx = ax * h / l, ny = ay * h / l, nzz = (b - t) / l;
      pl.push(nx, ny, nzz, nx * (cx + ax * b) + ny * (cy + ay * b) + nzz * z0);
    }
    const pts = [];
    for (const i of [-1, 1]) for (const j of [-1, 1]) pts.push([cx + i * bx, cy + j * by, z0], [cx + i * tx, cy + j * ty, z1]);
    S.pl([pl], pts, mat, pat);
  };
  // 正多角形の点列（円盤・車輪用）
  const ngon = (cu, cv, r, n) => Array.from({ length: n || 20 }, (_, i) => [cu + r * Math.cos(i * TAU / (n || 20)), cv + r * Math.sin(i * TAU / (n || 20))]);
  const bez = (a, b, c, n) => Array.from({ length: (n || 10) + 1 }, (_, i) => {
    const u = i / (n || 10), v = 1 - u;
    return [0, 1, 2].map(k => v * v * a[k] + 2 * v * u * b[k] + u * u * c[k]);
  });

const OX = 40, OY = 57;
K = 0.845;
const plate = ramp("#e4e9f2", 0.45), plateB = ramp("#2b4c9c", 0.55), potato = ramp("#ffd45a", 0.5), potatoH = ramp("#ffe88a", 0.35), potatoD = ramp("#cf8d1e", 0.45), skin = ramp("#c4844a", 0.45);
const steel = ramp("#8b92a8", 0.55), steelH = ramp("#bcc4d6", 0.45), wood = ramp("#c4844a", 0.55), woodD = ramp("#73402a", 0.5), woodH = ramp("#e6b070", 0.4);
const sp = flat("#ffc432"), spH = flat("#fff6c0"), steam = flat("#bcc4d6");

function build(t, S) {
  const ph = t * TAU / N, k = t % 24;
  const press = k < 8 ? (k / 8) * (k / 8) : k < 15 ? 1 : 1 - (k - 15) / 9;
  const dz = -press * 9;
  S.cyl(0, 0, -5, -2, 18, 24, plateB);
  S.cyl(0, 0, -2, 1.5, 24, 25, plate, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) { const d = Math.hypot(x, y); return d > 22 ? plate : d > 20 ? plateB : plate; }
    return z > 0 ? plate : plateB;
  });
  const mash = (x, y, z) => ((Math.floor(x / 2.2) * 5 + Math.floor(y / 2.2) * 9 + 200) % 11 === 0 ? potatoD : potato);
  S.ell(0, 0, 2.5, 15 + press * 4, 15 + press * 4, 5 - press * 1.4, potato, mash);
  for (const [x, y] of [[15, -7], [-7, 15], [12, 12]]) S.ell(x, y, 4.4, 6.4, 5.4, 4.6, potatoH, (lx, ly, lz) => (lz > 6.6 && lx + ly > x + y + 1 ? skin : potatoH));
  if (press < 0.6) {
    S.ell(-3, 2, 8 + dz * 0.6, 8, 8, 6, potatoH, mash);
    S.ell(5, -4, 8 + dz * 0.6, 7.4, 7.4, 5.6, potato, mash);
  }
  const hz = 19 + dz;
  // 波形の金網
  const wave = [];
  for (let i = 0; i <= 6; i++) wave.push([-13.5 + i * 4.5, i % 2 ? 11 : -11, hz]);
  S.chain(wave, 1.7, 1.7, steel, null, 1.1);
  S.chain([[-13.5, -11, hz], [13.5, -11, hz]], 1.4, 1.4, steelH, null, 1);
  S.chain([[-9, 11, hz], [9, 11, hz]], 1.4, 1.4, steelH, null, 1);
  // 網目から押し出される芋
  if (press > 0.45) {
    const s = (press - 0.45) / 0.55;
    for (const [x, y] of [[-9, -5], [0, -5], [9, -5], [-4.5, 5], [4.5, 5], [-13, 4], [13, 4]]) S.ell(x, y, hz + 0.5 + s * 2.4, 1.4 + s * 1.3, 1.4 + s * 1.3, 1 + s * 2.6, potatoH);
  }
  for (const s of [-1, 1]) S.chain([[s * 8, -s * 2, hz + 1], [s * 3.4, 0, hz + 9], [s * 1.6, 0, hz + 14]], 1.5, 1.5, steel, null, 1);
  S.cyl(0, 0, hz + 13, hz + 18, 4.4, 4.4, steelH);
  S.cyl(0, 0, hz + 18, hz + 32, 3.6, 4.8, wood, (x, y, z) => (z > hz + 21 && z < hz + 23 ? woodD : (Math.atan2(y, x) * 3 + 30) % 4 < 0.5 ? woodH : wood));
  S.ell(0, 0, hz + 34, 6, 6, 4.6, woodH);
  if (k >= 8 && k < 14) {
    const a = k - 8;
    for (const s of [-1, 1]) {
      for (let n = 0; n < 3; n++) S.px(40 + s * (26 + a * 1.2 + n), 44 - n * 4 - a, n ? spH : sp);
      S.spark(40 + s * (25 + a), 48 - a * 2, 1, sp[2], spH[2]);
    }
  }
  for (let n = 0; n < 3; n++) {
    const q = (t / N * 2 + n / 3) % 1;
    const x = [15, 63, 58][n] + Math.sin(q * 7) * 2, y = 42 - q * 24;
    for (let j = 0; j < 4; j++) if (q < 0.85) S.px(x + Math.sin(j * 1.6 + ph * 2), y - j, steam);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return potato_masher_iso;
},
function(){
const netting_needle_iso = (() => {
  // 漁網を繕う網針　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 37, OY = 49, K = 0.93;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.5)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], posts = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(pts, lo, hi, ax, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (const p of pts) { a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]); }
    const am = (a0 + a1) / 2, bm = (b0 + b1) / 2, m = (lo + hi) / 2;
    const c = ax === 0 ? [am, bm, m] : ax === 1 ? [am, m, bm] : [m, am, bm];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r: Math.hypot(a1 - a0, b1 - b0, hi - lo) / 2, mat, pat });
  }
  function proj(x, y, z) {
    let X = x, Y = y, Z = z;
    if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
    return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z)), X + Y + Z];
  }
  const S = {
    proj,
    xf(M, pivot) { // pivot を中心に回す（引数なしで解除）
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    roof(pl, c, r, mat, pat) { add(0, { pl, c, r, mat, pat }); }, // 面の式を直接指定する凸多面体
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 0, mat, pat); }, // 上へ伸びる多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // y方向の板（xz）
    spr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 2, mat, pat); }, // x方向の板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // cut=[a,b,c]：中心を通る面で切り、外向き(a,b,c)側を捨てる
      let q = null;
      if (cut) { const l = Math.hypot(cut[0], cut[1], cut[2]); q = [cut[0] / l, cut[1] / l, cut[2] / l]; q.push(q[0] * cx + q[1] * cy + q[2] * cz + (cut[3] || 0)); }
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut: q });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・脚・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 画面上の点（きらめき・湯気・紙片など、輪郭の外に重ねる）
    px(x, y, c, w, h) { posts.push([0, Math.round(x), Math.round(y), c, w || 1, h || 1]); },
    dot(x, y, z, c, w, h) { const q = proj(x, y, z); S.px(q[0], q[1], c, w, h); },
    spark(x, y, r, c1, c2) {
      const a = c1 || WHITE, b = c2 || a;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? a : b;
        S.px(x + k, y, c); S.px(x, y + k, c);
      }
    },
    // 立体の表面に貼る小さな絵（手前に別の立体があれば隠れる）
    decal(x, y, z, rows, map, tol) {
      const q = proj(x, y, z);
      posts.push([1, q[0] - (rows[0].length >> 1), q[1] - (rows.length >> 1), rows, map, q[2] + (tol || 3)]);
    },
    eye(x, y, z, shut, tol) {
      const q = proj(x, y, z);
      posts.push([1, q[0] - 1, q[1] - 1, shut ? ["..", "KK"] : ["WK", "KK", "KK"], { K: OUT, W: WHITE }, q[2] + (tol || 3)]);
    },
    // yaw の向きを向いた頭（0=右下向き、π/2=左下向き）
    head(x, y, z, r, yaw, skin, hair, o) {
      const opt = o || {}, c = Math.cos(yaw), s = Math.sin(yaw);
      S.ell(x, y, z, r, r, r, skin, hair ? (lx, ly, lz) => {
        const front = (lx - x) * c + (ly - y) * s, up = lz - z;
        return up > r * (opt.brow || 0.52) || front < -r * 0.1 || (up > r * 0.1 && front < r * 0.35) ? hair : skin;
      } : null);
      for (const a of [-0.45, 0.45]) S.eye(x + r * Math.cos(yaw + a), y + r * Math.sin(yaw + a), z, opt.shut);
      const mx = x + r * 0.92 * c, my = y + r * 0.92 * s, mz = z - r * 0.48;
      const open = opt.mouth || 0;
      S.decal(mx, my, mz, open > 1 ? [".KK.", "KRRK", ".KK."] : open === 1 ? ["RR", "RR"] : ["R..R", ".RR."], { K: OUT, R: hex("#a3162a") }, 3);
      if (!opt.noBlush) for (const a of [-0.8, 0.8]) S.decal(x + r * 0.92 * Math.cos(yaw + a), y + r * 0.92 * Math.sin(yaw + a), z - r * 0.35, ["PP"], { P: hex("#ff7d74") }, 2.5);
    },
    steam(x, y, z, rise, t, seed) {
      const q0 = proj(x, y, z), c1 = hex("#e2e8f4"), c2 = hex("#a9b0cc");
      for (let j = 0; j < 2; j++) {
        const q = ((t + j * 24 + seed) % 48) / 48, top = q0[1] - q * rise;
        const n = q < 0.6 ? 6 : q < 0.85 ? 4 : 2;
        for (let i = 0; i < n; i++) {
          const sx = q0[0] + Math.round(2 * Math.sin((top - i) * 0.55 + seed));
          S.px(sx, top - i, c1); S.px(sx + 1, top - i, c2);
        }
      }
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let flatCut = false;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < (-B - sq) / A) return false; if (v < s) { s = v; flatCut = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (flatCut) { hnx = q[0]; hny = q[1]; hnz = q[2]; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; posts = []; curM = null; curT = null;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let i = size; i < len - size; i++) {
      if (!col[i]) { px[i] = 0; continue; }
      const d = dep[i] + 6, o = oid[i];
      px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
        (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of posts) {
      if (q[0] === 0) {
        for (let y = q[2]; y < q[2] + q[5]; y++) for (let x = q[1]; x < q[1] + q[4]; x++) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[3];
        }
      } else {
        const rows = q[3], map = q[4];
        for (let j = 0; j < rows.length; j++) for (let k = 0; k < rows[j].length; k++) {
          const c = map[rows[j][k]], x = q[1] + k, y = q[2] + j;
          if (c === undefined || x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const i = y * size + x;
          if (col[i] && dep[i] <= q[5]) px[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#c07f3e"), rail = ramp("#99582c"), twine = ramp("#e0a862"), blue = ramp("#3b82d6"), thread = ramp("#66b8f0"), knot = ramp("#99582c");
  const holes = [];
  for (let i = -1; i <= 1; i++) holes.push([i * 6, -9, i * 6, 9]);
  for (let j = -1; j <= 1; j++) holes.push([-9, j * 6, 9, j * 6]);
  const order = [0, 3, 1, 4, 2, 5];

  function build(t, S) {
    const ph = t * TAU / N;
    const done = Math.floor(((t + 12) % N) / N * 8);
    const fixed = order.slice(0, Math.min(6, done)).map(i => holes[i]);
    for (const x of [-16, 16]) for (const y of [-13, 13]) S.box(x, y, 3, 1.6, 1.6, 4, rail);
    for (const x of [-16, 16]) S.box(x, 0, 7.5, 1.6, 14.5, 1.3, rail);
    S.box(0, 0, 7, 15, 13, 0.7, twine, (x, y) => {
      const gx = Math.abs(((x + 3) % 6 + 6) % 6 - 3) > 2.2, gy = Math.abs(((y + 3) % 6 + 6) % 6 - 3) > 2.2;
      if (Math.abs(x) < 9 && Math.abs(y) < 9) {
        for (const h of fixed) if (dseg(x, y, h[0], h[1], h[2], h[3]) < 0.75) return thread;
        return null;
      }
      return gx || gy ? twine : null;
    });
    for (let x = -12; x <= 12; x += 6) for (let y = -12; y <= 12; y += 6) {
      const inner = Math.abs(x) < 9 && Math.abs(y) < 9;
      if (inner && !fixed.some(h => dseg(x, y, h[0], h[1], h[2], h[3]) < 1)) continue;
      S.box(x, y, 7.4, 1.1, 1.1, 1, inner ? blue : knot);
    }
    const cur = holes[order[Math.min(done, 5)]];
    const dip = Math.round(2.5 * Math.sin(ph * 6));
    const tx = (cur[0] + cur[2]) / 2 + 2 - dip * 0.5, ty = (cur[1] + cur[3]) / 2, tz = 13 + dip;
    // 網針（舟形の平たい木針）
    const at = (l, w) => [tx + l * 0.34 - w * 0.94, ty - l * 0.94 - w * 0.34];
    S.chain([[cur[0], cur[1], 8], [(cur[0] + tx) / 2, (cur[1] + ty) / 2, 9], [tx, ty, tz]], 0.8, 0.8, thread);
    S.xf(Rx(-0.42), [tx, ty, tz]);
    S.vpr(tz - 1.4, tz + 1.4, [at(0, 0), at(7, -5), at(21, -5), at(27, 0), at(21, 5), at(7, 5)], wood, (x, y, z, nx, ny, nz) => {
      const dx = x - tx, dy = y - ty, l = dx * 0.34 - dy * 0.94, w = -dx * 0.94 - dy * 0.34;
      if (l > 10 && l < 22) return Math.floor((l + w * 0.5) / 2.4) % 2 ? blue : thread;
      if (nz > 0.5 && l > 3 && l < 9 && Math.abs(w) < 2.6 - Math.abs(l - 6) * 0.6) return rail;
      return wood;
    });
    const tip = S.proj(...at(27, 0), tz + 1.5);
    S.xf(null);
    S.spark(tip[0] - 1, tip[1] + 1, t % 24 < 8 ? 2 : 1, hex("#ffcb3d"), WHITE);
    if (done >= 6) {
      const a = S.proj(-6, 4, 10), b = S.proj(8, 8, 10);
      S.spark(a[0], a[1], 2, hex("#66b8f0"), WHITE);
      S.spark(b[0], b[1], 3, hex("#66b8f0"), WHITE);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return netting_needle_iso;
},
function(){
const surveyor_iso = (() => {
  // 測量士　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 38, OY = 56, K = 0.98;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.5)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], posts = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(pts, lo, hi, ax, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (const p of pts) { a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]); }
    const am = (a0 + a1) / 2, bm = (b0 + b1) / 2, m = (lo + hi) / 2;
    const c = ax === 0 ? [am, bm, m] : ax === 1 ? [am, m, bm] : [m, am, bm];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r: Math.hypot(a1 - a0, b1 - b0, hi - lo) / 2, mat, pat });
  }
  function proj(x, y, z) {
    let X = x, Y = y, Z = z;
    if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
    return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z)), X + Y + Z];
  }
  const S = {
    proj,
    xf(M, pivot) { // pivot を中心に回す（引数なしで解除）
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    roof(pl, c, r, mat, pat) { add(0, { pl, c, r, mat, pat }); }, // 面の式を直接指定する凸多面体
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 0, mat, pat); }, // 上へ伸びる多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // y方向の板（xz）
    spr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 2, mat, pat); }, // x方向の板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // cut=[a,b,c]：中心を通る面で切り、外向き(a,b,c)側を捨てる
      let q = null;
      if (cut) { const l = Math.hypot(cut[0], cut[1], cut[2]); q = [cut[0] / l, cut[1] / l, cut[2] / l]; q.push(q[0] * cx + q[1] * cy + q[2] * cz + (cut[3] || 0)); }
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut: q });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・脚・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 画面上の点（きらめき・湯気・紙片など、輪郭の外に重ねる）
    px(x, y, c, w, h) { posts.push([0, Math.round(x), Math.round(y), c, w || 1, h || 1]); },
    dot(x, y, z, c, w, h) { const q = proj(x, y, z); S.px(q[0], q[1], c, w, h); },
    spark(x, y, r, c1, c2) {
      const a = c1 || WHITE, b = c2 || a;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? a : b;
        S.px(x + k, y, c); S.px(x, y + k, c);
      }
    },
    // 立体の表面に貼る小さな絵（手前に別の立体があれば隠れる）
    decal(x, y, z, rows, map, tol) {
      const q = proj(x, y, z);
      posts.push([1, q[0] - (rows[0].length >> 1), q[1] - (rows.length >> 1), rows, map, q[2] + (tol || 3)]);
    },
    eye(x, y, z, shut, tol) {
      const q = proj(x, y, z);
      posts.push([1, q[0] - 1, q[1] - 1, shut ? ["..", "KK"] : ["WK", "KK", "KK"], { K: OUT, W: WHITE }, q[2] + (tol || 3)]);
    },
    // yaw の向きを向いた頭（0=右下向き、π/2=左下向き）
    head(x, y, z, r, yaw, skin, hair, o) {
      const opt = o || {}, c = Math.cos(yaw), s = Math.sin(yaw);
      S.ell(x, y, z, r, r, r, skin, hair ? (lx, ly, lz) => {
        const front = (lx - x) * c + (ly - y) * s, up = lz - z;
        return up > r * (opt.brow || 0.52) || front < -r * 0.1 || (up > r * 0.1 && front < r * 0.35) ? hair : skin;
      } : null);
      for (const a of [-0.45, 0.45]) S.eye(x + r * Math.cos(yaw + a), y + r * Math.sin(yaw + a), z, opt.shut);
      const mx = x + r * 0.92 * c, my = y + r * 0.92 * s, mz = z - r * 0.48;
      const open = opt.mouth || 0;
      S.decal(mx, my, mz, open > 1 ? [".KK.", "KRRK", ".KK."] : open === 1 ? ["RR", "RR"] : ["R..R", ".RR."], { K: OUT, R: hex("#a3162a") }, 3);
      if (!opt.noBlush) for (const a of [-0.8, 0.8]) S.decal(x + r * 0.92 * Math.cos(yaw + a), y + r * 0.92 * Math.sin(yaw + a), z - r * 0.35, ["PP"], { P: hex("#ff7d74") }, 2.5);
    },
    steam(x, y, z, rise, t, seed) {
      const q0 = proj(x, y, z), c1 = hex("#e2e8f4"), c2 = hex("#a9b0cc");
      for (let j = 0; j < 2; j++) {
        const q = ((t + j * 24 + seed) % 48) / 48, top = q0[1] - q * rise;
        const n = q < 0.6 ? 6 : q < 0.85 ? 4 : 2;
        for (let i = 0; i < n; i++) {
          const sx = q0[0] + Math.round(2 * Math.sin((top - i) * 0.55 + seed));
          S.px(sx, top - i, c1); S.px(sx + 1, top - i, c2);
        }
      }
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let flatCut = false;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < (-B - sq) / A) return false; if (v < s) { s = v; flatCut = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (flatCut) { hnx = q[0]; hny = q[1]; hnz = q[2]; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; posts = []; curM = null; curT = null;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let i = size; i < len - size; i++) {
      if (!col[i]) { px[i] = 0; continue; }
      const d = dep[i] + 6, o = oid[i];
      px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
        (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of posts) {
      if (q[0] === 0) {
        for (let y = q[2]; y < q[2] + q[5]; y++) for (let x = q[1]; x < q[1] + q[4]; x++) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[3];
        }
      } else {
        const rows = q[3], map = q[4];
        for (let j = 0; j < rows.length; j++) for (let k = 0; k < rows[j].length; k++) {
          const c = map[rows[j][k]], x = q[1] + k, y = q[2] + j;
          if (c === undefined || x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const i = y * size + x;
          if (col[i] && dep[i] <= q[5]) px[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const vest = ramp("#ff9c32"), stripe = ramp("#e2e8f4"), pants = ramp("#2c4fa8"), boot = ramp("#6b3a22");
  const skin = ramp("#f5b88a", 0.4), hair = ramp("#6b3a22"), hat = ramp("#ffcb3d"), inst = ramp("#ffcb3d"), metal = ramp("#62647f"), wood = ramp("#c07f3e");
  const red = ramp("#d02432"), white = ramp("#e8e4ee"), lens = ramp("#3b82d6"), grass = ramp("#62a84c"), soil = ramp("#99582c");

  function build(t, S) {
    const ph = t * TAU / N;
    const bob = t % 24 < 12 ? 0 : 1;
    S.box(2, 0, -2, 19, 8, 2, soil, (x, y, z, nx, ny, nz) => (nz > 0.5 || z > -1 ? grass : soil));
    // 標尺（赤白の棒）
    S.box(18, -1, 19, 1.8, 1.8, 19, white, (x, y, z) => (Math.floor(z / 5) % 2 ? red : white));
    const g = S.proj(19.8, 0.8, 36 - (t % 24) * 1.4);
    S.spark(g[0], g[1], t % 8 < 4 ? 3 : 2, hex("#ffcb3d"), WHITE);
    // 三脚と望遠器械
    for (const [fx, fy] of [[1, 6], [13, 2], [2, -6]]) S.chain([[fx, fy, 1], [5, 0, 17]], 1.1, 1.3, wood);
    S.cyl(5, 0, 17, 19.5, 3.4, 3.4, metal);
    S.box(5, 0, 23.5, 3.6, 3, 4, inst);
    S.box(10, 0, 24, 2.4, 1.8, 1.8, metal);
    S.ell(12.4, 0, 24, 1.4, 1.9, 1.9, lens);
    S.box(0.8, 0, 24.5, 1.6, 1.4, 1.4, metal);
    S.cyl(5, 0, 27, 29.5, 1.6, 1.2, metal);
    // 技師
    for (const s of [-1, 1]) {
      S.chain([[-13, s * 3.2, 14], [-13, s * 3.8, 3]], 2.8, 2.4, pants);
      S.ell(-11.6, s * 3.8, 1.6, 3.8, 2.6, 2, boot);
    }
    S.box(-12, 0, 21 - bob * 0.5, 4, 5.6, 7.4, vest, (x, y, z) => {
      const zz = z + bob * 0.5;
      if ((zz > 16 && zz < 18) || (zz > 21 && zz < 22.6)) return stripe;
      return Math.abs(y) < 1 && x > -9 ? stripe : vest;
    });
    // 覗きこむ腕
    S.chain([[-10, -6, 26 - bob], [-4, -7, 19], [0.5, -2.4, 24]], 2.3, 1.9, vest);
    S.ell(0.6, -2.2, 24, 2, 2, 2, skin);
    // 合図する腕
    const wave = 3 * Math.sin(ph * 4);
    S.chain([[-12, 6.5, 26 - bob], [-13, 12, 27], [-13 + wave * 0.5, 12.5 + wave, 36]], 2.3, 1.8, vest);
    S.ell(-13 + wave * 0.6, 12.5 + wave * 1.2, 39, 2.6, 2.6, 2.8, skin);
    S.head(-10.5, 0, 35 - bob, 7, 0.15, skin, hair, { shut: t % 48 > 30 && t % 48 < 34, mouth: 0 });
    S.ell(-10.5, 0, 39 - bob, 8, 8, 6.2, hat, null, [0, 0, -1, -0.5]);
    S.cyl(-10, 0, 39 - bob, 40.4 - bob, 9.2, 9.2, hat);
    if (t % 12 < 6) {
      const q = S.proj(-13, 17, 41);
      for (const [dx, dy] of [[-2, 0], [-3, -1], [-1, -4], [-1, -5]]) S.px(q[0] + dx, q[1] + dy, hex("#cf8d1e"));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return surveyor_iso;
},
function(){
const ventriloquist_iso = (() => {
  // 腹話術師と相棒人形　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 44, OY = 63, K = 1;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.5)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], posts = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(pts, lo, hi, ax, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (const p of pts) { a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]); }
    const am = (a0 + a1) / 2, bm = (b0 + b1) / 2, m = (lo + hi) / 2;
    const c = ax === 0 ? [am, bm, m] : ax === 1 ? [am, m, bm] : [m, am, bm];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r: Math.hypot(a1 - a0, b1 - b0, hi - lo) / 2, mat, pat });
  }
  function proj(x, y, z) {
    let X = x, Y = y, Z = z;
    if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
    return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z)), X + Y + Z];
  }
  const S = {
    proj,
    xf(M, pivot) { // pivot を中心に回す（引数なしで解除）
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    roof(pl, c, r, mat, pat) { add(0, { pl, c, r, mat, pat }); }, // 面の式を直接指定する凸多面体
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 0, mat, pat); }, // 上へ伸びる多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // y方向の板（xz）
    spr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 2, mat, pat); }, // x方向の板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // cut=[a,b,c]：中心を通る面で切り、外向き(a,b,c)側を捨てる
      let q = null;
      if (cut) { const l = Math.hypot(cut[0], cut[1], cut[2]); q = [cut[0] / l, cut[1] / l, cut[2] / l]; q.push(q[0] * cx + q[1] * cy + q[2] * cz + (cut[3] || 0)); }
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut: q });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・脚・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 画面上の点（きらめき・湯気・紙片など、輪郭の外に重ねる）
    px(x, y, c, w, h) { posts.push([0, Math.round(x), Math.round(y), c, w || 1, h || 1]); },
    dot(x, y, z, c, w, h) { const q = proj(x, y, z); S.px(q[0], q[1], c, w, h); },
    spark(x, y, r, c1, c2) {
      const a = c1 || WHITE, b = c2 || a;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? a : b;
        S.px(x + k, y, c); S.px(x, y + k, c);
      }
    },
    // 立体の表面に貼る小さな絵（手前に別の立体があれば隠れる）
    decal(x, y, z, rows, map, tol) {
      const q = proj(x, y, z);
      posts.push([1, q[0] - (rows[0].length >> 1), q[1] - (rows.length >> 1), rows, map, q[2] + (tol || 3)]);
    },
    eye(x, y, z, shut, tol) {
      const q = proj(x, y, z);
      posts.push([1, q[0] - 1, q[1] - 1, shut ? ["..", "KK"] : ["WK", "KK", "KK"], { K: OUT, W: WHITE }, q[2] + (tol || 3)]);
    },
    // yaw の向きを向いた頭（0=右下向き、π/2=左下向き）
    head(x, y, z, r, yaw, skin, hair, o) {
      const opt = o || {}, c = Math.cos(yaw), s = Math.sin(yaw);
      S.ell(x, y, z, r, r, r, skin, hair ? (lx, ly, lz) => {
        const front = (lx - x) * c + (ly - y) * s, up = lz - z;
        return up > r * (opt.brow || 0.52) || front < -r * 0.1 || (up > r * 0.1 && front < r * 0.35) ? hair : skin;
      } : null);
      for (const a of [-0.45, 0.45]) S.eye(x + r * Math.cos(yaw + a), y + r * Math.sin(yaw + a), z, opt.shut);
      const mx = x + r * 0.92 * c, my = y + r * 0.92 * s, mz = z - r * 0.48;
      const open = opt.mouth || 0;
      S.decal(mx, my, mz, open > 1 ? [".KK.", "KRRK", ".KK."] : open === 1 ? ["RR", "RR"] : ["R..R", ".RR."], { K: OUT, R: hex("#a3162a") }, 3);
      if (!opt.noBlush) for (const a of [-0.8, 0.8]) S.decal(x + r * 0.92 * Math.cos(yaw + a), y + r * 0.92 * Math.sin(yaw + a), z - r * 0.35, ["PP"], { P: hex("#ff7d74") }, 2.5);
    },
    steam(x, y, z, rise, t, seed) {
      const q0 = proj(x, y, z), c1 = hex("#e2e8f4"), c2 = hex("#a9b0cc");
      for (let j = 0; j < 2; j++) {
        const q = ((t + j * 24 + seed) % 48) / 48, top = q0[1] - q * rise;
        const n = q < 0.6 ? 6 : q < 0.85 ? 4 : 2;
        for (let i = 0; i < n; i++) {
          const sx = q0[0] + Math.round(2 * Math.sin((top - i) * 0.55 + seed));
          S.px(sx, top - i, c1); S.px(sx + 1, top - i, c2);
        }
      }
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let flatCut = false;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < (-B - sq) / A) return false; if (v < s) { s = v; flatCut = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (flatCut) { hnx = q[0]; hny = q[1]; hnz = q[2]; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; posts = []; curM = null; curT = null;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let i = size; i < len - size; i++) {
      if (!col[i]) { px[i] = 0; continue; }
      const d = dep[i] + 6, o = oid[i];
      px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
        (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of posts) {
      if (q[0] === 0) {
        for (let y = q[2]; y < q[2] + q[5]; y++) for (let x = q[1]; x < q[1] + q[4]; x++) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[3];
        }
      } else {
        const rows = q[3], map = q[4];
        for (let j = 0; j < rows.length; j++) for (let k = 0; k < rows[j].length; k++) {
          const c = map[rows[j][k]], x = q[1] + k, y = q[2] + j;
          if (c === undefined || x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const i = y * size + x;
          if (col[i] && dep[i] <= q[5]) px[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const suit = ramp("#7b3fa8"), shirt = ramp("#fff0de"), tie = ramp("#d02432"), pants = ramp("#4a4668"), shoe = ramp("#6b3a22");
  const skin = ramp("#f5b88a", 0.4), hair = ramp("#99582c"), chair = ramp("#c07f3e"), legw = ramp("#99582c");
  const doll = ramp("#e8b470", 0.45), dhair = ramp("#e4701a"), green = ramp("#33994a"), brown = ramp("#7a4a2a"), dshoe = ramp("#d02432"), gold = ramp("#ffcb3d");

  function build(t, S) {
    const ph = t * TAU / N;
    const look = t >= 16 && t < 32;
    const talking = !(t >= 22 && t < 28);
    const jaw = talking ? [0, 2, 3, 1][Math.floor(t / 2) % 4] : 0;
    const tilt = 1.2 * Math.sin(ph * 2);
    // 丸太椅子
    for (const x of [-15, -3]) for (const y of [-8, 2]) S.cyl(x, y, 0, 11, 1.4, 1.4, legw);
    S.box(-9, -3, 12, 8, 7, 1.6, chair);
    // 芸人の脚
    for (const x of [-12.5, -5.5]) {
      S.chain([[x, -2, 16], [x, 8, 15.5], [x, 9, 3]], 3, 2.4, pants);
      S.ell(x, 11, 1.8, 2.8, 4.2, 2.2, shoe);
    }
    // 胴
    S.cyl(-9, -3, 14, 30, 7.6, 6, suit, (x, y, z) => {
      const u = x + 9;
      return y > -3 && Math.abs(u) < (z - 16) * 0.32 ? shirt : suit;
    });
    S.ell(-11.3, 3.6, 29, 2.4, 1.2, 1.9, tie);
    S.ell(-6.7, 3.6, 29, 2.4, 1.2, 1.9, tie);
    S.ell(-9, 4, 29, 1.3, 1.2, 1.3, tie);
    S.head(-9, -2, 39, 8.6, look ? 0.5 : 1.45, skin, hair, { shut: t % 48 === 8 || t % 48 === 9 });
    S.ell(-9.6, -3, 45.5, 8, 8, 4, hair);
    // 支える腕
    S.chain([[-3.5, -3, 27], [3, -3, 19], [8, 1, 22]], 2.6, 2.2, suit);
    S.chain([[-15, -3, 27], [-17.5, 2, 20], [-13, 6, 17]], 2.6, 2.2, suit);
    S.ell(-12.6, 6.6, 17, 2.2, 2.2, 2.2, skin);
    // 人形
    for (const x of [5, 11]) {
      S.chain([[x, 5, 16], [x, 10, 15], [x + 0.4, 11, 8]], 2.2, 1.9, brown);
      S.ell(x + 0.4, 12.4, 6.5, 2.4, 3.4, 2, dshoe);
    }
    S.cyl(8, 3, 15, 25, 5.4, 4, green, (x, y) => (Math.abs(x - 8) < 0.9 && y > 3 ? gold : green));
    S.chain([[12, 3, 23], [16, 5, 20], [17, 7, 17]], 2, 1.6, green);
    S.ell(17.2, 7.6, 16, 2, 2, 2, doll);
    const hx = 9 + tilt, hy = 4;
    const yaw = look ? 2.35 : 1.3;
    S.head(hx, hy, 33, 8, yaw, doll, dhair, { mouth: 0, brow: 0.62 });
    S.ell(hx - 1, hy - 1.6, 38.6, 7.6, 7.6, 4.4, dhair);
    S.ell(hx + 3, hy + 1, 41, 3.4, 3.4, 2.6, dhair);
    // ぱくぱく動く下あご
    const mx = hx + 7.6 * Math.cos(yaw), my = hy + 7.6 * Math.sin(yaw);
    const q = S.proj(mx, my, 29);
    const map = { K: OUT, R: hex("#a3162a"), J: hex("#e8b470"), L: hex("#99582c") };
    const rows = ["RRRRR"];
    for (let i = 0; i < jaw; i++) rows.push("LKKKL");
    rows.push("LJJJL", ".LLL.");
    for (let i = 0; i < rows.length; i++) S.decal(mx, my, 29 - i + Math.floor(rows.length / 2), [rows[i]], map, 4);
    if (talking && t % 8 < 5) {
      const c = hex("#66b8f0");
      for (const [dx, dy] of [[14, -7], [15, -8], [15, -3], [16, -3], [14, 1], [15, 2]]) S.px(q[0] + dx, q[1] + dy, c, 1, 1);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return ventriloquist_iso;
},
function(){
const samba_dancer_iso = (() => {
  // 祝祭のサンバダンサー　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 59, K = 0.89;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.5)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], posts = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(pts, lo, hi, ax, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (const p of pts) { a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]); }
    const am = (a0 + a1) / 2, bm = (b0 + b1) / 2, m = (lo + hi) / 2;
    const c = ax === 0 ? [am, bm, m] : ax === 1 ? [am, m, bm] : [m, am, bm];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r: Math.hypot(a1 - a0, b1 - b0, hi - lo) / 2, mat, pat });
  }
  function proj(x, y, z) {
    let X = x, Y = y, Z = z;
    if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
    return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z)), X + Y + Z];
  }
  const S = {
    proj,
    xf(M, pivot) { // pivot を中心に回す（引数なしで解除）
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    roof(pl, c, r, mat, pat) { add(0, { pl, c, r, mat, pat }); }, // 面の式を直接指定する凸多面体
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 0, mat, pat); }, // 上へ伸びる多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // y方向の板（xz）
    spr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 2, mat, pat); }, // x方向の板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // cut=[a,b,c]：中心を通る面で切り、外向き(a,b,c)側を捨てる
      let q = null;
      if (cut) { const l = Math.hypot(cut[0], cut[1], cut[2]); q = [cut[0] / l, cut[1] / l, cut[2] / l]; q.push(q[0] * cx + q[1] * cy + q[2] * cz + (cut[3] || 0)); }
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut: q });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・脚・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 画面上の点（きらめき・湯気・紙片など、輪郭の外に重ねる）
    px(x, y, c, w, h) { posts.push([0, Math.round(x), Math.round(y), c, w || 1, h || 1]); },
    dot(x, y, z, c, w, h) { const q = proj(x, y, z); S.px(q[0], q[1], c, w, h); },
    spark(x, y, r, c1, c2) {
      const a = c1 || WHITE, b = c2 || a;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? a : b;
        S.px(x + k, y, c); S.px(x, y + k, c);
      }
    },
    // 立体の表面に貼る小さな絵（手前に別の立体があれば隠れる）
    decal(x, y, z, rows, map, tol) {
      const q = proj(x, y, z);
      posts.push([1, q[0] - (rows[0].length >> 1), q[1] - (rows.length >> 1), rows, map, q[2] + (tol || 3)]);
    },
    eye(x, y, z, shut, tol) {
      const q = proj(x, y, z);
      posts.push([1, q[0] - 1, q[1] - 1, shut ? ["..", "KK"] : ["WK", "KK", "KK"], { K: OUT, W: WHITE }, q[2] + (tol || 3)]);
    },
    // yaw の向きを向いた頭（0=右下向き、π/2=左下向き）
    head(x, y, z, r, yaw, skin, hair, o) {
      const opt = o || {}, c = Math.cos(yaw), s = Math.sin(yaw);
      S.ell(x, y, z, r, r, r, skin, hair ? (lx, ly, lz) => {
        const front = (lx - x) * c + (ly - y) * s, up = lz - z;
        return up > r * (opt.brow || 0.52) || front < -r * 0.1 || (up > r * 0.1 && front < r * 0.35) ? hair : skin;
      } : null);
      for (const a of [-0.45, 0.45]) S.eye(x + r * Math.cos(yaw + a), y + r * Math.sin(yaw + a), z, opt.shut);
      const mx = x + r * 0.92 * c, my = y + r * 0.92 * s, mz = z - r * 0.48;
      const open = opt.mouth || 0;
      S.decal(mx, my, mz, open > 1 ? [".KK.", "KRRK", ".KK."] : open === 1 ? ["RR", "RR"] : ["R..R", ".RR."], { K: OUT, R: hex("#a3162a") }, 3);
      if (!opt.noBlush) for (const a of [-0.8, 0.8]) S.decal(x + r * 0.92 * Math.cos(yaw + a), y + r * 0.92 * Math.sin(yaw + a), z - r * 0.35, ["PP"], { P: hex("#ff7d74") }, 2.5);
    },
    steam(x, y, z, rise, t, seed) {
      const q0 = proj(x, y, z), c1 = hex("#e2e8f4"), c2 = hex("#a9b0cc");
      for (let j = 0; j < 2; j++) {
        const q = ((t + j * 24 + seed) % 48) / 48, top = q0[1] - q * rise;
        const n = q < 0.6 ? 6 : q < 0.85 ? 4 : 2;
        for (let i = 0; i < n; i++) {
          const sx = q0[0] + Math.round(2 * Math.sin((top - i) * 0.55 + seed));
          S.px(sx, top - i, c1); S.px(sx + 1, top - i, c2);
        }
      }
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let flatCut = false;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < (-B - sq) / A) return false; if (v < s) { s = v; flatCut = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (flatCut) { hnx = q[0]; hny = q[1]; hnz = q[2]; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; posts = []; curM = null; curT = null;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let i = size; i < len - size; i++) {
      if (!col[i]) { px[i] = 0; continue; }
      const d = dep[i] + 6, o = oid[i];
      px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
        (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of posts) {
      if (q[0] === 0) {
        for (let y = q[2]; y < q[2] + q[5]; y++) for (let x = q[1]; x < q[1] + q[4]; x++) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[3];
        }
      } else {
        const rows = q[3], map = q[4];
        for (let j = 0; j < rows.length; j++) for (let k = 0; k < rows[j].length; k++) {
          const c = map[rows[j][k]], x = q[1] + k, y = q[2] + j;
          if (c === undefined || x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const i = y * size + x;
          if (col[i] && dep[i] <= q[5]) px[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const skin = ramp("#d98c62", 0.45), hair = ramp("#5a3020"), gold = ramp("#ffcb3d"), pink = ramp("#ff72aa"), red = ramp("#d02432"), stage = ramp("#7b3fa8"), stageTop = ramp("#b56ad8");
  const feathers = ["#d02432", "#e4701a", "#ffcb3d", "#33994a", "#1f9a96", "#3b82d6", "#b56ad8", "#ff72aa", "#d02432"].map(h => ramp(h));
  const tips = flat("#fff5e0");

  function build(t, S) {
    const ph = t * TAU / N;
    const hip = 2.6 * Math.sin(ph * 3);
    const hop = Math.abs(Math.cos(ph * 3)) > 0.7 ? 1 : 0;
    S.cyl(0, 0, -4, 0, 17, 17, stage, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.hypot(x, y) > 14 ? gold : stageTop) : stage));
    // 背の羽根飾り（扇形）
    const bz = 30 - hop;
    for (let i = 0; i < 9; i++) {
      const a = (-22 + 28 * i) * Math.PI / 180 + 0.08 * Math.sin(ph * 3 + i * 0.8);
      const L = i % 2 ? 23 : 21;
      const dx = Math.cos(a) * 0.82, dy = -Math.cos(a) * 0.62, dz = Math.sin(a);
      const at = k => [dx * k, -5 + dy * k, bz + dz * k];
      S.chain([at(7), at(L * 0.65)], 1.4, 3, feathers[i]);
      S.chain([at(L * 0.65), at(L)], 3.2, 2.2, feathers[i]);
      const e = at(L + 1);
      S.ell(e[0], e[1], e[2], 1.4, 1.4, 1.4, tips);
    }
    // 脚
    for (const s of [-1, 1]) {
      const lift = (s < 0 ? hip > 1.2 : hip < -1.2) ? 4 : 0;
      S.chain([[s * 3 + hip, 0, 19], [s * 4.2, 2 + lift * 0.5, 11 + lift * 0.6], [s * 4.6, 1 + lift, 2 + lift]], 2.8, 1.6, skin);
      S.ell(s * 4.8, 2.6 + lift, 1.6 + lift, 2.2, 3.2, 1.8, gold);
    }
    // 腰まわり（金の房飾り）
    S.cyl(hip, 0, 17, 22, 7.4, 4.6, gold, (x, y, z) => (z > 20.8 ? pink : gold));
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12, sw = Math.sin(ph * 3 - 1 + i * 0.5);
      S.chain([[hip + Math.cos(a) * 6.8, Math.sin(a) * 6.8, 18], [hip + Math.cos(a) * 8 + sw, Math.sin(a) * 8, 13 + (i % 2)]], 0.9, 0.8, i % 2 ? pink : gold);
    }
    S.ell(hip, 6, 20.5, 2, 2, 2, red);
    // 胴
    S.cyl(hip * 0.4, 0, 22, 31 - hop, 3.6, 4.8, skin);
    for (const s of [-1, 1]) S.ell(s * 2.6 + hip * 0.3, 3, 28 - hop, 2.9, 2.6, 2.6, pink);
    // 腕
    const arm = 3 * Math.sin(ph * 3 + 1);
    for (const s of [-1, 1]) {
      const a = s * arm;
      S.chain([[s * 4.5, 0, 29 - hop], [s * 11, 2, 26 + a * 0.4], [s * 14.5, 2, 33 + a]], 2, 1.6, skin);
      S.ell(s * 14.8, 2, 34 + a, 2.1, 2.1, 2.1, skin);
      S.ell(s * 13.2, 2, 30.5 + a, 2, 2, 1.3, gold);
    }
    // 頭と冠
    S.head(0, 1, 37 - hop, 7.2, 1.3, skin, hair, { shut: t % 24 > 19, mouth: 1 });
    S.cyl(0, 0, 42.5 - hop, 44.5 - hop, 5.4, 4.6, gold);
    S.ell(0, 3.5, 45 - hop, 2.4, 2.2, 2.6, red);
    S.decal(0, 6, 45.6 - hop, ["W"], { W: WHITE }, 4);
    for (const s of [-1, 1]) S.ell(s * 7, 1.5, 34 - hop, 1.3, 1.3, 1.6, gold);
    // 紙片
    const conf = ["#ff72aa", "#3b82d6", "#ffcb3d", "#62c454", "#b56ad8", "#ff9c32"].map(hex);
    for (let i = 0; i < 12; i++) {
      const x = 7 + (i * 23) % 66, y = 8 + Math.floor((i * 17 + t * (i % 2 ? 1 : 2) * 56 / 48) % 56);
      const xx = x + Math.round(Math.sin(ph * 2 + i));
      S.px(xx, y, conf[i % 6]);
      S.px(xx + ((t + i) % 8 < 4 ? 1 : 0), y + 1, conf[i % 6]);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return samba_dancer_iso;
},
function(){
const voice_actor_iso = (() => {
  // 収録中の声優　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 41, OY = 56, K = 0.92;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.5)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], posts = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(pts, lo, hi, ax, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (const p of pts) { a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]); }
    const am = (a0 + a1) / 2, bm = (b0 + b1) / 2, m = (lo + hi) / 2;
    const c = ax === 0 ? [am, bm, m] : ax === 1 ? [am, m, bm] : [m, am, bm];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r: Math.hypot(a1 - a0, b1 - b0, hi - lo) / 2, mat, pat });
  }
  function proj(x, y, z) {
    let X = x, Y = y, Z = z;
    if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
    return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z)), X + Y + Z];
  }
  const S = {
    proj,
    xf(M, pivot) { // pivot を中心に回す（引数なしで解除）
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    roof(pl, c, r, mat, pat) { add(0, { pl, c, r, mat, pat }); }, // 面の式を直接指定する凸多面体
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 0, mat, pat); }, // 上へ伸びる多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // y方向の板（xz）
    spr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 2, mat, pat); }, // x方向の板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // cut=[a,b,c]：中心を通る面で切り、外向き(a,b,c)側を捨てる
      let q = null;
      if (cut) { const l = Math.hypot(cut[0], cut[1], cut[2]); q = [cut[0] / l, cut[1] / l, cut[2] / l]; q.push(q[0] * cx + q[1] * cy + q[2] * cz + (cut[3] || 0)); }
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut: q });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・脚・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 画面上の点（きらめき・湯気・紙片など、輪郭の外に重ねる）
    px(x, y, c, w, h) { posts.push([0, Math.round(x), Math.round(y), c, w || 1, h || 1]); },
    dot(x, y, z, c, w, h) { const q = proj(x, y, z); S.px(q[0], q[1], c, w, h); },
    spark(x, y, r, c1, c2) {
      const a = c1 || WHITE, b = c2 || a;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? a : b;
        S.px(x + k, y, c); S.px(x, y + k, c);
      }
    },
    // 立体の表面に貼る小さな絵（手前に別の立体があれば隠れる）
    decal(x, y, z, rows, map, tol) {
      const q = proj(x, y, z);
      posts.push([1, q[0] - (rows[0].length >> 1), q[1] - (rows.length >> 1), rows, map, q[2] + (tol || 3)]);
    },
    eye(x, y, z, shut, tol) {
      const q = proj(x, y, z);
      posts.push([1, q[0] - 1, q[1] - 1, shut ? ["..", "KK"] : ["WK", "KK", "KK"], { K: OUT, W: WHITE }, q[2] + (tol || 3)]);
    },
    // yaw の向きを向いた頭（0=右下向き、π/2=左下向き）
    head(x, y, z, r, yaw, skin, hair, o) {
      const opt = o || {}, c = Math.cos(yaw), s = Math.sin(yaw);
      S.ell(x, y, z, r, r, r, skin, hair ? (lx, ly, lz) => {
        const front = (lx - x) * c + (ly - y) * s, up = lz - z;
        return up > r * (opt.brow || 0.52) || front < -r * 0.1 || (up > r * 0.1 && front < r * 0.35) ? hair : skin;
      } : null);
      for (const a of [-0.45, 0.45]) S.eye(x + r * Math.cos(yaw + a), y + r * Math.sin(yaw + a), z, opt.shut);
      const mx = x + r * 0.92 * c, my = y + r * 0.92 * s, mz = z - r * 0.48;
      const open = opt.mouth || 0;
      S.decal(mx, my, mz, open > 1 ? [".KK.", "KRRK", ".KK."] : open === 1 ? ["RR", "RR"] : ["R..R", ".RR."], { K: OUT, R: hex("#a3162a") }, 3);
      if (!opt.noBlush) for (const a of [-0.8, 0.8]) S.decal(x + r * 0.92 * Math.cos(yaw + a), y + r * 0.92 * Math.sin(yaw + a), z - r * 0.35, ["PP"], { P: hex("#ff7d74") }, 2.5);
    },
    steam(x, y, z, rise, t, seed) {
      const q0 = proj(x, y, z), c1 = hex("#e2e8f4"), c2 = hex("#a9b0cc");
      for (let j = 0; j < 2; j++) {
        const q = ((t + j * 24 + seed) % 48) / 48, top = q0[1] - q * rise;
        const n = q < 0.6 ? 6 : q < 0.85 ? 4 : 2;
        for (let i = 0; i < n; i++) {
          const sx = q0[0] + Math.round(2 * Math.sin((top - i) * 0.55 + seed));
          S.px(sx, top - i, c1); S.px(sx + 1, top - i, c2);
        }
      }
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let flatCut = false;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < (-B - sq) / A) return false; if (v < s) { s = v; flatCut = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (flatCut) { hnx = q[0]; hny = q[1]; hnz = q[2]; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; posts = []; curM = null; curT = null;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let i = size; i < len - size; i++) {
      if (!col[i]) { px[i] = 0; continue; }
      const d = dep[i] + 6, o = oid[i];
      px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
        (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of posts) {
      if (q[0] === 0) {
        for (let y = q[2]; y < q[2] + q[5]; y++) for (let x = q[1]; x < q[1] + q[4]; x++) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[3];
        }
      } else {
        const rows = q[3], map = q[4];
        for (let j = 0; j < rows.length; j++) for (let k = 0; k < rows[j].length; k++) {
          const c = map[rows[j][k]], x = q[1] + k, y = q[2] + j;
          if (c === undefined || x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const i = y * size + x;
          if (col[i] && dep[i] <= q[5]) px[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const skin = ramp("#f5b88a", 0.4), hair = ramp("#6b3a22"), shirt = ramp("#1f9a96"), pants = ramp("#4a4668"), paper = ramp("#fff0de", 0.4);
  const metal = ramp("#8e93ac"), dark = ramp("#4a4668"), phones = ramp("#d02432"), floorc = ramp("#62647f"), lampOn = ramp("#ff6a58", 0.3), lampOff = ramp("#6e0f1e"), seat = ramp("#99582c");

  function build(t, S) {
    const ph = t * TAU / N;
    const mouth = [1, 2, 2, 1, 0, 1, 2, 2][Math.floor(t / 3) % 8];
    const bob = Math.sin(ph * 2) > 0.4 ? 1 : 0;
    const lit = t % 16 < 11;
    S.box(0, 0, -1.5, 18, 13, 1.5, floorc);
    // 収録中の赤い灯
    S.cyl(-14, -9, 0, 33, 1, 1, dark);
    S.box(-14, -9, 34, 3.2, 3.2, 1.6, dark);
    S.ell(-14, -9, 37.5, 3.6, 3.6, 3.8, lit ? lampOn : lampOff, null, [0, 0, -1, 1.5]);
    if (lit) {
      const q = S.proj(-14, -9, 38);
      for (const [dx, dy] of [[0, -7], [0, -8], [-7, -2], [-8, -3], [7, -3], [8, -4], [-5, -6], [5, -6]]) S.px(q[0] + dx, q[1] + dy, hex("#ff6a58"));
    }
    // 椅子と体
    S.cyl(-5, 0, 0, 9, 1.6, 1.6, dark);
    S.cyl(-5, 0, 9, 11.5, 6.5, 6.5, seat);
    for (const s of [-1, 1]) {
      S.chain([[-5, s * 3.4, 14], [3, s * 3.8, 14], [4, s * 3.8, 3]], 2.8, 2.3, pants);
      S.ell(5.6, s * 3.8, 2, 3.8, 2.4, 2, dark);
    }
    S.cyl(-5, 0, 13, 28, 7.2, 5.6, shirt);
    // 頭
    S.head(-4, 0, 37 - bob, 9, 0.45, skin, hair, { shut: mouth === 2 && t % 24 < 9, mouth });
    S.ell(-5.4, 0, 43 - bob, 8.6, 8.8, 4.4, hair);
    // ヘッドホン
    const band = [];
    for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8; band.push([-5, Math.cos(a) * 10.4, 37 - bob + Math.sin(a) * 11.6]); }
    S.chain(band, 1.5, 1.5, dark);
    for (const s of [-1, 1]) {
      S.ell(-5, s * 9.6, 36 - bob, 4, 2.6, 5, phones);
      S.ell(-5, s * 11.6, 36 - bob, 2.2, 1.4, 3, metal);
    }
    // 吊りマイクと風防
    S.chain([[9, -17, 0], [9, -17, 48], [9, -10, 45]], 1.1, 1.1, metal);
    S.cyl(9, -10, 32, 45, 2.8, 2.8, metal, (x, y, z) => (Math.floor(z) % 3 === 0 && z > 36 ? dark : metal));
    S.ell(9, -10, 32, 2.8, 2.8, 2, dark);
    const ring = [];
    for (let i = 0; i <= 14; i++) { const a = TAU * i / 14; ring.push([8.5, -4.5 + Math.cos(a) * 4, 29 + Math.sin(a) * 4]); }
    S.chain(ring, 0.9, 0.9, dark);
    S.spr(8.3, 8.8, [[-8, 27], [-4.5, 25.6], [-1, 27], [-0.6, 29], [-1, 31], [-4.5, 32.4], [-8, 31], [-8.4, 29]], dark, (x, y, z) => ((Math.floor(y) + Math.floor(z)) % 2 ? dark : null));
    // 台本と手
    const tip = Math.sin(ph * 2 + 1);
    S.box(7, 0, 20 + tip, 1, 7.4, 6, paper, (x, y, z, nx) => {
      if (nx > 0.5 || nx < -0.5) {
        const v = z - tip - 20;
        if (v > 3 && v < 4.4 && y > -1) return lampOff;
        if (Math.abs(y) < 6 && ((v > -4 && v < -3) || (v > -1.5 && v < -0.5) || (v > 1 && v < 2))) return metal;
      }
      return paper;
    });
    for (const s of [-1, 1]) {
      S.chain([[-4, s * 6.8, 26], [-1, s * 10, 18], [6, s * 8.6, 18 + tip]], 2.4, 2, shirt);
      S.ell(7.6, s * 8, 18 + tip, 2.4, 2.4, 2.4, skin);
    }
    const w = Math.floor(t / 4) % 3, q = S.proj(12, -2, 24);
    const c = hex("#3b82d6");
    for (let k = 0; k <= w; k++) {
      const x = q[0] + k * 4, y = q[1] + k;
      S.px(x, y - 1 - k, c); S.px(x + 1, y - k, c); S.px(x + 1, y + 1, c, 1, 1 + k); S.px(x, y + 2 + k, c);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return voice_actor_iso;
}
]);
