window.pixelBatch("5081-iso",[
function(){
const crocus_bloom_iso = (() => {
  // 雪解けのクロッカス　12fps・64コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 64, OX = 40, OY = 55, EDGE = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const PI = Math.PI, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rd = Math.round;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const cache = {};
  function ink(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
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
  function app(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  const I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function hash(a, b) {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], lm = null, lt = null, gm = null, gt = null, curM = null, curT = null;
  function compose() {
    if (!gm) { curM = lm; curT = lt; return; }
    if (!lm) { curM = gm; curT = gt; return; }
    curM = mul(gm, lm);
    const v = app(gm, lt);
    curT = [v[0] + gt[0], v[1] + gt[1], v[2] + gt[2]];
  }
  function world(p) {
    if (!curM) return p;
    const v = app(curM, p);
    return [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]];
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の辺から側面を作る。ax: 0=xy 1=xz 2=yz
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? a : ax === 1 ? a : 0, ax === 0 ? b : ax === 1 ? 0 : a, ax === 0 ? 0 : b, d);
    }
    return out;
  }
  const S = {
    // local → world = M * local + pos。pos はその部品の原点を置く場所
    at(M, pos) { if (!M) { lm = null; lt = null; } else { lm = M; lt = pos || [0, 0, 0]; } compose(); },
    // pivot を中心に回す（部品はそのまま world 座標で書ける）
    rot(M, pivot) { const v = app(M, pivot); lm = M; lt = [pivot[0] - v[0], pivot[1] - v[1], pivot[2] - v[2]]; compose(); },
    // まとめて回す（group）。pivot を中心に回してから move だけずらす
    group(M, pivot, move) {
      if (!M) { gm = null; gt = null; } else {
        const p = pivot || [0, 0, 0], m = move || [0, 0, 0], v = app(M, p);
        gm = M; gt = [p[0] - v[0] + m[0], p[1] - v[1] + m[1], p[2] - v[2] + m[2]];
      }
      compose();
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上へ伸びる角柱（xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0); pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl, c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向の厚みをもつ板（xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1); pl.push(0, 1, 0, y1, 0, -1, 0, -y0);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl, c, r, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { // x方向の厚みをもつ板（yz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 2); pl.push(1, 0, 0, x1, -1, 0, 0, -x0);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl, c, r, mat, pat });
    },
    hull(pts, mat, pat) { // 点の集まりを包む凸多面体
      const pl = [], seen = {}, n = pts.length;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
        const p = pts[i], q = pts[j], s = pts[k];
        const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = s[0] - p[0], vy = s[1] - p[1], vz = s[2] - p[2];
        let a = uy * vz - uz * vy, b = uz * vx - ux * vz, c = ux * vy - uy * vx;
        const l = Math.hypot(a, b, c);
        if (l < 1e-6) continue;
        a /= l; b /= l; c /= l;
        let d = a * p[0] + b * p[1] + c * p[2], hi = false, lo = false;
        for (let m = 0; m < n && !(hi && lo); m++) {
          const e = a * pts[m][0] + b * pts[m][1] + c * pts[m][2] - d;
          if (e > 1e-6) hi = true; else if (e < -1e-6) lo = true;
        }
        if (hi && lo) continue;
        if (hi) { a = -a; b = -b; c = -c; d = -d; }
        const key = rd(a * 500) + "," + rd(b * 500) + "," + rd(c * 500) + "," + rd(d * 20);
        if (seen[key]) continue;
        seen[key] = 1;
        pl.push(a, b, c, d);
      }
      const [c, r] = bounds(pts);
      add(0, { pl, c, r, mat, pat });
    },
    slab(pts, v, mat, pat) { // 3次元の凸多角形に厚み v をつける
      S.hull(pts.concat(pts.map(p => [p[0] + v[0], p[1] + v[1], p[2] + v[2]])), mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { // 楕円体。clip は残す側 a*x+b*y+c*z<=d の並び
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl: clip });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { // 画面上の位置と奥行き
      const p = world([x, y, z]);
      return [rd(OX + p[0] - p[1]), rd(OY + (p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    put(x, y, c) { over.push(rd(x), rd(y), 1e9, ink(c)); },           // いちばん手前に点
    bg(x, y, c) { over.push(rd(x), rd(y), -5e8, ink(c)); },           // 透明な所だけに点
    dpx(x, y, depth, c) { over.push(rd(x), rd(y), depth, ink(c)); },  // 奥行きを比べて点
    dot(x, y, z, c, dx, dy) { const p = S.proj(x, y, z); S.dpx(p[0] + (dx || 0), p[1] + (dy || 0), p[2] + 1, c); },
    line(a, b, c, bias) { // 3次元の2点を結ぶ細い線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) S.dpx(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, p[2] + (q[2] - p[2]) * i / n + (bias === undefined ? 2 : bias), c);
    },
    spark(x, y, r, c1, c2) { // 画面座標の十字きらめき
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || "#ffe9a0") : (c1 || "#ffffff");
        S.put(x + k, y, c); S.put(x, y + k, c);
      }
    },
    puff(x, y, r, c, c2) { // 湯気・煙の丸（透明な所だけ）
      for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r) S.bg(x + i, y + j, c2 && i + j > 0 ? c2 : c);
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
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const up = zb > za;
      if (!up) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = up ? 1 : -1;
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let cut = null;
      if (p.cl) {
        let lo = (-B - sq) / A;
        for (const q of p.cl) {
          const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
          if (den > 1e-9) { const v = num / den; if (v < s) { s = v; cut = q; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
        }
        if (s < lo) return false;
      }
      if (cut) {
        const l = Math.hypot(cut[0], cut[1], cut[2]) || 1;
        hnx = cut[0] / l; hny = cut[1] / l; hnz = cut[2] / l;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(f) {
    prims = []; over = []; lm = lt = gm = gt = curM = curT = null;
    build(f, f * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + EDGE) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + EDGE) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + EDGE) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + EDGE)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let d = -1e9;
        if (col[i - 1]) d = Math.max(d, dep[i - 1]);
        if (col[i + 1]) d = Math.max(d, dep[i + 1]);
        if (col[i - size]) d = Math.max(d, dep[i - size]);
        if (col[i + size]) d = Math.max(d, dep[i + size]);
        if (d > -1e9) { px[i] = OUT; dep[i] = d; }
      }
    }
    for (let k = 0; k < over.length; k += 4) {
      const x = over[k], y = over[k + 1], d = over[k + 2];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (d < -1e8 ? px[i] !== 0 : d < dep[i]) continue;
      px[i] = over[k + 3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const snow = ramp("#d9e2f4", 0.35), ice = ramp("#a6c4ee", 0.35), pet = ramp("#9a68dc"), petD = ramp("#6a3ea8"), petL = ramp("#cfa6ff", 0.45);
  const stamen = ramp("#ff8a2a"), pollen = ramp("#ffcb3d"), grass = ramp("#62ac45"), grassD = ramp("#34793f"), bud = ramp("#c9a46e"), dew = ramp("#4fa4e4");

  // 花びら6枚が開き閉じするクロッカス
  function flower(x, y, z, s, o, turn) {
    S.chain([[x, y, 1], [x, y, z]], 1.8 * s, 1.8 * s, bud);
    S.ell(x, y, z + 3 * s, 4 * s, 4 * s, 4.5 * s, petD);
    for (let i = 0; i < 6; i++) {
      const az = i * TAU / 6 + turn;
      const inner = i % 2;
      const tilt = 0.16 + o * (inner ? 0.42 : 0.7);
      S.at(mul(Rz(az), Ry(tilt)), [x, y, z]);
      const h = (inner ? 7.6 : 7) * s;
      S.ell(2.4 * s, 0, h, 2.1 * s, 4.3 * s, h + 0.5, inner ? pet : petD, (a, b, c) => {
        if (c > h + 4 * s) return petL;
        if (Math.abs(b) < 0.6 && c < h + 2) return petD;
        return inner ? pet : (i % 4 === 0 ? pet : petD);
      });
      S.at(null);
    }
    if (o > 0.15) {
      const top = z + (8 + o * 6) * s;
      S.chain([[x, y, z + 6], [x, y, top]], 1.2, 1.2, stamen);
      S.chain([[x, y, z + 7], [x + 3 * s, y - 1, top - 1]], 0.8, 1.3, pollen);
      S.chain([[x, y, z + 7], [x - 1, y + 3 * s, top - 1.5]], 0.8, 1.3, stamen);
      S.ell(x, y, top + 1, 1.5, 1.5, 1.6, pollen);
    }
  }

  function build(f, t) {
    const open = 0.5 - 0.5 * cos(t);
    // 残雪の盛り上がり
    S.ell(0, 0, 1, 23, 21, 6, snow, null, [[0, 0, -1, 0]]);
    S.ell(-14, 7, 2, 8, 8, 6, snow);
    S.ell(13, -8, 2, 9, 9, 7, snow);
    S.ell(13, 14, 1, 8, 7, 5, snow);
    S.ell(-8, -16, 2, 9, 8, 6, ice);
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4, r = 9 + i % 5 * 3;
      S.dot(cos(a) * r, sin(a) * r, 8.5 - r * r * 0.008, i % 3 ? "#ffffff" : "#a6dcff");
    }
    // 細い葉
    const blades = [[-12, -2, -19, -6, 19], [-9, 10, -14, 18, 15], [4, -10, 5, -19, 18], [13, 2, 20, 5, 17], [2, 12, 7, 19, 12], [-3, -8, -12, -13, 22]];
    blades.forEach((b, i) => {
      S.chain([[b[0], b[1], 4], [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2, b[4] * 0.75], [b[2], b[3], b[4]]], 1.3, 0.6, i % 2 ? grass : grassD);
    });
    flower(-3, -5, 20, 1.2, open, 0.2);
    flower(-11, 9, 11, 0.95, 0.5 - 0.5 * cos(t - 0.9), 0.7);
    flower(12, 2, 11, 0.95, 0.5 - 0.5 * cos(t - 1.8), 1.1);
    // 落ちる雫
    const s = (f % 32) / 32;
    if (s < 0.4) S.ell(14.5, 11, 23 - s * 6, 1.6, 1.6, 2.2, dew);
    else if (s < 0.82) {
      const z = 20.6 - Math.pow((s - 0.4) / 0.42, 2) * 13;
      S.ell(14.5, 11, z, 1.6, 1.6, 2.6, dew);
      S.dot(14.5, 11, z + 4, "#a6dcff");
    } else {
      const r = (s - 0.82) * 22 + 2;
      for (let k = 0; k < 6; k++) S.dot(14.5 + cos(k) * r, 11 + sin(k) * r, 8.5 + (k % 2) * 2, "#4fa4e4");
    }
    S.spark(12, 52, f % 16 < 8 ? 2 : 1, "#ffffff", "#a6dcff");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return crocus_bloom_iso;
},
function(){
const jacaranda_tree_iso = (() => {
  // 紫雲木ジャカランダ　12fps・64コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 64, OX = 40, OY = 57, EDGE = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const PI = Math.PI, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rd = Math.round;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const cache = {};
  function ink(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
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
  function app(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  const I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function hash(a, b) {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], lm = null, lt = null, gm = null, gt = null, curM = null, curT = null;
  function compose() {
    if (!gm) { curM = lm; curT = lt; return; }
    if (!lm) { curM = gm; curT = gt; return; }
    curM = mul(gm, lm);
    const v = app(gm, lt);
    curT = [v[0] + gt[0], v[1] + gt[1], v[2] + gt[2]];
  }
  function world(p) {
    if (!curM) return p;
    const v = app(curM, p);
    return [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]];
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の辺から側面を作る。ax: 0=xy 1=xz 2=yz
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? a : ax === 1 ? a : 0, ax === 0 ? b : ax === 1 ? 0 : a, ax === 0 ? 0 : b, d);
    }
    return out;
  }
  const S = {
    // local → world = M * local + pos。pos はその部品の原点を置く場所
    at(M, pos) { if (!M) { lm = null; lt = null; } else { lm = M; lt = pos || [0, 0, 0]; } compose(); },
    // pivot を中心に回す（部品はそのまま world 座標で書ける）
    rot(M, pivot) { const v = app(M, pivot); lm = M; lt = [pivot[0] - v[0], pivot[1] - v[1], pivot[2] - v[2]]; compose(); },
    // まとめて回す（group）。pivot を中心に回してから move だけずらす
    group(M, pivot, move) {
      if (!M) { gm = null; gt = null; } else {
        const p = pivot || [0, 0, 0], m = move || [0, 0, 0], v = app(M, p);
        gm = M; gt = [p[0] - v[0] + m[0], p[1] - v[1] + m[1], p[2] - v[2] + m[2]];
      }
      compose();
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上へ伸びる角柱（xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0); pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl, c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向の厚みをもつ板（xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1); pl.push(0, 1, 0, y1, 0, -1, 0, -y0);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl, c, r, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { // x方向の厚みをもつ板（yz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 2); pl.push(1, 0, 0, x1, -1, 0, 0, -x0);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl, c, r, mat, pat });
    },
    hull(pts, mat, pat) { // 点の集まりを包む凸多面体
      const pl = [], seen = {}, n = pts.length;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
        const p = pts[i], q = pts[j], s = pts[k];
        const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = s[0] - p[0], vy = s[1] - p[1], vz = s[2] - p[2];
        let a = uy * vz - uz * vy, b = uz * vx - ux * vz, c = ux * vy - uy * vx;
        const l = Math.hypot(a, b, c);
        if (l < 1e-6) continue;
        a /= l; b /= l; c /= l;
        let d = a * p[0] + b * p[1] + c * p[2], hi = false, lo = false;
        for (let m = 0; m < n && !(hi && lo); m++) {
          const e = a * pts[m][0] + b * pts[m][1] + c * pts[m][2] - d;
          if (e > 1e-6) hi = true; else if (e < -1e-6) lo = true;
        }
        if (hi && lo) continue;
        if (hi) { a = -a; b = -b; c = -c; d = -d; }
        const key = rd(a * 500) + "," + rd(b * 500) + "," + rd(c * 500) + "," + rd(d * 20);
        if (seen[key]) continue;
        seen[key] = 1;
        pl.push(a, b, c, d);
      }
      const [c, r] = bounds(pts);
      add(0, { pl, c, r, mat, pat });
    },
    slab(pts, v, mat, pat) { // 3次元の凸多角形に厚み v をつける
      S.hull(pts.concat(pts.map(p => [p[0] + v[0], p[1] + v[1], p[2] + v[2]])), mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { // 楕円体。clip は残す側 a*x+b*y+c*z<=d の並び
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl: clip });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { // 画面上の位置と奥行き
      const p = world([x, y, z]);
      return [rd(OX + p[0] - p[1]), rd(OY + (p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    put(x, y, c) { over.push(rd(x), rd(y), 1e9, ink(c)); },           // いちばん手前に点
    bg(x, y, c) { over.push(rd(x), rd(y), -5e8, ink(c)); },           // 透明な所だけに点
    dpx(x, y, depth, c) { over.push(rd(x), rd(y), depth, ink(c)); },  // 奥行きを比べて点
    dot(x, y, z, c, dx, dy) { const p = S.proj(x, y, z); S.dpx(p[0] + (dx || 0), p[1] + (dy || 0), p[2] + 1, c); },
    line(a, b, c, bias) { // 3次元の2点を結ぶ細い線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) S.dpx(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, p[2] + (q[2] - p[2]) * i / n + (bias === undefined ? 2 : bias), c);
    },
    spark(x, y, r, c1, c2) { // 画面座標の十字きらめき
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || "#ffe9a0") : (c1 || "#ffffff");
        S.put(x + k, y, c); S.put(x, y + k, c);
      }
    },
    puff(x, y, r, c, c2) { // 湯気・煙の丸（透明な所だけ）
      for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r) S.bg(x + i, y + j, c2 && i + j > 0 ? c2 : c);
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
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const up = zb > za;
      if (!up) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = up ? 1 : -1;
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let cut = null;
      if (p.cl) {
        let lo = (-B - sq) / A;
        for (const q of p.cl) {
          const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
          if (den > 1e-9) { const v = num / den; if (v < s) { s = v; cut = q; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
        }
        if (s < lo) return false;
      }
      if (cut) {
        const l = Math.hypot(cut[0], cut[1], cut[2]) || 1;
        hnx = cut[0] / l; hny = cut[1] / l; hnz = cut[2] / l;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(f) {
    prims = []; over = []; lm = lt = gm = gt = curM = curT = null;
    build(f, f * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + EDGE) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + EDGE) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + EDGE) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + EDGE)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let d = -1e9;
        if (col[i - 1]) d = Math.max(d, dep[i - 1]);
        if (col[i + 1]) d = Math.max(d, dep[i + 1]);
        if (col[i - size]) d = Math.max(d, dep[i - size]);
        if (col[i + size]) d = Math.max(d, dep[i + size]);
        if (d > -1e9) { px[i] = OUT; dep[i] = d; }
      }
    }
    for (let k = 0; k < over.length; k += 4) {
      const x = over[k], y = over[k + 1], d = over[k + 2];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (d < -1e8 ? px[i] !== 0 : d < dep[i]) continue;
      px[i] = over[k + 3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const ground = ramp("#6a3ea8"), groundL = ramp("#9a68dc"), groundD = ramp("#4c2f80"), grass = ramp("#62ac45");
  const bark = ramp("#7a4028"), barkD = ramp("#4a2420"), v0 = ramp("#6a3ea8"), v1 = ramp("#8a58cc"), v2 = ramp("#a878e8"), v3 = ramp("#cfa6ff", 0.5);

  function blossom(n, base) {
    return (x, y, z) => {
      const h = hash(Math.floor((x + n * 7) * 0.62) + Math.floor(z * 0.62) * 31, Math.floor(y * 0.62) + n) % 11;
      return h < 2 ? v3 : h < 4 ? v2 : h < 6 ? v0 : base;
    };
  }

  function build(f, t) {
    // 花びらで紫に染まる地面
    S.cyl(0, 0, 0, 2.4, 21, 21, ground, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return Math.abs(Math.atan2(y, x) * 12 % 3) < 1 ? groundD : ground;
      const h = hash(Math.floor(x * 0.7), Math.floor(y * 0.7)) % 9;
      const r = Math.hypot(x, y);
      return h < 2 ? groundL : h === 2 ? v3 : h === 3 ? groundD : (r > 17 && h < 6 ? grass : ground);
    });
    S.chain([[0, 0, 2], [1, -1, 13], [-1, 1, 20], [0, 0, 27]], 4.2, 2.6, bark);
    S.chain([[0, 0, 4], [6, 2, 2]], 2, 1, barkD);
    S.chain([[0, 0, 4], [-3, 6, 2]], 2, 1, barkD);
    S.chain([[0, 0, 16], [-8, 7, 25], [-13, 11, 33]], 2.2, 1.2, bark);
    S.chain([[0, 0, 18], [9, -6, 27], [13, -11, 35]], 2.2, 1.2, bark);
    S.chain([[0, 0, 22], [7, 7, 30], [10, 9, 36]], 1.8, 1, bark);
    S.chain([[0, 0, 24], [-7, -7, 33], [-9, -10, 39]], 1.8, 1, bark);
    // 横に広がる花房
    const blobs = [
      [0, 0, 45, 11], [-12, 10, 35, 9], [13, -11, 36, 9], [-12, -9, 40, 9], [10, 9, 37, 9],
      [-2, 13, 39, 8], [13, 0, 40, 8], [-15, 1, 39, 7], [2, -14, 40, 8], [6, 16, 32, 6], [-17, 14, 29, 5.5], [18, -13, 30, 5.5]
    ];
    blobs.forEach(([bx, by, bz, br], n) => {
      const x = bx * 0.8, y = by * 0.8, z = bz * 0.94, r = br * 0.87;
      const d = sin(t * 2 + n * 1.3) * 0.7;
      const base = n % 3 === 0 ? v2 : n % 3 === 1 ? v1 : v0;
      S.ell(x + d, y - d, z, r, r, r * 0.66, base, blossom(n, base));
      for (let a = 0; a < 7; a++) {
        const an = a * TAU / 7 + n;
        S.ell(x + d + cos(an) * (r - 0.6), y - d + sin(an) * (r - 0.6), z - 1.5 + (a % 3), 2.3, 2.3, 2, a % 2 ? base : v2);
      }
      if (n > 8 || n % 4 === 1) S.chain([[x + 2, y + r - 2, z - 3], [x + 2 + sin(t + n), y + r - 1, z - 9]], 1.5, 0.7, v1);
    });
    // はらはら舞い落ちる花びら
    for (let i = 0; i < 14; i++) {
      const s = ((f / 64) + (hash(i, 9) % 100) / 100) % 1;
      const a = i * 2.4, r = 9 + (i * 5) % 15;
      const x = cos(a) * r + 2.5 * sin(s * 9 + i), y = sin(a) * r, z = 36 - s * 33;
      const flip = Math.floor(s * 14) % 2;
      const p = S.proj(x, y, z);
      S.dpx(p[0], p[1], p[2] + 14, "#cfa6ff");
      S.dpx(p[0] + 1, p[1] + (flip ? 0 : 1), p[2] + 14, "#9a68dc");
      S.dpx(p[0] + (flip ? 0 : 1), p[1] + (flip ? 1 : 0), p[2] + 14, "#6a3ea8");
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return jacaranda_tree_iso;
},
function(){
const slime_mold_iso = (() => {
  // ひろがる変形菌　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 54, EDGE = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const PI = Math.PI, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rd = Math.round;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const cache = {};
  function ink(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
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
  function app(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  const I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function hash(a, b) {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], lm = null, lt = null, gm = null, gt = null, curM = null, curT = null;
  function compose() {
    if (!gm) { curM = lm; curT = lt; return; }
    if (!lm) { curM = gm; curT = gt; return; }
    curM = mul(gm, lm);
    const v = app(gm, lt);
    curT = [v[0] + gt[0], v[1] + gt[1], v[2] + gt[2]];
  }
  function world(p) {
    if (!curM) return p;
    const v = app(curM, p);
    return [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]];
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の辺から側面を作る。ax: 0=xy 1=xz 2=yz
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? a : ax === 1 ? a : 0, ax === 0 ? b : ax === 1 ? 0 : a, ax === 0 ? 0 : b, d);
    }
    return out;
  }
  const S = {
    // local → world = M * local + pos。pos はその部品の原点を置く場所
    at(M, pos) { if (!M) { lm = null; lt = null; } else { lm = M; lt = pos || [0, 0, 0]; } compose(); },
    // pivot を中心に回す（部品はそのまま world 座標で書ける）
    rot(M, pivot) { const v = app(M, pivot); lm = M; lt = [pivot[0] - v[0], pivot[1] - v[1], pivot[2] - v[2]]; compose(); },
    // まとめて回す（group）。pivot を中心に回してから move だけずらす
    group(M, pivot, move) {
      if (!M) { gm = null; gt = null; } else {
        const p = pivot || [0, 0, 0], m = move || [0, 0, 0], v = app(M, p);
        gm = M; gt = [p[0] - v[0] + m[0], p[1] - v[1] + m[1], p[2] - v[2] + m[2]];
      }
      compose();
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上へ伸びる角柱（xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0); pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl, c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向の厚みをもつ板（xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1); pl.push(0, 1, 0, y1, 0, -1, 0, -y0);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl, c, r, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { // x方向の厚みをもつ板（yz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 2); pl.push(1, 0, 0, x1, -1, 0, 0, -x0);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl, c, r, mat, pat });
    },
    hull(pts, mat, pat) { // 点の集まりを包む凸多面体
      const pl = [], seen = {}, n = pts.length;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
        const p = pts[i], q = pts[j], s = pts[k];
        const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = s[0] - p[0], vy = s[1] - p[1], vz = s[2] - p[2];
        let a = uy * vz - uz * vy, b = uz * vx - ux * vz, c = ux * vy - uy * vx;
        const l = Math.hypot(a, b, c);
        if (l < 1e-6) continue;
        a /= l; b /= l; c /= l;
        let d = a * p[0] + b * p[1] + c * p[2], hi = false, lo = false;
        for (let m = 0; m < n && !(hi && lo); m++) {
          const e = a * pts[m][0] + b * pts[m][1] + c * pts[m][2] - d;
          if (e > 1e-6) hi = true; else if (e < -1e-6) lo = true;
        }
        if (hi && lo) continue;
        if (hi) { a = -a; b = -b; c = -c; d = -d; }
        const key = rd(a * 500) + "," + rd(b * 500) + "," + rd(c * 500) + "," + rd(d * 20);
        if (seen[key]) continue;
        seen[key] = 1;
        pl.push(a, b, c, d);
      }
      const [c, r] = bounds(pts);
      add(0, { pl, c, r, mat, pat });
    },
    slab(pts, v, mat, pat) { // 3次元の凸多角形に厚み v をつける
      S.hull(pts.concat(pts.map(p => [p[0] + v[0], p[1] + v[1], p[2] + v[2]])), mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { // 楕円体。clip は残す側 a*x+b*y+c*z<=d の並び
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl: clip });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { // 画面上の位置と奥行き
      const p = world([x, y, z]);
      return [rd(OX + p[0] - p[1]), rd(OY + (p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    put(x, y, c) { over.push(rd(x), rd(y), 1e9, ink(c)); },           // いちばん手前に点
    bg(x, y, c) { over.push(rd(x), rd(y), -5e8, ink(c)); },           // 透明な所だけに点
    dpx(x, y, depth, c) { over.push(rd(x), rd(y), depth, ink(c)); },  // 奥行きを比べて点
    dot(x, y, z, c, dx, dy) { const p = S.proj(x, y, z); S.dpx(p[0] + (dx || 0), p[1] + (dy || 0), p[2] + 1, c); },
    line(a, b, c, bias) { // 3次元の2点を結ぶ細い線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) S.dpx(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, p[2] + (q[2] - p[2]) * i / n + (bias === undefined ? 2 : bias), c);
    },
    spark(x, y, r, c1, c2) { // 画面座標の十字きらめき
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || "#ffe9a0") : (c1 || "#ffffff");
        S.put(x + k, y, c); S.put(x, y + k, c);
      }
    },
    puff(x, y, r, c, c2) { // 湯気・煙の丸（透明な所だけ）
      for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r) S.bg(x + i, y + j, c2 && i + j > 0 ? c2 : c);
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
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const up = zb > za;
      if (!up) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = up ? 1 : -1;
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let cut = null;
      if (p.cl) {
        let lo = (-B - sq) / A;
        for (const q of p.cl) {
          const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
          if (den > 1e-9) { const v = num / den; if (v < s) { s = v; cut = q; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
        }
        if (s < lo) return false;
      }
      if (cut) {
        const l = Math.hypot(cut[0], cut[1], cut[2]) || 1;
        hnx = cut[0] / l; hny = cut[1] / l; hnz = cut[2] / l;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(f) {
    prims = []; over = []; lm = lt = gm = gt = curM = curT = null;
    build(f, f * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + EDGE) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + EDGE) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + EDGE) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + EDGE)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let d = -1e9;
        if (col[i - 1]) d = Math.max(d, dep[i - 1]);
        if (col[i + 1]) d = Math.max(d, dep[i + 1]);
        if (col[i - size]) d = Math.max(d, dep[i - size]);
        if (col[i + size]) d = Math.max(d, dep[i + size]);
        if (d > -1e9) { px[i] = OUT; dep[i] = d; }
      }
    }
    for (let k = 0; k < over.length; k += 4) {
      const x = over[k], y = over[k + 1], d = over[k + 2];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (d < -1e8 ? px[i] !== 0 : d < dep[i]) continue;
      px[i] = over[k + 3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const bark = ramp("#7a4028"), barkD = ramp("#4a2a22"), barkL = ramp("#9a5a34"), wood = ramp("#d89452"), woodL = ramp("#ecd09a", 0.45), woodD = ramp("#a4683c");
  const moss = ramp("#62ac45"), mossD = ramp("#34793f"), grassy = ramp("#8cc84c"), slime = ramp("#ffd21f", 0.4), slimeD = ramp("#e89a14", 0.4), slimeL = ramp("#ffe94a", 0.3);
  const glow = flat("#fff6b0"), capC = ramp("#ffb81f", 0.45);
  const R = 11.5, CZ = 12;

  // 丸太の表面の位置（x は長さ方向、a は真上からの角度）
  function on(x, a, lift) { const r = R + (lift || 0); return [x, sin(a) * r, CZ + cos(a) * r]; }

  function build(f, t) {
    // 朽木
    S.at(Ry(PI / 2), [-23, 0, CZ]);
    S.cyl(0, 0, 0, 46, R, R, bark, (x, y, z, nx, ny, nz) => {
      if (nz > 0.7) {
        const r = Math.hypot(x, y);
        return r > R - 2 ? barkD : r < 1.8 ? woodD : ((Math.floor(r / 1.9)) % 2 ? wood : woodL);
      }
      const a = Math.atan2(y, x);
      const stripe = Math.floor((a + PI) * 5 + sin(z * 0.3) * 0.8);
      return stripe % 3 === 0 ? barkD : hash(stripe, Math.floor(z / 5)) % 4 === 0 ? barkL : bark;
    });
    S.at(null);
    S.chain([on(-13, 0.9), on(-16, 1.2, 6)], 3, 2.2, bark);
    S.ell(on(-16, 1.2, 6.5)[0], on(-16, 1.2, 6.5)[1], on(-16, 1.2, 6.5)[2], 2.4, 2.4, 2, wood);
    // 苔と落ち葉の地面
    for (const [cx, cy, m] of [[8, 12, moss], [-12, 11, mossD], [16, -8, mossD]]) {
      for (let i = 0; i < 9; i++) S.ell(cx + (hash(i, cx) % 13) - 6, cy + (hash(cx, i) % 7) - 3, 1 + i % 2, 2.6, 2.6, 2.2, i % 3 ? m : grassy);
    }
    // 網目状の体
    const grow = 0.75 + 0.25 * sin(t);
    const veins = [
      [[-20, 0.1], [-14, -0.1], [-8, 0.5], [-2, 0], [6, 0.4], [13, -0.1], [21, 0.2]],
      [[-14, -0.1], [-9, -0.7], [0, -0.8], [6, 0.4]],
      [[-8, 0.5], [-10, 1.15], [-4, 1.4], [2, 1.05], [-2, 0]],
      [[2, 1.05], [9, 1.35], [15, 0.95], [6, 0.4]],
      [[15, 0.95], [19, 1.45], [21, 0.9]],
      [[-10, 1.15], [-17, 1.35], [-19, 0.8], [-14, -0.1]],
      [[0, -0.8], [3, -1.15], [11, -0.85]],
      [[13, -0.1], [14, -0.75], [21, -0.4]]
    ];
    veins.forEach((v, n) => {
      for (let i = 0; i < v.length - 1; i++) {
        const pts = [];
        for (let k = 0; k <= 3; k++) pts.push(on(v[i][0] + (v[i + 1][0] - v[i][0]) * k / 3, v[i][1] + (v[i + 1][1] - v[i][1]) * k / 3, 0.3));
        const r = n < 1 ? 1.5 : 1.05;
        S.chain(pts, r, r, n % 2 ? slimeD : slime);
        const s = ((f / 12 - i - n * 0.5) % 4 + 4) % 4;
        if (s < 1) {
          const p = on(v[i][0] + (v[i + 1][0] - v[i][0]) * s, v[i][1] + (v[i + 1][1] - v[i][1]) * s, 1.1);
          S.ell(p[0], p[1], p[2], 1.7, 1.7, 1.7, glow);
        }
      }
    });
    for (const [x, a] of [[-14, -0.1], [6, 0.4], [-4, 1.4], [15, 0.95]]) {
      const p = on(x, a, 0.2);
      S.ell(p[0], p[1], p[2], 3, 2.8, 1.8, slime);
    }
    // 端面へ這い広がる脈
    for (let i = 0; i < 5; i++) {
      const a = -0.9 + i * 0.55;
      const len = (6 + (i % 3) * 2.4) * grow;
      const y = sin(a) * len, z = CZ + 6 - cos(a) * len * 0.8;
      S.chain([[23.3, sin(a) * 4, CZ + 9], [23.5, y, z]], 1.5, 0.9, slime);
      S.ell(23.8, y, z, 1.7, 1.7, 1.7, slimeL);
    }
    // 木肌を伝って下へ広がる脈（先は枝分かれして薄くなる）
    for (let i = 0; i < 4; i++) {
      const x = -15 + i * 9, low = 1.55 + 0.3 * grow + (i % 2) * 0.15;
      S.chain([on(x, 1.2, 0), on(x + 2, 1.5, 0), on(x + 1, low, 0)], 1.2, 0.8, slimeD);
      S.chain([on(x + 2, 1.5, 0), on(x + 5, low - 0.1, 0)], 0.9, 0.7, slimeD);
    }
    // 小さな丸い胞子嚢
    const spor = [[-16, -0.3, 13, 0], [-5, 0.3, 17, 1.7], [8, -0.4, 14, 3.4], [17, 0.3, 10, 5]];
    for (const [x, a, h, off] of spor) {
      const k = 0.72 + 0.28 * sin(t + off);
      const base = on(x, a, 0);
      const tip = [base[0] + sin(t * 2 + off), base[1], base[2] + h * k];
      S.chain([base, [base[0] + 1, base[1], base[2] + h * k * 0.55], tip], 1.1, 0.9, slimeD);
      S.ell(tip[0], tip[1], tip[2], 1.8 + 1.5 * k, 1.8 + 1.5 * k, 1.8 + 1.5 * k, capC, (px0, py0, pz0) => (hash(Math.floor(px0 * 0.8), Math.floor(pz0 * 0.8)) % 6 === 0 ? slimeL : capC));
      S.dot(tip[0], tip[1], tip[2] + 1.8 + 1.5 * k, "#ffffff", -1, 1);
    }
    for (let i = 0; i < 6; i++) {
      const s = (f / 48 + i / 6) % 1;
      S.put(14 + i * 9 + rd(2 * sin(s * 7 + i)), 24 - s * 14 + (i % 2) * 5, s < 0.5 ? "#ffcb3d" : "#e89a14");
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return slime_mold_iso;
},
function(){
const kukri_knife_iso = (() => {
  // 湾曲刀ククリ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 41, OY = 53, EDGE = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const PI = Math.PI, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rd = Math.round;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const cache = {};
  function ink(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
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
  function app(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  const I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function hash(a, b) {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], lm = null, lt = null, gm = null, gt = null, curM = null, curT = null;
  function compose() {
    if (!gm) { curM = lm; curT = lt; return; }
    if (!lm) { curM = gm; curT = gt; return; }
    curM = mul(gm, lm);
    const v = app(gm, lt);
    curT = [v[0] + gt[0], v[1] + gt[1], v[2] + gt[2]];
  }
  function world(p) {
    if (!curM) return p;
    const v = app(curM, p);
    return [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]];
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の辺から側面を作る。ax: 0=xy 1=xz 2=yz
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? a : ax === 1 ? a : 0, ax === 0 ? b : ax === 1 ? 0 : a, ax === 0 ? 0 : b, d);
    }
    return out;
  }
  const S = {
    // local → world = M * local + pos。pos はその部品の原点を置く場所
    at(M, pos) { if (!M) { lm = null; lt = null; } else { lm = M; lt = pos || [0, 0, 0]; } compose(); },
    // pivot を中心に回す（部品はそのまま world 座標で書ける）
    rot(M, pivot) { const v = app(M, pivot); lm = M; lt = [pivot[0] - v[0], pivot[1] - v[1], pivot[2] - v[2]]; compose(); },
    // まとめて回す（group）。pivot を中心に回してから move だけずらす
    group(M, pivot, move) {
      if (!M) { gm = null; gt = null; } else {
        const p = pivot || [0, 0, 0], m = move || [0, 0, 0], v = app(M, p);
        gm = M; gt = [p[0] - v[0] + m[0], p[1] - v[1] + m[1], p[2] - v[2] + m[2]];
      }
      compose();
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上へ伸びる角柱（xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0); pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl, c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向の厚みをもつ板（xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1); pl.push(0, 1, 0, y1, 0, -1, 0, -y0);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl, c, r, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { // x方向の厚みをもつ板（yz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 2); pl.push(1, 0, 0, x1, -1, 0, 0, -x0);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl, c, r, mat, pat });
    },
    hull(pts, mat, pat) { // 点の集まりを包む凸多面体
      const pl = [], seen = {}, n = pts.length;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
        const p = pts[i], q = pts[j], s = pts[k];
        const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = s[0] - p[0], vy = s[1] - p[1], vz = s[2] - p[2];
        let a = uy * vz - uz * vy, b = uz * vx - ux * vz, c = ux * vy - uy * vx;
        const l = Math.hypot(a, b, c);
        if (l < 1e-6) continue;
        a /= l; b /= l; c /= l;
        let d = a * p[0] + b * p[1] + c * p[2], hi = false, lo = false;
        for (let m = 0; m < n && !(hi && lo); m++) {
          const e = a * pts[m][0] + b * pts[m][1] + c * pts[m][2] - d;
          if (e > 1e-6) hi = true; else if (e < -1e-6) lo = true;
        }
        if (hi && lo) continue;
        if (hi) { a = -a; b = -b; c = -c; d = -d; }
        const key = rd(a * 500) + "," + rd(b * 500) + "," + rd(c * 500) + "," + rd(d * 20);
        if (seen[key]) continue;
        seen[key] = 1;
        pl.push(a, b, c, d);
      }
      const [c, r] = bounds(pts);
      add(0, { pl, c, r, mat, pat });
    },
    slab(pts, v, mat, pat) { // 3次元の凸多角形に厚み v をつける
      S.hull(pts.concat(pts.map(p => [p[0] + v[0], p[1] + v[1], p[2] + v[2]])), mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { // 楕円体。clip は残す側 a*x+b*y+c*z<=d の並び
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl: clip });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { // 画面上の位置と奥行き
      const p = world([x, y, z]);
      return [rd(OX + p[0] - p[1]), rd(OY + (p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    put(x, y, c) { over.push(rd(x), rd(y), 1e9, ink(c)); },           // いちばん手前に点
    bg(x, y, c) { over.push(rd(x), rd(y), -5e8, ink(c)); },           // 透明な所だけに点
    dpx(x, y, depth, c) { over.push(rd(x), rd(y), depth, ink(c)); },  // 奥行きを比べて点
    dot(x, y, z, c, dx, dy) { const p = S.proj(x, y, z); S.dpx(p[0] + (dx || 0), p[1] + (dy || 0), p[2] + 1, c); },
    line(a, b, c, bias) { // 3次元の2点を結ぶ細い線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) S.dpx(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, p[2] + (q[2] - p[2]) * i / n + (bias === undefined ? 2 : bias), c);
    },
    spark(x, y, r, c1, c2) { // 画面座標の十字きらめき
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || "#ffe9a0") : (c1 || "#ffffff");
        S.put(x + k, y, c); S.put(x, y + k, c);
      }
    },
    puff(x, y, r, c, c2) { // 湯気・煙の丸（透明な所だけ）
      for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r) S.bg(x + i, y + j, c2 && i + j > 0 ? c2 : c);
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
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const up = zb > za;
      if (!up) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = up ? 1 : -1;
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let cut = null;
      if (p.cl) {
        let lo = (-B - sq) / A;
        for (const q of p.cl) {
          const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
          if (den > 1e-9) { const v = num / den; if (v < s) { s = v; cut = q; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
        }
        if (s < lo) return false;
      }
      if (cut) {
        const l = Math.hypot(cut[0], cut[1], cut[2]) || 1;
        hnx = cut[0] / l; hny = cut[1] / l; hnz = cut[2] / l;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(f) {
    prims = []; over = []; lm = lt = gm = gt = curM = curT = null;
    build(f, f * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + EDGE) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + EDGE) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + EDGE) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + EDGE)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let d = -1e9;
        if (col[i - 1]) d = Math.max(d, dep[i - 1]);
        if (col[i + 1]) d = Math.max(d, dep[i + 1]);
        if (col[i - size]) d = Math.max(d, dep[i - size]);
        if (col[i + size]) d = Math.max(d, dep[i + size]);
        if (d > -1e9) { px[i] = OUT; dep[i] = d; }
      }
    }
    for (let k = 0; k < over.length; k += 4) {
      const x = over[k], y = over[k + 1], d = over[k + 2];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (d < -1e8 ? px[i] !== 0 : d < dep[i]) continue;
      px[i] = over[k + 3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const steel = ramp("#a7a8c0", 0.5), steelL = ramp("#e8ecf8", 0.35), spineC = ramp("#6c6a86"), shine = flat("#ffffff"), shineB = flat("#a6dcff");
  const horn = ramp("#3a3044", 0.5), hornL = ramp("#5a4c66"), brass = ramp("#ffcb3d", 0.45);
  const wood = ramp("#ab6434"), woodD = ramp("#7a4028"), sheath = ramp("#4a3448"), red = ramp("#dc3a36"), redD = ramp("#a8202c");

  function build(f, t) {
    // 飾り台
    S.box(0, 3, 2, 23, 11, 2, woodD, (x, y, z, nx, ny, nz) => (nz > 0.5 && ((Math.floor(y * 0.5 + sin(x * 0.2)) % 3) === 0) ? woodD : wood));
    for (const x of [-7, 13]) {
      const h = x < 0 ? 17 : 23;
      S.box(x, -5, h / 2 + 3, 2.4, 2.8, h / 2 - 1, wood);
      S.box(x, -8, h + 3.5, 2.4, 1, 2.5, wood);
      S.box(x, -1.6, h + 3.5, 2.4, 0.8, 2.5, wood);
    }
    // くの字の刃（厚みのある板を背と刃先の点から組む）
    const spine = [[-12, 26], [-6, 34], [0, 40], [6, 41.5], [13, 39], [20, 35], [27, 29]];
    const edge = [[-8, 19], [-3, 24], [1, 30], [6, 31], [12, 27], [19, 24], [27, 28.6]];
    const s = -26 + (f % 48) * 1.7;
    const glint = base => (x, y, z, nx, ny, nz) => {
      const v = x * 0.85 + (z - 30) * 0.45 - s;
      if (v >= 0 && v < 2.6) return shine;
      if ((v >= -2 && v < 0) || (v >= 4 && v < 5.2)) return shineB;
      return base;
    };
    for (let i = 0; i < spine.length - 1; i++) {
      const a = spine[i], b = spine[i + 1], c = edge[i + 1], d = edge[i];
      const ma = [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2], mb = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2];
      S.hull([[a[0], -6.5, a[1]], [b[0], -6.5, b[1]], [ma[0], -6.5, ma[1]], [mb[0], -6.5, mb[1]], [a[0], -3, a[1]], [b[0], -3, b[1]], [ma[0], -3, ma[1]], [mb[0], -3, mb[1]]], steel, glint(steel));
      S.hull([[ma[0], -6, ma[1]], [mb[0], -6, mb[1]], [d[0], -5, d[1]], [c[0], -5, c[1]], [ma[0], -3, ma[1]], [mb[0], -3, mb[1]], [d[0], -4, d[1]], [c[0], -4, c[1]]], steelL, glint(steelL));
    }
    // 背の溝
    S.line([-4, -2.6, 32], [2, -2.6, 37], "#6c6a86", 3);
    S.line([2, -2.6, 37], [9, -2.6, 37], "#6c6a86", 3);
    S.line([9, -2.6, 37], [18, -2.6, 32], "#6c6a86", 3);
    // つばと黒い角の柄
    S.hull([[-13.5, -8, 27], [-8, -8, 19.5], [-10, -8, 18], [-15.5, -8, 25.5], [-13.5, -2, 27], [-8, -2, 19.5], [-10, -2, 18], [-15.5, -2, 25.5]], brass);
    S.chain([[-13, -5, 21.5], [-19, -5, 16], [-23, -5, 10.5]], 3.2, 3, horn, (x, y, z) => (((Math.floor((x - z) * 0.5) % 4) + 4) % 4 === 0 ? hornL : horn));
    S.ell(-24, -5, 9, 3.8, 3.6, 3.8, brass);
    S.ell(-16, -2.4, 18.8, 1, 1, 1, brass);
    // 鞘と房
    const sh = [[-18, 9, 6.6], [-6, 9, 6.6], [3, 10, 6.6], [12, 9, 6.6], [19, 6, 6.6]];
    S.chain(sh, 3.4, 2.2, sheath);
    S.chain([[-18, 9, 6.6], [-16.6, 9, 6.6]], 3.9, 3.9, brass);
    S.chain([[17, 6.8, 6.6], [21, 5, 6.6]], 2.8, 1.6, brass);
    S.chain([[-10, 9, 6.8], [-9, 9, 6.8]], 3.7, 3.7, brass);
    S.chain([[6, 9.8, 6.8], [7, 9.6, 6.8]], 3.4, 3.4, brass);
    const sw = 3.5 * sin(t * 2);
    S.chain([[-6, 12, 8], [-5 + sw * 0.4, 16, 8], [-8 + sw * 0.8, 17, 6]], 0.9, 0.9, redD);
    S.ell(-8 + sw * 0.8, 17, 5.4, 2.3, 2.3, 2.2, brass);
    for (let k = -2; k <= 2; k++) S.chain([[-8 + sw * 0.8, 17, 4.6], [-8 + sw * 1.2 + k * 1.5, 19.5 + Math.abs(k) * -0.4, 1.5]], 1, 0.9, k % 2 ? redD : red);
    if (s > 16 && s < 40) { const p = S.proj(27, -3, 29); S.spark(p[0], p[1], s < 22 || s > 34 ? 2 : 3, "#ffffff", "#a6dcff"); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return kukri_knife_iso;
},
function(){
const horo_cape_iso = (() => {
  // 武者の母衣　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 60, EDGE = 5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const PI = Math.PI, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rd = Math.round;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const cache = {};
  function ink(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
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
  function app(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  const I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function hash(a, b) {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], lm = null, lt = null, gm = null, gt = null, curM = null, curT = null;
  function compose() {
    if (!gm) { curM = lm; curT = lt; return; }
    if (!lm) { curM = gm; curT = gt; return; }
    curM = mul(gm, lm);
    const v = app(gm, lt);
    curT = [v[0] + gt[0], v[1] + gt[1], v[2] + gt[2]];
  }
  function world(p) {
    if (!curM) return p;
    const v = app(curM, p);
    return [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]];
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の辺から側面を作る。ax: 0=xy 1=xz 2=yz
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? a : ax === 1 ? a : 0, ax === 0 ? b : ax === 1 ? 0 : a, ax === 0 ? 0 : b, d);
    }
    return out;
  }
  const S = {
    // local → world = M * local + pos。pos はその部品の原点を置く場所
    at(M, pos) { if (!M) { lm = null; lt = null; } else { lm = M; lt = pos || [0, 0, 0]; } compose(); },
    // pivot を中心に回す（部品はそのまま world 座標で書ける）
    rot(M, pivot) { const v = app(M, pivot); lm = M; lt = [pivot[0] - v[0], pivot[1] - v[1], pivot[2] - v[2]]; compose(); },
    // まとめて回す（group）。pivot を中心に回してから move だけずらす
    group(M, pivot, move) {
      if (!M) { gm = null; gt = null; } else {
        const p = pivot || [0, 0, 0], m = move || [0, 0, 0], v = app(M, p);
        gm = M; gt = [p[0] - v[0] + m[0], p[1] - v[1] + m[1], p[2] - v[2] + m[2]];
      }
      compose();
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上へ伸びる角柱（xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0); pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl, c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向の厚みをもつ板（xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1); pl.push(0, 1, 0, y1, 0, -1, 0, -y0);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl, c, r, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { // x方向の厚みをもつ板（yz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 2); pl.push(1, 0, 0, x1, -1, 0, 0, -x0);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl, c, r, mat, pat });
    },
    hull(pts, mat, pat) { // 点の集まりを包む凸多面体
      const pl = [], seen = {}, n = pts.length;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
        const p = pts[i], q = pts[j], s = pts[k];
        const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = s[0] - p[0], vy = s[1] - p[1], vz = s[2] - p[2];
        let a = uy * vz - uz * vy, b = uz * vx - ux * vz, c = ux * vy - uy * vx;
        const l = Math.hypot(a, b, c);
        if (l < 1e-6) continue;
        a /= l; b /= l; c /= l;
        let d = a * p[0] + b * p[1] + c * p[2], hi = false, lo = false;
        for (let m = 0; m < n && !(hi && lo); m++) {
          const e = a * pts[m][0] + b * pts[m][1] + c * pts[m][2] - d;
          if (e > 1e-6) hi = true; else if (e < -1e-6) lo = true;
        }
        if (hi && lo) continue;
        if (hi) { a = -a; b = -b; c = -c; d = -d; }
        const key = rd(a * 500) + "," + rd(b * 500) + "," + rd(c * 500) + "," + rd(d * 20);
        if (seen[key]) continue;
        seen[key] = 1;
        pl.push(a, b, c, d);
      }
      const [c, r] = bounds(pts);
      add(0, { pl, c, r, mat, pat });
    },
    slab(pts, v, mat, pat) { // 3次元の凸多角形に厚み v をつける
      S.hull(pts.concat(pts.map(p => [p[0] + v[0], p[1] + v[1], p[2] + v[2]])), mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { // 楕円体。clip は残す側 a*x+b*y+c*z<=d の並び
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl: clip });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { // 画面上の位置と奥行き
      const p = world([x, y, z]);
      return [rd(OX + p[0] - p[1]), rd(OY + (p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    put(x, y, c) { over.push(rd(x), rd(y), 1e9, ink(c)); },           // いちばん手前に点
    bg(x, y, c) { over.push(rd(x), rd(y), -5e8, ink(c)); },           // 透明な所だけに点
    dpx(x, y, depth, c) { over.push(rd(x), rd(y), depth, ink(c)); },  // 奥行きを比べて点
    dot(x, y, z, c, dx, dy) { const p = S.proj(x, y, z); S.dpx(p[0] + (dx || 0), p[1] + (dy || 0), p[2] + 1, c); },
    line(a, b, c, bias) { // 3次元の2点を結ぶ細い線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) S.dpx(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, p[2] + (q[2] - p[2]) * i / n + (bias === undefined ? 2 : bias), c);
    },
    spark(x, y, r, c1, c2) { // 画面座標の十字きらめき
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || "#ffe9a0") : (c1 || "#ffffff");
        S.put(x + k, y, c); S.put(x, y + k, c);
      }
    },
    puff(x, y, r, c, c2) { // 湯気・煙の丸（透明な所だけ）
      for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r) S.bg(x + i, y + j, c2 && i + j > 0 ? c2 : c);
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
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const up = zb > za;
      if (!up) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = up ? 1 : -1;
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let cut = null;
      if (p.cl) {
        let lo = (-B - sq) / A;
        for (const q of p.cl) {
          const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
          if (den > 1e-9) { const v = num / den; if (v < s) { s = v; cut = q; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
        }
        if (s < lo) return false;
      }
      if (cut) {
        const l = Math.hypot(cut[0], cut[1], cut[2]) || 1;
        hnx = cut[0] / l; hny = cut[1] / l; hnz = cut[2] / l;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(f) {
    prims = []; over = []; lm = lt = gm = gt = curM = curT = null;
    build(f, f * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + EDGE) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + EDGE) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + EDGE) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + EDGE)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let d = -1e9;
        if (col[i - 1]) d = Math.max(d, dep[i - 1]);
        if (col[i + 1]) d = Math.max(d, dep[i + 1]);
        if (col[i - size]) d = Math.max(d, dep[i - size]);
        if (col[i + size]) d = Math.max(d, dep[i + size]);
        if (d > -1e9) { px[i] = OUT; dep[i] = d; }
      }
    }
    for (let k = 0; k < over.length; k += 4) {
      const x = over[k], y = over[k + 1], d = over[k + 2];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (d < -1e8 ? px[i] !== 0 : d < dep[i]) continue;
      px[i] = over[k + 3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const red = ramp("#c92c30"), redD = ramp("#8a1828"), redL = ramp("#dc4a3c"), gold = ramp("#ffcb3d", 0.45), cord = ramp("#ecd09a", 0.4);
  const bamboo = ramp("#c9a46e"), wood = ramp("#7a4028"), lacq = ramp("#3a3044"), white = ramp("#fff2cc", 0.35), black = flat("#2c2234");

  function build(f, t) {
    const s = f / 48;
    const puff = s < 0.12 ? s / 0.12 : s < 0.2 ? 1 + 0.18 * sin((s - 0.12) / 0.08 * PI) : Math.max(0, 1 - (s - 0.2) / 0.8);
    const r = 17 + puff * 3.6, rz = 16 + puff * 2.4, cz = 33;
    // 台と支柱
    S.box(0, 0, 2, 11, 11, 2, lacq);
    S.box(0, 0, 4.6, 8, 8, 0.8, wood);
    S.cyl(0, 0, 5, cz - 8, 2.4, 2.4, bamboo, (x, y, z) => (((z | 0) % 6) === 0 ? wood : bamboo));
    // 骨に張った赤い布
    S.ell(0, 0, cz, r, r, rz, red, (x, y, z) => {
      const a = (Math.atan2(y, x) + TAU) % (TAU / 10);
      const h = (z - cz) / rz;
      if (h < -0.93) return lacq;
      if (Math.abs(h - 0.52) < 0.05 || Math.abs(h + 0.55) < 0.05) return redD;
      if (a < 0.075) return redD;
      return a < 0.2 ? redL : red;
    });
    // 左面の紋
    const d = r * 0.707;
    S.at(Rz(PI - 0.35), [0, 0, cz]);
    S.ell(0, -r + 0.6, 0, 8.6, 1.6, 8.6 * rz / r, white);
    S.box(0, -r - 1.1, 3, 5.6, 0.6, 1.4, black);
    S.box(0, -r - 1.1, -2.6, 5.6, 0.6, 1.4, black);
    S.at(null);
    S.cyl(0, 0, cz + rz - 1, cz + rz + 2, 5, 3, gold);
    S.ell(0, 0, cz + rz + 4.6, 2.4, 2.4, 3, gold);
    // なびく紐
    for (const k of [-1, 1]) {
      const pts = [];
      for (let i = 0; i <= 8; i++) {
        const u = 4 + i * 2.1;
        pts.push([k * u * 0.68 + 3, -k * u * 0.45 + 4, cz - rz - 1 - i * 1.3 + sin(i * 0.8 - t * 3 + k) * (0.4 + i * 0.3) + puff * i * 0.35]);
      }
      S.chain(pts, 1.3, 1, cord);
      const e = pts[8];
      S.ell(e[0], e[1], e[2], 2, 2, 2.2, redL);
      S.chain([e, [e[0] + k, e[1], e[2] - 4]], 1.1, 0.7, redD);
    }
    S.ell(0, 0, cz - rz - 0.6, 4.4, 4.4, 2.4, gold);
    for (const k of [-1, 1]) S.chain([[k * 2, 6, 17], [k * 4 + sin(t * 3 + k), 11, 9]], 1.3, 0.9, redL);
    // 膨らむ風の線
    if (s > 0.1 && s < 0.34) {
      const o = rd((s - 0.1) * 8);
      const w = rd(r * 1.41) + 1 + o;
      for (const k of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          S.put(40 + k * (w + i), 18 - (i >> 1), "#a7a8c0");
          S.put(40 + k * (w + i + 1), 28, "#a7a8c0");
          S.put(40 + k * (w + i), 38 + (i >> 1), "#a7a8c0");
        }
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return horo_cape_iso;
},
function(){
const plumb_bob_iso = (() => {
  // 下げ振りの重り　12fps・64コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 64, OX = 40, OY = 57, EDGE = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const PI = Math.PI, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rd = Math.round;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const cache = {};
  function ink(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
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
  function app(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  const I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function hash(a, b) {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], lm = null, lt = null, gm = null, gt = null, curM = null, curT = null;
  function compose() {
    if (!gm) { curM = lm; curT = lt; return; }
    if (!lm) { curM = gm; curT = gt; return; }
    curM = mul(gm, lm);
    const v = app(gm, lt);
    curT = [v[0] + gt[0], v[1] + gt[1], v[2] + gt[2]];
  }
  function world(p) {
    if (!curM) return p;
    const v = app(curM, p);
    return [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]];
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の辺から側面を作る。ax: 0=xy 1=xz 2=yz
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? a : ax === 1 ? a : 0, ax === 0 ? b : ax === 1 ? 0 : a, ax === 0 ? 0 : b, d);
    }
    return out;
  }
  const S = {
    // local → world = M * local + pos。pos はその部品の原点を置く場所
    at(M, pos) { if (!M) { lm = null; lt = null; } else { lm = M; lt = pos || [0, 0, 0]; } compose(); },
    // pivot を中心に回す（部品はそのまま world 座標で書ける）
    rot(M, pivot) { const v = app(M, pivot); lm = M; lt = [pivot[0] - v[0], pivot[1] - v[1], pivot[2] - v[2]]; compose(); },
    // まとめて回す（group）。pivot を中心に回してから move だけずらす
    group(M, pivot, move) {
      if (!M) { gm = null; gt = null; } else {
        const p = pivot || [0, 0, 0], m = move || [0, 0, 0], v = app(M, p);
        gm = M; gt = [p[0] - v[0] + m[0], p[1] - v[1] + m[1], p[2] - v[2] + m[2]];
      }
      compose();
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上へ伸びる角柱（xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0); pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl, c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向の厚みをもつ板（xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1); pl.push(0, 1, 0, y1, 0, -1, 0, -y0);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl, c, r, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { // x方向の厚みをもつ板（yz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 2); pl.push(1, 0, 0, x1, -1, 0, 0, -x0);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl, c, r, mat, pat });
    },
    hull(pts, mat, pat) { // 点の集まりを包む凸多面体
      const pl = [], seen = {}, n = pts.length;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
        const p = pts[i], q = pts[j], s = pts[k];
        const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = s[0] - p[0], vy = s[1] - p[1], vz = s[2] - p[2];
        let a = uy * vz - uz * vy, b = uz * vx - ux * vz, c = ux * vy - uy * vx;
        const l = Math.hypot(a, b, c);
        if (l < 1e-6) continue;
        a /= l; b /= l; c /= l;
        let d = a * p[0] + b * p[1] + c * p[2], hi = false, lo = false;
        for (let m = 0; m < n && !(hi && lo); m++) {
          const e = a * pts[m][0] + b * pts[m][1] + c * pts[m][2] - d;
          if (e > 1e-6) hi = true; else if (e < -1e-6) lo = true;
        }
        if (hi && lo) continue;
        if (hi) { a = -a; b = -b; c = -c; d = -d; }
        const key = rd(a * 500) + "," + rd(b * 500) + "," + rd(c * 500) + "," + rd(d * 20);
        if (seen[key]) continue;
        seen[key] = 1;
        pl.push(a, b, c, d);
      }
      const [c, r] = bounds(pts);
      add(0, { pl, c, r, mat, pat });
    },
    slab(pts, v, mat, pat) { // 3次元の凸多角形に厚み v をつける
      S.hull(pts.concat(pts.map(p => [p[0] + v[0], p[1] + v[1], p[2] + v[2]])), mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { // 楕円体。clip は残す側 a*x+b*y+c*z<=d の並び
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl: clip });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { // 画面上の位置と奥行き
      const p = world([x, y, z]);
      return [rd(OX + p[0] - p[1]), rd(OY + (p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    put(x, y, c) { over.push(rd(x), rd(y), 1e9, ink(c)); },           // いちばん手前に点
    bg(x, y, c) { over.push(rd(x), rd(y), -5e8, ink(c)); },           // 透明な所だけに点
    dpx(x, y, depth, c) { over.push(rd(x), rd(y), depth, ink(c)); },  // 奥行きを比べて点
    dot(x, y, z, c, dx, dy) { const p = S.proj(x, y, z); S.dpx(p[0] + (dx || 0), p[1] + (dy || 0), p[2] + 1, c); },
    line(a, b, c, bias) { // 3次元の2点を結ぶ細い線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) S.dpx(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, p[2] + (q[2] - p[2]) * i / n + (bias === undefined ? 2 : bias), c);
    },
    spark(x, y, r, c1, c2) { // 画面座標の十字きらめき
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || "#ffe9a0") : (c1 || "#ffffff");
        S.put(x + k, y, c); S.put(x, y + k, c);
      }
    },
    puff(x, y, r, c, c2) { // 湯気・煙の丸（透明な所だけ）
      for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r) S.bg(x + i, y + j, c2 && i + j > 0 ? c2 : c);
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
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const up = zb > za;
      if (!up) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = up ? 1 : -1;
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let cut = null;
      if (p.cl) {
        let lo = (-B - sq) / A;
        for (const q of p.cl) {
          const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
          if (den > 1e-9) { const v = num / den; if (v < s) { s = v; cut = q; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
        }
        if (s < lo) return false;
      }
      if (cut) {
        const l = Math.hypot(cut[0], cut[1], cut[2]) || 1;
        hnx = cut[0] / l; hny = cut[1] / l; hnz = cut[2] / l;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(f) {
    prims = []; over = []; lm = lt = gm = gt = curM = curT = null;
    build(f, f * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + EDGE) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + EDGE) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + EDGE) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + EDGE)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let d = -1e9;
        if (col[i - 1]) d = Math.max(d, dep[i - 1]);
        if (col[i + 1]) d = Math.max(d, dep[i + 1]);
        if (col[i - size]) d = Math.max(d, dep[i - size]);
        if (col[i + size]) d = Math.max(d, dep[i + size]);
        if (d > -1e9) { px[i] = OUT; dep[i] = d; }
      }
    }
    for (let k = 0; k < over.length; k += 4) {
      const x = over[k], y = over[k + 1], d = over[k + 2];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (d < -1e8 ? px[i] !== 0 : d < dep[i]) continue;
      px[i] = over[k + 3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#ab6434"), woodD = ramp("#7a4028"), woodL = ramp("#d89452"), paper = ramp("#ecd09a", 0.4), ink2 = ramp("#7a4028");
  const brass = ramp("#e0961f", 0.5), brassL = ramp("#ffcb3d", 0.45), steel = ramp("#a7a8c0", 0.5), cord = ramp("#fff2cc", 0.3);

  function build(f, t) {
    let th;
    if (f < 40) th = 0.42 * cos(f * PI / 8) * Math.pow(1 - f / 40, 1.4);
    else if (f < 48) th = 0;
    else th = 0.42 * (0.5 - 0.5 * cos((f - 48) / 16 * PI));
    // 台と的の板
    S.box(0, 0, 2, 15.5, 15.5, 2, woodD, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.floor((y + 40) / 5) % 2 ? wood : woodL) : wood));
    S.cyl(0, 0, 4, 4.8, 11, 11, paper, (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x, y);
      return (r > 9.5 || (r > 4.5 && r < 6) || r < 1.6 || (Math.abs(x) < 0.8 || Math.abs(y) < 0.8) && r > 2) && nz > 0.5 ? ink2 : paper;
    });
    // 奥の柱と腕木
    S.box(0, -13, 23, 2.8, 2.8, 19, wood, (x, y, z) => (Math.abs(x + sin(z * 0.25)) < 0.7 ? woodD : wood));
    S.box(0, -5.5, 43.5, 3.2, 10.8, 2.2, woodL);
    S.hull([[-2, -10, 29], [2, -10, 29], [-2, -10, 34], [2, -10, 34], [-2, -2, 42], [2, -2, 42], [-2, -6, 42], [2, -6, 42]], woodD);
    S.ell(0, 0, 40.8, 2.4, 2.4, 2, steel);
    // 糸と重り（画面の左右に揺れる）
    S.rot(Rax(1, 1, 0, th), [0, 0, 40]);
    S.chain([[0, 0, 40], [0, 0, 27]], 0.75, 0.75, cord);
    S.group(Rz(0), [0, 0, 0], [0, 0, -5]);
    S.cyl(0, 0, 31, 34, 3, 3, brass);
    S.cyl(0, 0, 28.5, 31, 6, 4.4, brassL);
    S.cyl(0, 0, 25, 28.5, 7, 7, brass);
    S.cyl(0, 0, 23.6, 25, 7.6, 7.6, brassL);
    S.cyl(0, 0, 9.5, 23.6, 1.2, 7, brass);
    S.cyl(0, 0, 7, 9.5, 0.6, 1.2, steel);
    const tip = S.proj(0, 0, 7);
    const hl = S.proj(-1, 5.4, 22);
    S.group(null);
    S.at(null);
    S.put(hl[0], hl[1], "#ffffff"); S.put(hl[0], hl[1] + 1, "#fff09a"); S.put(hl[0], hl[1] + 2, "#fff09a");
    if (f >= 40 && f < 48) {
      const r = [2, 4, 5, 6, 5, 4, 3, 2][f - 40];
      S.spark(hl[0] - 6, hl[1] - 2, r, "#ffffff", "#ffcb3d");
      for (const d of [-1, 1]) for (let i = 0; i < 3; i++) S.put(tip[0] + d * (4 + i * 2), tip[1] + 1, "#ffcb3d");
    }
    if (f < 24) {
      const d = sin(f * PI / 8);
      if (Math.abs(d) > 0.6) {
        const k = d > 0 ? 1 : -1;
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) S.put(40 + k * (15 + j), 34 + i * 5 - j, "#a7a8c0");
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return plumb_bob_iso;
},
function(){
const crampons_iso = (() => {
  // 氷雪用アイゼン　12fps・40コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 40, OX = 40, OY = 57, EDGE = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const PI = Math.PI, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rd = Math.round;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const cache = {};
  function ink(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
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
  function app(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  const I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function hash(a, b) {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], lm = null, lt = null, gm = null, gt = null, curM = null, curT = null;
  function compose() {
    if (!gm) { curM = lm; curT = lt; return; }
    if (!lm) { curM = gm; curT = gt; return; }
    curM = mul(gm, lm);
    const v = app(gm, lt);
    curT = [v[0] + gt[0], v[1] + gt[1], v[2] + gt[2]];
  }
  function world(p) {
    if (!curM) return p;
    const v = app(curM, p);
    return [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]];
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の辺から側面を作る。ax: 0=xy 1=xz 2=yz
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? a : ax === 1 ? a : 0, ax === 0 ? b : ax === 1 ? 0 : a, ax === 0 ? 0 : b, d);
    }
    return out;
  }
  const S = {
    // local → world = M * local + pos。pos はその部品の原点を置く場所
    at(M, pos) { if (!M) { lm = null; lt = null; } else { lm = M; lt = pos || [0, 0, 0]; } compose(); },
    // pivot を中心に回す（部品はそのまま world 座標で書ける）
    rot(M, pivot) { const v = app(M, pivot); lm = M; lt = [pivot[0] - v[0], pivot[1] - v[1], pivot[2] - v[2]]; compose(); },
    // まとめて回す（group）。pivot を中心に回してから move だけずらす
    group(M, pivot, move) {
      if (!M) { gm = null; gt = null; } else {
        const p = pivot || [0, 0, 0], m = move || [0, 0, 0], v = app(M, p);
        gm = M; gt = [p[0] - v[0] + m[0], p[1] - v[1] + m[1], p[2] - v[2] + m[2]];
      }
      compose();
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上へ伸びる角柱（xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0); pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl, c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向の厚みをもつ板（xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1); pl.push(0, 1, 0, y1, 0, -1, 0, -y0);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl, c, r, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { // x方向の厚みをもつ板（yz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 2); pl.push(1, 0, 0, x1, -1, 0, 0, -x0);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl, c, r, mat, pat });
    },
    hull(pts, mat, pat) { // 点の集まりを包む凸多面体
      const pl = [], seen = {}, n = pts.length;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
        const p = pts[i], q = pts[j], s = pts[k];
        const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = s[0] - p[0], vy = s[1] - p[1], vz = s[2] - p[2];
        let a = uy * vz - uz * vy, b = uz * vx - ux * vz, c = ux * vy - uy * vx;
        const l = Math.hypot(a, b, c);
        if (l < 1e-6) continue;
        a /= l; b /= l; c /= l;
        let d = a * p[0] + b * p[1] + c * p[2], hi = false, lo = false;
        for (let m = 0; m < n && !(hi && lo); m++) {
          const e = a * pts[m][0] + b * pts[m][1] + c * pts[m][2] - d;
          if (e > 1e-6) hi = true; else if (e < -1e-6) lo = true;
        }
        if (hi && lo) continue;
        if (hi) { a = -a; b = -b; c = -c; d = -d; }
        const key = rd(a * 500) + "," + rd(b * 500) + "," + rd(c * 500) + "," + rd(d * 20);
        if (seen[key]) continue;
        seen[key] = 1;
        pl.push(a, b, c, d);
      }
      const [c, r] = bounds(pts);
      add(0, { pl, c, r, mat, pat });
    },
    slab(pts, v, mat, pat) { // 3次元の凸多角形に厚み v をつける
      S.hull(pts.concat(pts.map(p => [p[0] + v[0], p[1] + v[1], p[2] + v[2]])), mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { // 楕円体。clip は残す側 a*x+b*y+c*z<=d の並び
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl: clip });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { // 画面上の位置と奥行き
      const p = world([x, y, z]);
      return [rd(OX + p[0] - p[1]), rd(OY + (p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    put(x, y, c) { over.push(rd(x), rd(y), 1e9, ink(c)); },           // いちばん手前に点
    bg(x, y, c) { over.push(rd(x), rd(y), -5e8, ink(c)); },           // 透明な所だけに点
    dpx(x, y, depth, c) { over.push(rd(x), rd(y), depth, ink(c)); },  // 奥行きを比べて点
    dot(x, y, z, c, dx, dy) { const p = S.proj(x, y, z); S.dpx(p[0] + (dx || 0), p[1] + (dy || 0), p[2] + 1, c); },
    line(a, b, c, bias) { // 3次元の2点を結ぶ細い線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) S.dpx(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, p[2] + (q[2] - p[2]) * i / n + (bias === undefined ? 2 : bias), c);
    },
    spark(x, y, r, c1, c2) { // 画面座標の十字きらめき
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || "#ffe9a0") : (c1 || "#ffffff");
        S.put(x + k, y, c); S.put(x, y + k, c);
      }
    },
    puff(x, y, r, c, c2) { // 湯気・煙の丸（透明な所だけ）
      for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r) S.bg(x + i, y + j, c2 && i + j > 0 ? c2 : c);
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
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const up = zb > za;
      if (!up) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = up ? 1 : -1;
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let cut = null;
      if (p.cl) {
        let lo = (-B - sq) / A;
        for (const q of p.cl) {
          const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
          if (den > 1e-9) { const v = num / den; if (v < s) { s = v; cut = q; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
        }
        if (s < lo) return false;
      }
      if (cut) {
        const l = Math.hypot(cut[0], cut[1], cut[2]) || 1;
        hnx = cut[0] / l; hny = cut[1] / l; hnz = cut[2] / l;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(f) {
    prims = []; over = []; lm = lt = gm = gt = curM = curT = null;
    build(f, f * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + EDGE) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + EDGE) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + EDGE) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + EDGE)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let d = -1e9;
        if (col[i - 1]) d = Math.max(d, dep[i - 1]);
        if (col[i + 1]) d = Math.max(d, dep[i + 1]);
        if (col[i - size]) d = Math.max(d, dep[i - size]);
        if (col[i + size]) d = Math.max(d, dep[i + size]);
        if (d > -1e9) { px[i] = OUT; dep[i] = d; }
      }
    }
    for (let k = 0; k < over.length; k += 4) {
      const x = over[k], y = over[k + 1], d = over[k + 2];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (d < -1e8 ? px[i] !== 0 : d < dep[i]) continue;
      px[i] = over[k + 3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const leather = ramp("#8a5030"), leatherD = ramp("#5a3028"), leatherL = ramp("#ab6434"), sole = ramp("#3d3a52"), collar = ramp("#4a3a50");
  const red = ramp("#dc3a36"), steel = ramp("#b4b8d0", 0.5), steelD = ramp("#8c8aaa"), lace = ramp("#ecd09a", 0.4), buckle = ramp("#d9dce8", 0.4);
  const ice = ramp("#a6d4ff", 0.35), iceD = ramp("#6fa8e8", 0.4), snow = ramp("#eef6ff", 0.3);
  const lifts = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 4, 4, 5, 5, 5, 6, 6, 6, 6, 6, 6, 6, 6, 6, 5, 4, 2, -1, -1, 0, 0];

  function build(f, t) {
    const L = lifts[f];
    // 氷の塊
    S.hull([[-20, -10, 0], [21, -10, 0], [-20, 11, 0], [21, 11, 0], [-19, -9, 8], [20, -9, 8], [-19, 9.5, 8], [20, 9, 8]], ice, (x, y, z, nx, ny, nz) => {
      if (nz > 0.6) {
        const v = hash(Math.floor((x + y) / 3), Math.floor((x - y) / 7)) % 9;
        return v === 0 ? snow : v === 1 ? iceD : ice;
      }
      return ((Math.floor(x + y + z * 2) % 11) + 11) % 11 < 2 ? snow : iceD;
    });
    S.group(Rz(0), [0, 0, 0], [0, 0, L]);
    // 爪（下向きのとがった金具）
    for (const x of [-15, -7, 2, 10]) for (const y of [-6.5, 6.5]) S.cyl(x, y, 6.5, 14, 0.3, 2.4, steel);
    for (const y of [-4.5, 4.5]) S.chain([[14, y, 13.5], [21, y, 12], [23.5, y, 8.5]], 2, 0.6, steel);
    S.box(-2, 0, 14.6, 16, 7.6, 1.2, steelD);
    for (const x of [-12, -4, 4]) S.box(x, 7.8, 14.6, 0.8, 0.6, 0.8, sole);
    // 靴底と足の甲
    S.box(-1, 0, 17.4, 18, 7, 1.8, sole, (x, y, z) => (z < 17 && ((Math.floor(x) % 4) + 4) % 4 < 2 ? leatherD : sole));
    S.hull([[-17, -6.5, 19], [-17, 6.5, 19], [8, -6.5, 19], [8, 6.5, 19], [-17, -6, 29], [-17, 6, 29], [-2, -6, 30], [-2, 6, 30], [8, -5.5, 26], [8, 5.5, 26]], leather);
    S.ell(9, 0, 20, 11, 7, 7, leather, null, [[0, 0, -1, -19]]);
    S.ell(16, 0, 20, 4.6, 6, 4.6, leatherD, null, [[0, 0, -1, -19]]);
    // 足首
    S.cyl(-9.5, 0, 27, 34, 7.2, 7.6, leather, (x, y, z) => (Math.abs(z - 29.5) < 0.7 ? leatherD : leather));
    S.cyl(-9.5, 0, 34, 37, 8.3, 8.3, collar);
    S.ell(-9.5, 0, 37, 5.8, 5.8, 0.8, sole);
    // 靴ひも
    for (let k = 0; k < 4; k++) {
      const x = -2.5 + k * 3, z = 33 - k * 2.4;
      S.chain([[x, -3.5, z - 1], [x + 0.6, 0, z + 0.6], [x, 3.5, z - 1]], 0.8, 0.8, lace);
    }
    // 赤いベルト
    S.box(-4, 0, 23.6, 1.9, 7.4, 7.4, red);
    S.cyl(-9.5, 0, 31, 34.6, 8.1, 8.1, red);
    S.box(-7, 7.6, 30.6, 2.4, 1, 2.4, buckle);
    S.box(-7, 8.6, 30.6, 1, 0.5, 1, sole);
    S.chain([[-9, 8, 29], [-6, 7.8, 26], [-4, 7.8, 17]], 1.2, 1.2, red);
    S.group(null);
    // かみ込みと飛び散る氷片
    if (L <= 0) {
      for (const x of [-15, -7, 2, 10]) {
        S.ell(x, 6.5, 8.2, 3, 2.6, 1, snow);
        S.dot(x - 3, 8, 9.5, "#ffffff"); S.dot(x + 3, 8, 9.5, "#ffffff");
      }
    }
    const s = (f - 36 + 40) % 40;
    if (s < 12) {
      const chips = [[-19, 9, -1.3, 0.3, 2.2], [-9, 11, -0.4, 0.9, 1.6], [20, 9, 1, -0.2, 2.2], [12, 11, 0.7, 0.8, 1.5], [0, 12, 0, 1, 1.3], [23, 2, 1.1, -0.6, 1.6], [-22, 0, -1, -0.2, 1.4]];
      for (const [x, y, vx, vy, vz] of chips) {
        const p = S.proj(x + vx * s * 0.5, y + vy * s * 0.5, 9 + vz * s * 1.3 - 0.17 * s * s);
        S.put(p[0], p[1], "#ffffff"); S.put(p[0] + 1, p[1], "#a6dcff"); S.put(p[0], p[1] + 1, "#a6dcff"); S.put(p[0] + 1, p[1] + 1, "#4fa4e4");
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return crampons_iso;
},
function(){
const shoe_shiner_iso = (() => {
  // 街角の靴磨き職人　12fps・32コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 32, OX = 40, OY = 56, EDGE = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const PI = Math.PI, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rd = Math.round;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const cache = {};
  function ink(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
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
  function app(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  const I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function hash(a, b) {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], lm = null, lt = null, gm = null, gt = null, curM = null, curT = null;
  function compose() {
    if (!gm) { curM = lm; curT = lt; return; }
    if (!lm) { curM = gm; curT = gt; return; }
    curM = mul(gm, lm);
    const v = app(gm, lt);
    curT = [v[0] + gt[0], v[1] + gt[1], v[2] + gt[2]];
  }
  function world(p) {
    if (!curM) return p;
    const v = app(curM, p);
    return [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]];
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の辺から側面を作る。ax: 0=xy 1=xz 2=yz
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? a : ax === 1 ? a : 0, ax === 0 ? b : ax === 1 ? 0 : a, ax === 0 ? 0 : b, d);
    }
    return out;
  }
  const S = {
    // local → world = M * local + pos。pos はその部品の原点を置く場所
    at(M, pos) { if (!M) { lm = null; lt = null; } else { lm = M; lt = pos || [0, 0, 0]; } compose(); },
    // pivot を中心に回す（部品はそのまま world 座標で書ける）
    rot(M, pivot) { const v = app(M, pivot); lm = M; lt = [pivot[0] - v[0], pivot[1] - v[1], pivot[2] - v[2]]; compose(); },
    // まとめて回す（group）。pivot を中心に回してから move だけずらす
    group(M, pivot, move) {
      if (!M) { gm = null; gt = null; } else {
        const p = pivot || [0, 0, 0], m = move || [0, 0, 0], v = app(M, p);
        gm = M; gt = [p[0] - v[0] + m[0], p[1] - v[1] + m[1], p[2] - v[2] + m[2]];
      }
      compose();
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上へ伸びる角柱（xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0); pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl, c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向の厚みをもつ板（xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1); pl.push(0, 1, 0, y1, 0, -1, 0, -y0);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl, c, r, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { // x方向の厚みをもつ板（yz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 2); pl.push(1, 0, 0, x1, -1, 0, 0, -x0);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl, c, r, mat, pat });
    },
    hull(pts, mat, pat) { // 点の集まりを包む凸多面体
      const pl = [], seen = {}, n = pts.length;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
        const p = pts[i], q = pts[j], s = pts[k];
        const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = s[0] - p[0], vy = s[1] - p[1], vz = s[2] - p[2];
        let a = uy * vz - uz * vy, b = uz * vx - ux * vz, c = ux * vy - uy * vx;
        const l = Math.hypot(a, b, c);
        if (l < 1e-6) continue;
        a /= l; b /= l; c /= l;
        let d = a * p[0] + b * p[1] + c * p[2], hi = false, lo = false;
        for (let m = 0; m < n && !(hi && lo); m++) {
          const e = a * pts[m][0] + b * pts[m][1] + c * pts[m][2] - d;
          if (e > 1e-6) hi = true; else if (e < -1e-6) lo = true;
        }
        if (hi && lo) continue;
        if (hi) { a = -a; b = -b; c = -c; d = -d; }
        const key = rd(a * 500) + "," + rd(b * 500) + "," + rd(c * 500) + "," + rd(d * 20);
        if (seen[key]) continue;
        seen[key] = 1;
        pl.push(a, b, c, d);
      }
      const [c, r] = bounds(pts);
      add(0, { pl, c, r, mat, pat });
    },
    slab(pts, v, mat, pat) { // 3次元の凸多角形に厚み v をつける
      S.hull(pts.concat(pts.map(p => [p[0] + v[0], p[1] + v[1], p[2] + v[2]])), mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { // 楕円体。clip は残す側 a*x+b*y+c*z<=d の並び
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl: clip });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { // 画面上の位置と奥行き
      const p = world([x, y, z]);
      return [rd(OX + p[0] - p[1]), rd(OY + (p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    put(x, y, c) { over.push(rd(x), rd(y), 1e9, ink(c)); },           // いちばん手前に点
    bg(x, y, c) { over.push(rd(x), rd(y), -5e8, ink(c)); },           // 透明な所だけに点
    dpx(x, y, depth, c) { over.push(rd(x), rd(y), depth, ink(c)); },  // 奥行きを比べて点
    dot(x, y, z, c, dx, dy) { const p = S.proj(x, y, z); S.dpx(p[0] + (dx || 0), p[1] + (dy || 0), p[2] + 1, c); },
    line(a, b, c, bias) { // 3次元の2点を結ぶ細い線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) S.dpx(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, p[2] + (q[2] - p[2]) * i / n + (bias === undefined ? 2 : bias), c);
    },
    spark(x, y, r, c1, c2) { // 画面座標の十字きらめき
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || "#ffe9a0") : (c1 || "#ffffff");
        S.put(x + k, y, c); S.put(x, y + k, c);
      }
    },
    puff(x, y, r, c, c2) { // 湯気・煙の丸（透明な所だけ）
      for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r) S.bg(x + i, y + j, c2 && i + j > 0 ? c2 : c);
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
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const up = zb > za;
      if (!up) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = up ? 1 : -1;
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let cut = null;
      if (p.cl) {
        let lo = (-B - sq) / A;
        for (const q of p.cl) {
          const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
          if (den > 1e-9) { const v = num / den; if (v < s) { s = v; cut = q; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
        }
        if (s < lo) return false;
      }
      if (cut) {
        const l = Math.hypot(cut[0], cut[1], cut[2]) || 1;
        hnx = cut[0] / l; hny = cut[1] / l; hnz = cut[2] / l;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(f) {
    prims = []; over = []; lm = lt = gm = gt = curM = curT = null;
    build(f, f * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + EDGE) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + EDGE) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + EDGE) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + EDGE)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let d = -1e9;
        if (col[i - 1]) d = Math.max(d, dep[i - 1]);
        if (col[i + 1]) d = Math.max(d, dep[i + 1]);
        if (col[i - size]) d = Math.max(d, dep[i - size]);
        if (col[i + size]) d = Math.max(d, dep[i + size]);
        if (d > -1e9) { px[i] = OUT; dep[i] = d; }
      }
    }
    for (let k = 0; k < over.length; k += 4) {
      const x = over[k], y = over[k + 1], d = over[k + 2];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (d < -1e8 ? px[i] !== 0 : d < dep[i]) continue;
      px[i] = over[k + 3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const shirt = ramp("#ecd09a", 0.45), vest = ramp("#7a4028"), pants = ramp("#2f64b4"), skin = ramp("#f6b88a", 0.4), hair = ramp("#4a2420");
  const cap = ramp("#8a6040"), capD = ramp("#553228"), wood = ramp("#ab6434"), woodD = ramp("#7a4028"), woodL = ramp("#d89452");
  const shoe = ramp("#3a2c40", 0.5), shoeL = ramp("#6c5a70"), cloth = ramp("#dc3a36"), tin = ramp("#a7a8c0", 0.5), gild = ramp("#ffcb3d", 0.45), stool = ramp("#6c6a86");

  function build(f, t) {
    const sw = rd(5 * sin(t * 2));
    const bob = sin(t * 2) > 0.3 ? 1 : 0;
    // 敷物
    S.box(0, 2, 0.8, 16, 16, 0.8, stool, (x, y) => (Math.abs(x) > 13 || Math.abs(y - 2) > 13 ? tin : stool));
    // ひざをついた職人（正面は手前左）
    for (const k of [-1, 1]) {
      S.chain([[k * 5, -11, 9], [k * 12, -1, 7]], 4.6, 4, pants);
      S.chain([[k * 12, -1, 6], [k * 9, -12, 3.6]], 3.4, 2.8, pants);
      S.ell(k * 9, -13, 3.6, 3, 3.6, 2.4, shoe);
    }
    S.ell(0, -11, 10, 8, 6, 5, pants);
    S.ell(0, -10, 18 + bob, 8.6, 6.4, 9, shirt, (x, y, z) => (Math.abs(x) > 3.6 ? vest : y > -5 && Math.abs(x) < 0.7 ? vest : shirt));
    S.group(Rz(-0.42), [0, -9, 0], [0, 0, -5]);
    S.ell(0, -9, 37 + bob, 8.6, 8.2, 8.4, skin);
    S.ell(0, -11, 38.5 + bob, 9, 8, 8.2, hair, null, [[0, 1, 0, -10]]);
    for (const k of [-1, 1]) {
      S.ell(k * 8.6, -8.5, 36 + bob, 1.8, 1.8, 2.4, skin);
      const e = S.proj(k * 3.2, -0.9, 37 + bob);
      S.put(e[0], e[1], "#251728"); S.put(e[0], e[1] + 1, "#251728"); S.put(e[0] + 1, e[1], "#251728"); S.put(e[0] + 1, e[1] + 1, "#251728");
      S.dot(k * 5, -1.6, 34 + bob, "#f07a9c"); S.dot(k * 5, -1.6, 34 + bob, "#f07a9c", 1, 0);
    }
    S.chain([[-2.4, -0.8, 33.6 + bob], [0, -0.4, 34.2 + bob], [2.4, -0.8, 33.6 + bob]], 1.1, 1.1, hair);
    S.ell(0, -0.8, 35.6 + bob, 1.4, 1.2, 1.2, skin);
    // ハンチング帽
    S.ell(0, -9.6, 43.6 + bob, 10, 10, 4.6, cap, (x, y, z) => ((Math.floor(x + z) % 5 + 5) % 5 === 0 ? capD : cap), [[0, 0, -1, -(42.4 + bob)]]);
    S.ell(0, -1.5, 43 + bob, 6.4, 5, 1.2, capD);
    S.ell(0, -9.6, 48.4 + bob, 1.6, 1.6, 1, capD);
    S.group(null);
    // 木の足台と革靴
    S.hull([[-12, 3, 1.6], [12, 3, 1.6], [-12, 19, 1.6], [12, 19, 1.6], [-9, 5, 13], [9, 5, 13], [-9, 17, 13], [9, 17, 13]], wood, (x, y, z) => ((Math.floor(z) % 4) === 0 ? woodD : wood));
    S.box(0, 11, 14, 11, 7.6, 1.4, woodL);
    S.fpr(17.2, 18.6, [[-4, 5], [4, 5], [4, 10], [-4, 10]], gild);
    S.box(-1, 11, 16.4, 11, 4.6, 1, woodD);
    S.ell(4, 11, 18, 9.6, 5.4, 5, shoe, null, [[0, 0, -1, -17.4]]);
    S.ell(-6, 11, 19.5, 6, 5.2, 6, shoe, null, [[0, 0, -1, -17.4]]);
    S.ell(-6.6, 11, 25.2, 3.6, 3.4, 1, capD);
    S.chain([[-2, 9, 23], [1, 13, 22]], 0.7, 0.7, shoeL);
    S.chain([[0.5, 9, 22.5], [-1.5, 13, 23]], 0.7, 0.7, shoeL);
    S.dot(10, 13, 21, "#ffffff"); S.dot(10, 13, 21, "#cfa6ff", -1, 0); S.dot(-4, 15, 22, "#cfa6ff");
    // 左右に引く布と腕
    const lx = -13 + sw, rx = 13 + sw;
    S.chain([[lx, 11, 21], [-5 + sw * 0.6, 12, 25], [3 + sw * 0.6, 12, 23.4], [8 + sw * 0.6, 12, 23], [rx, 11, 20]], 1.2, 1.2, cloth);
    for (const k of [-1, 1]) {
      const hx = k < 0 ? lx : rx;
      S.chain([[k * 7.4, -9, 23 + bob], [k * 15, -3, 21], [hx + k, 9, 21]], 3.2, 2.5, shirt);
      S.ell(hx, 11, 21, 3, 3, 2.8, skin);
    }
    // 靴墨の缶とブラシ
    S.cyl(12.5, 13, 1.6, 6, 3.6, 3.6, tin, (x, y, z) => (Math.abs(z - 3.8) < 1 ? cloth : tin));
    S.cyl(12.5, 13, 6, 7, 3.8, 3.8, gild);
    S.box(-13.5, 12, 4.4, 2.6, 5.4, 1.4, wood);
    S.box(-13.5, 12, 2.4, 2.2, 5, 0.8, shoe);
    const p = S.proj(9, 12, 23);
    const s = f % 16;
    if (s < 10) S.spark(p[0], p[1], s < 2 || s > 7 ? 2 : s < 4 || s > 5 ? 3 : 4, "#ffffff", "#fff09a");
    else S.spark(p[0] - 16, p[1] - 5, s < 12 || s > 13 ? 1 : 2, "#ffffff", "#fff09a");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return shoe_shiner_iso;
},
function(){
const tightrope_walker_iso = (() => {
  // 綱渡りの曲芸師　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 60, EDGE = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const PI = Math.PI, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rd = Math.round;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const cache = {};
  function ink(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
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
  function app(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  const I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function hash(a, b) {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], lm = null, lt = null, gm = null, gt = null, curM = null, curT = null;
  function compose() {
    if (!gm) { curM = lm; curT = lt; return; }
    if (!lm) { curM = gm; curT = gt; return; }
    curM = mul(gm, lm);
    const v = app(gm, lt);
    curT = [v[0] + gt[0], v[1] + gt[1], v[2] + gt[2]];
  }
  function world(p) {
    if (!curM) return p;
    const v = app(curM, p);
    return [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]];
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の辺から側面を作る。ax: 0=xy 1=xz 2=yz
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? a : ax === 1 ? a : 0, ax === 0 ? b : ax === 1 ? 0 : a, ax === 0 ? 0 : b, d);
    }
    return out;
  }
  const S = {
    // local → world = M * local + pos。pos はその部品の原点を置く場所
    at(M, pos) { if (!M) { lm = null; lt = null; } else { lm = M; lt = pos || [0, 0, 0]; } compose(); },
    // pivot を中心に回す（部品はそのまま world 座標で書ける）
    rot(M, pivot) { const v = app(M, pivot); lm = M; lt = [pivot[0] - v[0], pivot[1] - v[1], pivot[2] - v[2]]; compose(); },
    // まとめて回す（group）。pivot を中心に回してから move だけずらす
    group(M, pivot, move) {
      if (!M) { gm = null; gt = null; } else {
        const p = pivot || [0, 0, 0], m = move || [0, 0, 0], v = app(M, p);
        gm = M; gt = [p[0] - v[0] + m[0], p[1] - v[1] + m[1], p[2] - v[2] + m[2]];
      }
      compose();
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上へ伸びる角柱（xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0); pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl, c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向の厚みをもつ板（xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1); pl.push(0, 1, 0, y1, 0, -1, 0, -y0);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl, c, r, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { // x方向の厚みをもつ板（yz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 2); pl.push(1, 0, 0, x1, -1, 0, 0, -x0);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl, c, r, mat, pat });
    },
    hull(pts, mat, pat) { // 点の集まりを包む凸多面体
      const pl = [], seen = {}, n = pts.length;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
        const p = pts[i], q = pts[j], s = pts[k];
        const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = s[0] - p[0], vy = s[1] - p[1], vz = s[2] - p[2];
        let a = uy * vz - uz * vy, b = uz * vx - ux * vz, c = ux * vy - uy * vx;
        const l = Math.hypot(a, b, c);
        if (l < 1e-6) continue;
        a /= l; b /= l; c /= l;
        let d = a * p[0] + b * p[1] + c * p[2], hi = false, lo = false;
        for (let m = 0; m < n && !(hi && lo); m++) {
          const e = a * pts[m][0] + b * pts[m][1] + c * pts[m][2] - d;
          if (e > 1e-6) hi = true; else if (e < -1e-6) lo = true;
        }
        if (hi && lo) continue;
        if (hi) { a = -a; b = -b; c = -c; d = -d; }
        const key = rd(a * 500) + "," + rd(b * 500) + "," + rd(c * 500) + "," + rd(d * 20);
        if (seen[key]) continue;
        seen[key] = 1;
        pl.push(a, b, c, d);
      }
      const [c, r] = bounds(pts);
      add(0, { pl, c, r, mat, pat });
    },
    slab(pts, v, mat, pat) { // 3次元の凸多角形に厚み v をつける
      S.hull(pts.concat(pts.map(p => [p[0] + v[0], p[1] + v[1], p[2] + v[2]])), mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { // 楕円体。clip は残す側 a*x+b*y+c*z<=d の並び
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl: clip });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { // 画面上の位置と奥行き
      const p = world([x, y, z]);
      return [rd(OX + p[0] - p[1]), rd(OY + (p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    put(x, y, c) { over.push(rd(x), rd(y), 1e9, ink(c)); },           // いちばん手前に点
    bg(x, y, c) { over.push(rd(x), rd(y), -5e8, ink(c)); },           // 透明な所だけに点
    dpx(x, y, depth, c) { over.push(rd(x), rd(y), depth, ink(c)); },  // 奥行きを比べて点
    dot(x, y, z, c, dx, dy) { const p = S.proj(x, y, z); S.dpx(p[0] + (dx || 0), p[1] + (dy || 0), p[2] + 1, c); },
    line(a, b, c, bias) { // 3次元の2点を結ぶ細い線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) S.dpx(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, p[2] + (q[2] - p[2]) * i / n + (bias === undefined ? 2 : bias), c);
    },
    spark(x, y, r, c1, c2) { // 画面座標の十字きらめき
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || "#ffe9a0") : (c1 || "#ffffff");
        S.put(x + k, y, c); S.put(x, y + k, c);
      }
    },
    puff(x, y, r, c, c2) { // 湯気・煙の丸（透明な所だけ）
      for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r) S.bg(x + i, y + j, c2 && i + j > 0 ? c2 : c);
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
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const up = zb > za;
      if (!up) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = up ? 1 : -1;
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let cut = null;
      if (p.cl) {
        let lo = (-B - sq) / A;
        for (const q of p.cl) {
          const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
          if (den > 1e-9) { const v = num / den; if (v < s) { s = v; cut = q; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
        }
        if (s < lo) return false;
      }
      if (cut) {
        const l = Math.hypot(cut[0], cut[1], cut[2]) || 1;
        hnx = cut[0] / l; hny = cut[1] / l; hnz = cut[2] / l;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(f) {
    prims = []; over = []; lm = lt = gm = gt = curM = curT = null;
    build(f, f * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + EDGE) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + EDGE) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + EDGE) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + EDGE)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let d = -1e9;
        if (col[i - 1]) d = Math.max(d, dep[i - 1]);
        if (col[i + 1]) d = Math.max(d, dep[i + 1]);
        if (col[i - size]) d = Math.max(d, dep[i - size]);
        if (col[i + size]) d = Math.max(d, dep[i + size]);
        if (d > -1e9) { px[i] = OUT; dep[i] = d; }
      }
    }
    for (let k = 0; k < over.length; k += 4) {
      const x = over[k], y = over[k + 1], d = over[k + 2];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (d < -1e8 ? px[i] !== 0 : d < dep[i]) continue;
      px[i] = over[k + 3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#8a5030"), woodD = ramp("#5a3028"), gold = ramp("#ffcb3d", 0.45), rope = ramp("#d8b476", 0.45);
  const red = ramp("#dc3a36"), redD = ramp("#a8202c"), white = ramp("#e8ecf8", 0.35), skin = ramp("#f6b88a", 0.4), hair = ramp("#553228"), pole = ramp("#d89452");
  const H = 10;

  function build(f, t) {
    const th = 0.16 * sin(t) + 0.05 * sin(3 * t);
    // 両端の支柱と台
    for (const y of [-17, 17]) {
      S.box(0, y, 1.2, 6, 4, 1.2, woodD);
      S.box(0, y, H / 2 + 1, 2, 2, H / 2, wood);
      S.box(0, y, H + 1.6, 3.4, 3, 1.2, gold);
    }
    // 綱（少したわむ）
    const sag = y => H + 1.8 - 1.8 * Math.max(0, 1 - Math.abs(y) / 17);
    S.chain([[0, -17, sag(-17)], [0, -9, sag(-9)], [0, 0, sag(0)], [0, 9, sag(9)], [0, 17, sag(17)]], 0.95, 0.95, rope);
    const step = sin(t * 2);
    const la = Math.max(0, step) * 5, lb = Math.max(0, -step) * 5;
    S.group(Ry(th), [0, 0, H]);
    // 足（前後に運ぶ）
    for (const [k, lift, m] of [[-1, la, redD], [1, lb, red]]) {
      const fy = k * 3.5 + lift * 0.5 * k;
      const foot = [k * lift * 0.3, fy, H + 1.6 + lift];
      const knee = [k * (2 + lift * 0.4), fy * 0.5 + 1 + lift * 0.6, H + 7.5 + lift * 0.6];
      S.chain([[k * 2.8, 0, H + 13], knee], 2.6, 2.2, m);
      S.chain([knee, foot], 2.1, 1.7, white);
      S.ell(foot[0], foot[1] + 1.2, foot[2], 2, 3, 1.6, redD);
    }
    // 赤白の衣装
    S.cyl(0, 0, H + 12, H + 26, 5.6, 4.6, red, (x, y, z) => ((Math.floor((Math.atan2(y, x) + TAU) * 8 / TAU) % 2) ? white : red));
    S.cyl(0, 0, H + 13, H + 15.2, 6, 6, gold);
    S.ell(0, 0, H + 26, 5.4, 5.4, 2.4, white);
    // 頭
    const hz = H + 31.5;
    S.group(mul(Ry(th), Rz(-0.42)), [0, 0, H]);
    S.ell(0, 0, hz, 7.6, 7.4, 7.6, skin);
    S.ell(0, -1.6, hz + 1.6, 8.2, 7.6, 7.4, hair, null, [[0, 1, -0.55, -0.55 * hz]]);
    S.ell(-7.4, -1, hz - 0.5, 2.4, 2.4, 3.4, hair);
    S.ell(7.4, -1, hz - 0.5, 2.4, 2.4, 3.4, hair);
    S.ell(0, -1, hz + 9, 3.4, 3.4, 3, hair);
    S.ell(3.4, 0, hz + 9, 3, 2.4, 1.8, red);
    S.ell(5, 0, hz + 11.6, 1.6, 1.6, 1.6, gold);
    for (const k of [-1, 1]) {
      const e = S.proj(k * 2.8, 7, hz);
      S.put(e[0], e[1], "#251728"); S.put(e[0], e[1] + 1, "#251728"); S.put(e[0] + 1, e[1], "#251728"); S.put(e[0] + 1, e[1] + 1, "#251728"); S.put(e[0], e[1], "#ffffff");
      S.dot(k * 5, 5.6, hz - 2.6, "#f07a9c"); S.dot(k * 5, 5.6, hz - 2.6, "#f07a9c", 1, 0);
    }
    S.dot(0, 7.3, hz - 3.6, "#a8202c"); S.dot(0, 7.3, hz - 3.6, "#a8202c", 1, 0);
    // 長い棒と腕
    S.group(Ry(th * 0.75), [0, 0, H]);
    const P = x => [x, 6.5 - x * x * 0.0012, H + 19 - x * x * 0.0046];
    const pts = [];
    for (let x = -25; x <= 25; x += 7) pts.push(P(x));
    S.chain(pts, 1.1, 1.1, pole);
    for (const k of [-1, 1]) {
      S.chain([P(k * 20), P(k * 25)], 2, 2, red, null, 1);
      S.chain([P(k * 22), P(k * 23.5)], 2.2, 2.2, white, null, 1);
      S.chain([[k * 4.6, 0, H + 24], [k * 11.5, 1, H + 19], [k * 11, 6, H + 18.6]], 2.4, 1.7, red);
      S.ell(k * 11.5, 6.4, H + 18.6, 2.3, 2.3, 2.3, skin);
    }
    S.group(null);
    if (Math.abs(th) > 0.1) {
      const d = th > 0 ? 1 : -1;
      for (let i = 0; i < 4; i++) {
        S.put(40 + d * (15 + i), 16 - i, "#4fa4e4");
        S.put(40 + d * (17 + i), 22, "#4fa4e4");
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tightrope_walker_iso;
},
function(){
const awa_dancer_iso = (() => {
  // 阿波踊りの踊り手　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 61, EDGE = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const PI = Math.PI, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rd = Math.round;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const cache = {};
  function ink(h) { return cache[h] || (cache[h] = pack(rgb(h))); }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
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
  function app(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  const I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function hash(a, b) {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], lm = null, lt = null, gm = null, gt = null, curM = null, curT = null;
  function compose() {
    if (!gm) { curM = lm; curT = lt; return; }
    if (!lm) { curM = gm; curT = gt; return; }
    curM = mul(gm, lm);
    const v = app(gm, lt);
    curT = [v[0] + gt[0], v[1] + gt[1], v[2] + gt[2]];
  }
  function world(p) {
    if (!curM) return p;
    const v = app(curM, p);
    return [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]];
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の辺から側面を作る。ax: 0=xy 1=xz 2=yz
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? a : ax === 1 ? a : 0, ax === 0 ? b : ax === 1 ? 0 : a, ax === 0 ? 0 : b, d);
    }
    return out;
  }
  const S = {
    // local → world = M * local + pos。pos はその部品の原点を置く場所
    at(M, pos) { if (!M) { lm = null; lt = null; } else { lm = M; lt = pos || [0, 0, 0]; } compose(); },
    // pivot を中心に回す（部品はそのまま world 座標で書ける）
    rot(M, pivot) { const v = app(M, pivot); lm = M; lt = [pivot[0] - v[0], pivot[1] - v[1], pivot[2] - v[2]]; compose(); },
    // まとめて回す（group）。pivot を中心に回してから move だけずらす
    group(M, pivot, move) {
      if (!M) { gm = null; gt = null; } else {
        const p = pivot || [0, 0, 0], m = move || [0, 0, 0], v = app(M, p);
        gm = M; gt = [p[0] - v[0] + m[0], p[1] - v[1] + m[1], p[2] - v[2] + m[2]];
      }
      compose();
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上へ伸びる角柱（xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0); pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl, c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向の厚みをもつ板（xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1); pl.push(0, 1, 0, y1, 0, -1, 0, -y0);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl, c, r, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { // x方向の厚みをもつ板（yz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 2); pl.push(1, 0, 0, x1, -1, 0, 0, -x0);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl, c, r, mat, pat });
    },
    hull(pts, mat, pat) { // 点の集まりを包む凸多面体
      const pl = [], seen = {}, n = pts.length;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
        const p = pts[i], q = pts[j], s = pts[k];
        const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = s[0] - p[0], vy = s[1] - p[1], vz = s[2] - p[2];
        let a = uy * vz - uz * vy, b = uz * vx - ux * vz, c = ux * vy - uy * vx;
        const l = Math.hypot(a, b, c);
        if (l < 1e-6) continue;
        a /= l; b /= l; c /= l;
        let d = a * p[0] + b * p[1] + c * p[2], hi = false, lo = false;
        for (let m = 0; m < n && !(hi && lo); m++) {
          const e = a * pts[m][0] + b * pts[m][1] + c * pts[m][2] - d;
          if (e > 1e-6) hi = true; else if (e < -1e-6) lo = true;
        }
        if (hi && lo) continue;
        if (hi) { a = -a; b = -b; c = -c; d = -d; }
        const key = rd(a * 500) + "," + rd(b * 500) + "," + rd(c * 500) + "," + rd(d * 20);
        if (seen[key]) continue;
        seen[key] = 1;
        pl.push(a, b, c, d);
      }
      const [c, r] = bounds(pts);
      add(0, { pl, c, r, mat, pat });
    },
    slab(pts, v, mat, pat) { // 3次元の凸多角形に厚み v をつける
      S.hull(pts.concat(pts.map(p => [p[0] + v[0], p[1] + v[1], p[2] + v[2]])), mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { // 楕円体。clip は残す側 a*x+b*y+c*z<=d の並び
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cl: clip });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { // 画面上の位置と奥行き
      const p = world([x, y, z]);
      return [rd(OX + p[0] - p[1]), rd(OY + (p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2]];
    },
    put(x, y, c) { over.push(rd(x), rd(y), 1e9, ink(c)); },           // いちばん手前に点
    bg(x, y, c) { over.push(rd(x), rd(y), -5e8, ink(c)); },           // 透明な所だけに点
    dpx(x, y, depth, c) { over.push(rd(x), rd(y), depth, ink(c)); },  // 奥行きを比べて点
    dot(x, y, z, c, dx, dy) { const p = S.proj(x, y, z); S.dpx(p[0] + (dx || 0), p[1] + (dy || 0), p[2] + 1, c); },
    line(a, b, c, bias) { // 3次元の2点を結ぶ細い線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) S.dpx(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, p[2] + (q[2] - p[2]) * i / n + (bias === undefined ? 2 : bias), c);
    },
    spark(x, y, r, c1, c2) { // 画面座標の十字きらめき
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || "#ffe9a0") : (c1 || "#ffffff");
        S.put(x + k, y, c); S.put(x, y + k, c);
      }
    },
    puff(x, y, r, c, c2) { // 湯気・煙の丸（透明な所だけ）
      for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) {
        if (i * i + j * j <= r * r) S.bg(x + i, y + j, c2 && i + j > 0 ? c2 : c);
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
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const up = zb > za;
      if (!up) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = up ? 1 : -1;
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let cut = null;
      if (p.cl) {
        let lo = (-B - sq) / A;
        for (const q of p.cl) {
          const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
          if (den > 1e-9) { const v = num / den; if (v < s) { s = v; cut = q; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
        }
        if (s < lo) return false;
      }
      if (cut) {
        const l = Math.hypot(cut[0], cut[1], cut[2]) || 1;
        hnx = cut[0] / l; hny = cut[1] / l; hnz = cut[2] / l;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(f) {
    prims = []; over = []; lm = lt = gm = gt = curM = curT = null;
    build(f, f * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + EDGE) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + EDGE) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + EDGE) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + EDGE)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let d = -1e9;
        if (col[i - 1]) d = Math.max(d, dep[i - 1]);
        if (col[i + 1]) d = Math.max(d, dep[i + 1]);
        if (col[i - size]) d = Math.max(d, dep[i - size]);
        if (col[i + size]) d = Math.max(d, dep[i + size]);
        if (d > -1e9) { px[i] = OUT; dep[i] = d; }
      }
    }
    for (let k = 0; k < over.length; k += 4) {
      const x = over[k], y = over[k + 1], d = over[k + 2];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (d < -1e8 ? px[i] !== 0 : d < dep[i]) continue;
      px[i] = over[k + 3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const pink = ramp("#f07a9c", 0.5), pinkL = ramp("#ffc0cc", 0.45), pinkD = ramp("#b8446c"), obi = ramp("#3a3044"), gold = ramp("#ffcb3d", 0.45);
  const skin = ramp("#f6b88a", 0.4), hair = ramp("#4a2a28"), hat = ramp("#ecd09a", 0.45), hatD = ramp("#c9a46e"), white = ramp("#e8ecf8", 0.3), geta = ramp("#ab6434"), getaD = ramp("#7a4028"), strap = ramp("#dc3a36");

  function flowers(x, y, z) {
    const u = Math.floor((Math.atan2(y, x) + TAU) * 3.2), v = Math.floor(z / 4);
    if (hash(u, v) % 4 === 0 && Math.floor(z) % 4 < 2) return white;
    return pink;
  }

  function build(f, t) {
    const up = sin(t * 4) > 0 ? 1 : 0;
    const bob = up ? -1 : 0;
    const sw = 3 * sin(t * 2);
    const liftA = Math.max(0, sin(t * 2)) * 5, liftB = Math.max(0, -sin(t * 2)) * 5;
    S.ell(0, 0, 0.6, 17, 17, 1, obi);
    // 下駄
    for (const [k, lift] of [[-1, liftA], [1, liftB]]) {
      const x = k * 6, y = 2 + lift * 0.5;
      S.chain([[k * 4, 0, 16], [x, y, 6 + lift]], 2.6, 2, skin);
      S.ell(x, y + 1.6, 6.6 + lift, 2.6, 3.8, 2.2, white);
      S.slab([[x - 3.4, y - 3, 3.8 + lift * 1.3], [x + 3.4, y - 3, 3.8 + lift * 1.3], [x + 3.4, y + 6, 3.8 + lift * 0.4], [x - 3.4, y + 6, 3.8 + lift * 0.4]], [0, 0, 1.8], geta);
      for (const d of [-1, 3]) S.box(x, y + d, 2.6 + lift * 0.9, 3, 0.8, 1.4, getaD);
      S.chain([[x - 2, y + 2, 7.4 + lift], [x, y + 5, 6 + lift * 0.5], [x + 2, y + 2, 7.4 + lift]], 0.8, 0.8, strap);
    }
    // 桃色の着物
    S.cyl(0, 0, 11 + bob, 27 + bob, 10.5, 6.6, pink, flowers);
    S.cyl(0, 0, 10 + bob, 12 + bob, 10.8, 10.6, pinkD);
    S.cyl(0, 0, 25 + bob, 30 + bob, 7.2, 7.2, obi, (x, y, z) => (Math.abs(z - 27.5 - bob) < 1 ? gold : obi));
    S.cyl(0, 0, 30 + bob, 36 + bob, 6.8, 6, pink, (x, y, z) => (y > 0 && Math.abs(Math.abs(x) - (z - 29 - bob) * 0.55) < 0.8 ? white : pink));
    S.box(0, -8, 27.5 + bob, 4.4, 2, 4, pinkD);
    // 高く上げた両手と袖
    for (const k of [-1, 1]) {
      const sx = k * 5.5, ex = k * 15 + sw * 0.4, ez = 36.5 + bob + k * sw * 0.6;
      const hx = k * 14 + sw, hz = 46.5 + bob + k * sw * 0.9;
      S.chain([[sx, 0, 32 + bob], [ex, 0, ez]], 3, 2.8, pink);
      S.hull([[sx, -2, 34 + bob], [ex, -2, ez + 2], [sx + k, -2, 27 + bob], [ex - k - sw * 0.3, -2, ez - 12], [ex + k * 2, -2, ez - 2], [sx, 2, 34 + bob], [ex, 2, ez + 2], [sx + k, 2, 27 + bob], [ex - k - sw * 0.3, 2, ez - 12], [ex + k * 2, 2, ez - 2]], k < 0 ? pinkL : pink,
        (x, y, z) => (z < ez - 10 ? pinkD : k < 0 ? pinkL : pink));
      S.chain([[ex, 0, ez], [hx, 0, hz]], 2.2, 1.6, skin);
      S.ell(hx, 0.4, hz + 1, 2, 1.8, 3, skin);
      S.chain([[hx, 0.4, hz + 2], [hx - k * 3, 0.4, hz + 4]], 1, 0.8, skin);
    }
    // 顔と編笠
    const hz = 42 + bob;
    S.group(Rz(-0.4), [0, 0, 0]);
    S.ell(0, 0.4, hz, 6.4, 6.2, 6.4, skin);
    S.ell(0, -1.6, hz + 0.6, 6.8, 5.8, 6.6, hair, null, [[0, 1, 0, -0.4]]);
    S.dot(0, 7, hz - 2.4, "#dc3a36"); S.dot(0, 7, hz - 2.4, "#dc3a36", 1, 0); S.dot(0, 7, hz - 2.4, "#ff7058", 0, -1);
    S.dot(-3.6, 6, hz - 1, "#f07a9c"); S.dot(3.6, 6, hz - 1, "#f07a9c");
    // 前後に深く折れた笠
    const weave = (x, y, z) => {
      const u = ((Math.floor(x + z * 2) % 5) + 5) % 5, v = ((Math.floor(x - z * 2) % 5) + 5) % 5;
      return u === 0 || v === 0 ? hatD : hat;
    };
    const top = hz + 13, rim = hz + 4;
    S.hull([[-12, 0, rim], [12, 0, rim], [-6, 9, rim + 2], [6, 9, rim + 2], [0, 1.5, top]], hat, weave);
    S.hull([[-12, 0, rim], [12, 0, rim], [-6, -9, rim - 1], [6, -9, rim - 1], [0, 1.5, top]], hatD, weave);
    S.chain([[-12, 0, rim], [-6, 9, rim + 2], [6, 9, rim + 2], [12, 0, rim]], 0.8, 0.8, getaD);
    S.chain([[0, 1.5, top], [0, 9, rim + 2]], 0.6, 0.6, hatD);
    for (const k of [-1, 1]) S.line([k * 6, 5, hz + 1], [k * 1.6, 6.8, hz - 5], "#dc3a36", 1);
    for (const k of [-1, 1]) { const e = S.proj(k * 2.6, 6.4, hz + 0.6); S.put(e[0], e[1], "#251728"); S.put(e[0] + 1, e[1], "#251728"); }
    S.group(null);
    if (up) {
      const n = f % 24 < 12;
      const x = n ? 9 : 67, y = 50;
      for (let i = 0; i < 5; i++) S.put(x, y - i, "#6a3ea8");
      S.put(x + 1, y - 4, "#9a68dc"); S.put(x + 2, y - 3, "#9a68dc"); S.put(x - 1, y, "#6a3ea8"); S.put(x - 1, y + 1, "#6a3ea8"); S.put(x - 2, y, "#6a3ea8");
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return awa_dancer_iso;
}
]);
