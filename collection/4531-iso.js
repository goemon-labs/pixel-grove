window.pixelBatch("4531-iso",[
function(){
const esign_pad_iso = (() => {
  // 電子署名パッド　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 2次元の凸多角形の辺から平面を作る。ax: 0=xy 1=xz 2=yz
  function planes2(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function solid(pl, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function circle(cx, cy, r, n) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に回してから move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const b = [];
      for (const p of pts) b.push([p[0], p[1], z0], [p[0], p[1], z1]);
      solid(planes2(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), b, mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の厚みを持つ板（pts は xz）
      const b = [];
      for (const p of pts) b.push([p[0], y0, p[1]], [p[0], y1, p[1]]);
      solid(planes2(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), b, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // 横(x)方向の厚みを持つ板（pts は yz）
      const b = [];
      for (const p of pts) b.push([x0, p[0], p[1]], [x1, p[0], p[1]]);
      solid(planes2(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), b, mat, pat);
    },
    hull(side, sec, mat, pat) { // 側面形(yz)と断面形(xz)の重なり＝角を落とした塊
      const b = [];
      for (const p of side) for (const q of sec) b.push([q[0], p[0], p[1]]);
      solid(planes2(side, 2).concat(planes2(sec, 1)), b, mat, pat);
    },
    pyr(cx, cy, z0, hx, hy, h, mat, pat) { // 四角すい（屋根）
      const a = Math.hypot(h, hx), b = Math.hypot(h, hy);
      const pl = [h / a, 0, hx / a, (h * cx + hx * (z0 + h)) / a, -h / a, 0, hx / a, (-h * cx + hx * (z0 + h)) / a,
        0, h / b, hy / b, (h * cy + hy * (z0 + h)) / b, 0, -h / b, hy / b, (-h * cy + hy * (z0 + h)) / b, 0, 0, -1, -z0];
      solid(pl, [[cx - hx, cy - hy, z0], [cx + hx, cy + hy, z0 + h]], mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒。模様関数の lz は a からの距離
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      let d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
      const L = Math.hypot(d[0], d[1], d[2]) || 1;
      d = d.map(v => v / L);
      let u = Math.abs(d[2]) > 0.95 ? [d[2], 0, -d[0]] : [-d[1], d[0], 0];
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = u.map(v => v / ul);
      const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
      const M0 = curM, T0 = curT;
      curM = [u[0], w[0], d[0], u[1], w[1], d[1], u[2], w[2], d[2]]; curT = A;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = M0; curT = T0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（枝・しっぽ・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(1, r0 * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    ring(cx, cy, z0, z1, r0, r1, n, mat, pat) { // 輪の壁
      const p = circle(cx, cy, r0, n), q = circle(cx, cy, r1, n);
      for (let i = 0; i < n; i++) S.vpr(z0, z1, [p[i], q[i], q[(i + 1) % n], p[(i + 1) % n]], mat, pat);
    },
    circle,
    dot(x, y, z, c, bias) { // 立体の手前にあるときだけ1点を描く
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[2], bias === undefined ? 1.5 : bias, 0]);
    },
    ln(a, b, c, bias) {
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * 1.5 * Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2])));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        post.push([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k, c[2], bias === undefined ? 1.5 : bias, 0]);
      }
    },
    star(x, y, z, r, c) { // きらめき（常に手前に描く）
      if (r < 0) return;
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[3], 1e9, r]);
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t);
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
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = Math.floor(OX + K * (q[0] - q[1])), y = Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2]));
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const r = q[5];
      if (!r) {
        if (q[0] + q[1] + q[2] + q[4] >= dep[y * size + x]) put(x, y, q[3]);
        continue;
      }
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? q[3] : 0xffffffff;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = 0.663, OX = 40, OY = 45.639;

  const body = ramp("#c8cddc"), white = ramp("#f4f6fc", 0.3), screen = flat("#ffffff"), gray = flat("#b9bfd2"), mid = flat("#565b78");
  const ink = flat("#2653a8"), ink2 = flat("#2f88d8"), green = ramp("#2fa84a"), greenHi = ramp("#74c850"), pen = ramp("#2653a8"), metal = ramp("#b9bfd2"), spk = flat("#74c850");
  function build(t) {
    const f = (t + 33) % N;
    S.box(0, 0, 4, 29, 22, 4, body, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > 6 ? white : body;
      const ex = Math.max(0, Math.abs(x) - 24), ey = Math.max(0, Math.abs(y) - 17);
      if (Math.abs(x) > 26 || Math.abs(y) > 19 || Math.hypot(ex, ey) > 2.5) return white;
      if (y > 12 && y < 13.6 && ((x + 100) | 0) % 5 < 3 && Math.abs(x) < 21) return gray;
      return screen;
    });
    const z = 8.4;
    S.ln([-23, 5, z], [-19, 10, z], mid, 3); S.ln([-19, 5, z], [-23, 10, z], mid, 3);
    const pts = [[18, 36], [23, 25], [27, 23], [25, 30], [22, 37], [27, 33], [31, 28], [32, 34], [36, 33], [37, 27], [38, 35], [41, 34], [43, 30], [46, 31]];
    const path = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let k = 0; k < 8; k++) {
        const s = k / 8;
        const cr = j => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * s + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * s * s + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * s * s * s);
        path.push([(cr(0) - 33) * 1.35, (cr(1) - 31) * 1.45]);
      }
    }
    const n = Math.max(1, Math.floor(Math.min(1, f / 28) * (path.length - 1)));
    for (let i = 0; i < n; i++) {
      const p = path[i], q = path[i + 1];
      S.ln([p[0], p[1], z], [q[0], q[1], z], ink, 3);
      S.ln([p[0] + 0.7, p[1] + 0.7, z], [q[0] + 0.7, q[1] + 0.7, z], ink2, 3);
    }
    const tip = path[n], lift = f > 28 ? Math.min(5, f - 28) : 0;
    const a = [tip[0], tip[1], 8.5 + lift], at = k => [a[0] + k * 0.35, a[1] - k * 0.55, a[2] + k * 0.76];
    S.rod(at(0), at(5), 0.5, 2.8, metal);
    S.rod(at(5), at(22), 2.8, 2.8, pen, (x, y, l) => (l > 13 ? metal : pen));
    S.ell(at(22)[0], at(22)[1], at(22)[2], 2.8, 2.8, 2.8, metal);
    if (f >= 31 && f < 46) {
      const k = f - 31, r = k < 2 ? 5 : k < 4 ? 10 : 8.5;
      const cx = 28, cy = 18, cz = 9 + r;
      // 画面手前を向く丸い確認印（厚みあり）
      S.xf(Rz(-0.45), [cx, cy, 0]);
      S.fpr(cy - 2, cy + 2, circle(cx, cz, r, 16), green, (x, y, zz, nx, ny) => (ny > 0.5 && Math.hypot(x - cx, zz - cz) < r - 2 ? greenHi : green));
      if (k >= 2) {
        for (const o of [-0.7, 0, 0.7]) {
          S.ln([cx - 6, cy + 2.4, cz + 1 + o], [cx - 2, cy + 2.4, cz - 3.5 + o], screen, 4);
          S.ln([cx - 2, cy + 2.4, cz - 3.5 + o], [cx + 6, cy + 2.4, cz + 4.5 + o], screen, 4);
        }
      }
      S.xf();
      if (k < 9) {
        for (let i = 0; i < 8; i++) {
          const u = i / 8 * TAU, d = r + 3 + k * 0.5;
          S.dot(cx + Math.cos(u) * d * 0.7, cy - Math.cos(u) * d * 0.7, cz + Math.sin(u) * d, spk, 99);
        }
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return esign_pad_iso;
},
function(){
const gingerbread_man_iso = (() => {
  // ジンジャーブレッドマン　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 2次元の凸多角形の辺から平面を作る。ax: 0=xy 1=xz 2=yz
  function planes2(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function solid(pl, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function circle(cx, cy, r, n) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に回してから move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const b = [];
      for (const p of pts) b.push([p[0], p[1], z0], [p[0], p[1], z1]);
      solid(planes2(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), b, mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の厚みを持つ板（pts は xz）
      const b = [];
      for (const p of pts) b.push([p[0], y0, p[1]], [p[0], y1, p[1]]);
      solid(planes2(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), b, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // 横(x)方向の厚みを持つ板（pts は yz）
      const b = [];
      for (const p of pts) b.push([x0, p[0], p[1]], [x1, p[0], p[1]]);
      solid(planes2(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), b, mat, pat);
    },
    hull(side, sec, mat, pat) { // 側面形(yz)と断面形(xz)の重なり＝角を落とした塊
      const b = [];
      for (const p of side) for (const q of sec) b.push([q[0], p[0], p[1]]);
      solid(planes2(side, 2).concat(planes2(sec, 1)), b, mat, pat);
    },
    pyr(cx, cy, z0, hx, hy, h, mat, pat) { // 四角すい（屋根）
      const a = Math.hypot(h, hx), b = Math.hypot(h, hy);
      const pl = [h / a, 0, hx / a, (h * cx + hx * (z0 + h)) / a, -h / a, 0, hx / a, (-h * cx + hx * (z0 + h)) / a,
        0, h / b, hy / b, (h * cy + hy * (z0 + h)) / b, 0, -h / b, hy / b, (-h * cy + hy * (z0 + h)) / b, 0, 0, -1, -z0];
      solid(pl, [[cx - hx, cy - hy, z0], [cx + hx, cy + hy, z0 + h]], mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒。模様関数の lz は a からの距離
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      let d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
      const L = Math.hypot(d[0], d[1], d[2]) || 1;
      d = d.map(v => v / L);
      let u = Math.abs(d[2]) > 0.95 ? [d[2], 0, -d[0]] : [-d[1], d[0], 0];
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = u.map(v => v / ul);
      const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
      const M0 = curM, T0 = curT;
      curM = [u[0], w[0], d[0], u[1], w[1], d[1], u[2], w[2], d[2]]; curT = A;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = M0; curT = T0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（枝・しっぽ・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(1, r0 * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    ring(cx, cy, z0, z1, r0, r1, n, mat, pat) { // 輪の壁
      const p = circle(cx, cy, r0, n), q = circle(cx, cy, r1, n);
      for (let i = 0; i < n; i++) S.vpr(z0, z1, [p[i], q[i], q[(i + 1) % n], p[(i + 1) % n]], mat, pat);
    },
    circle,
    dot(x, y, z, c, bias) { // 立体の手前にあるときだけ1点を描く
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[2], bias === undefined ? 1.5 : bias, 0]);
    },
    ln(a, b, c, bias) {
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * 1.5 * Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2])));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        post.push([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k, c[2], bias === undefined ? 1.5 : bias, 0]);
      }
    },
    star(x, y, z, r, c) { // きらめき（常に手前に描く）
      if (r < 0) return;
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[3], 1e9, r]);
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t);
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
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = Math.floor(OX + K * (q[0] - q[1])), y = Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2]));
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const r = q[5];
      if (!r) {
        if (q[0] + q[1] + q[2] + q[4] >= dep[y * size + x]) put(x, y, q[3]);
        continue;
      }
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? q[3] : 0xffffffff;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = 0.802, OX = 40, OY = 62.465;

  const dough = ramp("#c9803c"), doughD = ramp("#a55a28"), icing = flat("#ffffff"), eye = ramp("#2a1c2c"), cheek = flat("#ec5a50");
  const red = ramp("#d02432"), green = ramp("#3aa04a"), shadow = flat("#c9a98f"), spk = flat("#ffe878");
  function cap2(x0, z0, x1, z1, r0, r1) {
    const a = Math.atan2(z1 - z0, x1 - x0), p = [];
    for (let i = 0; i <= 6; i++) { const b = a + Math.PI / 2 + i / 6 * Math.PI; p.push([x0 + Math.cos(b) * r0, z0 + Math.sin(b) * r0]); }
    for (let i = 0; i <= 6; i++) { const b = a - Math.PI / 2 + i / 6 * Math.PI; p.push([x1 + Math.cos(b) * r1, z1 + Math.sin(b) * r1]); }
    return p;
  }
  function stripe(x, z, dx, dz) { // 手足の先の波形の砂糖がけ
    let prev = null;
    for (let i = -5; i <= 5; i++) {
      const w = i % 2 ? 0.8 : -0.8;
      const p = [x - dz * i * 0.85 + dx * w, 5.4, z + dx * i * 0.85 + dz * w];
      if (prev) S.ln(prev, p, icing, 3);
      prev = p;
    }
  }
  function build(t) {
    const ph = t * TAU / N, hop = Math.abs(Math.sin(ph * 2)), y = hop * 5, wave = Math.sin(ph * 4) * 4.5;
    const front = (x, yy, z, nx, ny) => (ny > 0.5 ? dough : doughD);
    S.fpr(-5, 5, cap2(-4, 20 + y, -13, 6 + y * 0.6, 6.5, 6), dough, front);
    S.fpr(-5, 5, cap2(4, 20 + y, 13, 6 + y * 0.6, 6.5, 6), dough, front);
    S.fpr(-5, 5, cap2(-6, 30 + y, -22, 31 + y + wave, 5.6, 5.2), dough, front);
    S.fpr(-5, 5, cap2(6, 30 + y, 22, 31 + y - wave, 5.6, 5.2), dough, front);
    S.fpr(-5, 5, cap2(0, 29 + y, 0, 21 + y, 10.5, 11), dough, front);
    S.fpr(-5.2, 5.2, circle(0, 47 + y, 14, 18), dough, front);
    stripe(-11.5, 8 + y * 0.6, -0.55, -0.83);
    stripe(11.5, 8 + y * 0.6, 0.55, -0.83);
    stripe(-20, 30.8 + y + wave * 0.9, -1, 0);
    stripe(20, 30.8 + y - wave * 0.9, 1, 0);
    for (const ex of [-5.5, 5.5]) {
      S.ell(ex, 5.4, 49 + y, 2.2, 1.2, 2.8, eye);
      S.dot(ex - 1, 7, 50.5 + y, icing, 4);
      S.ell(ex * 1.7, 5.1, 43.5 + y, 2.4, 0.9, 1.6, ramp("#ec5a50"));
    }
    for (let x = -5; x <= 4.6; x += 1.2) S.ln([x, 5.6, 41.5 + y + x * x * 0.14], [x + 1.2, 5.6, 41.5 + y + (x + 1.2) * (x + 1.2) * 0.14], icing, 3);
    for (let x = -8; x < 8; x += 2) S.ln([x, 5.6, 56.5 + y + ((x / 2 + 40) % 2 ? 1.6 : 0)], [x + 2, 5.6, 56.5 + y + ((x / 2 + 41) % 2 ? 1.6 : 0)], icing, 3);
    S.fpr(5, 7, [[0, 34 + y], [-7, 38 + y], [-7, 30 + y]], green);
    S.fpr(5, 7, [[0, 34 + y], [7, 38 + y], [7, 30 + y]], green);
    S.ell(0, 7, 34 + y, 2.4, 1.8, 2.4, green);
    S.ell(0, 5.8, 26.5 + y, 3, 2, 3, red);
    S.ell(0, 5.8, 19 + y, 3, 2, 3, green);
    S.dot(-1, 9, 27.5 + y, icing, 6);
    if (hop < 0.5) {
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) S.dot(s * (20 + i), 4, 0.5, shadow, 0);
    }
    S.star(-24, 2, 56, t % 24 < 10 ? 2 : -1, spk);
    S.star(24, -2, 52, (t + 12) % 24 < 10 ? 2 : -1, spk);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return gingerbread_man_iso;
},
function(){
const sperm_whale_iso = (() => {
  // マッコウクジラ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 2次元の凸多角形の辺から平面を作る。ax: 0=xy 1=xz 2=yz
  function planes2(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function solid(pl, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function circle(cx, cy, r, n) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に回してから move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const b = [];
      for (const p of pts) b.push([p[0], p[1], z0], [p[0], p[1], z1]);
      solid(planes2(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), b, mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の厚みを持つ板（pts は xz）
      const b = [];
      for (const p of pts) b.push([p[0], y0, p[1]], [p[0], y1, p[1]]);
      solid(planes2(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), b, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // 横(x)方向の厚みを持つ板（pts は yz）
      const b = [];
      for (const p of pts) b.push([x0, p[0], p[1]], [x1, p[0], p[1]]);
      solid(planes2(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), b, mat, pat);
    },
    hull(side, sec, mat, pat) { // 側面形(yz)と断面形(xz)の重なり＝角を落とした塊
      const b = [];
      for (const p of side) for (const q of sec) b.push([q[0], p[0], p[1]]);
      solid(planes2(side, 2).concat(planes2(sec, 1)), b, mat, pat);
    },
    pyr(cx, cy, z0, hx, hy, h, mat, pat) { // 四角すい（屋根）
      const a = Math.hypot(h, hx), b = Math.hypot(h, hy);
      const pl = [h / a, 0, hx / a, (h * cx + hx * (z0 + h)) / a, -h / a, 0, hx / a, (-h * cx + hx * (z0 + h)) / a,
        0, h / b, hy / b, (h * cy + hy * (z0 + h)) / b, 0, -h / b, hy / b, (-h * cy + hy * (z0 + h)) / b, 0, 0, -1, -z0];
      solid(pl, [[cx - hx, cy - hy, z0], [cx + hx, cy + hy, z0 + h]], mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒。模様関数の lz は a からの距離
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      let d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
      const L = Math.hypot(d[0], d[1], d[2]) || 1;
      d = d.map(v => v / L);
      let u = Math.abs(d[2]) > 0.95 ? [d[2], 0, -d[0]] : [-d[1], d[0], 0];
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = u.map(v => v / ul);
      const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
      const M0 = curM, T0 = curT;
      curM = [u[0], w[0], d[0], u[1], w[1], d[1], u[2], w[2], d[2]]; curT = A;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = M0; curT = T0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（枝・しっぽ・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(1, r0 * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    ring(cx, cy, z0, z1, r0, r1, n, mat, pat) { // 輪の壁
      const p = circle(cx, cy, r0, n), q = circle(cx, cy, r1, n);
      for (let i = 0; i < n; i++) S.vpr(z0, z1, [p[i], q[i], q[(i + 1) % n], p[(i + 1) % n]], mat, pat);
    },
    circle,
    dot(x, y, z, c, bias) { // 立体の手前にあるときだけ1点を描く
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[2], bias === undefined ? 1.5 : bias, 0]);
    },
    ln(a, b, c, bias) {
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * 1.5 * Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2])));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        post.push([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k, c[2], bias === undefined ? 1.5 : bias, 0]);
      }
    },
    star(x, y, z, r, c) { // きらめき（常に手前に描く）
      if (r < 0) return;
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[3], 1e9, r]);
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t);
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
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = Math.floor(OX + K * (q[0] - q[1])), y = Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2]));
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const r = q[5];
      if (!r) {
        if (q[0] + q[1] + q[2] + q[4] >= dep[y * size + x]) put(x, y, q[3]);
        continue;
      }
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? q[3] : 0xffffffff;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = 0.616, OX = 36.304, OY = 51.397;

  const skin = ramp("#5c6488"), back = ramp("#7a82a4"), belly = ramp("#c9a98f"), jaw = ramp("#8c93b0"), dk = ramp("#474e70");
  const white = flat("#ffffff"), pink = flat("#ff9a8a"), eye = flat("#171120"), sp = flat("#b8ecff"), sp2 = flat("#63bdf0");
  function build(t) {
    const ph = t * TAU / N, b = Math.sin(ph), tail = Math.sin(ph * 2) * 6;
    const z = 18 + b;
    const hide = (x, y, zz) => {
      if (zz > z + 9) return back;
      if (zz < z - 9) return jaw;
      if (((y * 0.45 + zz * 0.2 + 40) | 0) % 6 === 0 && zz > z - 4 && zz < z + 5 && y < 8) return dk;
      return skin;
    };
    // 四角く大きな頭
    S.hull([[-6, z - 9], [4, z - 7], [31, z - 6], [34, z - 2], [34, z + 11], [30, z + 14], [6, z + 15], [-6, z + 10]],
      [[-11, z - 5], [-7, z - 10], [7, z - 10], [11, z - 5], [11, z + 10], [7, z + 16], [-7, z + 16], [-11, z + 10]], skin, hide);
    S.ell(0, -3, z + 1, 10.5, 12, 11.5, skin, hide);
    // 胴から尾へ
    S.chain([[0, -8, z + 1], [0, -20, z + 1], [0, -28, z + 2 + tail * 0.45], [0, -35, z + 4 + tail]], 10, 3, skin, hide);
    const tz = z + 4 + tail;
    for (const s of [-1, 1]) {
      S.vpr(tz - 1.5, tz + 1.5, [[0, -33], [s * 7, -37], [s * 15, -46], [s * 6, -43], [0, -40]], back);
      S.ell(s * 3, -38, tz, 3.5, 3.5, 2, back);
    }
    // 下あご
    const open = (Math.sin(ph * 2 - 1) + 1) * 2.2;
    S.rod([2, 4, z - 11], [2, 34, z - 14 - open * 1.4], 3.8, 2.4, belly);
    for (let y = 10; y < 30; y += 3.5) {
      const zz = z - 7.6 - (open * 1.4 + 3) * (y - 4) / 30;
      S.rod([6, y, zz - 1], [6, y, zz + 2], 0.9, 0.3, ramp("#ffffff", 0.2));
    }
    // 目と胸びれ
    S.ell(11.4, 9, z - 1, 1.6, 3.4, 3.4, ramp("#ffffff", 0.2));
    S.ell(12.4, 9.6, z - 1, 1.4, 2.4, 2.4, ramp("#251728"));
    S.dot(15, 9, z + 0.4, white, 6);
    S.ell(10.8, 14, z - 2.5, 0.8, 2.2, 1.2, ramp("#ff9a8a"));
    S.rod([9, 2, z - 6], [18, -7, z - 14 + tail * 0.3], 3.5, 1.5, back);
    S.ell(0, 27, z + 15, 2.6, 1.6, 1, eye);
    // 斜めの潮吹き
    const u0 = ((t + 9) % 24) / 24, len = Math.min(1, u0 * 2.2);
    if (u0 < 0.85) {
      for (let k = 0; k < 18; k++) {
        const u = k / 18 * len, y = 28 + u * 13, zz = z + 16 + u * 17, w = u * 4.5;
        S.dot(0, y, zz, sp2, 99); S.dot(0, y + 1.2, zz, sp, 99);
        S.dot(w, y, zz, sp2, 99); S.dot(-w, y, zz, sp2, 99);
        S.dot(w, y, zz - 1.4, sp, 99); S.dot(-w, y, zz - 1.4, sp, 99);
        if (k % 3 === 0) S.dot(0, y, zz + 1.5, sp2, 99);
      }
      if (len >= 1) {
        for (const q of [[-7, 1, 1], [7, 2, -1], [-3, 5, 3], [3, -2, 4], [0, 6, -2]]) S.star(q[0], 41 + q[1], z + 33 + q[2] - (u0 - 0.45) * 14, 1, sp2);
      }
    }
    for (let k = 0; k < 5; k++) {
      const u = (t / N + k / 5) % 1;
      const y = -36 + k * 15;
      S.dot(13, y, z - 18 + u * 7, sp, 9); S.dot(14, y - 1, z - 18 + u * 7, sp2, 9);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return sperm_whale_iso;
},
function(){
const byakko_iso = (() => {
  // 白虎の神獣　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 2次元の凸多角形の辺から平面を作る。ax: 0=xy 1=xz 2=yz
  function planes2(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function solid(pl, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function circle(cx, cy, r, n) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に回してから move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const b = [];
      for (const p of pts) b.push([p[0], p[1], z0], [p[0], p[1], z1]);
      solid(planes2(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), b, mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の厚みを持つ板（pts は xz）
      const b = [];
      for (const p of pts) b.push([p[0], y0, p[1]], [p[0], y1, p[1]]);
      solid(planes2(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), b, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // 横(x)方向の厚みを持つ板（pts は yz）
      const b = [];
      for (const p of pts) b.push([x0, p[0], p[1]], [x1, p[0], p[1]]);
      solid(planes2(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), b, mat, pat);
    },
    hull(side, sec, mat, pat) { // 側面形(yz)と断面形(xz)の重なり＝角を落とした塊
      const b = [];
      for (const p of side) for (const q of sec) b.push([q[0], p[0], p[1]]);
      solid(planes2(side, 2).concat(planes2(sec, 1)), b, mat, pat);
    },
    pyr(cx, cy, z0, hx, hy, h, mat, pat) { // 四角すい（屋根）
      const a = Math.hypot(h, hx), b = Math.hypot(h, hy);
      const pl = [h / a, 0, hx / a, (h * cx + hx * (z0 + h)) / a, -h / a, 0, hx / a, (-h * cx + hx * (z0 + h)) / a,
        0, h / b, hy / b, (h * cy + hy * (z0 + h)) / b, 0, -h / b, hy / b, (-h * cy + hy * (z0 + h)) / b, 0, 0, -1, -z0];
      solid(pl, [[cx - hx, cy - hy, z0], [cx + hx, cy + hy, z0 + h]], mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒。模様関数の lz は a からの距離
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      let d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
      const L = Math.hypot(d[0], d[1], d[2]) || 1;
      d = d.map(v => v / L);
      let u = Math.abs(d[2]) > 0.95 ? [d[2], 0, -d[0]] : [-d[1], d[0], 0];
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = u.map(v => v / ul);
      const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
      const M0 = curM, T0 = curT;
      curM = [u[0], w[0], d[0], u[1], w[1], d[1], u[2], w[2], d[2]]; curT = A;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = M0; curT = T0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（枝・しっぽ・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(1, r0 * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    ring(cx, cy, z0, z1, r0, r1, n, mat, pat) { // 輪の壁
      const p = circle(cx, cy, r0, n), q = circle(cx, cy, r1, n);
      for (let i = 0; i < n; i++) S.vpr(z0, z1, [p[i], q[i], q[(i + 1) % n], p[(i + 1) % n]], mat, pat);
    },
    circle,
    dot(x, y, z, c, bias) { // 立体の手前にあるときだけ1点を描く
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[2], bias === undefined ? 1.5 : bias, 0]);
    },
    ln(a, b, c, bias) {
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * 1.5 * Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2])));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        post.push([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k, c[2], bias === undefined ? 1.5 : bias, 0]);
      }
    },
    star(x, y, z, r, c) { // きらめき（常に手前に描く）
      if (r < 0) return;
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[3], 1e9, r]);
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t);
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
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = Math.floor(OX + K * (q[0] - q[1])), y = Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2]));
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const r = q[5];
      if (!r) {
        if (q[0] + q[1] + q[2] + q[4] >= dep[y * size + x]) put(x, y, q[3]);
        continue;
      }
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? q[3] : 0xffffffff;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = 0.784, OX = 37.648, OY = 58.818;

  const fur = ramp("#eef0f8", 0.38), furD = ramp("#c4c9dc", 0.45), stripe = ramp("#6c7494"), pink = ramp("#ff9a8a"), eyeW = ramp("#ffc92a", 0.4);
  const black = flat("#251728"), mouth = flat("#6e0f1e"), tongue = flat("#ec3d3c"), white = flat("#ffffff"), claw = flat("#858ca6");
  const wind = flat("#b4fbe8"), wind2 = flat("#2fc0b4"), cloud = ramp("#cfe8ff", 0.35);
  function puff(x, y, z, r) {
    S.ell(x, y, z, r, r, r * 0.75, cloud);
    S.ell(x + r * 0.9, y - r * 0.7, z - 0.5, r * 0.65, r * 0.65, r * 0.55, cloud);
    S.ell(x - r * 0.7, y + r * 0.9, z - 0.5, r * 0.65, r * 0.65, r * 0.55, cloud);
  }
  function build(t) {
    const ph = t * TAU / N, br = Math.sin(ph), roar = (Math.sin(ph * 2) + 1) / 2, step = Math.max(0, Math.sin(ph * 2)) * 6;
    const bands = base => (x, y, z) => {
      const v = y * 0.55 + Math.abs(x) * 0.12 + Math.sin(z * 0.35) * 1.4;
      return z > 20 && v - Math.floor(v / 3.8) * 3.8 < 1.1 ? stripe : base;
    };
    // 旋風
    for (let k = 0; k < 3; k++) {
      for (let i = 0; i < 26; i++) {
        const a = ph * 2 + k * TAU / 3 + i * 0.08, r = 31 - k * 3;
        S.dot(Math.cos(a) * r, Math.sin(a) * r - 3, 10 + k * 13 + i * 0.15, i > 17 ? wind : wind2, 3);
      }
    }
    // 尾
    const sw = Math.sin(ph) * 4;
    const tl = [[0, -20, 22], [1, -29, 27], [2 + sw * 0.5, -31, 37], [sw, -26, 46]];
    S.chain(tl, 3.8, 2.8, fur, (x, y, z) => ((z + y * 0.4 + 100) % 7 < 2.6 ? stripe : fur));
    // 後ろ脚と胴
    for (const s of [-1, 1]) {
      S.ell(s * 8, -14, 17, 5.5, 8, 9, fur, bands(fur));
      S.rod([s * 9, -14, 14], [s * 9, -11, 4], 4, 3.4, fur);
      S.ell(s * 9, -8, 3.2, 4, 5.5, 3, fur);
    }
    S.ell(0, -9, 21 + br, 11, 16, 10.5, fur, bands(fur));
    S.ell(0, 3, 23 + br, 11.5, 10, 11.5, fur, bands(fur));
    // 前脚（左は踏ん張り、右は踏み出す）
    S.rod([-7, 5, 20], [-8, 8, 4], 4.6, 4, fur, (x, y, z) => ((z % 6) < 1.8 ? stripe : fur));
    S.ell(-8, 10, 3.4, 4.8, 5.8, 3.2, fur);
    const paw = [9, 17 + step * 0.5, 3.4 + step];
    S.rod([7, 6, 20 + br], paw, 4.8, 4, fur, (x, y, z) => (((z + 2) % 7) < 1.8 ? stripe : fur));
    S.ell(paw[0], paw[1] + 2, paw[2], 5, 5.8, 3.4, fur);
    for (const o of [-2.5, 0, 2.5]) {
      S.ln([paw[0] + o, paw[1] + 7.6, paw[2] - 2], [paw[0] + o, paw[1] + 7.6, paw[2] + 1], claw, 3);
      S.ln([-8 + o, 15.6, 1.4], [-8 + o, 15.6, 4.4], claw, 3);
    }
    // 頭（少し手前へ向ける）
    S.xf(Rz(-0.6), [0, 10, 0]);
    const hz = 37 + br;
    for (const s of [-1, 1]) {
      S.fpr(9, 13, [[s * 4, hz + 8], [s * 13, hz + 6], [s * 12, hz + 18]], fur, (x, y, z, nx, ny) => (ny > 0.5 && z < hz + 14 && z > hz + 9 && Math.abs(x - s * 10) < 2.4 ? pink : fur));
    }
    S.ell(0, 12, hz, 13, 11, 12, fur, (x, y, z) => {
      if (y < 14) return (Math.abs(x) % 6 < 2 && z > hz + 5) || (z > hz - 3 && z < hz + 1 && Math.abs(x) > 9) ? stripe : fur;
      if (z > hz + 6 && Math.abs(x) < 1.2) return stripe;
      if (z > hz + 7 && Math.abs(Math.abs(x) - 4.5) < 1) return stripe;
      if (Math.abs(x) > 9 && (Math.abs(z - hz) < 0.9 || Math.abs(z - hz + 4) < 0.9)) return stripe;
      return fur;
    });
    for (const s of [-1, 1]) {
      S.ell(s * 11, 12, hz - 6, 4.5, 4.5, 4.5, fur);
      S.ell(s * 5.5, 21.6, hz + 2.2, 3.4, 1.8, 2.8, eyeW);
      S.ell(s * 5.3, 23.2, hz + 2, 0.9, 0.8, 2.2, ramp("#251728"));
      S.ln([s * 9.5, 22.5, hz + 6.6], [s * 2.6, 23.6, hz + 4], black, 5);
      S.dot(s * 5.8, 25, hz + 3.4, white, 5);
    }
    const mh = 2 + roar * 3;
    S.ell(0, 21.5, hz - 4, 7, 4.5, 3.4, fur);
    S.ell(0, 23.4, hz - 6.5 - mh * 0.4, 4.6, 2.8, mh, ramp("#6e0f1e"));
    S.ell(0, 24.6, hz - 6.8 - mh * 0.9, 2.6, 2, 1.3, ramp("#ec3d3c"));
    S.ell(0, 20, hz - 9.5 - mh, 5.5, 4.5, 2.4, fur);
    S.ell(0, 26, hz - 2.6, 2.4, 1.4, 1.6, ramp("#251728"));
    for (const s of [-1, 1]) S.rod([s * 3, 25.2, hz - 5.5], [s * 2.8, 25.6, hz - 8.5], 1.1, 0.3, ramp("#ffffff", 0.2));
    S.xf();
    puff(12 + br, -18, 2.5, 4.5);
    puff(-15, 2 - br, 2.5, 4.5);
    puff(16, 6 + br, 2, 3.8);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return byakko_iso;
},
function(){
const aloha_shirt_iso = (() => {
  // アロハシャツ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 2次元の凸多角形の辺から平面を作る。ax: 0=xy 1=xz 2=yz
  function planes2(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function solid(pl, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function circle(cx, cy, r, n) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に回してから move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const b = [];
      for (const p of pts) b.push([p[0], p[1], z0], [p[0], p[1], z1]);
      solid(planes2(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), b, mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の厚みを持つ板（pts は xz）
      const b = [];
      for (const p of pts) b.push([p[0], y0, p[1]], [p[0], y1, p[1]]);
      solid(planes2(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), b, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // 横(x)方向の厚みを持つ板（pts は yz）
      const b = [];
      for (const p of pts) b.push([x0, p[0], p[1]], [x1, p[0], p[1]]);
      solid(planes2(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), b, mat, pat);
    },
    hull(side, sec, mat, pat) { // 側面形(yz)と断面形(xz)の重なり＝角を落とした塊
      const b = [];
      for (const p of side) for (const q of sec) b.push([q[0], p[0], p[1]]);
      solid(planes2(side, 2).concat(planes2(sec, 1)), b, mat, pat);
    },
    pyr(cx, cy, z0, hx, hy, h, mat, pat) { // 四角すい（屋根）
      const a = Math.hypot(h, hx), b = Math.hypot(h, hy);
      const pl = [h / a, 0, hx / a, (h * cx + hx * (z0 + h)) / a, -h / a, 0, hx / a, (-h * cx + hx * (z0 + h)) / a,
        0, h / b, hy / b, (h * cy + hy * (z0 + h)) / b, 0, -h / b, hy / b, (-h * cy + hy * (z0 + h)) / b, 0, 0, -1, -z0];
      solid(pl, [[cx - hx, cy - hy, z0], [cx + hx, cy + hy, z0 + h]], mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒。模様関数の lz は a からの距離
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      let d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
      const L = Math.hypot(d[0], d[1], d[2]) || 1;
      d = d.map(v => v / L);
      let u = Math.abs(d[2]) > 0.95 ? [d[2], 0, -d[0]] : [-d[1], d[0], 0];
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = u.map(v => v / ul);
      const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
      const M0 = curM, T0 = curT;
      curM = [u[0], w[0], d[0], u[1], w[1], d[1], u[2], w[2], d[2]]; curT = A;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = M0; curT = T0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（枝・しっぽ・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(1, r0 * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    ring(cx, cy, z0, z1, r0, r1, n, mat, pat) { // 輪の壁
      const p = circle(cx, cy, r0, n), q = circle(cx, cy, r1, n);
      for (let i = 0; i < n; i++) S.vpr(z0, z1, [p[i], q[i], q[(i + 1) % n], p[(i + 1) % n]], mat, pat);
    },
    circle,
    dot(x, y, z, c, bias) { // 立体の手前にあるときだけ1点を描く
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[2], bias === undefined ? 1.5 : bias, 0]);
    },
    ln(a, b, c, bias) {
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * 1.5 * Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2])));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        post.push([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k, c[2], bias === undefined ? 1.5 : bias, 0]);
      }
    },
    star(x, y, z, r, c) { // きらめき（常に手前に描く）
      if (r < 0) return;
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[3], 1e9, r]);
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t);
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
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = Math.floor(OX + K * (q[0] - q[1])), y = Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2]));
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const r = q[5];
      if (!r) {
        if (q[0] + q[1] + q[2] + q[4] >= dep[y * size + x]) put(x, y, q[3]);
        continue;
      }
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? q[3] : 0xffffffff;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = 0.885, OX = 43.538, OY = 58.135;

  const sky = ramp("#4ab4ea", 0.45), skyD = ramp("#2f88d8"), collar = ramp("#a8e4fc", 0.4), skin = ramp("#e5956e");
  const red = ramp("#e03038"), redD = flat("#a3162a"), pink = flat("#ff7a62"), leaf = ramp("#3aa04a"), leafD = flat("#1f7040"), yel = flat("#ffe878");
  const seam = flat("#2653a8"), btn = ramp("#fff4dc", 0.3), wind = flat("#b4fbe8");
  const flowers = [[-9, 34, 6.5], [9, 24, 7], [-8, 13, 6.5], [11, 8, 5]];
  const leaves = [[-15, 27, -0.6], [-2, 30, 0.9], [13, 35, -0.8], [1, 17, -0.5], [-13, 3, 0.7], [4, 4, -0.9], [14, 17, 0.8]];
  function print(x, z, base) {
    for (const [fx, fz, r] of flowers) {
      const dx = x - fx, dz = z - fz, d = Math.hypot(dx, dz);
      if (d < 1.6) return yel;
      const a = Math.atan2(dz, dx);
      if (d < r * (0.78 + 0.22 * Math.abs(Math.cos(a * 2.5)))) return d < r * 0.45 ? redD : Math.abs(Math.sin(a * 2.5)) < 0.25 ? pink : red;
    }
    for (const [lx, lz, a] of leaves) {
      const dx = x - lx, dz = z - lz, u = dx * Math.cos(a) + dz * Math.sin(a), v = -dx * Math.sin(a) + dz * Math.cos(a);
      if (u * u / 42 + v * v / 8 < 1) return Math.abs(v) < 0.6 ? leafD : leaf;
    }
    return base;
  }
  function build(t) {
    const ph = t * TAU / N, flap = x => Math.sin(ph * 2 + x * 0.17) * 2.4, sl = Math.sin(ph * 2) * 2;
    const front = (ox) => (x, y, z, nx, ny) => (ny > 0.5 ? print(x, z, Math.sin((x + ox) * 0.33 + z * 0.05) > 0.8 ? collar : sky) : skyD);
    // 胴
    S.fpr(-4, 4, [[-17, 26], [17, 26], [17, 40], [9, 47], [-9, 47], [-17, 40]], sky, front(0));
    for (let i = 0; i < 6; i++) {
      const x0 = -18 + i * 6, x1 = x0 + 6, o = Math.sin(ph * 2 + i * 0.9) * 1.8;
      S.fpr(-4 + o * 0.6, 4 + o, [[x0, flap(x0 * 1.5) - 1], [x1, flap(x1 * 1.5) - 1], [x1 * 0.95, 27], [x0 * 0.95, 27]], sky, front(0));
    }
    // 袖
    for (const s of [-1, 1]) {
      S.fpr(-4.5, 4.5, [[s * 13, 45], [s * 30, 36 + sl * s * 0.6], [s * 25, 24 + sl * s], [s * 14, 31]], sky, (x, y, z, nx, ny) => {
        if (ny < 0.5) return skyD;
        const d = Math.hypot(x - s * 23, z - 36);
        if (d < 1.5) return yel;
        if (d < 5) return d < 2.6 ? redD : red;
        const e = (x - s * 27) * (x - s * 27) / 12 + (z - 30) * (z - 30) / 8;
        return e < 1 ? leaf : sky;
      });
      S.ln([s * 15, 4.6, 44], [s * 15, 4.6, 31], seam, 3);
      S.ln([s * 29, 5, 34.5 + sl * s * 0.6], [s * 24.6, 5, 25.5 + sl * s], collar[4] ? flat("#b8ecff") : wind, 3);
    }
    // 開いた襟
    S.fpr(3, 4.6, [[-7, 47], [7, 47], [0, 33]], skin);
    for (const s of [-1, 1]) {
      S.fpr(3.5, 6.6, [[s * 5.5, 48.5], [s * 11, 46], [s * 9, 41], [s * 12.5, 40], [s * 0.5, 31.5]], collar);
      S.ln([s * 5.5, 7, 48], [s * 0.5, 7, 32], seam, 3);
    }
    S.fpr(-4, 2, [[-8, 46], [8, 46], [6, 49], [-6, 49]], collar);
    S.ln([0.5, 4.6, 31], [0.5, 4.6, 2], seam, 3);
    for (const z of [26, 19, 12, 5]) S.ell(2.5, 4.6, z, 1.5, 1.2, 1.5, btn);
    for (let k = 0; k < 3; k++) {
      const u = (t / N * 2 + k / 3) % 1;
      const x = -34 + u * 13, z = 15 - k * 7;
      for (let i = 0; i < 8; i++) S.dot(x + i, 9, z + Math.sin(i * 0.8) * 1.3, wind, 9);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return aloha_shirt_iso;
},
function(){
const kaisendon_iso = (() => {
  // 海鮮丼　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 2次元の凸多角形の辺から平面を作る。ax: 0=xy 1=xz 2=yz
  function planes2(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function solid(pl, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function circle(cx, cy, r, n) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に回してから move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const b = [];
      for (const p of pts) b.push([p[0], p[1], z0], [p[0], p[1], z1]);
      solid(planes2(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), b, mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の厚みを持つ板（pts は xz）
      const b = [];
      for (const p of pts) b.push([p[0], y0, p[1]], [p[0], y1, p[1]]);
      solid(planes2(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), b, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // 横(x)方向の厚みを持つ板（pts は yz）
      const b = [];
      for (const p of pts) b.push([x0, p[0], p[1]], [x1, p[0], p[1]]);
      solid(planes2(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), b, mat, pat);
    },
    hull(side, sec, mat, pat) { // 側面形(yz)と断面形(xz)の重なり＝角を落とした塊
      const b = [];
      for (const p of side) for (const q of sec) b.push([q[0], p[0], p[1]]);
      solid(planes2(side, 2).concat(planes2(sec, 1)), b, mat, pat);
    },
    pyr(cx, cy, z0, hx, hy, h, mat, pat) { // 四角すい（屋根）
      const a = Math.hypot(h, hx), b = Math.hypot(h, hy);
      const pl = [h / a, 0, hx / a, (h * cx + hx * (z0 + h)) / a, -h / a, 0, hx / a, (-h * cx + hx * (z0 + h)) / a,
        0, h / b, hy / b, (h * cy + hy * (z0 + h)) / b, 0, -h / b, hy / b, (-h * cy + hy * (z0 + h)) / b, 0, 0, -1, -z0];
      solid(pl, [[cx - hx, cy - hy, z0], [cx + hx, cy + hy, z0 + h]], mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒。模様関数の lz は a からの距離
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      let d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
      const L = Math.hypot(d[0], d[1], d[2]) || 1;
      d = d.map(v => v / L);
      let u = Math.abs(d[2]) > 0.95 ? [d[2], 0, -d[0]] : [-d[1], d[0], 0];
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = u.map(v => v / ul);
      const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
      const M0 = curM, T0 = curT;
      curM = [u[0], w[0], d[0], u[1], w[1], d[1], u[2], w[2], d[2]]; curT = A;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = M0; curT = T0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（枝・しっぽ・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(1, r0 * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    ring(cx, cy, z0, z1, r0, r1, n, mat, pat) { // 輪の壁
      const p = circle(cx, cy, r0, n), q = circle(cx, cy, r1, n);
      for (let i = 0; i < n; i++) S.vpr(z0, z1, [p[i], q[i], q[(i + 1) % n], p[(i + 1) % n]], mat, pat);
    },
    circle,
    dot(x, y, z, c, bias) { // 立体の手前にあるときだけ1点を描く
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[2], bias === undefined ? 1.5 : bias, 0]);
    },
    ln(a, b, c, bias) {
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * 1.5 * Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2])));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        post.push([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k, c[2], bias === undefined ? 1.5 : bias, 0]);
      }
    },
    star(x, y, z, r, c) { // きらめき（常に手前に描く）
      if (r < 0) return;
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[3], 1e9, r]);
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t);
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
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = Math.floor(OX + K * (q[0] - q[1])), y = Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2]));
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const r = q[5];
      if (!r) {
        if (q[0] + q[1] + q[2] + q[4] >= dep[y * size + x]) put(x, y, q[3]);
        continue;
      }
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? q[3] : 0xffffffff;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = 0.784, OX = 38.432, OY = 60.386;

  const bowl = ramp("#2f6ec8"), bowlD = ramp("#24488c"), rim = ramp("#e6e9f2", 0.3), rice = ramp("#fff4dc", 0.25), wave = flat("#e6e9f2"), wave2 = flat("#63bdf0");
  const salmon = ramp("#ff8a2a"), tuna = ramp("#d02432"), squid = ramp("#f4f0f0", 0.3), shiso = ramp("#3aa04a"), roe = ramp("#ff6a18"), wood = ramp("#a55a30"), egg = ramp("#ffcb3d");
  const fat = flat("#ffd8b0"), sine = flat("#ff7a62"), white = flat("#ffffff"), spk = flat("#ffe878"), waz = ramp("#9cd04a");
  function slice(x, y, z, a, mat, line) {
    S.xf(Rz(a), [x, y, z]);
    S.hull([[y - 4, z - 2], [y + 4, z - 2], [y + 4, z + 1], [y + 2, z + 3], [y - 4, z + 3]], [[x - 8, z - 2], [x + 8, z - 2], [x + 6, z + 3], [x - 6, z + 3]], mat,
      (lx, ly, lz) => (lz > z + 0.5 && ((lx - x + (ly - y) * 0.7 + 60) % 5) < 1.2 ? line : mat));
    S.xf();
  }
  function build(t) {
    const k = t / N;
    const lift = k < 0.2 ? 0 : k < 0.45 ? (k - 0.2) / 0.25 : k < 0.75 ? 1 : 1 - (k - 0.75) / 0.25;
    S.cyl(0, 0, 0, 4, 14, 14, bowlD);
    S.cyl(0, 0, 4, 22, 18, 29, bowl, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return rice;
      if (z > 19) return rim;
      const a = Math.atan2(y, x), w = 11 + Math.sin(a * 12) * 2.4;
      if (Math.abs(z - w) < 1.1) return wave;
      if (Math.abs(z - w + 4) < 0.8) return wave2;
      return bowl;
    });
    S.ring(0, 0, 22, 25, 26, 29.5, 24, rim);
    S.ell(0, 0, 21, 25, 25, 5.5, rice, (x, y, z) => ((Math.floor(x / 2) * 7 + Math.floor(y / 2) * 3 + 99) % 5 === 0 ? ramp("#ecd6b8", 0.3) : rice));
    // 鮭（右奥）
    for (let i = 0; i < 3; i++) slice(5 + i * 6, -16 + i * 6, 27 + i * 0.6, 0.55, salmon, fat);
    // まぐろ（左）
    for (let i = 0; i < 3; i++) slice(-14 + i * 6, 4 + i * 6, 27 + i * 0.6, 1.0, tuna, sine);
    // いか・卵焼き・大葉
    slice(-11, -11, 27, -0.2, squid, flat("#d8dcea"));
    S.pyr(-2, -5, 25, 6, 6, 11, shiso);
    S.box(-17, -3, 28, 3.5, 3.5, 3, egg);
    S.ell(-4, -18, 28, 3.5, 3.5, 3.5, waz);
    // いくら
    const roes = [[8, 9], [13, 5], [12, 13], [17, 10], [7, 15], [3, 4], [15, 0], [4, 10], [9, 2]];
    roes.forEach((q, i) => {
      S.ell(q[0], q[1], 27.5 + (i % 3), 3, 3, 3, roe);
      const on = (Math.floor(t / 4) + i) % 4 === 0;
      S.dot(q[0] - 0.5, q[1] + 1, 30 + (i % 3), on ? white : spk, 4);
      if (on) S.star(q[0], q[1], 30 + (i % 3), 1, spk);
    });
    // 持ち上げる一切れと箸
    const z = 31 + lift * 12;
    slice(-5, 3, z, -0.7, tuna, sine);
    S.rod([-3, 1, z + 3], [15, -28, z + 11], 1, 1.7, wood);
    S.rod([-1, 4, z - 2], [21, -23, z + 6], 1, 1.7, wood);
    const u = (t % 16) / 16;
    S.dot(-10 + u * 8, 6, z + 4, white, 9); S.dot(-9 + u * 8, 6, z + 4, white, 9);
    if (lift > 0.8) S.star(-18, 12, z + 6, t % 8 < 4 ? 2 : 1, spk);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return kaisendon_iso;
},
function(){
const barista_latte_iso = (() => {
  // バリスタ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 2次元の凸多角形の辺から平面を作る。ax: 0=xy 1=xz 2=yz
  function planes2(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function solid(pl, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function circle(cx, cy, r, n) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に回してから move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const b = [];
      for (const p of pts) b.push([p[0], p[1], z0], [p[0], p[1], z1]);
      solid(planes2(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), b, mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の厚みを持つ板（pts は xz）
      const b = [];
      for (const p of pts) b.push([p[0], y0, p[1]], [p[0], y1, p[1]]);
      solid(planes2(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), b, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // 横(x)方向の厚みを持つ板（pts は yz）
      const b = [];
      for (const p of pts) b.push([x0, p[0], p[1]], [x1, p[0], p[1]]);
      solid(planes2(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), b, mat, pat);
    },
    hull(side, sec, mat, pat) { // 側面形(yz)と断面形(xz)の重なり＝角を落とした塊
      const b = [];
      for (const p of side) for (const q of sec) b.push([q[0], p[0], p[1]]);
      solid(planes2(side, 2).concat(planes2(sec, 1)), b, mat, pat);
    },
    pyr(cx, cy, z0, hx, hy, h, mat, pat) { // 四角すい（屋根）
      const a = Math.hypot(h, hx), b = Math.hypot(h, hy);
      const pl = [h / a, 0, hx / a, (h * cx + hx * (z0 + h)) / a, -h / a, 0, hx / a, (-h * cx + hx * (z0 + h)) / a,
        0, h / b, hy / b, (h * cy + hy * (z0 + h)) / b, 0, -h / b, hy / b, (-h * cy + hy * (z0 + h)) / b, 0, 0, -1, -z0];
      solid(pl, [[cx - hx, cy - hy, z0], [cx + hx, cy + hy, z0 + h]], mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒。模様関数の lz は a からの距離
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      let d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
      const L = Math.hypot(d[0], d[1], d[2]) || 1;
      d = d.map(v => v / L);
      let u = Math.abs(d[2]) > 0.95 ? [d[2], 0, -d[0]] : [-d[1], d[0], 0];
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = u.map(v => v / ul);
      const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
      const M0 = curM, T0 = curT;
      curM = [u[0], w[0], d[0], u[1], w[1], d[1], u[2], w[2], d[2]]; curT = A;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = M0; curT = T0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（枝・しっぽ・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(1, r0 * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    ring(cx, cy, z0, z1, r0, r1, n, mat, pat) { // 輪の壁
      const p = circle(cx, cy, r0, n), q = circle(cx, cy, r1, n);
      for (let i = 0; i < n; i++) S.vpr(z0, z1, [p[i], q[i], q[(i + 1) % n], p[(i + 1) % n]], mat, pat);
    },
    circle,
    dot(x, y, z, c, bias) { // 立体の手前にあるときだけ1点を描く
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[2], bias === undefined ? 1.5 : bias, 0]);
    },
    ln(a, b, c, bias) {
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * 1.5 * Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2])));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        post.push([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k, c[2], bias === undefined ? 1.5 : bias, 0]);
      }
    },
    star(x, y, z, r, c) { // きらめき（常に手前に描く）
      if (r < 0) return;
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[3], 1e9, r]);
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t);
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
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = Math.floor(OX + K * (q[0] - q[1])), y = Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2]));
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const r = q[5];
      if (!r) {
        if (q[0] + q[1] + q[2] + q[4] >= dep[y * size + x]) put(x, y, q[3]);
        continue;
      }
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? q[3] : 0xffffffff;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = 0.676, OX = 46.088, OY = 58.941;

  const skin = ramp("#ffc49c", 0.4), hair = ramp("#733828"), hairHi = ramp("#a55a30"), shirt = ramp("#e6e9f2", 0.35), apron = ramp("#3a3650"), wood = ramp("#c07a40"), woodD = ramp("#8a5030");
  const cup = ramp("#d02432"), rim = ramp("#f4f6fc", 0.3), coffee = ramp("#a55a30"), metal = ramp("#c4c9dc"), milk = ramp("#fff4dc", 0.2), red = ramp("#d02432");
  const eye = flat("#251728"), white = flat("#ffffff"), blush = flat("#ff9a8a"), mouth = flat("#a3162a"), cream = flat("#ecd6b8"), steam = flat("#ffffff"), steam2 = flat("#e6e9f2"), strap = flat("#565b78");
  function build(t) {
    const ph = t * TAU / N, br = Math.sin(ph) * 0.8, tilt = Math.sin(ph * 2);
    // 体と前掛け
    S.cyl(0, -9, 6, 34, 13, 10, shirt, (x, y, z, nx, ny) => (ny + nx * 0.4 > 0.45 && z < 28 && Math.abs(x - 3) < 10 ? (z > 19 && z < 24 && Math.abs(x - 3) < 4 ? strap : apron) : shirt));
    S.ell(0, -9, 33, 11, 10, 5, shirt);
    for (const s of [-1, 1]) S.ln([s * 8 + 2, 2.5, 27], [s * 5 + 1, 1.5, 36], apron, 6);
    // 頭
    const hz = 49 + br;
    S.xf(Rz(-0.55), [0, -8, 0]);
    S.ell(0, -8, hz, 13, 12.5, 12.5, skin, (x, y, z) => {
      const fringe = hz + 5 + Math.abs(((x + 30) % 8) - 4) * 0.7 - (x < -4 ? 3 : 0);
      if (z > fringe || y < -7 || (Math.abs(x) > 10.5 && z > hz - 4)) return z > hz + 8 && x < 2 && y > -10 ? hairHi : hair;
      return skin;
    });
    S.ell(-4, -17, hz + 10, 6, 6, 6, hair);
    S.ell(-3, -14, hz + 8, 3.4, 3.4, 2, red);
    const blink = t > 40 && t < 44;
    for (const s of [-1, 1]) {
      if (blink) S.ln([s * 4.8 - 1.5, 4.5, hz - 0.5], [s * 4.8 + 1.5, 4.5, hz - 0.5], eye, 5);
      else { S.ell(s * 4.8, 3.6, hz - 0.5, 1.7, 1, 2.6, ramp("#251728")); S.dot(s * 4.8 - 0.8, 5, hz + 0.6, white, 5); }
      S.ell(s * 8, 2.2, hz - 4.6, 2.2, 1, 1.4, ramp("#ff9a8a"));
    }
    S.ln([-2, 4.3, hz - 5.5], [0, 4.5, hz - 6.5], mouth, 5); S.ln([0, 4.5, hz - 6.5], [2, 4.3, hz - 5.5], mouth, 5);
    S.xf();
    // カウンター
    S.box(0, 9, 6, 27, 9, 6, woodD, (x, y, z) => ((x + 60) % 9 < 1 ? woodD : wood));
    S.box(0, 9, 13.5, 29, 11, 1.5, wood);
    // カップと葉の模様
    const cx = -5, cy = 12;
    S.cyl(cx, cy, 15, 16.5, 13, 13, rim);
    S.cyl(cx, cy, 16, 26, 7, 11, cup);
    const grow = Math.min(1, ((t + 30) % N) / 32);
    S.cyl(cx, cy, 26, 27.5, 11.5, 11.5, rim, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return rim;
      const u = ((x - cx) - (y - cy)) * 0.707, v = ((x - cx) + (y - cy)) * 0.707, r = Math.hypot(u, v);
      if (r > 9.6) return rim;
      const g = -8 + 16 * grow;
      if (u < g && Math.abs(v) < 0.8) return milk;
      if (u < g && Math.abs(u) < 7 && Math.abs(v) < 6.5 - (u + 7) * 0.4 && ((u + Math.abs(v) * 0.8 + 40) % 3.4) < 1.5) return milk;
      return coffee;
    });
    // 手とピッチャー
    const tip = [-1, 9, 37 + tilt];
    S.rod([-12, -3, 30], [-13, 8, 24], 3.6, 3, shirt);
    S.ell(-13, 9, 23, 3.4, 3.4, 3.4, skin);
    S.rod([11, -6, 30], [16, 2, 33 + tilt], 3.8, 3, shirt);
    S.rod([13, 3, 31 + tilt], [6, 6, 40 + tilt], 5, 4.2, metal);
    S.rod([8, 6, 38 + tilt], tip, 2.2, 0.8, metal);
    S.ell(15, 4, 33 + tilt, 3.4, 3.4, 3.4, skin);
    for (let z = 28; z < tip[2]; z++) {
      const x = tip[0] - (tip[2] - z) * 0.25;
      S.dot(x, 9.6, z, white, 9); S.dot(x + 1, 9.6, z, (z + t) % 4 < 2 ? cream : steam2, 9);
    }
    // 湯気
    for (const [sx, sy, off] of [[-22, 14, 0.1], [20, 12, 0.6]]) {
      const u0 = (t / N + off) % 1;
      for (let i = 0; i < 8; i++) {
        const u = u0 * 22 + i;
        if (u > 22) continue;
        const x = sx + Math.sin(u * 0.45 + off * 9) * 2.4;
        S.dot(x, sy, 19 + u, steam, 9); if (u < 15) S.dot(x + 1, sy, 19 + u, steam2, 9);
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return barista_latte_iso;
},
function(){
const cloud_chamber_iso = (() => {
  // 霧箱　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 2次元の凸多角形の辺から平面を作る。ax: 0=xy 1=xz 2=yz
  function planes2(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function solid(pl, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function circle(cx, cy, r, n) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に回してから move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const b = [];
      for (const p of pts) b.push([p[0], p[1], z0], [p[0], p[1], z1]);
      solid(planes2(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), b, mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の厚みを持つ板（pts は xz）
      const b = [];
      for (const p of pts) b.push([p[0], y0, p[1]], [p[0], y1, p[1]]);
      solid(planes2(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), b, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // 横(x)方向の厚みを持つ板（pts は yz）
      const b = [];
      for (const p of pts) b.push([x0, p[0], p[1]], [x1, p[0], p[1]]);
      solid(planes2(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), b, mat, pat);
    },
    hull(side, sec, mat, pat) { // 側面形(yz)と断面形(xz)の重なり＝角を落とした塊
      const b = [];
      for (const p of side) for (const q of sec) b.push([q[0], p[0], p[1]]);
      solid(planes2(side, 2).concat(planes2(sec, 1)), b, mat, pat);
    },
    pyr(cx, cy, z0, hx, hy, h, mat, pat) { // 四角すい（屋根）
      const a = Math.hypot(h, hx), b = Math.hypot(h, hy);
      const pl = [h / a, 0, hx / a, (h * cx + hx * (z0 + h)) / a, -h / a, 0, hx / a, (-h * cx + hx * (z0 + h)) / a,
        0, h / b, hy / b, (h * cy + hy * (z0 + h)) / b, 0, -h / b, hy / b, (-h * cy + hy * (z0 + h)) / b, 0, 0, -1, -z0];
      solid(pl, [[cx - hx, cy - hy, z0], [cx + hx, cy + hy, z0 + h]], mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒。模様関数の lz は a からの距離
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      let d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
      const L = Math.hypot(d[0], d[1], d[2]) || 1;
      d = d.map(v => v / L);
      let u = Math.abs(d[2]) > 0.95 ? [d[2], 0, -d[0]] : [-d[1], d[0], 0];
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = u.map(v => v / ul);
      const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
      const M0 = curM, T0 = curT;
      curM = [u[0], w[0], d[0], u[1], w[1], d[1], u[2], w[2], d[2]]; curT = A;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = M0; curT = T0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（枝・しっぽ・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(1, r0 * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    ring(cx, cy, z0, z1, r0, r1, n, mat, pat) { // 輪の壁
      const p = circle(cx, cy, r0, n), q = circle(cx, cy, r1, n);
      for (let i = 0; i < n; i++) S.vpr(z0, z1, [p[i], q[i], q[(i + 1) % n], p[(i + 1) % n]], mat, pat);
    },
    circle,
    dot(x, y, z, c, bias) { // 立体の手前にあるときだけ1点を描く
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[2], bias === undefined ? 1.5 : bias, 0]);
    },
    ln(a, b, c, bias) {
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * 1.5 * Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2])));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        post.push([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k, c[2], bias === undefined ? 1.5 : bias, 0]);
      }
    },
    star(x, y, z, r, c) { // きらめき（常に手前に描く）
      if (r < 0) return;
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[3], 1e9, r]);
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t);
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
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = Math.floor(OX + K * (q[0] - q[1])), y = Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2]));
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const r = q[5];
      if (!r) {
        if (q[0] + q[1] + q[2] + q[4] >= dep[y * size + x]) put(x, y, q[3]);
        continue;
      }
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? q[3] : 0xffffffff;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = 0.67, OX = 39.665, OY = 54.403;

  const metal = ramp("#8c93b0"), metalD = ramp("#565b78"), dark = ramp("#1c2a5e"), dark2 = ramp("#243472"), floor = ramp("#171120", 0.3);
  const edge = flat("#b8ecff"), edge2 = flat("#63bdf0"), white = flat("#ffffff"), fog = flat("#858ca6"), fog2 = flat("#565b78"), lamp = ramp("#74c850"), lamp2 = ramp("#63bdf0"), lampOff = ramp("#3aa04a");
  function build(t) {
    const ph = t * TAU / N, X = 25, Y = 19, z0 = 14, z1 = 45;
    S.box(0, 0, 6, 28, 22, 6, metal, (x, y, z, nx, ny) => {
      if (ny > 0.5 && z > 3 && z < 9 && x > -23 && x < -3 && (x + 30) % 4 < 1.4) return metalD;
      return z > 10.5 ? ramp("#b9bfd2") : metal;
    });
    for (const [x, y] of [[-24, -18], [24, -18], [-24, 18], [24, 18]]) S.box(x, y, 0, 3, 3, 1.5, metalD);
    S.ell(10, 22, 6, 2.8, 1.6, 2.8, t % 16 < 8 ? lamp : lampOff);
    S.ell(19, 22, 6, 2.8, 1.6, 2.8, lamp2);
    S.dot(9, 24, 7, white, 5); S.dot(18, 24, 7, white, 5);
    // 箱（黒い底と奥の2面）
    S.box(0, 0, 13, X, Y, 1, floor);
    S.box(-X, 0, (z0 + z1) / 2, 0.8, Y, (z1 - z0) / 2, dark2);
    S.box(0, -Y, (z0 + z1) / 2, X, 0.8, (z1 - z0) / 2, dark);
    // 冷たい霧
    for (let y = -17; y <= 17; y += 1.6) {
      for (let x = -23; x <= 23; x += 1.6) {
        const v = Math.sin(x * 0.2 + ph + y * 0.14) + Math.sin(x * 0.09 - ph * 2 + y * 0.35);
        if (v > 0.9) S.dot(x, y, 14.6, v > 1.5 ? fog : fog2, 0.5);
      }
    }
    // 飛跡
    const tracks = [
      [[-20, -6, 22], [18, 10, 34], 0, 1], [[20, -12, 38], [-2, 12, 17], 0.17, 0], [[-18, 8, 36], [21, -6, 22], 0.34, 1],
      [[-10, -14, 40], [-4, 12, 16], 0.5, 0], [[20, 8, 17], [-18, -10, 30], 0.66, 1], [[2, -14, 36], [17, 4, 24], 0.82, 0]
    ];
    for (const [a, b, off, thick] of tracks) {
      const u = (t / N * 2 + off) % 1;
      if (u > 0.6) continue;
      const head = Math.min(1, u / 0.2), n = Math.floor(head * 44);
      for (let i = 0; i <= n; i++) {
        const k = i / 44, w = Math.sin(k * 3) * 2 * thick;
        const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, z = a[2] + (b[2] - a[2]) * k + w;
        if (u > 0.42 && i % 3 === 0) continue;
        S.dot(x, y, z, u > 0.4 ? fog : white, 6);
        if (thick && u < 0.32) S.dot(x, y, z - 1, edge, 6);
      }
      if (u < 0.2) S.star(a[0] + (b[0] - a[0]) * head, a[1] + (b[1] - a[1]) * head, a[2] + (b[2] - a[2]) * head, 1, edge);
    }
    // ガラスの枠と反射
    for (const [x, y] of [[X, Y], [-X, Y], [X, -Y], [-X, -Y]]) S.rod([x, y, z0], [x, y, z1], 1.1, 1.1, ramp("#63bdf0", 0.4));
    for (const z of [z0, z1]) {
      for (const s of [-1, 1]) {
        S.rod([-X, s * Y, z], [X, s * Y, z], 1.1, 1.1, ramp("#63bdf0", 0.4));
        S.rod([s * X, -Y, z], [s * X, Y, z], 1.1, 1.1, ramp("#63bdf0", 0.4));
      }
    }
    S.ln([-19, Y, 33], [-10, Y, 42], edge, 9); S.ln([-19, Y, 29], [-15, Y, 33], edge2, 9);
    S.ln([X, 12, 31], [X, 5, 40], edge2, 9);
    // 台から出る冷気
    for (let k = 0; k < 10; k++) {
      const u = (t / N + k / 10) % 1;
      const front = k % 2;
      const x = front ? -22 + k * 4.5 : 29 + u * 6, y = front ? 23 + u * 6 : -16 + k * 4;
      const z = 12 - u * 11 + Math.sin(k) * 1.5;
      S.dot(x, y, z, white, 6); S.dot(x + 1, y, z, edge, 6); S.dot(x, y + 1, z, edge, 6);
      if (u < 0.6) S.dot(x, y, z + 1.4, steamC, 6);
    }
  }
  const steamC = flat("#e6e9f2");

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return cloud_chamber_iso;
},
function(){
const walking_cane_t_iso = (() => {
  // T字杖　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 2次元の凸多角形の辺から平面を作る。ax: 0=xy 1=xz 2=yz
  function planes2(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function solid(pl, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function circle(cx, cy, r, n) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に回してから move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const b = [];
      for (const p of pts) b.push([p[0], p[1], z0], [p[0], p[1], z1]);
      solid(planes2(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), b, mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の厚みを持つ板（pts は xz）
      const b = [];
      for (const p of pts) b.push([p[0], y0, p[1]], [p[0], y1, p[1]]);
      solid(planes2(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), b, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // 横(x)方向の厚みを持つ板（pts は yz）
      const b = [];
      for (const p of pts) b.push([x0, p[0], p[1]], [x1, p[0], p[1]]);
      solid(planes2(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), b, mat, pat);
    },
    hull(side, sec, mat, pat) { // 側面形(yz)と断面形(xz)の重なり＝角を落とした塊
      const b = [];
      for (const p of side) for (const q of sec) b.push([q[0], p[0], p[1]]);
      solid(planes2(side, 2).concat(planes2(sec, 1)), b, mat, pat);
    },
    pyr(cx, cy, z0, hx, hy, h, mat, pat) { // 四角すい（屋根）
      const a = Math.hypot(h, hx), b = Math.hypot(h, hy);
      const pl = [h / a, 0, hx / a, (h * cx + hx * (z0 + h)) / a, -h / a, 0, hx / a, (-h * cx + hx * (z0 + h)) / a,
        0, h / b, hy / b, (h * cy + hy * (z0 + h)) / b, 0, -h / b, hy / b, (-h * cy + hy * (z0 + h)) / b, 0, 0, -1, -z0];
      solid(pl, [[cx - hx, cy - hy, z0], [cx + hx, cy + hy, z0 + h]], mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒。模様関数の lz は a からの距離
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      let d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
      const L = Math.hypot(d[0], d[1], d[2]) || 1;
      d = d.map(v => v / L);
      let u = Math.abs(d[2]) > 0.95 ? [d[2], 0, -d[0]] : [-d[1], d[0], 0];
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = u.map(v => v / ul);
      const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
      const M0 = curM, T0 = curT;
      curM = [u[0], w[0], d[0], u[1], w[1], d[1], u[2], w[2], d[2]]; curT = A;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = M0; curT = T0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（枝・しっぽ・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(1, r0 * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    ring(cx, cy, z0, z1, r0, r1, n, mat, pat) { // 輪の壁
      const p = circle(cx, cy, r0, n), q = circle(cx, cy, r1, n);
      for (let i = 0; i < n; i++) S.vpr(z0, z1, [p[i], q[i], q[(i + 1) % n], p[(i + 1) % n]], mat, pat);
    },
    circle,
    dot(x, y, z, c, bias) { // 立体の手前にあるときだけ1点を描く
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[2], bias === undefined ? 1.5 : bias, 0]);
    },
    ln(a, b, c, bias) {
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * 1.5 * Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2])));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        post.push([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k, c[2], bias === undefined ? 1.5 : bias, 0]);
      }
    },
    star(x, y, z, r, c) { // きらめき（常に手前に描く）
      if (r < 0) return;
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[3], 1e9, r]);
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t);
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
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = Math.floor(OX + K * (q[0] - q[1])), y = Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2]));
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const r = q[5];
      if (!r) {
        if (q[0] + q[1] + q[2] + q[4] >= dep[y * size + x]) put(x, y, q[3]);
        continue;
      }
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? q[3] : 0xffffffff;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = 0.758, OX = 41.137, OY = 64.643;

  const wood = ramp("#c07a40"), woodHi = ramp("#e0a860"), grain = ramp("#8a5030"), navy = ramp("#2a4ea0"), metal = ramp("#b9bfd2"), rubber = ramp("#3d3858");
  const gold = ramp("#e8a82c"), red = ramp("#d02432"), spk = flat("#ffe878"), dust = flat("#ffe878"), shadow = flat("#a8acc4");
  function build(t) {
    const k = (t % 24) / 24;
    const lift = k < 0.6 ? 4 * Math.sin(k / 0.6 * Math.PI) : 0;
    const z = lift, sw = Math.sin(t / N * TAU * 2) * 4;
    // 手首ひも
    const strap = [[0, 0, 55 + z], [6 + sw * 0.3, -6 - sw * 0.3, 45 + z], [10 + sw * 0.6, -8 - sw * 0.6, 34 + z], [8 + sw, -1 - sw, 30 + z], [3 + sw * 0.5, 0, 42 + z], [0, 0, 53 + z]];
    S.chain(strap, 1.3, 1.3, red);
    S.ell(9 + sw, -5 - sw, 30 + z, 3, 3, 3, gold);
    // 支柱
    S.cyl(0, 0, 8 + z, 28 + z, 2.6, 2.6, navy, (x, y, zz) => ((zz - z) % 5 < 1.2 && zz - z < 23 ? metal : navy));
    S.cyl(0, 0, 27 + z, 31 + z, 4, 4, metal);
    S.cyl(0, 0, 31 + z, 55 + z, 3.4, 3.4, navy);
    S.cyl(0, 0, 53 + z, 58 + z, 4.2, 4.2, gold);
    // ゴム先
    S.cyl(0, 0, 3 + z, 9 + z, 3.8, 3.2, rubber);
    S.cyl(0, 0, z, 3.5 + z, 6, 5, rubber);
    // 木目の握り（画面に沿って少し右下がり）
    const grip = (x, y, zz) => ((zz * 1.0 + Math.atan2(y, x) * 2.2 + 40) % 4.2 < 1 ? grain : wood);
    S.rod([-16, 8, 62 + z], [14, -7, 62 + z], 5.4, 5.4, wood, grip);
    S.ell(-16, 8, 62 + z, 5.4, 5.4, 5.4, wood);
    S.ell(14, -7, 62 + z, 5.6, 5.6, 5.6, woodHi);
    S.ln([-13, 8, 67.4 + z], [-3, 3, 67.4 + z], flat("#ffe8b0"), 4);
    // 地面の影と突いた衝撃
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * TAU;
      S.dot(Math.cos(a) * 9, Math.sin(a) * 9, 0, shadow, 0);
    }
    if (k >= 0.58 && k < 0.86) {
      const r = 10 + (k - 0.58) * 34;
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * TAU + 0.4;
        S.ln([Math.cos(a) * r, Math.sin(a) * r, 0.5], [Math.cos(a) * (r + 4), Math.sin(a) * (r + 4), 2], dust, 1);
      }
    }
    S.star(-12, 14, 70 + z, t % 24 < 8 ? 2 : -1, spk);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return walking_cane_t_iso;
},
function(){
const thumbs_up_hand_iso = (() => {
  // サムズアップ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 2次元の凸多角形の辺から平面を作る。ax: 0=xy 1=xz 2=yz
  function planes2(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function solid(pl, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function circle(cx, cy, r, n) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に回してから move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱
      const b = [];
      for (const p of pts) b.push([p[0], p[1], z0], [p[0], p[1], z1]);
      solid(planes2(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), b, mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の厚みを持つ板（pts は xz）
      const b = [];
      for (const p of pts) b.push([p[0], y0, p[1]], [p[0], y1, p[1]]);
      solid(planes2(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), b, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // 横(x)方向の厚みを持つ板（pts は yz）
      const b = [];
      for (const p of pts) b.push([x0, p[0], p[1]], [x1, p[0], p[1]]);
      solid(planes2(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), b, mat, pat);
    },
    hull(side, sec, mat, pat) { // 側面形(yz)と断面形(xz)の重なり＝角を落とした塊
      const b = [];
      for (const p of side) for (const q of sec) b.push([q[0], p[0], p[1]]);
      solid(planes2(side, 2).concat(planes2(sec, 1)), b, mat, pat);
    },
    pyr(cx, cy, z0, hx, hy, h, mat, pat) { // 四角すい（屋根）
      const a = Math.hypot(h, hx), b = Math.hypot(h, hy);
      const pl = [h / a, 0, hx / a, (h * cx + hx * (z0 + h)) / a, -h / a, 0, hx / a, (-h * cx + hx * (z0 + h)) / a,
        0, h / b, hy / b, (h * cy + hy * (z0 + h)) / b, 0, -h / b, hy / b, (-h * cy + hy * (z0 + h)) / b, 0, 0, -1, -z0];
      solid(pl, [[cx - hx, cy - hy, z0], [cx + hx, cy + hy, z0 + h]], mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒。模様関数の lz は a からの距離
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      let d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
      const L = Math.hypot(d[0], d[1], d[2]) || 1;
      d = d.map(v => v / L);
      let u = Math.abs(d[2]) > 0.95 ? [d[2], 0, -d[0]] : [-d[1], d[0], 0];
      const ul = Math.hypot(u[0], u[1], u[2]);
      u = u.map(v => v / ul);
      const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
      const M0 = curM, T0 = curT;
      curM = [u[0], w[0], d[0], u[1], w[1], d[1], u[2], w[2], d[2]]; curT = A;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = M0; curT = T0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（枝・しっぽ・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(1, r0 * 0.7)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    ring(cx, cy, z0, z1, r0, r1, n, mat, pat) { // 輪の壁
      const p = circle(cx, cy, r0, n), q = circle(cx, cy, r1, n);
      for (let i = 0; i < n; i++) S.vpr(z0, z1, [p[i], q[i], q[(i + 1) % n], p[(i + 1) % n]], mat, pat);
    },
    circle,
    dot(x, y, z, c, bias) { // 立体の手前にあるときだけ1点を描く
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[2], bias === undefined ? 1.5 : bias, 0]);
    },
    ln(a, b, c, bias) {
      const A = world(a[0], a[1], a[2]), B = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * 1.5 * Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2])));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        post.push([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k, c[2], bias === undefined ? 1.5 : bias, 0]);
      }
    },
    star(x, y, z, r, c) { // きらめき（常に手前に描く）
      if (r < 0) return;
      const w = world(x, y, z);
      post.push([w[0], w[1], w[2], c[3], 1e9, r]);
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t);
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
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = Math.floor(OX + K * (q[0] - q[1])), y = Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2]));
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const r = q[5];
      if (!r) {
        if (q[0] + q[1] + q[2] + q[4] >= dep[y * size + x]) put(x, y, q[3]);
        continue;
      }
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? q[3] : 0xffffffff;
        put(x + k, y, c); put(x, y + k, c);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = 0.793, OX = 43.569, OY = 57.448;

  const skin = ramp("#ffc49c", 0.42), skinD = ramp("#e5956e", 0.45), nail = ramp("#ffe4c6", 0.3), cuff = ramp("#2f6ec8"), cuffD = ramp("#1c3a80"), white = ramp("#e6e9f2", 0.35), gold = ramp("#ffcb3d");
  const crease = flat("#c8745a"), spk = flat("#ffcb3d"), spk2 = flat("#ffe878"), speed = flat("#63bdf0");
  function build(t) {
    const ph = t * TAU / N, up = Math.max(0, Math.sin(ph * 2)), z = up * 6 - 3;
    const fwd = up * 2;
    S.xf(Rz(0), [0, 0, 0], [fwd, 0, z]);
    // 袖口
    S.rod([-33, 0, 18], [-17, 0, 18], 14, 12.5, cuff, (x, y, l) => (l < 3 ? cuffD : cuff));
    S.rod([-19, 0, 18], [-11, 0, 18], 11.5, 11.5, white);
    S.ell(-15, 11, 19, 2.4, 1.8, 2.4, gold);
    // 手のひら
    S.hull([[-9, 8], [-5, 4], [6, 4], [9, 9], [9, 28], [5, 32], [-6, 32], [-9, 28]], [[-13, 10], [-8, 4], [8, 4], [10, 8], [10, 30], [4, 34], [-8, 32], [-13, 25]], skin);
    // 握った四本の指
    for (let i = 0; i < 4; i++) {
      const fz = 29 - i * 7.4, len = [16, 17, 16, 13][i];
      S.rod([0, 7, fz], [len - 1, 7, fz], 3.9, 3.7, skin);
      S.ell(len - 1, 7, fz, 4.1, 4.1, 3.7, skin);
      S.rod([len - 1, 7, fz], [len - 1, -2, fz], 3.8, 3.4, skinD);
      S.ln([1, 11.2, fz - 3.6], [len - 2, 11.2, fz - 3.6], crease, 3);
      S.ln([len - 7, 11.3, fz - 1.5], [len - 7, 11.3, fz + 1.5], crease, 3);
    }
    // 親指
    S.rod([-5, 2, 28], [-3, 1, 41], 7.4, 6, skin);
    S.ell(-3, 1, 41, 6, 6, 6, skin);
    S.rod([-3, 1, 41], [0, 0, 52], 6, 4.8, skin);
    S.ell(0, 0, 52, 4.9, 4.9, 4.9, skin);
    S.ell(2.5, 2.5, 51.5, 3, 3, 4.2, nail);
    S.ln([-8, 9, 42], [1, 7, 39], crease, 4);
    S.xf();
    const r = Math.round(2 + up * 3);
    const sx = 10 + fwd, sy = -8, sz = 57 + z;
    S.star(sx, sy, sz, r, spk);
    if (r > 3) for (const [a, b] of [[-2, 2], [2, 2], [-2, -2], [2, -2]]) S.dot(sx + a * 0.8, sy - a * 0.8, sz + b, spk2, 99);
    S.star(22, -14, 40, t % 16 < 8 ? 2 : 1, spk2);
    S.star(-22, 6, 50, (t + 8) % 16 < 8 ? 2 : -1, spk2);
    if (up > 0.4) for (const [x, y] of [[-24, 14], [-16, 18], [12, 16]]) S.ln([x, y, -4], [x, y, 3], speed, 9);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return thumbs_up_hand_iso;
}
]);
