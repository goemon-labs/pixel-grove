window.pixelBatch("4461-iso",[
function(){
const sahlep_drink_iso = (() => {
  // サーレップ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, DX = -1, DY = 7, TAU = Math.PI * 2;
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
    K = 0.88;
    const open = (1 - Math.cos(ph + 2.2)) / 2;
    S.cyl(0, 0, 0, 3, 19, 23, R("#e8edf8"), (x, y, z, nx, ny, nz) => R(nz > 0.5 && Math.abs(Math.hypot(x, y) - 19) < 0.8 ? "#d99f26" : "#eef2fa"));
    S.chain([[10, -10, 19], [15, -15, 19], [16, -16, 12], [9, -9, 8]], 2.4, 2.4, R("#d35a5e"), 1.2);
    S.cyl(0, 0, 3, 7, 8, 8, R("#d99f26"));
    S.cyl(0, 0, 6, 23, 10, 16, R("#d35a5e"), (x, y, z, nx, ny, nz) => {
      const d = Math.hypot(x, y);
      if (nz > 0.5) {
        if (d > 13.4) return R("#ffd045");
        const a = Math.atan2(y, x), k = ((a % (TAU / 6)) + TAU / 6) % (TAU / 6);
        if (d < 2.2) return F("#8a4a20");
        if (d < 10 && Math.min(k, TAU / 6 - k) * d < 0.7) return F("#b86a30");
        if (Math.abs(d - 11) < 0.7 && Math.floor(a * 6) & 1) return F("#d29560");
        return R("#fff5e2");
      }
      if (Math.abs(z - 19.5) < 0.8 || Math.abs(z - 8.5) < 0.8) return R("#ffd045");
      const u = (Math.atan2(y, x) + Math.PI) % (TAU / 12) * d;
      if (Math.hypot(u - d * TAU / 24, z - 14) < 2.2) return R("#ffd045");
      return R("#d35a5e");
    });
    S.steam(32, 32, 8 + Math.round(open * 17), f, 0, 2);
    S.steam(41, 34, 9 + Math.round(open * 19), f, 7, 3);
    S.steam(49, 32, 7 + Math.round(open * 15), f, 12, 2);
    // 真鍮の蓋
    const lz = 27 + open * 17;
    S.xf(Ry(open * 0.4), [-3, -3, lz], [open * 3 - 1, -open * 5, 0]);
    S.ell(-3, -3, lz, 14.5, 14.5, 7, R("#d99f26"), (x, y, z) => z < lz ? null : R(Math.abs(z - lz - 1.6) < 0.7 ? "#a86f16" : "#e8b030"));
    S.cyl(-3, -3, lz - 0.8, lz + 1, 15.4, 15.4, R("#ffd045"));
    S.ell(-3, -3, lz + 9, 3, 3, 2.8, R("#ffd045"));
    S.xf(null);
    if (open > 0.7) { S.spark(12, 22, f % 4 < 2 ? 2 : 3, "#ffc930"); S.spark(70, 34, 2, "#ffc930"); }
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
return sahlep_drink_iso;
},
function(){
const aojiru_iso = (() => {
  // 青汁　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, DX = -7, DY = 9, TAU = Math.PI * 2;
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
    K = 0.89;
    const sw = Math.sin(ph) * 1.6;
    // ケールの大きな葉（奥）
    const leaf = [[0, 40, 11, 9], [-7, 34, 8, 7], [7, 35, 8, 8], [-9, 25, 7, 7], [8, 25, 7, 7], [-6, 17, 6, 6], [5, 17, 6, 6], [0, 28, 10, 12], [1, 49, 5, 5]];
    leaf.forEach(([dx, z, rx, rz], i) => {
      const k = sw * (z - 8) / 40, cx = -9 + dx + k, cy = -11 - dx * 0.35;
      S.ell(cx, cy, z, rx, 2.6 + (i % 2) * 0.5, rz, R("#2e8040"), (x, y, zz) => {
        const u = x - (-9 + k);
        if (Math.abs(u - (zz - 28) * 0.05) < 1) return R("#c6ee9a");
        if (Math.abs((((zz - Math.abs(u) * 0.8) % 7) + 7) % 7 - 3.5) < 0.7) return R("#8fd066");
        return R(noise(x, zz) === 0 ? "#1c5a38" : i % 2 ? "#2e8040" : "#3f9c46");
      });
    });
    S.chain([[-8, -9, 2], [-9, -10, 14]], 2, 1.6, R("#a4dc78"));
    // どっしりしたガラス杯と緑の飲み物
    S.cyl(2, 3, 0, 5, 11, 11.5, R("#bcdcf0"), (x, y, z) => R(z > 3 ? "#def0fb" : "#93b9d8"));
    S.cyl(2, 3, 5, 33, 11.5, 13.5, R("#236e34"), (x, y, z, nx, ny, nz) => {
      const u = (nx - ny) * 0.707, X = x - 2, Y = y - 3;
      if (nz > 0.5) {
        const d = Math.hypot(X, Y);
        if (d > 11.6) return R("#def0fb");
        return R(Math.sin(X / 3 + ph * 2) + Math.sin(Y / 3 - ph * 2) > 1 ? "#9ad862" : "#4f9e3e");
      }
      if (u > -0.76 && u < -0.58) return F("#ffffff");
      const top = 27 + 1.8 * Math.sin(ph * 2) * u + Math.sin(u * 5 + ph * 2) * 0.6;
      if (z > top) return R(Math.abs(u) > 0.9 ? "#93b9d8" : "#d4ecfa");
      if (z > top - 1.8) return R("#9ad862");
      return R(noise(X + z, Y - z) === 0 ? "#2e8a3c" : "#236e34");
    });
    for (let i = 0; i < 6; i++) {
      const z = 8 + ((i * 9 + f * 24 / 48) % 18), a = -0.2 + i * 0.4;
      const p = S.proj(2 + 12.5 * Math.cos(a), 3 + 12.5 * Math.sin(a), z); S.d(p[0], p[1], "#9ad862");
    }
    const rim = [];
    for (let i = 0; i <= 32; i++) { const a = i * TAU / 32; rim.push([2 + 13.2 * Math.cos(a), 3 + 13.2 * Math.sin(a), 33.6]); }
    S.path(rim, "#ffffff", 2);
    // 粉の小袋
    S.xf(Rz(-0.35), [17, -5, 9]);
    S.box(17, -5, 9, 6, 2.4, 9, R("#d4e89a"), (x, y, z, nx, ny) => {
      if (z > 15.5) return R(Math.floor(x) & 1 ? "#6f8c3c" : "#a8c466");
      if (ny > 0.5 && Math.hypot(x - 17, (z - 8) * 0.8) < 3.6) return R(Math.abs((x - 17) - (z - 8) * 0.6) < 0.7 ? "#b2e57a" : "#35984a");
      return R("#d4e89a");
    });
    S.xf(null);
    if (f % 24 < 12) S.spark(64, 16, f % 24 < 4 || f % 24 > 8 ? 1 : 3, "#66c255");
    if ((f + 12) % 24 < 8) S.spark(70, 36, 2, "#66c255");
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
return aojiru_iso;
},
function(){
const hibiscus_tea_iso = (() => {
  // ハイビスカスティー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, DX = -2, DY = 5, TAU = Math.PI * 2;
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
    const bob = Math.sin(ph);
    S.cyl(0, 0, 0, 3, 20, 20, R("#9c5528"), (x, y, z, nx, ny, nz) => R(nz > 0.5 ? (Math.abs(Math.hypot(x, y) % 5 - 2.5) < 0.5 ? "#9c5528" : "#c47a38") : "#72391f"));
    S.chain([[11, -11, 25], [17, -17, 24], [17, -17, 15], [10, -10, 10]], 2.3, 2.3, R("#bcdcf0"), 1.2);
    S.cyl(0, 0, 3, 8, 9, 14.5, R("#c0163c"), (x, y, z) => R(z < 5 ? "#bcdcf0" : "#8a0e2e"));
    S.cyl(0, 0, 8, 31, 14.5, 15.5, R("#c0163c"), (x, y, z, nx, ny, nz) => {
      const u = (nx - ny) * 0.707, d = Math.hypot(x, y);
      if (nz > 0.5) {
        if (d > 13.6) return R("#def0fb");
        return R(Math.hypot(x + 4, y - 3) < 4 ? "#ff6a70" : "#c0163c");
      }
      if (u > -0.76 && u < -0.58) return F("#ffffff");
      if (z > 27) return R(Math.abs(u) > 0.9 ? "#93b9d8" : "#d4ecfa");
      const w = Math.sin((x - y) / 3.2 + z / 4 - ph * 2) + Math.sin(z / 3 - (x + y) / 5 + ph);
      return R(w > 1.2 ? "#e8304c" : w < -1.3 ? "#8a0e2e" : "#c0163c");
    });
    const rim = [];
    for (let i = 0; i <= 32; i++) { const a = i * TAU / 32; rim.push([15.3 * Math.cos(a), 15.3 * Math.sin(a), 31.6]); }
    S.path(rim, "#ffffff", 2);
    function flower(x, y, z, r, a, front) {
      if (front) S.bias(40);
      for (let k = 0; k < 5; k++) { const t = a + k * TAU / 5; S.ell(x + r * 0.62 * Math.cos(t), y + r * 0.62 * Math.sin(t), z + (front ? r * 0.3 * Math.sin(t * 1) : 0), r * 0.6, r * 0.6, r * (front ? 0.55 : 0.4), R(k % 2 ? "#e8304c" : "#d01c44")); }
      S.ell(x, y, z + r * 0.45, r * 0.34, r * 0.34, r * 0.3, R("#5a0820"));
      S.ell(x, y, z + r * 0.8, r * 0.16, r * 0.16, r * 0.2, R("#ffe466"));
      S.bias(0);
    }
    flower(1, 15, 16 + bob, 4.6, 0.4 + 0.2 * bob, true);
    flower(13, 9, 12 - bob, 3.6, 1.6, true);
    flower(-5, 18, 5.5, 5.4, -0.5);
    S.ell(3, 19, 4, 3.6, 2, 1, R("#35984a"));
    // 蜂蜜の匙
    S.chain([[-3, 3, 49], [10, -10, 52], [17, -17, 54]], 1.4, 1.4, R("#cdd7e8"), 0.9);
    S.ell(-4, 4, 48.5, 6, 6, 2.8, R("#cdd7e8"), (x, y, z) => R(z > 49.5 && Math.hypot(x + 4, y - 4) < 4.6 ? "#ffd045" : "#cdd7e8"));
    const t = f % 24;
    if (t < 16) {
      S.chain([[-3, 7, 47], [-3, 7, 47 - t * 0.55]], 0.9, 0.9, R("#ffd045"));
      S.ell(-3, 7, 46 - t * 0.7, 2, 2, 2.6, R("#ffc930"));
    } else {
      const k = (t - 16) / 8;
      S.chain([[-3, 7, 47], [-3, 7, 38 + k * 8]], 0.8, 0.8, R("#ffd045"));
      if (t < 20) S.ell(-3, 7, 35 - (t - 16) * 0.8, 1.8, 1.8, 2.2, R("#ffc930"));
    }
    if (t >= 19) { const p = S.proj(-3, 7, 32); for (const s of [-1, 1]) { S.d(p[0] + s * 4, p[1], "#ffd045"); S.d(p[0] + s * 6, p[1] - 2, "#d99f26"); } }
    if (t < 12) S.spark(66, 30, t < 4 || t > 8 ? 1 : 3, "#ff6a70");
    if ((f + 12) % 24 < 10) S.spark(12, 22, 2, "#ffc930");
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
return hibiscus_tea_iso;
},
function(){
const music_box_ballerina_iso = (() => {
  // オルゴールの踊り子　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, DX = 2, DY = 5, TAU = Math.PI * 2;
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
    K = 0.84;
    const c = Math.cos(ph * 2), s = Math.sin(ph * 2);
    // 開いた蓋と鏡
    S.box(0, -14, 31, 18, 2, 17, R("#d02c38"), (x, y, z, nx, ny) => {
      if (ny > 0.5) {
        const ex = Math.abs(x), ez = Math.abs(z - 31);
        if (ex > 16.4 || ez > 15.4) return R("#d02c38");
        if (ex > 13.6 || ez > 12.6) return R("#ffd045");
        const g = x + z;
        if (Math.abs(g - 26) < 1.6 || Math.abs(g - 33) < 0.7 || Math.abs(g - 45) < 0.8) return F("#ffffff");
        return F(z > 34 ? "#d4ecfa" : "#bcdcf2");
      }
      return R("#d02c38");
    });
    // 箱の本体
    S.box(0, 0, 7, 18, 13, 7, R("#d02c38"), (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return R(Math.abs(x) > 16 || Math.abs(y) > 11 ? "#ffd045" : noise(x, y) === 0 ? "#6e1532" : "#942040");
      if (Math.abs(z - 11.5) < 0.8 || Math.abs(z - 2.5) < 0.8) return R("#ffd045");
      if (ny > 0.5) {
        const d = Math.hypot(x, z - 7);
        if (d < 3.4) return d < 1.1 || (Math.abs(x) < 0.7 && z < 7) ? F("#251728") : R("#ffd045");
        if (Math.hypot(Math.abs(x) - 13, z - 7) < 2) return R("#ffd045");
      }
      return R("#d02c38");
    });
    S.cyl(0, 2, 14, 16, 7.5, 7, R("#ffd045"));
    // 踊り子
    const skin = R("#f6c4a2"), cx = 0, cy = 2;
    S.chain([[cx, cy, 16], [cx, cy, 25]], 1.2, 1.3, skin, 0.8);
    S.ell(cx, cy, 16.5, 1.5, 1.5, 1.4, R("#ee7fa8"));
    S.chain([[cx, cy, 24], [cx + 7 * c, cy + 7 * s, 21], [cx + 2 * c, cy + 2 * s, 19]], 1.1, 1, skin, 0.8);
    S.cyl(cx, cy, 24, 26.4, 10, 8, R("#e6ebf8"), (x, y, z, nx, ny, nz) => {
      const a = Math.atan2(y - cy, x - cx) - ph * 2, k = Math.floor((a + TAU * 3) / (TAU / 12)) & 1, d = Math.hypot(x - cx, y - cy);
      return R(d > 6.4 && k ? "#ffa9c4" : k ? "#c6cee8" : "#ffffff");
    });
    S.cyl(cx, cy, 26, 33, 2.4, 3.2, R("#ffffff"));
    const arm = 3 + 7 * Math.abs(c);
    for (const g of [-1, 1]) {
      const ux = c * g, uy = s * g;
      S.chain([[cx + 2.6 * ux, cy + 2.6 * uy, 32], [cx + arm * ux, cy + arm * uy, 35], [cx + arm * 0.55 * ux, cy + arm * 0.55 * uy, 42]], 1.1, 0.9, skin, 0.8);
    }
    // 頭と髪と顔
    const fx = Math.cos(ph * 2 + 0.9), fy = Math.sin(ph * 2 + 0.9);
    S.ell(cx, cy, 38, 4.4, 4.4, 4.6, skin, (x, y, z) => {
      const u = (x - cx) * fx + (y - cy) * fy, v = -(x - cx) * fy + (y - cy) * fx;
      if (z > 40 || u < 0) return R("#85472c");
      if (u > 2.6 && Math.abs(z - 38.4) < 0.8 && Math.abs(Math.abs(v) - 1.8) < 0.8) return F("#251728");
      if (u > 2.6 && Math.abs(z - 35.8) < 0.7 && Math.abs(v) < 0.8) return F("#d02c38");
      return skin;
    });
    S.ell(cx - fx * 1.6, cy - fy * 1.6, 43, 2.4, 2.4, 2.2, R("#85472c"));
    S.ell(cx, cy, 42.6, 1, 1, 0.9, R("#ffd045"));
    // 音符
    [[9, 0, "#d02c38"], [66, 16, "#2555a8"], [12, 32, "#8a3ab0"]].forEach(([x, o, color]) => {
      const t = (f + o) % 48;
      if (t > 40) return;
      const sx = x + Math.round(2 * Math.sin(t * TAU / 16)), sy = 52 - Math.round(t * 0.8);
      for (const [a, b] of [[0, 4], [1, 4], [0, 5], [1, 5], [-1, 5], [2, 0], [2, 1], [2, 2], [2, 3], [2, 4], [3, 1], [4, 2], [3, 0]]) S.d(sx + a - 1, sy + b, color);
      S.d(sx - 1, sy + 4, "#ffffff");
    });
    if (f % 24 < 8) S.spark(56, 14, f % 24 < 3 ? 2 : 3, "#ffc930");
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
return music_box_ballerina_iso;
},
function(){
const flower_crown_iso = (() => {
  // 花かんむり　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, DX = 3, DY = -2, TAU = Math.PI * 2;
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
    K = 0.83;
    const sway = Math.sin(ph), Z = 24;
    const ring = a => [21 * Math.cos(a), 21 * Math.sin(a)];
    // リボン
    [[2.2, "#ee7fa8", 0], [2.55, "#3484d4", 2], [0.75, "#ee7fa8", 4], [0.4, "#ffc930", 1]].forEach(([a, color, o]) => {
      const [x, y] = ring(a), pts = [[x, y, Z]];
      for (let i = 1; i <= 6; i++) {
        const w = Math.sin(i * 0.8 - ph * 2 + o) * i * 0.45;
        pts.push([x * (1 + i * 0.035) + w, y * (1 + i * 0.035) - w, Z - i * 3.6]);
      }
      S.chain(pts, 1.9, 1.5, R(color), 0.9);
    });
    // 蔓の輪
    for (const [off, color, r] of [[1, "#35984a", 2.3], [-1, "#1d6b3c", 2]]) {
      const pts = [];
      for (let i = 0; i <= 72; i++) {
        const a = i * TAU / 72, w = off * Math.sin(a * 9) * 1.6, p = ring(a);
        pts.push([p[0] + Math.cos(a) * w, p[1] + Math.sin(a) * w, Z + off * Math.cos(a * 9) * 1.4]);
      }
      S.chain(pts, r, r, R(color), 1.2);
    }
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10 + 0.3, s = i % 2 ? 1 : -1, [x, y] = ring(a);
      const ex = x + Math.cos(a) * s * 6, ey = y + Math.sin(a) * s * 6, z = Z + Math.sin(ph * 2 + i);
      S.ell((x + ex) / 2 + Math.cos(a) * s, (y + ey) / 2 + Math.sin(a) * s, z, 3.8, 3.8, 1.3, R("#66c255"));
      S.seg([x, y, z + 2], [ex, ey, z + 1], "#b2e57a", 2);
    }
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10 - Math.PI * 0.75, [x0, y0] = ring(a), kind = [1, 0, 2][i % 3];
      const x = x0 + Math.sin(ph + i) * 0.7, y = y0 - Math.sin(ph + i) * 0.7, z = Z + 3 + 0.8 * Math.sin(ph * 2 + i * 2);
      const rot = i + 0.15 * sway;
      if (kind === 0) {
        S.ell(x, y, z + 1, 4.6, 4.6, 3.6, R("#f2f5fc"), (lx, ly, lz) => R(noise(lx * 1.6 + lz, ly * 1.6 - lz) < 2 ? "#b8c2da" : "#f8faff"));
        S.ell(x, y, z + 4.6, 1.3, 1.3, 1, R("#cfe89a"));
      } else {
        for (let k = 0; k < 5; k++) { const t = rot + k * TAU / 5; S.ell(x + 3.2 * Math.cos(t), y + 3.2 * Math.sin(t), z, 2.7, 2.7, 1.9, R(kind === 1 ? "#ee7fa8" : "#3f8ce0")); }
        S.ell(x, y, z + 1.6, 1.9, 1.9, 1.6, R("#ffd045"));
      }
    }
    if (f % 24 < 12) S.spark(40, 28, f % 24 < 4 || f % 24 > 8 ? 1 : 3, "#ffc930");
    if ((f + 12) % 24 < 10) S.spark(69, 16, 2, "#ff8fb0");
    if ((f + 6) % 24 < 10) S.spark(10, 18, 2, "#66b8ee");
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
return flower_crown_iso;
},
function(){
const noh_mask_iso = (() => {
  // 能面　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, DX = -2, DY = 12, TAU = Math.PI * 2;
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
    const t = Math.sin(ph), Z = 31;
    // 朱の結び紐
    for (const s of [-1, 1]) {
      const w = Math.sin(ph * 2 + s) * 2;
      S.chain([[s * 16, -3, 36], [s * 22, -3, 33], [s * 20 + w, -1, 22], [s * 23 + w, 0, 9]], 1.8, 1.5, R("#e8481e"), 0.9);
      S.chain([[s * 22, -3, 33], [s * 25 + w * 0.5, -5, 24], [s * 24 + w, -5, 17]], 1.3, 1.1, R("#b83214"), 0.8);
      S.ell(s * 22, -3, 33, 3, 3, 3, R("#ee6a1e"));
    }
    // 面の厚み（裏側）と顔。うつむく(t>0)と影が深くなり、仰ぐと笑みが浮かぶ
    S.xf(Rx(t * 0.1), [0, 0, Z]);
    S.ell(0, -4, Z, 18, 7, 25, R("#a8845c"));
    const smile = -t;
    S.ell(0, 0, Z, 17, 9, 24, R("#f4ead6"), (x, y, z) => {
      const u = x, v = z - Z, ax = Math.abs(u);
      // 髪：中央分けの生え際と横の房
      const hair = 17.5 - Math.min(ax, 9) * 0.7;
      if (v > hair || (ax > 13.6 && v > -6 + (17 - ax) * 2)) return R(ax < 0.7 ? "#d2c4b4" : (ax > 3 && Math.abs(v - hair - 2.4) < 0.6) ? "#423858" : "#2a2236");
      if (Math.abs(ax - 13) < 0.6 && v < 8 && v > -12) return R("#2a2236");
      // ぼかし眉
      const bx = (ax - 6.2) / 3.4, bz = (v - 10) / 1.7;
      if (bx * bx + bz * bz < 1) return F(bz > -0.2 ? "#2a2236" : "#8d8090");
      // 目
      const ex = ax - 6.4, ez = v - 1.4;
      if (Math.abs(ex) < 4.4) {
        const lid = 1.8 - ex * ex * 0.09;
        if (Math.abs(ez - lid) < 0.75) return F("#1c1624");
        if (ez < lid && ez > -0.9) return F(Math.abs(ex) < 1.5 ? "#1c1624" : "#ffffff");
        if (Math.abs(ez + 1.6) < 0.6) return R(t > 0.25 ? "#a89a92" : "#d2c4b4");
      }
      if (t > 0.25 && Math.abs(v - 3.8) < 1.3 && ax > 2 && ax < 11) return R("#d2c4b4");
      // 鼻
      if (Math.abs(u - 0.8) < 0.7 && v < -0.5 && v > -7) return R("#d2c4b4");
      if (Math.abs(v + 8) < 0.8 && ax < 2.6) return R("#a89a92");
      // 唇（口角が上下する）
      const corner = smile * 1.8 * (ax / 6) * (ax / 6), m = v + 13.6 - corner;
      if (ax < 6.2 && Math.abs(m) < 0.55) return F("#4a0c18");
      if (ax < 6.2 - Math.max(0, m) * 1.1 && m > 0 && m < 2) return F("#c8242c");
      if (ax < 4.6 && m < 0 && m > -2.6 + ax * 0.3) return F(m < -1.2 && ax < 2.4 ? "#ff6a62" : "#c8242c");
      if (t < -0.25 && Math.hypot(ax - 10.5, v + 6) < 2.6) return R("#f6c8b8");
      if (t < -0.25 && v < -19) return R("#d2c4b4");
      return R(u < -3 && v > -4 && v < 9 ? "#fffaf0" : "#f4ead6");
    });
    S.xf(null);
    if (f % 24 < 10) S.spark(14, 16, f % 24 < 3 || f % 24 > 6 ? 1 : 3, "#ffc930");
    if ((f + 12) % 24 < 10) S.spark(66, 18, 2, "#ffc930");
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
return noh_mask_iso;
},
function(){
const mizuhiki_ornament_iso = (() => {
  // 水引の鶴飾り　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, DX = 0, DY = 7, TAU = Math.PI * 2;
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

  K = 0.77;
  function build(f, ph, S) {
    const flap = Math.sin(ph), golds = [];
    const bez = (a, b, c) => {
      const out = [];
      for (let i = 0; i <= 10; i++) { const t = i / 10, u = 1 - t; out.push([0, 1, 2].map(j => u * u * a[j] + 2 * u * t * b[j] + t * t * c[j])); }
      return out;
    };
    // 白い台（三方）
    S.box(0, 0, 6, 11, 9, 6, R("#e8edf8"), (x, y, z, nx, ny) => R(ny > 0.5 && Math.abs(z - 2) < 0.7 || nx > 0.5 && Math.abs(z - 2) < 0.7 ? "#ffd045" : "#e8edf8"));
    S.box(0, 0, 14, 18, 14, 2, R("#f2f5fc"), (x, y, z) => R(z > 15 && Math.max(Math.abs(x) - 4, Math.abs(y)) > 12.4 ? "#ffffff" : "#eef1f9"));
    // 翼（左右がそろって見える向きに少し回す）
    S.xf(Rz(-0.5), [0, 0, 0]);
    const cols = ["#d02c38", "#f6f8ff", "#e8b030", "#d02c38", "#f6f8ff"];
    for (const s of [-1, 1]) {
      for (let k = 4; k >= 0; k--) {
        const tip = [s * (29 - k * 3), -k * 1.2, 57 - k * 6 + flap * (5 - k * 0.7)];
        const p = bez([s * 3, 0, 27], [s * (9 + k), -k, 49 - k * 6 + flap * 2], tip);
        S.chain(p, 1.7, 1.2, R(cols[k]), 0.9);
        if (k === 2) golds.push(p);
      }
    }
    // 尾
    [[-8, -12, 19], [0, -14, 20], [8, -12, 19]].forEach((tip, i) => S.chain(bez([0, -3, 26], [tip[0] * 0.5, -10, 32], tip), 1.6, 1.1, R(i === 1 ? "#e8b030" : "#d02c38"), 0.9));
    // 胴と首と頭
    S.ell(0, 0, 25, 7, 7, 8, R("#d02c38"), (x, y, z) => R(Math.abs(z - 27 + x * x * 0.05) < 0.8 ? "#ffffff" : Math.abs(z - 22 + x * x * 0.05) < 0.8 ? "#ffd045" : "#d02c38"));
    S.chain(bez([-1, 3, 29], [-1, 15, 40], [0, 8, 50]), 2, 1.6, R("#f6f8ff"), 0.9);
    S.chain(bez([2, 2, 29], [2, 14, 39], [1.5, 8, 49]), 1.2, 1, R("#d02c38"), 0.8);
    S.ell(0, 8, 51, 3.6, 3.6, 3.4, R("#f6f8ff"), (x, y, z) => R(z > 53 ? "#d02c38" : Math.abs(z - 51) < 0.8 && x > 1.5 && y > 8 ? "#251728" : "#f6f8ff"));
    S.chain([[0, 11, 50.5], [-1, 17, 47]], 1.3, 0.6, R("#ffd045"), 0.7);
    S.xf(null);
    // 梅結び（台の手前）
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + k * TAU / 5, x = 5 * Math.cos(a), z = 8 - 4.6 * Math.sin(a);
      S.ell(x, 10.5, z, 3.2, 2.2, 3.1, R("#d02c38"), (lx, ly, lz) => R(Math.hypot(lx - x, lz - z) < 1 ? "#ffffff" : "#d02c38"));
    }
    S.ell(0, 12, 8, 2.4, 1.8, 2.4, R("#ffd045"));
    // 金の紐に走る光
    S.xf(Rz(-0.5), [0, 0, 0]);
    for (const p of golds) {
      const q = p[Math.floor((f % 24) / 24 * 11)], a = S.proj(q[0], q[1], q[2] + 1);
      S.spark(a[0], a[1], 2, "#ffc930");
    }
    S.xf(null);
    if ((f + 8) % 24 < 8) S.spark(58, 56, 2, "#ffc930");
    if ((f + 16) % 24 < 8) S.spark(18, 50, 2, "#ff8a74");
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
return mizuhiki_ornament_iso;
},
function(){
const bureau_desk_iso = (() => {
  // ライティングビューロー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, DX = 5, DY = 6, TAU = Math.PI * 2;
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

  K = 0.8;
  function build(f, ph, S) {
    const o = f < 6 ? 0 : f < 18 ? (f - 6) / 12 : f < 34 ? 1 : f < 46 ? (46 - f) / 12 : 0, lit = o > 0.7;
    const AMB = "#ab5a1c", DK = "#7c3b14", HI = "#d3812c";
    for (const x of [-17, 17]) for (const y of [-9, 9]) S.vpr(0, 8, [[x - 1.6, y - 1.6], [x + 1.6, y - 1.6], [x + 1.6, y + 1.6], [x - 1.6, y + 1.6]], R(DK));
    // 下の引き出し台
    S.box(0, 0, 17, 20, 11, 10, R(AMB), (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return R(HI);
      if (ny > 0.5) {
        const ax = Math.abs(x), a = z > 17.5 ? z - 22 : z - 12.5;
        if (ax < 17 && Math.abs(a) < 4) {
          if (Math.hypot(ax - 8, a) < 1.5) return R("#ffd045");
          return R(Math.abs(a) > 3 || ax > 16 ? DK : "#bb6a24");
        }
        return R(AMB);
      }
      return R(noise(y, z * 3) === 0 ? DK : AMB);
    });
    // 上の棚（奥側）
    S.box(0, -7, 39, 20, 4, 12, R(AMB), (x, y, z, nx, ny, nz) => {
      if (ny > 0.5 && Math.abs(x) < 17.5 && z > 29 && z < 49) {
        const ax = Math.abs(x);
        if (z < 35) return R(Math.abs(ax - 6) < 0.8 ? DK : Math.hypot(((x + 18) % 12) - 6, z - 32) < 1.2 ? "#ffd045" : z > 34 ? HI : "#bb6a24");
        if (ax < 6.5) {
          if (Math.abs(x) < 4.5 - (z - 41) * 0.45 && z > 41 && z < 46) return F(lit ? "#ffe466" : "#8c8272");
          if (ax < 1 && z <= 41) return F("#d99f26");
          if (ax < 4 && z < 37) return F("#d99f26");
          return F(lit ? (Math.hypot(x, (z - 40) * 1.3) < 6 ? "#c47a20" : "#8a4a14") : "#3a1608");
        }
        if (ax < 7.8) return R(HI);
        if (x < 0) {
          const k = Math.floor((x + 17.5) / 3);
          if (z < 46 - k) return F(["#d02c38", "#3484d4", "#35984a", "#ffc930"][k & 3]);
        } else if (x > 9 && x < 15 && z < 41) return F(z > 39.5 ? "#dbe2f0" : "#f2f5fc");
        else if (x > 9 && Math.abs(x - 10 - (z - 41) * 0.7) < 0.7 && z < 47) return F("#ffffff");
        return F(lit ? "#5a2c10" : "#3a1608");
      }
      return R(nz > 0.5 ? HI : AMB);
    });
    S.box(0, -7, 52, 21.5, 5.5, 1.6, R(HI));
    // 斜めの蓋（手前の角を軸に開く）
    const ang = (1 - o) * 2.02, hy = 11, hz = 28;
    S.xf(Rx(ang), [0, hy, hz]);
    S.box(0, hy + 8.5, hz, 19, 8.5, 1.4, R(AMB), (x, y, z, nx, ny, nz) => {
      const ax = Math.abs(x), v = y - hy;
      if (nz > 0.5) {
        if (ax < 15 && v > 3 && v < 14) return R(Math.abs(x + 5 - (v - 3) * 0.8) < 5 && v < 12.5 ? "#fff6de" : "#2f6e4a");
        return R(HI);
      }
      if (nz < -0.5) {
        if (Math.hypot(x, v - 13) < 1.8) return R("#ffd045");
        return R((Math.abs(ax - 14) < 0.7 && v > 2.5 && v < 15) || ((Math.abs(v - 2.5) < 0.7 || Math.abs(v - 15) < 0.7) && ax < 14) ? DK : "#bb6a24");
      }
      return R(HI);
    });
    S.xf(null);
    if (lit) {
      const p = S.proj(0, -2, 47); S.spark(p[0], p[1], f % 4 < 2 ? 2 : 3, "#ffc930");
      for (const x of [-6, 6]) { const q = S.proj(x, -2, 42); S.d(q[0], q[1], "#ffe466"); }
    }
    if (f < 6) S.spark(66, 12, f < 2 || f > 3 ? 1 : 2, "#ffc930");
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
return bureau_desk_iso;
},
function(){
const goemon_bath_iso = (() => {
  // 五右衛門風呂　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, DX = 0, DY = -1, TAU = Math.PI * 2;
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

  K = 0.95;
  function build(f, ph, S) {
    const mouth = 1.05; // 焚き口の向き
    S.cyl(0, 0, 0, 20, 22, 19.5, R("#848996"), (x, y, z, nx, ny, nz) => {
      const a = Math.atan2(y, x), u = (a - mouth) * 21;
      if (nz < 0.5 && Math.abs(u) < 9.5 && z < 9 + Math.sqrt(Math.max(0, 90 - u * u)) * 0.75) {
        for (let i = 0; i < 5; i++) {
          const cx = -7 + i * 3.5, h = 7 + (i === 2 ? 4 : i % 2 ? 1 : 0) + 2.5 * Math.sin(ph * 4 + i * 2.1), d = Math.abs(u - cx - Math.sin(ph * 3 + i) * z / 12);
          if (z < h && d < 3 * (1 - z / h) + 0.3) return F(z < h * 0.35 ? "#ffe466" : z < h * 0.65 ? "#ff9f38" : "#e8481e");
        }
        return F("#2a1014");
      }
      const row = Math.floor(z / 5), v = (a + 3.2) * 21 / 10 + (row & 1) * 0.5;
      if (nz < 0.5 && (z % 5 < 0.8 || (v % 1) < 0.08)) return R("#3f4352");
      return R(["#848996", "#5f6473", "#a8acb4"][noise(Math.floor(v), row) % 3]);
    });
    // 薪
    const c = Math.cos(mouth), s = Math.sin(mouth);
    for (const k of [-1, 1]) {
      const x = 22 * c - k * 4 * s, y = 22 * s + k * 4 * c;
      S.chain([[x - 3 * c, y - 3 * s, 2.5], [x + 7 * c + k * 2 * s, y + 7 * s - k * 2 * c, 2.5]], 2.4, 2.4, R("#72391f"), 0.8);
      S.ell(x + 7.6 * c + k * 2.2 * s, y + 7.6 * s - k * 2.2 * c, 2.5, 2, 2, 2, R("#d9ab78"));
    }
    // 鉄の湯桶
    S.cyl(0, 0, 20, 33, 15, 20.5, R("#3b3a50"), (x, y, z, nx, ny, nz) => {
      if (Math.abs(z - 27) < 1) return R(Math.floor(Math.atan2(y, x) * 7) % 3 === 0 ? "#9a9cb8" : "#5a5a74");
      return R("#3b3a50");
    });
    S.cyl(0, 0, 33, 35.5, 22, 22, R("#5a5a74"), (x, y, z, nx, ny, nz) => {
      const d = Math.hypot(x, y);
      if (nz > 0.5 && d < 18.5) {
        if (d > 17 && x + y < 0) return R("#3b6e98");
        return R(Math.sin((x - y) / 2 + ph * 2) * Math.sin((x + y) / 3) > 0.6 ? "#d6f4ff" : "#6cc0e4");
      }
      return R(nz > 0.5 ? "#77778f" : "#4a4a62");
    });
    // 浮かぶ底板
    const bob = Math.sin(ph * 2);
    S.cyl(0, 1, 36 + bob, 39 + bob, 12.5, 12.5, R("#c47a38"), (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return R(Math.abs(((x + 30) % 6) - 3) < 0.6 ? "#8a5c3c" : "#e8bc86");
      return R("#b07038");
    });
    S.box(0, 1, 40 + bob, 10, 1.8, 1.2, R("#9c5528"));
    S.steam(20, 29, 13, f, 2); S.steam(31, 22, 13, f, 9, 3); S.steam(48, 21, 13, f, 14, 3); S.steam(61, 29, 13, f, 6);
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 12) % 24;
      if (t < 10) { const p = S.proj(25 * c + (i - 1.5) * 3, 25 * s - (i - 1.5) * 1.5, 6 + t); S.d(p[0], p[1], t < 5 ? "#ffe466" : "#ff9f38"); }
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
return goemon_bath_iso;
},
function(){
const magazine_rack_iso = (() => {
  // マガジンラック　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, DX = 0, DY = 12, TAU = Math.PI * 2;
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
    const up = f < 8 ? 0 : f < 16 ? (f - 8) / 8 : f < 34 ? 1 : f < 44 ? (44 - f) / 10 : 0;
    const PLY = "#c99048";
    const ply = (x, y, z, nx) => R(nx > 0.5 ? (Math.floor(z * 1.3 + y * 0.6) & 1 ? "#ffdc98" : "#9c6730") : noise(x / 5, z) === 0 ? "#b57e3a" : PLY);
    // 脚
    for (const x of [-18, 18]) S.spr(x - 2, x + 2, [[-11, 0], [-7, 0], [0, 5], [7, 0], [11, 0], [2.5, 9], [-2.5, 9]], R("#9c6730"));
    // 奥の板とV字の底
    S.spr(-21, 21, [[-1.5, 6], [1.5, 9], [-10, 30], [-13, 29]], R(PLY), ply);
    S.spr(-21, 21, [[-3, 5], [3, 5], [3.5, 9], [-3.5, 9]], R(PLY), ply);
    function mag(x0, x1, y, z0, z1, color, art) {
      const cx = (x0 + x1) / 2;
      S.box(cx, y, (z0 + z1) / 2, (x1 - x0) / 2, 1.4, (z1 - z0) / 2, R(color), (x, yy, z, nx, ny, nz) => {
        if (nz > 0.5) return R("#fff6de");
        if (ny > 0.5) {
          if (z > z1 - 5 && z < z1 - 2 && Math.abs(x - cx) < (x1 - x0) / 2 - 1.8) return R("#ffffff");
          if (Math.hypot(x - cx, z - z1 + 11) < 4) return R(art);
        }
        return R(color);
      });
    }
    mag(-18, -3, -6, 10, 40, "#3484d4", "#ffc930");
    mag(-12, 4, -2.5, 10, 36, "#35984a", "#ee7fa8");
    // 新聞筒
    S.chain([[10, -4, 12], [17, -9, 41]], 4.2, 4.2, R("#dcd8c4"), 0.8);
    S.ell(17.4, -9.3, 43, 3.4, 3.4, 2, R("#f0ecda"), (x, y, z) => R(Math.hypot(x - 17.4, y + 9.3) < 1.6 ? "#8a8674" : "#f0ecda"));
    const lift = up * 16;
    if (up < 1) mag(-2, 15, 1.5, 10 + lift, 37 + lift, "#d02c38", "#ffffff");
    else {
      const flip = (f - 16) / 18, k = Math.cos(((flip * 2) % 1) * Math.PI), bx = 2, z0 = 27, z1 = 52;
      const page = (side, ang, color, art) => {
        S.xf(Rz(ang), [bx, 3, z0]);
        S.box(bx + side * 8, 3, (z0 + z1) / 2, 8, 0.8, (z1 - z0) / 2, R(color), (x, y, z) => {
          const u = Math.abs(x - bx);
          if (u > 2 && u < 13 && z > z1 - 11 && z < z1 - 3) return R(art);
          return R(u > 2 && u < 14 && z < z1 - 13 && z > z0 + 2 && Math.floor(z) % 4 === 0 ? "#8d98ba" : color);
        });
        S.xf(null);
      };
      page(-1, 0.12, "#f6f8fc", "#3484d4");
      page(1, -0.12, "#f6f8fc", "#ee7a1e");
      S.xf(Rz(k > 0 ? -0.12 - (1 - k) * 1.3 : 0.12 + (1 + k) * 1.3), [bx, 3.6, z0]);
      S.box(bx + (k > 0 ? 8 : -8) * 0.98, 3.6, (z0 + z1) / 2 + (1 - Math.abs(k)) * 3, 7.6, 0.7, (z1 - z0) / 2, R(k > 0 ? "#ffa9c4" : "#f6f8fc"));
      S.xf(null);
    }
    // 手前のV字の合板
    S.spr(-21, 21, [[1.5, 6], [-1.5, 9], [10, 24], [13, 23]], R(PLY), ply);
    if (f >= 16 && f < 34 && f % 6 < 3) { S.spark(16, 14, 2, "#ffc930"); S.spark(68, 30, 2, "#ffc930"); }
    if (f < 8) S.spark(66, 18, f < 3 || f > 5 ? 1 : 3, "#ffc930");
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
return magazine_rack_iso;
}
]);
