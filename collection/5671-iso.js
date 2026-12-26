window.pixelBatch("5671-iso",[
function(){
const submarine_porthole_iso = (() => {
  // 潜水艦の丸窓　12fps・48コマ（アイソメトリック立体）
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

const OX = 37, OY = 63, TAU = Math.PI * 2;
K = 1;
K = 0.84;
const iron = ramp("#6c7494", 0.55), ironHi = ramp("#a2abcc", 0.45), ironLo = ramp("#4a4c66", 0.45), rivet = ramp("#bcc3d4", 0.5);
const brass = ramp("#d8a040", 0.55), brassHi = ramp("#ffcb3d", 0.45), dial = ramp("#fff4e4", 0.25), needle = ramp("#e8383c", 0.3), dark = ramp("#2a2a44", 0.3);
const lamps = [["#ff5a48", "#6e0f1e"], ["#ffcb3d", "#8a5412"], ["#a6e068", "#1f5a3a"], ["#6fc0f5", "#1c3a7a"]].map(p => p.map(h => ramp(h, 0.2)));
const flat5 = h => { const c = hex(h); return [c, c, c, c, c]; };
const SEA = [flat5("#12407a"), flat5("#1c5a9c"), flat5("#2a7cbc"), flat5("#5ab0e0")], weed = flat5("#2f8a45"), weedHi = flat5("#56b84a");
const fishY = flat5("#ff9c32"), fishYd = flat5("#d8601e"), fishG = flat5("#ffe070"), fishGd = flat5("#d8a030"), bub = flat5("#c4ecff"), black = flat5("#101828"), shade1 = flat5("#0a2a54");

function build(t, S) {
  const ph = t * TAU / N, CZ = 30;
  const fishes = [[14, 9, 0, 0], [27, 2, 0, 2], [1, -5, 0, 4], [20, -1, 1, 1], [40, 6, 1, 3]].map(([off, z, kind, k]) => {
    const x = ((t + off) % 48) / 48 * 44 - 22;
    return [x, CZ + z + Math.sin(ph * 2 + k) * 1.2, kind, Math.sin(ph * 4 + k) * 1.2];
  });
  const sea = (x, z) => {
    for (const [fx, fz, kind, tw] of fishes) {
      const dx = x - fx, dz = z - fz;
      if ((dx - 1.8) ** 2 + (dz - 0.6) ** 2 < 1.1) return black;
      if (dx * dx / 18 + dz * dz / 7 < 1) return kind ? (dz < -0.8 ? fishGd : fishG) : (dz < -0.8 ? fishYd : fishY);
      if (dx < -3 && dx > -7 && Math.abs(dz - tw * 0.5) < (-dx - 3) * 0.8) return kind ? fishGd : fishYd;
    }
    for (let i = 0; i < 6; i++) {
      const u = ((t + i * 8) % 24) / 24;
      const bx = -11 + i * 4.5 + Math.sin(u * 6 + i) * 1.3, bz = CZ - 15 + u * 29, r = i % 3 ? 1.1 : 1.9;
      const d = Math.hypot(x - bx, z - bz);
      if (d < r && (r < 1.5 || d > r - 1)) return bub;
    }
    if (z < CZ - 9 + Math.sin(x * 0.55) * 2.4) return z > CZ - 11 + Math.sin(x * 0.55) * 2.4 ? weedHi : weed;
    const ray = (x - z * 0.45 + 80) % 12;
    const lv = z > CZ + 7 ? 2 : z > CZ - 3 ? 1 : 0;
    return SEA[lv + (ray < 3 && z > CZ - 5 ? 1 : 0)];
  };
  // 鋲打ちの鉄壁
  S.box(0, -4, 28, 23, 4, 26, iron, (lx, ly, lz, nx, ny, nz) => {
    if (nz > 0.9) return ironHi;
    if (ny < 0.9) return ironLo;
    const r = Math.hypot(lx, lz - CZ);
    if (r < 16.5) {
      if (Math.hypot(lx + 2.4, lz - CZ - 2.4) > 16.2) return shade1;
      return sea(lx, lz);
    }
    for (const x of [-19.5, -12, 12, 19.5]) for (const z of [5.5, 50.5]) if (Math.hypot(lx - x, lz - z) < 1.7) return rivet;
    for (const z of [18, 30, 42]) for (const x of [-20.5, 20.5]) if (Math.hypot(lx - x, lz - z) < 1.7) return rivet;
    if (Math.abs(lz - 9.6) < 0.7) return ironLo;
    return iron;
  });
  S.torus(0, 0.4, CZ, 18.4, 2.6, brass, 1);
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8 + 0.39;
    S.ell(18.4 * Math.cos(a), 3, CZ + 18.4 * Math.sin(a), 1.4, 1.4, 1.4, brassHi);
  }
  // 計器と点滅灯
  for (let i = 0; i < 2; i++) {
    const cx = -17 + i * 11, ang = -0.3 + Math.sin(ph * (i + 1) + i * 2) * 1.1;
    S.xf(Rx(-Math.PI / 2), [0, 0, 0], [cx, 0, 6]);
    S.cyl(0, 0, 0, 2.6, 5, 5, brass, (lx, ly, lz, nx, ny, nz) => {
      if (nz < 0.9 || Math.hypot(lx, ly) > 3.9) return brass;
      const vx = lx, vz = -ly, dx = Math.sin(ang), dz = Math.cos(ang), k = vx * dx + vz * dz;
      return k > -0.3 && k < 3.4 && Math.abs(vx * dz - vz * dx) < 0.75 ? needle : dial;
    });
    S.xf(null);
  }
  S.box(13, 0.6, 6, 11, 1.4, 4, dark);
  const on = Math.floor(t / 6) % 4;
  for (let i = 0; i < 4; i++) S.ell(5.4 + i * 5, 2.4, 6, 2, 1.6, 2, lamps[i][i === on || i === (on + 2) % 4 ? 0 : 1]);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return submarine_porthole_iso;
},
function(){
const yardang_field_iso = (() => {
  // 風が削るヤルダン群　12fps・48コマ（アイソメトリック立体）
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
K = 0.82;
const sand = ramp("#eeba72", 0.4), sandLo = ramp("#d08f4a", 0.45), sandHi = ramp("#ffd9a0", 0.35);
const rA = ramp("#c8823c", 0.55), rB = ramp("#a8622f", 0.55), rC = ramp("#e4a858", 0.5);
const w1 = hex("#fff4e4"), w2 = hex("#ffe0b0"), w3 = hex("#f8c880"), grit = hex("#a8622f");

function build(t, S) {
  // 砂の地面
  S.box(0, 0, -3, 22, 20, 3, sandLo, (lx, ly, lz, nx, ny, nz) => {
    if (nz < 0.9) return lz < -3 ? rB : sandLo;
    const w = (ly + Math.sin(lx * 0.28) * 2 + 60) % 6;
    return w < 1.1 ? sandHi : sand;
  });
  // 舟を伏せた形の岩（先端が風上の -x）
  const rock = (x, y, L, W, H) => {
    const strata = (lx, ly, lz) => {
      const b = Math.floor((lz + Math.sin((lx + x) * 0.4) * 0.8) / 2.6 + 10) % 3;
      return b === 0 ? rB : b === 1 ? rA : rC;
    };
    S.ell(x - L * 0.18, y, 0, L * 0.72, W, H, rA, (lx, ly, lz) => (lz < 0 ? null : strata(lx, ly, lz)));
    S.ell(x + L * 0.22, y, 0, L * 0.78, W * 0.66, H * 0.62, rA, (lx, ly, lz) => (lz < 0 ? null : strata(lx, ly, lz)));
    S.ell(x - L * 0.56, y, H * 0.62, L * 0.26, W * 0.62, H * 0.24, rC, strata);
    S.ell(x + L * 0.95, y + 0.5, 0.4, 3, 2, 1.2, sandHi);
  };
  rock(-6, -15, 16, 4.6, 14);
  rock(8, -4, 15, 4.2, 10);
  rock(-9, 4, 14, 5.2, 18);
  rock(7, 14, 14, 4, 9);
  rock(-15, 17, 8, 3, 7);
  // 砂まじりの風
  for (let i = 0; i < 9; i++) {
    const u = ((t * 2 + i * 32) % 96) / 96;
    const x0 = -28 + u * 48, y = -18 + (i * 13) % 39, z = 4 + (i * 7) % 17, len = 7 + (i % 3) * 3;
    for (let k = 0; k < len * 2; k++) {
      const x = x0 + k * 0.5;
      if (x < -22 || x > 22) continue;
      S.dot(x, y + Math.sin(x * 0.2 + i) * 1.8, z, k > len * 2 - 5 ? w1 : k > len ? w2 : w3);
    }
    S.dot(Math.min(22, x0 + len + 3), y, z - 2, grit);
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return yardang_field_iso;
},
function(){
const mani_wheel_iso = (() => {
  // 手回しの経筒マニ車　12fps・48コマ（アイソメトリック立体）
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

const OX = 40, OY = 59, TAU = Math.PI * 2;
K = 1;
K = 0.77;
const gold = ramp("#f0ac28", 0.55), goldHi = ramp("#ffd860", 0.45), goldLo = ramp("#b87818", 0.5), coral = ramp("#d02432", 0.5), turq = ramp("#2aa0c8", 0.45), ivory = ramp("#fff4e4", 0.3);
const wood = ramp("#8a4a26", 0.55), woodHi = ramp("#c87a3c", 0.45);
const s1 = hex("#ffb000"), s2 = hex("#f07a22"), white = hex("#e8960c");

function build(t, S) {
  const a = t * TAU / N * 2;
  // 柄
  S.cyl(0, 0, 0, 4, 4.6, 4.6, gold);
  S.cyl(0, 0, 4, 18, 3.2, 3, wood, (lx, ly, lz) => (Math.abs(lz - 9) < 0.7 || Math.abs(lz - 13) < 0.7 ? goldHi : lx < -1 ? woodHi : wood));
  S.cyl(0, 0, 18, 21, 5, 7, goldHi);
  // 経筒（模様が回る）
  S.cyl(0, 0, 21, 44, 14, 14, gold, (lx, ly, lz, nx, ny, nz) => {
    if (nz > 0.9) return gold;
    const an = Math.atan2(ly, lx) - a / 2;
    const seg = an / (TAU / 12), u = (seg - Math.floor(seg) - 0.5) * 7.3;
    if (lz < 23 || lz > 42) return goldHi;
    for (const [z, m, hi] of [[25.6, coral, ivory], [39.4, turq, ivory]]) {
      const d = Math.hypot(u, lz - z);
      if (d < 2.3) return d < 0.9 ? hi : m;
    }
    if (Math.abs(lz - 29) < 0.6 || Math.abs(lz - 36) < 0.6) return goldLo;
    if (lz > 29 && lz < 36) {
      if (Math.abs(u) < 0.9 || (Math.abs(lz - 32.5) < 0.8 && Math.abs(u) < 2.6)) return Math.floor(seg + 60) % 3 ? goldLo : coral;
    }
    return gold;
  });
  S.torus(0, 0, 21.5, 14.4, 1.3, goldHi);
  S.torus(0, 0, 43.8, 14.4, 1.3, goldHi);
  S.cyl(0, 0, 44, 49, 16, 6, gold, (lx, ly) => (Math.floor(Math.atan2(ly, lx) * 16 / TAU + 40) % 2 ? gold : goldHi));
  S.ell(0, 0, 50, 6.4, 6.4, 3.4, goldHi);
  S.ell(0, 0, 54, 3, 3, 3, coral);
  S.cyl(0, 0, 56, 61, 1.8, 0.4, goldHi);
  // おもりの鎖
  for (let i = 1; i <= 9; i++) {
    const u = i / 10, lag = a - (1 - u) * 0.4, r = 14.5 + 11 * u;
    S.ell(r * Math.cos(lag), r * Math.sin(lag), 33 - Math.sin(u * 2.4) * 4, 1.3, 1.3, 1.3, i % 2 ? goldHi : goldLo);
  }
  S.ell(26.5 * Math.cos(a), 26.5 * Math.sin(a), 29.5, 4.2, 4.2, 4.2, coral);
  S.torus(26.5 * Math.cos(a), 26.5 * Math.sin(a), 29.5, 4, 0.9, goldHi);
  for (let i = 0; i < 7; i++) {
    const u = ((t + i * 7) % 24) / 24, ang = i * 2.4 + 0.4;
    const x = 40 + Math.cos(ang) * (23 + u * 9), y = 33 + Math.sin(ang) * (21 + u * 8);
    S.spark(Math.max(5, Math.min(74, x)), Math.max(5, Math.min(72, y)), u < 0.25 || u > 0.75 ? 0 : u > 0.4 && u < 0.6 ? 2 : 1, i % 2 ? white : s1, s2);
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mani_wheel_iso;
},
function(){
const bullroarer_iso = (() => {
  // 回して鳴らすうなり板　12fps・48コマ（アイソメトリック立体）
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
K = 0.695;
const woodA = ramp("#d08f4a", 0.55), woodB = ramp("#a8622f", 0.55), mark = ramp("#fff4e4", 0.3), markR = ramp("#d02432", 0.45);
const skin = ramp("#e8ac7c", 0.45), band = ramp("#d02432", 0.45), bandDot = ramp("#ffcb3d", 0.4), cord = ramp("#fff4e4", 0.4);
const w1 = hex("#b070e0"), w2 = hex("#6fc0f5"), w3 = hex("#c4ecff");

function build(t, S) {
  const ph = t * TAU / N, a = ph * 2;
  // 渦の音の輪
  for (let i = 0; i < 3; i++) {
    const u = ((t + i * 8) % 24) / 24;
    const r = 13 + u * 17, col = u < 0.35 ? w1 : u < 0.7 ? w2 : w3;
    for (let k = 0; k < 130; k++) {
      const q = k * TAU / 130;
      if (Math.sin(q * 6 + u * 9 + i) < -0.4) continue;
      const p = S.proj(r * Math.cos(q), r * Math.sin(q), 36);
      S.px(p[0], p[1], col, u < 0.5 ? 2 : 1, 1, true);
    }
  }
  const px = 20 * Math.cos(a), py = 20 * Math.sin(a), pz = 39;
  const hx = 3.5 * Math.cos(a), hy = 3.5 * Math.sin(a), hz = 22;
  // 握った手と腕
  S.cyl(0, 0, 0, 9, 6, 5.4, skin);
  S.cyl(0, 0, 2, 6, 6.6, 6.4, band, (lx, ly, lz) => (Math.abs(lz - 4) < 1.2 && Math.floor(Math.atan2(ly, lx) * 4 + 40) % 2 ? bandDot : band));
  S.ell(0, 0, 14, 8, 8, 7, skin);
  for (let i = 0; i < 3; i++) S.chain([[7, 3, 11 + i * 3.6], [3, 8.4, 11 + i * 3.6], [-3, 8, 12 + i * 3.6]], 1.9, 1.7, skin);
  S.chain([[-6, 4, 15], [-2, 5, 20], [hx, hy, hz]], 2.8, 2, skin);
  S.ell(hx, hy, hz, 1.8, 1.8, 1.8, cord);
  // 紐
  const dir = [Math.cos(a), Math.sin(a)];
  const ex = px - dir[0] * 13, ey = py - dir[1] * 13;
  S.chain([[hx, hy, hz], [(hx + ex) / 2, (hy + ey) / 2, (hz + pz) / 2 - 1.5], [ex, ey, pz]], 0.8, 0.8, cord);
  // 回りながら飛ぶ板
  S.xf(mul(Rz(a), Rx(Math.sin(ph * 6) * 1.1 - 0.25)), [0, 0, 0], [px, py, pz]);
  S.ell(0, 0, 0, 15, 8, 2.4, woodA, (lx, ly, lz) => {
    if (Math.hypot(lx + 11.5, ly) < 1.6) return woodB;
    const q = Math.abs(lx) + Math.abs(ly) * 0.9;
    for (const c of [-5, 2.5, 10]) if (Math.abs((lx - c) + Math.abs(ly) * 0.8) < 1.2) return c === 2.5 ? markR : mark;
    return lz > 0 ? woodA : woodB;
  });
  S.xf(null);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bullroarer_iso;
},
function(){
const compass_strip_iso = (() => {
  // 画面上の方位帯　12fps・48コマ（アイソメトリック立体）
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
K = 0.77;
const gold = ramp("#f0ac28", 0.55), goldHi = ramp("#ffd860", 0.45), goldLo = ramp("#b87818", 0.5);
const face = ramp("#2558b8", 0.3), faceLo = ramp("#1c3a7a", 0.3), tick = ramp("#c4ecff", 0.2), tickW = ramp("#ffffff", 0.2), dim = ramp("#5d6079", 0.3);
const M = [[2, "#e8383c", "#ff9a8a"], [30, "#8a4cc4", "#d0a0f0"], [66, "#3aa040", "#a6e068"]].map(m => [m[0], ramp(m[1], 0.3), ramp(m[2], 0.2)]);
const flag = ramp("#e8383c", 0.45), flagHi = ramp("#ff7a62", 0.4), pole = ramp("#e4e9f2", 0.45), sun = ramp("#fff09a", 0.2);
const s1 = hex("#fff09a"), s2 = hex("#ffcb3d"), white = hex("#ffffff");

function build(t, S) {
  const scroll = t * 2;
  const at = base => ((base - scroll) % 96 + 96) % 96 - 48;
  const goal = at(48);
  const hit = Math.abs(goal) < 9;
  // 帯の本体
  S.box(0, 0, 10, 31, 5, 10, gold, (lx, ly, lz, nx, ny, nz) => {
    if (nz > 0.9) return Math.abs(ly) < 2 && Math.abs(lx) < 27 ? goldLo : goldHi;
    if (ny < 0.9) return gold;
    if (lz > 17.2 || lz < 2.8 || Math.abs(lx) > 28) return gold;
    for (const [pos, m, hi] of M) {
      const d = Math.abs(lx - at(pos)) + Math.abs(lz - 10);
      if (d < 6) return d < 3 && lz > 10 ? hi : m;
    }
    for (let i = 0; i < 16; i++) {
      const x = at(i * 6), big = i % 4 === 0;
      if (Math.abs(lx - x) < 0.85 && lz > (big ? 6 : 6) && lz < (big ? 15 : 10)) return Math.abs(lx) > 23 ? dim : big ? tickW : tick;
    }
    return Math.abs(lx) > 23 || lz > 15.6 ? faceLo : face;
  });
  for (const x of [-32, 32]) {
    S.cyl(x, 0, -1, 21, 5, 5, gold, (lx, ly, lz) => (lz < 2 || lz > 18 ? goldHi : gold));
    S.ell(x, 0, 23, 3.4, 3.4, 3.4, hit ? sun : flag);
  }
  // 中央の三角の目印
  S.fpr(5, 8, [[0, 2], [6, -8], [-6, -8]].reverse(), hit ? sun : goldHi);
  S.fpr(5, 8, [[-6, -8], [6, -8], [0, 2]], hit ? sun : goldHi);
  // 目的の旗
  if (goal > -24 && goal < 22) {
    const lift = hit ? 2 : 0, w = Math.sin(t * TAU / 8) * 1.4;
    S.chain([[goal, 0, 20 + lift], [goal, 0, 40 + lift]], 1.2, 1.2, pole);
    S.ell(goal, 0, 41.5 + lift, 2.2, 2.2, 2.2, sun);
    S.box(goal + 4, w * 0.4, 35 + lift + w * 0.3, 3.4, 0.9, 5, hit ? flagHi : flag);
    S.box(goal + 9.6, w, 35 + lift + w * 0.8, 2.6, 0.9, 4.4, flag);
    S.dot(goal + 5, w + 1, 35 + lift + w * 0.5, s1, 3, 3);
  }
  if (hit) {
    const r = 2 + (t % 4 < 2 ? 1 : 0);
    S.spark(22, 16, r, white, s2);
    S.spark(62, 26, 5 - r, white, s2);
    S.spark(16, 62, 1, white, s1);
    S.spark(52, 68, 2, white, s2);
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return compass_strip_iso;
},
function(){
const crested_helm_iso = (() => {
  // 赤い飾り毛の古代兜　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 76, N = 48, OX = 38, OY = 63, K = 1, TAU = Math.PI * 2;
  const { sin, cos, abs, min, max, round, floor, hypot, sqrt, atan2 } = Math;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (round(c[2]) << 16) | (round(c[1]) << 8) | round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const cache = {};
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  const OUT = C("#251728");

  function Rz(a) { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = hypot(x, y, z); x /= l; y /= l; z /= l;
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
  function ap(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  const stack = [];
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    const bc = world(o.c), pat = o.pat || null;
    const round3 = k === 2 && !pat && o.e[0] === o.e[1] && o.e[1] === o.e[2]; // 模様のない球は回さなくてよい
    prims.push({ k, M: round3 ? null : curM, t: curT, id: prims.length + 1, bc, c: round3 ? bc : o.c, r: o.r, mat: o.mat, pat, pl: o.pl || null, q: o.q || null, e: o.e || null, v: o.v || null });
  }
  function solid(planes, pts, mat, pat) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = min(a, p[0]); d = max(d, p[0]); b = min(b, p[1]); e = max(e, p[1]); c = min(c, p[2]); f = max(f, p[2]);
    }
    add(0, { pl: planes, c: [(a + d) / 2, (b + e) / 2, (c + f) / 2], r: hypot(d - a, e - b, f - c) / 2, mat, pat, v: pts });
  }
  // 凸多角形を ax 方向へ押し出した角柱（頂点の回り順はどちらでもよい）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2, n = pts.length, pl = [];
    let area = 0, mu = 0, mv = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; mu += p[0]; mv += p[1]; }
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = hypot(ex, ey) || 1; ex /= l; ey /= l;
      const s = area >= 0 ? 1 : -1, row = [0, 0, 0, 0];
      row[u] = ey * s; row[v] = -ex * s; row[3] = row[u] * p[0] + row[v] * p[1];
      pl.push(...row);
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0];
    hi[ax] = 1; lo[ax] = -1;
    pl.push(...hi, ...lo);
    const corners = [];
    for (const p of pts) for (const w of [a0, a1]) { const q = [0, 0, 0]; q[u] = p[0]; q[v] = p[1]; q[ax] = w; corners.push(q); }
    solid(pl, corners, mat, pat);
  }
  const S = {
    push(M, pivot, T) { // world = 親( M*(local-pivot) + pivot + T )
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(M, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push([curM, curT]);
      if (curM) { curT = world(t); curM = mul(curM, M); } else { curM = M; curT = t; }
    },
    move(x, y, z) { S.push([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    pop() { const s = stack.pop(); curM = s[0]; curT = s[1]; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? hx : -hx), cy + (i & 2 ? hy : -hy), cz + (i & 4 ? hz : -hz)]);
      add(0, { pl, c: [cx, cy, cz], r: hypot(hx, hy, hz), mat, pat, v });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    conv(v, faces, mat, pat) { // 頂点と面の番号で指定する凸多面体
      const m = [0, 0, 0];
      for (const p of v) { m[0] += p[0] / v.length; m[1] += p[1] / v.length; m[2] += p[2] / v.length; }
      const pl = [];
      for (const f of faces) {
        const a = v[f[0]], b = v[f[1]], c = v[f[2]];
        const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], g = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        let n = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]];
        const l = hypot(n[0], n[1], n[2]) || 1;
        const s = n[0] * (a[0] - m[0]) + n[1] * (a[1] - m[1]) + n[2] * (a[2] - m[2]) < 0 ? -l : l;
        n = [n[0] / s, n[1] / s, n[2] / s];
        pl.push(n[0], n[1], n[2], n[0] * a[0] + n[1] * a[1] + n[2] * a[2]);
      }
      solid(pl, v, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: hypot(max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || max(0.8, min(r0, r1) * 0.7), n = max(1, round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) {
      const w = world([x, y, z]);
      return [round(OX + K * (w[0] - w[1])), round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
    },
    // 画面座標に直接置く効果（輪郭なし）
    scr(x, y, c) { post.push([round(x), round(y), C(c), 1e9]); },
    sline(x0, y0, x1, y1, c) {
      const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.scr(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    spark(x, y, r, c) {
      x = round(x); y = round(y);
      S.scr(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c || "#fff0a0" : "#ffffff";
        S.scr(x - k, y, q); S.scr(x + k, y, q); S.scr(x, y - k, q); S.scr(x, y + k, q);
      }
    },
    // 立体空間に置く点と線。front を指定しなければ手前の立体に隠れる
    dot(p, c, front) { const q = S.proj(p[0], p[1], p[2]); post.push([q[0], q[1], C(c), front ? 1e9 : q[2] + 1.6]); },
    line(a, b, c, front) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = max(1, max(abs(q[0] - p[0]), abs(q[1] - p[1])));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        post.push([round(p[0] + (q[0] - p[0]) * k), round(p[1] + (q[1] - p[1]) * k), C(c), front ? 1e9 : p[2] + (q[2] - p[2]) * k + 1.6]);
      }
    },
    path(pts, c, front) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, front); }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * E;
      if (D < 0 || abs(A) < 1e-9) return false;
      const sq = sqrt(D), sa = min((-B - sq) / A, (-B + sq) / A), sb = max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = sqrt(x * x + y * y + kk * r * kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null; stack.length = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let l = bx - rx, r2 = bx + rx, u = by - ry, d2 = by + ry;
      const M = p.M;
      if (p.v) { // 角柱は頂点の投影から描く範囲を絞る
        l = u = 1e9; r2 = d2 = -1e9;
        for (const c of p.v) {
          let X = c[0], Y = c[1], Z = c[2];
          if (M) { X = M[0] * c[0] + M[1] * c[1] + M[2] * c[2] + p.t[0]; Y = M[3] * c[0] + M[4] * c[1] + M[5] * c[2] + p.t[1]; Z = M[6] * c[0] + M[7] * c[1] + M[8] * c[2] + p.t[2]; }
          const qx = OX + K * (X - Y), qy = OY + K * ((X + Y) * 0.5 - Z);
          l = min(l, qx); r2 = max(r2, qx); u = min(u, qy); d2 = max(d2, qy);
        }
      }
      const xa = max(2, floor(l)), xb = min(size - 3, Math.ceil(r2));
      const ya = max(2, floor(u)), yb = min(size - 3, Math.ceil(d2));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの段差には手前側に濃い線、外周には輪郭を引く
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const BRZ = ramp("#bd7c2c"), BRZH = ramp("#eab448", 0.5), RED = ramp("#b51a2c"), REDH = ramp("#da3a38", 0.5), REDD = ramp("#7c0f1e"), DRK = ramp("#2c1a26", 0.4);

  function build(t, S) {
    const ph = t * TAU / N;
    const sweep = -34 + 68 * ((t % 24) / 14);
    const shine = (x, y, z) => abs(x - y * 0.6 + (z - 28) * 0.5 - sweep) < 2.2;
    const br = (x, y, z) => (shine(x, y, z) ? BRZH : BRZ);
    // 首当てと内側の闇
    S.cyl(0, -3, 12, 20, 15.5, 11, BRZ, br);
    S.cyl(0, 0, 14, 28, 10, 13, DRK);
    // 鉢：下段（顔の開口つき）と丸い頭頂
    S.cyl(0, 0, 18, 29, 13.4, 14.8, BRZ, (x, y, z) => {
      if (y > 4 && abs(x) < 8.5 && z < 27.5) return DRK;
      return br(x, y, z);
    });
    S.ell(0, 0, 29, 15, 15, 14, BRZ, (x, y, z) => (z < 28.5 ? null : br(x, y, z)));
    S.cyl(0, 0, 28, 30.5, 15.8, 15.8, BRZ, (x, y, z) => (y > 4 && abs(x) < 8 && z < 28.5 ? DRK : BRZH));
    // 鼻当てと頬当て
    S.box(0, 14.8, 23.5, 1.7, 1.2, 6.5, BRZH);
    for (const s of [-1, 1]) {
      S.ypr(9.5, 13.5, [[s * 6, 25], [s * 14, 26], [s * 13.6, 13], [s * 8, 7], [s * 3.5, 10], [s * 4, 19]], BRZ, br);
      S.ell(s * 10.5, 14, 22, 1.2, 1, 1.2, BRZH);
      S.ell(s * 8, 14, 12, 1.2, 1, 1.2, BRZH);
    }
    // 飾りの台座（前後の棟）
    S.chain([[0, 12, 39], [0, 6, 42.6], [0, 0, 44], [0, -6, 42.6], [0, -12, 39]], 2.3, 2.3, BRZH);
    // 前から後ろへ流れる馬毛飾り
    const inner = [], outer = [], M = 15;
    for (let i = 0; i <= M; i++) {
      const u = i / M, a = 0.42 + u * 2.7;
      const w = sin(ph * 2 - u * 6) * (0.4 + u * 2.2);
      const tail = max(0, u - 0.72) * 3.6;
      inner.push([cos(a) * 12 - tail * 3, 34 + sin(a) * 11 - tail * 7]);
      const jag = i % 2 ? 1.6 : 0;
      outer.push([cos(a) * (19 + jag) - tail * 4 + w * 0.8, 35 + sin(a) * (20 + jag) - tail * 9 + w]);
    }
    for (let i = 0; i < M; i++) {
      const m = i % 3 === 0 ? REDH : i % 3 === 1 ? RED : REDD;
      S.xpr(-2.6, 2.6, [inner[i], outer[i], outer[i + 1], inner[i + 1]], m, (x, y, z) => (hypot(y, z - 34) > 17.2 ? REDH : m));
    }
    if (t % 24 < 12) {
      const q = S.proj(-6, 8, 40);
      S.spark(q[0], q[1], 3 - round(abs(t % 24 - 6) / 2.5));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return crested_helm_iso;
},
function(){
const frilled_shark_iso = (() => {
  // 深海の古代鮫ラブカ　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 39, OY = 49, K = 0.95, TAU = Math.PI * 2;
  const { sin, cos, abs, min, max, round, floor, hypot, sqrt, atan2 } = Math;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (round(c[2]) << 16) | (round(c[1]) << 8) | round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const cache = {};
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  const OUT = C("#251728");

  function Rz(a) { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = hypot(x, y, z); x /= l; y /= l; z /= l;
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
  function ap(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  const stack = [];
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    const bc = world(o.c), pat = o.pat || null;
    const round3 = k === 2 && !pat && o.e[0] === o.e[1] && o.e[1] === o.e[2]; // 模様のない球は回さなくてよい
    prims.push({ k, M: round3 ? null : curM, t: curT, id: prims.length + 1, bc, c: round3 ? bc : o.c, r: o.r, mat: o.mat, pat, pl: o.pl || null, q: o.q || null, e: o.e || null, v: o.v || null });
  }
  function solid(planes, pts, mat, pat) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = min(a, p[0]); d = max(d, p[0]); b = min(b, p[1]); e = max(e, p[1]); c = min(c, p[2]); f = max(f, p[2]);
    }
    add(0, { pl: planes, c: [(a + d) / 2, (b + e) / 2, (c + f) / 2], r: hypot(d - a, e - b, f - c) / 2, mat, pat, v: pts });
  }
  // 凸多角形を ax 方向へ押し出した角柱（頂点の回り順はどちらでもよい）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2, n = pts.length, pl = [];
    let area = 0, mu = 0, mv = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; mu += p[0]; mv += p[1]; }
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = hypot(ex, ey) || 1; ex /= l; ey /= l;
      const s = area >= 0 ? 1 : -1, row = [0, 0, 0, 0];
      row[u] = ey * s; row[v] = -ex * s; row[3] = row[u] * p[0] + row[v] * p[1];
      pl.push(...row);
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0];
    hi[ax] = 1; lo[ax] = -1;
    pl.push(...hi, ...lo);
    const corners = [];
    for (const p of pts) for (const w of [a0, a1]) { const q = [0, 0, 0]; q[u] = p[0]; q[v] = p[1]; q[ax] = w; corners.push(q); }
    solid(pl, corners, mat, pat);
  }
  const S = {
    push(M, pivot, T) { // world = 親( M*(local-pivot) + pivot + T )
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(M, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push([curM, curT]);
      if (curM) { curT = world(t); curM = mul(curM, M); } else { curM = M; curT = t; }
    },
    move(x, y, z) { S.push([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    pop() { const s = stack.pop(); curM = s[0]; curT = s[1]; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? hx : -hx), cy + (i & 2 ? hy : -hy), cz + (i & 4 ? hz : -hz)]);
      add(0, { pl, c: [cx, cy, cz], r: hypot(hx, hy, hz), mat, pat, v });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    conv(v, faces, mat, pat) { // 頂点と面の番号で指定する凸多面体
      const m = [0, 0, 0];
      for (const p of v) { m[0] += p[0] / v.length; m[1] += p[1] / v.length; m[2] += p[2] / v.length; }
      const pl = [];
      for (const f of faces) {
        const a = v[f[0]], b = v[f[1]], c = v[f[2]];
        const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], g = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        let n = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]];
        const l = hypot(n[0], n[1], n[2]) || 1;
        const s = n[0] * (a[0] - m[0]) + n[1] * (a[1] - m[1]) + n[2] * (a[2] - m[2]) < 0 ? -l : l;
        n = [n[0] / s, n[1] / s, n[2] / s];
        pl.push(n[0], n[1], n[2], n[0] * a[0] + n[1] * a[1] + n[2] * a[2]);
      }
      solid(pl, v, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: hypot(max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || max(0.8, min(r0, r1) * 0.7), n = max(1, round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) {
      const w = world([x, y, z]);
      return [round(OX + K * (w[0] - w[1])), round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
    },
    // 画面座標に直接置く効果（輪郭なし）
    scr(x, y, c) { post.push([round(x), round(y), C(c), 1e9]); },
    sline(x0, y0, x1, y1, c) {
      const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.scr(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    spark(x, y, r, c) {
      x = round(x); y = round(y);
      S.scr(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c || "#fff0a0" : "#ffffff";
        S.scr(x - k, y, q); S.scr(x + k, y, q); S.scr(x, y - k, q); S.scr(x, y + k, q);
      }
    },
    // 立体空間に置く点と線。front を指定しなければ手前の立体に隠れる
    dot(p, c, front) { const q = S.proj(p[0], p[1], p[2]); post.push([q[0], q[1], C(c), front ? 1e9 : q[2] + 1.6]); },
    line(a, b, c, front) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = max(1, max(abs(q[0] - p[0]), abs(q[1] - p[1])));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        post.push([round(p[0] + (q[0] - p[0]) * k), round(p[1] + (q[1] - p[1]) * k), C(c), front ? 1e9 : p[2] + (q[2] - p[2]) * k + 1.6]);
      }
    },
    path(pts, c, front) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, front); }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * E;
      if (D < 0 || abs(A) < 1e-9) return false;
      const sq = sqrt(D), sa = min((-B - sq) / A, (-B + sq) / A), sb = max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = sqrt(x * x + y * y + kk * r * kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null; stack.length = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let l = bx - rx, r2 = bx + rx, u = by - ry, d2 = by + ry;
      const M = p.M;
      if (p.v) { // 角柱は頂点の投影から描く範囲を絞る
        l = u = 1e9; r2 = d2 = -1e9;
        for (const c of p.v) {
          let X = c[0], Y = c[1], Z = c[2];
          if (M) { X = M[0] * c[0] + M[1] * c[1] + M[2] * c[2] + p.t[0]; Y = M[3] * c[0] + M[4] * c[1] + M[5] * c[2] + p.t[1]; Z = M[6] * c[0] + M[7] * c[1] + M[8] * c[2] + p.t[2]; }
          const qx = OX + K * (X - Y), qy = OY + K * ((X + Y) * 0.5 - Z);
          l = min(l, qx); r2 = max(r2, qx); u = min(u, qy); d2 = max(d2, qy);
        }
      }
      const xa = max(2, floor(l)), xb = min(size - 3, Math.ceil(r2));
      const ya = max(2, floor(u)), yb = min(size - 3, Math.ceil(d2));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの段差には手前側に濃い線、外周には輪郭を引く
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const SKN = ramp("#6a4a3a"), BEL = ramp("#a4837a"), GIL = ramp("#d02c3c", 0.5), GILD = ramp("#8c1526"), MOU = ramp("#701426"), EYE = ramp("#2cbc94", 0.6), WHITE = flat("#ffffff"), DARK = flat("#120a14");

  function build(t, S) {
    const ph = t * TAU / N;
    const wav = y => sin(ph * 2 + y * 0.14) * (1.2 + max(0, 6 - y) * 0.2);
    const zz = y => 18 + sin(ph * 2 + y * 0.14 + 1.6) * max(0, 2 - y) * 0.07;
    const belly = (x, y, z, nx, ny, nz) => (nz < -0.15 ? BEL : SKN);
    const body = [];
    for (let y = 9; y >= -30; y -= 4) body.push([wav(y) + max(0, -y - 14) * 0.35, y, zz(y)]);
    S.chain(body, 7.6, 2, SKN, belly, 1.4);
    // 尾びれと背びれ
    const end = body[body.length - 1];
    S.xpr(end[0] - 1, end[0] + 1, [[end[1] + 8, end[2] - 1], [end[1] - 6, end[2] + 7], [end[1] - 3, end[2] - 2], [end[1] + 3, end[2] - 8]], SKN);
    S.xpr(wav(-18) - 1, wav(-18) + 1, [[-12, zz(-18) + 3], [-23, zz(-18) + 11], [-22, zz(-18) + 2]], SKN);
    S.ell(wav(-4) + 7, -5, zz(-4) - 7, 5, 3.2, 1.2, SKN);
    // ひだ状のえら（三列の赤いえり）
    for (let k = 0; k < 4; k++) {
      const y = 8 - k * 3.6, p = sin(ph * 4 - k) * 0.6, r = 10 - k * 0.55 + p;
      const cx = wav(y), cz = zz(y);
      S.ell(cx, y, cz, r, 1.2, r, GIL, (x, yy, z) => {
        const a = atan2(z - cz, x - cx);
        if (hypot(x - cx, z - cz) > r - 0.8 && (floor((a + 4) * 5) & 1)) return null;
        return floor((a + 4) * 4) & 1 ? GILD : GIL;
      });
    }
    // 頭（上あご）
    const hx = wav(16) * 0.5;
    S.ell(hx, 16, 21, 8, 11, 6, SKN, (x, y, z) => (z < 19 ? null : SKN));
    S.ell(hx, 14, 19, 7.8, 8, 6.4, SKN, belly);
    S.ell(hx, 24.5, 20, 5.4, 4, 2.6, SKN);
    // 口の中と開く下あご
    const open = 0.16 + 0.36 * (0.5 + 0.5 * sin(ph));
    S.ell(hx, 17, 17, 6.2, 8, 2.4, MOU);
    S.push(Rx(-open), [hx, 10, 16]);
    S.ell(hx, 18, 13.5, 6.6, 10, 3, BEL, (x, y, z) => (z > 14.6 ? MOU : BEL));
    for (let i = 0; i < 9; i++) {
      const a = -1.35 + i * 0.34, p = [hx + sin(a) * 5.8, 18 + cos(a) * 9, 15.6];
      S.dot(p, "#ffffff"); S.dot([p[0], p[1], p[2] + 1.2], "#e8dcc8");
    }
    S.pop();
    for (let i = 0; i < 9; i++) {
      const a = -1.35 + i * 0.34, p = [hx + sin(a) * 7.2, 16 + cos(a) * 10.6, 18.6];
      S.dot(p, "#ffffff", true); S.dot([p[0], p[1], p[2] - 1.3], "#fff4dc", true);
      if (i % 2 === 0) S.dot([p[0], p[1], p[2] - 2.4], "#d8c8b4", true);
    }
    // 目
    S.ell(hx + 6.6, 19, 23, 2.2, 2.4, 2.2, EYE);
    S.ell(hx + 8.2, 19.6, 23.2, 0.9, 1.1, 1.2, DARK);
    S.dot([hx + 8.8, 19, 24.6], "#ffffff", true);
    S.ell(hx - 3, 24, 23.5, 1.8, 1.8, 1.8, EYE);
    S.ell(hx - 3, 25, 24, 0.9, 0.9, 0.9, DARK);
    // 泡
    for (let i = 0; i < 3; i++) {
      const u = ((t + i * 16) % 48) / 48;
      const q = S.proj(hx + 2 - i * 3, 25 - i * 2, 25 + u * 22);
      const c = i === 1 ? "#c8f0ff" : "#8cd4f0";
      S.scr(q[0], q[1], c); S.scr(q[0] + 1, q[1], c); S.scr(q[0], q[1] + 1, c); S.scr(q[0] + 1, q[1] + 1, "#5aa8d8");
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return frilled_shark_iso;
},
function(){
const bone_marrow_iso = (() => {
  // 骨の断面と骨髄　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 55, K = 0.9, TAU = Math.PI * 2;
  const { sin, cos, abs, min, max, round, floor, hypot, sqrt, atan2 } = Math;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (round(c[2]) << 16) | (round(c[1]) << 8) | round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const cache = {};
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  const OUT = C("#251728");

  function Rz(a) { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = hypot(x, y, z); x /= l; y /= l; z /= l;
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
  function ap(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  const stack = [];
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    const bc = world(o.c), pat = o.pat || null;
    const round3 = k === 2 && !pat && o.e[0] === o.e[1] && o.e[1] === o.e[2]; // 模様のない球は回さなくてよい
    prims.push({ k, M: round3 ? null : curM, t: curT, id: prims.length + 1, bc, c: round3 ? bc : o.c, r: o.r, mat: o.mat, pat, pl: o.pl || null, q: o.q || null, e: o.e || null, v: o.v || null });
  }
  function solid(planes, pts, mat, pat) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = min(a, p[0]); d = max(d, p[0]); b = min(b, p[1]); e = max(e, p[1]); c = min(c, p[2]); f = max(f, p[2]);
    }
    add(0, { pl: planes, c: [(a + d) / 2, (b + e) / 2, (c + f) / 2], r: hypot(d - a, e - b, f - c) / 2, mat, pat, v: pts });
  }
  // 凸多角形を ax 方向へ押し出した角柱（頂点の回り順はどちらでもよい）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2, n = pts.length, pl = [];
    let area = 0, mu = 0, mv = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; mu += p[0]; mv += p[1]; }
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = hypot(ex, ey) || 1; ex /= l; ey /= l;
      const s = area >= 0 ? 1 : -1, row = [0, 0, 0, 0];
      row[u] = ey * s; row[v] = -ex * s; row[3] = row[u] * p[0] + row[v] * p[1];
      pl.push(...row);
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0];
    hi[ax] = 1; lo[ax] = -1;
    pl.push(...hi, ...lo);
    const corners = [];
    for (const p of pts) for (const w of [a0, a1]) { const q = [0, 0, 0]; q[u] = p[0]; q[v] = p[1]; q[ax] = w; corners.push(q); }
    solid(pl, corners, mat, pat);
  }
  const S = {
    push(M, pivot, T) { // world = 親( M*(local-pivot) + pivot + T )
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(M, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push([curM, curT]);
      if (curM) { curT = world(t); curM = mul(curM, M); } else { curM = M; curT = t; }
    },
    move(x, y, z) { S.push([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    pop() { const s = stack.pop(); curM = s[0]; curT = s[1]; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? hx : -hx), cy + (i & 2 ? hy : -hy), cz + (i & 4 ? hz : -hz)]);
      add(0, { pl, c: [cx, cy, cz], r: hypot(hx, hy, hz), mat, pat, v });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    conv(v, faces, mat, pat) { // 頂点と面の番号で指定する凸多面体
      const m = [0, 0, 0];
      for (const p of v) { m[0] += p[0] / v.length; m[1] += p[1] / v.length; m[2] += p[2] / v.length; }
      const pl = [];
      for (const f of faces) {
        const a = v[f[0]], b = v[f[1]], c = v[f[2]];
        const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], g = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        let n = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]];
        const l = hypot(n[0], n[1], n[2]) || 1;
        const s = n[0] * (a[0] - m[0]) + n[1] * (a[1] - m[1]) + n[2] * (a[2] - m[2]) < 0 ? -l : l;
        n = [n[0] / s, n[1] / s, n[2] / s];
        pl.push(n[0], n[1], n[2], n[0] * a[0] + n[1] * a[1] + n[2] * a[2]);
      }
      solid(pl, v, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: hypot(max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || max(0.8, min(r0, r1) * 0.7), n = max(1, round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) {
      const w = world([x, y, z]);
      return [round(OX + K * (w[0] - w[1])), round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
    },
    // 画面座標に直接置く効果（輪郭なし）
    scr(x, y, c) { post.push([round(x), round(y), C(c), 1e9]); },
    sline(x0, y0, x1, y1, c) {
      const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.scr(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    spark(x, y, r, c) {
      x = round(x); y = round(y);
      S.scr(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c || "#fff0a0" : "#ffffff";
        S.scr(x - k, y, q); S.scr(x + k, y, q); S.scr(x, y - k, q); S.scr(x, y + k, q);
      }
    },
    // 立体空間に置く点と線。front を指定しなければ手前の立体に隠れる
    dot(p, c, front) { const q = S.proj(p[0], p[1], p[2]); post.push([q[0], q[1], C(c), front ? 1e9 : q[2] + 1.6]); },
    line(a, b, c, front) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = max(1, max(abs(q[0] - p[0]), abs(q[1] - p[1])));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        post.push([round(p[0] + (q[0] - p[0]) * k), round(p[1] + (q[1] - p[1]) * k), C(c), front ? 1e9 : p[2] + (q[2] - p[2]) * k + 1.6]);
      }
    },
    path(pts, c, front) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, front); }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * E;
      if (D < 0 || abs(A) < 1e-9) return false;
      const sq = sqrt(D), sa = min((-B - sq) / A, (-B + sq) / A), sb = max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = sqrt(x * x + y * y + kk * r * kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null; stack.length = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let l = bx - rx, r2 = bx + rx, u = by - ry, d2 = by + ry;
      const M = p.M;
      if (p.v) { // 角柱は頂点の投影から描く範囲を絞る
        l = u = 1e9; r2 = d2 = -1e9;
        for (const c of p.v) {
          let X = c[0], Y = c[1], Z = c[2];
          if (M) { X = M[0] * c[0] + M[1] * c[1] + M[2] * c[2] + p.t[0]; Y = M[3] * c[0] + M[4] * c[1] + M[5] * c[2] + p.t[1]; Z = M[6] * c[0] + M[7] * c[1] + M[8] * c[2] + p.t[2]; }
          const qx = OX + K * (X - Y), qy = OY + K * ((X + Y) * 0.5 - Z);
          l = min(l, qx); r2 = max(r2, qx); u = min(u, qy); d2 = max(d2, qy);
        }
      }
      const xa = max(2, floor(l)), xb = min(size - 3, Math.ceil(r2));
      const ya = max(2, floor(u)), yb = min(size - 3, Math.ceil(d2));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの段差には手前側に濃い線、外周には輪郭を引く
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const BON = ramp("#e6d0a2", 0.5), BONL = ramp("#f6e8c4", 0.45), SPG = ramp("#c89060"), HOLE = ramp("#9a2a24"), MAR = ramp("#bc2426"), MARH = ramp("#e8503e", 0.5), RBC = ramp("#d83a34", 0.55), WBC = ramp("#dedcf2", 0.45), NUC = ramp("#7c64c8");

  function build(t, S) {
    const ph = t * TAU / N;
    const inside = (x, y) => max(min(9 - abs(x), 18 - abs(y)), 9.5 - hypot(abs(x) - 5, abs(y) - 19));
    const cut = (x, y) => {
      const d = inside(x, y);
      if (d < 2.4) return BONL;
      const cav = (x / 6.4) * (x / 6.4) + (y / 16) * (y / 16);
      if (cav < 1) {
        if (cav > 0.78) return HOLE;
        return (round(x * 1.7 + y * 0.9 + 40) + floor(t / 4) * 2) % 7 === 0 ? MARH : MAR;
      }
      const a = ((round(x) % 4) + 4) % 4, b = ((round(y + (floor((x + 40) / 4) & 1) * 2) % 4) + 4) % 4;
      return a < 2 && b < 2 ? HOLE : SPG;
    };
    const top = (x, y, z, nx, ny, nz) => (nz > 0.9 ? cut(x, y) : BON);
    // 上向きに切り開いた骨（軸と両端のこぶ）
    S.ypr(-18, 18, [[-9, 15], [9, 15], [9, 9], [5, 4], [-5, 4], [-9, 9]], BON, top);
    for (const sx of [-5, 5]) for (const sy of [-19, 19]) {
      S.cyl(sx, sy, 8, 15, 9.5, 9.5, BON, top);
      S.ell(sx, sy, 8, 9.5, 9.5, 6, BON, (x, y, z) => (z > 8 ? null : BON));
    }
    // 中心から生まれる血球
    const cells = [[0, 0, 0, 0], [-4, 7, 8, 1], [5, -8, 16, 0], [3, 12, 24, 0], [-6, -10, 32, 1], [6, 2, 40, 0]];
    for (const c of cells) {
      const u = ((t + c[2]) % 48) / 48;
      const x = c[0] * min(1, u * 2) + sin(u * 9 + c[2]) * 1.2;
      const y = c[1] * min(1, u * 2);
      const z = 15 + u * 29;
      const r = u < 0.2 ? 1.4 + u * 14 : u > 0.86 ? 2.4 : 4.2;
      if (c[3]) {
        S.ell(x, y, z, r, r, r, WBC, (lx, ly, lz) => (hypot(lx - x - r * 0.45, ly - y - r * 0.45, lz - z - r * 0.55) < r * 0.55 ? NUC : WBC));
      } else {
        S.ell(x, y, z, r * 1.1, r * 1.1, r * 0.62, RBC, (lx, ly, lz) => (lz > z && hypot(lx - x, ly - y) < r * 0.45 ? HOLE : RBC));
      }
      if (u < 0.1) {
        for (const d of [[-6, 0], [6, 0], [0, -6], [0, 6]]) S.dot([d[0] * 0.7, d[1] * 0.7, 19], "#ffd0c0", true);
      }
    }
    const k = S.proj(-5, 19 + sin(ph) * 2, 15);
    if (t % 24 < 8) S.spark(k[0], k[1], 2);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return bone_marrow_iso;
},
function(){
const red_light_game_iso = (() => {
  // だるまさんがころんだ　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 55, K = 0.88, TAU = Math.PI * 2;
  const { sin, cos, abs, min, max, round, floor, hypot, sqrt, atan2 } = Math;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (round(c[2]) << 16) | (round(c[1]) << 8) | round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const cache = {};
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  const OUT = C("#251728");

  function Rz(a) { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = hypot(x, y, z); x /= l; y /= l; z /= l;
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
  function ap(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  const stack = [];
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    const bc = world(o.c), pat = o.pat || null;
    const round3 = k === 2 && !pat && o.e[0] === o.e[1] && o.e[1] === o.e[2]; // 模様のない球は回さなくてよい
    prims.push({ k, M: round3 ? null : curM, t: curT, id: prims.length + 1, bc, c: round3 ? bc : o.c, r: o.r, mat: o.mat, pat, pl: o.pl || null, q: o.q || null, e: o.e || null, v: o.v || null });
  }
  function solid(planes, pts, mat, pat) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = min(a, p[0]); d = max(d, p[0]); b = min(b, p[1]); e = max(e, p[1]); c = min(c, p[2]); f = max(f, p[2]);
    }
    add(0, { pl: planes, c: [(a + d) / 2, (b + e) / 2, (c + f) / 2], r: hypot(d - a, e - b, f - c) / 2, mat, pat, v: pts });
  }
  // 凸多角形を ax 方向へ押し出した角柱（頂点の回り順はどちらでもよい）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2, n = pts.length, pl = [];
    let area = 0, mu = 0, mv = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; mu += p[0]; mv += p[1]; }
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = hypot(ex, ey) || 1; ex /= l; ey /= l;
      const s = area >= 0 ? 1 : -1, row = [0, 0, 0, 0];
      row[u] = ey * s; row[v] = -ex * s; row[3] = row[u] * p[0] + row[v] * p[1];
      pl.push(...row);
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0];
    hi[ax] = 1; lo[ax] = -1;
    pl.push(...hi, ...lo);
    const corners = [];
    for (const p of pts) for (const w of [a0, a1]) { const q = [0, 0, 0]; q[u] = p[0]; q[v] = p[1]; q[ax] = w; corners.push(q); }
    solid(pl, corners, mat, pat);
  }
  const S = {
    push(M, pivot, T) { // world = 親( M*(local-pivot) + pivot + T )
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(M, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push([curM, curT]);
      if (curM) { curT = world(t); curM = mul(curM, M); } else { curM = M; curT = t; }
    },
    move(x, y, z) { S.push([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    pop() { const s = stack.pop(); curM = s[0]; curT = s[1]; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? hx : -hx), cy + (i & 2 ? hy : -hy), cz + (i & 4 ? hz : -hz)]);
      add(0, { pl, c: [cx, cy, cz], r: hypot(hx, hy, hz), mat, pat, v });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    conv(v, faces, mat, pat) { // 頂点と面の番号で指定する凸多面体
      const m = [0, 0, 0];
      for (const p of v) { m[0] += p[0] / v.length; m[1] += p[1] / v.length; m[2] += p[2] / v.length; }
      const pl = [];
      for (const f of faces) {
        const a = v[f[0]], b = v[f[1]], c = v[f[2]];
        const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], g = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        let n = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]];
        const l = hypot(n[0], n[1], n[2]) || 1;
        const s = n[0] * (a[0] - m[0]) + n[1] * (a[1] - m[1]) + n[2] * (a[2] - m[2]) < 0 ? -l : l;
        n = [n[0] / s, n[1] / s, n[2] / s];
        pl.push(n[0], n[1], n[2], n[0] * a[0] + n[1] * a[1] + n[2] * a[2]);
      }
      solid(pl, v, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: hypot(max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || max(0.8, min(r0, r1) * 0.7), n = max(1, round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) {
      const w = world([x, y, z]);
      return [round(OX + K * (w[0] - w[1])), round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
    },
    // 画面座標に直接置く効果（輪郭なし）
    scr(x, y, c) { post.push([round(x), round(y), C(c), 1e9]); },
    sline(x0, y0, x1, y1, c) {
      const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.scr(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    spark(x, y, r, c) {
      x = round(x); y = round(y);
      S.scr(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c || "#fff0a0" : "#ffffff";
        S.scr(x - k, y, q); S.scr(x + k, y, q); S.scr(x, y - k, q); S.scr(x, y + k, q);
      }
    },
    // 立体空間に置く点と線。front を指定しなければ手前の立体に隠れる
    dot(p, c, front) { const q = S.proj(p[0], p[1], p[2]); post.push([q[0], q[1], C(c), front ? 1e9 : q[2] + 1.6]); },
    line(a, b, c, front) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = max(1, max(abs(q[0] - p[0]), abs(q[1] - p[1])));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        post.push([round(p[0] + (q[0] - p[0]) * k), round(p[1] + (q[1] - p[1]) * k), C(c), front ? 1e9 : p[2] + (q[2] - p[2]) * k + 1.6]);
      }
    },
    path(pts, c, front) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, front); }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * E;
      if (D < 0 || abs(A) < 1e-9) return false;
      const sq = sqrt(D), sa = min((-B - sq) / A, (-B + sq) / A), sb = max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = sqrt(x * x + y * y + kk * r * kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null; stack.length = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let l = bx - rx, r2 = bx + rx, u = by - ry, d2 = by + ry;
      const M = p.M;
      if (p.v) { // 角柱は頂点の投影から描く範囲を絞る
        l = u = 1e9; r2 = d2 = -1e9;
        for (const c of p.v) {
          let X = c[0], Y = c[1], Z = c[2];
          if (M) { X = M[0] * c[0] + M[1] * c[1] + M[2] * c[2] + p.t[0]; Y = M[3] * c[0] + M[4] * c[1] + M[5] * c[2] + p.t[1]; Z = M[6] * c[0] + M[7] * c[1] + M[8] * c[2] + p.t[2]; }
          const qx = OX + K * (X - Y), qy = OY + K * ((X + Y) * 0.5 - Z);
          l = min(l, qx); r2 = max(r2, qx); u = min(u, qy); d2 = max(d2, qy);
        }
      }
      const xa = max(2, floor(l)), xb = min(size - 3, Math.ceil(r2));
      const ya = max(2, floor(u)), yb = min(size - 3, Math.ceil(d2));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの段差には手前側に濃い線、外周には輪郭を引く
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const WOOD = ramp("#825028"), LEAF = ramp("#2e8a36"), LEAFH = ramp("#56b040", 0.5), SKIN = ramp("#eaa878", 0.5), HAIR = ramp("#4a2c22"), REDC = ramp("#c82e34"), BLUE = ramp("#2c5cb0"), YEL = ramp("#eeb828", 0.5), SOIL = ramp("#b08c60", 0.45), GRASS = ramp("#7ca850", 0.45), DARK = flat("#1e1018"), PINK = flat("#e8746a");

  function kid(S, o) {
    S.move(o.x, o.y, o.z || 0);
    S.push(Rz(o.yaw));
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1, f = o.feet[i];
      S.chain([[0, s * 2.2, 10], [f[0] * 0.5 + 0.6, s * 2.4, (10 + f[1]) * 0.5], [f[0], s * 2.5, f[1] + 1.6]], 2.1, 1.8, o.pants);
      S.ell(f[0] + 1.2, s * 2.5, f[1] + 1.1, 2.8, 1.9, 1.5, o.shoe);
    }
    S.cyl(0, 0, 9.5, 18, 5, 3.6, o.shirt);
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1, h = o.hands[i];
      S.chain([[0, s * 3.8, 16.6], [h[0] * 0.5, s * (3.8 + abs(h[1])) * 0.62 + 0, (16.6 + h[2]) * 0.5 - 1], [h[0], h[1], h[2]]], 1.7, 1.5, o.shirt);
      S.ell(h[0], h[1], h[2], 1.8, 1.8, 1.8, SKIN);
    }
    S.ell(0.4, 0, 23.6, 6.4, 6.4, 6.2, SKIN);
    S.ell(-0.5, 0, 25, 7, 7.2, 6.4, HAIR, (x, y, z) => (x > 1.4 && z < 27.5 - abs(y) * 0.3 ? null : HAIR));
    if (o.face) {
      for (const s of [-1, 1]) {
        S.dot([6.7, s * 2.3, 24.2], "#1e1018"); S.dot([6.7, s * 2.3, 23.2], "#1e1018");
        S.dot([6.3, s * 3.8, 21.8], "#e8746a");
      }
      S.dot([6.6, 0, 20.6], "#8c1c24");
      if (o.open) { S.dot([6.6, 0.8, 20.6], "#8c1c24"); S.dot([6.4, 0.4, 19.8], "#8c1c24"); }
    }
    S.pop();
    S.pop();
  }

  function build(t, S) {
    const ph = t * TAU / N;
    const turned = t >= 26 && t < 44;
    // 地面
    S.box(0, 0, -2.5, 18, 18, 2.5, SOIL, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return SOIL;
      return hypot(x + 11, y - 10) < 9 || (round(x * 3 + y * 7 + 200) % 23 === 0) ? GRASS : SOIL;
    });
    // 木
    S.cyl(-12, 9, 0, 34, 5.2, 4, WOOD, (x, y) => (floor(atan2(y - 9, x + 12) * 4.5 + 20) % 3 === 0 ? HAIR : WOOD));
    S.ell(-12, 9, 1, 7, 7, 2, WOOD);
    const s = sin(ph * 2) * 0.8;
    for (const b of [[-13, 11, 39, 9], [-7, 6, 37, 7], [-16, 14, 36, 6], [-14, 4, 43, 6.5], [-8, 13, 41, 6]]) {
      S.ell(b[0] + s * (b[1] > 8 ? 1 : -0.6), b[1], b[2], b[3], b[3], b[3] * 0.82, LEAF, (x, y, z) => ((round(x * 2 + y * 3 + z * 5) % 11 + 11) % 11 === 0 ? LEAFH : LEAF));
    }
    // 鬼の子
    if (!turned) {
      kid(S, { x: -4.6, y: 8.4, yaw: 2.99, pants: BLUE, shoe: HAIR, shirt: REDC, feet: [[0, 0], [0, 0]], hands: [[6, -2, 24], [6, 2, 24]], face: false });
      if (t % 8 < 4) {
        const q = S.proj(-2, 8, 37);
        S.sline(q[0] + 1, q[1], q[0] + 3, q[1] - 3, "#3a2a6a"); S.sline(q[0] + 4, q[1] + 3, q[0] + 7, q[1] + 2, "#3a2a6a");
      }
    } else {
      kid(S, { x: -3.4, y: 8.4, yaw: 0.35, pants: BLUE, shoe: HAIR, shirt: REDC, feet: [[0, 0], [0, 0]], hands: [[1, -7, 11], [1, 7, 11]], face: true, open: true });
      if (t < 38) {
        const b = t < 29 ? 2 : 0;
        S.ypr(5, 7, [[-6, 40 + b], [-2, 40 + b], [-3, 33 + b], [-5, 33 + b]], YEL);
        S.box(-4, 6, 29.5 + b, 1.6, 1.2, 1.6, YEL);
      }
    }
    // 忍び足の子
    const go = t < 26 ? t / 26 : t < 44 ? 1 : 1 - (t - 44) / 4;
    const step = t < 26 ? sin(t * TAU / 13) : 0;
    const x = 12 - go * 4.5, y = -13 + go * 5;
    if (turned) {
      kid(S, { x, y, yaw: 1.75, pants: HAIR, shoe: REDC, shirt: YEL, feet: [[0, 0], [-6, 7]], hands: [[3, -9, 22], [1, 9, 17]], face: true, open: true });
      const q = S.proj(x + 2, y - 7, 29);
      S.scr(q[0], q[1], "#6ac8ff"); S.scr(q[0], q[1] + 1, "#6ac8ff"); S.scr(q[0] + 1, q[1] + 1, "#b8e8ff");
    } else {
      kid(S, {
        x, y, z: abs(step) * 1.4, yaw: 1.95, pants: HAIR, shoe: REDC, shirt: YEL,
        feet: [[step * 4.5, max(0, step) * 3], [-step * 4.5, max(0, -step) * 3]],
        hands: [[6, -5, 17 + step], [6, 5, 17 - step]], face: true, open: false
      });
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return red_light_game_iso;
},
function(){
const kneeling_chair_iso = (() => {
  // ひざ掛けバランスチェア　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 55, K = 0.91, TAU = Math.PI * 2;
  const { sin, cos, abs, min, max, round, floor, hypot, sqrt, atan2 } = Math;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (round(c[2]) << 16) | (round(c[1]) << 8) | round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const cache = {};
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  const OUT = C("#251728");

  function Rz(a) { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = hypot(x, y, z); x /= l; y /= l; z /= l;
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
  function ap(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  const stack = [];
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    const bc = world(o.c), pat = o.pat || null;
    const round3 = k === 2 && !pat && o.e[0] === o.e[1] && o.e[1] === o.e[2]; // 模様のない球は回さなくてよい
    prims.push({ k, M: round3 ? null : curM, t: curT, id: prims.length + 1, bc, c: round3 ? bc : o.c, r: o.r, mat: o.mat, pat, pl: o.pl || null, q: o.q || null, e: o.e || null, v: o.v || null });
  }
  function solid(planes, pts, mat, pat) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = min(a, p[0]); d = max(d, p[0]); b = min(b, p[1]); e = max(e, p[1]); c = min(c, p[2]); f = max(f, p[2]);
    }
    add(0, { pl: planes, c: [(a + d) / 2, (b + e) / 2, (c + f) / 2], r: hypot(d - a, e - b, f - c) / 2, mat, pat, v: pts });
  }
  // 凸多角形を ax 方向へ押し出した角柱（頂点の回り順はどちらでもよい）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2, n = pts.length, pl = [];
    let area = 0, mu = 0, mv = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; mu += p[0]; mv += p[1]; }
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = hypot(ex, ey) || 1; ex /= l; ey /= l;
      const s = area >= 0 ? 1 : -1, row = [0, 0, 0, 0];
      row[u] = ey * s; row[v] = -ex * s; row[3] = row[u] * p[0] + row[v] * p[1];
      pl.push(...row);
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0];
    hi[ax] = 1; lo[ax] = -1;
    pl.push(...hi, ...lo);
    const corners = [];
    for (const p of pts) for (const w of [a0, a1]) { const q = [0, 0, 0]; q[u] = p[0]; q[v] = p[1]; q[ax] = w; corners.push(q); }
    solid(pl, corners, mat, pat);
  }
  const S = {
    push(M, pivot, T) { // world = 親( M*(local-pivot) + pivot + T )
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(M, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push([curM, curT]);
      if (curM) { curT = world(t); curM = mul(curM, M); } else { curM = M; curT = t; }
    },
    move(x, y, z) { S.push([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    pop() { const s = stack.pop(); curM = s[0]; curT = s[1]; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? hx : -hx), cy + (i & 2 ? hy : -hy), cz + (i & 4 ? hz : -hz)]);
      add(0, { pl, c: [cx, cy, cz], r: hypot(hx, hy, hz), mat, pat, v });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    conv(v, faces, mat, pat) { // 頂点と面の番号で指定する凸多面体
      const m = [0, 0, 0];
      for (const p of v) { m[0] += p[0] / v.length; m[1] += p[1] / v.length; m[2] += p[2] / v.length; }
      const pl = [];
      for (const f of faces) {
        const a = v[f[0]], b = v[f[1]], c = v[f[2]];
        const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], g = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        let n = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]];
        const l = hypot(n[0], n[1], n[2]) || 1;
        const s = n[0] * (a[0] - m[0]) + n[1] * (a[1] - m[1]) + n[2] * (a[2] - m[2]) < 0 ? -l : l;
        n = [n[0] / s, n[1] / s, n[2] / s];
        pl.push(n[0], n[1], n[2], n[0] * a[0] + n[1] * a[1] + n[2] * a[2]);
      }
      solid(pl, v, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: hypot(max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || max(0.8, min(r0, r1) * 0.7), n = max(1, round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) {
      const w = world([x, y, z]);
      return [round(OX + K * (w[0] - w[1])), round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
    },
    // 画面座標に直接置く効果（輪郭なし）
    scr(x, y, c) { post.push([round(x), round(y), C(c), 1e9]); },
    sline(x0, y0, x1, y1, c) {
      const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.scr(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    spark(x, y, r, c) {
      x = round(x); y = round(y);
      S.scr(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c || "#fff0a0" : "#ffffff";
        S.scr(x - k, y, q); S.scr(x + k, y, q); S.scr(x, y - k, q); S.scr(x, y + k, q);
      }
    },
    // 立体空間に置く点と線。front を指定しなければ手前の立体に隠れる
    dot(p, c, front) { const q = S.proj(p[0], p[1], p[2]); post.push([q[0], q[1], C(c), front ? 1e9 : q[2] + 1.6]); },
    line(a, b, c, front) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = max(1, max(abs(q[0] - p[0]), abs(q[1] - p[1])));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        post.push([round(p[0] + (q[0] - p[0]) * k), round(p[1] + (q[1] - p[1]) * k), C(c), front ? 1e9 : p[2] + (q[2] - p[2]) * k + 1.6]);
      }
    },
    path(pts, c, front) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, front); }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * E;
      if (D < 0 || abs(A) < 1e-9) return false;
      const sq = sqrt(D), sa = min((-B - sq) / A, (-B + sq) / A), sb = max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = sqrt(x * x + y * y + kk * r * kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null; stack.length = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let l = bx - rx, r2 = bx + rx, u = by - ry, d2 = by + ry;
      const M = p.M;
      if (p.v) { // 角柱は頂点の投影から描く範囲を絞る
        l = u = 1e9; r2 = d2 = -1e9;
        for (const c of p.v) {
          let X = c[0], Y = c[1], Z = c[2];
          if (M) { X = M[0] * c[0] + M[1] * c[1] + M[2] * c[2] + p.t[0]; Y = M[3] * c[0] + M[4] * c[1] + M[5] * c[2] + p.t[1]; Z = M[6] * c[0] + M[7] * c[1] + M[8] * c[2] + p.t[2]; }
          const qx = OX + K * (X - Y), qy = OY + K * ((X + Y) * 0.5 - Z);
          l = min(l, qx); r2 = max(r2, qx); u = min(u, qy); d2 = max(d2, qy);
        }
      }
      const xa = max(2, floor(l)), xb = min(size - 3, Math.ceil(r2));
      const ya = max(2, floor(u)), yb = min(size - 3, Math.ceil(d2));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの段差には手前側に濃い線、外周には輪郭を引く
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const WOOD = ramp("#c07a34"), PAD = ramp("#2a7e8c"), PADS = ramp("#174a5c"), BOLT = ramp("#c0c0cc", 0.5), SHD = ramp("#8a92b0", 0.3);

  function cushion(S, c, hx, hy, ang) {
    S.push(Rx(ang), c);
    S.box(c[0], c[1], c[2] - 1.8, hx, hy, 1.2, WOOD);
    S.box(c[0], c[1], c[2] + 0.8, hx, hy, 1.6, PAD);
    S.box(c[0], c[1], c[2] + 2.8, hx - 1.4, hy - 1.4, 0.7, PAD, (x, y) => (hypot(abs(x - c[0]) - 4, y - c[1]) < 1.1 ? PADS : PAD));
    S.pop();
  }

  function build(t, S) {
    const ph = t * TAU / N;
    const a = 0.12 * sin(ph);
    S.push(Rx(a), [0, 0, 26], [0, -a * 8, 0]);
    for (const x of [-10, 10]) {
      const run = [];
      for (let y = -21; y <= 21.1; y += 3.5) run.push([x, y, 1.8 + (y / 21) * (y / 21) * 7]);
      S.chain(run, 2.1, 2.1, WOOD, null, 1.5);
      // 曲げ木の脚
      S.chain([[x, 12, 4], [x, 4, 9], [x, -4, 17], [x, -10, 25], [x, -12, 29]], 1.9, 1.9, WOOD, null, 1.5);
      S.chain([[x, -9, 3], [x, -2, 8], [x, 6, 11], [x, 15, 14]], 1.9, 1.9, WOOD, null, 1.5);
      S.ell(x + 1.9, -4, 16.4, 1, 1, 1, BOLT);
      S.ell(x + 1.9, 6, 11.2, 1, 1, 1, BOLT);
    }
    S.chain([[-10, -5, 17], [10, -5, 17]], 1.5, 1.5, WOOD);
    S.chain([[-10, 10, 5], [10, 10, 5]], 1.5, 1.5, WOOD);
    cushion(S, [0, -10, 31], 12.5, 9, -0.24);
    cushion(S, [0, 15, 16], 12.5, 6.5, -0.42);
    S.pop();
    if (abs(a) > 0.085) {
      const s = a > 0 ? 1 : -1;
      for (let k = 0; k < 2; k++) {
        const c = S.proj(0, -s * 22, 3 + k * 5);
        const d = -s;
        S.sline(c[0] - d * (10 + k * 2), c[1] + 4, c[0] - d * (6 + k * 2), c[1] + 8, "#8c9cc0");
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return kneeling_chair_iso;
}
]);
