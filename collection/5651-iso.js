window.pixelBatch("5651-iso",[
function(){
const muscle_fiber_iso = (() => {
  // 束になった筋繊維　12fps・48コマ（アイソメトリック立体）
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

const OX = 40, OY = 40, TAU = Math.PI * 2;
K = 1;
const red = ramp("#d8333a", 0.55), redHi = ramp("#f4635a", 0.5), redLo = ramp("#a51c30", 0.55);
const cap = ramp("#8c1426", 0.45), core = ramp("#f0767a", 0.4), coreHi = ramp("#ffb0b8", 0.35);
const tendon = ramp("#ffc2c8", 0.45), white = hex("#fff4e4"), gold = hex("#ffcb3d"), goldHi = hex("#fff09a");

function build(t, S) {
  const s = 0.5 - 0.5 * Math.cos(t * TAU / N), k = s * s * (3 - 2 * s);
  const half = 21 - 6 * k, R = 9.5 + 4.5 * k;
  const rad = x => R * (0.55 + 0.45 * Math.sqrt(Math.max(0, 1 - (x / (half + 1)) ** 2)));
  S.xf(Ry(Math.PI / 2), [0, 0, 0], [0, 0, 18]);
  const n = 12;
  for (let i = 0; i < n; i++) {
    const a = -half + 2 * half * i / n, b = -half + 2 * half * (i + 1) / n;
    const last = i === n - 1;
    S.cyl(0, 0, a, b + 0.3, rad(a), rad(b), red, (lx, ly, lz, nx, ny, nz) => {
      if (last && Math.abs(nz) > 0.9) {
        const rr = Math.hypot(lx, ly), r1 = rad(half);
        if (rr > r1 - 1.3) return cap;
        for (let j = 0; j < 7; j++) {
          const cr = j ? r1 * 0.58 : 0, ca = j * TAU / 6 + 0.3;
          const d = Math.hypot(lx - cr * Math.cos(ca), ly - cr * Math.sin(ca));
          if (d < r1 * 0.25) return d < r1 * 0.11 ? coreHi : core;
        }
        return cap;
      }
      const ang = Math.atan2(ly, lx) / TAU * 11 + 20;
      if (ang - Math.floor(ang) < 0.2) return redLo;
      const gap = 5.4 - 1.8 * k;
      if (((lz + half + 30) % gap) < 1.2) return redLo;
      return Math.floor(ang) % 3 === 0 ? redHi : red;
    });
  }
  S.cyl(0, 0, -half - 9, -half + 0.3, 1.6, rad(-half) * 0.9, tendon, (lx, ly) => (Math.floor(Math.atan2(ly, lx) * 2.6 + 20) % 2 ? tendon : core));
  S.cyl(0, 0, half, half + 9, 3.6, 1.6, tendon, (lx, ly) => (Math.floor(Math.atan2(ly, lx) * 2.6 + 20) % 2 ? tendon : core));
  S.ell(0, 0, -half - 9, 2.4, 2.4, 2.4, tendon);
  S.ell(0, 0, half + 9, 2.4, 2.4, 2.4, tendon);
  S.xf(null);
  if (k > 0.7) {
    for (const [x, y, dx, dy] of [[24, 14, -1, -1], [34, 9, 0, -1], [50, 66, 0, 1], [62, 62, 1, 1]]) {
      for (let i = 0; i < (k > 0.9 ? 5 : 3); i++) S.px(x + dx * i, y + dy * i, i < 2 ? gold : goldHi);
    }
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return muscle_fiber_iso;
},
function(){
const pickup_sticks_iso = (() => {
  // そっと抜く棒崩し　12fps・48コマ（アイソメトリック立体）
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

const OX = 32, OY = 54, TAU = Math.PI * 2;
K = 1;
K = 0.9;
const cols = ["#3a86e0", "#56b84a", "#ffcb3d", "#e0333a", "#8a4cc4", "#f07a22"].map(h => ramp(h, 0.55));
const tip = ramp("#3b3a52", 0.4), pink = ramp("#f0689a", 0.5);
const skin = ramp("#ffcfa4", 0.45), nail = ramp("#fff0e4", 0.3), sleeve = ramp("#3a78d0", 0.55);
const gold = hex("#ffcb3d"), goldHi = hex("#fff09a");

function build(t, S) {
  const ease = v => v < 0 ? 0 : v > 1 ? 1 : v * v * (3 - 2 * v);
  const pull = t < 36 ? ease((t - 8) / 22) : 1 - ease((t - 36) / 11);
  const wob = t >= 14 && t < 36 ? Math.sin(t * 1.9) * (1 - (t - 14) / 22) : 0;
  const stick = (cx, cy, z, a, mat, w) => {
    S.xf(Rz(a + (w || 0) * 0.09), [0, 0, 0], [cx, cy, z]);
    S.box(0, 0, 0, 17, 1.25, 1.25, mat, lx => (Math.abs(lx) > 14 ? tip : mat));
    S.xf(null);
  };
  stick(0, -5, 1, 0.15, cols[0]);
  stick(-3, 4, 1, 1.35, cols[1]);
  stick(3, 2, 3.5, -0.55, cols[2], wob);
  stick(-4, -2, 6, 0.75, cols[3]);
  stick(2, 6, 8.5, 0.05, cols[4]);
  stick(1, -3, 10.5, 1.95, cols[5], -wob);
  stick(-2, 2, 13, -0.95, cols[2]);
  stick(4, 0, 15, 1.1, cols[0], wob);
  stick(-1, -2, 17, 0.4, cols[3]);
  // 抜き取る桃色の棒と指
  const d = pull * 7, ax = -1.35;
  const dir = [Math.cos(ax), Math.sin(ax)];
  const c = [1 + dir[0] * d, 0 + dir[1] * d], z = 19.5 + pull * 2;
  stick(c[0], c[1], z, ax, pink);
  const e = [c[0] + dir[0] * 13, c[1] + dir[1] * 13];
  S.chain([[e[0] - 1, e[1], z + 3], [e[0] + 3, e[1] - 1, z + 7], [e[0] + 8, e[1] - 2, z + 8]], 1.9, 2.8, skin);
  S.chain([[e[0] + 1, e[1] + 2, z - 2], [e[0] + 6, e[1] + 1, z - 1], [e[0] + 9, e[1] - 1, z + 3]], 1.8, 2.8, skin);
  S.ell(e[0] + 9, e[1] - 3, z + 6, 4.6, 4.6, 4, skin);
  S.ell(e[0] - 0.6, e[1], z + 3.6, 1.2, 1.2, 0.9, nail);
  S.chain([[e[0] + 11, e[1] - 5, z + 7], [e[0] + 10.5, e[1] - 7, z + 8]], 4, 4, sleeve);
  if (t >= 24 && t < 34) {
    S.spark(11, 30, t < 29 ? 2 : 1, goldHi, gold);
    S.spark(66, 52, t < 29 ? 1 : 2, goldHi, gold);
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return pickup_sticks_iso;
},
function(){
const papasan_chair_iso = (() => {
  // 丸い籐のお椀椅子　12fps・48コマ（アイソメトリック立体）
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

const OX = 40, OY = 53, TAU = Math.PI * 2;
K = 1;
const wood = ramp("#d08f4a", 0.55), woodHi = ramp("#eeba72", 0.45), woodLo = ramp("#8a4a26", 0.5), inner = ramp("#6a3520", 0.5);
const cush = ramp("#86c4a8", 0.5), cushLo = ramp("#4f9283", 0.5), cushHi = ramp("#cdeede", 0.3);
const cream = hex("#fff4e4");

function build(t, S) {
  const ph = t * TAU / N, sink = 1.6 - 1.6 * Math.cos(ph * 2);
  const weave = (lx, ly, lz) => {
    const a = Math.atan2(ly, lx) * 16 / Math.PI + 40, b = lz / 1.8 + 20;
    const c = (Math.floor(a) + Math.floor(b)) % 2;
    return c ? (a - Math.floor(a) < 0.3 ? woodLo : wood) : woodHi;
  };
  // 籐の輪の台
  S.torus(0, 0, 2, 14, 2.2, wood);
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8 + 0.3;
    S.chain([[13.5 * Math.cos(a), 13.5 * Math.sin(a), 2.5], [8 * Math.cos(a + 0.6), 8 * Math.sin(a + 0.6), 7], [11 * Math.cos(a + 1.1), 11 * Math.sin(a + 1.1), 12.5]], 1.3, 1.3, i % 2 ? wood : woodHi);
  }
  S.torus(0, 0, 8, 8.5, 1.3, woodLo);
  S.torus(0, 0, 13, 11.5, 2, woodHi);
  // お椀（手前に少し傾ける）
  S.xf(Rax(1, -1, 0, -0.2), [0, 0, 0], [0, 0, 21]);
  S.cyl(0, 0, -7, 2, 13, 23, wood, (lx, ly, lz, nx, ny, nz) => (nz > 0.9 ? inner : weave(lx, ly, lz)));
  S.torus(0, 0, 2.5, 22.5, 2, woodHi);
  const rz = 7 - sink * 0.7, cz = 3 - sink * 0.6;
  S.ell(0, 0, cz, 20, 20, rz, cush, (lx, ly) => {
    const rr = Math.hypot(lx, ly), a = Math.atan2(ly, lx) - ph / 3;
    if (rr < 2.6) return cushLo;
    const seg = a / (TAU / 6), f = Math.abs(seg - Math.round(seg));
    if (Math.abs(rr - 12) < 1.5 && f * (TAU / 6) * rr < 1.6) return cushLo;
    if (rr < 11 && f * (TAU / 6) * rr < 0.55) return cushLo;
    if (rr > 17 && rr < 18.3) return cushHi;
    return cush;
  });
  S.xf(null);
  if (sink >= 2.6) for (let i = 0; i < 4; i++) { S.px(6 + i, 22 + i, cream); S.px(73 - i, 22 + i, cream); }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return papasan_chair_iso;
},
function(){
const sujeonggwa_iso = (() => {
  // 肉桂と干し柿の水正果　12fps・48コマ（アイソメトリック立体）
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

const OX = 40, OY = 51, TAU = Math.PI * 2;
K = 1;
const cel = ramp("#8fc4a8", 0.55), celHi = ramp("#cdeee0", 0.35), celLo = ramp("#5a9684", 0.5);
const tea = tones(["#5c1618", "#7c231c", "#9c3420", "#b84a24", "#da7436"]);
const persim = ramp("#f07a22", 0.5), persimLo = ramp("#b5481a", 0.45), calyx = ramp("#6a3a22", 0.45);
const nut = ramp("#ffe8b0", 0.4), cinn = ramp("#9a5a2c", 0.55), cinnIn = ramp("#d08f4a", 0.4);
const white = hex("#ffffff"), glow = hex("#c8ecda"), rip = hex("#e0803c");

function build(t, S) {
  const ph = t * TAU / N, bob = Math.sin(ph * 2);
  S.cyl(0, 0, 0, 3, 11, 10, celLo);
  S.cyl(0, 0, 3, 17, 13, 23, cel, (lx, ly, lz, nx, ny, nz) => {
    if (nz > 0.9) {
      const rr = Math.hypot(lx, ly);
      if (rr > 20.5) return celHi;
      if (Math.hypot(lx - 3.5, ly - 3.5) > 20.5) return celLo;
      for (let i = 0; i < 2; i++) {
        const u = ((t + i * 24) % N) / N, d = Math.hypot(lx - 3, ly - 3);
        if (Math.abs(d - (6 + u * 13)) < 0.6 && u < 0.85) return tones(["#b84a24", "#b84a24", "#c45a28", "#d8702e", "#e88a3c"]);
      }
      return tea;
    }
    const a = Math.atan2(ly, lx) * 5 / Math.PI + 20;
    const u = a - Math.floor(a) - 0.5;
    if (Math.abs(lz - 10) < 2.6 && Math.abs(u) < 0.3 && Math.abs(u) * 8 + Math.abs(lz - 10) < 3) return celHi;
    if (lz > 14.6) return celHi;
    return cel;
  });
  S.torus(0, 0, 17.3, 22, 1.5, celHi);
  // 干し柿
  const z = 18.2 + bob * 0.7;
  S.ell(-3, 5, z, 8.5, 8.5, 2.8, persim);
  S.ell(-3, 5, z + 2.4, 5.6, 5.6, 1, persimLo, (lx, ly) => (Math.abs(Math.sin(Math.atan2(ly - 5, lx + 3) * 2.5)) > 0.55 ? persimLo : persim));
  S.ell(-3, 5, z + 3.6, 2, 2, 1, calyx);
  // 松の実
  const nuts = [[8, -5, 0], [12, 4, 16], [-9, -9, 32], [3, -12, 8], [6, 11, 24]];
  for (const [x, y, o] of nuts) {
    const a = ph + o * TAU / N;
    S.ell(x + 1.3 * Math.cos(a), y + 1.3 * Math.sin(a), 18 + 0.5 * Math.sin(a * 2), 2.4, 1.6, 1.3, nut);
  }
  // 肉桂の枝
  S.chain([[4, -8, 18], [1, -20, 29 - bob * 0.5]], 2.2, 2.2, cinn);
  S.ell(1, -20, 30.6 - bob * 0.5, 1.6, 1.6, 0.8, cinnIn);
  if (t % 24 < 8) S.spark(17, 34, t % 24 < 4 ? 2 : 1, white, glow);
  if ((t + 12) % 24 < 8) S.spark(62, 58, 1, white, glow);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sujeonggwa_iso;
},
function(){
const toy_camera_iso = (() => {
  // 子ども用トイカメラ　12fps・48コマ（アイソメトリック立体）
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

const OX = 48, OY = 54, TAU = Math.PI * 2;
K = 1;
const yel = ramp("#ffcb3d", 0.45), blue = ramp("#3a86e0", 0.5), blueLo = ramp("#2558b8", 0.5);
const red = ramp("#e8383c", 0.5), steel = ramp("#8b91a8", 0.55), dark = ramp("#2a2a44", 0.3);
const glass = ramp("#2558b8", 0.5), shine = ramp("#e4f4ff", 0.2), cream = ramp("#fff4e4", 0.3), sky = ramp("#3a86e0", 0.35);
const white = hex("#ffffff"), flashC = hex("#fff09a"), starC = hex("#ffcb3d"), starHi = hex("#fff09a");

function build(t, S) {
  const press = t >= 6 && t < 13;
  const out = t < 13 ? 0 : t < 27 ? (t - 13) / 14 : t < 40 ? 1 : 1 - (t - 39) / 9;
  const lit = t >= 9 && t < 16;
  const h = out * 19;
  const body = (lx, ly, lz) => (lz < 16 ? blue : yel);
  S.box(0, 0, 21, 14, 8, 14, yel, body);
  for (const sx of [-14, 14]) S.cyl(sx, 0, 7, 35, 8, 8, yel, body);
  // 上のファインダーと赤いボタン
  S.box(-9, 0, 37.5, 6, 5, 2.8, blue);
  S.box(-9, 5, 37.5, 3.4, 0.6, 1.6, dark);
  S.cyl(11, 0, 35, 37, 7, 7, steel);
  S.cyl(11, 0, 37, press ? 38.4 : 42, 5.5, 5.5, red);
  S.ell(11, 0, press ? 38.4 : 42, 5.5, 5.5, 1.6, red);
  // レンズ
  S.xf(Rx(-Math.PI / 2), [0, 0, 0], [-3, 8, 21]);
  S.cyl(0, 0, 0, 3, 11, 11, blueLo);
  S.cyl(0, 0, 3, 5.5, 8.4, 8, steel, (lx, ly, lz, nx, ny, nz) => {
    if (nz < 0.9) return steel;
    const rr = Math.hypot(lx, ly);
    if (rr > 6) return steel;
    if (Math.hypot(lx + 2, ly + 2) < 1.7) return shine;
    return rr > 4 ? dark : glass;
  });
  S.xf(null);
  // 発光部と取り出し口
  S.box(14, 8, 29, 5, 0.8, 3.6, shine, (lx, ly, lz) => (lit ? shine : (Math.floor(lx + lz) % 3 === 0 ? shine : steel)));
  S.box(-2, 8, 9.6, 13, 0.8, 1.2, dark);
  if (h > 0.5) {
    const y0 = 8, y1 = 8 + h;
    S.box(-2, (y0 + y1) / 2, 8.4, 11, h / 2, 0.8, cream, (lx, ly) => {
      const v = y1 - ly;
      if (v < 3 || Math.abs(lx + 2) > 9) return cream;
      const dx = lx + 2, dy = v - 10, a = Math.atan2(dy, dx) + Math.PI / 2;
      const q = Math.abs(((a / (TAU / 5)) % 1 + 1) % 1 - 0.5) * 2;
      if (Math.hypot(dx, dy) < 3 + 4.2 * q * q) return yel;
      return sky;
    });
  }
  if (lit) {
    const q = S.proj(14, 9, 29), r = t < 11 ? 5 : t < 14 ? 8 : 4;
    S.spark(q[0], q[1], r, white, flashC);
    for (let i = 2; i < r - 1; i++) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) S.px(q[0] + a * i, q[1] + b * i, white);
  }
  if (t >= 27 && t < 40) S.spark(9, 52, t % 6 < 3 ? 2 : 1, starHi, starC);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return toy_camera_iso;
},
function(){
const motocross_jump_iso = (() => {
  // モトクロスの大跳躍　12fps・48コマ（アイソメトリック立体）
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

const OX = 41, OY = 64, TAU = Math.PI * 2;
K = 1;
K = 0.845;
const dirt = ramp("#a8622f", 0.55), dirtHi = ramp("#d08f4a", 0.45), dirtLo = ramp("#7b3d22", 0.5);
const red = ramp("#e0333a", 0.55), tire = ramp("#35344c", 0.4), hub = ramp("#bcc3d4", 0.5), steel = ramp("#8b91a8", 0.55);
const blue = ramp("#2f6fd0", 0.55), white = ramp("#f4f0ff", 0.3), black = ramp("#22203a", 0.3), yel = ramp("#ffcb3d", 0.45);
const d1 = hex("#d08f4a"), d2 = hex("#a8622f"), d3 = hex("#7b3d22");

function build(t, S) {
  const ph = t * TAU / N, lift = Math.sin(ph) * 3;
  // 丘
  const hill = (lx, ly, lz, nx, ny, nz) => ((Math.floor(lx * 1.3) * 7 + Math.floor(ly * 1.7) * 5 + 700) % 17 < 2 ? dirtLo : nz > 0.7 ? dirtHi : dirt);
  S.fpr(-11, 11, [[-18, 0], [18, 0], [15, 5], [8, 9], [0, 10], [-9, 6]], dirt, hill);
  // 宙を舞う車体
  const bm = Ry(-0.2 + 0.12 * Math.sin(ph));
  S.xf(bm, [0, 0, 0], [2, 0, 28 + lift]);
  const spin = t * TAU / 24;
  for (const wx of [-14, 14]) {
    S.torus(wx, 0, 0, 7.6, 2.2, tire, 1);
    for (let i = 0; i < 3; i++) {
      const a = spin + i * TAU / 6;
      S.chain([[wx - 6 * Math.cos(a), 0, -6 * Math.sin(a)], [wx + 6 * Math.cos(a), 0, 6 * Math.sin(a)]], 0.8, 0.8, steel);
    }
    S.ell(wx, 0, 0, 2.2, 2.6, 2.2, hub);
  }
  S.chain([[-14, 0, 0], [-2, 0, 3]], 1.8, 1.8, steel);
  S.chain([[14, 0, 0], [8, 0, 14]], 1.6, 1.6, hub);
  S.chain([[8, -5, 15], [8, 5, 15]], 1.1, 1.1, black);
  S.box(-1, 0, 3, 6, 3, 4, steel);
  S.fpr(-3.5, 3.5, [[-9, 5], [8, 7], [10, 13], [2, 11], [-8, 12]], red);
  S.fpr(-3, 3, [[-20, 11], [-8, 8], [-8, 12], [-19, 13]], red);
  S.fpr(-3, 3, [[9, 11], [19, 9], [20, 11], [10, 15]], red);
  S.fpr(-3.9, 3.9, [[-6, 7], [2, 7], [0, 11], [-5, 11]], white);
  // 選手
  for (const s of [-1, 1]) {
    S.chain([[-6, s * 3.6, 14], [3, s * 4.4, 14.5], [1, s * 4.4, 6]], 2.3, 2.1, blue);
    S.ell(2.4, s * 4.4, 5, 3.4, 2, 2.2, black);
    S.chain([[0, s * 4.2, 24], [4, s * 5.2, 19], [8, s * 4.6, 17]], 1.9, 1.6, white);
    S.ell(8.4, s * 4.6, 16.6, 1.9, 1.9, 1.9, black);
  }
  S.chain([[-5.5, 0, 15], [-0.5, 0, 23]], 4, 4.6, blue);
  S.ell(1, 0, 22, 3.8, 4.8, 4.6, white, (lx, ly, lz) => (Math.abs(ly) < 1 && lx > 2 ? red : white));
  S.ell(2, 0, 31, 6, 5.6, 5.6, red, (lx, ly, lz) => {
    if (lx > 4.6 && lz < 33 && lz > 29) return black;
    return Math.abs(ly) < 1.2 ? yel : red;
  });
  S.box(8, 0, 28.4, 2, 3.2, 1.4, yel);
  S.box(6.4, 0, 35, 4, 2.6, 0.7, white);
  S.xf(null);
  // はね上がる泥
  for (let i = 0; i < 14; i++) {
    const u = ((t * 2 + i * 7) % N) / N;
    const x = -12 - u * 14 + (i % 3), y = (i % 5 - 2) * 3, z = 20 + lift * (1 - u) + Math.sin(u * 3.14) * (9 + i % 4 * 3) - u * 13;
    const w = u < 0.4 ? 3 : u < 0.75 ? 2 : 1;
    S.dot(x, y, z, i % 3 ? d1 : d2, w, w);
    if (w > 1) S.dot(x - 1, y, z - 1, d3, w - 1, 1);
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return motocross_jump_iso;
},
function(){
const lomo_saltado_iso = (() => {
  // ペルーの牛肉炒め　12fps・48コマ（アイソメトリック立体）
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

const OX = 34, OY = 59, TAU = Math.PI * 2;
K = 1;
K = 0.9;
const iron = ramp("#5d6079", 0.6), ironHi = ramp("#8b91a8", 0.45), ironIn = ramp("#3b3a52", 0.45);
const wood = ramp("#7b3d22", 0.5);
const fOut = tones(["#d02432", "#e8481e", "#f07a22", "#ff9c32", "#ffb744"]), fIn = tones(["#ff9c32", "#ffb744", "#ffcb3d", "#ffe070", "#fff09a"]);
const beefR = ramp("#8a4a2a", 0.55), beefLo = ramp("#5c2c1c", 0.45), onion = ramp("#a04aa8", 0.5), onionHi = ramp("#e4b0ea", 0.35);
const tom = ramp("#e8383c", 0.5), seed = ramp("#fff09a", 0.2), fry = ramp("#ffcb3d", 0.4);
const s1 = hex("#fff09a"), s2 = hex("#ff9c32");

function build(t, S) {
  const ph = t * TAU / N;
  // 炎
  for (let i = 0; i < 9; i++) {
    const a = i * TAU / 9 + 0.2, w = t * TAU / 16 + i * 2.3;
    const x = 13 * Math.cos(a), y = 13 * Math.sin(a), h = 8 + 2.5 * Math.sin(w) + (i % 2) * 2;
    S.cyl(x * 1.1, y * 1.1, 0, 4, 2.4, 3.6, fOut);
    S.chain([[x * 1.12, y * 1.12, 3], [x * 1.3 + Math.sin(w), y * 1.3, h + 2]], 3.4, 0.7, i % 2 ? fOut : fIn);
  }
  S.cyl(0, 0, 0, 5, 8, 6, fIn);
  // 中華鍋
  S.cyl(0, 0, 7, 17, 11, 21, iron, (lx, ly, lz, nx, ny, nz) => {
    if (nz < 0.9) return iron;
    if (Math.hypot(lx, ly) > 19) return ironHi;
    return Math.hypot(lx - 3, ly - 3) > 18 ? iron : ironIn;
  });
  S.torus(0, 0, 17, 20.6, 1.3, ironHi);
  S.chain([[19, -6, 16], [25, -8, 18]], 2, 2, iron);
  S.chain([[25, -8, 18], [29, -10, 19]], 2.8, 2.8, wood);
  const up = k => Math.abs(Math.sin(ph + k));
  const beef = (x, y, z, a) => { S.xf(mul(Rz(a), Rx(a * 0.7)), [0, 0, 0], [x, y, z]); S.box(0, 0, 0, 4.2, 3, 2.6, beefR, (lx, ly) => (Math.floor(lx * 0.8 + 20) % 3 ? beefR : beefLo)); S.xf(null); };
  const oni = (x, y, z, a) => {
    S.xf(mul(Rz(a), Rx(a * 0.5 + 0.4)), [0, 0, 0], [x, y, z]);
    for (let i = 0; i <= 8; i++) { const q = i * Math.PI / 8; S.ell(5 * Math.cos(q), 5 * Math.sin(q) - 2, 0, 1.6, 1.6, 1.6, i % 3 === 1 ? onionHi : onion); }
    S.xf(null);
  };
  const toma = (x, y, z, a) => {
    S.xf(mul(Rz(a), Rx(a * 0.6)), [0, 0, 0], [x, y, z]);
    S.ell(0, 0, 0, 5, 3, 3.4, tom, (lx, ly, lz) => (lz > 2 && Math.abs(lx) < 3 ? (Math.floor(lx + 9) % 3 === 0 ? seed : beefLo) : tom));
    S.xf(null);
  };
  const stick = (x, y, z, a) => { S.xf(mul(Rz(a), Ry(a * 0.8)), [0, 0, 0], [x, y, z]); S.box(0, 0, 0, 6, 1.6, 1.6, fry); S.xf(null); };
  beef(-9, 3, 20 + up(0) * 22, ph * 2);
  oni(1, -3, 22 + up(0.5) * 24, ph + 0.4);
  toma(10, -6, 20 + up(1) * 20, -ph * 2 + 0.5);
  stick(-12, -4, 20 + up(1.4) * 12, ph + 1);
  stick(3, 2, 22 + up(2) * 22, -ph + 0.3);
  beef(7, 6, 19 + up(2.3) * 10, -ph + 1);
  stick(-2, 10, 19 + up(2.8) * 12, ph * 2 + 2);
  oni(-10, 7, 19 + up(2.4) * 6, -0.5);
  toma(1, 9, 19 + up(2.6) * 7, ph + 2);
  beef(12, 3, 19 + up(0.9) * 3, 0.3);
  stick(-6, -10, 18, 0.6);
  oni(8, -9, 19, 2.2);
  for (let i = 0; i < 6; i++) {
    const u = ((t + i * 8) % 24) / 24;
    S.px(10 + i * 11, 36 - u * 26 - (i % 2) * 3, u < 0.5 ? s1 : s2, 1, 2);
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return lomo_saltado_iso;
},
function(){
const roadrunner_iso = (() => {
  // 疾走するミチバシリ　12fps・48コマ（アイソメトリック立体）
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

const OX = 41, OY = 58, TAU = Math.PI * 2;
K = 1;
const brown = ramp("#8a5a34", 0.55), dk = ramp("#4a2c20", 0.45), tan = ramp("#d0a870", 0.5), cream = ramp("#fff0d0", 0.3);
const leg = ramp("#6c87b8", 0.55), legB = ramp("#4a5c88", 0.5), beak = ramp("#7a7486", 0.5), white = ramp("#ffffff", 0.3);
const eyeY = ramp("#ffcb3d", 0.3), black = flat("#171020"), skinB = ramp("#4aa0e0", 0.4), red = ramp("#f07a22", 0.4);
const dust = hex("#bcc3d4"), dust2 = hex("#e4e9f2"), sandA = hex("#c89860"), sandB = hex("#e8c890");

function build(t, S) {
  const stop = t >= 32 && t < 45;
  const sk = stop ? Math.min(1, (t - 32) / 3, (45 - t) / 3) : 0;
  const run = t * TAU / 8;
  const bob = stop ? 0 : Math.abs(Math.sin(run)) * 1.6;
  const speck = (base, alt) => (lx, ly, lz) => ((Math.floor(lx / 1.6) * 3 + Math.floor(ly / 1.6) * 5 + Math.floor(lz / 1.6) * 7 + 900) % 11 < 3 ? alt : base);
  const oneLeg = (y, a, m) => {
    const fx0 = Math.cos(a) * 11, fz0 = Math.max(1.4, -Math.sin(a) * 8);
    const fx = fx0 * (1 - sk) + 8 * sk, fz = fz0 * (1 - sk) + 1.4 * sk;
    const kx = fx / 2 - 4, kz = (15 + fz) / 2;
    S.chain([[-1, y, 17 + bob], [kx, y, kz], [fx, y, fz]], 1.9, 1.3, m);
    S.chain([[fx, y, fz], [fx + 5, y + 1.5, 1.2]], 1.2, 0.9, m);
    S.chain([[fx, y, fz], [fx + 4.5, y - 2, 1.2]], 1.2, 0.9, m);
    S.chain([[fx, y, fz], [fx - 3.5, y, 1.2]], 1.2, 0.9, m);
  };
  oneLeg(-4, run + Math.PI, legB);
  oneLeg(4, run, leg);
  const z = 20 + bob;
  // 尾
  const ta = 0.28 + sk * 0.85 + (stop ? 0 : Math.sin(run) * 0.05);
  const tx = -7 - Math.cos(ta) * 22, tz = z + 1 + Math.sin(ta) * 22;
  S.chain([[-7, 0, z], [tx, 0, tz]], 4, 2.2, dk, (lx, ly, lz) => (Math.floor(Math.hypot(lx + 7, lz - z) / 3.4) % 2 ? tan : dk), 1.6);
  S.ell(tx, 0, tz, 2.4, 2.4, 2.4, white);
  // 胴と首と翼
  S.ell(-1, 0, z, 11, 7.4, 7.4, brown, (lx, ly, lz) => (lz < z - 2.5 ? speck(cream, tan)(lx, ly, lz) : speck(brown, tan)(lx, ly, lz)));
  for (const s of [-1, 1]) S.ell(-3, s * 6.4, z + 1, 9, 2.2, 4.4, dk, speck(dk, cream));
  S.chain([[6, 0, z + 2], [11, 0, z + 12]], 5, 3.8, tan, speck(cream, brown));
  // 冠羽
  for (let i = 0; i < 4; i++) {
    const w = stop ? 0 : Math.sin(run + i) * 0.8;
    S.chain([[13 - i, 0, z + 17], [11 - i * 3.6 + w, 0, z + 26 - i * 2.2 + sk * 2]], 2.3, 0.8, i % 2 ? brown : dk);
  }
  S.ell(13, 0, z + 15, 6, 5.2, 5.2, brown, (lx, ly, lz) => (lz > z + 17.5 ? dk : speck(brown, tan)(lx, ly, lz)));
  S.chain([[17, 0, z + 14.6], [27, 0, z + 12]], 2.6, 0.8, beak);
  for (const s of [-1, 1]) {
    S.ell(16, s * 4.4, z + 16, 2.4, 1.4, 2.4, eyeY);
    S.ell(17, s * 5.2, z + 16, 1.4, 1, 1.5, black);
    S.chain([[14, s * 4.8, z + 15], [10, s * 4.4, z + 13.8]], 1.2, 0.9, s > 0 ? skinB : red);
  }
  if (!stop) {
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 2) % 8) / 8, q = S.proj(-19 - u * 9, 0, 3 + i * 4);
      S.line(q, [q[0] - 6 + i % 2 * 2, q[1] - 3 + i % 2], i % 2 ? dust : dust2);
    }
  } else {
    const u = (t - 32) / 13;
    for (let i = 0; i < 4; i++) {
      const q = S.proj(10 + i * 4 + u * 5, (i % 2 ? 8 : -8), 2 + u * (3 + i % 2 * 4));
      const r = u < 0.5 ? 2 : 1;
      S.px(q[0] - r, q[1] - r + 1, sandA, r * 2 + 1, r * 2 - 1);
      S.px(q[0] - r + 1, q[1] - r, sandB, r * 2 - 1, r * 2 + 1);
      S.px(q[0] + r + 2, q[1] - r - 1, sandA);
    }
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return roadrunner_iso;
},
function(){
const tearoff_calendar_iso = (() => {
  // 日めくりの暦　12fps・48コマ（アイソメトリック立体）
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

const OX = 48, OY = 62, TAU = Math.PI * 2;
K = 1;
K = 0.88;
const red = ramp("#d02432", 0.5), paper = ramp("#fff4e4", 0.3), edge = ramp("#bcc3d4", 0.4);
const page = tones(["#a9b1c8", "#d8d4e4", "#f4eee8", "#fffdf6", "#ffffff"]);
const ink = ramp("#2558b8", 0.3), inkR = ramp("#e8383c", 0.3), gray = ramp("#8b91a8", 0.3), steel = ramp("#bcc3d4", 0.55);
const gold = ramp("#ffcb3d", 0.45), gA = hex("#ffcb3d"), gB = hex("#fff09a");

function build(t, S) {
  // 赤い台紙と吊り輪
  S.box(0, -3, 25, 19, 2, 27, red, (lx, ly, lz, nx, ny, nz) => (ny > 0.9 && Math.abs(lz - 2) < 0.8 ? gold : red));
  S.torus(0, -3, 54, 4.5, 1.2, gold, 1);
  const face = (kind, ox, oz) => (lx, ly, lz) => {
    const x = lx - ox, z = lz - oz;
    if (kind) {
      if (Math.hypot(x, z - 24) < 8) return Math.hypot(x - 3.4, z - 26.6) < 6.4 ? page : ink;
    } else if (Math.hypot(x, z - 23) < 7.6) return Math.hypot(x + 2, z - 25.4) < 2.4 ? gold : inkR;
    for (let i = -2; i <= 2; i++) if (Math.abs(x - i * 5) < 1.6 && Math.abs(z - 11) < 1.6) return i === 2 ? inkR : gray;
    return page;
  };
  // 紙の束
  S.box(0, 0.5, 21, 16, 2, 19, paper, (lx, ly, lz, nx, ny, nz) => {
    if (ny > 0.9) return face(1, 0, 0)(lx, ly, lz);
    return Math.floor(ly * 1.6 + 20) % 2 ? edge : paper;
  });
  const tearing = t >= 4 && t < 12;
  if (t < 40) {
    let ox = 0, oy = 0, oz = 0, a = 0, tilt = 0;
    if (t >= 12) {
      const u = (t - 12) / 28;
      ox = Math.sin(u * 9) * 5 + u * 3; oy = 1 + u * 11; oz = -u * 10;
      a = Math.sin(u * 9 + 1) * 0.3 * Math.min(1, u * 4); tilt = -0.9 * Math.min(1, u * 2) + Math.sin(u * 8) * 0.25 * u;
    } else if (tearing) {
      tilt = -(t - 4) * 0.012; oy = (t - 4) * 0.15; a = (t - 4) * 0.012;
    }
    S.xf(mul(Ry(a), Rx(tilt)), [0, 0, 21], [ox, 3 + oy, oz]);
    const front = face(0, 0, 0);
    S.box(0, 0, 20.5, 16, 0.7, 18.5, page, (lx, ly, lz, nx, ny, nz) => {
      const jag = t >= 7 ? (((Math.floor(lx) % 4) + 4) % 4 < 2 ? 1.6 : -0.4) : -1;
      if (lz > 39 - jag) return null;
      return front(lx, ly, lz);
    });
    S.xf(null);
  } else {
    const h = (t - 39) / 8 * 37;
    S.box(0, 3, 39 - h / 2, 16, 0.7, h / 2, page, face(0, 0, 0));
  }
  // 綴じ具
  S.box(0, 1.8, 43, 17.5, 3, 4, steel, (lx, ly, lz, nx, ny, nz) => (ny > 0.9 && (((lx + 30) % 7) < 2.6) && Math.abs(lz - 43) < 1.4 ? gray : steel));
  if (t >= 7 && t < 15) {
    S.spark(9, 30, t < 11 ? 2 : 1, gB, gA);
    S.spark(70, 40, t < 11 ? 1 : 2, gB, gA);
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tearoff_calendar_iso;
},
function(){
const hypno_spiral_iso = (() => {
  // 催眠のうずまき　12fps・48コマ（アイソメトリック立体）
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

const OX = 40, OY = 43, TAU = Math.PI * 2;
K = 1;
K = 0.9;
const pur = tones(["#2c1050", "#4b2170", "#6a2e9c", "#8a48c4", "#b070e0"]);
const pink = tones(["#8a2458", "#b8336a", "#dc4c86", "#ee6a9a", "#ffb0cc"]);
const rimP = ramp("#7b3fb0", 0.55), rimK = ramp("#ee6a9a", 0.5), eye = ramp("#fff4e4", 0.3);
const gold = ramp("#ffcb3d", 0.4), white = hex("#ffffff"), goldHi = hex("#fff09a");

function build(t, S) {
  const ph = t / N;
  const spiral = (depth) => (lx, ly, lz, nx, ny, nz) => {
    if (nz < 0.9) return Math.floor(Math.atan2(ly, lx) / TAU * 8 + ph * 8 + 80) % 2 ? rimP : rimK;
    const r = Math.hypot(lx, ly);
    let v = Math.atan2(ly, lx) / Math.PI + Math.sqrt(r) * 0.8 + ph * 4;
    v = ((v % 2) + 2) % 2;
    const arm = v < 1 ? 0 : 1, u = v - arm, m = arm ? pink : pur;
    const k = (u < 0.18 ? 1 : u < 0.55 ? 3 : u < 0.8 ? 2 : 1) - depth;
    const c = m[Math.max(0, k)];
    return [c, c, c, c, c];
  };
  S.cyl(0, 0, 0, 7, 24, 27, rimP, spiral(0));
  S.torus(0, 0, 7.2, 26, 1.6, rimK);
  S.ell(0, 0, 7, 3.4, 3.4, 2.4, eye);
  for (let i = 0; i < 4; i++) {
    const a = ph * TAU + i * TAU / 4 + 0.3;
    const q = S.proj(22 * Math.cos(a), 22 * Math.sin(a), 17 + 3 * Math.sin(a * 2 + i));
    S.spark(q[0], q[1], 4, goldHi, gold[2]);
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) S.px(q[0] + dx, q[1] + dy, gold[3]);
    S.px(q[0] - 1, q[1] - 1, white, 3, 3);
  }
  for (let i = 0; i < 6; i++) {
    const u = ((t + i * 8) % 24) / 24;
    const a = i * TAU / 6 + ph * TAU * 2 + u * 2, rr = 22 - u * 19;
    const q = S.proj(rr * Math.cos(a), rr * Math.sin(a), 9.5);
    if (u < 0.85) S.spark(q[0], q[1], u < 0.35 ? 1 : 0, white, goldHi);
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return hypno_spiral_iso;
}
]);
