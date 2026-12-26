window.pixelBatch("5311-iso",[
function(){
const pollen_grain_iso = (() => {
  // とげとげの花粉粒　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を通し、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 35, OY = 52, K = 0.835;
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

  const rimc = m("#8b8ea8"), stage = m("#c8efff", 0.3), inner = m("#e9f6ff", 0.25), yel = m("#ffc12e", 0.46), spike = m("#ffd95a", 0.4), tube = m("#ffe27a", 0.38), pit = m("#cf8d1e");
  const SP = Array.from({ length: 34 }, (_, i) => { const z = 1 - 2 * (i + 0.5) / 34, r = Math.sqrt(1 - z * z), a = i * 2.39996; return [Math.cos(a) * r, Math.sin(a) * r, z]; });
  function build(f, t, S) {
    // 顕微鏡の観察台（丸いガラス皿）
    S.cyl(0, 0, 0, 3, 23, 23, rimc, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return rimc;
      const r = Math.hypot(x, y);
      return r > 20.5 ? rimc : r > 15 ? stage : inner;
    });
    const C = [0, 0, 24], R = 12;
    const grow = f < 8 ? 0 : f < 30 ? ease((f - 8) / 22) : f < 40 ? 1 : 1 - ease((f - 40) / 8);
    S.ball(0, 0, 24, R, yel);
    const rot = Rz(t * TAU);
    for (const p of SP) {
      const d = mv(rot, p);
      if (d[0] + d[1] + d[2] < -0.55) continue;
      S.rod([d[0] * (R - 1), d[1] * (R - 1), 24 + d[2] * (R - 1)], [d[0] * (R + 4.6), d[1] * (R + 4.6), 24 + d[2] * (R + 4.6)], 2.3, 0.5, spike);
      const q = [p[1], p[2], p[0]];
      const e = mv(rot, q);
      if (e[0] + e[1] + e[2] > 0.5) S.px([e[0] * R, e[1] * R, 24 + e[2] * R], c1("#cf8d1e"));
    }
    if (grow > 0.02) {
      const pts = [];
      for (let k = 0; k <= 7; k++) {
        const v = k / 7 * grow;
        pts.push(S.U(7 + v * 22, 9 + v * 5, 19 - v * 12 + Math.sin(v * 5) * 3));
      }
      S.chain(pts, 3.3, 3, tube);
      const e = pts[7];
      S.ball(e[0], e[1], e[2], 3.6, tube);
    }
    for (const [u, v, z] of [[-20, 0, 36], [19, -6, 40], [-15, -8, 14], [22, 4, 24]]) S.px(S.U(u, v, z + Math.sin(t * TAU + u) * 2), c1("#74c4f5"));
    if (f % 24 < 8) S.spark(S.U(17, -4, 38), f % 24 < 4 ? 2 : 1, c1("#fff09a"));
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
          const d = dep[i] + 5;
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
return pollen_grain_iso;
},
function(){
const planaria_iso = (() => {
  // 再生するプラナリア　12fps・72コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を通し、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 72, OX = 37, OY = 44, K = 0.786;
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

  const body = m("#c5833f", 0.46), back = m("#e6b473", 0.38), spot = m("#9a5a2c"), white = fl("#ffffff"), pupil = fl("#251728"), water = [c1("#c8efff"), c1("#74c4f5")];
  function worm(S, x0, y0, len, ph, head, amp) {
    const n = 15, pts = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const r = u < 0.12 ? 5.8 : u < 0.7 ? 7.6 : Math.max(1.6, 7.6 - (u - 0.7) * 20);
      pts.push([x0 - u * len, y0 + Math.sin(u * 5.5 - ph) * amp * (0.25 + u), r * clamp(len / 30, 0.8, 1)]);
    }
    for (let i = n; i >= 1; i--) {
      const p = pts[i];
      const pat = (x, y, z) => {
        const dy = y - p[1];
        if (z > 3 && Math.abs(dy) < 1.4) return back;
        if (z > 2.5 && i % 3 === 0 && Math.abs(Math.abs(dy) - 3) < 1.1) return spot;
        return body;
      };
      S.ell(p[0], p[1], p[2] * 0.6, len / n * 1.15 + 0.6, p[2], p[2] * 0.62, body, pat);
    }
    const h = pts[0], s = head;
    if (s > 0.05) {
      S.zp(0.3, 4.6, [[h[0] + 13 * s, h[1]], [h[0] + 3, h[1] + 8 * s], [h[0] - 1 * s, h[1] + 14.5 * s], [h[0] - 4, h[1] + 5], [h[0] - 4, h[1] - 5], [h[0] - 1 * s, h[1] - 14.5 * s], [h[0] + 3, h[1] - 8 * s]], body);
      if (s > 0.6) for (const e of [-1, 1]) {
        S.ell(h[0] + 3, h[1] + e * 3.8, 5.2, 3.5, 3.5, 2.2, white);
        S.ell(h[0] + 3.5, h[1] + e * 2.4, 7.3, 1.8, 1.8, 1.2, pupil);
      }
    }
  }
  function build(f, t, S) {
    const ph = f / 72 * TAU * 4;
    let split;
    if (f < 18) split = 0;
    else if (f < 36) split = ease((f - 18) / 18);
    else if (f < 58) split = 1;
    else split = 1 - ease((f - 58) / 14);
    const sx = Math.sin(f / 72 * TAU) * 2;
    if (split < 0.04) worm(S, 20 + sx, 0, 44, ph, 1, 3);
    else {
      const g = ease((split - 0.35) / 0.65);
      const L = lerp(23, 34, g);
      worm(S, lerp(20, 22, g) + sx, -g * 12, L, ph, 1, 2.6);
      worm(S, lerp(20 - 23 - split * 3, 18, g) + sx, g * 12, L, ph + 2, ease((split - 0.3) / 0.6), 2.6);
      if (f >= 40 && f < 52) { S.spark([24, 8, 12], f % 6 < 3 ? 2 : 1, c1("#fff09a")); S.spark([-20, -6, 14], f % 6 < 3 ? 1 : 2, c1("#fff09a")); }
    }
    for (let k = 0; k < 5; k++) {
      const x = 22 - ((k * 11 + f * 44 / 72) % 44), y = k % 2 ? 17 : -18;
      S.px([x, y, 1], water[0]); S.px([x, y, 1], water[1], 1, 0);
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
          const d = dep[i] + 5;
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
return planaria_iso;
},
function(){
const giant_ball_roll_iso = (() => {
  // 大玉転がし　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を通し、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 49, OY = 62, K = 0.786;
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

  const red = m("#d8262f", 0.46), white = m("#f4f4fa", 0.4), gold = m("#ffcb3d"), skin = m("#f5b88c", 0.42), hair = m("#3e2019"), pants = m("#2a3f8a"), shoe = m("#e9ecf7"), shirts = [m("#3d8be0"), m("#39a34a")];
  function kid(S, x, y, ph, shirt) {
    const s = Math.sin(ph), bob = Math.abs(Math.cos(ph)) * 1.4, hz = 10 + bob;
    for (const k of [-1, 1]) {
      const fx = x - 2 + k * s * 6, fz = 1.5 + Math.max(0, -k * s) * 4;
      S.rod([x, y + k * 2.6, hz], [fx, y + k * 2.6, fz], 2.6, 2.3, pants, null, true);
      S.box(fx - 2, fx + 3.5, y + k * 2.6 - 2.2, y + k * 2.6 + 2.2, fz - 2, fz + 0.8, shoe);
    }
    S.rod([x, y, hz], [x + 5, y, hz + 11], 4.6, 5, shirt, null, true);
    for (const k of [-1, 1]) {
      S.rod([x + 4.5, y + k * 4.8, hz + 10], [x + 13, y + k * 3.5, hz + 9 + s], 2, 1.8, skin, null, true);
    }
    const hx = x + 7, hy = y, z = hz + 20;
    S.ball(hx, hy, z, 6.8, skin, (lx, ly, lz) => {
      const dz = lz - z, dx = lx - hx, dy = ly - hy;
      if (Math.abs(dz - 2) < 1.3) return white;
      if (dz > 3 || dx < -2.5) return hair;
      if (dy > 4.5 && Math.abs(dx - 2.6) < 1 && dz > -1.8 && dz < 0.8) return hair;
      return skin;
    });
    S.chain([[hx - 6, hy + 2, z + 2], [hx - 10, hy + 3, z + 2 + s * 2.5]], 1.3, 1, white);
  }
  function build(f, t, S) {
    const C = [4, 0, 21], R = 19;
    S.rot(Ry(t * TAU), C);
    S.ball(C[0], C[1], C[2], R, red, (x, y, z) => {
      const dx = x - C[0], dy = y - C[1], dz = z - C[2];
      if (Math.abs(dz) < 3.6) return white;
      if (Math.hypot(Math.abs(dz) - 12, dx) < 4.8) return gold;
      if (Math.abs(dy) > 17) return white;
      return red;
    });
    S.rot();
    S.px([C[0] - 4, C[1] + 7, C[2] + 15], c1("#ffffff")); S.px([C[0] - 4, C[1] + 7, C[2] + 15], c1("#ffffff"), 1, 0); S.px([C[0] - 4, C[1] + 7, C[2] + 15], c1("#ff9fb0"), 0, 1);
    kid(S, -26, -8, t * TAU * 4 + 2.2, shirts[1]);
    kid(S, -20, 14, t * TAU * 4, shirts[0]);
    for (let k = 0; k < 5; k++) {
      const q = (t * 4 + k / 5) % 1;
      S.puff([-26 - q * 12 + (k % 3) * 2, -8 + (k % 5) * 6, 2 + q * 6], q < 0.25 || q > 0.75 ? 1 : 2, c1("#fff0cc"), c1("#e8d2a4"), c1("#c9a878"));
    }
    for (let k = 0; k < 3; k++) {
      const q = (t * 4 + k / 3) % 1;
      const y = -14 + k * 14, z = 40 - k * 4;
      S.line([-19 - q * 6, y, z], [-13 - q * 6, y, z], c1("#8b8ea8"), 900);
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
          const d = dep[i] + 5;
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
return giant_ball_roll_iso;
},
function(){
const crossword_puzzle_iso = (() => {
  // クロスワードの升目　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を通し、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 35, OY = 47, K = 0.611;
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

  const wood = m("#b9793a", 0.44), white = m("#f4f4fa", 0.3), black = fl("#33264a"), blue = m("#3d8be0", 0.36), gold = m("#ffcb3d", 0.3), pink = m("#ee6f98"), metal = m("#c8cbe0"), yel = m("#ffc12e", 0.46), tip = m("#e8d2a4"), lead = m("#3a3a4e"), grid = m("#b4b7cc");
  const MAP = ["..#..", "#....", ".....", ".#.#.", "#...."];
  const ORDER = [[0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [4, 0], [4, 1], [4, 3], [4, 4]];
  function build(f, t, S) {
    const n = Math.min(ORDER.length, Math.floor(f / 4));
    const done = f >= 36 && f < 46;
    const state = {};
    for (let k = 0; k < n; k++) state[ORDER[k][0] + 5 * ORDER[k][1]] = done && ORDER[k][0] === 4 ? 2 : 1;
    S.box(-23, 23, -23, 23, 0, 5, wood, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5 || Math.abs(x) >= 21 || Math.abs(y) >= 21) return wood;
      const c = Math.min(4, Math.floor((x + 21) / 8.4)), r = Math.min(4, Math.floor((y + 21) / 8.4)), u = x + 21 - c * 8.4, v = y + 21 - r * 8.4;
      if (MAP[r][c] === "#") return black;
      if (u < 1 || v < 1) return grid;
      const s = state[c + 5 * r];
      if (s && u > 2.4 && u < 7.2 && v > 2.4 && v < 7.2) return s === 2 ? gold : blue;
      return s === 2 ? gold : white;
    });
    // 書き込み中の鉛筆
    const writing = f < 36;
    const cur = ORDER[Math.min(ORDER.length - 1, Math.floor(f / 4))];
    let px, py, pz;
    if (writing) {
      px = -16.8 + cur[0] * 8.4 + (f % 3 === 1 ? 1.2 : -0.6); py = -16.8 + cur[1] * 8.4 + (f % 3 === 2 ? 1.2 : -0.6); pz = 5.5;
    } else {
      const k = ease((f - 36) / 5) - ease((f - 43) / 5);
      px = lerp(-18, 18, k * 0.9 + (1 - ease((f - 43) / 5)) * 0); py = lerp(0, 14, k); pz = 5.5 + k * 8;
      if (f >= 43) { px = lerp(6, -18, ease((f - 43) / 5)); py = lerp(14, 0, ease((f - 43) / 5)); pz = lerp(13.5, 5.5, ease((f - 43) / 5)); }
    }
    const D = S.U(0.55, -0.1, 0.8);
    const at = k => [px + D[0] * k, py + D[1] * k, pz + D[2] * k];
    S.rod(at(0), at(2.5), 0.5, 1.4, lead);
    S.rod(at(2.5), at(7.5), 1.4, 3, tip);
    S.rod(at(7.5), at(22), 3, 3, yel);
    S.rod(at(22), at(25), 3.2, 3.2, metal);
    S.rod(at(25), at(29), 3, 3, pink, null, true);
    if (done) {
      const k = (f - 36) % 5;
      S.spark([6, -26, 12], k < 3 ? 3 : 2, c1("#ffcb3d"), c1("#fff09a")); S.spark([6, 26, 8], k < 3 ? 2 : 3, c1("#ffcb3d"), c1("#fff09a"));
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
          const d = dep[i] + 5;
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
return crossword_puzzle_iso;
},
function(){
const kibasen_iso = (() => {
  // 騎馬戦　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を通し、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 39, OY = 56, K = 0.815;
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

  const skin = m("#f5b88c", 0.42), hair = m("#3e2019"), pants = m("#2a3f8a"), shoe = m("#57586e"), shirtW = m("#e9ecf7", 0.45), white = fl("#ffffff"), ink = fl("#251728");
  const teams = [{ cap: m("#f4f4fa", 0.42), shirt: m("#4cac44") }, { cap: m("#e0303a"), shirt: m("#ff8f24") }];
  function head(S, x, y, z, d, cap, r) {
    S.ball(x, y, z, r, skin, (lx, ly, lz) => {
      const dx = (lx - x) * d, dz = lz - z, dy = ly - y;
      if (dz > 1.6 && dx < r * 0.7) return cap || hair;
      if (dx < -1.2) return hair;
      if (dy > r * 0.55 && Math.abs(dx - 2) < 0.9 && Math.abs(dz + 0.2) < 1.2) return ink;
      return skin;
    });
  }
  function team(S, x0, d, sway, f, hasCap, T) {
    const step = Math.sin(f / 48 * TAU * 4) * 1.8;
    const X = v => x0 + d * v;
    const horse = [[7, 0], [-6, -7], [-6, 7]];
    for (let i = 0; i < 3; i++) {
      const hx = horse[i][0], hy = horse[i][1], s = i === 1 ? -step : step;
      for (const k of [-1, 1]) {
        S.rod([X(hx), hy + k * 2, 9], [X(hx + k * s), hy + k * 2.4, 2], 2.1, 1.9, pants);
        S.box(X(hx + k * s) - 2.2, X(hx + k * s) + 2.2, hy + k * 2.4 - 1.8, hy + k * 2.4 + 1.8, 0, 2.4, shoe);
      }
      S.rod([X(hx), hy, 9], [X(hx), hy, 17], 3.8, 4.2, shirtW, null, true);
      head(S, X(hx + 1), hy * 1.15, 23, d, null, 4.6);
    }
    for (const k of [-1, 1]) S.rod([X(6), k * 2, 16], [X(-5), k * 6, 16], 1.7, 1.7, skin);
    const rx = X(sway);
    for (const k of [-1, 1]) S.rod([rx - d * 2, k * 3, 22], [X(sway + 5), k * 4, 19], 2.4, 2.1, pants, null, true);
    S.rod([rx - d * 2, 0, 23], [rx - d, 0, 34], 4.4, 4.8, T.shirt, null, true);
    head(S, rx, 0, 41.5, d, hasCap ? T.cap : null, 6);
    if (hasCap) S.box(rx + d * 5 - 2.6, rx + d * 5 + 2.6, -4, 4, 42.6, 44.2, T.cap);
  }
  function build(f, t, S) {
    const sway = Math.sin(t * TAU * 2) * 2.5;
    const lost = f >= 14 && f < 42;
    const reach = f < 6 ? 0 : f < 14 ? ease((f - 6) / 8) : f < 24 ? 1 - ease((f - 14) / 10) : 0;
    team(S, -18, 1, sway, f, true, teams[0]);
    team(S, 18, -1, sway * 0.7, f, !lost, teams[1]);
    const ax = -18 + sway, bx = 18 - sway * 0.7;
    const hand = [lerp(ax + 9, bx - 3, reach), 2, lerp(34, 46, reach)];
    S.rod([ax, 4, 33], hand, 2.3, 1.9, skin, null, true);
    S.ball(hand[0], hand[1], hand[2], 2.5, skin);
    S.rod([ax, -4, 33], [ax + 8, -5, 30 + Math.sin(t * TAU * 4) * 2], 2.2, 1.9, skin, null, true);
    for (const k of [-1, 1]) S.rod([bx, k * 4, 33], [bx - 8 - Math.sin(t * TAU * 4 + k) * 2, k * 5, 33 + Math.sin(t * TAU * 4 + k) * 3], 2.2, 1.9, skin, null, true);
    if (lost) {
      const q = (f - 14) / 28;
      const c = [18 + Math.sin(q * Math.PI) * 8, -Math.sin(q * Math.PI) * 4, 49 + Math.sin(q * Math.PI) * 6 - q * q * 4];
      S.rot(Ry(q * TAU), c);
      S.ell(c[0], c[1], c[2], 6, 6, 3.6, teams[1].cap);
      S.box(c[0] - 8, c[0] - 3, c[1] - 4, c[1] + 4, c[2] - 2, c[2] - 0.4, teams[1].cap);
      S.rot();
      if (q < 0.3) S.spark([10, 2, 50], 2, c1("#ffcb3d"), c1("#fff09a"));
    }
    if (f % 16 < 8) { S.spark([0, 12, 2], 1, c1("#ffcb3d")); S.spark([0, 0, 52], f % 16 < 4 ? 2 : 1, c1("#ffcb3d"), c1("#fff09a")); }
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
          const d = dep[i] + 5;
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
return kibasen_iso;
},
function(){
const xiangqi_iso = (() => {
  // 中国象棋の盤　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を通し、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 45, K = 0.673;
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

  const frame_ = m("#9a5a2c"), face = m("#e6b473", 0.36), lineC = fl("#7a4420"), river = m("#74c4f5", 0.36), foam = fl("#ffffff"), side = m("#f2d9a0", 0.42), disc = m("#fff0cc", 0.3), red = fl("#d02432"), dark = fl("#251728");
  const W = 6.4, GX = c => (c - 3) * W, GY = r => (r < 4 ? -22 + r * 5.8 : 4.6 + (r - 4) * 5.8);
  const PCS = [];
  for (const isRed of [false, true]) {
    const row = v => (isRed ? 7 - v : v);
    [[0, 0], [3, 0], [6, 0], [1, 1], [5, 2]].forEach(p => PCS.push({ c: p[0], r: row(p[1]), red: isRed }));
  }
  function piece(S, x, y, isRed, lift) {
    const z = 5 + lift, c = isRed ? red : dark;
    S.cyl(x, y, z, z + 3.6, 4.4, 4.4, side, (lx, ly, lz, nx, ny, nz) => {
      if (nz < 0.9) return side;
      const d = Math.hypot(lx - x, ly - y);
      return d < 2.6 || d > 3.9 ? c : disc;
    });
  }
  function build(f, t, S) {
    S.box(-23, 23, -25.5, 25.5, 0, 5, frame_, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return frame_;
      if (Math.abs(x) > 21 || Math.abs(y) > 24) return frame_;
      if (y > -3.6 && y < 3.6) return Math.abs(y - Math.sin((x + f * 0.8) * 0.7) * 1.4) < 0.7 ? foam : river;
      const col = (x / W + 3) % 1, rows = (y < 0 ? (y + 22) : (y - 4.6)) / 5.8;
      const onX = Math.abs(x) < 3 * W + 0.6 && (col < 0.11 || col > 0.89);
      const onY = rows > -0.1 && rows < 3.1 && Math.abs(x) < 3 * W + 0.6 && Math.abs(rows - Math.round(rows)) < 0.1;
      return (onX && Math.abs(y) < 22.6) || onY ? lineC : face;
    });
    let go;
    if (f < 8) go = 0; else if (f < 20) go = ease((f - 8) / 12); else if (f < 34) go = 1; else go = 1 - ease((f - 34) / 12);
    const moving = PCS.find(p => p.red && p.c === 1);
    const target = PCS.find(p => !p.red && p.c === 1);
    const captured = f >= 20 && f < 40;
    for (const p of PCS) {
      if (p === moving || (p === target && captured)) continue;
      piece(S, GX(p.c), GY(p.r), p.red, p === target && f >= 40 ? 8 - (f - 40) : 0);
    }
    const mx = GX(1), my = lerp(GY(moving.r), GY(target.r), go);
    piece(S, mx, my, true, go > 0 && go < 1 ? 3 : 0);
    if (f >= 20 && f < 34) {
      const k = (f - 20) / 14, R = 5 + k * 10;
      for (let a = 0; a < 40; a++) {
        const p = [mx + Math.cos(a * TAU / 40) * R, GY(target.r) + Math.sin(a * TAU / 40) * R, 8];
        S.px(p, c1(k < 0.5 ? "#ffffff" : "#ffcb3d"));
        if (k < 0.55) S.px(p, c1("#ff8f24"), 0, 1);
      }
      if (f < 26) S.spark([mx - 2, GY(target.r) - 4, 16], 3, c1("#ffcb3d"), c1("#fff09a"));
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
          const d = dep[i] + 3;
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
return xiangqi_iso;
},
function(){
const epilator_iso = (() => {
  // 光美容器　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を通し、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 38, OY = 55, K = 0.957;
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

  const skin = m("#f5b88c", 0.4), white = m("#e9ecf7", 0.45), grey = m("#8b8ea8"), pink = m("#ee6f98"), lens = m("#9254d0", 0.4), lensOn = m("#e0c0ff", 0.25), blue = m("#3d8be0");
  function build(f, t, S) {
    const c = f % 24;
    const down = c < 6 ? ease(c / 6) : c < 16 ? 1 : 1 - ease((c - 16) / 8);
    const dz = (1 - down) * 7;
    const lit = c >= 7 && c < 13;
    // 肌の当て面（厚いパッド）
    S.zp(0, 7, [[-19, -10], [-15, -15], [22, -15], [26, -10], [26, 12], [22, 17], [-15, 17], [-19, 12]], skin);
    S.rot(I3, [0, 0, 0], [0, 0, dz]);
    // 照射ヘッド（四角い窓つき）
    S.box(-10, 8, -9, 9, 9, 24, white, (x, y, z, nx, ny, nz) => {
      if (z < 13) return grey;
      if (ny > 0.5 && Math.abs(x + 1) < 6 && z > 15 && z < 22) return Math.abs(x + 1) < 4.5 && z > 16.2 && z < 20.8 ? (lit ? lensOn : lens) : grey;
      return white;
    });
    S.box(-8, 6, -7, 7, 7.2, 9, lit ? lensOn : lens);
    // 丸みのある持ち手
    S.rod([2, -1, 24], [13, -4, 40], 7.5, 6.5, white, null, true);
    S.ball(-1, 0, 23, 9, white);
    S.rod([7, 4.5, 30], [11, 3, 37], 3, 2.6, pink, null, true);
    S.ball(9.5, 4.2, 35.5, 2.2, lit ? lensOn : blue);
    S.px([9.5, 7, 37], c1("#ffffff"));
    S.rod([13, -4, 40], [15, -5, 43], 5, 3, grey, null, true);
    S.rot();
    if (c >= 7 && c < 16) {
      const k = (c - 7) / 9, R = 11 + k * 12;
      for (let a = 0; a < 44; a++) {
        const th = a * TAU / 44, len = a % 2 ? 2 : 5;
        for (let s = 0; s < len; s += 1.2) {
          const p = [-1 + Math.cos(th) * (R + s), 1 + Math.sin(th) * (R + s) * 0.8, 8];
          if (k < 0.75 || a % 2) S.px(p, c1(s < 1.5 ? (k < 0.4 ? "#ffffff" : "#c08bf0") : "#9254d0"));
        }
      }
      if (c < 11) { S.spark([-18, 10, 17], 3, c1("#c08bf0"), c1("#ffffff")); S.spark([16, 4, 17], 2, c1("#c08bf0"), c1("#ffffff")); }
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
          const d = dep[i] + 5;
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
return epilator_iso;
},
function(){
const donut_maker_iso = (() => {
  // ドーナツメーカー　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を通し、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 63, K = 0.688;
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

  const red = m("#d8262f", 0.48), redD = m("#a3162a"), metal = m("#57586e"), mold = m("#3a3a4e"), chrome = m("#c8cbe0"), greenL = fl("#6fcf55"), orangeL = fl("#ff8f24"), offL = fl("#7a1020");
  const doughs = [m("#ffe4ab", 0.34), m("#ffc766", 0.4), m("#e08a2c", 0.46)], sugar = fl("#ffe9a0");
  const POS = [[-11, -7], [0, -10], [11, -7], [-11, 7], [0, 10], [11, 7]];
  function build(f, t, S) {
    const T = (f + 30) % 48;
    const lid = T < 6 ? ease(T / 6) : T < 40 ? 1 : 1 - ease((T - 40) / 8);
    const bake = T < 8 ? 0 : T < 30 ? (T - 8) / 22 : 1;
    for (const [x, y] of [[-12, 13], [12, -13], [14, 12], [-14, -12]]) S.cyl(x, y, 0, 2, 3, 3, mold);
    S.cyl(0, 0, 2, 12, 20, 21, red, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return z > 10 ? redD : red;
      if (Math.hypot(x, y) > 18.6) return chrome;
      for (const q of POS) {
        const d = Math.hypot(x - q[0], y - q[1]);
        if (d < 6.4) return d < 2 ? chrome : mold;
      }
      return metal;
    });
    const k = clamp(bake * 1.25, 0, 1);
    const ramp = doughs[k < 0.35 ? 0 : k < 0.7 ? 1 : 2];
    if (lid > 0.2 || bake < 0.5) for (const q of POS) {
      const r = 5.2 + k * 0.8;
      S.ell(q[0], q[1], 12, r, r, 2.4 + k * 2, ramp, (x, y, z) => (Math.hypot(x - q[0], y - q[1]) < 1.9 ? null : ramp));
      if (k > 0.75) { S.px([q[0] - 2.5, q[1] + 1, 17], sugar); S.px([q[0] - 2.5, q[1] + 1, 17], sugar, 1, 0); }
    }
    // 後ろの蝶番で開くふた（奥＝画面の上側へ）
    const hinge = S.U(0, -20, 13);
    S.rot(Ra(1, -1, 0, lid * 1.85), hinge);
    S.cyl(0, 0, 12.6, 16, 21, 21, red, (x, y, z, nx, ny, nz) => {
      if (nz > -0.9) return red;
      if (Math.hypot(x, y) > 18.6) return redD;
      for (const q of POS) {
        const d = Math.hypot(x - q[0], y - q[1]);
        if (d < 6) return d > 2 && d < 4.6 ? mold : chrome;
      }
      return metal;
    });
    S.ell(0, 0, 16, 18, 18, 5, red, (x, y, z) => (z < 16 ? null : red));
    S.rot(Ra(1, -1, 0, lid * 1.85), hinge);
    const h = S.U(0, 22, 15);
    S.ball(h[0], h[1], h[2], 3.4, mold);
    S.rot();
    S.box(13, 19, 13, 17, 4, 9, chrome);
    S.px([16, 17.5, 7], bake < 1 ? orangeL[0] : greenL[0]); S.px([16, 17.5, 7], bake < 1 ? orangeL[0] : greenL[0], 1, 0);
    if (bake > 0.5 && lid > 0.5) for (let n = 0; n < 3; n++) {
      const q = (f / 24 + n / 3) % 1;
      const p = POS[[0, 4, 2][n]];
      for (let j = 0; j < 6; j++) {
        const at = [p[0], p[1], 18 + q * 22 + j];
        const off = Math.round(Math.sin((j + q * 12) * 0.9) * 1.6);
        S.px(at, c1("#ffffff"), off, 0); S.px(at, c1("#c8cbe0"), off + 1, 0);
      }
    }
    if (T >= 30 && T < 40) { S.spark(S.U(-27, 6, 20), T % 4 < 2 ? 2 : 1, c1("#ffcb3d"), c1("#fff09a")); S.spark(S.U(27, 6, 20), T % 4 < 2 ? 1 : 2, c1("#ffcb3d"), c1("#fff09a")); }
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
          const d = dep[i] + 3;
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
return donut_maker_iso;
},
function(){
const hot_carpet_iso = (() => {
  // ホットカーペット　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を通し、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 45, K = 0.717;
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

  const rug = m("#c04058"), rug2 = m("#d86a78", 0.45), band = m("#8a2540"), cream = m("#fff0cc", 0.4), trim = m("#6b3720"), ctrl = m("#c8cbe0"), cat = m("#ff9c32", 0.45), stripe = m("#d96318"), belly = m("#fff0cc", 0.34), pinkI = fl("#ff8fa8"), ink = fl("#251728");
  const heats = [m("#ff8f24", 0.3), m("#ffb347", 0.26)];
  function build(f, t, S) {
    const wave = ((t * 2) % 1) * 34;
    S.box(-26, 26, -20, 20, 0, 4, trim, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > 2 ? band : trim;
      if (Math.abs(x) > 23.5 || Math.abs(y) > 17.5) return cream;
      const a = Math.floor((x + 26) / 6.5) % 2, b = Math.floor((y + 20) / 6.5) % 2;
      if (Math.abs(Math.hypot(x, y * 1.3) - wave) < 1.6) return heats[a ^ b];
      return a && b ? band : a || b ? rug : rug2;
    });
    S.box(27, 34, 8, 19, 0, 5, ctrl);
    S.ball(30.5, 11.5, 5, 1.8, m(f % 24 < 14 ? "#ff8f24" : "#d02432"));
    S.ball(30.5, 16, 5, 1.4, m("#57586e"));
    S.chain([[27, 12, 2], [23, 14, 1.5]], 1, 1, m("#3a3a4e"));
    const s = ease(f < 12 ? 0 : f < 24 ? (f - 12) / 10 : f < 36 ? 1 : 1 - (f - 36) / 10);
    const br = Math.sin(t * TAU * 2) * 0.6;
    // 丸まる猫（伸びると前足が前へ、背が反る）
    const bx = -3 - s * 2;
    S.ell(bx, -3, 11.5 + br * 0.4 + s * 1.5, 14 + s * 2, 10, 8 + br + s, cat, (x, y, z) => (z > 13 && Math.floor((x + 40) / 4.5) % 2 === 0 ? stripe : cat));
    S.chain([[bx - 11, -7, 8], [bx - 16, -2, 7 + s * 7], [bx - 13 + s, 6, 6 + s * 14], [bx - 6 + s * 2, 9, 6 + s * 15]], 3, 2.2, stripe);
    const hx = 10 + s * 4, hy = 3 + s * 2, hz = 14 + s * 3;
    for (const e of [-1, 1]) {
      S.rod([11 + s * 3, hy + e * 4 - 1, 8], [15 + s * 11, hy + e * 4.5, 6], 3.2, 2.8, cat, null, true);
      S.ball(16 + s * 11, hy + e * 4.5, 6, 3, belly);
    }
    S.rot(Rz(0.55), [hx, hy, hz]);
    S.ball(hx, hy, hz, 8.6, cat, (x, y, z) => {
      const dx = x - hx, dy = y - hy, dz = z - hz;
      if (dx > 4 && dz < -0.5) return belly;
      if (dz > 4.5 && Math.abs(Math.abs(dy) - 1.8) < 1) return stripe;
      return cat;
    });
    for (const e of [-1, 1]) {
      S.xp(hx - 2, hx + 1.5, [[hy + e * 2.5, hz + 6], [hy + e * 8.2, hz + 4], [hy + e * 7, hz + 13]], cat);
      S.px([hx + 1.6, hy + e * 6, hz + 8], pinkI[0]); S.px([hx + 1.6, hy + e * 6, hz + 8], pinkI[0], 0, 1);
      const ey = hy + e * 3.3;
      if (s > 0.5) S.line([hx + 8.4, ey - 1.5, hz + 1], [hx + 8.4, ey + 1.5, hz + 1], ink[0], 5);
      else S.line([hx + 8.4, ey - 1.5, hz + 0.5], [hx + 8.4, ey + 1.5, hz + 0.5], ink[0], 5);
      if (s <= 0.5) S.px([hx + 8.6, ey, hz - 0.6], ink[0]);
    }
    S.px([hx + 9, hy, hz - 1.6], c1("#b83a6a"));
    if (s > 0.8) { S.px([hx + 9, hy, hz - 4], c1("#a3162a")); S.px([hx + 9, hy, hz - 4], c1("#ee6f98"), 0, 1); }
    S.rot();
    [[-20, 10], [-18, -14], [6, -16], [20, -10], [4, 16]].forEach((q, k) => {
      const v = (t * 2 + k * 0.2) % 1;
      for (let j = 0; j < 7; j++) {
        const at = [q[0], q[1], 7 + v * 11 + j], off = Math.round(Math.sin((j + v * 10) * 0.9) * 1.5);
        S.px(at, c1(v < 0.6 ? "#ff8f24" : "#ffb347"), off, 0); S.px(at, c1("#ffd58a"), off + 1, 0);
      }
    });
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
          const d = dep[i] + 5;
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
return hot_carpet_iso;
},
function(){
const evaporative_cooler_iso = (() => {
  // 冷風扇　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を通し、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 28, OY = 65, K = 0.917;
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

  const white = m("#e9ecf7", 0.45), grille = m("#57586e"), blade = m("#c8cbe0"), bladeHi = fl("#ffffff"), water = m("#3d8be0", 0.4), water2 = m("#c8efff", 0.3), foot = m("#57586e"), panel = m("#3a3a4e");
  function build(f, t, S) {
    for (const x of [-8, 8]) for (const y of [-9, 9]) S.ball(x, y, 2.6, 2.6, foot);
    const tilt = Math.sin(t * TAU) * 1.4;
    S.box(-10, 10, -12, 12, 5, 52, white, (x, y, z, nx, ny, nz) => {
      if (nx > 0.5) {
        if (Math.abs(y) < 9.5 && z > 26 && z < 47) {
          const v = ((z - 26 + y * tilt * 0.14) % 4.2 + 4.2) % 4.2;
          if (Math.abs(y) < 0.7) return grille;
          return v < 1.4 ? grille : v < 2.4 ? bladeHi : blade;
        }
        if (Math.abs(y) < 9 && z > 8 && z < 21) {
          const w = 15.5 + Math.sin(y * 0.7 + t * TAU * 3) * 1.1;
          if (z < w - 1.2) return y > 5 && y < 6.5 ? water2 : water;
          return z < w ? bladeHi : water2;
        }
      }
      if (nz > 0.5 && Math.abs(x) < 6 && Math.abs(y) < 8) return panel;
      if (ny > 0.5 && z > 9 && z < 40 && Math.abs(x) < 6.5 && z % 4 < 1.4) return blade;
      if (z < 7 || (z > 22.6 && z < 24)) return blade;
      return white;
    });
    ["#74c4f5", "#6fcf55", "#c8cbe0"].forEach((h, i) => { S.px([0, -5 + i * 5, 52], c1(h)); S.px([0, -5 + i * 5, 52], c1(h), 1, 0); });
    for (let k = 0; k < 4; k++) {
      const z0 = 43 - k * 5, y0 = -6 + (k % 2) * 8 + k;
      for (let j = 0; j < 24; j++) {
        const ph = ((j - f * 24 / 16 - k * 7) % 24 + 24) % 24;
        if (ph > 15) continue;
        const p = [11.5 + j, y0 + (k - 1.5) * j * 0.12, z0 - j * 0.16 + Math.sin(j * 0.32 + k) * 1.6];
        S.px(p, c1(ph < 5 ? "#74c4f5" : "#3d8be0")); S.px(p, c1(ph < 9 ? "#74c4f5" : "#c8efff"), 0, 1);
      }
    }
    for (let k = 0; k < 5; k++) {
      const v = (t * 2 + k / 5) % 1;
      const p = [15 + v * 17, (k - 2) * (3.5 + v * 3), 36 - v * 6 + (k - 2) * 1.5 + Math.sin(v * TAU + k) * 2];
      const r = k % 2 ? 1.6 : 2.2;
      S.rot(Ra(1, 1, 1, v * TAU + k), p);
      S.box(p[0] - r, p[0] + r, p[1] - r, p[1] + r, p[2] - r, p[2] + r, water2);
      S.rot();
    }
    if (f % 16 < 8) S.spark([-8, 4, 58], f % 16 < 4 ? 2 : 1, c1("#74c4f5"));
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
          const d = dep[i] + 5;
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
return evaporative_cooler_iso;
}
]);
