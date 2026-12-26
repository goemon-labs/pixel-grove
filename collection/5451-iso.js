window.pixelBatch("5451-iso",[
function(){
const agogo_bells_iso = (() => {
  // 双子の鐘アゴゴ　12fps・48コマ（アイソメトリック立体）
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

const OX = 41, OY = 63;
K = 0.872;
const iron = ramp("#8b92a8", 0.6), ironHi = ramp("#c4cadc", 0.5), inner = flat("#2e2a40"), wrap = ramp("#9c5c34", 0.55), wood = ramp("#c4844a", 0.5);
const gold = flat("#ffc432"), goldHi = flat("#fff6c0"), pink = flat("#e873b0");
const note = [".....aa.", ".....aaa", ".....a.a", ".....a..", ".....a..", ".aaaaa..", "aabaaa..", "aaaaaa..", ".aaaa..."];

function build(t, S) {
  const f = t, left = f < 24, k = f % 24, hit = k >= 8 && k < 14;
  const jit = hit ? (k & 1 ? 0.7 : -0.7) : 0;
  S.chain([[-11, 11, 9], [-10, 10, 1], [-6, 6, -3], [0, 0, -4], [6, -6, -3], [10, -10, 1], [11, -11, 9]], 2.8, 2.8, iron, null, 1.2);
  S.chain([[-4.5, 4.5, -3.6], [4.5, -4.5, -3.6]], 3.8, 3.8, wrap, (x, y) => (Math.floor((x - y) / 2.6) & 1 ? ramp2 : wrap), 1.2);
  function bell(cx, cy, h, r, j) {
    cx += j; cy -= j;
    const band = (x, y, z) => (z > 6 + h - 3.5 || (z < 12 && z > 9) ? ironHi : iron);
    S.cyl(cx, cy, 6, 6 + h, 4, r, iron, band);
    S.cyl(cx, cy, 6 + h, 6 + h + 0.6, r, r, ironHi, (x, y) => (Math.hypot(x - cx, y - cy) > r - 2.2 ? ironHi : inner));
    S.path([[cx + r * 0.2, cy + r * 0.95, 4 + h], [cx + 1.5, cy + 4.4, 12]], ironHi);
  }
  bell(-11, 11, 29, 11, left ? jit : 0);
  bell(11, -11, 22, 9.5, left ? 0 : jit);
  const u = k < 8 ? k / 8 : k < 12 ? 1 : 1 - (k - 12) / 12, e = u * u;
  const rest = left ? [-4, 4, 49] : [5, -5, 46], to = left ? [-6, 16, 38] : [15, -5, 31];
  const tip = [0, 1, 2].map(i => rest[i] + (to[i] - rest[i]) * e);
  S.chain([tip, [tip[0] + 6, tip[1] - 6, tip[2] + 9]], 1.3, 1.6, wood, null, 0.9);
  S.ball(tip[0], tip[1], tip[2], 2.9, wrap);
  if (k >= 8 && k < 12) { const p = S.proj(tip[0], tip[1], tip[2] - 2); S.spark(p[0], p[1], k < 10 ? 4 : 3, goldHi[2], gold[2]); }
  for (let n = 0; n < 2; n++) {
    const age = (f - (n ? 32 : 8) + 48) % 48;
    if (age < 24) {
      const s = Math.sin(age * 0.5) * 2;
      if (n) S.icon(63 + s, 27 - age * 0.7, note, { a: pink, b: goldHi });
      else S.icon(7 - s * 0.5, 21 - age * 0.5, note, { a: gold, b: goldHi });
    }
  }
}
const ramp2 = ramp("#73402a", 0.55);

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return agogo_bells_iso;
},
function(){
const shekere_iso = (() => {
  // 網を掛けたシェケレ　12fps・48コマ（アイソメトリック立体）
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
K = 0.878;
const gourd = ramp("#b4773c", 0.6), neck = ramp("#c4904e", 0.55), net = flat("#fff3d8"), netD = flat("#d8b890"), band = ramp("#d02432", 0.55);
const beadC = ["#d02432", "#3b7fd4", "#ffc432", "#36963f", "#e873b0"].map(c => ramp(c, 0.55));
const lineC = flat("#ffc432"), lineH = flat("#ffe466");

function build(t, S) {
  const ph = t * TAU / N;
  const tilt = 0.13 * Math.sin(ph * 2);
  const slip = 0.3 * Math.sin(ph * 2 - 1);
  S.xf(Rax(1, 1, 1, tilt), [0, 0, 20]);
  const R = 19.5, lat0 = -0.85, dl = 0.34;
  S.ell(0, 0, 20, R, R, R - 0.5, gourd, (x, y, z) => {
    const lat = Math.asin(Math.max(-1, Math.min(1, (z - 20) / R)));
    if (lat > 0.95 || lat < -1.15) return gourd;
    const A = (Math.atan2(y, x) - slip) * 12 / TAU, L = (lat - lat0) / dl / 2;
    const d = v => Math.abs(v - Math.round(v));
    return d(A + L) < 0.075 || d(A - L) < 0.075 ? netD : gourd;
  });
  S.cyl(0, 0, 36, 46, 8, 5, neck);
  S.cyl(0, 0, 38, 41, 8.4, 7.4, band);
  S.ell(0, 0, 47, 7, 7, 3.4, neck);
  S.ball(0, 0, 51, 3.4, neck);
  for (let r = 0; r < 6; r++) {
    const lat = lat0 + r * dl;
    for (let i = 0; i < 12; i++) {
      const a = (i + (r % 2) * 0.5) * TAU / 12 + slip * (0.7 + r * 0.12);
      const x = Math.cos(lat) * Math.cos(a), y = Math.cos(lat) * Math.sin(a), z = Math.sin(lat);
      if (x + y + z < -0.35) continue;
      S.ball(x * (R + 1), y * (R + 1), 20 + z * R, 2.3, beadC[(r + i * 2) % 5]);
    }
  }
  for (let k = -2; k <= 2; k++) S.chain([[6 + slip * 6, 6 - slip * 6, 1], [9 + k * 2 + slip * 12, 9 - k * 2 - slip * 12, -5]], 1.1, 1.1, beadC[0], null, 1);
  S.xf(null);
  const v = Math.cos(ph * 2);
  if (Math.abs(v) > 0.6) {
    const s = v > 0 ? -1 : 1, x0 = 40 + s * 25;
    for (let k = 0; k < 3; k++) for (let j = 0; j < 5; j++) S.px(x0 + s * (j + (k === 1 ? 2 : 0)), 34 + k * 9 + (k - 1) * j * 0.6, j < 3 ? lineC : lineH);
    S.spark(40 + s * 21, 16, 2, lineH[2], lineC[2]);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return shekere_iso;
},
function(){
const dodgeball_iso = (() => {
  // ドッジボールの剛速球　12fps・48コマ（アイソメトリック立体）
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

const OX = 31, OY = 59;
K = 0.696;
const skin = ramp("#f5b990", 0.45), hair = ramp("#73402a", 0.55), shirt = ramp("#e4e9f2", 0.45), stripe = ramp("#d02432", 0.5), pants = ramp("#2b4c9c", 0.55), shoe = ramp("#3b7fd4", 0.55);
const ball = ramp("#d02432", 0.6), dark = flat("#251728"), white = flat("#ffffff"), blush = flat("#ff7a62"), mouth = flat("#6e0f1e");
const wind = flat("#6cbcf0"), windH = flat("#c4ecff"), ghost = flat("#ec3d3c"), ghostH = flat("#ff7a62");

function build(t, S) {
  const u = ((t + 6) % 48) / 48;
  const q = 27 - 52 * u;
  const bz = 43 + 7 * u + Math.sin(u * Math.PI) * 2;
  const duck = Math.max(0, 1 - Math.abs(q) / 20);
  const d = duck * 10, lean = duck * 4;
  // 両脚を踏ん張る
  S.chain([[-2, -5, 13], [0, -10, 8], [1, -12, 3]], 2.8, 2.5, skin, null, 1.2);
  S.chain([[0, 5, 13], [3, 10, 8], [4, 12, 3]], 2.8, 2.5, skin, null, 1.2);
  S.ell(3, -12, 1.5, 4.6, 3.4, 2.4, shoe);
  S.ell(6, 12, 1.5, 4.6, 3.4, 2.4, shoe);
  S.cyl(-lean * 0.4, -lean * 0.4, 11, 18 - d * 0.3, 7.2, 6, pants);
  const bx = -lean * 0.8, by = -lean * 0.8, tz = 17 - d * 0.5;
  S.cyl(bx, by, tz, tz + 11 - d * 0.3, 6.4, 5.4, shirt, (x, y, z) => (z > tz + 4 && z < tz + 7 ? stripe : shirt));
  const sh = tz + 9 - d * 0.3;
  S.chain([[bx - 1, by + 5, sh], [bx - 3, by + 11, sh - 3 - d * 0.2], [bx - 4, by + 15, sh - 2 - d * 0.6]], 2.2, 2, skin, null, 1.1);
  S.chain([[bx + 4, by - 4, sh], [bx + 9, by - 9, sh - 4], [bx + 13, by - 11, sh - 3 - d * 0.5]], 2.2, 2, skin, null, 1.1);
  const hz = sh + 9.5 - d * 0.2, hx = -lean, hy = -lean;
  S.ell(hx, hy, hz, 8.6, 8.6, 8.2, skin, (x, y, z) => {
    const fx = x - hx, fy = y - hy, fz = z - hz;
    const front = (fx * 0.55 + fy * 0.83);
    return fz > 3.6 || front < 1.5 - fz * 0.6 ? hair : skin;
  });
  S.ell(hx - 1, hy - 1, hz + 4, 8.4, 8.4, 5.6, hair);
  S.ball(hx - 2, hy + 2, hz + 9, 2.4, hair);
  const eye = (sx, sy) => {
    if (duck > 0.6) { S.px(sx - 1, sy, dark); S.px(sx, sy + 1, dark); S.px(sx + 1, sy, dark); return; }
    for (let j = 0; j < 4; j++) { S.px(sx, sy + j, dark); S.px(sx + 1, sy + j, dark); }
    S.px(sx + 1, sy, white);
  };
  const c = S.proj(hx, hy, hz);
  eye(c[0] - 4, c[1] - 1); eye(c[0] + 1, c[1]);
  S.px(c[0] - 5, c[1] + 3, blush); S.px(c[0] + 3, c[1] + 4, blush);
  if (duck > 0.3) for (let j = 0; j < 2; j++) { S.px(c[0] - 2, c[1] + 4 + j, mouth); S.px(c[0] - 1, c[1] + 4 + j, mouth); }
  else { S.px(c[0] - 2, c[1] + 4, mouth); S.px(c[0] - 1, c[1] + 4, mouth); }
  // ボール（右奥から左手前へ）と残像・風の線
  const px = q * 0.5 - 3, py = -q * 0.5 - 3;
  S.ell(px, py, bz, 7.6, 7.6, 7.6, ball, (x, y, z) => (Math.abs((x - px) + (z - bz) * 1.4 + 3) < 0.8 ? ghost : ball));
  const b = S.proj(px, py, bz);
  S.px(b[0] - 4, b[1] - 5, white); S.px(b[0] - 3, b[1] - 6, white); S.px(b[0] - 5, b[1] - 4, ghostH);
  for (let n = 1; n <= 2; n++) {
    const gx = b[0] + n * 7, gy = b[1] - n, r = 9 - n * 2;
    for (let y = -r; y <= r; y++) for (let x = 0; x <= r; x++) {
      const k = Math.hypot(x, y);
      if (k <= r && k > r - 1.6 && x > 2) S.px(gx + x, gy + y, n === 1 ? ghost : ghostH);
    }
  }
  for (let k = 0; k < 4; k++) {
    const ly = b[1] - 10 + k * 6.5, lx = b[0] + 13 + ((k * 5 + t * 2) % 5);
    for (let j = 0; j < 8 - (k % 2) * 2; j++) S.px(lx + j, ly, j < 4 ? wind : windH);
  }
  if (u < 0.08) S.spark(b[0], b[1] - 12, 3, ghostH[2], white[2]);
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return dodgeball_iso;
},
function(){
const safflower_cake_iso = (() => {
  // 紅花の染め餅　12fps・48コマ（アイソメトリック立体）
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

const OX = 40, OY = 52;
K = 0.79;
const straw = ramp("#cf8d1e", 0.45), strawH = ramp("#ffc432", 0.35), strawD = ramp("#8a5412", 0.45);
const cakeR = ramp("#b3152a", 0.6), cakeH = ramp("#ec3d3c", 0.5), cakeD = ramp("#6e0f1e", 0.4);
const bowl = ramp("#d5dcea", 0.45), bowlB = ramp("#3b5c9c", 0.5), stem = ramp("#36963f", 0.55), leaf = ramp("#6cc24a", 0.55), petal = ramp("#ff9426", 0.45), petalH = ramp("#ffc432", 0.4);
const water = [flat("#c4ecff"), flat("#ff9a9a"), flat("#ec3d3c"), flat("#c01830")];

function build(t, S) {
  const ph = t * TAU / N;
  // 藁の敷物
  S.box(0, 0, -2, 20, 20, 1.6, straw, (x, y, z, nx, ny, nz) => {
    const row = Math.floor((y + 40) / 3), v = (y + 40) % 3;
    if (nz > 0.5) return v < 0.8 ? strawD : ((x + row * 7 + 60) % 13 < 5 ? strawH : straw);
    return Math.floor((x + y + 80) / 2) % 2 ? straw : strawD;
  });
  for (let k = -5; k <= 5; k++) {
    S.path([[k * 3.4, 20, -1], [k * 3.4 + (k % 2), 23, -3]], straw, true);
    S.path([[20, k * 3.4, -1], [23, k * 3.4 + (k % 2), -3]], straw, true);
  }
  function cake(x, y, z, r) {
    S.cyl(x, y, z, z + 4.2, r - 0.5, r, cakeR, (lx, ly, lz, nx, ny, nz) => {
      const s = Math.sin(lx * 2.3 + ly * 0.7) + Math.sin(ly * 2.1 - lx * 0.9);
      return s > 1.15 ? cakeH : s < -1.2 ? cakeD : cakeR;
    });
    S.ell(x, y, z + 4.2, r - 1, r - 1, 1.5, cakeR, (lx, ly) => (Math.sin(lx * 2.3 + ly * 0.7) + Math.sin(ly * 2.1) > 0.9 ? cakeH : Math.hypot(lx - x, ly - y) < 1.8 ? cakeD : cakeR));
  }
  // 紅花の花と葉
  const nod = Math.sin(ph) * 2;
  S.chain([[-10, -10, 0], [-11, -9, 14], [-10 + nod * 0.7, -10 - nod * 0.7, 29]], 1.4, 1.1, stem, null, 1);
  S.tri([-10.5, -9, 14], [-17, -3, 21], [-15, -3, 14], 1.4, leaf);
  S.tri([-10, -10, 19], [-5, -17, 27], [-4, -16, 20], 1.4, stem);
  const fx = -10 + nod * 0.7, fy = -10 - nod * 0.7;
  S.ell(fx, fy, 30, 4, 4, 3.6, leaf, (x, y, z) => (Math.floor((x - y + z) / 2) % 2 ? stem : leaf));
  for (let k = 0; k < 12; k++) {
    const a = k * TAU / 12, r = 5.6 + (k % 2);
    S.chain([[fx, fy, 32], [fx + Math.cos(a) * r, fy + Math.sin(a) * r, 36 + (k % 3)]], 1.6, 0.9, k % 2 ? petal : petalH, null, 1);
  }
  S.ell(fx, fy, 34, 3.4, 3.4, 3, petal);
  cake(7, -12, -0.5, 6);
  cake(-13, 5, -0.5, 6);
  cake(-4, 13, -0.5, 6);
  cake(-2.5, -0.5, -0.5, 6);
  // 水を張った器と、にじむ紅色
  const bx = 10, by = 8;
  const q = (t * 2 % N) / N;
  S.cyl(bx, by, -0.4, 6, 7.5, 9.6, bowl, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5 && z > 5) {
      const d = Math.hypot(x - bx, y - by);
      if (d > 8.1) return bowl;
      for (let n = 0; n < 3; n++) {
        const c = 3.6 + ((q + n / 3) % 1) * 4.6;
        if (Math.abs(d - c) < 0.75) return water[c < 5.2 ? 3 : c < 6.8 ? 2 : 1];
      }
      return d < 5 ? water[2] : d < 6.6 ? water[1] : water[0];
    }
    return z > 2 && z < 3.6 ? bowlB : bowl;
  });
  cake(bx, by, 4.5, 4.4);
  const sp = Math.floor(t / 8) % 3, p = [[5, 14, 7], [16, 2, 7], [14, 11, 7]][sp], s = S.proj(p[0], p[1], p[2]);
  S.spark(s[0], s[1], t % 8 < 4 ? 2 : 1);
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return safflower_cake_iso;
},
function(){
const citrine_cluster_iso = (() => {
  // 黄水晶の群晶　12fps・48コマ（アイソメトリック立体）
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

const OX = 40, OY = 53;
K = 0.895;
const amber = ramp("#f0a81c", 0.55), amberHi = ramp("#ffd23c", 0.4), core = ramp("#ffe466", 0.25), coreHi = ramp("#fff6c0", 0.2);
const rock = ramp("#57526e", 0.6), rockL = ramp("#736e8c", 0.55), fleck = flat("#ffc432"), shine = flat("#fff6c0"), white = flat("#ffffff");

function crystalPlanes(r, L, h) {
  const pl = [0, 0, -1, 0];
  for (let i = 0; i < 6; i++) {
    const a = i * TAU / 6 + 0.26, c = Math.cos(a), s = Math.sin(a), l = Math.hypot(h, r);
    pl.push(c, s, 0, r, c * h / l, s * h / l, r / l, r * (L + h) / l);
  }
  return pl;
}

function build(t, S) {
  const ph = t * TAU / N;
  const lit = Math.floor(t / N * 5);
  S.frustum(0, 0, -3, 5, 19, 19, 14, 14, rock);
  for (const [x, y, z, rx, ry, rz] of [[13, 8, 2, 7, 7, 5], [-6, 15, 1, 8, 6, 5], [16, -7, 1, 6, 8, 5], [3, 15, 0, 6, 6, 4], [-13, 6, 3, 7, 7, 5]]) S.ell(x, y, z, rx, ry, rz, rockL, (lx, ly, lz) => ((Math.floor(lx * 0.5) + Math.floor(ly * 0.5 + lz * 0.3)) % 3 ? rockL : rock));
  // [位置, 傾きの向き(x,y), 傾き角, 太さ, 長さ, 光る順]
  const list = [
    [[-1, -2, 4], [0, 0], 0, 7, 33, 2],
    [[-9, 3, 4], [-1, 0.7], 0.45, 5.2, 24, 1],
    [[5, -9, 4], [0.7, -1], 0.48, 5.2, 23, 3],
    [[-11, -6, 4], [-1, -0.6], 0.5, 4.4, 20, 4],
    [[9, 3, 4], [1, 0.1], 0.75, 4.2, 17, 4],
    [[0, 10, 4], [0, 1], 0.72, 4.2, 14, 0],
    [[9, 10, 3], [1, 1], 0.6, 3, 8, 0]
  ];
  for (const [b, d, a, r, L, i] of list) {
    const on = i === lit;
    const h = r * 1.25;
    S.xf(a ? Rax(-d[1], d[0], 0, a) : Rz(0), [0, 0, 0], b);
    const gl = 0.5 + 0.5 * Math.sin(ph * 2 - i);
    S.pl([crystalPlanes(r, L, h)], [[-r * 1.2, -r * 1.2, 0], [r * 1.2, r * 1.2, L + h]], amber, (x, y, z, nx, ny, nz) => {
      const ang = Math.atan2(ny, nx);
      const face = Math.round((ang - 0.26) / (TAU / 6));
      const apothem = x * Math.cos(face * TAU / 6 + 0.26) + y * Math.sin(face * TAU / 6 + 0.26);
      const along = -x * Math.sin(face * TAU / 6 + 0.26) + y * Math.cos(face * TAU / 6 + 0.26);
      if (along > apothem * 0.44 && z < L) return on ? coreHi : core;
      if (z > L * 0.14 && z < L * (0.45 + 0.25 * gl) && Math.abs(along) < apothem * 0.2) return on ? coreHi : core;
      return on ? amberHi : amber;
    });
    if (on) {
      const tip = S.proj(0, 0, L + h);
      S.spark(tip[0], tip[1] + 1, t % 10 > 2 && t % 10 < 7 ? 4 : 2, shine[2], white[2]);
    }
    S.xf(null);
  }
  for (let k = 0; k < 9; k++) {
    const p = S.proj(-12 + k * 3.6, 18.5 - (k % 3), -1 + (k * 3) % 4);
    if (k % 2 || (t + k * 5) % 16 < 8) S.px(p[0], p[1], k % 2 ? fleck : shine);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return citrine_cluster_iso;
},
function(){
const rattan_coil_iso = (() => {
  // 籐の巻き束　12fps・48コマ（アイソメトリック立体）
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

const OX = 39, OY = 63;
K = 0.958;
const cane = [ramp("#c4844a", 0.55), ramp("#9c5c34", 0.55), ramp("#dda45c", 0.45), ramp("#b4773c", 0.55)];
const node = ramp("#73402a", 0.5), tie = ramp("#c01c2c", 0.55), tieH = ramp("#ff7a62", 0.35), tipC = ramp("#f0dcb4", 0.4);
const spring = flat("#ffc432");

function build(t, S) {
  const ph = t * TAU / N;
  const rock = 0.07 * Math.sin(ph);
  const boing = Math.sin(ph * 3) * (1 - (t / N) * 0.6);
  S.xf(Ry(rock), [0, 0, 0]);
  const cz = 24;
  const strands = [[23, -3, 0], [22, 3.4, 1], [18.6, -0.4, 2], [15.6, 3, 3], [16, -3.6, 1]];
  for (const [R, y, c] of strands) {
    const n = Math.round(R * TAU / 3.3);
    for (let i = 0; i < n; i++) {
      const a = i * TAU / n;
      S.ball(Math.cos(a) * R, y + Math.sin(a * 2 + c) * 0.8, cz + Math.sin(a) * R, 2.7, (i + c * 5) % 12 < 2 ? node : cane[c]);
    }
  }
  for (const a of [2.35, 4.9, 0.45]) {
    for (let k = -1; k <= 1; k++) {
      const b = a + k * 0.085, p = [];
      for (const [r, y] of [[13.4, 5.5], [18, 6.6], [24.6, 5.8], [25.8, 0], [24.6, -5]]) p.push([Math.cos(b) * r, y, cz + Math.sin(b) * r]);
      S.chain(p, 1.7, 1.7, k ? tie : tieH, null, 1.5);
    }
  }
  const start = [Math.cos(0.75) * 22, 2, cz + Math.sin(0.75) * 22];
  const end = [27 + boing * 3, 2, 45 + boing * 5];
  S.chain(bez(start, [29, 2, 34 + boing * 2], end, 12), 2, 1.6, cane[2], null, 1);
  S.ball(end[0], end[1], end[2], 2.1, tipC);
  S.chain(bez([-18, 2, 10], [-25, 5, 6], [-24 - boing * 2, 6, -1], 8), 1.3, 0.9, tie, null, 0.9);
  S.chain(bez([-18, 4, 10], [-17, 9, 4], [-14 + boing * 2, 11, 0], 8), 1.3, 0.9, tieH, null, 0.9);
  if (Math.abs(boing) > 0.55) {
    const p = S.proj(end[0], end[1], end[2]);
    for (let j = 0; j < 4; j++) { S.px(p[0] - 7 - j, p[1] - 2 - j * 0.6, spring); S.px(p[0] + 4 + j * 0.5, p[1] + 4 + j, spring); }
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return rattan_coil_iso;
},
function(){
const pot_trivet_iso = (() => {
  // 木の鍋敷きと赤い小鍋　12fps・48コマ（アイソメトリック立体）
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

const OX = 40, OY = 51;
K = 0.919;
const bark = ramp("#73402a", 0.55), barkD = ramp("#4a2418", 0.4), woodT = ramp("#e6b070", 0.45), ring = ramp("#c4844a", 0.45);
const red = ramp("#d02432", 0.6), redD = ramp("#a3162a", 0.55), flower = flat("#fff3d8"), fc = flat("#ffc432"), dark = flat("#2e1a24");
const knob = ramp("#9c5c34", 0.55), steam = ramp("#e4e9f2", 0.3);

function build(t, S) {
  S.cyl(0, 0, -3, 5, 22, 22, bark, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) {
      const d = Math.hypot(x - 1, y + 1) + Math.sin(Math.atan2(y, x) * 3) * 0.6;
      if (Math.hypot(x, y) > 19.8) return bark;
      if (y > -1.5 && y < 0 && x > 10) return ring;
      return d % 5 < 1.1 ? ring : woodT;
    }
    const a = Math.atan2(y, x) * 22;
    return (a + 100) % 6 < 1.3 || ((a + 103) % 11 < 2 && z < 2) ? barkD : bark;
  });
  const hop = Math.max(0, Math.sin(t * TAU / N * 4));
  const lift = hop * 3.4, tl = hop * 0.11 * (t % 24 < 12 ? 1 : -1);
  for (const s of [-1, 1]) {
    S.chain([[s * 9, -s * 9, 16], [s * 13, -s * 13, 17], [s * 13, -s * 13, 19], [s * 9, -s * 9, 19]], 1.9, 1.9, redD, null, 1);
  }
  S.cyl(0, 0, 5, 9, 11.5, 14, red);
  S.cyl(0, 0, 9, 21, 14, 14, red, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return dark;
    for (const a of [1.15, 0.35]) {
      const du = (Math.atan2(y, x) - a) * 14, dv = z - 14.5, d = Math.hypot(du, dv);
      if (d < 1) return fc;
      if (d < 2.9) return flower;
    }
    return red;
  });
  S.xf(Rax(1, -1, 0, tl), [0, 0, 22]);
  S.cyl(0, 0, 21 + lift, 23 + lift, 15, 15, redD);
  S.ell(0, 0, 22.5 + lift, 13.6, 13.6, 6.5, red, (x, y, z) => (z < 22.5 + lift ? null : red));
  S.cyl(0, 0, 28 + lift, 31 + lift, 2.4, 2.4, knob);
  S.ell(0, 0, 32 + lift, 4.2, 4.2, 2.6, knob);
  const g = S.proj(-4, 7, 27 + lift);
  S.px(g[0], g[1], flower); S.px(g[0] + 1, g[1] - 1, flower);
  S.xf(null);
  for (let n = 0; n < 4; n++) {
    const q = (t / N * 3 + n / 4) % 1, side = n % 2 ? 1 : -1;
    const o = side * (13 + q * 4 + Math.sin(q * 6) * 1.5);
    const r = 1.3 + Math.sin(q * Math.PI) * 2.1;
    if (q < 0.9) S.ball(o, -o, 25 + q * 18, r, steam);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return pot_trivet_iso;
},
function(){
const spirit_orbs_iso = (() => {
  // 巡る精霊の灯玉　12fps・48コマ（アイソメトリック立体）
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

const OX = 40, OY = 40;
K = 0.872;
const orbs = ["#2bb0a0", "#e873b0", "#ffc432"].map(c => ramp(c, 0.5));
const tail = ["#6fe0c4", "#ffb0d0", "#ffe466"].map(c => ramp(c, 0.25));
const dots = ["#167a78", "#a64aa8", "#cf8d1e"].map(c => flat(c));
const core = ramp("#6cbcf0", 0.3), white = flat("#ffffff"), halo = flat("#c4ecff");

function build(t, S) {
  const ph = t * TAU / N;
  const axes = [[0, 0.1], [0.95, -0.9], [-0.9, 0.95]];
  function pos(k, a) {
    const th = a + k * TAU / 3, R = 22;
    const x = R * Math.cos(th), y = R * Math.sin(th);
    const z = k === 0 ? (x - y) * 0.08 : k === 1 ? x * 0.95 : y * 0.95;
    const s = k === 0 ? 1 : 0.92;
    return [x * s, y * s, z];
  }
  for (let k = 0; k < 3; k++) for (let j = 0; j < 36; j++) {
    const p = pos(k, j * TAU / 36);
    S.wire(p, p, dots[k], false);
  }
  const pulse = 4.4 + Math.sin(ph * 3) * 0.8;
  S.ball(0, 0, 0, pulse, core);
  const c = S.proj(0, 0, 0);
  S.spark(c[0], c[1], Math.round(pulse) + 3, white[2], halo[2]);
  const lit = Math.floor(t / N * 6) % 3;
  for (let k = 0; k < 3; k++) {
    for (let j = 9; j >= 1; j--) {
      const q = pos(k, ph - j * 0.11);
      S.ball(q[0], q[1], q[2], 3.3 * (1 - j / 11), j < 5 ? orbs[k] : tail[k]);
    }
    const p = pos(k, ph), on = k === lit, r = on ? 5.8 : 4.6;
    S.ball(p[0], p[1], p[2], r, orbs[k]);
    const s = S.proj(p[0], p[1], p[2]);
    S.ball(p[0] - 0.2 * r, p[1] + 0.35 * r, p[2] + r * 0.75, 1.5, white);
    if (on) for (let j = 0; j < 8; j++) {
      const a = j * TAU / 8 + ph;
      S.px(s[0] + Math.cos(a) * 11, s[1] + Math.sin(a) * 10, tail[k]);
    }
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return spirit_orbs_iso;
},
function(){
const steam_automobile_iso = (() => {
  // 蒸気の古典自動車　12fps・48コマ（アイソメトリック立体）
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

const OX = 42, OY = 61;
K = 0.781;
const iron = ramp("#3a3850", 0.45), ironH = flat("#8b92a8"), gold = ramp("#ffc432", 0.5), spoke = ramp("#e6b070", 0.45);
const copper = ramp("#d8621a", 0.55), copperH = ramp("#ff9426", 0.45), brass = ramp("#cf8d1e", 0.5), red = ramp("#c01c2c", 0.55), wood = ramp("#9c5c34", 0.55);
const shirt = ramp("#3b7fd4", 0.55), skin = ramp("#f5b990", 0.45), cap = ramp("#73402a", 0.55), dark = flat("#251728"), white = flat("#ffffff");
const smoke = ramp("#d5dcea", 0.35), dust = flat("#b08a68");

function build(t, S) {
  const ph = t * TAU / N;
  const bob = t % 6 < 3 ? 0 : 1;
  for (let n = 0; n < 4; n++) {
    const q = (t / N * 3 + n / 4) % 1;
    const r = 2.6 + q * 3 - (q > 0.8 ? (q - 0.8) * 9 : 0);
    S.ball(12 - q * 32, Math.sin(q * 9) * 1.5, 50 + Math.sin(q * 2.4) * 8, r, smoke);
  }
  function wheel(x, y, R, spin, z) {
    S.ypr(y - 1.7, y + 1.7, ngon(x, z, R, 20), iron, (lx, ly, lz) => {
      const dx = lx - x, dz = lz - z, r = Math.hypot(dx, dz);
      if (r > R - 2.2) return iron;
      if (r > R - 3.8) return gold;
      if (r < 3) return gold;
      let a = Math.atan2(dz, dx) + spin;
      a -= Math.round(a / (TAU / 8)) * (TAU / 8);
      return Math.abs(a * r) < 1 ? spoke : null;
    });
    S.ball(x, y + 2, z, 1.6, brass);
  }
  wheel(-14, -11, 13, ph * 3, 13);
  wheel(16, -11, 9.5, ph * 4, 9.5);
  S.box(0, 0, 14 + bob, 21, 7.5, 2.8, wood, (x, y, z) => (z > 16 + bob ? brass : wood));
  // 後ろの高い座席と運転手
  S.box(-17, 0, 24 + bob, 2.4, 7.5, 8, red);
  S.box(-12, 0, 19 + bob, 6, 7.5, 2.4, red);
  S.chain([[-10, 3, 22 + bob], [-3, 3, 24 + bob], [-1, 3, 18 + bob]], 2.5, 2.1, iron, null, 1.2);
  S.cyl(-11, 0, 21 + bob, 31 + bob, 4.8, 4, shirt);
  S.chain([[-10, 4.6, 29 + bob], [-6, 6, 25 + bob], [-1, 4, 27 + bob]], 1.7, 1.6, shirt, null, 1);
  S.ball(-1, 4, 27 + bob, 2, skin);
  S.ball(-10.5, 0, 36 + bob, 5.4, skin);
  S.ell(-11, 0, 40 + bob, 6, 6, 2.6, cap);
  S.ell(-7, 0, 39.4 + bob, 4, 3.6, 1, cap);
  const eye = S.proj(-6.6, 2.8, 36.5 + bob);
  S.px(eye[0], eye[1], dark); S.px(eye[0], eye[1] + 1, dark);
  S.chain([[5, 0, 17 + bob], [0, 2, 28 + bob]], 0.9, 0.9, iron, null, 0.9);
  S.ball(0, 2, 28 + bob, 2, red);
  // 銅の釜と煙突
  const band = (x, y, z) => (Math.abs(z - 20 - bob) < 1.4 || Math.abs(z - 31 - bob) < 1.4 ? brass : (x - 11) * 0.3 + y > 4 && y < 8 ? copperH : copper);
  S.cyl(11, 0, 16 + bob, 34 + bob, 8.6, 8.6, copper, band);
  S.ell(11, 0, 34 + bob, 8.6, 8.6, 4, copperH);
  S.cyl(11, 0, 36 + bob, 47 + bob, 2.8, 2.8, iron);
  S.cyl(11, 0, 45 + bob, 49 + bob, 3.6, 4.6, brass, (x, y, z) => (z > 48.6 + bob && Math.hypot(x - 11, y) < 3 ? iron : brass));
  S.ball(14, 8, 26 + bob, 3.4, brass);
  const g = S.proj(16, 9.6, 27 + bob);
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) S.px(g[0] + i, g[1] + j, white);
  S.px(g[0], g[1], dark); S.px(g[0] + Math.round(Math.cos(ph * 3)), g[1] + Math.round(Math.sin(ph * 3)), dark);
  S.chain([[19, 0, 16 + bob], [24, 0, 17 + bob]], 1.8, 1.4, brass, null, 1);
  wheel(-14, 11, 13, ph * 3, 13);
  wheel(16, 11, 9.5, ph * 4, 9.5);
  for (const sy of [11, -11]) {
    const p = [];
    for (let k = 0; k <= 8; k++) { const a = 0.55 + k * 0.26; p.push([-14 + Math.cos(a) * 15.5, sy, 13 + bob + Math.sin(a) * 15.5]); }
    S.chain(p, 1.4, 1.4, red, null, 1);
  }
  for (let k = 0; k < 3; k++) {
    const q = (t + k * 4) % 12;
    const p = S.proj(-27 - q * 0.6, 11, 1 + q * 0.3);
    S.px(p[0], p[1], dust); S.px(p[0] + 1, p[1], dust);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return steam_automobile_iso;
},
function(){
const pile_driver_iso = (() => {
  // 杭打ち重機　12fps・48コマ（アイソメトリック立体）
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
K = 0.803;
const dirt = ramp("#9c5c34", 0.55), dirtT = ramp("#c4844a", 0.45), track = ramp("#3a3850", 0.45), wheel = ramp("#8b92a8", 0.5);
const yel = ramp("#ffb01c", 0.55), yelD = ramp("#cf8d1e", 0.55), glass = ramp("#6cbcf0", 0.4), steel = ramp("#8b92a8", 0.55), steelL = ramp("#bcc4d6", 0.5);
const wood = ramp("#c4844a", 0.55), woodR = ramp("#73402a", 0.5), black = ramp("#2e2a40", 0.4), dust = ramp("#e6c89a", 0.35), skin = ramp("#f5b990", 0.45);
const spark = flat("#ffc432"), sparkH = flat("#ffe466"), rope = flat("#2e2a40");

function build(t, S) {
  const ph = t * TAU / N, k = t % 48;
  let lift = k < 28 ? Math.min(1, k / 24) : k < 34 ? 1 - Math.pow((k - 28) / 5, 2) : 0, sink = 0, shake = 0;
  lift = Math.max(0, lift);
  if (k >= 33) { sink = 5; if (k < 40) shake = k & 1 ? 0.8 : -0.8; }
  else if (k < 20) sink = 5 - k / 4;
  const top = 21 - sink, hz = top + 0.5 + lift * 20;
  S.box(0, 0, -3, 22, 14, 3, dirt, (x, y, z, nx, ny, nz) => (nz > 0.5 ? ((Math.floor(x / 4) * 7 + Math.floor(y / 4) * 5) % 9 === 0 ? dirt : dirtT) : dirt));
  const track1 = (yy) => {
    S.ypr(yy - 3, yy + 3, [[-19, 0.5], [1, 0.5], [4, 3], [4, 6], [1, 8.5], [-19, 8.5], [-22, 6], [-22, 3]], track, (x, y, z, nx, ny) => {
      if (ny > 0.5) {
        for (const cx of [-17, -9, -1]) {
          const d = Math.hypot(x - cx, z - 4.5);
          if (d < 3.4) { const a = Math.atan2(z - 4.5, x - cx) + ph * 2; return d < 1 || Math.cos(a * 2) > 0.8 ? track : wheel; }
        }
        return track;
      }
      return Math.floor((x + 40) / 3) % 2 ? track : wheel;
    });
  };
  track1(-7); track1(8);
  const sx = shake;
  S.box(-10 + sx, 0, 17, 10, 9.5, 8.5, yel, (x, y, z, nx, ny, nz) => {
    if (z < 11.5) return Math.floor((x + y + z + 60) / 3) % 2 ? black : yel;
    if (ny > 0.5 && x > -11 + sx && x < -3 + sx && z > 15 && z < 23) return glass;
    if (nx > 0.5 && y > -5 && y < 6 && z > 15 && z < 23) return glass;
    if (nz > 0.5) return yelD;
    return yel;
  });
  const h = S.proj(-6 + sx, 9.8, 19);
  S.px(h[0], h[1], skin); S.px(h[0] + 1, h[1], skin); S.px(h[0], h[1] - 1, yelD); S.px(h[0] + 1, h[1] - 1, yelD);
  S.cyl(-17 + sx, -5, 25, 33, 1.8, 1.8, steel);
  if (t % 12 < 8) S.ball(-17 - (t % 12) * 0.8, -5, 36 + (t % 12) * 0.9, 2.6, ramp("#d5dcea", 0.35));
  // 高い柱と補強
  S.chain([[-2, 0, 25], [10, 0, 44]], 1.3, 1.3, steel, null, 1);
  for (const y of [-7, 7]) {
    S.box(12 + sx, y, 26, 2, 1.6, 26, yel);
    S.box(12 + sx, y, 2.5, 4, 2.6, 2.5, steel);
  }
  S.box(12 + sx, 0, 53, 3.4, 10, 2.4, yelD);
  for (let z = 6; z < 44; z += 11) S.path([[10 + sx, -6, z], [10 + sx, 6, z + 11]], yelD, false);
  S.ell(12 + sx, 0, 56.5, 3, 2, 3, steelL);
  S.wire([13 + sx, 0, 56], [13 + sx, 0, hz + 10], rope, false);
  // 杭と重り
  S.cyl(14 + sx, 0, 0, top, 4.2, 4.2, wood, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return Math.floor(Math.hypot(x - 14 - sx, y) / 1.6) % 2 ? woodR : wood;
    if (z > top - 2.6) return steel;
    return (Math.atan2(y, x - 14 - sx) * 4 + z * 0.25 + 40) % 2.6 < 0.5 ? woodR : wood;
  });
  S.box(15 + sx, 0, hz + 5.5, 5.4, 5.6, 5.5, steel, (x, y, z) => (Math.abs(z - hz - 5) < 2 ? (Math.floor((x - y + z) / 3) % 2 ? yel : black) : steel));
  if (k >= 33 && k < 46) {
    const a = k - 33, r = 4.6 - a * 0.26;
    for (const [dx, dy] of [[1, 0], [0, 1], [0.2, -1]]) {
      const d = 6 + a * 0.7;
      S.ball(14 + dx * d, dy * d, 2 + a * 0.5, r, dust);
      S.ball(14 + dx * (d + 3), dy * (d + 3), 1 + a * 0.3, r * 0.65, dust);
    }
    if (a < 4) for (const [dx, dy] of [[-5, 6], [6, -5]]) { const p = S.proj(14 + dx, dy, top + 1); S.spark(p[0], p[1], 3, spark[2], sparkH[2]); }
    for (let j = 0; j < 4; j++) { const p = S.proj(14, 0, 4); S.px(p[0] + (j - 1.5) * (4 + a * 0.7), p[1] - 2 - a * 1.7 + a * a * 0.13 + (j % 2) * 3, dirt[1]); }
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return pile_driver_iso;
}
]);
