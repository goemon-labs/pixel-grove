window.pixelBatch("5691-iso",[
function(){
const spiral_gear_ruler_iso = (() => {
  // 歯車の模様描き定規　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 47, K = 0.77, TAU = Math.PI * 2;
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

  const PAPER = ramp("#f4ecd8", 0.3), PAPD = ramp("#d8ccb0", 0.3), RING = ramp("#78cce8", 0.45), RINGH = ramp("#c4f0fc", 0.3), RINGD = ramp("#48a4cc"), GEAR = ramp("#f080c0", 0.45), GEARD = ramp("#a03a78"), PEN = ramp("#3060b8"), PENH = ramp("#5088da", 0.4), TIP = ramp("#c8c8d4", 0.5);

  function build(t, S) {
    const total = TAU * 2, prog = min(1, (t + 1) / 42) * total;
    S.box(0, 0, -1.5, 23, 23, 1.5, PAPER, (x, y, z, nx, ny, nz) => (nz > 0.9 ? PAPER : PAPD));
    // 透明な大きな輪（内側に歯）
    S.cyl(0, 0, 0, 3, 22, 22, RING, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return RINGD;
      const r = hypot(x, y), a = atan2(y, x);
      if (r < 16.4 + (floor((a + 4) * 9) & 1) * 1.6) return null;
      if (r > 21) return RINGH;
      return abs(r - 20) < 0.6 && floor((a + 4) * 5) & 1 ? RINGD : RING;
    });
    // 花形の曲線
    const pt = u => { const q = 10 + 4.6 * cos(u * 6 + (u > TAU ? TAU / 2 : 0)); return [cos(u) * q, sin(u) * q, 0.3]; };
    const fade = t >= 45;
    let prev = pt(0);
    for (let u = 0.07; u <= prog + 0.001; u += 0.07) {
      const q = pt(u);
      S.line(prev, q, fade ? "#7a9ae8" : u <= TAU ? "#2a2ac0" : "#d01c70");
      prev = q;
    }
    // 転がる穴あき歯車
    const gx = cos(prog) * 9, gy = sin(prog) * 9, spin = -prog * 1.3;
    S.cyl(gx, gy, 0.5, 4.5, 7.6, 7.6, GEAR, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return GEARD;
      const r = hypot(x - gx, y - gy), a = atan2(y - gy, x - gx) - spin;
      if (r > 6 + (floor((a + 40) * 2.55) & 1) * 1.6) return null;
      for (let i = 0; i < 4; i++) {
        const b = spin + i * TAU / 4, d = i % 2 ? 3 : 4.2;
        if (hypot(x - gx - cos(b) * d, y - gy - sin(b) * d) < 1.45) return GEARD;
      }
      return GEAR;
    });
    // ペン
    const p = pt(prog);
    S.chain([[p[0], p[1], 4.8], [p[0] + 1, p[1] - 1, 8]], 0.7, 1.7, TIP, null, 0.7);
    S.chain([[p[0] + 1.4, p[1] - 1.4, 9], [p[0] + 4.6, p[1] - 4.6, 24]], 2.2, 2.4, PEN, null, 1.2);
    S.ell(p[0] + 4.8, p[1] - 4.8, 25.6, 1.8, 1.8, 2, PENH);
    S.dot([p[0], p[1], 4.6], "#20408a", true);
    if (t >= 42) {
      const a = S.proj(-20, 8, 4), b = S.proj(12, -16, 4);
      S.spark(a[0], a[1], max(1, 3 - abs(t - 44))); S.spark(b[0], b[1], 2);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return spiral_gear_ruler_iso;
},
function(){
const weather_radome_iso = (() => {
  // 白い球の気象レーダー塔　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 65, K = 0.92, TAU = Math.PI * 2;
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

  const WHT = ramp("#dce4f2", 0.45), SEAM = ramp("#a4b0c8", 0.45), STL = ramp("#7c8c94"), STLD = ramp("#54646e"), DISH = ramp("#7a94c4", 0.45), DISHD = ramp("#566ca0"), CON = ramp("#a8a4ac"), RED = ramp("#d03434"), REDL = ramp("#f05c48", 0.3);

  function build(t, S) {
    const ph = t * TAU / N;
    S.box(0, 0, 1.5, 12, 12, 1.5, CON);
    // 骨組みの塔
    const leg = (sx, sy, z) => { const k = 8 - (z - 3) * 0.17; return [sx * k, sy * k, z]; };
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (const c of corners) S.chain([leg(c[0], c[1], 3), leg(c[0], c[1], 27)], 1.2, 1.1, STL, null, 1.1);
    for (let z = 3; z < 27; z += 8) {
      for (let i = 0; i < 4; i++) {
        const a = corners[i], b = corners[(i + 1) % 4];
        S.chain([leg(a[0], a[1], z), leg(b[0], b[1], z + 8)], 0.7, 0.7, STLD, null, 1.1);
        S.chain([leg(a[0], a[1], z + 8), leg(b[0], b[1], z + 8)], 0.8, 0.8, STL, null, 1.1);
      }
    }
    S.box(0, 0, 28, 9.5, 9.5, 1.3, STL);
    // 多面体の白い大球（中の皿が透けて回る）
    const R = 13.5, cz = 44.5, a = ph * 2;
    S.ell(0, 0, cz, R, R, R * 1.2, WHT, (x, y, z) => {
      const u = (x - y) * 0.7071 / R, v = (2 * (z - cz) / 1.2 - x - y) * 0.4082 / R;
      const lat = (z - cz) / (R * 1.2), lon = atan2(y, x);
      const row = floor((lat + 1) * 3.2);
      const fl = (((lat + 1) * 3.2) % 1 + 1) % 1, fo = (((lon * 1.6 + (row & 1) * 0.5 + 10) % 1) + 1) % 1;
      const edge = fl < 0.13 || fo < 0.09;
      const du = (u - sin(a) * 0.28) / max(0.16, abs(cos(a)) * 0.62), dv = (v + 0.05) / 0.6, d = du * du + dv * dv;
      if (d < 1) return edge ? SEAM : d > 0.55 || sin(a) < 0 ? DISH : DISHD;
      if (abs(u - sin(a) * 0.1) < 0.05 && v < -0.5) return DISHD;
      return edge ? SEAM : WHT;
    });
    const hub = S.proj(0, 0, cz);
    const hx = hub[0] + round(sin(a) * 10), hy = hub[1];
    S.sline(hub[0] + round(sin(a) * 4), hy + 1, hx, hy - 2, "#3a4a7a");
    S.scr(hx, hy - 2, "#d03434"); S.scr(hx + 1, hy - 2, "#d03434");
    S.ell(0, 0, cz + R * 1.2 + 1.5, 1.8, 1.8, 2, t % 16 < 8 ? REDL : RED);
    // 青い電波の輪
    for (let i = 0; i < 3; i++) {
      const u = ((t + i * 8) % 24) / 24, r = 21 + u * 14;
      const col = u < 0.5 ? "#2878e8" : "#80bcf8";
      for (let k = -14; k <= 14; k++) {
        const th = k * 0.038;
        for (const s of [-1, 1]) {
          S.scr(hub[0] + s * cos(th) * r, hub[1] + sin(th) * r, col);
          if (u < 0.6 && abs(k) < 8) S.scr(hub[0] + s * cos(th) * (r + 1), hub[1] + sin(th) * r, "#a8d4ff");
        }
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return weather_radome_iso;
},
function(){
const kasha_cat_iso = (() => {
  // 炎の車を引く火車　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 38, OY = 59, K = 1, TAU = Math.PI * 2;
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

  const FUR = ramp("#d07c28"), FURD = ramp("#8e4a16"), CRM = ramp("#f4dcb8", 0.4), FIR = ramp("#ff7a14", 0.3), FIRY = ramp("#ffc428", 0.2), FIRD = ramp("#e0340c", 0.35), WOOD = ramp("#8a4c26"), WOODD = ramp("#522814"), CLD = ramp("#453862", 0.5), RED = ramp("#c42c34"), EYE = ramp("#f8e028", 0.25);

  function flame(S, x, y, z, r, k, ph) {
    const s = sin(ph * 4 + k);
    S.ell(x, y, z, r, r, r, k % 2 < 1 ? FIRD : FIR);
    S.ell(x, y - r * 0.55, z + r + s * 0.8, r * 0.6, r * 0.6, r * 1.1, k % 3 < 1 ? FIRY : FIR);
    S.ell(x + r * 0.35, y + r * 0.35, z + r * 0.2, r * 0.55, r * 0.55, r * 0.55, FIRY);
  }

  function build(t, S) {
    const ph = t * TAU / N, b = sin(ph * 2) * 1.5;
    // 黒雲
    for (let i = 0; i < 7; i++) {
      const u = ((i * 48 / 7 + t) % 48) / 48, s = sin(u * TAU / 2);
      S.ell((i % 3 - 1) * 4, 18 - u * 40, -1 + (i % 3) + b * 0.3, 2.5 + s * 4.5, 2.5 + s * 4.5, 1.6 + s * 2.2, CLD);
    }
    S.move(0, 0, b);
    // 車の箱と屋根
    S.box(0, -13, 20, 7.5, 7.5, 6.5, WOOD, (x, y, z) => {
      const k = x > 7.4 ? y + 13 : x;
      return (((k + 20) % 4) + 4) % 4 < 0.9 ? WOODD : WOOD;
    });
    S.conv([[-10, -23, 26], [10, -23, 26], [10, -3, 26], [-10, -3, 26], [0, -23, 34], [0, -3, 34]], [[0, 1, 2], [1, 2, 5], [0, 3, 5], [0, 1, 4], [2, 3, 5]], RED,
      (x, y) => ((((y + 30) % 4) + 4) % 4 < 1 ? FURD : RED));
    S.chain([[0, -3, 34.3], [0, -23, 34.3]], 1.2, 1.2, WOODD);
    // 燃える車輪
    for (const wx of [-10, 10]) {
      const c = [wx, -13, 14];
      const n = wx > 0 ? 26 : 20;
      for (let i = 0; i < n; i++) {
        const a = i * TAU / n;
        S.ell(wx, c[1] + cos(a) * 9.5, c[2] + sin(a) * 9.5, 1.7, 1.7, 1.7, i % 5 ? WOOD : WOODD);
      }
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6 + ph * 3;
        S.chain([c, [wx, c[1] + cos(a) * 8, c[2] + sin(a) * 8]], 1, 1, FURD, null, 2);
      }
      S.ell(wx, c[1], c[2], 2.4, 2.8, 2.8, RED);
      for (let i = 0; i < (wx > 0 ? 7 : 4); i++) {
        const a = i * TAU / (wx > 0 ? 7 : 4) + ph * 2;
        flame(S, wx, c[1] + cos(a) * 11.8, c[2] + sin(a) * 11.8, 2 + (i % 3) * 0.3, i * 1.7, ph);
      }
    }
    // 引き手の棒
    for (const x of [-6, 6]) S.chain([[x, -6, 17], [x, 10, 24]], 1.3, 1.3, WOOD);
    // 後ろへたなびく二又の炎の尾
    for (const sg of [-1, 1]) {
      const pts = [[sg * 5, 7, 20], [sg * 10, 2, 25], [sg * 11, -5, 30], [sg * 11, -12, 33], [sg * 10, -19, 32]];
      for (let i = 2; i < pts.length; i++) pts[i][2] += sin(ph * 4 - i * 1.3 + sg) * i * 0.6;
      S.chain(pts, 2.6, 1.2, FIRD, null, 3);
      for (let i = 2; i < pts.length; i++) flame(S, pts[i][0], pts[i][1], pts[i][2] + 0.5, 3.4 - i * 0.45, i + sg + 1, ph);
    }
    // 二本足で駆ける大猫
    const s = sin(ph * 3) * 5;
    for (const sg of [-1, 1]) {
      S.chain([[sg * 3.6, 9, 17], [sg * 4, 12 + s * sg * 0.6, 12], [sg * 4, 9 + s * sg, 7 + max(0, s * sg) * 0.6]], 3, 2.4, FUR);
      S.ell(sg * 4, 10.5 + s * sg, 6.6 + max(0, s * sg) * 0.6, 2.6, 3.6, 2.2, CRM);
    }
    S.ell(0, 10, 24, 6.6, 6, 10, FUR, (x, y, z) => (y > 12.5 && abs(x) < 4.5 && z < 29 ? CRM : (((z % 4.5) + 4.5) % 4.5 < 1.2 && y < 11 ? FURD : FUR)));
    for (const sg of [-1, 1]) {
      S.chain([[sg * 5.6, 10, 28], [sg * 8, 9, 22], [sg * 6.6, 7, 21.5]], 2.6, 2.2, FUR);
      S.ell(sg * 6.6, 6.6, 21.5, 2.7, 2.7, 2.5, CRM);
    }
    // 頭は手前へ向ける
    const hc = [0, 13, 39];
    S.push(Rz(-0.62), hc);
    const H = (x, y, z) => [hc[0] + x, hc[1] + y, hc[2] + z];
    for (const sg of [-1, 1]) {
      S.conv([H(sg * 9.5, 0, 2), H(sg * 2.5, 1, 7), H(sg * 6, -4, 4), H(sg * 9.5, 0, 14)], [[0, 1, 3], [1, 2, 3], [2, 0, 3], [0, 1, 2]], FUR);
      S.line(H(sg * 7.6, 1.4, 7), H(sg * 8.8, 1, 11.4), "#c42c34", true);
      S.line(H(sg * 6.6, 1.6, 7), H(sg * 8, 1.4, 10), "#ee5044", true);
    }
    S.ell(hc[0], hc[1], hc[2], 10, 8.6, 8.4, FUR, (x, y, z) => (z > hc[2] + 4 && abs((((x + 1.5) % 3.6) + 3.6) % 3.6 - 1.5) < 0.7 && abs(x) < 5.5 ? FURD : FUR));
    S.ell(hc[0], hc[1] + 6.2, hc[2] - 3.4, 5.4, 3.6, 3.2, CRM);
    for (const sg of [-1, 1]) {
      S.ell(hc[0] + sg * 4.2, hc[1] + 7.2, hc[2] + 1.2, 2.5, 1.6, 2.4, EYE);
      for (let z = -0.6; z <= 3; z += 0.9) S.dot(H(sg * 4.2, 9, z), "#241018");
      S.dot(H(sg * 4.9, 9, 2.4), "#ffffff");
      S.line(H(sg * 6, 8, -2), H(sg * 12, 6, -1), "#8a5a40", true);
      S.line(H(sg * 6, 8, -4), H(sg * 11, 6, -5), "#8a5a40", true);
      S.dot(H(sg * 1.8, 10, -5.4), "#ffffff", true); S.dot(H(sg * 1.8, 10, -6.4), "#ffffff", true);
    }
    S.dot(H(0, 10.4, -1.8), "#c42c34", true); S.dot(H(0.8, 10.4, -1.8), "#c42c34", true);
    S.line(H(-3.4, 10, -4), H(0, 10.4, -5.6), "#5a0c1a", true); S.line(H(0, 10.4, -5.6), H(3.4, 10, -4), "#5a0c1a", true);
    S.pop();
    S.pop();
    for (let i = 0; i < 6; i++) {
      const u = ((t + i * 8) % 24) / 24;
      const q = S.proj(2, -10 - u * 14, 36 + (i % 3) * 5 + u * 6);
      S.scr(q[0] + i, q[1], u < 0.5 ? "#ffbc24" : "#e03c10");
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return kasha_cat_iso;
},
function(){
const optician_iso = (() => {
  // 眼鏡調整の職人　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 48, OY = 55, K = 0.93, TAU = Math.PI * 2;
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

  const SKIN = ramp("#eaa878", 0.5), HAIR = ramp("#6c4a2c"), VEST = ramp("#727682"), SHRT = ramp("#dce4f6", 0.4), FRM = ramp("#c07024"), LNS = ramp("#98dcee", 0.35), TOOL = ramp("#30a860"), STEEL = ramp("#b8bccc", 0.5), TIE = ramp("#9c2c58"), DESK = ramp("#a4622e"), DESKH = ramp("#c4844a", 0.45), MAT = ramp("#4a8c84");

  function glasses(S, x, y, z) {
    for (const s of [-1, 1]) {
      S.ell(x - 0.4, y + s * 4.8, z, 0.6, 3.4, 3.2, LNS);
      for (let i = 0; i < 18; i++) {
        const a = i * TAU / 18;
        S.ell(x, y + s * 4.8 + cos(a) * 3.9, z + sin(a) * 3.6, 0.85, 0.85, 0.85, FRM);
      }
      S.chain([[x, y + s * 8.8, z + 0.6], [x - 5, y + s * 9.4, z + 1.8], [x - 7, y + s * 9.4, z - 0.6]], 0.75, 0.75, FRM, null, 0.8);
      S.dot([x + 1.2, y + s * 4.8 + 1.6, z + 1.4], "#ffffff", true);
    }
    S.chain([[x, y - 1.2, z + 1], [x, y + 1.2, z + 1]], 0.8, 0.8, FRM);
  }

  function build(t, S) {
    const lift = t < 26 ? 0 : t < 32 ? (t - 25) / 7 : t < 42 ? 1 : (48 - t) / 6;
    const twist = t < 26 ? sin(t * TAU / 6.5) : 0;
    const br = sin(t * TAU * 2 / N) * 0.6;
    S.push(Rz(TAU / 4), [0, 0, 0]);
    // 胴体
    S.cyl(-5, 0, 0, 24 + br, 9.5, 8, SHRT, (x, y, z) => {
      if (x > -1 && abs(y) < 1.4 + max(0, 18 - z) * 0.1 && z > 10) return TIE;
      return x > -2 && abs(y) < (z - 10) * 0.34 ? SHRT : VEST;
    });
    S.ell(-5, 0, 23 + br, 8, 9.5, 4, VEST, (x, y) => (x > -2 && abs(y) < 3.6 ? SHRT : VEST));
    // 頭
    const hz = 35 + br + lift * 0.8;
    S.ell(-4, 0, hz, 9, 9.4, 9.2, SKIN);
    S.ell(-5.4, 0, hz + 2.4, 9.8, 10.2, 8.8, HAIR, (x, y, z) => (x > -1.5 && z < hz + 5.4 - abs(y) * 0.3 ? null : HAIR));
    for (const s of [-1, 1]) {
      S.ell(-5, s * 9.2, hz - 1, 1.8, 1.6, 2.4, SKIN);
      for (let i = 0; i < 24; i++) {
        const a = i * TAU / 24;
        S.dot([5.2, s * 3.8 + cos(a) * 3, hz - 0.4 + sin(a) * 2.8], "#a8581c", true);
      }
      S.dot([5.2, s * 3.6, hz - 0.2 + lift], "#1e1018", true); S.dot([5.2, s * 3.6, hz - 1.2 + lift], "#1e1018", true);
      S.dot([4.6, s * 6, hz - 4], "#f07c9c", true);
    }
    S.line([5.4, -0.8, hz + 0.6], [5.4, 0.8, hz + 0.6], "#a8581c", true);
    S.line([5, -1.6, hz - 5], [5, 1.6, hz - 5], "#8a4a34", true);
    // 作業台と当て布
    S.box(11, 0, 6, 6.5, 19, 6, DESK, (x, y, z, nx, ny, nz) => (nz > 0.9 ? DESKH : DESK));
    S.box(11, 0, 12.3, 4.6, 9, 0.4, MAT);
    S.box(12, -15, 13.4, 3, 2.4, 1.4, LNS);
    S.ell(9, -13, 13.2, 1.1, 1.1, 1.1, STEEL); S.ell(14, -11, 13.2, 1.1, 1.1, 1.1, FRM);
    // 手に持つ眼鏡
    const gx = 9 - lift * 1, gy = 3 + lift * 9, gz = 19 + lift * 18;
    glasses(S, gx, gy, gz);
    S.chain([[-5, 9, 21], [0, 15, 13 + lift * 7], [gx - 1, gy + 8.6, gz - 1]], 3.4, 2.4, SHRT);
    S.ell(gx, gy + 9, gz - 1, 2.5, 2.5, 2.5, SKIN);
    // ねじ回しを持つ手
    const hy = -12 - lift * 2, hz2 = 19 + twist * 0.8 - lift * 3;
    S.chain([[-5, -9, 21], [1, -15, 14], [9, hy, hz2]], 3.4, 2.4, SHRT);
    if (lift < 0.3) {
      S.chain([[gx, gy - 9, gz + 0.6], [9.4, hy + 3, hz2 + 0.4]], 0.7, 0.7, STEEL, null, 0.7);
      S.chain([[9.4, hy + 3, hz2 + 0.4], [9.4, hy - 2.5, hz2 + 1.6 + twist]], 1.9, 1.9, TOOL, null, 1);
      S.dot([11.4, hy + 0.5, hz2 + 1.6 + twist * 1.6], "#b0f4c4", true);
    } else {
      S.chain([[9.6, hy, hz2 + 1], [9.6, hy - 1, hz2 + 7]], 1.8, 1.8, TOOL, null, 1);
      S.chain([[9.6, hy - 1, hz2 + 8], [9.6, hy - 1.6, hz2 + 12]], 0.7, 0.7, STEEL, null, 0.7);
    }
    S.ell(9.4, hy, hz2, 2.7, 2.7, 2.7, SKIN);
    if (t < 26 && t % 7 < 3) { const q = S.proj(gx + 1, gy - 9, gz + 3); S.spark(q[0], q[1], 2); }
    if (lift >= 1) {
      const q = S.proj(gx + 2, gy - 4, gz + 3);
      S.spark(q[0], q[1], max(1, 4 - abs((t - 32) % 8 - 3)));
      for (let k = 0; k < 4; k++) S.sline(6 + k * 4, 6, 8 + k * 4, 10 + (k % 2), "#f0b830");
    }
    S.pop();
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return optician_iso;
},
function(){
const passport_book_iso = (() => {
  // 旅券の冊子　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 50, K = 0.93, TAU = Math.PI * 2;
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

  const NAVY = ramp("#283680"), NAVYH = ramp("#3a4a9c", 0.45), GOLD = ramp("#f0bc2c", 0.4), PAGE = ramp("#f4e8cc", 0.35), PAGED = ramp("#d0c0a0", 0.35), PHOTO = ramp("#98b4d8", 0.4);
  const INKS = [ramp("#d82c40", 0.4), ramp("#249cd4", 0.4), ramp("#2cb048", 0.4), ramp("#9040d4", 0.4), ramp("#f08408", 0.4)];
  // [x, y, 出る時刻, 色, 半径]　x<0 は左のページ
  const STAMPS = [[-14, 5, 15, 0, 4.8], [11, -7, 19, 1, 5.4], [6, 6, 23, 2, 4.6], [15, 5, 27, 3, 4.6], [-6, 8, 31, 4, 4]];

  function stampAt(x, y, t) {
    let out = null;
    for (const s of STAMPS) {
      const k = t - s[2];
      if (k < 0 || t >= 45) continue;
      const r = s[4] * (k === 0 ? 1.35 : k === 1 ? 1.15 : 1), d = hypot(x - s[0], y - s[1]);
      if (d > r) continue;
      if (d > r - 1.5 || d < r * 0.3 || abs((y - s[1]) - r * 0.42) < 0.6) out = INKS[s[3]];
    }
    return out;
  }

  function build(t, S) {
    const o = t < 6 ? 0 : t < 14 ? (t - 6) / 8 : t < 42 ? 1 : max(0, (47 - t) / 6);
    const bob = t < 6 || t >= 47 ? sin(t * TAU / 8) : 0;
    const shift = -10.5 * (1 - o);
    S.move(shift, shift * 0.35, bob);
    // 裏表紙と右のページ
    S.box(11, 0, 0.8, 11, 14.6, 0.8, NAVY);
    S.box(10.4, 0, 2.6, 10.2, 13.8, 1, PAGE, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return (floor(z * 3) & 1) ? PAGED : PAGE;
      if (x < 1.4) return PAGED;
      return (o > 0.9 && stampAt(x, y, t)) || PAGE;
    });
    // 開く表紙（内側は写真のページ）
    S.push(Ry(-o * TAU / 2), [0, 0, 3.8]);
    S.box(11, 0, 4.3, 11, 14.6, 0.55, NAVY, (x, y, z, nx, ny, nz) => {
      if (nz < -0.9) {
        if (x > 20 || abs(y) > 13.4) return NAVY;
        if (x < 1.4) return PAGED;
        const st = stampAt(-x, y, t);
        if (st) return st;
        if (x > 6 && x < 17 && y > -11 && y < -1) {
          return hypot(x - 11.5, y + 7) < 2.4 || (hypot((x - 11.5) * 0.8, y + 2) < 3 && y < -1) ? NAVY : PHOTO;
        }
        return (abs(y - 1) < 0.6 || abs(y - 12) < 0.6) && x > 4 && x < 18 ? PAGED : PAGE;
      }
      if (nz > 0.9) {
        const d = hypot(x - 11, y + 2);
        if (abs(d - 6.4) < 0.9 || d < 2.8) return GOLD;
        if (d > 3.6 && d < 5.2 && floor((atan2(y + 2, x - 11) + 4) * 2.55) & 1) return GOLD;
        if ((abs(y - 8) < 0.8 && abs(x - 11) < 6) || (abs(y - 11) < 0.7 && abs(x - 11) < 4) || (abs(y + 11.4) < 0.7 && abs(x - 11) < 7)) return GOLD;
        return x < 2.4 ? NAVYH : NAVY;
      }
      return NAVY;
    });
    S.pop();
    S.chain([[0, -14, 3], [0, 14, 3]], 1, 1, NAVYH);
    // ぽんと押された瞬間の光
    for (const s of STAMPS) {
      const k = t - s[2];
      if (k < 0 || k >= 3) continue;
      for (let i = 0; i < 7; i++) {
        const a = i * TAU / 7 + 0.4, r = s[4] + 2.4 + k * 1.4;
        S.dot([s[0] + cos(a) * r, s[1] + sin(a) * r, 5 + k], "#f0a828", true);
      }
      S.ell(s[0], s[1], 13 - k * 4, 2.6, 2.6, 1, INKS[s[3]]);
    }
    if (t < 6) { const q = S.proj(18, -6 + t * 2, 5.4); S.spark(q[0], q[1], max(1, 3 - abs(t - 2))); }
    S.pop();
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return passport_book_iso;
},
function(){
const mud_splat_iso = (() => {
  // べちゃりと泥はね　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 53, K = 0.8, TAU = Math.PI * 2;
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

  const MUD = ramp("#80522a", 0.58), MUDD = ramp("#5c381a"), WET = ramp("#b4844c", 0.45), WETH = ramp("#ecca90", 0.3);

  function blob(S, x, y, z, r) {
    S.ell(x, y, z, r, r, r, MUD);
    if (r > 2.2) S.dot([x - r * 0.1, y + r * 0.55, z + r * 0.75], "#ecca90");
  }

  function build(tt, S) {
    const t = (tt + 14) % 48;
    if (t < 7) {
      // 落ちてくる泥の塊
      const u = t / 7, x = -18 + u * 18, y = 6 - u * 6, z = 36 - u * 30, r = 6.5 + u * 2;
      S.chain([[x - 8, y + 2, z + 13], [x - 3, y + 1, z + 5], [x, y, z]], 1.2, r * 0.8, MUDD);
      blob(S, x, y, z, r);
      S.ell(0, 0, 0.3, 2 + u * 6, 2 + u * 6, 0.8, MUDD);
      for (let k = 0; k < 3; k++) S.line([x - 13 + k * 4, y + k * 2, z + 10 + k], [x - 16 + k * 4, y + k * 2, z + 17 + k], "#a87850", true);
      return;
    }
    const k = t - 7;
    const grow = min(1, (k + 2) / 7);
    const shrink = k < 24 ? 1 : max(0, 1 - (k - 24) / 17);
    const sink = k < 12 ? 1 : max(0, 1 - (k - 12) / 16);
    if (shrink > 0.02) {
      const g = grow * (0.3 + 0.7 * shrink);
      // 広がる泥だまり
      S.ell(0, 0, 0, 17 * g, 17 * g, 3.2 * shrink + 0.4, MUD);
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + 0.2, d = (15 + (i % 3) * 2) * g;
        S.ell(cos(a) * d, sin(a) * d, 0, 5 * g, 5 * g, 1.6 * shrink + 0.3, MUD);
      }
      for (const p of [[-6, 3], [-5, 5], [4, -7], [7, 4], [-2, 9]]) S.dot([p[0] * g, p[1] * g, 3.4 * shrink + 0.6], "#ecca90");
      // 王冠形の飛沫
      for (let i = 0; i < 10; i++) {
        const a = i * TAU / 10 + 0.15, h = (i % 2 ? 17 : 23) * sink * grow;
        if (h < 1.5) continue;
        const r0 = 8 * g, r1 = (12 + (i % 2) * 3) * g + 3 * grow, r2 = r1 + 3 * grow;
        S.chain([[cos(a) * r0, sin(a) * r0, 1.5], [cos(a) * r1, sin(a) * r1, h * 0.65], [cos(a) * r2, sin(a) * r2, h]], 3.4 * shrink, 1.2, i % 2 ? MUDD : MUD, null, 1.4);
        blob(S, cos(a) * r2, sin(a) * r2, h + 0.8, 2.3);
      }
      S.ell(0, 0, 2, 6 * g, 6 * g, 5 * sink * grow + 1, WET);
    }
    // 糸を引いて垂れる粘る雫
    for (const d of [[0.9, 0, 1], [2.3, 3, 1.3], [-0.2, 6, 0.85]]) {
      const u = k - 8 - d[1];
      if (u < 0 || k > 34) continue;
      const x = cos(d[0]) * 19, y = sin(d[0]) * 19;
      const z = max(1.5, 20 - u * u * 0.06 * d[2]), top = max(z, 21 - u * 0.5);
      S.chain([[x, y, top], [x, y, z]], 0.6, 1, MUD, null, 0.9);
      blob(S, x, y, z, k > 28 ? 1.6 : 2.6);
    }
    // 弾け飛ぶ粒
    for (let i = 0; i < 9; i++) {
      const a = i * TAU / 9 + 0.5, v = 1.7 + (i % 3) * 0.45;
      const d = 9 + v * min(k, 13), z = k * (3.6 + (i % 2) * 1.2) - k * k * 0.22;
      if (z > 0 && d < 28) blob(S, cos(a) * d, sin(a) * d, z + 1, 1.3 + (i % 3) * 0.5);
    }
    if (k < 4) {
      for (let i = 0; i < 12; i++) {
        const a = i * TAU / 12, r = 23 + k * 2;
        S.line([cos(a) * r, sin(a) * r, 1], [cos(a) * (r + 3), sin(a) * (r + 3), 1], "#c89050", true);
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return mud_splat_iso;
},
function(){
const mammatus_cloud_iso = (() => {
  // こぶが垂れる乳房雲　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 52, K = 0.77, TAU = Math.PI * 2;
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
          const d = dep[i] + 13;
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

  const TOP = ramp("#9c4c5e"), TOPD = ramp("#6e3458"), TOPL = ramp("#cc7462", 0.45), SKY = ramp("#e07848", 0.45), SKYH = ramp("#fca858", 0.35), SKYHH = ramp("#ffd890", 0.25), ROSE = ramp("#b85458", 0.45);

  function build(t, S) {
    const ph = t * TAU / N;
    // u=画面の横方向、d=手前方向
    const P = (u, d, z) => [d + u, d - u, z];
    // 厚い雲の上部
    const mass = [[-14, -4, 35, 9], [-6, -7, 41, 11], [4, -6, 43, 11], [13, -4, 37, 10], [-1, -3, 36, 11], [-18, -2, 31, 6], [18, -2, 31, 6.5], [8, -2, 35, 9], [-9, -1, 33, 8]];
    for (let i = 0; i < mass.length; i++) {
      const m = mass[i], c = P(m[0], m[1], m[2] + sin(ph + i) * 0.7), r = m[3];
      S.ell(c[0], c[1], c[2], r, r, r * 0.9, TOP, (x, y, z) => {
        const h = (z - c[2]) / r;
        return h > 0.52 ? TOPL : h < -0.3 ? TOPD : TOP;
      });
    }
    // 垂れ下がる丸いこぶ（奥の列→手前の列）
    const lobe = (u, d, z, r, k) => {
      const s = sin(ph * 2 - u * 0.2 + k), c = P(u, d, z - s * 1.4), rz = r * (1.16 + 0.1 * s);
      S.ell(c[0], c[1], c[2], r, r, rz, SKY, (x, y, zz) => {
        const h = (zz - c[2]) / rz - ((x - c[0]) - (y - c[1])) / r * 0.1 * s;
        return h < -0.42 ? SKYHH : h < -0.02 ? SKYH : h < 0.45 ? SKY : ROSE;
      });
    };
    for (const q of [[-16, 0, 29, 5.2], [-9, 2, 28, 5.6], [0, 2, 29, 5.4], [9, 2, 28, 5.8], [16, 0, 29, 5]]) lobe(q[0], q[1], q[2], q[3], 1.6);
    for (const q of [[-13, 6, 26, 5], [-4.5, 7, 24, 6], [4.5, 7, 25, 5.6], [13, 6, 26, 4.8]]) lobe(q[0], q[1], q[2], q[3], 0);
    for (const q of [[-9, 11, 21, 4.6], [0, 12, 19, 5.2], [9, 11, 22, 4.4]]) lobe(q[0], q[1], q[2], q[3], 3.1);
    // 夕日の筋と流れる光
    for (let i = 0; i < 3; i++) {
      const x = 10 + ((t * 1.1 + i * 19) % 50), y = 66 + i * 4;
      S.sline(x, y, x + 8, y, i === 1 ? "#ffc060" : "#f08850");
    }
    if (t % 24 < 7) S.spark(70, 14, max(1, 3 - abs(t % 24 - 3)), "#ffc878");
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return mammatus_cloud_iso;
},
function(){
const crucible_heating_iso = (() => {
  // 素焼きるつぼの加熱　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 57, K = 0.86, TAU = Math.PI * 2;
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

  const WHT = ramp("#e8dcd0", 0.45), WHTH = ramp("#fff8ec", 0.35), HOT = ramp("#ff4810", 0.4), HOTH = ramp("#ff9428", 0.2), CLAY = ramp("#b8643c"), IRON = ramp("#50505e", 0.6), FLM = ramp("#2a5cf0", 0.3), FLMM = ramp("#48a4ff", 0.2), FLMH = ramp("#d0f6ff", 0.1), BRS = ramp("#cc9c24", 0.5);

  function build(t, S) {
    const ph = t * TAU / N, glow = 0.5 + 0.5 * sin(ph * 2);
    const at = (deg, r, z) => [cos(deg * TAU / 360) * r, sin(deg * TAU / 360) * r, z];
    // 耐熱板
    S.box(0, 0, -3, 19, 19, 2, WHT, (x, y, z, nx, ny, nz) => (nz > 0.9 && max(abs(x), abs(y)) < 16.5 ? CLAY : WHT));
    // バーナー
    S.cyl(0, 0, -1, 2, 9, 8, IRON);
    S.cyl(0, 0, 2, 4, 5, 4.5, BRS);
    S.cyl(0, 0, 4, 10, 2.8, 2.8, BRS);
    S.cyl(0, 0, 9, 11, 4, 4, IRON);
    S.chain([[4, -2, 4], [11, -6, 2], [15, -14, 1]], 1.3, 1.3, CLAY);
    // 三脚と三角の土台
    const legs = [225, 345, 105];
    for (const d of legs) S.chain([at(d, 18, 0), at(d, 15, 24)], 1.6, 1.4, IRON, null, 1.1);
    for (let i = 0; i < 3; i++) {
      const a = at(legs[i], 15, 24), b = at(legs[(i + 1) % 3], 15, 24);
      S.chain([a, b], 1.3, 1.3, IRON, null, 1.1);
      const m = [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5];
      S.chain([[a[0] * 0.55 + m[0] * 0.3, a[1] * 0.55 + m[1] * 0.3, 25], [b[0] * 0.55 + m[0] * 0.3, b[1] * 0.55 + m[1] * 0.3, 25]], 2, 2, CLAY, null, 1.2);
    }
    // 青い炎
    const s = sin(ph * 6), s2 = cos(ph * 8);
    S.ell(0, 0, 15, 5.4, 5.4, 5 + s2 * 0.4, FLM);
    S.ell(s * 0.7, -s * 0.7, 19, 3.8, 3.8, 5.5 + s, FLM);
    S.ell(2.2, 2.2, 14.6, 3, 3, 4.4 + s * 0.5, FLMM);
    S.ell(3.6, 3.6, 13.4, 1.6, 1.6, 2.6 + s2 * 0.4, FLMH);
    for (const d of [[5, -3], [-3, 5]]) S.ell(d[0], d[1], 19 + (d[0] > 0 ? s : -s), 1.8, 1.8, 4, FLM);
    // るつぼ（底と口が赤く焼ける）
    S.cyl(0, 0, 25, 41, 7.5, 12.5, WHT, (x, y, z) => {
      if (z < 28.5 + glow) return z < 26.8 ? HOTH : HOT;
      if (z > 38.6 - glow) return z > 40 ? HOTH : HOT;
      const a = atan2(y, x);
      return abs(a - 1.5) < 0.1 && z > 31 ? WHTH : WHT;
    });
    // ことこと揺れるふた
    const j = t % 12 < 6 ? [0, 2, 3, 1, 0, 1][t % 6] : 0;
    const tl = t % 12 < 3 ? -0.1 : t % 12 < 6 ? 0.1 : 0;
    S.push(Rax(1, -1, 0, tl), [0, 0, 42], [0, 0, j]);
    S.cyl(0, 0, 41.6, 43.4, 13.6, 13.6, WHT);
    S.ell(0, 0, 43.4, 10, 10, 4, WHT);
    S.cyl(0, 0, 46, 49, 1.8, 1.8, WHT);
    S.ell(0, 0, 50, 3, 3, 2.4, WHTH);
    S.pop();
    if (j > 1) {
      for (const sg of [-1, 1]) {
        const q = S.proj(sg * 12, -sg * 12, 43);
        S.sline(q[0] + sg * 3, q[1], q[0] + sg * 5, q[1] - 2, "#f07030");
      }
    }
    // 立ちのぼる熱
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < 6; i++) {
        const y = 40 - i * 2 - ((t + k * 6) % 12) * 0.5;
        S.scr((k ? 68 : 12) + sin(i * 1.1 - ph * 4) * 1.8, y, "#f09050");
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return crucible_heating_iso;
},
function(){
const sarong_wrap_iso = (() => {
  // 腰に巻くサロン　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 63, K = 0.71, TAU = Math.PI * 2;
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

  const IND = ramp("#2c46a4"), INDD = ramp("#1a2a70"), BRN = ramp("#a4541c"), BRNH = ramp("#c87830", 0.45), CRM = ramp("#f0d8a8", 0.4), SKIN = ramp("#cc8456", 0.5), MAT = ramp("#c4a878", 0.4), SHIRT = ramp("#e4ecf8", 0.4), HAIR = ramp("#3c241c");

  // 横幅aと奥行きbの違う、ひねりのある胴の輪切り
  function barrel(S, z0, z1, a0, b0, a1, b1, dx, mat, pat) {
    const v = [], faces = [], n = 12;
    for (let i = 0; i < n; i++) {
      const th = i * TAU / n;
      v.push([dx + cos(th) * a0, sin(th) * b0, z0]);
    }
    for (let i = 0; i < n; i++) {
      const th = i * TAU / n;
      v.push([dx + cos(th) * a1, sin(th) * b1, z1]);
    }
    for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + i]);
    faces.push([0, 4, 8], [n, n + 4, n + 8]);
    S.conv(v, faces, mat, pat);
  }

  function build(t, S) {
    const ph = t * TAU / N;
    const wav = z => sin(ph * 2 + z * 0.17) * max(0, (36 - z) / 15);
    S.box(0, 0, -1, 16, 13, 1, MAT, (x, y) => (abs(max(abs(x) - 3, abs(y)) - 10) < 0.8 ? BRN : MAT));
    // 足
    for (const s of [-1, 1]) {
      S.ell(s * 5.4, 2.4, 1.8, 3, 4.6, 2, SKIN);
      S.cyl(s * 5.4, 0, 2, 13, 2.7, 3.4, SKIN);
    }
    // 筒布（ろうけつ染め）
    const cloth = (x, y, z) => {
      const a = atan2(y * 1.5, x), u = round((a + 4) * 12 + sin(ph * 2 + z * 0.2) * 1.2), v = round(z - 9 + sin(ph * 2 + a * 3) * 1.4);
      if (v < 3) return BRN;
      if (v < 5) return CRM;
      if (v < 8) return (u + v) % 6 < 3 ? CRM : BRN;
      if (v >= 27) return BRN;
      const p = (u + 120) % 12 - 6, q = (v + 108) % 12 - 6, m = abs(p) + abs(q);
      if (m <= 1) return CRM;
      if (m === 4) return BRNH;
      if (abs(abs(p) - abs(q)) < 1 && m > 6) return CRM;
      return floor((a + 4) * 2.2 + z * 0.02) & 1 ? IND : INDD;
    };
    for (let i = 0; i < 6; i++) {
      const z = 9 + i * 5.4, k = i / 5;
      const a = 15 - k * 3.6 + sin(k * 3) * 0.8;
      barrel(S, z, z + 5.5, a, a * 0.66, a - 0.4, (a - 0.4) * 0.66, wav(z), IND, cloth);
    }
    // 腰と白いシャツ
    barrel(S, 41, 46, 9.2, 6, 8.2, 5.4, 0, SKIN);
    barrel(S, 45.5, 56, 9, 6, 10.6, 6.4, 0, SHIRT);
    S.line([0, 6.4, 46], [0, 6.4, 55], "#9aa6c4");
    // 肩と頭
    S.ell(0, 0, 55.5, 10.6, 6.4, 3.4, SHIRT);
    S.cyl(0, 0, 57, 61, 2.8, 2.8, SKIN);
    S.ell(0, 0, 67.5, 7.8, 7.6, 7.8, SKIN);
    S.ell(-0.3, -1, 69.4, 8.4, 8.4, 7.4, HAIR, (x, y, z) => (y > 1.6 && z < 72.4 - abs(x) * 0.3 ? null : HAIR));
    S.ell(0, -4.4, 75, 3.6, 3.6, 3, HAIR);
    for (const g of [-1, 1]) {
      S.dot([g * 2.8 + 0.6, 7.6, 67.4], "#1e1018"); S.dot([g * 2.8 + 0.6, 7.6, 66.4], "#1e1018");
      S.dot([g * 4.6 + 0.6, 7, 64.4], "#e8746a");
    }
    S.dot([0.4, 7.6, 63], "#8a2a24"); S.dot([1.4, 7.4, 63], "#8a2a24");
    // 腰の折り返し
    barrel(S, 37.5, 42.4, 12.4, 8.4, 11.4, 7.6, 0, BRN, (x, y, z) => {
      if (z > 41) return BRNH;
      return floor((atan2(y * 1.5, x) + 4) * 7) % 3 === 0 && abs(z - 39.4) < 1 ? CRM : BRN;
    });
    // ひらめく結び端
    const s = sin(ph * 2), s2 = sin(ph * 2 - 1.3);
    const knot = [2.5, 8.8, 39.5];
    S.chain([knot, [6 + s, 10 + s, 34], [9 + s2 * 3, 11 + s2 * 1.5, 29 + s2], [11 + s2 * 4.5, 11 + s2 * 2, 25 + s]], 1.2, 2.4, BRNH, (x, y, z) => (((round(z) % 5) + 5) % 5 < 2 ? CRM : BRNH), 0.9);
    S.chain([knot, [1 - s2, 10.5 + s2, 34], [-s * 2, 11 + s, 30 + s2]], 1.2, 2, CRM, (x, y, z) => (((round(z) % 4) + 4) % 4 < 1 ? BRN : CRM), 0.9);
    S.ell(knot[0], knot[1], knot[2], 3.8, 2.8, 2.6, BRNH);
    // 結び目を締める両手
    for (const g of [-1, 1]) {
      const h = [knot[0] + g * 3.8, knot[1] + 1.2, 41.4 + sin(ph * 4 + g) * 0.6];
      S.chain([[g * 10.4, 0, 53], [g * 13, 5, 46]], 2.8, 2.4, SHIRT, null, 1.1);
      S.chain([[g * 13, 5, 46], h], 2.1, 1.8, SKIN, null, 1);
      S.ell(h[0], h[1], h[2], 2.3, 2.3, 2.2, SKIN);
    }
    if (abs(s) > 0.8) {
      const d = s > 0 ? 1 : -1;
      S.sline(64 + d, 42, 65 + d, 46, "#8c9cc0"); S.sline(67 + d, 50, 67 + d, 53, "#8c9cc0");
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return sarong_wrap_iso;
},
function(){
const wobbegong_iso = (() => {
  // 海底に化けるオオセ　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 49, K = 0.78, TAU = Math.PI * 2;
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
          const d = dep[i] + 4.5;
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

  const SKN = ramp("#64421e"), SKNL = ramp("#765022", 0.55), DARK = ramp("#34200e"), PALE = ramp("#d8b87c", 0.4), SAND = ramp("#f6e6bc", 0.3), SANDD = ramp("#d8b880"), MOU = ramp("#5a0c1c"), FSH = ramp("#2cbcc8", 0.4), WEED = ramp("#2e7c36", 0.5), INK = flat("#1c1020");
  const SPOTS = [[-6, 12, 3.6], [6, 9, 4.2], [-3, 2, 4], [8, -1, 3], [-8, -4, 3], [2, -8, 3.6], [-2, -17, 3], [3, -25, 2.4], [8, 16, 2.4]];

  function build(t, S) {
    const ph = t * TAU / N;
    const gulp = t >= 27 && t < 35 ? 1 : t >= 24 && t < 27 ? (t - 23) / 4 : t >= 35 && t < 39 ? (39 - t) / 5 : 0;
    const skin = (x, y, z) => {
      for (const s of SPOTS) {
        const d = hypot(x - s[0], y - s[1]);
        if (d < s[2] * 0.5) return DARK;
        if (d < s[2]) return SKN;
        if (d < s[2] + 1) return floor((atan2(y - s[1], x - s[0]) + 4) * 2.6) & 1 ? PALE : SKNL;
      }
      return SKNL;
    };
    // 砂地
    S.box(0, -1, -2, 17, 26, 2, SAND, (x, y, z, nx, ny, nz) => (nz > 0.9 && ((round(x) * 7 + round(y) * 13 + 900) % 19 === 0) ? SANDD : SAND));
    // 海藻
    for (let k = 0; k < 2; k++) {
      const bx = k ? 12 : -12, by = k ? -15 : -22;
      S.chain([[bx, by, 0], [bx + sin(ph * 2 + k) * 2, by, 11], [bx + sin(ph * 2 + k + 1.5) * 3, by - 1, 20 + k * 3]], 2, 1.2, WEED, null, 1.2);
    }
    // 尾
    const tw = sin(ph) * 3;
    const tail = [[0, -5, 2.8], [tw * 0.3, -13, 2.5], [tw * 0.7, -20, 2.2], [tw, -26, 2]];
    S.chain(tail, 6.4, 2.4, SKNL, skin, 1.4);
    S.xpr(tw - 0.8, tw + 0.8, [[-23, 2], [-28, 13], [-30, 9], [-28, 1]], SKN);
    S.xpr(tw * 0.5 - 0.8, tw * 0.5 + 0.8, [[-13, 3], [-19, 11], [-19, 3]], SKN);
    // ひれ
    for (const s of [-1, 1]) {
      S.zpr(0, 2.2, [[s * 8, 7], [s * 17, -1], [s * 15, -7], [s * 7, -3]], SKN, (x, y) => (abs(x) > 14 ? PALE : SKN));
      S.zpr(0, 1.8, [[s * 4, -9], [s * 11, -15], [s * 8, -17], [s * 2, -15]], SKN);
    }
    // 平たい頭と体
    S.ell(0, 8, 2.6, 12.5, 13, 5.2, SKNL, skin);
    S.ell(0, 16, 2.4 + gulp * 0.8, 11.5, 7.5, 4, SKNL, skin);
    // 口
    const mh = 1 + gulp * 3.4;
    S.ell(1.2, 22.8, 2.2 + gulp * 0.4, 8.6 - gulp, 2.6, mh + 0.4, MOU);
    for (let x = -5; x <= 7; x += 3) {
      S.dot([x, 24.6, 2.4 + mh * 0.6], "#fff4cc");
      if (gulp > 0.5) S.dot([x, 24.6, 2.4 - mh * 0.6], "#fff4cc");
    }
    // 目
    for (const x of [-6, 6]) {
      S.ell(x, 17, 7, 2.6, 2.6, 2.2, SKNL);
      if (gulp >= 1) S.line([x - 1.4, 18.4, 8.4], [x + 1.4, 18.4, 8.4], "#1c1020", true);
      else {
        S.ell(x + 0.6, 17.8, 8.4, 1.4, 1.4, 1.4, INK);
        S.dot([x + 0.4, 18, 9.8], "#fff4cc", true);
      }
    }
    // 口周りの海藻状の房
    const tassel = [[-11, 15, -6, 1], [-10, 19, -5, 4], [-6, 22, -3, 5], [-1, 23.5, -0.5, 6], [5, 23, 2, 6], [9, 20.5, 5, 4], [11.5, 16, 6, 1], [-12, 10, -5, -1], [12.5, 11, 5, -1]];
    tassel.forEach((q, i) => {
      const w = sin(ph * 3 + i * 1.3) * 1.5;
      const m = [q[0] + q[2] * 0.6 + w * 0.5, q[1] + q[3] * 0.6 - w * 0.3, 1.6];
      const mat = i % 2 ? SKN : PALE;
      S.chain([[q[0], q[1], 2.4], m, [q[0] + q[2] + w, q[1] + q[3] - w * 0.5, 1 + max(0, w) * 0.5]], 1.3, 0.7, mat, null, 0.9);
      S.chain([m, [m[0] + q[2] * 0.1 - w, m[1] + q[3] * 0.1 + 2, 1]], 0.8, 0.6, mat, null, 0.9);
    });
    // 小魚
    if (t < 30) {
      let x, y, z;
      if (t < 12) { x = -16 + t * 0.9; y = 14 + t * 1.3; z = 25 - t * 0.7; }
      else if (t < 24) { x = -5.2 + (t - 12) * 0.5 + sin(t) * 0.8; y = 29.6 + sin(t * 0.7) * 0.8; z = 16.6 - (t - 12) * 0.55 + sin(t * 1.3); }
      else { const u = (t - 23) / 7; x = 1; y = 30 - u * 8; z = 10 - u * 7; }
      const sz = t < 24 ? 1 : 1 - (t - 23) / 9;
      S.ell(x, y, z, 2.2 * sz, 4.4 * sz, 2.6 * sz, FSH);
      S.xpr(x - 0.6, x + 0.6, [[y + 3 * sz, z], [y + 7.5 * sz, z + 3 * sz], [y + 7.5 * sz, z - 3 * sz]], FSH);
      S.dot([x + 1.8 * sz, y - 2 * sz, z + 1], "#1c1020", true);
    }
    if (t >= 26 && t < 34) {
      for (let i = 0; i < 6; i++) {
        const u = ((t * 2 + i * 3) % 10) / 10, a = -1.2 + i * 0.5;
        S.dot([sin(a) * (16 - u * 12), 22 + cos(a) * (13 - u * 10), 6 - u * 3], "#8cd4f0", true);
      }
    }
    if (t >= 36 || t < 6) {
      const u = (t + 12) % 48;
      const a = S.proj(-6, 19, 9);
      S.scr(a[0] - (u % 5) * 0.5, a[1] - u * 1.1, "#5aa8d8"); S.scr(a[0] + 4, a[1] - 4 - u, "#8cd4f0"); S.scr(a[0] + 5, a[1] - 4 - u, "#5aa8d8");
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return wobbegong_iso;
}
]);
