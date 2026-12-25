window.pixelBatch("4861-iso",[
function(){
const filtration_setup_iso = (() => {
  // ろ過の実験　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 41, OY = 67, K = 0.776, TAU = Math.PI * 2;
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

  const base = ramp("#525c80"), pole = ramp("#b4bcd8", 0.45), clampC = ramp("#6c7498"), glass = ramp("#c4e4f8", 0.3), glassD = ramp("#78a8cc"), rim = ramp("#f4fcff", 0.25);
  const water = ramp("#6ccaf0", 0.35), paper = ramp("#fff8e8", 0.25), mud = ramp("#b07c40"), muddy = ramp("#d8b078", 0.35), grit = flat("#5c3818"), shine = flat("#ffffff"), mark = flat("#3c80a8");
  function build(f, t, S) {
    const drip = f % 12;
    S.box(2, -16, 2, 14, 9, 2, base);
    S.cyl(6, -18, 3, 68, 2, 2, pole);
    S.ell(6, -18, 68, 2.4, 2.4, 2.4, pole);
    S.box(6, -18, 39, 3.4, 3.4, 3, clampC);
    S.chain([[6, -16, 39], [1, -9, 39], [0, -8, 39]], 1.4, 1.4, clampC);
    // 下のビーカー
    S.cyl(0, 0, 0, 13, 11, 11, glass, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.hypot(x, y) > 9 ? rim : glassD;
      if (Math.abs(x - y * 0.35 + 6) < 0.8 && z > 3) return shine;
      if (x - y > 7 && x - y < 13 && z % 3.5 < 1 && z > 3) return mark;
      return z < 6 ? water : z < 7.5 ? rim : glass;
    });
    // 漏斗とろ紙
    S.cyl(0, 0, 22, 30, 1.8, 2.2, glass);
    S.cyl(0, 0, 29, 44, 2.6, 15, glass, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const r = Math.hypot(x, y);
        if (r > 13.2) return rim;
        if (r > 11) return paper;
        return r < 8 ? (((Math.round(x * 3 + y * 5) % 11) + 11) % 11 === 0 && (f % 16 < 8 || r < 5) ? grit : mud) : muddy;
      }
      if (Math.abs(x - y * 0.4 + 5) < 0.8) return shine;
      return z > 41 ? paper : z > 37 ? paper : z > 33 ? mud : glass;
    });
    // かき混ぜ棒と注ぐビーカー
    S.chain([[-3, 3, 44], [-10, 11, 68]], 1.1, 1.1, rim);
    S.xf(mul(Rz(-Math.PI / 4), Ry(0.95)), [0, 0, 0], [-14, 13, 58]);
    S.cyl(0, 0, -9, 9, 7.6, 7.6, glass, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.hypot(x, y) > 6 ? rim : muddy;
      if (z > 7.4) return rim;
      if (z < 1) return muddy;
      return x > 4 && z % 3.5 < 1 ? mark : glass;
    });
    S.xf(null);
    for (let i = 0; i <= 14; i++) {
      const u = i / 14, p = [-7 + u * 5, 8 - u * 6, 57 - u * 12 - u * u * 1];
      const c = (((i - f) % 4) + 4) % 4 === 0 ? "#f0d4a0" : "#b07c40";
      S.fx(p, c); S.fx(p, c, 0, 1);
    }
    if (drip < 6) {
      const z = 20 - drip * drip * 0.3;
      S.ell(0, 0, z, 1.6, 1.6, 2.4, water);
      S.line([0, 0, z + 1], [0, 0, z + 2], "#ffffff", 12);
      S.fx([0, 11, z], "#5cc0f4", 11, -5); S.fx([11, 0, z - 4], "#dff6ff", -13, 0);
      for (const [dx, dy, c] of [[0, 0, "#2a7cc4"], [0, -1, "#8fe4ff"], [0, -2, "#ffffff"]]) S.fx([0, 0, z], c, dx, dy);
    } else if (drip < 10) {
      const r = (drip - 5) * 2.2;
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) S.fx([dx * r, -dx * r, 13], "#ffffff", dx, dy);
    }
    if (drip >= 9) S.fx([0, 0, 21], "#5cc0f4");
    S.spark([16, -4, 16], f % 24 < 12 ? 1 : 2, "#8fe4ff");
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return filtration_setup_iso;
},
function(){
const pacemaker_device_iso = (() => {
  // 心臓ペースメーカー　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 44, OY = 45, K = 0.593, TAU = Math.PI * 2;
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

  const steel = ramp("#a8b4d4", 0.5), steelTop = ramp("#c4d0e8", 0.45), head = ramp("#90d0e4", 0.4), port = ramp("#98a4c4"), screen = ramp("#0c3438", 0.3), gridC = flat("#14504c"), trace = flat("#40f0a0"), traceHi = flat("#e8fff4");
  const lampOn = ramp("#ff5468", 0.35), lampOff = ramp("#98243c"), white = ramp("#f4f0e4", 0.3), bluew = ramp("#8cc4f8", 0.4), ink = flat("#2a2448");
  function oval(rx, ry, cx) { const p = []; for (let i = 0; i < 24; i++) { const a = i * TAU / 24, c = Math.cos(a), s = Math.sin(a); p.push([cx + Math.sign(c) * Math.pow(Math.abs(c), 0.8) * rx, Math.sign(s) * Math.pow(Math.abs(s), 0.8) * ry]); } return p; }
  function build(f, t, S) {
    const beat = f % 24, pulse = beat < 3 ? 2 : beat < 6 ? 1 : 0;
    const ecg = p => p < 6 ? 0 : p < 8 ? 2 : p < 9 ? 0 : p < 11 ? 7 : p < 13 ? -3 : p < 15 ? 0 : p < 19 ? 2 : 0;
    S.vpr(0, 3, oval(20, 20, 4), steel);
    S.vpr(3, 9, oval(22, 22, 4), steel);
    S.vpr(9, 11, oval(20, 20, 4), steelTop, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return steelTop;
      // 画面に波形を描く（a が横、b が縦）
      const a = (x - 8 - y) * 0.707, b = (x - 8 + y) * 0.707;
      if (Math.abs(a) < 15 && Math.abs(b) < 9) {
        const u = Math.round(a + 15), v = -b + 2;
        const y0 = ecg((u + f) % 24), y1 = ecg((u + f + 23) % 24);
        if (v >= Math.min(y0, y1) - 0.8 && v <= Math.max(y0, y1) + 0.8) return u > 24 ? traceHi : trace;
        return (Math.round(a) % 5 === 0 || Math.round(b) % 5 === 0) ? gridC : screen;
      }
      return Math.abs(a) < 16.2 && Math.abs(b) < 10.2 ? ink : steelTop;
    });
    S.vpr(1, 12, [[-26, -13], [-17, -15], [-14, -12], [-14, 12], [-17, 15], [-26, 13]], head);
    for (const y of [-7, 7]) { S.cyl(-20, y, 12, 13.6, 3, 3, port); S.dot([-20, y, 14], "#2a2448", 0, 0, 4); }
    const leads = [
      [[-24, -9, 8], [-42, -16, 4], [-30, -40, 2], [-2, -33, 2], white, "#f4f0e4"],
      [[-24, 9, 8], [-44, 14, 4], [-36, 40, 2], [-6, 33, 2], bluew, "#8cc4f8"]
    ];
    for (const [a, b, c, d, m] of leads) {
      const at = u => { const v = 1 - u; return [0, 1, 2].map(i => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]); };
      const pts = []; for (let i = 0; i <= 16; i++) pts.push(at(i / 16));
      S.chain(pts, 1.5, 1.5, m);
      S.chain([d, [d[0] + 6, d[1], 2]], 2.6, 2.6, port);
      S.chain([[d[0] + 8, d[1], 2], [d[0] + 12, d[1], 2]], 1, 0.8, steelTop);
      if (beat < 18) { const p = at(beat / 18); S.spark([p[0], p[1], p[2] + 2], 1, "#58f8c0"); }
    }
    S.ell(-6, -4, 12, 4.6, 4.6, 3.4, pulse ? lampOn : lampOff);
    if (pulse === 2) S.spark([-6, -4, 17], 3, "#ff8090");
    if (pulse === 1) S.spark([-6, -4, 17], 1, "#ffb0b8");
    if (beat < 8) {
      const r = 27 + beat * 0.9;
      for (let a = -0.5; a <= 0.5; a += 0.06) for (const q of [-Math.PI / 4, Math.PI * 0.75]) S.fx([4 + Math.cos(q + a) * r, Math.sin(q + a) * r, 6], "#ff6880");
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return pacemaker_device_iso;
},
function(){
const bump_on_head_iso = (() => {
  // たんこぶ　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 63, K = 0.801, TAU = Math.PI * 2;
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

  const skin = ramp("#ffc49c", 0.35), skinD = ramp("#e89c78", 0.4), hair = [C("#140c20"), C("#201732"), C("#33264c"), C("#4c3c6c"), C("#8c78b8")];
  const bump = ramp("#ff84a0", 0.42), tapeC = ramp("#fff4dc", 0.3), ink = flat("#2a1828"), cheek = flat("#ff7c80"), lips = flat("#8c2438"), tongue = flat("#ff7888");
  const tearC = ramp("#5cc4f8", 0.4);
  function build(f, t, S) {
    const sw = [0, 0, 1, 2, 3, 3, 2, 1, 0, 0, 0, 0][Math.floor(f / 2) % 12];
    const star = (k) => {
      const a = t * TAU + k * TAU / 3, p = [Math.cos(a) * 25, Math.sin(a) * 25, 45];
      S.stamp(p, ["....a....", "...awa...", "aaawaaaaa", ".aaaaaaa.", "..aabaa..", ".abb.bba.", ".b.....b."], { a: "#ffee60", w: "#ffffff", b: "#ffc018" });
    };
    S.xf(mul(Rz(Math.PI * 0.3), Ry(-0.3)), [0, 0, 18]);
    for (const s of [-1, 1]) S.ell(0, s * 19, 16, 4, 4, 5.6, skinD);
    const open = sw > 1;
    S.ell(0, 0, 18, 19, 20, 17, skin, (x, y, z) => {
      if (x < 8) return skin;
      const ay = Math.abs(y), v = z - 19.5;
      // ＞＜の目
      if (ay > 4 && ay < 11 && v > -4 && v < 4 && Math.abs(Math.abs(v) - (ay - 4.5) * 0.6) < 0.9) return ink;
      if (ay > 9 && ay < 14 && v > -8 && v < -5) return cheek;
      if (open) { const m = Math.hypot(y / 4, (v + 10) / 3); if (m < 1) return v < -10.5 ? tongue : lips; }
      else if (ay < 6 && Math.abs(v + 9 - Math.abs(((y + 6) % 4) - 2) * 1.1 + 1) < 0.8) return lips;
      return skin;
    });
    S.ell(-1.5, 0, 20, 21, 22, 18.5, hair, (x, y, z) => {
      const fringe = 28.5 - Math.abs(((y + 40) % 9) - 4.5) * 0.9;
      if (x > 6 && z < fringe && Math.abs(y) < 18) return null;
      if (z < 14 + Math.max(0, x) * 0.4) return null;
      if (x > -2 && z < 19 && Math.abs(y) > 17) return null;
      return hair;
    });
    S.xf(null);
    const bz = 40 + sw * 0.8, r = 9 + sw * 0.8;
    S.sharp(1);
    S.ell(0, 0, bz, r, r, r * 0.95, bump);
    const cross = (x, y, z) => (Math.abs(x) < 2.2 || Math.abs(y) < 2.2) && Math.hypot(x, y) < 7.5 && z > bz ? tapeC : null;
    S.ell(0, 0, bz, r + 0.5, r + 0.5, r * 0.95 + 0.6, tapeC, cross);
    S.sharp();
    const tear = f % 24;
    S.ell(3, 22, 17 - tear * 0.45, 2.2, 2.2, 3.4, tearC);
    S.dot([3, 22, 19 - tear * 0.45], "#c8f0ff", -1, 0, 8);
    for (let k = 0; k < 3; k++) star(k);
    if (sw === 3) for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 0], [1, 0]]) for (let d = 11; d < 15; d++) S.fx([0, 0, bz], "#ff4868", dx * d, dy ? -(d - 6) : 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return bump_on_head_iso;
},
function(){
const kick_the_can_iso = (() => {
  // 缶けり　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 44, OY = 56, K = 0.688, TAU = Math.PI * 2;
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

  const dirt = ramp("#cca470", 0.4), soil = ramp("#8c6440"), chalk = flat("#fff8e8"), pebble = ramp("#b08858"), shadowC = flat("#9c7448"), dust = ramp("#f4e8cc", 0.3);
  const canRed = ramp("#e82c30", 0.45), canCream = ramp("#f8ecd4", 0.3), silver = ramp("#c0c8e0", 0.45), hole = flat("#3c3450");
  const jeans = ramp("#2c4c8c"), sock = ramp("#f4f4f8", 0.3), shoe = ramp("#2c84cc"), sole = ramp("#f8f8ff", 0.3);
  function build(f, t, S) {
    const u = f < 8 ? 0 : f < 40 ? (f - 8) / 32 : 0;
    const wob = f >= 40 && f < 46 ? [0.3, -0.22, 0.14, -0.08, 0.04, 0][f - 40] : 0;
    const slide = Math.sin(u * TAU) * 6, H = 4 * u * (1 - u);
    const ox = slide, oy = -slide;
    S.cyl(0, 0, 0, 5, 30, 30, soil, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > 3.5 ? dirt : soil;
      const r = Math.hypot(x, y);
      if (r > 19.5 && r < 22) return chalk;
      if (u > 0 && Math.hypot(x - ox, y - oy) < 9 - 4 * Math.sin(u * Math.PI)) return shadowC;
      return dirt;
    });
    for (const [x, y] of [[-24, 6], [8, 24], [22, -12], [-10, -20], [20, 16]]) S.ell(x, y, 5, 2.4, 2, 1.6, pebble);
    const spin = mul(Rz(-Math.PI / 4), Ry(u * TAU * 2 + wob));
    S.xf(spin, [0, 0, 0], [ox, oy, 15 + H * 38]);
    S.cyl(0, 0, -10, 10, 7.5, 7.5, canRed, (x, y, z, nx, ny, nz) => {
      if (Math.abs(nz) > 0.5) {
        const r = Math.hypot(x, y);
        if (nz > 0 && Math.hypot(x - 2.5, y - 1) < 2) return hole;
        return r > 5.6 ? silver : r > 4.6 ? canCream : silver;
      }
      if (Math.abs(z) > 7.6) return silver;
      return Math.abs(z) < 3 ? canCream : canRed;
    });
    S.xf(null);
    const kick = f >= 3 && f < 8 ? (f - 2) / 5 : f >= 8 && f < 16 ? 1 - (f - 8) / 8 : 0;
    const fx = -10 + kick * 8, fy = 22 - kick * 12, fz = 9 + kick * 4;
    S.chain([[fx - 9, fy + 7, fz + 24], [fx - 2, fy + 2, fz + 6]], 4.6, 3.8, jeans);
    S.chain([[fx - 2, fy + 2, fz + 6], [fx - 1, fy + 1, fz + 3]], 3.2, 3.2, sock);
    S.xf(Rz(-Math.PI / 4), [0, 0, 0], [fx, fy, fz]);
    S.ell(2, 0, 0, 8, 4.6, 4, shoe);
    S.box(1, 0, -3.4, 7, 4.4, 1.2, sole);
    S.ell(8, 0, -1, 3.2, 3.8, 2.8, sole);
    S.xf(null);
    if (f >= 7 && f < 12) {
      const p = [-4, 4, 14];
      S.spark(p, 5 - (f - 7), "#ffe030");
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1]]) { const d = f - 3; S.fx(p, "#ffffff", a * d, b * d); S.fx(p, "#ffe030", a * (d + 1), b * (d + 1)); }
    }
    if (u > 0.08 && u < 0.92) for (let k = 1; k <= 5; k++) {
      const v = u - k * 0.035;
      if (v <= 0) continue;
      const sl = Math.sin(v * TAU) * 6, p = [sl, -sl, 15 + 4 * v * (1 - v) * 38], c = k < 3 ? "#ffffff" : "#8cc8f0";
      S.fx(p, c, -10, 2); S.fx(p, c, 10, -1);
    }
    if (f >= 40 && f < 47) {
      const d = f - 40;
      for (const s of [-1, 1]) S.ell(s * (11 + d * 1.5), -s * (11 + d * 1.5), 7 + d * 0.5, 4 - d * 0.4, 4 - d * 0.4, 3 - d * 0.3, dust);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return kick_the_can_iso;
},
function(){
const tabletop_smoker_iso = (() => {
  // 卓上燻製器　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 43, OY = 53, K = 0.667, TAU = Math.PI * 2;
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

  const wood = ramp("#b87844", 0.45), woodIn = ramp("#c88c50", 0.4), groove = ramp("#a46838"), wire = ramp("#c4cce4"), cheese = ramp("#ffcc38", 0.4), holeC = flat("#d88c10"), egg = ramp("#dc9c4c");
  const gun = ramp("#7c88ac"), gunTop = ramp("#d8e0f4", 0.35), ember = flat("#ff8020"), tube = ramp("#6c7494"), tubeHi = ramp("#a4acc8"), knob = ramp("#b87844");
  function build(f, t, S) {
    const lift = f < 24 ? 0 : f < 32 ? (f - 24) : f < 40 ? 8 : 8 - (f - 40);
    const fill = f < 24 ? 0.3 + f / 34 : f < 40 ? 1 - (f - 24) / 18 : 0.12 + (f - 40) / 45;
    S.cyl(0, 0, 0, 7, 29, 29, wood, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return wood;
      const r = Math.hypot(x, y);
      return r > 26 ? wood : r > 24 ? groove : woodIn;
    });
    for (let k = -18; k <= 18; k += 6) S.chain([[k, -Math.sqrt(22 * 22 - k * k), 12], [k, Math.sqrt(22 * 22 - k * k), 12]], 0.8, 0.8, wire);
    for (const k of [-14, 14]) S.box(k, 0, 9.5, 1, 1, 2.5, wire);
    S.box(-4, -5, 18, 8, 7, 5, cheese, (x, y, z, nx, ny, nz) => {
      for (const [a, b, c, r] of [[-7, 2, 19, 2], [-1, 2, 17, 1.6], [4, -8, 20, 1.8], [-6, -6, 23, 1.8], [0, -2, 23, 1.4], [4, -3, 16, 1.4]])
        if (Math.hypot(x - a, y - b, z - c) < r) return holeC;
      return cheese;
    });
    S.ell(8, 7, 19, 6, 6, 7.4, egg);
    S.dot([9, 8, 27], "#ffffff", -1, 1, 4); S.dot([9, 8, 27], "#ffffff", 0, 0, 4);
    const puff = [[-14, 6, 15], [12, -10, 16], [-2, 14, 15], [-12, -8, 24], [6, -4, 25], [-4, 2, 26], [-6, 14, 21], [15, 4, 19]];
    const n = Math.round(Math.min(1, fill) * puff.length);
    const blob = (p, rx, ry, thin) => {
      const c = proj(p);
      for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) {
        const d = i * i / (rx * rx + 1) + j * j / (ry * ry + 1);
        if (d <= 1 && (!thin || d < 0.25 || (c[0] + i + c[1] + j) % 2 === 0)) late.push([c[0] + i, c[1] + j, C(j < 0 ? "#ffffff" : d > 0.6 ? "#c0c4dc" : "#e4e8f4")]);
      }
    };
    for (let k = 0; k < n; k++) {
      const [x, y, z] = puff[k], a = t * TAU * 3 + k * 1.7;
      blob([x + Math.cos(a) * 1.6, y, z + 6 + Math.sin(a) * 1.4], 7, 4, true);
    }
    // ガラス蓋
    const R = 26, z0 = 9 + lift * 1.5, pt = (a, el) => [Math.cos(a) * R * Math.cos(el), Math.sin(a) * R * Math.cos(el), z0 + Math.sin(el) * R * 1.12];
    for (let i = 0; i < 96; i++) {
      const a = i * TAU / 96, b = (i + 1) * TAU / 96;
      S.fline(pt(a, 0), pt(b, 0), Math.cos(a - Math.PI / 4) > 0 ? "#e8fbff" : "#9cd4ec");
    }
    const cx = OX, cy = OY - K * z0, rx = K * R * 1.414, ry = K * R * 1.5;
    for (let i = 0; i <= 90; i++) {
      const a = Math.PI + i * Math.PI / 90;
      late.push([Math.round(cx + Math.cos(a) * rx - 0.5), Math.round(cy + Math.sin(a) * ry - 0.5), C(a < 4.4 ? "#f0fcff" : "#5ca8cc")]);
    }
    for (let a = 3.5; a < 4.35; a += 0.04) late.push([Math.round(cx + Math.cos(a) * rx * 0.83), Math.round(cy + Math.sin(a) * ry * 0.83), C("#ffffff")]);
    S.ell(0, 0, z0 + R * 1.12 + 3, 4.6, 4.6, 3.6, knob);
    S.cyl(0, 0, z0 + R * 1.12 - 1, z0 + R * 1.12 + 2, 2.6, 2.6, wire);
    // 燻煙器と管
    S.cyl(-10, 34, 0, 18, 7, 7, gun, (x, y, z, nx, ny, nz) => (nz > 0.5 || z > 16 ? gunTop : z > 5 && z < 11 && x + 10 > 2 ? ember : gun));
    S.dot([-4, 39, 9], f % 8 < 4 ? "#fff0a0" : "#ffc040", 0, 0, 6);
    const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push([-10 + u * 4, 34 - u * 13, 19 + Math.sin(u * Math.PI) * 11 - u * 5]); }
    for (let i = 0; i < 14; i++) S.chain([pts[i], pts[i + 1]], 1.6, 1.6, i % 3 ? tube : tubeHi);
    if (lift > 2) for (let k = 0; k < 6; k++) {
      const d = (f + k * 5) % 16, a = k * TAU / 6 + 0.4;
      const r = d < 6 ? 3 : d < 11 ? 2 : 1;
      blob([Math.cos(a) * (27 + d * 0.3), Math.sin(a) * (27 + d * 0.3), 13 + d * 1.5], r, r > 1 ? r - 1 : 1, false);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tabletop_smoker_iso;
},
function(){
const sugarcane_juice_iso = (() => {
  // サトウキビジュース　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 62, K = 0.639, TAU = Math.PI * 2;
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

  const red = ramp("#d84840", 0.45), steel = ramp("#b8c4e0", 0.5), steelD = ramp("#6c789c"), cane = ramp("#98c440"), caneHi = ramp("#c8e868", 0.35), node = ramp("#3c6420"), pith = ramp("#e8f4b0", 0.3), leaf = ramp("#58b840");
  const juice = ramp("#c0e468", 0.35), glass = ramp("#e8fbf0", 0.3), rim = flat("#ffffff"), woodH = ramp("#c88c50"), straw = ramp("#ff6888", 0.35), shaft = ramp("#545c80");
  function build(f, t, S) {
    const turn = t * TAU * 3;
    S.box(-1, -1, 2, 22, 16, 2, red);
    // 背後のサトウキビ
    [[-21, -12, 62], [-13, -17, 54]].forEach(([x, y, h], k) => {
      S.cyl(x, y, 4, h, 3, 2.7, cane, (lx, ly, z) => ((Math.floor(z) + k * 4) % 11 === 0 ? node : (Math.floor(z) + k * 4) % 11 === 1 ? caneHi : cane));
      S.chain([[x, y, h], [x + 5, y - 1, h + 5], [x + 9, y - 1, h + 3]], 1.8, 0.7, leaf);
      S.chain([[x, y, h], [x - 3, y + 2, h + 7]], 1.5, 0.6, leaf);
    });
    S.box(-1, -13, 27, 8, 2, 23, red);
    S.box(-1, -10, 49, 8, 5, 2.4, red);
    // 回るローラー
    for (const [z, d] of [[38, 1], [20, -1]]) {
      S.disc(1, -11, 4, -1, z, 8.6, steel, (x, y, lz, nx, ny, nz) => {
        const a = Math.atan2(lz - z, x + 1) * d - turn, r = Math.hypot(x + 1, lz - z);
        const stripe = (((a / TAU * 5) % 1) + 1) % 1 < 0.32;
        if (ny > 0.5) return r < 2.4 ? shaft : r > 6.6 ? steelD : stripe ? steelD : steel;
        return stripe ? steelD : steel;
      });
    }
    // 搾られる茎
    S.chain([[-28, -2, 29], [-8, -2, 29]], 3.4, 3.4, cane, (x) => { const u = (((Math.floor(x - f / 2)) % 8) + 8) % 8; return u === 0 ? node : u === 1 ? caneHi : cane; });
    S.ell(-28, -2, 29, 1.8, 3.4, 3.4, pith);
    // 手回しハンドル
    const hx = -1 + Math.cos(turn) * 13, hz = 38 + Math.sin(turn) * 13;
    S.sharp(2);
    const crank = ramp("#3c4260", 0.45);
    S.disc(1, 5, 7, -1, 38, 3.2, crank);
    S.chain([[-1, 8, 38], [hx, 8, hz]], 1.8, 1.8, crank);
    S.chain([[hx, 8, hz], [hx, 15, hz]], 3, 3, woodH);
    // 受け皿とコップ
    S.xpr(4, 10, [[-8, 9], [6, 9], [6, 11], [-8, 11]], steel);
    S.chain([[7, 4, 11], [14, 9, 19]], 1.6, 1.6, steelD);
    S.cyl(16, 10, 4, 18, 6.6, 8.4, glass, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.hypot(x - 16, y - 10) > 6.6 ? rim : juice;
      if (Math.abs((x - 16) - (y - 10) + 7) < 0.9) return rim;
      return z > 15.5 ? glass : z > 13.5 ? pith : juice;
    });
    S.chain([[15, 11, 14], [21, 9, 29]], 1, 1, straw);
    const dr = f % 8;
    for (let k = 0; k < 2; k++) {
      const z = 20 - ((dr + k * 4) % 8) * 0.4;
      if (z > 18) { S.fx([15, 9, z], "#f4ffc8"); S.fx([15, 9, z], "#a8d840", 0, 1); }
    }
    S.spark([22, 2, 14], f % 24 < 12 ? 2 : 1, "#d8f488");
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return sugarcane_juice_iso;
},
function(){
const tsumami_zaiku_iso = (() => {
  // つまみ細工の髪飾り　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 35, OY = 63, K = 0.817, TAU = Math.PI * 2;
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

  const pink = ramp("#ff98b8", 0.45), pinkHi = ramp("#ffc4d8", 0.4), pinkD = ramp("#e86c98", 0.45), crim = ramp("#d82c40", 0.45), crimD = ramp("#a81834", 0.45), crimHi = ramp("#f45c5c", 0.4), gold = ramp("#ffd448", 0.45), goldD = ramp("#e8b838"), leaf = ramp("#3c9c60");
  function build(f, t, S) {
    const tilt = mul(mul(Rz(Math.PI / 4), Ry(0.42)), Rz(-Math.PI / 4));
    const flower = (cx, cy, cz, n, l, w, rot, a, b, core) => {
      for (let k = 0; k < n; k++) {
        const q = rot + k * TAU / n;
        S.xf(mul(tilt, mul(Rz(q), Ry(-0.24))), [0, 0, 0], [cx, cy, cz]);
        S.ell(l * 0.52, 0, 0, l * 0.52, w, 2.6, k % 2 ? a : b, (x, y) => (Math.abs(y) < 0.7 && x > l * 0.34 ? (a === crim ? crimD : pinkD) : k % 2 ? a : b));
      }
      S.xf(tilt, [0, 0, 0], [cx, cy, cz]);
      S.ell(0, 0, 2.6, core, core, core * 0.7, gold);
      for (let k = 0; k < 6; k++) S.dot([Math.cos(k * TAU / 6) * core * 0.55, Math.sin(k * TAU / 6) * core * 0.55, 2.6 + core * 0.7], "#fff8d0", 0, 0, 4);
      S.xf(null);
    };
    S.chain([[-2, -6, 38], [8, -34, 44]], 1.7, 1, goldD);
    S.ell(8.5, -35, 44.5, 3, 3, 3, gold);
    S.sharp(2);
    for (const [x, y, z, q] of [[-18, -5, 37, 3.6], [-4, 19, 36, 1.7], [15, -16, 36, -0.7]]) {
      S.xf(mul(tilt, Rz(q)), [0, 0, 0], [x, y, z]);
      S.ell(0, 0, 0, 9, 4.6, 1.4, leaf);
      S.line([-6, 0, 2], [7, 0, 2], "#90e0a0", 2);
      S.xf(null);
    }
    // 下がり房
    [[6, 15, 5, 0], [14, 10, 4, 1], [18, 1, 5, 2]].forEach(([x, y, n, k]) => {
      const sway = d => Math.sin(t * TAU * 2 - d * 0.55 + k * 0.8) * d * 0.45;
      const z0 = 37 - (k === 1 ? 3 : 0);
      for (let d = 1; d <= n; d++) {
        const s = sway(d), m = d % 2 ? pink : pinkHi;
        S.ell(x + s, y - s, z0 - d * 5.4, 2.6, 2.6, 3.1, m);
      }
      const s = sway(n + 1);
      S.ell(x + s, y - s, z0 - (n + 1) * 5.4, 2.4, 2.4, 3, gold);
      S.line([x, y, z0], [x + sway(n), y - sway(n), z0 - n * 5.4], "#a86c08", 0);
      if ((Math.floor(f / 4) + k) % 3 === 0) S.spark([x + s, y - s, z0 - (n + 1) * 5.4], 1, "#ffe466", "#ffffff", 4, -1);
    });
    flower(12, -12, 40, 8, 13, 4.6, 0.4, crim, crimHi, 3.2);
    flower(-5, 3, 43, 8, 18, 6.6, 0.05, pink, pinkHi, 5);
    flower(-5, 3, 47, 6, 9.5, 4.2, 0.5, crim, crimHi, 3.6);
    flower(-13, -14, 41, 5, 9, 4, -0.3, pink, pinkHi, 2.6);
    const g = Math.floor(f / 8) % 6;
    const spots = [[-18, -2, 50], [20, -20, 46], [-12, -20, 48], [-14, 16, 46], [-2, -4, 54], [16, 2, 44]];
    S.spark(spots[g], (f % 8) < 4 ? 2 : 1, "#fff4c0");
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tsumami_zaiku_iso;
},
function(){
const kairanban_iso = (() => {
  // 回覧板　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 50, K = 0.595, TAU = Math.PI * 2;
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

  const board = ramp("#35945a", 0.45), sheets = ramp("#c4c8dc", 0.35), paper = ramp("#fbf8ee", 0.22), page2 = ramp("#e8e8f4", 0.25), head = flat("#5c6888"), rule = flat("#a8b0c8"), stampR = flat("#e0283c"), stampW = flat("#fff0ec"), steel = ramp("#c4d0e8", 0.45), steelD = ramp("#6c789c");
  function build(f, t, S) {
    const count = f < 36 ? 1 + Math.floor(f / 6) : 0;
    const flip = f < 36 ? 0 : (f - 35) / 13;
    S.vpr(0, 5, [[-25, -31], [-23, -33], [23, -33], [25, -31], [25, 30], [23, 32], [-23, 32], [-25, 30]], board);
    S.box(1, 3, 6, 20, 26, 1.2, sheets);
    const page = stamps => (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return page2;
      if (y > -19 && y < -14 && x > -16 && x < 9) return head;
      for (const [a, w] of [[-10, 32], [-4, 24]]) if (Math.abs(y - a) < 1.3 && x > -16 && x < -16 + w) return rule;
      for (let i = 0; i < 6; i++) {
        const cx = -13 + (i % 3) * 13, cy = 8 + Math.floor(i / 3) * 14;
        const dx = x - cx, dy = y - cy;
        if (Math.abs(dx) > 6.5 || Math.abs(dy) > 7) continue;
        if (i < stamps) {
          const r = Math.hypot(dx, dy), pop = i === stamps - 1 && f % 6 < 2 ? 0.8 : 0;
          if (r < 6 + pop) return r > 3.6 ? stampR : (Math.abs(dx) < 1.2 || Math.abs(dy) < 1.2) ? stampR : stampW;
        }
      }
      return paper;
    };
    S.box(0, 2, 7.8, 20, 26, 0.8, paper, page(count));
    if (flip > 0 && flip < 0.95) {
      const half = 26 * (1 - flip * 0.6);
      const a = flip * Math.PI * 0.7;
      S.xf(Rx(a), [0, -24, 9.4], [0, -24, 9.4]);
      S.box(0, half - 24, 9.4, 20, half, 0.6, paper, (x, y, z, nx, ny, nz) => (nz > 0.5 ? page(6)(x, y, z, nx, ny, nz) : page2));
      S.xf(null);
    }
    S.box(0, -25, 11, 14, 5, 2.6, steel);
    S.disc(0, -8, 8, -27, 13, 4, steelD);
    S.disc(0, -6, 6, -27, 14.2, 2.2, steel);
    for (const x of [-9, 9]) S.cyl(x, -23, 13, 14.4, 1.8, 1.8, steelD);
    if (count > 0 && f % 6 < 3) {
      const i = count - 1, cx = -13 + (i % 3) * 13, cy = 8 + Math.floor(i / 3) * 14;
      S.spark([cx + 3, cy - 4, 11], 2, "#ffd838");
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return kairanban_iso;
},
function(){
const boxing_gong_iso = (() => {
  // 試合開始のゴング　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 42, OY = 58, K = 0.629, TAU = Math.PI * 2;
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

  const red = ramp("#c82c34", 0.45), brass = ramp("#e8ac24", 0.55), brassHi = ramp("#ffd84c", 0.45), brassD = ramp("#b87c14", 0.5), trim = ramp("#d89c20"), handle = ramp("#c8844c"), head = ramp("#646c8c"), pad = ramp("#c88c50");
  function build(f, t, S) {
    const h = f % 24, since = h >= 8 ? h - 8 : h + 16;
    const vib = since < 10 ? [2, -2, 1, -1, 1, -1, 1, 0, 0, 0][since] : 0;
    S.box(-2, -3, 3, 20, 14, 3, red);
    S.box(-2, -3, 7, 14, 9, 1.4, trim);
    S.box(-2, -6, 18, 5, 4, 11, red);
    const cx = -2 + vib * 0.7, cz = 48;
    S.disc(1, -6, -1, cx, cz, 24, brassD);
    const rings = (x, y, z) => {
      const r = Math.hypot(x - cx, z - cz);
      if ((r > 14.5 && r < 16) || (r > 8.4 && r < 9.6)) return brassD;
      if (r > 16 && r < 17.4) return brassHi;
      return brass;
    };
    S.ell(cx, -1, cz, 20, 7.5, 20, brass, rings);
    S.ell(cx, 6, cz, 7, 5, 7, brassHi);
    S.dot([cx - 2.5, 11, cz + 3], "#ffffff", 0, 0, 8); S.dot([cx - 2.5, 11, cz + 3], "#ffffff", 1, -1, 8);
    for (let k = 0; k < 4; k++) { const a = 0.78 + k * TAU / 4; S.ell(cx + Math.cos(a) * 21.5, -0.5, cz + Math.sin(a) * 21.5, 1.8, 1.8, 1.8, brassHi); }
    // 槌
    const open = h >= 4 && h < 8 ? 1 - (h - 3) / 5 : h === 8 || h === 9 ? 0 : h > 9 ? Math.min(1, (h - 9) / 5) : 1;
    const m = [12 + open * 17 + vib * 0.3, 12 + open * 4, 40 - open * 8];
    S.sharp(2);
    S.chain([m, [m[0] + 14 - open * 2, m[1] + 8, m[2] - 22 + open * 2]], 1.8, 2.3, handle);
    S.chain([[m[0], m[1] - 4, m[2] + 1], [m[0], m[1] + 4, m[2] - 1]], 4.6, 4.6, head);
    S.ell(m[0], m[1] - 5.4, m[2] + 1.4, 3.8, 2.6, 3.8, pad);
    if (since < 3) S.spark([12, 8, 41], 5 - since, "#fff060");
    if (since < 14) for (let k = 0; k < 2; k++) {
      const r = 26 + since * 0.9 - k * 4;
      if (r < 26) continue;
      for (let a = -0.45; a <= 0.45; a += 0.03) for (const q of [Math.PI, Math.PI * 0.32]) S.fx([cx + Math.cos(q + a) * r, 2, cz + Math.sin(q + a) * r], k ? "#f8c838" : "#ff8c20");
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return boxing_gong_iso;
},
function(){
const pinch_hanger_iso = (() => {
  // ピンチハンガー　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 58, K = 0.584, TAU = Math.PI * 2;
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

  const bar = ramp("#62c4f0", 0.45), hook = ramp("#62c4f0", 0.45), wire = "#8c9cc0";
  const SOCKS = [["#e83c54", "#fff0e8"], ["#f4a81c", "#7c4ca8"], ["#3c74d8", "#f4f8ff"], ["#3ca468", "#fff4a0"]].map(a => a.map(c => ramp(c, 0.42)));
  const CC = ["#f04868", "#ffb818", "#34b860", "#9058d8", "#ff7828"].map(c => ramp(c, 0.45));
  function build(f, t, S) {
    const th = 0.45 + 0.3 * Math.sin(t * TAU), ca = Math.cos(th), sa = Math.sin(th), z = 45;
    const P = (u, v) => [(u * ca - v * sa) * 21, (u * sa + v * ca) * 21, z];
    const corner = [P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)];
    for (let k = 0; k < 4; k++) S.chain([corner[k], corner[(k + 1) % 4]], 2, 2, bar);
    for (const c of corner) S.line([0, 0, 63], c, wire, 1);
    S.cyl(0, 0, 62, 66, 2.6, 2.6, hook);
    for (let a = -Math.PI * 0.2; a < Math.PI * 1.25; a += 0.14) S.ell(Math.cos(a) * 3.6, -Math.cos(a) * 3.6, 70 + Math.sin(a) * 4.6, 1.3, 1.3, 1.3, hook);
    const sock = (u, v, col, k) => {
      const p = P(u, v), sw = Math.sin(t * TAU * 2 + k * 1.4) * 2.4, side = k % 2 ? 1 : -1;
      const top = [p[0], p[1], z - 9], heel = [p[0] + sw * 0.5, p[1] - sw * 0.5, z - 30], toe = [heel[0] + side * 9 + sw * 0.4, heel[1] - side * 4, z - 36];
      const stripe = (x, y, lz) => (((Math.floor((z - 9 - lz) / 4.4) % 3) + 3) % 3 === 1 ? col[1] : col[0]);
      S.line(p, top, "#c4d0e8", 1);
      for (let i = 0; i < 10; i++) {
        const a = [top[0] + (heel[0] - top[0]) * i / 10, top[1] + (heel[1] - top[1]) * i / 10, top[2] + (heel[2] - top[2]) * i / 10];
        S.ell(a[0], a[1], a[2], 4.8, 4.8, 3.2, col[0], stripe);
      }
      S.chain([heel, toe], 4.8, 4, col[0]);
      S.ell(toe[0], toe[1], toe[2], 4.3, 4.3, 4, col[1]);
      S.ell(heel[0] - side * 1.5, heel[1], heel[2] - 1, 3.6, 3.6, 3.2, col[1]);
      S.box(p[0], p[1], z - 7, 3, 3, 3.2, col[1]);
    };
    [[-0.62, -1], [0.62, -1], [-0.55, 1], [0.55, 1]].forEach(([u, v], k) => sock(u, v, SOCKS[k], k));
    [[0, -1], [-1, -0.35], [-1, 0.45], [1, -0.35], [1, 0.45], [0, 1], [-1, 1], [1, 1]].forEach(([u, v], k) => {
      const p = P(u, v), sw = Math.sin(t * TAU * 2 + k * 1.4) * 1.2, q = [p[0] + sw, p[1] - sw, z - 8];
      S.line(p, q, "#c4d0e8", 1);
      S.box(q[0], q[1], q[2], 2.2, 2.2, 4, CC[k % 5]);
    });
    for (let k = 0; k < 3; k++) {
      const x = (f + k * 16) % 48;
      if (k !== 1 || f % 24 < 16) for (let i = 0; i < 6; i++) S.fx([-8 + k * 8, 24 - k * 8, 16 - k * 6], "#8cc8e8", Math.round(x * 0.45) - 14 + i, Math.round(Math.sin(i * 0.8)));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return pinch_hanger_iso;
}
]);
