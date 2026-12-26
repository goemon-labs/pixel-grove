window.pixelBatch("5071-iso",[
function(){
const arrow_rain_iso = (() => {
  // 降り注ぐ矢の雨　12fps・48コマ（アイソメトリック立体）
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

  let prims = [], sparks = [], curM = null, curT = null, lines = [], over = []; // K=画面への拡大率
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
  function polyPlanes(pts, ax) { // ax: 0=xy 1=xz 2=yz // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  const tint = c => typeof c === "number" ? c : c[2];
  const S = {
    xpr(x0, x1, pts, mat, pat) { // 横方向(x)に伸びる板（pts は yz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    hull(plan, side, mat, pat) { // 上から見た形(xy)と横から見た形(xz)を重ねた立体
      const pl = polyPlanes(plan, 0).concat(polyPlanes(side, 1));
      const ys = plan.map(p => p[1]), lo = Math.min(...ys), hi = Math.max(...ys);
      const [c, r] = bounds(side.map(p => [p[0], lo, p[1]]).concat(side.map(p => [p[0], hi, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ棒（部品座標の z が棒の長さ方向）
      const A = world(a), B = world(b);
      let ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2];
      const L = Math.hypot(ux, uy, uz) || 0.01; ux /= L; uy /= L; uz /= L;
      let vx = -uy, vy = ux, vz = 0;
      const l = Math.hypot(vx, vy);
      if (l < 1e-6) { vx = 1; vy = 0; } else { vx /= l; vy /= l; }
      const wx = uy * vz - uz * vy, wy = uz * vx - ux * vz, wz = ux * vy - uy * vx;
      const sm = curM, st = curT;
      curM = [vx, wx, ux, vy, wy, uy, vz, wz, uz]; curT = A;
      add(1, { c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L / 2), mat, pat });
      curM = sm; curT = st;
    },
    tube(pts, r0, r1, mat, pat) { // 点列を丸い管でつなぐ
      const n = pts.length - 1, rr = i => r0 + (r1 - r0) * i / n;
      for (let i = 0; i <= n; i++) {
        S.ell(pts[i][0], pts[i][1], pts[i][2], rr(i), rr(i), rr(i), mat, pat);
        if (i < n) S.rod(pts[i], pts[i + 1], rr(i), rr(i + 1), mat, pat);
      }
    },
    line(a, b, c) { lines.push([world(a), world(b), tint(c)]); }, // 1ドットの線（奥行き判定あり）
    px(x, y, c) { over.push([Math.round(x), Math.round(y), tint(c), 0]); }, // 画面上の点
    bead(x, y, c) { over.push([Math.round(x), Math.round(y), tint(c), 1]); }, // 縁どり付きの点
    at(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; },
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
    spark(x, y, r, c1, c2) { sparks.push([x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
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
    prims = []; sparks = []; lines = []; over = []; curM = null; curT = null;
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
    let ln = prims.length + 1;
    for (const [a, b, c] of lines) {
      ln++;
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(ax + (bx - ax) * k), y = Math.round(ay + (by - ay) * k);
        if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
        const i = y * size + x, dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + 1;
        if (dv <= dep[i]) continue;
        dep[i] = dv; oid[i] = ln; col[i] = c; lin[i] = c;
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
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    for (const [x, y, c, edge] of over) {
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (edge) for (const j of [i - 1, i + 1, i - size, i + size]) if (!px[j]) px[j] = OUT;
      px[i] = c;
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 43, OY = 53, K = 0.67;
  const PI = Math.PI, TAU = Math.PI * 2;

const soil = ramp("#8a5a34", 0.55), soilL = ramp("#a8743c", 0.5), grass = ramp("#7a9a40", 0.5), wood = ramp("#c8964a", 0.55), steel = ramp("#a3a5bc", 0.55);
const dust = ramp("#e6bd6c", 0.35), red = ramp("#d02432", 0.45), blue = ramp("#3a6cc4", 0.45), green = ramp("#3aa34e", 0.45);
const hole = flat("#4a241c"), Q = pack(rgb("#fff3a6")), D = pack(rgb("#a3a5bc"));

function build(t, S) {
  // 地面のタイル
  S.box(0, 0, -4, 19, 19, 4, soil, (x, y, z, nx, ny, nz) => {
    const n = ((Math.floor(x / 3) * 7 + Math.floor(y / 3) * 13 + Math.floor(z / 2) * 5) % 11 + 11) % 11;
    if (nz > 0.5) return n === 0 ? grass : n < 3 ? soilL : soil;
    return z > -1.6 ? grass : n === 1 ? soilL : soil;
  });
  const u = [0.42, -0.12, -0.9];
  const n = Math.hypot(u[0], u[1], u[2]), d = [u[0] / n, u[1] / n, u[2] / n];
  const arrow = (tip, shake, buried, fl) => {
    const at = k => [tip[0] - d[0] * k + shake * (k / 24), tip[1] - d[1] * k - shake * (k / 24), tip[2] - d[2] * k];
    S.rod(at(buried ? 1 : 4), at(22), 0.9, 0.9, wood);
    if (!buried) S.rod(at(5), at(0), 2.4, 0.2, steel);
    S.rod(at(16), at(23), 2.6, 1.4, fl);
    S.ell(...at(23.4), 1.2, 1.2, 1.2, wood);
  };
  const list = [[-11, -10], [7, -12], [-3, -3], [13, -1], [-13, 4], [3, 7], [-6, 13], [11, 12], [2, -16]]
    .map((q, i) => ({ x: q[0], y: q[1], o: (i * 16 + (i / 3 | 0)) % 48, m: [red, blue, green][(i + (i / 3 | 0)) % 3] }));
  for (const q of list) {
    const k = (t - q.o + 60) % 48;
    if (k >= 16 && k < 36) {
      S.cyl(q.x, q.y, -0.6, 0.3, 3, 3, hole);
      arrow([q.x, q.y, 0], k < 22 ? [3, -3, 2, -2, 1, 0][k - 16] : 0, true, q.m);
    } else if (k < 16) {
      const h = (16 - k) * 1.35;
      const tip = [q.x - d[0] * h, q.y - d[1] * h, -d[2] * h];
      arrow(tip, 0, false, q.m);
      for (let j = 25; j < 32; j += 2) { const q = S.at(tip[0] - d[0] * j, tip[1] - d[1] * j, tip[2] - d[2] * j); S.px(q[0], q[1], D); }
    }
  }
  // 土煙
  for (const q of list) {
    const k = (t - q.o + 60) % 48 - 16;
    if (k >= 0 && k < 8) {
      const r = 3.6 - k * 0.3;
      S.ell(q.x - 3 - k * 0.7, q.y + 2 + k * 0.4, 1.5 + k * 0.5, r, r, r, dust);
      S.ell(q.x + 3 + k * 0.6, q.y - 2 - k * 0.5, 1.5 + k * 0.4, r * 0.9, r * 0.9, r * 0.9, dust);
      if (k < 4) { const p = S.at(q.x + 1, q.y + 1, 2); S.spark(p[0], p[1], 2 - (k >> 1), WHITE, Q); }
    }
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return arrow_rain_iso;
},
function(){
const orbiting_rocks_iso = (() => {
  // 周回する岩の盾　12fps・48コマ（アイソメトリック立体）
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

  let prims = [], sparks = [], curM = null, curT = null, lines = [], over = []; // K=画面への拡大率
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
  function polyPlanes(pts, ax) { // ax: 0=xy 1=xz 2=yz // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  const tint = c => typeof c === "number" ? c : c[2];
  const S = {
    xpr(x0, x1, pts, mat, pat) { // 横方向(x)に伸びる板（pts は yz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    hull(plan, side, mat, pat) { // 上から見た形(xy)と横から見た形(xz)を重ねた立体
      const pl = polyPlanes(plan, 0).concat(polyPlanes(side, 1));
      const ys = plan.map(p => p[1]), lo = Math.min(...ys), hi = Math.max(...ys);
      const [c, r] = bounds(side.map(p => [p[0], lo, p[1]]).concat(side.map(p => [p[0], hi, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ棒（部品座標の z が棒の長さ方向）
      const A = world(a), B = world(b);
      let ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2];
      const L = Math.hypot(ux, uy, uz) || 0.01; ux /= L; uy /= L; uz /= L;
      let vx = -uy, vy = ux, vz = 0;
      const l = Math.hypot(vx, vy);
      if (l < 1e-6) { vx = 1; vy = 0; } else { vx /= l; vy /= l; }
      const wx = uy * vz - uz * vy, wy = uz * vx - ux * vz, wz = ux * vy - uy * vx;
      const sm = curM, st = curT;
      curM = [vx, wx, ux, vy, wy, uy, vz, wz, uz]; curT = A;
      add(1, { c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L / 2), mat, pat });
      curM = sm; curT = st;
    },
    tube(pts, r0, r1, mat, pat) { // 点列を丸い管でつなぐ
      const n = pts.length - 1, rr = i => r0 + (r1 - r0) * i / n;
      for (let i = 0; i <= n; i++) {
        S.ell(pts[i][0], pts[i][1], pts[i][2], rr(i), rr(i), rr(i), mat, pat);
        if (i < n) S.rod(pts[i], pts[i + 1], rr(i), rr(i + 1), mat, pat);
      }
    },
    line(a, b, c) { lines.push([world(a), world(b), tint(c)]); }, // 1ドットの線（奥行き判定あり）
    px(x, y, c) { over.push([Math.round(x), Math.round(y), tint(c), 0]); }, // 画面上の点
    bead(x, y, c) { over.push([Math.round(x), Math.round(y), tint(c), 1]); }, // 縁どり付きの点
    at(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; },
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
    spark(x, y, r, c1, c2) { sparks.push([x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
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
    prims = []; sparks = []; lines = []; over = []; curM = null; curT = null;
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
    let ln = prims.length + 1;
    for (const [a, b, c] of lines) {
      ln++;
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(ax + (bx - ax) * k), y = Math.round(ay + (by - ay) * k);
        if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
        const i = y * size + x, dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + 1;
        if (dv <= dep[i]) continue;
        dep[i] = dv; oid[i] = ln; col[i] = c; lin[i] = c;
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
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    for (const [x, y, c, edge] of over) {
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (edge) for (const j of [i - 1, i + 1, i - size, i + size]) if (!px[j]) px[j] = OUT;
      px[i] = c;
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 38, K = 0.69;
  const PI = Math.PI, TAU = Math.PI * 2;

const rockN = ramp("#b8743c", 0.65), rockF = ramp("#8a5630", 0.6), core = ramp("#ffd447", 0.3), coreL = ramp("#fff3a6", 0.2);
const Y = pack(rgb("#fff3a6")), YD = pack(rgb("#e8aa28")), SAND = pack(rgb("#e6bd6c")), SAND2 = pack(rgb("#c8964a"));

function build(t, S) {
  const rot = t * TAU / 48;
  const orbit = a => [27 * Math.cos(a), 27 * Math.sin(a), 5 * Math.sin(a + 0.9)];
  // 淡い光の輪
  for (let k = 0; k < 96; k++) {
    const lit = ((k - t * 2) % 24 + 24) % 24 < 4;
    const p = orbit(k * TAU / 96), q = orbit((k + 1) * TAU / 96);
    S.line(p, q, lit ? WHITE : Y);
    S.line([p[0], p[1], p[2] - 1.2], [q[0], q[1], q[2] - 1.2], lit ? Y : YD);
  }
  // 中心の光
  const pl = Math.sin(t * PI / 6);
  S.ell(0, 0, 2, 8 + pl * 0.8, 8 + pl * 0.8, 8 + pl * 0.8, core, (x, y, z) => (Math.hypot(x - 1.5, y - 1.5, z - 7) < 5.5 ? coreL : core));
  const c = S.at(0, 0, 2);
  S.spark(c[0] + 2, c[1] - 3, 3 + Math.round(pl), WHITE, Y);
  for (let k = 0; k < 8; k++) {
    const a = k * PI / 4 - rot / 2, r = 13 + ((t + k * 2) % 6);
    S.bead(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r * 0.85, Y);
  }
  // 角ばった岩片
  for (let k = 0; k < 6; k++) {
    const a = rot + k * PI / 3 + 0.25;
    const p = orbit(a), z = p[2] + Math.sin(rot * 3 + k * 2);
    const front = Math.cos(a - PI / 4);
    const s = 3.8 + front * 1.3;
    S.xf(mul(Rz(k * 1.1 + (k % 2 ? 0.4 : -0.3)), Rx(k * 0.5 - 0.6)), [0, 0, 0], [p[0], p[1], z]);
    const planes = [[1, 0, 0.3, s], [-1, 0.2, 0, s * 0.9], [0.1, 1, -0.2, s * 0.85], [0, -1, 0.25, s], [0.2, 0.1, 1, s * 0.8], [-0.1, 0, -1, s * 0.9], [0.7, 0.7, 0.6, s * 1.05], [-0.6, 0.6, 0.7, s], [0.6, -0.7, -0.4, s * 1.1]];
    const flat9 = [];
    for (const [x, y, w, e] of planes) { const l = Math.hypot(x, y, w); flat9.push(x / l, y / l, w / l, e); }
    S.pl([flat9], [[-s, -s, -s], [s, s, s]], front < -0.35 ? rockF : rockN);
    S.xf(null);
    for (let j = 0; j < 4; j++) {
      const u = (t + j * 3 + k * 5) % 12, q = S.at(p[0], p[1], z - s - u * 0.9);
      if (u < 9) S.bead(q[0] - 3 + j * 2, q[1], u < 4 ? SAND : SAND2);
    }
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return orbiting_rocks_iso;
},
function(){
const kei_truck_iso = (() => {
  // 白い軽トラック　12fps・48コマ（アイソメトリック立体）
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

  let prims = [], sparks = [], curM = null, curT = null, lines = [], over = []; // K=画面への拡大率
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
  function polyPlanes(pts, ax) { // ax: 0=xy 1=xz 2=yz // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  const tint = c => typeof c === "number" ? c : c[2];
  const S = {
    xpr(x0, x1, pts, mat, pat) { // 横方向(x)に伸びる板（pts は yz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    hull(plan, side, mat, pat) { // 上から見た形(xy)と横から見た形(xz)を重ねた立体
      const pl = polyPlanes(plan, 0).concat(polyPlanes(side, 1));
      const ys = plan.map(p => p[1]), lo = Math.min(...ys), hi = Math.max(...ys);
      const [c, r] = bounds(side.map(p => [p[0], lo, p[1]]).concat(side.map(p => [p[0], hi, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ棒（部品座標の z が棒の長さ方向）
      const A = world(a), B = world(b);
      let ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2];
      const L = Math.hypot(ux, uy, uz) || 0.01; ux /= L; uy /= L; uz /= L;
      let vx = -uy, vy = ux, vz = 0;
      const l = Math.hypot(vx, vy);
      if (l < 1e-6) { vx = 1; vy = 0; } else { vx /= l; vy /= l; }
      const wx = uy * vz - uz * vy, wy = uz * vx - ux * vz, wz = ux * vy - uy * vx;
      const sm = curM, st = curT;
      curM = [vx, wx, ux, vy, wy, uy, vz, wz, uz]; curT = A;
      add(1, { c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L / 2), mat, pat });
      curM = sm; curT = st;
    },
    tube(pts, r0, r1, mat, pat) { // 点列を丸い管でつなぐ
      const n = pts.length - 1, rr = i => r0 + (r1 - r0) * i / n;
      for (let i = 0; i <= n; i++) {
        S.ell(pts[i][0], pts[i][1], pts[i][2], rr(i), rr(i), rr(i), mat, pat);
        if (i < n) S.rod(pts[i], pts[i + 1], rr(i), rr(i + 1), mat, pat);
      }
    },
    line(a, b, c) { lines.push([world(a), world(b), tint(c)]); }, // 1ドットの線（奥行き判定あり）
    px(x, y, c) { over.push([Math.round(x), Math.round(y), tint(c), 0]); }, // 画面上の点
    bead(x, y, c) { over.push([Math.round(x), Math.round(y), tint(c), 1]); }, // 縁どり付きの点
    at(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; },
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
    spark(x, y, r, c1, c2) { sparks.push([x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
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
    prims = []; sparks = []; lines = []; over = []; curM = null; curT = null;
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
    let ln = prims.length + 1;
    for (const [a, b, c] of lines) {
      ln++;
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(ax + (bx - ax) * k), y = Math.round(ay + (by - ay) * k);
        if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
        const i = y * size + x, dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + 1;
        if (dv <= dep[i]) continue;
        dep[i] = dv; oid[i] = ln; col[i] = c; lin[i] = c;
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
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    for (const [x, y, c, edge] of over) {
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (edge) for (const j of [i - 1, i + 1, i - size, i + size]) if (!px[j]) px[j] = OUT;
      px[i] = c;
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 39, OY = 61, K = 0.92;
  const PI = Math.PI, TAU = Math.PI * 2;

const body = ramp("#e8e6f0", 0.45), trim = ramp("#a3a5bc", 0.55), dark = ramp("#4c4860", 0.55), glass = ramp("#5aa0e8", 0.45), shine = ramp("#c8ecff", 0.25);
const tire = ramp("#38344a", 0.5), hub = ramp("#b8bcd0", 0.55), lamp = ramp("#ffd447", 0.4), tail = ramp("#d02432", 0.5);
const daikon = ramp("#f4f2ea", 0.35), leaf = ramp("#4cbc58", 0.55);
const E = pack(rgb("#d2d8e6")), D = pack(rgb("#9a8fa8"));

function build(t, S) {
  const b = [0, 1, 1, 0, 0, -1, 0, 0][t % 8] * 0.8;
  const hop = [0, 2, 4, 5, 4, 2, 0, -1, 0, 0, 0, 0][t % 12];
  // 車台
  S.box(0, -1, 7.5 + b, 9, 21, 2, dark);
  // 荷台（床とあおり）
  S.box(0, -9, 11 + b, 11, 14, 1.8, body);
  const side = (x, y, z, nx, ny, nz) => (nz > 0.5 ? trim : (z > 14.6 + b && z < 15.6 + b ? trim : body));
  for (const sg of [-1, 1]) S.box(sg * 10.2, -9, 15.4 + b, 0.9, 14, 3, body, side);
  S.box(0, -22.2, 15.4 + b, 11, 0.9, 3, body, side);
  for (const sg of [-1, 1]) S.box(sg * 8.4, -23.2, 12 + b, 1.6, 0.6, 1.4, tail);
  // 運転台
  S.hull([[-11, 5], [11, 5], [11, 22], [-11, 22]], [[-11, 9 + b], [11, 9 + b], [11, 33 + b], [-11, 33 + b]], body);
  S.xpr(-11, 11, [[5, 33 + b], [20, 33 + b], [17.5, 36 + b], [6, 36 + b]], body);
  const win = (x, y, z, nx, ny, nz) => (((x - y + z - b + 200) % 15) < 2.6 ? shine : glass);
  S.box(0, 22.2, 26 + b, 9, 0.5, 5.6, glass, win);
  S.box(11.2, 13.5, 26 + b, 0.5, 6.4, 5.6, glass, win);
  S.box(11.4, 13, 17 + b, 0.4, 1.8, 0.8, dark);
  S.line([11.6, 5.8, 32 + b], [11.6, 5.8, 11 + b], D);
  // 前面
  S.box(0, 22.6, 10.6 + b, 11, 1.4, 2.2, trim);
  for (const sg of [-1, 1]) S.box(sg * 7, 22.4, 17 + b, 2.4, 0.6, 1.8, lamp);
  S.box(0, 22.4, 16.6 + b, 3.4, 0.4, 1, dark);
  S.box(13, 21, 25 + b, 1.4, 1, 3.4, dark);
  // 車輪
  const spin = t * PI / 8;
  for (const y of [-13, 14]) {
    for (const sg of [-1, 1]) {
      S.rod([sg * 8, y, 6.5], [sg * 12.8, y, 6.5], 6.6, 6.6, tire, (x, yy, z, nx, ny, nz) => {
        if (Math.abs(nz) < 0.5) return tire;
        const r = Math.hypot(x, yy);
        if (r > 3.8) return tire;
        const k = ((Math.atan2(yy, x) - spin) / (PI / 2) % 1 + 1) % 1;
        return r < 1.2 || k < 0.24 ? dark : hub;
      });
    }
  }
  // 積んだ大根
  const veg = (x, y, z) => {
    S.tube([[x, y + 7, z], [x, y + 1, z + 0.4], [x, y - 6, z + 0.6]], 1.2, 3.1, daikon);
    for (const [dx, dz] of [[-2.6, 4], [0, 5], [2.8, 3]]) {
      S.rod([x, y - 7, z + 1], [x + dx, y - 11, z + dz + 1], 0.9, 1.1, leaf);
      S.ell(x + dx, y - 11, z + dz + 1, 1.9, 1.9, 1.5, leaf);
    }
  };
  veg(-5, -8, 15.6 + b);
  veg(2, -9, 15.6 + b + hop * 0.4);
  veg(-1.5, -7, 20.5 + b + hop);
  // 土ぼこりと風
  for (let k = 0; k < 3; k++) {
    const u = (t + k * 4) % 12;
    if (u < 8) {
      const q = S.at(3 - k * 4, -26 - u * 0.9, 2 + k + u * 0.6);
      S.bead(q[0], q[1], E); S.bead(q[0] + 1, q[1], D); S.bead(q[0], q[1] - 1, E);
    }
    const w = (t + k * 5) % 12;
    for (let j = 0; j < 7; j++) { const q = S.at(-12 + k * 6, -12 - w - j, 38 - k * 4); S.px(q[0], q[1], D); }
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return kei_truck_iso;
},
function(){
const rice_transplanter_iso = (() => {
  // 田植え機　12fps・48コマ（アイソメトリック立体）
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

  let prims = [], sparks = [], curM = null, curT = null, lines = [], over = []; // K=画面への拡大率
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
  function polyPlanes(pts, ax) { // ax: 0=xy 1=xz 2=yz // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  const tint = c => typeof c === "number" ? c : c[2];
  const S = {
    xpr(x0, x1, pts, mat, pat) { // 横方向(x)に伸びる板（pts は yz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    hull(plan, side, mat, pat) { // 上から見た形(xy)と横から見た形(xz)を重ねた立体
      const pl = polyPlanes(plan, 0).concat(polyPlanes(side, 1));
      const ys = plan.map(p => p[1]), lo = Math.min(...ys), hi = Math.max(...ys);
      const [c, r] = bounds(side.map(p => [p[0], lo, p[1]]).concat(side.map(p => [p[0], hi, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ棒（部品座標の z が棒の長さ方向）
      const A = world(a), B = world(b);
      let ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2];
      const L = Math.hypot(ux, uy, uz) || 0.01; ux /= L; uy /= L; uz /= L;
      let vx = -uy, vy = ux, vz = 0;
      const l = Math.hypot(vx, vy);
      if (l < 1e-6) { vx = 1; vy = 0; } else { vx /= l; vy /= l; }
      const wx = uy * vz - uz * vy, wy = uz * vx - ux * vz, wz = ux * vy - uy * vx;
      const sm = curM, st = curT;
      curM = [vx, wx, ux, vy, wy, uy, vz, wz, uz]; curT = A;
      add(1, { c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L / 2), mat, pat });
      curM = sm; curT = st;
    },
    tube(pts, r0, r1, mat, pat) { // 点列を丸い管でつなぐ
      const n = pts.length - 1, rr = i => r0 + (r1 - r0) * i / n;
      for (let i = 0; i <= n; i++) {
        S.ell(pts[i][0], pts[i][1], pts[i][2], rr(i), rr(i), rr(i), mat, pat);
        if (i < n) S.rod(pts[i], pts[i + 1], rr(i), rr(i + 1), mat, pat);
      }
    },
    line(a, b, c) { lines.push([world(a), world(b), tint(c)]); }, // 1ドットの線（奥行き判定あり）
    px(x, y, c) { over.push([Math.round(x), Math.round(y), tint(c), 0]); }, // 画面上の点
    bead(x, y, c) { over.push([Math.round(x), Math.round(y), tint(c), 1]); }, // 縁どり付きの点
    at(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; },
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
    spark(x, y, r, c1, c2) { sparks.push([x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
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
    prims = []; sparks = []; lines = []; over = []; curM = null; curT = null;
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
    let ln = prims.length + 1;
    for (const [a, b, c] of lines) {
      ln++;
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(ax + (bx - ax) * k), y = Math.round(ay + (by - ay) * k);
        if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
        const i = y * size + x, dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + 1;
        if (dv <= dep[i]) continue;
        dep[i] = dv; oid[i] = ln; col[i] = c; lin[i] = c;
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
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    for (const [x, y, c, edge] of over) {
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (edge) for (const j of [i - 1, i + 1, i - size, i + size]) if (!px[j]) px[j] = OUT;
      px[i] = c;
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 46, K = 0.78;
  const PI = Math.PI, TAU = Math.PI * 2;

const water = ramp("#4a94c8", 0.45), ripple = ramp("#a8dcff", 0.3), mud = ramp("#7a5a3c", 0.55), seed = ramp("#6cd04c", 0.5), seedD = ramp("#2f9a48", 0.5);
const redB = ramp("#d8323a", 0.55), dark = ramp("#4c4860", 0.55), metal = ramp("#b8bcd0", 0.55), tire = ramp("#38344a", 0.5), hub = ramp("#ffd447", 0.45);
const tray = ramp("#8a4a2c", 0.55), shirt = ramp("#3a6cc4", 0.55), skin = ramp("#ffc49a", 0.4), hat = ramp("#e6bd6c", 0.5), band = flat("#d02432"), eye = flat("#251728");
const J = pack(rgb("#a8dcff"));

function build(t, S) {
  const b = t % 8 < 4 ? 0 : 0.8, scroll = t % 12;
  // 植え付け側が手前に来るよう、右上へ向かって進む
  S.xf(Rz(-PI / 2));
  // 水田
  S.box(0, 0, -2.5, 27, 15, 2.5, mud, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return ((x + scroll * 1 + y * 3 + 240) % 12) < 3 && ((y + 40) % 4) < 1.4 ? ripple : water;
    return z > -1.4 ? water : mud;
  });
  // 植わった苗の列
  const sprout = (x, y, s) => {
    S.rod([x, y, 0], [x, y, 6 * s], 0.9, 0.6, seed);
    S.rod([x, y, 0], [x - 2.4 * s, y + 1.4 * s, 4.6 * s], 0.9, 0.4, seedD);
    S.rod([x, y, 0], [x + 1.4 * s, y - 2.4 * s, 4.6 * s], 0.9, 0.4, seed);
  };
  for (const y of [-7, 7]) {
    for (let k = 0; k < 2; k++) {
      const x = -13 - scroll * 0.9 - k * 10.8;
      if (x > -26) sprout(x, y, 1);
    }
  }
  // 車体
  S.box(2, 0, 9.5 + b, 13, 7, 2, dark);
  S.hull([[-6, -8], [18, -6], [18, 6], [-6, 8]], [[-6, 11 + b], [18, 11 + b], [19, 16 + b], [12, 20 + b], [5, 20 + b], [3, 16 + b], [-6, 16 + b]], redB,
    (x, y, z) => (z < 13 + b ? dark : x > 9 && z < 17 + b && Math.floor(z) % 2 === 0 ? dark : redB));
  S.ell(18.4, 3.4, 15 + b, 1.2, 1.6, 1.4, hub);
  // 車輪
  const spin = t * PI / 12;
  for (const [x, r] of [[-3, 8], [13, 6.6]]) {
    for (const sg of [-1, 1]) {
      S.rod([x, sg * 8, r - 1.5], [x, sg * 12, r - 1.5], r, r, tire, (px, py, z, nx, ny, nz) => {
        const d = Math.hypot(px, py), an = Math.atan2(py, px) + spin * 2;
        const k = ((an / (PI / 4)) % 1 + 1) % 1;
        if (Math.abs(nz) < 0.5) return k < 0.4 ? dark : tire;
        if (d > r - 2.2) return tire;
        return d < 1.3 || ((an / (PI / 2)) % 1 + 1) % 1 < 0.22 ? tray : hub;
      });
    }
  }
  // 運転手
  S.box(-2, 0, 17.5 + b, 3, 4, 1.6, dark);
  S.box(-5, 0, 21 + b, 1, 4, 4, dark);
  S.rod([-1, 0, 19 + b], [0, 0, 27 + b], 3.8, 4, shirt);
  for (const sg of [-1, 1]) {
    S.rod([0, sg * 2.4, 19 + b], [8, sg * 3.6, 19.6 + b], 2.2, 1.8, dark);
    S.rod([0, sg * 4.2, 25.6 + b], [8, sg * 4, 24.6 + b], 1.7, 1.3, shirt);
    S.ell(8.4, sg * 4, 24.6 + b, 1.6, 1.6, 1.6, skin);
  }
  S.line([9, -5, 24.6 + b], [9, 5, 24.6 + b], eye[2]);
  S.line([9, 0, 24.6 + b], [11, 0, 19 + b], eye[2]);
  S.ell(1, 0, 32 + b, 4.6, 4.6, 4.6, skin);
  S.ell(4.6, 3, 32.4 + b, 0.8, 0.9, 1.2, eye);
  S.cyl(0.6, 0, 35 + b, 37 + b, 8, 5, hat);
  S.ell(0.6, 0, 37 + b, 4.6, 4.6, 3, hat);
  S.cyl(0.6, 0, 36.6 + b, 37.8 + b, 5, 5, band);
  // 苗の載る台（後ろに傾けて置く）

  S.hull([[-24, -10], [-6, -10], [-6, 10], [-24, 10]], [[-12, 9 + b], [-9, 9 + b], [-18, 24 + b], [-22, 22 + b]], tray);
  for (let i = 0; i < 4; i++) {
    const y = -7.2 + i * 4.8, lift = t % 6 < 3 ? 0 : 1.2;
    for (let j = 0; j < 2; j++) {
      const p = [-13.5 - j * 4.6, y, 14 + j * 7.6 + b - lift];
      S.rod(p, [p[0] + 2.6, y - 1.6, p[2] + 6], 1, 0.6, seed);
      S.rod(p, [p[0] + 3.4, y + 1.4, p[2] + 4.6], 1, 0.6, seedD);
    }
  }
  // 交互に動く植え付け爪
  for (let k = 0; k < 2; k++) {
    const a = t * PI / 6 + k * PI, y = k ? 6 : -6;
    const tip = [-17 + Math.cos(a) * 3.4, y, 5 + Math.sin(a) * 4.4];
    S.rod([-9, y, 11 + b], [-13, y, 12 + b], 1.4, 1.4, metal);
    S.rod([-13, y, 12 + b], tip, 1.4, 1.1, metal);
    for (const dy of [-1.6, 1.6]) S.rod(tip, [tip[0] - 1, y + dy, tip[2] - 3.4], 0.8, 0.6, dark);
    if (Math.sin(a) > 0) S.ell(tip[0], y, tip[2], 1.8, 1.8, 2.6, seed);
    if (Math.sin(a) < -0.6) {
      const q = S.at(-17, y, 2);
      S.bead(q[0] - 4, q[1], WHITE); S.bead(q[0] + 3, q[1] - 2, J); S.bead(q[0] + 4, q[1] + 1, WHITE);
    }
  }
  // 水はね
  for (let k = 0; k < 3; k++) {
    const u = (t + k * 2) % 6;
    const q = S.at(-8 - u * 1.4, 13, 1 + u * (k % 2 ? 0.9 : 0.5));
    S.bead(q[0] - k * 2, q[1], WHITE);
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return rice_transplanter_iso;
},
function(){
const junk_ship_iso = (() => {
  // 扇帆のジャンク船　12fps・48コマ（アイソメトリック立体）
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

  let prims = [], sparks = [], curM = null, curT = null, lines = [], over = []; // K=画面への拡大率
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
  function polyPlanes(pts, ax) { // ax: 0=xy 1=xz 2=yz // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  const tint = c => typeof c === "number" ? c : c[2];
  const S = {
    xpr(x0, x1, pts, mat, pat) { // 横方向(x)に伸びる板（pts は yz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    hull(plan, side, mat, pat) { // 上から見た形(xy)と横から見た形(xz)を重ねた立体
      const pl = polyPlanes(plan, 0).concat(polyPlanes(side, 1));
      const ys = plan.map(p => p[1]), lo = Math.min(...ys), hi = Math.max(...ys);
      const [c, r] = bounds(side.map(p => [p[0], lo, p[1]]).concat(side.map(p => [p[0], hi, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ棒（部品座標の z が棒の長さ方向）
      const A = world(a), B = world(b);
      let ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2];
      const L = Math.hypot(ux, uy, uz) || 0.01; ux /= L; uy /= L; uz /= L;
      let vx = -uy, vy = ux, vz = 0;
      const l = Math.hypot(vx, vy);
      if (l < 1e-6) { vx = 1; vy = 0; } else { vx /= l; vy /= l; }
      const wx = uy * vz - uz * vy, wy = uz * vx - ux * vz, wz = ux * vy - uy * vx;
      const sm = curM, st = curT;
      curM = [vx, wx, ux, vy, wy, uy, vz, wz, uz]; curT = A;
      add(1, { c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L / 2), mat, pat });
      curM = sm; curT = st;
    },
    tube(pts, r0, r1, mat, pat) { // 点列を丸い管でつなぐ
      const n = pts.length - 1, rr = i => r0 + (r1 - r0) * i / n;
      for (let i = 0; i <= n; i++) {
        S.ell(pts[i][0], pts[i][1], pts[i][2], rr(i), rr(i), rr(i), mat, pat);
        if (i < n) S.rod(pts[i], pts[i + 1], rr(i), rr(i + 1), mat, pat);
      }
    },
    line(a, b, c) { lines.push([world(a), world(b), tint(c)]); }, // 1ドットの線（奥行き判定あり）
    px(x, y, c) { over.push([Math.round(x), Math.round(y), tint(c), 0]); }, // 画面上の点
    bead(x, y, c) { over.push([Math.round(x), Math.round(y), tint(c), 1]); }, // 縁どり付きの点
    at(x, y, z) { const p = world([x, y, z]); return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; },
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
    spark(x, y, r, c1, c2) { sparks.push([x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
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
    prims = []; sparks = []; lines = []; over = []; curM = null; curT = null;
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
    let ln = prims.length + 1;
    for (const [a, b, c] of lines) {
      ln++;
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(ax + (bx - ax) * k), y = Math.round(ay + (by - ay) * k);
        if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
        const i = y * size + x, dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + 1;
        if (dv <= dep[i]) continue;
        dep[i] = dv; oid[i] = ln; col[i] = c; lin[i] = c;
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
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    for (const [x, y, c, edge] of over) {
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (edge) for (const j of [i - 1, i + 1, i - size, i + size]) if (!px[j]) px[j] = OUT;
      px[i] = c;
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 52, K = 0.76;
  const PI = Math.PI, TAU = Math.PI * 2;

const wood = ramp("#a0602c", 0.55), woodD = ramp("#73381e", 0.55), deck = ramp("#d8a058", 0.5), goldT = ramp("#ffd447", 0.5), redT = ramp("#d02432", 0.55);
const sailR = ramp("#d8402c", 0.55), sailD = ramp("#b02c28", 0.55), batten = ramp("#73381e", 0.5), mast = ramp("#8a4a2c", 0.55);
const sea = ramp("#3a7cd0", 0.45), sea2 = ramp("#5aa0e8", 0.45), foam = ramp("#d8f0ff", 0.2), white = flat("#ffffff"), dark = flat("#251728");
const J = pack(rgb("#a8dcff")), FLAG = pack(rgb("#ffd447"));

function build(t, S) {
  const a = t * TAU / 48;
  const bob = Math.sin(a * 2) * 1.2, tilt = Math.sin(a * 2 - 1.2) * 0.045;
  const puff = (Math.sin(a * 2 + 0.6) + 1) / 2;
  // 波
  S.box(0, 0, -3, 28, 15, 3, sea, (x, y, z, nx, ny, nz) => {
    const w = Math.sin((x + t * 1.5) * PI / 9 + y * 0.25);
    if (nz > 0.5) return w > 0.82 ? foam : w > 0.2 ? sea2 : sea;
    return z > -1.4 + w * 0.8 ? foam : sea;
  });
  S.xf(Ry(tilt), [0, 0, 6], [0, 0, bob]);
  // 船体と反り上がる船尾
  const plan = [[-24, -7], [-12, -9.5], [10, -9.5], [24, -1.5], [24, 1.5], [10, 9.5], [-12, 9.5], [-24, 7]];
  S.hull(plan, [[-20, 0], [15, 0], [25, 12], [-26, 12]], wood, (x, y, z) => {
    if (z > 10) return goldT;
    if (z > 7.6) return redT;
    return Math.floor(z) % 3 === 0 ? woodD : wood;
  });
  S.hull([[-25, -7.4], [-12, -9.5], [-12, 9.5], [-25, 7.4]], [[-25, 11], [-12, 11], [-12, 16], [-27, 21]], wood,
    (x, y, z, nx, ny, nz) => (nz > 0.45 ? deck : z > 15.6 ? goldT : (Math.abs(((x + 40) % 5) - 2.5) < 0.9 && z > 12.4 && z < 15 ? goldT : wood)));
  S.box(1, 0, 12.2, 13, 7.6, 0.5, deck, (x, y) => (((y + 40) % 4) < 1 ? wood : deck));
  for (const sg of [-1, 1]) {
    S.ell(17, sg * 5.2, 7, 2.6, 2, 2.6, white);
    S.ell(17.8, sg * 6.6, 7, 1.3, 1, 1.4, dark);
  }
  // 扇形の帆（横桟つき）
  const sail = (mx, top, bot, wl, wr) => {
    S.rod([mx, 0, 11], [mx, 0, top + 3], 1.3, 1, mast);
    const h = top - bot, rear = [], front = [];
    for (let k = 0; k <= 4; k++) {
      const v = k / 4, z = top - h * v;
      rear.push([mx - wl * (0.55 + 0.45 * v), z - (k === 0 ? 3 : 0)]);
      front.push([mx + wr * (0.55 + 0.45 * Math.sin(0.4 + v * 2.1)) + puff * 2 * Math.sin(v * PI), z + (k === 0 ? 4 : 1.5)]);
    }
    for (let k = 0; k < 4; k++) {
      const belly = 1.6 + puff * 1.4;
      S.fpr(belly - 0.8, belly + 0.8, [rear[k + 1], front[k + 1], front[k], rear[k]], k % 2 ? sailR : sailD, (x, y, z) => (x > mx + wr * 0.45 ? sailD : sailR));
    }
    for (let k = 0; k <= 4; k++) S.rod([rear[k][0], 3.4 + puff, rear[k][1]], [front[k][0], 3.4 + puff, front[k][1]], 0.8, 0.8, batten);
  };
  sail(-12, 45, 22, 9, 8);
  sail(8, 52, 17, 9, 13);
  // 旗
  const fl = Math.sin(a * 4) * 1.4;
  S.line([8, 0, 55], [8, 0, 60], FLAG);

  S.fpr(-0.6, 0.6, [[-1, 57 + fl], [8, 55], [8, 60]], goldT);
  S.xf(null);
  for (let k = 0; k < 3; k++) {
    const u = (t + k * 4) % 12;
    if (u < 7) {
      const q = S.at(25 + u * 0.4, 3 - k * 4, 3 + u * 1.2 - u * u * 0.12);
      S.bead(q[0], q[1], WHITE); S.bead(q[0] + 2 - k, q[1] + 1, J);
    }
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return junk_ship_iso;
},
function(){
const loot_beam_iso = (() => {
  // 希少品の光柱　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 58, EDGE = 7;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const PI = Math.PI, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rd = Math.round;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const cache = {};
  function ink(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = cos(a), s = sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  const I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function hash(a, b) {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], lm = null, lt = null, gm = null, gt = null, curM = null, curT = null;
  function compose() {
    if (!gm) { curM = lm; curT = lt; return; }
    if (!lm) { curM = gm; curT = gt; return; }
    curM = mul(gm, lm);
    const v = app(gm, lt);
    curT = [v[0] + gt[0], v[1] + gt[1], v[2] + gt[2]];
  }
  function world(p) {
    if (!curM) return p;
    const v = app(curM, p);
    return [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]];
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の辺から側面を作る。ax: 0=xy 1=xz 2=yz
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? a : ax === 1 ? a : 0, ax === 0 ? b : ax === 1 ? 0 : a, ax === 0 ? 0 : b, d);
    }
    return out;
  }
  const S = {
    // local → world = M * local + pos。pos はその部品の原点を置く場所
    at(M, pos) { if (!M) { lm = null; lt = null; } else { lm = M; lt = pos || [0, 0, 0]; } compose(); },
    // pivot を中心に回す（部品はそのまま world 座標で書ける）
    rot(M, pivot) { const v = app(M, pivot); lm = M; lt = [pivot[0] - v[0], pivot[1] - v[1], pivot[2] - v[2]]; compose(); },
    // まとめて回す（group）。pivot を中心に回してから move だけずらす
    group(M, pivot, move) {
      if (!M) { gm = null; gt = null; } else {
        const p = pivot || [0, 0, 0], m = move || [0, 0, 0], v = app(M, p);
        gm = M; gt = [p[0] - v[0] + m[0], p[1] - v[1] + m[1], p[2] - v[2] + m[2]];
      }
      compose();
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上へ伸びる角柱（xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0); pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl, c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向の厚みをもつ板（xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1); pl.push(0, 1, 0, y1, 0, -1, 0, -y0);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl, c, r, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { // x方向の厚みをもつ板（yz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 2); pl.push(1, 0, 0, x1, -1, 0, 0, -x0);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl, c, r, mat, pat });
    },
    hull(pts, mat, pat) { // 点の集まりを包む凸多面体
      const pl = [], seen = {}, n = pts.length;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
        const p = pts[i], q = pts[j], s = pts[k];
        const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = s[0] - p[0], vy = s[1] - p[1], vz = s[2] - p[2];
        let a = uy * vz - uz * vy, b = uz * vx - ux * vz, c = ux * vy - uy * vx;
        const l = Math.hypot(a, b, c);
        if (l < 1e-6) continue;
        a /= l; b /= l; c /= l;
        let d = a * p[0] + b * p[1] + c * p[2], hi = false, lo = false;
        for (let m = 0; m < n && !(hi && lo); m++) {
          const e = a * pts[m][0] + b * pts[m][1] + c * pts[m][2] - d;
          if (e > 1e-6) hi = true; else if (e < -1e-6) lo = true;
        }
        if (hi && lo) continue;
        if (hi) { a = -a; b = -b; c = -c; d = -d; }
        const key = rd(a * 500) + "," + rd(b * 500) + "," + rd(c * 500) + "," + rd(d * 20);
        if (seen[key]) continue;
        seen[key] = 1;
        pl.push(a, b, c, d);
      }
      const [c, r] = bounds(pts);
      add(0, { pl, c, r, mat, pat });
    },
    slab(pts, v, mat, pat) { // 3次元の凸多角形に厚み v をつける
      S.hull(pts.concat(pts.map(p => [p[0] + v[0], p[1] + v[1], p[2] + v[2]])), mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { // 楕円体。clip は残す側 a*x+b*y+c*z<=d の並び
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl: clip });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { // 画面上の位置と奥行き
      const p = world([x, y, z]);
      return [rd(OX + p[0] - p[1]), rd(OY + (p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    put(x, y, c) { over.push(rd(x), rd(y), 1e9, ink(c)); },           // いちばん手前に点
    bg(x, y, c) { over.push(rd(x), rd(y), -5e8, ink(c)); },           // 透明な所だけに点
    dpx(x, y, depth, c) { over.push(rd(x), rd(y), depth, ink(c)); },  // 奥行きを比べて点
    dot(x, y, z, c, dx, dy) { const p = S.proj(x, y, z); S.dpx(p[0] + (dx || 0), p[1] + (dy || 0), p[2] + 1, c); },
    line(a, b, c, bias) { // 3次元の2点を結ぶ細い線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) S.dpx(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, p[2] + (q[2] - p[2]) * i / n + (bias === undefined ? 2 : bias), c);
    },
    spark(x, y, r, c1, c2) { // 画面座標の十字きらめき
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || "#ffe9a0") : (c1 || "#ffffff");
        S.put(x + k, y, c); S.put(x, y + k, c);
      }
    },
    puff(x, y, r, c, c2) { // 湯気・煙の丸（透明な所だけ）
      for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r) S.bg(x + i, y + j, c2 && i + j > 0 ? c2 : c);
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
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const up = zb > za;
      if (!up) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = up ? 1 : -1;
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
      let cut = null;
      if (p.cl) {
        let lo = (-B - sq) / A;
        for (const q of p.cl) {
          const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
          if (den > 1e-9) { const v = num / den; if (v < s) { s = v; cut = q; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
        }
        if (s < lo) return false;
      }
      if (cut) {
        const l = Math.hypot(cut[0], cut[1], cut[2]) || 1;
        hnx = cut[0] / l; hny = cut[1] / l; hnz = cut[2] / l;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(f) {
    prims = []; over = []; lm = lt = gm = gt = curM = curT = null;
    build(f, f * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + EDGE) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + EDGE) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + EDGE) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + EDGE)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let d = -1e9;
        if (col[i - 1]) d = Math.max(d, dep[i - 1]);
        if (col[i + 1]) d = Math.max(d, dep[i + 1]);
        if (col[i - size]) d = Math.max(d, dep[i - size]);
        if (col[i + size]) d = Math.max(d, dep[i + size]);
        if (d > -1e9) { px[i] = OUT; dep[i] = d; }
      }
    }
    for (let k = 0; k < over.length; k += 4) {
      const x = over[k], y = over[k + 1], d = over[k + 2];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (d < -1e8 ? px[i] !== 0 : d < dep[i]) continue;
      px[i] = over[k + 3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const leather = ramp("#ab6434"), leatherD = ramp("#7a4028"), gold = ramp("#ffcb3d", 0.45), gem = ramp("#9a68dc");
  const ringA = flat("#3b2466"), ringB = flat("#6a3ea8"), ringC = flat("#9a68dc"), ringD = flat("#ffcb3d"), ringE = flat("#fff09a");

  function build(f, t) {
    // 地面の光の輪（上面の明るさを模様で描き分ける）
    S.cyl(0, 0, 0, 2, 22, 22, ringA, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return ringA;
      const r = Math.hypot(x, y);
      if (r > 19.5) return ((Math.atan2(y, x) * 9 / PI + f / 4 + 36) | 0) % 3 ? ringC : ringE;
      if (r > 16) return ringB;
      if (r > 13) return ringC;
      return ringD;
    });
    // 革の小袋
    S.ell(0, 0, 9, 10.5, 10.5, 8.5, leather);
    S.cyl(0, 0, 14, 19, 6.5, 3.6, leather);
    S.cyl(0, 0, 18, 21, 4.6, 4.6, gold);
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 + 0.3;
      S.ell(cos(a) * 3.6, sin(a) * 3.6, 23, 2.6, 2.6, 2.4, leather);
    }
    S.ell(0, 0, 22, 2.6, 2.6, 1.4, leatherD);
    // 正面の宝石と垂れ紐
    S.hull([[7.4, 7.4, 12.5], [9.6, 5.2, 9], [5.2, 9.6, 9], [7.4, 7.4, 5.5], [9, 9, 9]], gem);
    S.chain([[3.2, 3.2, 19.5], [8, 7, 17], [10, 8.5, 12 + sin(t * 2)]], 1, 1, gold);
    S.ell(10, 8.5, 11 + sin(t * 2), 2, 2, 2, gold);
    S.ell(12, 12, 3, 2.4, 2.4, 1.6, gold);

    // 光の柱（小袋より奥に重ねる）
    for (let y = 6; y <= 56; y++) {
      const h = OY - y;
      const w = rd(10 - (h - 20) * 0.04 + 1.5 * sin(y * 0.3 + t * 3));
      for (let dx = -w - 2; dx <= w + 2; dx++) {
        const a = Math.abs(dx), flow = (y + f * 2) % 8;
        let c = "";
        if (a <= 2) c = flow < 3 ? "#ffffff" : "#fff09a";
        else if (a <= 4) c = flow < 2 ? "#fff09a" : "#ffcb3d";
        else if (a <= w - 2) c = (dx * 3 + 60) % 7 < 2 ? "#cfa6ff" : "#9a68dc";
        else if (a <= w) c = "#6a3ea8";
        else if ((y + f) % 4 === 0) c = "#6a3ea8";
        if (y < 11 && a > (y - 5) * 2) c = "";
        if (c) S.dpx(OX + dx, y, h * 0.6 - 2, c);
      }
    }
    // 渦を巻いて昇る粒
    for (let i = 0; i < 10; i++) {
      const s = (f / 48 + i / 10) % 1;
      const a = s * 2 * TAU + i * 1.9;
      const r = 17 - s * 8;
      const x = cos(a) * r, y = sin(a) * r, z = 4 + s * 42;
      const c = i % 2 ? "#ffcb3d" : "#cfa6ff", hi = i % 2 ? "#fff09a" : "#ffffff";
      S.dot(x, y, z, hi);
      S.dot(x, y, z, c, 1, 0); S.dot(x, y, z, c, -1, 0); S.dot(x, y, z, c, 0, 1); S.dot(x, y, z, c, 0, -1);
    }
    S.spark(40, 9, [3, 4, 5, 6, 5, 4][Math.floor(f / 4) % 6], "#fff09a", "#ffcb3d");
    if (f % 24 < 12) S.spark(19, 24, f % 24 < 6 ? 2 : 1, "#ffffff", "#cfa6ff");
    else S.spark(62, 33, f % 24 < 18 ? 2 : 1, "#ffffff", "#ffcb3d");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return loot_beam_iso;
},
function(){
const ammo_magazine_iso = (() => {
  // 残弾カウンター　12fps・60コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 60, OX = 38, OY = 59, EDGE = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const PI = Math.PI, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rd = Math.round;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const cache = {};
  function ink(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = cos(a), s = sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  const I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function hash(a, b) {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], lm = null, lt = null, gm = null, gt = null, curM = null, curT = null;
  function compose() {
    if (!gm) { curM = lm; curT = lt; return; }
    if (!lm) { curM = gm; curT = gt; return; }
    curM = mul(gm, lm);
    const v = app(gm, lt);
    curT = [v[0] + gt[0], v[1] + gt[1], v[2] + gt[2]];
  }
  function world(p) {
    if (!curM) return p;
    const v = app(curM, p);
    return [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]];
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の辺から側面を作る。ax: 0=xy 1=xz 2=yz
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? a : ax === 1 ? a : 0, ax === 0 ? b : ax === 1 ? 0 : a, ax === 0 ? 0 : b, d);
    }
    return out;
  }
  const S = {
    // local → world = M * local + pos。pos はその部品の原点を置く場所
    at(M, pos) { if (!M) { lm = null; lt = null; } else { lm = M; lt = pos || [0, 0, 0]; } compose(); },
    // pivot を中心に回す（部品はそのまま world 座標で書ける）
    rot(M, pivot) { const v = app(M, pivot); lm = M; lt = [pivot[0] - v[0], pivot[1] - v[1], pivot[2] - v[2]]; compose(); },
    // まとめて回す（group）。pivot を中心に回してから move だけずらす
    group(M, pivot, move) {
      if (!M) { gm = null; gt = null; } else {
        const p = pivot || [0, 0, 0], m = move || [0, 0, 0], v = app(M, p);
        gm = M; gt = [p[0] - v[0] + m[0], p[1] - v[1] + m[1], p[2] - v[2] + m[2]];
      }
      compose();
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上へ伸びる角柱（xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0); pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl, c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向の厚みをもつ板（xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1); pl.push(0, 1, 0, y1, 0, -1, 0, -y0);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl, c, r, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { // x方向の厚みをもつ板（yz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 2); pl.push(1, 0, 0, x1, -1, 0, 0, -x0);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl, c, r, mat, pat });
    },
    hull(pts, mat, pat) { // 点の集まりを包む凸多面体
      const pl = [], seen = {}, n = pts.length;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
        const p = pts[i], q = pts[j], s = pts[k];
        const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = s[0] - p[0], vy = s[1] - p[1], vz = s[2] - p[2];
        let a = uy * vz - uz * vy, b = uz * vx - ux * vz, c = ux * vy - uy * vx;
        const l = Math.hypot(a, b, c);
        if (l < 1e-6) continue;
        a /= l; b /= l; c /= l;
        let d = a * p[0] + b * p[1] + c * p[2], hi = false, lo = false;
        for (let m = 0; m < n && !(hi && lo); m++) {
          const e = a * pts[m][0] + b * pts[m][1] + c * pts[m][2] - d;
          if (e > 1e-6) hi = true; else if (e < -1e-6) lo = true;
        }
        if (hi && lo) continue;
        if (hi) { a = -a; b = -b; c = -c; d = -d; }
        const key = rd(a * 500) + "," + rd(b * 500) + "," + rd(c * 500) + "," + rd(d * 20);
        if (seen[key]) continue;
        seen[key] = 1;
        pl.push(a, b, c, d);
      }
      const [c, r] = bounds(pts);
      add(0, { pl, c, r, mat, pat });
    },
    slab(pts, v, mat, pat) { // 3次元の凸多角形に厚み v をつける
      S.hull(pts.concat(pts.map(p => [p[0] + v[0], p[1] + v[1], p[2] + v[2]])), mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { // 楕円体。clip は残す側 a*x+b*y+c*z<=d の並び
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl: clip });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { // 画面上の位置と奥行き
      const p = world([x, y, z]);
      return [rd(OX + p[0] - p[1]), rd(OY + (p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    put(x, y, c) { over.push(rd(x), rd(y), 1e9, ink(c)); },           // いちばん手前に点
    bg(x, y, c) { over.push(rd(x), rd(y), -5e8, ink(c)); },           // 透明な所だけに点
    dpx(x, y, depth, c) { over.push(rd(x), rd(y), depth, ink(c)); },  // 奥行きを比べて点
    dot(x, y, z, c, dx, dy) { const p = S.proj(x, y, z); S.dpx(p[0] + (dx || 0), p[1] + (dy || 0), p[2] + 1, c); },
    line(a, b, c, bias) { // 3次元の2点を結ぶ細い線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) S.dpx(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, p[2] + (q[2] - p[2]) * i / n + (bias === undefined ? 2 : bias), c);
    },
    spark(x, y, r, c1, c2) { // 画面座標の十字きらめき
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || "#ffe9a0") : (c1 || "#ffffff");
        S.put(x + k, y, c); S.put(x, y + k, c);
      }
    },
    puff(x, y, r, c, c2) { // 湯気・煙の丸（透明な所だけ）
      for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r) S.bg(x + i, y + j, c2 && i + j > 0 ? c2 : c);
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
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const up = zb > za;
      if (!up) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = up ? 1 : -1;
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
      let cut = null;
      if (p.cl) {
        let lo = (-B - sq) / A;
        for (const q of p.cl) {
          const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
          if (den > 1e-9) { const v = num / den; if (v < s) { s = v; cut = q; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
        }
        if (s < lo) return false;
      }
      if (cut) {
        const l = Math.hypot(cut[0], cut[1], cut[2]) || 1;
        hnx = cut[0] / l; hny = cut[1] / l; hnz = cut[2] / l;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(f) {
    prims = []; over = []; lm = lt = gm = gt = curM = curT = null;
    build(f, f * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + EDGE) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + EDGE) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + EDGE) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + EDGE)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let d = -1e9;
        if (col[i - 1]) d = Math.max(d, dep[i - 1]);
        if (col[i + 1]) d = Math.max(d, dep[i + 1]);
        if (col[i - size]) d = Math.max(d, dep[i - size]);
        if (col[i + size]) d = Math.max(d, dep[i + size]);
        if (d > -1e9) { px[i] = OUT; dep[i] = d; }
      }
    }
    for (let k = 0; k < over.length; k += 4) {
      const x = over[k], y = over[k + 1], d = over[k + 2];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (d < -1e8 ? px[i] !== 0 : d < dep[i]) continue;
      px[i] = over[k + 3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const frameC = ramp("#4a4866"), frameD = ramp("#2c2a46"), rail = ramp("#8c8aaa"), plate = ramp("#6c6a86");
  const brass = ramp("#ffc32e", 0.5), brassD = ramp("#d08a1c"), copper = ramp("#d58a62"), redA = ramp("#e0453c"), redB = ramp("#8a1828");
  const gOn = ramp("#62c045"), gOff = ramp("#4a3a50");

  function bullet(z, mat) {
    // x軸向きに寝かせた弾（部品のz軸を画面右下へ）
    S.at(Ry(PI / 2), [-13, 0, z]);
    S.cyl(0, 0, 0, 2, 3.8, 3.8, brassD);
    S.cyl(0, 0, 2, 3, 2.8, 2.8, frameD);
    S.cyl(0, 0, 3, 18, 3.5, 3.5, mat || brass);
    S.cyl(0, 0, 18, 21, 3.5, 2.8, brassD);
    S.cyl(0, 0, 21, 25, 2.8, 2.2, copper);
    S.ell(0, 0, 25, 2.2, 2.2, 3.2, copper);
    S.at(null);
  }

  function build(f, t) {
    const gone = f < 48 ? Math.min(7, Math.floor(f / 6)) : 0;
    const lift = f >= 48 ? rd(46 * Math.pow(1 - (f - 47) / 13, 2)) : 0;
    // 土台と奥の板
    S.box(0, 0, 2.5, 18, 9, 2.5, plate);
    S.box(0, 0, 5.8, 15, 7, 1, rail);
    S.box(0, -6.5, 29, 14.5, 1.2, 22, frameD, (x, y, z, nx, ny) => (ny > 0.5 && ((z | 0) % 7 === 0) ? frameC : frameD));
    // 角の支柱と口金
    S.box(-14.6, -5.5, 29, 1.4, 2, 22, frameC);
    S.box(-14.6, 5.5, 29, 1.2, 1.2, 22, rail);
    S.box(14.6, -5.5, 29, 1.4, 2, 22, frameC);
    S.hull([[-16, -7, 51], [-11, -7, 51], [-16, 7, 51], [-11, 7, 51], [-16, -7, 54], [-13, -7, 54], [-16, 7, 54], [-13, 7, 54]], rail);
    S.hull([[11, -7, 51], [16, -7, 51], [11, 7, 51], [16, 7, 51], [13, -7, 54], [16, -7, 54], [13, 7, 54], [16, 7, 54]], rail);
    for (let n = gone; n < 7; n++) {
      const z = 11 + (6 - n) * 6.6 - lift;
      if (z < 8) continue;
      bullet(z);
    }
    if (f >= 42 && f < 48) S.box(0, 0, 8.2, 12, 5, 1.2, f % 4 < 2 ? redA : redB);
    // 透明ケースの反射
    S.line([-12, 7, 50], [-12, 7, 32], "#a6dcff", 6);
    S.line([-10, 7, 49], [-10, 7, 44], "#ffffff", 6);
    S.line([-12, 7, 26], [-12, 7, 22], "#a6dcff", 6);
    // 残量ゲージ
    S.box(17, -13, 24, 3.5, 3.5, 24, frameD);
    const left = f >= 48 ? (f >= 54 ? 7 : 0) : 7 - gone;
    for (let n = 0; n < 7; n++) {
      const on = n < left, low = left <= 2;
      S.box(17.4, -12.6, 5 + n * 6.3, 3.6, 3.6, 2.4, on ? (low ? redA : gOn) : gOff);
    }
    if (f >= 54) { const p = S.proj(10, 5, 52); S.spark(p[0], p[1], 3 - Math.floor((f - 54) / 2), "#ffffff", "#fff09a"); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ammo_magazine_iso;
},
function(){
const stave_church_iso = (() => {
  // 北欧の木造樽板教会　12fps・64コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 64, OX = 40, OY = 57, EDGE = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const PI = Math.PI, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rd = Math.round;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const cache = {};
  function ink(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = cos(a), s = sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  const I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function hash(a, b) {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], lm = null, lt = null, gm = null, gt = null, curM = null, curT = null;
  function compose() {
    if (!gm) { curM = lm; curT = lt; return; }
    if (!lm) { curM = gm; curT = gt; return; }
    curM = mul(gm, lm);
    const v = app(gm, lt);
    curT = [v[0] + gt[0], v[1] + gt[1], v[2] + gt[2]];
  }
  function world(p) {
    if (!curM) return p;
    const v = app(curM, p);
    return [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]];
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の辺から側面を作る。ax: 0=xy 1=xz 2=yz
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? a : ax === 1 ? a : 0, ax === 0 ? b : ax === 1 ? 0 : a, ax === 0 ? 0 : b, d);
    }
    return out;
  }
  const S = {
    // local → world = M * local + pos。pos はその部品の原点を置く場所
    at(M, pos) { if (!M) { lm = null; lt = null; } else { lm = M; lt = pos || [0, 0, 0]; } compose(); },
    // pivot を中心に回す（部品はそのまま world 座標で書ける）
    rot(M, pivot) { const v = app(M, pivot); lm = M; lt = [pivot[0] - v[0], pivot[1] - v[1], pivot[2] - v[2]]; compose(); },
    // まとめて回す（group）。pivot を中心に回してから move だけずらす
    group(M, pivot, move) {
      if (!M) { gm = null; gt = null; } else {
        const p = pivot || [0, 0, 0], m = move || [0, 0, 0], v = app(M, p);
        gm = M; gt = [p[0] - v[0] + m[0], p[1] - v[1] + m[1], p[2] - v[2] + m[2]];
      }
      compose();
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上へ伸びる角柱（xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0); pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl, c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向の厚みをもつ板（xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1); pl.push(0, 1, 0, y1, 0, -1, 0, -y0);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl, c, r, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { // x方向の厚みをもつ板（yz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 2); pl.push(1, 0, 0, x1, -1, 0, 0, -x0);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl, c, r, mat, pat });
    },
    hull(pts, mat, pat) { // 点の集まりを包む凸多面体
      const pl = [], seen = {}, n = pts.length;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
        const p = pts[i], q = pts[j], s = pts[k];
        const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = s[0] - p[0], vy = s[1] - p[1], vz = s[2] - p[2];
        let a = uy * vz - uz * vy, b = uz * vx - ux * vz, c = ux * vy - uy * vx;
        const l = Math.hypot(a, b, c);
        if (l < 1e-6) continue;
        a /= l; b /= l; c /= l;
        let d = a * p[0] + b * p[1] + c * p[2], hi = false, lo = false;
        for (let m = 0; m < n && !(hi && lo); m++) {
          const e = a * pts[m][0] + b * pts[m][1] + c * pts[m][2] - d;
          if (e > 1e-6) hi = true; else if (e < -1e-6) lo = true;
        }
        if (hi && lo) continue;
        if (hi) { a = -a; b = -b; c = -c; d = -d; }
        const key = rd(a * 500) + "," + rd(b * 500) + "," + rd(c * 500) + "," + rd(d * 20);
        if (seen[key]) continue;
        seen[key] = 1;
        pl.push(a, b, c, d);
      }
      const [c, r] = bounds(pts);
      add(0, { pl, c, r, mat, pat });
    },
    slab(pts, v, mat, pat) { // 3次元の凸多角形に厚み v をつける
      S.hull(pts.concat(pts.map(p => [p[0] + v[0], p[1] + v[1], p[2] + v[2]])), mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { // 楕円体。clip は残す側 a*x+b*y+c*z<=d の並び
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl: clip });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { // 画面上の位置と奥行き
      const p = world([x, y, z]);
      return [rd(OX + p[0] - p[1]), rd(OY + (p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    put(x, y, c) { over.push(rd(x), rd(y), 1e9, ink(c)); },           // いちばん手前に点
    bg(x, y, c) { over.push(rd(x), rd(y), -5e8, ink(c)); },           // 透明な所だけに点
    dpx(x, y, depth, c) { over.push(rd(x), rd(y), depth, ink(c)); },  // 奥行きを比べて点
    dot(x, y, z, c, dx, dy) { const p = S.proj(x, y, z); S.dpx(p[0] + (dx || 0), p[1] + (dy || 0), p[2] + 1, c); },
    line(a, b, c, bias) { // 3次元の2点を結ぶ細い線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) S.dpx(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, p[2] + (q[2] - p[2]) * i / n + (bias === undefined ? 2 : bias), c);
    },
    spark(x, y, r, c1, c2) { // 画面座標の十字きらめき
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || "#ffe9a0") : (c1 || "#ffffff");
        S.put(x + k, y, c); S.put(x, y + k, c);
      }
    },
    puff(x, y, r, c, c2) { // 湯気・煙の丸（透明な所だけ）
      for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r) S.bg(x + i, y + j, c2 && i + j > 0 ? c2 : c);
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
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const up = zb > za;
      if (!up) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = up ? 1 : -1;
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
      let cut = null;
      if (p.cl) {
        let lo = (-B - sq) / A;
        for (const q of p.cl) {
          const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
          if (den > 1e-9) { const v = num / den; if (v < s) { s = v; cut = q; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
        }
        if (s < lo) return false;
      }
      if (cut) {
        const l = Math.hypot(cut[0], cut[1], cut[2]) || 1;
        hnx = cut[0] / l; hny = cut[1] / l; hnz = cut[2] / l;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(f) {
    prims = []; over = []; lm = lt = gm = gt = curM = curT = null;
    build(f, f * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + EDGE) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + EDGE) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + EDGE) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + EDGE)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let d = -1e9;
        if (col[i - 1]) d = Math.max(d, dep[i - 1]);
        if (col[i + 1]) d = Math.max(d, dep[i + 1]);
        if (col[i - size]) d = Math.max(d, dep[i - size]);
        if (col[i + size]) d = Math.max(d, dep[i + size]);
        if (d > -1e9) { px[i] = OUT; dep[i] = d; }
      }
    }
    for (let k = 0; k < over.length; k += 4) {
      const x = over[k], y = over[k + 1], d = over[k + 2];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (d < -1e8 ? px[i] !== 0 : d < dep[i]) continue;
      px[i] = over[k + 3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#8a5030"), woodD = ramp("#4a2a26"), tile = ramp("#6e4030", 0.5), tileD = ramp("#452824"), snow = ramp("#dfe9f6", 0.3);
  const gild = ramp("#ffcb3d", 0.4), head = ramp("#ab6434"), lamp = flat("#ffcb3d"), lampB = flat("#ffe94a"), door = ramp("#2c1c22");

  function planks(x, y, z, nx, ny) {
    const u = Math.abs(nx) > 0.5 ? y : x;
    return ((Math.floor(u) % 4) + 4) % 4 === 0 ? woodD : wood;
  }
  function shingles(x0, y0) {
    return (x, y, z, nx, ny, nz) => {
      const row = ((Math.floor(z * 0.75) % 3) + 3) % 3;
      if (row === 0) return tileD;
      const u = Math.floor(x + (row === 1 ? 2 : 0));
      return ((u % 4) + 4) % 4 === 0 ? tileD : tile;
    };
  }
  // 切妻屋根（棟はx方向）
  function roof(hx, hy, z0, z1, rx) {
    S.hull([[-hx, -hy, z0], [hx, -hy, z0], [-hx, hy, z0], [hx, hy, z0], [-rx, 0, z1], [rx, 0, z1]], tile, shingles());
    S.chain([[-hx, hy, z0 + 0.3], [hx, hy, z0 + 0.3]], 0.9, 0.9, snow);
    S.chain([[-rx, 0, z1], [rx, 0, z1]], 1.2, 1.2, snow);
    S.chain([[hx, hy, z0], [rx, 0, z1]], 0.9, 0.9, snow);
    S.chain([[hx, -hy, z0], [rx, 0, z1]], 0.8, 0.8, woodD);
  }
  // 棟の端から反り上がる龍の頭
  function dragon(x, z, d) {
    S.chain([[x, 0, z], [x + d * 3.5, 0, z + 1.5], [x + d * 5, 0, z + 5]], 1.4, 1.2, head);
    S.ell(x + d * 6, 0, z + 6.2, 2.2, 1.6, 1.6, head);
    S.chain([[x + d * 6.5, 0, z + 5.4], [x + d * 8.6, 0, z + 5]], 0.8, 0.7, head);
    S.chain([[x + d * 5, 0, z + 7.5], [x + d * 3.6, 0, z + 9.5]], 0.7, 0.6, gild);
    S.dot(x + d * 6.8, 1.4, z + 6.8, "#ffe94a");
  }

  function build(f, t) {
    const warm = f % 16 < 8 ? lamp : lampB;
    // 雪の地面
    S.ell(0, 0, 0, 22, 20, 3, snow);
    // 一段目
    S.box(0, 0, 7, 15, 11, 7, wood, planks);
    for (const x of [-9, 9]) { S.box(x, 11.2, 8, 2.2, 0.6, 3, woodD); S.box(x, 11.6, 8, 1.4, 0.6, 2.2, warm); }
    for (const y of [-5, 5]) S.box(15.3, y, 8, 0.6, 1.6, 2.4, warm);
    // 正面の扉
    S.fpr(10, 13, [[-4.5, 1], [4.5, 1], [4.5, 9], [0, 13.5], [-4.5, 9]], gild);
    S.fpr(11, 13.6, [[-3, 1], [3, 1], [3, 8.5], [0, 11.5], [-3, 8.5]], door);
    roof(18, 15, 13, 23, 10);
    dragon(10, 23, 1); dragon(-10, 23, -1);
    // 二段目
    S.box(0, 0, 24, 9, 6.5, 6, wood, planks);
    for (const x of [-4, 4]) S.box(x, 7, 24.5, 1.5, 0.6, 2.2, warm);
    S.box(9.3, 0, 24.5, 0.6, 1.5, 2.2, warm);
    roof(12.5, 10, 27, 35, 6);
    dragon(6, 35, 1); dragon(-6, 35, -1);
    // 三段目と尖塔
    S.box(0, 0, 36, 4.5, 3.8, 4, wood, planks);
    roof(7, 6.5, 38, 44, 3);
    S.cyl(0, 0, 43, 51, 2.4, 0.5, tile);
    S.box(0, 0, 53, 0.6, 0.6, 3, gild);
    S.box(0, 0, 53.6, 2.4, 0.6, 0.6, gild);
    // 降る雪
    for (let i = 0; i < 20; i++) {
      const x = 6 + hash(i, 7) % 68 + rd(1.6 * sin(t * 2 + i));
      const y = 4 + (hash(i, 3) % 64 + f) % 64;
      S.put(x, y, "#ffffff");
      if (i % 3 === 0) { S.put(x + 1, y, "#a6dcff"); S.put(x, y + 1, "#a6dcff"); }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return stave_church_iso;
},
function(){
const noborigama_iso = (() => {
  // 登り窯　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 56, EDGE = 5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const PI = Math.PI, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rd = Math.round;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const cache = {};
  function ink(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = cos(a), s = sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  const I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function hash(a, b) {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], lm = null, lt = null, gm = null, gt = null, curM = null, curT = null;
  function compose() {
    if (!gm) { curM = lm; curT = lt; return; }
    if (!lm) { curM = gm; curT = gt; return; }
    curM = mul(gm, lm);
    const v = app(gm, lt);
    curT = [v[0] + gt[0], v[1] + gt[1], v[2] + gt[2]];
  }
  function world(p) {
    if (!curM) return p;
    const v = app(curM, p);
    return [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]];
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の辺から側面を作る。ax: 0=xy 1=xz 2=yz
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? a : ax === 1 ? a : 0, ax === 0 ? b : ax === 1 ? 0 : a, ax === 0 ? 0 : b, d);
    }
    return out;
  }
  const S = {
    // local → world = M * local + pos。pos はその部品の原点を置く場所
    at(M, pos) { if (!M) { lm = null; lt = null; } else { lm = M; lt = pos || [0, 0, 0]; } compose(); },
    // pivot を中心に回す（部品はそのまま world 座標で書ける）
    rot(M, pivot) { const v = app(M, pivot); lm = M; lt = [pivot[0] - v[0], pivot[1] - v[1], pivot[2] - v[2]]; compose(); },
    // まとめて回す（group）。pivot を中心に回してから move だけずらす
    group(M, pivot, move) {
      if (!M) { gm = null; gt = null; } else {
        const p = pivot || [0, 0, 0], m = move || [0, 0, 0], v = app(M, p);
        gm = M; gt = [p[0] - v[0] + m[0], p[1] - v[1] + m[1], p[2] - v[2] + m[2]];
      }
      compose();
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上へ伸びる角柱（xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0); pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl, c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向の厚みをもつ板（xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1); pl.push(0, 1, 0, y1, 0, -1, 0, -y0);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl, c, r, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { // x方向の厚みをもつ板（yz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 2); pl.push(1, 0, 0, x1, -1, 0, 0, -x0);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl, c, r, mat, pat });
    },
    hull(pts, mat, pat) { // 点の集まりを包む凸多面体
      const pl = [], seen = {}, n = pts.length;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
        const p = pts[i], q = pts[j], s = pts[k];
        const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = s[0] - p[0], vy = s[1] - p[1], vz = s[2] - p[2];
        let a = uy * vz - uz * vy, b = uz * vx - ux * vz, c = ux * vy - uy * vx;
        const l = Math.hypot(a, b, c);
        if (l < 1e-6) continue;
        a /= l; b /= l; c /= l;
        let d = a * p[0] + b * p[1] + c * p[2], hi = false, lo = false;
        for (let m = 0; m < n && !(hi && lo); m++) {
          const e = a * pts[m][0] + b * pts[m][1] + c * pts[m][2] - d;
          if (e > 1e-6) hi = true; else if (e < -1e-6) lo = true;
        }
        if (hi && lo) continue;
        if (hi) { a = -a; b = -b; c = -c; d = -d; }
        const key = rd(a * 500) + "," + rd(b * 500) + "," + rd(c * 500) + "," + rd(d * 20);
        if (seen[key]) continue;
        seen[key] = 1;
        pl.push(a, b, c, d);
      }
      const [c, r] = bounds(pts);
      add(0, { pl, c, r, mat, pat });
    },
    slab(pts, v, mat, pat) { // 3次元の凸多角形に厚み v をつける
      S.hull(pts.concat(pts.map(p => [p[0] + v[0], p[1] + v[1], p[2] + v[2]])), mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { // 楕円体。clip は残す側 a*x+b*y+c*z<=d の並び
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl: clip });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { // 画面上の位置と奥行き
      const p = world([x, y, z]);
      return [rd(OX + p[0] - p[1]), rd(OY + (p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    put(x, y, c) { over.push(rd(x), rd(y), 1e9, ink(c)); },           // いちばん手前に点
    bg(x, y, c) { over.push(rd(x), rd(y), -5e8, ink(c)); },           // 透明な所だけに点
    dpx(x, y, depth, c) { over.push(rd(x), rd(y), depth, ink(c)); },  // 奥行きを比べて点
    dot(x, y, z, c, dx, dy) { const p = S.proj(x, y, z); S.dpx(p[0] + (dx || 0), p[1] + (dy || 0), p[2] + 1, c); },
    line(a, b, c, bias) { // 3次元の2点を結ぶ細い線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) S.dpx(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, p[2] + (q[2] - p[2]) * i / n + (bias === undefined ? 2 : bias), c);
    },
    spark(x, y, r, c1, c2) { // 画面座標の十字きらめき
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || "#ffe9a0") : (c1 || "#ffffff");
        S.put(x + k, y, c); S.put(x, y + k, c);
      }
    },
    puff(x, y, r, c, c2) { // 湯気・煙の丸（透明な所だけ）
      for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r) S.bg(x + i, y + j, c2 && i + j > 0 ? c2 : c);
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
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const up = zb > za;
      if (!up) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = up ? 1 : -1;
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
      let cut = null;
      if (p.cl) {
        let lo = (-B - sq) / A;
        for (const q of p.cl) {
          const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
          if (den > 1e-9) { const v = num / den; if (v < s) { s = v; cut = q; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
        }
        if (s < lo) return false;
      }
      if (cut) {
        const l = Math.hypot(cut[0], cut[1], cut[2]) || 1;
        hnx = cut[0] / l; hny = cut[1] / l; hnz = cut[2] / l;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(f) {
    prims = []; over = []; lm = lt = gm = gt = curM = curT = null;
    build(f, f * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + EDGE) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + EDGE) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + EDGE) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + EDGE)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let d = -1e9;
        if (col[i - 1]) d = Math.max(d, dep[i - 1]);
        if (col[i + 1]) d = Math.max(d, dep[i + 1]);
        if (col[i - size]) d = Math.max(d, dep[i - size]);
        if (col[i + size]) d = Math.max(d, dep[i + size]);
        if (d > -1e9) { px[i] = OUT; dep[i] = d; }
      }
    }
    for (let k = 0; k < over.length; k += 4) {
      const x = over[k], y = over[k + 1], d = over[k + 2];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (d < -1e8 ? px[i] !== 0 : d < dep[i]) continue;
      px[i] = over[k + 3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const earth = ramp("#ab6434"), earthD = ramp("#7a4028"), clay = ramp("#d89452"), clayD = ramp("#b4703c"), brick = ramp("#9a4a34");
  const hole = flat("#2a141c"), stone = ramp("#8a889c"), logW = ramp("#8a5030"), logE = ramp("#ecd09a");
  const smokeC = ramp("#c4c6da", 0.3);
  const fire = [[flat("#a8202c"), flat("#c8382c"), flat("#e0603c")], [flat("#dc3a36"), flat("#ff8a2a"), flat("#ffcb3d")], [flat("#ff8a2a"), flat("#ffcb3d"), flat("#fff09a")]];

  function ground(x, y, z) {
    const h = hash(Math.floor(x), Math.floor(y * 2 + z)) % 17;
    return h === 0 ? clay : h < 4 ? earthD : earth;
  }
  // 斜面の高さ（手前 y=+22 が低く、奥 y=-22 が高い）
  function level(y) { return 2 + (19 - y) * 0.26; }

  function build(f, t) {
    S.hull([[-13, 20, 0], [13, 20, 0], [-13, -20, 0], [13, -20, 0], [-13, 20, 2], [13, 20, 2], [-13, -20, 12], [13, -20, 12]], earth, ground);
    for (let i = 0; i < 6; i++) S.ell(13.5, 16 - i * 6.4, 1.6, 2.4, 3, 2, stone);
    // 煙突
    S.box(0, -17, 20, 4, 3.5, 10, brick, (x, y, z) => (((z | 0) % 4) === 0 ? earthD : brick));
    S.box(0, -17, 30.5, 5, 4.5, 1.6, earthD);
    S.box(0, -17, 32.2, 2.6, 2.2, 0.6, hole);
    // 連なる窯室（奥から手前へ）
    const ys = [-9.5, -1.5, 6, 13.5];
    for (let n = 0; n < 4; n++) {
      const y = ys[n], z = level(y) - 0.5;
      const order = 3 - n;
      const lv = 1 + cos(t - order * 1.3);
      const hot = lv > 1.4 ? 2 : lv > 0.6 ? 1 : 0;
      const big = n === 3 ? 1.1 : 1;
      S.ell(0, y, z, 10 * big, 5.6 * big, 9.5 * big, clay, (x, yy, zz) => {
        if (zz < z + 1.6) return earthD;
        return hash(Math.floor(x), Math.floor(zz)) % 7 === 0 ? clayD : clay;
      }, [[0, 0, -1, -z + 1]]);
      // 焚き口（右側面）
      S.ell(9.4 * big, y, z + 2.6, 1.6, 3.4, 4.4, brick);
      const c = fire[hot];
      const fl = (f + n * 3) % 6 < 3 ? 0.8 : 0;
      S.ell(10.4 * big, y, z + 2.2, 1.4, 2.5, 3.2, hole);
      S.ell(10.9 * big, y, z + 1.4, 1.3, 2.3, 2.4 + fl, c[0]);
      S.ell(11.5 * big, y + 0.3, z + 1, 1.2, 1.5, 1.6 + fl, c[1]);
      S.ell(12 * big, y + 0.3, z + 0.6, 1, 0.9, 1, c[2]);
      if (hot === 2) { S.dot(12, y - 1, z + 8 + f % 4, "#ff8a2a"); S.dot(12, y + 2, z + 7 + (f + 2) % 4, "#ffcb3d"); }
      // 窯室の頭の色見穴
      S.ell(0, y, z + 9.2 * big, 1.6, 1.4, 1, hot === 2 ? fire[2][1] : hole);
    }
    // 一番手前の焚き口と薪
    S.ell(0, 18.6, 3, 5, 2, 5, brick);
    S.ell(0, 19.8, 2.6, 3, 1.4, 3.4, hole);
    const c = fire[(f % 8 < 4) ? 2 : 1];
    S.ell(0, 20.6, 1.8, 2.2, 1, 2 + (f % 6 < 3 ? 0.8 : 0), c[0]);
    S.ell(0, 21.4, 1.4, 1.2, 0.8, 1.3, c[2]);
    for (const [x, z] of [[10, 2], [14.5, 2], [12.2, 5.6]]) {
      S.at(Rx(-PI / 2), [x, 15, z]);
      S.cyl(0, 0, 0, 8, 2.1, 2.1, logW, (a, b, h, nx, ny, nz) => (nz > 0.7 || nz < -0.7 ? logE : logW));
      S.at(null);
    }
    // 煙
    for (let i = 0; i < 3; i++) {
      const s = (f / 48 + i / 3) % 1;
      const r = 2.2 + sin(s * PI) * 2.4;
      S.ell(-s * 4, -17 + s * 14, 35 + s * 7, r, r, r * 0.85, smokeC);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return noborigama_iso;
},
function(){
const roadside_market_iso = (() => {
  // 道の駅の直売所　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 55, EDGE = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const PI = Math.PI, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rd = Math.round;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const cache = {};
  function ink(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = cos(a), s = sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  const I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function hash(a, b) {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], lm = null, lt = null, gm = null, gt = null, curM = null, curT = null;
  function compose() {
    if (!gm) { curM = lm; curT = lt; return; }
    if (!lm) { curM = gm; curT = gt; return; }
    curM = mul(gm, lm);
    const v = app(gm, lt);
    curT = [v[0] + gt[0], v[1] + gt[1], v[2] + gt[2]];
  }
  function world(p) {
    if (!curM) return p;
    const v = app(curM, p);
    return [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]];
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の辺から側面を作る。ax: 0=xy 1=xz 2=yz
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? a : ax === 1 ? a : 0, ax === 0 ? b : ax === 1 ? 0 : a, ax === 0 ? 0 : b, d);
    }
    return out;
  }
  const S = {
    // local → world = M * local + pos。pos はその部品の原点を置く場所
    at(M, pos) { if (!M) { lm = null; lt = null; } else { lm = M; lt = pos || [0, 0, 0]; } compose(); },
    // pivot を中心に回す（部品はそのまま world 座標で書ける）
    rot(M, pivot) { const v = app(M, pivot); lm = M; lt = [pivot[0] - v[0], pivot[1] - v[1], pivot[2] - v[2]]; compose(); },
    // まとめて回す（group）。pivot を中心に回してから move だけずらす
    group(M, pivot, move) {
      if (!M) { gm = null; gt = null; } else {
        const p = pivot || [0, 0, 0], m = move || [0, 0, 0], v = app(M, p);
        gm = M; gt = [p[0] - v[0] + m[0], p[1] - v[1] + m[1], p[2] - v[2] + m[2]];
      }
      compose();
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上へ伸びる角柱（xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0); pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl, c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向の厚みをもつ板（xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1); pl.push(0, 1, 0, y1, 0, -1, 0, -y0);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl, c, r, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { // x方向の厚みをもつ板（yz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 2); pl.push(1, 0, 0, x1, -1, 0, 0, -x0);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl, c, r, mat, pat });
    },
    hull(pts, mat, pat) { // 点の集まりを包む凸多面体
      const pl = [], seen = {}, n = pts.length;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
        const p = pts[i], q = pts[j], s = pts[k];
        const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = s[0] - p[0], vy = s[1] - p[1], vz = s[2] - p[2];
        let a = uy * vz - uz * vy, b = uz * vx - ux * vz, c = ux * vy - uy * vx;
        const l = Math.hypot(a, b, c);
        if (l < 1e-6) continue;
        a /= l; b /= l; c /= l;
        let d = a * p[0] + b * p[1] + c * p[2], hi = false, lo = false;
        for (let m = 0; m < n && !(hi && lo); m++) {
          const e = a * pts[m][0] + b * pts[m][1] + c * pts[m][2] - d;
          if (e > 1e-6) hi = true; else if (e < -1e-6) lo = true;
        }
        if (hi && lo) continue;
        if (hi) { a = -a; b = -b; c = -c; d = -d; }
        const key = rd(a * 500) + "," + rd(b * 500) + "," + rd(c * 500) + "," + rd(d * 20);
        if (seen[key]) continue;
        seen[key] = 1;
        pl.push(a, b, c, d);
      }
      const [c, r] = bounds(pts);
      add(0, { pl, c, r, mat, pat });
    },
    slab(pts, v, mat, pat) { // 3次元の凸多角形に厚み v をつける
      S.hull(pts.concat(pts.map(p => [p[0] + v[0], p[1] + v[1], p[2] + v[2]])), mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { // 楕円体。clip は残す側 a*x+b*y+c*z<=d の並び
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl: clip });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { // 画面上の位置と奥行き
      const p = world([x, y, z]);
      return [rd(OX + p[0] - p[1]), rd(OY + (p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    put(x, y, c) { over.push(rd(x), rd(y), 1e9, ink(c)); },           // いちばん手前に点
    bg(x, y, c) { over.push(rd(x), rd(y), -5e8, ink(c)); },           // 透明な所だけに点
    dpx(x, y, depth, c) { over.push(rd(x), rd(y), depth, ink(c)); },  // 奥行きを比べて点
    dot(x, y, z, c, dx, dy) { const p = S.proj(x, y, z); S.dpx(p[0] + (dx || 0), p[1] + (dy || 0), p[2] + 1, c); },
    line(a, b, c, bias) { // 3次元の2点を結ぶ細い線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) S.dpx(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, p[2] + (q[2] - p[2]) * i / n + (bias === undefined ? 2 : bias), c);
    },
    spark(x, y, r, c1, c2) { // 画面座標の十字きらめき
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || "#ffe9a0") : (c1 || "#ffffff");
        S.put(x + k, y, c); S.put(x, y + k, c);
      }
    },
    puff(x, y, r, c, c2) { // 湯気・煙の丸（透明な所だけ）
      for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r) S.bg(x + i, y + j, c2 && i + j > 0 ? c2 : c);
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
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const up = zb > za;
      if (!up) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = up ? 1 : -1;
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
      let cut = null;
      if (p.cl) {
        let lo = (-B - sq) / A;
        for (const q of p.cl) {
          const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
          if (den > 1e-9) { const v = num / den; if (v < s) { s = v; cut = q; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
        }
        if (s < lo) return false;
      }
      if (cut) {
        const l = Math.hypot(cut[0], cut[1], cut[2]) || 1;
        hnx = cut[0] / l; hny = cut[1] / l; hnz = cut[2] / l;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(f) {
    prims = []; over = []; lm = lt = gm = gt = curM = curT = null;
    build(f, f * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + EDGE) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + EDGE) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + EDGE) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + EDGE)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let d = -1e9;
        if (col[i - 1]) d = Math.max(d, dep[i - 1]);
        if (col[i + 1]) d = Math.max(d, dep[i + 1]);
        if (col[i - size]) d = Math.max(d, dep[i - size]);
        if (col[i + size]) d = Math.max(d, dep[i + size]);
        if (d > -1e9) { px[i] = OUT; dep[i] = d; }
      }
    }
    for (let k = 0; k < over.length; k += 4) {
      const x = over[k], y = over[k + 1], d = over[k + 2];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (d < -1e8 ? px[i] !== 0 : d < dep[i]) continue;
      px[i] = over[k + 3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const wall = ramp("#d89452"), wallD = ramp("#ab6434"), roofC = ramp("#dc3a36"), roofD = ramp("#a8202c"), cream = ramp("#ecd09a", 0.4);
  const inside = ramp("#4a2420"), green = ramp("#62ac45"), white = ramp("#e8ecf8", 0.35), deck = ramp("#c9a46e"), basket = ramp("#c9a46e"), basketD = ramp("#7a4028");
  const tomato = ramp("#dc3a36"), cabbage = ramp("#aedb5c"), carrot = ramp("#ff8a2a"), eggplant = ramp("#6a3ea8"), leaf = ramp("#34793f"), red = ramp("#dc3a36"), pole = ramp("#d9dce8", 0.4);

  function weave(x, y, z) { return ((Math.floor(x + y + z)) % 3 === 0) ? basketD : basket; }

  function build(f, t) {
    S.box(0, 2, 1, 17.5, 16, 1, deck, (x, y) => (((Math.floor(x) % 6) + 6) % 6 === 0 ? wallD : deck));
    // 建物
    S.box(0, -6, 12, 16, 7, 10, wall, (x, y, z, nx, ny) => {
      const u = Math.abs(nx) > 0.5 ? y : x;
      return ((Math.floor(u) % 5) + 5) % 5 === 0 ? wallD : wall;
    });
    S.box(0, 1.2, 11, 13, 0.6, 7, inside);
    for (const z of [9, 14]) S.box(0, 2, z, 13, 0.8, 0.5, wallD);
    for (let i = 0; i < 7; i++) S.ell(-10 + i * 3.4, 2.4, 15.8, 1.5, 1.2, 1.5, [tomato, carrot, cabbage][i % 3]);
    // 切妻屋根（棟は前後方向）
    S.hull([[-16, -13, 22], [16, -13, 22], [-16, 1, 22], [16, 1, 22], [0, -13, 35], [0, 1, 35]], cream);
    for (const s of [-1, 1]) {
      S.slab([[0, -15, 35.5], [s * 19, -15, 20.5], [s * 19, 4, 20.5], [0, 4, 35.5]], [0, 0, 2], roofC,
        (x, y, z) => (((Math.floor(y) % 4) + 4) % 4 === 0 ? roofD : roofC));
    }
    S.chain([[0, -15, 37.6], [0, 4, 37.6]], 1.3, 1.3, roofD);
    // 看板の丸い野菜マーク
    S.ell(0, 1.4, 27, 5, 0.8, 4.4, white);
    S.ell(0, 2.4, 26.4, 2.4, 1, 2.6, cabbage);
    S.chain([[0, 2.4, 29], [2, 2.4, 30.6]], 0.8, 0.8, leaf);
    // 軒先のしま屋根
    for (let i = 0; i < 8; i++) {
      const x0 = -16 + i * 4, m = i % 2 ? white : green;
      S.slab([[x0, 1, 20], [x0 + 4, 1, 20], [x0 + 4, 8, 16.5], [x0, 8, 16.5]], [0, 0, 1.4], m);
      S.box(x0 + 2, 8, 15.6, 1.6, 0.6, 1.4, m);
    }
    for (const x of [-15, 15]) S.box(x, 7.4, 9, 0.8, 0.8, 7, wallD);
    // 売り台と野菜の籠
    S.box(0, 9, 5, 15, 5, 3, wallD);
    S.box(0, 9, 8.4, 16, 5.6, 0.6, wall);
    const xs = [-11.5, -3.8, 3.8, 11.5];
    for (let k = 0; k < 4; k++) {
      const x = xs[k];
      S.box(x, 10.5, 10.6, 3.4, 3.6, 1.8, basket, weave);
      if (k === 0) { for (const [a, b] of [[-1.6, -1], [1.6, -1], [0, 1.6]]) { S.ell(x + a, 10.5 + b, 13.4, 2, 2, 2, tomato); S.dot(x + a, 10.5 + b, 15.6, "#62ac45"); } }
      else if (k === 1) { S.ell(x, 10.5, 13.8, 3.2, 3.2, 2.8, cabbage); S.chain([[x - 2, 11.5, 14], [x, 13, 16], [x + 1, 11.5, 16.6]], 0.6, 0.6, green); }
      else if (k === 2) { for (const a of [-1.6, 1.6]) { S.chain([[x + a, 13, 13.4], [x + a, 8.5, 13.4]], 1.5, 0.7, carrot); S.chain([[x + a, 8.5, 13.6], [x + a, 7, 15.6]], 0.8, 0.6, leaf); } }
      else { for (const a of [-1.5, 1.5]) { S.chain([[x + a, 12.6, 13.4], [x + a, 9, 14]], 1.8, 1.1, eggplant); S.ell(x + a, 8.6, 14.6, 1.1, 1.1, 1.1, leaf); } }
    }
    S.ell(13, 17, 4, 3, 3, 2.8, cabbage);
    S.ell(8.5, 18.4, 3.6, 2.4, 2.4, 2.2, tomato);
    // のぼり旗
    S.box(-18.5, 11, 22, 0.7, 0.7, 22, pole);
    S.box(-18.5, 11, 1, 2.4, 2.4, 1, wallD);
    S.box(-15.5, 11, 43.6, 3.4, 0.5, 0.5, pole);
    for (let i = 0; i < 26; i++) {
      const z = 43 - i;
      const w = rd(sin(i * 0.3 - t * 2) * Math.min(1.8, i / 7));
      let m = cos(i * 0.3 - t * 2) > 0.3 ? roofD : red;
      if (i === 3 || i === 4 || i === 22 || i === 23) m = white;
      S.box(-15.1, 11 + w, z, 3, 0.8, 0.62, m, i >= 9 && i <= 17 ? (x) => (Math.abs(x + 15.1) + Math.abs(i - 13) * 0.6 < 2.6 ? (i < 11 ? leaf : cream) : m) : null);
    }
    const gl = [[-11.5, 10.5, 15.4], [-3.8, 10.5, 17], [3.8, 10, 15.4], [11.5, 11, 16.4]][Math.floor(f / 12)];
    const s = f % 12;
    if (s < 8) { const p = S.proj(gl[0], gl[1], gl[2]); S.spark(p[0] - 1, p[1], s < 2 || s > 5 ? 1 : 2, "#ffffff", "#fff09a"); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return roadside_market_iso;
}
]);
