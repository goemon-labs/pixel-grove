window.pixelBatch("5321-iso",[
function(){
const chigaidana_iso = (() => {
  // 床の間の違い棚　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を通し、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 38, OY = 61, K = 0.667;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  const m = (h, dk) => { const b = rgb(h), d = dk || 0.5; return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.52), b, mix(b, [255, 246, 218], 0.26), mix(b, [255, 246, 218], 0.6)].map(pack); };
  const fl = h => { const c = pack(rgb(h)); return [c, c, c, c, c]; };
  const c1 = h => pack(rgb(h));
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const OUT = c1("#251728"), WHITE = c1("#ffffff");

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Ra = (x, y, z, a) => {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  };
  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  const mm = (A, B) => { const o = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]); return o; };

  let prims = [], over = [], curM = null, curT = null;
  const world = p => { if (!curM) return p; const q = mv(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; };
  function add(k, o, iM, iT) {
    let M = curM, t = curT, bc = o.c, bh = o.h;
    if (iM) {
      if (M) { const q = mv(M, iT); t = [q[0] + t[0], q[1] + t[1], q[2] + t[2]]; M = mm(M, iM); }
      else { M = iM; t = iT; }
    }
    if (M) {
      const q = mv(M, o.c), h = o.h;
      bc = [q[0] + t[0], q[1] + t[1], q[2] + t[2]];
      bh = [0, 3, 6].map(j => Math.abs(M[j]) * h[0] + Math.abs(M[j + 1]) * h[1] + Math.abs(M[j + 2]) * h[2]);
    }
    // 全部品を同じ形のオブジェクトにそろえる（描画が速くなる）
    prims.push({ k, c: o.c, e: o.e || null, q: o.q || null, pl: o.pl || null, M: M || null, t: t || null, mat: o.mat, pat: o.pat || null, id: prims.length + 1, bc, bh, near: bc[0] + bc[1] + bc[2] + bh[0] + bh[1] + bh[2] });
  }
  // 凸多角形の柱：axis の向きに a0〜a1 まで伸ばす
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const n = [0, 0, 0]; n[u] = ey / l; n[v] = -ex / l;
      pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
      lo[u] = Math.min(lo[u], p[0]); hi[u] = Math.max(hi[u], p[0]); lo[v] = Math.min(lo[v], p[1]); hi[v] = Math.max(hi[v], p[1]);
    }
    const e = [0, 0, 0]; e[axis] = 1;
    pl.push(e[0], e[1], e[2], a1, -e[0], -e[1], -e[2], -a0);
    lo[axis] = a0; hi[axis] = a1;
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], h: [(hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2, (hi[2] - lo[2]) / 2], mat, pat });
  }
  const S = {
    // 回転：pivot を中心に M で回し、T だけずらす。引数なしで解除
    rot(M, p, T) {
      if (!M) { curM = null; curT = null; return; }
      p = p || [0, 0, 0]; T = T || [0, 0, 0];
      const q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + T[0], p[1] - q[1] + T[1], p[2] - q[2] + T[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2], mat, pat });
    },
    xp(a0, a1, pts, mat, pat) { prism(0, a0, a1, pts, mat, pat); },
    yp(a0, a1, pts, mat, pat) { prism(1, a0, a1, pts, mat, pat); },
    zp(a0, a1, pts, mat, pat) { prism(2, a0, a1, pts, mat, pat); },
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], h: [rm, rm, (z1 - z0) / 2], mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], h: [rx, ry, rz], mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    // 2点を結ぶ丸棒（caps で両端を丸める）
    rod(p, q, r0, r1, mat, pat, caps) {
      let w = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
      const L = Math.hypot(w[0], w[1], w[2]);
      if (L < 0.05) return;
      w = [w[0] / L, w[1] / L, w[2] / L];
      const a = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [a[1] * w[2] - a[2] * w[1], a[2] * w[0] - a[0] * w[2], a[0] * w[1] - a[1] * w[0]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      add(1, { c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], h: [Math.max(r0, r1), Math.max(r0, r1), L / 2], mat, pat }, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p);
      if (caps) { S.ball(p[0], p[1], p[2], r0, mat); S.ball(q[0], q[1], q[2], r1, mat); }
    },
    chain(pts, r0, r1, mat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat);
      for (let i = 0; i <= n; i++) { const r = r0 + (r1 - r0) * i / n; S.ball(pts[i][0], pts[i][1], pts[i][2], r, mat); }
    },
    // 画面基準の座標：u=右、v=手前
    U(u, v, z) { return [(u + v) * 0.7071, (v - u) * 0.7071, z]; },
    P(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; },
    // 立体の表面に描く線（手前に何かあれば隠れる）
    line(p, q, c, bias) {
      const a = S.P(p), b = S.P(q), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), c, a[2] + (b[2] - a[2]) * k + (bias === undefined ? 2.5 : bias)]);
      }
    },
    px(p, c, dx, dy) { const a = S.P(p); over.push([a[0] + (dx || 0), a[1] + (dy || 0), c, 1e9]); },
    spark(p, r, c, c2) {
      const a = S.P(p);
      over.push([a[0], a[1], c2 || WHITE, 1e9]);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : c2 || WHITE;
        over.push([a[0] - k, a[1], cc, 1e9], [a[0] + k, a[1], cc, 1e9], [a[0], a[1] - k, cc, 1e9], [a[0], a[1] + k, cc, 1e9]);
      }
    },
    // ふわっとした粒（煙・冷気・土ぼこり）
    puff(p, r, top, mid, low) {
      const a = S.P(p);
      for (let dy = -r; dy <= r; dy++) for (let dx = -r - 1; dx <= r + 1; dx++) {
        if (Math.abs(dx) + Math.abs(dy) * 1.5 <= r + 1) over.push([a[0] + dx, a[1] + dy, dy > 0 ? low : dx < 0 ? top : mid, 1e9]);
      }
    }
  };

  const H = new Float64Array(7); // 交点：距離・法線・部品内の位置
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      s = hi; H[1] = P[bi]; H[2] = P[bi + 1]; H[3] = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || (D < 0 && A > 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (Math.abs(dz) < 1e-9) { if (oz < q[2] || oz > q[3]) return false; za = -1e9; zb = 1e9; }
      // A<0（円すいを先端側から見る）では交点の外側が内部になる
      let cap;
      if (A > 0) { cap = sb >= zb; s = cap ? zb : sb; if (s < (sa > za ? sa : za)) return false; }
      else { cap = D < 0 || zb >= sb; s = cap ? zb : Math.min(sa, zb); if (s < za) return false; }
      if (cap) { H[1] = 0; H[2] = 0; H[3] = dz > 0 ? 1 : -1; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        H[1] = x / l; H[2] = y / l; H[3] = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      H[1] = nx / l; H[2] = ny / l; H[3] = nz / l;
    }
    H[0] = s; H[4] = ox + s * dx; H[5] = oy + s * dy; H[6] = oz + s * dz;
    return true;
  }

  // 光は左上手前から：上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;

  const wall = m("#e8d2a4", 0.38), wallL = m("#c9a878", 0.42), wood = m("#9a5a2c", 0.48), woodD = m("#6b3720"), woodL = m("#c5833f", 0.4), door = m("#fff0cc", 0.34), green = m("#39a34a"), jar = m("#2a56b0", 0.48), jarL = m("#e9ecf7"), paper = m("#fff6dc", 0.34), red = m("#d02432"), gold = m("#ffcb3d"), pink = fl("#ee6f98"), twig = fl("#6b3720");
  function build(f, t, S) {
    // 床の間の奥壁と柱
    S.box(-28, 28, -13, -9, 0, 55, wall, (x, y, z, nx, ny, nz) => (ny > 0.5 && (z > 51 || (x + 40) % 9 < 1) ? wallL : wall));
    for (const x of [-31, 27]) S.box(x, x + 4, -13, -6, 0, 57, wood);
    S.box(-31, 31, -13, -6, 55, 60, woodD);
    // 下の地袋
    S.box(-27, 27, -9, 8, 0, 13, woodD, (x, y, z, nx, ny, nz) => {
      if (ny > 0.5 && z > 2 && z < 11 && Math.abs(x) < 24) {
        if (Math.abs(x) < 1) return woodD;
        if (Math.abs(Math.abs(x) - 4) < 1.2 && Math.abs(z - 6.5) < 1.2) return woodD;
        if ((Math.abs(x + 14) < 5 && Math.abs(z - 5 - Math.abs(x + 14) * 0.4) < 0.9) || (Math.abs(x - 14) < 5 && Math.abs(z - 8 + Math.abs(x - 14) * 0.4) < 0.9)) return green;
        return door;
      }
      return woodD;
    });
    S.box(-28, 28, -9, 9, 13, 16, woodL);
    // 違い棚の二枚板と束
    S.box(-27, 3, -9, 4, 36, 39, wood);
    S.box(-3, 27, -9, 6, 24, 27, wood);
    S.box(-2.5, 2.5, -5, 0, 27, 36, woodD);
    S.box(-27, -23, -9, 4, 39, 41.5, woodD);
    S.box(23, 27, -9, 6, 27, 29.5, woodD);
    // 上の壺と梅の枝
    S.ell(-14, -2, 46, 7, 7, 6.6, jar, (x, y, z) => (Math.abs(z - 46.5 - Math.abs(((x - y) % 5 + 5) % 5 - 2.5) + 1.2) < 0.8 ? jarL : jar));
    S.cyl(-14, -2, 51, 54.5, 2.6, 3.4, jar);
    S.cyl(-14, -2, 39, 40.5, 4, 4, woodD);
    S.line([-14, -2, 54], [-9, -2, 61], twig[0], 900); S.line([-12, -2, 57], [-15, -2, 61], twig[0], 900);
    for (const p of [[-9, -2, 61], [-15, -2, 61], [-11, -2, 58]]) { S.px(p, pink[0]); S.px(p, pink[0], 1, 0); S.px(p, c1("#ffb0c4"), 0, -1); }
    // 下の巻物
    S.rod([6, 0, 30.5], [21, 0, 30.5], 3.4, 3.4, paper);
    for (const x of [5, 22]) S.rod([x - 1.2, 0, 30.5], [x + 1.2, 0, 30.5], 4, 4, woodL);
    S.rod([11.5, 0, 30.5], [15, 0, 30.5], 3.8, 3.8, red);
    S.line([13, 3.6, 30], [17, 6.5, 24], c1("#ffcb3d"), 6);
    const g = f < 24 ? [-14, 5, 47] : [13, 5, 32];
    const k = (f % 24) / 24;
    if (k > 0.15) {
      S.spark([g[0] - 5 + k * 10, g[1], g[2] + 1], k < 0.4 || k > 0.8 ? 1 : 3, c1("#fff09a"));
      S.spark([g[0] + 6, g[1], g[2] + 7], k > 0.4 && k < 0.7 ? 2 : 1, c1("#fff09a"), c1("#fff09a"));
    }
    if (f >= 20 && f < 28) { const u = (f - 20) / 8; S.spark([lerp(-7, 6, u), 8, lerp(45, 33, u)], 2, c1("#ffcb3d"), c1("#fff09a")); }
  }

  function render(f) {
    prims = []; over = []; curM = null; curT = null;
    build(f, f / N, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    // 手前の立体から描き、隠れる画素は計算を省く
    prims.sort((a, b) => b.near - a.near);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * (p.bh[0] + p.bh[1]) + 1, ry = K * ((p.bh[0] + p.bh[1]) * 0.5 + p.bh[2]) + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= p.near || !hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * H[0];
          if (d <= dep[i]) continue;
          const hx = H[1], hy = H[2], hz = H[3];
          let nx = hx, ny = hy, nz = hz;
          if (M) { nx = M[0] * hx + M[1] * hy + M[2] * hz; ny = M[3] * hx + M[4] * hy + M[5] * hz; nz = M[6] * hx + M[7] * hy + M[8] * hz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(H[4], H[5], H[6], hx, hy, hz); if (!r) continue; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = d; oid[i] = p.id;
          col[i] = r[l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 4;
          out[i] = (oid[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (oid[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (oid[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (oid[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          out[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (q[3] >= dep[i]) out[i] = q[2];
    }
  }

  const cache = []; // 一度描いたコマは使い回す
  render(0); cache[0] = out.slice(); // 読み込み時に最初の1コマを用意
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    if (cache[f]) out.set(cache[f]);
    else { render(f); cache[f] = out.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chigaidana_iso;
},
function(){
const key_hook_rack_iso = (() => {
  // 壁掛けの鍵フック　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を通し、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 43, OY = 61, K = 0.759;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  const m = (h, dk) => { const b = rgb(h), d = dk || 0.5; return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.52), b, mix(b, [255, 246, 218], 0.26), mix(b, [255, 246, 218], 0.6)].map(pack); };
  const fl = h => { const c = pack(rgb(h)); return [c, c, c, c, c]; };
  const c1 = h => pack(rgb(h));
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const OUT = c1("#251728"), WHITE = c1("#ffffff");

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Ra = (x, y, z, a) => {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  };
  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  const mm = (A, B) => { const o = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]); return o; };

  let prims = [], over = [], curM = null, curT = null;
  const world = p => { if (!curM) return p; const q = mv(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; };
  function add(k, o, iM, iT) {
    let M = curM, t = curT, bc = o.c, bh = o.h;
    if (iM) {
      if (M) { const q = mv(M, iT); t = [q[0] + t[0], q[1] + t[1], q[2] + t[2]]; M = mm(M, iM); }
      else { M = iM; t = iT; }
    }
    if (M) {
      const q = mv(M, o.c), h = o.h;
      bc = [q[0] + t[0], q[1] + t[1], q[2] + t[2]];
      bh = [0, 3, 6].map(j => Math.abs(M[j]) * h[0] + Math.abs(M[j + 1]) * h[1] + Math.abs(M[j + 2]) * h[2]);
    }
    // 全部品を同じ形のオブジェクトにそろえる（描画が速くなる）
    prims.push({ k, c: o.c, e: o.e || null, q: o.q || null, pl: o.pl || null, M: M || null, t: t || null, mat: o.mat, pat: o.pat || null, id: prims.length + 1, bc, bh, near: bc[0] + bc[1] + bc[2] + bh[0] + bh[1] + bh[2] });
  }
  // 凸多角形の柱：axis の向きに a0〜a1 まで伸ばす
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const n = [0, 0, 0]; n[u] = ey / l; n[v] = -ex / l;
      pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
      lo[u] = Math.min(lo[u], p[0]); hi[u] = Math.max(hi[u], p[0]); lo[v] = Math.min(lo[v], p[1]); hi[v] = Math.max(hi[v], p[1]);
    }
    const e = [0, 0, 0]; e[axis] = 1;
    pl.push(e[0], e[1], e[2], a1, -e[0], -e[1], -e[2], -a0);
    lo[axis] = a0; hi[axis] = a1;
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], h: [(hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2, (hi[2] - lo[2]) / 2], mat, pat });
  }
  const S = {
    // 回転：pivot を中心に M で回し、T だけずらす。引数なしで解除
    rot(M, p, T) {
      if (!M) { curM = null; curT = null; return; }
      p = p || [0, 0, 0]; T = T || [0, 0, 0];
      const q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + T[0], p[1] - q[1] + T[1], p[2] - q[2] + T[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2], mat, pat });
    },
    xp(a0, a1, pts, mat, pat) { prism(0, a0, a1, pts, mat, pat); },
    yp(a0, a1, pts, mat, pat) { prism(1, a0, a1, pts, mat, pat); },
    zp(a0, a1, pts, mat, pat) { prism(2, a0, a1, pts, mat, pat); },
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], h: [rm, rm, (z1 - z0) / 2], mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], h: [rx, ry, rz], mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    // 2点を結ぶ丸棒（caps で両端を丸める）
    rod(p, q, r0, r1, mat, pat, caps) {
      let w = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
      const L = Math.hypot(w[0], w[1], w[2]);
      if (L < 0.05) return;
      w = [w[0] / L, w[1] / L, w[2] / L];
      const a = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [a[1] * w[2] - a[2] * w[1], a[2] * w[0] - a[0] * w[2], a[0] * w[1] - a[1] * w[0]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      add(1, { c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], h: [Math.max(r0, r1), Math.max(r0, r1), L / 2], mat, pat }, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p);
      if (caps) { S.ball(p[0], p[1], p[2], r0, mat); S.ball(q[0], q[1], q[2], r1, mat); }
    },
    chain(pts, r0, r1, mat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat);
      for (let i = 0; i <= n; i++) { const r = r0 + (r1 - r0) * i / n; S.ball(pts[i][0], pts[i][1], pts[i][2], r, mat); }
    },
    // 画面基準の座標：u=右、v=手前
    U(u, v, z) { return [(u + v) * 0.7071, (v - u) * 0.7071, z]; },
    P(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; },
    // 立体の表面に描く線（手前に何かあれば隠れる）
    line(p, q, c, bias) {
      const a = S.P(p), b = S.P(q), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), c, a[2] + (b[2] - a[2]) * k + (bias === undefined ? 2.5 : bias)]);
      }
    },
    px(p, c, dx, dy) { const a = S.P(p); over.push([a[0] + (dx || 0), a[1] + (dy || 0), c, 1e9]); },
    spark(p, r, c, c2) {
      const a = S.P(p);
      over.push([a[0], a[1], c2 || WHITE, 1e9]);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : c2 || WHITE;
        over.push([a[0] - k, a[1], cc, 1e9], [a[0] + k, a[1], cc, 1e9], [a[0], a[1] - k, cc, 1e9], [a[0], a[1] + k, cc, 1e9]);
      }
    },
    // ふわっとした粒（煙・冷気・土ぼこり）
    puff(p, r, top, mid, low) {
      const a = S.P(p);
      for (let dy = -r; dy <= r; dy++) for (let dx = -r - 1; dx <= r + 1; dx++) {
        if (Math.abs(dx) + Math.abs(dy) * 1.5 <= r + 1) over.push([a[0] + dx, a[1] + dy, dy > 0 ? low : dx < 0 ? top : mid, 1e9]);
      }
    }
  };

  const H = new Float64Array(7); // 交点：距離・法線・部品内の位置
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      s = hi; H[1] = P[bi]; H[2] = P[bi + 1]; H[3] = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || (D < 0 && A > 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (Math.abs(dz) < 1e-9) { if (oz < q[2] || oz > q[3]) return false; za = -1e9; zb = 1e9; }
      // A<0（円すいを先端側から見る）では交点の外側が内部になる
      let cap;
      if (A > 0) { cap = sb >= zb; s = cap ? zb : sb; if (s < (sa > za ? sa : za)) return false; }
      else { cap = D < 0 || zb >= sb; s = cap ? zb : Math.min(sa, zb); if (s < za) return false; }
      if (cap) { H[1] = 0; H[2] = 0; H[3] = dz > 0 ? 1 : -1; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        H[1] = x / l; H[2] = y / l; H[3] = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      H[1] = nx / l; H[2] = ny / l; H[3] = nz / l;
    }
    H[0] = s; H[4] = ox + s * dx; H[5] = oy + s * dy; H[6] = oz + s * dz;
    return true;
  }

  // 光は左上手前から：上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;

  const board = m("#c5833f", 0.44), boardL = m("#9a5a2c"), roof = m("#d02432", 0.48), glass = m("#3d8be0", 0.36), frameW = m("#fff0cc", 0.35), hook = m("#cf8d1e"), steel = m("#c8cbe0", 0.46), brass = m("#ffcb3d", 0.42), tagA = m("#3d8be0"), tagB = m("#39a34a");
  function key(S, x, ang, mat, tag) {
    const z = 28;
    S.rot(Ry(ang), [x, 6, z]);
    for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; S.ball(x + Math.cos(a) * 3.8, 6, z - 4 + Math.sin(a) * 3.8, 1.55, mat); }
    S.box(x - 1.5, x + 1.5, 5, 7.4, z - 21, z - 7, mat);
    S.box(x + 1, x + 4.5, 5, 7.4, z - 21, z - 18.5, mat);
    S.box(x + 1, x + 3.5, 5, 7.4, z - 16.5, z - 14.5, mat);
    if (tag) {
      S.line([x - 1, 8.5, z - 7], [x - 6, 8.5, z - 12], c1("#8b8ea8"), 4);
      S.box(x - 10, x - 3.5, 7, 9.5, z - 22, z - 11, tag);
      S.px([x - 6.5, 10, z - 14], c1("#ffffff"));
    }
    S.rot();
  }
  function build(f, t, S) {
    let fly = 0, shake = 0;
    if (f < 12) fly = 1 - ease(f / 12);
    else if (f < 36) { const k = (f - 12) / 24; shake = Math.sin(k * TAU * 2.5) * (1 - k); }
    else if (f >= 40) fly = ease((f - 40) / 8);
    const jolt = f >= 12 && f < 18 ? (f % 2 ? 0.8 : -0.8) : 0;
    S.rot(I3, [0, 0, 0], [jolt, 0, 0]);
    S.yp(-4, 2, [[-24, 22], [24, 22], [24, 45], [0, 62], [-24, 45]], board, (x, y, z, nx, ny, nz) => (ny > 0.5 && (Math.abs(z - 32) < 0.6 || Math.abs(z - 41) < 0.6 || Math.abs(z - 23.5) < 1) ? boardL : board));
    S.yp(-5, 5, [[-30, 42], [0, 63], [0, 69], [-30, 48]], roof);
    S.yp(-5, 5, [[0, 63], [30, 42], [30, 48], [0, 69]], roof);
    S.yp(2, 4, Array.from({ length: 12 }, (_, i) => [Math.cos(i / 12 * TAU) * 6.5, 50 + Math.sin(i / 12 * TAU) * 6.5]), frameW, (x, y, z) => (Math.hypot(x, z - 50) < 4.8 && Math.abs(x) > 0.7 && Math.abs(z - 50) > 0.7 ? glass : frameW));
    for (const x of [-16, 0, 16]) {
      S.box(x - 3.5, x + 3.5, 2, 4, 30, 36, hook);
      S.rod([x, 3, 31], [x, 7.5, 28], 1.4, 1.4, brass, null, true);
    }
    S.rot();
    const sw = shake * 0.28 + Math.sin(t * TAU) * 0.05;
    key(S, -16 + jolt, sw, steel, tagA);
    key(S, jolt, -sw * 0.8, brass, null);
    if (fly < 0.98) {
      S.rot();
      const dx = fly * 9, dz = -fly * 4;
      key(S, 16 + jolt + dx, -shake * 0.5 - fly * 0.7, brass, tagB);
    }
    if (f >= 12 && f < 24) {
      const k = f % 4 < 2 ? 2 : 1;
      S.spark([26, 8, 26], k, c1("#ffcb3d"), c1("#fff09a")); S.spark([8, 10, 6], 3 - k, c1("#ffcb3d"), c1("#fff09a")); S.spark([-30, 8, 16], k, c1("#ffcb3d"), c1("#fff09a"));
      S.line([27, 8, 16], [32, 8, 16], c1("#ffcb3d"), 900); S.line([26, 8, 33], [30, 8, 36], c1("#ffcb3d"), 900);
    }
  }

  function render(f) {
    prims = []; over = []; curM = null; curT = null;
    build(f, f / N, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    // 手前の立体から描き、隠れる画素は計算を省く
    prims.sort((a, b) => b.near - a.near);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * (p.bh[0] + p.bh[1]) + 1, ry = K * ((p.bh[0] + p.bh[1]) * 0.5 + p.bh[2]) + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= p.near || !hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * H[0];
          if (d <= dep[i]) continue;
          const hx = H[1], hy = H[2], hz = H[3];
          let nx = hx, ny = hy, nz = hz;
          if (M) { nx = M[0] * hx + M[1] * hy + M[2] * hz; ny = M[3] * hx + M[4] * hy + M[5] * hz; nz = M[6] * hx + M[7] * hy + M[8] * hz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(H[4], H[5], H[6], hx, hy, hz); if (!r) continue; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = d; oid[i] = p.id;
          col[i] = r[l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 4;
          out[i] = (oid[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (oid[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (oid[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (oid[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          out[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (q[3] >= dep[i]) out[i] = q[2];
    }
  }

  const cache = []; // 一度描いたコマは使い回す
  render(0); cache[0] = out.slice(); // 読み込み時に最初の1コマを用意
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    if (cache[f]) out.set(cache[f]);
    else { render(f); cache[f] = out.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return key_hook_rack_iso;
},
function(){
const iko_rack_iso = (() => {
  // 着物を掛ける衣桁　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を通し、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 41, OY = 59, K = 0.68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  const m = (h, dk) => { const b = rgb(h), d = dk || 0.5; return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.52), b, mix(b, [255, 246, 218], 0.26), mix(b, [255, 246, 218], 0.6)].map(pack); };
  const fl = h => { const c = pack(rgb(h)); return [c, c, c, c, c]; };
  const c1 = h => pack(rgb(h));
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const OUT = c1("#251728"), WHITE = c1("#ffffff");

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Ra = (x, y, z, a) => {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  };
  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  const mm = (A, B) => { const o = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]); return o; };

  let prims = [], over = [], curM = null, curT = null;
  const world = p => { if (!curM) return p; const q = mv(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; };
  function add(k, o, iM, iT) {
    let M = curM, t = curT, bc = o.c, bh = o.h;
    if (iM) {
      if (M) { const q = mv(M, iT); t = [q[0] + t[0], q[1] + t[1], q[2] + t[2]]; M = mm(M, iM); }
      else { M = iM; t = iT; }
    }
    if (M) {
      const q = mv(M, o.c), h = o.h;
      bc = [q[0] + t[0], q[1] + t[1], q[2] + t[2]];
      bh = [0, 3, 6].map(j => Math.abs(M[j]) * h[0] + Math.abs(M[j + 1]) * h[1] + Math.abs(M[j + 2]) * h[2]);
    }
    // 全部品を同じ形のオブジェクトにそろえる（描画が速くなる）
    prims.push({ k, c: o.c, e: o.e || null, q: o.q || null, pl: o.pl || null, M: M || null, t: t || null, mat: o.mat, pat: o.pat || null, id: prims.length + 1, bc, bh, near: bc[0] + bc[1] + bc[2] + bh[0] + bh[1] + bh[2] });
  }
  // 凸多角形の柱：axis の向きに a0〜a1 まで伸ばす
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const n = [0, 0, 0]; n[u] = ey / l; n[v] = -ex / l;
      pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
      lo[u] = Math.min(lo[u], p[0]); hi[u] = Math.max(hi[u], p[0]); lo[v] = Math.min(lo[v], p[1]); hi[v] = Math.max(hi[v], p[1]);
    }
    const e = [0, 0, 0]; e[axis] = 1;
    pl.push(e[0], e[1], e[2], a1, -e[0], -e[1], -e[2], -a0);
    lo[axis] = a0; hi[axis] = a1;
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], h: [(hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2, (hi[2] - lo[2]) / 2], mat, pat });
  }
  const S = {
    // 回転：pivot を中心に M で回し、T だけずらす。引数なしで解除
    rot(M, p, T) {
      if (!M) { curM = null; curT = null; return; }
      p = p || [0, 0, 0]; T = T || [0, 0, 0];
      const q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + T[0], p[1] - q[1] + T[1], p[2] - q[2] + T[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2], mat, pat });
    },
    xp(a0, a1, pts, mat, pat) { prism(0, a0, a1, pts, mat, pat); },
    yp(a0, a1, pts, mat, pat) { prism(1, a0, a1, pts, mat, pat); },
    zp(a0, a1, pts, mat, pat) { prism(2, a0, a1, pts, mat, pat); },
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], h: [rm, rm, (z1 - z0) / 2], mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], h: [rx, ry, rz], mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    // 2点を結ぶ丸棒（caps で両端を丸める）
    rod(p, q, r0, r1, mat, pat, caps) {
      let w = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
      const L = Math.hypot(w[0], w[1], w[2]);
      if (L < 0.05) return;
      w = [w[0] / L, w[1] / L, w[2] / L];
      const a = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [a[1] * w[2] - a[2] * w[1], a[2] * w[0] - a[0] * w[2], a[0] * w[1] - a[1] * w[0]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      add(1, { c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], h: [Math.max(r0, r1), Math.max(r0, r1), L / 2], mat, pat }, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p);
      if (caps) { S.ball(p[0], p[1], p[2], r0, mat); S.ball(q[0], q[1], q[2], r1, mat); }
    },
    chain(pts, r0, r1, mat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat);
      for (let i = 0; i <= n; i++) { const r = r0 + (r1 - r0) * i / n; S.ball(pts[i][0], pts[i][1], pts[i][2], r, mat); }
    },
    // 画面基準の座標：u=右、v=手前
    U(u, v, z) { return [(u + v) * 0.7071, (v - u) * 0.7071, z]; },
    P(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; },
    // 立体の表面に描く線（手前に何かあれば隠れる）
    line(p, q, c, bias) {
      const a = S.P(p), b = S.P(q), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), c, a[2] + (b[2] - a[2]) * k + (bias === undefined ? 2.5 : bias)]);
      }
    },
    px(p, c, dx, dy) { const a = S.P(p); over.push([a[0] + (dx || 0), a[1] + (dy || 0), c, 1e9]); },
    spark(p, r, c, c2) {
      const a = S.P(p);
      over.push([a[0], a[1], c2 || WHITE, 1e9]);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : c2 || WHITE;
        over.push([a[0] - k, a[1], cc, 1e9], [a[0] + k, a[1], cc, 1e9], [a[0], a[1] - k, cc, 1e9], [a[0], a[1] + k, cc, 1e9]);
      }
    },
    // ふわっとした粒（煙・冷気・土ぼこり）
    puff(p, r, top, mid, low) {
      const a = S.P(p);
      for (let dy = -r; dy <= r; dy++) for (let dx = -r - 1; dx <= r + 1; dx++) {
        if (Math.abs(dx) + Math.abs(dy) * 1.5 <= r + 1) over.push([a[0] + dx, a[1] + dy, dy > 0 ? low : dx < 0 ? top : mid, 1e9]);
      }
    }
  };

  const H = new Float64Array(7); // 交点：距離・法線・部品内の位置
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      s = hi; H[1] = P[bi]; H[2] = P[bi + 1]; H[3] = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || (D < 0 && A > 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (Math.abs(dz) < 1e-9) { if (oz < q[2] || oz > q[3]) return false; za = -1e9; zb = 1e9; }
      // A<0（円すいを先端側から見る）では交点の外側が内部になる
      let cap;
      if (A > 0) { cap = sb >= zb; s = cap ? zb : sb; if (s < (sa > za ? sa : za)) return false; }
      else { cap = D < 0 || zb >= sb; s = cap ? zb : Math.min(sa, zb); if (s < za) return false; }
      if (cap) { H[1] = 0; H[2] = 0; H[3] = dz > 0 ? 1 : -1; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        H[1] = x / l; H[2] = y / l; H[3] = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      H[1] = nx / l; H[2] = ny / l; H[3] = nz / l;
    }
    H[0] = s; H[4] = ox + s * dx; H[5] = oy + s * dy; H[6] = oz + s * dz;
    return true;
  }

  // 光は左上手前から：上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;

  const lacquer = m("#3b2c55", 0.5), gold = m("#ffcb3d", 0.4), red = m("#d02432", 0.46), redD = m("#a3162a"), white = m("#f4f4fa", 0.3), navy = m("#2a56b0"), pink = m("#ee6f98", 0.4), lining = m("#ff7a64", 0.4);
  const CRANES = [[-9, 14, 1], [10, 19, -1], [-6, 29, 1], [8, 38, -1]];
  function crane(x, z, cx, cz, d) {
    const u = (x - cx) * d, v = z - cz;
    if (Math.abs(v) < 1 && u > -3 && u < 3.5) return white;
    if (u > 2 && u < 4.5 && v >= 0 && v < 2.8) return u > 3.4 && v > 1.6 ? red : white;
    const au = Math.abs(u);
    if (au < 6.5 && v > au * 0.55 - 0.6 && v < au * 0.55 + 2.2) return au > 5 ? navy : white;
    return null;
  }
  function build(f, t, S) {
    for (const x of [-27, 23]) {
      S.box(x - 2, x + 6, -10, 10, 0, 4, lacquer);
      S.box(x - 2.5, x + 6.5, 9, 11, 0, 4.5, gold);
      S.box(x, x + 4, -2.5, 2.5, 4, 57, lacquer, (lx, ly, z) => ((z > 4 && z < 8) || (z > 30 && z < 32) ? gold : lacquer));
    }
    S.box(-32, 32, -2.5, 2.5, 55, 60, lacquer, x => (Math.abs(x) > 28 || Math.abs(x) < 2 || Math.abs(Math.abs(x) - 17) < 1.2 ? gold : lacquer));
    S.box(-23, 23, -1.5, 1.5, 9, 12, lacquer);
    // 掛け広げた打掛
    for (const s of [-1, 1]) {
      S.yp(2, 4.5, [[s * 8, 55], [s * 22, 54], [s * 22, 26], [s * 17, 22], [s * 9, 26]], red, (x, y, z) => {
        const ax = Math.abs(x);
        if (ax > 20.5 || z < 24.5 + Math.max(0, ax - 17) * 0.6) return gold;
        for (const q of [[15, 45], [17, 33], [12, 36]]) { const r = Math.hypot(ax - q[0], z - q[1]); if (r < 1) return gold; if (r < 2.6) return pink; }
        return red;
      });
    }
    S.yp(2.5, 5.5, [[-10, 57], [10, 57], [12, 35], [18, 12], [22, 6], [-22, 6], [-18, 12], [-12, 35]], red, (x, y, z, nx, ny, nz) => {
      if (z < 8) return gold;
      if (z < 9.5) return redD;
      if (z > 38 && Math.abs(x) < (z - 38) * 0.4) return Math.abs(x) > (z - 38) * 0.4 - 2 ? gold : white;
      if (z <= 38 && Math.abs(x) < 0.8) return gold;
      for (const c of CRANES) { const q = crane(x, z, c[0], c[1], c[2]); if (q) return q; }
      if (z < 16 && ((x + 60) % 7) < 3 && Math.abs(z - 11.5 - ((x + 60) % 7 < 1.5 ? 0 : 1.2)) < 1) return navy;
      return red;
    });
    const k = Math.floor(f / 12), j = f % 12;
    const c = CRANES[k % 4];
    S.spark([c[0] + 4, 9, c[1] + 4], j < 3 ? 1 : j < 8 ? 3 : 2, c1("#fff09a"));
    if (j > 4) S.spark([c[0] - 5, 9, c[1] - 2], 1, c1("#ffcb3d"), c1("#fff09a"));
  }

  function render(f) {
    prims = []; over = []; curM = null; curT = null;
    build(f, f / N, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    // 手前の立体から描き、隠れる画素は計算を省く
    prims.sort((a, b) => b.near - a.near);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * (p.bh[0] + p.bh[1]) + 1, ry = K * ((p.bh[0] + p.bh[1]) * 0.5 + p.bh[2]) + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= p.near || !hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * H[0];
          if (d <= dep[i]) continue;
          const hx = H[1], hy = H[2], hz = H[3];
          let nx = hx, ny = hy, nz = hz;
          if (M) { nx = M[0] * hx + M[1] * hy + M[2] * hz; ny = M[3] * hx + M[4] * hy + M[5] * hz; nz = M[6] * hx + M[7] * hy + M[8] * hz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(H[4], H[5], H[6], hx, hy, hz); if (!r) continue; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = d; oid[i] = p.id;
          col[i] = r[l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 4;
          out[i] = (oid[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (oid[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (oid[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (oid[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          out[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (q[3] >= dep[i]) out[i] = q[2];
    }
  }

  const cache = []; // 一度描いたコマは使い回す
  render(0); cache[0] = out.slice(); // 読み込み時に最初の1コマを用意
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    if (cache[f]) out.set(cache[f]);
    else { render(f); cache[f] = out.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iko_rack_iso;
},
function(){
const choba_lattice_iso = (() => {
  // 帳場格子と銭箱　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を通し、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 49, K = 0.617;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  const m = (h, dk) => { const b = rgb(h), d = dk || 0.5; return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.52), b, mix(b, [255, 246, 218], 0.26), mix(b, [255, 246, 218], 0.6)].map(pack); };
  const fl = h => { const c = pack(rgb(h)); return [c, c, c, c, c]; };
  const c1 = h => pack(rgb(h));
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const OUT = c1("#251728"), WHITE = c1("#ffffff");

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Ra = (x, y, z, a) => {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  };
  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  const mm = (A, B) => { const o = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]); return o; };

  let prims = [], over = [], curM = null, curT = null;
  const world = p => { if (!curM) return p; const q = mv(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; };
  function add(k, o, iM, iT) {
    let M = curM, t = curT, bc = o.c, bh = o.h;
    if (iM) {
      if (M) { const q = mv(M, iT); t = [q[0] + t[0], q[1] + t[1], q[2] + t[2]]; M = mm(M, iM); }
      else { M = iM; t = iT; }
    }
    if (M) {
      const q = mv(M, o.c), h = o.h;
      bc = [q[0] + t[0], q[1] + t[1], q[2] + t[2]];
      bh = [0, 3, 6].map(j => Math.abs(M[j]) * h[0] + Math.abs(M[j + 1]) * h[1] + Math.abs(M[j + 2]) * h[2]);
    }
    // 全部品を同じ形のオブジェクトにそろえる（描画が速くなる）
    prims.push({ k, c: o.c, e: o.e || null, q: o.q || null, pl: o.pl || null, M: M || null, t: t || null, mat: o.mat, pat: o.pat || null, id: prims.length + 1, bc, bh, near: bc[0] + bc[1] + bc[2] + bh[0] + bh[1] + bh[2] });
  }
  // 凸多角形の柱：axis の向きに a0〜a1 まで伸ばす
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const n = [0, 0, 0]; n[u] = ey / l; n[v] = -ex / l;
      pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
      lo[u] = Math.min(lo[u], p[0]); hi[u] = Math.max(hi[u], p[0]); lo[v] = Math.min(lo[v], p[1]); hi[v] = Math.max(hi[v], p[1]);
    }
    const e = [0, 0, 0]; e[axis] = 1;
    pl.push(e[0], e[1], e[2], a1, -e[0], -e[1], -e[2], -a0);
    lo[axis] = a0; hi[axis] = a1;
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], h: [(hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2, (hi[2] - lo[2]) / 2], mat, pat });
  }
  const S = {
    // 回転：pivot を中心に M で回し、T だけずらす。引数なしで解除
    rot(M, p, T) {
      if (!M) { curM = null; curT = null; return; }
      p = p || [0, 0, 0]; T = T || [0, 0, 0];
      const q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + T[0], p[1] - q[1] + T[1], p[2] - q[2] + T[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2], mat, pat });
    },
    xp(a0, a1, pts, mat, pat) { prism(0, a0, a1, pts, mat, pat); },
    yp(a0, a1, pts, mat, pat) { prism(1, a0, a1, pts, mat, pat); },
    zp(a0, a1, pts, mat, pat) { prism(2, a0, a1, pts, mat, pat); },
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], h: [rm, rm, (z1 - z0) / 2], mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], h: [rx, ry, rz], mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    // 2点を結ぶ丸棒（caps で両端を丸める）
    rod(p, q, r0, r1, mat, pat, caps) {
      let w = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
      const L = Math.hypot(w[0], w[1], w[2]);
      if (L < 0.05) return;
      w = [w[0] / L, w[1] / L, w[2] / L];
      const a = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [a[1] * w[2] - a[2] * w[1], a[2] * w[0] - a[0] * w[2], a[0] * w[1] - a[1] * w[0]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      add(1, { c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], h: [Math.max(r0, r1), Math.max(r0, r1), L / 2], mat, pat }, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p);
      if (caps) { S.ball(p[0], p[1], p[2], r0, mat); S.ball(q[0], q[1], q[2], r1, mat); }
    },
    chain(pts, r0, r1, mat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat);
      for (let i = 0; i <= n; i++) { const r = r0 + (r1 - r0) * i / n; S.ball(pts[i][0], pts[i][1], pts[i][2], r, mat); }
    },
    // 画面基準の座標：u=右、v=手前
    U(u, v, z) { return [(u + v) * 0.7071, (v - u) * 0.7071, z]; },
    P(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; },
    // 立体の表面に描く線（手前に何かあれば隠れる）
    line(p, q, c, bias) {
      const a = S.P(p), b = S.P(q), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), c, a[2] + (b[2] - a[2]) * k + (bias === undefined ? 2.5 : bias)]);
      }
    },
    px(p, c, dx, dy) { const a = S.P(p); over.push([a[0] + (dx || 0), a[1] + (dy || 0), c, 1e9]); },
    spark(p, r, c, c2) {
      const a = S.P(p);
      over.push([a[0], a[1], c2 || WHITE, 1e9]);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : c2 || WHITE;
        over.push([a[0] - k, a[1], cc, 1e9], [a[0] + k, a[1], cc, 1e9], [a[0], a[1] - k, cc, 1e9], [a[0], a[1] + k, cc, 1e9]);
      }
    },
    // ふわっとした粒（煙・冷気・土ぼこり）
    puff(p, r, top, mid, low) {
      const a = S.P(p);
      for (let dy = -r; dy <= r; dy++) for (let dx = -r - 1; dx <= r + 1; dx++) {
        if (Math.abs(dx) + Math.abs(dy) * 1.5 <= r + 1) over.push([a[0] + dx, a[1] + dy, dy > 0 ? low : dx < 0 ? top : mid, 1e9]);
      }
    }
  };

  const H = new Float64Array(7); // 交点：距離・法線・部品内の位置
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      s = hi; H[1] = P[bi]; H[2] = P[bi + 1]; H[3] = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || (D < 0 && A > 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (Math.abs(dz) < 1e-9) { if (oz < q[2] || oz > q[3]) return false; za = -1e9; zb = 1e9; }
      // A<0（円すいを先端側から見る）では交点の外側が内部になる
      let cap;
      if (A > 0) { cap = sb >= zb; s = cap ? zb : sb; if (s < (sa > za ? sa : za)) return false; }
      else { cap = D < 0 || zb >= sb; s = cap ? zb : Math.min(sa, zb); if (s < za) return false; }
      if (cap) { H[1] = 0; H[2] = 0; H[3] = dz > 0 ? 1 : -1; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        H[1] = x / l; H[2] = y / l; H[3] = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      H[1] = nx / l; H[2] = ny / l; H[3] = nz / l;
    }
    H[0] = s; H[4] = ox + s * dx; H[5] = oy + s * dy; H[6] = oz + s * dz;
    return true;
  }

  // 光は左上手前から：上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;

  const m0 = m("#a4b466", 0.42), wood = m("#9a5a2c", 0.48), woodL = m("#c5833f", 0.42), woodD = m("#6b3720"), mat = m("#b8c878", 0.42), edge = m("#2f6e4a"), paper = m("#fff6dc", 0.3), ink = m("#57586e"), coin = m("#ffcb3d", 0.42), hole = fl("#6b3720"), slot = fl("#251728");
  function build(f, t, S) {
    S.box(-29, 29, -25, 24, 0, 3, mat, (x, y, z, nx, ny, nz) => (nz > 0.5 && y > 20 ? edge : nz > 0.5 && (Math.floor(x + 40) % 4 === 0) ? m0 : mat));
    // 三方を囲う格子（奥と左右）
    const rail = (x0, x1, y0, y1) => { S.box(x0, x1, y0, y1, 3, 6, woodD); S.box(x0, x1, y0, y1, 24, 27.5, woodL); };
    rail(-27, 27, -23, -20);
    rail(-27, -24, -20, 14);
    rail(24, 27, -20, 14);
    for (let x = -25.5; x <= 26; x += 8.5) S.box(x - 1, x + 1, -22.5, -20.5, 6, 24, wood);
    for (let y = -13; y <= 13; y += 8.6) {
      S.box(-26.5, -24.5, y - 1, y + 1, 6, 24, wood);
      S.box(24.5, 26.5, y - 1, y + 1, 6, 24, wood);
    }
    for (const x of [-25.5, 25.5]) { S.box(x - 2, x + 2, -23.5, -19.5, 3, 30, woodD); S.box(x - 2, x + 2, 11, 15, 3, 30, woodD); }
    // 文机と大福帳
    for (const x of [-19, 7]) S.box(x, x + 3, -3, 13, 3, 11, woodD);
    S.box(-21, 12, -5, 15, 11, 14, woodL);
    S.box(-18, 8, -2, 12, 14, 15.6, paper, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return paper;
      if (Math.abs(x + 5) < 0.8) return ink;
      return Math.floor((x + 40) / 3) % 2 === 0 && Math.abs(y - 5) < 4.5 && Math.floor(y + 20) % 5 !== 0 && (x + 40) % 3 < 1.3 ? ink : paper;
    });
    const flip = (f % 24) / 12;
    if (flip < 1) {
      const a = Math.PI * ease(flip);
      S.rot(Ry(-a), [-5, 5, 15.8]);
      S.box(-5, 8, -2, 12, 15.8, 16.8, paper);
      S.rot();
    }
    // 銭箱
    S.box(12, 23, -14, -1, 3, 17, wood, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.abs(x - 17.5) < 1.4 && Math.abs(y + 7.5) < 4.5 ? slot : woodL;
      if (z > 14.5 || z < 5) return woodD;
      if (ny > 0.5 && Math.hypot(x - 17.5, z - 10) < 2.4) return coin;
      return wood;
    });
    const c = f % 16;
    if (c < 11) {
      const z = lerp(40, 18, Math.pow(c / 10, 1.6));
      S.rot(Rz(f * 0.8 + 0.8), [17.5, -7.5, z]);
      S.yp(-8.3, -6.7, Array.from({ length: 12 }, (_, i) => [17.5 + Math.cos(i / 12 * TAU) * 4, z + Math.sin(i / 12 * TAU) * 4]), coin, (x, y, zz) => (Math.abs(x - 17.5) < 1.1 && Math.abs(zz - z) < 1.1 ? hole : coin));
      S.rot();
    } else {
      S.spark([11, -7, 23], c < 13 ? 2 : 1, c1("#ffcb3d"), c1("#fff09a")); S.spark([24, -7, 25], c < 13 ? 1 : 2, c1("#ffcb3d"), c1("#fff09a"));
      S.line([17.5, -7.5, 21], [17.5, -7.5, 25], c1("#ffcb3d"), 900);
    }
  }

  function render(f) {
    prims = []; over = []; curM = null; curT = null;
    build(f, f / N, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    // 手前の立体から描き、隠れる画素は計算を省く
    prims.sort((a, b) => b.near - a.near);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * (p.bh[0] + p.bh[1]) + 1, ry = K * ((p.bh[0] + p.bh[1]) * 0.5 + p.bh[2]) + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= p.near || !hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * H[0];
          if (d <= dep[i]) continue;
          const hx = H[1], hy = H[2], hz = H[3];
          let nx = hx, ny = hy, nz = hz;
          if (M) { nx = M[0] * hx + M[1] * hy + M[2] * hz; ny = M[3] * hx + M[4] * hy + M[5] * hz; nz = M[6] * hx + M[7] * hy + M[8] * hz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(H[4], H[5], H[6], hx, hy, hz); if (!r) continue; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = d; oid[i] = p.id;
          col[i] = r[l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 4;
          out[i] = (oid[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (oid[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (oid[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (oid[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          out[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (q[3] >= dep[i]) out[i] = q[2];
    }
  }

  const cache = []; // 一度描いたコマは使い回す
  render(0); cache[0] = out.slice(); // 読み込み時に最初の1コマを用意
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    if (cache[f]) out.set(cache[f]);
    else { render(f); cache[f] = out.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return choba_lattice_iso;
},
function(){
const drafting_brush_iso = (() => {
  // 製図用の羽根ぼうき　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を通し、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 48, K = 0.635;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  const m = (h, dk) => { const b = rgb(h), d = dk || 0.5; return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.52), b, mix(b, [255, 246, 218], 0.26), mix(b, [255, 246, 218], 0.6)].map(pack); };
  const fl = h => { const c = pack(rgb(h)); return [c, c, c, c, c]; };
  const c1 = h => pack(rgb(h));
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const OUT = c1("#251728"), WHITE = c1("#ffffff");

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Ra = (x, y, z, a) => {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  };
  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  const mm = (A, B) => { const o = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]); return o; };

  let prims = [], over = [], curM = null, curT = null;
  const world = p => { if (!curM) return p; const q = mv(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; };
  function add(k, o, iM, iT) {
    let M = curM, t = curT, bc = o.c, bh = o.h;
    if (iM) {
      if (M) { const q = mv(M, iT); t = [q[0] + t[0], q[1] + t[1], q[2] + t[2]]; M = mm(M, iM); }
      else { M = iM; t = iT; }
    }
    if (M) {
      const q = mv(M, o.c), h = o.h;
      bc = [q[0] + t[0], q[1] + t[1], q[2] + t[2]];
      bh = [0, 3, 6].map(j => Math.abs(M[j]) * h[0] + Math.abs(M[j + 1]) * h[1] + Math.abs(M[j + 2]) * h[2]);
    }
    // 全部品を同じ形のオブジェクトにそろえる（描画が速くなる）
    prims.push({ k, c: o.c, e: o.e || null, q: o.q || null, pl: o.pl || null, M: M || null, t: t || null, mat: o.mat, pat: o.pat || null, id: prims.length + 1, bc, bh, near: bc[0] + bc[1] + bc[2] + bh[0] + bh[1] + bh[2] });
  }
  // 凸多角形の柱：axis の向きに a0〜a1 まで伸ばす
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const n = [0, 0, 0]; n[u] = ey / l; n[v] = -ex / l;
      pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
      lo[u] = Math.min(lo[u], p[0]); hi[u] = Math.max(hi[u], p[0]); lo[v] = Math.min(lo[v], p[1]); hi[v] = Math.max(hi[v], p[1]);
    }
    const e = [0, 0, 0]; e[axis] = 1;
    pl.push(e[0], e[1], e[2], a1, -e[0], -e[1], -e[2], -a0);
    lo[axis] = a0; hi[axis] = a1;
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], h: [(hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2, (hi[2] - lo[2]) / 2], mat, pat });
  }
  const S = {
    // 回転：pivot を中心に M で回し、T だけずらす。引数なしで解除
    rot(M, p, T) {
      if (!M) { curM = null; curT = null; return; }
      p = p || [0, 0, 0]; T = T || [0, 0, 0];
      const q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + T[0], p[1] - q[1] + T[1], p[2] - q[2] + T[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2], mat, pat });
    },
    xp(a0, a1, pts, mat, pat) { prism(0, a0, a1, pts, mat, pat); },
    yp(a0, a1, pts, mat, pat) { prism(1, a0, a1, pts, mat, pat); },
    zp(a0, a1, pts, mat, pat) { prism(2, a0, a1, pts, mat, pat); },
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], h: [rm, rm, (z1 - z0) / 2], mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], h: [rx, ry, rz], mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    // 2点を結ぶ丸棒（caps で両端を丸める）
    rod(p, q, r0, r1, mat, pat, caps) {
      let w = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
      const L = Math.hypot(w[0], w[1], w[2]);
      if (L < 0.05) return;
      w = [w[0] / L, w[1] / L, w[2] / L];
      const a = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [a[1] * w[2] - a[2] * w[1], a[2] * w[0] - a[0] * w[2], a[0] * w[1] - a[1] * w[0]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      add(1, { c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], h: [Math.max(r0, r1), Math.max(r0, r1), L / 2], mat, pat }, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p);
      if (caps) { S.ball(p[0], p[1], p[2], r0, mat); S.ball(q[0], q[1], q[2], r1, mat); }
    },
    chain(pts, r0, r1, mat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat);
      for (let i = 0; i <= n; i++) { const r = r0 + (r1 - r0) * i / n; S.ball(pts[i][0], pts[i][1], pts[i][2], r, mat); }
    },
    // 画面基準の座標：u=右、v=手前
    U(u, v, z) { return [(u + v) * 0.7071, (v - u) * 0.7071, z]; },
    P(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; },
    // 立体の表面に描く線（手前に何かあれば隠れる）
    line(p, q, c, bias) {
      const a = S.P(p), b = S.P(q), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), c, a[2] + (b[2] - a[2]) * k + (bias === undefined ? 2.5 : bias)]);
      }
    },
    px(p, c, dx, dy) { const a = S.P(p); over.push([a[0] + (dx || 0), a[1] + (dy || 0), c, 1e9]); },
    spark(p, r, c, c2) {
      const a = S.P(p);
      over.push([a[0], a[1], c2 || WHITE, 1e9]);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : c2 || WHITE;
        over.push([a[0] - k, a[1], cc, 1e9], [a[0] + k, a[1], cc, 1e9], [a[0], a[1] - k, cc, 1e9], [a[0], a[1] + k, cc, 1e9]);
      }
    },
    // ふわっとした粒（煙・冷気・土ぼこり）
    puff(p, r, top, mid, low) {
      const a = S.P(p);
      for (let dy = -r; dy <= r; dy++) for (let dx = -r - 1; dx <= r + 1; dx++) {
        if (Math.abs(dx) + Math.abs(dy) * 1.5 <= r + 1) over.push([a[0] + dx, a[1] + dy, dy > 0 ? low : dx < 0 ? top : mid, 1e9]);
      }
    }
  };

  const H = new Float64Array(7); // 交点：距離・法線・部品内の位置
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      s = hi; H[1] = P[bi]; H[2] = P[bi + 1]; H[3] = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || (D < 0 && A > 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (Math.abs(dz) < 1e-9) { if (oz < q[2] || oz > q[3]) return false; za = -1e9; zb = 1e9; }
      // A<0（円すいを先端側から見る）では交点の外側が内部になる
      let cap;
      if (A > 0) { cap = sb >= zb; s = cap ? zb : sb; if (s < (sa > za ? sa : za)) return false; }
      else { cap = D < 0 || zb >= sb; s = cap ? zb : Math.min(sa, zb); if (s < za) return false; }
      if (cap) { H[1] = 0; H[2] = 0; H[3] = dz > 0 ? 1 : -1; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        H[1] = x / l; H[2] = y / l; H[3] = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      H[1] = nx / l; H[2] = ny / l; H[3] = nz / l;
    }
    H[0] = s; H[4] = ox + s * dx; H[5] = oy + s * dy; H[6] = oz + s * dz;
    return true;
  }

  // 光は左上手前から：上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;

  const paper = m("#f4f4fa", 0.3), gridC = m("#c8efff", 0.25), blue = m("#3d8be0"), boardM = m("#9a5a2c"), f1 = m("#fff0cc", 0.38), f2 = m("#d8b88a", 0.45), f3 = m("#9a6a44"), woodH = m("#c5833f", 0.45), band = m("#57586e"), gold = m("#ffcb3d");
  const crumbs = [m("#ff9fb0"), m("#9b9cb8"), m("#6b6a86")];
  function plan(x, y) {
    const seg = (ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, k = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(ax + k * dx - x, ay + k * dy - y) < 0.8; };
    return seg(-20, 14, -10, 2) || seg(-10, 2, 0, 14) || seg(-20, 14, 20, 14) || seg(0, 4, 20, 4) || seg(20, 4, 20, 14) || seg(0, 4, 0, 14) || Math.abs(Math.hypot(x + 10, y - 9) - 3.4) < 0.8;
  }
  function build(f, t, S) {
    S.box(-29, 29, -23, 23, 0, 2, boardM);
    S.box(-26, 26, -20, 20, 2, 3, paper, (x, y, z, nx, ny, nz) => (nz < 0.5 ? paper : plan(x, y) ? blue : (x + 40) % 8 < 0.8 || (y + 40) % 8 < 0.8 ? gridC : paper));
    let bx, lift;
    if (f < 6) { bx = -14; lift = 1 - ease(f / 6); }
    else if (f < 28) { bx = lerp(-14, 14, ease((f - 6) / 22)); lift = 0; }
    else { bx = lerp(14, -14, ease((f - 28) / 18)); lift = ease((f - 28) / 6) * (1 - ease((f - 42) / 6) * 0); }
    for (let k = 0; k < 20; k++) {
      const x = -20 + (k * 17) % 41, y = 1 + (k * 7) % 17;
      const hitAt = 6 + clamp((x + 14) / 30, 0, 1) * 19;
      const mat_ = crumbs[k % 3], s = k % 2 ? 1.5 : 1.1;
      const draw = (px, py, pz) => S.ball(px, py, pz, s, mat_);
      if (f < hitAt) draw(x, y, 3.6);
      else if (f < hitAt + 10) {
        const v = (f - hitAt) / 10;
        S.px([Math.min(30, x + v * (8 + (k % 7))), y + v * 5, 3.6 + Math.sin(v * Math.PI * 0.8) * (10 + (k % 9))], mat_[2]);
        S.px([Math.min(30, x + v * (8 + (k % 7))), y + v * 5, 3.6 + Math.sin(v * Math.PI * 0.8) * (10 + (k % 9))], mat_[1], 1, 0);
      } else if (f >= 38) {
        if ((f - 38) / 10 * 20 > k) draw(x, y, 3.6);
      }
    }
    const hop = lift * 7;
    const ang = f >= 6 && f < 28 ? -0.16 + Math.sin((f - 6) / 22 * Math.PI) * 0.32 : -0.16 * (lift < 1 ? 1 - lift : 0);
    const root = [bx + 3, -7, 13];
    S.rot(Rz(ang), root, [0, 0, hop]);
    // 扇形に広がる長い羽根（先が紙に触れる）
    for (let k = -3; k <= 3; k++) {
      const a = k * 0.25 - 0.12, len = 29 - Math.abs(k) * 1.6;
      const at = q => [root[0] + Math.sin(a) * len * q, root[1] + Math.cos(a) * len * q, root[2] - q * 8 + Math.abs(k) * 0.15];
      const odd = (k + 4) % 2;
      S.rod(at(0), at(0.45), 1.4, 2.7, odd ? f1 : f2);
      S.ball(at(0.45)[0], at(0.45)[1], at(0.45)[2], 2.7, odd ? f1 : f2);
      S.rod(at(0.45), at(0.78), 2.7, 2.2, odd ? f1 : f2);
      S.rod(at(0.78), at(1), 2.2, 0.5, f3);
      S.line([at(0.1)[0], at(0.1)[1], at(0.1)[2] + 3], [at(0.75)[0], at(0.75)[1], at(0.75)[2] + 3], c1("#c9a878"), 3);
    }
    S.rod([root[0], root[1] - 3, root[2] + 0.5], [root[0], root[1] + 3, root[2]], 4.4, 4.4, band, null, true);
    S.line([root[0] - 3, root[1], root[2] + 4.6], [root[0] + 3, root[1], root[2] + 4.6], gold[2], 6);
    S.rod([root[0], root[1] - 3, root[2] + 1], [root[0], root[1] - 17, root[2] + 6], 2.8, 3.6, woodH);
    S.ball(root[0], root[1] - 17.5, root[2] + 6.2, 4, woodH);
    S.rot();
    if (f >= 30 && f < 40) { S.spark([-18, 12, 9], f % 4 < 2 ? 3 : 2, c1("#74c4f5")); S.spark([12, 14, 9], f % 4 < 2 ? 2 : 3, c1("#74c4f5")); }
  }

  function render(f) {
    prims = []; over = []; curM = null; curT = null;
    build(f, f / N, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    // 手前の立体から描き、隠れる画素は計算を省く
    prims.sort((a, b) => b.near - a.near);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * (p.bh[0] + p.bh[1]) + 1, ry = K * ((p.bh[0] + p.bh[1]) * 0.5 + p.bh[2]) + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= p.near || !hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * H[0];
          if (d <= dep[i]) continue;
          const hx = H[1], hy = H[2], hz = H[3];
          let nx = hx, ny = hy, nz = hz;
          if (M) { nx = M[0] * hx + M[1] * hy + M[2] * hz; ny = M[3] * hx + M[4] * hy + M[5] * hz; nz = M[6] * hx + M[7] * hy + M[8] * hz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(H[4], H[5], H[6], hx, hy, hz); if (!r) continue; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = d; oid[i] = p.id;
          col[i] = r[l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 4;
          out[i] = (oid[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (oid[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (oid[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (oid[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          out[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (q[3] >= dep[i]) out[i] = q[2];
    }
  }

  const cache = []; // 一度描いたコマは使い回す
  render(0); cache[0] = out.slice(); // 読み込み時に最初の1コマを用意
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    if (cache[f]) out.set(cache[f]);
    else { render(f); cache[f] = out.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drafting_brush_iso;
},
function(){
const suiteki_iso = (() => {
  // 硯の水滴　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ立体描画。画面の各点から視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標：x＝右下手前、y＝左下手前、z＝上。画面X＝OX+x-y、画面Y＝OY+(x+y)/2-z
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const layerOf = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len), oid: new Int16Array(len) });
  const base = layerOf(), live = layerOf(), cache = [];
  let buf = live, ready = false, prims = [], lines = [], fxs = [], nextId = 1;
  let OX = 40, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const P = h => pack(rgb(h));
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function C(h, d = 0.5) {
    const b = rgb(h), D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.52)].map(pack);
  }
  const F = h => { const c = P(h); return [c, c, c, c, c]; };
  const OUT = P("#251728"), WHITE = P("#ffffff");
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.55 ? 1 : 0;

  function push(o, bb, mat, pat) { o.bb = bb; o.mat = mat; o.pat = pat; o.id = nextId++; prims.push(o); }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  const S = {
    // 凸立体（頂点と面の番号）。傾いた板や屋根に使う
    solid(pts, faces, mat, pat) {
      const c = [0, 0, 0], bb = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9], pl = [];
      for (const p of pts) for (let k = 0; k < 3; k++) {
        c[k] += p[k] / pts.length;
        bb[k * 2] = Math.min(bb[k * 2], p[k]); bb[k * 2 + 1] = Math.max(bb[k * 2 + 1], p[k]);
      }
      for (const f of faces) {
        const a = pts[f[0]], u = sub(pts[f[1]], a), v = sub(pts[f[2]], a);
        let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-6) continue;
        n = [n[0] / l, n[1] / l, n[2] / l];
        const q = sub(c, a);
        if (n[0] * q[0] + n[1] * q[1] + n[2] * q[2] > 0) n = [-n[0], -n[1], -n[2]];
        pl.push(n[0], n[1], n[2], n[0] * a[0] + n[1] * a[1] + n[2] * a[2]);
      }
      push({ k: 0, pl }, bb, mat, pat);
    },
    // 8頂点の六面体（下面4点を一周→上面4点を同じ順）
    hexa(pts, mat, pat) { S.solid(pts, [[0, 1, 2], [4, 5, 6], [0, 1, 4], [1, 2, 5], [2, 3, 6], [3, 0, 7]], mat, pat); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      push({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0] }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    // 多角形を軸方向に押し出す。axis 2:(x,y)を上へ / 1:(x,z)をyへ / 0:(y,z)をxへ
    ext(axis, pts, a0, a1, mat, pat) {
      const n = pts.length, v = [], faces = [];
      for (const a of [a0, a1]) for (const p of pts) v.push(axis === 2 ? [p[0], p[1], a] : axis === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]]);
      faces.push([0, 1, 2], [n, n + 1, n + 2]);
      for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + i]);
      S.solid(v, faces, mat, pat);
    },
    // 円柱・円すい台。axis 2:中心(c1=x,c2=y) / 0:中心(c1=y,c2=z) / 1:中心(c1=x,c2=z)
    tube(axis, c1, c2, a0, a1, r0, r1, mat, pat) {
      const r = Math.max(r0, r1);
      const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2;
      const bb = [0, 0, 0, 0, 0, 0];
      bb[axis * 2] = a0; bb[axis * 2 + 1] = a1;
      bb[i * 2] = c1 - r; bb[i * 2 + 1] = c1 + r; bb[j * 2] = c2 - r; bb[j * 2 + 1] = c2 + r;
      push({ k: 1, q: [i, j, axis, c1, c2, a0, a1, r0, (r1 - r0) / (a1 - a0)] }, bb, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { S.tube(2, cx, cy, z0, z1, r0, r1, mat, pat); },
    ell(x, y, z, rx, ry, rz, mat, pat) { push({ k: 2, c: [x, y, z], e: [rx, ry, rz] }, [x - rx, x + rx, y - ry, y + ry, z - rz, z + rz], mat, pat); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    // 点列に沿って球を並べる（ひも・棒）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(...sub(pts[i + 1], pts[i])); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.8))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 奥行き判定つきの1px線と点（細部の模様）
    line(a, b, color, bias = 1.5, w = 1) { lines.push([a, b, color, bias, w]); },
    path(pts, color, bias, w) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, bias, w); },
    dot(x, y, z, color, bias = 1.5) { lines.push([[x, y, z], [x, y, z], color, bias, 1]); },
    ring(x, y, z, r, color, bias, a0 = 0, a1 = Math.PI * 2) {
      const n = Math.max(6, Math.ceil(r * (a1 - a0) / 2));
      let p = null;
      for (let i = 0; i <= n; i++) {
        const a = a0 + (a1 - a0) * i / n, q = [x + Math.cos(a) * r, y + Math.sin(a) * r, z];
        if (p) S.line(p, q, color, bias);
        p = q;
      }
    },
    // 画面座標
    at(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) / 2 - z)]; },
    // 輪郭を付けない光やしぶき（画面座標）
    px(x, y, c) { fxs.push([Math.round(x), Math.round(y), c]); },
    fx(x, y, z, c) { const p = S.at(x, y, z); fxs.push([p[0], p[1], c]); },
    spark(x, y, z, r, c1 = WHITE, c2 = c1) {
      const p = S.at(x, y, z);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        fxs.push([p[0] + k, p[1], c], [p[0], p[1] + k, c]);
      }
    }
  };

  let hs = 0, hx = 0, hy = 0, hz = 0;
  function hit(p, X0, Y0) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const A = p.pl;
      for (let i = 0; i < A.length; i += 4) {
        const den = A[i] + A[i + 1] + A[i + 2], num = A[i + 3] - A[i] * X0 - A[i + 1] * Y0;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hx = A[bi]; hy = A[bi + 1]; hz = A[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, o = [X0, Y0, 0], i = q[0], j = q[1], a = q[2], kk = q[8];
      const u = o[i] - q[3], v = o[j] - q[4], w = q[7] + kk * (o[a] - q[5]);
      const A = 2 - kk * kk, B = u + v - kk * w, Cc = u * u + v * v - w * w, D = B * B - A * Cc;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[5] - o[a], zb = q[6] - o[a];
      const n = [0, 0, 0];
      if (sb >= zb) {
        if (zb < Math.max(sa, za)) return false;
        hs = zb; n[a] = 1;
      } else {
        if (sb < Math.max(sa, za)) return false;
        hs = sb;
        const nu = u + hs, nv = v + hs, r = q[7] + kk * (o[a] + hs - q[5]), l = Math.hypot(nu, nv, kk * r) || 1;
        n[i] = nu / l; n[j] = nv / l; n[a] = -kk * r / l;
      }
      hx = n[0]; hy = n[1]; hz = n[2];
    } else {
      const c = p.c, e = p.e;
      const x = (X0 - c[0]) / e[0], y = (Y0 - c[1]) / e[1], z = -c[2] / e[2], ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) * ex, ny = (y + hs * ey) * ey, nz = (z + hs * ez) * ez, l = Math.hypot(nx, ny, nz) || 1;
      hx = nx / l; hy = ny / l; hz = nz / l;
    }
    return true;
  }

  function raster() {
    const { col, lin, dep, oid } = buf;
    for (const p of prims) {
      const b = p.bb;
      const xa = Math.max(2, Math.floor(OX + b[0] - b[3]) - 1), xb = Math.min(size - 3, Math.ceil(OX + b[1] - b[2]));
      const ya = Math.max(2, Math.floor(OY + (b[0] + b[2]) / 2 - b[5]) - 1), yb = Math.min(size - 3, Math.ceil(OY + (b[1] + b[3]) / 2 - b[4]));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            const q = p.pat(X0 + hs, Y0 + hs, hs, hx, hy, hz);
            if (q === null) continue;
            if (q) r = q;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hx * LX + hy * LY + hz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, bias, w] of lines) {
      const p = [OX + a[0] - a[1], OY + (a[0] + a[1]) / 2 - a[2]], q = [OX + b[0] - b[1], OY + (b[0] + b[1]) / 2 - b[2]];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2], id = nextId++;
      for (let k = 0; k <= n; k++) {
        const t = k / n, x = Math.round(p[0] + (q[0] - p[0]) * t - 0.01), y = Math.round(p[1] + (q[1] - p[1]) * t - 0.01);
        const d = da + (db - da) * t + bias;
        for (let j = 0; j < w; j++) {
          const yy = y + j;
          if (x < 2 || yy < 2 || x > size - 3 || yy > size - 3) continue;
          const i = yy * size + x;
          if (col[i] && d < dep[i]) continue;
          if (!col[i]) { oid[i] = id; lin[i] = OUT; }
          col[i] = c; dep[i] = Math.max(dep[i], d - bias);
        }
      }
    }
  }

  function compose() {
    const { col, lin, dep, oid } = live;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5, id = oid[i];
          const edge = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d);
          out[i] = edge ? lin[i] : col[i];
        } else {
          out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const [x, y, c] of fxs) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = c;
  }

  function render(t) {
    if (!ready) {
      buf = base; base.dep.fill(-1e9);
      prims = []; lines = []; fxs = []; nextId = 1;
      still(S);
      raster();
      ready = nextId;
    }
    live.col.set(base.col); live.lin.set(base.lin); live.dep.set(base.dep); live.oid.set(base.oid);
    buf = live; prims = []; lines = []; fxs = []; nextId = ready;
    move(t, t * Math.PI / 24, S);
    raster();
    compose();
    return out.slice();
  }

  OY = 50;
  const stone = C("#474662"), ink = F("#14121f"), inkHi = F("#2b2a3e"), rip = P("#959cb5");
  const cu = C("#cf7f42", 0.62), cuD = C("#a4552f", 0.6), drop = C("#6fbcea"), dark = F("#251728");
  const pool = (x, y) => { const a = (x - 8) / 8, b = y / 10; return a * a + b * b; };

  function still(S) {
    // 硯（縁のある厚い石の台と墨の池）
    S.box(-18, 17, -15, 15, 0, 6, stone, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return;
      const d = pool(x, y);
      if (d < 0.72) return (x - 8) + y < -3 ? inkHi : ink;
      if (d < 1) return F("#666c85");
    });
  }

  function move(t, ph, S) {
    const br = t % 24 < 12 ? 0 : 1;
    // 後ろ脚
    for (const s of [-1, 1]) {
      S.ell(-10, s * 9, 9.5, 6, 4, 4, cuD);
      S.ell(-3, s * 9, 7.4, 4.5, 2.6, 1.6, cuD);
    }
    S.ell(-8, 0, 14 + br * 0.5, 8.5, 8.5, 8.5 - br * 0.4, cu, (x, y, z) => ((x * 7 + y * 3 + z * 5 | 0) % 29 === 0 ? cuD : undefined));
    S.ell(-3, 0, 22 + br, 7.5, 8.5, 6.5, cu);
    // 前足
    for (const s of [-1, 1]) S.chain([[-3, s * 5, 14], [0, s * 6, 7.5]], 2.6, 2.2, cu);
    // 注ぎ口
    S.chain([[1, 0, 21 + br], [7, 0, 22 + br]], 2.8, 2, cu);
    S.dot(9, 0, 22 + br, P("#4a2418"), 3);
    // 目
    const blink = t > 40 && t < 43;
    for (const s of [-1, 1]) {
      S.ball(-2, s * 5, 28.5 + br, 3.4, cu);
      if (blink) S.line([1, s * 5 - 1.5, 29 + br], [1, s * 5 + 1.5, 29 + br], P("#251728"), 4);
      else {
        S.ball(0.4, s * 5.2, 29 + br, 1.7, dark);
        S.dot(1, s * 5.2 + 0.5, 30.5 + br, WHITE, 5);
      }
    }
    // 口元の線
    S.path([[3, -6, 20 + br], [4.6, 0, 19 + br], [3, 6, 20 + br]], P("#733828"), 2.5);
    // 雫と波紋
    if (t < 12) {
      S.ball(9.5, 0, 20.5 + br - (t > 6 ? 1 : 0), t > 6 ? 1.8 : 1.2, drop);
    } else if (t < 20) {
      const z = 19 - (t - 12) * (t - 12) * 0.25;
      S.ell(9.5, 0, Math.max(7, z), 1.5, 1.5, 2.4, drop);
      S.fx(9.5, 0, z + 4, P("#bfe6ff"));
    } else if (t < 44) {
      const k = t - 20;
      for (const d of [0, 8]) {
        const r = (k - d) * 0.42 + 1.5;
        if (k >= d && r < 8) S.ring(9, 0, 6.1, r, d || r > 5 ? P("#666c85") : rip, 0.6);
      }
      if (k < 5) for (const [dx, dy] of [[-3, 1], [3, -1], [1, 3]]) S.fx(9 + dx * (1 + k * 0.3), dy, 9 + k - k * k * 0.3, P("#bfe6ff"));
    }
    S.fx(3, 9, 6.5, P("#959cb5"));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return suiteki_iso;
},
function(){
const mimeograph_iso = (() => {
  // 謄写版の印刷器　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ立体描画。画面の各点から視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標：x＝右下手前、y＝左下手前、z＝上。画面X＝OX+x-y、画面Y＝OY+(x+y)/2-z
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const layerOf = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len), oid: new Int16Array(len) });
  const base = layerOf(), live = layerOf(), cache = [];
  let buf = live, ready = false, prims = [], lines = [], fxs = [], nextId = 1;
  let OX = 40, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const P = h => pack(rgb(h));
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function C(h, d = 0.5) {
    const b = rgb(h), D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.52)].map(pack);
  }
  const F = h => { const c = P(h); return [c, c, c, c, c]; };
  const OUT = P("#251728"), WHITE = P("#ffffff");
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.55 ? 1 : 0;

  function push(o, bb, mat, pat) { o.bb = bb; o.mat = mat; o.pat = pat; o.id = nextId++; prims.push(o); }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  const S = {
    // 凸立体（頂点と面の番号）。傾いた板や屋根に使う
    solid(pts, faces, mat, pat) {
      const c = [0, 0, 0], bb = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9], pl = [];
      for (const p of pts) for (let k = 0; k < 3; k++) {
        c[k] += p[k] / pts.length;
        bb[k * 2] = Math.min(bb[k * 2], p[k]); bb[k * 2 + 1] = Math.max(bb[k * 2 + 1], p[k]);
      }
      for (const f of faces) {
        const a = pts[f[0]], u = sub(pts[f[1]], a), v = sub(pts[f[2]], a);
        let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-6) continue;
        n = [n[0] / l, n[1] / l, n[2] / l];
        const q = sub(c, a);
        if (n[0] * q[0] + n[1] * q[1] + n[2] * q[2] > 0) n = [-n[0], -n[1], -n[2]];
        pl.push(n[0], n[1], n[2], n[0] * a[0] + n[1] * a[1] + n[2] * a[2]);
      }
      push({ k: 0, pl }, bb, mat, pat);
    },
    // 8頂点の六面体（下面4点を一周→上面4点を同じ順）
    hexa(pts, mat, pat) { S.solid(pts, [[0, 1, 2], [4, 5, 6], [0, 1, 4], [1, 2, 5], [2, 3, 6], [3, 0, 7]], mat, pat); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      push({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0] }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    // 多角形を軸方向に押し出す。axis 2:(x,y)を上へ / 1:(x,z)をyへ / 0:(y,z)をxへ
    ext(axis, pts, a0, a1, mat, pat) {
      const n = pts.length, v = [], faces = [];
      for (const a of [a0, a1]) for (const p of pts) v.push(axis === 2 ? [p[0], p[1], a] : axis === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]]);
      faces.push([0, 1, 2], [n, n + 1, n + 2]);
      for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + i]);
      S.solid(v, faces, mat, pat);
    },
    // 円柱・円すい台。axis 2:中心(c1=x,c2=y) / 0:中心(c1=y,c2=z) / 1:中心(c1=x,c2=z)
    tube(axis, c1, c2, a0, a1, r0, r1, mat, pat) {
      const r = Math.max(r0, r1);
      const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2;
      const bb = [0, 0, 0, 0, 0, 0];
      bb[axis * 2] = a0; bb[axis * 2 + 1] = a1;
      bb[i * 2] = c1 - r; bb[i * 2 + 1] = c1 + r; bb[j * 2] = c2 - r; bb[j * 2 + 1] = c2 + r;
      push({ k: 1, q: [i, j, axis, c1, c2, a0, a1, r0, (r1 - r0) / (a1 - a0)] }, bb, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { S.tube(2, cx, cy, z0, z1, r0, r1, mat, pat); },
    ell(x, y, z, rx, ry, rz, mat, pat) { push({ k: 2, c: [x, y, z], e: [rx, ry, rz] }, [x - rx, x + rx, y - ry, y + ry, z - rz, z + rz], mat, pat); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    // 点列に沿って球を並べる（ひも・棒）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(...sub(pts[i + 1], pts[i])); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.8))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 奥行き判定つきの1px線と点（細部の模様）
    line(a, b, color, bias = 1.5, w = 1) { lines.push([a, b, color, bias, w]); },
    path(pts, color, bias, w) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, bias, w); },
    dot(x, y, z, color, bias = 1.5) { lines.push([[x, y, z], [x, y, z], color, bias, 1]); },
    ring(x, y, z, r, color, bias, a0 = 0, a1 = Math.PI * 2) {
      const n = Math.max(6, Math.ceil(r * (a1 - a0) / 2));
      let p = null;
      for (let i = 0; i <= n; i++) {
        const a = a0 + (a1 - a0) * i / n, q = [x + Math.cos(a) * r, y + Math.sin(a) * r, z];
        if (p) S.line(p, q, color, bias);
        p = q;
      }
    },
    // 画面座標
    at(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) / 2 - z)]; },
    // 輪郭を付けない光やしぶき（画面座標）
    px(x, y, c) { fxs.push([Math.round(x), Math.round(y), c]); },
    fx(x, y, z, c) { const p = S.at(x, y, z); fxs.push([p[0], p[1], c]); },
    spark(x, y, z, r, c1 = WHITE, c2 = c1) {
      const p = S.at(x, y, z);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        fxs.push([p[0] + k, p[1], c], [p[0], p[1] + k, c]);
      }
    }
  };

  let hs = 0, hx = 0, hy = 0, hz = 0;
  function hit(p, X0, Y0) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const A = p.pl;
      for (let i = 0; i < A.length; i += 4) {
        const den = A[i] + A[i + 1] + A[i + 2], num = A[i + 3] - A[i] * X0 - A[i + 1] * Y0;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hx = A[bi]; hy = A[bi + 1]; hz = A[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, o = [X0, Y0, 0], i = q[0], j = q[1], a = q[2], kk = q[8];
      const u = o[i] - q[3], v = o[j] - q[4], w = q[7] + kk * (o[a] - q[5]);
      const A = 2 - kk * kk, B = u + v - kk * w, Cc = u * u + v * v - w * w, D = B * B - A * Cc;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[5] - o[a], zb = q[6] - o[a];
      const n = [0, 0, 0];
      if (sb >= zb) {
        if (zb < Math.max(sa, za)) return false;
        hs = zb; n[a] = 1;
      } else {
        if (sb < Math.max(sa, za)) return false;
        hs = sb;
        const nu = u + hs, nv = v + hs, r = q[7] + kk * (o[a] + hs - q[5]), l = Math.hypot(nu, nv, kk * r) || 1;
        n[i] = nu / l; n[j] = nv / l; n[a] = -kk * r / l;
      }
      hx = n[0]; hy = n[1]; hz = n[2];
    } else {
      const c = p.c, e = p.e;
      const x = (X0 - c[0]) / e[0], y = (Y0 - c[1]) / e[1], z = -c[2] / e[2], ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) * ex, ny = (y + hs * ey) * ey, nz = (z + hs * ez) * ez, l = Math.hypot(nx, ny, nz) || 1;
      hx = nx / l; hy = ny / l; hz = nz / l;
    }
    return true;
  }

  function raster() {
    const { col, lin, dep, oid } = buf;
    for (const p of prims) {
      const b = p.bb;
      const xa = Math.max(2, Math.floor(OX + b[0] - b[3]) - 1), xb = Math.min(size - 3, Math.ceil(OX + b[1] - b[2]));
      const ya = Math.max(2, Math.floor(OY + (b[0] + b[2]) / 2 - b[5]) - 1), yb = Math.min(size - 3, Math.ceil(OY + (b[1] + b[3]) / 2 - b[4]));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            const q = p.pat(X0 + hs, Y0 + hs, hs, hx, hy, hz);
            if (q === null) continue;
            if (q) r = q;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hx * LX + hy * LY + hz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, bias, w] of lines) {
      const p = [OX + a[0] - a[1], OY + (a[0] + a[1]) / 2 - a[2]], q = [OX + b[0] - b[1], OY + (b[0] + b[1]) / 2 - b[2]];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2], id = nextId++;
      for (let k = 0; k <= n; k++) {
        const t = k / n, x = Math.round(p[0] + (q[0] - p[0]) * t - 0.01), y = Math.round(p[1] + (q[1] - p[1]) * t - 0.01);
        const d = da + (db - da) * t + bias;
        for (let j = 0; j < w; j++) {
          const yy = y + j;
          if (x < 2 || yy < 2 || x > size - 3 || yy > size - 3) continue;
          const i = yy * size + x;
          if (col[i] && d < dep[i]) continue;
          if (!col[i]) { oid[i] = id; lin[i] = OUT; }
          col[i] = c; dep[i] = Math.max(dep[i], d - bias);
        }
      }
    }
  }

  function compose() {
    const { col, lin, dep, oid } = live;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5, id = oid[i];
          const edge = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d);
          out[i] = edge ? lin[i] : col[i];
        } else {
          out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const [x, y, c] of fxs) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = c;
  }

  function render(t) {
    if (!ready) {
      buf = base; base.dep.fill(-1e9);
      prims = []; lines = []; fxs = []; nextId = 1;
      still(S);
      raster();
      ready = nextId;
    }
    live.col.set(base.col); live.lin.set(base.lin); live.dep.set(base.dep); live.oid.set(base.oid);
    buf = live; prims = []; lines = []; fxs = []; nextId = ready;
    move(t, t * Math.PI / 24, S);
    raster();
    compose();
    return out.slice();
  }

  OY = 52;
  const wood = C("#cf7f42"), woodD = C("#a4552f"), paper = C("#fff0de", 0.3), mesh = C("#c4cbdc", 0.4), mint = C("#a6ecd8", 0.4);
  const metal = C("#959cb5"), black = C("#474662", 0.6), red = F("#d02432"), pink = F("#c4527f"), yel = F("#ffcb3d"), green = F("#23703f");
  const flowers = [[-8, -6, 0], [8, -7, 1], [0, 1, 0], [-9, 8, 1], [9, 7, 0]];
  const print = (x, y) => {
    for (const [fx, fy, k] of flowers) {
      const dx = x - fx, dy = y - fy;
      if (dx * dx + dy * dy < 1.4) return yel;
      for (const [a, b] of [[2.6, 0], [-2.6, 0], [0, 2.6], [0, -2.6]]) if (Math.hypot(dx - a, dy - b) < 1.7) return k ? pink : red;
      if (Math.hypot(dx - 4, dy - 3) < 1.6) return green;
    }
  };

  function still(S) {
    S.box(-19, 19, -16, 16, 0, 5, woodD, (x, y, z, nx, ny, nz) => (nz > 0.5 ? wood : undefined));
    // 刷り紙
    S.box(-13, 14, -12, 14, 5, 5.8, paper, (x, y, z, nx, ny, nz) => (nz > 0.5 ? print(x, y) : undefined));
    // 蝶番
    for (const x of [-12, 9]) S.box(x, x + 4, -16, -13, 5, 9, metal);
  }

  function move(t, ph, S) {
    let lift = 0;
    if (t >= 24 && t < 30) lift = (t - 23) / 6;
    else if (t >= 30 && t < 42) lift = 1;
    else if (t >= 42) lift = (48 - t) / 7;
    const a = lift * 1.15, c = Math.cos(a), s = Math.sin(a);
    const Q = (u, v, w) => [u, -13 + v * c - w * s, 7 + v * s + w * c];
    const bar = (u0, u1, v0, v1, w0, w1, m, pat) => S.hexa([Q(u0, v0, w0), Q(u1, v0, w0), Q(u1, v1, w0), Q(u0, v1, w0), Q(u0, v0, w1), Q(u1, v0, w1), Q(u1, v1, w1), Q(u0, v1, w1)], m, pat);
    // 木枠
    bar(-15, -11, 0, 27, 0, 3, wood);
    bar(11, 15, 0, 27, 0, 3, wood);
    bar(-11, 11, 0, 4, 0, 3, wood);
    bar(-11, 11, 23, 27, 0, 3, wood);
    // 原紙を張った網
    bar(-11, 11, 4, 23, 0.6, 1.4, mesh, (x, y, z) => {
      const v = (y + 13) * c + (z - 7) * s;
      if (Math.abs(x) < 8 && v > 6 && v < 21) {
        const u = Math.round(x), w = Math.round(v);
        for (const [dx, dy] of [[0, 13], [-5, 9], [5, 9], [-5, 18], [5, 18]]) if (Math.abs(u - dx) + Math.abs(w - dy) < 3) return F("#3c3f55");
        return mint;
      }
      return (Math.round(x) + Math.round(v)) & 1 ? F("#959cb5") : undefined;
    });
    if (lift === 0) {
      // ローラーが往復する
      const ry = 1 + 6.5 * Math.cos(t / 24 * Math.PI * 2);
      S.tube(0, ry, 14, -10, 10, 4, 4, black, (x, y, z) => (((Math.round(x) + 60) % 7 === 0 && z > 16) ? metal : undefined));
      for (const u of [-11.5, 11.5]) {
        S.tube(0, ry, 14, u - 1.3, u + 1.3, 2.2, 2.2, metal);
        S.chain([[u, ry, 14], [u, ry - 1, 21]], 1.1, 1.1, metal);
      }
      S.chain([[-11.5, ry - 1, 21], [11.5, ry - 1, 21]], 1.2, 1.2, metal);
      S.chain([[0, ry - 1, 21], [0, ry - 4, 25]], 1.3, 1.3, metal);
      S.chain([[0, ry - 4, 25], [0, ry - 9, 31]], 2.8, 2.8, woodD);
    } else {
      S.tube(0, -10, 9, 17, 19.5, 3, 3, black);
      if (t >= 30 && t < 40) {
        S.spark(-13, 6, 9, t % 4 < 2 ? 2 : 1, WHITE, P("#fff09a"));
        S.spark(12, 10, 9, t % 4 < 2 ? 1 : 2, WHITE, P("#fff09a"));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mimeograph_iso;
},
function(){
const pointer_stick_iso = (() => {
  // 伸縮する指示棒　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ立体描画。画面の各点から視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標：x＝右下手前、y＝左下手前、z＝上。画面X＝OX+x-y、画面Y＝OY+(x+y)/2-z
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const layerOf = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len), oid: new Int16Array(len) });
  const base = layerOf(), live = layerOf(), cache = [];
  let buf = live, ready = false, prims = [], lines = [], fxs = [], nextId = 1;
  let OX = 40, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const P = h => pack(rgb(h));
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function C(h, d = 0.5) {
    const b = rgb(h), D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.52)].map(pack);
  }
  const F = h => { const c = P(h); return [c, c, c, c, c]; };
  const OUT = P("#251728"), WHITE = P("#ffffff");
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.55 ? 1 : 0;

  function push(o, bb, mat, pat) { o.bb = bb; o.mat = mat; o.pat = pat; o.id = nextId++; prims.push(o); }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  const S = {
    // 凸立体（頂点と面の番号）。傾いた板や屋根に使う
    solid(pts, faces, mat, pat) {
      const c = [0, 0, 0], bb = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9], pl = [];
      for (const p of pts) for (let k = 0; k < 3; k++) {
        c[k] += p[k] / pts.length;
        bb[k * 2] = Math.min(bb[k * 2], p[k]); bb[k * 2 + 1] = Math.max(bb[k * 2 + 1], p[k]);
      }
      for (const f of faces) {
        const a = pts[f[0]], u = sub(pts[f[1]], a), v = sub(pts[f[2]], a);
        let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-6) continue;
        n = [n[0] / l, n[1] / l, n[2] / l];
        const q = sub(c, a);
        if (n[0] * q[0] + n[1] * q[1] + n[2] * q[2] > 0) n = [-n[0], -n[1], -n[2]];
        pl.push(n[0], n[1], n[2], n[0] * a[0] + n[1] * a[1] + n[2] * a[2]);
      }
      push({ k: 0, pl }, bb, mat, pat);
    },
    // 8頂点の六面体（下面4点を一周→上面4点を同じ順）
    hexa(pts, mat, pat) { S.solid(pts, [[0, 1, 2], [4, 5, 6], [0, 1, 4], [1, 2, 5], [2, 3, 6], [3, 0, 7]], mat, pat); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      push({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0] }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    // 多角形を軸方向に押し出す。axis 2:(x,y)を上へ / 1:(x,z)をyへ / 0:(y,z)をxへ
    ext(axis, pts, a0, a1, mat, pat) {
      const n = pts.length, v = [], faces = [];
      for (const a of [a0, a1]) for (const p of pts) v.push(axis === 2 ? [p[0], p[1], a] : axis === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]]);
      faces.push([0, 1, 2], [n, n + 1, n + 2]);
      for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + i]);
      S.solid(v, faces, mat, pat);
    },
    // 円柱・円すい台。axis 2:中心(c1=x,c2=y) / 0:中心(c1=y,c2=z) / 1:中心(c1=x,c2=z)
    tube(axis, c1, c2, a0, a1, r0, r1, mat, pat) {
      const r = Math.max(r0, r1);
      const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2;
      const bb = [0, 0, 0, 0, 0, 0];
      bb[axis * 2] = a0; bb[axis * 2 + 1] = a1;
      bb[i * 2] = c1 - r; bb[i * 2 + 1] = c1 + r; bb[j * 2] = c2 - r; bb[j * 2 + 1] = c2 + r;
      push({ k: 1, q: [i, j, axis, c1, c2, a0, a1, r0, (r1 - r0) / (a1 - a0)] }, bb, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { S.tube(2, cx, cy, z0, z1, r0, r1, mat, pat); },
    ell(x, y, z, rx, ry, rz, mat, pat) { push({ k: 2, c: [x, y, z], e: [rx, ry, rz] }, [x - rx, x + rx, y - ry, y + ry, z - rz, z + rz], mat, pat); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    // 点列に沿って球を並べる（ひも・棒）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(...sub(pts[i + 1], pts[i])); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.8))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 奥行き判定つきの1px線と点（細部の模様）
    line(a, b, color, bias = 1.5, w = 1) { lines.push([a, b, color, bias, w]); },
    path(pts, color, bias, w) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, bias, w); },
    dot(x, y, z, color, bias = 1.5) { lines.push([[x, y, z], [x, y, z], color, bias, 1]); },
    ring(x, y, z, r, color, bias, a0 = 0, a1 = Math.PI * 2) {
      const n = Math.max(6, Math.ceil(r * (a1 - a0) / 2));
      let p = null;
      for (let i = 0; i <= n; i++) {
        const a = a0 + (a1 - a0) * i / n, q = [x + Math.cos(a) * r, y + Math.sin(a) * r, z];
        if (p) S.line(p, q, color, bias);
        p = q;
      }
    },
    // 画面座標
    at(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) / 2 - z)]; },
    // 輪郭を付けない光やしぶき（画面座標）
    px(x, y, c) { fxs.push([Math.round(x), Math.round(y), c]); },
    fx(x, y, z, c) { const p = S.at(x, y, z); fxs.push([p[0], p[1], c]); },
    spark(x, y, z, r, c1 = WHITE, c2 = c1) {
      const p = S.at(x, y, z);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        fxs.push([p[0] + k, p[1], c], [p[0], p[1] + k, c]);
      }
    }
  };

  let hs = 0, hx = 0, hy = 0, hz = 0;
  function hit(p, X0, Y0) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const A = p.pl;
      for (let i = 0; i < A.length; i += 4) {
        const den = A[i] + A[i + 1] + A[i + 2], num = A[i + 3] - A[i] * X0 - A[i + 1] * Y0;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hx = A[bi]; hy = A[bi + 1]; hz = A[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, o = [X0, Y0, 0], i = q[0], j = q[1], a = q[2], kk = q[8];
      const u = o[i] - q[3], v = o[j] - q[4], w = q[7] + kk * (o[a] - q[5]);
      const A = 2 - kk * kk, B = u + v - kk * w, Cc = u * u + v * v - w * w, D = B * B - A * Cc;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[5] - o[a], zb = q[6] - o[a];
      const n = [0, 0, 0];
      if (sb >= zb) {
        if (zb < Math.max(sa, za)) return false;
        hs = zb; n[a] = 1;
      } else {
        if (sb < Math.max(sa, za)) return false;
        hs = sb;
        const nu = u + hs, nv = v + hs, r = q[7] + kk * (o[a] + hs - q[5]), l = Math.hypot(nu, nv, kk * r) || 1;
        n[i] = nu / l; n[j] = nv / l; n[a] = -kk * r / l;
      }
      hx = n[0]; hy = n[1]; hz = n[2];
    } else {
      const c = p.c, e = p.e;
      const x = (X0 - c[0]) / e[0], y = (Y0 - c[1]) / e[1], z = -c[2] / e[2], ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) * ex, ny = (y + hs * ey) * ey, nz = (z + hs * ez) * ez, l = Math.hypot(nx, ny, nz) || 1;
      hx = nx / l; hy = ny / l; hz = nz / l;
    }
    return true;
  }

  function raster() {
    const { col, lin, dep, oid } = buf;
    for (const p of prims) {
      const b = p.bb;
      const xa = Math.max(2, Math.floor(OX + b[0] - b[3]) - 1), xb = Math.min(size - 3, Math.ceil(OX + b[1] - b[2]));
      const ya = Math.max(2, Math.floor(OY + (b[0] + b[2]) / 2 - b[5]) - 1), yb = Math.min(size - 3, Math.ceil(OY + (b[1] + b[3]) / 2 - b[4]));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            const q = p.pat(X0 + hs, Y0 + hs, hs, hx, hy, hz);
            if (q === null) continue;
            if (q) r = q;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hx * LX + hy * LY + hz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, bias, w] of lines) {
      const p = [OX + a[0] - a[1], OY + (a[0] + a[1]) / 2 - a[2]], q = [OX + b[0] - b[1], OY + (b[0] + b[1]) / 2 - b[2]];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2], id = nextId++;
      for (let k = 0; k <= n; k++) {
        const t = k / n, x = Math.round(p[0] + (q[0] - p[0]) * t - 0.01), y = Math.round(p[1] + (q[1] - p[1]) * t - 0.01);
        const d = da + (db - da) * t + bias;
        for (let j = 0; j < w; j++) {
          const yy = y + j;
          if (x < 2 || yy < 2 || x > size - 3 || yy > size - 3) continue;
          const i = yy * size + x;
          if (col[i] && d < dep[i]) continue;
          if (!col[i]) { oid[i] = id; lin[i] = OUT; }
          col[i] = c; dep[i] = Math.max(dep[i], d - bias);
        }
      }
    }
  }

  function compose() {
    const { col, lin, dep, oid } = live;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5, id = oid[i];
          const edge = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d);
          out[i] = edge ? lin[i] : col[i];
        } else {
          out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const [x, y, c] of fxs) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = c;
  }

  function render(t) {
    if (!ready) {
      buf = base; base.dep.fill(-1e9);
      prims = []; lines = []; fxs = []; nextId = 1;
      still(S);
      raster();
      ready = nextId;
    }
    live.col.set(base.col); live.lin.set(base.lin); live.dep.set(base.dep); live.oid.set(base.oid);
    buf = live; prims = []; lines = []; fxs = []; nextId = ready;
    move(t, t * Math.PI / 24, S);
    raster();
    compose();
    return out.slice();
  }

  OY = 57;
  const sil = C("#c4cbdc", 0.55), sil2 = C("#959cb5", 0.55), red = C("#d02432"), grip = C("#474662", 0.6), band = C("#2b2a3e"), cord = C("#f0513f");
  function still() {}

  function move(t, ph, S) {
    let e;
    if (t < 4) e = 0;
    else if (t < 12) e = (t - 3) / 8;
    else if (t < 38) e = 1;
    else if (t < 43) e = 1 - (t - 37) / 5;
    else e = 0;
    const circ = t >= 14 && t < 36 ? (t - 14) / 22 * Math.PI * 2 : null;
    const ring = a => [6 * (Math.cos(a - 2.36) + 0.71), 6 * (Math.sin(a - 2.36) + 0.71)];
    const o = circ === null ? [0, 0] : ring(circ);
    const G = [2, 10, 14];
    const T = [1 - e + o[0], 1 - 13 * e + o[1], 25 + 10 * e];
    const at = k => [G[0] + (T[0] - G[0]) * k, G[1] + (T[1] - G[1]) * k, G[2] + (T[2] - G[2]) * k];
    // 伸びる3段
    S.chain([at(0.6), at(1)], 1.4, 1.3, sil);
    S.chain([at(0.3), at(0.62)], 2.1, 2.1, sil2);
    S.chain([at(0), at(0.32)], 2.9, 2.9, sil);
    S.ball(...at(0.62), 2.5, sil);
    S.ball(...at(0.32), 3.4, sil2);
    // 握り
    const B = [3, 19, 6];
    S.chain([B, G], 4.6, 4.6, grip);
    for (const k of [0.2, 0.45, 0.7]) S.ball(B[0] + (G[0] - B[0]) * k, B[1] + (G[1] - B[1]) * k, B[2] + (G[2] - B[2]) * k, 5.1, band);
    S.ball(G[0], G[1], G[2], 4.8, sil);
    S.ball(B[0], B[1] + 1, B[2] - 1, 3, sil2);
    // 下げ紐
    S.path([[3, 20, 4], [8, 20, 1], [10, 17, -2], [6, 15, -3], [3, 18, 1]], P("#f0513f"), 1);
    // 先端の赤い玉
    S.ball(T[0], T[1], T[2], 6, red);
    S.spark(T[0] - 1, T[1] + 2, T[2] + 4, 1, WHITE, P("#ff8a6a"));
    if (circ !== null) {
      for (let k = 2; k < 18; k += 2) {
        const a = circ - k * 0.2;
        if (a < 0) break;
        const q = ring(a);
        const p = S.at(T[0] - o[0] + q[0] * 1.0, T[1] - o[1] + q[1], T[2]);
        const dx = Math.cos(a - 2.36), dy = Math.sin(a - 2.36);
        const x = p[0] + Math.round((dx - dy) * 7), y = p[1] + Math.round((dx + dy) * 3.6);
        S.px(x, y, k < 9 ? P("#ffcb3d") : P("#cf8d1e"));
        S.px(x + 1, y, k < 9 ? P("#fff09a") : P("#cf8d1e"));
      }
    }
    if (t >= 43 && t < 47) {
      const p = S.at(...T);
      for (const [dx, dy] of [[-1, 0], [0, -1], [1, 0], [1, -1]]) for (let k = 9; k < 13; k++) S.px(p[0] + dx * k, p[1] + dy * k, P("#ffcb3d"));
    }
    if (t >= 12 && t < 16) S.spark(T[0] + 4, T[1] - 5, T[2] + 4, 2, WHITE, P("#fff09a"));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pointer_stick_iso;
},
function(){
const water_level_post_iso = (() => {
  // 川の水位観測柱　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ立体描画。画面の各点から視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標：x＝右下手前、y＝左下手前、z＝上。画面X＝OX+x-y、画面Y＝OY+(x+y)/2-z
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const layerOf = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len), oid: new Int16Array(len) });
  const base = layerOf(), live = layerOf(), cache = [];
  let buf = live, ready = false, prims = [], lines = [], fxs = [], nextId = 1;
  let OX = 40, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const P = h => pack(rgb(h));
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function C(h, d = 0.5) {
    const b = rgb(h), D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.52)].map(pack);
  }
  const F = h => { const c = P(h); return [c, c, c, c, c]; };
  const OUT = P("#251728"), WHITE = P("#ffffff");
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.55 ? 1 : 0;

  function push(o, bb, mat, pat) { o.bb = bb; o.mat = mat; o.pat = pat; o.id = nextId++; prims.push(o); }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  const S = {
    // 凸立体（頂点と面の番号）。傾いた板や屋根に使う
    solid(pts, faces, mat, pat) {
      const c = [0, 0, 0], bb = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9], pl = [];
      for (const p of pts) for (let k = 0; k < 3; k++) {
        c[k] += p[k] / pts.length;
        bb[k * 2] = Math.min(bb[k * 2], p[k]); bb[k * 2 + 1] = Math.max(bb[k * 2 + 1], p[k]);
      }
      for (const f of faces) {
        const a = pts[f[0]], u = sub(pts[f[1]], a), v = sub(pts[f[2]], a);
        let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-6) continue;
        n = [n[0] / l, n[1] / l, n[2] / l];
        const q = sub(c, a);
        if (n[0] * q[0] + n[1] * q[1] + n[2] * q[2] > 0) n = [-n[0], -n[1], -n[2]];
        pl.push(n[0], n[1], n[2], n[0] * a[0] + n[1] * a[1] + n[2] * a[2]);
      }
      push({ k: 0, pl }, bb, mat, pat);
    },
    // 8頂点の六面体（下面4点を一周→上面4点を同じ順）
    hexa(pts, mat, pat) { S.solid(pts, [[0, 1, 2], [4, 5, 6], [0, 1, 4], [1, 2, 5], [2, 3, 6], [3, 0, 7]], mat, pat); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      push({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0] }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    // 多角形を軸方向に押し出す。axis 2:(x,y)を上へ / 1:(x,z)をyへ / 0:(y,z)をxへ
    ext(axis, pts, a0, a1, mat, pat) {
      const n = pts.length, v = [], faces = [];
      for (const a of [a0, a1]) for (const p of pts) v.push(axis === 2 ? [p[0], p[1], a] : axis === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]]);
      faces.push([0, 1, 2], [n, n + 1, n + 2]);
      for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + i]);
      S.solid(v, faces, mat, pat);
    },
    // 円柱・円すい台。axis 2:中心(c1=x,c2=y) / 0:中心(c1=y,c2=z) / 1:中心(c1=x,c2=z)
    tube(axis, c1, c2, a0, a1, r0, r1, mat, pat) {
      const r = Math.max(r0, r1);
      const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2;
      const bb = [0, 0, 0, 0, 0, 0];
      bb[axis * 2] = a0; bb[axis * 2 + 1] = a1;
      bb[i * 2] = c1 - r; bb[i * 2 + 1] = c1 + r; bb[j * 2] = c2 - r; bb[j * 2 + 1] = c2 + r;
      push({ k: 1, q: [i, j, axis, c1, c2, a0, a1, r0, (r1 - r0) / (a1 - a0)] }, bb, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { S.tube(2, cx, cy, z0, z1, r0, r1, mat, pat); },
    ell(x, y, z, rx, ry, rz, mat, pat) { push({ k: 2, c: [x, y, z], e: [rx, ry, rz] }, [x - rx, x + rx, y - ry, y + ry, z - rz, z + rz], mat, pat); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    // 点列に沿って球を並べる（ひも・棒）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(...sub(pts[i + 1], pts[i])); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.8))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 奥行き判定つきの1px線と点（細部の模様）
    line(a, b, color, bias = 1.5, w = 1) { lines.push([a, b, color, bias, w]); },
    path(pts, color, bias, w) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, bias, w); },
    dot(x, y, z, color, bias = 1.5) { lines.push([[x, y, z], [x, y, z], color, bias, 1]); },
    ring(x, y, z, r, color, bias, a0 = 0, a1 = Math.PI * 2) {
      const n = Math.max(6, Math.ceil(r * (a1 - a0) / 2));
      let p = null;
      for (let i = 0; i <= n; i++) {
        const a = a0 + (a1 - a0) * i / n, q = [x + Math.cos(a) * r, y + Math.sin(a) * r, z];
        if (p) S.line(p, q, color, bias);
        p = q;
      }
    },
    // 画面座標
    at(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) / 2 - z)]; },
    // 輪郭を付けない光やしぶき（画面座標）
    px(x, y, c) { fxs.push([Math.round(x), Math.round(y), c]); },
    fx(x, y, z, c) { const p = S.at(x, y, z); fxs.push([p[0], p[1], c]); },
    spark(x, y, z, r, c1 = WHITE, c2 = c1) {
      const p = S.at(x, y, z);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        fxs.push([p[0] + k, p[1], c], [p[0], p[1] + k, c]);
      }
    }
  };

  let hs = 0, hx = 0, hy = 0, hz = 0;
  function hit(p, X0, Y0) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const A = p.pl;
      for (let i = 0; i < A.length; i += 4) {
        const den = A[i] + A[i + 1] + A[i + 2], num = A[i + 3] - A[i] * X0 - A[i + 1] * Y0;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hx = A[bi]; hy = A[bi + 1]; hz = A[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, o = [X0, Y0, 0], i = q[0], j = q[1], a = q[2], kk = q[8];
      const u = o[i] - q[3], v = o[j] - q[4], w = q[7] + kk * (o[a] - q[5]);
      const A = 2 - kk * kk, B = u + v - kk * w, Cc = u * u + v * v - w * w, D = B * B - A * Cc;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[5] - o[a], zb = q[6] - o[a];
      const n = [0, 0, 0];
      if (sb >= zb) {
        if (zb < Math.max(sa, za)) return false;
        hs = zb; n[a] = 1;
      } else {
        if (sb < Math.max(sa, za)) return false;
        hs = sb;
        const nu = u + hs, nv = v + hs, r = q[7] + kk * (o[a] + hs - q[5]), l = Math.hypot(nu, nv, kk * r) || 1;
        n[i] = nu / l; n[j] = nv / l; n[a] = -kk * r / l;
      }
      hx = n[0]; hy = n[1]; hz = n[2];
    } else {
      const c = p.c, e = p.e;
      const x = (X0 - c[0]) / e[0], y = (Y0 - c[1]) / e[1], z = -c[2] / e[2], ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) * ex, ny = (y + hs * ey) * ey, nz = (z + hs * ez) * ez, l = Math.hypot(nx, ny, nz) || 1;
      hx = nx / l; hy = ny / l; hz = nz / l;
    }
    return true;
  }

  function raster() {
    const { col, lin, dep, oid } = buf;
    for (const p of prims) {
      const b = p.bb;
      const xa = Math.max(2, Math.floor(OX + b[0] - b[3]) - 1), xb = Math.min(size - 3, Math.ceil(OX + b[1] - b[2]));
      const ya = Math.max(2, Math.floor(OY + (b[0] + b[2]) / 2 - b[5]) - 1), yb = Math.min(size - 3, Math.ceil(OY + (b[1] + b[3]) / 2 - b[4]));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            const q = p.pat(X0 + hs, Y0 + hs, hs, hx, hy, hz);
            if (q === null) continue;
            if (q) r = q;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hx * LX + hy * LY + hz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, bias, w] of lines) {
      const p = [OX + a[0] - a[1], OY + (a[0] + a[1]) / 2 - a[2]], q = [OX + b[0] - b[1], OY + (b[0] + b[1]) / 2 - b[2]];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2], id = nextId++;
      for (let k = 0; k <= n; k++) {
        const t = k / n, x = Math.round(p[0] + (q[0] - p[0]) * t - 0.01), y = Math.round(p[1] + (q[1] - p[1]) * t - 0.01);
        const d = da + (db - da) * t + bias;
        for (let j = 0; j < w; j++) {
          const yy = y + j;
          if (x < 2 || yy < 2 || x > size - 3 || yy > size - 3) continue;
          const i = yy * size + x;
          if (col[i] && d < dep[i]) continue;
          if (!col[i]) { oid[i] = id; lin[i] = OUT; }
          col[i] = c; dep[i] = Math.max(dep[i], d - bias);
        }
      }
    }
  }

  function compose() {
    const { col, lin, dep, oid } = live;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5, id = oid[i];
          const edge = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d);
          out[i] = edge ? lin[i] : col[i];
        } else {
          out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const [x, y, c] of fxs) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = c;
  }

  function render(t) {
    if (!ready) {
      buf = base; base.dep.fill(-1e9);
      prims = []; lines = []; fxs = []; nextId = 1;
      still(S);
      raster();
      ready = nextId;
    }
    live.col.set(base.col); live.lin.set(base.lin); live.dep.set(base.dep); live.oid.set(base.oid);
    buf = live; prims = []; lines = []; fxs = []; nextId = ready;
    move(t, t * Math.PI / 24, S);
    raster();
    compose();
    return out.slice();
  }

  OY = 58;
  const red = C("#d02432"), blue = C("#2a5298"), white = C("#eef2fa", 0.4), mud = C("#a4552f", 0.45), mudT = C("#c9a98f", 0.35);
  const metal = C("#959cb5"), dark = C("#3c3f55"), amber = C("#ffcb3d", 0.45), lampR = C("#f0513f", 0.4), foam = P("#fff0de"), foam2 = P("#ecd2b8");

  function still(S) {
    // 段を塗り分けた柱
    S.cyl(0, 0, 0, 40, 5.5, 5.5, red, (x, y, z) => {
      const k = Math.floor(z / 6.6);
      if (z % 6.6 > 5.1 && x + y > 0) return white;
      return k < 3 ? blue : red;
    });
    // 灯の台
    S.cyl(0, 0, 40, 42.5, 7.5, 7.5, metal);
    S.cyl(0, 0, 42.5, 44, 5, 5, dark);
  }

  function move(t, ph, S) {
    const rise = (1 - Math.cos(ph)) / 2;
    const level = 8 + 17 * rise;
    const danger = level >= 19;
    const rot = (t % 12) / 12 * Math.PI * 2;
    S.ell(0, 0, 44, 5.5, 5.5, 7, danger ? lampR : amber, (x, y, z) => {
      if (z < 44) return null;
      if (danger && Math.cos(Math.atan2(y, x) - rot) > 0.82) return F("#fff09a");
    });
    S.cyl(0, 0, 51, 52.5, 2, 1, dark);
    if (danger) {
      const d = [Math.cos(rot), Math.sin(rot)];
      for (const s of [1, -1]) {
        if (d[0] * s + d[1] * s < -0.4) continue;
        for (let k = 8; k < 20; k++) {
          if (k % 3 === 0) continue;
          S.fx(d[0] * s * k, d[1] * s * k, 47, P(k < 13 ? "#ffcb3d" : "#f0513f"));
          if (k > 12) S.fx(d[0] * s * k, d[1] * s * k, 46, P("#ff8a6a"));
        }
      }
    } else S.spark(-1, 2, 49, 1, WHITE);
    // 濁った水
    const R = 16;
    S.box(-R, R, -R, R, 0, level, mud, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return mudT;
      const u = nx > 0.5 ? y : x;
      const depth = level - z + Math.sin(u * 0.45 - ph * 4);
      if (depth < 1.6) return F(nx > 0.5 ? "#ecd2b8" : "#fff0de");
      if (depth < 5) return C("#c9a98f", 0.4);
      if (z < 4) return C("#733828");
    });
    // 水面の流れ
    const top = level + 0.1;
    for (let i = 0; i < 9; i++) {
      const y = -13 + (i * 11) % 27, x = -15 + ((i * 7 + t * 0.66 * (1 + i % 2)) % 26);
      if (Math.hypot(x + 2, y) < 8 || Math.hypot(x, y) < 7) continue;
      S.line([x, y, top], [x + 4, y, top], i % 3 ? foam2 : foam, 0.5);
    }
    // 柱の根元の泡
    S.ring(0, 0, top, 6.6, foam, 0.8);
    S.ring(0, 0, top, 9 + (t % 8) * 0.5, foam2, 0.5, -0.6, 2.2);
    // 流れる小枝
    const bx = -13 + (t * 26 / 48);
    S.line([bx, 11, top], [bx + 6, 10, top], P("#4a2418"), 1);
    S.line([bx + 3, 10.5, top], [bx + 4, 8, top + 1], P("#4a2418"), 1.5);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return water_level_post_iso;
},
function(){
const portable_toilet_iso = (() => {
  // 工事現場の仮設トイレ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ立体描画。画面の各点から視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標：x＝右下手前、y＝左下手前、z＝上。画面X＝OX+x-y、画面Y＝OY+(x+y)/2-z
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const layerOf = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len), oid: new Int16Array(len) });
  const base = layerOf(), live = layerOf(), cache = [];
  let buf = live, ready = false, prims = [], lines = [], fxs = [], nextId = 1;
  let OX = 40, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const P = h => pack(rgb(h));
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function C(h, d = 0.5) {
    const b = rgb(h), D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.52)].map(pack);
  }
  const F = h => { const c = P(h); return [c, c, c, c, c]; };
  const OUT = P("#251728"), WHITE = P("#ffffff");
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.55 ? 1 : 0;

  function push(o, bb, mat, pat) { o.bb = bb; o.mat = mat; o.pat = pat; o.id = nextId++; prims.push(o); }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  const S = {
    // 凸立体（頂点と面の番号）。傾いた板や屋根に使う
    solid(pts, faces, mat, pat) {
      const c = [0, 0, 0], bb = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9], pl = [];
      for (const p of pts) for (let k = 0; k < 3; k++) {
        c[k] += p[k] / pts.length;
        bb[k * 2] = Math.min(bb[k * 2], p[k]); bb[k * 2 + 1] = Math.max(bb[k * 2 + 1], p[k]);
      }
      for (const f of faces) {
        const a = pts[f[0]], u = sub(pts[f[1]], a), v = sub(pts[f[2]], a);
        let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-6) continue;
        n = [n[0] / l, n[1] / l, n[2] / l];
        const q = sub(c, a);
        if (n[0] * q[0] + n[1] * q[1] + n[2] * q[2] > 0) n = [-n[0], -n[1], -n[2]];
        pl.push(n[0], n[1], n[2], n[0] * a[0] + n[1] * a[1] + n[2] * a[2]);
      }
      push({ k: 0, pl }, bb, mat, pat);
    },
    // 8頂点の六面体（下面4点を一周→上面4点を同じ順）
    hexa(pts, mat, pat) { S.solid(pts, [[0, 1, 2], [4, 5, 6], [0, 1, 4], [1, 2, 5], [2, 3, 6], [3, 0, 7]], mat, pat); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      push({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0] }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    // 多角形を軸方向に押し出す。axis 2:(x,y)を上へ / 1:(x,z)をyへ / 0:(y,z)をxへ
    ext(axis, pts, a0, a1, mat, pat) {
      const n = pts.length, v = [], faces = [];
      for (const a of [a0, a1]) for (const p of pts) v.push(axis === 2 ? [p[0], p[1], a] : axis === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]]);
      faces.push([0, 1, 2], [n, n + 1, n + 2]);
      for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + i]);
      S.solid(v, faces, mat, pat);
    },
    // 円柱・円すい台。axis 2:中心(c1=x,c2=y) / 0:中心(c1=y,c2=z) / 1:中心(c1=x,c2=z)
    tube(axis, c1, c2, a0, a1, r0, r1, mat, pat) {
      const r = Math.max(r0, r1);
      const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2;
      const bb = [0, 0, 0, 0, 0, 0];
      bb[axis * 2] = a0; bb[axis * 2 + 1] = a1;
      bb[i * 2] = c1 - r; bb[i * 2 + 1] = c1 + r; bb[j * 2] = c2 - r; bb[j * 2 + 1] = c2 + r;
      push({ k: 1, q: [i, j, axis, c1, c2, a0, a1, r0, (r1 - r0) / (a1 - a0)] }, bb, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { S.tube(2, cx, cy, z0, z1, r0, r1, mat, pat); },
    ell(x, y, z, rx, ry, rz, mat, pat) { push({ k: 2, c: [x, y, z], e: [rx, ry, rz] }, [x - rx, x + rx, y - ry, y + ry, z - rz, z + rz], mat, pat); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    // 点列に沿って球を並べる（ひも・棒）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(...sub(pts[i + 1], pts[i])); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.8))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 奥行き判定つきの1px線と点（細部の模様）
    line(a, b, color, bias = 1.5, w = 1) { lines.push([a, b, color, bias, w]); },
    path(pts, color, bias, w) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, bias, w); },
    dot(x, y, z, color, bias = 1.5) { lines.push([[x, y, z], [x, y, z], color, bias, 1]); },
    ring(x, y, z, r, color, bias, a0 = 0, a1 = Math.PI * 2) {
      const n = Math.max(6, Math.ceil(r * (a1 - a0) / 2));
      let p = null;
      for (let i = 0; i <= n; i++) {
        const a = a0 + (a1 - a0) * i / n, q = [x + Math.cos(a) * r, y + Math.sin(a) * r, z];
        if (p) S.line(p, q, color, bias);
        p = q;
      }
    },
    // 画面座標
    at(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) / 2 - z)]; },
    // 輪郭を付けない光やしぶき（画面座標）
    px(x, y, c) { fxs.push([Math.round(x), Math.round(y), c]); },
    fx(x, y, z, c) { const p = S.at(x, y, z); fxs.push([p[0], p[1], c]); },
    spark(x, y, z, r, c1 = WHITE, c2 = c1) {
      const p = S.at(x, y, z);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        fxs.push([p[0] + k, p[1], c], [p[0], p[1] + k, c]);
      }
    }
  };

  let hs = 0, hx = 0, hy = 0, hz = 0;
  function hit(p, X0, Y0) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const A = p.pl;
      for (let i = 0; i < A.length; i += 4) {
        const den = A[i] + A[i + 1] + A[i + 2], num = A[i + 3] - A[i] * X0 - A[i + 1] * Y0;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hx = A[bi]; hy = A[bi + 1]; hz = A[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, o = [X0, Y0, 0], i = q[0], j = q[1], a = q[2], kk = q[8];
      const u = o[i] - q[3], v = o[j] - q[4], w = q[7] + kk * (o[a] - q[5]);
      const A = 2 - kk * kk, B = u + v - kk * w, Cc = u * u + v * v - w * w, D = B * B - A * Cc;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[5] - o[a], zb = q[6] - o[a];
      const n = [0, 0, 0];
      if (sb >= zb) {
        if (zb < Math.max(sa, za)) return false;
        hs = zb; n[a] = 1;
      } else {
        if (sb < Math.max(sa, za)) return false;
        hs = sb;
        const nu = u + hs, nv = v + hs, r = q[7] + kk * (o[a] + hs - q[5]), l = Math.hypot(nu, nv, kk * r) || 1;
        n[i] = nu / l; n[j] = nv / l; n[a] = -kk * r / l;
      }
      hx = n[0]; hy = n[1]; hz = n[2];
    } else {
      const c = p.c, e = p.e;
      const x = (X0 - c[0]) / e[0], y = (Y0 - c[1]) / e[1], z = -c[2] / e[2], ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) * ex, ny = (y + hs * ey) * ey, nz = (z + hs * ez) * ez, l = Math.hypot(nx, ny, nz) || 1;
      hx = nx / l; hy = ny / l; hz = nz / l;
    }
    return true;
  }

  function raster() {
    const { col, lin, dep, oid } = buf;
    for (const p of prims) {
      const b = p.bb;
      const xa = Math.max(2, Math.floor(OX + b[0] - b[3]) - 1), xb = Math.min(size - 3, Math.ceil(OX + b[1] - b[2]));
      const ya = Math.max(2, Math.floor(OY + (b[0] + b[2]) / 2 - b[5]) - 1), yb = Math.min(size - 3, Math.ceil(OY + (b[1] + b[3]) / 2 - b[4]));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            const q = p.pat(X0 + hs, Y0 + hs, hs, hx, hy, hz);
            if (q === null) continue;
            if (q) r = q;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hx * LX + hy * LY + hz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, bias, w] of lines) {
      const p = [OX + a[0] - a[1], OY + (a[0] + a[1]) / 2 - a[2]], q = [OX + b[0] - b[1], OY + (b[0] + b[1]) / 2 - b[2]];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2], id = nextId++;
      for (let k = 0; k <= n; k++) {
        const t = k / n, x = Math.round(p[0] + (q[0] - p[0]) * t - 0.01), y = Math.round(p[1] + (q[1] - p[1]) * t - 0.01);
        const d = da + (db - da) * t + bias;
        for (let j = 0; j < w; j++) {
          const yy = y + j;
          if (x < 2 || yy < 2 || x > size - 3 || yy > size - 3) continue;
          const i = yy * size + x;
          if (col[i] && d < dep[i]) continue;
          if (!col[i]) { oid[i] = id; lin[i] = OUT; }
          col[i] = c; dep[i] = Math.max(dep[i], d - bias);
        }
      }
    }
  }

  function compose() {
    const { col, lin, dep, oid } = live;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5, id = oid[i];
          const edge = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d);
          out[i] = edge ? lin[i] : col[i];
        } else {
          out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const [x, y, c] of fxs) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = c;
  }

  function render(t) {
    if (!ready) {
      buf = base; base.dep.fill(-1e9);
      prims = []; lines = []; fxs = []; nextId = 1;
      still(S);
      raster();
      ready = nextId;
    }
    live.col.set(base.col); live.lin.set(base.lin); live.dep.set(base.dep); live.oid.set(base.oid);
    buf = live; prims = []; lines = []; fxs = []; nextId = ready;
    move(t, t * Math.PI / 24, S);
    raster();
    compose();
    return out.slice();
  }

  OY = 59; OX = 43;
  const body = C("#6fbcea", 0.45), bodyD = C("#3d84cc"), roof = C("#bfe6ff", 0.42), pallet = C("#666c85"), pipe = C("#959cb5"), trim = C("#2a5298");
  const inside = F("#2b2a3e"), deep = F("#14121f"), porc = F("#eef2fa"), porcD = F("#959cb5"), knob = C("#eef2fa");
  const A = 11.5;
  let open = 0;

  function still(S) {
    // 土台
    S.box(-13, 13, -13, 13, 0, 3.5, pallet);
    // 屋根
    S.box(-13, 13.5, -13, 13.5, 36, 39, roof);
    S.box(-10, 10, -10, 10, 39, 40.5, body);
    // 換気筒
    S.cyl(-5, -5, 40, 45, 3, 3, pipe);
    S.cyl(-5, -5, 45, 47.5, 5, 3.5, C("#c4cbdc"));
  }

  function move(t, ph, S) {
    open = 0;
    if (t >= 10 && t < 15) open = (t - 9) / 5;
    else if (t >= 15 && t < 24) open = 1;
    else if (t >= 24 && t < 29) open = 1 - (t - 23) / 5;
    const busy = t >= 29;
    S.box(-A, A, -A, A, 3.5, 36, body, (x, y, z, nx, ny) => {
      if (nx > 0.5) {
        if (z > 30 && z < 35 && Math.abs(y) < 8 && Math.floor(z) % 2) return trim;
        if (Math.abs(((y + 60) % 6) - 3) > 2.3 && z < 28 && z > 7) return trim;
        return bodyD;
      }
      if (ny > 0.5 && open > 0 && x > -8.5 && x < 8.5 && z < 32) {
        // 開いた入口の中
        if (Math.hypot(x - 1, (z - 13) * 2.2) < 5) return z > 13.5 ? porcD : porc;
        if (Math.abs(x - 1) < 3.5 && z < 13 && z > 6) return porc;
        if (Math.abs(x - 1) < 4.5 && z > 14 && z < 22) return porcD;
        if (Math.hypot(x + 5, z - 25) < 2.4) return porc;
        return z > 28 ? deep : inside;
      }
    });
    const a = open * 1.7;
    const c = Math.cos(a), s = Math.sin(a);
    // 扉（奥側の縁を軸に手前へ開く）
    const Q = (u, w, z) => [-8.5 + u * c - w * s, A + u * s + w * c, z];
    const door = (u0, u1, w0, w1, z0, z1, m, pat) => S.hexa([Q(u0, w0, z0), Q(u1, w0, z0), Q(u1, w1, z0), Q(u0, w1, z0), Q(u0, w0, z1), Q(u1, w0, z1), Q(u1, w1, z1), Q(u0, w1, z1)], m, pat);
    door(0, 17, 0, 1.6, 4, 32, open ? bodyD : body, (x, y, z) => {
      const u = (x + 8.5) * c + (y - A) * s;
      if (u < 1.2 || u > 15.8 || z > 30.8 || z < 5.2) return roof;
      if (z > 26 && z < 29 && u > 4 && u < 13 && Math.floor(z) % 2) return trim;
      if (z > 9 && z < 12 && u > 3 && u < 14) return bodyD;
      if (u > 8.5 && u < 14 && z > 20 && z < 25) {
        if (u > 9.5 && u < 13 && z > 21 && z < 24) return F(busy ? "#d02432" : "#72c64f");
        return porc;
      }
    });
    door(13, 14.5, 1.6, 3, 15, 20, knob);
    if (open === 0) {
      if (busy && t < 34) S.spark(3, 14, 26, 2, WHITE, P("#ff8a6a"));
      if (!busy && t < 6) S.spark(3, 14, 26, 1, WHITE, P("#bfe877"));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return portable_toilet_iso;
}
]);
