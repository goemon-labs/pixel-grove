window.pixelBatch("4451-iso",[
function(){
const ushanka_hat_iso = (() => {
  // ウシャンカ帽　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, DX = 0, DY = 3, TAU = Math.PI * 2;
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
  const ramps = {}, inks = {};
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function R(h) {
    if (!ramps[h]) { const b = rgb(h); ramps[h] = [mix(b, DARK, 0.55), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.58)].map(pack); }
    return ramps[h];
  }
  function C(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function F(h) { const c = C(h); return ramps["f" + h] || (ramps["f" + h] = [c, c, c, c, c]); }
  function noise(x, y) {
    let n = (Math.round(x) * 374761393 + Math.round(y) * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 7;
  }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, curB = 0;
  let K = 1, EDGE = 6;
  const OX = 40 + DX, OY = 56 + DY;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax=0:縦(z)方向 1:奥行き(y)方向 2:横(x)方向に伸びる凸多角柱
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [], n = P.length;
    const at = (u, v, w) => ax === 0 ? [u, v, w] : ax === 1 ? [u, w, v] : [w, u, v];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const v = at(ey, -ex, 0);
      pl.push(v[0], v[1], v[2], ey * p[0] - ex * p[1]);
    }
    const u = at(0, 0, 1);
    pl.push(u[0], u[1], u[2], a1, -u[0], -u[1], -u[2], -a0);
    const all = [];
    for (const p of P) all.push(at(p[0], p[1], a0), at(p[0], p[1], a1));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], p[j]); hi[j] = Math.max(hi[j], p[j]); }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // 以降の部品を pivot 中心に回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    bias(v) { curB = v || 0; }, // 重なりの前後を調整（ガラスの内側を見せるときなど）
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・持ち手・手足用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    proj(x, y, z) { // 立体の座標から画面上の位置を求める
      const w = world(x, y, z);
      return [Math.round(40 + K * (w[0] - w[1])), Math.round(56 + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    seg(a, b, color, lift) { // 奥行きを考慮する1pxの線
      over.push([1, world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), C(color), lift || 0]);
    },
    path(pts, color, lift) { for (let i = 1; i < pts.length; i++) S.seg(pts[i - 1], pts[i], color, lift); },
    d(x, y, color) { over.push([0, Math.round(x) + DX, Math.round(y) + DY, C(color)]); },
    l(x0, y0, x1, y1, color) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.d(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, color);
    },
    spark(x, y, r, color) {
      const c = color || "#ffc930";
      for (let k = 1; k <= r; k++) { const q = k === r ? c : "#ffffff"; S.d(x - k, y, q); S.d(x + k, y, q); S.d(x, y - k, q); S.d(x, y + k, q); }
      S.d(x, y, "#ffffff");
      if (r > 2) { S.d(x - 1, y - 1, c); S.d(x + 1, y + 1, c); S.d(x + 1, y - 1, c); S.d(x - 1, y + 1, c); }
    },
    steam(x, y, n, f, seed, amp) { // 立ちのぼる湯気
      for (let i = 0; i < n; i++) {
        const m = (((i - f + seed) % 16) + 16) % 16;
        if (m > 10) continue;
        const sx = x + Math.round((amp || 2) * Math.sin((i - f + seed) * TAU / 16)), sy = y - i;
        const thick = m > 1 && m < 9;
        S.d(sx, sy, "#ffffff"); S.d(sx + 1, sy, thick ? "#e4eaf7" : "#8f9bc0");
        if (thick) { S.d(sx - 1, sy, "#8f9bc0"); S.d(sx + 2, sy, "#8f9bc0"); }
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
      let A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      if (Math.abs(A) < 1e-9) A = 1e-9;
      const D = B * B - A * Cc;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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

  K = 0.76;
  function build(f, ph, S) {
    const fur = (h, hi, lo) => (x, y, z) => { const n = noise(x + z * 3, y - z); return R(n === 0 ? lo : n === 1 ? hi : h); };
    const brown = fur("#874826", "#ab6634", "#6a361f"), dark = fur("#6e3820", "#91502a", "#522818"), cream = fur("#e0bc88", "#f8dcae", "#bd9466");
    const flap = (Math.sin(ph * 2) + 1) / 2;
    const mul = (A, B) => [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => { const r = i / 3 | 0, c = i % 3; return A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]; });
    const Y = Rz(0.42), at = p => [Y[0] * p[0] + Y[1] * p[1] - p[0], Y[3] * p[0] + Y[4] * p[1] - p[1], 0]; // 少し手前へ向けて両耳を見せる
    // 左右の耳当て（外側へぱたぱた開く）
    for (const s of [-1, 1]) {
      S.xf(mul(Y, Rx(s * (0.1 + 0.36 * flap))), [0, s * 16, 22], at([0, s * 16, 22]));
      const y = s * 17;
      S.fpr(y - 2, y + 2, [[-9, 24], [9, 24], [9, 12], [5, 5], [0, 3], [-5, 5], [-9, 12]], R("#874826"), brown);
      S.fpr(y + s * 1.5, y + s * 3, [[-5.5, 19], [5.5, 19], [5.5, 12], [0, 7], [-5.5, 12]], R("#e0bc88"), cream);
      const sw = 2.5 * Math.sin(ph * 2 + s);
      S.chain([[0, y + s, 4], [sw * 0.5, y + s * 2, 0], [sw, y + s * 3, -4]], 1, 1, R("#d9ab78"));
      S.ell(sw, y + s * 3, -5, 2.4, 2.4, 2.4, R("#f2cf9c"));
      S.xf(null);
    }
    S.xf(Y);
    S.ell(0, 0, 26, 16.5, 16.5, 16, R("#874826"), brown);
    S.cyl(0, 0, 17, 26, 17.6, 17.2, R("#6e3820"), dark);
    // 前の折り返し毛皮
    S.spr(13.5, 19.5, [[-12, 19], [12, 19], [12, 30], [8, 36], [-8, 36], [-12, 30]], R("#e0bc88"), cream);
    S.ell(19.6, 0, 27, 1, 2.6, 2.6, R("#d02c38"));
    // てっぺんの結び紐
    for (const s of [-1, 1]) {
      const pts = [];
      for (let i = 0; i <= 10; i++) { const a = i * TAU / 10; pts.push([0, s * 4.5 * (1 - Math.cos(a)), 43 + 2.8 * Math.sin(a)]); }
      S.chain(pts, 1.2, 1.2, R("#d9ab78"));
      S.chain([[0, 0, 43], [s * 6 + 4, s * 3, 41], [s * 8 + 8, s * 3, 37]], 1, 1, R("#f2cf9c"));
    }
    S.ell(0, 0, 43, 2.6, 2.6, 2.4, R("#d9ab78"));
    S.xf(null);
    // 雪
    [[7, 2], [15, 20], [24, 34], [46, 8], [66, 26], [70, 40], [8, 40], [60, 45], [34, 30]].forEach(([x, y0], i) => {
      const y = 6 + ((y0 + f) % 48) * 1.3, sx = x + Math.round(2 * Math.sin(ph * 2 + i));
      S.d(sx, y, "#ffffff");
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) S.d(sx + a, y + b, i % 3 ? "#8fb6ee" : "#c4dcff");
    });
  }

  function render(f) {
    prims = []; over = []; curM = null; curT = null; curB = 0;
    build(f, f * TAU / N, S);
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
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + EDGE, o = oid[i];
        const edge = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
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
      if (q[0] === 0) {
        const x = q[1], y = q[2];
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[3];
      } else {
        const a = q[1], b = q[2];
        const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
        const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (let j = 0; j <= n; j++) {
          const k = j / n, x = Math.floor(ax + (bx - ax) * k), y = Math.floor(ay + (by - ay) * k);
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const i = y * size + x;
          const dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + q[4];
          if (!col[i] || dv >= dep[i] - 0.5) px[i] = q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return ushanka_hat_iso;
},
function(){
const kappogi_apron_iso = (() => {
  // 割烹着　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, DX = 2, DY = 11, TAU = Math.PI * 2;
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
  const ramps = {}, inks = {};
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function R(h) {
    if (!ramps[h]) { const b = rgb(h); ramps[h] = [mix(b, DARK, 0.55), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.58)].map(pack); }
    return ramps[h];
  }
  function C(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function F(h) { const c = C(h); return ramps["f" + h] || (ramps["f" + h] = [c, c, c, c, c]); }
  function noise(x, y) {
    let n = (Math.round(x) * 374761393 + Math.round(y) * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 7;
  }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, curB = 0;
  let K = 1, EDGE = 6;
  const OX = 40 + DX, OY = 56 + DY;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax=0:縦(z)方向 1:奥行き(y)方向 2:横(x)方向に伸びる凸多角柱
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [], n = P.length;
    const at = (u, v, w) => ax === 0 ? [u, v, w] : ax === 1 ? [u, w, v] : [w, u, v];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const v = at(ey, -ex, 0);
      pl.push(v[0], v[1], v[2], ey * p[0] - ex * p[1]);
    }
    const u = at(0, 0, 1);
    pl.push(u[0], u[1], u[2], a1, -u[0], -u[1], -u[2], -a0);
    const all = [];
    for (const p of P) all.push(at(p[0], p[1], a0), at(p[0], p[1], a1));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], p[j]); hi[j] = Math.max(hi[j], p[j]); }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // 以降の部品を pivot 中心に回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    bias(v) { curB = v || 0; }, // 重なりの前後を調整（ガラスの内側を見せるときなど）
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・持ち手・手足用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    proj(x, y, z) { // 立体の座標から画面上の位置を求める
      const w = world(x, y, z);
      return [Math.round(40 + K * (w[0] - w[1])), Math.round(56 + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    seg(a, b, color, lift) { // 奥行きを考慮する1pxの線
      over.push([1, world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), C(color), lift || 0]);
    },
    path(pts, color, lift) { for (let i = 1; i < pts.length; i++) S.seg(pts[i - 1], pts[i], color, lift); },
    d(x, y, color) { over.push([0, Math.round(x) + DX, Math.round(y) + DY, C(color)]); },
    l(x0, y0, x1, y1, color) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.d(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, color);
    },
    spark(x, y, r, color) {
      const c = color || "#ffc930";
      for (let k = 1; k <= r; k++) { const q = k === r ? c : "#ffffff"; S.d(x - k, y, q); S.d(x + k, y, q); S.d(x, y - k, q); S.d(x, y + k, q); }
      S.d(x, y, "#ffffff");
      if (r > 2) { S.d(x - 1, y - 1, c); S.d(x + 1, y + 1, c); S.d(x + 1, y - 1, c); S.d(x - 1, y + 1, c); }
    },
    steam(x, y, n, f, seed, amp) { // 立ちのぼる湯気
      for (let i = 0; i < n; i++) {
        const m = (((i - f + seed) % 16) + 16) % 16;
        if (m > 10) continue;
        const sx = x + Math.round((amp || 2) * Math.sin((i - f + seed) * TAU / 16)), sy = y - i;
        const thick = m > 1 && m < 9;
        S.d(sx, sy, "#ffffff"); S.d(sx + 1, sy, thick ? "#e4eaf7" : "#8f9bc0");
        if (thick) { S.d(sx - 1, sy, "#8f9bc0"); S.d(sx + 2, sy, "#8f9bc0"); }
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
      let A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      if (Math.abs(A) < 1e-9) A = 1e-9;
      const D = B * B - A * Cc;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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

  function build(f, ph, S) {
    const sw = Math.sin(ph) * 2, W = "#e8edf8", SH = "#b9c3dc";
    // 腰紐
    for (const s of [-1, 1]) {
      const w = 2 * Math.sin(ph * 2 + s);
      S.chain([[s * 10, 0, 22], [s * 18, -2, 18 + w], [s * 21 + w * 0.4, -3, 9 + w]], 1.8, 1.6, R("#dde4f2"));
    }
    // 袖（すぼまる長袖と袖口）
    for (const s of [-1, 1]) {
      S.chain([[s * 8, 0, 39], [s * 16, 1, 31], [s * 19, 3, 22]], 4.6, 5.4, R(W), 1.6);
      S.cyl(s * 19.5, 3.5, 15, 19, 2.8, 3.2, R("#cbd4ea"), (x, y) => R(Math.floor(Math.atan2(y - 3.5, x - s * 19.5) * 3) & 1 ? "#cbd4ea" : "#9aa6c8"));
    }
    // 身ごろ（裾がそよぐ）
    const body = (x, y, z, nx, ny) => {
      if (ny > 0.5) {
        if (z > 36 && Math.abs(x) < (z - 36) * 0.65) return R("#8793b8");
        if (z < 22 && (Math.abs(x - 6 - (22 - z) * sw * 0.06) < 0.8 || Math.abs(x + 6 - (22 - z) * sw * 0.06) < 0.8)) return R(SH);
      }
      return R(W);
    };
    S.fpr(-5, 5, [[-12 - sw, 2], [12 + sw, 2], [9, 26], [-9, 26]], R(W), body);
    S.fpr(-4.5, 4.5, [[-9, 25], [9, 25], [11, 38], [6, 43], [-6, 43], [-11, 38]], R(W), body);
    S.box(0, 0, 24.5, 10, 5.6, 1.8, R("#cbd4ea"));
    S.box(0, 5.4, 15, 7, 1.4, 4.6, R("#f3f6fd"), (x, y, z) => R(z > 18 ? "#7fb0e8" : "#f3f6fd"));
    // 三角巾
    S.ell(0, -1, 51, 10, 8.4, 6, R("#f3f6fd"), (x, y, z) => z < 49.5 - y * 0.25 ? null : R(Math.abs(z - 52.5 + y * 0.25) < 0.9 ? "#7fb0e8" : "#f3f6fd"));
    S.ell(10, -5, 51, 2.6, 2.6, 2.6, R(W));
    S.chain([[11, -5, 50], [14 + sw * 0.4, -6, 44]], 1.6, 1.2, R("#dde4f2"));
    S.chain([[10, -6, 50], [10, -7, 44 + sw * 0.4]], 1.4, 1.1, R(SH));
    [[8, 14, 0], [68, 18, 16], [10, 52, 32], [64, 56, 8]].forEach(([x, y, o]) => {
      const t = (f + o) % 24;
      if (t < 12) S.spark(x, y, t < 3 || t > 8 ? 1 : t < 5 || t > 6 ? 2 : 4, "#66b8ee");
    });
  }

  function render(f) {
    prims = []; over = []; curM = null; curT = null; curB = 0;
    build(f, f * TAU / N, S);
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
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + EDGE, o = oid[i];
        const edge = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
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
      if (q[0] === 0) {
        const x = q[1], y = q[2];
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[3];
      } else {
        const a = q[1], b = q[2];
        const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
        const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (let j = 0; j <= n; j++) {
          const k = j / n, x = Math.floor(ax + (bx - ax) * k), y = Math.floor(ay + (by - ay) * k);
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const i = y * size + x;
          const dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + q[4];
          if (!col[i] || dv >= dep[i] - 0.5) px[i] = q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return kappogi_apron_iso;
},
function(){
const leg_warmers_iso = (() => {
  // レッグウォーマー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, DX = 0, DY = 6, TAU = Math.PI * 2;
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
  const ramps = {}, inks = {};
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function R(h) {
    if (!ramps[h]) { const b = rgb(h); ramps[h] = [mix(b, DARK, 0.55), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.58)].map(pack); }
    return ramps[h];
  }
  function C(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function F(h) { const c = C(h); return ramps["f" + h] || (ramps["f" + h] = [c, c, c, c, c]); }
  function noise(x, y) {
    let n = (Math.round(x) * 374761393 + Math.round(y) * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 7;
  }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, curB = 0;
  let K = 1, EDGE = 6;
  const OX = 40 + DX, OY = 56 + DY;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax=0:縦(z)方向 1:奥行き(y)方向 2:横(x)方向に伸びる凸多角柱
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [], n = P.length;
    const at = (u, v, w) => ax === 0 ? [u, v, w] : ax === 1 ? [u, w, v] : [w, u, v];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const v = at(ey, -ex, 0);
      pl.push(v[0], v[1], v[2], ey * p[0] - ex * p[1]);
    }
    const u = at(0, 0, 1);
    pl.push(u[0], u[1], u[2], a1, -u[0], -u[1], -u[2], -a0);
    const all = [];
    for (const p of P) all.push(at(p[0], p[1], a0), at(p[0], p[1], a1));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], p[j]); hi[j] = Math.max(hi[j], p[j]); }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // 以降の部品を pivot 中心に回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    bias(v) { curB = v || 0; }, // 重なりの前後を調整（ガラスの内側を見せるときなど）
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・持ち手・手足用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    proj(x, y, z) { // 立体の座標から画面上の位置を求める
      const w = world(x, y, z);
      return [Math.round(40 + K * (w[0] - w[1])), Math.round(56 + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    seg(a, b, color, lift) { // 奥行きを考慮する1pxの線
      over.push([1, world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), C(color), lift || 0]);
    },
    path(pts, color, lift) { for (let i = 1; i < pts.length; i++) S.seg(pts[i - 1], pts[i], color, lift); },
    d(x, y, color) { over.push([0, Math.round(x) + DX, Math.round(y) + DY, C(color)]); },
    l(x0, y0, x1, y1, color) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.d(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, color);
    },
    spark(x, y, r, color) {
      const c = color || "#ffc930";
      for (let k = 1; k <= r; k++) { const q = k === r ? c : "#ffffff"; S.d(x - k, y, q); S.d(x + k, y, q); S.d(x, y - k, q); S.d(x, y + k, q); }
      S.d(x, y, "#ffffff");
      if (r > 2) { S.d(x - 1, y - 1, c); S.d(x + 1, y + 1, c); S.d(x + 1, y - 1, c); S.d(x - 1, y + 1, c); }
    },
    steam(x, y, n, f, seed, amp) { // 立ちのぼる湯気
      for (let i = 0; i < n; i++) {
        const m = (((i - f + seed) % 16) + 16) % 16;
        if (m > 10) continue;
        const sx = x + Math.round((amp || 2) * Math.sin((i - f + seed) * TAU / 16)), sy = y - i;
        const thick = m > 1 && m < 9;
        S.d(sx, sy, "#ffffff"); S.d(sx + 1, sy, thick ? "#e4eaf7" : "#8f9bc0");
        if (thick) { S.d(sx - 1, sy, "#8f9bc0"); S.d(sx + 2, sy, "#8f9bc0"); }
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
      let A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      if (Math.abs(A) < 1e-9) A = 1e-9;
      const D = B * B - A * Cc;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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

  function build(f, ph, S) {
    const sq = (1 - Math.cos(ph)) / 2;
    function warmer(cx, cy, h, lean, odd) {
      const n = 7, step = h / n;
      for (let i = 0; i < n; i++) {
        const z = step * (i + 0.5), x = cx + lean * (i / n);
        const bulge = Math.max(0, (7 - step) * 0.55), r = (i === 0 || i === n - 1 ? 8.2 : 9.6) + bulge;
        const main = (i + odd) % 2 ? "#a9acc0" : "#ee7fa8", dk = (i + odd) % 2 ? "#85889e" : "#c75386", lt = (i + odd) % 2 ? "#d4d6e4" : "#ffa9c4";
        S.ell(x, cy, z, r, r, step * 0.5 + 1.8, R(main), (lx, ly, lz) => {
          const a = Math.floor((Math.atan2(ly - cy, lx - x) + Math.PI) * 5.2 + (lz - z) * 0.35);
          return R(a % 3 === 0 ? dk : noise(lx + lz, ly) === 1 ? lt : main);
        });
      }
      const x = cx + lean;
      S.cyl(x, cy, h - 1, h + 3, 8.4, 8.8, R("#ee7fa8"), (lx, ly, lz, nx, ny, nz) => {
        const d = Math.hypot(lx - x, ly - cy);
        if (nz > 0.5) return d < 5.8 ? F("#4a1c38") : R("#ffa9c4");
        return R(Math.floor(Math.atan2(ly - cy, lx - x) * 5) & 1 ? "#ee7fa8" : "#c75386");
      });
      for (let i = 0; i < 9; i++) {
        const z = 4 + i * (h - 6) / 9, s = i % 2 ? 1 : -1, wob = Math.round(Math.sin(ph * 3 + i * 2));
        const p = S.proj(x, cy, z);
        S.d(p[0] + s * (15 + wob), p[1], i % 3 ? "#ffa9c4" : "#c4c6d6");
      }
    }
    warmer(-10, 9, 40 + Math.sin(ph * 2), Math.sin(ph), 0);
    warmer(10, -9, 40 - sq * 15, -2 * sq, 1);
    if (sq > 0.6) { S.spark(66, 14, 2, "#ff7fb0"); S.spark(52, 8, 1, "#ff7fb0"); }
  }

  function render(f) {
    prims = []; over = []; curM = null; curT = null; curB = 0;
    build(f, f * TAU / N, S);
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
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + EDGE, o = oid[i];
        const edge = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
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
      if (q[0] === 0) {
        const x = q[1], y = q[2];
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[3];
      } else {
        const a = q[1], b = q[2];
        const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
        const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (let j = 0; j <= n; j++) {
          const k = j / n, x = Math.floor(ax + (bx - ax) * k), y = Math.floor(ay + (by - ay) * k);
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const i = y * size + x;
          const dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + q[4];
          if (!col[i] || dv >= dep[i] - 0.5) px[i] = q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return leg_warmers_iso;
},
function(){
const kataminuki_candy_iso = (() => {
  // 型抜き菓子　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, DX = -2, DY = -7, TAU = Math.PI * 2;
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
  const ramps = {}, inks = {};
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function R(h) {
    if (!ramps[h]) { const b = rgb(h); ramps[h] = [mix(b, DARK, 0.55), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.58)].map(pack); }
    return ramps[h];
  }
  function C(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function F(h) { const c = C(h); return ramps["f" + h] || (ramps["f" + h] = [c, c, c, c, c]); }
  function noise(x, y) {
    let n = (Math.round(x) * 374761393 + Math.round(y) * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 7;
  }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, curB = 0;
  let K = 1, EDGE = 6;
  const OX = 40 + DX, OY = 56 + DY;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax=0:縦(z)方向 1:奥行き(y)方向 2:横(x)方向に伸びる凸多角柱
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [], n = P.length;
    const at = (u, v, w) => ax === 0 ? [u, v, w] : ax === 1 ? [u, w, v] : [w, u, v];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const v = at(ey, -ex, 0);
      pl.push(v[0], v[1], v[2], ey * p[0] - ex * p[1]);
    }
    const u = at(0, 0, 1);
    pl.push(u[0], u[1], u[2], a1, -u[0], -u[1], -u[2], -a0);
    const all = [];
    for (const p of P) all.push(at(p[0], p[1], a0), at(p[0], p[1], a1));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], p[j]); hi[j] = Math.max(hi[j], p[j]); }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // 以降の部品を pivot 中心に回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    bias(v) { curB = v || 0; }, // 重なりの前後を調整（ガラスの内側を見せるときなど）
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・持ち手・手足用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    proj(x, y, z) { // 立体の座標から画面上の位置を求める
      const w = world(x, y, z);
      return [Math.round(40 + K * (w[0] - w[1])), Math.round(56 + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    seg(a, b, color, lift) { // 奥行きを考慮する1pxの線
      over.push([1, world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), C(color), lift || 0]);
    },
    path(pts, color, lift) { for (let i = 1; i < pts.length; i++) S.seg(pts[i - 1], pts[i], color, lift); },
    d(x, y, color) { over.push([0, Math.round(x) + DX, Math.round(y) + DY, C(color)]); },
    l(x0, y0, x1, y1, color) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.d(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, color);
    },
    spark(x, y, r, color) {
      const c = color || "#ffc930";
      for (let k = 1; k <= r; k++) { const q = k === r ? c : "#ffffff"; S.d(x - k, y, q); S.d(x + k, y, q); S.d(x, y - k, q); S.d(x, y + k, q); }
      S.d(x, y, "#ffffff");
      if (r > 2) { S.d(x - 1, y - 1, c); S.d(x + 1, y + 1, c); S.d(x + 1, y - 1, c); S.d(x - 1, y + 1, c); }
    },
    steam(x, y, n, f, seed, amp) { // 立ちのぼる湯気
      for (let i = 0; i < n; i++) {
        const m = (((i - f + seed) % 16) + 16) % 16;
        if (m > 10) continue;
        const sx = x + Math.round((amp || 2) * Math.sin((i - f + seed) * TAU / 16)), sy = y - i;
        const thick = m > 1 && m < 9;
        S.d(sx, sy, "#ffffff"); S.d(sx + 1, sy, thick ? "#e4eaf7" : "#8f9bc0");
        if (thick) { S.d(sx - 1, sy, "#8f9bc0"); S.d(sx + 2, sy, "#8f9bc0"); }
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
      let A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      if (Math.abs(A) < 1e-9) A = 1e-9;
      const D = B * B - A * Cc;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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

  K = 0.92;
  function build(f, ph, S) {
    const star = [];
    for (let i = 0; i <= 10; i++) {
      const a = -Math.PI * 0.75 + i * Math.PI / 5, r = i % 2 ? 5.6 : 12.5;
      star.push([-1 + r * Math.cos(a), -1 + r * Math.sin(a)]);
    }
    const inStar = (x, y) => {
      let ins = false;
      for (let i = 0, j = 9; i < 10; j = i++) {
        const [xi, yi] = star[i], [xj, yj] = star[j];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins;
    };
    const out = f < 30 ? 0 : f < 36 ? (f - 30) / 6 : f < 43 ? 1 : (48 - f) / 6;
    // 板菓子
    S.box(0, 0, 3, 17, 17, 3, R("#f2a2b2"), (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        if (out > 0 && inStar(x, y)) return R(inStar(x - 1.5, y - 1.5) ? "#b85674" : "#94405e");
        if (Math.max(Math.abs(x), Math.abs(y)) > 15.8) return R("#ffd4da");
        return R(noise(x, y) === 0 ? "#f8b4c0" : "#fcc4cc");
      }
      return R(noise(x + z * 2, y) === 0 ? "#d97a90" : "#ee97a8");
    });
    const prog = Math.min(1, f / 30) * 10, sg = Math.min(9, Math.floor(prog)), t = prog - sg;
    const nx = star[sg][0] + (star[sg + 1][0] - star[sg][0]) * t, ny = star[sg][1] + (star[sg + 1][1] - star[sg][1]) * t;
    if (!out) {
      for (let i = 0; i < 10; i++) {
        const a = [star[i][0], star[i][1], 6.3], b = [star[i + 1][0], star[i + 1][1], 6.3];
        S.seg(a, b, i < sg ? "#8a3456" : "#d9708c", 1);
        if (i < sg) S.seg([a[0] + 0.8, a[1], 6.3], [b[0] + 0.8, b[1], 6.3], "#8a3456", 1);
      }
      S.seg([star[sg][0], star[sg][1], 6.3], [nx, ny, 6.3], "#8a3456", 1.5);
    } else {
      S.xf(Rz(out * 0.45), [-1, -1, 6], [out * 4, out * 7, out * 9]);
      for (let k = 0; k < 5; k++) {
        const tip = star[k * 2], a = star[(k * 2 + 9) % 10], b = star[k * 2 + 1];
        S.vpr(4, 7.4, [[-1, -1], a, tip, b], R("#f8b4c0"), (x, y, z, ex, ey, ez) => R(ez > 0.5 ? "#ffd0d8" : "#e58a9e"));
      }
      S.xf(null);
      if (f >= 34 && f < 44) { S.spark(14, 40, 2 + (f % 2), "#ff8fb0"); S.spark(62, 36, 3 - (f % 2), "#ffc930"); S.spark(60, 62, 2, "#ff8fb0"); }
    }
    // 画びょうの針
    const back = out, lift = f < 30 ? Math.abs(Math.sin(f * Math.PI / 3)) * 2 : 0;
    const tx = nx + (13 - nx) * back, ty = ny + (-9 - ny) * back, tz = 6.5 + lift;
    S.chain([[tx, ty, tz], [tx + 2.5, ty - 4, tz + 8]], 0.8, 0.9, R("#cdd7e8"), 0.7);
    S.chain([[tx + 2.5, ty - 4, tz + 8], [tx + 3.6, ty - 5.8, tz + 12]], 1.8, 2, R("#d02c38"));
    S.ell(tx + 4.2, ty - 6.6, tz + 14, 3.6, 3.6, 2.6, R("#e8404a"));
    if (f < 30 && f % 4 < 2) { const p = S.proj(nx, ny, 7); S.d(p[0] - 3, p[1] - 1, "#ffffff"); S.d(p[0] - 2, p[1] - 4, "#e5708f"); S.d(p[0] + 3, p[1] + 2, "#e5708f"); }
  }

  function render(f) {
    prims = []; over = []; curM = null; curT = null; curB = 0;
    build(f, f * TAU / N, S);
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
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + EDGE, o = oid[i];
        const edge = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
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
      if (q[0] === 0) {
        const x = q[1], y = q[2];
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[3];
      } else {
        const a = q[1], b = q[2];
        const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
        const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (let j = 0; j <= n; j++) {
          const k = j / n, x = Math.floor(ax + (bx - ax) * k), y = Math.floor(ay + (by - ay) * k);
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const i = y * size + x;
          const dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + q[4];
          if (!col[i] || dv >= dep[i] - 0.5) px[i] = q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return kataminuki_candy_iso;
},
function(){
const karom_board_iso = (() => {
  // カロム盤　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, DX = 0, DY = -12, TAU = Math.PI * 2;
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
  const ramps = {}, inks = {};
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function R(h) {
    if (!ramps[h]) { const b = rgb(h); ramps[h] = [mix(b, DARK, 0.55), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.58)].map(pack); }
    return ramps[h];
  }
  function C(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function F(h) { const c = C(h); return ramps["f" + h] || (ramps["f" + h] = [c, c, c, c, c]); }
  function noise(x, y) {
    let n = (Math.round(x) * 374761393 + Math.round(y) * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 7;
  }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, curB = 0;
  let K = 1, EDGE = 6;
  const OX = 40 + DX, OY = 56 + DY;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax=0:縦(z)方向 1:奥行き(y)方向 2:横(x)方向に伸びる凸多角柱
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [], n = P.length;
    const at = (u, v, w) => ax === 0 ? [u, v, w] : ax === 1 ? [u, w, v] : [w, u, v];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const v = at(ey, -ex, 0);
      pl.push(v[0], v[1], v[2], ey * p[0] - ex * p[1]);
    }
    const u = at(0, 0, 1);
    pl.push(u[0], u[1], u[2], a1, -u[0], -u[1], -u[2], -a0);
    const all = [];
    for (const p of P) all.push(at(p[0], p[1], a0), at(p[0], p[1], a1));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], p[j]); hi[j] = Math.max(hi[j], p[j]); }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // 以降の部品を pivot 中心に回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    bias(v) { curB = v || 0; }, // 重なりの前後を調整（ガラスの内側を見せるときなど）
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・持ち手・手足用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    proj(x, y, z) { // 立体の座標から画面上の位置を求める
      const w = world(x, y, z);
      return [Math.round(40 + K * (w[0] - w[1])), Math.round(56 + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    seg(a, b, color, lift) { // 奥行きを考慮する1pxの線
      over.push([1, world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), C(color), lift || 0]);
    },
    path(pts, color, lift) { for (let i = 1; i < pts.length; i++) S.seg(pts[i - 1], pts[i], color, lift); },
    d(x, y, color) { over.push([0, Math.round(x) + DX, Math.round(y) + DY, C(color)]); },
    l(x0, y0, x1, y1, color) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.d(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, color);
    },
    spark(x, y, r, color) {
      const c = color || "#ffc930";
      for (let k = 1; k <= r; k++) { const q = k === r ? c : "#ffffff"; S.d(x - k, y, q); S.d(x + k, y, q); S.d(x, y - k, q); S.d(x, y + k, q); }
      S.d(x, y, "#ffffff");
      if (r > 2) { S.d(x - 1, y - 1, c); S.d(x + 1, y + 1, c); S.d(x + 1, y - 1, c); S.d(x - 1, y + 1, c); }
    },
    steam(x, y, n, f, seed, amp) { // 立ちのぼる湯気
      for (let i = 0; i < n; i++) {
        const m = (((i - f + seed) % 16) + 16) % 16;
        if (m > 10) continue;
        const sx = x + Math.round((amp || 2) * Math.sin((i - f + seed) * TAU / 16)), sy = y - i;
        const thick = m > 1 && m < 9;
        S.d(sx, sy, "#ffffff"); S.d(sx + 1, sy, thick ? "#e4eaf7" : "#8f9bc0");
        if (thick) { S.d(sx - 1, sy, "#8f9bc0"); S.d(sx + 2, sy, "#8f9bc0"); }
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
      let A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      if (Math.abs(A) < 1e-9) A = 1e-9;
      const D = B * B - A * Cc;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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

  K = 0.88;
  function build(f, ph, S) {
    const k0 = 0.68, W = (x, y) => [(x - 34) * k0, (y - 34) * k0];
    const holes = [[13, 13], [55, 13], [13, 55], [55, 55]].map(([x, y]) => W(x, y));
    S.box(0, 0, 4, 19, 19, 4, R("#9c5528"), (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return R(Math.abs(z - 4) < 0.8 ? "#c47a38" : noise(x + y, z * 3) === 0 ? "#72391f" : "#9c5528");
      const m = Math.max(Math.abs(x), Math.abs(y));
      for (const [hx, hy] of holes) { const d = Math.hypot(x - hx, y - hy); if (d < 2.8) return F("#141018"); if (d < 3.8) return R("#4a2418"); }
      if (m > 17.6) return R("#c47a38");
      if (m > 16) return R("#72391f");
      const d = Math.hypot(x, y);
      if (Math.abs(d - 7.6) < 0.6) return R("#d02c38");
      if (Math.abs(m - 11.8) < 0.5) return R("#9c5528");
      for (const sx of [-11.8, 11.8]) for (const sy of [-11.8, 11.8]) if (Math.hypot(x - sx, y - sy) < 1.4) return R("#d02c38");
      return R("#e8bc86");
    });
    function disc(x, y, r, main, top) {
      S.cyl(x, y, 8, 10.6, r, r, R(main), (lx, ly, lz, nx, ny, nz) => R(nz > 0.5 && Math.hypot(lx - x, ly - y) < r - 1.1 ? top : main));
    }
    const scatter = Math.max(0, Math.min(1, (f - 13) / 17)), ease = 1 - (1 - scatter) * (1 - scatter);
    const RD = ["#c0242e", "#ee4b45"], WH = ["#dbe2f0", "#ffffff"], BK = ["#2a2438", "#4c4468"];
    const men = [[34, 34, RD, 34, 45], [34, 27, WH, 55, 13], [40, 31, BK, 45, 22], [40, 38, WH, 55, 55], [34, 41, BK, 24, 47], [28, 38, WH, 13, 55], [28, 31, BK, 13, 13]];
    for (const [sx, sy, c, ex, ey] of men) {
      const sunk = (ex === 13 || ex === 55) && (ey === 13 || ey === 55);
      const a = W(sx, sy), b = W(ex, ey);
      if (f < 38) {
        let r = 2.7;
        if (sunk && scatter > 0.85) r = 2.7 * (1 - scatter) / 0.15;
        if (r >= 1) disc(a[0] + (b[0] - a[0]) * ease, a[1] + (b[1] - a[1]) * ease, r, c[0], c[1]);
      } else {
        const k = Math.min(1, (f - 37) / 8);
        if (sunk) disc(a[0], a[1], 1 + 1.7 * k, c[0], c[1]);
        else disc(b[0] + (a[0] - b[0]) * k, b[1] + (a[1] - b[1]) * k, 2.7, c[0], c[1]);
      }
    }
    let x = 34, y = 51;
    if (f >= 4 && f < 10) y = 51 + (f - 4) * 0.5;
    else if (f >= 10 && f < 14) y = 54 - (f - 9) * 3.6;
    else if (f >= 14 && f < 34) { const k = (f - 14) / 20; x = 34 + 9 * Math.sin(k * 2); y = 39.6 + 5 * k; }
    else if (f >= 34) { const k = Math.min(1, (f - 34) / 12); x = 34 + 9 * Math.sin(2) * (1 - k); y = 44.6 + 6.4 * k; }
    const s = W(x, y);
    disc(s[0], s[1], 3.8, "#2555a8", "#5db4ee");
    if (f >= 13 && f < 19) {
      const p = S.proj(0, 0, 14); S.spark(p[0], p[1], 7 - (f - 13), "#ffc930");
      S.spark(p[0] - 14, p[1] - 3, 2, "#ff9f38"); S.spark(p[0] + 14, p[1] + 3, 2, "#ff9f38");
    }
  }

  function render(f) {
    prims = []; over = []; curM = null; curT = null; curB = 0;
    build(f, f * TAU / N, S);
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
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + EDGE, o = oid[i];
        const edge = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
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
      if (q[0] === 0) {
        const x = q[1], y = q[2];
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[3];
      } else {
        const a = q[1], b = q[2];
        const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
        const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (let j = 0; j <= n; j++) {
          const k = j / n, x = Math.floor(ax + (bx - ax) * k), y = Math.floor(ay + (by - ay) * k);
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const i = y * size + x;
          const dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + q[4];
          if (!col[i] || dv >= dep[i] - 0.5) px[i] = q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return karom_board_iso;
},
function(){
const kamishibai_stage_iso = (() => {
  // 紙芝居舞台　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, DX = 1, DY = 14, TAU = Math.PI * 2;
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
  const ramps = {}, inks = {};
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function R(h) {
    if (!ramps[h]) { const b = rgb(h); ramps[h] = [mix(b, DARK, 0.55), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.58)].map(pack); }
    return ramps[h];
  }
  function C(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function F(h) { const c = C(h); return ramps["f" + h] || (ramps["f" + h] = [c, c, c, c, c]); }
  function noise(x, y) {
    let n = (Math.round(x) * 374761393 + Math.round(y) * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 7;
  }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, curB = 0;
  let K = 1, EDGE = 6;
  const OX = 40 + DX, OY = 56 + DY;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax=0:縦(z)方向 1:奥行き(y)方向 2:横(x)方向に伸びる凸多角柱
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [], n = P.length;
    const at = (u, v, w) => ax === 0 ? [u, v, w] : ax === 1 ? [u, w, v] : [w, u, v];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const v = at(ey, -ex, 0);
      pl.push(v[0], v[1], v[2], ey * p[0] - ex * p[1]);
    }
    const u = at(0, 0, 1);
    pl.push(u[0], u[1], u[2], a1, -u[0], -u[1], -u[2], -a0);
    const all = [];
    for (const p of P) all.push(at(p[0], p[1], a0), at(p[0], p[1], a1));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], p[j]); hi[j] = Math.max(hi[j], p[j]); }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // 以降の部品を pivot 中心に回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    bias(v) { curB = v || 0; }, // 重なりの前後を調整（ガラスの内側を見せるときなど）
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・持ち手・手足用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    proj(x, y, z) { // 立体の座標から画面上の位置を求める
      const w = world(x, y, z);
      return [Math.round(40 + K * (w[0] - w[1])), Math.round(56 + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    seg(a, b, color, lift) { // 奥行きを考慮する1pxの線
      over.push([1, world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), C(color), lift || 0]);
    },
    path(pts, color, lift) { for (let i = 1; i < pts.length; i++) S.seg(pts[i - 1], pts[i], color, lift); },
    d(x, y, color) { over.push([0, Math.round(x) + DX, Math.round(y) + DY, C(color)]); },
    l(x0, y0, x1, y1, color) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.d(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, color);
    },
    spark(x, y, r, color) {
      const c = color || "#ffc930";
      for (let k = 1; k <= r; k++) { const q = k === r ? c : "#ffffff"; S.d(x - k, y, q); S.d(x + k, y, q); S.d(x, y - k, q); S.d(x, y + k, q); }
      S.d(x, y, "#ffffff");
      if (r > 2) { S.d(x - 1, y - 1, c); S.d(x + 1, y + 1, c); S.d(x + 1, y - 1, c); S.d(x - 1, y + 1, c); }
    },
    steam(x, y, n, f, seed, amp) { // 立ちのぼる湯気
      for (let i = 0; i < n; i++) {
        const m = (((i - f + seed) % 16) + 16) % 16;
        if (m > 10) continue;
        const sx = x + Math.round((amp || 2) * Math.sin((i - f + seed) * TAU / 16)), sy = y - i;
        const thick = m > 1 && m < 9;
        S.d(sx, sy, "#ffffff"); S.d(sx + 1, sy, thick ? "#e4eaf7" : "#8f9bc0");
        if (thick) { S.d(sx - 1, sy, "#8f9bc0"); S.d(sx + 2, sy, "#8f9bc0"); }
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
      let A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      if (Math.abs(A) < 1e-9) A = 1e-9;
      const D = B * B - A * Cc;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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

  K = 0.92;
  function build(f, ph, S) {
    // 自転車の後輪と荷台
    const ring = [], spin = f * TAU / 8 / 48;
    for (let i = 0; i <= 32; i++) { const a = i * TAU / 32; ring.push([10 * Math.cos(a), 0, 9 + 10 * Math.sin(a)]); }
    S.chain(ring, 1.9, 1.9, R("#383046"), 1.2);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + spin; S.seg([0, 0, 9], [8.5 * Math.cos(a), 0, 9 + 8.5 * Math.sin(a)], "#9fabc6"); }
    S.ell(0, 1, 9, 2.4, 2.4, 2.4, R("#ffd045"));
    S.chain([[0, 3, 9], [-7, 4, 19]], 1.2, 1.2, R("#d02c38"));
    S.box(0, 0, 19.5, 19, 7, 1, R("#9fabc6"));
    // 荷台箱
    S.box(0, 0, 25, 16, 7, 4.5, R("#85472c"), (x, y, z, nx, ny) => {
      if (ny > 0.5 && Math.hypot(x, z - 25) < 2.4) return R("#ffd045");
      return R(Math.abs(z - 27) < 0.6 ? "#5c2f23" : "#85472c");
    });
    const cur = f < 24 ? 0 : 1, lt = f % 24, k = lt < 14 ? 0 : (lt - 13) / 11, dx = k * k * 22;
    const pic = (n, i, z) => { // i:-13..13  z:0..18
      if (n === 0) {
        let c = z > 11 ? "#8fd4ff" : "#c4ebff";
        if ((i - 7) * (i - 7) + (z - 13.5) * (z - 13.5) <= 9) c = "#ff6a3c";
        const m = Math.abs(i + 2);
        if (z < 13 - m) c = z > 9 - (Math.abs(Math.round(i)) % 3) * 0.6 ? "#ffffff" : "#3f6fb0";
        if (z < 4) c = "#4fae4a";
        return c;
      }
      let c = z > 10 ? "#2c2f6e" : "#3d418c";
      if ((i + 8) * (i + 8) + (z - 13) * (z - 13) <= 12) c = "#ffe466";
      if (z > 9 && noise(i, z) === 3) c = "#ffffff";
      if (z < 4 + Math.sin(i / 3)) c = "#1f7a58";
      const bx = i - 3, bz = z - 6;
      if (bx * bx / 20 + bz * bz / 12 <= 1 || (bx + 3) * (bx + 3) + (bz - 3.5) * (bz - 3.5) <= 6 || (Math.abs(bx + 2) < 0.8 && bz > 4 && bz < 10) || (Math.abs(bx + 5) < 0.8 && bz > 4 && bz < 9)) c = "#ffffff";
      return c;
    };
    // 舞台の枠と絵札
    S.box(0, 0, 41, 16, 4.5, 11.5, R("#9c5528"), (x, y, z, nx, ny) => {
      if (ny > 0.5 && Math.abs(x) < 13.5 && z > 31 && z < 50) {
        if (Math.abs(x) > 12.6 || z < 32 || z > 49) return F("#3a1d1c");
        return F(pic(lt < 14 ? cur : 1 - cur, x, z - 31.5));
      }
      return R("#9c5528");
    });
    if (lt >= 14) {
      S.box(dx, 5.5, 40.5, 12.6, 0.8, 8.6, R("#fff3d6"), (x, y, z) => {
        const i = x - dx;
        return Math.abs(i) > 11.6 || Math.abs(z - 40.5) > 7.6 ? F("#fff3d6") : F(pic(cur, i, z - 31.5));
      });
    }
    // 観音開きの扉
    for (const s of [-1, 1]) {
      S.xf(Rz(s < 0 ? -0.95 : -0.2), [s * 16, 4.5, 41]);
      S.box(s * 21.5, 4.5, 41, 5.5, 1.1, 11.5, R("#c47a38"), (x, y, z) => {
        const ex = Math.abs(x - s * 21.5), ez = Math.abs(z - 41);
        if (Math.hypot(x - s * 18, z - 41) < 1.3) return R("#ffd045");
        return R((ex > 3.2 && ex < 4.4 && ez < 9.6) || (ez > 8.4 && ez < 9.6 && ex < 4.4) ? "#72391f" : "#c47a38");
      });
      S.xf(null);
    }
    S.spr(-19, 19, [[-7, 52], [7, 52], [2.5, 58], [-2.5, 58]], R("#d02c38"));
    S.ell(0, 0, 59, 2.6, 2.6, 2, R("#ffd045"));
    if (lt < 6) { S.spark(9, 46, lt < 2 || lt > 3 ? 1 : 3, "#ffc930"); S.spark(70, 40, 2, "#ff9f38"); }
  }

  function render(f) {
    prims = []; over = []; curM = null; curT = null; curB = 0;
    build(f, f * TAU / N, S);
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
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + EDGE, o = oid[i];
        const edge = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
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
      if (q[0] === 0) {
        const x = q[1], y = q[2];
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[3];
      } else {
        const a = q[1], b = q[2];
        const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
        const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (let j = 0; j <= n; j++) {
          const k = j / n, x = Math.floor(ax + (bx - ax) * k), y = Math.floor(ay + (by - ay) * k);
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const i = y * size + x;
          const dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + q[4];
          if (!col[i] || dv >= dep[i] - 0.5) px[i] = q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return kamishibai_stage_iso;
},
function(){
const yogurt_maker_iso = (() => {
  // ヨーグルトメーカー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, DX = 0, DY = 5, TAU = Math.PI * 2;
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
  const ramps = {}, inks = {};
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function R(h) {
    if (!ramps[h]) { const b = rgb(h); ramps[h] = [mix(b, DARK, 0.55), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.58)].map(pack); }
    return ramps[h];
  }
  function C(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function F(h) { const c = C(h); return ramps["f" + h] || (ramps["f" + h] = [c, c, c, c, c]); }
  function noise(x, y) {
    let n = (Math.round(x) * 374761393 + Math.round(y) * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 7;
  }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, curB = 0;
  let K = 1, EDGE = 6;
  const OX = 40 + DX, OY = 56 + DY;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax=0:縦(z)方向 1:奥行き(y)方向 2:横(x)方向に伸びる凸多角柱
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [], n = P.length;
    const at = (u, v, w) => ax === 0 ? [u, v, w] : ax === 1 ? [u, w, v] : [w, u, v];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const v = at(ey, -ex, 0);
      pl.push(v[0], v[1], v[2], ey * p[0] - ex * p[1]);
    }
    const u = at(0, 0, 1);
    pl.push(u[0], u[1], u[2], a1, -u[0], -u[1], -u[2], -a0);
    const all = [];
    for (const p of P) all.push(at(p[0], p[1], a0), at(p[0], p[1], a1));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], p[j]); hi[j] = Math.max(hi[j], p[j]); }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // 以降の部品を pivot 中心に回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    bias(v) { curB = v || 0; }, // 重なりの前後を調整（ガラスの内側を見せるときなど）
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・持ち手・手足用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    proj(x, y, z) { // 立体の座標から画面上の位置を求める
      const w = world(x, y, z);
      return [Math.round(40 + K * (w[0] - w[1])), Math.round(56 + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    seg(a, b, color, lift) { // 奥行きを考慮する1pxの線
      over.push([1, world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), C(color), lift || 0]);
    },
    path(pts, color, lift) { for (let i = 1; i < pts.length; i++) S.seg(pts[i - 1], pts[i], color, lift); },
    d(x, y, color) { over.push([0, Math.round(x) + DX, Math.round(y) + DY, C(color)]); },
    l(x0, y0, x1, y1, color) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.d(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, color);
    },
    spark(x, y, r, color) {
      const c = color || "#ffc930";
      for (let k = 1; k <= r; k++) { const q = k === r ? c : "#ffffff"; S.d(x - k, y, q); S.d(x + k, y, q); S.d(x, y - k, q); S.d(x, y + k, q); }
      S.d(x, y, "#ffffff");
      if (r > 2) { S.d(x - 1, y - 1, c); S.d(x + 1, y + 1, c); S.d(x + 1, y - 1, c); S.d(x - 1, y + 1, c); }
    },
    steam(x, y, n, f, seed, amp) { // 立ちのぼる湯気
      for (let i = 0; i < n; i++) {
        const m = (((i - f + seed) % 16) + 16) % 16;
        if (m > 10) continue;
        const sx = x + Math.round((amp || 2) * Math.sin((i - f + seed) * TAU / 16)), sy = y - i;
        const thick = m > 1 && m < 9;
        S.d(sx, sy, "#ffffff"); S.d(sx + 1, sy, thick ? "#e4eaf7" : "#8f9bc0");
        if (thick) { S.d(sx - 1, sy, "#8f9bc0"); S.d(sx + 2, sy, "#8f9bc0"); }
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
      let A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      if (Math.abs(A) < 1e-9) A = 1e-9;
      const D = B * B - A * Cc;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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

  function build(f, ph, S) {
    const puff = Math.max(0, Math.sin(ph * 2)), on = f % 12 < 7;
    S.cyl(0, 0, 0, 2.5, 15, 16, R("#383046"));
    // 本体と操作部
    S.cyl(0, 0, 2.5, 22, 18, 17, R("#dbe2f0"), (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return R(Math.hypot(x, y) > 14.5 ? "#cdd7e8" : "#8f9bc0");
      const a = Math.atan2(y, x) - 0.95, u = a * 17;
      if (Math.abs(u) < 9 && z > 7 && z < 17) {
        if (Math.hypot(u - 4.5, z - 12) < 2.6) return F(on ? (Math.hypot(u - 5, z - 13) < 1.2 ? "#fff2a0" : "#ff9f38") : "#8a4a20");
        for (let k = 0; k < 3; k++) if (Math.abs(u + 6 - k * 3) < 1 && Math.abs(z - 12) < 1.8) return F(k <= Math.floor(f / 16) ? "#7ef0a0" : "#232840");
        return R("#4d5578");
      }
      if (z > 19) return R("#9fabc6");
      return R("#e8edf8");
    });
    // 透明蓋（奥の色）
    S.bias(-60);
    S.cyl(0, 0, 22, 42, 14.5, 14.5, F("#cfe6f6"), (x, y, z, nx, ny, nz) => F(nz > 0.5 ? "#e4f3fc" : "#c2def0"));
    S.bias(0);
    // ヨーグルト瓶
    S.cyl(0, 0, 22, 33, 9.5, 9.5, R("#e8edf8"), (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return R(Math.hypot(x, y) > 8 ? "#bfdcef" : "#fff6e2");
      if (z > 25 && z < 30) return R(Math.hypot(x - y - 1, (z - 27.5) * 1.6) < 3 ? "#ffffff" : "#7fc4ee");
      return R("#f6f8fc");
    });
    S.ell(-2, 2, 33, 4.5 + puff * 2, 4.5 + puff * 2, 1.4 + puff * 2.2, R("#fff6e2"));
    const b = (f % 16) / 16;
    if (b < 0.7) { const s = f < 16 ? 3 : f < 32 ? -4 : 1; S.ell(s, 3 - s * 0.5, 33.5 + b * 3, 1 + b * 2, 1 + b * 2, 1 + b * 1.4, R("#ffffff")); }
    // 木の匙
    S.chain([[2, -2, 33], [8, -7, 43]], 1.3, 1.3, R("#c47a38"));
    S.ell(9, -8, 45, 3, 3, 4, R("#c47a38"));
    // 蓋の縁の光
    S.cyl(0, 0, 22, 42, 14.6, 14.6, F("#e8f6ff"), (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.hypot(x, y) > 13 ? F("#ffffff") : null;
      const u = (nx - ny) * 0.707;
      if (u > -0.74 && u < -0.56 && z < 39) return F("#ffffff");
      if (Math.abs(u) > 0.9) return F("#93b9d8");
      return z < 23.5 ? F("#bcdcf0") : null;
    });
    S.cyl(0, 0, 42, 45, 4, 3.4, R("#f2f5fc"));
    if (f % 24 < 12) S.spark(12, 18, f % 24 < 4 || f % 24 > 8 ? 1 : 2, "#ffc930");
    if ((f + 12) % 24 < 12) S.spark(68, 30, 2, "#66b8ee");
  }

  function render(f) {
    prims = []; over = []; curM = null; curT = null; curB = 0;
    build(f, f * TAU / N, S);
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
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + EDGE, o = oid[i];
        const edge = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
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
      if (q[0] === 0) {
        const x = q[1], y = q[2];
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[3];
      } else {
        const a = q[1], b = q[2];
        const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
        const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (let j = 0; j <= n; j++) {
          const k = j / n, x = Math.floor(ax + (bx - ax) * k), y = Math.floor(ay + (by - ay) * k);
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const i = y * size + x;
          const dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + q[4];
          if (!col[i] || dv >= dep[i] - 0.5) px[i] = q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return yogurt_maker_iso;
},
function(){
const foot_warmer_iso = (() => {
  // 足温器　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, DX = -1, DY = 0, TAU = Math.PI * 2;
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
  const ramps = {}, inks = {};
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function R(h) {
    if (!ramps[h]) { const b = rgb(h); ramps[h] = [mix(b, DARK, 0.55), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.58)].map(pack); }
    return ramps[h];
  }
  function C(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function F(h) { const c = C(h); return ramps["f" + h] || (ramps["f" + h] = [c, c, c, c, c]); }
  function noise(x, y) {
    let n = (Math.round(x) * 374761393 + Math.round(y) * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 7;
  }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, curB = 0;
  let K = 1, EDGE = 6;
  const OX = 40 + DX, OY = 56 + DY;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax=0:縦(z)方向 1:奥行き(y)方向 2:横(x)方向に伸びる凸多角柱
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [], n = P.length;
    const at = (u, v, w) => ax === 0 ? [u, v, w] : ax === 1 ? [u, w, v] : [w, u, v];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const v = at(ey, -ex, 0);
      pl.push(v[0], v[1], v[2], ey * p[0] - ex * p[1]);
    }
    const u = at(0, 0, 1);
    pl.push(u[0], u[1], u[2], a1, -u[0], -u[1], -u[2], -a0);
    const all = [];
    for (const p of P) all.push(at(p[0], p[1], a0), at(p[0], p[1], a1));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], p[j]); hi[j] = Math.max(hi[j], p[j]); }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // 以降の部品を pivot 中心に回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    bias(v) { curB = v || 0; }, // 重なりの前後を調整（ガラスの内側を見せるときなど）
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・持ち手・手足用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    proj(x, y, z) { // 立体の座標から画面上の位置を求める
      const w = world(x, y, z);
      return [Math.round(40 + K * (w[0] - w[1])), Math.round(56 + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    seg(a, b, color, lift) { // 奥行きを考慮する1pxの線
      over.push([1, world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), C(color), lift || 0]);
    },
    path(pts, color, lift) { for (let i = 1; i < pts.length; i++) S.seg(pts[i - 1], pts[i], color, lift); },
    d(x, y, color) { over.push([0, Math.round(x) + DX, Math.round(y) + DY, C(color)]); },
    l(x0, y0, x1, y1, color) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.d(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, color);
    },
    spark(x, y, r, color) {
      const c = color || "#ffc930";
      for (let k = 1; k <= r; k++) { const q = k === r ? c : "#ffffff"; S.d(x - k, y, q); S.d(x + k, y, q); S.d(x, y - k, q); S.d(x, y + k, q); }
      S.d(x, y, "#ffffff");
      if (r > 2) { S.d(x - 1, y - 1, c); S.d(x + 1, y + 1, c); S.d(x + 1, y - 1, c); S.d(x - 1, y + 1, c); }
    },
    steam(x, y, n, f, seed, amp) { // 立ちのぼる湯気
      for (let i = 0; i < n; i++) {
        const m = (((i - f + seed) % 16) + 16) % 16;
        if (m > 10) continue;
        const sx = x + Math.round((amp || 2) * Math.sin((i - f + seed) * TAU / 16)), sy = y - i;
        const thick = m > 1 && m < 9;
        S.d(sx, sy, "#ffffff"); S.d(sx + 1, sy, thick ? "#e4eaf7" : "#8f9bc0");
        if (thick) { S.d(sx - 1, sy, "#8f9bc0"); S.d(sx + 2, sy, "#8f9bc0"); }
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
      let A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      if (Math.abs(A) < 1e-9) A = 1e-9;
      const D = B * B - A * Cc;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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

  function build(f, ph, S) {
    const pulse = (Math.sin(ph * 2) + 1) / 2;
    const fluff = (main, hi, lo) => (x, y, z) => { const n = noise(x + z, y * 2 - z); return R(n === 0 ? lo : n === 1 ? hi : main); };
    const brown = fluff("#96592f", "#bb7a42", "#74432a"), top = fluff("#c4854a", "#dfa466", "#a96a3a");
    // 電源コード
    S.chain([[16, -8, 4], [21, -13, 1.5], [15, -18, 1.5], [6, -17, 1.5]], 1.2, 1.2, R("#383046"));
    S.vpr(0, 14, [[-22, -10], [-18, -13], [18, -13], [22, -10], [22, 9], [18, 12], [-18, 12], [-22, 9]], R("#96592f"), brown);
    S.ell(0, -1, 14, 21, 12, 8, R("#c4854a"), top);
    // 二つの足入れ口（手前の面）
    for (const cx of [-10.5, 10.5]) {
      S.ell(cx, 12, 8.5, 10, 2.8, 8.6, R("#d9ab78"), (x, y, z) => {
        const d = Math.hypot((x - cx) / 7.2, (z - 8.5) / 6.2);
        if (d > 1) return fluff("#d9ab78", "#f2cf9c", "#b58357")(x, y, z);
        if (d > 0.82) return F("#5a2014");
        const e = Math.hypot((x - cx) / (6 + pulse), (z - 6.5) / (4.6 + pulse));
        return F(e < 0.38 ? "#ffe466" : e < 0.66 ? "#ffb030" : e < 0.95 ? "#f57a1e" : "#b8421a");
      });
    }
    S.ell(0, 6, 20, 4.4, 3.4, 1.8, R("#f2f5fc"));
    const q = S.proj(0, 7, 22); S.d(q[0] - 1, q[1], "#ff9f38"); S.d(q[0], q[1], "#ff9f38"); S.d(q[0] + 1, q[1], pulse > 0.5 ? "#ffe466" : "#c25216");
    // 温かい波線と湯気
    [[22, 30, 0], [40, 24, 5], [58, 30, 10]].forEach(([x, base, o]) => {
      for (let i = 0; i < 17; i++) {
        if ((i + o - f + 96) % 16 > 11) continue;
        const sx = x + Math.round(2.4 * Math.sin((i - f) * TAU / 12)), sy = base - i;
        S.d(sx, sy, "#ff9f38"); S.d(sx + 1, sy, "#e85a20"); S.d(sx - 1, sy, "#ffd070");
      }
    });
    S.steam(31, 22, 13, f, 3); S.steam(50, 22, 14, f, 11);
  }

  function render(f) {
    prims = []; over = []; curM = null; curT = null; curB = 0;
    build(f, f * TAU / N, S);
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
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + EDGE, o = oid[i];
        const edge = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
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
      if (q[0] === 0) {
        const x = q[1], y = q[2];
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[3];
      } else {
        const a = q[1], b = q[2];
        const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
        const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (let j = 0; j <= n; j++) {
          const k = j / n, x = Math.floor(ax + (bx - ax) * k), y = Math.floor(ay + (by - ay) * k);
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const i = y * size + x;
          const dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + q[4];
          if (!col[i] || dv >= dep[i] - 0.5) px[i] = q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return foot_warmer_iso;
},
function(){
const chocolate_fountain_iso = (() => {
  // チョコレートファウンテン　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, DX = 0, DY = 3, TAU = Math.PI * 2;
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
  const ramps = {}, inks = {};
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function R(h) {
    if (!ramps[h]) { const b = rgb(h); ramps[h] = [mix(b, DARK, 0.55), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.58)].map(pack); }
    return ramps[h];
  }
  function C(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function F(h) { const c = C(h); return ramps["f" + h] || (ramps["f" + h] = [c, c, c, c, c]); }
  function noise(x, y) {
    let n = (Math.round(x) * 374761393 + Math.round(y) * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 7;
  }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, curB = 0;
  let K = 1, EDGE = 6;
  const OX = 40 + DX, OY = 56 + DY;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax=0:縦(z)方向 1:奥行き(y)方向 2:横(x)方向に伸びる凸多角柱
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [], n = P.length;
    const at = (u, v, w) => ax === 0 ? [u, v, w] : ax === 1 ? [u, w, v] : [w, u, v];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const v = at(ey, -ex, 0);
      pl.push(v[0], v[1], v[2], ey * p[0] - ex * p[1]);
    }
    const u = at(0, 0, 1);
    pl.push(u[0], u[1], u[2], a1, -u[0], -u[1], -u[2], -a0);
    const all = [];
    for (const p of P) all.push(at(p[0], p[1], a0), at(p[0], p[1], a1));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], p[j]); hi[j] = Math.max(hi[j], p[j]); }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // 以降の部品を pivot 中心に回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    bias(v) { curB = v || 0; }, // 重なりの前後を調整（ガラスの内側を見せるときなど）
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・持ち手・手足用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    proj(x, y, z) { // 立体の座標から画面上の位置を求める
      const w = world(x, y, z);
      return [Math.round(40 + K * (w[0] - w[1])), Math.round(56 + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    seg(a, b, color, lift) { // 奥行きを考慮する1pxの線
      over.push([1, world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), C(color), lift || 0]);
    },
    path(pts, color, lift) { for (let i = 1; i < pts.length; i++) S.seg(pts[i - 1], pts[i], color, lift); },
    d(x, y, color) { over.push([0, Math.round(x) + DX, Math.round(y) + DY, C(color)]); },
    l(x0, y0, x1, y1, color) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.d(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, color);
    },
    spark(x, y, r, color) {
      const c = color || "#ffc930";
      for (let k = 1; k <= r; k++) { const q = k === r ? c : "#ffffff"; S.d(x - k, y, q); S.d(x + k, y, q); S.d(x, y - k, q); S.d(x, y + k, q); }
      S.d(x, y, "#ffffff");
      if (r > 2) { S.d(x - 1, y - 1, c); S.d(x + 1, y + 1, c); S.d(x + 1, y - 1, c); S.d(x - 1, y + 1, c); }
    },
    steam(x, y, n, f, seed, amp) { // 立ちのぼる湯気
      for (let i = 0; i < n; i++) {
        const m = (((i - f + seed) % 16) + 16) % 16;
        if (m > 10) continue;
        const sx = x + Math.round((amp || 2) * Math.sin((i - f + seed) * TAU / 16)), sy = y - i;
        const thick = m > 1 && m < 9;
        S.d(sx, sy, "#ffffff"); S.d(sx + 1, sy, thick ? "#e4eaf7" : "#8f9bc0");
        if (thick) { S.d(sx - 1, sy, "#8f9bc0"); S.d(sx + 2, sy, "#8f9bc0"); }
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
      let A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      if (Math.abs(A) < 1e-9) A = 1e-9;
      const D = B * B - A * Cc;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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

  function build(f, ph, S) {
    K = 0.77;
    function fall(z0, z1, rb, rt) {
      S.cyl(0, 0, z0, z1, rb, rt, R("#72351c"), (x, y, z, nx, ny, nz) => {
        if (nz > 0.5) return R("#9b5128");
        const lane = Math.floor((Math.atan2(y, x) + Math.PI) * 4.2);
        if (z < z0 + 1.8 + Math.sin(f * TAU / 16 + lane * 2) * 1.6 && lane % 2) return null;
        const m = (((-Math.round(z) - f + lane * 5) % 16) + 16) % 16;
        return R(m < 4 ? "#c8794a" : lane % 3 === 0 ? "#4c2114" : lane % 3 === 1 ? "#8a4522" : "#72351c");
      });
    }
    function tray(z, r) {
      S.cyl(0, 0, z, z + 2.6, r - 1.5, r, R("#cdd7e8"), (x, y, zz, nx, ny, nz) => {
        const d = Math.hypot(x, y);
        if (nz > 0.5) return R(d > r - 2 ? "#f6fbff" : "#9b5128");
        return R("#b6c2da");
      });
    }
    S.cyl(0, 0, 0, 8, 17, 21, R("#9fabc6"));
    S.cyl(0, 0, 8, 10.5, 21, 22, R("#cdd7e8"), (x, y, z, nx, ny, nz) => {
      const d = Math.hypot(x, y);
      if (nz > 0.5 && d < 19.5) {
        const w = Math.sin(d * 1.1 - f * TAU / 16);
        return R(w > 0.75 ? "#9b5128" : "#72351c");
      }
      return R("#dfe6f4");
    });
    S.cyl(0, 0, 10, 44, 3.4, 3.4, R("#9fabc6"));
    fall(10, 21, 16.5, 14.5);
    tray(20, 15.5);
    fall(22, 32, 11.5, 9.5);
    tray(31, 10.5);
    fall(33, 43, 6.8, 4.8);
    S.ell(0, 0, 43, 5.6, 5.6, 3, R("#72351c"), (x, y, z) => R(Math.hypot(x + 1.5, y - 2) < 1.6 && z > 44 ? "#c8794a" : "#72351c"));
    S.ell(0, 0, 47, 2.4, 2.4, 3, R("#cdd7e8"));
    // 串の苺
    for (const s of [-1, 1]) {
      const bob = Math.round(Math.sin(ph * 2 + s));
      const x = s * 17, y = -s * 17;
      S.chain([[x, y, 22 + bob], [x * 1.22, y * 1.22, 42 + bob]], 0.9, 0.9, R("#e8c48c"), 0.7);
      S.ell(x, y, 19 + bob, 5.2, 5.2, 6, R("#d02c38"), (lx, ly, lz) => {
        if (s > 0 && lz < 18 + bob + Math.sin((lx + ly) * 0.9)) return R("#72351c");
        return R(noise(lx * 2 + lz, ly * 2 + lz) === 2 ? "#ffe466" : "#d8303c");
      });
      S.ell(x, y, 25 + bob, 4.4, 4.4, 1.8, R("#35984a"));
      S.ell(x, y, 27 + bob, 1.2, 1.2, 1.6, R("#66c255"));
    }
    if (f % 24 < 8) S.spark(30, 12, f % 24 < 3 ? 2 : 3, "#ffc930");
    if ((f + 12) % 24 < 8) S.spark(52, 20, 2, "#ffc930");
  }

  function render(f) {
    prims = []; over = []; curM = null; curT = null; curB = 0;
    build(f, f * TAU / N, S);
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
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + EDGE, o = oid[i];
        const edge = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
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
      if (q[0] === 0) {
        const x = q[1], y = q[2];
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[3];
      } else {
        const a = q[1], b = q[2];
        const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
        const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (let j = 0; j <= n; j++) {
          const k = j / n, x = Math.floor(ax + (bx - ax) * k), y = Math.floor(ay + (by - ay) * k);
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const i = y * size + x;
          const dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + q[4];
          if (!col[i] || dv >= dep[i] - 0.5) px[i] = q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return chocolate_fountain_iso;
},
function(){
const lemon_sour_iso = (() => {
  // レモンサワー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, DX = -5, DY = 6, TAU = Math.PI * 2;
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
  const ramps = {}, inks = {};
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function R(h) {
    if (!ramps[h]) { const b = rgb(h); ramps[h] = [mix(b, DARK, 0.55), mix(b, DARK, 0.27), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.58)].map(pack); }
    return ramps[h];
  }
  function C(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function F(h) { const c = C(h); return ramps["f" + h] || (ramps["f" + h] = [c, c, c, c, c]); }
  function noise(x, y) {
    let n = (Math.round(x) * 374761393 + Math.round(y) * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 7;
  }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, curB = 0;
  let K = 1, EDGE = 6;
  const OX = 40 + DX, OY = 56 + DY;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax=0:縦(z)方向 1:奥行き(y)方向 2:横(x)方向に伸びる凸多角柱
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [], n = P.length;
    const at = (u, v, w) => ax === 0 ? [u, v, w] : ax === 1 ? [u, w, v] : [w, u, v];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const v = at(ey, -ex, 0);
      pl.push(v[0], v[1], v[2], ey * p[0] - ex * p[1]);
    }
    const u = at(0, 0, 1);
    pl.push(u[0], u[1], u[2], a1, -u[0], -u[1], -u[2], -a0);
    const all = [];
    for (const p of P) all.push(at(p[0], p[1], a0), at(p[0], p[1], a1));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], p[j]); hi[j] = Math.max(hi[j], p[j]); }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // 以降の部品を pivot 中心に回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    bias(v) { curB = v || 0; }, // 重なりの前後を調整（ガラスの内側を見せるときなど）
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・持ち手・手足用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    proj(x, y, z) { // 立体の座標から画面上の位置を求める
      const w = world(x, y, z);
      return [Math.round(40 + K * (w[0] - w[1])), Math.round(56 + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    seg(a, b, color, lift) { // 奥行きを考慮する1pxの線
      over.push([1, world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), C(color), lift || 0]);
    },
    path(pts, color, lift) { for (let i = 1; i < pts.length; i++) S.seg(pts[i - 1], pts[i], color, lift); },
    d(x, y, color) { over.push([0, Math.round(x) + DX, Math.round(y) + DY, C(color)]); },
    l(x0, y0, x1, y1, color) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.d(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, color);
    },
    spark(x, y, r, color) {
      const c = color || "#ffc930";
      for (let k = 1; k <= r; k++) { const q = k === r ? c : "#ffffff"; S.d(x - k, y, q); S.d(x + k, y, q); S.d(x, y - k, q); S.d(x, y + k, q); }
      S.d(x, y, "#ffffff");
      if (r > 2) { S.d(x - 1, y - 1, c); S.d(x + 1, y + 1, c); S.d(x + 1, y - 1, c); S.d(x - 1, y + 1, c); }
    },
    steam(x, y, n, f, seed, amp) { // 立ちのぼる湯気
      for (let i = 0; i < n; i++) {
        const m = (((i - f + seed) % 16) + 16) % 16;
        if (m > 10) continue;
        const sx = x + Math.round((amp || 2) * Math.sin((i - f + seed) * TAU / 16)), sy = y - i;
        const thick = m > 1 && m < 9;
        S.d(sx, sy, "#ffffff"); S.d(sx + 1, sy, thick ? "#e4eaf7" : "#8f9bc0");
        if (thick) { S.d(sx - 1, sy, "#8f9bc0"); S.d(sx + 2, sy, "#8f9bc0"); }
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
      let A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      if (Math.abs(A) < 1e-9) A = 1e-9;
      const D = B * B - A * Cc;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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

  function build(f, ph, S) {
    const handle = [[10, -10, 34], [16, -16, 33], [18, -18, 24], [16, -16, 14], [10, -10, 11]];
    S.chain(handle, 2.8, 2.8, R("#bcdcf0"), 1.4);
    // ジョッキ（分厚い底とガラス）
    S.cyl(0, 0, 0, 5, 15.5, 16, R("#93b9d8"), (x, y, z, nx) => R(z > 3 ? "#bcdcf0" : "#93b9d8"));
    S.cyl(0, 0, 5, 42, 16, 16, R("#f8ec9c"), (x, y, z, nx, ny, nz) => {
      const d = Math.hypot(x, y);
      if (nz > 0.5) return R(d > 13.6 ? "#def0fb" : Math.sin(x / 3 + ph * 2) + Math.sin(y / 2.5 - ph) > 1.1 ? "#ffffff" : "#fff6b8");
      const u = (nx - ny) * 0.707;
      if (u > -0.78 && u < -0.6) return F("#ffffff");
      if (Math.abs(u) > 0.9) return R("#bcdcf0");
      if (z > 37.5 + Math.sin(u * 4 + ph * 2) * 0.8) return R("#def0fb");
      if (z > 36) return F("#ffffff");
      return R("#f8ec9c");
    });
    // 中の角氷とレモン輪切り
    S.bias(40);
    function ice(cx, cy, cz, a) {
      S.xf(Rz(a), [cx, cy, cz]);
      S.box(cx, cy, cz, 4.2, 4.2, 4.2, R("#d4eefc"), (x, y, z) => {
        const e = (Math.abs(x - cx) > 3.3) + (Math.abs(y - cy) > 3.3) + (Math.abs(z - cz) > 3.3);
        return R(e >= 2 ? "#ffffff" : "#cdeafa");
      });
      S.xf(null);
    }
    ice(-4, 12, 28 + Math.sin(ph), 0.3 + 0.3 * Math.sin(ph));
    ice(12, 3, 15 + Math.sin(ph + 2), -0.4 + 0.3 * Math.sin(ph + 2));
    function slice(cx, cy, cz, a) {
      S.xf(Rx(-Math.PI / 2), [cx, cy, cz]);
      S.cyl(cx, cy, cz - 0.6, cz + 0.6, 7, 7, R("#ffc930"), (x, y) => {
        const u = x - cx, v = y - cy, d = Math.hypot(u, v);
        if (d > 5.8) return R("#ffc930");
        if (d > 4.6 || d < 1.2) return F("#fffbe0");
        const t = ((Math.atan2(v, u) + a) % (TAU / 6) + TAU / 6) % (TAU / 6);
        return F(t * d < 0.95 ? "#fffbe0" : "#ffe466");
      });
      S.xf(null);
    }
    slice(1, 15.5, 16, ph / 3);
    S.bias(0);
    // 泡
    for (let i = 0; i < 14; i++) {
      const a = -0.5 + (i * 7 % 14) / 14 * 2.6, z = 7 + ((i * 11 + f * (i % 2 ? 33 : 66) / 48) % 28);
      const p = S.proj(16 * Math.cos(a), 16 * Math.sin(a), z), x = p[0] + Math.round(Math.sin(ph * 4 + i));
      S.d(x, p[1], "#ffffff");
      if (i % 3 === 0) { S.d(x + 1, p[1], "#ffffff"); S.d(x, p[1] + 1, "#d8c458"); S.d(x + 1, p[1] + 1, "#ffffff"); }
    }
    // 縁
    const rim = [];
    for (let i = 0; i <= 40; i++) { const a = i * TAU / 40; rim.push([15.5 * Math.cos(a), 15.5 * Math.sin(a), 42.5]); }
    S.path(rim, "#ffffff", 2);
    slice(-12, 10, 45, 0.3);
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 12) % 24;
      if (t < 12) { const p = S.proj(-4 + i * 4, 2 - i * 2, 44 + t * 0.7); S.d(p[0], p[1], "#5db4ee"); S.d(p[0], p[1] - 1, "#b4e6ff"); }
    }
    if (f % 24 < 10) S.spark(12, 14, f % 24 < 3 || f % 24 > 6 ? 1 : 3, "#ffc930");
  }

  function render(f) {
    prims = []; over = []; curM = null; curT = null; curB = 0;
    build(f, f * TAU / N, S);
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
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + EDGE, o = oid[i];
        const edge = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d);
        px[i] = edge ? lin[i] : col[i];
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
      if (q[0] === 0) {
        const x = q[1], y = q[2];
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[3];
      } else {
        const a = q[1], b = q[2];
        const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
        const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (let j = 0; j <= n; j++) {
          const k = j / n, x = Math.floor(ax + (bx - ax) * k), y = Math.floor(ay + (by - ay) * k);
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const i = y * size + x;
          const dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + q[4];
          if (!col[i] || dv >= dep[i] - 0.5) px[i] = q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return lemon_sour_iso;
}
]);
