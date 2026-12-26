window.pixelBatch("5661-iso",[
function(){
const passion_flower_iso = (() => {
  // 時計のようなトケイソウ　12fps・48コマ（アイソメトリック立体）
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
  function hex(h) { return pack(rgb(h)); }
  function tones(a) { return a.map(hex); } // 暗い順に5色を直接指定
  let over = [];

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
    o.under = under; o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function corners(a, b, c, d, e, f) { return [[a, c, e], [b, c, e], [a, d, e], [b, d, e], [a, c, f], [b, c, f], [a, d, f], [b, d, f]]; }
  function screenBox(p) { // 立体が画面上で占める範囲
    const M = p.M, t = p.t;
    if (!p.cn) { // 球・楕円体は中心と半径から求める
      const u = OX + K * (p.bc[0] - p.bc[1]), v = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]), rx = K * p.r * 1.4143, ry = K * p.r * 1.2248;
      return [Math.max(1, Math.floor(u - rx) - 1), Math.min(size - 2, Math.ceil(u + rx)), Math.max(1, Math.floor(v - ry) - 1), Math.min(size - 2, Math.ceil(v + ry))];
    }
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const q of p.cn) {
      let x = q[0], y = q[1], z = q[2];
      if (M) { x = M[0] * q[0] + M[1] * q[1] + M[2] * q[2] + t[0]; y = M[3] * q[0] + M[4] * q[1] + M[5] * q[2] + t[1]; z = M[6] * q[0] + M[7] * q[1] + M[8] * q[2] + t[2]; }
      const u = OX + K * (x - y), v = OY + K * ((x + y) * 0.5 - z);
      if (u < a) a = u; if (u > b) b = u; if (v < c) c = v; if (v > d) d = v;
    }
    return [Math.max(1, Math.floor(a) - 1), Math.min(size - 2, Math.ceil(b)), Math.max(1, Math.floor(c) - 1), Math.min(size - 2, Math.ceil(d))];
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
  let under = false;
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
      add(0, { pl: planes.flat(), c, r, mat, pat, cn: pts });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat, cn: corners(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz) });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat, cn: pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])) });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat, cn: pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])) });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat, cn: corners(cx - rm, cx + rm, cy - rm, cy + rm, z0, z1), round: rm });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    under(v) { under = v; }, // 以降の立体を背景扱いにする（ガラスなど）
    xpr(x0, x1, pts, mat, pat) { // 横方向(x)に伸びる多角柱（pts は yz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).map(q => [0, q[0], q[1], q[3]]).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat, cn: pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])) });
    },
    torus(cx, cy, cz, R, r, mat, plane, n) { // 球を円周に並べた輪（plane: 0=水平 1=xz面 2=yz面）
      const m = n || Math.ceil(R * 6.3 / Math.max(0.8, r * 1.1));
      for (let i = 0; i < m; i++) {
        const a = i * Math.PI * 2 / m, u = R * Math.cos(a), v = R * Math.sin(a);
        const q = plane === 1 ? [cx + u, cy, cz + v] : plane === 2 ? [cx, cy + u, cz + v] : [cx + u, cy + v, cz];
        S.ell(q[0], q[1], q[2], r, r, r, mat);
      }
    },
    px(x, y, c, w, h, back) { over.push([Math.round(x), Math.round(y), c, w || 1, h || w || 1, back]); }, // back=立体の後ろに描く
    dot(x, y, z, c, w, h) { const q = S.proj(x, y, z); S.px(q[0], q[1], c, w, h); },
    line(a, b, c, w) { // 画面上の2点を結ぶ線
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) S.px(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c, w);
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
    if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    prims = []; sparks = []; over = []; under = false; curM = null; curT = null; tNow = t;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const [xa, xb, ya, yb] = screenBox(p);
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = p.under ? -1e6 + (X0 + Y0 + 3 * hs) * 0.001 : X0 + Y0 + 3 * hs;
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
    for (const q of over) {
      for (let y = q[1]; y < q[1] + q[4]; y++) {
        for (let x = q[0]; x < q[0] + q[3]; x++) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !(q[5] && px[y * size + x])) px[y * size + x] = q[2];
        }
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
    ctx.putImageData(img, 0, 0);
  }

const OX = 43, OY = 48, TAU = Math.PI * 2;
K = 1;
K = 0.9;
const petal = ramp("#f4f4ee", 0.35), petalB = ramp("#cfe4d4", 0.45), vein = ramp("#b0d0c0", 0.4);
const leaf = ramp("#3a9c46", 0.6), leafHi = ramp("#7cc850", 0.5);
const purp = ramp("#6a2e9c", 0.4), lilac = ramp("#a868e0", 0.35), whiteR = ramp("#fdf4ff", 0.3);
const stalk = ramp("#a6e068", 0.45), anther = ramp("#ffcb3d", 0.45), stig = ramp("#8a2458", 0.4), center = ramp("#56b84a", 0.5);

function build(t, S) {
  const ph = t * TAU / N;
  const flat1 = (a, r0, len, w, z, mat, pat) => {
    S.xf(Rz(a), [0, 0, 0], [0, 0, z]);
    S.ell(r0 + len / 2, 0, 0, len / 2, w, 1.2, mat, pat);
    S.ell(r0 + len * 0.66, 0, 0.1, len * 0.34, w * 0.8, 1.2, mat, pat);
    S.xf(null);
  };
  for (const a of [2.75, 0.35, 4.5]) flat1(a, 8, 23, 8, 1, leaf, (lx, ly) => (Math.abs(ly) < 0.8 ? leafHi : ly > 0 ? leafHi : leaf));
  for (let i = 0; i < 5; i++) flat1((i + 0.5) * TAU / 5 + 0.2, 3, 22, 5.6, 4, petalB, (lx, ly) => (Math.abs(ly) < 0.6 && lx > 10 ? vein : petalB));
  for (let i = 0; i < 5; i++) flat1(i * TAU / 5 + 0.2, 3, 23, 5.8, 6, petal, (lx, ly) => (Math.abs(ly) < 0.6 && lx > 9 && lx < 21 ? vein : petal));
  // 糸状の輪
  for (let i = 0; i < 28; i++) {
    const a = i * TAU / 28, sw = Math.sin(ph + i * 0.7) * 0.13;
    const at = (d, z) => [d * Math.cos(a + sw * d / 18), d * Math.sin(a + sw * d / 18), z + Math.sin(ph * 2 + i) * (d / 18) * 0.8];
    S.chain([at(6, 8.5), at(9.5, 9.2)], 0.9, 0.9, purp, null, 1.2);
    S.chain([at(10, 9.2), at(12.5, 9.5)], 0.9, 0.9, whiteR, null, 1.2);
    S.chain([at(13.5, 9.5), at(i % 2 ? 19 : 16.5, 9)], 0.9, 0.7, i % 2 ? purp : lilac, null, 1.4);
  }
  S.cyl(0, 0, 6, 10, 6, 5, center, (lx, ly, lz, nx, ny, nz) => (nz > 0.9 && Math.hypot(lx, ly) > 3.6 ? purp : center));
  S.cyl(0, 0, 10, 20, 2.2, 1.8, stalk, (lx, ly, lz) => (Math.floor(lz * 0.9) % 3 === 0 ? stig : stalk));
  for (let i = 0; i < 5; i++) {
    const a = ph + i * TAU / 5;
    const x = 9 * Math.cos(a), y = 9 * Math.sin(a);
    S.chain([[0, 0, 16], [x, y, 17]], 0.9, 0.9, stalk);
    S.chain([[x + 2 * Math.sin(a), y - 2 * Math.cos(a), 17.2], [x - 2 * Math.sin(a), y + 2 * Math.cos(a), 17.2]], 1.5, 1.5, anther);
  }
  S.ell(0, 0, 20.5, 3, 3, 2.6, center);
  for (let i = 0; i < 3; i++) {
    const a = -ph + i * TAU / 3;
    const x = 7.5 * Math.cos(a), y = 7.5 * Math.sin(a);
    S.chain([[0, 0, 22], [x * 0.6, y * 0.6, 26], [x, y, 25.5]], 0.9, 0.9, lilac);
    S.ell(x, y, 25.5, 2.2, 2.2, 2, stig);
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return passion_flower_iso;
},
function(){
const led_ceiling_light_iso = (() => {
  // 調色シーリングライト　12fps・48コマ（アイソメトリック立体）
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
  function hex(h) { return pack(rgb(h)); }
  function tones(a) { return a.map(hex); } // 暗い順に5色を直接指定
  let over = [];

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
    o.under = under; o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function corners(a, b, c, d, e, f) { return [[a, c, e], [b, c, e], [a, d, e], [b, d, e], [a, c, f], [b, c, f], [a, d, f], [b, d, f]]; }
  function screenBox(p) { // 立体が画面上で占める範囲
    const M = p.M, t = p.t;
    if (!p.cn) { // 球・楕円体は中心と半径から求める
      const u = OX + K * (p.bc[0] - p.bc[1]), v = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]), rx = K * p.r * 1.4143, ry = K * p.r * 1.2248;
      return [Math.max(1, Math.floor(u - rx) - 1), Math.min(size - 2, Math.ceil(u + rx)), Math.max(1, Math.floor(v - ry) - 1), Math.min(size - 2, Math.ceil(v + ry))];
    }
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const q of p.cn) {
      let x = q[0], y = q[1], z = q[2];
      if (M) { x = M[0] * q[0] + M[1] * q[1] + M[2] * q[2] + t[0]; y = M[3] * q[0] + M[4] * q[1] + M[5] * q[2] + t[1]; z = M[6] * q[0] + M[7] * q[1] + M[8] * q[2] + t[2]; }
      const u = OX + K * (x - y), v = OY + K * ((x + y) * 0.5 - z);
      if (u < a) a = u; if (u > b) b = u; if (v < c) c = v; if (v > d) d = v;
    }
    return [Math.max(1, Math.floor(a) - 1), Math.min(size - 2, Math.ceil(b)), Math.max(1, Math.floor(c) - 1), Math.min(size - 2, Math.ceil(d))];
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
  let under = false;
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
      add(0, { pl: planes.flat(), c, r, mat, pat, cn: pts });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat, cn: corners(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz) });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat, cn: pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])) });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat, cn: pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])) });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat, cn: corners(cx - rm, cx + rm, cy - rm, cy + rm, z0, z1), round: rm });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    under(v) { under = v; }, // 以降の立体を背景扱いにする（ガラスなど）
    xpr(x0, x1, pts, mat, pat) { // 横方向(x)に伸びる多角柱（pts は yz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).map(q => [0, q[0], q[1], q[3]]).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat, cn: pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])) });
    },
    torus(cx, cy, cz, R, r, mat, plane, n) { // 球を円周に並べた輪（plane: 0=水平 1=xz面 2=yz面）
      const m = n || Math.ceil(R * 6.3 / Math.max(0.8, r * 1.1));
      for (let i = 0; i < m; i++) {
        const a = i * Math.PI * 2 / m, u = R * Math.cos(a), v = R * Math.sin(a);
        const q = plane === 1 ? [cx + u, cy, cz + v] : plane === 2 ? [cx, cy + u, cz + v] : [cx + u, cy + v, cz];
        S.ell(q[0], q[1], q[2], r, r, r, mat);
      }
    },
    px(x, y, c, w, h, back) { over.push([Math.round(x), Math.round(y), c, w || 1, h || w || 1, back]); }, // back=立体の後ろに描く
    dot(x, y, z, c, w, h) { const q = S.proj(x, y, z); S.px(q[0], q[1], c, w, h); },
    line(a, b, c, w) { // 画面上の2点を結ぶ線
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) S.px(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c, w);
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
    if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    prims = []; sparks = []; over = []; under = false; curM = null; curT = null; tNow = t;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const [xa, xb, ya, yb] = screenBox(p);
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = p.under ? -1e6 + (X0 + Y0 + 3 * hs) * 0.001 : X0 + Y0 + 3 * hs;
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
    for (const q of over) {
      for (let y = q[1]; y < q[1] + q[4]; y++) {
        for (let x = q[0]; x < q[0] + q[3]; x++) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !(q[5] && px[y * size + x])) px[y * size + x] = q[2];
        }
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
    ctx.putImageData(img, 0, 0);
  }

const OX = 40, OY = 49, TAU = Math.PI * 2;
K = 1;
K = 0.85;
const rim = ramp("#e4e9f2", 0.45), base = ramp("#8b91a8", 0.5), gap = ramp("#bcc3d4", 0.4);
const TONE = [
  { a: tones(["#b5481a", "#e8701e", "#ff9c32", "#ffb744", "#ffd060"]), b: tones(["#ff9c32", "#ffb744", "#ffcb3d", "#ffd860", "#fff09a"]), c: "#f07a22", d: "#ffb744" },
  { a: tones(["#d08f4a", "#eeba72", "#ffd98c", "#ffe8b0", "#fff4e4"]), b: tones(["#ffe8b0", "#fff0c8", "#fff4e4", "#fffaf0", "#ffffff"]), c: "#eeba72", d: "#fff09a" },
  { a: tones(["#6fa8d8", "#a8d4f4", "#d4efff", "#ecf8ff", "#ffffff"]), b: tones(["#c4ecff", "#e4f6ff", "#ffffff", "#ffffff", "#ffffff"]), c: "#3a86e0", d: "#6fc0f5" }
].map(o => ({ a: o.a, b: o.b, c: hex(o.c), d: hex(o.d) }));

function build(t, S) {
  const ph = t * TAU / N;
  const w = 0.5 - 0.5 * Math.cos(ph);
  const C = TONE[w < 0.3 ? 0 : w < 0.72 ? 1 : 2];
  // 天井への取り付け金具と本体
  S.box(0, 0, 2, 9, 9, 2, base);
  S.cyl(0, 0, 4, 9, 18, 24, base);
  S.cyl(0, 0, 9, 14, 25, 25, rim, (lx, ly, lz) => (Math.abs(lz - 11.5) < 0.6 ? gap : rim));
  // 光る面
  S.ell(0, 0, 13.5, 21.5, 21.5, 7.5, C.a, (lx, ly) => (Math.hypot(lx + 4, ly + 1) < 13 ? C.b : C.a));
  S.torus(0, 0, 14.6, 22.8, 1.6, rim);
  // 広がる光の輪
  for (let i = 0; i < 2; i++) {
    const u = ((t + i * 12) % 24) / 24;
    const r = 26 + u * 3.2, z = 13 + u * 3;
    for (let k = 0; k < 120; k++) {
      const a = k * TAU / 120;
      if (u > 0.55 && k % 4 > 1) continue;
      const q = S.proj(r * Math.cos(a), r * Math.sin(a), z);
      const hidden = Math.cos(a) + Math.sin(a) < -0.7;
      if (!hidden) S.px(q[0], q[1], u < 0.45 ? C.c : C.d);
    }
  }
  for (const [x, y, r] of [[10, 14, 2], [70, 13, 1], [22, 8, 1], [57, 7, 2], [40, 5, 1]]) {
    S.spark(x, y, (t + x) % 24 < 12 ? r : r === 2 ? 1 : 2, C.d, C.c);
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return led_ceiling_light_iso;
},
function(){
const airbrush_iso = (() => {
  // 細吹きのエアブラシ　12fps・48コマ（アイソメトリック立体）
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
  function hex(h) { return pack(rgb(h)); }
  function tones(a) { return a.map(hex); } // 暗い順に5色を直接指定
  let over = [];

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
    o.under = under; o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function corners(a, b, c, d, e, f) { return [[a, c, e], [b, c, e], [a, d, e], [b, d, e], [a, c, f], [b, c, f], [a, d, f], [b, d, f]]; }
  function screenBox(p) { // 立体が画面上で占める範囲
    const M = p.M, t = p.t;
    if (!p.cn) { // 球・楕円体は中心と半径から求める
      const u = OX + K * (p.bc[0] - p.bc[1]), v = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]), rx = K * p.r * 1.4143, ry = K * p.r * 1.2248;
      return [Math.max(1, Math.floor(u - rx) - 1), Math.min(size - 2, Math.ceil(u + rx)), Math.max(1, Math.floor(v - ry) - 1), Math.min(size - 2, Math.ceil(v + ry))];
    }
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const q of p.cn) {
      let x = q[0], y = q[1], z = q[2];
      if (M) { x = M[0] * q[0] + M[1] * q[1] + M[2] * q[2] + t[0]; y = M[3] * q[0] + M[4] * q[1] + M[5] * q[2] + t[1]; z = M[6] * q[0] + M[7] * q[1] + M[8] * q[2] + t[2]; }
      const u = OX + K * (x - y), v = OY + K * ((x + y) * 0.5 - z);
      if (u < a) a = u; if (u > b) b = u; if (v < c) c = v; if (v > d) d = v;
    }
    return [Math.max(1, Math.floor(a) - 1), Math.min(size - 2, Math.ceil(b)), Math.max(1, Math.floor(c) - 1), Math.min(size - 2, Math.ceil(d))];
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
  let under = false;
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
      add(0, { pl: planes.flat(), c, r, mat, pat, cn: pts });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat, cn: corners(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz) });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat, cn: pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])) });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat, cn: pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])) });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat, cn: corners(cx - rm, cx + rm, cy - rm, cy + rm, z0, z1), round: rm });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    under(v) { under = v; }, // 以降の立体を背景扱いにする（ガラスなど）
    xpr(x0, x1, pts, mat, pat) { // 横方向(x)に伸びる多角柱（pts は yz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).map(q => [0, q[0], q[1], q[3]]).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat, cn: pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])) });
    },
    torus(cx, cy, cz, R, r, mat, plane, n) { // 球を円周に並べた輪（plane: 0=水平 1=xz面 2=yz面）
      const m = n || Math.ceil(R * 6.3 / Math.max(0.8, r * 1.1));
      for (let i = 0; i < m; i++) {
        const a = i * Math.PI * 2 / m, u = R * Math.cos(a), v = R * Math.sin(a);
        const q = plane === 1 ? [cx + u, cy, cz + v] : plane === 2 ? [cx, cy + u, cz + v] : [cx + u, cy + v, cz];
        S.ell(q[0], q[1], q[2], r, r, r, mat);
      }
    },
    px(x, y, c, w, h, back) { over.push([Math.round(x), Math.round(y), c, w || 1, h || w || 1, back]); }, // back=立体の後ろに描く
    dot(x, y, z, c, w, h) { const q = S.proj(x, y, z); S.px(q[0], q[1], c, w, h); },
    line(a, b, c, w) { // 画面上の2点を結ぶ線
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) S.px(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c, w);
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
    if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    prims = []; sparks = []; over = []; under = false; curM = null; curT = null; tNow = t;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const [xa, xb, ya, yb] = screenBox(p);
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = p.under ? -1e6 + (X0 + Y0 + 3 * hs) * 0.001 : X0 + Y0 + 3 * hs;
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
    for (const q of over) {
      for (let y = q[1]; y < q[1] + q[4]; y++) {
        for (let x = q[0]; x < q[0] + q[3]; x++) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !(q[5] && px[y * size + x])) px[y * size + x] = q[2];
        }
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
    ctx.putImageData(img, 0, 0);
  }

const OX = 49, OY = 52, TAU = Math.PI * 2;
K = 1;
K = 0.91;
const silver = ramp("#bcc3d4", 0.55), silverHi = ramp("#e4e9f2", 0.4), silverLo = ramp("#8b91a8", 0.55), dark = ramp("#4a4c66", 0.45);
const brass = ramp("#ffcb3d", 0.5), brassLo = ramp("#cf8d1e", 0.45), hose = ramp("#3b3a52", 0.4), paint = ramp("#d8407c", 0.45), paintHi = ramp("#ffb0cc", 0.3);
const cols = ["#ee6a9a", "#ffcb3d", "#6fc0f5", "#b070e0", "#a6e068", "#ff9c32"].map(hex);
const white = hex("#ffffff"), jj = hex("#c4ecff");

function build(t, S) {
  const pull = t < 6 ? 0 : t < 10 ? (t - 5) / 4 : t < 40 ? 1 : t < 44 ? (44 - t) / 4 : 0;
  const spraying = t >= 8 && t < 42;
  // 本体（奥行き方向の管）。手前(+y)が噴射口
  S.xf(Rx(-Math.PI / 2), [0, 0, 0], [0, 0, 24]);
  S.cyl(0, 0, -17, -9, 5, 5, brass, (lx, ly, lz) => (Math.floor(lz + 20) % 3 === 0 ? brassLo : brass));
  S.cyl(0, 0, -9, 10, 4.6, 4.6, silver, (lx, ly, lz) => (lz < -6 || (lz > -3 && lz < -2) ? silverLo : silver));
  S.cyl(0, 0, 10, 16, 4.6, 2, silverHi);
  S.cyl(0, 0, 16, 19, 1.4, 1.2, dark);
  S.xf(null);
  // カップと塗料
  S.cyl(0, 3, 28, 31, 2.4, 2.4, silverLo);
  S.cyl(0, 3, 31, 41, 4, 8, silver, (lx, ly, lz, nx, ny, nz) => {
    if (nz > 0.9) {
      const r = Math.hypot(lx, ly - 3);
      if (r > 6.4) return silverHi;
      return Math.abs(Math.atan2(ly - 3, lx) - (t * TAU / 16 % TAU - Math.PI)) < 0.9 && r > 2 ? paintHi : paint;
    }
    return lz > 39.4 ? silverHi : silver;
  });
  // 引き金
  const ty = -1 - pull * 3.4;
  S.chain([[0, ty, 29], [0, ty - 1, 34]], 1.4, 1.4, silverLo);
  S.ell(0, ty - 1, 35, 2.6, 2.2, 1.6, brass);
  // 持ち手と管
  S.chain([[0, -4, 20], [0, -7, 9]], 3.6, 3.2, silverLo, (lx, ly, lz) => (lz < 13 ? silverHi : silverLo));
  S.chain([[0, -7, 8], [0, -10, 3], [6, -14, 2], [13, -12, 4], [15, -5, 3], [12, 2, 2]], 2.2, 2.2, hose);
  // 色の霧
  if (spraying) {
    const grow = Math.min(1, (t - 7) / 7), fade = t > 36 ? (t - 36) / 6 : 0;
    for (let i = 0; i < 90; i++) {
      const u = (i * 0.137 + t / 12) % 1;
      if (u > grow || u < fade) continue;
      const a = (i * 0.618) % 1 - 0.5, b = (i * 0.377) % 1 - 0.5;
      const d = 2 + u * 15, sz = i % 2 ? 2 : 1;
      S.dot(a * d * 1.15, 20 + d, 24 + b * d * 1.1, cols[i % cols.length], sz, sz);
    }
    S.dot(0, 20.5, 24, white, 2, 2);
  }
  const q = S.proj(-4, 8, 30);
  S.spark(q[0], q[1], t % 24 < 6 ? 2 : 0, white, jj);
  for (let i = 0; i < 4; i++) S.ell(17 - i * 2, 9 + i * 5, 0.8, 2.4 - (i % 2) * 0.5, 2.4 - (i % 2) * 0.5, 1.2, ramp(["#ee6a9a", "#ffcb3d", "#6fc0f5", "#b070e0"][i], 0.45));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return airbrush_iso;
},
function(){
const rail_buffer_stop_iso = (() => {
  // 線路終端の緩衝車止め　12fps・48コマ（アイソメトリック立体）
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
  function hex(h) { return pack(rgb(h)); }
  function tones(a) { return a.map(hex); } // 暗い順に5色を直接指定
  let over = [];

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
    o.under = under; o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function corners(a, b, c, d, e, f) { return [[a, c, e], [b, c, e], [a, d, e], [b, d, e], [a, c, f], [b, c, f], [a, d, f], [b, d, f]]; }
  function screenBox(p) { // 立体が画面上で占める範囲
    const M = p.M, t = p.t;
    if (!p.cn) { // 球・楕円体は中心と半径から求める
      const u = OX + K * (p.bc[0] - p.bc[1]), v = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]), rx = K * p.r * 1.4143, ry = K * p.r * 1.2248;
      return [Math.max(1, Math.floor(u - rx) - 1), Math.min(size - 2, Math.ceil(u + rx)), Math.max(1, Math.floor(v - ry) - 1), Math.min(size - 2, Math.ceil(v + ry))];
    }
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const q of p.cn) {
      let x = q[0], y = q[1], z = q[2];
      if (M) { x = M[0] * q[0] + M[1] * q[1] + M[2] * q[2] + t[0]; y = M[3] * q[0] + M[4] * q[1] + M[5] * q[2] + t[1]; z = M[6] * q[0] + M[7] * q[1] + M[8] * q[2] + t[2]; }
      const u = OX + K * (x - y), v = OY + K * ((x + y) * 0.5 - z);
      if (u < a) a = u; if (u > b) b = u; if (v < c) c = v; if (v > d) d = v;
    }
    return [Math.max(1, Math.floor(a) - 1), Math.min(size - 2, Math.ceil(b)), Math.max(1, Math.floor(c) - 1), Math.min(size - 2, Math.ceil(d))];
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
  let under = false;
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
      add(0, { pl: planes.flat(), c, r, mat, pat, cn: pts });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat, cn: corners(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz) });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat, cn: pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])) });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat, cn: pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])) });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat, cn: corners(cx - rm, cx + rm, cy - rm, cy + rm, z0, z1), round: rm });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    under(v) { under = v; }, // 以降の立体を背景扱いにする（ガラスなど）
    xpr(x0, x1, pts, mat, pat) { // 横方向(x)に伸びる多角柱（pts は yz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).map(q => [0, q[0], q[1], q[3]]).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat, cn: pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])) });
    },
    torus(cx, cy, cz, R, r, mat, plane, n) { // 球を円周に並べた輪（plane: 0=水平 1=xz面 2=yz面）
      const m = n || Math.ceil(R * 6.3 / Math.max(0.8, r * 1.1));
      for (let i = 0; i < m; i++) {
        const a = i * Math.PI * 2 / m, u = R * Math.cos(a), v = R * Math.sin(a);
        const q = plane === 1 ? [cx + u, cy, cz + v] : plane === 2 ? [cx, cy + u, cz + v] : [cx + u, cy + v, cz];
        S.ell(q[0], q[1], q[2], r, r, r, mat);
      }
    },
    px(x, y, c, w, h, back) { over.push([Math.round(x), Math.round(y), c, w || 1, h || w || 1, back]); }, // back=立体の後ろに描く
    dot(x, y, z, c, w, h) { const q = S.proj(x, y, z); S.px(q[0], q[1], c, w, h); },
    line(a, b, c, w) { // 画面上の2点を結ぶ線
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) S.px(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c, w);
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
    if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    prims = []; sparks = []; over = []; under = false; curM = null; curT = null; tNow = t;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const [xa, xb, ya, yb] = screenBox(p);
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = p.under ? -1e6 + (X0 + Y0 + 3 * hs) * 0.001 : X0 + Y0 + 3 * hs;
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
    for (const q of over) {
      for (let y = q[1]; y < q[1] + q[4]; y++) {
        for (let x = q[0]; x < q[0] + q[3]; x++) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !(q[5] && px[y * size + x])) px[y * size + x] = q[2];
        }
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
    ctx.putImageData(img, 0, 0);
  }

const OX = 39, OY = 54, TAU = Math.PI * 2;
K = 1;
K = 0.86;
const tie = ramp("#8a5030", 0.55), gravel = ramp("#8b91a8", 0.5), railR = ramp("#bcc3d4", 0.55);
const red = ramp("#d02432", 0.5), redLo = ramp("#a3162a", 0.5), steel = ramp("#5d6079", 0.55), plate = ramp("#8b91a8", 0.5), plateHi = ramp("#e4e9f2", 0.35);
const lampOn = ramp("#ff5a48", 0.15), lampOff = ramp("#6e0f1e", 0.35), yel = ramp("#fff09a", 0.3), white = hex("#ffffff"), glow = hex("#ff7a62");
const gold = hex("#ffcb3d"), goldHi = hex("#fff09a");

function build(t, S) {
  const hit = t < 14 ? 0 : t < 19 ? (t - 13) / 5 : t < 24 ? 1 : t < 34 ? 1 - (t - 23) / 10 : t < 40 ? -0.2 * Math.sin((t - 34) / 6 * Math.PI) : 0;
  const push = hit * 6;
  const lamp = t % 16 < 8;
  // 枕木とレール
  for (let i = 0; i < 6; i++) S.box(-21 + i * 9, 0, 1.5, 2.6, 15, 1.5, tie, (lx, ly) => (Math.floor(ly * 0.7 + lx + 60) % 7 === 0 ? gravel : tie));
  for (const s of [-1, 1]) {
    S.box(2, s * 9, 4, 27, 1.6, 1, steel);
    S.box(2, s * 9, 6, 27, 0.8, 1.2, steel);
    S.box(2, s * 9, 8, 27, 1.5, 1, railR);
  }
  // 鉄骨の枠
  for (const s of [-1, 1]) {
    S.box(-13, s * 11, 20, 2.4, 2.4, 17, red);
    S.chain([[-14, s * 11, 30], [-24, s * 11, 8]], 1.8, 1.8, redLo);
    S.chain([[-13, s * 11, 9], [-4, s * 9, 9]], 1.6, 1.6, redLo);
  }
  S.box(-13, 0, 25, 2.6, 17, 3.6, red, (lx, ly, lz, nx) => (nx > 0.9 && ((Math.floor((ly + lz) / 4) + 40) % 2) ? yel : red));
  S.box(-13, 0, 13, 2, 13, 1.6, redLo);
  // ばねと丸い板
  for (const s of [-1, 1]) {
    const x = -1 - push;
    S.xf(Ry(Math.PI / 2), [0, 0, 0], [0, s * 9, 25]);
    S.cyl(0, 0, -11, x, 2.2, 2.2, steel);
    for (let i = 0; i < 4; i++) {
      const z = -10 + (x + 9) * (i + 0.3) / 4;
      S.cyl(0, 0, z, z + 1.2, 4, 4, plateHi);
    }
    S.cyl(0, 0, x, x + 3, 7.6, 7.6, plate, (lx, ly, lz, nx, ny, nz) => {
      if (nz < 0.9) return steel;
      const r = Math.hypot(lx, ly);
      return r < 2.2 ? plateHi : r < 5.6 ? plate : plateHi;
    });
    S.xf(null);
  }
  // 赤い灯
  S.box(-13, 0, 32, 2, 2, 4, steel);
  S.cyl(-13, 0, 35, 37, 5, 5, steel);
  S.ell(-13, 0, 39, 4.6, 4.6, 5, lamp ? lampOn : lampOff);
  if (lamp) {
    const q = S.proj(-13, 0, 40);
    S.px(q[0] - 2, q[1] - 2, white, 2, 2);
    for (const [dx, dy] of [[-1, 0], [1, 0], [-1, -1], [1, -1], [0, -1]]) {
      for (let k = 8; k < 11; k++) S.px(q[0] + dx * k, q[1] + dy * (k - 1), glow);
    }
  }
  if (t >= 18 && t < 26) {
    S.spark(58, 30, t < 22 ? 2 : 1, goldHi, gold);
    S.spark(36, 66, t < 22 ? 1 : 2, goldHi, gold);
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return rail_buffer_stop_iso;
},
function(){
const sunakake_baba_iso = (() => {
  // 砂かけばばあ　12fps・48コマ（アイソメトリック立体）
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
  function hex(h) { return pack(rgb(h)); }
  function tones(a) { return a.map(hex); } // 暗い順に5色を直接指定
  let over = [];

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
    o.under = under; o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function corners(a, b, c, d, e, f) { return [[a, c, e], [b, c, e], [a, d, e], [b, d, e], [a, c, f], [b, c, f], [a, d, f], [b, d, f]]; }
  function screenBox(p) { // 立体が画面上で占める範囲
    const M = p.M, t = p.t;
    if (!p.cn) { // 球・楕円体は中心と半径から求める
      const u = OX + K * (p.bc[0] - p.bc[1]), v = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]), rx = K * p.r * 1.4143, ry = K * p.r * 1.2248;
      return [Math.max(1, Math.floor(u - rx) - 1), Math.min(size - 2, Math.ceil(u + rx)), Math.max(1, Math.floor(v - ry) - 1), Math.min(size - 2, Math.ceil(v + ry))];
    }
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const q of p.cn) {
      let x = q[0], y = q[1], z = q[2];
      if (M) { x = M[0] * q[0] + M[1] * q[1] + M[2] * q[2] + t[0]; y = M[3] * q[0] + M[4] * q[1] + M[5] * q[2] + t[1]; z = M[6] * q[0] + M[7] * q[1] + M[8] * q[2] + t[2]; }
      const u = OX + K * (x - y), v = OY + K * ((x + y) * 0.5 - z);
      if (u < a) a = u; if (u > b) b = u; if (v < c) c = v; if (v > d) d = v;
    }
    return [Math.max(1, Math.floor(a) - 1), Math.min(size - 2, Math.ceil(b)), Math.max(1, Math.floor(c) - 1), Math.min(size - 2, Math.ceil(d))];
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
  let under = false;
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
      add(0, { pl: planes.flat(), c, r, mat, pat, cn: pts });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat, cn: corners(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz) });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat, cn: pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])) });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat, cn: pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])) });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat, cn: corners(cx - rm, cx + rm, cy - rm, cy + rm, z0, z1), round: rm });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    under(v) { under = v; }, // 以降の立体を背景扱いにする（ガラスなど）
    xpr(x0, x1, pts, mat, pat) { // 横方向(x)に伸びる多角柱（pts は yz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).map(q => [0, q[0], q[1], q[3]]).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat, cn: pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])) });
    },
    torus(cx, cy, cz, R, r, mat, plane, n) { // 球を円周に並べた輪（plane: 0=水平 1=xz面 2=yz面）
      const m = n || Math.ceil(R * 6.3 / Math.max(0.8, r * 1.1));
      for (let i = 0; i < m; i++) {
        const a = i * Math.PI * 2 / m, u = R * Math.cos(a), v = R * Math.sin(a);
        const q = plane === 1 ? [cx + u, cy, cz + v] : plane === 2 ? [cx, cy + u, cz + v] : [cx + u, cy + v, cz];
        S.ell(q[0], q[1], q[2], r, r, r, mat);
      }
    },
    px(x, y, c, w, h, back) { over.push([Math.round(x), Math.round(y), c, w || 1, h || w || 1, back]); }, // back=立体の後ろに描く
    dot(x, y, z, c, w, h) { const q = S.proj(x, y, z); S.px(q[0], q[1], c, w, h); },
    line(a, b, c, w) { // 画面上の2点を結ぶ線
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) S.px(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c, w);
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
    if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    prims = []; sparks = []; over = []; under = false; curM = null; curT = null; tNow = t;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const [xa, xb, ya, yb] = screenBox(p);
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = p.under ? -1e6 + (X0 + Y0 + 3 * hs) * 0.001 : X0 + Y0 + 3 * hs;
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
    for (const q of over) {
      for (let y = q[1]; y < q[1] + q[4]; y++) {
        for (let x = q[0]; x < q[0] + q[3]; x++) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !(q[5] && px[y * size + x])) px[y * size + x] = q[2];
        }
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
    ctx.putImageData(img, 0, 0);
  }

const OX = 36, OY = 62, TAU = Math.PI * 2;
K = 1;
K = 0.915;
const kimono = ramp("#7b3fb0", 0.55), kimonoLo = ramp("#4b2170", 0.5), flower = ramp("#ee6a9a", 0.4);
const obi = ramp("#cf8d1e", 0.5), collar = ramp("#fff4e4", 0.35), skin = ramp("#e8b08a", 0.45), skinLo = ramp("#c08868", 0.45);
const hair = ramp("#e4e9f2", 0.45), hairLo = ramp("#aab0c8", 0.5), eyeY = ramp("#fff09a", 0.2), black = flat("#1c1020"), mouth = flat("#6e0f1e"), tooth = flat("#ffffff");
const pot = ramp("#a8622f", 0.55), potHi = ramp("#d08f4a", 0.45), sand = ramp("#ffcb3d", 0.4);
const s1 = hex("#fff09a"), s2 = hex("#ffcb3d"), s3 = hex("#cf8d1e");

function build(t, S) {
  const ph = t * TAU / N;
  const swing = t < 10 ? -(t / 10) : t < 16 ? -1 + (t - 10) / 6 * 2 : t < 34 ? 1 : 1 - (t - 34) / 14;
  const bob = Math.sin(ph * 2) * 0.9;
  // 着物の裾と胴
  S.cyl(0, 0, 0, 20 + bob, 13.5, 8, kimono, (lx, ly, lz) => {
    const a = Math.atan2(ly, lx) * 13 + 100, v = lz / 5 + (Math.floor(a / 6.5) % 2) * 0.5;
    if (lz < 2) return kimonoLo;
    const du = (a % 6.5) - 3.2, dv = (v - Math.floor(v) - 0.5) * 5;
    return du * du + dv * dv < 4 ? flower : kimono;
  });
  S.ell(0, 0, 25 + bob, 8.6, 8, 8, kimono);
  S.cyl(0, 0, 18 + bob, 23 + bob, 9.6, 9.2, obi, (lx, ly, lz) => (Math.abs(lz - 20.5 - bob) < 0.6 ? collar : obi));
  S.chain([[-4, 5.4, 31 + bob], [0, 8.6, 25 + bob]], 1.2, 1.2, collar);
  S.chain([[4, 5.4, 31 + bob], [0, 8.6, 25 + bob]], 1.2, 1.2, collar);
  // 後ろ髪
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (0.9 + i * 0.15);
    const wig = Math.sin(ph * 2 + i * 1.7) * 2;
    S.chain([[0, -1, 42 + bob], [Math.cos(a) * 15 + wig * 0.6, -6 - (i % 3) * 2, 40 + bob - Math.sin(a) * 4 + wig - Math.abs(Math.cos(a)) * 9]], 4, 0.9, i % 2 ? hair : hairLo);
  }
  // 頭と顔（正面は +y）
  S.ell(0, 2, 39 + bob, 9, 8.4, 9, skin);
  S.ell(0, 0, 43.5 + bob, 9.8, 8.6, 6.6, hair, (lx, ly, lz) => (ly > 5 && lz < 46 + bob ? null : Math.floor(lx * 0.8 + lz * 0.4 + 60) % 4 === 0 ? hairLo : hair));
  S.ell(-2, -2, 50.5 + bob, 4.6, 4.2, 3.6, hair);
  for (const s of [-1, 1]) {
    S.chain([[s * 6, 5, 46 + bob], [s * 11, 4, 41 + bob], [s * (12 + Math.sin(ph * 2 + s) * 1.5), 3, 33 + bob]], 2.8, 0.8, hair);
    S.ell(s * 3.6, 9.8, 40.4 + bob, 2.2, 1.2, 1.9, eyeY);
    S.ell(s * 3.2, 11, 40.2 + bob, 1.1, 0.8, 1.2, black);
    S.chain([[s * 6.4, 9, 44 + bob], [s * 1.6, 10.4, 42.8 + bob]], 0.8, 0.8, hairLo);
  }
  S.chain([[0, 10, 39 + bob], [0, 12.6, 36.6 + bob]], 1.2, 1.7, skinLo);
  S.ell(0, 9.4, 33.6 + bob, 3.6, 1.6, 1.8, mouth);
  S.ell(-1.8, 10.8, 34.6 + bob, 0.9, 0.7, 1, tooth);
  // 抱えた壺
  S.ell(-13, 4, 12, 7, 7, 7, pot, (lx, ly, lz) => (Math.abs(lz - 13) < 0.8 ? potHi : pot));
  S.cyl(-13, 4, 17.5, 21, 3.8, 5.2, potHi, (lx, ly, lz, nx, ny, nz) => (nz > 0.9 && Math.hypot(lx + 13, ly - 4) < 3.8 ? sand : potHi));
  S.chain([[-7, 1, 29 + bob], [-15, 2, 22], [-14, 9, 13]], 3.2, 2.6, kimonoLo);
  S.ell(-12.5, 11, 13, 2.6, 2.2, 2.6, skin);
  // 砂をまく腕（画面右へ振り出す）
  const hx = 17 + swing * 4, hy = 6 - swing * 2, hz = 28 + bob + swing * 6;
  S.chain([[7, 1, 29 + bob], [13, 2, 24 + swing * 3], [hx, hy, hz]], 3.6, 2.6, kimono);
  S.ell(hx + 1.4, hy, hz + 0.6, 2.8, 2.8, 2.6, skin);
  for (let i = -1; i <= 1; i++) S.chain([[hx + 2, hy + i, hz + 0.6], [hx + 5, hy + i * 3, hz + 1.6 + Math.abs(i)]], 0.9, 0.8, skin);
  if (t >= 13 && t < 45) {
    const u = (t - 13) / 32;
    for (let i = 0; i < 120; i++) {
      const q = (i * 0.618) % 1, r = (i * 0.377) % 1;
      const ang = -0.75 + q * 1.5;
      const d = Math.min(1, u * 2.4) * (4 + r * 15);
      const x = hx + 3 + Math.cos(ang) * d, y = hy + Math.sin(ang) * d, z = hz + 3 + (((i * 0.83) % 1) - 0.4) * d * 0.9 - u * u * 26 * r;
      if (u > 0.55 && (i % 5) / 5 < (u - 0.55) * 2.2) continue;
      const w = i % 3 === 0 ? 2 : 1;
      S.dot(x, y, z, i % 4 === 0 ? s1 : i % 4 === 3 ? s3 : s2, w, w);
    }
  } else {
    for (let i = 0; i < 6; i++) S.dot(-16 + i * 1.3, 4 + (i % 2) * 2, 22.6 + (i % 3) * 0.6, i % 2 ? s1 : s2);
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sunakake_baba_iso;
},
function(){
const fishmonger_iso = (() => {
  // 威勢のいい魚屋　12fps・48コマ（アイソメトリック立体）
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
  function hex(h) { return pack(rgb(h)); }
  function tones(a) { return a.map(hex); } // 暗い順に5色を直接指定
  let over = [];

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
    o.under = under; o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function corners(a, b, c, d, e, f) { return [[a, c, e], [b, c, e], [a, d, e], [b, d, e], [a, c, f], [b, c, f], [a, d, f], [b, d, f]]; }
  function screenBox(p) { // 立体が画面上で占める範囲
    const M = p.M, t = p.t;
    if (!p.cn) { // 球・楕円体は中心と半径から求める
      const u = OX + K * (p.bc[0] - p.bc[1]), v = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]), rx = K * p.r * 1.4143, ry = K * p.r * 1.2248;
      return [Math.max(1, Math.floor(u - rx) - 1), Math.min(size - 2, Math.ceil(u + rx)), Math.max(1, Math.floor(v - ry) - 1), Math.min(size - 2, Math.ceil(v + ry))];
    }
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const q of p.cn) {
      let x = q[0], y = q[1], z = q[2];
      if (M) { x = M[0] * q[0] + M[1] * q[1] + M[2] * q[2] + t[0]; y = M[3] * q[0] + M[4] * q[1] + M[5] * q[2] + t[1]; z = M[6] * q[0] + M[7] * q[1] + M[8] * q[2] + t[2]; }
      const u = OX + K * (x - y), v = OY + K * ((x + y) * 0.5 - z);
      if (u < a) a = u; if (u > b) b = u; if (v < c) c = v; if (v > d) d = v;
    }
    return [Math.max(1, Math.floor(a) - 1), Math.min(size - 2, Math.ceil(b)), Math.max(1, Math.floor(c) - 1), Math.min(size - 2, Math.ceil(d))];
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
  let under = false;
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
      add(0, { pl: planes.flat(), c, r, mat, pat, cn: pts });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat, cn: corners(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz) });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat, cn: pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])) });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat, cn: pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])) });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat, cn: corners(cx - rm, cx + rm, cy - rm, cy + rm, z0, z1), round: rm });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    under(v) { under = v; }, // 以降の立体を背景扱いにする（ガラスなど）
    xpr(x0, x1, pts, mat, pat) { // 横方向(x)に伸びる多角柱（pts は yz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).map(q => [0, q[0], q[1], q[3]]).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat, cn: pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])) });
    },
    torus(cx, cy, cz, R, r, mat, plane, n) { // 球を円周に並べた輪（plane: 0=水平 1=xz面 2=yz面）
      const m = n || Math.ceil(R * 6.3 / Math.max(0.8, r * 1.1));
      for (let i = 0; i < m; i++) {
        const a = i * Math.PI * 2 / m, u = R * Math.cos(a), v = R * Math.sin(a);
        const q = plane === 1 ? [cx + u, cy, cz + v] : plane === 2 ? [cx, cy + u, cz + v] : [cx + u, cy + v, cz];
        S.ell(q[0], q[1], q[2], r, r, r, mat);
      }
    },
    px(x, y, c, w, h, back) { over.push([Math.round(x), Math.round(y), c, w || 1, h || w || 1, back]); }, // back=立体の後ろに描く
    dot(x, y, z, c, w, h) { const q = S.proj(x, y, z); S.px(q[0], q[1], c, w, h); },
    line(a, b, c, w) { // 画面上の2点を結ぶ線
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) S.px(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c, w);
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
    if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    prims = []; sparks = []; over = []; under = false; curM = null; curT = null; tNow = t;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const [xa, xb, ya, yb] = screenBox(p);
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = p.under ? -1e6 + (X0 + Y0 + 3 * hs) * 0.001 : X0 + Y0 + 3 * hs;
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
    for (const q of over) {
      for (let y = q[1]; y < q[1] + q[4]; y++) {
        for (let x = q[0]; x < q[0] + q[3]; x++) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !(q[5] && px[y * size + x])) px[y * size + x] = q[2];
        }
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
    ctx.putImageData(img, 0, 0);
  }

const OX = 40, OY = 66, TAU = Math.PI * 2;
K = 1;
const boot = ramp("#3b3a52", 0.4), pants = ramp("#2558b8", 0.5), shirt = ramp("#fff4e4", 0.35), stripe = ramp("#6fc0f5", 0.45);
const apron = ramp("#3d8a7a", 0.55), apronHi = ramp("#93ccb8", 0.4), skin = ramp("#f0b088", 0.45), hairR = ramp("#4a2418", 0.4);
const band = ramp("#3a86e0", 0.45), white = ramp("#ffffff", 0.3), black = flat("#1c1020"), cheek = flat("#f07a72"), mouth = flat("#8c1426");
const fishB = ramp("#3a6ea8", 0.55), fishS = ramp("#d4dcea", 0.45), fishL = ramp("#9aaccc", 0.45), fin = ramp("#2558b8", 0.5), red = ramp("#d02432", 0.4);
const d1 = hex("#6fc0f5"), d2 = hex("#c4ecff");

function build(t, S) {
  const ph = t * TAU / N;
  const bob = Math.sin(ph * 2) * 1.1;
  const sway = Math.sin(ph * 2 - 0.8) * 0.12 + Math.sin(ph * 6) * 0.04;
  for (const s of [-1, 1]) {
    S.cyl(s * 5, 0, 5, 17, 3.6, 4, pants);
    S.cyl(s * 5, 0, 0, 7, 4.2, 4.2, boot);
    S.ell(s * 5, 3, 2.2, 4, 4.6, 2.4, boot);
  }
  S.cyl(0, 0, 15, 31 + bob, 10, 8.6, shirt, (lx, ly, lz) => (Math.floor((lz - bob) / 2.6) % 2 ? stripe : shirt));
  S.ell(0, 0, 30 + bob, 8.8, 8, 4.5, shirt, (lx, ly, lz) => (Math.floor((lz - bob) / 2.6) % 2 ? stripe : shirt));
  // 前掛け
  S.fpr(8.2, 10.8, [[-9, 8], [9, 8], [6, 27], [-6, 27]], apron, (lx, ly, lz, nx, ny) => (ny > 0.9 && Math.abs(lx) < 5 && lz > 14 && lz < 20 ? (lz > 18.8 ? boot : apronHi) : apron));
  for (const s of [-1, 1]) S.chain([[s * 5, 10, 26], [s * 6, 6.6, 33 + bob]], 1, 1, apron);
  // 頭
  S.ell(0, 1, 40 + bob, 8.6, 8, 8.6, skin);
  S.ell(0, -1, 43 + bob, 9, 8.4, 6.4, hairR, (lx, ly, lz) => (ly > 4 && lz < 46 + bob ? null : hairR));
  S.cyl(0, 0, 44.6 + bob, 47.6 + bob, 9.4, 9.2, band, (lx, ly, lz, nx, ny, nz) => {
    if (nz > 0.9) return hairR;
    return (Math.floor(Math.atan2(ly, lx) * 4.2 + lz * 0.5 + 40) % 2) ? band : white;
  });
  S.ell(8.6, 5, 46 + bob, 2.6, 2.4, 2.2, band);
  S.chain([[9, 5, 46.6 + bob], [13, 4, 50 + bob]], 1.6, 0.7, white);
  S.chain([[9, 5, 45.6 + bob], [14, 5, 45 + bob]], 1.6, 0.7, band);
  for (const s of [-1, 1]) {
    S.ell(s * 3.4, 8.8, 41.6 + bob, 1.2, 0.9, 1.9, black);
    S.chain([[s * 5.6, 8.4, 44.6 + bob], [s * 1.8, 9.4, 44 + bob]], 0.8, 0.8, hairR);
    S.ell(s * 6, 7.4, 37.6 + bob, 1.8, 1.2, 1.1, cheek);
  }
  S.ell(0, 9.4, 39.4 + bob, 1.5, 1.4, 1.4, skin);
  const open = t % 12 < 8 ? 2.8 : 1.4;
  S.ell(0, 8.4, 35.8 + bob, 3.4, 1.4, open, mouth);
  S.box(0, 9.8, 36 + bob + open * 0.55, 2.2, 0.4, 0.6, white);
  // 呼び込む手（口元へ）
  S.chain([[-8, 1, 30 + bob], [-15, 5, 27], [-9, 11, 35 + bob]], 3, 2.2, skin, (lx, ly, lz) => (lx < -12.5 && lz > 28 ? shirt : skin));
  S.ell(-7.6, 11.4, 36.4 + bob, 2.6, 2.4, 3, skin);
  // 魚を掲げる腕
  const hx = 18, hy = 6, hz = 49 + bob * 0.5;
  S.chain([[8, 1, 30 + bob], [15, 3, 35]], 3.4, 3, shirt);
  S.chain([[15, 3, 35], [hx, hy, hz]], 3, 2.2, skin);
  // 尾を持った大きな魚
  S.xf(Ry(sway), [0, 0, 0], [hx, hy + 2, hz]);
  S.fpr(-1, 1, [[-1, -3], [1, -3], [8, 7], [2, 4], [0, 2]], fin);
  S.fpr(-1, 1, [[-1, -3], [0, 2], [-2, 4], [-8, 7]], fin);
  S.chain([[0, 0, -2], [0, 0, -8]], 2.2, 3.4, fishS, (lx, ly, lz) => (lx < -1 ? fishB : fishS));
  S.fpr(-1, 1, [[4, -26], [11, -22], [8, -16], [4, -16]], fin);
  S.ell(0, 0, -21, 7, 5.2, 16, fishS, (lx, ly, lz) => {
    if (lx < -3) return fishB;
    if (lx < -0.6) return fishL;
    if (Math.abs(lz + 27) < 0.6) return fishL;
    return ((Math.floor(lz / 2.2) + Math.floor((lx + ly) / 2.2) + 80) % 3 === 0) ? fishL : fishS;
  });
  S.ell(1, 4.2, -31, 2.4, 1.6, 2.4, white);
  S.ell(1.3, 5.6, -31.4, 1.2, 0.8, 1.3, black);
  S.chain([[0, 3, -36], [4, 2, -34.6]], 0.8, 0.8, red);
  S.xf(null);
  S.ell(hx, hy + 2.6, hz, 3.6, 3.4, 3.2, skin);
  for (let i = 0; i < 8; i++) {
    const u = ((t + i * 6) % 24) / 24;
    const dir = i % 2 ? 1 : -1;
    const q = S.proj(hx, hy + 3, hz - 10 - (i % 4) * 7);
    const x = q[0] + dir * (7 + u * 8), y = q[1] - Math.sin(u * 3.14) * 5 + u * 8;
    S.px(x, y, d1, 1, 2);
    if (i % 3 === 0) S.px(x + 1, y + 1, d2, 1, 1);
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return fishmonger_iso;
},
function(){
const microneedle_patch_iso = (() => {
  // 極細針の貼る注射シート　12fps・48コマ（アイソメトリック立体）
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
  function hex(h) { return pack(rgb(h)); }
  function tones(a) { return a.map(hex); } // 暗い順に5色を直接指定
  let over = [];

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
    o.under = under; o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function corners(a, b, c, d, e, f) { return [[a, c, e], [b, c, e], [a, d, e], [b, d, e], [a, c, f], [b, c, f], [a, d, f], [b, d, f]]; }
  function screenBox(p) { // 立体が画面上で占める範囲
    const M = p.M, t = p.t;
    if (!p.cn) { // 球・楕円体は中心と半径から求める
      const u = OX + K * (p.bc[0] - p.bc[1]), v = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]), rx = K * p.r * 1.4143, ry = K * p.r * 1.2248;
      return [Math.max(1, Math.floor(u - rx) - 1), Math.min(size - 2, Math.ceil(u + rx)), Math.max(1, Math.floor(v - ry) - 1), Math.min(size - 2, Math.ceil(v + ry))];
    }
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const q of p.cn) {
      let x = q[0], y = q[1], z = q[2];
      if (M) { x = M[0] * q[0] + M[1] * q[1] + M[2] * q[2] + t[0]; y = M[3] * q[0] + M[4] * q[1] + M[5] * q[2] + t[1]; z = M[6] * q[0] + M[7] * q[1] + M[8] * q[2] + t[2]; }
      const u = OX + K * (x - y), v = OY + K * ((x + y) * 0.5 - z);
      if (u < a) a = u; if (u > b) b = u; if (v < c) c = v; if (v > d) d = v;
    }
    return [Math.max(1, Math.floor(a) - 1), Math.min(size - 2, Math.ceil(b)), Math.max(1, Math.floor(c) - 1), Math.min(size - 2, Math.ceil(d))];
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
  let under = false;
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
      add(0, { pl: planes.flat(), c, r, mat, pat, cn: pts });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat, cn: corners(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz) });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat, cn: pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])) });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat, cn: pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])) });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat, cn: corners(cx - rm, cx + rm, cy - rm, cy + rm, z0, z1), round: rm });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    under(v) { under = v; }, // 以降の立体を背景扱いにする（ガラスなど）
    xpr(x0, x1, pts, mat, pat) { // 横方向(x)に伸びる多角柱（pts は yz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).map(q => [0, q[0], q[1], q[3]]).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat, cn: pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])) });
    },
    torus(cx, cy, cz, R, r, mat, plane, n) { // 球を円周に並べた輪（plane: 0=水平 1=xz面 2=yz面）
      const m = n || Math.ceil(R * 6.3 / Math.max(0.8, r * 1.1));
      for (let i = 0; i < m; i++) {
        const a = i * Math.PI * 2 / m, u = R * Math.cos(a), v = R * Math.sin(a);
        const q = plane === 1 ? [cx + u, cy, cz + v] : plane === 2 ? [cx, cy + u, cz + v] : [cx + u, cy + v, cz];
        S.ell(q[0], q[1], q[2], r, r, r, mat);
      }
    },
    px(x, y, c, w, h, back) { over.push([Math.round(x), Math.round(y), c, w || 1, h || w || 1, back]); }, // back=立体の後ろに描く
    dot(x, y, z, c, w, h) { const q = S.proj(x, y, z); S.px(q[0], q[1], c, w, h); },
    line(a, b, c, w) { // 画面上の2点を結ぶ線
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) S.px(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c, w);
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
    if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    prims = []; sparks = []; over = []; under = false; curM = null; curT = null; tNow = t;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const [xa, xb, ya, yb] = screenBox(p);
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = p.under ? -1e6 + (X0 + Y0 + 3 * hs) * 0.001 : X0 + Y0 + 3 * hs;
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
    for (const q of over) {
      for (let y = q[1]; y < q[1] + q[4]; y++) {
        for (let x = q[0]; x < q[0] + q[3]; x++) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !(q[5] && px[y * size + x])) px[y * size + x] = q[2];
        }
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
    ctx.putImageData(img, 0, 0);
  }

const OX = 40, OY = 52, TAU = Math.PI * 2;
K = 1;
K = 0.84;
const skin = ramp("#f4bc96", 0.4), skinLo = ramp("#d8946e", 0.4), sleeve = ramp("#e0558a", 0.5), cuff = ramp("#ffb0cc", 0.35);
const film = ramp("#b8e4fa", 0.35), filmHi = ramp("#ffffff", 0.2), edge = ramp("#6fc0f5", 0.45), pad = ramp("#e4e9f2", 0.35);
const needle = ramp("#8b91a8", 0.55), tip = ramp("#e4e9f2", 0.3), drop = ramp("#2aa0e8", 0.45), dropHi = ramp("#9ce0ff", 0.3);
const gold = hex("#ffcb3d"), white = hex("#ffffff"), blue = hex("#6fc0f5");

function build(t, S) {
  const ease = v => v < 0 ? 0 : v > 1 ? 1 : v * v * (3 - 2 * v);
  const down = t < 36 ? ease((t - 3) / 11) : 1 - ease((t - 36) / 10);
  const stuck = t >= 14 && t < 36;
  const lift = (1 - down) * 17;
  // 腕
  S.xf(Ry(Math.PI / 2), [0, 0, 0], [0, 0, 9]);
  S.cyl(0, 0, -20, 24, 10.5, 9, skin);
  S.cyl(0, 0, -30, -20, 11.6, 11.6, sleeve, (lx, ly, lz) => (lz > -23 ? cuff : sleeve));
  S.xf(null);
  S.ell(26, 0, 9, 7, 9.6, 7.4, skin);
  for (let i = 0; i < 3; i++) S.chain([[29, -5 + i * 4.4, 8], [34, -5 + i * 4.4, 6]], 2.4, 2, i === 1 ? skinLo : skin);
  S.chain([[22, 8, 8], [28, 11, 5]], 3, 2.2, skin);
  // 貼り薬
  const z = 19.5 + lift;
  const hz = stuck ? -0.6 : 0;
  S.box(0, 0, z + hz, 14, 12, 1.4, film, (lx, ly, lz, nx, ny, nz) => {
    if (nz < 0.9) return edge;
    if (Math.abs(lx) > 12.6 || Math.abs(ly) > 10.6) return edge;
    if (Math.abs(lx) < 9 && Math.abs(ly) < 7.6) {
      const a = (lx + 30) % 4.5, b = (ly + 30) % 4.5;
      if (a < 1.4 && b < 1.4) return needle;
      return pad;
    }
    return ((lx + ly + 60) % 14) < 2.6 ? filmHi : film;
  });
  // 裏の針の列
  if (lift > 1) {
    const len = Math.min(5.5, lift);
    for (let i = 0; i < 6; i++) {
      S.chain([[-11 + i * 4.4, 10, z - 1.4], [-11 + i * 4.4, 10, z - 1.4 - len]], 1.3, 0.5, needle);
      S.ell(-11 + i * 4.4, 10, z - 1.4 - len, 0.8, 0.8, 0.8, tip);
    }
    for (let i = 0; i < 4; i++) S.chain([[12, -8 + i * 4.8, z - 1.4], [12, -8 + i * 4.8, z - 1.4 - len]], 1.3, 0.5, needle);
  }
  // 順に溶けてしみ込む雫
  for (let i = 0; i < 4; i++) {
    const u = (t - 15 - i * 4) / 12;
    if (u < 0 || u >= 1) continue;
    const x = -10 + i * 7, zz = 18 - u * 11, r = u < 0.7 ? 2.6 : 1.6;
    S.ell(x, 12.6, zz, r, r, r, drop, (lx, ly, lz) => (lx < x - 0.6 && lz > zz ? dropHi : drop));
    S.chain([[x, 12.6, zz + r * 0.6], [x, 12.6, zz + r * 2]], r * 0.6, 0.5, dropHi);
  }
  if (stuck && t < 20) for (let i = 0; i < 4; i++) { S.px(8 + i, 26 + i, gold); S.px(68 + i, 56 + i, gold); }
  if (t >= 18 && t < 36) {
    S.spark(14, 18 - (t % 6 < 3 ? 1 : 0), 2, white, blue);
    S.spark(64, 20, t % 8 < 4 ? 1 : 2, white, blue);
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return microneedle_patch_iso;
},
function(){
const desiccator_iso = (() => {
  // 乾燥保存のデシケーター　12fps・48コマ（アイソメトリック立体）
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
  function hex(h) { return pack(rgb(h)); }
  function tones(a) { return a.map(hex); } // 暗い順に5色を直接指定
  let over = [];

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
    o.under = under; o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function corners(a, b, c, d, e, f) { return [[a, c, e], [b, c, e], [a, d, e], [b, d, e], [a, c, f], [b, c, f], [a, d, f], [b, d, f]]; }
  function screenBox(p) { // 立体が画面上で占める範囲
    const M = p.M, t = p.t;
    if (!p.cn) { // 球・楕円体は中心と半径から求める
      const u = OX + K * (p.bc[0] - p.bc[1]), v = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]), rx = K * p.r * 1.4143, ry = K * p.r * 1.2248;
      return [Math.max(1, Math.floor(u - rx) - 1), Math.min(size - 2, Math.ceil(u + rx)), Math.max(1, Math.floor(v - ry) - 1), Math.min(size - 2, Math.ceil(v + ry))];
    }
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const q of p.cn) {
      let x = q[0], y = q[1], z = q[2];
      if (M) { x = M[0] * q[0] + M[1] * q[1] + M[2] * q[2] + t[0]; y = M[3] * q[0] + M[4] * q[1] + M[5] * q[2] + t[1]; z = M[6] * q[0] + M[7] * q[1] + M[8] * q[2] + t[2]; }
      const u = OX + K * (x - y), v = OY + K * ((x + y) * 0.5 - z);
      if (u < a) a = u; if (u > b) b = u; if (v < c) c = v; if (v > d) d = v;
    }
    return [Math.max(1, Math.floor(a) - 1), Math.min(size - 2, Math.ceil(b)), Math.max(1, Math.floor(c) - 1), Math.min(size - 2, Math.ceil(d))];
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
  let under = false;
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
      add(0, { pl: planes.flat(), c, r, mat, pat, cn: pts });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat, cn: corners(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz) });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat, cn: pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])) });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat, cn: pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])) });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat, cn: corners(cx - rm, cx + rm, cy - rm, cy + rm, z0, z1), round: rm });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    under(v) { under = v; }, // 以降の立体を背景扱いにする（ガラスなど）
    xpr(x0, x1, pts, mat, pat) { // 横方向(x)に伸びる多角柱（pts は yz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).map(q => [0, q[0], q[1], q[3]]).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat, cn: pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])) });
    },
    torus(cx, cy, cz, R, r, mat, plane, n) { // 球を円周に並べた輪（plane: 0=水平 1=xz面 2=yz面）
      const m = n || Math.ceil(R * 6.3 / Math.max(0.8, r * 1.1));
      for (let i = 0; i < m; i++) {
        const a = i * Math.PI * 2 / m, u = R * Math.cos(a), v = R * Math.sin(a);
        const q = plane === 1 ? [cx + u, cy, cz + v] : plane === 2 ? [cx, cy + u, cz + v] : [cx + u, cy + v, cz];
        S.ell(q[0], q[1], q[2], r, r, r, mat);
      }
    },
    px(x, y, c, w, h, back) { over.push([Math.round(x), Math.round(y), c, w || 1, h || w || 1, back]); }, // back=立体の後ろに描く
    dot(x, y, z, c, w, h) { const q = S.proj(x, y, z); S.px(q[0], q[1], c, w, h); },
    line(a, b, c, w) { // 画面上の2点を結ぶ線
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) S.px(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c, w);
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
    if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    prims = []; sparks = []; over = []; under = false; curM = null; curT = null; tNow = t;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const [xa, xb, ya, yb] = screenBox(p);
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = p.under ? -1e6 + (X0 + Y0 + 3 * hs) * 0.001 : X0 + Y0 + 3 * hs;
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
    for (const q of over) {
      for (let y = q[1]; y < q[1] + q[4]; y++) {
        for (let x = q[0]; x < q[0] + q[3]; x++) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !(q[5] && px[y * size + x])) px[y * size + x] = q[2];
        }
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
    ctx.putImageData(img, 0, 0);
  }

const OX = 40, OY = 58, TAU = Math.PI * 2;
K = 1;
K = 0.92;
const glass = tones(["#5a8cb8", "#8fc4e4", "#bfe4f6", "#d8f0fc", "#f4fcff"]), glassLo = tones(["#3a6890", "#6aa8d0", "#98cce8", "#b8e0f4", "#d8f0fc"]);
const rim = ramp("#a8d8f4", 0.45), rimHi = ramp("#e4f6ff", 0.35), plate = ramp("#e4e9f2", 0.4), hole = ramp("#8b91a8", 0.4);
const blue = ramp("#2558d8", 0.5), mid = ramp("#8a4cc4", 0.5), pink = ramp("#ee6a9a", 0.45), powder = ramp("#ffcb3d", 0.4), dish = ramp("#c4ecff", 0.3);
const white = hex("#ffffff"), wb = hex("#c4ecff");

function build(t, S) {
  const v = 0.5 - 0.5 * Math.cos(t * TAU / N);
  // 胴（ガラスは背景扱いにして中身を手前に見せる）
  S.cyl(0, 0, 0, 3, 17, 17, rim);
  S.under(true);
  S.cyl(0, 0, 3, 20, 18, 23, glassLo, (lx, ly) => (Math.abs(Math.atan2(ly, lx) - 2.05) < 0.1 ? glass : glassLo));
  S.under(false);
  // 底の青い粒
  let i = 0;
  for (let ring = 0; ring < 3; ring++) {
    const n = [14, 9, 4][ring], r = [17, 11, 5][ring];
    for (let k = 0; k < n; k++, i++) {
      const a = k * TAU / n + ring * 0.3;
      const thr = ((i * 7) % 11) / 11 * 0.8 + 0.05;
      const m = v > thr + 0.08 ? pink : v > thr - 0.05 ? mid : blue;
      S.ell(r * Math.cos(a), r * Math.sin(a), 8 + ring * 0.8, 2.9, 2.9, 2.7, m);
    }
  }
  // 中板と試料皿
  S.cyl(0, 0, 18, 20, 20, 20, plate, (lx, ly, lz, nx, ny, nz) => {
    if (nz < 0.9) return hole;
    const a = (lx + 40) % 6, b = (ly + 40) % 6;
    return a < 2 && b < 2 && Math.hypot(lx, ly) > 12 ? hole : plate;
  });
  S.cyl(0, 0, 20, 23, 9, 11, dish, (lx, ly, lz, nx, ny, nz) => (nz > 0.9 && Math.hypot(lx, ly) < 9 ? plate : dish));
  S.ell(0, 0, 23, 7, 7, 4, powder);
  S.ell(-2, 2, 26, 3, 3, 2.4, powder);
  // すりあわせの縁とふた
  S.torus(0, 0, 21, 24, 2.2, rim);
  for (let k = 0; k < 90; k++) {
    const a = k * TAU / 90;
    const q = S.proj(21.5 * Math.cos(a), 21.5 * Math.sin(a), 31), p = S.proj(14 * Math.cos(a), 14 * Math.sin(a), 38);
    const q0 = S.proj(23 * Math.cos(a), 23 * Math.sin(a), 24);
    if (Math.abs(a - 2.35) < 0.18 || Math.abs(a - 5.5) < 0.07) S.line(q0, p, k % 2 ? white : wb);
    if (Math.cos(a) + Math.sin(a) < -0.2) S.px(p[0], p[1], wb);
    S.px(q[0], q[1] + 4, Math.cos(a) + Math.sin(a) > 0 ? glassLo[2] : wb);
  }
  // ふたの外形
  S.under(true);
  S.ell(0, 0, 22, 23.5, 23.5, 19, glass, (lx, ly, lz) => (lz < 22 ? null : glass));
  S.under(false);
  S.cyl(0, 0, 40, 44, 3, 3.6, rim);
  S.ell(0, 0, 45.5, 5.6, 5.6, 3.6, rimHi);
  if (t % 24 < 10) S.spark(24, 30, t % 24 < 5 ? 2 : 1, white, wb);
  if ((t + 12) % 24 < 10) S.spark(62, 22, 2, white, wb);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return desiccator_iso;
},
function(){
const muumuu_dress_iso = (() => {
  // 南国のムームー　12fps・48コマ（アイソメトリック立体）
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
  function hex(h) { return pack(rgb(h)); }
  function tones(a) { return a.map(hex); } // 暗い順に5色を直接指定
  let over = [];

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
    o.under = under; o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function corners(a, b, c, d, e, f) { return [[a, c, e], [b, c, e], [a, d, e], [b, d, e], [a, c, f], [b, c, f], [a, d, f], [b, d, f]]; }
  function screenBox(p) { // 立体が画面上で占める範囲
    const M = p.M, t = p.t;
    if (!p.cn) { // 球・楕円体は中心と半径から求める
      const u = OX + K * (p.bc[0] - p.bc[1]), v = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]), rx = K * p.r * 1.4143, ry = K * p.r * 1.2248;
      return [Math.max(1, Math.floor(u - rx) - 1), Math.min(size - 2, Math.ceil(u + rx)), Math.max(1, Math.floor(v - ry) - 1), Math.min(size - 2, Math.ceil(v + ry))];
    }
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const q of p.cn) {
      let x = q[0], y = q[1], z = q[2];
      if (M) { x = M[0] * q[0] + M[1] * q[1] + M[2] * q[2] + t[0]; y = M[3] * q[0] + M[4] * q[1] + M[5] * q[2] + t[1]; z = M[6] * q[0] + M[7] * q[1] + M[8] * q[2] + t[2]; }
      const u = OX + K * (x - y), v = OY + K * ((x + y) * 0.5 - z);
      if (u < a) a = u; if (u > b) b = u; if (v < c) c = v; if (v > d) d = v;
    }
    return [Math.max(1, Math.floor(a) - 1), Math.min(size - 2, Math.ceil(b)), Math.max(1, Math.floor(c) - 1), Math.min(size - 2, Math.ceil(d))];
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
  let under = false;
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
      add(0, { pl: planes.flat(), c, r, mat, pat, cn: pts });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat, cn: corners(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz) });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat, cn: pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])) });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat, cn: pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])) });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat, cn: corners(cx - rm, cx + rm, cy - rm, cy + rm, z0, z1), round: rm });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    under(v) { under = v; }, // 以降の立体を背景扱いにする（ガラスなど）
    xpr(x0, x1, pts, mat, pat) { // 横方向(x)に伸びる多角柱（pts は yz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).map(q => [0, q[0], q[1], q[3]]).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat, cn: pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])) });
    },
    torus(cx, cy, cz, R, r, mat, plane, n) { // 球を円周に並べた輪（plane: 0=水平 1=xz面 2=yz面）
      const m = n || Math.ceil(R * 6.3 / Math.max(0.8, r * 1.1));
      for (let i = 0; i < m; i++) {
        const a = i * Math.PI * 2 / m, u = R * Math.cos(a), v = R * Math.sin(a);
        const q = plane === 1 ? [cx + u, cy, cz + v] : plane === 2 ? [cx, cy + u, cz + v] : [cx + u, cy + v, cz];
        S.ell(q[0], q[1], q[2], r, r, r, mat);
      }
    },
    px(x, y, c, w, h, back) { over.push([Math.round(x), Math.round(y), c, w || 1, h || w || 1, back]); }, // back=立体の後ろに描く
    dot(x, y, z, c, w, h) { const q = S.proj(x, y, z); S.px(q[0], q[1], c, w, h); },
    line(a, b, c, w) { // 画面上の2点を結ぶ線
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) S.px(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c, w);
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
    if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    prims = []; sparks = []; over = []; under = false; curM = null; curT = null; tNow = t;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const [xa, xb, ya, yb] = screenBox(p);
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = p.under ? -1e6 + (X0 + Y0 + 3 * hs) * 0.001 : X0 + Y0 + 3 * hs;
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
    for (const q of over) {
      for (let y = q[1]; y < q[1] + q[4]; y++) {
        for (let x = q[0]; x < q[0] + q[3]; x++) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !(q[5] && px[y * size + x])) px[y * size + x] = q[2];
        }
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
    ctx.putImageData(img, 0, 0);
  }

const OX = 40, OY = 60, TAU = Math.PI * 2;
K = 1;
K = 0.85;
const cloth = ramp("#2f86d8", 0.55), clothLo = ramp("#2060b0", 0.55), clothHi = ramp("#58a8ee", 0.45);
const red = ramp("#e8383c", 0.45), pink = ramp("#ee6a9a", 0.4), yel = ramp("#ffcb3d", 0.4), green = ramp("#56b84a", 0.5), white = ramp("#fff4e4", 0.3);
const wood = ramp("#a8622f", 0.5), skinW = ramp("#8b91a8", 0.45), wind = hex("#c4ecff"), wind2 = hex("#6fc0f5");

function build(t, S) {
  const ph = t * TAU / N, puff = Math.sin(ph * 2), sway = Math.sin(ph) * 3.2;
  const flowers = [[1.3, 10, red, 5.2], [2.35, 22, pink, 4.6], [0.35, 24, pink, 5], [1.85, 34, red, 4.2], [0.75, 38, yel, 3.6], [3, 10, yel, 4], [-0.2, 9, red, 4.6], [1.0, 27, yel, 2.8]];
  const print = cx => (lx, ly, lz) => {
    const a = Math.atan2(ly, lx - cx);
    for (const [fa, fz, col, fr] of flowers) {
      const w = lz - fz;
      if (w > fr + 3 || w < -fr - 3) continue;
      let da = a - fa;
      if (da > Math.PI) da -= TAU; else if (da < -Math.PI) da += TAU;
      const u = da * 14, q = u * u + w * w;
      if (q < fr * fr) {
        if (q < 2.3) return yel;
        if (q < 5.8) return white;
        if (q < fr * fr * 0.6 || Math.cos(Math.atan2(w, u) * 5 + 1.57) > -0.2) return col;
      }
      if ((u - fr) * (u - fr) + (w + fr * 0.8) * (w + fr * 0.8) < 4.8) return green;
    }
    const f = Math.sin(a * 9 + ph + lz * 0.05);
    return f > 0.8 ? clothHi : f < -0.7 ? clothLo : cloth;
  };
  // すそから胴へ（下ほど風でふくらむ）
  const n = 5;
  const rad = u => 9.5 + (1 - u) * (1 - u) * (10 + puff * 2.2) + (1 - u) * 1.5;
  for (let i = 0; i < n; i++) {
    const a = i / n, b = (i + 1) / n;
    const cx = sway * (1 - a) * (1 - a);
    S.cyl(cx, -cx * 0.5, 3 + a * 42, 3 + b * 42 + 0.2, rad(a), rad(b), cloth, print(cx));
  }
  for (let k = 0; k < 14; k++) {
    const a = k * TAU / 14, cx = sway;
    const r = 19.5 + puff * 2.2;
    S.ell(cx + r * Math.cos(a), -cx * 0.5 + r * Math.sin(a), 3.4 + Math.sin(ph * 3 + k * 1.7) * 1.4, 3.4, 3.4, 2.2, k % 2 ? cloth : clothHi);
  }
  S.ell(0, 0, 45, 11, 9, 5, cloth);
  // 袖
  for (const s of [-1, 1]) {
    S.chain([[s * 8, -s * 1, 45], [s * 17, -s * 2, 37 + puff * 0.8]], 4.6, 5.4, s < 0 ? clothHi : cloth, (lx, ly, lz) => (Math.hypot(lx - s * 14, lz - 40) < 3 ? (Math.hypot(lx - s * 14, lz - 40) < 1.2 ? yel : red) : cloth), 1.5);
    S.torus(s * 17.4, -s * 2, 36 + puff * 0.8, 3.8, 1.2, white);
  }
  // 衣紋掛け
  S.chain([[-8, 0, 49], [0, 0, 52], [8, 0, 49]], 1.4, 1.4, wood);
  S.chain([[0, 0, 52], [0, 0, 57], [2.4, 0, 59], [4, 0, 57]], 0.9, 0.9, skinW);
  // 花の首飾り
  const sw = Math.sin(ph * 2) * 2;
  const lei = [pink, yel, white];
  for (let i = 0; i <= 12; i++) {
    const u = i / 12, s = Math.sin(u * Math.PI);
    const x = -8 + u * 16 + s * sw, z = 48 - s * 17;
    const y = 8 + s * 6;
    S.ell(x, y, z, 2.6, 2.4, 2.6, lei[i % 3]);
    S.dot(x, y + 2.6, z, i % 3 === 1 ? pink[2] : yel[2]);
  }
  for (let i = 0; i < 3; i++) {
    const u = ((t + i * 16) % 48) / 48;
    const x = 4 + u * 9, y = 42 + i * 9 + Math.sin(u * 6) * 2;
    for (let k = 0; k < 5; k++) S.px(x + k, y - (k > 2 ? 1 : 0), k < 2 ? wind : wind2);
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return muumuu_dress_iso;
},
function(){
const music_player_iso = (() => {
  // 携帯音楽プレーヤー　12fps・48コマ（アイソメトリック立体）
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
  function hex(h) { return pack(rgb(h)); }
  function tones(a) { return a.map(hex); } // 暗い順に5色を直接指定
  let over = [];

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
    o.under = under; o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function corners(a, b, c, d, e, f) { return [[a, c, e], [b, c, e], [a, d, e], [b, d, e], [a, c, f], [b, c, f], [a, d, f], [b, d, f]]; }
  function screenBox(p) { // 立体が画面上で占める範囲
    const M = p.M, t = p.t;
    if (!p.cn) { // 球・楕円体は中心と半径から求める
      const u = OX + K * (p.bc[0] - p.bc[1]), v = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]), rx = K * p.r * 1.4143, ry = K * p.r * 1.2248;
      return [Math.max(1, Math.floor(u - rx) - 1), Math.min(size - 2, Math.ceil(u + rx)), Math.max(1, Math.floor(v - ry) - 1), Math.min(size - 2, Math.ceil(v + ry))];
    }
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const q of p.cn) {
      let x = q[0], y = q[1], z = q[2];
      if (M) { x = M[0] * q[0] + M[1] * q[1] + M[2] * q[2] + t[0]; y = M[3] * q[0] + M[4] * q[1] + M[5] * q[2] + t[1]; z = M[6] * q[0] + M[7] * q[1] + M[8] * q[2] + t[2]; }
      const u = OX + K * (x - y), v = OY + K * ((x + y) * 0.5 - z);
      if (u < a) a = u; if (u > b) b = u; if (v < c) c = v; if (v > d) d = v;
    }
    return [Math.max(1, Math.floor(a) - 1), Math.min(size - 2, Math.ceil(b)), Math.max(1, Math.floor(c) - 1), Math.min(size - 2, Math.ceil(d))];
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
  let under = false;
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
      add(0, { pl: planes.flat(), c, r, mat, pat, cn: pts });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat, cn: corners(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz) });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat, cn: pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])) });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat, cn: pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])) });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat, cn: corners(cx - rm, cx + rm, cy - rm, cy + rm, z0, z1), round: rm });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    under(v) { under = v; }, // 以降の立体を背景扱いにする（ガラスなど）
    xpr(x0, x1, pts, mat, pat) { // 横方向(x)に伸びる多角柱（pts は yz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).map(q => [0, q[0], q[1], q[3]]).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat, cn: pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])) });
    },
    torus(cx, cy, cz, R, r, mat, plane, n) { // 球を円周に並べた輪（plane: 0=水平 1=xz面 2=yz面）
      const m = n || Math.ceil(R * 6.3 / Math.max(0.8, r * 1.1));
      for (let i = 0; i < m; i++) {
        const a = i * Math.PI * 2 / m, u = R * Math.cos(a), v = R * Math.sin(a);
        const q = plane === 1 ? [cx + u, cy, cz + v] : plane === 2 ? [cx, cy + u, cz + v] : [cx + u, cy + v, cz];
        S.ell(q[0], q[1], q[2], r, r, r, mat);
      }
    },
    px(x, y, c, w, h, back) { over.push([Math.round(x), Math.round(y), c, w || 1, h || w || 1, back]); }, // back=立体の後ろに描く
    dot(x, y, z, c, w, h) { const q = S.proj(x, y, z); S.px(q[0], q[1], c, w, h); },
    line(a, b, c, w) { // 画面上の2点を結ぶ線
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) S.px(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c, w);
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
    if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    prims = []; sparks = []; over = []; under = false; curM = null; curT = null; tNow = t;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const [xa, xb, ya, yb] = screenBox(p);
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = p.under ? -1e6 + (X0 + Y0 + 3 * hs) * 0.001 : X0 + Y0 + 3 * hs;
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
    for (const q of over) {
      for (let y = q[1]; y < q[1] + q[4]; y++) {
        for (let x = q[0]; x < q[0] + q[3]; x++) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !(q[5] && px[y * size + x])) px[y * size + x] = q[2];
        }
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
    ctx.putImageData(img, 0, 0);
  }

const OX = 36, OY = 57, TAU = Math.PI * 2;
K = 1;
K = 0.84;
const body = ramp("#93ccb8", 0.5), bodyHi = ramp("#c8ecda", 0.35), bezel = ramp("#2a2a44", 0.3), screen = ramp("#2558b8", 0.3);
const wheel = ramp("#fff4e4", 0.35), btn = ramp("#bcc3d4", 0.4), bud = ramp("#f4f6ff", 0.4), cord = ramp("#e4e9f2", 0.45), mesh = ramp("#8b91a8", 0.5);
const art = ramp("#ee6a9a", 0.2), sun = ramp("#fff09a", 0.2), bar = ramp("#a6e068", 0.2), line1 = ramp("#c4ecff", 0.2), lineG = ramp("#5d6079", 0.3), prog = ramp("#ffcb3d", 0.2);
const glow = [ramp("#3a86e0", 0.25), ramp("#6fc0f5", 0.2), ramp("#c4ecff", 0.2)];
const notes = ["#ee6a9a", "#ffcb3d", "#6fc0f5"].map(hex);

function build(t, S) {
  const ph = t * TAU / N, a = ph * 2;
  const face = (lx, ly, lz, nx, ny) => {
    if (ny < 0.9) return body;
    const x = lx, z = lz;
    // 画面
    if (Math.abs(x) < 11 && z > 28 && z < 49) {
      if (Math.abs(x) > 9.6 || z < 29.4 || z > 47.6) return bezel;
      if (x < -1 && z > 37.5 && z < 46) return Math.hypot(x + 5, z - 42) < 2.4 ? sun : art;
      if (x > 0.5 && z > 43.5 && z < 45.2 && x < 8) return line1;
      if (x > 0.5 && z > 40.5 && z < 42 && x < 6) return line1;
      for (let i = 0; i < 4; i++) {
        const h = 1.2 + 4 * Math.abs(Math.sin(ph * 2 + i * 1.3));
        if (x > 0.5 + i * 2.2 && x < 2 + i * 2.2 && z > 34.5 && z < 34.5 + h) return bar;
      }
      if (z > 31 && z < 32.8 && Math.abs(x) < 8) return (x + 8) / 16 < t / N ? prog : lineG;
      return screen;
    }
    // 丸い操作盤
    const r = Math.hypot(x, z - 15);
    if (r < 11.5) {
      if (r < 4.2) return r < 3 ? btn : mesh;
      if (r > 10.4) return mesh;
      let d = (a - Math.atan2(z - 15, x)) % TAU;
      if (d < 0) d += TAU;
      if (r > 5.5 && d < 1.9) return glow[d < 0.6 ? 0 : d < 1.2 ? 1 : 2];
      if ((Math.abs(x) < 1.2 && Math.abs(z - 15) > 6.4 && Math.abs(z - 15) < 8.6) || (Math.abs(z - 15) < 1.2 && Math.abs(x) > 6.4 && Math.abs(x) < 8.6)) return lineG;
      return wheel;
    }
    return x < -12 ? bodyHi : body;
  };
  S.box(0, 0, 27, 14, 4, 23, body, face);
  S.box(0, 0, 27, 10, 4, 27, body, face);
  for (const sx of [-10, 10]) for (const sz of [8, 50]) {
    S.xf(Rx(-Math.PI / 2), [0, 0, 0], [sx, 0, sz]);
    S.cyl(0, 0, -4, 4, 4, 4, body);
    S.xf(null);
  }
  S.chain([[4, 0, 54], [4, 0, 56]], 1.6, 1.6, mesh);
  // 白いイヤホン
  S.chain([[4, 0, 57], [11, 1, 60], [19, 3, 50], [20, 5, 34], [15, 14, 6], [20, 15, 3]], 1.1, 1.1, cord);
  S.chain([[20, 5, 34], [25, 4, 24], [27, 8, 14]], 1.1, 1.1, cord);
  for (const [x, y, z] of [[21, 16, 5], [28, 9, 16]]) {
    S.chain([[x, y, z - 2], [x, y, z - 8 < 1 ? 1 : z - 8]], 1.7, 1.5, cord);
    S.ell(x, y, z, 4.2, 4.2, 4, bud);
    S.ell(x + 1.6, y + 2.6, z, 2, 2, 2.2, mesh);
  }
  for (let i = 0; i < 3; i++) {
    const u = ((t + i * 16) % 48) / 48;
    const x = Math.round(61 + Math.sin(u * 7 + i) * 4 + i), y = Math.round(27 - u * 20), c = notes[i];
    S.px(x - 2, y + 4, c, 4, 3);
    S.px(x + 1, y - 3, c, 1, 8);
    S.px(x + 2, y - 2, c, 2, 2);
    S.px(x + 4, y, c, 1, 2);
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return music_player_iso;
}
]);
