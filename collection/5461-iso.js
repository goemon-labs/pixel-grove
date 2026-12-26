window.pixelBatch("5461-iso",[
function(){
const human_powered_plane_iso = (() => {
  // 人力飛行機　12fps・48コマ（アイソメトリック立体）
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
K = 0.81;
const wing = ramp("#e4e9f2", 0.4), wingE = ramp("#bcc4d6", 0.45), red = ramp("#d02432", 0.55), tube = ramp("#8b92a8", 0.5);
const pod = ramp("#6cbcf0", 0.5), podH = ramp("#c4ecff", 0.3), shirt = ramp("#d02432", 0.55), leg = ramp("#2b4c9c", 0.55), skin = ramp("#f5b990", 0.45), helm = ramp("#ffc432", 0.5);
const wood = ramp("#e6b070", 0.45), dark = flat("#251728"), wire = flat("#5d6078"), windC = flat("#6cbcf0"), windH = flat("#c4ecff"), hub = ramp("#bcc4d6", 0.55);

function build(t, S) {
  const ph = t * TAU / N;
  const bob = 2 * Math.sin(ph), flex = Math.sin(ph - 0.8) * 2;
  const z = v => v + bob;
  // 尾翼
  S.chain([[-6, 0, z(17)], [-31, 0, z(21)]], 1.4, 1, tube, null, 1);
  S.tri([-25, 0, z(21)], [-34, 0, z(36)], [-33, 0, z(20)], 1.6, wing, (x, y, zz) => (zz > z(31) ? red : wing));
  S.tri([-26, 0, z(20)], [-33, -10, z(20)], [-33, 10, z(20)], 1.4, wingE);
  S.chain([[1, 0, z(24)], [1, 0, z(38)]], 1.4, 1.4, tube, null, 1);
  // 操縦席（透明な風防ごしに中が見える）
  const win = (x, y, zz) => {
    const open = zz > z(13) && zz < z(27) && x > -7 && x < 10 && (y > 3 || x > 8);
    if (open) return null;
    return zz > z(22) ? podH : pod;
  };
  S.ell(1, 0, z(16), 13, 8, 10.5, pod, win);
  const a = ph * 3;
  S.ball(-4, 2, z(20), 3.4, shirt);
  S.chain([[-4, 2, z(20)], [-2, 2, z(14)]], 2.8, 2.6, shirt, null, 1);
  S.ball(-2.5, 3, z(26), 3.4, skin);
  S.ell(-3, 3, z(28.6), 3.8, 3.8, 2.4, helm);
  const e = S.proj(-0.6, 5.6, z(26));
  S.px(e[0], e[1], dark);
  for (const s of [1, -1]) {
    const foot = [7 + Math.cos(a) * 3 * s, 3 + s * 2, z(14) + Math.sin(a) * 3 * s];
    S.chain([[-2, 3 + s * 2, z(14)], [4, 3 + s * 2, z(17) + Math.sin(a) * s * 2], foot], 1.7, 1.4, leg, null, 0.9);
    S.ball(foot[0], foot[1], foot[2], 1.6, hub);
  }
  S.chain([[-3, 4, z(21)], [4, 5, z(20)]], 1.2, 1.1, skin, null, 1);
  const rim = [];
  for (let k = 0; k <= 16; k++) { const u = k * TAU / 16; rim.push([2 + Math.cos(u) * 8.6, 6.4, z(20) + Math.sin(u) * 7]); }
  S.path(rim, podH, false);
  // 車輪
  S.wire([2, 0, z(7)], [2, 0, z(2)], wire, true);
  S.ball(2, 0, z(1), 3, dark);
  const w = S.proj(4, 2, z(2));
  S.px(w[0], w[1], windH);
  // 長い主翼
  for (const s of [-1, 1]) {
    const tip = [0, s * 35, z(39) + flex + 3];
    S.quad([-5, 0, z(38)], [6, 0, z(39)], [3.5, s * 35, tip[2] + 0.6], [-2.5, s * 35, tip[2]], 2, wing, (x, y) => (Math.abs(y) > 30 ? red : Math.abs(y) % 6 < 0.9 ? wingE : wing));
    S.wire([1, s * 22, z(38) + flex * 0.6 + 1], [4, s * 6, z(13)], wire, false);
  }
  // プロペラ（ゆっくり回る）
  S.chain([[13, 0, z(18)], [18, 0, z(18)]], 1.6, 1.6, tube, null, 1);
  const sp = ph * 2;
  for (const s of [-1, 1]) {
    const dy = Math.cos(sp) * s, dz = Math.sin(sp) * s;
    S.chain([[18, dy * 2, z(18) + dz * 2], [18, dy * 8, z(18) + dz * 8]], 1, 2.2, wood, null, 0.9);
    S.chain([[18, dy * 8, z(18) + dz * 8], [18, dy * 16, z(18) + dz * 16]], 2.2, 0.8, wood, null, 0.9);
    S.ball(18, dy * 16, z(18) + dz * 16, 1.2, red);
  }
  S.ball(19, 0, z(18), 2.6, hub);
  for (let n = 0; n < 3; n++) {
    const x = 44 - ((t + n * 16) % 24), yy = 58 + n * 6 - n;
    for (let j = 0; j < 6; j++) S.px(x + j - 12 + n * 4, yy, j < 3 ? windC : windH);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return human_powered_plane_iso;
},
function(){
const encumbered_mark_iso = (() => {
  // 持ち物の重量超過印　12fps・48コマ（アイソメトリック立体）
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

const OX = 40, OY = 59;
K = 0.883;
const bag = ramp("#b4773c", 0.6), bagD = ramp("#73402a", 0.55), strap = ramp("#73402a", 0.5), stitch = flat("#f0dcb4");
const roll = ramp("#4fae3c", 0.55), rollD = ramp("#1f6b3a", 0.45), rope = ramp("#e6c890", 0.45), gold = ramp("#ffc432", 0.5);
const face = ramp("#fff3d8", 0.2), rim = ramp("#cf8d1e", 0.5), red = ramp("#d02432", 0.55), redH = ramp("#ec3d3c", 0.45);
const green = flat("#36963f"), yel = flat("#ffc432"), dred = flat("#c01c2c"), dark = flat("#251728"), sweat = flat("#6cbcf0"), sweatH = flat("#c4ecff");

function build(t, S) {
  const k = t % 24;
  const press = k < 10 ? (k / 10) * (k / 10) : k < 16 ? 1 : 1 - (k - 16) / 8;
  const dz = -press * 5, sq = press * 2;
  // 背負い袋
  S.ell(0, 0, 30 + dz * 0.8, 15 + sq, 13 + sq * 0.6, 14 - sq * 0.6, bag, (x, y, z) => (Math.abs(x - y * 0.1) > 9 + sq && Math.abs(x) < 11.6 + sq ? strap : bag));
  S.ell(0, 1.5, 37 + dz, 14.4 + sq * 0.6, 13, 8.5, bagD, (x, y, z) => {
    if (z < 34 + dz) return null;
    return z < 35.6 + dz ? stitch : bagD;
  });
  S.box(0, 14.2 + sq * 0.6, 34 + dz, 2.6, 1.2, 3.4, gold, (x, y, z) => (Math.abs(x) < 1 && Math.abs(z - 34 - dz) < 1.6 ? strap : gold));
  for (const s of [-1, 1]) {
    S.box(s * (15 + sq), 0, 27 + dz * 0.7, 3.8, 5.5, 6, bag, (x, y, z) => (z > 29.6 + dz * 0.7 ? bagD : z > 28.4 + dz * 0.7 ? stitch : bag));
  }
  S.chain([[-15, 0, 46 + dz], [15, 0, 46 + dz]], 5.2, 5.2, roll, (x, y, z) => (Math.abs(Math.abs(x) - 8) < 1.3 ? rope : roll), 1.6);
  S.ball(17, 0, 46 + dz, 4.4, rollD, (x, y, z) => (Math.hypot(y, z - 46 - dz) < 2 ? rope : rollD));
  // 重さのはかり（左手前）
  const c = S.at(21, 60, 30);
  S.ypr(c[1] - 2.5, c[1] + 1.5, ngon(c[0], c[2], 14, 20), rim);
  S.ypr(c[1] + 1.5, c[1] + 2.6, ngon(c[0], c[2], 11.6, 20), face, (x, y, z) => {
    const dx = x - c[0], dzz = z - c[2], r = Math.hypot(dx, dzz), a = Math.atan2(dzz, dx);
    if (r > 6.8 && r < 10.4 && dzz > 0) return a > 2.1 ? green : a > 1.05 ? yel : dred;
    return face;
  });
  const na = Math.PI * (0.82 - press * 0.66) + (k >= 10 && k < 16 ? (k & 1) * 0.1 : 0);
  const n0 = [c[0], c[1] + 3.6, c[2]], n1 = [c[0] + Math.cos(na) * 9.6, c[1] + 3.6, c[2] + Math.sin(na) * 9.6];
  S.chain([n0, n1], 1.3, 0.7, red, null, 0.7);
  S.ball(n0[0], n0[1] + 0.5, n0[2], 2.2, dark);
  // 下向き矢印（右手前）
  const a = S.at(58, 55 + press * 3, 30);
  const bx = a[0], by = a[1], bz = a[2];
  const col = (x, y, z) => (y > by + 1.8 && x < bx - 1.6 && z > bz - 1 ? redH : red);
  S.ypr(by - 2.5, by + 2.5, [[bx - 4, bz - 1], [bx + 4, bz - 1], [bx + 4, bz + 11], [bx - 4, bz + 11]], red, col);
  S.ypr(by - 2.5, by + 2.5, [[bx - 9, bz - 1], [bx + 9, bz - 1], [bx, bz - 12]], red, col);
  // 汗の粒
  const drop = ["..a..", "..a..", ".aaa.", "abaaa", "abaaa", ".aaa."];
  for (let n = 0; n < 4; n++) {
    const q = ((t + n * 3) % 24) / 24;
    if (q > 0.35 && q < 0.95) {
      const s = n % 2 ? 1 : -1, u = (q - 0.35) / 0.6;
      const x = 40 + s * (22 + u * 8 - (n > 1 ? 4 : 0)), y = 18 + (n > 1 ? -5 : 6) - Math.sin(u * 2.4) * 8 + u * 7;
      S.icon(x - 2, y - 3, drop, { a: sweat, b: sweatH });
    }
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return encumbered_mark_iso;
},
function(){
const loot_mailbox_iso = (() => {
  // 報酬の届く郵便受け　12fps・48コマ（アイソメトリック立体）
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
K = 0.794;
const blue = ramp("#3b7fd4", 0.6), blueH = ramp("#6cbcf0", 0.45), blueD = ramp("#2b4c9c", 0.55), inside = flat("#1c2348");
const wood = ramp("#9c5c34", 0.55), grass = ramp("#36963f", 0.55), grassH = ramp("#6cc24a", 0.45), gold = ramp("#ffc432", 0.5);
const pole = ramp("#bcc4d6", 0.5), red = ramp("#d02432", 0.55), redH = ramp("#ec3d3c", 0.45), pink = ramp("#d94f9c", 0.55), ribbon = ramp("#ffd23c", 0.45);
const glow = [flat("#ffc432"), flat("#ffe466"), flat("#fff6c0")], white = flat("#ffffff");

function build(t, S) {
  const f = t;
  const flagU = f < 6 ? 0 : f < 12 ? (f - 6) / 6 : f < 42 ? 1 : 1 - (f - 42) / 6;
  const openU = f < 12 ? 0 : f < 18 ? (f - 12) / 6 : f < 38 ? 1 : f < 44 ? 1 - (f - 38) / 6 : 0;
  const giftU = f < 16 ? 0 : f < 24 ? (f - 16) / 8 : f < 33 ? 1 : f < 39 ? 1 - (f - 33) / 6 : 0;
  S.cyl(-1, 0, -1, 1.2, 14, 13, grass, (x, y, z, nx, ny, nz) => ((Math.floor(x / 3) * 3 + Math.floor(y / 3) * 5) % 7 === 0 ? grassH : grass));
  for (const [x, y] of [[9, 5], [-9, 8], [2, 11], [11, -5], [-11, -3]]) {
    for (const d of [-1.6, 0, 1.6]) S.chain([[x, y, 1], [x + d, y - d, 5.5 - Math.abs(d)]], 1.1, 0.6, grassH, null, 0.9);
  }
  S.box(-1, 0, 12, 3.6, 3.6, 12, wood, (x, y, z) => ((x * 2 + y + 40) % 4 < 0.8 && z < 18 ? ramp73 : wood));
  S.chain([[-1, 0, 12], [8, 0, 22]], 1.6, 1.6, wood, null, 1);
  // 箱（かまぼこ形）
  const prof = [[-10, 22], [10, 22]];
  for (let i = 0; i <= 10; i++) { const a = i * Math.PI / 10; prof.push([Math.cos(a) * 10, 32 + Math.sin(a) * 10]); }
  S.xpr(-18, 15, prof, blue, (x, y, z, nx, ny, nz) => {
    if (nx > 0.5) {
      if (Math.hypot(y, Math.max(0, z - 32)) > 8.2 || z < 24) return blueH;
      if (openU > 0.3) { const d = Math.hypot(y * 0.9, z - 29); return d < 4 ? glow[2] : d < 6.6 ? glow[1] : glow[0]; }
      return inside;
    }
    if (z < 24.5) return blueD;
    if (Math.abs(x - 11) < 1.2 || Math.abs(x + 14) < 1.2) return blueD;
    if (nz > 0.5 && y > 1 && y < 3.6 && x > -12 && x < 8) return blueH;
    return blue;
  });
  // 扉（下の蝶番で手前に開く）
  const ang = openU * 1.75;
  S.xf(Ry(ang), [15.6, 0, 22.5]);
  S.xpr(15, 17, prof.map(p => [p[0], p[1]]), blue, (x, y, z, nx) => (Math.hypot(y, z - 30) < 2.6 ? gold : Math.hypot(y, Math.max(0, z - 32)) > 8 || z < 24 ? blueD : blue));
  S.xf(null);
  // 赤い旗
  const bounce = f >= 12 && f < 18 ? Math.sin((f - 12) * 1.2) * 0.18 : 0;
  const fa = (1 - flagU) * 1.55 + bounce;
  S.xf(Ry(-fa), [-4, 11.6, 31]);
  S.box(-4, 11.6, 43, 1.3, 1.1, 13, pole);
  S.box(-9.5, 11.6, 50.5, 6, 1, 5, red, (x, y, z) => (z > 53.5 ? redH : red));
  S.xf(null);
  S.ball(-4, 12, 31, 3, gold);
  if (openU > 0.4) {
    const m = S.proj(16, 0, 31);
    for (let n = 0; n < 7; n++) {
      const a = -1.6 + n * 0.45, len = 4 + (Math.floor(f / 2) + n) % 3 * 2;
      for (let j = 0; j < len; j++) S.px(m[0] + Math.cos(a) * (9 + j), m[1] + Math.sin(a) * (11 + j), j < len / 2 ? glow[1] : glow[0]);
    }
  }
  if (giftU > 0) {
    const x = 13 + giftU * 14, z = 27 + Math.sin(giftU * Math.PI * 0.5) * 17, s = 2.8 + giftU * 3.4;
    S.box(x, 0, z, s, s, s, pink, (lx, ly, lz) => (Math.abs(lx - x) < 1.3 || Math.abs(ly) < 1.3 ? ribbon : pink));
    S.ell(x - 2, 2, z + s + 1.6, 2.8, 1.8, 2, ribbon);
    S.ell(x + 2, -2, z + s + 1.6, 1.8, 2.8, 2, ribbon);
    S.ball(x, 0, z + s + 1, 1.5, gold);
  }
  for (let n = 0; n < 5; n++) {
    const q = (t / N * 2 + n / 5) % 1;
    const x = [52, 66, 60, 38, 66][n], y = [20, 34, 52, 13, 15][n];
    if (openU > 0.2 ? q < 0.7 : n < 2 && q < 0.4) S.spark(x, y - q * 5, q > 0.2 && q < 0.45 ? 2 : 1, glow[0][2], white[2]);
  }
}
const ramp73 = ramp("#73402a", 0.5);

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return loot_mailbox_iso;
},
function(){
const yagura_turret_iso = (() => {
  // 城の隅櫓　12fps・48コマ（アイソメトリック立体）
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

const OX = 43, OY = 59;
K = 0.688;
const stone = [ramp("#8b92a8", 0.6), ramp("#a3a8ba", 0.55), ramp("#6f738c", 0.55)], gap = flat("#3a3850");
const wall = ramp("#e4e9f2", 0.4), wood = ramp("#73402a", 0.55), dark = flat("#1f1b2e"), tile = ramp("#3f4260", 0.5), tileD = ramp("#2a2c44", 0.45), ridge = ramp("#8b92a8", 0.5);
const gold = ramp("#ffc432", 0.5), pine = ramp("#1f6b3a", 0.55), pineH = ramp("#4fae3c", 0.5), trunk = ramp("#73402a", 0.55);
const bird = ramp("#3b7fd4", 0.55), birdH = ramp("#6cbcf0", 0.45), beak = flat("#ffc432"), black = flat("#251728");

function build(t, S) {
  const ph = t * TAU / N, sway = Math.sin(ph * 2) * 1.2;
  S.frustum(0, 0, -2, 11, 18, 18, 14, 14, stone[0], (x, y, z, nx, ny, nz) => {
    if (nz > 0.8) return stone[1];
    const row = Math.floor((z + 2) / 5), u = (Math.abs(nx) > Math.abs(ny) ? y : x) + row * 4 + 60;
    if ((z + 2) % 5 < 0.9 || u % 8 < 0.9) return gap;
    return stone[(Math.floor(u / 8) + row) % 3];
  });
  const win = (x0, z0, z1, list, hx) => (x, y, z, nx, ny, nz) => {
    const u = nx > 0.5 ? y : x;
    if (z < z0 + 2.6) return wood;
    for (const c of list) if (Math.abs(u - c) < 1.7 && z > z0 + 3.8 && z < z1 - 1) return dark;
    return wall;
  };
  S.box(0, 0, 19, 12.5, 12.5, 8, wall, win(0, 11, 24, [-7, 0, 7]));
  const roofPat = hw => (x, y, z, nx, ny, nz) => {
    if (z < -99) return tile;
    const u = Math.abs(nx) > Math.abs(ny) ? y : x;
    if (Math.abs(Math.abs(x) - Math.abs(y)) < 1.2) return ridge;
    return (u + 60) % 4 < 1.4 ? tileD : tile;
  };
  S.frustum(0, 0, 27, 28, 16, 16, 16, 16, wall);
  S.frustum(0, 0, 28, 33, 17, 17, 9, 9, tile, roofPat(17));
  S.box(0, 0, 38, 8.5, 8.5, 6, wall, win(0, 32, 43, [-4, 3]));
  S.frustum(0, 0, 44, 45, 11.5, 11.5, 11.5, 11.5, wall);
  S.frustum(0, 0, 45, 52, 12.5, 12.5, 7, 1.2, tile, roofPat(12));
  // 正面の千鳥破風
  S.tri([8, -4.5, 45.5], [8, 4.5, 45.5], [8, 0, 50], 5, wall, (x, y, z) => (Math.abs(y) < 1 && z < 48 ? dark : wall));
  S.chain([[10.5, -5.5, 45.5], [10.5, 0, 51], [10.5, 5.5, 45.5]], 1.2, 1.2, ridge, null, 0.9);
  S.chain([[-7, 0, 52.5], [7, 0, 52.5]], 1.4, 1.4, ridge, null, 1);
  for (const s of [-1, 1]) {
    S.chain([[s * 6.5, 0, 53], [s * 8, 0, 56], [s * 6, 0, 59]], 1.9, 0.9, gold, null, 0.8);
  }
  // 松の枝
  S.chain(bez([-17, 17, -1], [-23, 20, 14], [-13, 19, 27 + sway * 0.3], 10), 2, 1.1, trunk, null, 1);
  S.chain([[-19, 19, 12], [-14, 24, 14 + sway * 0.3]], 1.1, 0.8, trunk, null, 0.9);
  for (const [x, y, z, r] of [[-13, 18, 29, 7], [-19, 20, 22, 5.6], [-13, 24, 15, 5.4]]) {
    const s = sway * (z > 20 ? 0.8 : 0.5);
    S.ell(x + s, y - s, z, r, r, 2.8, pine, (lx, ly, lz) => ((Math.floor(lx * 0.8) + Math.floor(ly * 0.8)) % 3 === 0 && lz > z ? pineH : pine));
  }
  // 屋根の鳥（とまって、飛び立って戻る）
  let bx = -1, by = 0, bz = 61, fly = false, dir = 1;
  if (t >= 20) {
    const q = (t - 20) / 28, a = q * TAU;
    bx += Math.sin(a) * 15; by -= Math.sin(a) * 15; bz += Math.sin(q * Math.PI) * 6;
    fly = true; dir = Math.cos(a) >= 0 ? 1 : -1;
  }
  const flap = fly ? (t % 4 < 2 ? 5 : -2.5) : 0, peck = !fly && t > 6 && t < 12 ? 1.6 : 0;
  S.ell(bx, by, bz, 3.2, 3.2, 2.8, bird);
  S.chain([[bx - dir * 2, by + dir * 2, bz], [bx - dir * 5, by + dir * 5, bz + 1]], 1.4, 0.8, bird, null, 0.8);
  S.ball(bx + dir * 2.2, by - dir * 2.2, bz + 2.4 - peck, 2.3, birdH);
  const e = S.proj(bx + dir * 3.6, by - dir * 1.4, bz + 3 - peck);
  S.px(e[0], e[1], black); S.px(e[0] + dir * 3, e[1] + 1, beak); S.px(e[0] + dir * 2, e[1] + 1, beak);
  if (fly) for (const s of [-1, 1]) S.tri([bx - 1.5, by - 1.5, bz + 1], [bx + 1.5, by + 1.5, bz + 1], [bx + s * 6 * 0.6, by + s * 6 * 0.6, bz + flap], 1.2, birdH);
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return yagura_turret_iso;
},
function(){
const salt_boiling_hut_iso = (() => {
  // 藻塩焼きの製塩小屋　12fps・48コマ（アイソメトリック立体）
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
K = 0.781;
const sand = ramp("#e6c890", 0.4), sandD = ramp("#b08a68", 0.45), sea = ramp("#3b7fd4", 0.5), foam = flat("#c4ecff");
const wood = ramp("#9c5c34", 0.55), woodD = ramp("#4a2418", 0.45), thatch = ramp("#d9a028", 0.55), thatchD = ramp("#a86c14", 0.5), thatchH = ramp("#ffc432", 0.45);
const clay = ramp("#c07858", 0.55), clayD = ramp("#a85a48", 0.55), hole = flat("#1a1622"), fire = [flat("#d8621a"), flat("#ff9426"), flat("#ffe466")];
const iron = ramp("#5d6078", 0.55), brine = ramp("#c4ecff", 0.25), white = ramp("#ffffff", 0.3), steam = ramp("#e4e9f2", 0.3), salt = ramp("#f0f4fc", 0.35), blue = flat("#6cbcf0");

function build(t, S) {
  const ph = t * TAU / N;
  const wav = Math.sin(ph * 2) * 1.6;
  S.box(0, 0, -2.5, 21, 21, 2.5, sand, (x, y, z, nx, ny, nz) => {
    const edge = 13 + wav + Math.sin(x * 0.35 + ph * 2) * 1.2;
    if (nz > 0.5) {
      if (y > edge) return y < edge + 1.4 ? foam : ((x + y * 2 + t / 2) % 13 < 2 ? foam : sea);
      return ((Math.floor(x / 2) * 7 + Math.floor(y / 2) * 3) % 11 === 0) ? sandD : sand;
    }
    return y > edge ? sea : sandD;
  });
  // 小屋の奥（壁と柱）
  S.box(-19, -6, 11, 1.6, 13, 11, woodD, (x, y) => ((y + 40) % 4 < 1 ? wood : woodD));
  S.box(-7, -19, 11, 13, 1.6, 11, woodD, (x) => ((x + 40) % 4 < 1 ? wood : woodD));
  for (const [x, y] of [[-18, 6], [6, -18], [-18, -18]]) S.cyl(x, y, 0, 24, 1.8, 1.8, wood);
  const straw = (x, y, z, nx, ny, nz) => {
    const u = Math.abs(nx) > Math.abs(ny) ? y : x;
    if (z < 25.5) return (u + 60) % 3 < 1.4 ? thatchD : thatch;
    if (z > 31 && z < 32.6) return thatchD;
    return (u * 1.4 + z * 0.3 + 60) % 3.4 < 1 ? thatchH : thatch;
  };
  S.frustum(-8, -8, 22, 41, 17, 17, 6, 2, thatch, straw);
  S.chain([[-14, -8, 41.5], [-2, -8, 41.5]], 2.2, 2.2, wood, (x) => (Math.floor(x / 3) % 2 ? woodD : wood), 1.2);
  // かまど
  S.cyl(4, 2, 0, 11, 13, 11.5, clay, (x, y, z, nx, ny, nz) => {
    const a = Math.atan2(y - 2, x - 4);
    if (Math.abs(a - 0.95) * 12 < 6 - Math.max(0, z - 5) && z < 9) return hole;
    return (z % 4 < 0.8 || (a * 12 + (Math.floor(z / 4) % 2) * 3 + 60) % 7 < 0.8) ? clayD : clay;
  });
  const m = S.proj(4 + Math.cos(0.95) * 13.4, 2 + Math.sin(0.95) * 13.4, 1);
  for (let n = -2; n <= 2; n++) {
    const h = 3 + Math.round(Math.abs(Math.sin(ph * 4 + n * 2)) * 4) - Math.abs(n);
    for (let j = 0; j < h; j++) {
      const w = j < h / 2 ? 1 : 0;
      for (let i = -w; i <= w; i++) S.px(m[0] + n * 2.4 + i, m[1] - j, fire[j < 2 ? 2 : j < 4 ? 1 : 0]);
    }
  }
  S.cyl(4, 2, 11, 15, 12, 14.5, iron, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return Math.hypot(x - 4, y - 2) < 12.2 ? brine : iron;
    return iron;
  });
  for (let n = 0; n < 4; n++) {
    const p = S.proj(-2 + n * 4, 2 + ((n * 7) % 9) - 3 + ((t + n * 5) % 12 < 6 ? 1 : 0), 15.6);
    if ((t + n * 7) % 12 < 8) { S.px(p[0], p[1], white[4]); S.px(p[0] + 1, p[1], blue); }
  }
  for (let n = 0; n < 6; n++) {
    const q = (t / N * 2 + n / 6) % 1;
    const o = (n * 7) % 13 - 6 + Math.sin(q * 5 + n) * 2;
    const r = 1.8 + Math.sin(q * Math.PI) * 2.6;
    if (q < 0.92) S.ball(4 + o * 0.7 - q * 3, 2 - o * 0.7 + q * 3, 17 + q * 29, r, steam);
  }
  // 塩の山
  S.cyl(14, -12, 0, 12, 8.4, 0.6, salt);
  S.cyl(19, -5, 0, 6, 4.6, 0.4, salt);
  const sp = Math.floor(t / 8) % 3, s = [[17, -7, 8], [12, -8, 11], [20, -2, 5]][sp], p = S.proj(s[0], s[1], s[2]);
  S.spark(p[0], p[1], t % 8 > 1 && t % 8 < 6 ? 3 : 1, blue[2], white[4]);
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return salt_boiling_hut_iso;
},
function(){
const fuchsia_flower_iso = (() => {
  // 吊り咲きのフクシア　12fps・48コマ（アイソメトリック立体）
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

const OX = 39, OY = 31;
K = 0.629;
const branch = ramp("#73402a", 0.55), leaf = ramp("#36963f", 0.55), leafH = ramp("#6cc24a", 0.5), stem = ramp("#4fae3c", 0.5);
const sepal = ramp("#d02432", 0.55), ovary = ramp("#b3152a", 0.55), purple = ramp("#7a35a8", 0.55), purpleH = ramp("#a64aa8", 0.5);
const pink = flat("#e873b0"), anther = ramp("#ffc432", 0.45), shine = flat("#ffb0d0"), white = flat("#ffffff");

function leafShape(S, p, dir, len, mat) {
  const u = [dir[0], dir[1], dir[2]], l = Math.hypot(u[0], u[1], u[2]);
  for (let i = 0; i < 3; i++) u[i] /= l;
  const tip = [p[0] + u[0] * len, p[1] + u[1] * len, p[2] + u[2] * len];
  const mid = [p[0] + u[0] * len * 0.45, p[1] + u[1] * len * 0.45, p[2] + u[2] * len * 0.45];
  const a = [mid[0] + 4.4, mid[1] + 4.4, mid[2] + 0.5], b = [mid[0] - 3, mid[1] - 3, mid[2] + 4];
  S.tri(p, a, tip, 1.4, mat);
  S.tri(p, b, tip, 1.4, leafH);
  S.wire([p[0] + 0.7, p[1] + 0.7, p[2] + 0.7], [tip[0] + 0.5, tip[1] + 0.5, tip[2] + 0.5], leafH, false);
}

function build(t, S) {
  const ph = t * TAU / N, wind = Math.sin(ph) * 1.2;
  S.chain(bez([-24, 24, -8], [-7, 7, 12], [8, -8, 2], 14), 2.2, 1.8, branch, null, 1.1);
  S.chain(bez([8, -8, 2], [16, -16, -3], [22, -22, -10], 10), 1.7, 1, branch, null, 1);
  leafShape(S, [-15, 15, -1], [-0.2, -1, 0.7 + wind * 0.05], 17, leaf);
  leafShape(S, [-4, 4, 4], [-0.7, -0.9, 0.55 - wind * 0.05], 15, leaf);
  leafShape(S, [7, -7, 2], [0.5, -0.8, 0.6 + wind * 0.08], 17, leaf);
  leafShape(S, [17, -17, -4], [1, 0, -0.1 - wind * 0.05], 13, leaf);
  function flower(x, y, z, a, s, drop) {
    S.xf(Rax(1, 1, 1, a), [x, y, z]);
    const top = z - drop;
    S.chain([[x, y, z], [x + 1, y + 1, top]], 0.8, 0.8, stem, null, 0.8);
    S.ell(x + 1, y + 1, top - 3 * s, 2.8 * s, 2.8 * s, 3.8 * s, ovary);
    const cx = x + 1, cy = y + 1;
    const skirt = top - 7 * s;
    for (const [dx, dy] of [[-2.5, 2.5], [1, 1], [2.5, -2.5]]) {
      S.wire([cx + dx * s * 0.6, cy + dy * s * 0.6, skirt - 8 * s], [cx + dx * s * 1.7, cy + dy * s * 1.7, skirt - 22 * s + Math.abs(dx - dy)], pink, true);
      S.ball(cx + dx * s * 1.7, cy + dy * s * 1.7, skirt - 22 * s + Math.abs(dx - dy), 1.6, anther);
    }
    S.cyl(cx, cy, skirt - 12 * s, skirt, 7.4 * s, 3.2 * s, purple, (lx, ly, lz) => {
      const an = Math.atan2(ly - cy, lx - cx);
      if (lz < skirt - 9.5 * s && Math.cos(an * 6) < -0.6) return null;
      return Math.cos(an * 6 + 1.2) > 0.55 ? purpleH : purple;
    });
    for (let k = 0; k < 4; k++) {
      const an = k * TAU / 4 + 0.25, c = Math.cos(an), d = Math.sin(an);
      S.chain([[cx + c * 2 * s, cy + d * 2 * s, skirt + 0.5], [cx + c * 8.5 * s, cy + d * 8.5 * s, skirt - 1.5 * s], [cx + c * 13 * s, cy + d * 13 * s, skirt + 4 * s]], 2.4 * s, 0.7, sepal, null, 0.8);
    }
    const g = S.proj(cx - s, cy + 2.4 * s, top - 2 * s);
    S.px(g[0], g[1], shine);
    S.xf(null);
  }
  flower(-13, 13, 1, 0.2 * Math.sin(ph * 2) + 0.05, 1.05, 6);
  flower(6, -5, 4, 0.2 * Math.sin(ph * 2 - 1.6) - 0.04, 1.35, 9);
  S.xf(Rax(1, 1, 1, 0.3 * Math.sin(ph * 2 - 2.8)), [22, -22, -10]);
  S.wire([22, -22, -10], [22, -22, -18], stem, true);
  S.ell(22, -22, -20, 1.8, 1.8, 2.2, stem);
  S.ell(22, -22, -26, 3, 3, 5.6, ovary);
  S.ball(22, -22, -33, 1.2, purple);
  S.xf(null);
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return fuchsia_flower_iso;
},
function(){
const cordyceps_fungus_iso = (() => {
  // 冬虫夏草　12fps・48コマ（アイソメトリック立体）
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

const OX = 40, OY = 58;
K = 0.835;
const soil = ramp("#6e4428", 0.55), soilT = ramp("#8a5832", 0.5), soilD = ramp("#4a2418", 0.4), pebble = ramp("#d8b890", 0.45);
const husk = ramp("#c99a60", 0.55), huskD = ramp("#8a5832", 0.5), huskH = ramp("#e6b070", 0.4), eye = ramp("#2e2a40", 0.35), leg = flat("#b08a68");
const stalk = ramp("#ff8a1c", 0.55), club = ramp("#ffa428", 0.5), clubH = ramp("#ffd23c", 0.4), dot = ramp("#c4500c", 0.4), grass = ramp("#36963f", 0.55);
const spore = flat("#ffe466"), sporeD = flat("#ffc432"), spark = flat("#ffffff");

function build(t, S) {
  const ph = t * TAU / N;
  const soilPat = (x, y, z) => { const h = (Math.floor(x / 2.6) * 7 + Math.floor(y / 2.6) * 11 + 200) % 13; return h < 2 ? soilD : h < 5 ? soil : soilT; };
  S.cyl(0, 0, -4, 3, 21, 22, soil, (x, y, z, nx, ny, nz) => (nz > 0.5 ? soilPat(x, y, z) : (x - y + z * 3 + 90) % 9 < 1.4 ? soilD : soil));
  S.ell(0, 0, 2.5, 18, 18, 4, soil, soilPat);
  for (const [x, y] of [[-4, 17], [16, 2], [-16, -2]]) S.ell(x, y, 3.4, 2.4, 2, 1.8, pebble);
  // 虫の抜け殻
  const body = [[-11, 17], [-6.5, 14.5], [-2, 12.5], [2.5, 11], [7, 9], [11.5, 6]];
  body.forEach(([x, y], n) => {
    const r = 3.2 + Math.sin((n + 0.6) / 6 * Math.PI) * 2;
    S.ell(x, y, 7, r, r, r, n % 2 ? husk : huskD, (lx, ly, lz) => (lz > 7 + r * 0.6 ? huskH : n % 2 ? husk : huskD));
    S.path([[x, y + r - 0.5, 6], [x + 1, y + r + 3, 3.4]], leg, true);
  });
  S.ball(15, 2, 8, 5.4, husk);
  S.ball(18, 4, 10, 1.9, eye);
  S.ball(17, -1, 10, 1.9, eye);
  S.path([[18, 3, 12], [22, 2, 15], [22, -2, 18]], leg, true);
  const gr = (1 - Math.cos(ph)) / 2;
  const tip = [-2 + Math.sin(ph) * 2, -2 - Math.sin(ph) * 2, 32 + gr * 13];
  const stick = (from, ctl, to, r0, r1, hr, hz) => {
    S.chain(bez(from, ctl, to, 14), r0, r1, stalk, null, 1);
    S.ell(to[0], to[1], to[2] + hz * 0.5, hr, hr, hz, club, (x, y, z) => {
      const h = (Math.floor(x / 1.7) * 3 + Math.floor(z / 2) * 5 + Math.floor(y / 1.7) + 300) % 7;
      return h === 0 ? dot : h === 3 ? clubH : club;
    });
  };
  stick([11, 3, 9], [6, -6, 30], tip, 1.7, 2.2, 3.9, 7.5);
  stick([13, -1, 9], [14, -14, 18], [10 + Math.sin(ph + 1), -14, 24], 1.4, 1.6, 2.7, 4.6);
  stick([8, 5, 9], [-8, 6, 14], [-14 - Math.sin(ph), 2, 22 + gr * 3], 1.4, 1.5, 2.6, 4.2);
  for (const [x, y] of [[-15, 11], [14, -13], [-8, -16]]) {
    for (const [dx, dz] of [[-3, 7], [0, 10], [3, 6]]) S.chain([[x, y, 3], [x + dx, y - dx, 3 + dz]], 1.3, 0.5, grass, null, 0.8);
  }
  const top = S.proj(tip[0], tip[1], tip[2] + 14);
  for (let n = 0; n < 12; n++) {
    const q = (t / N + n / 12) % 1, s = n % 2 ? 1 : -1;
    const x = top[0] + s * (3 + q * 18) + Math.sin(q * 8 + n) * 2, y = top[1] + 3 - Math.sin(q * 2.6) * 7 + q * q * 14;
    S.px(x, y, q < 0.5 ? spore : sporeD);
    if (q < 0.55) { S.px(x + 1, y, sporeD); S.px(x, y + 1, sporeD); }
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return cordyceps_fungus_iso;
},
function(){
const jinbaori_iso = (() => {
  // 戦装束の陣羽織　12fps・48コマ（アイソメトリック立体）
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

const OX = 38, OY = 62;
K = 0.834;
const red = ramp("#d02432", 0.55), redD = ramp("#a3162a", 0.55), redH = ramp("#ec3d3c", 0.45), black = ramp("#2e2a40", 0.45), inner = ramp("#6e0f1e", 0.45);
const gold = ramp("#ffc432", 0.45), goldH = ramp("#ffe466", 0.3), goldD = ramp("#cf8d1e", 0.45), fur = ramp("#e4e9f2", 0.4), furH = ramp("#ffffff", 0.3);
const wood = ramp("#9c5c34", 0.55), shine = flat("#fff6c0"), white = flat("#ffffff");

function build(t, S) {
  const ph = t * TAU / N;
  const wv = i => Math.sin(ph * 2 - i * 0.9);
  // 掛け竿
  S.chain([[-24, -3, 49], [24, -3, 49]], 1.6, 1.6, wood, null, 1);
  for (const x of [-25, 25]) S.ball(x, -3, 49, 2.8, gold);
  S.chain([[0, -3, 49], [0, -3, 56]], 1, 1, goldD, null, 0.9);
  // 身頃：縦の布を並べ、裾ほど大きくはためかせる
  const n = 10;
  const top = i => [-13 + i * 2.6, 46];
  const hemX = i => -24 + i * 4.8 + wv(i) * 1.4, hemY = i => wv(i) * 4.4 * 1 + Math.sin(i * Math.PI) , hemZ = i => wv(i) * 2.2;
  for (let i = 0; i < n; i++) {
    const a = [top(i)[0], 0, 46], b = [top(i + 1)[0], 0, 46];
    const c = [hemX(i + 1), hemY(i + 1), hemZ(i + 1)], d = [hemX(i), hemY(i), hemZ(i)];
    const m0 = [(a[0] + d[0]) / 2, hemY(i) * 0.3, (46 + d[2]) / 2], m1 = [(b[0] + c[0]) / 2, hemY(i + 1) * 0.3, (46 + c[2]) / 2];
    const tone = wv(i + 0.5) > 0.35 ? redH : wv(i + 0.5) < -0.35 ? redD : red;
    const base = i === 4 || i === 5 ? (x, y, z) => (z < 16 ? inner : tone) : null;
    S.quad(a, b, m1, m0, 2, tone);
    const hz = (hemZ(i) + hemZ(i + 1)) / 2;
    S.quad(m0, m1, c, d, 2, tone, (x, y, z) => {
      const u = (x - d[0]) / ((c[0] - d[0]) || 1), h = z - (d[2] + (c[2] - d[2]) * u);
      if (h < 3.6) return h < 1.2 + 2.2 * Math.abs(u - 0.5) ? black : gold;
      if (h < 6.6) return black;
      if (h < 8) return gold;
      return base ? base(x, y, z) : tone;
    });
  }
  // 肩の張り出し
  for (const s of [-1, 1]) {
    const lift = wv(s * 2) * 1.2;
    const m = s < 0 ? redH : redD;
    S.quad([s * 11, 0.5, 47], [s * 21, 0.5, 45 + lift], [s * 18, 0.5, 35 + lift], [s * 12, 0.5, 31], 2.4, m);
    S.chain([[s * 21, 1.6, 45 + lift], [s * 18, 1.6, 35 + lift], [s * 12.5, 1.6, 31]], 1.3, 1.3, black, null, 0.9);
    S.chain([[s * 13, 1.6, 47], [s * 21, 1.6, 45 + lift]], 0.9, 0.9, gold, null, 0.8);
  }
  // 日の丸紋
  S.ypr(1.4, 3.6, ngon(0, 21, 9, 20), goldD);
  S.ypr(3.6, 4.6, ngon(0, 21, 7, 20), gold, (x, y, z) => ((x + 2.6) * (x + 2.6) + (z - 24) * (z - 24) < 10 ? goldH : gold));
  const gl = (t % 24) * 1.8 - 14;
  for (let v = -8; v <= 8; v++) {
    const u = gl - v * 0.5;
    if (u * u + v * v < 45) { const p = S.proj(u, 4.8, 21 - v); S.px(p[0], p[1], shine); S.px(p[0] + 1, p[1], white); }
  }
  // 襟（黒地の合わせと白い毛皮）
  S.tri([-9, 2, 46], [9, 2, 46], [0, 2, 34], 2.4, black);
  for (const s of [-1, 1]) {
    S.path([[s * 7.5, 3.8, 45], [0, 3.8, 36]], gold, false);
    for (let k = 0; k < 6; k++) S.ball(s * (13 - k * 1.9), 2, 46.6 - k * 2.5, 3.2 - k * 0.2, k % 2 ? furH : fur);
  }
  for (let x = -10; x <= 10; x += 4) S.ball(x, -0.5, 47.5, 3, fur);
  S.chain([[-6, 4, 33], [0, 5, 30 + wv(1) * 0.5], [6, 4, 33]], 1.1, 1.1, gold, null, 0.9);
  S.ball(0, 5.5, 30 + wv(1) * 0.5, 2.4, redH);
  if (t % 24 > 14 && t % 24 < 22) { const p = S.proj(6, 5, 30); S.spark(p[0], p[1], t % 24 > 16 && t % 24 < 20 ? 3 : 2, goldH[2], white[2]); }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return jinbaori_iso;
},
function(){
const rattan_shield_iso = (() => {
  // 藤編みの円盾　12fps・48コマ（アイソメトリック立体）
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

const OX = 43, OY = 65;
K = 0.896;
const vine = ramp("#c4844a", 0.55), vineH = ramp("#e6b070", 0.4), vineD = ramp("#73402a", 0.5), rim = ramp("#9c5c34", 0.6), gold = ramp("#ffc432", 0.45);
const orange = ramp("#f57a1a", 0.5), orangeH = ramp("#ff9c32", 0.4), cream = ramp("#fff3d8", 0.25), black = ramp("#251728", 0.3), eyeY = ramp("#ffe466", 0.25), white = ramp("#ffffff", 0.2);
const red = ramp("#a3162a", 0.4), pink = ramp("#ff7a62", 0.35), rock = ramp("#8b92a8", 0.55), dust = flat("#bcc4d6"), sp = flat("#ffc432"), spH = flat("#ffe466");

// 虎の顔（左半分。右は鏡写し）
const face = [
  "...kk.........",
  "..kook........",
  ".koppok.......",
  ".koppokkkkkkkk",
  ".kopooooookoko",
  "..koooooooooko",
  ".kooowwwwoooko",
  ".koowwwwwwoooo",
  "kkkookkkkkoooo",
  "koookyykyykooo",
  "kkkokyykyykoOO",
  "kooookkkkkooOO",
  "kkkkooooooooOO",
  "koooowwwwoowww",
  "kkkowwwwwwwwkk",
  "kooowwkwwwwwwk",
  ".kkwwwwkwwkkkk",
  ".kowwwwwwkrrrr",
  "..kwwwwwkrWrrr",
  "..kowwwwkrWrrr",
  "...koooookrrrr",
  "....kkoooookkk",
  "......kkkkkkkk"
];
const faceHurt = face.map((r, i) => i === 8 ? "kkkooooooooooo" : i === 9 ? "koookkkoooooOO" : i === 10 ? "kkkooookkkkoOO" : i === 11 ? "kooooooooooOOO" : r);
const faceC = { k: flat("#251728"), o: flat("#f57a1a"), O: flat("#ff9c32"), w: flat("#fff3d8"), y: flat("#ffe466"), r: flat("#a3162a"), p: flat("#ff7a62"), W: flat("#ffffff") };
function tiger(x, z, hurt) {
  let c = Math.round(x * K) + 13;
  const row = Math.round(-z * K) + 11;
  if (c > 13) c = 26 - c;
  const r = (hurt ? faceHurt : face)[row];
  const ch = r && c >= 0 ? r[c] : ".";
  return ch && ch !== "." ? faceC[ch] : null;
}

function build(t, S) {
  const k = t % 24;
  const impact = k >= 10 && k < 16 ? (16 - k) / 6 : 0;
  const push = impact * 3.4;
  const cz = 27, oy = -push;
  S.ypr(oy - 5, oy - 1, ngon(0, cz, 25, 28), vineD);
  S.ypr(oy - 1, oy + 1.5, ngon(0, cz, 24.4, 28), vine, (x, y, z) => {
    const dx = x, dz = z - cz, r = Math.hypot(dx, dz), a = Math.atan2(dz, dx);
    const hurt = impact > 0;
    const f = tiger(dx, dz, hurt);
    if (f) return f;
    const band = (r + a / TAU * 3.8 + 38) % 3.8;
    const lit = dz - dx > 8;
    if (band < 1.1) return vineD;
    if (Math.floor((a + Math.PI) * r / 3.4) % 2 === 0) return lit ? vineH : vine;
    return lit ? vine : rim;
  });
  const ringPts = [];
  for (let i = 0; i <= 36; i++) { const a = i * TAU / 36; ringPts.push([Math.cos(a) * 24, oy + 1, cz + Math.sin(a) * 24]); }
  S.chain(ringPts, 2.2, 2.2, rim, (x, y, z) => ((Math.floor((x + z) / 2.4) & 1) && z > cz ? vine : rim), 1.6);
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; S.ball(Math.cos(a) * 24, oy + 3, cz + Math.sin(a) * 24, 1.3, gold); }
  // 飛んでくる石（左手前から当たって弾かれる）
  let rx, ry, rz;
  if (k < 10) { const q = k / 10; rx = -20 + q * 10; ry = 12 - q * 6; rz = 48 - q * 12; }
  else { const q = (k - 10) / 14; rx = -10 - q * 12; ry = 6 + q * 8; rz = 36 + Math.sin(q * 2.6) * 18 - q * q * 34; }
  S.ell(rx, ry, rz, 4.4, 4, 3.8, rock);
  const p = S.proj(rx, ry, rz);
  if (k < 10) for (let j = 0; j < 4; j++) { S.px(p[0] - 5 - j, p[1] - 3 - j * 0.6, dust); S.px(p[0] - 2 - j, p[1] - 6 - j * 0.6, dust); }
  if (k >= 10 && k < 15) {
    const h = S.proj(-11, oy + 3, 36), r = k - 8;
    S.spark(h[0], h[1], Math.min(7, r + 2), sp[2], spH[2]);
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) for (let j = 2; j < r + 1; j++) S.px(h[0] + dx * j, h[1] + dy * j, sp);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return rattan_shield_iso;
},
function(){
const jabberwock_iso = (() => {
  // 鏡の国の怪物ジャバウォック　12fps・48コマ（アイソメトリック立体）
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

const OX = 37, OY = 61;
K = 0.736;
const green = ramp("#36963f", 0.6), greenD = ramp("#1f6b3a", 0.55), greenH = ramp("#6cc24a", 0.45), belly = ramp("#f0dcb4", 0.45), bellyL = ramp("#d8b890", 0.45);
const wing = ramp("#6b2d8a", 0.55), wingD = ramp("#3e1a58", 0.45), bone = ramp("#a64aa8", 0.5), horn = ramp("#fff3d8", 0.4), tooth = ramp("#ffffff", 0.3);
const eyeR = ramp("#d02432", 0.4), eyeY = flat("#ffe466"), eyeO = flat("#ffc432"), pupil = flat("#1a1622"), white = flat("#ffffff"), flame = flat("#ff9426"), mouth = flat("#6e0f1e");

function build(t, S) {
  const ph = t * TAU / N, sw = Math.sin(ph), flap = Math.sin(ph * 2) * 4;
  // 翼（背中から左右へ）
  for (const s of [-1, 1]) {
    const root = [s * 5, -7, 22], W = s < 0 ? [[-20, 0], [-32, 7], [-29, 6], [-19, 1], [-8, -4]] : [[12, -17], [19, -29], [17, -27], [12, -18], [6, -11]];
    const at = (i, z) => [W[i][0], W[i][1], z];
    const elbow = at(0, 42 + flap * 0.6), tip = at(1, 44 + flap), p1 = at(2, 27 + flap * 0.8), p2 = at(3, 22 + flap * 0.4), p3 = at(4, 15);
    const m = s < 0 ? wing : wingD;
    S.tri(elbow, tip, p1, 1.4, m); S.tri(elbow, p1, p2, 1.4, m); S.tri(elbow, p2, p3, 1.4, m); S.tri(elbow, p3, root, 1.4, m);
    S.chain([root, elbow, tip], 1.8, 0.8, bone, null, 1);
    S.chain([elbow, p1], 0.9, 0.6, bone, null, 0.9);
    S.chain([elbow, p2], 0.9, 0.6, bone, null, 0.9);
    S.ball(elbow[0], elbow[1], elbow[2] + 2.4, 1.3, horn);
  }
  // しっぽ
  const tail = bez([-2, -8, 9], [18 + sw * 2, -20, 0], [22 + sw * 2, -8, 12], 14);
  S.chain(tail, 4.2, 1.3, greenD, null, 1.3);
  const te = tail[tail.length - 1];
  S.tri([te[0] - 3, te[1], te[2] - 1], [te[0] + 1, te[1] + 1, te[2] + 7], [te[0] + 4, te[1] - 1, te[2] - 1], 2, bone);
  // 胴と脚
  S.ell(0, -2, 14, 9.6, 10.4, 10.6, green);
  S.ell(0.6, 2.6, 13, 7, 7.4, 8.6, belly, (x, y, z) => ((z + 100) % 3.4 < 0.8 ? bellyL : belly));
  for (const s of [-1, 1]) {
    S.chain([[s * 6, 0, 11], [s * 10.5, 3, 5], [s * 10.5, 5, 1]], 3.6, 2.4, green, null, 1.2);
    S.ell(s * 10.5, 7, 0.5, 3.4, 4.6, 2.4, greenH);
    for (let j = -1; j <= 1; j++) S.chain([[s * 10.5 + j * 2.4, 10, 0.6], [s * 10.5 + j * 3, 13.5, -1]], 1, 0.4, horn, null, 0.7);
    S.chain([[s * 7, 5, 19], [s * 11, 10, 15 + sw * s], [s * 9, 13, 17 + sw * s]], 2, 1.5, greenH, null, 1);
    for (let j = -1; j <= 1; j++) S.chain([[s * 9 + j * 1.4, 14, 17 + sw * s], [s * 9 + j * 2.4, 16.5, 14 + sw * s]], 0.8, 0.4, horn, null, 0.6);
  }
  // くねる首と背びれ
  const hx = Math.sin(ph * 2) * 3 - 2, hy = 9 + Math.sin(ph) * 1, hz = 50 + Math.cos(ph) * 3;
  const neck = bez([0, -1, 20], [sw * 9, -9, 34], [-sw * 2, 0, 37], 10).concat(bez([-sw * 2, 0, 37], [-sw * 7, 8, 41], [hx, hy - 3, hz - 2], 8));
  S.chain(neck, 4.4, 3.6, green, (x, y, z, nx, ny) => (ny > 0.72 ? belly : green), 1.3);
  for (let i = 2; i < neck.length - 2; i += 3) {
    const p = neck[i];
    S.tri([p[0], p[1] - 3, p[2] - 2], [p[0], p[1] - 8, p[2] + 2], [p[0], p[1] - 3, p[2] + 3], 1.6, bone);
  }
  const jaw = t % 8 < 4 ? 0 : 2.6;
  S.ell(hx, hy + 6, hz - 4.6 - jaw, 4.4, 6.4, 1.8, greenD);
  if (jaw) S.ell(hx, hy + 5.5, hz - 3.4, 3.8, 5.6, 1.4, ramp("#6e0f1e", 0.4));
  S.ell(hx, hy, hz + 1, 7.8, 7.4, 7, green);
  S.ell(hx, hy + 7, hz - 0.6, 5.4, 6.4, 3.6, greenH);
  for (const s of [-1, 1]) S.ball(hx + s * 2, hy + 12.6, hz + 1.2, 1, greenD);
  // 前歯
  S.box(hx - 1.9, hy + 11.6, hz - 4.8, 1.6, 1, 2.9, tooth);
  S.box(hx + 1.9, hy + 11.6, hz - 4.8, 1.6, 1, 2.9, tooth);
  for (const s of [-1, 1]) {
    S.chain(bez([hx + s * 3, hy - 2, hz + 6], [hx + s * 4, hy - 6, hz + 15], [hx + s * 9, hy - 4, hz + 13 + sw], 8), 1.4, 0.7, horn, null, 0.8);
    S.ball(hx + s * 9, hy - 4, hz + 13 + sw, 1.4, bone);
    // 燃える眼
    const ex = hx + s * 4.6, ey = hy + 4.6, ez = hz + 4.6;
    S.ball(ex, ey, ez, 3.4, eyeR);
    const p = S.proj(ex + 1.4, ey + 2.4, ez + 1.4);
    const c = t % 12 < 6 ? eyeY : eyeO;
    for (let j = -1; j <= 1; j++) for (let i = -2; i <= 1; i++) S.px(p[0] + i, p[1] + j, c);
    S.px(p[0], p[1] - 1, pupil); S.px(p[0], p[1], pupil); S.px(p[0], p[1] + 1, pupil); S.px(p[0] - 2, p[1] - 1, white);
    if (t % 12 < 6) { S.px(p[0] + s, p[1] - 4, flame); S.px(p[0] + s * 2, p[1] - 5, flame); S.px(p[0] + s * 4, p[1] - 1, flame); }
    S.chain([[hx + s * 3.6, hy + 11, hz - 0.5], [hx + s * 9, hy + 12, hz - 3], [hx + s * 10 + sw * 2, hy + 10, hz - 9]], 0.7, 0.5, greenH, null, 0.6);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return jabberwock_iso;
}
]);
