window.pixelBatch("5301-iso",[
function(){
const color_vision_plate_iso = (() => {
  // 色覚検査の点描図　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を通し、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 64, K = 1;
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

  const paper = m("#f2e3bd", 0.4), rim = m("#9b9cb8"), wood = m("#9a5a2c");
  const greens = [m("#1f6e4a"), m("#2f8a45"), m("#5cb04a")], oranges = [m("#ff7a1c"), m("#ff9c24"), m("#ffc247")];
  const FLY = [".##.......##.", "####.....####", "#####...#####", "######.######", ".#####.#####.", "..####.####..", ".#####.#####.", ".####...####.", "..##.....##.."];
  const rnd = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  const circle = r => Array.from({ length: 18 }, (_, i) => [Math.cos(i / 18 * TAU) * r, 30 + Math.sin(i / 18 * TAU) * r]);
  function build(f, t, S) {
    const reveal = 0.5 + 0.5 * Math.cos(t * TAU);
    S.rot(Rz(-0.3));
    S.box(-14, 14, -7, 7, 0, 3, wood);
    S.box(-4, 4, -3, 3, 3, 9, wood);
    S.yp(-3, 3, circle(24), rim, (x, y, z, nx, ny) => {
      if (ny < 0.5 || Math.hypot(x, z - 30) > 22) return rim;
      const v0 = 0.33 * x - (z - 30), c = 3;
      const i = Math.floor((x + c * 6.5) / c), j = Math.floor((v0 + c * 4.5) / c);
      const cx = -c * 6.5 + (i + 0.5) * c, cv = -c * 4.5 + (j + 0.5) * c;
      const k = (j + 12) * 31 + i + 15;
      const fly = !!FLY[j] && FLY[j][i] === "#";
      if (Math.hypot(x - cx, v0 - cv) > (fly ? 1.85 : rnd(k + 9) > 0.35 ? 1.55 : 1.2)) return paper;
      const or = fly && rnd(k) * 0.8 < reveal + 0.15;
      const n = Math.floor(rnd(k + 500) * 3);
      return or ? oranges[n] : greens[n];
    });
    for (let k = 0; k < 4; k++) {
      const q = (f + k * 12) % 48;
      if (q < 8) S.spark([[-11, 4, 40], [9, 4, 36], [-6, 4, 19], [13, 4, 22]][k], q < 2 || q > 5 ? 1 : 2, c1("#fff09a"));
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
          const d = dep[i] + 6;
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
return color_vision_plate_iso;
},
function(){
const organ_cooler_iso = (() => {
  // 臓器搬送の保冷箱　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を通し、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 53, K = 0.763;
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

  const lidEdge = m("#a9adc0"), handle2 = m("#a3162a"), white = m("#dfe3f2", 0.45), red = m("#d8262f"), green = m("#2f9c46"), dark = m("#4a4b66"), navy = m("#1f3470");
  const lampOn = fl("#8fe0ff"), lampOff = fl("#2a56b0"), frost = [c1("#ffffff"), c1("#c8efff"), c1("#74c4f5")];
  function build(f, t, S) {
    for (const x of [-14, 11]) for (const y of [-9, 6]) S.box(x, x + 4, y, y + 3, 0, 2, dark);
    S.box(-17, 17, -11, 11, 2, 21, white, (x, y, z, nx, ny) => {
      // 緑の十字は手前左の面
      if (ny > 0.5) {
        const ax = Math.abs(x + 8.5), az = Math.abs(z - 11.5);
        if ((ax < 2.4 && az < 7) || (az < 2.4 && ax < 7)) return green;
      }
      return z > 19.5 ? dark : white;
    });
    S.box(-18, 18, -12, 12, 21, 28, white, (x, y, z) => (z < 22.5 ? lidEdge : white));
    const on = f % 16 < 9;
    S.box(5, 15, 10, 12, 6, 18, dark);
    S.box(7, 13, 11.5, 13, 12, 16.5, navy, x => (x < 9 && on ? lampOn : navy));
    S.ell(10, 12.5, 8.8, 2.6, 1.4, 2.6, on ? lampOn : lampOff);
    if (on) { S.px([10, 13.5, 9], c1("#ffffff"), -1, -1); S.px([10, 13.5, 9], c1("#74c4f5"), -4, 1); S.px([10, 13.5, 9], c1("#74c4f5"), 4, -1); }
    for (const x of [-11, 9]) S.box(x, x + 5, 11, 13.5, 18, 25, m("#9b9cb8"));
    S.chain([[-11, 0, 28], [-11, 0, 36], [-8, 0, 38], [8, 0, 38], [11, 0, 36], [11, 0, 28]], 2.3, 2.3, red);
    S.rod([-5, 0, 38], [5, 0, 38], 3.2, 3.2, handle2, null, true);
    for (let k = 0; k < 10; k++) {
      const q = (t * 2 + k / 10) % 1, side = k % 2 ? 1 : -1;
      const p = S.U(side * (23 + q * 4 + (k % 3)), 3, 21 - q * 18 + Math.sin(q * TAU + k) - (k % 4));
      S.puff(p, q < 0.2 || q > 0.75 ? 1 : 2, frost[0], frost[1], frost[2]);
    }
    if (f % 24 < 8) S.spark([-14, 12, 27], f % 24 < 4 ? 2 : 1, c1("#c8efff"));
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
return organ_cooler_iso;
},
function(){
const pill_packer_iso = (() => {
  // 薬の自動分包機　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を通し、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 43, OY = 59, K = 0.825;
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

  const seal = m("#8b8ea8"), edge = m("#a9ddf5"), white = m("#dfe3f2", 0.45), steel = m("#8b8ea8"), dark = m("#3f4058"), glass = m("#a9ddf5", 0.35), pouch = m("#d5f1fb", 0.3);
  const cols = ["#e0383c", "#ffcb3d", "#3d8be0", "#46b24c", "#ee6f98", "#ff8f24", "#a368f9", "#ffffff"].map(h => m(h));
  function build(f, t, S) {
    const k = f % 24;
    S.box(-17, 17, -12, 6, 0, 4, dark);
    S.box(-17, -11, -12, 4, 4, 18, steel);
    S.box(11, 17, -12, 4, 4, 18, steel);
    S.box(-11, 11, -12, -8, 4, 18, dark);
    S.box(-18, 18, -13, 7, 18, 48, white, (x, y, z, nx, ny, nz) => {
      if (ny > 0.5) {
        const c = Math.floor((x + 16) / 8), r = Math.floor((z - 26) / 9);
        if (c >= 0 && c < 4 && r >= 0 && r < 2) {
          const u = x + 16 - c * 8, v = z - 26 - r * 9;
          if (u > 0.8 && u < 7.4 && v > 0.6 && v < 7.6) {
            const q = cols[(1 - r) * 4 + c];
            if ((v < 3.4 && u > 1.6 && u < 6.4) || (v < 5 && u > 3.6)) return q;
            return u < 2.4 && v > 4.5 ? fl("#ffffff") : glass;
          }
        }
        if (z > 20 && z < 24) {
          if (x > -15 && x < -5) return x < -11 ? fl(f % 12 < 6 ? "#6fcf55" : "#22703f") : dark;
          if (x > 5 && x < 15) return x < 13 ? fl("#fff09a") : dark;
        }
      }
      return white;
    });
    S.box(-14, 14, -10, 3, 48, 50, steel);
    S.zp(12, 18, [[-7, -5], [7, -5], [5, 4], [-5, 4]], steel);
    const move = ease(k / 8) * 12;
    S.box(-9, 9, -6, 30, 2, 4, pouch, (x, y, z) => {
      if (z < 3.2) return pouch;
      const u = ((y - move) % 12 + 12) % 12;
      if (u < 2) return seal;
      return Math.abs(x) > 7.5 ? edge : pouch;
    });
    for (let s = -1; s < 3; s++) {
      const y0 = s * 12 + move + 4;
      if (y0 > 27 || y0 < -3 || (y0 < 8 && k < 15)) continue;
      [[-4, 0, 0], [1, 3, 1], [4, -1, 2]].forEach(q => S.ell(q[0], y0 + 3 + q[1], 4.6, 2.2, 2.2, 1.5, cols[q[2]]));
    }
    if (k >= 9 && k < 16) {
      const q = (k - 9) / 7;
      [[-3, 0, 0], [3, 0.25, 1], [0, 0.45, 2]].forEach(p => {
        const v = q - p[1];
        if (v >= 0) S.ball(p[0], 4, 13 - v * 14, 2, cols[p[2]]);
      });
    }
    const press = k >= 17 && k < 21;
    S.box(-13, -9, 9, 14, 0, press ? 6 : 8, m("#7c7f96"));
    S.box(9, 13, 9, 14, 0, press ? 6 : 8, m("#7c7f96"));
    S.box(-13, 13, 10, 13, press ? 4 : 8, press ? 6 : 10, m("#c02c3a"));
    if (press) { S.spark([-15, 13, 6], 2, c1("#ffcb3d")); S.spark([15, 11, 6], 2, c1("#ffcb3d")); }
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
return pill_packer_iso;
},
function(){
const lumbar_corset_iso = (() => {
  // 腰痛用コルセット　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を通し、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 46, OY = 47, K = 0.71;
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

  const blue = m("#3d8be0"), blue2 = m("#2a66b8"), trim = m("#c8cbe0"), bone = m("#7c7f96"), pad = m("#9b9cb8"), org = m("#ff9c2c");
  function build(f, t, S) {
    let c;
    if (f < 10) c = 1;
    else if (f < 18) c = 1 - ease((f - 10) / 8);
    else if (f < 24) c = 0;
    else if (f < 36) c = ease((f - 24) / 12);
    else c = 1;
    const snap = f >= 36 && f < 40 ? 1 : 0;
    const R = 17 - snap, L = 110, kap = lerp(0.55, 1, c) / R;
    const at = (s, off, z) => {
      const th = s * kap, rr = 1 / kap + (off || 0);
      return [Math.sin(th) * rr, -R + 1 / kap - Math.cos(th) * rr, z];
    };
    const n = 30, hL = L / 2;
    for (let i = 0; i < n; i++) {
      const s0 = -hL + L * i / n, s1 = s0 + L / n + 0.5, sm = (s0 + s1) / 2;
      const front = i === n - 1 || i === n - 2 || i === n - 3;
      const lift = front ? 1.6 : 0;
      const a = at(s0, lift), b = at(s1, lift), d = at(s1, lift + 2.6), e = at(s0, lift + 2.6);
      const stay = i % 5 === 2, mid = 1 - Math.pow(sm / hL, 2);
      const z0 = 2 - mid * 2, z1 = 22 + mid * 6;
      S.zp(z0, z1, [a, b, d, e], blue, (x, y, z) => {
        if (z > z1 - 2.5 || z < z0 + 2.5) return trim;
        if (front) return pad;
        if (stay) return bone;
        return (Math.floor(z / 2.5) + i) % 3 === 0 ? blue2 : blue;
      });
    }
    const pull = f >= 30 && f < 44 ? (f < 36 ? ease((f - 30) / 6) : 1 - ease((f - 38) / 6)) : 0;
    for (const s of [-1, 1]) {
      const a = at(s * 25, 4, 12), e = at(s * (40 + pull * 5), 6 + pull * 4, 12);
      S.chain([a, at(s * 33, 6 + pull * 2, 12), e], 1.7, 1.7, org);
      S.box(e[0] - 3, e[0] + 3, e[1] - 3, e[1] + 3, 8, 16, m("#d02432"));
    }
    if (f >= 36 && f < 46) {
      const r = f < 40 ? 3 : 2;
      S.spark([-18, 6, 30], r, c1("#fff09a")); S.spark([16, -10, 32], r - 1, c1("#fff09a")); S.spark([22, 12, 2], r - 1, c1("#fff09a"));
    }
    if (f < 10 && f % 10 < 5) S.spark(S.U(-8, 20, 24), 2, c1("#c8efff"));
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
return lumbar_corset_iso;
},
function(){
const urinary_bladder_iso = (() => {
  // 膀胱　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を通し、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 66, K = 1.031;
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

  const skin = m("#eaa27c", 0.42), pale = m("#f7c6a0", 0.4), rimc = m("#c5705a"), urine = m("#ffcb3d", 0.35), wave = fl("#fff09a");
  function build(f, t, S) {
    const b = 0.5 - 0.5 * Math.cos(t * TAU);
    const r = lerp(13, 16.5, b), rz = lerp(11.5, 15, b), cz = 25;
    const paths = [-1, 1].map(s => [S.U(s * 20, -5, 50), S.U(s * 16, -4, 42), S.U(s * 19, -2, 34), S.U(s * 11, 0, 28)]);
    for (const p of paths) S.chain(p, 2.7, 2.7, pale);
    S.chain([[0, 0, cz - rz + 3], [0, 0, 8], [0.5, 0.5, 1]], 4, 2.8, pale);
    const V = [0.577, 0.577, 0.577];
    S.ell(0, 0, cz, r, r, rz, skin, (x, y, z, nx, ny, nz) => {
      const dv = nx * V[0] + ny * V[1] + nz * V[2];
      if (dv > 0.83) {
        const lv = cz - rz * 0.45 + b * rz * 0.75 + Math.sin((x - y) * 0.45 + t * TAU * 3);
        if (z < lv) return z > lv - 1.6 ? wave : urine;
        return pale;
      }
      if (dv > 0.76) return rimc;
      return skin;
    });
    S.px([-r * 0.45, r * 0.35, cz + rz * 0.72], c1("#ffffff"));
    S.px([-r * 0.45, r * 0.35, cz + rz * 0.72], c1("#fff0cc"), 1, 0);
    paths.forEach((p, s) => {
      for (let k = 0; k < 2; k++) {
        const q = ((t * 3 + k / 2 + s * 0.25) % 1) * 3, i = Math.min(2, Math.floor(q)), v = q - i;
        if (i === 2 && v > 0.5) continue;
        const at = [0, 1, 2].map(j => lerp(p[i][j], p[i + 1][j], v));
        S.puff([at[0] + 2.5, at[1] + 2.5, at[2] + 2.5], 1, c1("#fff09a"), c1("#ffcb3d"), c1("#cf8d1e"));
      }
    });
    const d = (t * 4) % 1;
    if (d > 0.3) S.puff([3, 3, 2 - d * 6], 1, c1("#fff09a"), c1("#ffcb3d"), c1("#cf8d1e"));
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
return urinary_bladder_iso;
},
function(){
const shoulder_joint_iso = (() => {
  // 肩の球関節　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を通し、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 37, OY = 59, K = 0.825;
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

  const bone = m("#f2dfb4", 0.42), bone2 = m("#c59a6a", 0.45), cart = m("#5cb8ee", 0.45), glow = c1("#ffcb3d"), glow2 = c1("#fff09a");
  function build(f, t, S) {
    const th = lerp(0.12, 1.5, 0.5 - 0.5 * Math.cos(t * TAU));
    const H = [0, 0, 30];
    S.rot(Rz(-0.5), H);
    // 肩甲骨（左の厚い板）と浅い受け皿、鎖骨
    S.yp(-4, 3, [[-25, 41], [-15, 40], [-11, 36], [-11, 24], [-17, 17], [-21, 6], [-26, 18]], bone2);
    S.yp(-6, -3, [[-25, 26], [-13, 26], [-13, 30], [-25, 33]], bone);
    S.chain([[-22, 2, 39], [-14, 4, 47], [-3, 2, 47], [4, 0, 43]], 3, 2.6, bone);
    for (let a = 128; a <= 238; a += 10) {
      const r = a * Math.PI / 180;
      for (const y of [-4, 0, 4]) S.ball(H[0] + Math.cos(r) * 14.5, y, H[2] + Math.sin(r) * 14, 2.6, a > 140 && a < 225 ? cart : bone2);
    }
    // 上腕骨
    const d = [Math.sin(th), 0, -Math.cos(th)];
    const at = k => [H[0] + d[0] * k, H[1], H[2] + d[2] * k];
    S.rod(at(5), at(27), 5.5, 3.8, bone);
    S.ball(at(27)[0], 0, at(27)[2], 4.8, bone);
    S.ball(at(28)[0], 3.5, at(28)[2], 3.6, bone);
    S.ball(at(28)[0], -3.5, at(28)[2], 3.6, bone);
    S.ball(H[0], 0, H[2], 10, bone);
    S.px([-2, 5, 38], c1("#ffffff")); S.px([-2, 5, 38], c1("#ffffff"), 1, -1);
    const g = f % 12;
    S.spark([-9, 9, 30], g < 4 ? 2 : g < 8 ? 4 : 3, glow, glow2);
    for (let k = 1; k <= 5; k++) {
      const a = th - 0.12 - k * 0.14;
      if (a > 0.1) S.px([Math.sin(a) * 34, 0, 30 - Math.cos(a) * 34], c1(k < 3 ? "#3d8be0" : "#74c4f5"));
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
return shoulder_joint_iso;
},
function(){
const bob_haircut_iso = (() => {
  // 内巻きボブの髪　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を通し、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 63, K = 1.1;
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

  const hair = m("#8a4a26"), hairD = m("#6b3720"), shine = m("#c5833f", 0.35), skin = m("#ffd9b8", 0.34), neck = m("#efb48e", 0.4);
  const eye = fl("#251728"), white = fl("#ffffff"), cheek = fl("#ff9fb0"), mouth = fl("#c02c3a"), red = m("#e0303a");
  function build(f, t, S) {
    const sw = Math.sin(t * TAU * 2);
    const YAW = Rz(-0.42);
    S.rot(YAW, [0, 0, 0]);
    S.cyl(0, -2, 0, 12, 6, 5.5, neck);
    S.ell(0, -2, 1, 13, 9, 3.5, m("#4cac44"));
    S.rot(mm(YAW, Ry(sw * 0.07)), [0, 0, 12]);
    const ring = (x, y, z) => {
      const k = z - 34 - (((x + y + 60) % 7) < 3.5 ? 1 : 0);
      return k > 0 && k < 2.6 ? shine : hair;
    };
    const sway = sw * 3;
    S.ell(sway * 0.5, -5, 24, 17.5, 13, 17, hair);
    S.ell(0, 0, 25, 13, 13, 14.5, skin, (x, y, z) => {
      if (y < 4) return skin;
      const blink = f % 48 > 20 && f % 48 < 23;
      for (const s of [-1, 1]) {
        const ex = x - s * 5.4, ez = z - 23;
        if (blink) { if (Math.abs(ex) < 2.6 && Math.abs(ez) < 0.7) return eye; }
        else if (ex * ex / 5 + ez * ez / 10 < 1) return ex < 0 && ez > 0.6 ? white : eye;
        if (((x - s * 8.2) / 2.6) ** 2 + ((z - 18.6) / 1.4) ** 2 < 1) return cheek;
      }
      if (Math.abs(x) < 2.6 && Math.abs(z - 16.6 - x * x * 0.16) < 0.8) return mouth;
      return skin;
    });
    // 頭頂と切りそろえた前髪
    S.ell(0, 0, 28, 16, 16, 15, hair, (x, y, z) => {
      if (z < 29 + (Math.abs(x) > 10 ? -3 : 0) && y > -2) return null;
      if (z < 27) return null;
      if (z < 31 && y > 8 && Math.floor(x / 2.6) % 2 === 0) return hairD;
      return ring(x, y, z);
    });
    // 内巻きの横髪
    for (const s of [-1, 1]) {
      S.ell(s * 13 + sway * 0.3, 0, 26, 4.6, 8.5, 12, hair, ring);
      S.ell(s * 13.5 + sway * 0.75, 0.5, 18.5, 5.2, 8, 7, hair);
      S.ell(s * 11 + sway, 3, 13.6, 4.6, 6, 4, s > 0 ? hairD : hair);
    }
    S.rod([5, 13.5, 37], [13, 9, 33], 1.6, 1.6, red, null, true);
    S.ball(5, 14, 37, 2.3, red);
    if (f % 16 < 8) S.spark([-7, 12, 42], f % 16 < 4 ? 2 : 1, c1("#fff09a"));
    if (f % 24 >= 12 && f % 24 < 18) S.spark([14, -2, 42], 1, c1("#fff09a"));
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
return bob_haircut_iso;
},
function(){
const six_pack_iso = (() => {
  // 割れた腹筋　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を通し、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 67, K = 0.917;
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

  const skin = m("#e8a87c", 0.44), hi = m("#ffcfa6", 0.34), groove = m("#b46e58", 0.45), short_ = m("#3d8be0"), band = m("#57586e"), white = fl("#ffffff");
  function build(f, t, S) {
    const act = Math.floor(f / 6) % 8;
    for (const s of [-1, 1]) {
      S.chain([[s * 17, -1, 44], [s * 23, -1, 30], [s * 22, 2, 16]], 5.2, 3, skin);
      S.ball(s * 22, 2.5, 13, 3.8, skin);
    }
    S.cyl(0, -1, 44, 53, 5, 5, skin);
    S.ell(0, -2, 39, 17, 8.5, 10, skin);
    S.ell(0, -2, 24, 11.5, 8, 17, skin);
    const flex = act >= 6 ? 0.8 : 0;
    for (const s of [-1, 1]) {
      S.ell(s * 7.3, 3.6, 39, 7.8 + flex * 0.4, 5 + flex, 5.6, skin, (x, y, z) => (z < 35 || Math.abs(x) < 1 ? groove : act >= 6 ? hi : skin));
      S.px([s * 9, 8.5 + flex, 39], c1("#8a4a3c"));
    }
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
      const on = act === r * 2 + c || act === 7;
      const x = c ? 4.4 : -4.4, z = 30.5 - r * 6.4, g = on ? 1 : 0;
      S.box(x - 3.5 - g * 0.3, x + 3.5 + g * 0.3, 3, 8 + g * 1.6, z - 2.4, z + 2.4 + g * 0.3, on ? hi : skin, (lx, ly, lz, nx, ny, nz) => (ny < 0.5 && nz < 0.5 ? groove : on ? hi : skin));
      if (on && act !== 7) {
        S.px([x - 1.5, 10, z + 1], c1("#ffffff"));
        S.spark([c ? 15 : -15, 10, z], f % 6 < 3 ? 2 : 1, c1("#ffcb3d"), c1("#fff09a"));
      }
    }
    S.zp(3, 13, [[-12, -8], [12, -8], [13, 4], [8, 8.5], [-8, 8.5], [-13, 4]], short_);
    S.zp(12, 15.5, [[-12.4, -8.4], [12.4, -8.4], [13.4, 4.2], [8.3, 9], [-8.3, 9], [-13.4, 4.2]], band, (x, y, z) => (z > 13 && z < 14.6 && Math.floor((x + 20) / 3) % 2 === 0 && y > 7 ? white : band));
    for (const s of [-1, 1]) S.cyl(s * 6.5, 0, 0, 4, 5.6, 6, short_);
    S.line([0, 9.5, 2], [0, 9.5, 11], c1("#1b2f6e"), 3);
    if (act === 7) {
      S.spark([-22, 0, 52], 3, c1("#ffcb3d"), c1("#fff09a")); S.spark([22, 0, 52], 3, c1("#ffcb3d"), c1("#fff09a"));
      S.spark([0, 16, 22], 2, c1("#fff09a"));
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
return six_pack_iso;
},
function(){
const tornado_bottle_iso = (() => {
  // 瓶の中の渦巻き実験　12fps・60コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を通し、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 60, OX = 40, OY = 63, K = 0.688;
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

  const glass = m("#c8efff", 0.34), water = m("#3d8be0", 0.45), water2 = m("#74c4f5", 0.4), surf = fl("#c8efff"), cap2 = m("#a3162a"), cap = m("#d8262f"), white = fl("#ffffff");
  function build(f, t, S) {
    const turn = f < 46 ? 0 : ease((f - 46) / 14) * Math.PI;
    const q = f < 46 ? ease(f / 46) : 1;
    const C = 33, co = Math.cos(turn), si = Math.sin(turn);
    const M = Ra(1, 1, 0, turn);
    S.rot(M, [0, 0, C]);
    const topHigh = co >= 0;
    const bottle = (upper) => {
      const z0 = upper ? C + 9 : C - 30, z1 = upper ? C + 30 : C - 9;
      const mid = (z0 + z1) / 2, wmid = C + (mid - C) * co;
      const isTop = upper === topHigh;
      const level = wmid + (isTop ? lerp(9, -6, q) : lerp(-12, 4, q));
      const pat = (x, y, z, nx, ny, nz) => {
        const rz = z, wz = C + (rz - C) * co + (y - x) * 0.7071 * si;
        const w = level + Math.sin((x - y) * 0.45 + t * TAU * 6) * 0.8;
        if (wz < w) {
          if (wz > w - 1.6) return surf;
          const sw = Math.sin(Math.atan2(y, x) * 2 + z * 0.55 - t * TAU * 8);
          return sw > 0.55 ? water2 : water;
        }
        const a = Math.atan2(y, x);
        if (a > 1.65 && a < 1.95 && Math.abs(nz) < 0.5) return white;
        return glass;
      };
      S.cyl(0, 0, z0, z1, 12.5, 12.5, glass, pat);
      if (upper) {
        S.cyl(0, 0, z1, z1 + 3, 12.5, 9, glass, pat);
        S.cyl(0, 0, C + 3, z0, 5, 12.5, glass, pat);
      } else {
        S.cyl(0, 0, z0 - 3, z0, 9, 12.5, glass, pat);
        S.cyl(0, 0, z1, C - 3, 12.5, 5, glass, pat);
      }
      return level;
    };
    const up = bottle(true);
    bottle(false);
    S.cyl(0, 0, C - 4.5, C + 4.5, 7, 7, cap, (x, y, z, nx, ny, nz) => (Math.floor(Math.atan2(y, x) * 6) % 2 ? cap : cap2));
    S.rot();
    if (f < 46 && q < 0.96) {
      const top = up, neck = C + 7;
      for (let z = top; z > neck; z -= 0.8) {
        const k = (top - z) / Math.max(1, top - neck);
        const r = lerp(7, 1, Math.sqrt(k)) * Math.min(1, (1 - q) * 4);
        const wob = Math.sin(z * 0.6 + t * TAU * 8) * 1.6 * (1 - k * 0.3);
        const a = S.P([9, 9, z]);
        const n = Math.round(r);
        for (let x = -n; x <= n; x++) S.px([9, 9, z], c1(x === -n ? "#2a56b0" : x === n ? "#ffffff" : (x + a[1] + f) % 4 === 0 ? "#74c4f5" : "#c8efff"), Math.round(wob) + x, 0);
      }
      const bot = C - 30 + lerp(1, 17, q);
      for (let z = C - 7; z > bot; z -= 0.9) {
        const wob = Math.round(Math.sin(z * 0.8 + t * TAU * 10) * 0.8);
        S.px([9, 9, z], c1("#74c4f5"), wob, 0); S.px([9, 9, z], c1("#3d8be0"), wob + 1, 0);
      }
      for (let k = 0; k < 7; k++) {
        const v = (t * 8 + k / 7) % 1;
        S.px([9, 9, C - 29 + v * Math.max(0, bot - (C - 29))], c1(k % 2 ? "#c8efff" : "#ffffff"), Math.round(Math.sin(k * 2.3 + v * 7) * (2 + k % 3)), 0);
      }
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
return tornado_bottle_iso;
},
function(){
const red_cabbage_dye_iso = (() => {
  // 紫キャベツの指示薬　12fps・72コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を通し、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 72, OX = 40, OY = 58, K = 0.759;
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

  const tray = m("#8b8ea8"), glass = m("#dff3ff", 0.3), bulb = m("#d8262f"), collar = m("#57586e"), tip = m("#c8efff", 0.3), white = fl("#ffffff");
  const base = [m("#9254d0", 0.45), m("#a368e0", 0.4), m("#c8a0f0", 0.4)];
  const tone = [[m("#e0383c"), m("#ff6a5c", 0.4), m("#ffa08a", 0.4)], [m("#2a66c8"), m("#3d8be0", 0.4), m("#86c8f8", 0.4)], [m("#24904a"), m("#46b24c", 0.4), m("#9ae07a", 0.4)]];
  function build(f, t, S) {
    const T = (f + 46) % 72;
    const xs = [-20, 0, 20], hit = [10, 26, 42];
    S.box(-30, 30, -10, 10, 0, 2.5, tray);
    xs.forEach((x, i) => {
      let col = base, mix = -1;
      const d = T - hit[i];
      if (d >= 0 && T < 60) { if (d < 6) mix = d / 6; else col = tone[i]; }
      else if (T >= 60 && T < 66) { mix = 1 - (T - 60) / 6; col = base; }
      const colorAt = z => (mix >= 0 && 18 - z < mix * 17 ? tone[i] : col);
      S.cyl(x, 0, 2.5, 23, 7.6, 8.6, glass, (lx, ly, lz, nx, ny, nz) => {
        const dx = lx - x, a = Math.atan2(ly, dx), r = Math.hypot(dx, ly);
        if (nz > 0.9) return r > 6.9 ? white : r > 5.6 ? tray : colorAt(17)[2];
        if (lz < 18) {
          if (a > 1.7 && a < 1.98 && lz > 5 && lz < 16) return white;
          if (lz > 16.4) return colorAt(lz)[2];
          if (a < 1.2 && a > 0.3 && (Math.abs(lz - 7) < 0.6 || Math.abs(lz - 11) < 0.6)) return white;
          return colorAt(lz)[1];
        }
        return lz > 22 ? white : glass;
      });
      if (d >= 0 && d < 10 && T < 60) {
        const c = c1(["#ff7a64", "#74c4f5", "#9ae07a"][i]);
        S.spark([x - 8, 3, 26 + d * 0.4], 1, c); S.spark([x + 8, -3, 26 + d * 0.4], 1, c);
      }
    });
    const keys = [[0, -20], [12, -20], [18, 0], [28, 0], [34, 20], [44, 20], [56, 0], [68, -20], [72, -20]];
    let px = -20;
    for (let k = 0; k < keys.length - 1; k++) {
      const a = keys[k], b = keys[k + 1];
      if (T >= a[0] && T <= b[0]) px = lerp(a[1], b[1], ease((T - a[0]) / (b[0] - a[0])));
    }
    const sq = hit.some(h => T >= h - 7 && T < h);
    S.cyl(px, 0, 31, 34, 1, 2.4, tip);
    S.cyl(px, 0, 34, 42, 2.6, 2.6, tip, (x, y, z) => (z < 39 ? base[1] : tip));
    S.cyl(px, 0, 42, 45, 4, 4, collar);
    S.ell(px, 0, 50, sq ? 6 : 5, sq ? 6 : 5, sq ? 5.4 : 6.4, bulb);
    hit.forEach(h => {
      const d = T - (h - 5);
      if (d >= 0 && d < 5) S.puff([px, 0, 29 - d * 2.2], 1, c1("#c08bf0"), c1("#9254d0"), c1("#6334a0"));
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
return red_cabbage_dye_iso;
}
]);
