window.pixelBatch("5681-iso",[
function(){
const tamarind_water_iso = (() => {
  // タマリンドの冷たい水　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 58, K = 0.81, TAU = Math.PI * 2;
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

  const TEA = ramp("#ac5a16"), TEAT = ramp("#c4741e", 0.45), GLS = ramp("#a8cce8", 0.4), GLSH = ramp("#e4f4ff", 0.35), ICE = ramp("#eec482", 0.35), POD = ramp("#86521f"), PODL = ramp("#b47c3c", 0.5), PULP = ramp("#8c2e14"), LEAF = ramp("#3c9836"), STRAW = ramp("#4cae40", 0.5), PLATE = ramp("#d8b486", 0.45);

  function build(t, S) {
    const ph = t * TAU / N, gx = -5, gy = 4, R = 13;
    const around = (r, th, z) => [gx + r * cos(th), gy + r * sin(th), z];
    // 敷板
    S.cyl(1, 0, -2, 0, 23, 23, PLATE, (x, y) => (abs(hypot(x - 1, y) - 18) < 0.7 ? PODL : PLATE));
    // グラスの底と飲み物
    S.cyl(gx, gy, 0, 4, 10.5, 11, GLS);
    S.cyl(gx, gy, 4, 34, 11, R, TEA, (x, y, z, nx, ny, nz) => {
      const th = atan2(y - gy, x - gx);
      if (nz > 0.9) return hypot(x - gx, y - gy) > R - 1.4 ? GLSH : TEAT;
      if (abs(th - 1.75) < 0.12 || abs(th - 1.42) < 0.05) return GLSH;
      if (abs(th + 0.2) < 0.09 && z > 10) return GLS;
      return z > 31 ? TEAT : TEA;
    });
    // ストロー
    S.chain([[gx - 1, gy - 3, 30], [gx - 3, gy - 9, 45], [gx - 4, gy - 13, 55]], 1.7, 1.7, STRAW);
    // 回る氷
    for (let i = 0; i < 3; i++) {
      const a = ph + i * TAU / 3, c = around(6.6, a, 34.4 + sin(ph * 2 + i * 2) * 0.8);
      S.push(mul(Rz(a * 0.7 + i), Rx(0.35)), c);
      S.box(c[0], c[1], c[2], 3.4, 3.4, 2.8, ICE, (x, y, z) => (z > c[2] + 2.6 && x - c[0] < -1 && y - c[1] < -1 ? GLSH : ICE));
      S.pop();
    }
    // 杯の口とふち
    const rim = [];
    for (let i = 0; i <= 40; i++) rim.push(around(R + 0.6, i * TAU / 40, 40));
    for (let i = 0; i < 40; i++) S.line(rim[i], rim[i + 1], i < 20 ? "#ffffff" : "#a4c8e4");
    for (const th of [-0.7854, 2.356]) {
      S.line(around(R + 0.5, th, 34), around(R + 0.6, th, 40), "#a4c8e4", true);
      S.line(around(R + 1.2, th, 34), around(R + 1.3, th, 40), "#4a6a94", true);
    }
    // 伝い落ちる水滴
    for (const d of [[1.9, 0], [0.5, 17], [1.15, 31], [0.15, 40]]) {
      const u = ((t + d[1]) % 48) / 48, z = 32 - u * u * 27, r = 11 + (z - 4) / 30 * 2 + 0.3;
      const q = S.proj(...around(r, d[0], z));
      S.scr(q[0], q[1], "#ffffff"); S.scr(q[0], q[1] + 1, "#bfe6ff"); S.scr(q[0] + 1, q[1] + 1, "#7ab8e8"); S.scr(q[0], q[1] - 1, "#bfe6ff");
    }
    // タマリンドのさや（節のふくらみが連なる）
    const pod = (pts, r) => {
      for (let i = 0; i < pts.length; i++) S.ell(pts[i][0], pts[i][1], r * 0.9, r, r, r * 0.9, i % 2 ? PODL : POD);
    };
    pod([[19, 6, 0], [19.5, 1, 0], [18.5, -4, 0], [16, -8.5, 0], [12.5, -12, 0]], 3.5);
    pod([[8, 17, 0], [12, 14, 0], [15, 11, 0]], 3.2);
    S.ell(13.5, -1, 1.6, 4, 6, 2, PODL);
    for (const p of [[13.5, -4, 3.4], [13.5, 0, 3.8], [13.5, 4, 3.2]]) S.ell(p[0], p[1], p[2], 2.2, 2.2, 1.9, PULP);
    S.chain([[12.5, -12, 4], [10, -15, 8]], 1, 0.8, POD);
    S.ell(8, -16, 8, 2.5, 5, 1, LEAF);
    S.ell(12, -18, 6, 4.5, 2.5, 1, LEAF);
    if (t % 24 < 6) {
      const q = S.proj(...around(R, 2.2, 36));
      S.spark(q[0], q[1], 3 - abs(t % 24 - 3));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tamarind_water_iso;
},
function(){
const teething_ring_iso = (() => {
  // 赤ちゃんの歯固めリング　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 53, K = 1.02, TAU = Math.PI * 2;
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

  const WOOD = ramp("#d29a54", 0.45), WOODD = ramp("#a86e36"), PINK = ramp("#f49cb0", 0.4), MINT = ramp("#74d0b4", 0.45), SKY = ramp("#86b4ec", 0.45), CRM = ramp("#f0e0c0", 0.35), DARK = flat("#3a2030"), SHD = ramp("#b8c0d8", 0.25);

  function build(t, S) {
    const ph = t * TAU / N, R = 18;
    const roll = sin(ph) * 0.3;
    const gather = max(-1, min(1, sin(ph - 0.7) * 1.8));
    S.push(mul(Rax(1, 1, 0, sin(ph - 0.9) * 0.12), Rax(1, -1, 0, 0.42)), [0, 0, 6]);
    S.push(Rz(roll), [0, 0, 6]);
    const P = a => [cos(a) * R, sin(a) * R, 6];
    for (let i = 0; i < 64; i++) {
      const a = i * TAU / 64, p = P(a);
      S.ell(p[0], p[1], p[2], 3, 3, 3, i % 11 < 2 ? WOODD : WOOD);
    }
    // 玉（傾いた側へかちかち寄る）
    const cols = [SKY, PINK, MINT, CRM, PINK];
    for (let i = 0; i < 5; i++) {
      const base = TAU / 8 + (i - 2) * 0.5, tight = TAU / 8 + (i - 2) * 0.4 - gather * 0.45;
      const p = P(base + (tight - base) * abs(gather) - roll * 0.3);
      S.ell(p[0], p[1], p[2], 4.7, 4.7, 4.7, cols[i]);
    }
    // 結び目の兎と耳
    const k = P(TAU * 5 / 8), flop = sin(ph - 0.9) * 3;
    S.ell(k[0], k[1], 8, 6.4, 6.4, 5.8, CRM);
    for (const s of [-1, 1]) {
      const b = [k[0] + s * 3, k[1] - s * 3, 12];
      const mid = [b[0] + s * 3 - 1 + flop * 0.4, b[1] - s * 3 - 1 - flop * 0.4, 20];
      const tip = [b[0] + s * 4 - 2 + flop, b[1] - s * 4 - 2 - flop, s > 0 ? 26 : 28];
      S.chain([b, mid, tip], 2.6, 3.4, CRM, null, 1);
      S.chain([[b[0] + 2, b[1] + 2, 14], [mid[0] + 2, mid[1] + 2, 20.5], [tip[0] + 2.2, tip[1] + 2.2, tip[2] - 0.5]], 0.9, 1.5, PINK, null, 1);
    }
    // 顔は手前向き
    for (const s of [-1, 1]) {
      S.ell(k[0] + 4.6 + s * 2, k[1] + 4.6 - s * 2, 9.8, 0.9, 0.9, 1.3, DARK);
      S.dot([k[0] + 4 + s * 3.6, k[1] + 4 - s * 3.6, 7.6], "#e8748c", true);
    }
    S.dot([k[0] + 5.4, k[1] + 5.4, 7.6], "#a44a6a", true);
    S.pop();
    S.pop();
    if (abs(cos(ph - 0.7)) < 0.25) {
      const s = sin(ph - 0.7) > 0 ? -1 : 1;
      const x = 40 + s * 24, y = 68;
      S.sline(x, y, x + s * 3, y - 2, "#e89030"); S.sline(x + s, y + 2, x + s * 4, y + 2, "#e89030");
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return teething_ring_iso;
},
function(){
const parkour_vault_iso = (() => {
  // パルクールの壁越え　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 53, K = 1, TAU = Math.PI * 2;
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

  const WALL = ramp("#98929e"), MORT = ramp("#68627a"), SKIN = ramp("#eaa878", 0.5), HAIR = ramp("#4a2c22"), TOP = ramp("#ee6a1c"), TOPB = ramp("#ffb03c"), PANT = ramp("#3a4c7c"), SHOE = ramp("#dcdce8", 0.45), GRD = ramp("#948ca4", 0.45), LINE = ramp("#cfc8da", 0.4);

  function run(p) {
    const s = sin(p), c = cos(p), b = abs(c) * 2;
    return [[0, -1, 13 + b], [0, 2, 23 + b], [0, 4, 30.5 + b],
      [5.5, 2 + s * 7, 16 + c * 2], [-5.5, 2 - s * 7, 16 - c * 2],
      [2.6, s * 9, max(0, c) * 8], [-2.6, -s * 9, max(0, -c) * 8]];
  }
  const KEYS = [
    [12, run(TAU + 1.3)],
    [17, [[1, -5, 13], [0, 0, 22], [0, 3, 29], [2, 8, 13], [-7, 2, 25], [4, -3, 2], [-3, -11, 5]]],
    [23, [[7, -1, 21], [-1, 1, 25], [-2, 4, 32], [8, 6, 23], [-3, 1, 14], [18, 4, 22], [16, -6, 19]]],
    [28, [[1, 0, 16], [0, 3, 25], [0, 5, 32], [7, 8, 20], [-7, 2, 24], [4, 6, 6], [-2, -5, 10]]],
    [32, [[0, -3, 8], [0, 4, 11], [0, 9, 13], [5, 10, 2], [-5, 10, 2], [3, 1, 0], [-3, -5, 0]]]
  ];

  function runner(S, p) {
    const [hip, sh, hd, h1, h2, f1, f2] = p;
    const limb = (i, ft) => {
      const sx = i ? -2.4 : 2.4, a = [hip[0] + sx, hip[1], hip[2]];
      const knee = [(a[0] + ft[0]) / 2, (a[1] + ft[1]) / 2 + 3.4, (a[2] + ft[2]) / 2 + 1.5];
      S.chain([a, knee, [ft[0], ft[1], ft[2] + 2]], 2.4, 1.9, PANT);
      S.ell(ft[0], ft[1] + 1.2, ft[2] + 1.5, 2.2, 3.2, 1.7, SHOE);
    };
    const arm = (i, h) => {
      const sx = i ? -4.4 : 4.4, a = [sh[0] + sx, sh[1], sh[2] - 1];
      const elbow = [(a[0] + h[0]) / 2 + (i ? -1.5 : 1.5), (a[1] + h[1]) / 2 - 2, (a[2] + h[2]) / 2];
      S.chain([a, elbow, h], 1.9, 1.5, TOP);
      S.ell(h[0], h[1], h[2], 1.9, 1.9, 1.9, SKIN);
    };
    limb(0, f1); limb(1, f2);
    S.chain([hip, sh], 4, 4.8, TOP, null, 1.6);
    S.ell(hip[0], hip[1], hip[2], 4.2, 3.6, 3, PANT);
    arm(0, h1); arm(1, h2);
    S.ell(hd[0], hd[1], hd[2], 5.6, 5.6, 5.6, SKIN);
    S.ell(hd[0] - 0.4, hd[1] - 0.7, hd[2] + 1.1, 6.1, 6.1, 5.6, HAIR, (x, y, z) => (y > hd[1] + 1 && z < hd[2] + 2.6 ? null : HAIR));
    S.dot([hd[0] + 2.2, hd[1] + 5.3, hd[2]], "#1e1018"); S.dot([hd[0] + 2.2, hd[1] + 5.3, hd[2] - 1], "#1e1018");
    S.dot([hd[0] - 2, hd[1] + 5.3, hd[2]], "#1e1018"); S.dot([hd[0] - 2, hd[1] + 5.3, hd[2] - 1], "#1e1018");
    for (let a = -0.4; a < 2.6; a += 0.14) S.dot([hd[0] + cos(a) * 5.9, hd[1] + sin(a) * 5.9, hd[2] + 2.6], "#ffcc50");
  }

  function build(tt, S) {
    const t = (tt + 22) % 48; // 0コマ目は壁越えの瞬間
    // 流れる地面
    S.box(0, 0, -2.5, 10, 23, 2.5, GRD, (x, y, z, nx, ny, nz) => (nz > 0.9 && abs(x) < 8 && (((y + t * 1.5) % 12) + 12) % 12 < 1.6 ? LINE : GRD));
    // 迫る低い壁
    const wy = (((24 - t) * 1.5 + 36 + 72) % 72) - 36;
    if (abs(wy) < 21) {
      S.box(0, wy, 6.5, 10.5, 2.4, 6.5, WALL, (x, y, z, nx, ny, nz) => {
        if (nz > 0.9) return LINE;
        const row = floor(z / 4.4);
        return z % 4.4 < 0.9 || (((x + row * 4 + 40) % 8) < 1) ? MORT : WALL;
      });
    }
    if (t >= 32 && t < 39) {
      const a = -(t - 32) / 7 * TAU + 1.2;
      const R = (th, r, x) => [x || 0, cos(th + a) * r, 10 + sin(th + a) * r];
      S.ell(0, 0, 10, 6.5, 8, 8, TOP);
      S.ell(...R(0, 7, 0), 5.4, 5.4, 5.4, SKIN);
      S.ell(...R(0.35, 8.6, 0), 5, 5, 5, HAIR);
      for (const x of [-3.5, 3.5]) {
        S.chain([R(3.4, 5, x), R(4.5, 10, x), R(5.4, 8, x)], 2.4, 2, PANT);
        S.ell(...R(5.6, 8, x), 2.4, 2.4, 2.4, SHOE);
      }
      S.chain([R(0.8, 5, 6), R(1.5, 8, 6)], 2, 1.7, TOP);
      for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) S.dot(R(2.2 + k * 0.55 + i * 0.07, 14, 7), "#8c9cc0", true);
    } else {
      let pose;
      if (t < 12 || t >= 42) pose = run(t * TAU / 12 + 1.3);
      else if (t >= 39) pose = [[0, -1, 9], [0, 3, 17], [0, 5, 24], [5.5, 9, 9], [-5.5, -2, 12], [2.6, 7, 0], [-2.6, -6, 0]];
      else {
        let i = 0;
        while (KEYS[i + 1] && KEYS[i + 1][0] <= t) i++;
        const a = KEYS[i], b = KEYS[min(i + 1, KEYS.length - 1)], k = (t - a[0]) / (b[0] - a[0] || 1);
        pose = a[1].map((q, j) => [q[0] + (b[1][j][0] - q[0]) * k, q[1] + (b[1][j][1] - q[1]) * k, q[2] + (b[1][j][2] - q[2]) * k]);
      }
      runner(S, pose);
    }
    if (t < 17 || t >= 42) {
      for (let k = 0; k < 3; k++) {
        const y = -10 - ((t * 3 + k * 5) % 12);
        S.line([-3, y, 10 + k * 8], [-3, y - 5, 10 + k * 8], "#8c9cc0", true);
      }
    }
    if (t >= 28 && t < 34) {
      for (let k = 0; k < 4; k++) {
        const d = t - 28;
        S.dot([6 + d, 6 - d * 2 - k * 3, 1 + (k % 2) * 3], "#c8c0d4", true);
        S.dot([-6 - d, 4 + k * 2, 1 + (k % 3) * 2], "#c8c0d4", true);
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return parkour_vault_iso;
},
function(){
const haggis_iso = (() => {
  // スコットランドのハギス　12fps・48コマ（2:1アイソメトリック立体）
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

  const SKINB = ramp("#b06a34", 0.55), SKINH = ramp("#d09050", 0.45), FILL = ramp("#b4783a", 0.6), FILLD = ramp("#7c4418"), OAT = ramp("#f0d294", 0.4), TURN = ramp("#ee8a1c"), TURNH = ramp("#ffb448", 0.4), MASH = ramp("#f4dc98", 0.4), MASHH = ramp("#fff2c8", 0.3), PLT = ramp("#dde6f4", 0.35), BLU = ramp("#3060b8"), HERB = ramp("#389438"), STR = ramp("#eedcb4", 0.45);

  const grain = (a, b) => (((round(a) * 37 + round(b) * 91 + round(a) * round(b) * 7) % 11) + 11) % 11;

  function build(t, S) {
    const ph = t * TAU / N;
    // 皿
    S.cyl(0, 0, -1, 2, 23, 26.5, PLT, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return PLT;
      const r = hypot(x, y);
      return r > 22.5 && r < 25 && floor((atan2(y, x) + 4) * 7) % 3 ? BLU : PLT;
    });
    // 付け合わせ（かぶと芋のつぶし）
    for (const [cx, cy, m, h] of [[-12, 11, TURN, TURNH], [3, -17, MASH, MASHH]]) {
      const pat = (x, y, z) => (grain(x * 0.8 + z, y * 0.8) === 0 ? h : m);
      S.ell(cx, cy, 4, 8.5, 8.5, 6, m, pat);
      S.ell(cx - 0.5, cy - 0.5, 9, 5.5, 5.5, 4, m, pat);
      S.ell(cx - 1, cy - 1, 12.5, 2.5, 2.5, 2.4, h);
    }
    S.ell(3, -18, 14.5, 3, 1.6, 0.9, HERB); S.ell(1, -16, 14.5, 1.4, 2.8, 0.9, HERB);
    // 丸く張った袋詰め（手前を切り落とす）
    const cx = -4, cy = -1, cut = 5;
    S.ell(cx, cy, 12.5, 14.5, 12, 11, SKINB, (x, y, z) => {
      if (x > cx + cut) return null;
      return abs(x - cx + 6) < 1 || grain(x, y + z) === 3 && z > 19 ? SKINH : SKINB;
    });
    const k = sqrt(1 - (cut / 14.5) * (cut / 14.5)), face = [], rind = [];
    for (let i = 0; i < 20; i++) {
      const a = i * TAU / 20;
      face.push([cy + cos(a) * 12 * k * 0.84, 12.5 + sin(a) * 11 * k * 0.84]);
      rind.push([cy + cos(a) * 12 * k, 12.5 + sin(a) * 11 * k]);
    }
    S.xpr(cx + cut - 1, cx + cut, rind, SKINH);
    S.xpr(cx + cut - 0.5, cx + cut + 0.6, face, FILL, (x, y, z) => {
      const g = grain(y, z);
      return g === 0 || g === 7 ? OAT : g === 3 || g === 5 ? FILLD : g === 9 ? STR : FILL;
    });
    // 結んだ口
    S.chain([[cx - 13.5, cy, 13], [cx - 18, cy, 15]], 2.6, 2, SKINB);
    S.ell(cx - 19.5, cy, 17, 2, 3.4, 3, SKINB);
    S.ell(cx - 16.5, cy, 14.5, 1.2, 3, 3, STR);
    // こぼれる中身
    for (const c of [[6, -3, 4, 4], [8, 2, 3.6, 3.4], [10, -5, 3.4, 2.6], [11, 1, 3, 2.2], [6, 5, 3.4, 2.6]]) {
      S.ell(c[0], c[1], c[2], c[3], c[3], c[3] * 0.75, FILL, (x, y, z) => (grain(x * 1.3, y * 1.3 + z) < 2 ? OAT : grain(x, y + z) === 5 ? FILLD : FILL));
    }
    const u = (t % 24) / 24;
    S.ell(6 + u * 7, -1 + u * 2, max(3, 15 - u * u * 24), 1.7, 1.7, 1.5, FILL);
    // 張った皮のつや
    for (const p of [[-9, 2, 22.6], [-8, 3, 22.6], [-7, 4, 22.4], [-11, 1, 22]]) S.dot(p, "#ffe0ac", true);
    // 湯気
    for (let s = 0; s < 3; s++) {
      const b = S.proj(...[[-10, 6, 25], [-4, -1, 26], [3, -12, 19]][s]);
      for (let i = 0; i < 13; i++) {
        const y = b[1] - i - ((t + s * 5) % 12) * 0.5;
        const x = b[0] + sin(i * 0.6 - ph * 3 + s * 2) * 2.2;
        if (y > 2 && (i + floor(t / 2)) % 9 < 6) { S.scr(x, y, "#ffffff"); S.scr(x + 1, y, "#a8b4d0"); }
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return haggis_iso;
},
function(){
const mica_flakes_iso = (() => {
  // はがれる雲母の薄片　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 57, K = 0.95, TAU = Math.PI * 2;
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

  const SIL = ramp("#a89a9c", 0.6), SILH = ramp("#e4dad4", 0.45), BRN = ramp("#8a6440"), BRNH = ramp("#c09c68", 0.5), ROCK = ramp("#6a5a56");
  const IRI = [ramp("#f070b0", 0.45), ramp("#60bcec", 0.45), ramp("#68d890", 0.45), ramp("#f0d844", 0.45)];

  const hex = (cx, cy, r, turn) => [0, 1, 2, 3, 4, 5].map(i => [cx + cos(i * TAU / 6 + turn) * r, cy + sin(i * TAU / 6 + turn) * r]);

  function build(t, S) {
    // 母岩
    S.zpr(-2, 3, hex(0, 0, 25, 0.26), ROCK);
    S.ell(-13, 12, 2, 8, 6, 5, ROCK); S.ell(13, -12, 2, 6, 8, 5, ROCK); S.ell(14, 12, 2, 6, 6, 4, BRN);
    const off = [[0, 0], [1.6, -1], [-1.4, 1], [1, 1], [-1, -1], [1.2, 0]];
    for (let i = 0; i < 6; i++) {
      const z = 3 + i * 3.4, m = i % 2 ? BRN : SIL, h = i % 2 ? BRNH : SILH;
      const cx = off[i][0], cy = off[i][1], r = 21 - i * 0.9;
      S.zpr(z, z + 2.6, hex(cx, cy, r, 0.26 + (i % 3) * 0.06), m, (x, y, zz, nx, ny, nz) => {
        const sheen = (((x - y * 0.4 - t * 2 + i * 7) % 48) + 48) % 48;
        if (nz > 0.9) return sheen < 4 ? SILH : abs(x + y * 2 - 6) < 1 || abs(x * 2 - y + 9) < 0.8 ? h : m;
        return zz > z + 1.6 ? h : m;
      });
    }
    // はがれて舞う薄片
    const u = t / 48;
    const lift = sin(min(1, u * 1.25) * TAU / 4), back = u > 0.8 ? (u - 0.8) / 0.2 : 0;
    const k = lift - back;
    const c = [sin(u * TAU) * 6 - k * 3, -sin(u * TAU) * 6 - k * 3, 23.6 + k * 20];
    S.push(mul(Rax(1, -1, 0, k * 0.55 + sin(u * TAU * 2) * 0.25), Rz(sin(u * TAU) * 0.9)), c);
    S.zpr(c[2], c[2] + 1.6, hex(c[0], c[1], 14, 0.26), SILH, (x, y, z, nx, ny, nz) => {
      const dx = x - c[0], dy = y - c[1];
      if (hypot(dx, dy) > 10.8 || (nz < 0.9 && nz > -0.9)) return SILH;
      const band = floor((dx + dy * 0.5 + t * 1.5 + 160) / 5) % 4;
      return abs(dx - dy - 5) < 1 ? SILH : IRI[band];
    });
    S.pop();
    if (t % 16 < 6) { const q = S.proj(c[0] + 6, c[1] - 12, c[2] + 4); S.spark(q[0], q[1], 3 - abs(t % 16 - 3), "#ffd8f0"); }
    if ((t + 8) % 16 < 6) { const q = S.proj(-10, 16, 18); S.spark(q[0], q[1], 3 - abs((t + 8) % 16 - 3)); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return mica_flakes_iso;
},
function(){
const wig_craft_iso = (() => {
  // 水面すれすれの地面効果機　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 53, K = 0.85, TAU = Math.PI * 2;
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

  const HULL = ramp("#d6deee", 0.5), RED = ramp("#d03434"), GLS = ramp("#2484bc", 0.5), ENG = ramp("#5c647c"), SEA = ramp("#1e78c4", 0.45), SEAH = ramp("#48aee8", 0.4), FOAM = ramp("#e4f6ff", 0.25);

  function build(t, S) {
    const ph = t * TAU / N, b = sin(ph * 2) * 1.2;
    // 海面と白い航跡
    S.box(0, -3, -2.5, 14, 26, 2.5, SEA, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return SEA;
      const w = sin((y + t * 2) * TAU / 12 + x * 0.5);
      const trail = abs(abs(x) - (2 + (4 - y) * 0.3));
      if (y < 6 && trail < 1.7 && ((floor(y + t * 2) % 5) + 5) % 5 < 3) return FOAM;
      if (y < -8 && abs(x) < 2 && ((floor(y + t * 2) % 7) + 7) % 7 < 3) return FOAM;
      return w > 0.8 ? SEAH : SEA;
    });
    S.move(0, 0, b);
    // 艇体
    const skin = (x, y, z) => (z < 10.5 + b * 0 ? RED : y > 9 && y < 14 && z > 15.5 ? GLS : HULL);
    S.ell(0, 1, 13, 6.4, 19, 6, HULL, skin);
    S.ell(0, 14, 13.4, 4.8, 8, 4.6, HULL, skin);
    S.chain([[0, -10, 14], [0, -23, 17.5]], 4.4, 2.2, HULL);
    for (let y = -7; y <= 5; y += 4) { S.dot([6.4, y, 14.5], "#145080"); S.dot([6.4, y + 1, 14.5], "#5cc0ea"); }
    // 短い主翼
    for (const s of [-1, 1]) {
      S.zpr(10, 12, [[s * 4, 7], [s * 20, -3], [s * 20, -10], [s * 4, -8]], HULL, (x) => (abs(x) > 16 ? RED : HULL));
      S.box(s * 20.4, -6.5, 9.5, 0.9, 4, 3, RED);
    }
    // 高い尾翼
    S.xpr(-1.1, 1.1, [[-14, 17], [-22, 34], [-27, 34], [-24, 17]], HULL, (x, y, z) => (z > 27 && z < 31 ? RED : HULL));
    S.zpr(33, 35, [[-12, -21], [12, -21], [12, -26], [-12, -26]], HULL, (x) => (abs(x) > 8 ? RED : HULL));
    // 前の発動機と回る羽根
    S.box(0, 10, 19, 10, 1.4, 0.8, HULL);
    for (const s of [-1, 1]) {
      S.chain([[s * 10, 7, 20], [s * 10, 14, 20]], 2.8, 2.4, ENG);
      S.ell(s * 10, 15.6, 20, 1.2, 1.2, 1.2, RED);
      const a = ph * 6 + s;
      for (let k = 0; k < 2; k++) {
        const th = a + k * TAU / 2;
        S.line([s * 10, 16, 20], [s * 10 + cos(th) * 6, 16, 20 + sin(th) * 6], k ? "#cfd8ee" : "#ffffff");
      }
    }
    S.pop();
    for (let i = 0; i < 16; i++) {
      const u = ((i * 3 + t * 2) % 24) / 24;
      const x = (i % 2 ? 1 : -1) * (6 + u * 6 + (i % 3));
      S.dot([x, 8 - u * 32, 0.5 + sin(u * TAU / 2) * (2 + i % 3)], i % 3 ? "#ffffff" : "#c8f0ff");
    }
    if (t % 24 < 5) { const q = S.proj(2, 11, 19 + b); S.spark(q[0], q[1], 3 - abs(t % 24 - 2), "#c4f4ff"); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return wig_craft_iso;
},
function(){
const azekura_granary_iso = (() => {
  // 高床の校倉造り　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 55, K = 0.87, TAU = Math.PI * 2;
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

  const LOG = ramp("#9a5e30"), LOGH = ramp("#c4884a", 0.45), LOGD = ramp("#5a2e18"), ROOF = ramp("#55647a"), ROOFD = ramp("#3a465a"), RIDGE = ramp("#7c8ca0"), STN = ramp("#a29ea8"), IRON = ramp("#3a3a48"), GOLD = ramp("#eeb828", 0.5), GND = ramp("#9aa870", 0.45);

  function build(t, S) {
    S.box(0, 0, -2, 18, 21, 2, GND, (x, y, z, nx, ny, nz) => (nz > 0.9 && (round(x * 5 + y * 3 + 300) % 17 === 0) ? STN : GND));
    // 礎石と束柱
    for (const x of [-10, 10]) for (const y of [-13, 0, 13]) {
      S.cyl(x, y, 0, 2, 3.8, 3.2, STN);
      S.cyl(x, y, 2, 11, 2.3, 2.3, LOG);
    }
    // 高い床
    S.box(0, 0, 12, 14, 17.5, 1.6, LOG, (x, y, z, nx, ny, nz) => (nz > 0.9 ? LOGH : LOG));
    // 三角の角材を組んだ壁
    const band = z => { const k = ((z - 13.6) % 4 + 4) % 4; return k < 0.9 ? LOGD : k > 2.6 ? LOGH : LOG; };
    S.box(0, 0, 23.6, 11, 14, 10, LOG, (x, y, z, nx, ny, nz) => {
      if (ny > 0.9 && abs(x) < 6.5 && z < 29) {
        if (abs(x) > 5.2 || z > 27.6) return LOGD;
        if (abs(x) < 0.6) return LOGD;
        return (z > 16.5 && z < 18) || (z > 24 && z < 25.5) ? IRON : LOGH;
      }
      return band(z);
    });
    for (let i = 0; i < 5; i++) {
      const z = 15.2 + i * 4;
      for (const x of [-11, 11]) for (const y of [-14, 14]) {
        S.box(x + (x > 0 ? 1.4 : -1.4), y - (y > 0 ? 1.4 : -1.4), z, 1.8, 1.5, 1.5, LOGH);
        S.box(x - (x > 0 ? 1.4 : -1.4), y + (y > 0 ? 1.4 : -1.4), z + 2, 1.5, 1.8, 1.5, LOG);
      }
    }
    // 錠
    S.box(0, 14.9, 21, 2.2, 0.9, 1.9, GOLD);
    S.line([-1.4, 15.8, 23], [-1.4, 15.8, 25], "#ffdc50"); S.line([-1.4, 15.8, 25], [1.4, 15.8, 25], "#fff4a0"); S.line([1.4, 15.8, 25], [1.4, 15.8, 23], "#ffdc50");
    S.dot([0, 15.9, 21], "#241724");
    // 寄棟の屋根
    const v = [[-17, -20, 33], [17, -20, 33], [17, 20, 33], [-17, 20, 33], [0, -9, 47], [0, 9, 47]];
    S.conv(v, [[0, 1, 2], [0, 1, 4], [2, 3, 5], [1, 2, 5], [3, 0, 4]], ROOF, (x, y, z) => ((((z - 33) % 3.2) + 3.2) % 3.2 < 0.9 ? ROOFD : ROOF));
    S.chain([[0, -9, 47.4], [0, 9, 47.4]], 1.8, 1.8, RIDGE);
    S.chain([[0, 9, 47], [17, 20, 33.6]], 1.1, 1.1, RIDGE);
    S.chain([[0, -9, 47], [17, -20, 33.6]], 1.1, 1.1, RIDGE);
    S.chain([[0, 9, 47], [-17, 20, 33.6]], 1.1, 1.1, RIDGE);
    S.ell(0, 9, 49.5, 2, 2, 2.2, GOLD); S.ell(0, -9, 49.5, 2, 2, 2.2, GOLD);
    // 軒下をなぞる光
    const path = [[-16, 19.4, 32.2], [16.4, 19.4, 32.2], [16.4, -19, 32.2]];
    const u = (t % 32) / 30;
    for (let k = 0; k < 9; k++) {
      const d = u * 2 - k * 0.04;
      if (d < 0 || d > 2) continue;
      const a = path[d < 1 ? 0 : 1], b = path[d < 1 ? 1 : 2], f = d < 1 ? d : d - 1;
      const p = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2]];
      const q = S.proj(p[0], p[1], p[2]);
      const c = k < 2 ? "#ffffff" : k < 6 ? "#ffe890" : "#e0a040";
      S.scr(q[0], q[1], c); S.scr(q[0], q[1] + 1, c);
    }
    const s = t - 34;
    if (s >= 0 && s < 9) { const q = S.proj(0, 16, 22); S.spark(q[0] - 1, q[1] - 1, max(1, 4 - abs(s - 4))); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return azekura_granary_iso;
},
function(){
const capsule_endoscope_iso = (() => {
  // 飲むカプセル内視鏡　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 60, K = 1.1, TAU = Math.PI * 2;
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

  const SIL = ramp("#a8b2cc", 0.55), SILH = ramp("#eef4ff", 0.35), SILD = ramp("#66708c"), DOME = ramp("#5ab8dc", 0.45), DOMEH = ramp("#c4f0ff", 0.3), LENS = ramp("#20204a", 0.4), LENSH = ramp("#5050a8", 0.4), LED = ramp("#fff080", 0.3), LEDO = ramp("#c0a838"), SHD = ramp("#b4bcd4", 0.2);

  function build(t, S) {
    const ph = t * TAU / N, on = t % 12 < 6, bob = sin(ph * 2) * 1.5;
    S.cyl(0, 0, -1, 0, 11, 11, SHD);
    // 軸をz方向にとって作り、手前へ寝かせる
    const c = [0, 0, 22 + bob];
    S.push(mul(Rz(-0.42), Rx(-TAU / 4 + 0.16 * sin(ph))), c);
    const L = (dx, dy, dz) => [c[0] + dx, c[1] + dy, c[2] + dz];
    const skin = (x, y, z) => {
      const a = atan2(y - c[1], x) + ph * 2, k = ((a % (TAU / 3)) + TAU / 3) % (TAU / 3), h = z - c[2];
      if (abs(h - 7) < 0.9 || abs(h + 8) < 0.7) return SILD;
      if (h > -7 && h < 5) { if (k < 0.24) return SILD; if (k < 0.46) return SILH; }
      return SIL;
    };
    S.cyl(c[0], c[1], c[2] - 11, c[2] + 9, 10, 10, SIL, skin);
    S.ell(c[0], c[1], c[2] - 11, 10, 10, 9, SIL, skin);
    S.ell(c[0], c[1], c[2] + 9, 9.8, 9.8, 9.6, DOME, (x, y, z) => (hypot(x + 4, y - c[1] - 4) < 2.4 ? DOMEH : DOME));
    S.cyl(c[0], c[1], c[2] + 16, c[2] + 19, 5.8, 5.8, SILH);
    S.cyl(c[0], c[1], c[2] + 19, c[2] + 20, 4.2, 4.2, LENS, (x, y) => (hypot(x - c[0] + 1.4, y - c[1] - 1) < 1.5 ? LENSH : LENS));
    S.dot(L(-1.6, 1, 20.6), "#ffffff", true);
    for (const s of [-1, 1]) S.ell(c[0] + s * 7.4, c[1], c[2] + 16, 2.2, 2.2, 2.2, on ? LED : LEDO);
    const lamps = [S.proj(...L(-7.4, 0, 18.5)), S.proj(...L(7.4, 0, 18.5))];
    if (on) {
      for (let k = -2; k <= 2; k++) S.line(L(k * 3.5, -abs(k) * 0.5, 24), L(k * 5, -abs(k), 29 - abs(k)), "#f0b820", true);
    }
    // 後ろへ広がる電波の輪
    for (let i = 0; i < 2; i++) {
      const u = ((t + i * 12) % 24) / 24, r = 7 + u * 11, col = u < 0.5 ? "#2a8ae0" : "#78bcf4";
      let prev = null;
      for (let k = 0; k <= 30; k++) {
        const a = k * TAU / 30, p = L(cos(a) * r, sin(a) * r, -20 - u * 9);
        if (prev && (k % 10) < 8) S.line(prev, p, col);
        prev = p;
      }
    }
    S.pop();
    if (on) for (const q of lamps) S.spark(q[0], q[1], 2);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return capsule_endoscope_iso;
},
function(){
const winnowing_basket_iso = (() => {
  // もみをふるう竹の箕　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 42, OY = 50, K = 0.95, TAU = Math.PI * 2;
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

  const BAM = ramp("#d0a040", 0.5), BAMH = ramp("#f0cc6c", 0.45), BAMD = ramp("#96701e"), RIM = ramp("#96682a"), STR = ramp("#f0e0b0", 0.4), GRN = ramp("#eab428", 0.5), GRNL = ramp("#ffd84c", 0.4);

  function build(t, S) {
    const u = (t % 24) / 24, ph = u * TAU;
    const up = max(0, sin(ph));
    S.push(Rx(0.2 * sin(ph)), [0, -12, 6], [0, 0, up * 3]);
    const floor2 = [[-13, -16], [13, -16], [20, 2], [16, 19], [-16, 19], [-20, 2]];
    S.zpr(4, 6.4, floor2, BAM, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return BAMD;
      const a = floor((x + 60) / 4), b = floor((y + 60) / 4);
      const p = (a + b) & 1, k = floor(p ? x + 60 : y + 60) % 4;
      return k === 0 ? BAMH : k === 3 ? BAMD : BAM;
    });
    // 立ち上がった縁（手前は開く）
    const wall = [[-16, 19], [-20, 2], [-13, -16], [13, -16], [20, 2], [16, 19]];
    for (let i = 0; i < wall.length - 1; i++) {
      const a = wall[i], b = wall[i + 1];
      const za = i === 0 ? 7 : 11, zb = i === 4 ? 7 : 11;
      S.conv([[a[0], a[1], 4], [b[0], b[1], 4], [b[0], b[1], zb], [a[0], a[1], za], [a[0] * 0.88, a[1] * 0.88, 4], [b[0] * 0.88, b[1] * 0.88, 4], [b[0] * 0.94, b[1] * 0.94, zb], [a[0] * 0.94, a[1] * 0.94, za]],
        [[0, 1, 2], [4, 5, 6], [3, 2, 6], [0, 1, 5], [0, 3, 7], [1, 2, 6]], BAM, (x, y, z) => (floor((x - y + 80) / 3) & 1 ? BAMD : BAM));
      S.chain([[a[0], a[1], za], [b[0], b[1], zb]], 1.9, 1.9, RIM);
    }
    S.chain([[-16, 19, 6], [16, 19, 6]], 1.3, 1.3, RIM);
    for (const p of [[-20, 2], [-13, -16], [13, -16], [20, 2]]) S.ell(p[0], p[1], 11.6, 1.6, 1.6, 1.4, STR);
    // 重い粒は舞い上がって戻る
    const air = max(0, sin(u * TAU * 0.625 - 0.2));
    for (let i = 0; i < 30; i++) {
      const x = -11 + ((i * 101 + 7) % 223) / 10, y = -9 + ((i * 137 + 31) % 211) / 10;
      const h = air * (i % 3 === 0 ? 14 + (i % 7) : i % 3 === 1 ? 6 : 0.5);
      S.ell(x + air * ((i % 5) - 2) * 0.6, y, 7.6 + h, 1.8, 1.5, 1.3, i % 4 ? GRN : GRNL);
    }
    S.pop();
    // 軽い殻が前へ飛ぶ
    for (let i = 0; i < 16; i++) {
      const v = ((t + i * 3) % 48) / 48;
      const x = -10 + ((i * 11) % 22) + sin(v * 12 + i) * 2 + v * 4;
      const y = -2 + v * 26;
      const z = 9 + sin(v * TAU * 0.4) * (20 + (i % 4) * 5);
      const q = S.proj(x, y, z), fl = (t + i) % 6 < 3;
      S.scr(q[0], q[1], "#c89c3c"); S.scr(q[0] + 1, q[1] + (fl ? 0 : 1), "#e8d298"); S.scr(q[0] + (fl ? 1 : 0), q[1] - 1, "#fff0c0"); S.scr(q[0] - 1, q[1] + 1, "#8a6a28");
    }
    if (t % 24 >= 6 && t % 24 < 14) {
      S.sline(6, 40, 8, 34, "#8c9cc0"); S.sline(9, 36, 10, 32, "#8c9cc0"); S.sline(73, 56, 71, 62, "#8c9cc0");
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return winnowing_basket_iso;
},
function(){
const neck_massager_iso = (() => {
  // 首もみマッサージ器　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 43, OY = 50, K = 0.89, TAU = Math.PI * 2;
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

  const SOFT = ramp("#6c6a98", 0.55), SEAM = ramp("#a4a2c8", 0.45), INNER = ramp("#d0c6bc", 0.45), BALL = ramp("#c4b0bc", 0.55), HEAT = ramp("#ff5a28", 0.45), HEATH = ramp("#ff9448", 0.35), BTN = ramp("#48c0c8", 0.5);

  function build(t, S) {
    const ph = t * TAU / N, sq = sin(ph * 2) * 1.2;
    S.push(Rx(-0.22), [0, 0, 8]);
    const path = w => {
      const p = [[14 + w, 20, 8]];
      for (let i = 0; i <= 10; i++) {
        const a = -i * TAU / 20;
        p.push([cos(a) * (15 + w * 0.3), -3 + sin(a) * 15, 8]);
      }
      p.push([-14 - w, 20, 8]);
      return p;
    };
    const w = -sq * 0.6, outer = path(w);
    S.chain(outer.slice(1, -1), 7.4, 7.4, SOFT, null, 2.6);
    for (const x of [-14 - w, 14 + w]) {
      S.push(Rx(-TAU / 4), [x, 8.5, 8]);
      S.cyl(x, 8.5, -3.5, 19.5, 7.4, 7.4, SOFT);
      S.pop();
      S.ell(x, 20, 8, 7.4, 7.4, 7.4, SOFT);
    }
    // 内側の明るい当て布
    const pad = outer.map(p => [p[0] * 0.72, p[1] > 15 ? p[1] - 2 : p[1] * 0.74 - 0.5, 10.5]);
    S.chain(pad, 3.6, 3.6, INNER, null, 2);
    for (let i = 0; i < outer.length - 1; i++) {
      const a = outer[i], b = outer[i + 1];
      for (let k = 0; k < 4; k += 2) {
        const f = k / 4;
        S.dot([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 15.6], "#c4c2e4", true);
      }
    }
    // 回る丸玉が交互に押し込む
    for (const s of [[-1, -5, 0], [1, -5, 1], [-1, 9, 1], [1, 9, 0]]) {
      const push = sin(ph * 2 + s[2] * TAU / 2) * 1.8;
      const x = s[0] * (8.6 - push), y = s[1], z = 14;
      S.ell(x + s[0] * 1.4, y, z - 3.4, 6.4, 6.4, 1.6, push > 0 ? HEATH : HEAT);
      S.ell(x, y, z, 4.6, 4.6, 4.6, BALL, (lx, ly, lz) => {
        for (let k = 0; k < 3; k++) {
          const a = ph * 4 * s[0] + k * TAU / 3;
          if (hypot(lx - x - cos(a) * 2.8, ly - y - sin(a) * 2.8, lz - z - 2.8) < 1.6) return push > 0 ? HEATH : HEAT;
        }
        return BALL;
      });
      if (push > 0.9) {
        S.line([x - s[0] * 5, y - 2, 18], [x - s[0] * 7, y - 3, 21], "#ff7a30", true);
        S.line([x - s[0] * 5, y + 2, 18], [x - s[0] * 7, y + 3, 21], "#ffb050", true);
      }
    }
    // 中央の温熱灯とボタン
    S.ell(0, -15, 15, 5, 3, 1.4, sin(ph * 2) > 0 ? HEATH : HEAT);
    S.ell(14.5, 15, 15.6, 2.2, 2.2, 1.2, BTN);
    S.ell(15, 8, 15.6, 2, 2, 1.1, BTN);
    S.pop();
    // 温気
    for (let s = -1; s <= 1; s++) {
      for (let k = 0; k < 8; k++) {
        const b = S.proj(s * 5, -10 - abs(s) * 3, 19);
        const y = b[1] - k * 2 - ((t + s * 4 + 8) % 8) * 0.5 - 3;
        const x = b[0] + s * 4 + sin(k * 1.1 - ph * 4 + s) * 1.6;
        if (k % 4 < 3) S.scr(x, y, k < 4 ? "#ff7040" : "#ffa070");
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return neck_massager_iso;
}
]);
