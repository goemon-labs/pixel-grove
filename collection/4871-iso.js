window.pixelBatch("4871-iso",[
function(){
const type_triangle_iso = (() => {
  // 三すくみ相性図　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 47, K = 0.611, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), gap = new Float32Array(len), oid = new Int16Array(len);

  const cache = {};
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階（暗→明）の色の階段。上面は明、左面は中、右面は暗になる
  function ramp(h, d = 0.5) {
    const b = rgb(h), k = [36, 20, 52], w = [255, 248, 226];
    return [mix(b, k, d), mix(b, k, d * 0.55), b, mix(b, w, 0.26), mix(b, w, 0.6)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], over = [], late = [], curM = null, curT = null, curGap = 7;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function proj(p) { // [画面x, 画面y, 奥行き]
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.gap = curGap; o.bc = world(o.c);
    prims.push(o);
  }
  // 2D凸多角形を axis 方向に a0〜a1 まで押し出した立体
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (!l) continue;
      const n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n);
      lo[u] = Math.min(lo[u], p[0]); hi[u] = Math.max(hi[u], p[0]); lo[v] = Math.min(lo[v], p[1]); hi[v] = Math.max(hi[v], p[1]);
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1; pl.push(...top, ...bot);
    lo[axis] = a0; hi[axis] = a1;
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // pivot を中心に m で回し、pivot を to の位置へ置く
    xf(m, pivot, to) {
      if (!m) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = to || p;
      curM = m;
      curT = [v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    sharp(v) { curGap = v === undefined ? 7 : v; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    disc(axis, a0, a1, c1, c2, r, mat, pat) {
      const pts = [];
      for (let i = 0; i < 16; i++) pts.push([c1 + Math.cos(i * TAU / 16) * r, c2 + Math.sin(i * TAU / 16) * r]);
      prism(axis, a0, a1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径 r0・上半径 r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 前後関係を見ながら描く細い線と点（輪郭処理の前）
    line(a, b, c, bias = 1.5) {
      const p = proj(a), q = proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) over.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), p[2] + (q[2] - p[2]) * i / n + bias, C(c)]);
    },
    dot(a, c, dx = 0, dy = 0, bias = 2) { const p = proj(a); over.push([p[0] + dx, p[1] + dy, p[2] + bias, C(c)]); },
    stamp(a, rows, pal, bias = 0) { // 小さなドット絵を立体の位置に置く
      const p = proj(a), ox = p[0] - (rows[0].length >> 1), oy = p[1] - (rows.length >> 1);
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") over.push([ox + i, oy + j, p[2] + bias, C(pal[row[i]])]); });
    },
    // 輪郭処理の後に重ねる光・湯気・しぶき
    fx(a, c, dx = 0, dy = 0) { const p = proj(a); late.push([p[0] + dx, p[1] + dy, C(c)]); },
    fline(a, b, c, dx = 0, dy = 0) {
      const p = proj(a), q = proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) late.push([Math.round(p[0] + (q[0] - p[0]) * i / n) + dx, Math.round(p[1] + (q[1] - p[1]) * i / n) + dy, C(c)]);
    },
    spark(a, r, c1, c2 = "#ffffff", dx = 0, dy = 0) {
      const p = proj(a), x = p[0] + dx, y = p[1] + dy;
      late.push([x, y, C(c2)]);
      for (let k = 1; k <= r; k++) late.push([x - k, y, C(c1)], [x + k, y, C(c1)], [x, y - k, C(c1)], [x, y + k, C(c1)]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  function render(f) {
    prims = []; over = []; late = []; curM = null; curT = null; curGap = 7;
    build(f, f / N, S);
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; gap[i] = p.gap;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const o of over) {
      if (o[0] < 1 || o[1] < 1 || o[0] > size - 2 || o[1] > size - 2) continue;
      const i = o[1] * size + o[0];
      if (col[i] && o[2] < dep[i]) continue;
      col[i] = o[3]; lin[i] = o[3]; dep[i] = o[2]; oid[i] = -1; gap[i] = 1e9;
    }
    // 立体どうしの境目に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i], id = oid[i];
        const edge = (col[l] && oid[l] !== id && dep[l] > z + gap[l]) || (col[r] && oid[r] !== id && dep[r] > z + gap[r]) ||
          (col[u] && oid[u] !== id && dep[u] > z + gap[u]) || (col[d] && oid[d] !== id && dep[d] > z + gap[d]);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const q of late) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const slab = ramp("#c4cce4", 0.45), off = ramp("#8c94b4"), on = ramp("#ffd820", 0.4), ringOff = ramp("#e4e8f8", 0.4), ringOn = ramp("#fff8b0", 0.3);
  const bases = [ramp("#e83830"), ramp("#28a850"), ramp("#2c7ce4")];
  const flame = ramp("#ffb020", 0.35), flameIn = ramp("#ffe848", 0.25), leafC = ramp("#88e048", 0.45), leafHi = flat("#d8ff80"), vein = flat("#2c8c34"), water = ramp("#80d0ff", 0.4);
  function build(f, t, S) {
    const act = Math.floor(f / 16), age = f % 16, R = 24;
    const at = (q, r = R) => { const a = Math.cos(q) * r, b = Math.sin(q) * r; return [(a + b) * 0.707, (b - a) * 0.707]; };
    const Q = [-Math.PI / 2, Math.PI / 6, Math.PI * 5 / 6];
    S.disc(2, 0, 4, 0, 0, 38, slab);
    for (let k = 0; k < 3; k++) {
      const lit = act === k, m = lit ? on : off;
      const q0 = Q[k] + 0.62, q1 = Q[k] + TAU / 3 - 0.74;
      for (let i = 0; i < 6; i++) {
        const a = q0 + (q1 - q0) * i / 6, b = q0 + (q1 - q0) * (i + 1) / 6;
        S.vpr(4, 7, [at(a, R + 2.6), at(b, R + 2.6), at(b, R - 2.6), at(a, R - 2.6)], m);
      }
      S.vpr(4, 7.4, [at(q1 - 0.02, R + 7.5), at(q1 + 0.3, R), at(q1 - 0.02, R - 7.5)], m);
      if (lit) { const p = at(q0 + (q1 - q0) * age / 15, R); S.spark([p[0], p[1], 9], 2, "#fff8a0"); }
    }
    for (let k = 0; k < 3; k++) {
      const hitK = (act + 1) % 3 === k && age < 6, win = act === k;
      const c = at(Q[k]), shake = hitK ? [1, -1, 1, -1, 0, 0][age] : 0;
      const x = c[0] + shake, y = c[1] - shake, h = win ? 11 : 8;
      S.disc(2, 4, h, x, y, 12.5, win ? ringOn : ringOff);
      S.disc(2, h, h + 1.5, x, y, 10, bases[k]);
      const z = h + 1.5, fl = f % 8 < 4 ? 1.2 : 0;
      if (k === 0) {
        S.ell(x, y, z + 6, 6.4, 6.4, 6, flame);
        S.cyl(x, y, z + 7, z + 17 + fl, 5.6, 0.4, flame);
        S.cyl(x - 3.5, y + 3.5, z + 6, z + 12 - fl, 2.8, 0.3, flame);
        S.ell(x + 3, y + 3, z + 4.6, 3.6, 3.6, 4.4, flameIn);
      } else if (k === 1) {
        S.chain([[x, y, z], [x, y, z + 3]], 1.2, 1.2, vein);
        S.xf(mul(Rz(-Math.PI / 4), Ry(-0.7)), [x, y, z + 10]);
        S.ell(x, y, z + 10, 10, 6.4, 2.6, leafC, (lx, ly) => (Math.abs(ly - y) < 0.8 ? vein : Math.abs(Math.abs(ly - y) - (lx - x) * 0.6 + 2) < 0.6 ? vein : ly - y < -2 ? leafHi : leafC));
        S.xf(null);
      } else {
        S.ell(x, y, z + 6, 6.8, 6.8, 6.4, water);
        S.cyl(x, y, z + 8.4, z + 18, 5.9, 0.3, water);
        for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [0, 2]]) S.dot([x - 1, y + 4, z + 9], "#ffffff", dx - 2, dy - 1, 9);
      }
      if (win && age < 10) { S.spark([x - 8, y + 8, z + 14], 1, "#fff060"); S.spark([x + 8, y - 8, z + 12], age < 5 ? 2 : 1, "#fff060"); }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return type_triangle_iso;
},
function(){
const dikdik_iso = (() => {
  // ディクディク　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 59, K = 0.695, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), gap = new Float32Array(len), oid = new Int16Array(len);

  const cache = {};
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階（暗→明）の色の階段。上面は明、左面は中、右面は暗になる
  function ramp(h, d = 0.5) {
    const b = rgb(h), k = [36, 20, 52], w = [255, 248, 226];
    return [mix(b, k, d), mix(b, k, d * 0.55), b, mix(b, w, 0.26), mix(b, w, 0.6)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], over = [], late = [], curM = null, curT = null, curGap = 7;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function proj(p) { // [画面x, 画面y, 奥行き]
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.gap = curGap; o.bc = world(o.c);
    prims.push(o);
  }
  // 2D凸多角形を axis 方向に a0〜a1 まで押し出した立体
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (!l) continue;
      const n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n);
      lo[u] = Math.min(lo[u], p[0]); hi[u] = Math.max(hi[u], p[0]); lo[v] = Math.min(lo[v], p[1]); hi[v] = Math.max(hi[v], p[1]);
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1; pl.push(...top, ...bot);
    lo[axis] = a0; hi[axis] = a1;
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // pivot を中心に m で回し、pivot を to の位置へ置く
    xf(m, pivot, to) {
      if (!m) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = to || p;
      curM = m;
      curT = [v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    sharp(v) { curGap = v === undefined ? 7 : v; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    disc(axis, a0, a1, c1, c2, r, mat, pat) {
      const pts = [];
      for (let i = 0; i < 16; i++) pts.push([c1 + Math.cos(i * TAU / 16) * r, c2 + Math.sin(i * TAU / 16) * r]);
      prism(axis, a0, a1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径 r0・上半径 r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 前後関係を見ながら描く細い線と点（輪郭処理の前）
    line(a, b, c, bias = 1.5) {
      const p = proj(a), q = proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) over.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), p[2] + (q[2] - p[2]) * i / n + bias, C(c)]);
    },
    dot(a, c, dx = 0, dy = 0, bias = 2) { const p = proj(a); over.push([p[0] + dx, p[1] + dy, p[2] + bias, C(c)]); },
    stamp(a, rows, pal, bias = 0) { // 小さなドット絵を立体の位置に置く
      const p = proj(a), ox = p[0] - (rows[0].length >> 1), oy = p[1] - (rows.length >> 1);
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") over.push([ox + i, oy + j, p[2] + bias, C(pal[row[i]])]); });
    },
    // 輪郭処理の後に重ねる光・湯気・しぶき
    fx(a, c, dx = 0, dy = 0) { const p = proj(a); late.push([p[0] + dx, p[1] + dy, C(c)]); },
    fline(a, b, c, dx = 0, dy = 0) {
      const p = proj(a), q = proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) late.push([Math.round(p[0] + (q[0] - p[0]) * i / n) + dx, Math.round(p[1] + (q[1] - p[1]) * i / n) + dy, C(c)]);
    },
    spark(a, r, c1, c2 = "#ffffff", dx = 0, dy = 0) {
      const p = proj(a), x = p[0] + dx, y = p[1] + dy;
      late.push([x, y, C(c2)]);
      for (let k = 1; k <= r; k++) late.push([x - k, y, C(c1)], [x + k, y, C(c1)], [x, y - k, C(c1)], [x, y + k, C(c1)]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  function render(f) {
    prims = []; over = []; late = []; curM = null; curT = null; curGap = 7;
    build(f, f / N, S);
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; gap[i] = p.gap;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const o of over) {
      if (o[0] < 1 || o[1] < 1 || o[0] > size - 2 || o[1] > size - 2) continue;
      const i = o[1] * size + o[0];
      if (col[i] && o[2] < dep[i]) continue;
      col[i] = o[3]; lin[i] = o[3]; dep[i] = o[2]; oid[i] = -1; gap[i] = 1e9;
    }
    // 立体どうしの境目に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i], id = oid[i];
        const edge = (col[l] && oid[l] !== id && dep[l] > z + gap[l]) || (col[r] && oid[r] !== id && dep[r] > z + gap[r]) ||
          (col[u] && oid[u] !== id && dep[u] > z + gap[u]) || (col[d] && oid[d] !== id && dep[d] > z + gap[d]);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const q of late) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const fur = ramp("#cc9058", 0.45), furD = ramp("#a86c40"), furHi = ramp("#e4b074", 0.4), cream = ramp("#f4dcbc", 0.3), hoof = ramp("#3c2830"), horn = ramp("#5c4044"), inner = flat("#f0a898");
  const grass = ramp("#5cb058", 0.45), blade = ramp("#84d070"), eyeRing = ramp("#fff4e0", 0.2), eyeC = ramp("#1c0c18", 0.2), nose = ramp("#4c2c3c"), tuft = ramp("#e87c2c"), blush = flat("#ff9484");
  function build(f, t, S) {
    const h = f % 24;
    const hop = h < 12 ? Math.sin(h / 12 * Math.PI) * 7 : 0;
    const crouch = h === 12 || h === 13 || h === 23 ? -1.5 : 0;
    const tuck = hop > 3 ? 3 : 0;
    const wig = [0, 1, 1, 0, -1, -1][Math.floor(f / 2) % 6];
    const z = hop + crouch;
    S.cyl(0, 0, 0, 3, 27 - hop * 0.6, 27 - hop * 0.6, grass);
    for (const [x, y] of [[-20, 10], [18, 16], [12, -20]]) { S.chain([[x, y, 3], [x - 2, y + 1, 9]], 1.3, 0.6, blade); S.chain([[x + 1, y, 3], [x + 4, y - 2, 8]], 1.2, 0.6, blade); }
    S.xf(Rz(-0.12));
    const leg = (x, y, fx, m) => {
      const lz = 4 + hop + tuck;
      S.chain([[x, y, 22 + z], [x + (fx - x) * 0.3 - tuck * 0.4, y, 13 + z + tuck]], 3, 1.7, m);
      S.chain([[x + (fx - x) * 0.3 - tuck * 0.4, y, 13 + z + tuck], [fx, y, lz + 1]], 1.6, 1.4, m);
      S.ell(fx + 0.8, y, lz, 2.1, 1.8, 1.7, hoof);
    };
    leg(-11, -5.5, -13 - tuck, furD); leg(7, -5.5, 8 + tuck, furD);
    S.ell(-18, 0, 27 + z, 3.4, 3, 4.4, cream);
    S.ell(-3, 0, 24 + z, 16, 9.5, 10, fur, (x, y, lz) => (lz < 19.5 + z || x < -15.5 ? cream : fur));
    leg(-12, 6, -15 - tuck, fur); leg(6, 6, 9 + tuck, fur);
    S.chain([[7, 0, 27 + z], [13, 0, 37 + z]], 6, 4.8, fur);
    const hz = 43 + z;
    S.sharp(3);
    for (const s of [-1, 1]) {
      S.chain([[11, s * 7, hz + 6], [8, s * 13, hz + 12], [6, s * 16, hz + 16]], 3.4, 1, furD);
      S.dot([10, s * 11, hz + 10], "#f0a898", 0, 0, 6); S.dot([10, s * 11, hz + 10], "#f0a898", 0, 1, 6); S.dot([9, s * 12, hz + 11], "#f0a898", 0, 0, 6);
      S.chain([[13, s * 3.4, hz + 8], [11.5, s * 4, hz + 17]], 1.7, 0.7, horn);
    }
    S.ell(15, 0, hz, 10.5, 10, 9.6, fur);
    S.chain([[20, 0, hz - 2.5], [33, 0, hz - 5 + wig]], 5, 2.6, furHi);
    S.chain([[19, 0, hz - 6], [31, 0, hz - 7 + wig]], 2.6, 1.7, cream);
    S.ell(35, 0, hz - 4.4 + wig, 2.6, 2.6, 2.4, nose);
    const tw = Math.sin(t * TAU * 2) * 1.6;
    S.chain([[14, 0, hz + 8], [12, tw, hz + 16]], 2.4, 0.7, tuft);
    S.chain([[15, 1, hz + 8], [16, 1 + tw, hz + 14]], 2, 0.6, tuft);
    const blink = f >= 30 && f < 33;
    for (const s of [-1, 1]) {
      const e = [20.5, s * 7.6, hz + 1];
      S.ell(e[0], e[1], e[2], 4.6, 3.4, 5, eyeRing);
      if (blink) { S.line([18, s * 11, hz + 1], [24, s * 9, hz + 1], "#2a1420", 5); continue; }
      S.ell(e[0] + 0.8, e[1] + s * 1.2, e[2], 3.4, 2.8, 3.9, eyeC);
      S.dot([e[0] + 1.6, e[1] + s * 4, e[2] + 2], "#ffffff", 0, 0, 7); S.dot([e[0] + 1.6, e[1] + s * 4, e[2] + 2], "#ffffff", -1, 0, 7);
    }
    S.ell(22, 8.4, hz - 5, 2.6, 1.4, 1.2, blush);
    S.xf(null);
    if (h >= 12 && h < 16) for (const s of [-1, 1]) { const d = h - 12; S.fx([s * (16 + d * 2), -s * (16 + d * 2), 5], "#f4e8cc"); S.fx([s * (18 + d * 2), -s * (18 + d * 2), 8], "#f4e8cc"); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return dikdik_iso;
},
function(){
const hippocampus_iso = (() => {
  // 海馬獣ヒッポカンポス　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 44, OY = 62, K = 0.617, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), gap = new Float32Array(len), oid = new Int16Array(len);

  const cache = {};
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階（暗→明）の色の階段。上面は明、左面は中、右面は暗になる
  function ramp(h, d = 0.5) {
    const b = rgb(h), k = [36, 20, 52], w = [255, 248, 226];
    return [mix(b, k, d), mix(b, k, d * 0.55), b, mix(b, w, 0.26), mix(b, w, 0.6)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], over = [], late = [], curM = null, curT = null, curGap = 7;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function proj(p) { // [画面x, 画面y, 奥行き]
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.gap = curGap; o.bc = world(o.c);
    prims.push(o);
  }
  // 2D凸多角形を axis 方向に a0〜a1 まで押し出した立体
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (!l) continue;
      const n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n);
      lo[u] = Math.min(lo[u], p[0]); hi[u] = Math.max(hi[u], p[0]); lo[v] = Math.min(lo[v], p[1]); hi[v] = Math.max(hi[v], p[1]);
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1; pl.push(...top, ...bot);
    lo[axis] = a0; hi[axis] = a1;
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // pivot を中心に m で回し、pivot を to の位置へ置く
    xf(m, pivot, to) {
      if (!m) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = to || p;
      curM = m;
      curT = [v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    sharp(v) { curGap = v === undefined ? 7 : v; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    disc(axis, a0, a1, c1, c2, r, mat, pat) {
      const pts = [];
      for (let i = 0; i < 16; i++) pts.push([c1 + Math.cos(i * TAU / 16) * r, c2 + Math.sin(i * TAU / 16) * r]);
      prism(axis, a0, a1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径 r0・上半径 r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 前後関係を見ながら描く細い線と点（輪郭処理の前）
    line(a, b, c, bias = 1.5) {
      const p = proj(a), q = proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) over.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), p[2] + (q[2] - p[2]) * i / n + bias, C(c)]);
    },
    dot(a, c, dx = 0, dy = 0, bias = 2) { const p = proj(a); over.push([p[0] + dx, p[1] + dy, p[2] + bias, C(c)]); },
    stamp(a, rows, pal, bias = 0) { // 小さなドット絵を立体の位置に置く
      const p = proj(a), ox = p[0] - (rows[0].length >> 1), oy = p[1] - (rows.length >> 1);
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") over.push([ox + i, oy + j, p[2] + bias, C(pal[row[i]])]); });
    },
    // 輪郭処理の後に重ねる光・湯気・しぶき
    fx(a, c, dx = 0, dy = 0) { const p = proj(a); late.push([p[0] + dx, p[1] + dy, C(c)]); },
    fline(a, b, c, dx = 0, dy = 0) {
      const p = proj(a), q = proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) late.push([Math.round(p[0] + (q[0] - p[0]) * i / n) + dx, Math.round(p[1] + (q[1] - p[1]) * i / n) + dy, C(c)]);
    },
    spark(a, r, c1, c2 = "#ffffff", dx = 0, dy = 0) {
      const p = proj(a), x = p[0] + dx, y = p[1] + dy;
      late.push([x, y, C(c2)]);
      for (let k = 1; k <= r; k++) late.push([x - k, y, C(c1)], [x + k, y, C(c1)], [x, y - k, C(c1)], [x, y + k, C(c1)]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  function render(f) {
    prims = []; over = []; late = []; curM = null; curT = null; curGap = 7;
    build(f, f / N, S);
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; gap[i] = p.gap;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const o of over) {
      if (o[0] < 1 || o[1] < 1 || o[0] > size - 2 || o[1] > size - 2) continue;
      const i = o[1] * size + o[0];
      if (col[i] && o[2] < dep[i]) continue;
      col[i] = o[3]; lin[i] = o[3]; dep[i] = o[2]; oid[i] = -1; gap[i] = 1e9;
    }
    // 立体どうしの境目に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i], id = oid[i];
        const edge = (col[l] && oid[l] !== id && dep[l] > z + gap[l]) || (col[r] && oid[r] !== id && dep[r] > z + gap[r]) ||
          (col[u] && oid[u] !== id && dep[u] > z + gap[u]) || (col[d] && oid[d] !== id && dep[d] > z + gap[d]);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const q of late) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const hide = ramp("#94bcec", 0.5), hideHi = ramp("#bce0fc", 0.4), hideD = ramp("#6c94d0"), scale = ramp("#24acaa", 0.5), scaleD = ramp("#147c88"), scaleL = ramp("#58dcc4", 0.4);
  const fin = ramp("#58b4f0", 0.45), finHi = ramp("#a0ecff", 0.35), finD = ramp("#4464d0"), eyeC = flat("#14183c"), pink = flat("#ffa0c0");
  function build(f, t, S) {
    const ph = t * TAU * 2, bob = Math.sin(ph) * 1.6, sway = k => Math.sin(ph - k * 0.8) * 2.4;
    S.xf(Rz(-0.36));
    const ctrl = [[-2, 24], [-6, -2], [-34, 0], [-30, 24]];
    const tail = [];
    for (let i = 0; i <= 26; i++) {
      const u = i / 26, v = 1 - u;
      const p = [0, 1].map(j => v * v * v * ctrl[0][j] + 3 * v * v * u * ctrl[1][j] + 3 * v * u * u * ctrl[2][j] + u * u * u * ctrl[3][j]);
      tail.push([p[0] + Math.sin(ph - u * 3) * u * 2, Math.sin(u * 3.6) * 4, p[1] + bob * (1 - u) + Math.cos(ph - u * 3) * u]);
    }
    const e = tail[26], w = Math.sin(ph - 3.4) * 2.4;
    S.fpr(e[1] - 1, e[1] + 1, [[e[0] - 1, e[2] - 1], [e[0] - 13 + w, e[2] + 14], [e[0] - 2, e[2] + 9]], finHi);
    S.fpr(e[1] - 1, e[1] + 1, [[e[0] + 1, e[2] - 1], [e[0] + 14 + w, e[2] + 11], [e[0] + 2, e[2] + 10]], fin);
    S.fpr(e[1] - 1, e[1] + 1, [[e[0] - 2, e[2] - 1], [e[0] + 2, e[2] - 1], [e[0] + 3 + w * 0.5, e[2] + 17], [e[0] - 3 + w * 0.5, e[2] + 12]], fin);
    S.sharp(20);
    for (let i = 26; i >= 0; i--) {
      const r = 9 - i * 0.23, c = tail[i];
      S.ell(c[0], c[1], c[2], r, r, r, i % 3 === 0 ? scaleD : scale, (x, y, z) => (((Math.floor((x + z) / 3) + Math.floor(y / 3)) % 3 === 0 && (Math.floor(x - z + 100) % 4 === 0)) ? scaleL : i % 3 === 0 ? scaleD : scale));
    }
    S.sharp(4);
    const kick = Math.sin(ph);
    const leg = (s, m, hoof, k) => {
      const sh = [6, s * 6, 28 + bob], knee = [19, s * 8, 25 + bob + kick * 3 * k], end = [18 - kick * 3 * k, s * 8, 14 + bob + kick * 1.5 * k];
      S.chain([sh, knee], 4, 2.6, m);
      S.chain([knee, end], 2.4, 2, m);
      S.fpr(end[1] - 2, end[1] + 2, [[end[0] - 2, end[2] + 1], [end[0] + 2.5, end[2] + 1], [end[0] + 6, end[2] - 6], [end[0] - 4, end[2] - 6]], hoof);
    };
    leg(-1, hideD, finD, 1);
    [[13, 58], [8, 55], [4, 49], [1, 43], [-1, 36]].forEach(([x, z], k) => {
      const d = sway(k), y = Math.sin(k) * 0.8;
      S.fpr(y - 1.4, y + 1.4, [[x + 4, z + bob], [x - 9 + d * 0.5, z + 7 + bob + d], [x - 5, z - 1 + bob], [x + 1, z - 7 + bob]], k % 2 ? fin : finHi);
    });
    S.ell(4, 0, 30 + bob, 10, 9.5, 10.5, hide, (x, y, z) => (x > 7 && z < 33 + bob ? hideHi : hide));
    S.chain([[6, 0, 33 + bob], [15, 0, 51 + bob]], 7.6, 5.4, hide);
    for (const s of [-1, 1]) S.fpr(s * 4.4 - 1.4, s * 4.4 + 1.4, [[13, 58 + bob], [19, 58 + bob], [13, 68 + bob]], hide);
    S.ell(17, 0, 54 + bob, 8.4, 7.4, 7, hide);
    S.chain([[19, 0, 53 + bob], [28, 0, 47 + bob]], 5.6, 3.6, hide);
    S.ell(29, 0, 46.5 + bob, 3.6, 3.8, 3.2, hideHi);
    S.fpr(-1.4, 1.4, [[17, 59 + bob], [13, 65 + bob + sway(0) * 0.6], [11, 56 + bob]], finHi);
    const ez = 55 + bob;
    if (f >= 36 && f < 39) S.line([19, 9, ez], [23, 8, ez], "#14183c", 6);
    else {
      S.ell(20.4, 6.6, ez, 2.4, 2, 2.9, eyeC);
      S.dot([20.6, 9, ez + 1.6], "#ffffff", 0, 0, 8); S.dot([20.6, 9, ez - 1.6], "#58dcc4", 0, 0, 8);
    }
    S.dot([30, 3.4, 48 + bob], "#14183c", 0, 0, 5);
    S.line([25, 4.6, 44 + bob], [30, 2.6, 43.6 + bob], "#3c5494", 4);
    S.dot([22, 7.4, 49 + bob], "#ffa0c0", 0, 0, 6); S.dot([22, 7.4, 49 + bob], "#ffa0c0", 1, 0, 6);
    leg(1, hide, fin, -1);
    S.xf(null);
    for (let k = 0; k < 9; k++) {
      const a = (f + k * 11) % 24;
      const x = [24, 28, -4, -30, 18, 30, -10, -34, 0][k] + Math.sin(a * 0.5 + k) * 1.2;
      const z = [56, 34, 66, 40, 4, 16, 8, 52, 68][k] + a * 0.5 - 4, r = k % 3 === 0 ? 2 : 1;
      const p = [x * 0.75, -x * 0.75, z];
      for (let q = 0; q < TAU; q += 0.5) S.fx(p, "#58b4f0", Math.round(Math.cos(q) * r), Math.round(Math.sin(q) * r));
      S.fx(p, "#ffffff", -1, -1);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return hippocampus_iso;
},
function(){
const haramaki_iso = (() => {
  // 毛糸の腹巻き　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 59, K = 0.691, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), gap = new Float32Array(len), oid = new Int16Array(len);

  const cache = {};
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階（暗→明）の色の階段。上面は明、左面は中、右面は暗になる
  function ramp(h, d = 0.5) {
    const b = rgb(h), k = [36, 20, 52], w = [255, 248, 226];
    return [mix(b, k, d), mix(b, k, d * 0.55), b, mix(b, w, 0.26), mix(b, w, 0.6)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], over = [], late = [], curM = null, curT = null, curGap = 7;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function proj(p) { // [画面x, 画面y, 奥行き]
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.gap = curGap; o.bc = world(o.c);
    prims.push(o);
  }
  // 2D凸多角形を axis 方向に a0〜a1 まで押し出した立体
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (!l) continue;
      const n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n);
      lo[u] = Math.min(lo[u], p[0]); hi[u] = Math.max(hi[u], p[0]); lo[v] = Math.min(lo[v], p[1]); hi[v] = Math.max(hi[v], p[1]);
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1; pl.push(...top, ...bot);
    lo[axis] = a0; hi[axis] = a1;
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // pivot を中心に m で回し、pivot を to の位置へ置く
    xf(m, pivot, to) {
      if (!m) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = to || p;
      curM = m;
      curT = [v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    sharp(v) { curGap = v === undefined ? 7 : v; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    disc(axis, a0, a1, c1, c2, r, mat, pat) {
      const pts = [];
      for (let i = 0; i < 16; i++) pts.push([c1 + Math.cos(i * TAU / 16) * r, c2 + Math.sin(i * TAU / 16) * r]);
      prism(axis, a0, a1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径 r0・上半径 r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 前後関係を見ながら描く細い線と点（輪郭処理の前）
    line(a, b, c, bias = 1.5) {
      const p = proj(a), q = proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) over.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), p[2] + (q[2] - p[2]) * i / n + bias, C(c)]);
    },
    dot(a, c, dx = 0, dy = 0, bias = 2) { const p = proj(a); over.push([p[0] + dx, p[1] + dy, p[2] + bias, C(c)]); },
    stamp(a, rows, pal, bias = 0) { // 小さなドット絵を立体の位置に置く
      const p = proj(a), ox = p[0] - (rows[0].length >> 1), oy = p[1] - (rows.length >> 1);
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") over.push([ox + i, oy + j, p[2] + bias, C(pal[row[i]])]); });
    },
    // 輪郭処理の後に重ねる光・湯気・しぶき
    fx(a, c, dx = 0, dy = 0) { const p = proj(a); late.push([p[0] + dx, p[1] + dy, C(c)]); },
    fline(a, b, c, dx = 0, dy = 0) {
      const p = proj(a), q = proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) late.push([Math.round(p[0] + (q[0] - p[0]) * i / n) + dx, Math.round(p[1] + (q[1] - p[1]) * i / n) + dy, C(c)]);
    },
    spark(a, r, c1, c2 = "#ffffff", dx = 0, dy = 0) {
      const p = proj(a), x = p[0] + dx, y = p[1] + dy;
      late.push([x, y, C(c2)]);
      for (let k = 1; k <= r; k++) late.push([x - k, y, C(c1)], [x + k, y, C(c1)], [x, y - k, C(c1)], [x, y + k, C(c1)]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  function render(f) {
    prims = []; over = []; late = []; curM = null; curT = null; curGap = 7;
    build(f, f / N, S);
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; gap[i] = p.gap;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const o of over) {
      if (o[0] < 1 || o[1] < 1 || o[0] > size - 2 || o[1] > size - 2) continue;
      const i = o[1] * size + o[0];
      if (col[i] && o[2] < dep[i]) continue;
      col[i] = o[3]; lin[i] = o[3]; dep[i] = o[2]; oid[i] = -1; gap[i] = 1e9;
    }
    // 立体どうしの境目に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i], id = oid[i];
        const edge = (col[l] && oid[l] !== id && dep[l] > z + gap[l]) || (col[r] && oid[r] !== id && dep[r] > z + gap[r]) ||
          (col[u] && oid[u] !== id && dep[u] > z + gap[u]) || (col[d] && oid[d] !== id && dep[d] > z + gap[d]);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const q of late) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const red = ramp("#d83c44", 0.45), redHi = ramp("#f46860", 0.4), redD = ramp("#ac2434", 0.45), cream = ramp("#f8e8c8", 0.3), creamD = ramp("#e0c8a0", 0.35), hollow = flat("#5c1020"), hollowHi = flat("#8c2030");
  const heart = ramp("#ff7c94", 0.4), heartHi = flat("#ffe0e8"), edgeC = flat("#fff4e0");
  function build(f, t, S) {
    const s = Math.sin(t * TAU * 2);
    const w = 20 + s * 3, hh = 37 - s * 6, seg = 8;
    const rad = z => w - 2.5 + 4.5 * Math.sin(Math.max(0, Math.min(1, z / hh)) * Math.PI);
    const paint = (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x, y), a = Math.atan2(y, x);
      if (nz > 0.5 && z > hh - 0.3) {
        if (r < rad(hh) - 4) {
          if (Math.hypot(x - 7, y - 7) < rad(hh) - 4) return hollow;
          return ((Math.floor(a * 16 / Math.PI) % 2) + 2) % 2 ? hollowHi : hollow;
        }
        return ((Math.floor(a * 14 / Math.PI) % 2) + 2) % 2 ? redHi : red;
      }
      // ハートの刺しゅう
      const u = (a - Math.PI / 4) * rad(hh / 2), v = z - hh * 0.48;
      const hx = Math.abs(u) / 8, hz = v / 8;
      const inside = (dx, dz) => Math.pow(dx * dx + dz * dz - 0.55, 3) - dx * dx * dz * dz * dz < 0;
      if (inside(hx, hz)) return u < -1.6 && u > -4.6 && v > 0.6 && v < 3.6 ? heartHi : heart;
      if (inside(hx * 0.8, hz * 0.8)) return edgeC;
      const band = Math.floor(z / hh * 6), isCream = band % 2 === 1;
      const rib = ((Math.floor(a * 16 / Math.PI) % 2) + 2) % 2 === 0;
      if (z < 3.6 || z > hh - 3.6) return rib ? redD : red;
      const stitch = rib && Math.floor(z / 2.2) % 2 === 0;
      return isCream ? (stitch ? creamD : cream) : (stitch ? redD : red);
    };
    S.sharp(1e6);
    for (let i = 0; i < seg; i++) {
      const z0 = hh * i / seg, z1 = hh * (i + 1) / seg;
      S.cyl(0, 0, z0, z1 + (i < seg - 1 ? 0.2 : 0), rad(z0), rad(z1), red, (x, y, z, nx, ny, nz) => (i < seg - 1 && nz > 0.99 ? null : paint(x, y, z, nx, ny, nz)));
    }
    for (let k = 0; k < 3; k++) {
      const a = k * 1.7 - 0.9, ph = (f + k * 5) % 12;
      for (let d = 0; d < 8; d++) {
        const p = [(k - 1) * 12, -(k - 1) * 12, hh + 8 + d * 1.8 + ph * 0.6], dx = Math.round(Math.sin((d + ph) * TAU / 8) * 2);
        S.fx(p, d > 4 ? "#ffd060" : "#ff8c38", dx, 0); S.fx(p, d > 4 ? "#ffe8a0" : "#ffb860", dx + 1, 0);
      }
    }
    if (s > 0.5) for (const d of [-1, 1]) {
      const p = [d * w * 0.82, -d * w * 0.82, hh * 0.5];
      for (const [ox, oy, sl] of [[0, -8, -1], [1, 0, 0], [0, 8, 1]]) for (let i = 0; i < 4; i++) S.fx(p, "#ff8c38", d * (ox + 4 + i), oy + sl * Math.round(i * 0.7));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return haramaki_iso;
},
function(){
const brigadeiro_iso = (() => {
  // ブリガデイロ　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 54, K = 0.75, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), gap = new Float32Array(len), oid = new Int16Array(len);

  const cache = {};
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function C(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階（暗→明）の色の階段。上面は明、左面は中、右面は暗になる
  function ramp(h, d = 0.5) {
    const b = rgb(h), k = [36, 20, 52], w = [255, 248, 226];
    return [mix(b, k, d), mix(b, k, d * 0.55), b, mix(b, w, 0.26), mix(b, w, 0.6)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], over = [], late = [], curM = null, curT = null, curGap = 7;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function proj(p) { // [画面x, 画面y, 奥行き]
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.gap = curGap; o.bc = world(o.c);
    prims.push(o);
  }
  // 2D凸多角形を axis 方向に a0〜a1 まで押し出した立体
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (!l) continue;
      const n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = (ey * p[0] - ex * p[1]) / l;
      pl.push(...n);
      lo[u] = Math.min(lo[u], p[0]); hi[u] = Math.max(hi[u], p[0]); lo[v] = Math.min(lo[v], p[1]); hi[v] = Math.max(hi[v], p[1]);
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[axis] = 1; bot[axis] = -1; pl.push(...top, ...bot);
    lo[axis] = a0; hi[axis] = a1;
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // pivot を中心に m で回し、pivot を to の位置へ置く
    xf(m, pivot, to) {
      if (!m) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = to || p;
      curM = m;
      curT = [v[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), v[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), v[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2])];
    },
    sharp(v) { curGap = v === undefined ? 7 : v; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    disc(axis, a0, a1, c1, c2, r, mat, pat) {
      const pts = [];
      for (let i = 0; i < 16; i++) pts.push([c1 + Math.cos(i * TAU / 16) * r, c2 + Math.sin(i * TAU / 16) * r]);
      prism(axis, a0, a1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径 r0・上半径 r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 前後関係を見ながら描く細い線と点（輪郭処理の前）
    line(a, b, c, bias = 1.5) {
      const p = proj(a), q = proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) over.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), p[2] + (q[2] - p[2]) * i / n + bias, C(c)]);
    },
    dot(a, c, dx = 0, dy = 0, bias = 2) { const p = proj(a); over.push([p[0] + dx, p[1] + dy, p[2] + bias, C(c)]); },
    stamp(a, rows, pal, bias = 0) { // 小さなドット絵を立体の位置に置く
      const p = proj(a), ox = p[0] - (rows[0].length >> 1), oy = p[1] - (rows.length >> 1);
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") over.push([ox + i, oy + j, p[2] + bias, C(pal[row[i]])]); });
    },
    // 輪郭処理の後に重ねる光・湯気・しぶき
    fx(a, c, dx = 0, dy = 0) { const p = proj(a); late.push([p[0] + dx, p[1] + dy, C(c)]); },
    fline(a, b, c, dx = 0, dy = 0) {
      const p = proj(a), q = proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) late.push([Math.round(p[0] + (q[0] - p[0]) * i / n) + dx, Math.round(p[1] + (q[1] - p[1]) * i / n) + dy, C(c)]);
    },
    spark(a, r, c1, c2 = "#ffffff", dx = 0, dy = 0) {
      const p = proj(a), x = p[0] + dx, y = p[1] + dy;
      late.push([x, y, C(c2)]);
      for (let k = 1; k <= r; k++) late.push([x - k, y, C(c1)], [x + k, y, C(c1)], [x, y - k, C(c1)], [x, y + k, C(c1)]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  function render(f) {
    prims = []; over = []; late = []; curM = null; curT = null; curGap = 7;
    build(f, f / N, S);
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; gap[i] = p.gap;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const o of over) {
      if (o[0] < 1 || o[1] < 1 || o[0] > size - 2 || o[1] > size - 2) continue;
      const i = o[1] * size + o[0];
      if (col[i] && o[2] < dep[i]) continue;
      col[i] = o[3]; lin[i] = o[3]; dep[i] = o[2]; oid[i] = -1; gap[i] = 1e9;
    }
    // 立体どうしの境目に濃い線、外周に輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i], id = oid[i];
        const edge = (col[l] && oid[l] !== id && dep[l] > z + gap[l]) || (col[r] && oid[r] !== id && dep[r] > z + gap[r]) ||
          (col[u] && oid[u] !== id && dep[u] > z + gap[u]) || (col[d] && oid[d] !== id && dep[d] > z + gap[d]);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const q of late) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const choco = ramp("#64301e", 0.55), cup = ramp("#ff94bc", 0.45), cupD = ramp("#e06498", 0.45), cupHi = ramp("#ffc4dc", 0.35), cupIn = flat("#b83c70"), lip = ramp("#ffe0ec", 0.25);
  const SPR = ["#f4c48c", "#ffffff", "#c87c48", "#140808", "#ffd848"];
  function build(f, t, S) {
    [[0, -19], [-17.5, 12], [17.5, 12]].forEach(([a, b], k) => {
      const x = (a + b) * 0.707, y = (b - a) * 0.707;
      const u = (f - k * 8 + 48) % 24;
      const hop = u < 10 ? Math.sin(u / 10 * Math.PI) * 8 : 0;
      const sq = u === 10 || u === 11 ? 1.2 : 0;
      const fluted = (lx, ly, lz, nx, ny, nz) => {
        const r = Math.hypot(lx - x, ly - y), q = ((Math.floor(Math.atan2(ly - y, lx - x) * 18 / TAU) % 2) + 2) % 2;
        if (nz > 0.5) return r > 11.6 ? lip : cupIn;
        return lz > 9 ? (q ? lip : cupHi) : q ? cup : cupD;
      };
      S.cyl(x, y, 0, 11, 9.4, 13.6, cup, fluted);
      const z = 15 + hop - sq, gl = (f + 48 - k * 8) % 24;
      const rz = 11 - sq * 0.8, rx = 11.4 + sq * 0.5;
      S.ell(x, y, z, rx, rx, rz, choco);
      S.sharp(1e6);
      for (let i = 0; i < 46; i++) {
        const zz = 1 - (i + 0.5) / 46 * 1.5, rr = Math.sqrt(1 - zz * zz), q = i * 2.39996 + k;
        const d = [Math.cos(q) * rr, Math.sin(q) * rr, zz];
        if (d[0] + d[1] + d[2] < 0.1) continue;
        const m = i % 7 === 3 ? SPR[4] : i % 5 === 0 ? SPR[1] : i % 3 === 0 ? SPR[3] : i % 2 ? SPR[2] : SPR[0];
        const p = [x + d[0] * rx, y + d[1] * rx, z + d[2] * rz];
        S.dot(p, m, 0, 0, 1.5);
        S.dot(p, m, i % 2 ? 1 : 0, i % 2 ? 0 : 1, 1.5);
      }
      S.sharp();
      if (gl < 10) {
        const g = -7 + gl * 1.4;
        for (let j = -5; j <= 2; j++) if (g * g + j * j < 60) S.fx([x, y, z], "#ffe8d0", Math.round(g - j * 0.5), j - 1);
      }
      for (const [dx, dy, c] of [[-4, -5, "#ffffff"], [-3, -5, "#ffffff"], [-5, -4, "#ffffff"], [-5, -3, "#ffd8c0"]]) S.fx([x, y, z], c, dx, dy);
      if (hop > 5) S.spark([x, y, z], 2, "#ffd848", "#ffffff", 11, -7);
    });
    S.spark([-28, 4, 24], f % 24 < 12 ? 2 : 1, "#ff94bc");
    S.spark([4, -30, 22], f % 24 < 12 ? 1 : 2, "#ffd848");
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return brigadeiro_iso;
},
function(){
const wine_rack_iso = (() => {
  // 斜め格子のワインラック　12fps・48コマ（アイソメトリック立体）
  const size = 80, OX = 40, OY = 61, K = 0.802;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [44, 20, 56], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  const OUT = pack([37, 23, 40]);

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;

  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  // 局所座標系（基底 ex,ey,ez と原点 o）の中で fn を実行する
  function frameOf(ex, ey, ez, o, fn) {
    const sm = curM, st = curT;
    let m = [ex[0], ey[0], ez[0], ex[1], ey[1], ez[1], ex[2], ey[2], ez[2]], t = o;
    if (sm) {
      const n = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) n.push(sm[r * 3] * m[c] + sm[r * 3 + 1] * m[3 + c] + sm[r * 3 + 2] * m[6 + c]);
      const q = mv(sm, o);
      m = n; t = [q[0] + st[0], q[1] + st[1], q[2] + st[2]];
    }
    curM = m; curT = t; fn(); curM = sm; curT = st;
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basis(d) { // d を z 軸にする基底。ex は画面の右向き、ey は下向き
    const ez = norm(d);
    const ex = Math.abs(ez[2]) > 0.999 ? [1, 0, 0] : norm(cross(ez, [0, 0, 1]));
    return [ex, cross(ez, ex), ez];
  }

  const S = {
    // 凸多面体（planes は [nx,ny,nz,d] の並び）
    pl(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱。模様の局所座標は x=右, y=下, z=軸方向
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      const f = basis(d);
      frameOf(f[0], f[1], f[2], a, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    blade(a, b, w, th, mat, pat) { // 2点を結ぶ平たい楕円体（葉・羽・耳）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]), ex = norm(d);
      const ey = Math.abs(ex[2]) > 0.95 ? norm([-1, 1, 0]) : norm(cross([0, 0, 1], ex));
      const ez = cross(ex, ey);
      frameOf(ex, ey, ez, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], () => S.ell(0, 0, 0, l / 2, w, th, mat, pat));
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    lathe(cx, cy, prof, mat, pat) { // [高さ,半径] の並びを回転体にする
      for (let i = 0; i < prof.length - 1; i++) S.cyl(cx, cy, prof[i][0], prof[i + 1][0], prof[i][1], prof[i + 1][1], mat, pat);
    },
    rock(cx, cy, z0, r, h, n, turn, mat, pat) { // 角ばった岩
      const pl = [0, 0, 1, z0 + h, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const a = turn + i * TAU / n, rr = r * (1 - 0.18 * ((i * 5) % 3) / 2), k = (rr * 0.6) / h;
        const l = Math.hypot(1, k), nx = Math.cos(a) / l, ny = Math.sin(a) / l, nz = k / l;
        pl.push(nx, ny, nz, nx * (cx + Math.cos(a) * rr) + ny * (cy + Math.sin(a) * rr) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, z0 + h / 2], r: Math.hypot(r * 1.2, h / 2), mat, pat });
    },
    proj(p) {
      let X = p[0], Y = p[1], Z = p[2];
      if (curM) { const q = mv(curM, p); X = q[0] + curT[0]; Y = q[1] + curT[1]; Z = q[2] + curT[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    dot(p, color, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), color]); },
    spark(p, r, color) { // 十字のきらめき
      const q = S.proj(p), c = color || "#ffcb3d";
      over.push([q[0], q[1], "#ffffff"]);
      for (let k = 1; k <= r; k++) {
        const cc = k === r && r > 1 ? c : "#fff09a";
        over.push([q[0] - k, q[1], cc], [q[0] + k, q[1], cc], [q[0], q[1] - k, cc], [q[0], q[1] + k, cc]);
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
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0 || A < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) < 1e-9) { if (oz < q[2] || oz > q[3]) return false; }
      else { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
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

  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
    // 手前の部品の縁に濃い線、外周に1pxの輪郭
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = ink(q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#c47a44"), woodD = ramp("#9c5430"), back = flat("#3a1a18");
  const glass = ramp("#2f8a3c"), capR = ramp("#d02432"), capG = ramp("#ffcb3d");
  function build(t, S) {
    const u = t < 8 ? 0 : t < 18 ? (t - 8) / 10 : t < 34 ? 1 : t < 44 ? (44 - t) / 10 : 0;
    const s = u * u * (3 - 2 * u);
    for (const x of [-21, 21]) for (const y of [-6, 6]) S.box(x, y, 2.5, 2.5, 2.5, 2.5, woodD);
    S.box(0, -8, 27, 23, 1, 22, back);
    S.box(0, 0, 7, 24, 9, 2.5, wood);
    S.box(0, 0, 48, 25, 10, 2.5, wood);
    for (const x of [-22.5, 22.5]) S.box(x, 0, 27.5, 2.5, 9, 19, wood);
    // 斜め格子
    S.box(0, 6, 27.5, 20, 1, 18.5, woodD, (x, y, z) => {
      const a = mod(x + z - 27.5, 14), b = mod(x - z + 27.5, 14);
      return a < 2.4 || a > 12.4 || b < 1.2 || b > 13.2 ? (a < 1 || b > 13.6 ? wood : woodD) : null;
    });
    const cells = [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 1], [-2, 1], [2, -1], [-2, -1], [1, 2], [-1, 2], [-1, -2]];
    cells.forEach(([i, j], n) => {
      const x = i * 7, z = 27.5 + j * 7;
      S.rod([x, -5, z], [x, 8, z], 4.3, 4.3, glass, (a, b, c) => {
        if (c < 12.9) return glass;
        const d = Math.hypot(a, b);
        return d > 3.2 ? flat("#123a22") : d < 1.8 ? (n % 3 === 0 ? capG : capR) : a + b < -1.5 ? flat("#b0e468") : glass;
      });
    });
    const x = 7, z = 13.5, o = s * 18;
    S.rod([x, -5 + o, z], [x, 9 + o, z], 4.3, 4.3, glass);
    if (s > 0.05) {
      S.rod([x, 9 + o, z], [x, 13 + o, z], 4.3, 1.9, glass);
      S.rod([x, 13 + o, z], [x, 17 + o, z], 1.9, 1.9, glass);
      S.rod([x, 16 + o, z], [x, 19 + o, z], 2.3, 2.3, capR, (a, b, c) => (c > 2.8 && Math.hypot(a, b) < 1.4 ? capG : capR));
      S.box(x, 2 + o, z + 3.6, 2.6, 4, 1, flat("#f0e8e0"));
    } else {
      S.ell(x, 9 + o, z, 2, 0.8, 2, capR);
    }
    if (t >= 18 && t < 32) S.spark([x, 20 + o, z + 2], t < 22 || t > 27 ? 2 : 4);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return wine_rack_iso;
},
function(){
const compass_plaza_iso = (() => {
  // 広場の方位盤　12fps・48コマ（アイソメトリック立体）
  const size = 80, OX = 40, OY = 53, K = 0.986;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [44, 20, 56], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  const OUT = pack([37, 23, 40]);

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;

  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  // 局所座標系（基底 ex,ey,ez と原点 o）の中で fn を実行する
  function frameOf(ex, ey, ez, o, fn) {
    const sm = curM, st = curT;
    let m = [ex[0], ey[0], ez[0], ex[1], ey[1], ez[1], ex[2], ey[2], ez[2]], t = o;
    if (sm) {
      const n = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) n.push(sm[r * 3] * m[c] + sm[r * 3 + 1] * m[3 + c] + sm[r * 3 + 2] * m[6 + c]);
      const q = mv(sm, o);
      m = n; t = [q[0] + st[0], q[1] + st[1], q[2] + st[2]];
    }
    curM = m; curT = t; fn(); curM = sm; curT = st;
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basis(d) { // d を z 軸にする基底。ex は画面の右向き、ey は下向き
    const ez = norm(d);
    const ex = Math.abs(ez[2]) > 0.999 ? [1, 0, 0] : norm(cross(ez, [0, 0, 1]));
    return [ex, cross(ez, ex), ez];
  }

  const S = {
    // 凸多面体（planes は [nx,ny,nz,d] の並び）
    pl(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱。模様の局所座標は x=右, y=下, z=軸方向
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      const f = basis(d);
      frameOf(f[0], f[1], f[2], a, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    blade(a, b, w, th, mat, pat) { // 2点を結ぶ平たい楕円体（葉・羽・耳）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]), ex = norm(d);
      const ey = Math.abs(ex[2]) > 0.95 ? norm([-1, 1, 0]) : norm(cross([0, 0, 1], ex));
      const ez = cross(ex, ey);
      frameOf(ex, ey, ez, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], () => S.ell(0, 0, 0, l / 2, w, th, mat, pat));
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    lathe(cx, cy, prof, mat, pat) { // [高さ,半径] の並びを回転体にする
      for (let i = 0; i < prof.length - 1; i++) S.cyl(cx, cy, prof[i][0], prof[i + 1][0], prof[i][1], prof[i + 1][1], mat, pat);
    },
    rock(cx, cy, z0, r, h, n, turn, mat, pat) { // 角ばった岩
      const pl = [0, 0, 1, z0 + h, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const a = turn + i * TAU / n, rr = r * (1 - 0.18 * ((i * 5) % 3) / 2), k = (rr * 0.6) / h;
        const l = Math.hypot(1, k), nx = Math.cos(a) / l, ny = Math.sin(a) / l, nz = k / l;
        pl.push(nx, ny, nz, nx * (cx + Math.cos(a) * rr) + ny * (cy + Math.sin(a) * rr) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, z0 + h / 2], r: Math.hypot(r * 1.2, h / 2), mat, pat });
    },
    proj(p) {
      let X = p[0], Y = p[1], Z = p[2];
      if (curM) { const q = mv(curM, p); X = q[0] + curT[0]; Y = q[1] + curT[1]; Z = q[2] + curT[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    dot(p, color, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), color]); },
    spark(p, r, color) { // 十字のきらめき
      const q = S.proj(p), c = color || "#ffcb3d";
      over.push([q[0], q[1], "#ffffff"]);
      for (let k = 1; k <= r; k++) {
        const cc = k === r && r > 1 ? c : "#fff09a";
        over.push([q[0] - k, q[1], cc], [q[0] + k, q[1], cc], [q[0], q[1] - k, cc], [q[0], q[1] + k, cc]);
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
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0 || A < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) < 1e-9) { if (oz < q[2] || oz > q[3]) return false; }
      else { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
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

  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
    // 手前の部品の縁に濃い線、外周に1pxの輪郭
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = ink(q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const stone = ramp("#9396aa"), stoneL = ramp("#bcc0ce"), brass = ramp("#ffcb3d"), brassD = ramp("#cf8d1e");
  function build(t, S) {
    const act = Math.floor(t / 6);
    const joint = (x, y, z) => (Math.abs(z - 4.5) < 0.7 || (Math.abs(Math.sin(Math.atan2(y, x) * 4)) < 0.14) ? ramp("#6c6e86") : stone);
    S.cyl(0, 0, 0, 5, 24, 24, stone, (x, y, z, nx, ny, nz) => (nz > 0.7 ? (Math.hypot(x, y) > 22 ? stoneL : stone) : joint(x, y, z)));
    S.cyl(0, 0, 5, 20, 15, 14, stone, (x, y, z) => (Math.abs(z - 12) < 0.7 || (Math.abs(Math.sin(Math.atan2(y, x) * 5 + (z > 12 ? 1.5 : 0))) < 0.1) ? ramp("#6c6e86") : stone));
    S.cyl(0, 0, 19, 24, 19, 24, stoneL);
    S.cyl(0, 0, 24, 27, 22.5, 22.5, brassD, (x, y, z, nx, ny, nz) => {
      if (nz < 0.7) return brassD;
      const r = Math.hypot(x, y);
      if (r > 20.5) return brass;
      if (r > 18.8) return flat("#8a5412");
      // 画面の上を0番とする八方向
      const a = Math.atan2(y, x) + TAU * 3 / 8;
      const k = mod(Math.round(a / (TAU / 8)), 8);
      const d = a - Math.round(a / (TAU / 8)) * (TAU / 8);
      const main = k % 2 === 0, L = main ? 18.5 : 13.5, along = r * Math.cos(d), side = r * Math.sin(d);
      const half = (main ? 4.6 : 3.4) * (1 - along / L);
      if (along < L && Math.abs(side) < half + 0.3) {
        if (k === act) return flat(side < 0 ? "#fffbd6" : "#fff09a");
        return flat(main ? (side < 0 ? "#ec3d3c" : "#a3162a") : (side < 0 ? "#62a4f4" : "#2a47a8"));
      }
      return Math.abs(r - 16) < 0.6 ? brassD : flat("#e0a42c");
    });
    S.ell(0, 0, 27, 4, 4, 2.6, brass);
    const a = act * TAU / 8 - TAU * 3 / 8, L = act % 2 === 0 ? 18 : 13;
    S.spark([Math.cos(a) * L, Math.sin(a) * L, 27.5], t % 6 > 0 && t % 6 < 5 ? 4 : 2);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return compass_plaza_iso;
},
function(){
const hydrangea_slope_iso = (() => {
  // 紫陽花の石段坂　12fps・48コマ（アイソメトリック立体）
  const size = 80, OX = 40, OY = 57, K = 0.676;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [44, 20, 56], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  const OUT = pack([37, 23, 40]);

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;

  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  // 局所座標系（基底 ex,ey,ez と原点 o）の中で fn を実行する
  function frameOf(ex, ey, ez, o, fn) {
    const sm = curM, st = curT;
    let m = [ex[0], ey[0], ez[0], ex[1], ey[1], ez[1], ex[2], ey[2], ez[2]], t = o;
    if (sm) {
      const n = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) n.push(sm[r * 3] * m[c] + sm[r * 3 + 1] * m[3 + c] + sm[r * 3 + 2] * m[6 + c]);
      const q = mv(sm, o);
      m = n; t = [q[0] + st[0], q[1] + st[1], q[2] + st[2]];
    }
    curM = m; curT = t; fn(); curM = sm; curT = st;
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basis(d) { // d を z 軸にする基底。ex は画面の右向き、ey は下向き
    const ez = norm(d);
    const ex = Math.abs(ez[2]) > 0.999 ? [1, 0, 0] : norm(cross(ez, [0, 0, 1]));
    return [ex, cross(ez, ex), ez];
  }

  const S = {
    // 凸多面体（planes は [nx,ny,nz,d] の並び）
    pl(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱。模様の局所座標は x=右, y=下, z=軸方向
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      const f = basis(d);
      frameOf(f[0], f[1], f[2], a, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    blade(a, b, w, th, mat, pat) { // 2点を結ぶ平たい楕円体（葉・羽・耳）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]), ex = norm(d);
      const ey = Math.abs(ex[2]) > 0.95 ? norm([-1, 1, 0]) : norm(cross([0, 0, 1], ex));
      const ez = cross(ex, ey);
      frameOf(ex, ey, ez, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], () => S.ell(0, 0, 0, l / 2, w, th, mat, pat));
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    lathe(cx, cy, prof, mat, pat) { // [高さ,半径] の並びを回転体にする
      for (let i = 0; i < prof.length - 1; i++) S.cyl(cx, cy, prof[i][0], prof[i + 1][0], prof[i][1], prof[i + 1][1], mat, pat);
    },
    rock(cx, cy, z0, r, h, n, turn, mat, pat) { // 角ばった岩
      const pl = [0, 0, 1, z0 + h, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const a = turn + i * TAU / n, rr = r * (1 - 0.18 * ((i * 5) % 3) / 2), k = (rr * 0.6) / h;
        const l = Math.hypot(1, k), nx = Math.cos(a) / l, ny = Math.sin(a) / l, nz = k / l;
        pl.push(nx, ny, nz, nx * (cx + Math.cos(a) * rr) + ny * (cy + Math.sin(a) * rr) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, z0 + h / 2], r: Math.hypot(r * 1.2, h / 2), mat, pat });
    },
    proj(p) {
      let X = p[0], Y = p[1], Z = p[2];
      if (curM) { const q = mv(curM, p); X = q[0] + curT[0]; Y = q[1] + curT[1]; Z = q[2] + curT[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    dot(p, color, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), color]); },
    spark(p, r, color) { // 十字のきらめき
      const q = S.proj(p), c = color || "#ffcb3d";
      over.push([q[0], q[1], "#ffffff"]);
      for (let k = 1; k <= r; k++) {
        const cc = k === r && r > 1 ? c : "#fff09a";
        over.push([q[0] - k, q[1], cc], [q[0] + k, q[1], cc], [q[0], q[1] - k, cc], [q[0], q[1] + k, cc]);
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
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0 || A < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) < 1e-9) { if (oz < q[2] || oz > q[3]) return false; }
      else { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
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

  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
    // 手前の部品の縁に濃い線、外周に1pxの輪郭
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = ink(q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const step = ramp("#9396aa"), stepL = ramp("#bcc0ce"), moss = ramp("#38953f"), leafD = ramp("#21693a"), soil = ramp("#733828");
  const blooms = [ramp("#3c72d8"), ramp("#7650c8"), ramp("#62a4f4"), ramp("#a27ce4")];
  function build(t, S) {
    const ph = t * TAU / N;
    S.box(0, 0, 2, 25, 24, 2, soil);
    // 奥の壁に空と遠い海
    S.box(-24, 0, 27, 1.5, 24, 23, ramp("#62a4f4"), (x, y, z, nx) => {
      if (nx < 0.5) return ramp("#3c72d8");
      if (z > 42) return flat(Math.hypot((y - 8) * 0.5, z - 45) < 3 || Math.hypot((y - 2) * 0.6, z - 44) < 2.4 ? "#ffffff" : "#8cc8ff");
      if (z > 37) return flat("#a8dcff");
      if (z > 36 && y < -8) return flat("#38953f");
      const wave = mod(y * 1.3 + z * 5 + Math.round(2 * Math.sin(ph * 2 + z)), 13) < 3;
      return flat(z > 33 ? (wave ? "#a8dcff" : "#3c72d8") : wave ? "#62a4f4" : "#2a47a8");
    });
    // 両側の土手
    for (const sg of [-1, 1]) {
      for (let k = 0; k < 4; k++) S.box(17 - k * 11, sg * 16, 4 + k * 3, 6, 8, 2 + k * 3 - (sg > 0 ? 1 : 0), leafD);
    }
    // 石段
    for (let k = 0; k < 8; k++) {
      const x = 21 - k * 6, h = 3 + k * 3.2;
      S.box(x, 0, 2 + h / 2, 3, 9, h / 2 + 0.5, step, (a, b, c, nx, ny, nz) => {
        if (nz > 0.5) return a > x + 1.6 ? stepL : mod(b * 3 + k * 7, 13) < 2 ? moss : step;
        return mod(b + k * 4, 9) < 1 || c < 2 + h - 2.6 ? ramp("#6c6e86") : step;
      });
    }
    const bloom = (x, y, z, r, c, seed) => {
      const sw = Math.sin(ph * 2 + seed) * 0.9, m = blooms[c];
      S.ell(x + 1, y + sw, z - r * 0.7, r * 1.15, r * 1.15, r * 0.5, moss);
      S.ell(x, y + sw, z, r, r, r * 0.85, m, (a, b, cc) => {
        const q = mod(Math.floor((a - x) / 2.2) + Math.floor((cc - z) / 2.2) * 2 + Math.floor((b - y - sw) / 2.2), 4);
        return q === 0 ? flat(c % 2 ? "#d2b4fa" : "#a8dcff") : m;
      });
    };
    bloom(-13, -16, 22, 6.5, 0, 0);
    bloom(-2, -18, 19, 6, 1, 1.5);
    bloom(10, -16, 14, 6.5, 2, 2.5);
    bloom(20, -18, 10, 6, 3, 3.5);
    bloom(-14, 16, 19, 6.5, 3, 4.5);
    bloom(-1, 17, 14, 6, 2, 0.7);
    bloom(11, 17, 10, 6.5, 1, 5.5);
    bloom(21, 16, 7, 5.5, 0, 2);
    for (let k = 0; k < 14; k++) {
      const x = -16 + mod(k * 17, 40), y = -20 + mod(k * 29, 40), z = 48 - mod(k * 13 + t * 3, 48);
      S.dot([x, y, z], "#ffffff");
      S.dot([x, y, z], "#a8dcff", 0, -1);
      S.dot([x, y, z], "#a8dcff", 1, -2);
      if (z < 9) { S.dot([x, y, z], "#ffffff", -2, 0); S.dot([x, y, z], "#ffffff", 2, 0); }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return hydrangea_slope_iso;
},
function(){
const fumarole_vents_iso = (() => {
  // 噴気孔の岩場　12fps・48コマ（アイソメトリック立体）
  const size = 80, OX = 41, OY = 57, K = 0.852;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [44, 20, 56], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  const OUT = pack([37, 23, 40]);

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;

  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  // 局所座標系（基底 ex,ey,ez と原点 o）の中で fn を実行する
  function frameOf(ex, ey, ez, o, fn) {
    const sm = curM, st = curT;
    let m = [ex[0], ey[0], ez[0], ex[1], ey[1], ez[1], ex[2], ey[2], ez[2]], t = o;
    if (sm) {
      const n = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) n.push(sm[r * 3] * m[c] + sm[r * 3 + 1] * m[3 + c] + sm[r * 3 + 2] * m[6 + c]);
      const q = mv(sm, o);
      m = n; t = [q[0] + st[0], q[1] + st[1], q[2] + st[2]];
    }
    curM = m; curT = t; fn(); curM = sm; curT = st;
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basis(d) { // d を z 軸にする基底。ex は画面の右向き、ey は下向き
    const ez = norm(d);
    const ex = Math.abs(ez[2]) > 0.999 ? [1, 0, 0] : norm(cross(ez, [0, 0, 1]));
    return [ex, cross(ez, ex), ez];
  }

  const S = {
    // 凸多面体（planes は [nx,ny,nz,d] の並び）
    pl(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱。模様の局所座標は x=右, y=下, z=軸方向
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      const f = basis(d);
      frameOf(f[0], f[1], f[2], a, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    blade(a, b, w, th, mat, pat) { // 2点を結ぶ平たい楕円体（葉・羽・耳）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]), ex = norm(d);
      const ey = Math.abs(ex[2]) > 0.95 ? norm([-1, 1, 0]) : norm(cross([0, 0, 1], ex));
      const ez = cross(ex, ey);
      frameOf(ex, ey, ez, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], () => S.ell(0, 0, 0, l / 2, w, th, mat, pat));
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    lathe(cx, cy, prof, mat, pat) { // [高さ,半径] の並びを回転体にする
      for (let i = 0; i < prof.length - 1; i++) S.cyl(cx, cy, prof[i][0], prof[i + 1][0], prof[i][1], prof[i + 1][1], mat, pat);
    },
    rock(cx, cy, z0, r, h, n, turn, mat, pat) { // 角ばった岩
      const pl = [0, 0, 1, z0 + h, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const a = turn + i * TAU / n, rr = r * (1 - 0.18 * ((i * 5) % 3) / 2), k = (rr * 0.6) / h;
        const l = Math.hypot(1, k), nx = Math.cos(a) / l, ny = Math.sin(a) / l, nz = k / l;
        pl.push(nx, ny, nz, nx * (cx + Math.cos(a) * rr) + ny * (cy + Math.sin(a) * rr) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, z0 + h / 2], r: Math.hypot(r * 1.2, h / 2), mat, pat });
    },
    proj(p) {
      let X = p[0], Y = p[1], Z = p[2];
      if (curM) { const q = mv(curM, p); X = q[0] + curT[0]; Y = q[1] + curT[1]; Z = q[2] + curT[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    dot(p, color, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), color]); },
    spark(p, r, color) { // 十字のきらめき
      const q = S.proj(p), c = color || "#ffcb3d";
      over.push([q[0], q[1], "#ffffff"]);
      for (let k = 1; k <= r; k++) {
        const cc = k === r && r > 1 ? c : "#fff09a";
        over.push([q[0] - k, q[1], cc], [q[0] + k, q[1], cc], [q[0], q[1] - k, cc], [q[0], q[1] + k, cc]);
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
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0 || A < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) < 1e-9) { if (oz < q[2] || oz > q[3]) return false; }
      else { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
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

  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
    // 手前の部品の縁に濃い線、外周に1pxの輪郭
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = ink(q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const rockA = ramp("#9c5430"), rockB = ramp("#c47a44"), ground = ramp("#8a5432"), sulf = ramp("#ffcb3d"), sulfD = ramp("#cf8d1e");
  const steam = ramp("#e0e4ec", 0.3);
  function build(t, S) {
    const ph = t * TAU / N;
    S.rock(0, 0, 0, 29, 7, 9, 0.3, ground, (x, y, z, nx, ny, nz) => {
      if (nz > 0.6) {
        if (dseg(x, y, 6, 2, 14, 12) < 0.8 || dseg(x, y, 14, 12, 12, 22) < 0.8 || dseg(x, y, 6, 2, 16, -2) < 0.8) return flat("#3a1a18");
        if (Math.hypot(x - 17, y - 12) < 4 || Math.hypot(x + 2, y - 20) < 3) return sulf;
        return mod(Math.floor(x / 3) * 5 + Math.floor(y / 3) * 3, 11) < 3 ? rockA : ground;
      }
      return ground;
    });
    const vent = (x, y, r, h, m) => {
      S.rock(x, y, 6, r, h, 7, x * 0.2, m, (a, b, c, nx, ny, nz) => (c > 6 + h * 0.7 ? sulfD : mod(Math.floor(a / 2) + Math.floor(c / 3) * 3, 7) < 2 ? rockA : m));
      S.cyl(x, y, 6 + h - 1, 6 + h + 1.5, r * 0.55, r * 0.45, sulf, (a, b, c, nx, ny, nz) => (nz > 0.7 && Math.hypot(a - x, b - y) < r * 0.24 ? flat("#3a1a18") : sulf));
    };
    vent(-12, -8, 12, 13, rockA);
    vent(-10, 14, 10, 8, rockB);
    vent(12, -12, 10, 9, rockB);
    S.rock(15, 7, 5, 5, 6, 6, 1, rockA);
    S.rock(3, 14, 5, 4, 4, 5, 2, rockB);
    S.ell(8, -1, 7, 4, 3, 1.5, sulf);
    const plume = (vx, vy, vz, h, off, lean, amp) => {
      const power = 0.85 + 0.15 * Math.sin(ph * 2 + off);
      for (let k = 0; k < 6; k++) {
        const u = mod(t + k * 8 + off * 3, 48) / 48;
        const fade = u > 0.7 ? 1 - (u - 0.7) * 2.6 : 1;
        const r = (1.5 + 3.6 * u) * amp * fade;
        const w = Math.sin(u * 9 + off) * 1.8 * u + lean * u * u;
        if (r > 0.8) S.ball([vx + w, vy - w, vz + u * h * power], r, steam);
      }
    };
    plume(-12, -8, 21, 28, 0, -3, 1.15);
    plume(-10, 14, 16, 22, 2, -2, 0.9);
    plume(12, -12, 17, 24, 9, 3, 0.9);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return fumarole_vents_iso;
},
function(){
const udu_pot_drum_iso = (() => {
  // 壺太鼓ウドゥ　12fps・48コマ（アイソメトリック立体）
  const size = 80, OX = 40, OY = 58, K = 0.734;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [44, 20, 56], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  const OUT = pack([37, 23, 40]);

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;

  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  // 局所座標系（基底 ex,ey,ez と原点 o）の中で fn を実行する
  function frameOf(ex, ey, ez, o, fn) {
    const sm = curM, st = curT;
    let m = [ex[0], ey[0], ez[0], ex[1], ey[1], ez[1], ex[2], ey[2], ez[2]], t = o;
    if (sm) {
      const n = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) n.push(sm[r * 3] * m[c] + sm[r * 3 + 1] * m[3 + c] + sm[r * 3 + 2] * m[6 + c]);
      const q = mv(sm, o);
      m = n; t = [q[0] + st[0], q[1] + st[1], q[2] + st[2]];
    }
    curM = m; curT = t; fn(); curM = sm; curT = st;
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basis(d) { // d を z 軸にする基底。ex は画面の右向き、ey は下向き
    const ez = norm(d);
    const ex = Math.abs(ez[2]) > 0.999 ? [1, 0, 0] : norm(cross(ez, [0, 0, 1]));
    return [ex, cross(ez, ex), ez];
  }

  const S = {
    // 凸多面体（planes は [nx,ny,nz,d] の並び）
    pl(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱。模様の局所座標は x=右, y=下, z=軸方向
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]);
      const f = basis(d);
      frameOf(f[0], f[1], f[2], a, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    blade(a, b, w, th, mat, pat) { // 2点を結ぶ平たい楕円体（葉・羽・耳）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]), ex = norm(d);
      const ey = Math.abs(ex[2]) > 0.95 ? norm([-1, 1, 0]) : norm(cross([0, 0, 1], ex));
      const ez = cross(ex, ey);
      frameOf(ex, ey, ez, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], () => S.ell(0, 0, 0, l / 2, w, th, mat, pat));
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    lathe(cx, cy, prof, mat, pat) { // [高さ,半径] の並びを回転体にする
      for (let i = 0; i < prof.length - 1; i++) S.cyl(cx, cy, prof[i][0], prof[i + 1][0], prof[i][1], prof[i + 1][1], mat, pat);
    },
    rock(cx, cy, z0, r, h, n, turn, mat, pat) { // 角ばった岩
      const pl = [0, 0, 1, z0 + h, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const a = turn + i * TAU / n, rr = r * (1 - 0.18 * ((i * 5) % 3) / 2), k = (rr * 0.6) / h;
        const l = Math.hypot(1, k), nx = Math.cos(a) / l, ny = Math.sin(a) / l, nz = k / l;
        pl.push(nx, ny, nz, nx * (cx + Math.cos(a) * rr) + ny * (cy + Math.sin(a) * rr) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, z0 + h / 2], r: Math.hypot(r * 1.2, h / 2), mat, pat });
    },
    proj(p) {
      let X = p[0], Y = p[1], Z = p[2];
      if (curM) { const q = mv(curM, p); X = q[0] + curT[0]; Y = q[1] + curT[1]; Z = q[2] + curT[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    dot(p, color, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), color]); },
    spark(p, r, color) { // 十字のきらめき
      const q = S.proj(p), c = color || "#ffcb3d";
      over.push([q[0], q[1], "#ffffff"]);
      for (let k = 1; k <= r; k++) {
        const cc = k === r && r > 1 ? c : "#fff09a";
        over.push([q[0] - k, q[1], cc], [q[0] + k, q[1], cc], [q[0], q[1] - k, cc], [q[0], q[1] + k, cc]);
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
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0 || A < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) < 1e-9) { if (oz < q[2] || oz > q[3]) return false; }
      else { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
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

  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
    // 手前の部品の縁に濃い線、外周に1pxの輪郭
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = ink(q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const clay = ramp("#b86a3a"), clayL = ramp("#e4a468"), clayD = ramp("#733828"), mat1 = ramp("#cf8d1e");
  const skin = ramp("#ffc8a0", 0.45), sleeve = ramp("#3c72d8"), cuff = ramp("#eef4fc");
  function build(t, S) {
    const k = t % 24;
    const lift = [1, 1, 1, 1, 1, 0.7, 0.3, 0, 0, 0, 0, 0.3, 0.6, 0.9, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1][k];
    S.cyl(0, 0, 0, 3, 20, 20, mat1, (x, y, z, nx, ny, nz) => (nz > 0.7 && mod(Math.hypot(x, y), 4) < 1.2 ? ramp("#8a5412") : mat1));
    const hd = [0.95, 0.31, 0];
    S.ell(0, 0, 20, 18, 18, 18, clay, (x, y, z) => {
      const d = Math.hypot(x - hd[0] * 17.5, y - hd[1] * 17.5, z - 22);
      if (d < 5.2) return flat("#2a1018");
      if (d < 7.4) return clayL;
      const w = z - 15 - Math.sin(Math.atan2(y, x) * 6) * 2.5;
      if (Math.abs(w) < 0.9) return clayD;
      if (Math.abs(w - 2.2) < 0.8) return clayL;
      return clay;
    });
    S.cyl(0, 0, 35, 43, 8, 6, clay);
    S.cyl(0, 0, 42, 45.5, 9, 9, clayL, (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x, y);
      return nz > 0.7 && r < 5.5 ? flat("#2a1018") : clayL;
    });
    const off = 3 + lift * 9;
    const h = [hd[0] * (18 + off), hd[1] * (18 + off), 22 + lift * 3];
    S.ell(h[0], h[1], h[2], 3, 6, 6.5, skin);
    for (let i = 0; i < 4; i++) S.chain([[h[0], h[1] + 1, h[2] - 3 + i * 3], [h[0] - 1.5, h[1] - 7, h[2] - 3 + i * 3.4]], 1.8, 1.6, skin);
    S.chain([[h[0], h[1] + 1, h[2] + 4], [h[0] - 2, h[1] - 3, h[2] + 10]], 2, 1.7, skin);
    S.rod([h[0] + 1, h[1] + 3, h[2] - 2], [h[0] + 3, h[1] + 10, h[2] - 8], 4, 4.4, skin);
    S.rod([h[0] + 3, h[1] + 10, h[2] - 8], [h[0] + 4, h[1] + 17, h[2] - 13], 5.6, 6, sleeve);
    S.rod([h[0] + 2.8, h[1] + 9, h[2] - 7.3], [h[0] + 3.2, h[1] + 11, h[2] - 8.7], 5.2, 5.2, cuff);
    if (k >= 8 && k < 22) {
      const u = (k - 8) / 14;
      for (let ring = 0; ring < 2; ring++) {
        const v = u - ring * 0.22;
        if (v < 0) continue;
        const r = 9 + v * 15;
        for (let i = 0; i < 72; i++) {
          if (v > 0.55 && i % 4 > 1) continue;
          const a = i / 72 * TAU;
          const p = [Math.cos(a) * r, Math.sin(a) * r, 49 + v * 6];
          S.dot(p, ring ? "#3c72d8" : "#62a4f4");
          S.dot(p, "#a8dcff", 0, -1);
        }
      }
    } else {
      S.spark([-4, 16, 34], k < 4 ? 2 : 1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return udu_pot_drum_iso;
}
]);
